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

/** Voice advocate profiles chosen during onboarding. */
export type VoiceProfile = 'warm' | 'authoritative' | 'commercial';

/**
 * Subtle native-synth tuning per profile (active today — native voice is the
 * pilot's speech path). Cloud audio, when enabled, is pre-rendered so these
 * don't apply there.
 */
const VOICE_TUNING: Record<VoiceProfile, { pitch: number; rate: number }> = {
  warm: { pitch: 1.0, rate: 1.0 }, // Warm & Family-Focused — natural
  authoritative: { pitch: 0.85, rate: 0.95 }, // Sharp & Authoritative — lower, steady
  commercial: { pitch: 1.0, rate: 1.15 }, // Quick & Commercial — faster
};

const VOICE_STORAGE_KEY = 'ambient-voice';

function currentTuning(): { pitch: number; rate: number } {
  try {
    const p = localStorage.getItem(VOICE_STORAGE_KEY);
    if (p === 'warm' || p === 'authoritative' || p === 'commercial') return VOICE_TUNING[p];
  } catch {
    /* storage unavailable */
  }
  return VOICE_TUNING.warm;
}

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

      // Path 2 — native on-device speech, tuned by the chosen voice profile.
      if (!('speechSynthesis' in window)) return;
      const u = new SpeechSynthesisUtterance(res.translation);
      u.lang = BCP47[res.targetLang];
      const { pitch, rate } = currentTuning();
      u.pitch = pitch;
      u.rate = rate;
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
