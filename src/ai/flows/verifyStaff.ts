
'use server';
/**
 * @fileOverview A secure flow to verify a user's role. This file also handles Firebase Admin initialization.
 *
 * - verifyStaffRole - A function that checks if a user has the 'staff' role in Firestore.
 * - VerifyStaffInput - The input type for the verifyStaffRole function.
 * - VerifyStaffOutput - The return type for the verifyStaffRole function.
 * - db - The initialized Firestore database instance.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { credential } from 'firebase-admin';

// Initialize Firebase Admin SDK if not already initialized
if (!getApps().length) {
    initializeApp({
        credential: credential.applicationDefault(),
    });
}

// Export the initialized db instance for other flows to use
export const db = getFirestore();


const VerifyStaffInputSchema = z.object({
  uid: z.string().describe('The user ID to verify.'),
});
export type VerifyStaffInput = z.infer<typeof VerifyStaffInputSchema>;

const VerifyStaffOutputSchema = z.object({
  isStaff: z.boolean().describe('Whether the user is a staff member.'),
});
export type VerifyStaffOutput = z.infer<typeof VerifyStaffOutputSchema>;

export async function verifyStaffRole(input: VerifyStaffInput): Promise<VerifyStaffOutput> {
  return verifyStaffFlow(input);
}


const verifyStaffFlow = ai.defineFlow(
  {
    name: 'verifyStaffFlow',
    inputSchema: VerifyStaffInputSchema,
    outputSchema: VerifyStaffOutputSchema,
  },
  async ({ uid }) => {
    try {
        const userDocRef = db.collection('users').doc(uid);
        const userDoc = await userDocRef.get();

        if (userDoc.exists && userDoc.data()?.role === 'staff') {
            return { isStaff: true };
        }
        return { isStaff: false };
    } catch (error) {
        console.error("Error verifying staff role in flow:", error);
        // In case of an error (e.g., Firestore not reachable), default to not being staff.
        return { isStaff: false };
    }
  }
);
