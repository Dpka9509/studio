
'use server';
/**
 * @fileOverview A flow to get a human-readable place name from coordinates.
 *
 * - getPlaceName - A function that takes latitude and longitude and returns a display name.
 * - GetPlaceNameInput - The input type for the getPlaceName function.
 * - GetPlaceNameOutput - The return type for the getPlaceName function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GetPlaceNameInputSchema = z.object({
  lat: z.number().describe('The latitude.'),
  lng: z.number().describe('The longitude.'),
});
export type GetPlaceNameInput = z.infer<typeof GetPlaceNameInputSchema>;

const GetPlaceNameOutputSchema = z.object({
  placeName: z.string().describe('The human-readable place name.'),
});
export type GetPlaceNameOutput = z.infer<typeof GetPlaceNameOutputSchema>;

export async function getPlaceName(
  input: GetPlaceNameInput
): Promise<GetPlaceNameOutput> {
  return getPlaceNameFlow(input);
}

const getPlaceNameFlow = ai.defineFlow(
  {
    name: 'getPlaceNameFlow',
    inputSchema: GetPlaceNameInputSchema,
    outputSchema: GetPlaceNameOutputSchema,
  },
  async ({ lat, lng }) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
        {
          headers: {
            'User-Agent': 'Firebase-Studio-Tourist-Safety-App/1.0',
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to fetch place name: ${response.status} ${response.statusText} - ${errorText}`
        );
      }

      const data = await response.json();
      const placeName = data?.display_name || 'Unknown Location';
      
      return { placeName };

    } catch (error: any) {
      console.error('Error in getPlaceNameFlow:', error);
      // Return a default value on error to avoid breaking the client
      return { placeName: 'Could not determine location' };
    }
  }
);
