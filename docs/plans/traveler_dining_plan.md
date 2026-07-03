# Plan — Ambient Table: Contactless Traveler Dining Suite

Status: **DRAFT — awaiting explicit approval before any code is written.**
Stack (unchanged): Vite 6 + React 19 + TypeScript + Tailwind + Framer Motion + Lucide, with the existing Express + Groq + Anthropic backend left untouched.

---

## 1. Workspace analysis (what actually exists)

- **Navigation is overlay-state, not a router and not a top-level "swiper."** `frontend/src/App.tsx` renders a home `Screen` with launcher cards; each sets a boolean (`callOpen`, `bridgeOpen`, `protectOpen`) that mounts a full-screen overlay (`PhoneCallMode`, `ConversationBridge`, `AmbientDashboard`).
- **`AmbientDashboard.tsx`** is the only component with an internal segmented "mode swiper" (`split-hud` / `sanctuary-map` / `legal-navigator`) using Framer Motion `AnimatePresence` + a `layoutId` pill. That is the pattern to mirror for the Traveler suite's sub-tabs.
- **No `react-router`.** Path/param routing would be net-new.
- **Reusable assets:** obsidian Tailwind tokens (`obsidian`, `accent` gold `#CBA56A`, `void` `#020202`, `siren`, `amber`), `shadow-glow*`, `animate-*` (incl. `shimmer`, `glow-pulse`); `PrivacyBadge`, `Toast`. Non-component data lives in `src/data/` and `src/safety/`.
- **The live translation pipeline (`/api/translate`, `useAudioRecorder`, `api/client.ts`) is NOT needed for this suite** — the dining content is curated/pre-translated sample data. (See Honest-design notes §8.)

## 2. Integration approach (recommended)

- Add a **launcher card on the home `Screen`** ("Ambient Table · Traveler Dining"), matching the existing card pattern, that opens a new full-screen overlay **`TravelerSuite`** (mounted in `App.tsx` like the others). This is the least-surprising integration and preserves all current flows.
- **`TravelerRouter`** parses the deep-link form `/menu/:restaurantId?table=4&lang=ja` using `window.location` + `URLSearchParams` (no new router dep). If the app is opened at that path (NFC/QR), `App` detects it on mount and opens `TravelerSuite` directly to that restaurant/table/lang. Otherwise the suite is reachable from the launcher.
- Inside `TravelerSuite`: a thin obsidian top bar (table-auth notice + language) and the eMenu (`MenuDecoder`), with `WaiterHUD` floating at the bottom and `WaiterCard` / quick-assistance cards as overlays.

## 3. New files to create

| File | Responsibility |
|---|---|
| `src/data/travelerMenus.ts` | Typed sample datasets: a Japanese **Izakaya** and a **Korean BBQ** restaurant, each with dishes (photo, somatic flavor text, allergens, local name, English, phonetics) + curated polite dining phrases per locale. |
| `src/traveler/types.ts` | Strict types: `MenuLocale`, `Allergen`, `MenuItem`, `Restaurant`, `CartLine`, `PhraseKey`. |
| `src/components/TravelerSuite.tsx` | Overlay shell: top bar, sub-state, hosts MenuDecoder + WaiterHUD + WaiterCard. |
| `src/components/TravelerRouter.tsx` | Parses `/menu/:restaurantId` + `?table=&lang=`; renders the "Table N securely authenticated via NFC coaster" banner; resolves the restaurant + locale. |
| `src/components/MenuDecoder.tsx` | "Sonar-Scan" intro animation → interactive glassmorphic dish-card grid; Somatic Flavor Decoder text; Allergen Ring with tap-to-open local-language dietary-boundary card. |
| `src/components/WaiterCard.tsx` | Fullscreen high-contrast "show-to-order" card: table number, items in large local script + English, polite directives, phonetic guidance. |
| `src/components/WaiterHUD.tsx` | Floating bottom button strip: Call Server / Refill Water / Bring Check → fullscreen polite local-language cards. |
| `src/hooks/useCart.ts` | Local cart state (add/remove/qty/clear); resettable. |

## 4. Files to modify

- `frontend/src/App.tsx` — import + state (`travelerOpen`), a launcher card, mount `<TravelerSuite>`, and on-mount deep-link detection for `/menu/...`.
- `frontend/tailwind.config.js` — (decision §10) optionally add exact `#DFBA73` gold token + a `sonar-sweep` keyframe/animation.
- `frontend/vite.config.ts` — confirm SPA history fallback for `/menu/*` in dev (Vite `appType:'spa'` default already serves index.html; note prod host rewrites needed). No code change expected; verify only.

## 5. Data model (sketch — finalized in code on approval)

```ts
type MenuLocale = 'ja' | 'ko' | 'zh-TW';
type Allergen = 'gluten' | 'peanuts' | 'dairy' | 'shellfish' | 'msg';

interface MenuItem {
  id: string;
  localName: string;        // 豚骨ラーメン
  english: string;          // "Tonkotsu Ramen"
  phonetic: string;         // "Tonkotsu Rāmen" (Romaji/Romaja/Pinyin per locale)
  flavor: string;           // Somatic Flavor Decoder: mouthfeel + aroma
  priceLabel: string;       // "¥1,200"
  allergens: Allergen[];
  photo: string;            // curated illustration/placeholder (see §8)
}

interface Restaurant {
  id: string; name: string; locale: MenuLocale;
  categories: { id: string; label: string; items: MenuItem[] }[];
  phrases: Record<PhraseKey, { local: string; phonetic: string; english: string }>;
}
```

## 6. Component specs (mapping to your A–D)

- **A. TravelerRouter** — parse `restaurantId` + `?table` + `?lang`; premium top banner: *"Table 4 · Securely authenticated via NFC coaster"* with a gold telemetry marker. Falls back gracefully when params are missing (default restaurant + language picker).
- **B. MenuDecoder** — on mount, a one-time **Sonar-Scan** sweep (Framer Motion translateY gradient line + `animate-pulse`) ~1.2s, then reveal the glassmorphic card grid (staggered `AnimatePresence`). Cards: photo, local+English name, **Somatic Flavor** line, and an **Allergen Ring** (small colored icons). Tapping an allergen opens a polite local-language card ("I cannot eat shellfish — is this dish safe?").
- **C. WaiterCard** — "Assemble Order" → fullscreen, ultra-high-contrast card: big table number, each item in **large local characters** + English + phonetic line, plus selectable polite directives ("No MSG, please", "Please bring ice water", "Can this be made vegetarian?"). Designed to hand the phone to the server.
- **D. WaiterHUD** — floating glass button strip (Call Server / Refill Water / Bring Check); each opens a fullscreen polite local-language + English + phonetic card. Obsidian, glowing borders.

## 7. Design system (enforced)

- Canvas: `#020202` / `#0B0F19`. Cards: `backdrop-blur-xl bg-white/[0.03] border border-white/[0.08]`.
- Champagne-gold accents for active tab lines + telemetry markers.
- Framer Motion physics transitions with `ease: [0.16, 1, 0.3, 1]`; no jerky layout shifts (use `layout`/`AnimatePresence`).

## 8. Honest-design notes (consistent with the project's "honest states" rule)

- The menu content is **curated sample data**, clearly presented as such — the "Sonar-Scan" is a **presentational reveal animation**, not a claim that we OCR'd or AI-dissected a real physical menu. UI copy will not assert live menu scanning.
- Dish photos: curated illustrations / labeled placeholders (no scraped or misattributed real-restaurant imagery).
- The local-script phrases and dish translations are sample content and **should be reviewed by a native speaker before any real deployment** (same caveat class as the KYR scripts). Flagged, not hidden.

## 9. Validation (Phase 3)

- Strict TypeScript, explicit types, **no implicit `any`**.
- `npm run build` (tsc -b + vite) clean; load the suite in-browser and confirm **zero console errors** under React 19.
- Manual pass: deep-link `/menu/izakaya-1?table=4&lang=ja`, scan animation, add items, Assemble Order card, all three WaiterHUD cards.

## 10. Open decisions — need your call before I build

1. **Routing dep:** lightweight `window.location` + `URLSearchParams` parsing (no new dependency, recommended) **vs** add `react-router-dom`. Recommend lightweight.
2. **Gold token:** use existing `accent` (`#CBA56A`) **vs** add your exact `#DFBA73`. Recommend adding `#DFBA73` as the Traveler accent so it matches the spec precisely; near-identical visually.
3. **Languages in v1:** the two requested datasets (Japanese Izakaya `ja`, Korean BBQ `ko`). Add a Traditional-Chinese (`zh-TW`) sample too, or keep to two? Recommend the two now, data model ready for `zh-TW`.
4. **Integration point:** new launcher card on the home screen + full-screen overlay (recommended, matches current pattern) **vs** a tab inside `AmbientDashboard`'s swiper. Recommend home launcher.

## 11. Out of scope (this phase)

Real menu OCR/photo ingestion; live ordering/POS integration; payments; persisting carts to a backend; non-sample restaurants. The dining suite is front-end + curated data only and does not touch the translation pipeline or the Protect layer.

> **NOTE (superseded-as-foundation):** The Ambient Table foundation stub (map + curated menus) shipped via `home_reorg_and_ordering_foundation_plan.md`. This doc remains the future full-suite expansion (NFC deep links, Sonar-Scan, WaiterCard, ja/ko datasets) — do not double-build the base shell.
