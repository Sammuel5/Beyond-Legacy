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
        // Light mode -> oxblood, Dark mode -> burnished brass, via --accent-rgb.
        gold: 'rgb(var(--accent-rgb) / <alpha-value>)',
        'gold-dark': 'rgb(var(--accent-rgb) / <alpha-value>)',
        'gold-light': 'rgb(var(--accent-rgb) / <alpha-value>)',
        'olive-gold': 'rgb(var(--accent-rgb) / 0.75)',
        // Foreground that sits on the accent (buttons, active tabs, selection)
        ink: 'rgb(var(--on-accent-rgb) / <alpha-value>)',
        // Warm espresso surfaces
        'hero-bg': '#1E1713',
        'hero-bg-dark': '#120D0A',
        dark: '#17110E',
        'dark-light': '#1E1713',
        'dark-card': '#231B16',
        // Warm paper (light)
        'light-bg': '#F2EBDD',
        'light-surface': '#F9F4E9',
        'light-card': '#FBF6EC',
        'light-border': '#DFD3BD',
        'light-muted': '#5C4F44',
        'light-text': '#221A16',
        'light-subtle': '#8E7E6B',
        'light-accent': '#7B2B26',
        // Editorial anchors
        paper: '#F2EBDD',
        cream: '#FAF3E7',
        espresso: '#1E1713',
        oxblood: '#7B2B26',
        brass: '#A2763C',
      },
      fontFamily: {
        display: ['Fraunces', '"Iowan Old Style"', 'Georgia', '"Times New Roman"', 'serif'],
        sans: ['"Schibsted Grotesk"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        script: ['Fraunces', 'Georgia', '"Times New Roman"', 'serif'],
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'fade-in': 'fade-in 0.5s ease-out',
        'slide-up': 'slide-up 0.5s ease-out',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(123,43,38,0.22)' },
          '50%': { boxShadow: '0 0 40px rgba(123,43,38,0.36)' },
        },
        'fade-in': { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        'slide-up': { '0%': { opacity: 0, transform: 'translateY(20px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
      },
      boxShadow: {
        'card-light': '0 1px 2px rgba(34,26,22,0.05), 0 22px 45px -28px rgba(34,26,22,0.35)',
        'card-dark': '0 18px 50px rgba(0,0,0,0.5)',
        'gold-glow': '0 12px 32px rgba(34,26,22,0.22)',
      },
    },
  },
  plugins: [],
}
