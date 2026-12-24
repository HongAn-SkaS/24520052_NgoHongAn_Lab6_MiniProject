import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { applyPatch, auditRoute, scanSecrets } from './tools.js';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value) }] });

serveStdio(() => {
  const server = new McpServer({ name: 's3t-audit', version: '1.0.0' });
  server.registerTool(
    'scan_env_secrets',
    { description: 'Find hardcoded secrets in the repository', inputSchema: z.object({}), annotations: { readOnlyHint: true } },
    async () => text(await scanSecrets(root)),
  );
  server.registerTool(
    'audit_wcag_route',
    { description: 'Run axe accessibility checks on a local URL', inputSchema: z.object({ url: z.url() }), annotations: { readOnlyHint: true } },
    async ({ url }) => text(await auditRoute(url)),
  );
  server.registerTool(
    'propose_a11y_patch',
    {
      description: 'Replace one exact snippet in apps/web/src. Needs human approval.',
      inputSchema: z.object({ file: z.string(), search: z.string().min(1), replace: z.string() }),
      annotations: { destructiveHint: true },
    },
    async ({ file, search, replace }) => text(await applyPatch(root, file, search, replace)),
  );
  return server;
});