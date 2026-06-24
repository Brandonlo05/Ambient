interface CulturalNoteProps {
  note: string;
}

export function CulturalNote({ note }: CulturalNoteProps) {
  return (
    <aside
      className="animate-fade-in-up rounded-2xl border border-accent/15 bg-accent/[0.06] px-6 py-5 sm:px-7 sm:py-6"
      style={{ animationDelay: '200ms', opacity: 0 }}
      aria-label="Helpful context about what you said"
    >
      <header className="mb-3 flex items-center gap-2.5">
        <span
          className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/12"
          aria-hidden="true"
        >
          <svg className="h-4 w-4 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" />
            <path strokeLinecap="round" d="M12 11v5M12 8h.01" />
          </svg>
        </span>
        <p className="text-sm font-bold uppercase tracking-wider text-accent sm:text-base">
          Good to know
        </p>
      </header>
      <p className="text-base leading-relaxed text-ink-muted sm:text-lg">
        {note}
      </p>
    </aside>
  );
}
