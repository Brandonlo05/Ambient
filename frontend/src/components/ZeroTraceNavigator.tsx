import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Send, ShieldCheck, Scale } from 'lucide-react';
import { registerResettable } from '../hooks/usePanicLock';
import { PrivacyBadge } from './PrivacyBadge';
import {
  LEGAL_TOPICS,
  LEGAL_NAV_DISCLAIMER,
  LEGAL_REFERRALS,
  matchLegalTopic,
} from '../safety/legalPathways';

/**
 * Zero-Trace Navigator — a confidential legal-info surface that is genuinely
 * ephemeral: messages live ONLY in React state (no storage, no network), so
 * its "nothing leaves this device" badge is literally true. Answers come from
 * vetted on-device content (see legalPathways.ts), never a live LLM, so it
 * cannot hallucinate dangerous immigration advice. Every answer ends in a
 * "talk to a licensed attorney" referral.
 */
interface Msg {
  id: number;
  role: 'user' | 'guide';
  text: string;
}

export function ZeroTraceNavigator() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const seq = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Panic lock wipes the in-memory conversation.
  useEffect(
    () =>
      registerResettable(() => {
        // splice(0)-style drop of the history, then clear state.
        seq.current = 0;
        setMessages([]);
        setInput('');
      }),
    [],
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const answer = (question: string) => {
    const q = question.trim();
    if (!q) return;
    const userMsg: Msg = { id: ++seq.current, role: 'user', text: q };
    const topic = matchLegalTopic(q);
    const guideText = topic
      ? topic.answer
      : 'I can share general information on staying silent, encounters at your door, signing documents, finding a real lawyer, and family safety planning. For anything specific to your case, please talk to a licensed immigration attorney — see the resources below.';
    const guideMsg: Msg = { id: ++seq.current, role: 'guide', text: guideText };
    setMessages((m) => [...m, userMsg, guideMsg]);
    setInput('');
  };

  return (
    <div className="flex h-full flex-col">
      {/* Honest privacy header */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/5 bg-neutral-950/40 p-3 backdrop-blur-xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-success/30 bg-success/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-success">
          <ShieldCheck className="h-3.5 w-3.5" />
          Sensitive data sandbox active
        </span>
        <PrivacyBadge flow="on-device" detail="answers from local reference content" />
      </div>

      {/* Conversation */}
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="space-y-3">
            <div className="flex items-start gap-2.5 rounded-2xl border border-white/5 bg-neutral-950/40 p-3 backdrop-blur-xl">
              <Scale className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <p className="text-[12px] leading-relaxed text-ink-muted">{LEGAL_NAV_DISCLAIMER}</p>
            </div>
            <p className="px-1 text-[11px] uppercase tracking-wide text-ink-faint">Common questions</p>
            <div className="flex flex-col gap-2">
              {LEGAL_TOPICS.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => answer(topic.question)}
                  className="rounded-2xl border border-white/5 bg-white/[0.03] p-3 text-left text-sm text-ink transition-colors hover:border-accent/30 hover:bg-accent/[0.05]"
                >
                  {topic.question}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'ml-auto bg-accent/15 text-ink'
                  : 'mr-auto border border-white/5 bg-neutral-950/50 text-ink-muted backdrop-blur-xl'
              }`}
            >
              {m.text}
            </motion.div>
          ))
        )}

        {messages.length > 0 && (
          <div className="mr-auto max-w-[85%] rounded-2xl border border-white/5 bg-white/[0.02] p-3">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Real help</p>
            <ul className="space-y-1.5">
              {LEGAL_REFERRALS.map((r) => (
                <li key={r.label} className="text-[11px] leading-snug text-ink-muted">
                  <span className="font-semibold text-ink">{r.label}:</span> {r.detail}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          answer(input);
        }}
        className="flex items-center gap-2 border-t border-white/5 bg-neutral-950/40 p-3 backdrop-blur-xl"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your rights…"
          className="flex-1 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-accent/40 focus:outline-none"
        />
        <button
          type="submit"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-obsidian shadow-button transition-transform active:scale-95"
          aria-label="Send"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
