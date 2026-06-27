import { useEffect } from 'react';

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
  /** Auto-dismiss after this many ms. */
  duration?: number;
}

/**
 * Glassmorphism toast, centered near the bottom. Used for the honest
 * "coming soon" message when a not-yet-live language is tapped — no fake
 * translation, just a clear status.
 */
export function Toast({ message, onDismiss, duration = 2800 }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(onDismiss, duration);
    return () => clearTimeout(id);
  }, [message, duration, onDismiss]);

  if (!message) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-28 z-[60] flex justify-center px-6"
      role="status"
      aria-live="polite"
    >
      <div className="animate-fade-in-up rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-center text-sm font-medium text-ink shadow-glow backdrop-blur-xl">
        {message}
      </div>
    </div>
  );
}
