import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Car,
  Check,
  ChevronRight,
  Gavel,
  Heart,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { useNationalTheme } from '../hooks/useNationalTheme';
import { type VoiceProfile } from '../hooks/useSpeech';
import { NationalBlendLayer } from './NationalBlendLayer';
import { AmbientMark } from './AmbientMark';

/** The dashboard surface the user says matters most. Persisted + deep-linked. */
export type UserPriority = 'protection' | 'commerce' | 'bridge';

type OnboardingStep = 1 | 2 | 3 | 'armor_up';

interface OnboardingFlowProps {
  onComplete: () => void;
}

const PRIORITY_STORAGE_KEY = 'ambient-priority';
const VOICE_STORAGE_KEY = 'ambient-voice';

const SHIELDS: { id: UserPriority; label: string; icon: LucideIcon }[] = [
  { id: 'protection', label: 'High-Stakes Protection & Legal Advocacy', icon: ShieldCheck },
  { id: 'commerce', label: 'Daily Transactions, Fast Commerce & Drive-Thrus', icon: Car },
  { id: 'bridge', label: 'Rapid Face-to-Face Conversation Bridge', icon: MessagesSquare },
];

const VOICES: { id: VoiceProfile; label: string; hint: string; icon: LucideIcon }[] = [
  { id: 'warm', label: 'Warm & Family-Focused', hint: 'Natural, gentle pace', icon: Heart },
  { id: 'authoritative', label: 'Sharp & Authoritative', hint: 'Lower, steady, commanding', icon: Gavel },
  { id: 'commercial', label: 'Quick & Commercial', hint: 'Faster, energetic', icon: Zap },
];

/**
 * Premium, psychology-driven first-run onboarding. Four beats:
 *   1. Pride trigger — pick your family's country; the whole app recolors live.
 *   2. Shield selection — what high-stakes barrier should Ambient guard?
 *   3. Voice audition — how should the voice advocate sound (tunes real TTS).
 *   'armor_up' — the reveal + "Enter Ambient".
 *
 * Self-contained: it drives its own `useNationalTheme` + `NationalBlendLayer`,
 * so the aura recolors behind this card while the dashboard is still blocked.
 * Choices persist to localStorage; App reads them on completion.
 */
export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const { nation, setNation, nations } = useNationalTheme();
  const [step, setStep] = useState<OnboardingStep>(1);
  const [priority, setPriority] = useState<UserPriority | null>(null);
  const [voice, setVoice] = useState<VoiceProfile | null>(null);

  const countries = nations.filter((n) => n.id !== 'default');
  const stepIndex = step === 'armor_up' ? 3 : step - 1; // 0..3 for the progress rail

  const choosePriority = (id: UserPriority) => {
    setPriority(id);
    try {
      localStorage.setItem(PRIORITY_STORAGE_KEY, id);
    } catch {
      /* best-effort */
    }
    setStep(3);
  };

  const chooseVoice = (id: VoiceProfile) => {
    setVoice(id);
    try {
      localStorage.setItem(VOICE_STORAGE_KEY, id);
    } catch {
      /* best-effort */
    }
    setStep('armor_up');
  };

  return (
    <div className="fixed inset-0 z-[60] flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-obsidian px-5 safe-top safe-bottom">
      <NationalBlendLayer nation={nation} />

      <div className="w-full max-w-md rounded-3xl border border-white/[0.08] bg-neutral-950/40 p-6 shadow-glass-deep backdrop-blur-xl">
        {/* Brand + progress rail */}
        <div className="flex flex-col items-center">
          <AmbientMark size={40} className="drop-shadow-[0_0_18px_rgba(203,165,106,0.35)]" />
          <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  i <= stepIndex ? 'w-6 bg-accent' : 'w-1.5 bg-white/15'
                }`}
              />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* STEP 1 — Pride trigger */}
          {step === 1 && (
            <StepShell key="s1">
              <Headline>Where does your family’s heartbeat come from?</Headline>
              <p className="mt-2 text-center text-sm text-ink-muted">Tap to feel Ambient wear your colors.</p>
              <div className="mt-5 grid max-h-[46dvh] grid-cols-3 gap-2 overflow-y-auto pr-1">
                {countries.map((c) => {
                  const active = c.id === nation.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setNation(c.id)}
                      aria-pressed={active}
                      className={`flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-2xl border p-2 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 ${
                        active
                          ? 'border-accent/50 bg-accent/[0.08] shadow-glow ring-1 ring-accent/40'
                          : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05]'
                      }`}
                    >
                      <span className="text-2xl" aria-hidden="true">{c.flag}</span>
                      <span className="text-center text-[11px] font-medium leading-tight text-ink-muted">{c.name}</span>
                    </button>
                  );
                })}
              </div>
              <PrimaryButton onClick={() => setStep(2)}>
                Continue <ChevronRight className="h-4 w-4" />
              </PrimaryButton>
              <button
                type="button"
                onClick={() => {
                  setNation('default');
                  setStep(2);
                }}
                className="mt-2 w-full text-center text-xs font-medium text-ink-faint transition-colors hover:text-ink-muted"
              >
                Prefer obsidian
              </button>
            </StepShell>
          )}

          {/* STEP 2 — Shield selection */}
          {step === 2 && (
            <StepShell key="s2">
              <BackButton onClick={() => setStep(1)} />
              <Headline>What high-stakes barrier should Ambient protect you from?</Headline>
              <div className="mt-5 space-y-3">
                {SHIELDS.map((s) => {
                  const Icon = s.icon;
                  const active = priority === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => choosePriority(s.id)}
                      className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] ${
                        active
                          ? 'border-accent/50 bg-accent/[0.08] shadow-glow'
                          : 'border-white/[0.08] bg-neutral-950/40 backdrop-blur-xl hover:border-accent/30 hover:shadow-glow'
                      }`}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-sm font-semibold leading-snug text-ink">{s.label}</span>
                    </button>
                  );
                })}
              </div>
            </StepShell>
          )}

          {/* STEP 3 — Voice audition */}
          {step === 3 && (
            <StepShell key="s3">
              <BackButton onClick={() => setStep(2)} />
              <Headline>How should your voice advocate sound?</Headline>
              <div className="mt-5 space-y-3">
                {VOICES.map((v) => {
                  const Icon = v.icon;
                  const active = voice === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => chooseVoice(v.id)}
                      className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] ${
                        active
                          ? 'border-accent/50 bg-accent/[0.08] shadow-glow'
                          : 'border-white/[0.08] bg-neutral-950/40 backdrop-blur-xl hover:border-accent/30 hover:shadow-glow'
                      }`}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-ink">{v.label}</span>
                        <span className="block text-xs text-ink-faint">{v.hint}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </StepShell>
          )}

          {/* ARMOR UP — reveal */}
          {step === 'armor_up' && (
            <StepShell key="armor">
              <div className="flex flex-col items-center py-4 text-center">
                <motion.span
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-accent/10 text-accent shadow-glow"
                >
                  <ShieldCheck className="h-8 w-8" />
                </motion.span>
                <h2 className="text-gold mt-5 font-display text-3xl font-semibold tracking-tight">You’re armored up</h2>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-muted">
                  Ambient is dressed in your colors and tuned to your voice. Everything is one tap away.
                </p>

                <div className="mt-5 w-full space-y-2 text-left">
                  <SummaryRow icon={Sparkles} label="Your colors" value={nation.id === 'default' ? 'Obsidian' : nation.name} />
                  <SummaryRow
                    icon={ShieldCheck}
                    label="Focus"
                    value={SHIELDS.find((s) => s.id === priority)?.label ?? '—'}
                  />
                  <SummaryRow icon={Heart} label="Voice" value={VOICES.find((v) => v.id === voice)?.label ?? '—'} />
                </div>

                <PrimaryButton onClick={onComplete}>
                  Enter Ambient <ChevronRight className="h-4 w-4" />
                </PrimaryButton>
              </div>
            </StepShell>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ── small presentational helpers ── */

function StepShell({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="mt-6"
    >
      {children}
    </motion.div>
  );
}

function Headline({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="text-center font-display text-2xl font-semibold leading-tight tracking-tight text-ink [text-wrap:balance]">
      {children}
    </h1>
  );
}

function PrimaryButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-6 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-accent text-base font-semibold text-obsidian shadow-button transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-accent-soft active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {children}
    </button>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Back"
      className="mb-3 flex items-center gap-1 text-xs font-semibold text-ink-faint transition-colors hover:text-ink-muted"
    >
      <ArrowLeft className="h-4 w-4" /> Back
    </button>
  );
}

function SummaryRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2">
      <Icon className="h-4 w-4 shrink-0 text-accent" />
      <span className="text-[11px] uppercase tracking-wide text-ink-faint">{label}</span>
      <span className="ml-auto min-w-0 truncate text-xs font-medium text-ink">{value}</span>
      <Check className="h-3.5 w-3.5 shrink-0 text-success" />
    </div>
  );
}
