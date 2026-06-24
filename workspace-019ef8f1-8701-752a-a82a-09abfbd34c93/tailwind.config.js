/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        surface: {
          light: '#FFFBFE',
          dark: '#141218',
        },
        md: {
          primary: '#6750A4',
          secondary: '#625B71',
          tertiary: '#7D5260',
        },
      },
      boxShadow: {
        soft: '0 16px 50px rgba(31, 24, 51, 0.12)',
        glow: '0 16px 60px rgba(103, 80, 164, 0.24)',
      },
      keyframes: {
        floatIn: {
          '0%': { opacity: '0', transform: 'translateY(12px) scale(.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-120%)' },
          '100%': { transform: 'translateX(120%)' },
        },
      },
      animation: {
        floatIn: 'floatIn .28s ease-out both',
        shimmer: 'shimmer 2.5s infinite',
      },
    },
  },
  plugins: [],
};
