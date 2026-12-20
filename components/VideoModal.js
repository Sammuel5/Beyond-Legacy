'use client'
import { useState, useEffect, useRef } from 'react'
import { Gift as GiftIcon, X } from 'lucide-react'
import GiftDonation from './GiftDonation'

function getYouTubeId(url) {
  if (!url) return null
  const patterns = [/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/]
  for (const p of patterns) { const m = url.match(p); if (m) return m[1] }
  return null
}
function getTikTokId(url) {
  if (!url) return null
  const patterns = [/tiktok\.com\/@[\w.]+\/video\/(\d+)/, /tiktok\.com\/t\/(\w+)/, /vm\.tiktok\.com\/(\w+)/]
  for (const p of patterns) { const m = url.match(p); if (m) return m[1] }
  return null
}
function isDirectVideo(url) {
  if (!url) return false
  return /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(url) || url.startsWith('/uploads/videos/')
}

export default function VideoModal({ artist, onClose }) {
  const videoRef = useRef(null)
  const iframeRef = useRef(null)
  const [videoEnded, setVideoEnded] = useState(false)
  const [showGifts, setShowGifts] = useState(false)

  const hasVideo = !!(artist && artist.videoUrl && artist.videoUrl.trim())
  const ytId = hasVideo ? getYouTubeId(artist.videoUrl) : null
  const ttId = hasVideo ? getTikTokId(artist.videoUrl) : null
  const directVideo = hasVideo ? isDirectVideo(artist.videoUrl) : false
  const externalVideo = hasVideo && !ytId && !ttId && !directVideo
  const videoType = ytId ? 'youtube' : ttId ? 'tiktok' : directVideo ? 'direct' : externalVideo ? 'external' : 'none'

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    // Scroll to top of screen so modal is visible on mobile
    window.scrollTo(0, 0)
    const esc = e => { if (e.key === 'Escape') handleClose() }
    window.addEventListener('keydown', esc)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', esc)
    }
  }, [])

  useEffect(() => {
    if (videoRef.current && directVideo) {
      videoRef.current.muted = false
      videoRef.current.play()
        .then(() => {})
        .catch(() => {
          if (videoRef.current) { videoRef.current.muted = true; videoRef.current.play().catch(() => {}) }
        })
    }
  }, [directVideo])

  const handleClose = () => {
    if (videoRef.current) videoRef.current.pause()
    if (iframeRef.current) iframeRef.current.src = ''
    onClose()
  }

  if (!artist) return null

  return (
    <div
      className="theme-deep fixed inset-0 z-[60] flex items-start sm:items-center justify-center overflow-y-auto p-2 sm:p-4 backdrop-blur-sm safe-pt"
      onClick={e => { if (e.target === e.currentTarget) handleClose() }}
      style={{ background: 'var(--overlay)', WebkitOverflowScrolling: 'touch' }}
    >
      <div
        className="relative w-full max-w-xl sm:max-w-2xl my-auto mt-2 sm:mt-0 mb-[max(0.5rem,env(safe-area-inset-bottom))] overflow-hidden"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 4,
          boxShadow: '0 34px 90px rgba(0,0,0,0.62)',
          color: 'var(--text)',
        }}
      >
        {/* Keep the media unobstructed: close is the only control over the video. */}
        <div className="absolute top-2 right-2 z-20">
          <button
            onClick={handleClose}
            className="rounded-full p-2 active:scale-90 transition-colors"
            style={{
              color: '#F2EFE6',
              background: 'rgba(14,10,8,0.72)',
              border: '1px solid rgba(244,235,220,0.28)',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
            }}
            aria-label="Close"
          >
            <X size={19} />
          </button>
        </div>

        {!showGifts ? (
          <div style={{ background: '#0E0A08' }}>
            {videoType === 'youtube' ? (
              <div className="relative w-full aspect-video" style={{ background: '#0E0A08' }}>
                <iframe ref={iframeRef}
                  src={`https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                  title={artist.name} className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen playsInline />
              </div>
            ) : videoType === 'tiktok' ? (
              <div className="relative w-full flex items-center justify-center py-2 sm:py-4 overflow-hidden" style={{ background: '#0E0A08' }}>
                <iframe ref={iframeRef} src={`https://www.tiktok.com/embed/v2/${ttId}`}
                  title={artist.name}
                  className="w-[280px] sm:w-[340px] h-[490px] sm:h-[600px] max-w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen />
              </div>
            ) : videoType === 'direct' ? (
              <div className="relative w-full flex items-center justify-center" style={{ background: '#0E0A08' }}>
                <video ref={videoRef} src={artist.videoUrl}
                  className="max-h-[50vh] sm:max-h-[70vh] w-full sm:w-auto max-w-full"
                  controls playsInline controlsList="nodownload noplaybackrate"
                  disablePictureInPicture
                  poster={artist.image}
                  onEnded={() => setVideoEnded(true)} />
              </div>
            ) : videoType === 'external' ? (
              <div className="relative w-full aspect-video flex flex-col items-center justify-center p-6 text-center overflow-hidden" style={{ background: '#0E0A08' }}>
                {artist.image && <img src={artist.image} alt="" className="mono-art absolute inset-0 w-full h-full object-cover opacity-40" />}
                <div className="relative z-10">
                  <p className="text-sm mb-3" style={{ color: 'rgba(244,235,220,0.82)', fontFamily: 'var(--font-script)', fontStyle: 'italic' }}>External video</p>
                  <a href={artist.videoUrl} target="_blank" rel="noopener noreferrer" className="btn-gold inline-flex">
                    ▶ Watch Video
                  </a>
                </div>
              </div>
            ) : (
              <div className="relative w-full flex items-center justify-center" style={{ background: '#0E0A08' }}>
                {artist.image ? (
                  <img src={artist.image} alt={artist.name} className="mono-art w-full max-h-[50vh] sm:max-h-[70vh] object-contain" />
                ) : (
                  <div className="w-full aspect-[3/4] flex items-center justify-center font-display text-4xl sm:text-5xl" style={{ color: 'rgba(244,235,220,0.25)' }}>{artist.name?.[0]}</div>
                )}
                <div
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 text-[11px] sm:text-xs whitespace-nowrap"
                  style={{
                    background: 'rgba(14,10,8,0.78)',
                    border: '1px solid rgba(244,235,220,0.18)',
                    color: 'rgba(244,235,220,0.75)',
                    fontFamily: 'var(--font-script)',
                    fontStyle: 'italic',
                    borderRadius: 2,
                  }}
                >
                  No opening video set
                </div>
              </div>
            )}

            {videoEnded && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6"
                style={{ background: 'rgba(10,7,5,0.92)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }}
              >
                <p className="kicker !text-[15px]">A note from the artist</p>
                <h3 className="font-display font-medium text-2xl sm:text-[2rem] text-center leading-tight" style={{ color: 'var(--text)' }}>
                  Support {artist.name}
                </h3>
                <p className="text-center max-w-md text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  Send a gift to show support, or exit to continue browsing.
                </p>
                <div className="flex flex-col w-full max-w-xs gap-3 mt-1">
                  <button onClick={() => setShowGifts(true)} className="btn-gold w-full !py-3.5">
                    <GiftIcon size={17} strokeWidth={1.8} /> Send a Gift
                  </button>
                  <button onClick={handleClose} className="btn-outline w-full !py-3.5">Exit</button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="max-h-[80vh] sm:max-h-[85vh] overflow-y-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
            <GiftDonation artist={artist} onBack={() => setShowGifts(false)} onClose={handleClose} />
          </div>
        )}

        {!showGifts && (
          <div className="p-5 sm:p-6" style={{ background: 'var(--bg-card)', borderTop: '1px solid var(--border)' }}>
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h3 className="font-display font-medium text-xl sm:text-[1.7rem] leading-tight break-words tracking-[-0.02em]" style={{ color: 'var(--text)' }}>{artist.name}</h3>
                {artist.title && (
                  <p className="font-script text-[15px] sm:text-base mt-1 break-words" style={{ color: 'var(--gold)' }}>{artist.title}</p>
                )}
                {artist.bio && (
                  <p className="text-xs sm:text-sm mt-2.5 line-clamp-4 leading-relaxed" style={{ color: 'var(--text-muted)' }}>{artist.bio}</p>
                )}
              </div>
              <button
                onClick={() => setShowGifts(true)}
                className="btn-gold w-full sm:w-auto flex-shrink-0 !min-h-[44px] !px-4 !py-2.5 text-[13px]"
              >
                <GiftIcon size={16} strokeWidth={1.8} />
                <span>Send a Gift</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
