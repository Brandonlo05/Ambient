interface CulturalNoteProps {
  note: string;
}

export function CulturalNote({ note }: CulturalNoteProps) {
  return (
    <aside
      className="animate-fade-in-up rounded-xl border border-accent/20 bg-accent/5 px-4 py-3 sm:px-5 sm:py-4"
      style={{ animationDelay: '200ms', opacity: 0 }}
      aria-label="Cultural context note"
    >
      <p className="mb-1 text-xs font-medium uppercase tracking-widest text-accent">
        Cultural note
      </p>
      <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
        {note}
      </p>
    </aside>
  );
}
