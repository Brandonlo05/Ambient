/** Languages with a verified, live translation path in this pilot. */
export type LangCode = 'en' | 'es';

export interface HealthResponse {
  status: 'ok';
  timestamp: string;
  version: string;
}

/** Cloud TTS audio of a translation. Absent unless the server produced it. */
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
  speech?: TranslationSpeech;
}

/** Document Advocate result (Claude vision reads an uploaded document image). */
export interface DocumentResponse {
  docKind: string;
  plainTranslation: string;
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
}
