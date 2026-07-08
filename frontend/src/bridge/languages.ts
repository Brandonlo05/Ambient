import type { LangCode } from '../types/api.types';

/**
 * The full tray list — the 10 most-spoken languages in the US — so the bridge
 * looks fully featured. Only `live` languages (en/es) have a verified
 * translation path this sprint; the rest show a "coming soon" toast.
 */
export interface BridgeLanguage {
  code: string; // 'en' | 'es' for live; ISO-ish codes for the rest
  endonym: string; // name in its own language (shown on the chip + pane)
  english: string; // English name (for aria + toast)
  live: boolean;
}

export const BRIDGE_LANGUAGES: BridgeLanguage[] = [
  { code: 'en', endonym: 'English', english: 'English', live: true },
  { code: 'es', endonym: 'Español', english: 'Spanish', live: true },
  { code: 'zh', endonym: '中文', english: 'Chinese', live: false },
  { code: 'tl', endonym: 'Tagalog', english: 'Tagalog', live: false },
  { code: 'vi', endonym: 'Tiếng Việt', english: 'Vietnamese', live: false },
  { code: 'ar', endonym: 'العربية', english: 'Arabic', live: false },
  { code: 'fr', endonym: 'Français', english: 'French', live: false },
  { code: 'ko', endonym: '한국어', english: 'Korean', live: false },
  { code: 'ru', endonym: 'Русский', english: 'Russian', live: false },
  { code: 'de', endonym: 'Deutsch', english: 'German', live: false },
];

export function isLiveLang(code: string): code is LangCode {
  return code === 'en' || code === 'es';
}

export function endonym(code: LangCode): string {
  return code === 'en' ? 'English' : 'Español';
}

/** Per-language UI strings for a bridge turn, shown in that person's own language. */
export interface PaneStrings {
  tapToSpeak: string;
  listening: string;
  processing: string;
  note: string;
  micError: string;
  netError: string;
  noSpeech: string;
  retry: string;
  waiting: string;
  /** Pass-the-phone flow. */
  yourTurn: string;
  speakHint: string;
  theySaid: string;
  flipAndPass: string;
  passHint: string;
  /** Sync + handoff countdown. */
  nowSpeaking: string;
  guestLanguage: string;
  preparingHandoff: string;
  passNow: string;
  wait: string;
}

export const PANE_STRINGS: Record<LangCode, PaneStrings> = {
  en: {
    tapToSpeak: 'Tap to speak',
    listening: 'Listening… tap to send',
    processing: 'Translating…',
    note: 'Good to know',
    micError: 'Microphone access is needed to translate.',
    netError: 'Could not reach the translator. Please try again.',
    noSpeech: 'We didn’t catch that. Please try again.',
    retry: 'Try again',
    waiting: 'Waiting for the other person…',
    yourTurn: 'Your turn',
    speakHint: 'Tap and speak naturally.',
    theySaid: 'They said',
    flipAndPass: 'Flip & pass phone',
    passHint: 'Hand the phone to the other person',
    nowSpeaking: 'Now speaking',
    guestLanguage: 'Guest language',
    preparingHandoff: 'Preparing handoff… Pass the phone in',
    passNow: 'Pass now',
    wait: 'Wait',
  },
  es: {
    tapToSpeak: 'Toca para hablar',
    listening: 'Escuchando… toca para enviar',
    processing: 'Traduciendo…',
    note: 'Bueno saber',
    micError: 'Se necesita acceso al micrófono para traducir.',
    netError: 'No se pudo conectar con el traductor. Inténtalo de nuevo.',
    noSpeech: 'No te escuchamos. Inténtalo de nuevo.',
    retry: 'Reintentar',
    waiting: 'Esperando a la otra persona…',
    yourTurn: 'Tu turno',
    speakHint: 'Toca y habla con naturalidad.',
    theySaid: 'Dijeron',
    flipAndPass: 'Voltear y pasar el teléfono',
    passHint: 'Entrega el teléfono a la otra persona',
    nowSpeaking: 'Ahora habla',
    guestLanguage: 'Idioma del invitado',
    preparingHandoff: 'Preparando el cambio… Pasa el teléfono en',
    passNow: 'Pasar ahora',
    wait: 'Esperar',
  },
};
