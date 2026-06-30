import { Cloud, ShieldCheck } from 'lucide-react';

/**
 * Telemetry badge — tells the user the TRUTH about where their data goes.
 *
 * `on-device`: this surface sends nothing over the network (e.g. the Zero-Trace
 *   navigator, which answers from local content).
 * `cloud`: audio/text is sent to a hosted API (e.g. the live translation
 *   pipeline: Groq STT + Anthropic Claude). We say so plainly.
 *
 * No badge ever claims a privacy guarantee the system doesn't actually provide.
 */
export type DataFlow = 'on-device' | 'cloud';

interface PrivacyBadgeProps {
  flow: DataFlow;
  /** Optional override describing exactly what is processed. */
  detail?: string;
  className?: string;
}

export function PrivacyBadge({ flow, detail, className = '' }: PrivacyBadgeProps) {
  const onDevice = flow === 'on-device';

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-semibold tracking-wide backdrop-blur-md ${
        onDevice
          ? 'border-success/30 bg-success/10 text-success'
          : 'border-amber/30 bg-amber/10 text-amber-soft'
      } ${className}`}
      role="status"
    >
      {onDevice ? <ShieldCheck className="h-3.5 w-3.5" /> : <Cloud className="h-3.5 w-3.5" />}
      <span className="uppercase">
        {onDevice ? 'On-device · nothing sent' : 'Cloud processing · data leaves device'}
      </span>
      {detail && <span className="hidden font-normal normal-case text-ink-faint sm:inline">· {detail}</span>}
    </span>
  );
}
