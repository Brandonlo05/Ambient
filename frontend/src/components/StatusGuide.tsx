import type { AppState } from '../types/api.types';

interface StatusGuideProps {
  state: AppState;
}

const STEPS = [
  { key: 'tap', label: 'Tap the button' },
  { key: 'speak', label: 'Speak in Spanish' },
  { key: 'read', label: 'Read your translation' },
] as const;

function stepIndex(state: AppState): number {
  if (state === 'idle' || state === 'error') return 0;
  if (state === 'recording') return 1;
  if (state === 'processing') return 2;
  return 2;
}

export function StatusGuide({ state }: StatusGuideProps) {
  const active = stepIndex(state);
  const isComplete = state === 'success';

  return (
    <nav
      className="w-full animate-fade-in"
      aria-label="How to use this app"
    >
      <ol className="flex items-start justify-between gap-2">
        {STEPS.map((step, index) => {
          const isActive = !isComplete && index === active;
          const isDone = isComplete ? true : index < active;

          return (
            <li
              key={step.key}
              className="flex flex-1 flex-col items-center gap-2 text-center"
            >
              <span
                className={`
                  flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold
                  transition-all duration-300 ease-gentle
                  ${
                    isDone
                      ? 'bg-success text-white'
                      : isActive
                        ? 'bg-accent text-white shadow-button scale-110'
                        : 'bg-surface-sunken text-ink-faint'
                  }
                `}
                aria-hidden="true"
              >
                {isDone ? (
                  <svg className="h-4 w-4" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M13.2 4.2a1 1 0 0 1 0 1.4l-5.2 5.2a1 1 0 0 1-1.4 0L2.8 7a1 1 0 1 1 1.4-1.4l2.8 2.8 4.5-4.5a1 1 0 0 1 1.4 0Z" />
                  </svg>
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={`
                  text-xs leading-snug sm:text-sm
                  ${isActive ? 'font-bold text-ink' : isDone ? 'text-success' : 'text-ink-faint'}
                `}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
