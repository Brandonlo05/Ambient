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
    ? 'Please wait, your words are being translated'
    : isRecording
      ? 'Stop listening and translate'
      : 'Tap to start speaking in Spanish';

  const caption = isProcessing
    ? 'Please wait…'
    : isRecording
      ? 'Tap to stop'
      : 'Tap to speak';

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative flex items-center justify-center">
        {isRecording && (
          <>
            <span
              className="absolute h-36 w-36 rounded-full bg-listen/25 animate-pulse-ring sm:h-40 sm:w-40"
              aria-hidden="true"
            />
            <span
              className="absolute h-44 w-44 rounded-full bg-listen/12 animate-pulse-ring sm:h-48 sm:w-48"
              style={{ animationDelay: '0.5s' }}
              aria-hidden="true"
            />
          </>
        )}

        {!isRecording && !isProcessing && (
          <span
            className="absolute h-36 w-36 rounded-full border-2 border-dashed border-accent/30 sm:h-40 sm:w-40"
            aria-hidden="true"
          />
        )}

        <button
          type="button"
          onClick={onToggle}
          disabled={disabled || isProcessing}
          aria-label={label}
          aria-pressed={isRecording}
          aria-busy={isProcessing}
          className={`
            relative z-10 flex h-32 w-32 items-center justify-center rounded-full
            transition-all duration-300 ease-gentle
            focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4
            focus-visible:outline-accent
            active:scale-[0.96]
            sm:h-36 sm:w-36
            ${
              isProcessing
                ? 'cursor-wait bg-surface-sunken shadow-card'
                : isRecording
                  ? 'bg-listen shadow-button-listen hover:bg-listen/90'
                  : 'bg-accent shadow-button hover:bg-accent-muted hover:shadow-[0_6px_28px_rgba(184,92,56,0.32)]'
            }
          `}
        >
          {isProcessing ? (
            <span
              className="h-10 w-10 animate-spin-gentle rounded-full border-[3px] border-ink-faint/30 border-t-accent"
              aria-hidden="true"
            />
          ) : isRecording ? (
            <span
              className="h-9 w-9 rounded-md bg-white shadow-sm"
              aria-hidden="true"
            />
          ) : (
            <svg
              className="h-14 w-14 text-white drop-shadow-sm"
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

      <p
        className={`
          text-center text-lg font-bold tracking-wide transition-colors duration-300
          ${isRecording ? 'text-listen' : isProcessing ? 'text-ink-faint' : 'text-accent'}
        `}
        aria-hidden="true"
      >
        {caption}
      </p>
    </div>
  );
}
