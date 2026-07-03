/**
 * The abstract 'Ambient' mark: two mirrored blades forming an aperture "A"
 * with a floating crossbar — reading as ambient sound waves meeting.
 * Inline SVG with a champagne-gold gradient stroke: crisp at every size,
 * themeable, zero asset pipeline.
 */
interface AmbientMarkProps {
  /** Rendered square size in px. */
  size?: number;
  className?: string;
}

export function AmbientMark({ size = 36, className = '' }: AmbientMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ambient-gold" x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#E4C892" />
          <stop offset="0.45" stopColor="#CBA56A" />
          <stop offset="1" stopColor="#9C7E4C" />
        </linearGradient>
      </defs>
      {/* Left blade */}
      <path
        d="M31 9C20.5 19 14.5 33 16.5 53"
        stroke="url(#ambient-gold)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Right blade (mirrored) */}
      <path
        d="M33 9C43.5 19 49.5 33 47.5 53"
        stroke="url(#ambient-gold)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Floating crossbar */}
      <path d="M23.5 39.5H40.5" stroke="url(#ambient-gold)" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  );
}
