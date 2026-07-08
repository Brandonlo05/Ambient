import Anthropic from '@anthropic-ai/sdk';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { LANG_NAMES, type DocumentResponse, type LangCode, type TranslationResult } from '../types/api.types.js';

/**
 * Builds the cultural-translation system prompt for a given language pair. The
 * intent is identical to the original Spanish→English prompt — capture slang,
 * idioms, tone, and add a brief cultural note — just generalized to any
 * source/target. The cultural note is written in the TARGET language so the
 * person reading the translation can understand it.
 */
function buildSystemPrompt(sourceLang: LangCode, targetLang: LangCode): string {
  const source = LANG_NAMES[sourceLang];
  const target = LANG_NAMES[targetLang];
  return `You are an expert ${source}-to-${target} translator with deep cultural fluency. Your job is to translate spoken ${source} into natural, culturally-aware ${target}.

Guidelines:
- Capture slang, idioms, regional expressions, and colloquialisms — don't translate literally when a cultural equivalent exists
- Preserve the speaker's tone (casual, formal, playful, frustrated, etc.)
- When a phrase has cultural nuance worth noting, include a brief cultural note
- If the input is already in ${target} or mixed, still provide a clear ${target} rendering
- Keep the translation concise and conversational — this is spoken language, not literary text
- Never add content the speaker didn't say

Respond ONLY with valid JSON in this exact shape:
{
  "translation": "the natural ${target} translation",
  "culturalNotes": "optional brief note (written in ${target}) about slang, regional usage, or cultural context — omit if not needed"
}`;
}

let anthropicClient: Anthropic | null = null;

function getAnthropicClient(): Anthropic {
  if (!anthropicClient) {
    anthropicClient = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  }
  return anthropicClient;
}

interface ClaudeTranslationPayload {
  translation: string;
  culturalNotes?: string;
}

function parseClaudeResponse(text: string): ClaudeTranslationPayload {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new AppError(
      'Translation could not be completed. Please try again.',
      502,
      'CLAUDE_PARSE_ERROR',
    );
  }

  try {
    const parsed = JSON.parse(jsonMatch[0]) as ClaudeTranslationPayload;

    if (!parsed.translation || typeof parsed.translation !== 'string') {
      throw new Error('Missing translation field');
    }

    return {
      translation: parsed.translation.trim(),
      culturalNotes: parsed.culturalNotes?.trim() || undefined,
    };
  } catch {
    throw new AppError(
      'Translation could not be completed. Please try again.',
      502,
      'CLAUDE_PARSE_ERROR',
    );
  }
}

export async function translateWithCulturalContext(
  sourceText: string,
  sourceLang: LangCode = 'es',
  targetLang: LangCode = 'en',
): Promise<Pick<TranslationResult, 'translation' | 'culturalNotes'>> {
  const client = getAnthropicClient();
  const model = 'claude-sonnet-4-6';

  try {
    console.log(
      `[claude] translating ${sourceLang}→${targetLang} (${sourceText.length} chars) with model ${model}…`,
    );
    const message = await client.messages.create({
      // Sonnet 4.6 — best balance of quality and latency for short, conversational
      // translations. Swap to 'claude-opus-4-8' for maximum nuance on hard idioms,
      // or 'claude-haiku-4-5-20251001' to cut cost/latency on simple phrases.
      model,
      max_tokens: 1024,
      system: buildSystemPrompt(sourceLang, targetLang),
      messages: [
        {
          role: 'user',
          content: `Translate this ${LANG_NAMES[sourceLang]} transcription:\n\n"${sourceText}"`,
        },
      ],
    });
    console.log('[claude] translation received');

    const textBlock = message.content.find((block) => block.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      throw new AppError(
        'Translation could not be completed. Please try again.',
        502,
        'CLAUDE_EMPTY_RESPONSE',
      );
    }

    return parseClaudeResponse(textBlock.text);
  } catch (error) {
    if (error instanceof AppError) throw error;

    if (error instanceof Anthropic.APIError) {
      // Log the FULL underlying error so the real cause is never hidden: HTTP
      // status, the SDK message, and the raw error body the API returned.
      console.error(
        '[claude] API error:',
        'status=', error.status,
        'message=', error.message,
        'body=', JSON.stringify((error as { error?: unknown }).error ?? null),
      );

      if (error.status === 401) {
        throw new AppError(
          'Translation service is temporarily unavailable.',
          503,
          'CLAUDE_AUTH_ERROR',
        );
      }
      if (error.status === 429) {
        throw new AppError(
          'Translation service is busy. Please try again shortly.',
          429,
          'CLAUDE_RATE_LIMIT',
        );
      }
      // Out-of-credits / billing shows up as a 400 invalid_request_error whose
      // message mentions "credit balance". Surface it as a distinct, actionable
      // case instead of a vague generic error.
      if (error.status === 400 && /credit balance|billing/i.test(error.message)) {
        throw new AppError(
          'Translation is unavailable: the Anthropic account is out of credits. Add credits in the Anthropic Console.',
          402,
          'CLAUDE_INSUFFICIENT_CREDITS',
        );
      }
      throw new AppError(
        'Could not translate your recording. Please try again.',
        502,
        'CLAUDE_ERROR',
      );
    }

    console.error('[claude] Unexpected error:', error);
    throw new AppError(
      'Could not translate your recording. Please try again.',
      502,
      'CLAUDE_ERROR',
    );
  }
}

// ── Document Advocate (Claude vision) ────────────────────────────────────────

type ImageMediaType = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif';

function buildDocumentPrompt(targetLang: LangCode): string {
  const target = LANG_NAMES[targetLang];
  return `You are Ambient's Document Advocate. A person has photographed an official document (a school notice, government letter, bill, medical form, etc.) that they may not fully understand, possibly in a language they don't read well. Your job is to make them feel informed, capable, and IN CONTROL.

Write everything in ${target}.

Do two things:
1. plainTranslation: a clear, plain-language rendering of what the document says — no jargon, warm and direct. If parts are unreadable, say so plainly.
2. actionPlan: an ordered list of confident, concrete next steps written directly to the reader ("Guarda esta carta…", "Llama al número…"). Make each step feel doable and empowering, like a knowledgeable friend has their back.

Hard rules:
- Base everything ONLY on what is actually visible in the image. NEVER invent dates, names, amounts, case numbers, or deadlines that aren't shown.
- This is helpful information, NOT legal, medical, or financial advice. When the document is legal/medical/immigration-related, include a step to consult a licensed professional (and, if relevant, that they have the right to ask for an interpreter).
- If there is no readable text, set plainTranslation to a brief note saying so and actionPlan to an empty array.

Respond ONLY with valid JSON in this exact shape:
{
  "docKind": "short label of the document type in ${target}",
  "plainTranslation": "the plain-language translation in ${target}",
  "actionPlan": ["step 1 in ${target}", "step 2", "..."]
}`;
}

function parseDocumentResponse(text: string): DocumentResponse {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new AppError('Could not read the document. Please try a clearer photo.', 502, 'CLAUDE_PARSE_ERROR');
  }
  try {
    const parsed = JSON.parse(jsonMatch[0]) as Partial<DocumentResponse>;
    if (typeof parsed.plainTranslation !== 'string') throw new Error('missing plainTranslation');
    const actionPlan = Array.isArray(parsed.actionPlan)
      ? parsed.actionPlan.filter((s): s is string => typeof s === 'string')
      : [];
    return {
      docKind: typeof parsed.docKind === 'string' && parsed.docKind.trim() ? parsed.docKind.trim() : 'Document',
      plainTranslation: parsed.plainTranslation.trim(),
      actionPlan,
    };
  } catch {
    throw new AppError('Could not read the document. Please try a clearer photo.', 502, 'CLAUDE_PARSE_ERROR');
  }
}

export async function analyzeDocument(
  imageBase64: string,
  mediaType: ImageMediaType,
  targetLang: LangCode = 'es',
): Promise<DocumentResponse> {
  const client = getAnthropicClient();
  const model = 'claude-sonnet-4-6';

  try {
    console.log(`[claude] analyzing document → ${targetLang} (${mediaType}, ${imageBase64.length} b64 chars)…`);
    const message = await client.messages.create({
      model,
      max_tokens: 1500,
      system: buildDocumentPrompt(targetLang),
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: mediaType, data: imageBase64 } },
            { type: 'text', text: 'Read this document and respond in the exact JSON shape specified.' },
          ],
        },
      ],
    });
    console.log('[claude] document analysis received');

    const textBlock = message.content.find((block) => block.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      throw new AppError('Could not read the document. Please try again.', 502, 'CLAUDE_EMPTY_RESPONSE');
    }
    return parseDocumentResponse(textBlock.text);
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error instanceof Anthropic.APIError) {
      console.error('[claude] document API error:', error.status, error.message);
      if (error.status === 401) throw new AppError('Document service is temporarily unavailable.', 503, 'CLAUDE_AUTH_ERROR');
      if (error.status === 429) throw new AppError('Document service is busy. Please try again shortly.', 429, 'CLAUDE_RATE_LIMIT');
      if (error.status === 400 && /credit balance|billing/i.test(error.message)) {
        throw new AppError('Document reading is unavailable: the account is out of credits.', 402, 'CLAUDE_INSUFFICIENT_CREDITS');
      }
      throw new AppError('Could not analyze the document. Please try again.', 502, 'CLAUDE_ERROR');
    }
    console.error('[claude] Unexpected document error:', error);
    throw new AppError('Could not analyze the document. Please try again.', 502, 'CLAUDE_ERROR');
  }
}
