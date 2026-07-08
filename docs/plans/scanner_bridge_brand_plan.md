# Plan — Bridge Handoff Countdown + Document Advocate Scanner + "Ambiente" Localization

Status: **DRAFT — awaiting explicit approval before any code is written.**
Three workstreams. Strict TS, obsidian + champagne-gold glass, zero-error build.

---

## 0. Repository truths (verified)

- `OnboardingFlow.tsx` **exists and is wired** (`App.tsx:257` gates on `onboarded`). `NationalBlendLayer` extracted. `DocumentScanner.tsx` **does not exist**.
- **Bridge sync diagnosis (the actual bug):** the central instruction uses `strings = PANE_STRINGS[speakerLang]` where `speakerLang = currentTurn==='user1' ? user1Lang : user2Lang` — correct for the speaker. But the bottom **`LanguageTray activeCode={user2Lang}`** always highlights the *guest* language. So on user1's (English) turn, the big text reads "Your turn" while the highlighted chip below is **Español** → they visibly disagree. That's the mismatch to fix.
- `claude.service.ts` uses `claude-sonnet-4-6` (**multimodal** — can read text from an image). So the scanner is genuinely real, no OCR dependency and no fake.
- Brand wordmark renders at `App.tsx:136` (`text-gold` "Ambient") and `AmbientDashboard.tsx:87` ("Ambient Protect"). `useI18n()` exposes `lang`.

## 1. Workstream A — Bridge: language-sync fix + handoff countdown

### A1. Sync fix (`ConversationBridge.tsx`)
Tie the bottom context to the current **speaker**, not always the guest, so it matches the central "Your turn / Tu turno":
- Add a clear **"Now speaking: English / Ahora habla: Español"** indicator in the bottom bar, derived from `speakerLang` (single source that the central text also uses).
- Keep the `LanguageTray` for **choosing the guest language**, but relabel it "Guest language / Idioma del invitado" so it's no longer misread as "the active language." Its `activeCode={user2Lang}` is then correct (it's the guest selector, explicitly labeled).
- Net: the big instruction and the bottom "Now speaking" chip are both `PANE_STRINGS[speakerLang]` — they can never disagree.

### A2. 3-second handoff countdown (`ConversationBridge.tsx`)
Replace the manual-only flip with an auto countdown on `phase === 'result'`:
- New state `countdown: number | null`. On entering `result` → set `3`, `setInterval` 1s decrement.
- Render an **animated ring** (SVG `strokeDashoffset` via Framer Motion, gold) + smooth text: *"Preparing handoff… Pass the phone in 3… 2… 1…"* (bilingual: shown in the listener's language since they're about to read).
- At `0`: **haptic pulse stub** (`navigator.vibrate?.([20,40,20])`) → `flipAndPass()` (existing card-flip). Auto-speak of the translation still fires on result (already wired), so the phone reads it aloud during the countdown.
- Keep a **"Pass now"** button to skip the countdown, and a **"Wait"** button to cancel it (stops the timer, stays on the result so a slow reader isn't rushed). New strings in `bridge/languages.ts`: `preparingHandoff`, `passNow`, `wait`.
- Cleanup: clear the interval on unmount, on flip, and on close.

## 2. Workstream B — Document Advocate Scanner (new module, real via Claude vision)

### B1. Backend (new endpoint, reuses Claude)
- `config/multer.ts`: add an **image** upload config (`image/jpeg|png|webp|gif`, cap **5 MB** — Claude's per-image limit).
- NEW `routes/document.routes.ts` + `controllers/document.controller.ts`: `POST /api/document` (multipart `image` + optional `targetLang`, default `es`). Rate-limited like translate.
- `services/claude.service.ts`: new `analyzeDocument(imageBase64, mediaType, targetLang)` — sends the image as a vision content block + a system prompt that returns **strict JSON**:
  ```ts
  { plainTranslation: string; actionPlan: string[]; docKind?: string }
  ```
  The system prompt: read the document, give (1) a clear plain-language translation in `targetLang`, and (2) a confident, step-by-step **action plan written directly to the user** ("Here's what this means and what to do next…"). **Honesty guardrails baked in:** informational, not legal advice; never invent specifics (dates, case numbers) not in the image; recommend a licensed professional for anything legal/medical. If the image has no readable text → `plainTranslation` says so, `actionPlan` empty.
- Types: `DocumentResponse` in both `api.types.ts` files. Error codes reuse the Claude/`*_ERROR` set + a new `NO_DOCUMENT`/`UNSUPPORTED_IMAGE`.

### B2. Frontend `components/DocumentScanner.tsx`
- Full-screen glass overlay (`bg-obsidian`, cards `bg-neutral-950/40 backdrop-blur-xl border border-white/[0.08]`).
- **Upload pathway (REAL):** drag-and-drop + file picker for an image; preview thumbnail; "Analyze" → `POST /api/document`.
- **Camera viewfinder (STUB, labeled):** a "Use camera" affordance that shows an honest "Camera capture coming soon — upload a photo for now" state. No fake live scan.
- **Phases:** `idle → analyzing (spinner) → result → error`. Honest error mapping (no text found, network, Claude error).
- **Result = two split panels** (stacked on mobile, side-by-side ≥sm):
  1. **"Lo que dice"** — the plain-language translation, large readable type.
  2. **"Tu próximo paso · Recommended Action Plan"** — the AI action plan as a confident numbered checklist, gold step markers.
  - A small persistent disclaimer: *"Guidance, not legal advice."*
- `useSpeech` optional read-aloud of the plain translation (same shared voice profile) — nice-to-have; include a speaker button.

### B3. Dashboard integration
- New launcher card **Zone 1 · High-Stakes Protection** (it's advocacy for official letters): "Document Advocate / Defensor de Documentos" with a `ScanText`/`FileText` Lucide icon. Wire `scannerOpen` state + `<DocumentScanner>` mount in `App.tsx`, matching the existing launcher pattern. New i18n keys `scanTitle`/`scanPitch`.

## 3. Workstream C — "Ambiente" dynamic brand localization

- `App.tsx`: read `lang` from `useI18n()`; wordmark becomes `{lang === 'es' ? 'Ambiente' : 'Ambient'}`, styling unchanged (`text-gold`).
- `AmbientDashboard.tsx`: call `useI18n()`, render brand as `{lang==='es' ? 'Ambiente' : 'Ambient'} Protect`. (Scope note: only the brand token localizes here; "Protect" and the other dashboard labels stay English this pass — flagged, fuller dashboard i18n is separate.)
- `aria-label`s that embed "Ambient" left as-is (stable, non-visual). **BootReveal wordmark stays "Ambient"** — it plays before any language toggle (lang defaults `en`); flagging rather than faking a localized boot.

## 4. Files touched

**Backend:** `config/multer.ts`, `services/claude.service.ts`, `types/api.types.ts`, NEW `controllers/document.controller.ts`, NEW `routes/document.routes.ts`, `app.ts` (mount route).
**Frontend NEW:** `components/DocumentScanner.tsx`.
**Frontend modified:** `components/ConversationBridge.tsx`, `bridge/languages.ts`, `components/AmbientDashboard.tsx`, `App.tsx`, `api/client.ts` (+ `analyzeDocument`), `types/api.types.ts`, `i18n.ts`.

## 5. Validation
- `tsc -b` strict (frontend) + `tsc` (backend) + Vite build — zero errors.
- Bridge: verify central "Your turn" language == bottom "Now speaking" chip on both turns; countdown ring runs 3→0 and auto-flips; "Pass now"/"Wait" work.
- Scanner: real `POST /api/document` with a sample text image returns `{plainTranslation, actionPlan[]}`; two-panel result renders; disclaimer visible; console clean.
- Brand: toggle ES → "Ambiente" everywhere specced; EN → "Ambient".

## 6. Open decisions
1. **Bridge sync fix shape:** add the "Now speaking" indicator + relabel the tray "Guest language" (recommended) — or a different reconciliation you have in mind?
2. **Countdown default:** auto-flip at 0 with Pass-now/Wait escapes (recommended) — or keep flip fully manual and only *show* the countdown?
3. **Scanner backend:** real Claude-vision `/api/document` (recommended — genuine value) — or a frontend-only UI stub for now (faster, but no real analysis)?
4. **Scanner nav zone:** High-Stakes Protection (recommended) vs Live Translation.

---
**STOP.** Approve (or adjust §6) and I'll build A → B → C, then run the strict build + browser verification.
