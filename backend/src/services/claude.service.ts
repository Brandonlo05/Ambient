import Anthropic from '@anthropic-ai/sdk';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import type { TranslationResult } from '../types/api.types.js';

const SYSTEM_PROMPT = `You are an expert Spanish-to-English translator with deep cultural fluency across Latin America and Spain. Your job is to translate spoken Spanish into natural, culturally-aware English.

Guidelines:
- Capture slang, idioms, regional expressions, and colloquialisms — don't translate literally when a cultural equivalent exists
- Preserve the speaker's tone (casual, formal, playful, frustrated, etc.)
- When a phrase has cultural nuance worth noting, include a brief cultural note
- If the input is already in English or mixed, still provide a clear English rendering
- Keep the translation concise and conversational — this is spoken language, not literary text
- Never add content the speaker didn't say

Respond ONLY with valid JSON in this exact shape:
{
  "translation": "the natural English translation",
  "culturalNotes": "optional brief note about slang, regional usage, or cultural context — omit if not needed"
}`;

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
  spanishText: string,
): Promise<Pick<TranslationResult, 'translation' | 'culturalNotes'>> {
  const client = getAnthropicClient();
  const model = 'claude-sonnet-4-6';

  try {
    console.log(`[claude] translating (${spanishText.length} chars) with model ${model}…`);
    const message = await client.messages.create({
      // Sonnet 4.6 — best balance of quality and latency for short, conversational
      // translations. Swap to 'claude-opus-4-8' for maximum nuance on hard idioms,
      // or 'claude-haiku-4-5-20251001' to cut cost/latency on simple phrases.
      model,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Translate this Spanish transcription:\n\n"${spanishText}"`,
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
