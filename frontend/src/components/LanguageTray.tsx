import { BRIDGE_LANGUAGES, type BridgeLanguage } from '../bridge/languages';

interface LanguageTrayProps {
  /** The currently selected guest (across-the-counter) language code. */
  activeCode: string;
  /** Tapping a chip. Live chips switch the language; non-live trigger the toast. */
  onSelect: (lang: BridgeLanguage) => void;
  disabled?: boolean;
}

/**
 * Horizontal glassmorphism tray of the 10 most-spoken US languages. Live chips
 * (en/es) are fully lit and selectable; the other 8 are dimmed with a small
 * "soon" marker and surface the coming-soon toast on tap (handled by parent).
 */
export function LanguageTray({ activeCode, onSelect, disabled = false }: LanguageTrayProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-2 shadow-card backdrop-blur-xl">
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {BRIDGE_LANGUAGES.map((lang) => {
          const active = lang.code === activeCode;
          return (
            <button
              key={lang.code}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(lang)}
              aria-pressed={active}
              aria-label={`${lang.english}${lang.live ? '' : ' — coming soon'}`}
              className={`
                relative shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ease-gentle
                focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
                ${
                  active
                    ? 'bg-accent text-obsidian shadow-button'
                    : lang.live
                      ? 'bg-white/[0.06] text-ink hover:bg-white/[0.12]'
                      : 'bg-transparent text-ink-faint hover:text-ink-muted'
                }
                ${disabled ? 'cursor-not-allowed opacity-50' : ''}
              `}
            >
              {lang.endonym}
              {!lang.live && (
                <span className="ml-1.5 align-middle text-[0.6rem] uppercase tracking-wide text-accent/70">
                  soon
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
