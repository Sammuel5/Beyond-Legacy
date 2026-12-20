'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

const STORAGE_KEY = 'dle_cookie_consent' // 'accepted' | 'rejected'

/**
 * CookieConsent — slides up from the bottom on first visit and stays until
 * the user clicks Accept All or Reject All. Choice is saved to localStorage
 * so they don't see the banner again. Rejecting does not break login or
 * essential features (we only use essential session cookies anyway — the
 * banner is here for transparency, not for toggling ad trackers).
 */
export default function CookieConsent() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Only show on the client, and only if user hasn't chosen yet
    try {
      const choice = localStorage.getItem(STORAGE_KEY)
      if (choice !== 'accepted' && choice !== 'rejected') {
        // Small delay so it doesn't pop in instantly on page paint
        const t = setTimeout(() => setVisible(true), 600)
        return () => clearTimeout(t)
      }
    } catch (_) {
      // localStorage unavailable (private mode, etc.) — just don't show
    }
  }, [])

  const accept = () => {
    try { localStorage.setItem(STORAGE_KEY, 'accepted') } catch (_) {}
    setVisible(false)
  }

  const reject = () => {
    try { localStorage.setItem(STORAGE_KEY, 'rejected') } catch (_) {}
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
      className="fixed bottom-0 left-0 right-0 z-[100] p-3 sm:p-4 md:p-5"
      style={{
        animation: 'dleCookieIn 0.5s cubic-bezier(0.2,0.8,0.2,1) both',
      }}
    >
      <style>{`
        @keyframes dleCookieIn {
          from { transform: translateY(110%); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
      `}</style>
      <div
        className="mx-auto max-w-3xl p-4 sm:p-5 md:p-6"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-strong)',
          borderRadius: 4,
          boxShadow: '0 24px 60px -18px rgba(16, 10, 8, 0.45)',
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
          {/* Cookie mark */}
          <div
            aria-hidden="true"
            className="hidden md:flex w-12 h-12 flex-shrink-0 rounded-full items-center justify-center"
            style={{ background: 'var(--gold-dim)', border: '1px solid var(--border)' }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <circle cx="8" cy="9" r="0.9" fill="var(--gold)" />
              <circle cx="12.5" cy="7.5" r="0.9" fill="var(--gold)" />
              <circle cx="15.5" cy="10.5" r="0.9" fill="var(--gold)" />
              <circle cx="9" cy="13" r="0.9" fill="var(--gold)" />
              <circle cx="14" cy="15" r="0.9" fill="var(--gold)" />
              <circle cx="11" cy="16.5" r="0.9" fill="var(--gold)" />
            </svg>
          </div>

          {/* Copy */}
          <div className="flex-1">
            <h3 className="font-display text-lg sm:text-xl mb-1" style={{ color: 'var(--text)' }}>
              A short note on cookies
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Our website stores data such as cookies to enable essential site
              functionality and improve our services. Please read our{' '}
              <Link
                href="/privacy"
                className="ed-link"
                style={{ color: 'var(--gold)' }}
              >
                privacy policy
              </Link>{' '}
              for more information.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2 md:gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={reject}
              className="btn-outline !min-h-[42px] !px-5 !text-[0.86rem]"
            >
              Reject all
            </button>
            <button
              type="button"
              onClick={accept}
              className="btn-gold !min-h-[42px] !px-5 !text-[0.86rem]"
            >
              Accept all
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
