import { transcribeAudio } from './whisper.service.js';
import { translateWithCulturalContext } from './claude.service.js';
import { synthesizeSpeech } from './tts.service.js';
import { env } from '../config/env.js';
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

  // Step 3 (optional) — cloud TTS of the translation. Never blocks: on any
  // failure `speech` is undefined and the client falls back to native voice.
  let speech: TranslationResult['speech'];
  if (env.TTS_PROVIDER !== 'none') {
    const t2 = Date.now();
    speech = await synthesizeSpeech(translation, targetLang);
    console.log(
      `[pipeline] step 3/3 tts ${env.TTS_PROVIDER} ${targetLang}: ${speech ? `${Date.now() - t2}ms` : 'unavailable'}`,
    );
  }

  return {
    transcription,
    translation,
    culturalNotes,
    speech,
  };
}
