import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import mongoose from 'mongoose';
import Pusher from 'pusher';
import { z } from 'zod';
import { createApp } from './app.js';
import { Petition } from './models/petition.js';
import { Post } from './models/post.js';
import { setServers } from 'node:dns/promises';

const env = z
  .object({
    MONGODB_URI: z.string().min(1),
    FIREBASE_PROJECT_ID: z.string().min(1),
    CLOUDINARY_CLOUD_NAME: z.string().min(1),
    CLOUDINARY_API_KEY: z.string().min(1),
    CLOUDINARY_API_SECRET: z.string().min(1),
    PUSHER_APP_ID: z.string().min(1),
    PUSHER_KEY: z.string().min(1),
    PUSHER_SECRET: z.string().min(1),
    PUSHER_CLUSTER: z.string().min(1),
    WEB_ORIGIN: z.url().default('http://localhost:5173'),
    PORT: z.coerce.number().default(4000),
    HOST: z.string().default('127.0.0.1'),
  })
  .parse(process.env);

initializeApp({ projectId: env.FIREBASE_PROJECT_ID });
const pusher = new Pusher({
  appId: env.PUSHER_APP_ID,
  key: env.PUSHER_KEY,
  secret: env.PUSHER_SECRET,
  cluster: env.PUSHER_CLUSTER,
  useTLS: true,
});

// Some local DNS resolvers fail on SRV lookups
setServers(['8.8.8.8', '1.1.1.1']);
await mongoose.connect(env.MONGODB_URI);
await Petition.updateOne({ _id: 'justice' }, { $setOnInsert: { count: 0 } }, { upsert: true });

// MongoDB Change Stream -> Pusher (needs a replica set, Atlas provides one)
Post.watch([{ $match: { operationType: 'insert' } }]).on('change', (change) => {
  if (change.operationType !== 'insert') return;
  pusher.trigger('posts', 'inserted', change.fullDocument).catch(console.error);
});

createApp({
  webOrigin: env.WEB_ORIGIN,
  cloudName: env.CLOUDINARY_CLOUD_NAME,
  apiKey: env.CLOUDINARY_API_KEY,
  apiSecret: env.CLOUDINARY_API_SECRET,
  verifyToken: (token) => getAuth().verifyIdToken(token),
  notify: (channel, event, data) => pusher.trigger(channel, event, data).catch(console.error),
}).listen(env.PORT, env.HOST, () => console.log(`API on port ${env.PORT}`));