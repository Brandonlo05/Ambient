import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Globe } from 'lucide-react';
import { useI18n } from '../i18n';
import type { NationId, NationTheme } from '../data/nationalThemes';

interface ThemeSelectorProps {
  nation: NationTheme;
  nations: readonly NationTheme[];
  onSelect: (id: NationId) => void;
}

/**
 * National pride selector: a globe chip opening a compact glass popover of
 * flag-emoji chips. Selecting a nation blends its colors as soft auras behind
 * the obsidian interface (see the blend layer in App). Obsidian '◆' is the
 * default and always listed first.
 */
export function ThemeSelector({ nation, nations, onSelect }: ThemeSelectorProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Escape + click-outside close.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t('themeSelectorAria')}
        className="
          flex h-10 items-center gap-1.5 rounded-full border border-white/[0.08] bg-neutral-950/40 px-3
          text-sm backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
          hover:border-accent/40 hover:shadow-glow
          focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent
        "
      >
        {nation.id === 'default' ? (
          <Globe className="h-4 w-4 text-accent" />
        ) : (
          <span aria-hidden="true">{nation.flag}</span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            role="listbox"
            aria-label={t('themeSelectorAria')}
            className="
              absolute right-0 z-30 mt-2 w-64 rounded-3xl border border-white/[0.08]
              bg-neutral-950/80 p-3 shadow-glass-deep backdrop-blur-xl
            "
          >
            <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
              {t('themeDefault')}
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {nations.map((n) => {
                const active = n.id === nation.id;
                return (
                  <button
                    key={n.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    title={n.name}
                    onClick={() => {
                      onSelect(n.id);
                      setOpen(false);
                    }}
                    className={`
                      flex h-11 items-center justify-center rounded-xl text-lg
                      transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95
                      ${active ? 'bg-accent/15 shadow-glow ring-1 ring-accent/50' : 'bg-white/[0.03] hover:bg-white/[0.07]'}
                    `}
                  >
                    <span aria-hidden="true" className={n.id === 'default' ? 'text-accent' : ''}>
                      {n.flag}
                    </span>
                    <span className="sr-only">{n.name}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
