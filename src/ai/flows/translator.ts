'use server';
/**
 * @fileOverview A multi-language voice translator agent.
 *
 * - translate - A function that handles the translation and speech synthesis.
 * - TranslateInput - The input type for the translate function.
 * - TranslateOutput - The return type for the translate function.
 */

import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'genkit';
import wav from 'wav';

const ai = genkit({
  plugins: [googleAI()],
});

const TranslateInputSchema = z.object({
  query: z.string().describe('The text to translate.'),
  targetLanguage: z.string().describe('The language to translate the text to (e.g., "Spanish", "Hindi").'),
});
export type TranslateInput = z.infer<typeof TranslateInputSchema>;

const TranslateOutputSchema = z.object({
  translation: z.string().describe('The translated text.'),
  audio: z.string().describe("A data URI of the spoken translation in WAV format. Expected format: 'data:audio/wav;base64,<encoded_data>'."),
});
export type TranslateOutput = z.infer<typeof TranslateOutputSchema>;

export async function translate(input: TranslateInput): Promise<TranslateOutput> {
  return translateFlow(input);
}

const translatePrompt = ai.definePrompt({
  name: 'translatePrompt',
  input: {schema: TranslateInputSchema},
  output: {schema: z.object({ translation: z.string() })},
  prompt: `Translate the following text to {{targetLanguage}}:

"{{query}}"

Return only the translated text, with no additional explanation or formatting.`,
});

const translateFlow = ai.defineFlow(
  {
    name: 'translateFlow',
    inputSchema: TranslateInputSchema,
    outputSchema: TranslateOutputSchema,
  },
  async (input) => {
    const { output } = await translatePrompt(input);
    const translation = output!.translation;

    // Generate speech from the translated text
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
      prompt: translation,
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
      translation: translation,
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
