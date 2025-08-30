
'use server';

import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: "user-login-g4v86.firebaseapp.com",
  projectId: "user-login-g4v86",
  storageBucket: "user-login-g4v86.firebasestorage.app",
  messagingSenderId: "1040904286262",
  appId: "1:1040904286262:web:410dd0760564f010f5e897",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
