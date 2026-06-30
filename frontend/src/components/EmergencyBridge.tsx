import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Volume2, AlertCircle } from 'lucide-react';

/**
 * Emergency 911 Bridge.
 *
 * HONEST DESIGN: a web page cannot place a phone call or open a live audio
 * line to a dispatcher. So this does the real, useful things it actually can:
 *   • a one-tap `tel:911` trigger that opens the device's native dialer
 *   • the user's real GPS coordinates (with consent) to read aloud
 *   • a bilingual statement the user can play via the browser's speech synth
 *   • the questions a dispatcher is likely to ask, in both languages
 * The UI states plainly that Ambient does not place the call or connect a
 * human translator — it prepares the caller.
 */

const BRIDGE_STATEMENT_EN =
  'This is an automated bilingual translation aid. The caller does not speak English. Please stay on the line; a Spanish speaker needs emergency help.';
const BRIDGE_STATEMENT_ES =
  'Esto es una ayuda de traducción bilingüe. La persona que llama no habla inglés. Por favor permanezca en la línea; alguien que habla español necesita ayuda de emergencia.';

const DISPATCH_QA: { q_en: string; q_es: string }[] = [
  { q_en: 'What is the address or location of the emergency?', q_es: '¿Cuál es la dirección o ubicación de la emergencia?' },
  { q_en: 'What is happening? Is anyone hurt?', q_es: '¿Qué está pasando? ¿Hay alguien herido?' },
  { q_en: 'Is the person breathing and awake?', q_es: '¿La persona está respirando y consciente?' },
  { q_en: 'What is your phone number?', q_es: '¿Cuál es su número de teléfono?' },
];

type GpsState =
  | { status: 'idle' }
  | { status: 'locating' }
  | { status: 'ok'; lat: number; lon: number; accuracy: number }
  | { status: 'error'; message: string };

export function EmergencyBridge() {
  const [gps, setGps] = useState<GpsState>({ status: 'idle' });
  const [speaking, setSpeaking] = useState(false);

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setGps({ status: 'error', message: 'Location is not available on this device.' });
      return;
    }
    setGps({ status: 'locating' });
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setGps({
          status: 'ok',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        }),
      (err) => setGps({ status: 'error', message: err.message || 'Could not get location.' }),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }, []);

  // Try to get a location fix as soon as the bridge opens.
  useEffect(() => {
    locate();
  }, [locate]);

  const speak = useCallback(() => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(BRIDGE_STATEMENT_EN);
    u.lang = 'en-US';
    u.rate = 0.95;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  }, []);

  // Stop any TTS on unmount (and so a panic purge leaves nothing talking).
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-4">
      {/* Honest banner */}
      <div className="flex items-start gap-2 rounded-2xl border border-siren/30 bg-siren/[0.06] p-3 text-[12px] leading-relaxed text-ink-muted">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-siren" />
        <p>
          <span className="font-semibold text-ink">This prepares your call.</span> Tapping the button opens your
          phone’s dialer for 911. Ambient does not place the call or connect a live human translator.
        </p>
      </div>

      {/* The real dialer trigger */}
      <motion.a
        href="tel:911"
        whileTap={{ scale: 0.97 }}
        className="flex items-center justify-center gap-3 rounded-3xl bg-siren px-6 py-5 text-lg font-bold text-white shadow-glow-siren animate-siren-pulse transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
      >
        <Phone className="h-6 w-6" />
        Call 911
      </motion.a>

      {/* Real GPS */}
      <section className="rounded-3xl border border-white/5 bg-neutral-950/40 p-4 backdrop-blur-xl">
        <div className="mb-2 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-siren" />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">Your location</p>
        </div>
        {gps.status === 'ok' ? (
          <div>
            <p className="font-mono text-lg tabular-nums text-ink">
              {gps.lat.toFixed(5)}, {gps.lon.toFixed(5)}
            </p>
            <p className="mt-1 text-[11px] text-ink-faint">Accuracy ±{Math.round(gps.accuracy)} m · read these numbers to the dispatcher</p>
          </div>
        ) : gps.status === 'locating' ? (
          <p className="text-sm text-ink-faint">Locating…</p>
        ) : gps.status === 'error' ? (
          <div>
            <p className="text-sm text-listen">{gps.message}</p>
            <button type="button" onClick={locate} className="mt-2 text-xs font-semibold text-accent underline">
              Try again
            </button>
          </div>
        ) : (
          <button type="button" onClick={locate} className="text-sm font-semibold text-accent underline">
            Share my location
          </button>
        )}
      </section>

      {/* Bilingual statement + play aloud */}
      <section className="rounded-3xl border border-white/5 bg-neutral-950/40 p-4 backdrop-blur-xl">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">Say to the dispatcher</p>
          <button
            type="button"
            onClick={speak}
            className="flex items-center gap-1.5 rounded-full border border-accent/40 px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent/10"
          >
            <Volume2 className="h-3.5 w-3.5" />
            {speaking ? 'Playing…' : 'Play aloud'}
          </button>
        </div>
        <p className="font-display text-lg leading-snug text-ink">{BRIDGE_STATEMENT_EN}</p>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{BRIDGE_STATEMENT_ES}</p>
      </section>

      {/* What dispatch will likely ask */}
      <section className="rounded-3xl border border-white/5 bg-neutral-950/40 p-4 backdrop-blur-xl">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">What they may ask</p>
        <ul className="space-y-3">
          {DISPATCH_QA.map((qa) => (
            <li key={qa.q_en} className="border-l-2 border-siren/40 pl-3">
              <p className="text-sm text-ink">{qa.q_en}</p>
              <p className="text-xs text-ink-muted">{qa.q_es}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
