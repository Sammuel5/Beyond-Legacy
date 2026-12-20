'use client'
import { useEffect, useRef, useState } from 'react'
import { X, Volume2, VolumeX, FileText, Printer, CheckCircle2 } from 'lucide-react'
import { GIFT_TYPES } from '@/lib/paymongo-config'

/**
 * ThankYouModal — FULL-SCREEN cinematic popup shown after a successful gift.
 *
 * The thank-you VIDEO fills the entire viewport edge-to-edge (like a movie
 * trailer), audio plays on arrival (mute toggle available), and the
 * "Continue to Site" button sits at the bottom. If every candidate video
 * fails to load, a cinematic monochrome typographic "Thank You" card fills the
 * screen instead (no mascot / no bunny).
 *
 * Props:
 *   open            : bool
 *   artist          : { name, isGroup, image? }  (null → brand-default)
 *   giftType        : legacy gift type or 'commissary'|'pto'|'home3'|'home5'
 *   tier            : 'high'|'mid'|'low'|'group'
 *   videoCandidates : ordered list of URLs to try (first that loads plays)
 *   preferVideo     : true = attempt video first; false = go straight to text card
 *   onClose         : () => void
 *   autoCloseMs     : ms before auto-close (default 25000 — longer so full videos can finish)
 */
export default function ThankYouModal({
  open,
  artist = null,
  giftType = 'gift',
  tier = 'low',
  amountPesos = 0,
  donationId = null,
  videoCandidates = [],
  preferVideo = false,
  onClose = () => {},
  autoCloseMs = 25000,
}) {
  const videoRef = useRef(null)
  const [muted, setMuted] = useState(false) // START WITH SOUND ON (user already clicked pay button = user gesture)
  const [videoEnded, setVideoEnded] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [videoIndex, setVideoIndex] = useState(0)
  const [videoReady, setVideoReady] = useState(false)
  const [videoError, setVideoError] = useState(false)
  const [needsTapForSound, setNeedsTapForSound] = useState(false)
  const [receipt, setReceipt] = useState(null)
  const [receiptLoading, setReceiptLoading] = useState(false)
  const [receiptError, setReceiptError] = useState('')
  const [showReceipt, setShowReceipt] = useState(false)
  const [fetchAttempted, setFetchAttempted] = useState(false)

  const activeVideoUrl = preferVideo && videoCandidates.length > 0 ? videoCandidates[videoIndex] : ''
  const allVideosFailed = preferVideo && videoIndex >= videoCandidates.length
  const mode = preferVideo && activeVideoUrl && !allVideosFailed ? 'video' : 'text'

  const tierLabel = {
    high:  '✦ Signature Supporter',
    mid:   '⭐ Star Fan',
    low:   '🎁 Gift Received',
    group: '🤍 Thank You',
  }[tier] || '🎁 Gift Received'
  const displayName = artist?.name || 'Beyond Legacy'
  const giftEmoji = GIFT_TYPES[giftType]?.emoji || '🎁'
  const giftLabel = GIFT_TYPES[giftType]?.label || 'Support Gift'

  // Reset state + kick off entrance animation each time the modal opens
  useEffect(() => {
    if (!open) {
      setMounted(false)
      setVideoEnded(false)
      setVideoError(false)
      setVideoReady(false)
      setVideoIndex(0)
      setMuted(false)
      setNeedsTapForSound(false)
      setReceipt(null)
      setReceiptError('')
      setShowReceipt(false)
      setFetchAttempted(false)
      return
    }
    setVideoError(false)
    setVideoReady(false)
    setVideoEnded(false)
    setVideoIndex(0)
    setMuted(false)
    setNeedsTapForSound(false)
    setReceipt(null)
    setReceiptError('')
    setShowReceipt(false)
    setFetchAttempted(false)
    const t = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(t)
  }, [open, videoCandidates, preferVideo])

  // Fetch official receipt data for this donation (short code, buyer, amount, PAID status).
  // Retries a few times because the PayMongo webhook may not have marked the
  // donation "completed" yet when the buyer lands back from checkout.
  const fetchReceipt = async () => {
    if (!donationId) return
    setReceiptLoading(true)
    setReceiptError('')
    try {
      let data = null
      for (let i = 0; i < 4; i++) {
        const r = await fetch(`/api/donations/receipt/${donationId}`, { cache: 'no-store' })
        if (!r.ok) throw new Error('Could not load receipt')
        data = await r.json()
        if (data.status === 'completed' || i === 3) break
        await new Promise(res => setTimeout(res, 2000))
      }
      setReceipt(data)
      setFetchAttempted(true)
    } catch (e) {
      setReceiptError(e.message || 'Could not load receipt')
      setFetchAttempted(true)
    } finally {
      setReceiptLoading(false)
    }
  }

  // Auto-fetch receipt data shortly after the modal opens (in background,
  // so the "View Receipt" button is ready when the buyer taps it).
  useEffect(() => {
    if (!open || !donationId || fetchAttempted || receipt) return
    const t = setTimeout(() => { fetchReceipt() }, 1200)
    return () => clearTimeout(t)
  }, [open, donationId, fetchAttempted, receipt]) // eslint-disable-line react-hooks/exhaustive-deps

  const openReceipt = () => {
    setShowReceipt(true)
    if (!receipt && !receiptLoading) fetchReceipt()
  }

  // A video failed → advance to next candidate. When we run out of candidates
  // (index >= length), mode flips to 'text' and the fallback card shows.
  const handleVideoError = () => {
    setVideoReady(false)
    setVideoIndex(i => {
      const next = i + 1
      if (next >= videoCandidates.length) setVideoError(true)
      return next
    })
  }

  // Safety net: if no video starts within 4s (network stall / all 404s),
  // give up and drop to the text card so fans never see a blank screen.
  useEffect(() => {
    if (!open || mode !== 'video') return
    const t = setTimeout(() => {
      if (!videoReady && !videoError) {
        setVideoIndex(videoCandidates.length)
        setVideoError(true)
      }
    }, 4000)
    return () => clearTimeout(t)
  }, [open, mode, videoReady, videoError, videoCandidates.length])

  // Auto-close after timeout (paused while the receipt is open so the buyer
  // has time to screenshot / print it for TikTok live verification)
  useEffect(() => {
    if (!open || !autoCloseMs || showReceipt) return
    const t = setTimeout(onClose, autoCloseMs)
    return () => clearTimeout(t)
  }, [open, onClose, autoCloseMs, showReceipt])

  // ESC to close + lock body scroll while open
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  // Try to unmute on ANY click/tap inside the modal if browser blocked autoplay-with-sound.
  const handleModalInteraction = () => {
    if (needsTapForSound && videoRef.current) {
      videoRef.current.muted = false
      videoRef.current.play().catch(() => {})
      setMuted(false)
      setNeedsTapForSound(false)
    }
  }

  // Autoplay video whenever active URL changes (e.g. after a fallback).
  // Tries SOUND-ON first; if browser blocks, falls back to muted + "Tap for sound" hint.
  useEffect(() => {
    if (mode !== 'video' || !open || !activeVideoUrl) return
    const v = videoRef.current
    if (!v) return
    v.muted = muted
    v.currentTime = 0
    try { v.load() } catch (_) {}
    const tryPlay = () => {
      v.play().then(() => {
        setNeedsTapForSound(false)
      }).catch(() => {
        // Browser blocked autoplay with sound → retry muted, show tap-for-sound hint
        v.muted = true
        setMuted(true)
        v.play().catch(() => {})
        setNeedsTapForSound(true)
      })
    }
    tryPlay()
  }, [mode, open, activeVideoUrl]) // eslint-disable-line react-hooks/exhaustive-deps

  const toggleMute = () => {
    setMuted(m => {
      const nm = !m
      if (videoRef.current) {
        videoRef.current.muted = nm
        if (!nm) videoRef.current.play().catch(() => {})
      }
      setNeedsTapForSound(false)
      return nm
    })
  }

  if (!open) return null

  return (
    <div
      className="theme-deep fixed inset-0 z-[9999] flex items-center justify-center"
      style={{
        background: '#0E0A08',
        opacity: mounted ? 1 : 0,
        transition: 'opacity 0.4s ease',
      }}
      onClick={handleModalInteraction}
      role="dialog"
      aria-modal="true"
      aria-label={`Thank you from ${displayName}`}
    >
      {/* Edge-to-edge video OR full-bleed text card */}
      <div
        onClick={e => e.stopPropagation()}
        style={{ position: 'absolute', inset: 0 }}
      >
        {mode === 'video' ? (
          <FullBleedVideo
            key={activeVideoUrl}
            videoRef={videoRef}
            videoUrl={activeVideoUrl}
            muted={muted}
            onEnded={() => setVideoEnded(true)}
            onError={handleVideoError}
            onReady={() => setVideoReady(true)}
            mounted={mounted}
            videoReady={videoReady}
          />
        ) : (
          <FullBleedTextCard
            artist={artist}
            tierLabel={tierLabel}
            mounted={mounted}
          />
        )}
      </div>

      {/* Top gradient for close-button legibility */}
      <div aria-hidden="true" style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 'max(120px, 20vh)',
        background: 'linear-gradient(180deg, rgba(8,5,4,0.8) 0%, rgba(8,5,4,0) 100%)',
        pointerEvents: 'none',
      }} />
      {/* Bottom gradient for CTA legibility */}
      <div aria-hidden="true" style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 'max(220px, 35vh)',
        background: 'linear-gradient(0deg, rgba(8,5,4,0.94) 0%, rgba(8,5,4,0.58) 50%, rgba(8,5,4,0) 100%)',
        pointerEvents: 'none',
      }} />
      {/* Subtle warm brass vignette glow */}
      <div aria-hidden="true" style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse at 50% 40%, rgba(233,188,126,0.06) 0%, rgba(0,0,0,0) 60%)',
      }} />

      {/* Close button */}
      <button
        onClick={e => { e.stopPropagation(); onClose() }}
        aria-label="Close"
        style={{
          position: 'absolute',
          top: 'max(1rem, env(safe-area-inset-top))',
          right: 'max(1rem, env(safe-area-inset-right))',
          zIndex: 5,
          width: 48, height: 48, borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(20,14,11,0.62)',
          border: '1px solid rgba(244,235,220,0.34)',
          color: '#F7EEE0', cursor: 'pointer',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
          opacity: mounted ? 1 : 0, transition: 'opacity 0.4s ease 0.3s',
        }}
      >
        <X size={22} />
      </button>

      {/* Mute button — bottom-left (above CTA) */}
      {mode === 'video' && (
        <button
          onClick={e => { e.stopPropagation(); toggleMute() }}
          aria-label={muted ? 'Unmute' : 'Mute'}
          style={{
            position: 'absolute',
            bottom: 'max(9rem, calc(env(safe-area-inset-bottom) + 9rem))',
            left: 'max(1rem, env(safe-area-inset-left))',
            zIndex: 5,
            width: 48, height: 48, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(20,14,11,0.62)',
            border: '1px solid rgba(244,235,220,0.34)',
            color: '#F7EEE0', cursor: 'pointer',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
          }}
        >
          {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      )}

      {/* "Tap for sound" hint (only when autoplay-with-sound was blocked) */}
      {mode === 'video' && needsTapForSound && (
        <div
          onClick={e => { e.stopPropagation(); toggleMute() }}
          style={{
            position: 'absolute',
            bottom: 'max(9rem, calc(env(safe-area-inset-bottom) + 9rem))',
            left: 'max(4.5rem, calc(env(safe-area-inset-left) + 4.5rem))',
            zIndex: 5,
            padding: '0.55rem 1rem',
            borderRadius: 999,
            background: 'rgba(20,14,11,0.58)',
            border: '1px solid rgba(233,188,126,0.55)',
            color: '#F7EEE0',
            fontFamily: 'var(--font-sans), sans-serif',
            fontSize: 13, fontWeight: 500, letterSpacing: '0.01em', textTransform: 'none',
            cursor: 'pointer',
            animation: 'thankyou-pulse-hint 1.4s ease-in-out infinite',
            backdropFilter: 'blur(6px)',
          }}
        >
          🔊 Tap for sound
        </div>
      )}

      {/* Bottom CTA */}
      <div style={{
        position: 'absolute',
        bottom: 'max(2rem, env(safe-area-inset-bottom))',
        left: 0, right: 0, textAlign: 'center', zIndex: 3,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.9rem',
        padding: '0 1.5rem',
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(20px)',
        transition: 'opacity 0.6s ease 0.8s, transform 0.6s ease 0.8s',
      }}>
        {/* Tier label overlaid on VIDEO only (text card already has its own chip inside) */}
        {mode === 'video' && (
          <div style={{
            display: 'inline-block',
            padding: '0.4rem 1.1rem',
            border: '1px solid rgba(233,188,126,0.5)',
            background: 'rgba(14,10,8,0.55)',
            borderRadius: 2,
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            marginBottom: '0.25rem',
          }}>
            <div style={{
              fontFamily: 'var(--font-display), serif',
              fontStyle: 'italic',
              fontSize: 'clamp(13px, 2.6vw, 15px)', letterSpacing: '0.01em',
              color: '#E9BC7E', textTransform: 'none', fontWeight: 500,
            }}>
              {tierLabel}
            </div>
          </div>
        )}

        <div style={{
          fontFamily: 'var(--font-sans), sans-serif',
          fontSize: 'clamp(13px, 2.6vw, 16px)', color: 'rgba(247,238,224,0.9)',
          letterSpacing: '0.01em', textTransform: 'none', fontWeight: 500,
          textShadow: '0 2px 12px rgba(0,0,0,0.85)',
        }}>
          Your {giftEmoji} {giftLabel.toLowerCase()} has been sent.
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            onClick={e => { e.stopPropagation(); onClose() }}
            style={{
              background: '#D6A260',
              color: '#1A120D',
              fontFamily: 'var(--font-sans), sans-serif',
              fontWeight: 600,
              letterSpacing: '0.01em', textTransform: 'none',
              border: '1px solid #D6A260', cursor: 'pointer',
              padding: '1rem 2.4rem',
              minHeight: 52,
              fontSize: 'clamp(13px, 2.8vw, 15px)',
              borderRadius: 2,
              boxShadow: '0 10px 34px rgba(0,0,0,0.45)',
            }}
          >
            Continue to Site
          </button>
          {donationId && (
            <button
              onClick={e => { e.stopPropagation(); openReceipt() }}
              disabled={receiptLoading}
              style={{
                background: 'rgba(20,14,11,0.6)',
                color: '#F7EEE0',
                fontFamily: 'var(--font-sans), sans-serif',
                fontWeight: 600,
                letterSpacing: '0.01em', textTransform: 'none',
                border: '1px solid rgba(244,235,220,0.42)', cursor: receiptLoading ? 'wait' : 'pointer',
                padding: '1rem 1.9rem',
                minHeight: 52,
                fontSize: 'clamp(13px, 2.8vw, 15px)',
                borderRadius: 2,
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                backdropFilter: 'blur(6px)',
                WebkitBackdropFilter: 'blur(6px)',
                opacity: receiptLoading ? 0.7 : 1,
              }}
            >
              <FileText size={16} />
              {receiptLoading ? 'Loading…' : 'View Official Receipt'}
            </button>
          )}
        </div>
        {donationId && receipt?.shortCode && (
          <div style={{
            fontSize: 'clamp(12px, 2.4vw, 14px)', color: 'rgba(247,238,224,0.9)',
            letterSpacing: '0.01em', textTransform: 'none', fontWeight: 600,
            textShadow: '0 2px 12px rgba(0,0,0,0.85)',
          }}>
            Order Code: <span style={{ color: '#E9BC7E', fontSize: '1.15em', letterSpacing: '0.08em' }}>{receipt.shortCode}</span>
            <span style={{ display: 'block', fontSize: '0.85em', color: 'rgba(247,238,224,0.58)', letterSpacing: '0', marginTop: '0.3rem', textTransform: 'none', fontWeight: 400 }}>
              Screenshot this code &amp; paste it in TikTok live chat for verification
            </span>
          </div>
        )}
      </div>

      {/* ================= OFFICIAL RECEIPT OVERLAY ================= */}
      {showReceipt && (
        <ReceiptOverlay
          receipt={receipt}
          loading={receiptLoading}
          error={receiptError}
          fallback={{ artistName: displayName, giftType, amountPesos }}
          onClose={() => setShowReceipt(false)}
          onRetry={fetchReceipt}
        />
      )}

      <style jsx global>{`
        @keyframes thankyou-video-in {
          0%   { opacity: 0; transform: scale(1.04); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes thankyou-card-in {
          0%   { opacity: 0; transform: scale(0.98); filter: blur(8px); }
          100% { opacity: 1; transform: scale(1);    filter: blur(0); }
        }
        @keyframes thankyou-ring {
          0%   { opacity: 0; transform: translate(-50%,-50%) scale(0.6); }
          100% { opacity: 1; transform: translate(-50%,-50%) scale(1); }
        }
        @keyframes thankyou-sparkle {
          0%,100% { opacity: 0; transform: scale(0.3); }
          50%     { opacity: 1; transform: scale(1.1); }
        }
        @keyframes thankyou-pulse {
          0%,100% { opacity: 0.55; transform: translate(-50%,-50%) scale(1); }
          50%     { opacity: 1;    transform: translate(-50%,-50%) scale(1.12); }
        }
        @keyframes thankyou-pulse-hint {
          0%,100% { box-shadow: 0 0 0 0 rgba(255,255,255,0.4); }
          50%     { box-shadow: 0 0 0 10px rgba(255,255,255,0); }
        }
        @keyframes thankyou-portrait-in {
          0%   { opacity: 0; transform: scale(0.5); }
          100% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  )
}

/* ========================== FULL-BLEED VIDEO ==========================
 * Fills the entire viewport edge-to-edge. Uses object-fit: cover so the video
 * bleeds to every edge like a movie trailer. Black is the base so any
 * letterboxing on unusual aspect ratios blends in.
 */
function FullBleedVideo({ videoRef, videoUrl, muted, onEnded, onError, onReady, mounted, videoReady }) {
  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: '#0E0A08',
      opacity: mounted && videoReady ? 1 : 0,
      animation: mounted && videoReady ? 'thankyou-video-in 0.8s ease forwards' : 'none',
    }}>
      <video
        ref={videoRef}
        src={videoUrl}
        autoPlay
        playsInline
        webkit-playsinline="true"
        x5-playsinline="true"
        muted={muted}
        onEnded={onEnded}
        onError={onError}
        onCanPlay={onReady}
        onLoadedData={onReady}
        preload="auto"
        style={{
          position: 'absolute', inset: 0,
          width: '100%', height: '100%',
          objectFit: 'cover',
          objectPosition: 'center center',
          display: 'block',
          background: '#0E0A08',
        }}
      />
    </div>
  )
}

/* ========================== FULL-BLEED TEXT CARD (fallback) ==========================
 * Cinematic monochrome typographic "Thank You" covering the entire screen. Used when
 * no MP4 has been uploaded for the tier yet, or when all video URLs fail.
 * Concentric white rings, sparkles, pulse glow, artist name in Cormorant italic.
 */
function useSparkles() {
  const [s] = useState(() => {
    const colors = ['#F4D3A2', '#E9BC7E', '#D6A260', '#8A6A44']
    const out = []
    for (let i = 0; i < 16; i++) {
      out.push({
        left: `${5 + Math.random() * 90}%`,
        top: `${5 + Math.random() * 90}%`,
        size: `${10 + Math.random() * 18}px`,
        dur: 1.4 + Math.random() * 2.0,
        delay: Math.random() * 2.5,
        color: colors[Math.floor(Math.random() * colors.length)],
      })
    }
    return out
  })
  return s
}

function FullBleedTextCard({ artist, tierLabel, mounted }) {
  const sparkles = useSparkles()
  const artistImage = artist?.image || ''
  const artistName = artist?.name || 'Beyond Legacy'

  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: 'radial-gradient(ellipse at 50% 42%, #2A1E16 0%, #17110E 55%, #0B0705 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: mounted ? 1 : 0,
      transition: 'opacity 0.6s ease 0.2s',
      overflow: 'hidden',
    }}>
      {/* Central warm brass glow */}
      <div aria-hidden="true" style={{
        position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)',
        width: '85%', height: '85%', borderRadius: '50%',
        background: 'radial-gradient(ellipse at center, rgba(233,188,126,0.14) 0%, rgba(233,188,126,0) 65%)',
        animation: 'thankyou-pulse 2.8s ease-in-out infinite',
      }} />

      {/* Concentric brass rings */}
      <div aria-hidden="true" style={{
        position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)',
        width: 'min(70vh, 85vw)', aspectRatio: '1', borderRadius: '50%',
        border: '1px solid rgba(233,188,126,0.20)',
        boxShadow: 'inset 0 0 60px rgba(233,188,126,0.04), 0 0 60px rgba(233,188,126,0.06)',
        animation: mounted ? 'thankyou-ring 3s ease-in-out 0.3s both' : 'none',
      }} />
      <div aria-hidden="true" style={{
        position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)',
        width: 'min(52vh, 66vw)', aspectRatio: '1', borderRadius: '50%',
        border: '1px solid rgba(233,188,126,0.32)',
        animation: mounted ? 'thankyou-ring 3s ease-in-out 0.6s both' : 'none',
      }} />

      {/* Sparkles */}
      {sparkles.map((s, i) => (
        <span key={i} aria-hidden="true" style={{
          position: 'absolute', left: s.left, top: s.top,
          fontSize: s.size, color: s.color,
          animation: `thankyou-sparkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
          textShadow: `0 0 14px ${s.color}`,
          zIndex: 2,
        }}>✦</span>
      ))}

      {/* Central text block */}
      <div style={{
        position: 'relative', zIndex: 3, textAlign: 'center',
        padding: '2rem',
        animation: mounted ? 'thankyou-card-in 1s cubic-bezier(0.22,1,0.36,1) 0.3s both' : 'none',
      }}>
        <img
          src="/beyond-legacy/logo-sm-white.webp"
          alt="Beyond Legacy"
          width="220"
          height="262"
          style={{
            height: 'clamp(56px, 11vh, 92px)', width: 'auto',
            margin: '0 auto 1.1rem', display: 'block', opacity: 0.95,
          }}
        />
        <div style={{
          fontFamily: 'var(--font-display), serif',
          fontSize: 'clamp(48px, 12.5vw, 112px)',
          fontWeight: 500, letterSpacing: '-0.025em',
          color: '#F7EEE0', textTransform: 'none', lineHeight: 0.95,
          textShadow: '0 14px 50px rgba(0,0,0,0.55)',
        }}>
          Thank You
        </div>

        <div style={{
          fontFamily: 'var(--font-script), serif',
          fontStyle: 'italic', fontWeight: 420,
          fontSize: 'clamp(34px, 7.6vw, 72px)', color: '#E9BC7E',
          marginTop: '0.55rem', lineHeight: 1.05,
        }}>
          from {artistName}
        </div>

        <div style={{
          marginTop: '1.75rem',
          display: 'inline-block',
          padding: '0.55rem 1.6rem',
          border: '1px solid rgba(233,188,126,0.45)',
          background: 'linear-gradient(135deg, rgba(233,188,126,0.16), rgba(233,188,126,0.04))',
          borderRadius: 2,
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
        }}>
          <div style={{
            fontFamily: 'var(--font-display), serif',
            fontStyle: 'italic', fontWeight: 500,
            fontSize: 'clamp(13px, 2.6vw, 16px)', letterSpacing: '0.01em',
            color: '#F4D3A2', textTransform: 'none',
          }}>
            {tierLabel}
          </div>
        </div>
      </div>

      {/* Artist portrait thumbnail (top-right, subtle) */}
      {artistImage && (
        <div style={{
          position: 'absolute',
          top: 'max(5rem, calc(env(safe-area-inset-top) + 5rem))',
          right: 'max(1.5rem, env(safe-area-inset-right))',
          zIndex: 4,
          width: 'clamp(64px, 12vw, 100px)', height: 'clamp(64px, 12vw, 100px)',
          borderRadius: '50%', overflow: 'hidden',
          border: '2px solid rgba(233,188,126,0.8)',
          boxShadow: '0 0 28px rgba(233,188,126,0.22)',
          opacity: mounted ? 1 : 0,
          animation: mounted ? 'thankyou-portrait-in 0.9s ease 1.4s forwards' : 'none',
          background: '#1A120D',
        }}>
          <img src={artistImage} alt={artistName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      )}
    </div>
  )
}

/* ========================== OFFICIAL RECEIPT OVERLAY ==========================
 * Full tax-invoice style receipt shown after a successful gift purchase.
 * The buyer screenshots it (or prints/saves as PDF) as proof of payment and
 * quotes the short Order Code (BL-XXXXXX) in TikTok live chat so the host
 * can verify the order in the admin Gifts table.
 * Print CSS isolates the invoice card so "Print / Save as PDF" produces a
 * clean one-page document.
 */
function formatReceiptDate(iso) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString('en-PH', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: 'numeric', minute: '2-digit',
    })
  } catch (_) { return '—' }
}

function formatReceiptAmount(pesos, currency) {
  const n = Number(pesos) || 0
  const sym = (currency || 'PHP').toUpperCase() === 'PHP' ? '₱' : (currency || 'PHP') + ' '
  return sym + n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatReceiptUSD(usd) {
  return '$' + Number(usd || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function paymentMethodLabel(receipt) {
  const provider = (receipt?.provider || '').toLowerCase()
  const method = (receipt?.paymentMethod || '').toLowerCase()
  const providerLabel = provider === 'cashapp'
    ? (method === 'instapay' ? 'GCash / InstaPay QR · Manual Verification' : 'Cash App · Manual Verification')
    : provider === 'paypal' ? 'PayPal' : 'PayMongo'
  if (!method || method === provider || method === 'instapay') return providerLabel
  const known = {
    gcash: 'GCash', paymaya: 'Maya', maya: 'Maya', card: 'Credit/Debit Card',
    grab_pay: 'GrabPay', shopee_pay: 'ShopeePay', qrph: 'QR Ph', instapay: 'GCash / InstaPay QR',
    billease: 'Billease', dob: 'Online Banking', dob_ubp: 'UnionBank Online',
    brankas_bdo: 'BDO Online', brankas_landbank: 'Landbank Online',
    brankas_metrobank: 'Metrobank Online', wallet: 'E-Wallet',
  }
  return `${providerLabel} — ${known[method] || method}`
}

export function ReceiptOverlay({ receipt, loading, error, fallback, onClose, onRetry, closeLabel = 'Back to Thank-You' }) {
  const isPaid = receipt?.status === 'completed'
  const giftLabel = GIFT_TYPES[receipt?.giftType || fallback?.giftType]?.label
    || (receipt?.giftType || fallback?.giftType || 'Support Gift')
  const giftEmoji = GIFT_TYPES[receipt?.giftType || fallback?.giftType]?.emoji || '🎁'
  const amount = receipt?.amount ?? fallback?.amountPesos ?? 0
  const currency = receipt?.currency || 'PHP'
  const displayAmount = receipt?.amountUsd != null
    ? `${formatReceiptUSD(receipt.amountUsd)} · ${formatReceiptAmount(amount, currency)}`
    : formatReceiptAmount(amount, currency)
  const orderCode = receipt?.shortCode || '—'
  const referenceNo = receipt?.referenceNo || receipt?.id || '—'
  const paidDate = receipt?.paidAt || receipt?.createdAt

  const row = (label, value, strong) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '0.45rem 0', borderBottom: '1px dashed #dcdcdc' }}>
      <span style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6B6B6B', fontWeight: 600, whiteSpace: 'nowrap' }}>{label}</span>
      <span style={{ fontSize: 13, color: '#1a1a1a', fontWeight: strong ? 700 : 500, textAlign: 'right', wordBreak: 'break-word' }}>{value || '—'}</span>
    </div>
  )

  return (
    <div
      onClick={e => e.stopPropagation()}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.82)',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        overflowY: 'auto', padding: '1.5rem 1rem 2.5rem',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
      }}
    >
      <div className="bl-receipt-print" style={{
        background: '#ffffff', color: '#1a1a1a',
        width: '100%', maxWidth: 560,
        boxShadow: '0 20px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.22)',
        position: 'relative',
      }}>
        {/* ---- Header band (black + white brand) ---- */}
        <div style={{ background: '#000000', padding: '1.4rem 1.75rem 1.2rem', textAlign: 'center', position: 'relative' }}>
          <img src="/beyond-legacy/logo-white.png" alt="Beyond Legacy"
            style={{ height: 76, width: 'auto', margin: '0 auto 0.6rem', display: 'block' }}
            onError={e => { e.currentTarget.style.display = 'none' }} />
          <div style={{ color: '#fff', fontSize: 13, letterSpacing: '0.45em', textTransform: 'uppercase', marginTop: '0.35rem', fontWeight: 600 }}>
            Official Receipt
          </div>
          <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: '0.4rem' }}>
            Proof of Gift / Support Payment
          </div>
          {/* PAID / PENDING stamp */}
          <div style={{
            position: 'absolute', top: '1.1rem', right: '1.1rem',
            border: `2.5px solid ${isPaid ? '#1f9d55' : '#d97706'}`,
            color: isPaid ? '#1f9d55' : '#d97706',
            fontFamily: 'var(--font-display), sans-serif',
            fontWeight: 800, fontSize: 15, letterSpacing: '0.25em',
            padding: '0.3rem 0.7rem', borderRadius: 4,
            transform: 'rotate(10deg)',
            textTransform: 'uppercase',
            background: 'rgba(255,255,255,0.92)',
          }}>
            {isPaid ? 'Paid' : 'Pending'}
          </div>
        </div>

        {/* ---- Body ---- */}
        <div style={{ padding: '1.4rem 1.75rem 1.75rem', position: 'relative' }}>
          {loading && !receipt ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 0', color: '#6B6B6B', fontSize: 13, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Loading receipt…
            </div>
          ) : error && !receipt ? (
            <div style={{ textAlign: 'center', padding: '2rem 0' }}>
              <p style={{ color: '#b91c1c', fontSize: 13, marginBottom: '1rem' }}>{error}</p>
              <button onClick={onRetry} style={{ background: '#000000', color: '#FFFFFF', border: 'none', padding: '0.6rem 1.4rem', fontSize: 12, letterSpacing: '0.15em', textTransform: 'uppercase', cursor: 'pointer', fontWeight: 700 }}>
                Try Again
              </button>
            </div>
          ) : (
            <>
              {/* Order code banner — the TikTok live verification code */}
              <div style={{ background: '#000000', border: '1px solid rgba(255,255,255,0.35)', padding: '0.9rem 1rem', textAlign: 'center', marginBottom: '1.1rem' }}>
                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10, letterSpacing: '0.3em', textTransform: 'uppercase', fontWeight: 600 }}>
                  Order Code — quote this in TikTok live chat
                </div>
                <div style={{ color: '#fff', fontFamily: 'monospace', fontSize: 30, fontWeight: 700, letterSpacing: '0.12em', marginTop: '0.25rem' }}>
                  {orderCode}
                </div>
                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10, marginTop: '0.3rem', fontFamily: 'monospace' }}>
                  Ref: {referenceNo}
                </div>
              </div>

              {row('Date', formatReceiptDate(paidDate))}
              {row('Buyer', receipt?.buyerName)}
              {row('Buyer Email', receipt?.buyerEmail)}
              {receipt?.productName
                ? row('TikTok Gift', receipt.productName, true)
                : row('Recipient Artist', receipt?.artistName || fallback?.artistName)}
              {row('Gift Type', `${giftEmoji} ${giftLabel}`)}
              {receipt?.message ? row('Message', `"${receipt.message}"`) : null}
              {row('Payment Method', paymentMethodLabel(receipt))}
              {receipt?.exchangeRate ? row('FX Rate', `$1 ≈ ₱${Number(receipt.exchangeRate).toFixed(4)}`) : null}
              {row('Status', isPaid ? 'PAID — Completed' : (receipt?.status || 'Processing'), true)}

              {/* Amount */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '0.9rem 0 0.2rem', marginTop: '0.6rem', borderTop: '2px solid #000000' }}>
                <span style={{ fontSize: 12, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#6B6B6B', fontWeight: 700 }}>Total Amount</span>
                <span style={{ fontSize: 26, fontWeight: 800, color: '#000000', textAlign: 'right' }}>{displayAmount}</span>
              </div>

              {/* Signature */}
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '2rem', marginTop: '2.2rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ borderBottom: '1px solid #1a1a1a', height: 28 }} />
                  <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6B6B6B', marginTop: '0.35rem' }}>Authorized Signature</div>
                  <div style={{ fontSize: 12, fontWeight: 700, marginTop: '0.15rem' }}>Beyond Legacy</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ borderBottom: '1px solid #1a1a1a', height: 28 }} />
                  <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6B6B6B', marginTop: '0.35rem' }}>Received By (Buyer)</div>
                  <div style={{ fontSize: 12, fontWeight: 500, marginTop: '0.15rem' }}>{receipt?.buyerName || '—'}</div>
                </div>
              </div>

              {/* Terms + footer */}
              <div style={{ marginTop: '1.6rem', paddingTop: '0.9rem', borderTop: '1px solid #dcdcdc', fontSize: 10.5, color: '#6B6B6B', lineHeight: 1.6 }}>
                <p style={{ margin: '0 0 0.4rem' }}>
                  <strong style={{ color: '#1a1a1a' }}>Terms:</strong> This is a computer-generated official receipt and does not require a
                  physical signature. Keep this receipt as proof of payment. For TikTok live verification, quote your Order Code
                  (BL-XXXXXX) in chat so our host can match it to your gift. Gift funds go to Beyond Legacy's designated
                  payment account and are distributed to artists. Refunds, if any, are handled per platform policy.
                </p>
                <p style={{ margin: 0, textAlign: 'center', letterSpacing: '0.08em' }}>
                  Beyond Legacy · Philippines · info@beyondlegacy.com · beyondlegacy.com
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ---- Overlay actions (hidden when printing) ---- */}
      <div className="bl-receipt-actions" style={{
        position: 'fixed', bottom: 'max(1rem, env(safe-area-inset-bottom))', left: 0, right: 0,
        display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap',
        padding: '0 1rem', zIndex: 30,
      }}>
        <button
          onClick={() => window.print()}
          style={{
            background: '#FFFFFF',
            color: '#000000', border: 'none', cursor: 'pointer',
            fontFamily: 'var(--font-display), sans-serif', fontWeight: 700,
            letterSpacing: '0.15em', textTransform: 'uppercase', fontSize: 13,
            padding: '0.85rem 1.8rem', borderRadius: 2, minHeight: 48,
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            boxShadow: '0 6px 24px rgba(255,255,255,0.15)',
          }}
        >
          <Printer size={16} /> Print / Save as PDF
        </button>
        <button
          onClick={onClose}
          style={{
            background: 'rgba(0,0,0,0.72)', color: '#FFFFFF',
            border: '1px solid rgba(255,255,255,0.45)', cursor: 'pointer',
            fontFamily: 'var(--font-display), sans-serif', fontWeight: 600,
            letterSpacing: '0.15em', textTransform: 'uppercase', fontSize: 13,
            padding: '0.85rem 1.8rem', borderRadius: 2, minHeight: 48,
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
          }}
        >
          <CheckCircle2 size={16} /> {closeLabel}
        </button>
      </div>

      <style jsx global>{`
        @media print {
          body * { visibility: hidden !important; }
          .bl-receipt-print, .bl-receipt-print * { visibility: visible !important; }
          .bl-receipt-print {
            position: absolute !important;
            top: 0 !important; left: 0 !important;
            width: 100% !important; max-width: 100% !important;
            box-shadow: none !important;
          }
          .bl-receipt-actions { display: none !important; }
        }
      `}</style>
    </div>
  )
}
