import { createContext, useContext } from 'react';

/** The two languages the interface toggles between. */
export type Lang = 'en' | 'es';

/** A string that exists in both languages. */
export interface Bilingual {
  en: string;
  es: string;
}

/**
 * Every user-visible UI string, in both languages. The toggle swaps `lang`
 * and the whole view re-renders from this single source of truth — no
 * scattered conditionals. Add a key here and it's instantly bilingual.
 */
export const UI = {
  brandTagline: { en: 'Bilingual hospitality, beautifully simple.', es: 'Hospitalidad bilingüe, bellamente simple.' },
  langName: { en: 'English', es: 'Español' },
  langSwitchAria: { en: 'Switch language', es: 'Cambiar idioma' },

  servicesHeading: { en: 'How can we help?', es: '¿Cómo podemos ayudar?' },
  servicesSub: { en: 'Tap a card to show your server, or start a live conversation below.', es: 'Toca una tarjeta para mostrarla, o inicia una conversación en vivo abajo.' },

  callTitle: { en: 'Phone Call Mode', es: 'Modo Llamada' },
  callPitch: { en: 'No shouting at a phone. Speak quietly, like a call.', es: 'Sin gritarle al teléfono. Habla bajo, como en una llamada.' },
  callStart: { en: 'Start a quiet conversation', es: 'Iniciar conversación tranquila' },

  bridgeTitle: { en: 'Conversation Bridge', es: 'Puente de Conversación' },
  bridgePitch: { en: 'Face to face across the counter. Each person taps, speaks, and reads.', es: 'Cara a cara en el mostrador. Cada persona toca, habla y lee.' },
  bridgeStart: { en: 'Open the bridge', es: 'Abrir el puente' },

  // Phone Call Mode states
  callConnecting: { en: 'Connecting…', es: 'Conectando…' },
  callReady: { en: 'Hold the line and speak in Spanish', es: 'Mantén la línea y habla en español' },
  callListening: { en: 'Listening…', es: 'Escuchando…' },
  callListeningHint: { en: 'Tap end when you finish speaking', es: 'Toca finalizar cuando termines de hablar' },
  callProcessing: { en: 'Translating…', es: 'Traduciendo…' },
  callProcessingHint: { en: 'Just a moment…', es: 'Un momento…' },
  callTapToSpeak: { en: 'Tap to speak', es: 'Toca para hablar' },
  callEnd: { en: 'End', es: 'Finalizar' },
  callClose: { en: 'Close', es: 'Cerrar' },
  callAgain: { en: 'Speak again', es: 'Hablar de nuevo' },

  // Results
  resultHeard: { en: 'Heard (Spanish)', es: 'Escuchado (español)' },
  resultEnglish: { en: 'In English', es: 'En inglés' },
  resultNote: { en: 'Good to know', es: 'Bueno saberlo' },

  // Errors (frontend-side; server messages are shown verbatim when present)
  errGeneric: { en: 'Something went wrong. Please try again.', es: 'Algo salió mal. Inténtalo de nuevo.' },
  errMic: { en: 'We need microphone access to translate. Please allow it and try again.', es: 'Necesitamos acceso al micrófono para traducir. Permítelo e inténtalo de nuevo.' },
  errNoSpeech: { en: 'We didn’t catch that. Please speak a little louder.', es: 'No te escuchamos. Habla un poco más fuerte.' },
  errNetwork: { en: 'We couldn’t connect. Check the connection and try again.', es: 'No pudimos conectar. Revisa la conexión e inténtalo de nuevo.' },
  retry: { en: 'Try again', es: 'Intentar de nuevo' },

  privacy: { en: 'Audio is sent securely for translation and is not stored.', es: 'El audio se envía de forma segura para traducirlo y no se guarda.' },
} satisfies Record<string, Bilingual>;

export type UIKey = keyof typeof UI;

/** Resolve a UI key to the active language. */
export function t(key: UIKey, lang: Lang): string {
  return UI[key][lang];
}

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: UIKey) => string;
}

export const I18nContext = createContext<I18nContextValue | null>(null);

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within <I18nProvider>');
  return ctx;
}
