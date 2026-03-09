/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFFBF5',
          100: '#F9F5EF',
          200: '#F2EEE6',
          300: '#E8E4DC',
          400: '#D4D0C8',
        },
        gold: {
          light: '#D4AF37',
          DEFAULT: '#C9A227',
          dark: '#B8941F',
          muted: '#C4B7A6',
        },
        charcoal: {
          400: '#6B6B6B',
          500: '#4A4A4A',
          600: '#3D3D3D',
          700: '#2D2D2D',
          800: '#1F1F1F',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}