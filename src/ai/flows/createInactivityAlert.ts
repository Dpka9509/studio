
'use server';
/**
 * @fileOverview A flow to create a notification when a user is inactive.
 *
 * - createInactivityAlert - A function that creates a notification document in Firestore.
 * - CreateInactivityAlertInput - The input type for the createInactivityAlert function.
 * - CreateInactivityAlertOutput - The return type for the createInactivityAlert function.
 */

import {z} from 'genkit';
import { db } from '@/lib/firebase-admin';
import { ai } from '@/ai/genkit';
import { serverTimestamp } from 'firebase-admin/firestore';


const CreateInactivityAlertInputSchema = z.object({
  uid: z.string().describe("The user's ID."),
  userName: z.string().describe("The user's name."),
  placeName: z.string().describe("The user's last known location name."),
});
export type CreateInactivityAlertInput = z.infer<typeof CreateInactivityAlertInputSchema>;

const CreateInactivityAlertOutputSchema = z.object({
  success: z.boolean().describe('Whether the alert creation was successful.'),
  notificationId: z.string().optional().describe('The ID of the created notification document.'),
  message: z.string().optional().describe('An optional message.'),
});
export type CreateInactivityAlertOutput = z.infer<typeof CreateInactivityAlertOutputSchema>;


export async function createInactivityAlert(input: CreateInactivityAlertInput): Promise<CreateInactivityAlertOutput> {
    return createInactivityAlertFlow(input);
}


const createInactivityAlertFlow = ai.defineFlow(
  {
    name: 'createInactivityAlertFlow',
    inputSchema: CreateInactivityAlertInputSchema,
    outputSchema: CreateInactivityAlertOutputSchema,
  },
  async ({ uid, userName, placeName }) => {
    try {
        const notificationData = {
            type: "panic_alert", // Treat as a high-priority alert for admins
            title: "User Inactivity Detected",
            message: `User ${userName} has been inactive for 45 minutes. Last known location: ${placeName}.`,
            userId: uid,
            createdAt: serverTimestamp(),
            read: false,
        };

        const docRef = await db.collection("notifications").add(notificationData);

        return { success: true, notificationId: docRef.id };
    } catch (error: any) {
        console.error("Error creating inactivity alert in flow:", error);
        return { success: false, message: error.message || "An unknown error occurred." };
    }
  }
);
