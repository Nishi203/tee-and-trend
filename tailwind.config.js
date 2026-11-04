/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          lime: '#C6FF00',
          'lime-hover': '#b4e600',
          'lime-dark': '#0d1a00',
          black: '#090909',
          charcoal: '#151515',
          card: '#1D1D1D',
          border: '#2A2A2A',
          offwhite: '#F5F5F5',
          grey: '#A1A1A1',
          muted: '#666666',
          // Light mode specific
          light: {
            bg: '#FAFAF7',
            secondary: '#FFFFFF',
            card: '#FFFFFF',
            border: '#E5E5DF',
            text: '#111111',
            grey: '#777777'
          }
        }
      },
      fontFamily: {
        bebas: ['"Bebas Neue"', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        mono: ['"Space Grotesk"', '"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'marquee': 'marquee 25s linear infinite',
        'pulse-subtle': 'pulseSubtle 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        }
      }
    },
  },
  plugins: [],
}
