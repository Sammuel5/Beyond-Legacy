'use client'
import { useTheme } from './ThemeProvider'

/**
 * Theme switch — inherits the warm paper / espresso token system.
 * Variants: "menu" (account dropdown), "button" (compact bar),
 * "drawer" (mobile drawer), "icon" (standalone button in navbar).
 */
function MoonIcon({ className = '' }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" fill="currentColor" />
    </svg>
  )
}

function SunIcon({ className = '' }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="4" fill="currentColor" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map(deg => (
        <line key={deg} x1="12" y1="2.5" x2="12" y2="5" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round"
          transform={`rotate(${deg} 12 12)`} />
      ))}
    </svg>
  )
}

function Switch({ isDark }) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-block w-9 h-5 rounded-full flex-shrink-0 transition-colors duration-300"
      style={{
        background: isDark ? 'rgba(214,162,96,0.24)' : 'rgba(123,43,38,0.16)',
        border: '1px solid var(--border)',
      }}
    >
      <span
        className="absolute top-[3px] rounded-full transition-all duration-300"
        style={{
          width: 12,
          height: 12,
          left: isDark ? 19 : 4,
          background: 'var(--gold)',
        }}
      />
    </span>
  )
}

export default function ThemeToggle({ variant = 'icon' }) {
  const { theme, toggleTheme, mounted } = useTheme()
  const isDark = mounted ? theme === 'dark' : false
  const label = isDark ? 'Paper mode' : 'Espresso mode'

  /* ============== MENU (desktop account dropdown) ============== */
  if (variant === 'menu') {
    return (
      <button
        onClick={(e) => { e.stopPropagation(); toggleTheme() }}
        aria-label={isDark ? 'Switch to paper (light) theme' : 'Switch to espresso (dark) theme'}
        className="w-full flex items-center justify-between px-5 py-3.5 text-[12px] font-sans font-medium tracking-[0.02em] transition-colors text-[var(--text)] hover:text-gold"
      >
        <span className="flex items-center gap-3">
          <span className="relative w-[18px] h-[18px] flex items-center justify-center">
            <span className={`absolute transition-all duration-300 ${isDark ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
              <MoonIcon />
            </span>
            <span className={`absolute transition-all duration-300 ${!isDark ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
              <SunIcon />
            </span>
          </span>
          <span>{label}</span>
        </span>
        <Switch isDark={isDark} />
      </button>
    )
  }

  /* ============== BUTTON (compact admin bar) ============== */
  if (variant === 'button') {
    return (
      <button
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to paper (light) theme' : 'Switch to espresso (dark) theme'}
        title={isDark ? 'Switch to paper theme' : 'Switch to espresso theme'}
        className="inline-flex items-center gap-2 px-3 py-2 text-[12px] font-medium transition-all hover:text-gold active:scale-95 rounded-[2px] self-start sm:self-auto"
        style={{
          background: 'transparent',
          border: '1px solid var(--border-strong)',
          color: 'var(--text)',
        }}
      >
        <span className="relative w-[18px] h-[18px] flex items-center justify-center">
          <span className={`absolute transition-all duration-300 ${isDark ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
            <MoonIcon />
          </span>
          <span className={`absolute transition-all duration-300 ${!isDark ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
            <SunIcon />
          </span>
        </span>
        <span className="hidden sm:inline">{isDark ? 'Paper' : 'Espresso'}</span>
      </button>
    )
  }

  /* ============== DRAWER (mobile) ============== */
  if (variant === 'drawer') {
    return (
      <button
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to paper (light) theme' : 'Switch to espresso (dark) theme'}
        className="w-full flex items-center justify-between px-2 py-3.5 text-sm font-sans font-medium transition-opacity hover:opacity-70"
        style={{ color: 'var(--text)' }}
      >
        <span className="flex items-center gap-3">
          <span className="relative w-[18px] h-[18px] flex items-center justify-center">
            <span className={`absolute transition-all duration-300 ${isDark ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
              <MoonIcon />
            </span>
            <span className={`absolute transition-all duration-300 ${!isDark ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
              <SunIcon />
            </span>
          </span>
          <span>{label}</span>
        </span>
        <Switch isDark={isDark} />
      </button>
    )
  }

  /* ============== ICON (standalone button in navbar) ============== */
  return (
    <button
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to paper (light) theme' : 'Switch to espresso (dark) theme'}
      title={isDark ? 'Switch to paper theme' : 'Switch to espresso theme'}
      className="relative w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 hover:text-gold active:scale-90 overflow-hidden flex-shrink-0"
      style={{
        background: 'transparent',
        border: '1px solid var(--border-strong)',
        color: 'var(--text)',
      }}
    >
      <span className={`absolute transition-all duration-300 ${isDark ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
        <MoonIcon />
      </span>
      <span className={`absolute transition-all duration-300 ${!isDark ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
        <SunIcon />
      </span>
    </button>
  )
}
