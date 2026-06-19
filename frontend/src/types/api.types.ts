export interface HealthResponse {
  status: 'ok';
  timestamp: string;
  version: string;
}

export interface TranslationResponse {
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
