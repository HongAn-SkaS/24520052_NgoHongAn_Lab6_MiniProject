import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Post } from './models/post.js';

const env = z.object({ MONGODB_URI: z.string().min(1) }).parse(process.env);
const NewPost = z.object({
  caption: z.string().trim().min(1).max(500),
  mediaUrl: z.url({ protocol: /^https$/ }),
});

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));

app.get('/api/v2/posts', async (_req, res) => {
  res.json(await Post.find().sort({ createdAt: -1 }).limit(20).lean());
});

app.post('/api/v2/posts', async (req, res) => {
  const data = NewPost.parse(req.body);
  // Temporary author until Firebase auth (WBS 5.0)
  res.status(201).json(await Post.create({ ...data, authorUid: 'dev-user' }));
});

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof z.ZodError) {
    res.status(400).json({ error: 'Invalid input', issues: err.issues });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
};
app.use(onError);

await mongoose.connect(env.MONGODB_URI);
app.listen(4000, '127.0.0.1', () => console.log('API on http://127.0.0.1:4000'));