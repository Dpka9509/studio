
'use server';
/**
 * @fileOverview A secure flow to verify if a user has staff privileges.
 *
 * - verifyStaff - A function that checks a user's role in Firestore.
 * - VerifyStaffInput - The input type for the verifyStaff function.
 * - VerifyStaffOutput - The return type for the verifyStaff function.
 */

import {z} from 'genkit';
import {ai} from '@/ai/genkit';
import {db} from '@/lib/firebase-admin';

const VerifyStaffInputSchema = z.object({
  uid: z.string().describe("The user's ID to verify."),
});
export type VerifyStaffInput = z.infer<typeof VerifyStaffInputSchema>;

const VerifyStaffOutputSchema = z.object({
  isStaff: z.boolean().describe('Whether the user has the "staff" role.'),
  name: z.string().optional().describe("The user's display name if they exist."),
  photoURL: z.string().url().optional().describe("The URL for the user's photo.")
});
export type VerifyStaffOutput = z.infer<typeof VerifyStaffOutputSchema>;

export async function verifyStaff(input: VerifyStaffInput): Promise<VerifyStaffOutput> {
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

        if (!userDoc.exists) {
            return { isStaff: false };
        }

        const userData = userDoc.data();
        const isStaff = userData?.role === 'staff';
        
        return { 
            isStaff,
            name: userData?.name,
            photoURL: userData?.photoURL,
        };

    } catch (error: any) {
        console.error("Error verifying staff status in flow:", error);
        // In case of error, default to not being staff for security.
        return { isStaff: false };
    }
  }
);
