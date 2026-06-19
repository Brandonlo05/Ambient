interface ResultCardProps {
  label: string;
  content: string;
  variant: 'source' | 'translation';
  delay?: number;
}

export function ResultCard({
  label,
  content,
  variant,
  delay = 0,
}: ResultCardProps) {
  return (
    <article
      className="animate-fade-in-up rounded-2xl border border-white/[0.06] bg-surface-raised p-5 sm:p-6"
      style={{ animationDelay: `${delay}ms`, opacity: 0 }}
      aria-label={label}
    >
      <header className="mb-3 flex items-center gap-2">
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            variant === 'source' ? 'bg-ink-faint' : 'bg-accent'
          }`}
          aria-hidden="true"
        />
        <h2 className="text-xs font-medium uppercase tracking-widest text-ink-muted">
          {label}
        </h2>
      </header>
      <p
        className={`leading-relaxed ${
          variant === 'translation'
            ? 'font-display text-xl text-ink sm:text-2xl'
            : 'text-base text-ink-muted sm:text-lg'
        }`}
      >
        {content}
      </p>
    </article>
  );
}
