import { useCallback, useState } from 'react';
import { translateAudio, ApiClientError } from '../api/client';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { BridgePane, type BridgePhase, type BridgeTurn } from './BridgePane';
import { LanguageTray } from './LanguageTray';
import { Toast } from './Toast';
import { PANE_STRINGS, type BridgeLanguage } from '../bridge/languages';
import type { LangCode } from '../types/api.types';

interface ConversationBridgeProps {
  open: boolean;
  onClose: () => void;
}

type Side = 'top' | 'bottom';

const COMING_SOON = 'Language pairing coming soon to this pilot location.';

/**
 * Turn-based, two-sided translation bridge. The phone lies flat on the counter:
 * the top pane is rotated 180° to face the guest, the bottom faces the operator.
 * One person taps to talk, the other reads the translation in large type — both
 * panes show the same result so each can verify. Live pairs: EN ↔ ES only; the
 * other tray languages surface an honest "coming soon" toast.
 */
export function ConversationBridge({ open, onClose }: ConversationBridgeProps) {
  const { startRecording, stopRecording, getStream } = useAudioRecorder();

  const [topLang, setTopLang] = useState<LangCode>('es'); // guest, across the counter
  const [bottomLang, setBottomLang] = useState<LangCode>('en'); // operator, this side
  const [phase, setPhase] = useState<BridgePhase>('idle');
  const [activeSide, setActiveSide] = useState<Side | null>(null);
  const [lastTurn, setLastTurn] = useState<BridgeTurn | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [turnSeq, setTurnSeq] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const startTurn = useCallback(
    async (side: Side) => {
      const sourceLang = side === 'top' ? topLang : bottomLang;
      setErrorMsg(null);
      setActiveSide(side);
      setPhase('recording');
      await startRecording();
      const st = getStream();
      if (!st) {
        setPhase('error');
        setErrorMsg(PANE_STRINGS[sourceLang].micError);
        return;
      }
      setStream(st);
    },
    [topLang, bottomLang, startRecording, getStream],
  );

  const endTurn = useCallback(async () => {
    const side = activeSide;
    if (!side) return;
    const sourceLang = side === 'top' ? topLang : bottomLang;
    const targetLang = side === 'top' ? bottomLang : topLang;

    setStream(null);
    setPhase('processing');
    // Tactile confirmation that the turn was captured.
    navigator.vibrate?.([15]);

    const blob = await stopRecording();
    if (!blob) {
      setPhase('error');
      setErrorMsg(PANE_STRINGS[sourceLang].noSpeech);
      return;
    }

    try {
      const res = await translateAudio(blob, { sourceLang, targetLang });
      setLastTurn({
        fromSide: side,
        sourceLang: res.sourceLang,
        targetLang: res.targetLang,
        transcription: res.transcription,
        translation: res.translation,
        culturalNotes: res.culturalNotes,
      });
      setTurnSeq((n) => n + 1);
      setActiveSide(null);
      setPhase('idle');
    } catch (err) {
      setPhase('error');
      setErrorMsg(err instanceof ApiClientError ? err.message : PANE_STRINGS[sourceLang].netError);
    }
  }, [activeSide, topLang, bottomLang, stopRecording]);

  const onTapSide = useCallback(
    (side: Side) => {
      if (phase === 'processing') return;
      if (phase === 'recording') {
        if (activeSide === side) void endTurn();
        return; // ignore taps on the non-active side while recording
      }
      // idle or error → start a fresh turn for this side
      void startTurn(side);
    },
    [phase, activeSide, endTurn, startTurn],
  );

  const selectGuestLang = useCallback(
    (lang: BridgeLanguage) => {
      if (!lang.live) {
        setToast(COMING_SOON);
        return;
      }
      const code = lang.code as LangCode;
      setTopLang(code);
      // Keep the pair distinct so the backend never sees source === target.
      if (code === bottomLang) setBottomLang(code === 'en' ? 'es' : 'en');
    },
    [bottomLang],
  );

  const toggleHouseLang = useCallback(() => {
    setBottomLang((prev) => {
      const next: LangCode = prev === 'en' ? 'es' : 'en';
      if (next === topLang) setTopLang(prev); // swap to keep distinct
      return next;
    });
  }, [topLang]);

  if (!open) return null;

  const paneCommon = {
    phase,
    activeSide,
    lastTurn,
    turnSeq,
    errorMsg,
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-obsidian" role="dialog" aria-modal="true" aria-label="Conversation bridge">
      {/* Top pane — rotated 180° to face the person across the counter */}
      <div className="flex flex-1 items-stretch border-b border-obsidian-hairline">
        <BridgePane
          {...paneCommon}
          side="top"
          lang={topLang}
          rotated
          stream={activeSide === 'top' ? stream : null}
          busyElsewhere={phase === 'recording' && activeSide !== 'top'}
          onTap={() => onTapSide('top')}
          onRetry={() => void startTurn('top')}
        />
      </div>

      {/* The counter line */}
      <div className="relative h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" aria-hidden="true" />

      {/* Bottom pane — right-side-up for the operator */}
      <div className="flex flex-1 items-stretch">
        <BridgePane
          {...paneCommon}
          side="bottom"
          lang={bottomLang}
          rotated={false}
          stream={activeSide === 'bottom' ? stream : null}
          busyElsewhere={phase === 'recording' && activeSide !== 'bottom'}
          onTap={() => onTapSide('bottom')}
          onRetry={() => void startTurn('bottom')}
        />
      </div>

      {/* Controls: glassmorphism language tray + house toggle + close */}
      <div className="border-t border-obsidian-hairline bg-obsidian-sunken/60 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
        <div className="mx-auto w-full max-w-xl">
          <LanguageTray activeCode={topLang} onSelect={selectGuestLang} disabled={phase !== 'idle'} />
          <div className="mt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={toggleHouseLang}
              disabled={phase !== 'idle'}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-ink-muted transition-colors hover:text-ink disabled:opacity-50"
            >
              This side: {bottomLang === 'en' ? 'English' : 'Español'} ⇄
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-ink-faint transition-colors hover:text-ink-muted"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
