import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { createApp } from './app.js';

const app = createApp({
  webOrigin: 'http://localhost:5173',
  cloudName: 'demo',
  apiKey: 'test-key',
  apiSecret: 'test-secret',
  verifyToken: async (token) => {
    if (token !== 'good') throw new Error('bad token');
    return { uid: 'u1' };
  },
  notify: async () => undefined,
});
const server = app.listen(0);
let base = '';
beforeAll(() => {
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => void server.close());

const sign = (token: string, body: unknown) =>
  fetch(`${base}/api/v2/media/sign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });

test('rejects a bad token with 401', async () => {
  expect((await sign('bad', {})).status).toBe(401);
});
test('rejects a file over 5MB with 400', async () => {
  expect((await sign('good', { mimeType: 'image/png', size: 6_000_000 })).status).toBe(400);
});
test('signs a valid request without leaking the secret', async () => {
  const res = await sign('good', { mimeType: 'image/png', size: 100 });
  expect(res.status).toBe(200);
  expect(await res.text()).not.toContain('test-secret');
});