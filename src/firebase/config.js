// ── Firebase Configuration ──
// NyayaSetu — न्यायसेतु | Bridge to Justice
// Firebase Spark (Free) Plan

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCxeceCniQAU-OPt5OCjgxaB8-qvIMv5Io",
  authDomain: "nyayasetu-2c98c.firebaseapp.com",
  projectId: "nyayasetu-2c98c",
  storageBucket: "nyayasetu-2c98c.firebasestorage.app",
  messagingSenderId: "985827277699",
  appId: "1:985827277699:web:f0fe53c1179e88a8acd4b6",
  measurementId: "G-8DS4MQ9SDV"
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
