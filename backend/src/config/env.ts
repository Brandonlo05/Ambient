import { z } from 'zod';

const envSchema = z.object({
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
  // Cloud speech-to-text (Groq, OpenAI-compatible). Server-side only.
  GROQ_API_KEY: z.string().min(1, 'GROQ_API_KEY is required'),
  GROQ_STT_MODEL: z.string().default('whisper-large-v3-turbo'),
  WHISPER_LANGUAGE: z.string().default('es'),
  // Anthropic (Claude) cultural translation. Server-side only — never exposed.
  ANTHROPIC_API_KEY: z.string().min(1, 'ANTHROPIC_API_KEY is required'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900_000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(30),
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
