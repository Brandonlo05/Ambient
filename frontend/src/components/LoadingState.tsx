interface LoadingStateProps {
  message?: string;
}

export function LoadingState({
  message = 'Understanding your words and finding the right English…',
}: LoadingStateProps) {
  return (
    <div
      className="animate-fade-in flex flex-col items-center gap-5 rounded-2xl bg-surface-raised px-6 py-8 shadow-card"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex items-end gap-2" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="w-2 rounded-full bg-accent/70 animate-bounce"
            style={{
              height: `${14 + (i % 2) * 8}px`,
              animationDelay: `${i * 120}ms`,
              animationDuration: '1s',
            }}
          />
        ))}
      </div>
      <p className="max-w-xs text-center text-base leading-relaxed text-ink-muted sm:text-lg">
        {message}
      </p>
    </div>
  );
}
