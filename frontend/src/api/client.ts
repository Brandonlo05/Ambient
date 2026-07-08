import type { ApiErrorResponse, DocumentResponse, LangCode, TranslationResponse } from '../types/api.types';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

async function parseErrorResponse(response: Response): Promise<ApiClientError> {
  try {
    const body = (await response.json()) as ApiErrorResponse;
    return new ApiClientError(
      body.error ?? 'Something went wrong. Please try again.',
      body.code,
      response.status,
    );
  } catch {
    return new ApiClientError(
      'Something went wrong. Please try again.',
      'UNKNOWN_ERROR',
      response.status,
    );
  }
}

export interface TranslateOptions {
  sourceLang: LangCode;
  targetLang: LangCode;
}

export async function translateAudio(
  audioBlob: Blob,
  opts?: TranslateOptions,
): Promise<TranslationResponse> {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'recording.webm');
  // Optional language pair. Omitted → backend defaults to es→en.
  if (opts) {
    formData.append('sourceLang', opts.sourceLang);
    formData.append('targetLang', opts.targetLang);
  }

  const response = await fetch(`${API_BASE}/api/translate`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return response.json() as Promise<TranslationResponse>;
}

/** Send a document image to Claude vision; get a plain translation + action plan. */
export async function analyzeDocument(
  image: File,
  targetLang: LangCode = 'es',
): Promise<DocumentResponse> {
  const formData = new FormData();
  formData.append('image', image, image.name || 'document');
  formData.append('targetLang', targetLang);

  const response = await fetch(`${API_BASE}/api/document`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return response.json() as Promise<DocumentResponse>;
}

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/api/health`);
    return response.ok;
  } catch {
    return false;
  }
}
