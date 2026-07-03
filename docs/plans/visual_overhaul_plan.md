# Plan — "Obsidian & Champagne Gold" Visual Overhaul + National Theme Engine

Status: **DRAFT — awaiting explicit approval before any code is modified.**
Role: Principal UI/UX Architect & Premium Design Systems Engineer.
Scope: **design pass only** — zero new zones, zero new features beyond the specced ThemeSelector control and logo/boot treatment. All existing flows untouched.

---

## 0. Repository truths (verified this session)

1. **No logo asset exists** anywhere in `frontend/` (no svg/png/jpg), and **no image was attached to the request** — I cannot see the referenced design example. §6 resolves this with an open decision.
2. **No loading screen exists** — `main.tsx` mounts `<App>` directly. The specced "primary loading screen" is therefore a NEW brand-reveal splash (§4). Honesty note: it will be a brief aesthetic reveal (~900 ms, skippable on tap), with **no fake progress indicators** — nothing is actually loading.
3. **`src/services/ThemeEngine.ts` correction:** the frontend has no `services/` dir, and per CLAUDE.md the flat structure is `components/ data/ types/ hooks/`. The engine is also purely client-side (the Express backend has no role in theming). Mapped to: `src/data/nationalThemes.ts` (color maps) + `src/hooks/useNationalTheme.ts` (engine logic) + `src/components/ThemeSelector.tsx` (control). Flagged as a deliberate deviation from the spec's path.
4. **Body background already carries two gold radial auras** (`index.css` lines 17–19). The nation blend will extend this exact mechanism via CSS custom properties rather than bolt on a second system.
5. **Panic Lock purges `localStorage`** — the persisted nation choice will be wiped by a panic purge. Correct behavior (it's user-identifying data); noted, not fought.
6. Existing tokens already match the spec: `obsidian #0B0F19`, `void #020202`, `accent #CBA56A` (+soft/muted/glow), shadows `glow/glow-siren/glow-amber/glass`, easing `[0.16,1,0.3,1]`.

## 1. Global visual refresh — exact changes

### 1.1 Tailwind config (`tailwind.config.js`)
Add (no removals — every existing class keeps working):
```js
boxShadow: {
  // Layered glass: inner sheen + drop + 1px gold hairline underlight
  'glass-deep': '0 1px 0 0 rgba(255,255,255,0.05) inset, 0 -1px 0 0 rgba(203,165,106,0.06) inset, 0 24px 60px rgba(0,0,0,0.65)',
  // Ruby/amber backlight for Zone 1 (replaces flat siren ring on hover)
  'backlight-ruby': '0 0 0 1px rgba(224,120,60,0.28), 0 8px 40px -8px rgba(224,80,40,0.25), 0 0 60px -20px rgba(224,162,60,0.30)',
},
backgroundImage: {
  // Depth gradient for Zone 2 cards (top-lit ceramic feel)
  'card-sheen': 'linear-gradient(160deg, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0.012) 38%, transparent 70%)',
  'gold-text': 'linear-gradient(115deg, #E4C892 0%, #CBA56A 45%, #9C7E4C 100%)',
},
```

### 1.2 `index.css`
- Introduce the nation CSS variables with obsidian-neutral defaults:
  ```css
  :root { --nation-a: 203 165 106; --nation-b: 203 165 106; --nation-opacity: 0.10; }
  ```
- Rewrite the two body auras to consume them (identical visual today, themeable tomorrow):
  `radial-gradient(ellipse 90% 50% at 50% -10%, rgb(var(--nation-a) / var(--nation-opacity)) 0%, transparent 60%)` (+ mirrored bottom ellipse on `--nation-b`), with `transition: background 600ms` via a dedicated fixed layer (§3.3) because `background-image` itself doesn't transition.
- `.text-gold` utility: `bg-gold-text bg-clip-text text-transparent` for the wordmark.

### 1.3 Component polish (classes only, no structural edits)
- `LauncherCard` (App.tsx): add `bg-card-sheen shadow-glass-deep` under the existing glass, `hover:-translate-y-0.5`; gold tone hover gains `hover:border-accent/30`.
- Overlays' headers (`DriveThruHUD`, `AmbientTable`, `AmbientDashboard`): unify to `bg-neutral-950/40 backdrop-blur-xl border-white/5` (already close; normalize the two that use `/60`).

## 2. Zone styling refinement — exact classes

- **Zone 1 (Protection):** replace `border-siren/20 hover:shadow-glow-siren` with a resting `border-amber/15 shadow-[0_0_40px_-18px_rgba(224,120,60,0.18)]` and `hover:shadow-backlight-ruby` — a warm ruby *backlight*, not a red outline. The 911 card keeps `animate-glow-pulse` (retuned to the amber/ruby palette via a `glow-pulse-ruby` keyframe).
- **Zone 2 (Live):** cards gain `bg-card-sheen` depth gradient + `hover:shadow-glow hover:border-accent/40` with `duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]` (already present) — sophisticated golden hover, no scale-jank (`active:scale-[0.98]` kept).
- **Zone 3 (Assists):** normalize `ServiceCards` internals: icon container fixed at `h-8 w-8 flex items-center justify-center` (emoji currently free-floats, causing ragged optical alignment), `gap-2.5` grid kept, label `text-[13px]`/desc `text-[11px]` hierarchy kept, `p-3` → consistent `p-3.5`. Remove the now-duplicative `servicesHeading` H2 inside the zone (the zone label "Daily quick assists" already announces it) — keep `servicesSub` as the single explainer line. (Visual-hierarchy fix, not a feature change; flagged.)

## 3. National Customization Engine

### 3.1 `src/data/nationalThemes.ts` — exact color maps (12+ nations)
Each nation = two muted, desaturated brand hues (never full flag saturation — luxury blend, not a flag repaint). Format: `{ id, flag, name, a: 'r g b', b: 'r g b' }`, consumed as CSS variable triplets.

| Nation | 🏳 | `--nation-a` (top aura) | `--nation-b` (bottom aura) |
|---|---|---|---|
| Default (Obsidian) | ◆ | `203 165 106` gold | `203 165 106` gold |
| Mexico | 🇲🇽 | `0 104 71` green | `160 32 44` red |
| USA | 🇺🇸 | `60 89 156` blue | `150 40 52` red |
| Guatemala | 🇬🇹 | `73 151 208` sky | `73 151 208` sky |
| El Salvador | 🇸🇻 | `15 71 175` cobalt | `15 71 175` cobalt |
| Honduras | 🇭🇳 | `0 115 175` turquoise | `0 115 175` turquoise |
| Cuba | 🇨🇺 | `0 66 137` blue | `160 32 44` red |
| Dominican Rep. | 🇩🇴 | `0 45 98` navy | `160 32 44` red |
| Colombia | 🇨🇴 | `196 154 0` yellow | `0 56 147` blue |
| Venezuela | 🇻🇪 | `196 154 0` yellow | `0 36 125` blue |
| Peru | 🇵🇪 | `170 30 45` red | `170 30 45` red |
| Philippines | 🇵🇭 | `0 56 168` blue | `200 16 46` red |
| Vietnam | 🇻🇳 | `180 30 30` red | `196 154 0` gold |
| Korea | 🇰🇷 | `0 71 160` blue | `170 30 45` red |
| China | 🇨🇳 | `190 30 30` red | `196 154 0` gold |

(15 incl. default — mirrors the app's real audience: EN↔ES pilot + the 10-language tray.)

### 3.2 `src/hooks/useNationalTheme.ts` — engine logic
- `applyTheme(id)`: writes `--nation-a/--nation-b` (+ `--nation-opacity: 0.12` for nations, `0.10` default) onto `document.documentElement.style`; persists `id` to `localStorage('ambient-nation')`; reads it back on mount. Strictly typed `NationId` union. ~40 lines, no context needed (variables are global by nature).

### 3.3 Blend layer (App.tsx, one element)
A `fixed inset-0 -z-10 pointer-events-none` div carrying the two aura gradients with `transition-opacity duration-700` + a Framer Motion crossfade on theme change — this is what makes the blend feel integrated *behind* the obsidian glass (cards keep their own dark glass, so the tint reads through the blur, exactly the layered-glass effect).

### 3.4 `src/components/ThemeSelector.tsx`
- A small globe/flag button in the home header row (next to `LanguageToggle`), opening a compact glass popover: horizontal-wrap grid of flag-emoji chips (44px targets), active chip ringed in gold, "◆ Obsidian" first as default. Selecting applies instantly + persists. `aria-pressed`, focus rings, Escape-to-close. No new zone; it lives in the existing header.

## 4. Logo + boot reveal

- **Mark (pending asset — see §6):** an abstract geometric "A" monogram as inline SVG — two mirrored arcs forming an aperture "A" with a gold-gradient stroke (`gold-text` stops), reading as "ambient waves." Used at 3 sizes: splash (96px), header (36px), existing overlay avatars unchanged.
- **Header:** centered lockup per spec — mark above a `text-gold` "Ambient" wordmark, `LanguageToggle` + `ThemeSelector` right-aligned on the row beneath the lockup. (Current left-brand/right-toggle row is replaced; all functionality identical.)
- **Boot reveal:** `src/components/BootReveal.tsx` — on first mount only, ~900 ms: void-black, mark scales 0.92→1 with a single gold shimmer sweep, then fades to the home cascade. Skippable on tap, honors `prefers-reduced-motion` (instant skip). No progress bars, no fake loading claims.

## 5. Files touched — complete list

| Action | File |
|---|---|
| Modify | `frontend/tailwind.config.js` (tokens §1.1, `glow-pulse-ruby` keyframe) |
| Modify | `frontend/src/index.css` (nation vars, aura consumption, `.text-gold`) |
| Modify | `frontend/src/App.tsx` (header lockup, blend layer, zone class refinements, BootReveal + ThemeSelector mounts) |
| Modify | `frontend/src/components/ServiceCards.tsx` (icon alignment, spacing, heading dedupe §2) |
| NEW | `frontend/src/components/AmbientMark.tsx` (SVG logo, size prop) |
| NEW | `frontend/src/components/BootReveal.tsx` |
| NEW | `frontend/src/components/ThemeSelector.tsx` |
| NEW | `frontend/src/data/nationalThemes.ts` |
| NEW | `frontend/src/hooks/useNationalTheme.ts` |
| Modify (2 lines) | `frontend/src/i18n.ts` (`themeSelectorAria`, `themeDefault` keys) |

**Untouched by guarantee:** Ambient Table disclaimer (verbatim, still pinned to the map edge), all overlays' logic, backend, all zone structure/content.

## 6. Open decisions — need your call

1. **Logo asset:** no image reached me. **A)** I design the abstract gold "A" aperture mark as inline SVG per §4 (recommended — crisp at every size, themeable, zero asset pipeline), or **B)** you attach the actual logo file and I integrate it instead.
2. **Boot reveal:** include the ~900 ms skippable brand splash (recommended, honest — pure reveal, no fake progress), or skip it and only do the header lockup?
3. **ServiceCards heading dedupe** (§2 Zone 3): remove the duplicate "How can we help?" H2 under the zone label (recommended), or keep both?

## 7. Validation protocol (post-approval)

1. `tsc -b` strict — zero errors. 2. `vite build` — clean. 3. Runtime: boot reveal → home cascade; select 4+ nations and confirm smooth aura crossfade with obsidian glass intact; verify Zone 1 ruby backlight, Zone 2 gold hovers, Zone 3 alignment; open all five overlays; **confirm the Ambient Table disclaimer renders unchanged**; zero console errors. 4. Reduced-motion pass (splash skips, transitions collapse).

---

**STOP.** No code modified. Answer §6 (or "approved, go with recommendations") and I'll execute + run the full validation.
