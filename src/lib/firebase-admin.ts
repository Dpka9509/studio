
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import * as admin from 'firebase-admin';

if (!getApps().length) {
    initializeApp({
        credential: admin.credential.applicationDefault(),
    });
}

export const db = getFirestore();
