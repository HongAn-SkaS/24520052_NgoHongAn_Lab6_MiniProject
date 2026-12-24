import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

const env = import.meta.env;
// Demo fallbacks let CI render the UI without real keys
const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY ?? 'demo-key',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? 'demo.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID ?? 'demo',
  appId: env.VITE_FIREBASE_APP_ID ?? 'demo',
});
export const auth = getAuth(app);
export const signIn = () => signInWithPopup(auth, new GoogleAuthProvider());