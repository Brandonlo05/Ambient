import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AmbientMark } from './AmbientMark';

/**
 * One-time brand reveal on boot: ~900ms of void black, the gold aperture mark
 * scaling in with a single shimmer sweep, then a fade into the home cascade.
 *
 * Honest by design: nothing is loading behind this — it is a pure aesthetic
 * reveal, so there are NO progress bars or fake loading claims. It is
 * skippable on tap and skipped entirely under prefers-reduced-motion.
 */
export function BootReveal() {
  const [show, setShow] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!show) return;
    const timer = window.setTimeout(() => setShow(false), 950);
    return () => window.clearTimeout(timer);
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          aria-label="Skip intro"
          onClick={() => setShow(false)}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-[100] flex cursor-default items-center justify-center bg-void"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col items-center gap-4"
          >
            <span className="relative overflow-hidden rounded-3xl p-2">
              <AmbientMark size={96} />
              {/* Single gold shimmer sweep across the mark */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 animate-shimmer bg-[linear-gradient(110deg,transparent_35%,rgba(228,200,146,0.22)_50%,transparent_65%)] bg-[length:220%_100%]"
              />
            </span>
            <span className="text-gold font-display text-2xl font-semibold tracking-tight">Ambient</span>
          </motion.div>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
