interface LoadingStateProps {
  message?: string;
}

export function LoadingState({
  message = 'Listening, transcribing, and translating…',
}: LoadingStateProps) {
  return (
    <div
      className="animate-fade-in flex flex-col items-center gap-4 py-8 text-center"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-2 w-2 rounded-full bg-accent animate-bounce"
            style={{ animationDelay: `${i * 150}ms` }}
          />
        ))}
      </div>
      <p className="max-w-xs text-sm text-ink-muted sm:text-base">{message}</p>
    </div>
  );
}
