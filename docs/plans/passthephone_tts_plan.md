# Plan — "Pass-the-Phone" Bridge, Corporate Nav Refactor, and Real TTS Pathway

Status: **DRAFT — awaiting explicit approval before any code is written.**
Scope: enterprise-testing readiness pass — Conversation Bridge UX overhaul, Protect nav rebrand, voice-output pipeline. Strict TS, obsidian + champagne-gold glass throughout.

---

## 0. Repository truths (verified this session)

1. `BridgePane.tsx` (157 lines) is imported **only** by `ConversationBridge.tsx` → safe to delete once the bridge is rewritten. `LanguageTray` + `Toast` are also bridge-only → **kept and reused** in the new design.
2. `AmbientDashboard.tsx` has 3 tabs: `split-hud` / `sanctuary-map` / `legal-navigator`. The Legal tab renders `ZeroTraceNavigator` alone.
3. `SplitHUDMirror` (the Protect "Dignity HUD") **also** uses a 180° split — it is NOT the Conversation Bridge and stays untouched. Only the Bridge changes to pass-the-phone.
4. `speechSynthesis` is already used in `EmergencyBridge` — precedent exists for native voice output.
5. Backend `TranslationResponse` has no audio field; STT provider pattern (`STT_PROVIDER` env enum) is the template to mirror for TTS.
6. Per-side bridge strings live in `bridge/languages.ts` (`PANE_STRINGS` per `LangCode`) — the right home for the new turn-flow copy (each user reads instructions in their own language).

## 1. Workstream A — Conversation Bridge → "Pass-the-Phone"

### A1. New interaction model (`ConversationBridge.tsx`, full rewrite)
State (strictly typed):
```ts
type TurnId = 'user1' | 'user2';
type TurnPhase = 'ready' | 'listening' | 'processing' | 'result' | 'error';
// user1 = house side (default en), user2 = guest (default es, tray-selectable)
```
Screen flow (single full-screen layout, no split, no inverted half):
1. **Ready (User N's turn):** massive centered gold mic (~112px, `shadow-button`, glow ring), instruction in *that user's language* ("Your turn. Tap and speak naturally." / "Tu turno. Toca y habla con naturalidad."), a context card at top showing what the *other* person just said (translated into this user's language) when a prior turn exists, and the live `WaveformCanvas` while listening.
2. **Listening:** mic becomes stop (listen-red pulse), real mic-driven waveform, `navigator.vibrate([15])` on stop.
3. **Processing:** existing spinner treatment; real `/api/translate` call with `sourceLang = current speaker's lang`, `targetLang = other's lang`.
4. **Result:** the translation in massive typography (`font-display`, clamp ~2.2–3.5rem) **in the listener's language**, cultural note chip beneath when present, one-time gold shimmer (existing token), auto-speak (§C) — and the premium bottom action bar: **"FLIP & PASS PHONE"** (full-width, gold, `min-h-[64px]`, uppercase tracking, in *both* languages stacked).
5. **Flip:** Framer Motion card-flip — `AnimatePresence mode="wait"`, exit `rotateX: -90, opacity: 0`, enter `rotateX: 90 → 0` with the gentle cubic-bezier; net content always upright and readable. Turn switches; the just-received translation becomes the new speaker's context card.
6. Error states per side in that side's language (existing `PANE_STRINGS.micError/noSpeech/netError` + retry).

Bottom chrome (idle only, unchanged behavior): `LanguageTray` (10 languages, live EN/ES, honest "coming soon" toast for the rest) + house-language ⇄ toggle + Close.

### A2. Strings (`bridge/languages.ts`)
Extend `PaneStrings` with: `yourTurn`, `speakHint`, `theySaid`, `flipAndPass`, `passHint` ("Hand the phone to the other person"), all in en + es. No hardcoded copy in the component.

### A3. Deletions
- `components/BridgePane.tsx` — deleted (sole consumer rewritten). `BridgeTurn`/`BridgePhase` types move into the new bridge file (renamed `TurnId`/`TurnPhase`).

## 2. Workstream B — Nav rebrand: tuck Sanctuary into Legal

### B1. `AmbientDashboard.tsx`
- `Mode` narrows to `'split-hud' | 'legal-navigator'`; top tabs become **Dignity HUD | Legal** (professional, neutral).
- The Legal tab renders a discreet secondary segmented control (small glass pills, gold active): **Legal Guide** (→ `ZeroTraceNavigator`, unchanged) | **Community Resource Map** (→ the map view).

### B2. `SanctuaryMap.tsx` rebrand (labels only, logic/data intact)
- All user-facing "Sanctuary" strings → **"Community Resource Map"** (header) / **"Local Info Center"** (map micro-label). Component/file names stay (code-level identifiers aren't user-facing; smallest diff).
- **Honesty preserved and improved:** the rescission disclaimer stays verbatim-in-substance, and frankly "Community Resource Map" is *more* truthful than "Sanctuary" — we already flag that the protected-areas policy was rescinded, so the old name overpromised safety. KYR scripts, warrant-check, all disclaimers: unchanged and still one tap away inside the map view.
- `safety/sanctuaryLocations.ts`: data + exports unchanged; only the exported disclaimer copy gets the neutral name.

## 3. Workstream C — Real TTS pathway (no fake stubs)

### C1. Contract (`types/api.types.ts`, both backend + frontend)
```ts
export interface TranslationSpeech { format: 'mp3' | 'wav'; base64: string; }
export interface TranslationResponse { …existing…; speech?: TranslationSpeech; }
```
`speech` is **optional and absent unless a real provider produced audio** — never a placeholder value.

### C2. Backend
- `config/env.ts`: `TTS_PROVIDER: 'none' | 'groq' | 'openai'` (default `'none'`), `GROQ_TTS_MODEL` (default `playai-tts`), `GROQ_TTS_VOICE`, `OPENAI_TTS_MODEL` (default `gpt-4o-mini-tts`), `OPENAI_TTS_VOICE`; superRefine requires the matching key when a provider is on (mirrors the STT pattern).
- NEW `services/tts.service.ts`: real `fetch` implementations for Groq (`/openai/v1/audio/speech`) and OpenAI (`/v1/audio/speech`), returning `TranslationSpeech | undefined`. **Failure never blocks translation** — log + return undefined (voice is an enhancement, text is the product).
- `pipeline.service.ts`: after translation, `speech = await synthesizeSpeech(translation, targetLang)`; `translate.controller.ts` passes it through.

### C3. Frontend playback (`src/hooks/useSpeech.ts`, NEW)
`speak(res: TranslationResponse, targetLang: LangCode)`:
1. If `res.speech` present → decode base64 → `new Audio(blob URL)` → play (revoke URL on end).
2. Else → **native `speechSynthesis`** in the target language (real, free, on-device, ships working today for en + es — same tech already trusted in EmergencyBridge).
Auto-invoked when a bridge turn reaches `result`; a small speaker toggle in the bridge header mutes it (persisted in component state only). PhoneCallMode/SplitHUD unchanged this pass (flagged as follow-up).

### C4. Honest validation of the cloud path
In Phase 3 I will fire **one real Groq TTS call each for EN and ES**. If both succeed → I'll report that `TTS_PROVIDER=groq` is enable-ready. If ES fails (PlayAI voices are English-heavy) → default stays `none`, native synth remains the honest working voice, and the doc says so. No pretending.

## 4. Files touched — complete list

| Action | File |
|---|---|
| Rewrite | `frontend/src/components/ConversationBridge.tsx` |
| Delete | `frontend/src/components/BridgePane.tsx` |
| Modify | `frontend/src/bridge/languages.ts` (turn-flow strings) |
| Modify | `frontend/src/components/AmbientDashboard.tsx` (2 tabs + Legal sub-switch) |
| Modify | `frontend/src/components/SanctuaryMap.tsx` (label rebrand only) |
| Modify | `frontend/src/safety/sanctuaryLocations.ts` (disclaimer copy name) |
| Modify | `frontend/src/types/api.types.ts` + `frontend/src/api/client.ts` (speech field) |
| NEW | `frontend/src/hooks/useSpeech.ts` |
| Modify | `backend/src/types/api.types.ts`, `config/env.ts`, `services/pipeline.service.ts`, `controllers/translate.controller.ts` |
| NEW | `backend/src/services/tts.service.ts` |
| Modify | `backend/.env` + `.env.example` (TTS_PROVIDER=none + commented options) |

Untouched by guarantee: `SplitHUDMirror` (Protect dignity HUD keeps its 180° design), PhoneCallMode, Drive-Thru, Ambient Table, all KYR/disclaimer substance.

## 5. Validation protocol
1. `tsc -b` strict + Vite build (frontend) and `tsc` (backend) — zero errors.
2. Real e2e: `curl` a Spanish clip through `/api/translate` — contract still green, `speech` absent with `TTS_PROVIDER=none`.
3. One real Groq TTS probe (EN + ES) per §C4; report results honestly.
4. Browser: bridge ready→(mic denied in headless → error path)→verify layout states, FLIP transition via forced states where mic-gated, tray + toast intact; Protect shows 2 tabs; Legal sub-switch reaches the Community Resource Map with disclaimer intact; zero console errors.
5. Manual mic pass remains on you (headless can't grant a real mic) — same as every prior surface.

## 6. Open decisions
1. **Auto-speak default ON** in the bridge with a mute toggle (recommended) — or default OFF?
2. **BridgePane deletion** (recommended; git history preserves it) — or keep the dead file?
3. If the Groq TTS probe passes both languages, **flip `TTS_PROVIDER=groq` on immediately** (recommended) — or leave `none` until you hear samples?

---
**STOP.** Awaiting your approval per SDD. On "go," build order: backend contract → TTS service → frontend hook → bridge rewrite → nav rebrand → validation.
