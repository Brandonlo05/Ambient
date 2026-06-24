import type { AppState } from '../types/api.types';

interface StatusMessageProps {
  state: AppState;
}

interface StatusContent {
  headline: string;
  subtext: string;
  tone: 'idle' | 'recording' | 'processing' | 'success' | 'error';
}

function getStatusContent(state: AppState): StatusContent {
  switch (state) {
    case 'recording':
      return {
        headline: 'I\'m listening…',
        subtext: 'Speak naturally. Tap the button again when you\'re done.',
        tone: 'recording',
      };
    case 'processing':
      return {
        headline: 'Working on it…',
        subtext: 'This usually takes just a few seconds.',
        tone: 'processing',
      };
    case 'success':
      return {
        headline: 'Here\'s your translation',
        subtext: 'Tap the button anytime to translate something new.',
        tone: 'success',
      };
    case 'error':
      return {
        headline: 'Let\'s try again',
        subtext: 'Tap the button below when you\'re ready.',
        tone: 'error',
      };
    default:
      return {
        headline: 'Ready when you are',
        subtext: 'Tap the big button, then speak in Spanish.',
        tone: 'idle',
      };
  }
}

const toneDot: Record<StatusContent['tone'], string> = {
  idle: 'bg-accent',
  recording: 'bg-listen animate-pulse-soft',
  processing: 'bg-accent-soft',
  success: 'bg-success',
  error: 'bg-listen',
};

export function StatusMessage({ state }: StatusMessageProps) {
  const { headline, subtext, tone } = getStatusContent(state);

  return (
    <div
      className="text-center transition-all duration-300 ease-gentle"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="mb-3 flex items-center justify-center gap-2.5">
        <span
          className={`h-2.5 w-2.5 rounded-full ${toneDot[tone]}`}
          aria-hidden="true"
        />
        <p className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          {headline}
        </p>
      </div>
      <p className="mx-auto max-w-sm text-base leading-relaxed text-ink-muted sm:text-lg">
        {subtext}
      </p>
    </div>
  );
}
