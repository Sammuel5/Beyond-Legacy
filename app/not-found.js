'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Terminal, MessageSquare, Send, Home, ArrowLeft,
} from 'lucide-react'

/* =========================================================================
   404 — "The page isn't in the ledger" + Lost & Found desk chat.
   Preserves the lost-signal dev chat behaviour in a warm editorial frame.
   ========================================================================= */

const SCRIPT = [
  "Uh… that's weird.",
  "I can't find the page you're looking for.",
  "I checked the usual places — main site, artists, music, the vault. Nothing.",
  "Either the link is broken, Sam moved something, or you wandered somewhere you shouldn't have.",
]

const QUICK_REPLIES = [
  { text: "Where am I?", reply: "You're in the void between routes. It's quiet back here. A little too quiet." },
  { text: "Take me home.", reply: "Smart move. Home button's right there — it'll drop you back on the main site." },
  { text: "Can you search for it?", reply: "I would, but I'm a terminal UI, not Google. Try the Music or Artists pages from home." },
  { text: "I'm lost.", reply: "Happens to the best of us. Just hit that home button and you'll be fine. It's on me." },
]

const CANNED_REPLIES = [
  "Haha. Very funny. You're still on the 404 page.",
  "Logging this. Sam's gonna hear about it.",
  "You can keep typing, but I'm still just gonna tell you to go home.",
  "Beep boop. Page not found. Human not found either, apparently.",
  "Alright, alright. Take the home button — the oxblood one below.",
]

export default function NotFound() {
  const router = useRouter()
  const [messages, setMessages] = useState([])
  const [typing, setTyping] = useState(false)
  const [stage, setStage] = useState(0) // 0: booting, 1: intro, 2: quick replies, 3: free chat
  const [availableReplies, setAvailableReplies] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [booted, setBooted] = useState(false)
  const [path, setPath] = useState('')

  useEffect(() => {
    if (typeof window !== 'undefined') setPath(window.location.pathname)
  }, [])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    const el = document.getElementById('notfound-chat-scroll')
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, typing])

  // Boot sequence
  useEffect(() => {
    let cancelled = false
    const bootLines = [
      { delay: 150, text: '> routing request…', cls: 'dim' },
      { delay: 450, text: '> err: NO_ROUTE_MATCH (404)', cls: 'warn' },
      { delay: 850, text: '> opening emergency channel to dev…', cls: 'dim' },
      { delay: 1350, text: '> secure line established', cls: 'accent' },
    ]
    bootLines.forEach((b, i) => {
      setTimeout(() => {
        if (cancelled) return
        setMessages(m => [...m, { who: 'system', text: b.text, tone: b.cls }])
        if (i === bootLines.length - 1) {
          setTimeout(() => {
            if (cancelled) return
            setBooted(true)
            runScript()
          }, 300)
        }
      }, b.delay)
    })
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const addDev = (text, opts = {}) => new Promise(resolve => {
    setTyping(true)
    const t = Math.min(1800, 400 + text.length * 22)
    setTimeout(() => {
      setTyping(false)
      setMessages(m => [...m, { who: 'dev', text, ...opts }])
      resolve()
    }, t)
  })

  const runScript = async () => {
    if (path) {
      await addDev(`Requested path: ${path}`, { mono: true, dim: true })
      await new Promise(r => setTimeout(r, 350))
    }
    for (const line of SCRIPT) {
      await addDev(line)
      await new Promise(r => setTimeout(r, 300))
    }
    setAvailableReplies(QUICK_REPLIES)
    setStage(2)
  }

  const handleQuickReply = async (r) => {
    setMessages(m => [...m, { who: 'user', text: r.text }])
    setAvailableReplies([])
    await new Promise(r => setTimeout(r, 250))
    await addDev(r.reply)
    await new Promise(r => setTimeout(r, 400))
    setStage(3)
  }

  const handleSend = async (e) => {
    e.preventDefault()
    const text = inputValue.trim()
    if (!text) return
    setMessages(m => [...m, { who: 'user', text }])
    setInputValue('')
    setAvailableReplies([])
    await new Promise(r => setTimeout(r, 250))
    const reply = CANNED_REPLIES[Math.floor(Math.random() * CANNED_REPLIES.length)]
    await addDev(reply)
    setStage(3)
  }

  const goHome = () => router.push('/')
  const goBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) router.back()
    else router.push('/')
  }

  const toneClass = {
    dim: 'text-[var(--text-dim)]',
    warn: 'text-[#B4533F] dark:text-[#E8927C]',
    accent: 'text-[var(--gold)] font-semibold',
  }

  return (
    <div className="w-full" style={{ background: 'var(--bg)' }}>
      <section className="shell section-pad">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Editorial column */}
          <div className="lg:col-span-5 lg:sticky lg:top-32">
            <p className="kicker mb-3">A missing page</p>
            <p
              className="font-display font-semibold leading-[0.82] tracking-[-0.04em] select-none"
              style={{ color: 'var(--gold)', fontSize: 'clamp(6.5rem, 19vw, 12.5rem)' }}
              aria-hidden="true"
            >
              404
            </p>
            <h1 className="font-display text-3xl sm:text-4xl md:text-[2.9rem] font-medium leading-[1.08] mt-4 mb-4" style={{ color: 'var(--text)' }}>
              This page isn&rsquo;t in the ledger.
            </h1>
            <p className="text-[15px] leading-relaxed max-w-md" style={{ color: 'var(--text-muted)' }}>
              The link may be old, mistyped, or moved. Our developer is on the line if you want to ask around — or head straight back to familiar ground.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <button onClick={goHome} className="btn-gold">
                <Home size={16} /> Take me home
              </button>
              <button onClick={goBack} className="btn-outline">
                <ArrowLeft size={16} /> Go back
              </button>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm" style={{ color: 'var(--text-muted)' }}>
              <Link href="/artists" className="ed-link">Browse artists</Link>
              <Link href="/music" className="ed-link">Hear the music</Link>
              <Link href="/faq" className="ed-link">Read the FAQ</Link>
            </div>
          </div>

          {/* Lost & found desk (dev chat) */}
          <div className="lg:col-span-7 w-full">
            <div
              className="surface-card overflow-hidden"
              style={{ borderRadius: 4 }}
            >
              {/* Desk header */}
              <div
                className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3"
                style={{ background: 'var(--bg-elev)', borderBottom: '1px solid var(--border)' }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: 'var(--gold)', color: 'var(--on-accent)' }}
                  >
                    <Terminal size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[15px] leading-tight truncate" style={{ color: 'var(--text)' }}>
                      Lost &amp; Found desk
                    </p>
                    <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                      Sam, developer — usually replies in a moment
                    </p>
                  </div>
                </div>
                <span
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full flex-shrink-0"
                  style={{ background: 'var(--gold-dim)', color: 'var(--gold)' }}
                >
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--gold)' }} />
                  On the line
                </span>
              </div>

              {/* Chat scroll area */}
              <div
                id="notfound-chat-scroll"
                className="px-4 sm:px-6 py-5 overflow-y-auto"
                style={{
                  background: 'var(--bg-card)',
                  maxHeight: '58vh',
                  minHeight: 300,
                  scrollbarWidth: 'thin',
                }}
              >
                <div className="space-y-3.5">
                  {messages.map((m, i) => {
                    if (m.who === 'system') {
                      return (
                        <div key={i} className={`font-mono text-[11px] sm:text-xs ${toneClass[m.tone] || 'text-[var(--text-muted)]'}`}>
                          {m.text}
                        </div>
                      )
                    }
                    if (m.who === 'dev') {
                      return (
                        <div key={i} className="flex items-start gap-2.5">
                          <div
                            className="w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center mt-5"
                            style={{ background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--border)' }}
                          >
                            <Terminal size={13} />
                          </div>
                          <div className="max-w-[85%] sm:max-w-[78%]">
                            <div className="text-xs font-medium mb-1" style={{ color: 'var(--gold)' }}>
                              Sam
                            </div>
                            <div
                              className="px-3.5 py-2.5 rounded-[4px] rounded-tl-none text-[14px] leading-relaxed"
                              style={{ background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)' }}
                            >
                              {m.mono ? (
                                <span className="font-mono text-xs break-all" style={{ color: m.dim ? 'var(--text-muted)' : 'var(--text)' }}>{m.text}</span>
                              ) : m.text}
                            </div>
                          </div>
                        </div>
                      )
                    }
                    return (
                      <div key={i} className="flex items-start gap-2.5 justify-end">
                        <div className="max-w-[85%] sm:max-w-[78%]">
                          <div className="text-xs font-medium mb-1 text-right" style={{ color: 'var(--text-muted)' }}>
                            You
                          </div>
                          <div
                            className="px-3.5 py-2.5 rounded-[4px] rounded-tr-none text-[14px] leading-relaxed"
                            style={{ background: 'var(--gold)', color: 'var(--on-accent)' }}
                          >
                            {m.text}
                          </div>
                        </div>
                        <div
                          className="w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center mt-5"
                          style={{ background: 'var(--bg-elev)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
                        >
                          <MessageSquare size={13} />
                        </div>
                      </div>
                    )
                  })}

                  {typing && (
                    <div className="flex items-start gap-2.5">
                      <div
                        className="w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center mt-5"
                        style={{ background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--border)' }}
                      >
                        <Terminal size={13} />
                      </div>
                      <div
                        className="px-3.5 py-3 rounded-[4px] rounded-tl-none"
                        style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}
                      >
                        <span className="inline-flex gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ background: 'var(--gold)' }} />
                          <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ background: 'var(--gold)', animationDelay: '150ms' }} />
                          <span className="w-1.5 h-1.5 rounded-full bounce-dot" style={{ background: 'var(--gold)', animationDelay: '300ms' }} />
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick replies */}
                {booted && stage === 2 && availableReplies.length > 0 && !typing && (
                  <div className="mt-5 flex flex-wrap gap-2 justify-end">
                    {availableReplies.map((r, i) => (
                      <button key={i}
                        onClick={() => handleQuickReply(r)}
                        className="px-3.5 py-1.5 text-[13px] rounded-full transition-colors hover:!bg-[var(--gold)] hover:!text-[var(--on-accent)]"
                        style={{ background: 'transparent', color: 'var(--gold)', border: '1px solid var(--gold)' }}>
                        {r.text}
                      </button>
                    ))}
                  </div>
                )}

                {/* Free input */}
                {booted && stage === 3 && !typing && (
                  <form onSubmit={handleSend} className="mt-5 flex gap-2">
                    <input
                      type="text"
                      value={inputValue}
                      onChange={e => setInputValue(e.target.value)}
                      placeholder="Say something…"
                      aria-label="Message the developer"
                      className="form-input !rounded-full !py-2.5 !min-h-[44px] flex-1"
                      autoFocus
                    />
                    <button type="submit"
                      aria-label="Send message"
                      className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 transition-transform hover:scale-105 active:scale-95"
                      style={{ background: 'var(--gold)', color: 'var(--on-accent)' }}>
                      <Send size={16} className="ml-0.5" />
                    </button>
                  </form>
                )}
              </div>

              {/* Footer strip */}
              <div
                className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 text-xs"
                style={{ background: 'var(--bg-elev)', borderTop: '1px solid var(--border)', color: 'var(--text-dim)' }}
              >
                <span>BEYOND LEGACY · Lost &amp; Found</span>
                <span className="font-script text-[13px]" style={{ color: 'var(--text-muted)' }}>Every wrong turn leads somewhere.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        #notfound-chat-scroll::-webkit-scrollbar { width: 6px; }
        #notfound-chat-scroll::-webkit-scrollbar-track { background: transparent; }
        #notfound-chat-scroll::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 3px; }
        .bounce-dot {
          animation: bounce 1s infinite;
        }
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-4px); opacity: 1; }
        }
      `}</style>
    </div>
  )
}
