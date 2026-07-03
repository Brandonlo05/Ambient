# Plan — Global Slang Engine + "Smart Director's Cut" Video Dubber + Ambient Table Build-Out

Status: **DRAFT — awaiting explicit approval before any code is written.**
Companion doc: `docs/plans/traveler_dining_plan.md` (its open decisions are now resolved — see §5).
Stack (per CLAUDE.md): Vite 6 + React 19 + TS strict + Tailwind + Framer Motion v12 + Lucide; Express 4 backend with Groq Whisper STT + Anthropic Claude, server-side keys only. No React Router — overlay-state nav in `App.tsx`.

---

## 1. Repository alignment (what exists today)

- Backend is `backend/src/{routes,controllers,services}` — the spec's `server/services/translation.ts` maps to the existing **`backend/src/services/claude.service.ts`** (translation) + **`whisper.service.ts`** (STT). No new top-level `server/` dir; we extend in place.
- `LangCode = 'en' | 'es'` in both `backend/src/types/api.types.ts` and `frontend/src/types/api.types.ts`; `/api/translate` validates against it (`UNSUPPORTED_LANG`).
- STT posts `response_format: 'json'` to Groq — no word timestamps today. Groq's OpenAI-compatible endpoint supports `verbose_json` + `timestamp_granularities[]=word` on `whisper-large-v3-turbo` (verify at build time; fallback: segment-level timestamps).
- Multer accepts **audio MIME types only, 25 MB cap** — video upload requires adding `video/mp4`/`video/webm` to the allow-lists (Whisper-compatible containers) and keeping the 25 MB cap (Groq's own limit).
- Bridge tray (`frontend/src/bridge/languages.ts`) already lists 10 display languages with `live: false` for all but en/es — the expansion flips these live as they're wired.

## 2. Workstream A — Slang-preserving 10-language matrix (backend)

### A1. Language set
Expand `LangCode` (both types files) to 12 codes:
`en, es, zh (Mandarin), yue (Cantonese), ja, ko, vi, tl (Tagalog), ar, fr, pt, ht (Haitian Creole)` + `LANG_NAMES` entries.

**Honest capability tiers (stated in code + UI, not hidden):**
- **Tier A (verify live in Phase 3):** es, fr, pt, ja, ko, zh, vi, ar — macOS `say` has voices, so I can synthesize real test audio and run a genuine e2e per language.
- **Tier B (best-effort, flagged):** yue (Groq may fold Cantonese into `zh` — verify; if unsupported, tray keeps it "coming soon"), tl and ht (Whisper supports them but accuracy is weaker and no local TTS voice exists for automated verification — they ship marked "beta" unless you veto).

### A2. Context-engineered slang prompt (`claude.service.ts`)
Rewrite `buildSystemPrompt(source, target)`:
- Forbid literal translation when an idiomatic equivalent exists; instruct register/vibe matching (street/casual/formal), with the encoded exemplars: *"echar la mano" → "help me out"*, *"ghosting me" → "dejándome en visto"*, *"no cap" → 진짜로 / ガチで*.
- New JSON contract: `{ translation, culturalNotes?, slangBreakdown? }` where **`slangBreakdown` is an array** of `{ term, literalMeaning, culturalMeaning }` — upgrade over the spec's single object, since real sentences carry multiple slang terms (flagging the deviation; say the word to keep it singular).
- Parser + `TranslationResponse` types updated in both types files; existing UIs unaffected (new field optional).

### A3. STT + controller
- `whisper.service.ts`: accept the wider `LangCode`; add an opt-in `wordTimestamps` mode returning `{ text, words: {word,start,end}[] }` via `verbose_json`.
- `translate.controller.ts`: validation widens automatically via `LANG_NAMES`; keep `SAME_LANG` guard.
- New route only if needed for the dubber: `POST /api/dub-transcribe` (audio/video file → word-timestamped transcription + slang-preserving translation) — reuses pipeline pieces, returns segments for playback.

### A4. Frontend language plumbing
- `bridge/languages.ts`: flip verified languages to `live: true`, add `beta` flag for Tier B; tray chips show a subtle "beta" marker instead of the coming-soon toast for wired-but-Tier-B languages.

## 3. Workstream B — "Smart Director's Cut" Video Dubber

### B1. Files
- `src/types/dubber.ts` — `DubSession`, `DubSegment { start, end, sourceText, translatedText, words[] }`, `DubPhase`.
- `src/components/SkitDubber.tsx` — fullscreen overlay: drag-and-drop upload (MP4/WebM, ≤25 MB stated in UI), pipeline progress (transcribe → translate), then the player.
- `src/components/WordHighlighter.tsx` — glassmorphic transcript; active word glows `#CBA56A`.
- `src/hooks/useDuckedPlayback.ts` — Web Audio graph + sync loop (kept out of the component for testability).

### B2. Ducking engine (honest mechanics)
- `<video>` → `MediaElementAudioSourceNode` → `GainNode` → destination. During dub speech: `gain.linearRampToValueAtTime(0.15, …)`; during gaps: ramp to `1.0`. Real Web Audio, fully feasible.
- **Dub voice = native `speechSynthesis`** (free, no key, offline-capable). ElevenLabs is deliberately **out of v1**: new vendor/key/cost — listed as a Phase-2 opt-in. (Flagging per spec's "ElevenLabs or native".)
- Per-segment scheduling: when `video.currentTime` enters a segment, speak that segment's translated utterance and duck; on utterance end, ramp up.

### B3. Sync loop — what 40 ms honestly means here
`requestAnimationFrame` loop compares `video.currentTime` to the segment schedule; if the video has drifted >40 ms from where the active utterance should be, it corrects (micro-seek video / cancel-and-reschedule the utterance at the next boundary). **Caveat stated up front:** `speechSynthesis` cannot be sample-accurately scheduled — the 40 ms threshold governs *segment-boundary alignment and correction*, not intra-word lip-sync. The UI will not claim lip-sync.

### B4. Word highlighting
- Primary: `SpeechSynthesisUtterance.onboundary` (word) events → highlight index.
- Fallback (boundary events are unreliable on some browsers/voices, esp. non-English): time-proportional highlighting across the utterance duration using the segment's word list. Automatic per-utterance fallback.

### B5. Transcription path for video
Send the uploaded file itself to the backend (Whisper accepts mp4/webm containers) — no client-side audio extraction. Requires the multer/STT MIME allow-list addition (§A3) and honest UI copy: "clips up to 25 MB (~1–3 min)".

## 4. Workstream C — Ambient Table build-out (per approved traveler plan)

Decisions now locked by you: **plain `URLSearchParams`** (no react-router-dom), **existing gold `#CBA56A`**, **home-stack launcher cards**, datasets = **Japanese Izakaya (ja) + Korean BBQ (ko)**.

Build exactly as specced in `traveler_dining_plan.md` §3–§6:
- `src/types/traveler.ts` (renamed from the earlier plan's `src/traveler/types.ts` to honor the flat-structure rule in CLAUDE.md), `src/data/travelerMenus.ts`, `src/hooks/useCart.ts`.
- `src/components/TravelerSuite.tsx` (master overlay; parses `/menu/:restaurantId?table=&lang=` via `window.location` + `URLSearchParams`; renders the "Table N · securely authenticated via NFC coaster" banner), `MenuDecoder.tsx` (Sonar-Scan reveal → glass dish grid, Somatic Flavor Profiles, Allergen Rings with polite local-language dietary cards), `WaiterCard.tsx` (fullscreen high-contrast order card: big table number, large local script + English + phonetics, dietary directives), `WaiterHUD.tsx` (floating Call Server / Refill Water / Bring Check strip → fullscreen polite cards).
- Honesty rules carried over: Sonar-Scan is presentational (no claim of scanning a physical menu); menus are labeled sample data; local-script phrases flagged for native-speaker review.

## 5. Files touched (complete list)

**Backend:** `types/api.types.ts`, `services/claude.service.ts`, `services/whisper.service.ts`, `services/pipeline.service.ts`, `controllers/translate.controller.ts`, `config/multer.ts` (+ optional `routes/dub.routes.ts` + controller if `/api/dub-transcribe` is separate).
**Frontend new:** `types/traveler.ts`, `types/dubber.ts`, `data/travelerMenus.ts`, `hooks/useCart.ts`, `hooks/useDuckedPlayback.ts`, `components/TravelerSuite.tsx`, `components/MenuDecoder.tsx`, `components/WaiterCard.tsx`, `components/WaiterHUD.tsx`, `components/SkitDubber.tsx`, `components/WordHighlighter.tsx`.
**Frontend modified:** `App.tsx` (two launcher cards: "Ambient Table" + "Smart Director's Cut"; deep-link detection), `types/api.types.ts`, `bridge/languages.ts`, `api/client.ts` (dub endpoint + wider types).

## 6. Validation (Phase 3)

- Strict `tsc -b` + Vite build, zero errors; zero console errors in-browser (React 19).
- **Translation matrix:** one real Groq+Claude e2e per Tier-A language (synthesized native audio via `say`), asserting non-literal slang handling + populated `slangBreakdown`.
- **Dubber:** upload a short real clip, verify transcription→translation, ducking ramps (0.15/1.0), drift correction firing, word highlighting (boundary + fallback paths).
- **Ambient Table:** deep-link `/menu/izakaya-1?table=4&lang=ja`, full flow: scan reveal → cards → cart → WaiterCard → all three HUD directives.

## 7. Explicitly out of scope (v1)

ElevenLabs integration; downloading/exporting dubbed video (playback-only overlay); >25 MB clips; real menu OCR; POS/ordering integration; lip-sync claims; `yue/tl/ht` verified guarantees (ship as beta or stay "coming soon" pending your call).

## 8. Open decisions for your approval

1. **`slangBreakdown` as an array** (recommended) vs the spec's single object.
2. **Tier-B languages (yue, tl, ht):** ship flagged "beta" (recommended) vs keep "coming soon" until human-verified.
3. **Dub voice v1 = native SpeechSynthesis** (recommended, no new vendor) vs wire ElevenLabs now (needs a new API key + billing).
4. **`/api/dub-transcribe` as its own route** (recommended — different response shape, keeps `/api/translate` contract stable for the three live surfaces) vs overload `/api/translate`.

> **NOTE:** The Ambient Table portions of this plan shipped as a foundation stub via `home_reorg_and_ordering_foundation_plan.md`. The slang engine + video dubber portions remain pending approval.
