'use client'
import Link from 'next/link'
import { useSession, signIn, signOut } from 'next-auth/react'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import ThemeToggle from './ThemeToggle'

/*
 * BEYOND LEGACY masthead — MARQUEE poster system: condensed caps navigation,
 * official mark, ultramarine sliding tab, print-offset action buttons.
 *
 * DESKTOP (lg+, 1024px+):
 *   [ Home  About  Artists  Support ]     [LOGO]     [ Music  FAQ  Contact  ◐  Account ]
 *
 * MOBILE / TABLET (< lg, ≤1023px):
 *   [LOGO]                                   [ ◐ ] [ Menu ]
 *   Full-height drawer from the right with the official logo, poster navigation,
 *   account actions and the theme switch.
 */

const LEFT_LINKS = [
  { label: 'Home',    href: '/'        },
  { label: 'About',   href: '/about'   },
  { label: 'Artists', href: '/artists' },
  { label: 'Support', href: '/support' },
]
const RIGHT_LINKS = [
  { label: 'Music',   href: '/music'   },
  { label: 'FAQ',     href: '/faq'     },
  { label: 'Contact', href: '/contact' },
]

const DESKTOP_BREAKPOINT = 1024

function isActive(pathname, href) {
  if (href === '/') return pathname === '/'
  const cleanHref = href.split('#')[0]
  return pathname === cleanHref || pathname.startsWith(cleanHref + '/')
}

function HamburgerIcon() {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="0" y="0" width="16" height="1.8" rx="0.9" fill="currentColor" />
      <rect x="0" y="5.1" width="16" height="1.8" rx="0.9" fill="currentColor" />
      <rect x="0" y="10.2" width="16" height="1.8" rx="0.9" fill="currentColor" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <line x1="3" y1="3" x2="13" y2="13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="13" y1="3" x2="3" y2="13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  )
}

function BrandLogo({ className, sizeClass = 'h-[36px]', alt = 'Beyond Legacy' }) {
  return (
    <span className={`grid place-items-center ${className || ''}`}>
      <img
        src="/beyond-legacy/logo-sm-black.webp"
        alt={alt}
        width="220"
        height="262"
        className={`col-start-1 row-start-1 block dark:hidden w-auto object-contain ${sizeClass}`}
      />
      <img
        src="/beyond-legacy/logo-sm-white.webp"
        alt=""
        aria-hidden="true"
        width="220"
        height="262"
        className={`col-start-1 row-start-1 hidden dark:block w-auto object-contain ${sizeClass}`}
      />
    </span>
  )
}

export default function Navbar() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const isAdmin = !!session?.user?.isAdmin

  // Sliding pill (desktop only)
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, height: 0, top: 0, opacity: 0 })
  const [pillSide, setPillSide] = useState(null)
  const leftListRef = useRef(null)
  const rightListRef = useRef(null)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const menuWrapRef = useRef(null)

  // Mobile drawer
  const [mobileOpen, setMobileOpen] = useState(false)
  const drawerRef = useRef(null)

  useEffect(() => {
    function movePill() {
      if (window.innerWidth < DESKTOP_BREAKPOINT) {
        setPillStyle(s => ({ ...s, opacity: 0 }))
        setPillSide(null)
        return
      }
      const inLeft = LEFT_LINKS.find(l => isActive(pathname, l.href))
      const inRight = RIGHT_LINKS.find(l => isActive(pathname, l.href))
      const active = inLeft || inRight
      if (!active) { setPillStyle(s => ({ ...s, opacity: 0 })); setPillSide(null); return }

      const side = inLeft ? 'left' : 'right'
      const container = side === 'left' ? leftListRef.current : rightListRef.current
      if (!container) return
      const el = container.querySelector(`[data-href="${active.href}"]`)
      if (!el) return
      const parentRect = container.getBoundingClientRect()
      const rect = el.getBoundingClientRect()
      setPillSide(side)
      setPillStyle({
        left: rect.left - parentRect.left,
        width: rect.width,
        height: rect.height,
        top: rect.top - parentRect.top,
        opacity: 1,
      })
    }
    movePill()
    window.addEventListener('resize', movePill)
    return () => window.removeEventListener('resize', movePill)
  }, [pathname])

  useEffect(() => {
    if (!userMenuOpen) return
    function onClick(e) {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target)) setUserMenuOpen(false)
    }
    function onKey(e) { if (e.key === 'Escape') setUserMenuOpen(false) }
    const raf = requestAnimationFrame(() => {
      window.addEventListener('click', onClick)
      window.addEventListener('keydown', onKey)
    })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('click', onClick)
      window.removeEventListener('keydown', onKey)
    }
  }, [userMenuOpen])

  useEffect(() => {
    if (!mobileOpen) return
    document.body.style.overflow = 'hidden'
    function onKey(e) { if (e.key === 'Escape') setMobileOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [mobileOpen])

  useEffect(() => { setMobileOpen(false) }, [pathname])

  useEffect(() => {
    function onResize() {
      if (window.innerWidth >= DESKTOP_BREAKPOINT) setMobileOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const signedInLabel = isAdmin
    ? 'Admin'
    : (session?.user?.name?.split(' ')[0] || 'Account')

  const pillBgStyle = { background: 'var(--gold)' }

  return (
    <header
      className="relative w-full h-[58px] sm:h-[66px] lg:h-[96px] z-50"
      style={{
        background: 'var(--bg)',
        borderBottom: '1px solid var(--border)',
        paddingTop: 'env(safe-area-inset-top, 0px)',
        transition: 'background-color 0.4s ease, border-color 0.4s ease',
      }}>
      <nav className="relative h-full max-w-[1440px] mx-auto px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 flex items-center justify-between">

        {/* =============== MOBILE / TABLET (< lg, ≤1023px) =============== */}
        <Link href="/" aria-label="Beyond Legacy Home"
          className="lg:hidden flex items-center transition-transform hover:scale-[1.04] active:scale-[0.97]">
          <BrandLogo sizeClass="h-[36px] sm:h-[42px]" />
        </Link>

        <div className="lg:hidden flex items-center gap-2">
          <ThemeToggle variant="icon" />
          <button
            onClick={(e) => { e.stopPropagation(); setMobileOpen(v => !v) }}
            className="lg:hidden inline-flex items-center gap-2 px-4 sm:px-5 font-sans font-semibold tracking-[0.01em] active:scale-95 transition-all"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            type="button"
            style={{
              height: '38px',
              borderRadius: 2, boxShadow: '3px 3px 0 var(--offset-color)',
              background: 'var(--gold)',
              color: 'var(--on-accent)',
            }}
          >
            <span className="leading-none" style={{ fontSize: '13px' }}>Menu</span>
            {mobileOpen ? <CloseIcon /> : <HamburgerIcon />}
          </button>
        </div>

        {/* =============== DESKTOP (lg+) =============== */}
        {/* LEFT LINKS */}
        <ul ref={leftListRef} className="hidden lg:flex relative items-center gap-1 xl:gap-2 flex-1 justify-start min-w-0">
          {pillSide === 'left' && (
            <span
              aria-hidden
              className="absolute rounded-[2px] pointer-events-none transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]"
              style={{
                ...pillBgStyle,
                left: pillStyle.left,
                width: pillStyle.width,
                height: pillStyle.height,
                top: pillStyle.top,
                transform: 'translateZ(0)',
              }}
            />
          )}
          {LEFT_LINKS.map(({ label, href }) => {
            const active = isActive(pathname, href)
            return (
              <li key={label} data-href={href} className="flex-shrink-0 relative z-10">
                <Link href={href}
                  className={`inline-flex items-center justify-center px-4 xl:px-5 py-2 text-[13px] xl:text-[14.5px] font-display font-bold uppercase tracking-[0.05em] whitespace-nowrap transition-colors ${active ? '' : 'text-[var(--text-muted)] hover:text-gold'}`}
                  style={active ? { color: 'var(--on-accent)' } : undefined}>
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>

        {/* CENTER LOGO */}
        <Link href="/" aria-label="Beyond Legacy Home"
          className="hidden lg:grid absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 place-items-center transition-transform hover:scale-[1.03] active:scale-[0.97]">
          <img src="/beyond-legacy/logo-sm-black.webp" alt="Beyond Legacy" width="220" height="262"
            className="col-start-1 row-start-1 block dark:hidden h-[62px] xl:h-[68px] w-auto object-contain" />
          <img src="/beyond-legacy/logo-sm-white.webp" alt="" aria-hidden="true" width="220" height="262"
            className="col-start-1 row-start-1 hidden dark:block h-[62px] xl:h-[68px] w-auto object-contain" />
        </Link>

        {/* RIGHT LINKS + THEME + SIGN IN / ACCOUNT */}
        <div className="hidden lg:flex items-center gap-2 xl:gap-3 flex-1 justify-end min-w-0">
          <ul ref={rightListRef} className="relative flex items-center gap-1 xl:gap-2">
          {pillSide === 'right' && (
            <span
              aria-hidden
              className="absolute rounded-[2px] pointer-events-none transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]"
                style={{
                  ...pillBgStyle,
                  left: pillStyle.left,
                  width: pillStyle.width,
                  height: pillStyle.height,
                  top: pillStyle.top,
                  transform: 'translateZ(0)',
                }}
              />
            )}
            {RIGHT_LINKS.map(({ label, href }) => {
              const active = isActive(pathname, href)
              return (
                <li key={label} data-href={href} className="flex-shrink-0 relative z-10">
                  <Link href={href}
                    className={`inline-flex items-center justify-center px-4 xl:px-5 py-2 text-[13px] xl:text-[14.5px] font-display font-bold uppercase tracking-[0.05em] whitespace-nowrap transition-colors ${active ? '' : 'text-[var(--text-muted)] hover:text-gold'}`}
                    style={active ? { color: 'var(--on-accent)' } : undefined}>
                    {label}
                  </Link>
                </li>
              )
            })}
          </ul>

          <ThemeToggle variant="icon" />

          <div className="relative" ref={menuWrapRef}>
            {session ? (
              <>
                <button onClick={() => setUserMenuOpen(v => !v)}
                  className="inline-flex items-center justify-center px-4 xl:px-5 py-2.5 text-[12px] xl:text-[13px] font-sans font-semibold whitespace-nowrap transition-opacity hover:opacity-90 active:scale-[0.98] max-w-[150px]"
                  style={{
                    borderRadius: 2, boxShadow: '3px 3px 0 var(--offset-color)',
                    background: 'var(--gold)',
                    color: 'var(--on-accent)',
                  }}
                  aria-haspopup="menu" aria-expanded={userMenuOpen}>
                  <span className="truncate">{signedInLabel}</span>
                </button>
                {userMenuOpen && (
                  <div role="menu"
                    className="absolute right-0 top-[calc(100%+12px)] w-60 py-1.5 z-50 overflow-hidden"
                    style={{
                      borderRadius: 4,
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      boxShadow: 'var(--shadow)',
                    }}>
                    {isAdmin && (
                      <Link role="menuitem" href="/admin" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-5 py-3 text-[13px] font-sans font-medium transition-colors text-[var(--text)] hover:text-gold hover:bg-gold/10">
                        Admin dashboard
                      </Link>
                    )}
                    <Link role="menuitem" href="/support/history" onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-3 px-5 py-3 text-[13px] font-sans font-medium transition-colors text-[var(--text)] hover:text-gold hover:bg-gold/10">
                      Gift history
                    </Link>
                    <button role="menuitem" onClick={() => { setUserMenuOpen(false); signOut() }}
                      className="w-full text-left flex items-center gap-3 px-5 py-3 text-[13px] font-sans font-medium transition-colors hover:bg-red-500/10 hover:text-red-400"
                      style={{ borderTop: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                      Sign out
                    </button>
                  </div>
                )}
              </>
            ) : (
              <button onClick={() => signIn('google')}
                className="inline-flex items-center justify-center px-4 xl:px-5 py-2.5 text-[12px] xl:text-[13px] font-sans font-semibold whitespace-nowrap transition-opacity hover:opacity-90 active:scale-[0.98]"
                style={{
                  borderRadius: 2, boxShadow: '3px 3px 0 var(--offset-color)',
                  background: 'var(--gold)',
                  color: 'var(--on-accent)',
                }}>
                Sign in
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* =============== MOBILE DRAWER =============== */}
      <div
        className={`lg:hidden fixed inset-0 z-40 transition-opacity duration-300 ${mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        aria-hidden={!mobileOpen}
      >
        <div
          className="absolute inset-0"
          style={{ background: 'rgba(6, 6, 8, 0.6)', backdropFilter: 'blur(3px)' }}
          onClick={() => setMobileOpen(false)}
        />

        <div
          ref={drawerRef}
          className={`absolute top-0 right-0 h-full w-[86%] max-w-[370px] transition-transform duration-300 ease-out ${mobileOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}
          style={{
            background: 'var(--bg)',
            borderLeft: '1px solid var(--border)',
            boxShadow: '-16px 0 50px rgba(12, 8, 6, 0.35)',
            paddingTop: 'env(safe-area-inset-top, 0px)',
          }}
        >
          {/* Official logo */}
          <div className="relative pt-8 pb-6 px-6 flex items-center justify-center" style={{ borderBottom: '1px solid var(--border)' }}>
            <BrandLogo sizeClass="h-[58px]" />
          </div>

          <nav className="relative px-5 py-5 overflow-y-auto flex-1 min-h-0">
            <ul className="flex flex-col">
              {[...LEFT_LINKS, ...RIGHT_LINKS].map(({ label, href }) => {
                const active = isActive(pathname, href)
                return (
                  <li key={href}>
                    <Link href={href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between py-3.5 font-display font-bold uppercase tracking-[0.04em] text-[1.6rem] leading-tight transition-colors ${active ? '' : 'hover:text-gold'}`}
                      style={{ borderBottom: '1px solid var(--border)', color: active ? 'var(--gold)' : 'var(--text)' }}>
                      <span>{label}</span>
                      {active && <span aria-hidden className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--gold)' }} />}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="relative px-5 py-4" style={{ borderTop: '1px solid var(--border)' }}>
            {session ? (
              <>
                <div className="py-3 mb-1 flex items-center gap-3" style={{ borderBottom: '1px solid var(--border)' }}>
                  {session.user?.image && (
                    <img src={session.user.image} alt="" className="w-10 h-10 rounded-full object-cover" style={{ border: '1px solid var(--gold)' }} />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate" style={{ color: 'var(--text)' }}>{session.user?.name}</p>
                    <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{session.user?.email}</p>
                  </div>
                </div>
                {isAdmin && (
                  <Link href="/admin" onClick={() => setMobileOpen(false)}
                    className="block w-full text-left px-1 py-3 font-sans font-medium text-sm transition-colors hover:text-gold"
                    style={{ color: 'var(--text)' }}>
                    Admin dashboard
                  </Link>
                )}
                <Link href="/support/history" onClick={() => setMobileOpen(false)}
                  className="block w-full text-left px-1 py-3 font-sans font-medium text-sm transition-colors hover:text-gold"
                  style={{ color: 'var(--text)' }}>
                  Gift history
                </Link>
                <div style={{ borderTop: '1px solid var(--border)' }}>
                  <ThemeToggle variant="drawer" />
                </div>
                <button onClick={() => { setMobileOpen(false); signOut() }}
                  className="w-full text-left px-1 py-3 font-sans font-medium text-sm transition-colors hover:text-red-400"
                  style={{ borderTop: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <div style={{ borderBottom: '1px solid var(--border)' }}>
                  <ThemeToggle variant="drawer" />
                </div>
                <button onClick={() => { setMobileOpen(false); signIn('google') }}
                  className="mt-3 w-full flex items-center justify-center gap-3 px-4 py-3.5 font-sans font-semibold text-sm transition-opacity hover:opacity-90 active:scale-[0.98]"
                  style={{
                    background: 'var(--gold)',
                    color: 'var(--on-accent)',
                    borderRadius: 2, boxShadow: '3px 3px 0 var(--offset-color)',
                    minHeight: 46,
                  }}>
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white flex-shrink-0">
                    <GoogleMark />
                  </span>
                  Sign in with Google
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
