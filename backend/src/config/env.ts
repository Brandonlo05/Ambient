import { z } from 'zod';

const envSchema = z
  .object({
    PORT: z.coerce.number().default(3001),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    // Comma-separated list of allowed frontend origins. In production, set this to
    // your deployed frontend URL(s), e.g. "https://ambient.vercel.app".
    CORS_ORIGIN: z.string().default('http://localhost:5173'),
    // Allow Vercel preview deploys (https://<branch>-<hash>.vercel.app) through CORS
    // without listing each one. Off by default; turn on for Vercel-hosted frontends.
    CORS_ALLOW_VERCEL_PREVIEWS: z
      .string()
      .default('false')
      .transform((v) => v === 'true' || v === '1'),
    // Cloud speech-to-text provider. No local Python worker — network API only.
    STT_PROVIDER: z.enum(['groq', 'openai']).default('groq'),
    GROQ_API_KEY: z.string().optional(),
    GROQ_STT_MODEL: z.string().default('whisper-large-v3-turbo'),
    OPENAI_API_KEY: z.string().optional(),
    OPENAI_STT_MODEL: z.string().default('whisper-1'),
    WHISPER_LANGUAGE: z.string().default('es'),
    // Cloud text-to-speech. `none` = frontend uses native speechSynthesis.
    // `groq`/`openai` = server synthesizes audio and returns it inline.
    TTS_PROVIDER: z.enum(['none', 'groq', 'openai']).default('none'),
    // Groq TTS = Orpheus (English/Arabic only, and requires one-time terms
    // acceptance in the Groq console). No Spanish model as of this writing, so
    // `none` (native on-device voice) is the honest default for the EN↔ES pilot.
    GROQ_TTS_MODEL: z.string().default('canopylabs/orpheus-v1-english'),
    GROQ_TTS_VOICE: z.string().default('tara'),
    // OpenAI TTS is multilingual (covers en + es) — the recommended cloud path.
    OPENAI_TTS_MODEL: z.string().default('gpt-4o-mini-tts'),
    OPENAI_TTS_VOICE: z.string().default('alloy'),
    // Anthropic (Claude) cultural translation. Server-side only — never exposed.
    ANTHROPIC_API_KEY: z.string().min(1, 'ANTHROPIC_API_KEY is required'),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900_000),
    RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(30),
  })
  .superRefine((data, ctx) => {
    if (data.STT_PROVIDER === 'groq' && !data.GROQ_API_KEY?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['GROQ_API_KEY'],
        message: 'GROQ_API_KEY is required when STT_PROVIDER=groq',
      });
    }
    if (data.STT_PROVIDER === 'openai' && !data.OPENAI_API_KEY?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['OPENAI_API_KEY'],
        message: 'OPENAI_API_KEY is required when STT_PROVIDER=openai',
      });
    }
    // TTS providers reuse the same vendor keys as STT.
    if (data.TTS_PROVIDER === 'groq' && !data.GROQ_API_KEY?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['GROQ_API_KEY'],
        message: 'GROQ_API_KEY is required when TTS_PROVIDER=groq',
      });
    }
    if (data.TTS_PROVIDER === 'openai' && !data.OPENAI_API_KEY?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['OPENAI_API_KEY'],
        message: 'OPENAI_API_KEY is required when TTS_PROVIDER=openai',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    console.error(`Environment validation failed:\n${formatted}`);
    process.exit(1);
  }

  return result.data;
}

export const env = loadEnv();

export const corsOrigins = env.CORS_ORIGIN.split(',').map((o) => o.trim());
