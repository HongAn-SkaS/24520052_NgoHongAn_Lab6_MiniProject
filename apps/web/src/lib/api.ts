import { z } from 'zod';
import { auth } from './firebase';

const BASE = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:4000';

export const PostSchema = z.object({
  _id: z.string(),
  authorUid: z.string(),
  caption: z.string(),
  mediaUrl: z.url(),
  createdAt: z.string(),
});
export type Post = z.infer<typeof PostSchema>;
export const CountSchema = z.object({ count: z.number() });

async function request<T>(schema: z.ZodType<T>, path: string, init?: RequestInit) {
  const res = await fetch(BASE + path, init);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return schema.parse(await res.json());
}

async function authed<T>(schema: z.ZodType<T>, path: string, body: unknown) {
  if (!auth.currentUser) throw new Error('Please sign in first');
  const token = await auth.currentUser.getIdToken();
  return request(schema, path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
}

export const getPosts = () => request(z.array(PostSchema), '/api/v2/posts');
export const getPetition = () => request(CountSchema, '/api/v2/petition');
export const signPetition = () => authed(CountSchema, '/api/v2/petition/sign', {});

const Signature = z.object({
  signature: z.string(),
  timestamp: z.number(),
  folder: z.string(),
  allowed_formats: z.string(),
  apiKey: z.string(),
  cloudName: z.string(),
});

export async function createPost(file: File, caption: string, onProgress: (p: number) => void) {
  const { cloudName, apiKey, ...signed } = await authed(Signature, '/api/v2/media/sign', {
    mimeType: file.type,
    size: file.size,
  });
  const form = new FormData();
  form.set('file', file);
  form.set('api_key', apiKey);
  for (const [key, value] of Object.entries(signed)) form.set(key, String(value));

  // XMLHttpRequest because fetch has no upload progress events
  const mediaUrl = await new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`);
    xhr.upload.onprogress = (e) => onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onerror = () => reject(new Error('Upload failed'));
    xhr.onload = () => {
      if (xhr.status !== 200) return reject(new Error('Upload rejected'));
      resolve(z.object({ secure_url: z.url() }).parse(JSON.parse(xhr.responseText)).secure_url);
    };
    xhr.send(form);
  });
  return authed(PostSchema, '/api/v2/posts', { caption, mediaUrl });
}