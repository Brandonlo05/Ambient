import { WaveformCanvas } from './WaveformCanvas';
import { PANE_STRINGS, endonym } from '../bridge/languages';
import type { LangCode } from '../types/api.types';

export interface BridgeTurn {
  fromSide: 'top' | 'bottom';
  sourceLang: LangCode;
  targetLang: LangCode;
  transcription: string;
  translation: string;
  culturalNotes?: string;
}

export type BridgePhase = 'idle' | 'recording' | 'processing' | 'error';

interface BridgePaneProps {
  side: 'top' | 'bottom';
  lang: LangCode;
  rotated: boolean;
  phase: BridgePhase;
  activeSide: 'top' | 'bottom' | null;
  lastTurn: BridgeTurn | null;
  turnSeq: number;
  errorMsg: string | null;
  stream: MediaStream | null;
  busyElsewhere: boolean;
  onTap: () => void;
  onRetry: () => void;
}

export function BridgePane({
  side,
  lang,
  rotated,
  phase,
  activeSide,
  lastTurn,
  turnSeq,
  errorMsg,
  stream,
  busyElsewhere,
  onTap,
  onRetry,
}: BridgePaneProps) {
  const s = PANE_STRINGS[lang];
  const isRecordingHere = phase === 'recording' && activeSide === side;
  const isErrorHere = phase === 'error' && errorMsg !== null && activeSide === side;
  const isProcessing = phase === 'processing';

  return (
    <section
      className={`relative flex h-full flex-col justify-center gap-5 px-5 py-6 ${rotated ? 'rotate-180' : ''}`}
      aria-label={`${endonym(lang)} side`}
    >
      {/* Language label */}
      <div className="flex items-center justify-center gap-2">
        <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
        <span className="font-display text-lg font-medium text-ink-muted">{endonym(lang)}</span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col items-center justify-center">
        {isRecordingHere && (
          <div className="w-full max-w-sm rounded-3xl border-hairline bg-obsidian-raised/60 px-5 py-6 shadow-card">
            <WaveformCanvas stream={stream} />
            <p className="mt-3 text-center text-sm text-ink-faint">{s.listening}</p>
          </div>
        )}

        {isProcessing && (
          <div className="flex flex-col items-center gap-3 text-center" role="status" aria-live="polite">
            <span className="h-9 w-9 animate-spin-gentle rounded-full border-[3px] border-ink-faint/30 border-t-accent" />
            <p className="text-base text-ink-muted">{s.processing}</p>
          </div>
        )}

        {isErrorHere && (
          <div className="w-full max-w-sm animate-fade-in rounded-2xl border border-listen/30 bg-listen/[0.08] px-5 py-4 text-center" role="alert">
            <p className="text-base leading-relaxed text-ink">{errorMsg}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 min-h-[48px] rounded-xl bg-accent px-6 text-base font-semibold text-obsidian shadow-button transition-transform active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {s.retry}
            </button>
          </div>
        )}

        {!isRecordingHere && !isProcessing && !isErrorHere && lastTurn && (
          <div className="relative w-full max-w-sm overflow-hidden rounded-2xl">
            {/* One-time gold shimmer sweep on each new translation */}
            <span
              key={turnSeq}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 animate-shimmer rounded-2xl bg-[linear-gradient(110deg,transparent_35%,rgba(228,200,146,0.20)_50%,transparent_65%)] bg-[length:220%_100%]"
            />
            <div className="space-y-3 rounded-2xl border-hairline bg-obsidian-raised px-5 py-4 shadow-card">
              <div>
                <p className="mb-1 text-[0.7rem] font-semibold uppercase tracking-wider text-ink-faint">
                  {endonym(lastTurn.sourceLang)}
                </p>
                <p className="text-base leading-snug text-ink-muted">{lastTurn.transcription}</p>
              </div>
              <div className="h-px bg-obsidian-hairline" />
              <div>
                <p className="mb-1 text-[0.7rem] font-semibold uppercase tracking-wider text-accent">
                  {endonym(lastTurn.targetLang)}
                </p>
                <p className="font-display text-xl leading-snug text-ink sm:text-2xl">{lastTurn.translation}</p>
              </div>
              {lastTurn.culturalNotes && (
                <p className="border-t border-obsidian-hairline pt-2 text-xs leading-relaxed text-ink-faint">
                  {s.note}: {lastTurn.culturalNotes}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Tap-to-talk control (hidden while THIS side errors; retry handles it) */}
      {!isErrorHere && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onTap}
            disabled={busyElsewhere || isProcessing}
            aria-label={isRecordingHere ? s.listening : s.tapToSpeak}
            className={`
              flex min-h-[60px] items-center justify-center gap-3 rounded-2xl px-7 text-base font-bold
              transition-all duration-200 ease-gentle active:scale-[0.97]
              focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
              ${
                isRecordingHere
                  ? 'bg-listen text-white shadow-glow-listen'
                  : busyElsewhere || isProcessing
                    ? 'cursor-not-allowed bg-obsidian-raised text-ink-faint'
                    : 'bg-accent text-obsidian shadow-button hover:bg-accent-soft'
              }
            `}
          >
            {isRecordingHere ? (
              <span className="h-5 w-5 rounded-[5px] bg-white" aria-hidden="true" />
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Z" />
                <path d="M19 11a1 1 0 1 0-2 0 5 5 0 0 1-10 0 1 1 0 1 0-2 0 7 7 0 0 0 6 6.92V21H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.08A7 7 0 0 0 19 11Z" />
              </svg>
            )}
            {isRecordingHere ? s.listening : busyElsewhere ? s.waiting : s.tapToSpeak}
          </button>
        </div>
      )}
    </section>
  );
}
