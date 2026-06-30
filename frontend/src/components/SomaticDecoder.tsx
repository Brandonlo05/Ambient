import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, BookOpen, ChevronDown } from 'lucide-react';
import { scanForSomaticTerms, SOMATIC_TERMS, type SomaticTerm } from '../safety/somaticTerms';

/**
 * Somatic Decoder — an active side-inspector that parses the current
 * transcription for documented cross-cultural communication hazards (false
 * cognates, traditional practices) and surfaces precise, sourced alerts.
 *
 * It runs on whatever real text it's given. When there are no live hits it
 * shows the watch-list so a provider knows what the decoder is looking for.
 * This is contextual awareness, not diagnosis.
 */
interface SomaticDecoderProps {
  /** The live transcription text to parse. */
  text: string;
  className?: string;
}

const DOMAIN_LABEL: Record<SomaticTerm['domain'], string> = {
  medical: 'Medical',
  cultural: 'Cultural',
  legal: 'Legal',
};

export function SomaticDecoder({ text, className = '' }: SomaticDecoderProps) {
  const hits = useMemo(() => scanForSomaticTerms(text), [text]);
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <aside
      className={`flex flex-col rounded-3xl border border-white/5 bg-neutral-950/40 p-4 backdrop-blur-xl ${className}`}
      aria-label="Somatic context decoder"
    >
      <header className="mb-3 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber/10 text-amber">
          <BookOpen className="h-4 w-4" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-soft">Somatic decoder</p>
          <p className="text-[11px] text-ink-faint">Context for high-stakes terms · not a diagnosis</p>
        </div>
      </header>

      {hits.length === 0 ? (
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3 text-[11px] leading-relaxed text-ink-faint">
          <p className="mb-2 font-semibold text-ink-muted">Listening for:</p>
          <div className="flex flex-wrap gap-1.5">
            {SOMATIC_TERMS.map((term) => (
              <span key={term.id} className="rounded-full border border-white/5 px-2 py-0.5 text-ink-faint">
                {term.term}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <ul className="space-y-2">
          <AnimatePresence initial={false}>
            {hits.map((hit) => {
              const open = openId === hit.id;
              return (
                <motion.li
                  key={hit.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden rounded-2xl border border-amber/40 bg-amber/[0.06] shadow-glow-amber"
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : hit.id)}
                    className="flex w-full items-start gap-2.5 p-3 text-left"
                    aria-expanded={open}
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="font-semibold text-amber-soft">{hit.term}</span>
                        <span className="rounded-full bg-white/5 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-ink-faint">
                          {hit.language} · {DOMAIN_LABEL[hit.domain]}
                        </span>
                      </span>
                      <span className="mt-1 block text-[12px] leading-snug text-ink-muted">
                        Not <span className="text-ink">{hit.misreadAs}</span> — means{' '}
                        <span className="text-ink">{hit.actualMeaning}</span>.
                      </span>
                    </span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-ink-faint transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="px-3 pb-3"
                      >
                        <p className="text-[12px] leading-relaxed text-ink-muted">{hit.whyItMatters}</p>
                        <p className="mt-2 text-[10px] italic leading-snug text-ink-faint">Source: {hit.source}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </aside>
  );
}
