interface ErrorBannerProps {
  message: string;
  onDismiss?: () => void;
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <div
      className="animate-fade-in rounded-2xl border-2 border-listen/30 bg-listen/8 px-5 py-4 sm:px-6 sm:py-5"
      role="alert"
      aria-live="assertive"
    >
      <div className="flex items-start gap-4">
        <span
          className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-listen/15"
          aria-hidden="true"
        >
          <svg className="h-5 w-5 text-listen" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" />
            <path strokeLinecap="round" d="M12 8v5M12 16h.01" />
          </svg>
        </span>

        <div className="min-w-0 flex-1">
          <p className="mb-1 text-base font-bold text-ink sm:text-lg">
            Something didn&apos;t work
          </p>
          <p className="text-base leading-relaxed text-ink-muted sm:text-lg">
            {message}
          </p>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="
                mt-4 min-h-[48px] rounded-xl bg-white px-6 py-3
                text-base font-bold text-ink shadow-card
                transition-all duration-200 ease-gentle
                hover:bg-surface-sunken active:scale-[0.98]
                focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent
              "
            >
              OK, got it
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
