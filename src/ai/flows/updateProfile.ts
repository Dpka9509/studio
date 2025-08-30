
'use server';
/**
 * @fileOverview A secure flow to update a user's profile.
 *
 * - updateProfile - A function that updates a user's profile in Firestore.
 * - UpdateProfileInput - The input type for the updateProfile function.
 * - UpdateProfileOutput - The return type for the updateProfile function.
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

const db = getFirestore();

const UpdateProfileInputSchema = z.object({
  uid: z.string().describe("The user's ID."),
  name: z.string().describe("The user's new name."),
  email: z.string().email().describe("The user's new email."),
  photoURL: z.string().url().describe("The user's new photo URL."),
});
export type UpdateProfileInput = z.infer<typeof UpdateProfileInputSchema>;

const UpdateProfileOutputSchema = z.object({
  success: z.boolean().describe('Whether the update was successful.'),
  message: z.string().optional().describe('An optional message.'),
});
export type UpdateProfileOutput = z.infer<typeof UpdateProfileOutputSchema>;

export async function updateProfile(input: UpdateProfileInput): Promise<UpdateProfileOutput> {
  return updateProfileFlow(input);
}

const updateProfileFlow = ai.defineFlow(
  {
    name: 'updateProfileFlow',
    inputSchema: UpdateProfileInputSchema,
    outputSchema: UpdateProfileOutputSchema,
  },
  async ({ uid, name, email, photoURL }) => {
    try {
        const userDocRef = db.collection('users').doc(uid);
        await userDocRef.update({
            name,
            email,
            photoURL,
        });

        return { success: true };
    } catch (error: any) {
        console.error("Error updating profile in flow:", error);
        return { success: false, message: error.message || "An unknown error occurred." };
    }
  }
);
