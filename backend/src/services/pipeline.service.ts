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
  const transcription = await transcribeSpanishAudio(audioBuffer, mimeType);
  const { translation, culturalNotes } =
    await translateWithCulturalContext(transcription);

  return {
    transcription,
    translation,
    culturalNotes,
  };
}
