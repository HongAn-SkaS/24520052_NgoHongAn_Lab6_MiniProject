import AxeBuilder from '@axe-core/playwright';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const SKIP = new Set(['node_modules', 'dist', '.git']);
const SECRET = /(AIza[0-9A-Za-z_-]{35}|-----BEGIN [A-Z ]*PRIVATE KEY-----|mongodb(\+srv)?:\/\/[^\s:/]+:[^\s@]+@|sk-[A-Za-z0-9_-]{20,})/;

/** Reports file and line only, never the secret itself. */
export async function scanSecrets(root: string) {
  const findings: string[] = [];
  async function walk(dir: string) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      // .env files are git-ignored and expected to hold secrets
      if (SKIP.has(entry.name) || (entry.name.startsWith('.env') && entry.name !== '.env.example')) continue;
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile()) {
        const lines = (await readFile(full, 'utf8')).split('\n');
        lines.forEach((line, i) => {
          if (SECRET.test(line)) findings.push(`${path.relative(root, full)}:${i + 1}`);
        });
      }
    }
  }
  await walk(root);
  return findings;
}

export async function auditRoute(url: string) {
  const { hostname } = new URL(url);
  if (!['localhost', '127.0.0.1'].includes(hostname)) throw new Error('Only local URLs are allowed');
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext()).newPage();
    await page.goto(url);
    const { violations } = await new AxeBuilder({ page }).analyze();
    return violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length }));
  } finally {
    await browser.close();
  }
}

export async function applyPatch(root: string, file: string, search: string, replace: string) {
  const target = path.resolve(root, file);
  const relative = path.relative(path.resolve(root, 'apps/web/src'), target);
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Path outside apps/web/src');
  const source = await readFile(target, 'utf8');
  if (source.split(search).length !== 2) throw new Error('Search text must match exactly once');
  await writeFile(target, source.replace(search, () => replace));
  return `Patched ${file}`;
}