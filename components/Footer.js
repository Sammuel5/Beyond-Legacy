'use client'
import Link from 'next/link'
import ThemeToggle from './ThemeToggle'

export default function Footer() {
  return (
    <footer
      style={{
        background: 'var(--bg-elev)',
        borderTop: '1px solid var(--border)',
        transition: 'background-color 0.4s ease, border-color 0.4s ease',
      }}>
      <div className="shell py-14 sm:py-20">
        {/* Colophon row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand statement */}
          <div className="lg:col-span-5">
            <Link href="/" className="inline-block mb-6 group" aria-label="Beyond Legacy Home">
              <span className="grid place-items-center">
                <img
                  src="/beyond-legacy/logo-sm-black.webp"
                  alt="Beyond Legacy"
                  width="220"
                  height="262"
                  className="col-start-1 row-start-1 block dark:hidden h-[72px] w-auto object-contain"
                />
                <img
                  src="/beyond-legacy/logo-sm-white.webp"
                  alt=""
                  aria-hidden="true"
                  width="220"
                  height="262"
                  className="col-start-1 row-start-1 hidden dark:block h-[72px] w-auto object-contain"
                />
              </span>
            </Link>
            <p className="font-display text-[1.55rem] sm:text-[1.9rem] leading-[1.2] max-w-md" style={{ color: 'var(--text)' }}>
              Elite infrastructure for artists who choose to leave their mark.
            </p>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2">
            <h4 className="font-display text-lg mb-5" style={{ color: 'var(--text)' }}>Explore</h4>
            <ul className="space-y-3">
              {[
                { href: '/about', label: 'About us' },
                { href: '/artists', label: 'Artists' },
                { href: '/music', label: 'Music' },
                { href: '/support', label: 'Support' },
                { href: '/faq', label: 'FAQ' },
              ].map(l => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm transition-colors hover:text-gold" style={{ color: 'var(--text-muted)' }}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div className="lg:col-span-2">
            <h4 className="font-display text-lg mb-5" style={{ color: 'var(--text)' }}>Fine print</h4>
            <ul className="space-y-3">
              <li><Link href="/terms" className="text-sm transition-colors hover:text-gold" style={{ color: 'var(--text-muted)' }}>Terms of Service</Link></li>
              <li><Link href="/privacy" className="text-sm transition-colors hover:text-gold" style={{ color: 'var(--text-muted)' }}>Privacy Policy</Link></li>
              <li><Link href="/support/history" className="text-sm transition-colors hover:text-gold" style={{ color: 'var(--text-muted)' }}>Gift history</Link></li>
            </ul>
          </div>

          {/* Connect */}
          <div className="lg:col-span-3">
            <h4 className="font-display text-lg mb-5" style={{ color: 'var(--text)' }}>Write to us</h4>
            <ul className="space-y-3">
              <li><a href="mailto:info@beyondlegacy.com" className="text-sm transition-colors hover:text-gold break-all" style={{ color: 'var(--text-muted)' }}>info@beyondlegacy.com</a></li>
              <li><a href="https://beyondlegacy.com" target="_blank" rel="noopener noreferrer" className="text-sm transition-colors hover:text-gold" style={{ color: 'var(--text-muted)' }}>beyondlegacy.com</a></li>
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/contact" className="btn-gold">Contact us</Link>
              <span className="hidden sm:inline-flex"><ThemeToggle variant="button" /></span>
            </div>
          </div>
        </div>

        <div className="mt-12 sm:mt-16 pt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3" style={{ borderTop: '1px solid var(--border)' }}>
          <p className="text-xs tracking-[0.02em]" style={{ color: 'var(--text-dim)' }}>© {new Date().getFullYear()} Beyond Legacy. All rights reserved.</p>
          <p className="font-script text-sm" style={{ color: 'var(--text-dim)' }}>Music, stories, and the people who carry them forward.</p>
        </div>
      </div>
    </footer>
  )
}
