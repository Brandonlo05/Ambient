/** Shared API types between backend and frontend */

/** Languages with a verified, live translation path in this pilot. */
export type LangCode = 'en' | 'es';

/** Human-readable names used in the Claude system prompt, per language. */
export const LANG_NAMES: Record<LangCode, string> = {
  en: 'English',
  es: 'Spanish',
};

export interface HealthResponse {
  status: 'ok';
  timestamp: string;
  version: string;
}

export interface TranscriptionResponse {
  transcription: string;
}

/**
 * Optional language-pair fields on POST /api/translate (multipart text fields).
 * Absent → defaults to es→en for backward compatibility (e.g. Phone Call Mode).
 */
export interface TranslationRequestFields {
  sourceLang?: LangCode;
  targetLang?: LangCode;
}

export interface TranslationResponse {
  sourceLang: LangCode;
  targetLang: LangCode;
  transcription: string;
  translation: string;
  culturalNotes?: string;
}

export interface ApiErrorResponse {
  error: string;
  code?: string;
}

export type AppState =
  | 'idle'
  | 'recording'
  | 'processing'
  | 'success'
  | 'error';

export interface TranslationResult {
  transcription: string;
  translation: string;
  culturalNotes?: string;
}
