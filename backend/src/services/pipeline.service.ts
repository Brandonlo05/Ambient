import { transcribeSpanishAudio } from './whisper.service.js';
import { translateWithCulturalContext } from './claude.service.js';
import type { TranslationResult } from '../types/api.types.js';

/**
 * Orchestrates the full speech-to-translation pipeline:
 * audio buffer → Whisper transcription → Claude cultural translation
 */
export async function processAudioTranslation(
  audioBuffer: Buffer,
  mimeType: string,
): Promise<TranslationResult> {
  // Step 1 — local Whisper transcription (Spanish audio -> Spanish text).
  console.log(`[pipeline] step 1/2 transcribing (${audioBuffer.length} bytes, ${mimeType})…`);
  const t0 = Date.now();
  const transcription = await transcribeSpanishAudio(audioBuffer, mimeType);
  console.log(`[pipeline] transcription done in ${Date.now() - t0}ms: "${transcription}"`);

  // Step 2 — Claude cultural translation (Spanish text -> English).
  console.log('[pipeline] step 2/2 translating with Claude…');
  const t1 = Date.now();
  const { translation, culturalNotes } =
    await translateWithCulturalContext(transcription);
  console.log(`[pipeline] translation done in ${Date.now() - t1}ms`);

  return {
    transcription,
    translation,
    culturalNotes,
  };
}
