import { google } from '@ai-sdk/google';
import { createInterface } from 'node:readline/promises';
import { z } from 'zod';
import { runAudit } from './audit.js';

const env = z.object({ GEMINI_MODEL: z.string().min(1) }).parse(process.env);
const terminal = createInterface({ input: process.stdin, output: process.stdout });

const report = await runAudit(
  google(env.GEMINI_MODEL),
  process.argv[2] ?? 'Scan for secrets and audit http://localhost:5173/',
  async (tool, input) => {
    console.log(tool, input);
    return (await terminal.question('Approve? (y/N) ')).trim().toLowerCase() === 'y';
  },
);
console.log(report);
terminal.close();