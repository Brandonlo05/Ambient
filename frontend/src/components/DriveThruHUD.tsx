import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Car, Loader2, Mic, Square, Volume2, VolumeX, X } from 'lucide-react';
import { translateAudio, ApiClientError } from '../api/client';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { useSpeech } from '../hooks/useSpeech';
import { useI18n } from '../i18n';
import { CASHIER_PROMPTS } from '../data/orderingData';
import type { CashierPrompt } from '../types/ordering';
import type { TranslationResponse } from '../types/api.types';

type DriveThruPhase = 'idle' | 'listening' | 'processing' | 'error';

interface DriveThruHUDProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORY_ORDER: CashierPrompt['category'][] = ['size', 'sauce', 'drink', 'confirm'];
const CATEGORY_LABEL: Record<CashierPrompt['category'], string> = {
  size: 'Size · Tamaño',
  sauce: 'Sauce · Salsa',
  drink: 'Drink · Bebida',
  confirm: 'Confirm · Confirmar',
};

/**
 * Drive-Thru Quick-Pass: speak the order in Spanish (real ES→EN pipeline),
 * the English appears huge on the Order Board to point out the car window.
 * The Cashier Predictor Grid swaps the board to a pre-set English reply for
 * common follow-up questions. Honest: this is a display board + real mic —
 * it claims no connection to the restaurant's speaker.
 */
export function DriveThruHUD({ open, onClose }: DriveThruHUDProps) {
  const { t } = useI18n();
  const { startRecording, stopRecording, getStream } = useAudioRecorder();
  const { speak, stop: stopSpeech, muted, toggleMuted } = useSpeech();

  const [phase, setPhase] = useState<DriveThruPhase>('idle');
  const [board, setBoard] = useState<string | null>(null);
  const [boardEs, setBoardEs] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setPhase('idle');
      setBoard(null);
      setBoardEs(null);
      setErrorMsg(null);
    }
  }, [open]);

  const onMicTap = useCallback(async () => {
    if (phase === 'processing') return;

    if (phase === 'listening') {
      setPhase('processing');
      navigator.vibrate?.([15]);
      const blob = await stopRecording();
      if (!blob) {
        setPhase('error');
        setErrorMsg(t('errNoSpeech'));
        return;
      }
      try {
        const res = await translateAudio(blob, { sourceLang: 'es', targetLang: 'en' });
        setBoard(res.translation);
        setBoardEs(res.transcription);
        setPhase('idle');
        speak(res); // say the English order aloud, tuned to the VoiceProfile
      } catch (err) {
        setPhase('error');
        setErrorMsg(err instanceof ApiClientError ? err.message : t('errNetwork'));
      }
      return;
    }

    setErrorMsg(null);
    stopSpeech();
    setPhase('listening');
    await startRecording();
    if (!getStream()) {
      setPhase('error');
      setErrorMsg(t('errMic'));
    }
  }, [phase, startRecording, stopRecording, getStream, speak, stopSpeech, t]);

  const onPredictor = useCallback(
    (prompt: CashierPrompt) => {
      setBoard(prompt.labelEn);
      setBoardEs(prompt.labelEs);
      setErrorMsg(null);
      navigator.vibrate?.([10]);
      // Speak the English reply aloud through the same tuned voice profile.
      const spoken: TranslationResponse = {
        sourceLang: 'es',
        targetLang: 'en',
        transcription: prompt.labelEs,
        translation: prompt.labelEn,
      };
      speak(spoken);
    },
    [speak],
  );

  const handleClose = useCallback(async () => {
    stopSpeech();
    await stopRecording().catch(() => null);
    onClose();
  }, [stopRecording, stopSpeech, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-void"
      role="dialog"
      aria-modal="true"
      aria-label={t('driveThruTitle')}
    >
      {/* Header */}
      <header className="flex items-center justify-between border-b border-white/5 bg-neutral-950/40 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <Car className="h-4 w-4" />
          </span>
          <span className="font-display text-base font-semibold text-ink">{t('driveThruTitle')}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleMuted}
            aria-label={muted ? 'Unmute translation voice' : 'Mute translation voice'}
            aria-pressed={muted}
            className={`rounded-full p-1.5 transition-colors ${muted ? 'text-ink-faint' : 'text-accent'} hover:text-ink`}
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
          <button type="button" onClick={handleClose} aria-label={t('callClose')} className="rounded-full p-1.5 text-ink-faint hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Order Board — massive, hyper-legible, point-out-the-window */}
      <section className="flex min-h-0 flex-1 flex-col items-center justify-center px-6 py-6 text-center" aria-live="polite">
        <AnimatePresence mode="wait">
          {board ? (
            <motion.div
              key={board}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="w-full"
            >
              <p className="font-display text-[clamp(2rem,8vw,4rem)] font-semibold leading-tight tracking-tight text-ink [text-wrap:balance]">
                {board}
              </p>
              {boardEs && (
                <p className="mt-3 text-sm text-ink-faint">“{boardEs}”</p>
              )}
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="font-display text-2xl font-medium text-ink-muted">{t('dtEmptyTitle')}</p>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-faint">{t('dtEmptyHint')}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {errorMsg && (
          <p role="alert" className="mt-5 rounded-2xl border border-listen/30 bg-listen/[0.08] px-4 py-2.5 text-sm text-ink">
            {errorMsg}
          </p>
        )}
      </section>

      {/* Mic + Cashier Predictor Grid */}
      <section className="border-t border-white/5 bg-neutral-950/40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
        <div className="mx-auto w-full max-w-xl">
          <div className="mb-3 flex items-center justify-center">
            <motion.button
              type="button"
              onClick={onMicTap}
              disabled={phase === 'processing'}
              whileTap={{ scale: 0.94 }}
              aria-label={phase === 'listening' ? t('dtListening') : t('callTapToSpeak')}
              className={`flex h-16 w-16 items-center justify-center rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                phase === 'listening'
                  ? 'bg-listen text-white shadow-glow-listen animate-glow-pulse'
                  : phase === 'processing'
                    ? 'cursor-wait bg-obsidian-raised text-ink-faint'
                    : 'bg-accent text-obsidian shadow-button'
              }`}
            >
              {phase === 'processing' ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : phase === 'listening' ? (
                <Square className="h-5 w-5" />
              ) : (
                <Mic className="h-6 w-6" />
              )}
            </motion.button>
          </div>

          <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
            {t('dtPredictor')}
          </p>
          <div className="max-h-[30dvh] space-y-3 overflow-y-auto pb-1">
            {CATEGORY_ORDER.map((cat) => (
              <div key={cat}>
                <p className="mb-1.5 text-[10px] uppercase tracking-wide text-ink-faint">{CATEGORY_LABEL[cat]}</p>
                <div className="grid grid-cols-3 gap-2">
                  {CASHIER_PROMPTS.filter((p) => p.category === cat).map((prompt) => (
                    <button
                      key={prompt.id}
                      type="button"
                      onClick={() => onPredictor(prompt)}
                      className="
                        min-h-[56px] rounded-2xl border border-white/[0.08] bg-white/[0.03] px-2 py-2
                        text-center backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
                        hover:border-accent/40 hover:shadow-glow active:scale-[0.97]
                        focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent
                      "
                    >
                      <span className="block text-sm font-semibold leading-tight text-ink">{prompt.labelEn}</span>
                      <span className="mt-0.5 block text-[10px] leading-tight text-ink-faint">{prompt.labelEs}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
