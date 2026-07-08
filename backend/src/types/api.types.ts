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

/**
 * Synthesized speech for a translation. Present ONLY when a real TTS provider
 * produced audio — never a placeholder. `base64` is the raw audio payload.
 */
export interface TranslationSpeech {
  format: 'mp3' | 'wav';
  base64: string;
}

export interface TranslationResponse {
  sourceLang: LangCode;
  targetLang: LangCode;
  transcription: string;
  translation: string;
  culturalNotes?: string;
  /** Cloud TTS audio of `translation`. Absent unless TTS_PROVIDER produced it. */
  speech?: TranslationSpeech;
}

/**
 * Document Advocate result. Claude reads an uploaded document image and returns
 * a plain-language translation plus a confident, step-by-step action plan
 * written directly to the user.
 */
export interface DocumentResponse {
  /** Short label of what the document appears to be (e.g. "School notice"). */
  docKind: string;
  /** Plain-language translation of the document in the target language. */
  plainTranslation: string;
  /** Ordered, empowering next-step guidance for the user. */
  actionPlan: string[];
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
  speech?: TranslationSpeech;
}
