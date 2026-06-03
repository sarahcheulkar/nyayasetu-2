// ── Firebase Configuration ──
// NyayaSetu — न्यायसेतु | Bridge to Justice
// Firebase Spark (Free) Plan

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDRtgo6FxicT4pZDwwMLsveDc5_VoTXM",
  authDomain: "nyayasetu-231327.firebaseapp.com",
  projectId: "nyayasetu-231327",
  storageBucket: "nyayasetu-231327.firebasestorage.app",
  messagingSenderId: "409921627004",
  appId: "1:409921627004:web:0e0756d4ad6986ff237af9",
  measurementId: "G-YSXERLFDHJ"
};

let app, auth, db, storage;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  if (storage) {
    storage.maxUploadRetryTime = 8000;
    storage.maxOperationRetryTime = 8000;
  }
  console.log('[Firebase] Initialized successfully ✅');
} catch (error) {
  console.error('[Firebase] Failed to initialize:', error);
  // Create null placeholders so the app doesn't crash
  app = null;
  auth = null;
  db = null;
  storage = null;
}

export { auth, db, storage };
export default app;
