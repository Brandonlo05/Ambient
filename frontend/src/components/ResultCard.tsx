interface ResultCardProps {
  label: string;
  content: string;
  variant: 'source' | 'translation';
  delay?: number;
}

function CardIcon({ variant }: { variant: 'source' | 'translation' }) {
  if (variant === 'source') {
    return (
      <svg className="h-5 w-5 text-ink-faint" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" d="M12 3c-1.5 2-4 3.5-4 7a4 4 0 0 0 8 0c0-3.5-2.5-5-4-7Z" />
        <path strokeLinecap="round" d="M8 17h8M10 21h4" />
      </svg>
    );
  }

  return (
    <svg className="h-5 w-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="m5 8 6 6 8-10" />
      <path strokeLinecap="round" d="M4 20h16" />
    </svg>
  );
}

export function ResultCard({
  label,
  content,
  variant,
  delay = 0,
}: ResultCardProps) {
  const isTranslation = variant === 'translation';

  return (
    <article
      className={`
        animate-fade-in-up rounded-2xl p-6 shadow-card transition-shadow duration-300
        sm:p-7
        ${isTranslation ? 'bg-surface-raised ring-2 ring-accent/15' : 'bg-surface-sunken/60'}
      `}
      style={{ animationDelay: `${delay}ms`, opacity: 0 }}
      aria-label={label}
    >
      <header className="mb-4 flex items-center gap-3">
        <span
          className={`
            flex h-10 w-10 shrink-0 items-center justify-center rounded-full
            ${isTranslation ? 'bg-accent/10' : 'bg-white/80'}
          `}
        >
          <CardIcon variant={variant} />
        </span>
        <h2
          className={`
            text-sm font-bold uppercase tracking-wider sm:text-base
            ${isTranslation ? 'text-accent' : 'text-ink-muted'}
          `}
        >
          {label}
        </h2>
      </header>
      <p
        className={`
          leading-relaxed
          ${
            isTranslation
              ? 'font-display text-2xl font-medium text-ink sm:text-[1.65rem]'
              : 'text-lg text-ink-muted sm:text-xl'
          }
        `}
      >
        {content}
      </p>
    </article>
  );
}
