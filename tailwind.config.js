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
          DEFAULT: 'var(--primary)',
          dark: 'var(--primary-hover)',
          mid: 'var(--accent)',
          light: 'var(--accent)',
          soft: 'var(--primary-soft)',
        },
        surface: {
          bg: 'var(--background)',
          sidebar: 'var(--sidebar)',
          card: 'var(--card)',
          track: 'var(--track)',
          line: 'var(--border)',
        },
        ink: {
          DEFAULT: 'var(--text)',
          muted: 'var(--text-secondary)',
        },
        income: {
          DEFAULT: 'var(--income)',
          soft: 'var(--income-soft)',
        },
        expense: {
          DEFAULT: 'var(--expense)',
          soft: 'var(--expense-soft)',
        },
      },
    },
  },
  plugins: [],
}
