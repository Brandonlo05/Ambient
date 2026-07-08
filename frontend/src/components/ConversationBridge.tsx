import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeftRight, Loader2, Mic, Square, Volume2, VolumeX, X } from 'lucide-react';
import { translateAudio, ApiClientError } from '../api/client';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { useSpeech } from '../hooks/useSpeech';
import { WaveformCanvas } from './WaveformCanvas';
import { LanguageTray } from './LanguageTray';
import { Toast } from './Toast';
import { PANE_STRINGS, type BridgeLanguage } from '../bridge/languages';
import type { LangCode } from '../types/api.types';

interface ConversationBridgeProps {
  open: boolean;
  onClose: () => void;
}

/** Who is speaking this turn. user1 = house side, user2 = guest side. */
type TurnId = 'user1' | 'user2';
type TurnPhase = 'ready' | 'listening' | 'processing' | 'result' | 'error';

interface TurnResult {
  fromTurn: TurnId;
  sourceLang: LangCode;
  targetLang: LangCode;
  transcription: string;
  translation: string;
  culturalNotes?: string;
}

const COMING_SOON = 'Language pairing coming soon to this pilot location.';

/**
 * "Pass-the-Phone" conversation bridge (replaces the old 50/50 inverted split).
 *
 * One full-screen layout at a time, driven by `currentTurn`. The active speaker
 * taps a big gold mic and talks; the translation appears in massive type and is
 * spoken aloud; a "Flip & Pass Phone" bar card-flips the screen to the other
 * person, whose turn opens with the translated message as context. Everything
 * stays upright — you physically hand the device over.
 */
export function ConversationBridge({ open, onClose }: ConversationBridgeProps) {
  const { startRecording, stopRecording, getStream } = useAudioRecorder();
  const { speak, stop: stopSpeech, muted, toggleMuted } = useSpeech();

  const [user1Lang, setUser1Lang] = useState<LangCode>('en'); // house / operator
  const [user2Lang, setUser2Lang] = useState<LangCode>('es'); // guest (tray-selectable)
  const [currentTurn, setCurrentTurn] = useState<TurnId>('user1');
  const [phase, setPhase] = useState<TurnPhase>('ready');
  const [result, setResult] = useState<TurnResult | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const speakerLang: LangCode = currentTurn === 'user1' ? user1Lang : user2Lang;
  const listenerLang: LangCode = currentTurn === 'user1' ? user2Lang : user1Lang;
  const strings = PANE_STRINGS[speakerLang];
  // The message the OTHER person just spoke, already translated into this
  // speaker's language — shown as context at the top of their turn.
  const context = result && result.fromTurn !== currentTurn ? result : null;

  // Fresh session each open.
  useEffect(() => {
    if (open) {
      setUser1Lang('en');
      setUser2Lang('es');
      setCurrentTurn('user1');
      setPhase('ready');
      setResult(null);
      setStream(null);
      setErrorMsg(null);
    }
  }, [open]);

  const beginListening = useCallback(async () => {
    setErrorMsg(null);
    stopSpeech();
    setPhase('listening');
    await startRecording();
    const s = getStream();
    if (!s) {
      setPhase('error');
      setErrorMsg(strings.micError);
      return;
    }
    setStream(s);
  }, [startRecording, getStream, stopSpeech, strings.micError]);

  const endAndTranslate = useCallback(async () => {
    setStream(null);
    setPhase('processing');
    navigator.vibrate?.([15]);
    const blob = await stopRecording();
    if (!blob) {
      setPhase('error');
      setErrorMsg(strings.noSpeech);
      return;
    }
    try {
      const res = await translateAudio(blob, { sourceLang: speakerLang, targetLang: listenerLang });
      const turnResult: TurnResult = {
        fromTurn: currentTurn,
        sourceLang: res.sourceLang,
        targetLang: res.targetLang,
        transcription: res.transcription,
        translation: res.translation,
        culturalNotes: res.culturalNotes,
      };
      setResult(turnResult);
      setPhase('result');
      speak(res); // auto-speak the translation aloud (mute toggle in header)
    } catch (err) {
      setPhase('error');
      setErrorMsg(err instanceof ApiClientError ? err.message : strings.netError);
    }
  }, [stopRecording, speakerLang, listenerLang, currentTurn, speak, strings.noSpeech, strings.netError]);

  const flipAndPass = useCallback(() => {
    stopSpeech();
    setCurrentTurn((t) => (t === 'user1' ? 'user2' : 'user1'));
    setPhase('ready');
    setErrorMsg(null);
  }, [stopSpeech]);

  const selectGuestLang = useCallback(
    (lang: BridgeLanguage) => {
      if (!lang.live) {
        setToast(COMING_SOON);
        return;
      }
      const code = lang.code as LangCode;
      setUser2Lang(code);
      if (code === user1Lang) setUser1Lang(code === 'en' ? 'es' : 'en');
    },
    [user1Lang],
  );

  const toggleHouse = useCallback(() => {
    setUser1Lang((prev) => {
      const next: LangCode = prev === 'en' ? 'es' : 'en';
      if (next === user2Lang) setUser2Lang(prev);
      return next;
    });
  }, [user2Lang]);

  const handleClose = useCallback(async () => {
    stopSpeech();
    await stopRecording().catch(() => null);
    onClose();
  }, [stopSpeech, stopRecording, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-obsidian"
      role="dialog"
      aria-modal="true"
      aria-label="Conversation bridge"
      style={{ perspective: 1400 }}
    >
      {/* Minimal top chrome: turn label · mute · close */}
      <header className="flex items-center justify-between px-5 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
          {speakerLang === 'es' ? 'Español' : 'English'}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleMuted}
            aria-label={muted ? 'Unmute translation voice' : 'Mute translation voice'}
            aria-pressed={muted}
            className={`rounded-full p-2 transition-colors ${muted ? 'text-ink-faint' : 'text-accent'} hover:text-ink`}
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
          <button type="button" onClick={handleClose} aria-label="Close" className="rounded-full p-2 text-ink-faint hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Turn stage — card-flips only when the turn changes (not on phase change) */}
      <div className="relative flex min-h-0 flex-1 flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTurn}
            initial={{ rotateX: -90, opacity: 0 }}
            animate={{ rotateX: 0, opacity: 1 }}
            exit={{ rotateX: 90, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'center top' }}
            className="flex min-h-0 flex-1 flex-col px-6 pb-4"
          >
            {/* Context: what the other person just said, in this speaker's language */}
            {context && (phase === 'ready' || phase === 'error') && (
              <div className="mx-auto mt-2 w-full max-w-md rounded-2xl bg-neutral-950/40 px-5 py-4 backdrop-blur-md ring-1 ring-white/10">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">{strings.theySaid}</p>
                <p className="mt-1 font-display text-xl leading-snug text-ink">{context.translation}</p>
              </div>
            )}

            {/* Center stage by phase */}
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center text-center">
              {(phase === 'ready' || phase === 'listening') && (
                <>
                  <p className="font-display text-3xl font-semibold text-ink">{strings.yourTurn}</p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {phase === 'listening' ? strings.listening : strings.speakHint}
                  </p>
                  <div className="my-8 h-24 w-full max-w-sm">
                    <WaveformCanvas stream={phase === 'listening' ? stream : null} />
                  </div>
                </>
              )}

              {phase === 'processing' && (
                <div className="flex flex-col items-center gap-4" role="status" aria-live="polite">
                  <Loader2 className="h-10 w-10 animate-spin text-accent" />
                  <p className="text-base text-ink-muted">{strings.processing}</p>
                </div>
              )}

              {phase === 'result' && result && (
                <div className="w-full max-w-md" aria-live="polite">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-ink-faint">
                    {listenerLang === 'es' ? 'En español' : 'In English'}
                  </p>
                  <p className="mt-2 font-display text-[clamp(1.9rem,7vw,3.25rem)] font-semibold leading-tight text-ink [text-wrap:balance]">
                    {result.translation}
                  </p>
                  {result.culturalNotes && (
                    <p className="mx-auto mt-4 max-w-sm rounded-2xl border border-accent/20 bg-accent/[0.06] px-4 py-2.5 text-xs leading-relaxed text-ink-muted">
                      {result.culturalNotes}
                    </p>
                  )}
                </div>
              )}

              {phase === 'error' && (
                <div className="w-full max-w-sm rounded-2xl border border-listen/30 bg-listen/[0.08] px-5 py-5" role="alert">
                  <p className="text-base leading-relaxed text-ink">{errorMsg}</p>
                </div>
              )}
            </div>

            {/* Primary action per phase */}
            <div className="flex flex-col items-center gap-3">
              {phase === 'ready' && (
                <MicButton tone="accent" icon="mic" label={strings.tapToSpeak} onClick={beginListening} />
              )}
              {phase === 'listening' && (
                <MicButton tone="listen" icon="stop" label={strings.listening} onClick={endAndTranslate} />
              )}
              {phase === 'processing' && (
                <MicButton tone="disabled" icon="dots" label={strings.processing} onClick={() => {}} disabled />
              )}
              {phase === 'error' && (
                <button
                  type="button"
                  onClick={() => {
                    setPhase('ready');
                    setErrorMsg(null);
                  }}
                  className="min-h-[52px] rounded-2xl bg-accent px-8 text-base font-semibold text-obsidian shadow-button active:scale-[0.98]"
                >
                  {strings.retry}
                </button>
              )}

              {phase === 'result' && (
                <button
                  type="button"
                  onClick={flipAndPass}
                  className="flex min-h-[64px] w-full max-w-md flex-col items-center justify-center rounded-2xl bg-accent text-obsidian shadow-button transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98]"
                >
                  <span className="flex items-center gap-2 text-base font-bold uppercase tracking-wide">
                    <ArrowLeftRight className="h-5 w-5" />
                    {PANE_STRINGS[listenerLang].flipAndPass}
                  </span>
                  <span className="text-[11px] font-medium text-obsidian/70">{PANE_STRINGS[listenerLang].passHint}</span>
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls: language tray + house toggle (idle only) */}
      {phase === 'ready' && (
        <div className="border-t border-white/5 bg-obsidian-sunken/60 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
          <div className="mx-auto w-full max-w-xl">
            <LanguageTray activeCode={user2Lang} onSelect={selectGuestLang} disabled={false} />
            <div className="mt-2 flex items-center justify-center">
              <button
                type="button"
                onClick={toggleHouse}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
              >
                This side: {user1Lang === 'en' ? 'English' : 'Español'} ⇄
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

function MicButton({
  tone,
  icon,
  label,
  onClick,
  disabled = false,
}: {
  tone: 'accent' | 'listen' | 'disabled';
  icon: 'mic' | 'stop' | 'dots';
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  const bg =
    tone === 'accent'
      ? 'bg-accent text-obsidian shadow-button'
      : tone === 'listen'
        ? 'bg-listen text-white shadow-glow-listen animate-glow-pulse'
        : 'bg-obsidian-raised text-ink-faint';
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.94 }}
      aria-label={label}
      className={`flex h-28 w-28 items-center justify-center rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${bg}`}
    >
      {icon === 'dots' ? (
        <Loader2 className="h-10 w-10 animate-spin" />
      ) : icon === 'stop' ? (
        <Square className="h-9 w-9" />
      ) : (
        <Mic className="h-11 w-11" />
      )}
    </motion.button>
  );
}
