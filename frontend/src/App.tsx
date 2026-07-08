import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Car,
  MessagesSquare,
  Phone,
  PhoneCall,
  ScanText,
  ShieldAlert,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import { I18nContext, t as translate, type Lang, type UIKey, useI18n } from './i18n';
import { useNationalTheme } from './hooks/useNationalTheme';
import { isLatinoNation } from './data/nationalThemes';
import { NationalBlendLayer } from './components/NationalBlendLayer';
import { OnboardingFlow, type UserPriority } from './components/OnboardingFlow';
import { AmbientMark } from './components/AmbientMark';
import { BootReveal } from './components/BootReveal';
import { ThemeSelector } from './components/ThemeSelector';
import { LanguageToggle } from './components/LanguageToggle';
import { ServiceCards } from './components/ServiceCards';
import { PhoneCallMode } from './components/PhoneCallMode';
import { ConversationBridge } from './components/ConversationBridge';
import { AmbientDashboard } from './components/AmbientDashboard';
import { DriveThruHUD } from './components/DriveThruHUD';
import { AmbientTable } from './components/AmbientTable';
import { DocumentScanner } from './components/DocumentScanner';

/** Provides the active language + a bound `t()` to the whole tree. */
function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');
  const value = useMemo(
    () => ({ lang, setLang, t: (key: UIKey) => translate(key, lang) }),
    [lang],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/* One staggered entrance cascade on first paint — restrained, 70ms steps. */
const zoneStagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const zoneItem = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } },
};

/** Uppercase micro-label that demarcates a home zone. Hierarchy by restraint. */
function ZoneLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
      {children}
    </p>
  );
}

type LauncherTone = 'gold' | 'siren';

interface LauncherCardProps {
  icon: LucideIcon;
  title: string;
  pitch: string;
  tone: LauncherTone;
  onOpen: () => void;
  /** Extra ambient treatment for the 911 card only. */
  pulse?: boolean;
}

/** Compact layered-glass launcher card shared by Zones 1 and 2. */
function LauncherCard({ icon: Icon, title, pitch, tone, onOpen, pulse = false }: LauncherCardProps) {
  const chip =
    tone === 'siren' ? 'bg-siren/10 text-siren' : 'bg-accent/10 text-accent';
  // Zone 1 gets a warm ruby/amber BACKLIGHT (not a red outline); Zone 2 gets
  // the sophisticated gold hover glow.
  const ring =
    tone === 'siren'
      ? 'border-amber/15 shadow-[0_0_40px_-18px_rgba(224,120,60,0.18)] hover:shadow-backlight-ruby'
      : 'border-white/[0.08] hover:border-accent/30 hover:shadow-glow';

  return (
    <button
      type="button"
      onClick={onOpen}
      className={`
        group flex min-h-[112px] flex-col items-start justify-between rounded-3xl border
        bg-neutral-950/40 bg-card-sheen p-4 text-left backdrop-blur-xl shadow-glass-deep
        transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 active:scale-[0.98]
        focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
        ${ring} ${pulse ? 'animate-glow-pulse-ruby' : ''}
      `}
    >
      <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${chip}`}>
        <Icon className="h-5 w-5" />
      </span>
      <span className="mt-3 min-w-0">
        <span className="block text-sm font-semibold leading-snug text-ink">{title}</span>
        <span className="mt-0.5 block text-[11px] leading-snug text-ink-faint">{pitch}</span>
      </span>
    </button>
  );
}

function Screen({ initialPriority = null }: { initialPriority?: UserPriority | null }) {
  const { t } = useI18n();
  const { nation, setNation, nations } = useNationalTheme();
  const [callOpen, setCallOpen] = useState(false);
  const [bridgeOpen, setBridgeOpen] = useState(false);
  const [protectOpen, setProtectOpen] = useState(false);
  const [protectEmergency, setProtectEmergency] = useState(false);
  const [driveThruOpen, setDriveThruOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);

  // "Ambient" → "Ambiente" only when the user picked a Latino nation (pride),
  // independent of the UI language toggle.
  const brand = isLatinoNation(nation.id) ? 'Ambiente' : 'Ambient';

  const openProtect = (emergency: boolean) => {
    setProtectEmergency(emergency);
    setProtectOpen(true);
  };

  // Deep-link the onboarding "shield" choice: open the matching surface once,
  // immediately after onboarding completes (undefined on normal loads).
  useEffect(() => {
    if (!initialPriority) return;
    if (initialPriority === 'protection') openProtect(false);
    else if (initialPriority === 'commerce') setDriveThruOpen(true);
    else if (initialPriority === 'bridge') setBridgeOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative min-h-dvh">
      <NationalBlendLayer nation={nation} />
      <BootReveal />
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 safe-top safe-bottom sm:px-6">
        {/* Header: centered brand lockup, controls beneath */}
        <header className="pt-6">
          <div className="flex flex-col items-center gap-1.5">
            <AmbientMark size={44} className="drop-shadow-[0_0_18px_rgba(203,165,106,0.35)]" />
            <span className="text-gold font-display text-2xl font-semibold tracking-tight">{brand}</span>
            <p className="text-sm text-ink-faint">{t('brandTagline')}</p>
          </div>
          <div className="mt-3 flex items-center justify-end gap-2">
            <ThemeSelector nation={nation} nations={nations} onSelect={setNation} />
            <LanguageToggle />
          </div>
        </header>

        <motion.div variants={zoneStagger} initial="hidden" animate="show" className="flex flex-1 flex-col">
          {/* ZONE 1 — High-stakes protection */}
          <motion.section variants={zoneItem} className="mt-6" aria-label={t('zoneProtection')}>
            <ZoneLabel>{t('zoneProtection')}</ZoneLabel>
            <div className="grid grid-cols-2 gap-3">
              <LauncherCard
                icon={ShieldAlert}
                title={t('protectTitle')}
                pitch={t('protectPitch')}
                tone="siren"
                onOpen={() => openProtect(false)}
              />
              <LauncherCard
                icon={PhoneCall}
                title={t('e911Title')}
                pitch={t('e911Pitch')}
                tone="siren"
                pulse
                onOpen={() => openProtect(true)}
              />
            </div>
            <div className="mt-3">
              <LauncherCard
                icon={ScanText}
                title={t('scanTitle')}
                pitch={t('scanPitch')}
                tone="siren"
                onOpen={() => setScannerOpen(true)}
              />
            </div>
          </motion.section>

          {/* ZONE 2 — Live translation & ordering */}
          <motion.section variants={zoneItem} className="mt-7" aria-label={t('zoneLive')}>
            <ZoneLabel>{t('zoneLive')}</ZoneLabel>
            <div className="grid grid-cols-2 gap-3">
              <LauncherCard
                icon={Phone}
                title={t('callTitle')}
                pitch={t('callPitch')}
                tone="gold"
                onOpen={() => setCallOpen(true)}
              />
              <LauncherCard
                icon={MessagesSquare}
                title={t('bridgeTitle')}
                pitch={t('bridgePitch')}
                tone="gold"
                onOpen={() => setBridgeOpen(true)}
              />
              <LauncherCard
                icon={Car}
                title={t('driveThruTitle')}
                pitch={t('driveThruPitch')}
                tone="gold"
                onOpen={() => setDriveThruOpen(true)}
              />
              <LauncherCard
                icon={UtensilsCrossed}
                title={t('tableTitle')}
                pitch={t('tablePitch')}
                tone="gold"
                onOpen={() => setTableOpen(true)}
              />
            </div>
          </motion.section>

          {/* ZONE 3 — Daily quick assists */}
          <motion.section variants={zoneItem} className="mt-8" aria-label={t('zoneAssists')}>
            <ZoneLabel>{t('zoneAssists')}</ZoneLabel>
            <ServiceCards />
          </motion.section>

          <motion.footer variants={zoneItem} className="mt-auto pt-8 text-center">
            <p className="text-xs leading-relaxed text-ink-faint">{t('privacy')}</p>
          </motion.footer>
        </motion.div>
      </main>

      <PhoneCallMode open={callOpen} onClose={() => setCallOpen(false)} />
      <ConversationBridge open={bridgeOpen} onClose={() => setBridgeOpen(false)} />
      <AmbientDashboard
        open={protectOpen}
        initialEmergency={protectEmergency}
        onClose={() => setProtectOpen(false)}
      />
      <DriveThruHUD open={driveThruOpen} onClose={() => setDriveThruOpen(false)} />
      <AmbientTable open={tableOpen} onClose={() => setTableOpen(false)} />
      <DocumentScanner open={scannerOpen} onClose={() => setScannerOpen(false)} />
    </div>
  );
}

/**
 * First-run gate. Onboarding blocks the dashboard until `ambient-onboarded` is
 * set. On completion we read the persisted shield choice and deep-link into the
 * matching surface. A Panic Lock purge clears localStorage → onboarding returns
 * on next load (an intentional reset).
 */
function Root() {
  const [onboarded, setOnboarded] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ambient-onboarded') === 'true';
    } catch {
      return false;
    }
  });
  const [deepLink, setDeepLink] = useState<UserPriority | null>(null);

  const handleComplete = () => {
    let priority: UserPriority | null = null;
    try {
      const raw = localStorage.getItem('ambient-priority');
      if (raw === 'protection' || raw === 'commerce' || raw === 'bridge') priority = raw;
      localStorage.setItem('ambient-onboarded', 'true');
    } catch {
      /* best-effort */
    }
    setDeepLink(priority);
    setOnboarded(true);
  };

  if (!onboarded) return <OnboardingFlow onComplete={handleComplete} />;
  return <Screen initialPriority={deepLink} />;
}

function App() {
  return (
    <I18nProvider>
      <Root />
    </I18nProvider>
  );
}

export default App;
