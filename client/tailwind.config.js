/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}', '../shared/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        raw: {
          bg: '#101010',
          surface: '#151515',
          surfaceHover: '#1B1B1B',
          card: '#151515',
          border: '#2C2C2C',
          borderStrong: '#48483F',
          borderRed: '#FF1717',
          accent: '#FF1717',
          accentHover: '#DD1010',
          cream: '#F0EFDA',
          muted: '#A6A59A',
          dim: '#6E6D64',
          dark: '#0A0A0A',
        },
      },
      fontFamily: {
        display: ['var(--font-display)'],
        condensed: ['var(--font-display)'],
        serif: ['var(--font-editorial)'],
        sans: ['var(--font-body)'],
        mono: ['var(--font-mono)'],
      },
      letterSpacing: {
        tightest: '-0.05em',
        tighter: '-0.03em',
        tight: '-0.015em',
        widest: '0.16em',
      },
      borderWidth: {
        1: '1px',
      },
    },
  },
  plugins: [],
};
