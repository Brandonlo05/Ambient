# PROJECT STATE — Ambient (multilingual translation for high-stakes moments)

> Snapshot of the application as it exists on disk.
> Git HEAD at time of writing: `ea49fd7` — "Pass-the-Phone bridge, corporate nav rebrand, real TTS pathway".

Ambient is a premium, privacy-minded translation web app for in-person moments across a language barrier — a restaurant table, a drive-thru, a service counter, a high-stakes encounter. You speak; it transcribes (Groq cloud STT) and returns a **culturally-aware translation** (Claude, not literal) with an optional cultural note, and can **speak the result aloud**. Luxury "obsidian + champagne-gold" glassmorphism, an animated brand boot reveal, an EN/ES interface toggle, and a national-pride theme engine. **Live, verified translation pair: English ↔ Spanish.**

## Home screen — three zones
- **High-Stakes Protection:** Ambient Protect · 911 Bridge.
- **Live Translation & Ordering:** Phone Call Mode · Conversation Bridge · Drive-Thru Quick-Pass · Ambient Table.
- **Daily Quick Assists:** bilingual service-phrase cards.
Header carries the gold aperture logo + gradient wordmark, EN/ES toggle, and the national theme selector (15 themes). A ~900ms skippable boot splash plays on load.

---

## 1) Frontend surfaces (what each does)

| Surface / file | Status & behavior |
|---|---|
| `App.tsx` | Home: 3 zones, brand lockup, `BootReveal`, `NationalBlendLayer`, i18n provider; mounts all 5 overlays. |
| `components/ConversationBridge.tsx` | ✅ **Pass-the-Phone mode (fully implemented).** Single full-screen turn workflow (`currentTurn: user1｜user2` + phase machine). Massive centered gold mic, "Your turn / Tap and speak naturally" in the speaker's language, real waveform, translation in massive type, and a **"FLIP & PASS PHONE"** bar that card-flips (Framer `rotateX`) to the next person with their context up top. **Auto-speaks the translation** (native voice) with a header **mute toggle**. The old 50/50 inverted split is gone. |
| `components/PhoneCallMode.tsx` | Single-direction native-call overlay, real waveform, ES→EN default. |
| `components/DriveThruHUD.tsx` | Huge point-out-the-window Order Board on the real ES→EN pipeline + Cashier Predictor Grid (size/sauce/drink/confirm, bilingual). |
| `components/AmbientTable.tsx` | Stylized dark map + curated restaurant menus (Spanish descriptions, no prices). Carries the verbatim "curated test locations / live map pending API" disclaimer. |
| `components/AmbientDashboard.tsx` | **Ambient Protect** shell. ✅ **Nav rebrand complete:** top tabs are now **Dignity HUD ｜ Legal** (the old "Sanctuary" top tab is gone). Inside Legal, a discreet sub-switch: **Legal Guide** (`ZeroTraceNavigator`) ｜ **Community Resource Map** (`SanctuaryMap`). Truthful telemetry strip, 911 trigger, slide-to-clear Panic Lock. `initialEmergency` prop opens straight to 911 from the home card. |
| `components/SplitHUDMirror.tsx` | Protect "Dignity HUD" — the flipped 180° translator (deliberately unchanged this refactor). |
| `components/SomaticDecoder.tsx` | Flags dangerous false-cognates in live transcription (intoxicado, cạo gió…). |
| `components/EmergencyBridge.tsx` | Real `tel:911` dialer + device GPS + bilingual TTS statement + likely dispatch questions. Honest: states it does not place the call. |
| `components/SanctuaryMap.tsx` | Community Resource Map ("Local Info Center"): stylized map, ACLU/ILRC KYR scripts, judicial-vs-administrative warrant distinction. Rescission disclaimer intact. |
| `components/ZeroTraceNavigator.tsx` | On-device curated legal-info chat (no network, no LLM → no hallucinated advice). |
| `components/ServiceCards.tsx` / `LanguageToggle.tsx` | 8 bilingual phrase cards; EN/ES home toggle. |
| `components/LanguageTray.tsx` / `Toast.tsx` | 10-language tray (en/es live, 8 "coming soon" toast). |
| `components/WaveformCanvas.tsx` | Real mic-driven Web Audio waveform. |
| `components/AmbientMark.tsx` / `BootReveal.tsx` / `ThemeSelector.tsx` | Gold aperture logo (inline SVG); boot splash; national theme flag-chip popover. |
| `components/PrivacyBadge.tsx` | Truthful cloud-vs-on-device badge. |

> ❌ **`components/BridgePane.tsx` — DELETED.** It was the old split-pane half, used only by the pre-refactor bridge. Removed cleanly; zero remaining references.

**Hooks:** `useAudioRecorder` (mic + `getStream`), `useSpeech` (plays cloud audio if present, else native `speechSynthesis` for en+es; mute toggle), `useNationalTheme` (15-theme engine, localStorage), `usePanicLock` (honest best-effort local purge).
**Data:** `data/nationalThemes.ts` (15 themes), `data/orderingData.ts` (4 sample restaurants + 14 cashier prompts), `data/serviceCards.ts`.
**Safety content:** `safety/{somaticTerms,kyrScripts,sanctuaryLocations,legalPathways}.ts`.
**Other:** `bridge/languages.ts` (10-language matrix + `PANE_STRINGS` incl. Pass-the-Phone turn copy), `i18n.ts` (all EN/ES UI strings), `types/{api.types,ordering}.ts`.

## 2) Backend (`/backend/src`)

| File | Core functionality |
|---|---|
| `index.ts` / `app.ts` | Express boot + CORS + routes (`/api/health`, `/api/transcribe`, `/api/translate`) + error handler. |
| `config/env.ts` | Zod env. STT: `STT_PROVIDER` (groq\|openai) + keys/models. **TTS: `TTS_PROVIDER` (`none`\|`groq`\|`openai`, default `none`)** + `GROQ_TTS_MODEL`/`VOICE`, `OPENAI_TTS_MODEL`/`VOICE`. `ANTHROPIC_API_KEY` required; CORS + rate-limit config; superRefine ties keys to chosen providers. |
| `config/multer.ts` | In-memory audio upload, 25 MB. |
| `services/whisper.service.ts` | Cloud STT via Groq (`transcribeAudio(buf, mime, sourceLang)`). |
| `services/claude.service.ts` | Cultural translation, `claude-sonnet-4-6`, prompt parameterized by language pair; note written in target language. |
| `services/tts.service.ts` | **Real** cloud TTS (`synthesizeSpeech(text, targetLang)` → Groq/OpenAI `/audio/speech`). Non-blocking: any failure returns `undefined` so text still ships. Returns nothing when `TTS_PROVIDER=none`. |
| `services/pipeline.service.ts` | STT → Claude → optional TTS. Step timing logs. |
| `controllers/translate.controller.ts` | Validates `sourceLang/targetLang` (en/es), defaults es→en, returns the response incl. optional `speech`. |
| `controllers/transcribe.controller.ts` | Standalone STT endpoint. |
| `middleware/errorHandler.ts` / `rateLimiter.ts` | Clean JSON errors (no stack traces); rate limit on translate. |
| `types/api.types.ts` | `LangCode`, `LANG_NAMES`, `TranslationSpeech`, `TranslationResponse` (+ optional `speech`), etc. |

## 3) Tech stack
- **Frontend:** React 19, TypeScript 5.7 (strict), Vite 6, Tailwind 3.4, Framer Motion 12, Lucide. Browser `MediaRecorder` + Web Audio + `speechSynthesis`.
- **Backend:** Node 22, Express 4, TS (ESM), `@anthropic-ai/sdk` 0.105, `multer` 2.2, `zod`, `express-rate-limit`, `cors`, `dotenv`.
- **STT:** Groq `whisper-large-v3-turbo` (~0.5s). **Translation:** Anthropic Claude `claude-sonnet-4-6`.
- **Voice output:** native on-device `speechSynthesis` (covers en + es today). Cloud TTS pathway wired but **`TTS_PROVIDER=none`** by design (see §5).
- **Secrets (server-side only):** `GROQ_API_KEY`, `ANTHROPIC_API_KEY`.

## 4) API contract — `POST /api/translate`
Multipart in: `{ audio, sourceLang?, targetLang? }` (default es→en). Out:
```json
{
  "sourceLang": "es",
  "targetLang": "en",
  "transcription": "Oye, ¿me echas la mano?",
  "translation": "Hey, can you give me a hand?",
  "culturalNotes": "'Echar la mano' = to help someone out (Latin American).",
  "speech": { "format": "wav", "base64": "…" }
}
```
`culturalNotes` omitted when not relevant. **`speech` is present ONLY when a real TTS provider produced audio** — absent under `TTS_PROVIDER=none` (current default). Errors: `{ error, code }`, no stack traces. Codes incl. `MISSING_AUDIO`, `EMPTY_AUDIO`, `AUDIO_TOO_LARGE`, `UNSUPPORTED_FORMAT`, `UNSUPPORTED_LANG`, `SAME_LANG`, `NO_SPEECH_DETECTED`, `WHISPER_*`, `CLAUDE_*` (incl. `CLAUDE_INSUFFICIENT_CREDITS`), `RATE_LIMIT_EXCEEDED`, `NOT_FOUND`, `INTERNAL_ERROR`.

**Language support:** live + verified end-to-end: **ES→EN and EN→ES**. The tray shows 8 more (zh, tl, vi, ar, fr, ko, ru, de) as an honest "coming soon" — never a faked translation.

## 5) Voice output — decision on record
Cloud TTS is fully wired but **off by default (`TTS_PROVIDER=none`)**. Reason: Groq's TTS is Orpheus (English-only + requires org-admin terms acceptance; no Spanish model), so it can't cover the EN↔ES pilot. **Native `speechSynthesis` is the working voice for the testing phase** and covers both languages on-device. Flipping to `TTS_PROVIDER=openai` (multilingual) is the future cloud path — deferred to protect budget until the OpenAI key slot is active.

## 6) Honesty principle (project-wide)
No faked safety/privacy/legal/emergency guarantees. The 911 button opens the real dialer and says it doesn't place the call; the Panic Lock says it clears local data but can't touch server records; unsupported languages show "coming soon", not a fake translation; the map says its pins are curated test data and not a safety guarantee; the TTS `speech` field is absent unless real audio exists.

## 7) Next technical steps
- **A) Deployment (immediate).** Frontend → Vercel (`VITE_API_URL` → backend URL); backend → a Node host (Render/Railway/Fly). Set keys + `CORS_ORIGIN`. Smoke-test `/api/health` + one real `/api/translate`. Code is deploy-ready; not yet deployed.
- **B) Multilingual cloud voice (optional).** Wire + probe `TTS_PROVIDER=openai` once the OpenAI key is active (covers es).
- **C) More language pairs.** Promote a tray language `live:false → true` in `bridge/languages.ts` + widen `LangCode` only after a real e2e per direction. Chinese (zh) is next; unverified.
- **D) Parked / pending plans** (`docs/plans/`): `skit_dubber_plan.md` (12-language slang engine + video dubber — not started); the fuller traveler suite in `traveler_dining_plan.md` (NFC/Sonar-Scan/WaiterCard) on top of the Ambient Table stub; the menu-sticker → notify-the-waiter idea.
- **E) Housekeeping.** A handful of QA screenshot PNGs sit untracked in the repo root (harmless; gitignore or delete).
