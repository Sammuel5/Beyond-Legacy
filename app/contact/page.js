'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession, signIn } from 'next-auth/react'
import { ArrowUpRight, Lock, Mail, Send } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ContactPage() {
  const { data: session, status } = useSession()
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (session?.user) {
      setForm(f => ({
        ...f,
        name: f.name || session.user.name || '',
        email: f.email || session.user.email || '',
      }))
    }
  }, [session])

  const submit = async e => {
    e.preventDefault()
    if (!session?.user) {
      toast.error('Please sign in with Google to send a message')
      signIn('google')
      return
    }
    setSending(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (res.ok) {
        toast.success("Message sent! We'll get back to you soon.")
        setForm({ name: session.user.name || '', email: session.user.email || '', subject: '', message: '' })
      } else {
        toast.error(data.error || 'Failed to send')
      }
    } catch (err) {
      toast.error('Failed to send: ' + err.message)
    }
    setSending(false)
  }

  const isSignedIn = status === 'authenticated' && session?.user

  return (
    <div className="relative w-full overflow-hidden" style={{ background: 'var(--bg)' }}>
      {/* Warm atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        style={{ background: 'radial-gradient(ellipse 60% 70% at 84% 0%, rgb(var(--accent-rgb) / 0.09), transparent 70%)' }}
      />

      <div className="shell relative z-10 pt-10 sm:pt-14 lg:pt-16 pb-16 sm:pb-20 lg:pb-24">
        {/* Editorial heading */}
        <header
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end pb-8 mb-10 md:mb-12"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <div className="lg:col-span-7">
            <p className="kicker mb-3">Correspondence</p>
            <h1
              className="font-display font-medium tracking-[-0.03em]"
              style={{ color: 'var(--text)', fontSize: 'clamp(2.6rem, 7.2vw, 5.6rem)', lineHeight: 0.95 }}
            >
              Contact us
            </h1>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[15px] leading-relaxed max-w-xl" style={{ color: 'var(--text-muted)' }}>
              For business inquiries, artist submissions, or fan support questions — sign in and send us a message using the form, or email us directly.
            </p>
            <p className="text-[13px] leading-relaxed mt-3" style={{ color: 'var(--text-dim)' }}>
              Sign in with Google required to send messages (prevents spam).
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left column — photo plate + direct contact */}
          <div className="lg:col-span-5 space-y-6">
            <figure className="relative overflow-hidden arch-top" style={{ background: '#1E1713', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}>
              <div className="relative w-full" style={{ aspectRatio: '4 / 5', maxHeight: 520 }}>
                <img
                  src="/uploads/images/home/contact-hand-bg.webp"
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{ background: 'linear-gradient(180deg, rgba(20,13,10,0.04) 0%, rgba(20,13,10,0.22) 48%, rgba(20,13,10,0.88) 100%)' }}
                />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <p className="text-[15px]" style={{ color: '#E9BC7E', fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
                    Write to us
                  </p>
                  <p className="font-display text-white text-2xl sm:text-[1.9rem] leading-tight mt-1 max-w-[16ch]">
                    Every note reaches a person.
                  </p>
                </div>
              </div>
            </figure>

            <div className="surface-card p-6 sm:p-7">
              <p className="kicker mb-2">Direct line</p>
              <a
                href="mailto:info@beyondlegacy.com"
                className="block font-display text-[1.35rem] sm:text-[1.6rem] leading-tight break-all transition-colors hover:text-gold"
                style={{ color: 'var(--text)' }}
              >
                info@beyondlegacy.com
              </a>
              <a
                href="https://beyondlegacy.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-2 text-sm transition-colors hover:text-gold"
                style={{ color: 'var(--text-muted)' }}
              >
                beyondlegacy.com <ArrowUpRight size={14} />
              </a>
              <div className="rule my-5" />
              <p className="text-[13.5px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                For urgent gift/refund issues, please include your PayMongo reference number in your message.
              </p>
            </div>
          </div>

          {/* Right column — sign-in / message form */}
          <div className="lg:col-span-7">
            {!isSignedIn ? (
              <>
              <div className="surface-card p-7 sm:p-10 flex flex-col items-center text-center">
                <span
                  className="w-14 h-14 rounded-full flex items-center justify-center mb-5"
                  style={{ background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--border)' }}
                >
                  <Lock size={22} />
                </span>
                <p className="kicker mb-2">Private correspondence</p>
                <h2 className="font-display text-2xl sm:text-[2rem] leading-tight mb-3" style={{ color: 'var(--text)' }}>
                  Sign in required
                </h2>
                <p className="text-sm sm:text-[15px] leading-relaxed max-w-md mb-7" style={{ color: 'var(--text-muted)' }}>
                  To help prevent spam and protect our inbox, please sign in with your Google account before sending a message. It only takes a second — we never post anything to your account.
                </p>
                <button
                  type="button"
                  onClick={() => signIn('google')}
                  disabled={status === 'loading'}
                  className="w-full max-w-sm flex items-center justify-center gap-3 font-semibold py-3.5 px-6 transition-all rounded-[2px] hover:-translate-y-px active:scale-[0.99] disabled:opacity-60 disabled:hover:translate-y-0"
                  style={{
                    background: '#FFFFFF',
                    color: '#1F1A17',
                    border: '1px solid var(--border-strong)',
                    boxShadow: '0 8px 22px -14px rgba(20,14,11,0.45)',
                  }}
                >
                  <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  {status === 'loading' ? 'Loading...' : 'Sign in with Google'}
                </button>
                <p className="text-xs leading-relaxed mt-5" style={{ color: 'var(--text-dim)' }}>
                  Prefer email? Write to{' '}
                  <a href="mailto:info@beyondlegacy.com" className="ed-link" style={{ color: 'var(--text-muted)' }}>
                    info@beyondlegacy.com
                  </a>
                  .
                </p>
              </div>

              <div className="surface-card p-6 sm:p-7 mt-6">
                <div className="flex items-start gap-4">
                  <span
                    className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-full flex-shrink-0"
                    style={{ background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--border)' }}
                  >
                    <Mail size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="kicker mb-1.5">Before you write</p>
                    <h3 className="font-display text-xl leading-tight" style={{ color: 'var(--text)' }}>
                      What happens next
                    </h3>
                    <p className="text-[13.5px] leading-relaxed mt-2" style={{ color: 'var(--text-muted)' }}>
                      Messages are answered by email, usually within one to two business days. For gift or order questions, include your order code so we can trace the payment quickly.
                    </p>
                    <Link
                      href="/faq"
                      className="inline-flex items-center gap-1.5 mt-4 text-[13px] font-semibold transition-colors hover:opacity-80"
                      style={{ color: 'var(--gold)' }}
                    >
                      Browse quick answers <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
              </>
            ) : (
              <form onSubmit={submit} className="surface-card p-6 sm:p-9 space-y-5">
                <div>
                  <p className="kicker mb-2">Send a note</p>
                  <h2 className="font-display text-2xl sm:text-[2rem] leading-tight" style={{ color: 'var(--text)' }}>
                    Send a message
                  </h2>
                  <p className="text-[13px] mt-2" style={{ color: 'var(--text-muted)' }}>
                    Signed in as <span style={{ color: 'var(--gold)' }}>{session.user.email}</span>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="block text-[12.5px] font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>Your name</span>
                    <input
                      type="text"
                      placeholder="Your Name"
                      required
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      className="form-input"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[12.5px] font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>Your email</span>
                    <input
                      type="email"
                      placeholder="Your Email"
                      required
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      className="form-input"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="block text-[12.5px] font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>Subject</span>
                  <input
                    type="text"
                    placeholder="Subject"
                    value={form.subject}
                    onChange={e => setForm({ ...form, subject: e.target.value })}
                    className="form-input"
                  />
                </label>

                <label className="block">
                  <span className="block text-[12.5px] font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>Message</span>
                  <textarea
                    rows={6}
                    placeholder="Your Message..."
                    required
                    value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    className="form-input resize-none"
                  />
                </label>

                <button
                  type="submit"
                  disabled={sending}
                  className="btn-gold w-full disabled:opacity-60"
                >
                  {sending ? 'Sending...' : <><Send size={16} /> Send Message</>}
                </button>
                <p className="text-[12px] text-center leading-relaxed" style={{ color: 'var(--text-dim)' }}>
                  We reply by email. For urgent gift or refund issues, include your PayMongo reference number.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
