# PROJECT STATE — Ambient (multilingual hospitality translation)

> Snapshot of the application as it exists on disk.
> Git HEAD at time of writing: `a9b41a1` — "Add EN↔ES conversation bridge + commit Path B cloud-STT/CORS migration".

Ambient is a premium QR-launched web app for restaurant tables and service counters. Two people who don't share a language speak naturally; the app transcribes speech in the cloud and returns a **culturally-aware translation** (not literal) plus an optional cultural note. Speech-to-text runs on **Groq cloud STT**; translation runs on the **Anthropic Claude API**.

There are two conversation surfaces:
- **Phone Call Mode** — single-direction, native-call layout, real mic-driven waveform. Speak quietly like a phone call. Defaults Spanish→English.
- **Conversation Bridge** — turn-based, two-sided split screen for talking across a counter. Live pairs: **EN ↔ ES only**.

---

## 1) Completed files and their functionality

### Backend — Express + TypeScript (`/backend`)

| File | Core functionality |
|---|---|
| `src/index.ts` | Entry point: loads `dotenv`, creates the app, `app.listen(PORT)`. |
| `src/app.ts` | Express app: CORS (origins from env + optional Vercel-preview allowance), JSON limit, mounts `/api/health`, `/api/transcribe`, `/api/translate`, then 404 + error handler. |
| `src/config/env.ts` | Zod-validated env. `STT_PROVIDER` (`groq`\|`openai`), `GROQ_API_KEY`/`GROQ_STT_MODEL`, `OPENAI_API_KEY`/`OPENAI_STT_MODEL`, `WHISPER_LANGUAGE` (default fallback), `ANTHROPIC_API_KEY` (required), `CORS_ORIGIN`, `CORS_ALLOW_VERCEL_PREVIEWS`, rate-limit window/max. superRefine requires the key matching the chosen STT provider. |
| `src/config/multer.ts` | In-memory upload, 25 MB / 1 file, audio MIME allow-list. |
| `src/services/whisper.service.ts` | **Cloud STT** (no local Python). `transcribeAudio(buffer, mimeType, sourceLang='es')` posts `FormData` to Groq/OpenAI (`/audio/transcriptions`) with `language: sourceLang`. Maps 401/403→`WHISPER_AUTH_ERROR`, 429→`WHISPER_RATE_LIMIT`, empty→`NO_SPEECH_DETECTED`, else `WHISPER_ERROR`. |
| `src/services/claude.service.ts` | **Cultural translation.** `translateWithCulturalContext(text, sourceLang='es', targetLang='en')`; `buildSystemPrompt(source,target)` generalizes the original Spanish→English prompt to any pair (cultural note written in the **target** language). Model `claude-sonnet-4-6`. Logs full API errors; maps billing 400→`CLAUDE_INSUFFICIENT_CREDITS`. |
| `src/services/pipeline.service.ts` | `processAudioTranslation(buffer, mimeType, sourceLang='es', targetLang='en')` — STT → Claude, with step timing logs. |
| `src/controllers/translate.controller.ts` | Reads optional `sourceLang`/`targetLang` multipart fields, validates against the live set (`en`/`es`) → `UNSUPPORTED_LANG`, rejects equal pair → `SAME_LANG`, defaults `es→en`. Returns `{sourceLang,targetLang,transcription,translation,culturalNotes?}`. |
| `src/controllers/transcribe.controller.ts` | Standalone STT endpoint (`{transcription}`); optional `sourceLang`. |
| `src/middleware/errorHandler.ts` | Multer/Zod/`AppError` → clean JSON, no stack traces; generic 500 fallback. |
| `src/middleware/rateLimiter.ts` | `express-rate-limit` on the translate route. |
| `src/types/api.types.ts` | `LangCode='en'\|'es'`, `LANG_NAMES`, `TranslationRequestFields`, `TranslationResponse`, etc. |

### Frontend — React 19 + Vite + Tailwind, obsidian theme (`/frontend`)

| File | Core functionality |
|---|---|
| `index.html` / `src/App.tsx` | Brand **"Ambient"** (rename complete). Home screen: Phone Call Mode hero, Conversation Bridge entry, service cards, privacy footer. i18n provider (EN/ES). |
| `src/components/ConversationBridge.tsx` | **The bridge.** Top pane rotated 180° (guest), bottom right-side-up (operator). Turn-based: one side taps to talk, the other reads; both panes show the same result to verify. Calls `/api/translate` with `{sourceLang,targetLang}`. `navigator.vibrate([15])` on turn-end. House-language ⇄ toggle. Live pairs EN↔ES; non-live tray picks → "coming soon" toast. |
| `src/components/BridgePane.tsx` | One half: tap-to-talk (labeled in that side's language via `PANE_STRINGS`), live waveform, large-type transcription + translation + cultural note, one-time gold **shimmer** on each new translation, per-side error/retry. |
| `src/components/LanguageTray.tsx` | Horizontal glassmorphism tray of all 10 languages. |
| `src/components/Toast.tsx` | Glassmorphism "Language pairing coming soon to this pilot location." toast. |
| `src/components/PhoneCallMode.tsx` | Single-direction native-call overlay (state machine ready→listening→processing→result/error), real waveform, `/api/translate`. |
| `src/components/WaveformCanvas.tsx` | Real mic-driven Web Audio `AnalyserNode` waveform. |
| `src/components/ServiceCards.tsx`, `LanguageToggle.tsx` | Bilingual service-card grid + EN/ES home toggle. |
| `src/bridge/languages.ts` | `BRIDGE_LANGUAGES` (en, es, zh, tl, vi, ar, fr, ko, ru, de; only en/es `live`), `isLiveLang`, `PANE_STRINGS` (per-language pane copy). |
| `src/hooks/useAudioRecorder.ts` | `MediaRecorder` capture; exposes `getStream()` for the waveform. |
| `src/api/client.ts` | `translateAudio(blob, {sourceLang,targetLang}?)` → multipart POST; `ApiClientError`. |
| `tailwind.config.js` / `src/index.css` | Obsidian palette (#0B0F19), gold micro-accent + glow shadows, `shimmer`/`glow-pulse` animations, `prefers-reduced-motion`. |

---

## 2) Tech stack

- **Frontend:** React 19, TypeScript 5.7, Vite 6, Tailwind 3.4. Browser `MediaRecorder` + Web Audio.
- **Backend:** Node 22, Express 4, TypeScript (ESM), `@anthropic-ai/sdk` 0.105, `multer` 2.2, `zod`, `express-rate-limit`, `cors`, `dotenv`.
- **Speech-to-text:** Groq cloud `whisper-large-v3-turbo` (OpenAI-compatible API) via global `fetch` + `FormData`. ~0.5s for short clips. No local Python/ffmpeg at runtime (a legacy `backend/.venv` exists, gitignored, unused).
- **Translation:** Anthropic Claude `claude-sonnet-4-6`.
- **Secrets (server-side only):** `GROQ_API_KEY` (STT), `ANTHROPIC_API_KEY` (translation). Neither is exposed to the client.

---

## 3) The translation engine — contract

```
Browser (useAudioRecorder → Blob, + sourceLang/targetLang)
  → api/client.ts: POST multipart {audio, sourceLang?, targetLang?}
    → translate.routes.ts → rate limiter → multer.single('audio')
      → translate.controller: validate langs (en/es; UNSUPPORTED_LANG / SAME_LANG; default es→en)
        → pipeline.service.processAudioTranslation(buf, mime, sourceLang, targetLang)
            STEP 1  whisper.service.transcribeAudio(buf, mime, sourceLang)  → Groq STT (language=sourceLang)
            STEP 2  claude.service.translateWithCulturalContext(text, sourceLang, targetLang)
        → res.json({ sourceLang, targetLang, transcription, translation, culturalNotes? })
```

**Success response (`POST /api/translate`):**
```json
{
  "sourceLang": "es",
  "targetLang": "en",
  "transcription": "Oye, ¿me echas la mano?",
  "translation": "Hey, can you give me a hand?",
  "culturalNotes": "'Echar la mano' = to help someone out (Latin American)."
}
```
`culturalNotes` is omitted when not relevant, and is written in the **target** language.

**Error response (any endpoint):** `{ "error": "...user-safe...", "code": "..." }` — no stack traces.
Codes: `MISSING_AUDIO`, `EMPTY_AUDIO`, `AUDIO_TOO_LARGE`, `UNSUPPORTED_FORMAT`, `UNSUPPORTED_LANG`, `SAME_LANG`, `NO_SPEECH_DETECTED`, `WHISPER_AUTH_ERROR`, `WHISPER_RATE_LIMIT`, `WHISPER_ERROR`, `CLAUDE_AUTH_ERROR`, `CLAUDE_RATE_LIMIT`, `CLAUDE_INSUFFICIENT_CREDITS`, `CLAUDE_ERROR`, `RATE_LIMIT_EXCEEDED`, `NOT_FOUND`, `INTERNAL_ERROR`.

**Language support:** Live + verified end-to-end: **ES→EN and EN→ES**. The tray shows 8 more languages (zh, tl, vi, ar, fr, ko, ru, de) for a fully-featured look; selecting any of them shows the honest "coming soon" toast and never fakes a translation.

---

## 4) Next technical steps

### A) Deployment (the immediate goal — code is ready, not yet deployed)
- **Frontend → Vercel** (static Vite build); set `VITE_API_URL` to the backend's public URL.
- **Backend → a Node host** (Render / Railway / Fly — Express isn't a Vercel-serverless drop-in). Set `GROQ_API_KEY`, `ANTHROPIC_API_KEY`, `CORS_ORIGIN` (the Vercel domain), and `CORS_ALLOW_VERCEL_PREVIEWS=true` if using preview deploys.
- Smoke-test `/api/health` and one real `/api/translate` against the deployed URLs.

### B) More language pairs
- Each new pair needs: Groq STT accuracy check for the source language + a real cultural-note quality check (Claude). Promote a tray language from `live:false` to `live:true` in `bridge/languages.ts` and widen `LangCode` only after verifying one real end-to-end translation per direction.
- Chinese (zh) is the most-requested next; its cultural notes and Whisper accuracy are unverified.

### C) Parked feature — menu sticker → notify the waiter
- QR/sticker on the table that, when tapped (e.g. "refill", "dessert", "check"), pings the staff so a guest doesn't have to flag anyone down. Needs a lightweight notification channel (table id → staff view). Not started.

### D) Polish
- Full-duplex / streaming Phone Call Mode (currently single-utterance record→translate).
- `/design-review` pass on the live bridge for final visual QA.
