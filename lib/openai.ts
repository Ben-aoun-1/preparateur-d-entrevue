import OpenAI from 'openai';
import { retryWithBackoff } from './utils';

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY environment variable is not set');
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  maxRetries: 3, // Built-in retry logic
  timeout: 30000, // 30 second timeout
});

// Wrapper functions with additional retry logic for critical operations

export async function generateChatCompletion(
  messages: OpenAI.Chat.ChatCompletionMessageParam[],
  options?: Partial<OpenAI.Chat.ChatCompletionCreateParams>
) {
  return retryWithBackoff(
    async () => {
      return await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages,
        temperature: 0.7,
        max_tokens: 500,
        ...options,
      });
    },
    3,
    1000
  );
}

export async function transcribeAudio(audioFile: File | Buffer | NodeJS.ReadableStream) {
  return retryWithBackoff(
    async () => {
      return await openai.audio.transcriptions.create({
        file: audioFile as any,
        model: 'whisper-1',
        language: 'en',
      });
    },
    2,
    2000
  );
}

export async function generateSpeech(text: string, voice: 'nova' | 'alloy' | 'echo' = 'nova') {
  return retryWithBackoff(
    async () => {
      return await openai.audio.speech.create({
        model: 'tts-1',
        voice,
        input: text,
        speed: 1.0,
      });
    },
    2,
    1500
  );
}
