import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, Mic, Square } from 'lucide-react';
import { translateAudio, ApiClientError } from '../api/client';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { registerResettable } from '../hooks/usePanicLock';
import { SomaticDecoder } from './SomaticDecoder';
import { PrivacyBadge } from './PrivacyBadge';
import type { LangCode } from '../types/api.types';

/**
 * Split HUD Mirror — the dignity HUD. The phone lies flat between two people;
 * the top half is rotated 180° so the person across the table reads upright,
 * preserving eye contact instead of passing a phone back and forth.
 *
 * Honest wiring: this is the REAL EN↔ES pipeline (cloud STT + Claude), labeled
 * as cloud. The Somatic Decoder parses the real transcription. Turn-based:
 * one side records at a time; both halves show the result so each can verify.
 */
type Side = 'top' | 'bottom';
type Phase = 'idle' | 'recording' | 'processing' | 'error';

interface Turn {
  fromSide: Side;
  sourceLang: LangCode;
  targetLang: LangCode;
  transcription: string;
  translation: string;
  culturalNotes?: string;
}

const PANE_LABEL: Record<LangCode, { tap: string; listening: string }> = {
  en: { tap: 'Tap to speak', listening: 'Listening… tap to send' },
  es: { tap: 'Toca para hablar', listening: 'Escuchando… toca para enviar' },
};

export function SplitHUDMirror() {
  const { startRecording, stopRecording, getStream } = useAudioRecorder();
  const [topLang] = useState<LangCode>('es'); // guest across the counter
  const [bottomLang] = useState<LangCode>('en'); // operator, this side
  const [phase, setPhase] = useState<Phase>('idle');
  const [activeSide, setActiveSide] = useState<Side | null>(null);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Let the panic lock wipe this HUD's in-memory transcript.
  useEffect(
    () =>
      registerResettable(() => {
        setTurn(null);
        setErrorMsg(null);
        setPhase('idle');
        setActiveSide(null);
      }),
    [],
  );

  const onTap = useCallback(
    async (side: Side) => {
      if (phase === 'processing') return;
      if (phase === 'recording') {
        if (activeSide !== side) return; // ignore the non-active side
        // End the turn and translate.
        const sourceLang = side === 'top' ? topLang : bottomLang;
        const targetLang = side === 'top' ? bottomLang : topLang;
        setPhase('processing');
        navigator.vibrate?.([15]);
        const blob = await stopRecording();
        if (!blob) {
          setPhase('error');
          setErrorMsg('We didn’t catch that. Please try again.');
          return;
        }
        try {
          const res = await translateAudio(blob, { sourceLang, targetLang });
          setTurn({
            fromSide: side,
            sourceLang: res.sourceLang,
            targetLang: res.targetLang,
            transcription: res.transcription,
            translation: res.translation,
            culturalNotes: res.culturalNotes,
          });
          setActiveSide(null);
          setPhase('idle');
        } catch (err) {
          setPhase('error');
          setErrorMsg(err instanceof ApiClientError ? err.message : 'Could not reach the translator.');
        }
        return;
      }
      // idle/error → start a fresh turn
      setErrorMsg(null);
      setActiveSide(side);
      setPhase('recording');
      await startRecording();
      if (!getStream()) {
        setPhase('error');
        setActiveSide(null);
        setErrorMsg('Microphone access is needed to translate.');
      }
    },
    [phase, activeSide, topLang, bottomLang, startRecording, stopRecording, getStream],
  );

  return (
    <div className="flex h-full flex-col">
      {/* TOP — rotated 180° to face the interlocutor */}
      <Pane
        rotated
        lang={topLang}
        side="top"
        phase={phase}
        activeSide={activeSide}
        turn={turn}
        errorMsg={errorMsg}
        onTap={() => onTap('top')}
      />

      <div className="relative h-px shrink-0 bg-gradient-to-r from-transparent via-accent/40 to-transparent" />

      {/* BOTTOM — upright for the primary user, with the live decoder */}
      <div className="flex flex-1 flex-col">
        <Pane
          lang={bottomLang}
          side="bottom"
          phase={phase}
          activeSide={activeSide}
          turn={turn}
          errorMsg={errorMsg}
          onTap={() => onTap('bottom')}
        />
        <div className="px-3 pb-3">
          <SomaticDecoder text={turn?.transcription ?? ''} />
        </div>
      </div>
    </div>
  );
}

interface PaneProps {
  rotated?: boolean;
  lang: LangCode;
  side: Side;
  phase: Phase;
  activeSide: Side | null;
  turn: Turn | null;
  errorMsg: string | null;
  onTap: () => void;
}

function Pane({ rotated = false, lang, side, phase, activeSide, turn, errorMsg, onTap }: PaneProps) {
  const isActive = activeSide === side;
  const recording = phase === 'recording' && isActive;
  const processing = phase === 'processing';
  // Both panes show the same translated result so each person can verify.
  const showTurn = turn !== null;
  const label = PANE_LABEL[lang];

  return (
    <section
      className={`relative flex flex-1 flex-col items-center justify-center gap-4 px-5 py-6 ${rotated ? 'rotate-180' : ''}`}
      aria-label={`${lang === 'es' ? 'Spanish' : 'English'} side`}
    >
      <PrivacyBadge flow="cloud" className="absolute right-3 top-3" />

      {showTurn ? (
        <div className="w-full max-w-md text-center">
          <p className="text-[11px] uppercase tracking-[0.18em] text-ink-faint">
            {turn.targetLang === lang ? (lang === 'es' ? 'Traducción' : 'Translation') : (lang === 'es' ? 'Dijeron' : 'They said')}
          </p>
          <p className="mt-2 font-display text-2xl font-medium leading-snug text-ink sm:text-3xl">
            {turn.targetLang === lang ? turn.translation : turn.transcription}
          </p>
          {turn.culturalNotes && turn.targetLang === lang && (
            <p className="mx-auto mt-3 max-w-sm rounded-2xl border border-accent/20 bg-accent/[0.06] px-4 py-2 text-xs leading-relaxed text-ink-muted">
              {turn.culturalNotes}
            </p>
          )}
        </div>
      ) : (
        <p className="max-w-xs text-center text-sm text-ink-faint">
          {phase === 'error' && isActive ? errorMsg : label.tap}
        </p>
      )}

      <motion.button
        type="button"
        onClick={onTap}
        disabled={processing && !isActive}
        whileTap={{ scale: 0.94 }}
        className={`flex h-16 w-16 items-center justify-center rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          recording
            ? 'bg-listen text-white shadow-glow-listen animate-glow-pulse'
            : processing && isActive
              ? 'bg-obsidian-raised text-ink-faint'
              : 'bg-accent text-obsidian shadow-button'
        }`}
        aria-label={recording ? 'Stop and translate' : label.tap}
      >
        {processing && isActive ? (
          <Loader2 className="h-6 w-6 animate-spin" />
        ) : recording ? (
          <Square className="h-5 w-5" />
        ) : (
          <Mic className="h-6 w-6" />
        )}
      </motion.button>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
        {recording ? label.listening : lang === 'es' ? 'Español' : 'English'}
      </p>
    </section>
  );
}
