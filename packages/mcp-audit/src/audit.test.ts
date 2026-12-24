import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { MockLanguageModelV4 } from 'ai/test';
import { expect, test } from 'vitest';
import { runAudit } from './audit.js';
import { applyPatch, scanSecrets } from './tools.js';

test('scanner reports location without the secret', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'scan-'));
  await writeFile(path.join(dir, 'a.ts'), `const k = 'AIza${'x'.repeat(35)}';`);
  expect(await scanSecrets(dir)).toEqual(['a.ts:1']);
  await rm(dir, { recursive: true });
});

test('patch cannot escape apps/web/src', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'patch-'));
  await mkdir(path.join(dir, 'apps/web/src'), { recursive: true });
  await writeFile(path.join(dir, 'secret.txt'), 'a');
  await expect(applyPatch(dir, 'secret.txt', 'a', 'b')).rejects.toThrow('outside');
  expect(await readFile(path.join(dir, 'secret.txt'), 'utf8')).toBe('a');
  await rm(dir, { recursive: true });
});

test('agent asks a human before the mutating tool', async () => {
  const usage = {
    inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
    outputTokens: { total: 1, text: 1, reasoning: 0 },
  };
  let call = 0;
  const model = new MockLanguageModelV4({
    doGenerate: async () =>
      call++ === 0
        ? {
            content: [{ type: 'tool-call', toolCallId: '1', toolName: 'propose_a11y_patch', input: JSON.stringify({ file: 'x', search: 'a', replace: 'b' }) }],
            finishReason: { unified: 'tool-calls', raw: undefined },
            usage,
            warnings: [],
          }
        : { content: [{ type: 'text', text: 'done' }], finishReason: { unified: 'stop', raw: undefined }, usage, warnings: [] },
  });
  const asked: string[] = [];
  const result = await runAudit(model, 'patch', async (tool) => {
    asked.push(tool);
    return false;
  });
  expect(asked).toEqual(['propose_a11y_patch']);
  expect(result).toBe('done');
}, 30_000);