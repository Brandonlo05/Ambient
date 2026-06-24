/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Atkinson Hyperlegible"', 'system-ui', 'sans-serif'],
        display: ['"Literata"', 'Georgia', 'serif'],
      },
      colors: {
        surface: {
          DEFAULT: '#faf6f0',
          raised: '#ffffff',
          sunken: '#f0ebe3',
        },
        accent: {
          DEFAULT: '#b85c38',
          soft: '#d4845f',
          muted: '#9a4a2c',
          glow: 'rgba(184, 92, 56, 0.22)',
        },
        listen: {
          DEFAULT: '#c45c4a',
          soft: '#e8a99e',
          glow: 'rgba(196, 92, 74, 0.25)',
        },
        ink: {
          DEFAULT: '#2a2218',
          muted: '#5c5248',
          faint: '#8a8076',
        },
        success: {
          DEFAULT: '#3d6b52',
          soft: '#e8f2ec',
        },
      },
      boxShadow: {
        card: '0 2px 16px rgba(42, 34, 24, 0.06), 0 1px 3px rgba(42, 34, 24, 0.04)',
        button: '0 4px 24px rgba(184, 92, 56, 0.28), 0 2px 8px rgba(42, 34, 24, 0.08)',
        'button-listen': '0 4px 28px rgba(196, 92, 74, 0.32), 0 2px 8px rgba(42, 34, 24, 0.08)',
      },
      animation: {
        'pulse-ring': 'pulse-ring 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
        'fade-in': 'fade-in 0.45s ease-out forwards',
        'fade-in-up': 'fade-in-up 0.55s ease-out forwards',
        'spin-gentle': 'spin 1.4s linear infinite',
      },
      keyframes: {
        'pulse-ring': {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.55' },
          '50%': { transform: 'scale(1.14)', opacity: '0.12' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.72' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'fade-in-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      transitionTimingFunction: {
        gentle: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
};
