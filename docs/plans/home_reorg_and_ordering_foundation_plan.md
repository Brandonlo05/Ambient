# Plan — Home Screen Reorganization + Drive-Thru Quick-Pass & Ambient Table Foundations

Status: **DRAFT — awaiting explicit approval before any code is modified.**
Role: Principal Frontend Architect & Product Engineer.
Grounding: `CLAUDE.md` (stack rules, flat structure, no React Router, SDD) and `PROJECT_STATE.md` (current architecture), plus a live repo scan (findings below).

---

## 0. Repository truths this plan is built on (verified, not assumed)

1. **Home nav pattern:** `App.tsx` holds three overlay booleans today — `callOpen`, `bridgeOpen`, `protectOpen` — each mounting a full-screen overlay. New surfaces follow the identical pattern.
2. **`ServiceCards.tsx` is already a grid** (`grid-cols-2 sm:grid-cols-3`, cards `min-h-[112px]`) — Zone 3 is therefore a *density tightening + section reframing*, not a rows→grid conversion.
3. **911 Bridge currently lives *inside* `AmbientDashboard`** (internal `emergencyOpen` state; `EmergencyBridge` itself is a self-contained, prop-less component). A home-screen 911 entry needs a small, deliberate API change (§3.1).
4. **i18n:** every home-screen string flows through `src/i18n.ts` (en/es). All new zone headers and launcher copy must be added there — no hardcoded English on the home screen.
5. **No ESLint config exists.** "Zero linter warnings" will be honestly reported as: strict `tsc -b` (zero errors) + Vite build (zero warnings) + zero runtime console errors. If you want an actual linter added, that's a separate approval (flagged in §8).
6. **Design tokens available:** `obsidian/*`, `void #020202`, `accent #CBA56A` (+soft/muted/glow), `siren`, `amber`, `listen`, shadows `glow/glow-siren/glow-amber/glass`, animations `fade-in-up`, `glow-pulse`, `shimmer`, `scale-in`, easing `[0.16,1,0.3,1]`. Framer Motion v12 + Lucide already installed. No new dependencies required.

## 1. The Cupertino bar (what "million-dollar" means concretely here)

- **Hierarchy by restraint:** three zones separated by uppercase micro-labels (11px, `tracking-[0.2em]`, `text-ink-faint`) and generous whitespace — not boxes inside boxes.
- **One glow language per meaning:** red/amber glow = protection; gold glow = live translation surfaces; no glow = quick assists. Glows are `shadow-*` tokens, never borders thicker than 1px.
- **Motion discipline:** a single staggered `fade-in-up` cascade on first paint (60–90ms steps, Framer Motion `staggerChildren`); overlays enter with the existing spring/`ease-[0.16,1,0.3,1]` vocabulary. Nothing bounces twice.
- **Type discipline:** Fraunces display for zone-hero text only; Inter for everything else; tabular numerals where numbers matter (Drive-Thru order display).

## 2. Zone layout specification (`App.tsx`)

```
┌────────────────────────────────────────────┐
│ Header: A-mark + "Ambient"     [EN | ES]   │
│ tagline (existing)                          │
│                                             │
│ ZONE 1 · HIGH-STAKES PROTECTION  (label)    │
│ ┌─────────────────────┐ ┌───────────────┐  │
│ │ Ambient Protect      │ │ 911 Bridge    │  │  2-col grid; siren/amber
│ │ (existing launcher,  │ │ (NEW entry)   │  │  ambient glow ring
│ │  restyled compact)   │ │               │  │
│ └─────────────────────┘ └───────────────┘  │
│                                             │
│ ZONE 2 · LIVE TRANSLATION & ORDERING        │
│ ┌──────────────┐ ┌──────────────┐           │
│ │ Phone Call   │ │ Conversation │           │  2×2 grid of equal
│ │ Mode         │ │ Bridge       │           │  glass cards, gold
│ ├──────────────┤ ├──────────────┤           │  icon chips
│ │ Drive-Thru   │ │ Ambient Table│           │
│ │ Quick-Pass ★ │ │ Menus/Maps ★ │           │  ★ = NEW
│ └──────────────┘ └──────────────┘           │
│                                             │
│ ZONE 3 · DAILY QUICK ASSISTS                │
│ [ tightened ServiceCards grid: 3 cols       │
│   mobile / 4 cols sm+, min-h ~92px ]        │
│                                             │
│ footer: privacy line (existing)             │
└────────────────────────────────────────────┘
```

**Exact state added to `App.tsx`** (pattern-consistent with the existing three):
```ts
const [driveThruOpen, setDriveThruOpen] = useState(false);
const [tableOpen, setTableOpen] = useState(false);
const [protectEmergency, setProtectEmergency] = useState(false); // see §3.1
```
Mounts added at the overlay block:
```tsx
<DriveThruHUD open={driveThruOpen} onClose={() => setDriveThruOpen(false)} />
<AmbientTable open={tableOpen} onClose={() => setTableOpen(false)} />
```

## 3. Component & API specifications

### 3.1 Zone 1 — 911 Bridge home entry (smallest honest change)
`AmbientDashboard` gains one optional prop:
```ts
interface AmbientDashboardProps {
  open: boolean;
  onClose: () => void;
  /** When true, the Emergency 911 overlay opens immediately on mount. */
  initialEmergency?: boolean;
}
```
The home "911 Bridge" card sets `protectOpen=true` + `protectEmergency=true`; `AmbientDashboard` syncs `emergencyOpen` from the prop when opening. Zero duplication of `EmergencyBridge`, one code path for emergencies, and closing the emergency overlay lands you in Protect (correct context). Zone 1 cards get `shadow-glow-siren`-derived ambient ring at low opacity + `animate-glow-pulse` only on the 911 card.

### 3.2 `src/components/DriveThruHUD.tsx` (NEW)
```ts
interface DriveThruHUDProps { open: boolean; onClose: () => void; }
type DriveThruPhase = 'idle' | 'listening' | 'processing' | 'error';
```
- **Top ≈55%:** the Order Board — `bg-void`, massive hyper-legible English text (`font-display`, clamp ~2.5–4rem, high contrast `text-ink` on near-black, `tabular-nums`). Shows the latest translated order line; empty state shows a calm "Tap the mic, order in Spanish" (bilingual).
- **Mic flow (REAL pipeline, honest):** reuses `useAudioRecorder` + `translateAudio(blob, { sourceLang:'es', targetLang:'en' })` — the verified ES→EN path. Spanish spoken order → English displayed huge to point out the window. Existing error mapping surfaces in a compact banner (mic denied / no speech / network).
- **Bottom ≈45%: Cashier Predictor Grid** — typed static dataset (§4.2) of common cashier follow-ups grouped by category (Size / Sauce / Drink / Yes-No-Total). Buttons are ≥56px tall, 2–3 per row, glass style. **Tapping a predictor swaps the Order Board to that English response** (e.g. cashier asks "what size?" → tap "Large" → board shows "LARGE, PLEASE"). Small Spanish subtitle under each button so the user knows what they're saying.
- Honesty: no fake "connected to drive-thru speaker" indicators; it's a display board + real ES→EN mic, nothing more claimed.

### 3.3 `src/components/AmbientTable.tsx` (NEW)
```ts
interface AmbientTableProps { open: boolean; onClose: () => void; }
```
- **Top section (mobile) / left (sm+):** stylized dark-mode neighborhood map — pure SVG/CSS (grid-line streets on `#04060b`, gold location pips, soft vignette). Pips correspond to the curated restaurants; tapping a pip selects that restaurant card. **No pan/zoom, no fake loading spinner.**
- **Mandatory micro-disclaimer (verbatim, elegant `text-[11px] text-ink-faint` with an `Info` icon):** *"Displaying curated local test locations. Live map synchronizer pending API infrastructure."*
- **Bottom/right:** curated restaurant cards (name, cuisine, distance label, gold accent on selection). Tapping expands an **interactive menu list** grouped by category (Appetizers / Main Courses / Drinks / Desserts), each item = English name + Spanish description, **no prices**. Categories are collapsible (`AnimatePresence` height animation); back navigation returns to the list. All view switching is internal component state — no router.

### 3.4 Zone 3 — `ServiceCards.tsx` density pass (modify, light)
Grid → `grid-cols-3 gap-2.5 sm:grid-cols-4`; card `min-h` 112→~92px; icon size down one step; description line clamps to 1 line on mobile. Overlay behavior unchanged.

## 4. Data & types (flat structure per CLAUDE.md)

### 4.1 `src/types/ordering.ts` (NEW — complete interfaces, strict)
```ts
export type MenuCategory = 'appetizers' | 'mains' | 'drinks' | 'desserts';

export interface MenuItem {
  id: string;
  name: string;          // English item name
  descriptionEs: string; // Spanish description for easy ordering
  category: MenuCategory;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;       // e.g. "Tacos & Mariscos"
  distanceLabel: string; // e.g. "0.4 mi" — curated sample, not live GPS
  mapX: number;          // 0–100 (% position on the stylized map)
  mapY: number;          // 0–100
  menu: MenuItem[];
}

export interface CashierPrompt {
  id: string;
  category: 'size' | 'sauce' | 'drink' | 'confirm';
  labelEn: string;       // shown huge on the Order Board when tapped
  labelEs: string;       // subtitle so the speaker knows what they're showing
}
```

### 4.2 `src/data/orderingData.ts` (NEW)
- `RESTAURANTS: Restaurant[]` — 4–5 curated sample restaurants (labeled test data), each with 8–12 menu items across categories, Spanish descriptions.
- `CASHIER_PROMPTS: CashierPrompt[]` — ~12 entries: Medium/Large, BBQ/Ranch/Ketchup/Hot Sauce, Coke/Sprite/Water/Horchata, Yes/No/"That's all, thank you".

### 4.3 `src/i18n.ts` (modify)
New keys (en/es): `zoneProtection`, `zoneLive`, `zoneAssists`, `driveThruTitle`, `driveThruPitch`, `tableTitle`, `tablePitch`, `e911Title`, `e911Pitch`, plus DriveThru empty-state/hints. Home stays fully bilingual via the existing toggle.

## 5. Files touched — complete list

| Action | File | What |
|---|---|---|
| Modify | `frontend/src/App.tsx` | 3-zone layout, 2 new states + `protectEmergency`, 2 new overlay mounts, staggered entrance motion |
| Modify | `frontend/src/components/AmbientDashboard.tsx` | optional `initialEmergency` prop (§3.1) |
| Modify | `frontend/src/components/ServiceCards.tsx` | grid density pass (§3.4) |
| Modify | `frontend/src/i18n.ts` | new bilingual keys (§4.3) |
| NEW | `frontend/src/components/DriveThruHUD.tsx` | §3.2 |
| NEW | `frontend/src/components/AmbientTable.tsx` | §3.3 |
| NEW | `frontend/src/types/ordering.ts` | §4.1 |
| NEW | `frontend/src/data/orderingData.ts` | §4.2 |

Backend: **zero changes** (Drive-Thru reuses the verified `/api/translate` ES→EN path).

## 6. Relationship to parked plans (no silent supersede)

- `docs/plans/traveler_dining_plan.md` + the Ambient Table sections of `skit_dubber_plan.md` specced a **bigger** traveler suite (NFC deep-links, Sonar-Scan, WaiterCard, ja/ko datasets). **This plan builds the simpler foundation stub** (map + curated menus, Spanish-first). The parked plans remain valid as the future expansion; this `AmbientTable.tsx` becomes their host shell. I will add a one-line "superseded-as-foundation by home_reorg…" note to both docs so no future session double-builds. The rest of `skit_dubber_plan.md` (slang engine, dubber) stays untouched, still awaiting its own approval.

## 7. Validation protocol (post-approval)

1. `tsc -b` strict — zero type errors (no implicit `any`).
2. `vite build` — zero build warnings.
3. Runtime: load home, all three zones render with entrance cascade; open/close all five overlays; Drive-Thru: real mic ES→EN round-trip + predictor taps swap the board; Ambient Table: pip→card→menu→back flow + disclaimer visible; ServiceCards overlay still works. Zero console errors (verified via headless browser).
4. Honest linter note: no ESLint configured in this repo — reporting `tsc` + build + console as the lint gate (see §8-3).

## 8. Open decisions for your approval

1. **911 entry mechanics:** `initialEmergency` prop on AmbientDashboard (recommended — one emergency code path) vs a standalone EmergencyBridge overlay mounted from home.
2. **Ambient Table language stance:** Spanish-first descriptions as specced (recommended for the current EN↔ES pilot) vs bilingual EN/ES descriptions on every item.
3. **Add ESLint now?** Not required by this plan; say yes and I'll wire `eslint` + `typescript-eslint` in the same pass so "zero linter warnings" becomes literal.

---

**STOP.** No code has been modified. Approve as-is (or answer §8 / adjust anything) and I'll execute, then run the full validation protocol.
