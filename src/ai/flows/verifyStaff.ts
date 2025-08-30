
'use server';
/**
 * @fileOverview A secure flow to verify a user's role.
 *
 * - verifyStaffRole - A function that checks if a user has the 'staff' role in Firestore.
 * - VerifyStaffInput - The input type for the verifyStaffRole function.
 * - VerifyStaffOutput - The return type for the verifyStaffRole function.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';
import { db } from '@/lib/firebase-admin';

const ai = genkit({
  plugins: [googleAI()],
});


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
