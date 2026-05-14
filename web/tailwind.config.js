/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#07110b',
        surface: '#0c1a12',
        elevated: '#112619',
        accent: '#22c55e',
        'accent-light': '#6ee7a4',
        'accent-soft': '#34d399',
        warm: '#f5a524',
        'warm-light': '#fbbf24',
        earth: '#c2410c',
        ink: {
          DEFAULT: '#f1faf3',
          soft:  '#d6e4dc',
          muted: '#9aaba1',
          dim:   '#6b7c73',
          faint: '#485650',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Times New Roman', 'serif'],
        sans:    ['Manrope', 'system-ui', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'glow-conic': 'conic-gradient(from 180deg at 50% 50%, #07110b 0deg, #112619 180deg, #07110b 360deg)',
      },
      animation: {
        'float': 'float 5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'spin-slow': 'spin 12s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':       { transform: 'translateY(-10px)' },
        },
      },
      letterSpacing: {
        crisp: '-0.025em',
        'tighter-2': '-0.04em',
      },
    },
  },
  plugins: [],
};
