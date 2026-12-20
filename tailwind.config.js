/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Theme-aware accent (internally still named `gold` for compatibility).
        // Light mode -> ultramarine ink, Dark mode -> ultramarine gel, via --accent-rgb.
        gold: 'rgb(var(--accent-rgb) / <alpha-value>)',
        'gold-dark': 'rgb(var(--accent-rgb) / <alpha-value>)',
        'gold-light': 'rgb(var(--accent-rgb) / <alpha-value>)',
        'olive-gold': 'rgb(var(--accent-rgb) / 0.75)',
        // Foreground that sits on the accent (buttons, active tabs, selection)
        ink: 'rgb(var(--on-accent-rgb) / <alpha-value>)',
        // Stage-ink surfaces (dark)
        'hero-bg': '#131317',
        'hero-bg-dark': '#0B0B0D',
        dark: '#0B0B0D',
        'dark-light': '#131317',
        'dark-card': '#17171C',
        // Press-sheet surfaces (light)
        'light-bg': '#ECEDF1',
        'light-surface': '#F6F6F9',
        'light-card': '#F6F6F9',
        'light-border': '#D4D5DD',
        'light-muted': '#4A4B55',
        'light-text': '#101014',
        'light-subtle': '#7A7B86',
        'light-accent': '#3D4EE8',
        // Poster anchors
        paper: '#ECEDF1',
        cream: '#F6F6F9',
        espresso: '#101014',
        oxblood: '#3D4EE8',
        brass: '#FFD60A',
        flare: '#FFD60A',
        ultra: '#3D4EE8',
      },
      fontFamily: {
        display: ['"Big Shoulders Display"', '"Arial Narrow"', '"Archivo Black"', 'Impact', 'sans-serif'],
        sans: ['"Schibsted Grotesk"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        script: ['"Schibsted Grotesk"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'fade-in': 'fade-in 0.5s ease-out',
        'slide-up': 'slide-up 0.5s ease-out',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(109,123,247,0.24)' },
          '50%': { boxShadow: '0 0 40px rgba(109,123,247,0.4)' },
        },
        'fade-in': { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        'slide-up': { '0%': { opacity: 0, transform: 'translateY(20px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
      },
      boxShadow: {
        'card-light': '0 1px 2px rgba(16,16,20,0.06), 0 24px 48px -30px rgba(16,16,20,0.4)',
        'card-dark': '0 18px 50px rgba(0,0,0,0.55)',
        'gold-glow': '0 12px 32px rgba(16,16,20,0.22)',
        print: '6px 6px 0 var(--offset-color)',
        'print-lg': '10px 10px 0 var(--offset-color)',
      },
    },
  },
  plugins: [],
}
