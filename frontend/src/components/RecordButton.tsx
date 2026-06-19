interface RecordButtonProps {
  isRecording: boolean;
  isProcessing: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

export function RecordButton({
  isRecording,
  isProcessing,
  onToggle,
  disabled = false,
}: RecordButtonProps) {
  const label = isProcessing
    ? 'Processing your recording'
    : isRecording
      ? 'Stop recording'
      : 'Start recording';

  return (
    <div className="relative flex items-center justify-center">
      {isRecording && (
        <>
          <span
            className="absolute h-28 w-28 rounded-full bg-accent/20 animate-pulse-ring sm:h-32 sm:w-32"
            aria-hidden="true"
          />
          <span
            className="absolute h-36 w-36 rounded-full bg-accent/10 animate-pulse-ring sm:h-40 sm:w-40"
            style={{ animationDelay: '0.4s' }}
            aria-hidden="true"
          />
        </>
      )}

      <button
        type="button"
        onClick={onToggle}
        disabled={disabled || isProcessing}
        aria-label={label}
        aria-pressed={isRecording}
        className={`
          relative z-10 flex h-24 w-24 items-center justify-center rounded-full
          transition-all duration-300 ease-out
          focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4
          focus-visible:outline-accent
          active:scale-95
          sm:h-28 sm:w-28
          ${
            isProcessing
              ? 'cursor-not-allowed bg-surface-overlay opacity-50'
              : isRecording
                ? 'bg-red-500/90 shadow-[0_0_40px_rgba(239,68,68,0.35)] hover:bg-red-500'
                : 'bg-accent shadow-[0_0_40px_var(--tw-shadow-color)] shadow-accent-glow hover:bg-accent-muted'
          }
        `}
      >
        {isProcessing ? (
          <span
            className="h-8 w-8 animate-spin-slow rounded-full border-2 border-ink/20 border-t-ink"
            aria-hidden="true"
          />
        ) : isRecording ? (
          <span
            className="h-7 w-7 rounded-sm bg-white"
            aria-hidden="true"
          />
        ) : (
          <svg
            className="h-10 w-10 text-surface"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Z" />
            <path d="M19 11a1 1 0 1 0-2 0 5 5 0 0 1-10 0 1 1 0 1 0-2 0 7 7 0 0 0 6 6.92V21H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.08A7 7 0 0 0 19 11Z" />
          </svg>
        )}
      </button>
    </div>
  );
}
