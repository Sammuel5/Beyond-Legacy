'use client'
import { signIn, useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, Suspense } from 'react'
import Link from 'next/link'

function LoginContent() {
  const { data: session } = useSession()
  const router = useRouter()
  const params = useSearchParams()
  const callbackUrl = params?.get('callbackUrl') || '/'

  useEffect(() => {
    if (session) router.replace(callbackUrl)
  }, [session, router, callbackUrl])

  return (
    <div className="w-full" style={{ background: 'var(--bg)' }}>
      <div className="shell py-16 sm:py-24 flex items-center justify-center">
        <div className="w-full max-w-[460px]">
          <div className="surface-card p-7 sm:p-10 text-center">
            <span className="grid place-items-center mb-7">
              <img src="/beyond-legacy/logo-sm-black.webp" alt="Beyond Legacy" width="220" height="262" className="col-start-1 row-start-1 block dark:hidden h-24 w-auto object-contain" />
              <img src="/beyond-legacy/logo-sm-white.webp" alt="" aria-hidden="true" width="220" height="262" className="col-start-1 row-start-1 hidden dark:block h-24 w-auto object-contain" />
            </span>
            <p className="kicker mb-2">Your corner of the house</p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium leading-tight mb-3" style={{ color: 'var(--text)' }}>
              Sign in
            </h1>
            <p className="text-sm leading-relaxed mb-8 max-w-xs mx-auto" style={{ color: 'var(--text-muted)' }}>
              Use your Google account to send gifts, keep your receipts, and support the artists you love.
            </p>
            <button onClick={() => signIn('google', { callbackUrl })}
              className="w-full flex items-center justify-center gap-3 font-semibold py-3.5 px-6 transition-all rounded-[2px] hover:-translate-y-px active:scale-[0.99]"
              style={{ background: '#FFFFFF', color: '#1F1A17', border: '1px solid var(--border-strong)', boxShadow: '0 8px 22px -14px rgba(20,14,11,0.45)' }}>
              <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.6 16 18.9 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.6 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C41.6 35.5 44 30.2 44 24c0-1.3-.1-2.3-.4-3.5z"/></svg>
              Continue with Google
            </button>
            <div className="mt-7 pt-6 text-xs leading-relaxed" style={{ borderTop: '1px solid var(--border)', color: 'var(--text-dim)' }}>
              By signing in, you agree to our{' '}
              <Link href="/terms" className="ed-link" style={{ color: 'var(--text-muted)' }}>Terms of Service</Link>{' '}
              and{' '}
              <Link href="/privacy" className="ed-link" style={{ color: 'var(--text-muted)' }}>Privacy Policy</Link>.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[70vh] flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>Loading…</div>}>
      <LoginContent />
    </Suspense>
  )
}
