import { useMemo, useState } from 'react';
import { I18nContext, t as translate, type Lang, type UIKey, useI18n } from './i18n';
import { LanguageToggle } from './components/LanguageToggle';
import { ServiceCards } from './components/ServiceCards';
import { PhoneCallMode } from './components/PhoneCallMode';
import { ConversationBridge } from './components/ConversationBridge';
import { AmbientDashboard } from './components/AmbientDashboard';
import { ShieldAlert } from 'lucide-react';

/** Provides the active language + a bound `t()` to the whole tree. */
function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');
  const value = useMemo(
    () => ({ lang, setLang, t: (key: UIKey) => translate(key, lang) }),
    [lang],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

function Screen() {
  const { t } = useI18n();
  const [callOpen, setCallOpen] = useState(false);
  const [bridgeOpen, setBridgeOpen] = useState(false);
  const [protectOpen, setProtectOpen] = useState(false);

  return (
    <div className="relative min-h-dvh">
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 safe-top safe-bottom sm:px-6">
        {/* Header: brand + language toggle */}
        <header className="flex items-center justify-between pt-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-obsidian-raised shadow-glow">
              <span className="font-display text-lg font-semibold text-accent-soft">A</span>
            </span>
            <span className="font-display text-xl font-semibold tracking-tight text-ink">Ambient</span>
          </div>
          <LanguageToggle />
        </header>

        <p className="mt-2 text-sm text-ink-faint">{t('brandTagline')}</p>

        {/* Phone Call Mode hero */}
        <section className="mt-7">
          <div className="relative overflow-hidden rounded-3xl border-hairline bg-obsidian-raised p-6 shadow-glow">
            <div
              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/10 blur-2xl"
              aria-hidden="true"
            />
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{t('callTitle')}</p>
            <p className="mt-2 font-display text-2xl font-medium leading-snug text-ink">{t('callPitch')}</p>
            <button
              type="button"
              onClick={() => setCallOpen(true)}
              className="
                mt-5 flex min-h-[56px] w-full items-center justify-center gap-3 rounded-2xl bg-accent
                text-base font-semibold text-obsidian shadow-button transition-all duration-200 ease-gentle
                hover:bg-accent-soft active:scale-[0.98]
                focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
              "
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Z" />
                <path d="M19 11a1 1 0 1 0-2 0 5 5 0 0 1-10 0 1 1 0 1 0-2 0 7 7 0 0 0 6 6.92V21H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.08A7 7 0 0 0 19 11Z" />
              </svg>
              {t('callStart')}
            </button>
          </div>
        </section>

        {/* Conversation Bridge entry */}
        <section className="mt-4">
          <button
            type="button"
            onClick={() => setBridgeOpen(true)}
            className="
              group relative flex w-full items-center gap-4 overflow-hidden rounded-3xl border-hairline
              bg-obsidian-raised p-5 text-left shadow-card transition-all duration-200 ease-gentle
              hover:shadow-glow active:scale-[0.99]
              focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
            "
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h6" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 5h16v10H9l-4 4V5z" />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-accent">{t('bridgeTitle')}</span>
              <span className="mt-1 block text-sm leading-snug text-ink-muted">{t('bridgePitch')}</span>
            </span>
          </button>
        </section>

        {/* Ambient Protect entry — high-stakes safety layer */}
        <section className="mt-4">
          <button
            type="button"
            onClick={() => setProtectOpen(true)}
            className="
              group relative flex w-full items-center gap-4 overflow-hidden rounded-3xl border border-siren/20
              bg-neutral-950/40 p-5 text-left backdrop-blur-xl shadow-card transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
              hover:shadow-glow-siren active:scale-[0.99]
              focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-siren
            "
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-siren/10 text-siren">
              <ShieldAlert className="h-6 w-6" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-siren-soft">
                Ambient Protect · Modo Protección
              </span>
              <span className="mt-1 block text-sm leading-snug text-ink-muted">
                Dignity HUD, 911 bridge, Know-Your-Rights &amp; ephemeral legal info.
              </span>
            </span>
          </button>
        </section>

        {/* Service cards */}
        <div className="mt-8">
          <ServiceCards />
        </div>

        <footer className="mt-auto pt-8 text-center">
          <p className="text-xs leading-relaxed text-ink-faint">{t('privacy')}</p>
        </footer>
      </main>

      <PhoneCallMode open={callOpen} onClose={() => setCallOpen(false)} />
      <ConversationBridge open={bridgeOpen} onClose={() => setBridgeOpen(false)} />
      <AmbientDashboard open={protectOpen} onClose={() => setProtectOpen(false)} />
    </div>
  );
}

function App() {
  return (
    <I18nProvider>
      <Screen />
    </I18nProvider>
  );
}

export default App;
