'use client'
import { createContext, useContext, useEffect, useState } from 'react'

const THEME_KEY = 'beyond-legacy-theme'

const ThemeContext = createContext({
  theme: 'light',
  toggleTheme: () => {},
  setTheme: () => {},
})

// This runs before React hydrates to prevent a flash of wrong theme.
// Warm paper (light) is the brand default; dark espresso is opt-in via the
// theme toggle (persisted in localStorage under the existing key).
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');var d=t==='dark';var c=document.documentElement.classList;if(d){c.add('dark');c.remove('light');document.documentElement.setAttribute('data-theme','dark')}else{c.add('light');c.remove('dark');document.documentElement.setAttribute('data-theme','light')}}catch(e){}})();`

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState('light')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Read from localStorage on mount
    try {
      const saved = localStorage.getItem(THEME_KEY)
      if (saved === 'dark') {
        setThemeState('dark')
      } else {
        setThemeState('light')
      }
    } catch {}
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
      root.classList.remove('light')
      root.setAttribute('data-theme', 'dark')
    } else {
      root.classList.add('light')
      root.classList.remove('dark')
      root.setAttribute('data-theme', 'light')
    }
    try { localStorage.setItem(THEME_KEY, theme) } catch {}

    // Update theme-color meta tags for mobile browser UI
    document.querySelectorAll('meta[name="theme-color"]').forEach(meta => {
      meta.setAttribute('content', theme === 'dark' ? '#15100D' : '#F2EBDD')
    })
  }, [theme, mounted])

  const setTheme = t => setThemeState(t)
  const toggleTheme = () => setThemeState(t => (t === 'dark' ? 'light' : 'dark'))

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, mounted }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
