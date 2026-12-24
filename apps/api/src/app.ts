import cors from 'cors';
import { v2 as cloudinary } from 'cloudinary';
import express, { type ErrorRequestHandler, type RequestHandler } from 'express';
import { z } from 'zod';
import { Petition } from './models/petition.js';
import { Post } from './models/post.js';

export type Config = {
  webOrigin: string;
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  verifyToken: (token: string) => Promise<{ uid: string }>;
  notify: (channel: string, event: string, data: unknown) => Promise<unknown>;
};

export function createApp(config: Config) {
  const app = express();
  app.use(cors({ origin: config.webOrigin }));
  app.use(express.json({ limit: '10kb' }));

  const requireAuth: RequestHandler = async (req, res, next) => {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
    if (!token) return void res.status(401).json({ error: 'Missing token' });
    try {
      res.locals.uid = (await config.verifyToken(token)).uid;
    } catch {
      return void res.status(401).json({ error: 'Invalid token' });
    }
    next();
  };

  const SignRequest = z.object({
    mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
    size: z.number().int().positive().max(5 * 1024 * 1024),
  });
  const mediaPrefix = `https://res.cloudinary.com/${config.cloudName}/`;
  const NewPost = z.object({
    caption: z.string().trim().min(1).max(500),
    mediaUrl: z.url().startsWith(mediaPrefix),
  });

  app.get('/api/v2/posts', async (_req, res) => {
    res.json(await Post.find().sort({ createdAt: -1 }).limit(20).lean());
  });

  app.post('/api/v2/posts', requireAuth, async (req, res) => {
    const data = NewPost.parse(req.body);
    res.status(201).json(await Post.create({ ...data, authorUid: res.locals.uid }));
  });

  app.post('/api/v2/media/sign', requireAuth, (req, res) => {
    SignRequest.parse(req.body);
    const params = {
      timestamp: Math.round(Date.now() / 1000),
      folder: 'evidence-feed',
      allowed_formats: 'jpg,png,webp',
    };
    res.json({
      ...params,
      signature: cloudinary.utils.api_sign_request(params, config.apiSecret),
      apiKey: config.apiKey,
      cloudName: config.cloudName,
    });
  });

  app.get('/api/v2/petition', async (_req, res) => {
    const doc = await Petition.findById('justice').lean();
    res.json({ count: doc?.count ?? 0 });
  });

  app.post('/api/v2/petition/sign', requireAuth, async (_req, res) => {
    const uid = String(res.locals.uid);
    // Atomic: the filter stops the same user from counting twice
    const updated = await Petition.findOneAndUpdate(
      { _id: 'justice', signers: { $ne: uid } },
      { $inc: { count: 1 }, $push: { signers: uid } },
      { new: true },
    ).lean();
    const doc = updated ?? (await Petition.findById('justice').lean());
    const body = { count: doc?.count ?? 0 };
    if (updated) await config.notify('petition', 'updated', body);
    res.json(body);
  });

  const onError: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof z.ZodError) {
      return void res.status(400).json({ error: 'Invalid input', issues: err.issues });
    }
    const status = typeof err?.status === 'number' ? err.status : 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: status === 500 ? 'Internal server error' : 'Bad request' });
  };
  app.use(onError);
  return app;
}