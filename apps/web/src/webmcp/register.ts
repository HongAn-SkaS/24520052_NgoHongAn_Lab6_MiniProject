import { z } from 'zod';
import { getPetition, signPetition } from '../lib/api';

type Tool = {
  name: string;
  description: string;
  inputSchema: object;
  annotations?: { readOnlyHint?: boolean };
  execute: (input: unknown) => Promise<unknown>;
};
declare global {
  interface Document {
    modelContext?: { registerTool: (tool: Tool) => Promise<unknown> };
  }
}

// The current WebMCP draft has no requestUserInteraction, so the page asks itself
function askConsent(question: string) {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', question);
  dialog.innerHTML = '<p></p><form method="dialog"><button value="no" autofocus>Cancel</button> <button value="yes">Allow</button></form>';
  dialog.querySelector('p')!.textContent = question;
  document.body.append(dialog);
  dialog.showModal();
  return new Promise<boolean>((resolve) => {
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(dialog.returnValue === 'yes');
    });
  });
}

const NoInput = z.strictObject({});

export function registerWebMcpTools() {
  const context = document.modelContext;
  if (!context) return;
  const inputSchema = { type: 'object', properties: {}, additionalProperties: false };
  void context.registerTool({
    name: 'get_petition_count',
    description: 'Read the number of petition signatures',
    inputSchema,
    annotations: { readOnlyHint: true },
    execute: async () => getPetition(),
  });
  void context.registerTool({
    name: 'sign_petition',
    description: 'Sign the petition for the signed-in user, after they confirm',
    inputSchema,
    execute: async (input) => {
      NoInput.parse(input ?? {});
      if (!(await askConsent('Allow the AI agent to sign the petition as you?'))) {
        return { signed: false, reason: 'User declined' };
      }
      return { signed: true, ...(await signPetition()) };
    },
  });
}