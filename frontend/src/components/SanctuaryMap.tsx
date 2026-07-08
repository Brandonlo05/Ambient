import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Cross, GraduationCap, Church, Scale, ShieldQuestion, X, Info } from 'lucide-react';
import {
  SANCTUARY_PLACES,
  SANCTUARY_DISCLAIMER,
  type SanctuaryKind,
  type SanctuaryPlace,
} from '../safety/sanctuaryLocations';
import { KYR_SCRIPTS, KYR_DISCLAIMER, WARRANT_CHECK, type KyrLine } from '../safety/kyrScripts';

/**
 * Sanctuary Map + Know-Your-Rights.
 *
 * The map is a STYLIZED orientation overlay (not live geofencing). It carries
 * an explicit, prominent disclaimer that the federal "protected areas" policy
 * was rescinded in 2025, so a pin is not a guarantee of safety. The KYR overlay
 * loads vetted, bilingual scripts (ACLU/ILRC-adapted) with the judicial-vs-
 * administrative warrant distinction and a clear "informational, not legal
 * advice" banner.
 */

const KIND_META: Record<SanctuaryKind, { icon: typeof Cross; tint: string; label: string }> = {
  clinic: { icon: Cross, tint: 'text-success', label: 'Clinic' },
  school: { icon: GraduationCap, tint: 'text-accent-soft', label: 'School' },
  worship: { icon: Church, tint: 'text-amber-soft', label: 'Worship' },
  'legal-aid': { icon: Scale, tint: 'text-ink', label: 'Legal aid' },
};

export function SanctuaryMap() {
  const [selected, setSelected] = useState<SanctuaryPlace | null>(null);
  const [kyrLang, setKyrLang] = useState<keyof KyrLine>('en');
  const [kyrOpen, setKyrOpen] = useState(false);

  return (
    <div className="relative flex h-full flex-col">
      {/* Stylized dark map canvas */}
      <div className="relative flex-1 overflow-hidden">
        <p className="absolute left-3 top-3 z-10 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
          Local Info Center
        </p>
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: '#04060b',
            backgroundImage:
              'linear-gradient(rgba(203,165,106,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(203,165,106,0.06) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
          aria-hidden="true"
        />
        {/* faux "roads" */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute left-0 right-0 top-1/3 h-px bg-white/5" />
          <div className="absolute bottom-1/4 left-0 right-0 h-px bg-white/5" />
          <div className="absolute bottom-0 left-1/2 top-0 w-px bg-white/5" />
        </div>

        {/* Pins */}
        {SANCTUARY_PLACES.map((place) => {
          const meta = KIND_META[place.kind];
          const Icon = meta.icon;
          return (
            <button
              key={place.id}
              type="button"
              onClick={() => setSelected(place)}
              style={{ left: `${place.x}%`, top: `${place.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              aria-label={place.name}
            >
              <motion.span
                whileTap={{ scale: 0.9 }}
                className={`flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-neutral-950/70 backdrop-blur-md ${meta.tint} ${
                  selected?.id === place.id ? 'shadow-glow ring-1 ring-accent' : 'shadow-glass'
                }`}
              >
                <Icon className="h-5 w-5" />
              </motion.span>
            </button>
          );
        })}

        {/* Selected place detail */}
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-3 bottom-3 rounded-2xl border border-white/5 bg-neutral-950/70 p-4 backdrop-blur-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-ink-faint">{KIND_META[selected.kind].label}</p>
                  <p className="font-display text-lg text-ink">{selected.name}</p>
                </div>
                <button type="button" onClick={() => setSelected(null)} aria-label="Close">
                  <X className="h-4 w-4 text-ink-faint" />
                </button>
              </div>
              <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">{selected.note}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Honest disclaimer */}
      <div className="flex items-start gap-2 border-t border-white/5 bg-neutral-950/60 px-4 py-2.5 text-[11px] leading-snug text-ink-faint backdrop-blur-md">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber" />
        <p>{SANCTUARY_DISCLAIMER}</p>
      </div>

      {/* KYR trigger */}
      <div className="border-t border-white/5 bg-neutral-950/60 p-3 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setKyrOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-accent px-5 py-3.5 text-sm font-bold text-obsidian shadow-button transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98]"
        >
          <ShieldQuestion className="h-5 w-5" />
          Know Your Rights script
        </button>
      </div>

      {/* KYR overlay */}
      <AnimatePresence>
        {kyrOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10 flex flex-col bg-void/95 backdrop-blur-xl"
            role="dialog"
            aria-modal="true"
            aria-label="Know Your Rights"
          >
            <div className="flex items-center justify-between border-b border-white/5 p-4">
              <p className="font-display text-lg text-ink">Know Your Rights</p>
              <div className="flex items-center gap-2">
                <div className="flex rounded-full border border-white/10 p-0.5 text-xs font-semibold">
                  {(['en', 'es'] as const).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setKyrLang(l)}
                      className={`rounded-full px-3 py-1 ${kyrLang === l ? 'bg-accent text-obsidian' : 'text-ink-muted'}`}
                    >
                      {l.toUpperCase()}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => setKyrOpen(false)} aria-label="Close">
                  <X className="h-5 w-5 text-ink-faint" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {/* Disclaimer first */}
              <p className="rounded-2xl border border-amber/30 bg-amber/[0.06] p-3 text-[12px] leading-relaxed text-amber-soft">
                {KYR_DISCLAIMER[kyrLang]}
              </p>

              {/* Warrant check — the load-bearing distinction */}
              <section className="rounded-2xl border border-white/5 bg-neutral-950/40 p-4">
                <p className="font-display text-base text-ink">{WARRANT_CHECK.title[kyrLang]}</p>
                <div className="mt-3 space-y-2">
                  <p className="rounded-xl border border-success/20 bg-success/[0.06] p-3 text-[12px] leading-relaxed text-ink-muted">
                    ✅ {WARRANT_CHECK.judicial[kyrLang]}
                  </p>
                  <p className="rounded-xl border border-listen/30 bg-listen/[0.06] p-3 text-[12px] leading-relaxed text-ink-muted">
                    ⛔ {WARRANT_CHECK.administrative[kyrLang]}
                  </p>
                </div>
              </section>

              {/* Scripts */}
              {KYR_SCRIPTS.map((script) => (
                <section key={script.id} className="rounded-2xl border border-white/5 bg-neutral-950/40 p-4">
                  <p className="font-display text-base text-ink">{script.title[kyrLang]}</p>
                  <p className="mt-0.5 text-[12px] text-ink-faint">{script.context[kyrLang]}</p>
                  <ul className="mt-3 space-y-2">
                    {script.lines.map((line, i) => (
                      <li key={i} className="rounded-xl bg-white/[0.03] p-3 text-sm leading-relaxed text-ink">
                        “{line[kyrLang]}”
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
