import { useCallback, useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { translateAudio, ApiClientError } from '../api/client';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { useSpeech } from '../hooks/useSpeech';
import { useI18n } from '../i18n';
import { WaveformCanvas } from './WaveformCanvas';
import type { TranslationResult } from '../types/api.types';

type Phase = 'ready' | 'listening' | 'processing' | 'result' | 'error';

interface PhoneCallModeProps {
  open: boolean;
  onClose: () => void;
}

/**
 * The signature "Phone Call Mode": the container morphs into a native-call
 * layout so a guest can speak quietly, like a phone call, instead of shouting
 * at a translation app. The waveform is REAL (mic-driven, see WaveformCanvas)
 * and the result comes from the live /api/translate pipeline — no mockups.
 *
 * State machine:
 *   ready ──tap──▶ listening ──end──▶ processing ──ok──▶ result ──again──▶ listening
 *     ▲                │ mic denied        │ fail              │
 *     └────────────────┴─── error ◀────────┴──────────────────┘
 */
export function PhoneCallMode({ open, onClose }: PhoneCallModeProps) {
  const { t } = useI18n();
  const { startRecording, stopRecording, getStream } = useAudioRecorder();
  const { speak, stop: stopSpeech, muted, toggleMuted } = useSpeech();

  const [phase, setPhase] = useState<Phase>('ready');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);

  // Reset to a clean call screen each time the overlay opens.
  useEffect(() => {
    if (open) {
      setPhase('ready');
      setStream(null);
      setResult(null);
      setErrorMsg(null);
      setSeconds(0);
    }
  }, [open]);

  // Call timer runs only while listening.
  useEffect(() => {
    if (phase !== 'listening') return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  const beginListening = useCallback(async () => {
    setErrorMsg(null);
    setResult(null);
    setSeconds(0);
    stopSpeech();
    await startRecording();
    const s = getStream();
    if (!s) {
      // Null stream = getUserMedia failed (denied / no device).
      setPhase('error');
      setErrorMsg(t('errMic'));
      return;
    }
    setStream(s);
    setPhase('listening');
  }, [startRecording, getStream, stopSpeech, t]);

  const endAndTranslate = useCallback(async () => {
    setStream(null); // tears down the waveform AudioContext
    setPhase('processing');

    const blob = await stopRecording();
    if (!blob) {
      setPhase('error');
      setErrorMsg(t('errNoSpeech'));
      return;
    }

    try {
      const res = await translateAudio(blob);
      setResult(res);
      setPhase('result');
      speak(res); // auto-speak, tuned to the onboarding VoiceProfile (via useSpeech)
    } catch (err) {
      setPhase('error');
      setErrorMsg(err instanceof ApiClientError ? err.message : t('errNetwork'));
    }
  }, [stopRecording, speak, t]);

  const handleClose = useCallback(async () => {
    setStream(null);
    stopSpeech();
    // Release the mic if a recording is still live.
    await stopRecording().catch(() => null);
    onClose();
  }, [stopRecording, stopSpeech, onClose]);

  if (!open) return null;

  const mmss = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  const statusLine =
    phase === 'ready'
      ? t('callReady')
      : phase === 'listening'
        ? t('callListening')
        : phase === 'processing'
          ? t('callProcessing')
          : phase === 'result'
            ? t('resultEnglish')
            : t('errGeneric');

  return (
    <div
      className="fixed inset-0 z-50 flex animate-fade-in flex-col bg-obsidian/95 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t('callTitle')}
    >
      <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 safe-top safe-bottom">
        {/* Mute toggle for the spoken translation (shared voice profile) */}
        <button
          type="button"
          onClick={toggleMuted}
          aria-label={muted ? 'Unmute translation voice' : 'Mute translation voice'}
          aria-pressed={muted}
          className={`absolute right-1 top-4 rounded-full p-2 transition-colors ${muted ? 'text-ink-faint' : 'text-accent'} hover:text-ink`}
        >
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
        {/* Call header: contact identity + live status */}
        <div className="flex flex-col items-center pt-10 text-center">
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-full bg-obsidian-raised text-3xl ${
              phase === 'listening' ? 'shadow-glow-listen animate-glow-pulse' : 'shadow-glow'
            }`}
          >
            <span className="font-display text-accent-soft">A</span>
          </div>
          <p className="mt-4 font-display text-2xl font-medium text-ink">{t('callTitle')}</p>
          <p className="mt-1 min-h-[1.5rem] text-sm text-ink-muted" aria-live="polite">{statusLine}</p>
          {phase === 'listening' && (
            <p className="mt-1 font-mono text-sm tabular-nums text-accent">{mmss}</p>
          )}
        </div>

        {/* Stage: waveform / spinner / result / error */}
        <div className="flex flex-1 flex-col justify-center py-8">
          {(phase === 'ready' || phase === 'listening') && (
            <div className="rounded-3xl border-hairline bg-obsidian-raised/60 px-5 py-8 shadow-card">
              <WaveformCanvas stream={phase === 'listening' ? stream : null} />
              <p className="mt-4 text-center text-sm text-ink-faint">
                {phase === 'listening' ? t('callListeningHint') : t('callTapToSpeak')}
              </p>
            </div>
          )}

          {phase === 'processing' && (
            <div className="flex flex-col items-center gap-4 py-6 text-center" role="status" aria-live="polite">
              <span className="h-10 w-10 animate-spin-gentle rounded-full border-[3px] border-ink-faint/30 border-t-accent" />
              <p className="text-base text-ink-muted">{t('callProcessingHint')}</p>
            </div>
          )}

          {phase === 'result' && result && (
            <div className="space-y-4">
              <ResultBlock label={t('resultHeard')} text={result.transcription} tone="muted" />
              <ResultBlock label={t('resultEnglish')} text={result.translation} tone="accent" />
              {result.culturalNotes && (
                <div className="animate-fade-in-up rounded-2xl border border-accent/20 bg-accent/[0.06] px-5 py-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-accent">{t('resultNote')}</p>
                  <p className="text-sm leading-relaxed text-ink-muted">{result.culturalNotes}</p>
                </div>
              )}
            </div>
          )}

          {phase === 'error' && (
            <div className="animate-fade-in rounded-2xl border border-listen/30 bg-listen/[0.08] px-5 py-5 text-center" role="alert">
              <p className="text-base leading-relaxed text-ink">{errorMsg ?? t('errGeneric')}</p>
            </div>
          )}
        </div>

        {/* Call controls */}
        <div className="flex flex-col items-center gap-4 pb-4">
          {phase === 'ready' && (
            <CircleButton tone="accent" label={t('callTapToSpeak')} onClick={beginListening} icon="mic" />
          )}

          {phase === 'listening' && (
            <CircleButton tone="listen" label={t('callEnd')} onClick={endAndTranslate} icon="stop" />
          )}

          {phase === 'processing' && (
            <CircleButton tone="disabled" label={t('callProcessing')} onClick={() => {}} icon="dots" disabled />
          )}

          {(phase === 'result' || phase === 'error') && (
            <div className="flex w-full gap-3">
              <button
                type="button"
                onClick={beginListening}
                className="min-h-[52px] flex-1 rounded-2xl bg-accent text-base font-semibold text-obsidian shadow-button transition-transform active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {phase === 'error' ? t('retry') : t('callAgain')}
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="min-h-[52px] flex-1 rounded-2xl border-hairline bg-obsidian-raised text-base font-semibold text-ink transition-transform active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {t('callClose')}
              </button>
            </div>
          )}

          {(phase === 'ready' || phase === 'listening' || phase === 'processing') && (
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[44px] px-6 text-sm font-medium text-ink-faint transition-colors hover:text-ink-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {t('callClose')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultBlock({ label, text, tone }: { label: string; text: string; tone: 'muted' | 'accent' }) {
  return (
    <div
      className={`animate-fade-in-up rounded-2xl border-hairline bg-obsidian-raised px-5 py-4 shadow-card ${
        tone === 'accent' ? 'ring-1 ring-accent/20' : ''
      }`}
    >
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-faint">{label}</p>
      <p
        className={`leading-relaxed ${
          tone === 'accent' ? 'font-display text-xl text-ink' : 'text-base text-ink-muted'
        }`}
      >
        {text}
      </p>
    </div>
  );
}

function CircleButton({
  tone,
  label,
  onClick,
  icon,
  disabled = false,
}: {
  tone: 'accent' | 'listen' | 'disabled';
  label: string;
  onClick: () => void;
  icon: 'mic' | 'stop' | 'dots';
  disabled?: boolean;
}) {
  const bg =
    tone === 'accent'
      ? 'bg-accent shadow-button hover:bg-accent-soft'
      : tone === 'listen'
        ? 'bg-listen shadow-glow-listen hover:bg-listen-soft'
        : 'bg-obsidian-raised border-hairline';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`flex h-20 w-20 items-center justify-center rounded-full transition-all duration-300 ease-gentle active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${bg} ${disabled ? 'cursor-wait opacity-70' : ''}`}
    >
      {icon === 'mic' && (
        <svg className="h-9 w-9 text-obsidian" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Z" />
          <path d="M19 11a1 1 0 1 0-2 0 5 5 0 0 1-10 0 1 1 0 1 0-2 0 7 7 0 0 0 6 6.92V21H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.08A7 7 0 0 0 19 11Z" />
        </svg>
      )}
      {icon === 'stop' && <span className="h-7 w-7 rounded-md bg-white" aria-hidden="true" />}
      {icon === 'dots' && (
        <span className="h-9 w-9 animate-spin-gentle rounded-full border-[3px] border-ink-faint/40 border-t-ink" aria-hidden="true" />
      )}
    </button>
  );
}
