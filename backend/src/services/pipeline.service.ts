import { transcribeAudio } from './whisper.service.js';
import { translateWithCulturalContext } from './claude.service.js';
import type { LangCode, TranslationResult } from '../types/api.types.js';

/**
 * Orchestrates the full speech-to-translation pipeline for a language pair:
 * audio buffer → cloud STT (in sourceLang) → Claude cultural translation
 * (sourceLang → targetLang). Defaults es→en for backward compatibility.
 */
export async function processAudioTranslation(
  audioBuffer: Buffer,
  mimeType: string,
  sourceLang: LangCode = 'es',
  targetLang: LangCode = 'en',
): Promise<TranslationResult> {
  // Step 1 — cloud STT, transcribing in the source language.
  console.log(
    `[pipeline] step 1/2 transcribing ${sourceLang} (${audioBuffer.length} bytes, ${mimeType})…`,
  );
  const t0 = Date.now();
  const transcription = await transcribeAudio(audioBuffer, mimeType, sourceLang);
  console.log(`[pipeline] transcription done in ${Date.now() - t0}ms: "${transcription}"`);

  // Step 2 — Claude cultural translation, sourceLang → targetLang.
  console.log(`[pipeline] step 2/2 translating ${sourceLang}→${targetLang} with Claude…`);
  const t1 = Date.now();
  const { translation, culturalNotes } = await translateWithCulturalContext(
    transcription,
    sourceLang,
    targetLang,
  );
  console.log(`[pipeline] translation done in ${Date.now() - t1}ms`);

  return {
    transcription,
    translation,
    culturalNotes,
  };
}
