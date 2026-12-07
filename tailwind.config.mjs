/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: { 50: '#f6f7fb', 100: '#eceef6', 200: '#d6daea', 300: '#b0b7d3', 400: '#8089ad', 500: '#5d6690', 600: '#454d73', 700: '#30365a', 800: '#1b1f3a', 900: '#0f1229', 950: '#080a1a' },
        brand: { 50: '#f1f0ff', 100: '#e5e3ff', 200: '#cecaff', 300: '#aea6ff', 400: '#8b7cff', 500: '#6d52ff', 600: '#5b34f5', 700: '#4c25d9', 800: '#3f20b0', 900: '#351e8b' },
        aqua: { 300: '#67e8f9', 400: '#22d3ee', 500: '#06b6d4' },
        flare: { 400: '#f472b6', 500: '#ec4899' },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(139,124,255,.35), 0 10px 40px -10px rgba(109,82,255,.65)',
        card: '0 1px 2px rgba(15,18,41,.06), 0 8px 24px -12px rgba(15,18,41,.18)',
      },
      keyframes: {
        'gradient-x': { '0%,100%': { backgroundPosition: '0% 50%' }, '50%': { backgroundPosition: '100% 50%' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-12px)' } },
        blink: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0 } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        'spin-slow': { to: { transform: 'rotate(360deg)' } },
        'fade-up': { from: { opacity: 0.001, transform: 'translateY(18px)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: {
        'gradient-x': 'gradient-x 8s ease infinite',
        float: 'float 6s ease-in-out infinite',
        blink: 'blink 1s step-end infinite',
        marquee: 'marquee 40s linear infinite',
        'spin-slow': 'spin-slow 18s linear infinite',
        'fade-up': 'fade-up .7s cubic-bezier(.21,.8,.27,1) both',
      },
    },
  },
  plugins: [],
};
