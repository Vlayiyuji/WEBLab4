/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        mine: {
          dirt: '#5d4037',
          grass: '#4caf50',
          stone: '#1c1917',
          emerald: '#34d399',
          gold: '#fbbf24',
          diamond: '#38bdf8',
          nether: '#7f1d1d',
        },
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateY(24px) scale(0.96)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.45s ease-out both',
        slideIn: 'slideIn 0.3s ease-out both',
      },
    },
  },
  plugins: [],
};
