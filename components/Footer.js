'use client'
import Link from 'next/link'
import ThemeToggle from './ThemeToggle'

export default function Footer() {
  return (
    <footer
      style={{
        background: 'var(--bg)',
        borderTop: '2px solid var(--border-strong)',
        transition: 'background-color 0.4s ease, border-color 0.4s ease',
      }}>
      <div className="shell pt-12 sm:pt-16 pb-12">
        {/* Giant marquee wordmark */}
        <Link href="/" className="block group mb-10 sm:mb-14" aria-label="Beyond Legacy Home">
          <span
            className="font-display font-black uppercase block transition-colors"
            style={{
              fontSize: 'clamp(2.7rem, 10.5vw, 8.5rem)',
              lineHeight: 0.9,
              letterSpacing: '-0.015em',
              color: 'var(--text)',
            }}
          >
            Beyond<span aria-hidden style={{ color: 'var(--gold)', margin: '0 0.14em' }}>✦</span>Legacy
          </span>
        </Link>

        {/* Colophon row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand statement */}
          <div className="lg:col-span-5">
            <span className="grid place-items-center mb-6 w-fit">
              <img
                src="/beyond-legacy/logo-sm-black.webp"
                alt="Beyond Legacy"
                width="220"
                height="262"
                className="col-start-1 row-start-1 block dark:hidden h-[64px] w-auto object-contain"
              />
              <img
                src="/beyond-legacy/logo-sm-white.webp"
                alt=""
                aria-hidden="true"
                width="220"
                height="262"
                className="col-start-1 row-start-1 hidden dark:block h-[64px] w-auto object-contain"
              />
            </span>
            <p
              className="font-display font-semibold uppercase leading-[1.08] max-w-md"
              style={{ color: 'var(--text)', fontSize: 'clamp(1.35rem, 2.4vw, 1.8rem)', letterSpacing: '0.01em' }}
            >
              Elite infrastructure for artists who choose to leave their mark.
            </p>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2">
            <h4
              className="font-display font-bold uppercase mb-5 text-[0.82rem]"
              style={{ color: 'var(--gold)', letterSpacing: '0.1em' }}
            >
              Explore
            </h4>
            <ul className="space-y-3">
              {[
                { href: '/about', label: 'About us' },
                { href: '/artists', label: 'Artists' },
                { href: '/music', label: 'Music' },
                { href: '/support', label: 'Support' },
                { href: '/faq', label: 'FAQ' },
              ].map(l => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm font-medium transition-colors hover:text-gold" style={{ color: 'var(--text-muted)' }}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div className="lg:col-span-2">
            <h4
              className="font-display font-bold uppercase mb-5 text-[0.82rem]"
              style={{ color: 'var(--gold)', letterSpacing: '0.1em' }}
            >
              Fine print
            </h4>
            <ul className="space-y-3">
              <li><Link href="/terms" className="text-sm font-medium transition-colors hover:text-gold" style={{ color: 'var(--text-muted)' }}>Terms of Service</Link></li>
              <li><Link href="/privacy" className="text-sm font-medium transition-colors hover:text-gold" style={{ color: 'var(--text-muted)' }}>Privacy Policy</Link></li>
              <li><Link href="/support/history" className="text-sm font-medium transition-colors hover:text-gold" style={{ color: 'var(--text-muted)' }}>Gift history</Link></li>
            </ul>
          </div>

          {/* Connect */}
          <div className="lg:col-span-3">
            <h4
              className="font-display font-bold uppercase mb-5 text-[0.82rem]"
              style={{ color: 'var(--gold)', letterSpacing: '0.1em' }}
            >
              Write to us
            </h4>
            <ul className="space-y-3">
              <li><a href="mailto:info@beyondlegacy.com" className="text-sm font-medium transition-colors hover:text-gold break-all" style={{ color: 'var(--text-muted)' }}>info@beyondlegacy.com</a></li>
              <li><a href="https://beyondlegacy.com" target="_blank" rel="noopener noreferrer" className="text-sm font-medium transition-colors hover:text-gold" style={{ color: 'var(--text-muted)' }}>beyondlegacy.com</a></li>
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/contact" className="btn-gold">Contact us</Link>
              <span className="hidden sm:inline-flex"><ThemeToggle variant="button" /></span>
            </div>
          </div>
        </div>

        <div
          className="mt-12 sm:mt-16 pt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <p
            className="font-display font-semibold uppercase text-[0.8rem]"
            style={{ color: 'var(--text-dim)', letterSpacing: '0.08em' }}
          >
            © {new Date().getFullYear()} Beyond Legacy. All rights reserved.
          </p>
          <p className="font-script text-sm" style={{ color: 'var(--text-dim)' }}>
            Music, stories, and the people who carry them forward.
          </p>
        </div>
      </div>
    </footer>
  )
}
