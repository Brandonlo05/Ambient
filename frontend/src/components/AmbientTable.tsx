import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronLeft, Info, MapPin, UtensilsCrossed, X } from 'lucide-react';
import { useI18n } from '../i18n';
import { RESTAURANTS } from '../data/orderingData';
import type { MenuCategory, Restaurant } from '../types/ordering';

interface AmbientTableProps {
  open: boolean;
  onClose: () => void;
}

/** Honesty clause — required verbatim while there is no live map/menu API. */
const MAP_DISCLAIMER =
  'Displaying curated local test locations. Live map synchronizer pending API infrastructure.';

const CATEGORY_ORDER: MenuCategory[] = ['appetizers', 'mains', 'drinks', 'desserts'];
const CATEGORY_LABEL: Record<MenuCategory, string> = {
  appetizers: 'Appetizers · Entradas',
  mains: 'Main Courses · Platos Fuertes',
  drinks: 'Drinks · Bebidas',
  desserts: 'Desserts · Postres',
};

/**
 * Ambient Table foundation: a stylized dark-mode neighborhood map (curated
 * sample pins — explicitly disclaimed, no fake live loaders) beside a list of
 * curated restaurants. Tapping one reveals its categorized menu with Spanish
 * descriptions for easy ordering. No prices by design. View switching is pure
 * component state — no router.
 */
export function AmbientTable({ open, onClose }: AmbientTableProps) {
  const { t } = useI18n();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openCat, setOpenCat] = useState<MenuCategory>('mains');

  useEffect(() => {
    if (open) {
      setSelectedId(null);
      setOpenCat('mains');
    }
  }, [open]);

  if (!open) return null;

  const selected: Restaurant | null = RESTAURANTS.find((r) => r.id === selectedId) ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-void"
      role="dialog"
      aria-modal="true"
      aria-label={t('tableTitle')}
    >
      {/* Header */}
      <header className="flex items-center justify-between border-b border-white/5 bg-neutral-950/40 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <UtensilsCrossed className="h-4 w-4" />
          </span>
          <span className="font-display text-base font-semibold text-ink">{t('tableTitle')}</span>
        </div>
        <button type="button" onClick={onClose} aria-label={t('callClose')} className="rounded-full p-1.5 text-ink-faint hover:text-ink">
          <X className="h-5 w-5" />
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        {/* Stylized dark map — curated pins, no pan/zoom, no fake loaders */}
        <section className="relative h-[34dvh] shrink-0 overflow-hidden border-b border-white/5 sm:h-auto sm:w-[45%] sm:border-b-0 sm:border-r" aria-label={t('tableMapLabel')}>
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: '#04060b',
              backgroundImage:
                'linear-gradient(rgba(203,165,106,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(203,165,106,0.05) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
            aria-hidden="true"
          />
          {/* faux arterials */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute left-0 right-0 top-[38%] h-px bg-white/[0.07]" />
            <div className="absolute bottom-0 left-[55%] top-0 w-px bg-white/[0.07]" />
            <div className="absolute left-0 right-0 top-[72%] h-px bg-white/[0.04]" />
          </div>

          <p className="absolute left-3 top-3 z-10 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
            {t('tableMapLabel')}
          </p>

          {RESTAURANTS.map((r) => {
            const active = r.id === selectedId;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedId(r.id)}
                style={{ left: `${r.mapX}%`, top: `${r.mapY}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                aria-label={r.name}
                aria-pressed={active}
              >
                <motion.span
                  whileTap={{ scale: 0.9 }}
                  animate={{ scale: active ? 1.15 : 1 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border bg-neutral-950/70 backdrop-blur-md ${
                    active ? 'border-accent text-accent shadow-glow' : 'border-white/10 text-ink-faint shadow-glass'
                  }`}
                >
                  <MapPin className="h-4 w-4" />
                </motion.span>
              </button>
            );
          })}

          {/* Honesty micro-disclaimer (required verbatim) */}
          <div className="absolute inset-x-0 bottom-0 flex items-start gap-1.5 bg-neutral-950/70 px-3 py-2 backdrop-blur-md">
            <Info className="mt-0.5 h-3 w-3 shrink-0 text-amber" aria-hidden="true" />
            <p className="text-[10px] leading-snug text-ink-faint">{MAP_DISCLAIMER}</p>
          </div>
        </section>

        {/* Restaurant list ⇄ menu */}
        <section className="min-h-0 flex-1 overflow-y-auto p-4">
          <AnimatePresence mode="wait">
            {selected === null ? (
              <motion.ul
                key="list"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-2.5"
              >
                {RESTAURANTS.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(r.id)}
                      className="
                        flex w-full items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4
                        text-left backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
                        hover:border-accent/40 hover:shadow-glow active:scale-[0.99]
                        focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent
                      "
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                        <UtensilsCrossed className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-base font-medium text-ink">{r.name}</span>
                        <span className="block text-xs text-ink-faint">{r.cuisine} · {r.distanceLabel}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </motion.ul>
            ) : (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="mb-3 flex items-center gap-1 text-xs font-semibold text-accent"
                >
                  <ChevronLeft className="h-4 w-4" />
                  {t('tableBack')}
                </button>

                <h2 className="font-display text-xl font-semibold text-ink">{selected.name}</h2>
                <p className="mt-0.5 text-xs text-ink-faint">{selected.cuisine} · {selected.distanceLabel}</p>

                <div className="mt-4 space-y-2.5">
                  {CATEGORY_ORDER.map((cat) => {
                    const items = selected.menu.filter((m) => m.category === cat);
                    if (items.length === 0) return null;
                    const expanded = openCat === cat;
                    return (
                      <div key={cat} className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-xl">
                        <button
                          type="button"
                          onClick={() => setOpenCat(cat)}
                          aria-expanded={expanded}
                          className="flex w-full items-center justify-between px-4 py-3 text-left"
                        >
                          <span className={`text-xs font-semibold uppercase tracking-wider ${expanded ? 'text-accent' : 'text-ink-muted'}`}>
                            {CATEGORY_LABEL[cat]}
                          </span>
                          <ChevronDown className={`h-4 w-4 text-ink-faint transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} />
                        </button>
                        <AnimatePresence initial={false}>
                          {expanded && (
                            <motion.ul
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                              className="px-4 pb-3"
                            >
                              {items.map((item) => (
                                <li key={item.id} className="border-t border-white/5 py-3 first:border-t-0">
                                  <p className="text-sm font-semibold text-ink">{item.name}</p>
                                  <p className="mt-0.5 text-[13px] leading-relaxed text-ink-muted">{item.descriptionEs}</p>
                                </li>
                              ))}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
}
