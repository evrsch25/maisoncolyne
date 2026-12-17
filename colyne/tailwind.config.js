/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: 'rgb(var(--rgb-ivory) / <alpha-value>)',
        linen: 'rgb(var(--rgb-linen) / <alpha-value>)',
        ink: 'rgb(var(--rgb-ink) / <alpha-value>)',
        muted: 'rgb(var(--rgb-muted) / <alpha-value>)',
        accent: 'rgb(var(--rgb-accent) / <alpha-value>)',
        bordeaux: 'rgb(var(--rgb-accent) / <alpha-value>)',
        primary: {
          50: 'rgb(var(--rgb-ivory) / <alpha-value>)',
          100: 'rgb(var(--rgb-ivory) / <alpha-value>)',
          200: 'rgb(var(--rgb-linen) / <alpha-value>)',
          300: 'rgb(var(--rgb-linen) / <alpha-value>)',
          700: 'rgb(var(--rgb-ink) / <alpha-value>)',
          800: 'rgb(var(--rgb-ink) / <alpha-value>)',
          900: 'rgb(var(--rgb-ink) / <alpha-value>)',
        },
        beige: {
          light: 'rgb(var(--rgb-ivory) / <alpha-value>)',
          DEFAULT: 'rgb(var(--rgb-linen) / <alpha-value>)',
          dark: 'rgb(var(--rgb-linen) / <alpha-value>)',
        },
        brown: {
          light: 'rgb(var(--rgb-muted) / <alpha-value>)',
          DEFAULT: 'rgb(var(--rgb-ink) / <alpha-value>)',
          dark: 'rgb(var(--rgb-ink) / <alpha-value>)',
        },
        green: {
          light: 'rgb(var(--rgb-accent) / <alpha-value>)',
          DEFAULT: 'rgb(var(--rgb-accent) / <alpha-value>)',
          dark: 'rgb(var(--rgb-ink) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['Newsreader', 'Times New Roman', 'Georgia', 'serif'],
        masthead: ['Newsreader', 'Times New Roman', 'Georgia', 'serif'],
        sans: ['Source Sans 3', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.18em',
      },
    },
  },
  plugins: [],
}
