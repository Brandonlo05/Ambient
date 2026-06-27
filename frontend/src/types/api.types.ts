/** Languages with a verified, live translation path in this pilot. */
export type LangCode = 'en' | 'es';

export interface HealthResponse {
  status: 'ok';
  timestamp: string;
  version: string;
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
