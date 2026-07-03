import { useEffect, useState } from 'react';
import { SERVICE_CARDS, type ServiceCard } from '../data/serviceCards';
import { useI18n, type Lang } from '../i18n';

function other(lang: Lang): Lang {
  return lang === 'en' ? 'es' : 'en';
}

/**
 * Grid of bilingual hospitality cards. Tapping a card opens an enlarged
 * overlay showing the request in BOTH languages, so a guest can hold it up
 * for a server who reads the other language.
 */
export function ServiceCards() {
  const { lang, t } = useI18n();
  const [open, setOpen] = useState<ServiceCard | null>(null);

  // Close the overlay on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <section aria-label={t('servicesHeading')}>
      <h2 className="font-display text-xl font-medium text-ink sm:text-2xl">{t('servicesHeading')}</h2>
      <p className="mt-1 text-sm text-ink-muted">{t('servicesSub')}</p>

      <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        {SERVICE_CARDS.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => setOpen(card)}
            className="
              group flex min-h-[92px] flex-col items-start justify-between rounded-2xl border-hairline
              bg-obsidian-raised p-3 text-left shadow-card transition-all duration-300 ease-gentle
              hover:-translate-y-0.5 hover:shadow-glow active:scale-[0.98]
              focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
            "
          >
            <span className="text-xl" aria-hidden="true">{card.icon}</span>
            <span className="mt-2">
              <span className="block text-[13px] font-semibold leading-snug text-ink">{card.label[lang]}</span>
              <span className="mt-0.5 block text-[11px] leading-snug text-ink-faint line-clamp-1 sm:line-clamp-2">
                {card.phrase[lang]}
              </span>
            </span>
          </button>
        ))}
      </div>

      {open && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-obsidian-sunken/80 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label={open.label[lang]}
          onClick={() => setOpen(null)}
        >
          <div
            className="w-full max-w-md animate-scale-in rounded-3xl border-hairline bg-obsidian-raised p-7 shadow-glow"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <span className="text-5xl" aria-hidden="true">{open.icon}</span>
            </div>

            {/* Server-facing language first (the other language), large */}
            <p className="mt-6 text-center font-display text-2xl font-medium leading-snug text-accent-soft">
              {open.phrase[other(lang)]}
            </p>
            <div className="my-5 h-px bg-obsidian-hairline" />
            {/* Guest's own language */}
            <p className="text-center text-lg leading-relaxed text-ink-muted">
              {open.phrase[lang]}
            </p>

            <button
              type="button"
              onClick={() => setOpen(null)}
              className="
                mt-7 min-h-[48px] w-full rounded-2xl border-hairline bg-obsidian px-6 text-base font-semibold
                text-ink transition-all duration-200 ease-gentle hover:shadow-glow active:scale-[0.98]
                focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
              "
            >
              {t('callClose')}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
