import { AnimatePresence, motion } from 'framer-motion';
import type { NationTheme } from '../data/nationalThemes';

/**
 * National blend layer: two soft radial auras behind the obsidian glass,
 * crossfading when the user selects a nation. The tint reads through every
 * card's backdrop blur — integrated, never a flag repaint.
 *
 * Extracted so BOTH the onboarding flow and the dashboard can render it, which
 * lets the aura recolor live while onboarding is on top (the dashboard isn't
 * mounted yet during onboarding).
 */
export function NationalBlendLayer({ nation }: { nation: NationTheme }) {
  return (
    <AnimatePresence>
      <motion.div
        key={nation.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          backgroundImage: `radial-gradient(ellipse 90% 50% at 50% -10%, rgb(${nation.a} / ${nation.opacity}) 0%, transparent 60%), radial-gradient(ellipse 70% 40% at 50% 110%, rgb(${nation.b} / ${nation.opacity * 0.6}) 0%, transparent 60%)`,
        }}
      />
    </AnimatePresence>
  );
}
