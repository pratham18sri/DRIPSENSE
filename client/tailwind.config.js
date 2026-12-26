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
        display: ['"Bebas Neue"', '"Oswald"', '"Inter"', 'sans-serif'],
        condensed: ['"Oswald"', '"Bebas Neue"', '"Inter"', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      letterSpacing: {
        tightest: '-0.04em',
        tighter: '-0.02em',
        widest: '0.2em',
      },
      borderWidth: {
        1: '1px',
      },
    },
  },
  plugins: [],
};
