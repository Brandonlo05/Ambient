import { useI18n, type Lang } from '../i18n';

/**
 * Segmented EN / ES control. Flipping it sets `lang` in context, which
 * re-renders every bilingual field across the app from the i18n source.
 */
export function LanguageToggle() {
  const { lang, setLang, t } = useI18n();

  const options: { value: Lang; label: string }[] = [
    { value: 'en', label: 'EN' },
    { value: 'es', label: 'ES' },
  ];

  return (
    <div
      role="group"
      aria-label={t('langSwitchAria')}
      className="relative flex items-center rounded-full border-hairline bg-obsidian-raised/80 p-1 backdrop-blur"
    >
      {options.map((opt) => {
        const active = lang === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => setLang(opt.value)}
            aria-pressed={active}
            className={`
              relative z-10 min-h-[40px] min-w-[52px] rounded-full px-4 text-sm font-semibold tracking-wide
              transition-all duration-300 ease-gentle
              focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
              ${active ? 'bg-accent text-obsidian shadow-button' : 'text-ink-muted hover:text-ink'}
            `}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
