'use server';
/**
 * @fileOverview A conversational AI agent that can chat in multiple languages.
 *
 * - chitchat - A function that handles the conversation and speech synthesis.
 * - ChitChatInput - The input type for the chitchat function.
 * - ChitChatOutput - The return type for the chitchat function.
 */

import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';
import wav from 'wav';

const ai = genkit({
  plugins: [googleAI()],
});


const ChitChatInputSchema = z.object({
  query: z.string().describe('The user\'s message.'),
  language: z.string().describe('The language the user is speaking in (e.g., "Spanish", "Hindi").'),
});
export type ChitChatInput = z.infer<typeof ChitChatInputSchema>;

const ChitChatOutputSchema = z.object({
  response: z.string().describe('The AI\'s response text.'),
  audio: z.string().describe("A data URI of the spoken response in WAV format. Expected format: 'data:audio/wav;base64,<encoded_data>'."),
});
export type ChitChatOutput = z.infer<typeof ChitChatOutputSchema>;

export async function chitchat(input: ChitChatInput): Promise<ChitChatOutput> {
  return chitchatFlow(input);
}

const chatPrompt = ai.definePrompt({
  name: 'chitchatPrompt',
  input: {schema: ChitChatInputSchema},
  output: {schema: z.object({ response: z.string() })},
  prompt: `You are a friendly and helpful voice assistant. Respond to the user's query concisely in the same language they are using.

Language: {{language}}
Query: "{{query}}"

Respond only with the text for your answer, with no additional explanation or formatting.`,
});

const chitchatFlow = ai.defineFlow(
  {
    name: 'chitchatFlow',
    inputSchema: ChitChatInputSchema,
    outputSchema: ChitChatOutputSchema,
  },
  async (input) => {
    const { output } = await chatPrompt(input);
    const responseText = output!.response;

    // Generate speech from the response text
    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' },
          },
        },
      },
      prompt: responseText,
    });

    if (!media) {
      throw new Error('No audio media returned from the text-to-speech model.');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    
    const wavAudioBase64 = await toWav(audioBuffer);

    return {
      response: responseText,
      audio: 'data:audio/wav;base64,' + wavAudioBase64,
    };
  }
);


async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
