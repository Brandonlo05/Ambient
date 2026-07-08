import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
} from 'framer-motion';
import {
  Users,
  Map as MapIcon,
  Scale,
  Phone,
  ChevronRight,
  X,
  Cloud,
  Cpu,
  Satellite,
} from 'lucide-react';
import { SplitHUDMirror } from './SplitHUDMirror';
import { SanctuaryMap } from './SanctuaryMap';
import { ZeroTraceNavigator } from './ZeroTraceNavigator';
import { EmergencyBridge } from './EmergencyBridge';
import { usePanicLock } from '../hooks/usePanicLock';
import { useNationalTheme } from '../hooks/useNationalTheme';
import { isLatinoNation } from '../data/nationalThemes';

/**
 * AmbientDashboard — the Protect-layer master container.
 *
 * Orchestrates three HUD modes with animated transitions, a truthful telemetry
 * strip (what's cloud vs on-device), a blood-orange 911 bridge trigger, and a
 * slide-to-confirm ICE Panic Lock that runs the honest best-effort local purge
 * (see usePanicLock) and flashes the screen to confirm.
 */
type Mode = 'split-hud' | 'legal-navigator';
/** Sub-views inside the Legal tab. */
type LegalView = 'guide' | 'map';

interface AmbientDashboardProps {
  open: boolean;
  onClose: () => void;
  /** When true, the Emergency 911 overlay opens immediately on mount (home-screen 911 entry). */
  initialEmergency?: boolean;
}

// Corporate-neutral top navigation. The Community Resource Map (formerly
// "Sanctuary") is tucked inside the Legal tab as a discreet sub-view.
const MODES: { id: Mode; label: string; icon: typeof Users }[] = [
  { id: 'split-hud', label: 'Dignity HUD', icon: Users },
  { id: 'legal-navigator', label: 'Legal', icon: Scale },
];

const LEGAL_VIEWS: { id: LegalView; label: string; icon: typeof Scale }[] = [
  { id: 'guide', label: 'Legal Guide', icon: Scale },
  { id: 'map', label: 'Community Resource Map', icon: MapIcon },
];

export function AmbientDashboard({ open, onClose, initialEmergency = false }: AmbientDashboardProps) {
  const [mode, setMode] = useState<Mode>('split-hud');
  const [legalView, setLegalView] = useState<LegalView>('guide');
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [gpsOn, setGpsOn] = useState<boolean | null>(null);
  const { isPurging, executePurge } = usePanicLock();
  const { nation } = useNationalTheme();
  const brand = isLatinoNation(nation.id) ? 'Ambiente' : 'Ambient';

  // Home-screen "911 Bridge" entry: open straight into the emergency overlay.
  useEffect(() => {
    if (open) setEmergencyOpen(initialEmergency);
  }, [open, initialEmergency]);

  // Truthful GPS status chip (permission state only — no fake geofencing).
  useEffect(() => {
    if (!open || !('permissions' in navigator)) return;
    navigator.permissions
      ?.query({ name: 'geolocation' as PermissionName })
      .then((p) => setGpsOn(p.state === 'granted'))
      .catch(() => setGpsOn(null));
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-void text-ink" role="dialog" aria-modal="true" aria-label="Ambient Protect">
      {/* Header + truthful telemetry strip */}
      <header className="border-b border-white/5 bg-neutral-950/50 px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900 shadow-glow">
              <span className="font-display text-sm font-semibold text-accent-soft">A</span>
            </span>
            <span className="font-display text-base font-semibold tracking-tight">{brand} Protect</span>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-ink-faint hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide">
          <Telemetry icon={Cloud} tint="text-amber-soft" label="Translate: cloud (Groq + Claude)" />
          <Telemetry icon={Cpu} tint="text-success" label="Legal: on-device" />
          <Telemetry
            icon={Satellite}
            tint={gpsOn ? 'text-success' : 'text-ink-faint'}
            label={gpsOn === null ? 'GPS: ask on use' : gpsOn ? 'GPS: on' : 'GPS: off'}
          />
        </div>
      </header>

      {/* Mode swiper */}
      <nav className="flex gap-1 border-b border-white/5 bg-neutral-950/30 p-2">
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors duration-500 ${
                active ? 'text-obsidian' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mode-pill"
                  className="absolute inset-0 rounded-xl bg-accent"
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
              <span className="relative flex items-center gap-1.5">
                <Icon className="h-4 w-4" />
                {m.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Mode content */}
      <main className="relative flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 overflow-y-auto"
          >
            {mode === 'split-hud' && <SplitHUDMirror />}
            {mode === 'legal-navigator' && (
              <div className="flex h-full flex-col">
                {/* Discreet secondary switch: Legal Guide ⇄ Community Resource Map */}
                <div className="flex gap-1 border-b border-white/5 bg-neutral-950/30 p-2">
                  {LEGAL_VIEWS.map((v) => {
                    const Icon = v.icon;
                    const active = legalView === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setLegalView(v.id)}
                        className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active ? 'bg-white/[0.06] text-accent ring-1 ring-accent/30' : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {v.label}
                      </button>
                    );
                  })}
                </div>
                <div className="min-h-0 flex-1 overflow-hidden">
                  {legalView === 'guide' ? <ZeroTraceNavigator /> : <SanctuaryMap />}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Static emergency / panic bottom bar */}
      <div className="grid grid-cols-2 gap-2 border-t border-white/5 bg-neutral-950/60 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl">
        <button
          type="button"
          onClick={() => setEmergencyOpen(true)}
          className="flex items-center justify-center gap-2 rounded-2xl bg-siren/15 px-4 py-3 text-sm font-bold text-siren-soft shadow-glow-siren transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98]"
        >
          <Phone className="h-5 w-5" />
          911 Bridge
        </button>
        <PanicSlider onConfirm={executePurge} />
      </div>

      {/* Emergency overlay */}
      <AnimatePresence>
        {emergencyOpen && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-20 flex flex-col bg-void"
          >
            <div className="flex items-center justify-between border-b border-white/5 p-4">
              <p className="font-display text-lg">Emergency 911 Bridge</p>
              <button type="button" onClick={() => setEmergencyOpen(false)} aria-label="Close">
                <X className="h-5 w-5 text-ink-faint" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <EmergencyBridge />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Panic purge confirmation flash — honest copy */}
      <AnimatePresence>
        {isPurging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center"
          >
            <div className="absolute inset-0 animate-panic-flash bg-[#FF1B1B]" />
            <div className="relative rounded-2xl border border-white/10 bg-black/70 px-6 py-5 text-center backdrop-blur-xl">
              <p className="font-display text-xl font-semibold text-white">Local session cleared</p>
              <p className="mt-1 max-w-xs text-[11px] leading-snug text-white/70">
                In-memory data and this device’s storage were wiped. Network and server-side records are not affected.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Telemetry({ icon: Icon, tint, label }: { icon: typeof Cloud; tint: string; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border border-white/5 bg-white/[0.03] px-2 py-1 ${tint}`}>
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}

/**
 * Slide-to-confirm ICE Panic Lock. Drag the knob to the end to fire the purge —
 * deliberate friction so it can't trigger by accident.
 */
function PanicSlider({ onConfirm }: { onConfirm: () => void }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [maxX, setMaxX] = useState(0);
  const KNOB = 40;

  useEffect(() => {
    const measure = () => {
      const w = trackRef.current?.offsetWidth ?? 0;
      setMaxX(Math.max(0, w - KNOB - 8));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  return (
    <div
      ref={trackRef}
      className="relative flex h-12 items-center overflow-hidden rounded-2xl border border-listen/30 bg-listen/[0.07]"
    >
      <span className="pointer-events-none absolute inset-0 flex items-center justify-center pl-6 text-xs font-bold uppercase tracking-wide text-listen/80">
        Slide to clear session
      </span>
      <motion.button
        type="button"
        drag="x"
        dragConstraints={{ left: 0, right: maxX }}
        dragElastic={0}
        dragMomentum={false}
        style={{ x }}
        onDragEnd={() => {
          if (x.get() >= maxX - 6 && maxX > 0) {
            onConfirm();
          }
          x.set(0);
        }}
        whileTap={{ scale: 0.96 }}
        aria-label="Slide to clear local session"
        className="absolute left-1 z-10 flex h-10 w-10 cursor-grab items-center justify-center rounded-xl bg-listen text-white shadow-glow-listen active:cursor-grabbing"
      >
        <ChevronRight className="h-5 w-5" />
      </motion.button>
    </div>
  );
}
