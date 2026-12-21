'use client'
import { createContext, useContext, useEffect, useState } from 'react'

// Key v2: the brand default flipped to dark, so preferences saved by the old
// light-default system are intentionally ignored on first load. Any theme the
// user picks from now on persists under this key.
const THEME_KEY = 'beyond-legacy-theme-v2'

const ThemeContext = createContext({
  theme: 'dark',
  toggleTheme: () => {},
  setTheme: () => {},
})

// This runs before React hydrates to prevent a flash of wrong theme.
// Stage ink (dark) is the brand default; press-sheet light is opt-in via the
// theme toggle (persisted in localStorage under the v2 key).
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');var d=t!=='light';var c=document.documentElement.classList;if(d){c.add('dark');c.remove('light');document.documentElement.setAttribute('data-theme','dark')}else{c.add('light');c.remove('dark');document.documentElement.setAttribute('data-theme','light')}}catch(e){}})();`

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState('dark')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Read from localStorage on mount — anything other than an explicit
    // saved 'light' falls through to the dark brand default.
    try {
      const saved = localStorage.getItem(THEME_KEY)
      setThemeState(saved === 'light' ? 'light' : 'dark')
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
      meta.setAttribute('content', theme === 'dark' ? '#0B0B0D' : '#ECEDF1')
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
