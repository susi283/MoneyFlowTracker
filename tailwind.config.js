/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#7C5CFF',
          dark: '#1E3A8A',
          mid: '#A78BFA',
          light: '#C4B5FD',
          soft: 'rgba(124,92,255,0.16)',
        },
        surface: {
          bg: '#0C0B1D',
          card: '#FFFFFF',
          track: 'rgba(255,255,255,0.08)',
          line: 'rgba(255,255,255,0.12)',
        },
        ink: {
          DEFAULT: '#FFFFFF',
          muted: '#B8B1C9',
        },
        income: {
          DEFAULT: '#0F9F7A',
          soft: 'rgba(15,159,122,0.16)',
        },
        expense: {
          DEFAULT: '#D9467A',
          soft: 'rgba(217,70,122,0.16)',
        },
      },
    },
  },
  plugins: [],
}
