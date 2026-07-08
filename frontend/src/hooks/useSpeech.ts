import { useCallback, useEffect, useRef, useState } from 'react';
import type { LangCode, TranslationResponse } from '../types/api.types';

/**
 * Speaks a finished translation aloud.
 *
 * Two real paths, in priority order:
 *   1. If the server returned cloud TTS audio (`res.speech`) → decode + play it.
 *   2. Otherwise → native on-device `speechSynthesis` in the target language.
 * Both are genuine speech — never a placeholder. A visual mute toggle silences
 * playback; muting also stops anything currently speaking.
 */

const BCP47: Record<LangCode, string> = { en: 'en-US', es: 'es-ES' };
const MIME: Record<'mp3' | 'wav', string> = { mp3: 'audio/mpeg', wav: 'audio/wav' };

function base64ToBlob(base64: string, mime: string): Blob {
  const bytes = atob(base64);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

interface Speech {
  speak: (res: TranslationResponse) => void;
  stop: () => void;
  muted: boolean;
  toggleMuted: () => void;
  speaking: boolean;
}

export function useSpeech(): Speech {
  const [muted, setMuted] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* not available */
    }
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (res: TranslationResponse) => {
      stop();
      if (muted || !res.translation.trim()) return;

      // Path 1 — cloud audio the server synthesized.
      if (res.speech) {
        try {
          const blob = base64ToBlob(res.speech.base64, MIME[res.speech.format]);
          const url = URL.createObjectURL(blob);
          urlRef.current = url;
          const audio = new Audio(url);
          audioRef.current = audio;
          audio.onended = audio.onerror = () => stop();
          setSpeaking(true);
          void audio.play().catch(() => stop());
          return;
        } catch {
          // fall through to native synth
        }
      }

      // Path 2 — native on-device speech.
      if (!('speechSynthesis' in window)) return;
      const u = new SpeechSynthesisUtterance(res.translation);
      u.lang = BCP47[res.targetLang];
      u.rate = 1;
      u.onend = u.onerror = () => setSpeaking(false);
      setSpeaking(true);
      window.speechSynthesis.speak(u);
    },
    [muted, stop],
  );

  const toggleMuted = useCallback(() => {
    setMuted((m) => {
      if (!m) stop(); // muting now → silence immediately
      return !m;
    });
  }, [stop]);

  // Clean up on unmount.
  useEffect(() => stop, [stop]);

  return { speak, stop, muted, toggleMuted, speaking };
}
