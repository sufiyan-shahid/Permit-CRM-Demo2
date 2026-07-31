/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F2F6FB',
          100: '#E3ECF5',
          200: '#C4D7E9',
          300: '#96B4D2',
          400: '#5F87AF',
          500: '#3B648C',
          600: '#2B4D6E',
          700: '#203C58',
          800: '#142A41',
          900: '#0C1D30',
          950: '#06111F',
        },
        brand: {
          50: '#EDFCF8',
          100: '#D3F4EC',
          200: '#A6E9D9',
          300: '#72D8C3',
          400: '#3FC1AB',
          500: '#12A98F',
          600: '#0B8A76',
          700: '#0B7062',
          800: '#0C5950',
          900: '#0B4942',
          950: '#032622',
        },
      },
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        sans: ['"Instrument Sans"', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(12,29,48,0.04), 0 1px 3px rgba(12,29,48,0.06)',
        lift: '0 6px 20px -4px rgba(12,29,48,0.18)',
        glow: '0 0 0 3px rgba(18,169,143,0.18)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        popIn: {
          '0%': { opacity: '0', transform: 'scale(0.96) translateY(6px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        slideRight: {
          '0%': { opacity: '0', transform: 'translateX(-6px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        toastIn: {
          '0%': { opacity: '0', transform: 'translateY(10px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.35s cubic-bezier(0.16,1,0.3,1) both',
        fadeIn: 'fadeIn 0.25s ease both',
        popIn: 'popIn 0.25s cubic-bezier(0.16,1,0.3,1) both',
        slideRight: 'slideRight 0.3s cubic-bezier(0.16,1,0.3,1) both',
        toastIn: 'toastIn 0.3s cubic-bezier(0.16,1,0.3,1) both',
      },
    },
  },
  plugins: [],
}
