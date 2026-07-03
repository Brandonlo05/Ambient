/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      colors: {
        // Deepest base for the Protect layer ("absolute obsidian darkness").
        void: '#020202',
        // Obsidian surfaces
        obsidian: {
          DEFAULT: '#0B0F19',
          raised: '#121826',
          sunken: '#080B12',
          hairline: '#1E2638',
        },
        // Emergency / 911 — blood-orange siren.
        siren: {
          DEFAULT: '#FF4D1C',
          soft: '#FF7A4D',
          glow: 'rgba(255, 77, 28, 0.30)',
        },
        // Somatic-decoder warning chips — warm amber.
        amber: {
          DEFAULT: '#E0A23C',
          soft: '#F2C879',
          glow: 'rgba(224, 162, 60, 0.18)',
        },
        // Champagne-gold micro-accent (luxury hospitality)
        accent: {
          DEFAULT: '#CBA56A',
          soft: '#E4C892',
          muted: '#9C7E4C',
          glow: 'rgba(203, 165, 106, 0.20)',
        },
        // Record / "live" state
        listen: {
          DEFAULT: '#F2647B',
          soft: '#F7A0AF',
          glow: 'rgba(242, 100, 123, 0.22)',
        },
        ink: {
          DEFAULT: '#F5F3EF',
          muted: '#A7B0C0',
          faint: '#646E82',
        },
        success: {
          DEFAULT: '#5BD6A8',
          soft: 'rgba(91, 214, 168, 0.12)',
        },
      },
      boxShadow: {
        // Glowing micro-accent border + soft halo
        glow: '0 0 0 1px rgba(203,165,106,0.45), 0 0 28px rgba(203,165,106,0.16)',
        'glow-listen': '0 0 0 1px rgba(242,100,123,0.5), 0 0 34px rgba(242,100,123,0.22)',
        'glow-siren': '0 0 0 1px rgba(255,77,28,0.55), 0 0 38px rgba(255,77,28,0.30)',
        'glow-amber': '0 0 0 1px rgba(224,162,60,0.45), 0 0 22px rgba(224,162,60,0.16)',
        card: '0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 30px rgba(0,0,0,0.45)',
        button: '0 0 0 1px rgba(203,165,106,0.55), 0 10px 30px rgba(203,165,106,0.18)',
        // Glassmorphism edge
        glass: '0 1px 0 0 rgba(255,255,255,0.06) inset, 0 20px 50px rgba(0,0,0,0.6)',
        // Layered glass: inner sheen + gold hairline underlight + deep drop
        'glass-deep':
          '0 1px 0 0 rgba(255,255,255,0.05) inset, 0 -1px 0 0 rgba(203,165,106,0.06) inset, 0 24px 60px rgba(0,0,0,0.65)',
        // Warm ruby/amber backlight for the protection zone (not a red outline)
        'backlight-ruby':
          '0 0 0 1px rgba(224,120,60,0.28), 0 8px 40px -8px rgba(224,80,40,0.25), 0 0 60px -20px rgba(224,162,60,0.30)',
      },
      backgroundImage: {
        // Top-lit ceramic depth for glass cards
        'card-sheen':
          'linear-gradient(160deg, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0.012) 38%, transparent 70%)',
        'gold-text': 'linear-gradient(115deg, #E4C892 0%, #CBA56A 45%, #9C7E4C 100%)',
      },
      animation: {
        'fade-in': 'fade-in 0.45s ease-out forwards',
        'fade-in-up': 'fade-in-up 0.55s cubic-bezier(0.4,0,0.2,1) forwards',
        'glow-pulse': 'glow-pulse 2.6s ease-in-out infinite',
        'glow-pulse-ruby': 'glow-pulse-ruby 2.8s ease-in-out infinite',
        'spin-gentle': 'spin 1.4s linear infinite',
        'scale-in': 'scale-in 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards',
        // One-time gold sheen sweep when a fresh translation arrives.
        shimmer: 'shimmer 1.1s ease-out 1',
        // Emergency siren: low-frequency blood-orange pulse.
        'siren-pulse': 'siren-pulse 1.8s ease-in-out infinite',
        // Panic-lock: rapid obsidian-red flash confirming the local purge.
        'panic-flash': 'panic-flash 0.9s ease-out 1',
      },
      keyframes: {
        'siren-pulse': {
          '0%, 100%': { boxShadow: '0 0 0 1px rgba(255,77,28,0.5), 0 0 20px rgba(255,77,28,0.18)' },
          '50%': { boxShadow: '0 0 0 1px rgba(255,77,28,0.8), 0 0 46px rgba(255,77,28,0.4)' },
        },
        'panic-flash': {
          '0%': { opacity: '0' },
          '15%': { opacity: '0.92' },
          '100%': { opacity: '0' },
        },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'fade-in-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.92)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 0 1px rgba(203,165,106,0.45), 0 0 22px rgba(203,165,106,0.12)' },
          '50%': { boxShadow: '0 0 0 1px rgba(203,165,106,0.65), 0 0 38px rgba(203,165,106,0.28)' },
        },
        'glow-pulse-ruby': {
          '0%, 100%': { boxShadow: '0 0 0 1px rgba(224,120,60,0.25), 0 0 24px -6px rgba(224,80,40,0.18)' },
          '50%': { boxShadow: '0 0 0 1px rgba(224,120,60,0.45), 0 0 44px -8px rgba(224,80,40,0.38)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-120% 0' },
          '100%': { backgroundPosition: '220% 0' },
        },
      },
      transitionTimingFunction: {
        gentle: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
};
