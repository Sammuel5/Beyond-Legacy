'use client'
import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { ChevronDown, Play, Pause, Volume2, VolumeX, Search, Mail, Lock } from 'lucide-react'
import VideoModal from '@/components/VideoModal'
import toast from 'react-hot-toast'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { useSession } from 'next-auth/react'
import { MobileSwipeRow, DesktopCarousel } from '@/components/TalentCarousel'
import SmartImage from '@/components/SmartImage'
import ThankYouModal from '@/components/ThankYouModal'
import { heroVideoUrl, thankYouVideoCandidates } from '@/lib/covers'

// HERO VIDEOS — served from Cloudinary (auto-compressed H.264 ~5-15MB) when
// CLOUDINARY is configured; falls back to local /uploads/videos/ otherwise.
// Upload these in Cloudinary Media Library → dle/videos/ with these exact
// filenames (no extension in public_id):
//   - home-montage         (desktop)
//   - home-montage-mobile  (phone/tablet)
const DESKTOP_VIDEO = heroVideoUrl('home-montage.mp4', { width: 1280, bitrateKbps: 1500 })
const MOBILE_VIDEO  = heroVideoUrl('home-montage-mobile.mp4', { width: 720, bitrateKbps: 800 })

/*
 * HeroBackgroundVideo
 * Full-bleed house film: two <video> elements, CSS decides which one is
 * visible (desktop lg+ / mobile <lg) so only the matching file downloads.
 * If the file is missing, the poster stays visible.
 */
function HeroBackgroundVideo() {
  const desktopVideoRef = useRef(null)
  const mobileVideoRef = useRef(null)
  const [videoReady, setVideoReady] = useState(true)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isMuted, setIsMuted] = useState(true)

  useEffect(() => {
    const isMobileView = window.matchMedia('(max-width: 1023px)').matches
    const v = isMobileView ? mobileVideoRef.current : desktopVideoRef.current
    if (!v) return
    v.preload = isMobileView ? 'metadata' : 'auto'
    const tryPlay = () => { v.play().catch(() => {}) }
    const t = setTimeout(tryPlay, 0)
    return () => clearTimeout(t)
  }, [])

  const activeVideo = () => {
    const isMobileView = window.matchMedia('(max-width: 1023px)').matches
    return isMobileView ? mobileVideoRef.current : desktopVideoRef.current
  }

  const togglePlay = () => {
    const v = activeVideo()
    if (!v) return
    if (v.paused) { v.play(); setIsPlaying(true) }
    else { v.pause(); setIsPlaying(false) }
  }

  const toggleMute = () => {
    const nextMuted = !isMuted
    ;[desktopVideoRef.current, mobileVideoRef.current].forEach(v => { if (v) v.muted = nextMuted })
    setIsMuted(nextMuted)
  }

  if (!videoReady) return null

  return (
    <>
      {/* DESKTOP video (lg: 1024px and up) */}
      <video
        ref={desktopVideoRef}
        className="hidden lg:block absolute inset-0 w-full h-full object-cover"
        src={DESKTOP_VIDEO}
        poster="/uploads/images/home/video-poster.webp"
        preload="auto"
        autoPlay
        muted
        loop
        playsInline
        webkit-playsinline="true"
        x5-playsinline="true"
        controlsList="nodownload nofullscreen noremoteplayback"
        disablePictureInPicture
        onError={() => setVideoReady(false)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {/* MOBILE video (below 1024px) */}
      <video
        ref={mobileVideoRef}
        className="block lg:hidden absolute inset-0 w-full h-full object-cover"
        media="(max-width: 1023px)"
        src={MOBILE_VIDEO}
        poster="/uploads/images/home/video-poster.webp"
        preload="metadata"
        autoPlay
        muted
        loop
        playsInline
        webkit-playsinline="true"
        x5-playsinline="true"
        controlsList="nodownload nofullscreen noremoteplayback"
        disablePictureInPicture
        onError={() => setVideoReady(false)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {/* Playback controls */}
      <div className="absolute top-4 right-4 z-30 flex gap-2">
        <button
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
          className="w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors"
          style={{ background: 'rgba(18, 12, 9, 0.55)', color: '#F8F0E1', border: '1px solid rgba(248,240,225,0.22)' }}
        >
          {isPlaying ? <Pause size={15} /> : <Play size={15} />}
        </button>
        <button
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          className="w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors"
          style={{ background: 'rgba(18, 12, 9, 0.55)', color: '#F8F0E1', border: '1px solid rgba(248,240,225,0.22)' }}
        >
          {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>
      </div>
    </>
  )
}

/*
 * TalentCard — editorial "sleeve" card shared with the /artists page:
 * arched full-colour portrait on a hairline frame, serif name + role below.
 */
function TalentCard({ artist, onClick, featured }) {
  const handleKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onClick?.()
    }
  }
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={handleKey}
      className="group cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-gold/60 rounded-b-[4px]"
      style={{ minWidth: 0 }}
    >
      <div
        className="relative overflow-hidden arch-top transition-shadow duration-300"
        style={{ aspectRatio: '3/4', background: 'var(--bg-elev)', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}
      >
        <SmartImage
          src={artist.image}
          alt={artist.name || ''}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
          width={400}
          height={533}
        />
        {/* Soft veil on hover + play chip */}
        <div
          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: 'linear-gradient(to top, rgba(20,13,10,0.55) 0%, rgba(20,13,10,0) 48%)' }}
        />
        <span
          className="absolute bottom-3 right-3 w-9 h-9 rounded-full flex items-center justify-center opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
          style={{ background: 'var(--gold)', color: 'var(--on-accent)' }}
          aria-hidden="true"
        >
          <Play size={14} fill="currentColor" />
        </span>
      </div>
      <div className="pt-3 px-0.5">
        <h3
          className="font-display leading-[1.12] break-words"
          style={{
            color: 'var(--text)',
            fontSize: featured ? 'clamp(1.25rem, 2.2vw, 1.65rem)' : 'clamp(1.05rem, 1.6vw, 1.22rem)',
          }}
        >
          {artist.name}
        </h3>
        {artist.title && (
          <p className="text-[12.5px] mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
            {artist.title}
          </p>
        )}
        {artist.isGroup && (
          <p className="font-script text-[13px] mt-0.5" style={{ color: 'var(--gold)' }}>Group</p>
        )}
      </div>
    </div>
  )
}

function HomeContent() {
  const { data: session, status: sessionStatus } = useSession()
  const [artists, setArtists] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [homeQuery, setHomeQuery] = useState('')
  const [homeFilter, setHomeFilter] = useState('all')
  // Thank-you popup state after successful payment
  const [thankYou, setThankYou] = useState(null)  // { artist, giftType, tier, videoCandidates, preferVideo }
  const searchParams = useSearchParams()
  const isSignedIn = sessionStatus === 'authenticated' && !!session?.user

  useEffect(() => {
    // Browser-cache the artist list — served from CDN in ~50ms for repeat visits
    // and new devices after the first global cache fill.
    fetch('/api/artists', { cache: 'force-cache' }).then(r => r.json()).then(data => {
      setArtists(Array.isArray(data) ? data : [])
      setLoading(false)
    }).catch(() => setLoading(false))

    // Support both ?gift=success (new homepage redirect) and ?donation=success (legacy)
    const giftResult = searchParams?.get('gift')
    const donationResult = searchParams?.get('donation')
    const refId = searchParams?.get('ref')
    const result = giftResult || donationResult

    const cleanupUrl = () => {
      if (typeof window !== 'undefined' && window.history.replaceState) {
        const url = new URL(window.location.href)
        url.searchParams.delete('gift')
        url.searchParams.delete('donation')
        url.searchParams.delete('ref')
        url.searchParams.delete('artist')
        url.searchParams.delete('artistId')
        url.searchParams.delete('productId')
        url.searchParams.delete('product')
        window.history.replaceState({}, '', url.pathname + url.search + window.location.hash)
      }
    }

    if (result === 'success') {
      // Determine which artist/group this gift was for, then pick the thank-you
      // content based on WHO (group vs solo) and HOW MUCH (high/mid/low tier).
      const artistIdQ = searchParams?.get('artistId')
      const artistNameQ = searchParams?.get('artist') || ''
      const giftTypeQ = searchParams?.get('giftType') || 'gift'
      const amountStr = searchParams?.get('amount') || ''
      const amountPesos = parseFloat(amountStr) || 0

      // If we have an artistId but artists haven't loaded yet, DO NOT open the
      // modal yet — we'd incorrectly treat a GROUP as a SOLO artist (because
      // the fallback object defaults to isGroup:false), causing tier-high/mid/low
      // videos to play instead of the group video. Bail out; the effect will
      // re-fire when `artists` finishes loading (artists is in the dep array).
      const artistsLoaded = artists.length > 0 || loading === false
      if (artistIdQ && !artistsLoaded && loading) {
        return
      }

      const matched = artistIdQ
        ? artists.find(a => String(a._id) === artistIdQ)
        : (artistNameQ ? artists.find(a => a.name === artistNameQ) : null)
      const artistForModal = matched
        ? { _id: matched._id, name: matched.name, isGroup: !!matched.isGroup, image: matched.image || '' }
        : artistNameQ
          ? { name: artistNameQ, isGroup: false, image: '' }
          : null

      // Pick video candidates + preferred mode using the tiered helper
      const { mode: prefMode, candidates: videoCandidates, tier } = thankYouVideoCandidates(artistForModal, amountPesos)

      // Debug log (helps troubleshoot "why didn't my video play")
      if (typeof window !== 'undefined') {
        console.log('[ThankYou] opening modal:', {
          artist: artistForModal?.name,
          isGroup: artistForModal?.isGroup,
          tier,
          amountPesos,
          candidates: videoCandidates,
          artistsLoaded,
        })
      }

      setThankYou({
        artist: artistForModal,
        giftType: ['food','clothes','gift','money','commissary','pto','home3','home5'].includes(giftTypeQ) ? giftTypeQ : 'gift',
        tier,
        amountPesos,
        donationId: refId && refId.match(/^[0-9a-fA-F]{24}$/) ? refId : null,
        videoCandidates: videoCandidates || [],
        preferVideo: prefMode === 'video',
      })

      // Also fire a lightweight toast so screen readers / users with slow
      // devices get immediate feedback before the modal mounts.
      toast.success('🎉 Thank you for your support! Payment received.', { duration: 3000 })

      cleanupUrl()

      // Client-side payment-status sync: poll the sync endpoint repeatedly so
      // the admin dashboard sees "completed" even if the PayMongo webhook is
      // delayed/misconfigured/fails. Runs regardless of the modal.
      if (refId && refId.match(/^[0-9a-fA-F]{24}$/)) {
        const delays = [1500, 4000, 8000, 15000, 25000, 40000]
        let cancelled = false
        const poll = async (idx) => {
          if (cancelled || idx >= delays.length) return
          const wait = idx === 0 ? delays[0] : delays[idx] - delays[idx - 1]
          setTimeout(async () => {
            if (cancelled) return
            try {
              const r = await fetch(`/api/donations/sync/${refId}`, { cache: 'no-store' })
              if (r.ok) {
                const d = await r.json()
                if (d.status === 'completed') { cancelled = true; return }
              }
            } catch (_) {}
            poll(idx + 1)
          }, wait)
        }
        poll(0)
      }
    } else if (result === 'cancelled') {
      toast('Payment cancelled.', { icon: 'ℹ️' })
      cleanupUrl()
    }
  }, [searchParams, artists])

  // Show first 8 artists on homepage (mix of groups + solo + members)
  const groups = artists.filter(a => a.isGroup)
  const individuals = artists.filter(a => !a.isGroup)

  // Filtered list for Our Talents section (search + ALL/GROUP/ARTIST).
  // Searching a group also includes its artist members, so users can find the
  // whole group and the individual artists from one search.
  const homeFiltered = artists.filter(a => {
    if (homeFilter === 'group' && !a.isGroup) return false
    if (homeFilter === 'solo' && a.isGroup) return false
    const q = homeQuery.trim().toLowerCase()
    if (!q) return true

    const matchesOwnFields = item => (
      item.name?.toLowerCase().includes(q) ||
      item.title?.toLowerCase().includes(q) ||
      item.bio?.toLowerCase().includes(q)
    )
    const parent = a.groupId ? groups.find(g => String(g._id) === String(a.groupId)) : null
    const parentMatches = !!parent && matchesOwnFields(parent)
    const memberMatches = a.isGroup && artists.some(member => (
      !member.isGroup &&
      member.groupId && String(member.groupId) === String(a._id) &&
      matchesOwnFields(member)
    ))

    return matchesOwnFields(a) || parentMatches || memberMatches
  })

  const filterButtons = [
    { id: 'all', label: 'All' },
    { id: 'group', label: 'Groups' },
    { id: 'solo', label: 'Artists' },
  ]

  const renderGroupCaption = (a) => {
    const g = a.groupId ? groups.find(gr => String(gr._id) === String(a.groupId)) : null
    if (!g) return null
    return (
      <p className="font-script text-[13px] text-center px-1 truncate mt-1.5" style={{ color: 'var(--text-muted)' }}>
        with <span style={{ color: 'var(--gold)' }}>{g.name}</span>
      </p>
    )
  }

  return (
    <div style={{ background: 'var(--bg)' }}>
      {/* ========================================== */}
      {/* HERO — editorial cover + house film band */}
      {/* ========================================== */}
      <section className="relative w-full overflow-hidden" style={{ background: 'var(--bg)' }}>
        {/* Warm atmosphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 60% 55% at 88% 18%, rgb(var(--accent-rgb) / 0.10), transparent 65%)',
          }}
        />

        <div className="shell relative z-10 pt-10 sm:pt-14 lg:pt-16 pb-12 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left: masthead copy */}
            <div className="lg:col-span-7">
              <div className="mb-6 sm:mb-8">
                <span className="grid place-items-start">
                  <img
                    src="/beyond-legacy/logo-black.webp"
                    alt="Beyond Legacy"
                    width="1370"
                    height="1634"
                    className="col-start-1 row-start-1 block dark:hidden h-[128px] sm:h-[160px] lg:h-[178px] w-auto object-contain"
                    fetchPriority="high"
                  />
                  <img
                    src="/beyond-legacy/logo-white.webp"
                    alt=""
                    aria-hidden="true"
                    width="1370"
                    height="1634"
                    className="col-start-1 row-start-1 hidden dark:block h-[128px] sm:h-[160px] lg:h-[178px] w-auto object-contain"
                    fetchPriority="high"
                  />
                </span>
              </div>

              <p className="kicker mb-4">Live, create, dominate, inspire.</p>

              <h1
                className="font-display font-medium tracking-[-0.035em]"
                style={{ color: 'var(--text)', lineHeight: 0.95 }}
              >
                <span className="block" style={{ fontSize: 'clamp(2.5rem, 6.4vw, 4.9rem)' }}>
                  Redefining
                </span>
                <span className="block" style={{ fontSize: 'clamp(3.1rem, 8.8vw, 7rem)', color: 'var(--gold)' }}>
                  the Vision
                </span>
              </h1>

              <p
                className="mt-6 max-w-lg leading-relaxed"
                style={{ color: 'var(--text-muted)', fontSize: 'clamp(1rem, 1.4vw, 1.14rem)' }}
              >
                Elite infrastructure for artists who choose to leave their mark.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:items-center">
                <a href="#talents" className="btn-hero-gold">
                  Explore the roster
                </a>
                <Link href="/about" className="btn-hero-dark">
                  Our story
                </Link>
              </div>

              {/* Quiet ledger line */}
              <div className="mt-9 pt-5 flex flex-wrap gap-x-6 gap-y-2 text-[13px]" style={{ borderTop: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                <span><strong style={{ color: 'var(--text)', fontWeight: 600 }}>Stream</strong> the roster</span>
                <span><strong style={{ color: 'var(--text)', fontWeight: 600 }}>Send</strong> a gift directly</span>
                <span><strong style={{ color: 'var(--text)', fontWeight: 600 }}>Follow</strong> every release</span>
              </div>
            </div>

            {/* Right: arched paper plate with the official artist portrait */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto w-full max-w-[320px] sm:max-w-[380px] lg:max-w-[420px]">
                {/* Offset hairline arch behind the plate */}
                <div
                  aria-hidden="true"
                  className="absolute arch-top"
                  style={{
                    inset: '-12px -12px 10px 12px',
                    border: '1px solid var(--border-strong)',
                  }}
                />
                <div
                  className="relative arch-top overflow-hidden"
                  style={{
                    background: '#F2EADB',
                    border: '1px solid rgba(34,26,22,0.18)',
                    aspectRatio: '4 / 5',
                    boxShadow: '0 30px 60px -34px rgba(24,16,12,0.55)',
                  }}
                >
                  <img
                    src="/uploads/images/home/hero-artist.webp"
                    alt="Beyond Legacy artist portrait"
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ objectPosition: '50% 18%', mixBlendMode: 'multiply' }}
                    fetchPriority="high"
                    decoding="async"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-2/5 pointer-events-none"
                    style={{ background: 'linear-gradient(to top, rgba(242,234,219,0.96) 8%, rgba(242,234,219,0) 100%)' }}
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <p className="text-[15px]" style={{ color: '#7B2B26', fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
                      On the record
                    </p>
                    <p className="text-[17px] leading-snug mt-0.5" style={{ color: '#221A16', fontFamily: 'var(--font-display)' }}>
                      The artists of Beyond Legacy
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* House film band — full-bleed poster + autoplay montage */}
        <div className="relative w-full overflow-hidden" style={{ background: '#17110E' }}>
          <div className="relative w-full h-[50vh] min-h-[320px] max-h-[600px] sm:h-[58vh]">
            {/* Instant-paint poster */}
            <img
              src="/uploads/images/home/video-poster.webp"
              alt=""
              aria-hidden="true"
              fetchPriority="high"
              decoding="sync"
              className="absolute inset-0 w-full h-full object-cover z-[1]"
            />
            {/* Video layer */}
            <div className="absolute inset-0 z-[2]">
              <HeroBackgroundVideo />
            </div>
            {/* Legibility gradient */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none z-[5]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16,11,8,0.28) 0%, rgba(16,11,8,0) 34%, rgba(16,11,8,0.30) 62%, rgba(16,11,8,0.78) 100%)',
              }}
            />
            {/* Caption */}
            <div className="absolute inset-x-0 bottom-0 z-10 pointer-events-none">
              <div className="shell pb-6 sm:pb-8 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[15px] sm:text-base" style={{ color: '#E9BC7E', fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
                    The house in motion
                  </p>
                  <p className="font-display text-white leading-[1.1] mt-1" style={{ fontSize: 'clamp(1.35rem, 3vw, 2.35rem)' }}>
                    A glimpse of the artists and the rooms they fill.
                  </p>
                </div>
                <a
                  href="#talents"
                  aria-label="Scroll to the roster"
                  className="hidden md:flex w-11 h-11 rounded-full items-center justify-center flex-shrink-0 pointer-events-auto transition-transform hover:-translate-y-0.5"
                  style={{ border: '1px solid rgba(248,240,225,0.35)', color: '#F8F0E1' }}
                >
                  <ChevronDown size={20} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================== */}
      {/* OUR TALENTS — editorial roster on paper */}
      {/* ========================================== */}
      <section id="talents" className="relative w-full section-pad" style={{ background: 'var(--bg)' }}>
        <div className="shell">
          {/* Heading block */}
          <div
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end pb-8 mb-8 md:mb-10"
            style={{ borderBottom: '1px solid var(--border)' }}
          >
            <div className="lg:col-span-7">
              <p className="kicker mb-3">The roster</p>
              <h2
                className="font-display font-medium tracking-[-0.03em]"
                style={{ color: 'var(--text)', fontSize: 'clamp(2.5rem, 6.4vw, 5rem)', lineHeight: 0.98 }}
              >
                Our talents
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[15px] leading-relaxed max-w-xl" style={{ color: 'var(--text-muted)' }}>
                Browse all groups and artists. Open any card or member name to watch their video and send gifts. Every artist — solo or in a group — is listed below.
              </p>
            </div>
          </div>

          {/* Search + filter bar */}
          <div className="flex flex-col md:flex-row gap-3 md:items-center mb-8 md:mb-12">
            <div className="relative flex-1 max-w-xl">
              <Search size={17} className="absolute pointer-events-none" style={{ left: 15, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
              <input
                type="text"
                value={homeQuery}
                onChange={e => setHomeQuery(e.target.value)}
                placeholder="Search artists by name, title…"
                aria-label="Search artists"
                className="form-input w-full"
                style={{ paddingLeft: 44 }}
              />
            </div>
            <div className="flex gap-2 flex-wrap md:ml-auto">
              {filterButtons.map(f => {
                const active = homeFilter === f.id
                return (
                  <button
                    key={f.id}
                    onClick={() => setHomeFilter(f.id)}
                    className={`px-5 py-2.5 text-sm font-medium rounded-full transition-colors ${active ? '' : 'hover:text-gold'}`}
                    style={active
                      ? { background: 'var(--gold)', color: 'var(--on-accent)', border: '1px solid var(--gold)' }
                      : { background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border-strong)' }}
                  >
                    {f.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Artists — DESKTOP (md+) carousel; MOBILE (< md) swipe rows */}
          {loading ? (
            <>
              <div className="hidden md:flex gap-5 overflow-hidden">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="flex-shrink-0 arch-top animate-pulse" style={{ flexBasis: 'calc((100% - 4 * 1.25rem) / 5)', aspectRatio: '3/4', background: 'var(--bg-elev)' }} />
                ))}
              </div>
              <div className="md:hidden flex gap-3 overflow-x-hidden -mx-4 px-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="flex-shrink-0 arch-top animate-pulse" style={{ width: '44vw', aspectRatio: '3/4', background: 'var(--bg-elev)' }} />
                ))}
              </div>
            </>
          ) : homeFiltered.length === 0 ? (
            <div className="surface-card p-10 sm:p-14 text-center">
              <p className="font-display text-2xl sm:text-3xl" style={{ color: 'var(--text)' }}>
                No artists found
              </p>
              <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
                Try a different name, or clear the search to see the whole roster.
              </p>
              <button
                type="button"
                onClick={() => { setHomeQuery(''); setHomeFilter('all') }}
                className="btn-outline mt-6"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="relative">
              {/* ======= DESKTOP (md+): carousel with arrows + dots ======= */}
              <div className="hidden md:block">
                {homeFilter === 'all' ? (() => {
                  const deskGroups = homeFiltered.filter(a => a.isGroup)
                  const deskIndividuals = homeFiltered.filter(a => !a.isGroup)
                  return (
                    <div className="space-y-12 md:space-y-16">
                      {deskGroups.length > 0 && (
                        <section>
                          <div className="flex items-baseline gap-3 mb-6">
                            <h3 className="font-display text-2xl md:text-[1.8rem]" style={{ color: 'var(--text)' }}>Groups</h3>
                            <span className="font-script text-base" style={{ color: 'var(--text-muted)' }}>{deskGroups.length} on file</span>
                          </div>
                          <DesktopCarousel>
                            {deskGroups.map(g => (
                              <div key={g._id}>
                                <TalentCard artist={g} onClick={() => setSelected(g)} />
                              </div>
                            ))}
                          </DesktopCarousel>
                        </section>
                      )}
                      {deskIndividuals.length > 0 && (
                        <section>
                          <div className="flex items-baseline gap-3 mb-6">
                            <h3 className="font-display text-2xl md:text-[1.8rem]" style={{ color: 'var(--text)' }}>Artists</h3>
                            <span className="font-script text-base" style={{ color: 'var(--text-muted)' }}>{deskIndividuals.length} on file</span>
                          </div>
                          <DesktopCarousel>
                            {deskIndividuals.map(a => (
                              <div key={a._id}>
                                <TalentCard artist={a} onClick={() => setSelected(a)} />
                                {renderGroupCaption(a)}
                              </div>
                            ))}
                          </DesktopCarousel>
                        </section>
                      )}
                    </div>
                  )
                })() : (
                  <DesktopCarousel>
                    {homeFiltered.map(a => (
                      <div key={a._id}>
                        <TalentCard artist={a} onClick={() => setSelected(a)} />
                        {!a.isGroup && renderGroupCaption(a)}
                      </div>
                    ))}
                  </DesktopCarousel>
                )}
              </div>

              {/* ======= MOBILE (< md): horizontal swipe carousels ======= */}
              <div className="md:hidden">
                {homeFilter === 'all' ? (() => {
                  const mobileGroups = homeFiltered.filter(a => a.isGroup)
                  const mobileIndividuals = homeFiltered.filter(a => !a.isGroup)
                  return (
                    <div className="space-y-10">
                      {mobileGroups.length > 0 && (
                        <section>
                          <div className="flex items-baseline gap-2 mb-4 px-0.5">
                            <h3 className="font-display text-[1.45rem]" style={{ color: 'var(--text)' }}>Groups</h3>
                            <span className="font-script text-sm" style={{ color: 'var(--text-muted)' }}>{mobileGroups.length} on file</span>
                          </div>
                          <MobileSwipeRow>
                            {mobileGroups.map(g => (
                              <div key={g._id} className="snap-start flex-shrink-0" style={{ width: '46vw', maxWidth: 190 }}>
                                <TalentCard artist={g} onClick={() => setSelected(g)} />
                              </div>
                            ))}
                          </MobileSwipeRow>
                        </section>
                      )}
                      {mobileIndividuals.length > 0 && (
                        <section>
                          <div className="flex items-baseline gap-2 mb-4 px-0.5">
                            <h3 className="font-display text-[1.45rem]" style={{ color: 'var(--text)' }}>Artists</h3>
                            <span className="font-script text-sm" style={{ color: 'var(--text-muted)' }}>{mobileIndividuals.length} on file</span>
                          </div>
                          <MobileSwipeRow>
                            {mobileIndividuals.map(a => (
                              <div key={a._id} className="snap-start flex-shrink-0" style={{ width: '46vw', maxWidth: 190 }}>
                                <TalentCard artist={a} onClick={() => setSelected(a)} />
                                {renderGroupCaption(a)}
                              </div>
                            ))}
                          </MobileSwipeRow>
                        </section>
                      )}
                    </div>
                  )
                })() : (
                  <MobileSwipeRow>
                    {homeFiltered.map(a => (
                      <div key={a._id} className="snap-start flex-shrink-0" style={{ width: '46vw', maxWidth: 190 }}>
                        <TalentCard artist={a} onClick={() => setSelected(a)} />
                        {renderGroupCaption(a)}
                      </div>
                    ))}
                  </MobileSwipeRow>
                )}
              </div>

              {/* "See all" link */}
              {artists.length > 10 && (
                <div className="text-center mt-10 md:mt-12">
                  <Link href="/artists" className="btn-outline">
                    See all artists
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ========================================== */}
      {/* MUSIC CTA — oxblood editorial spread */}
      {/* ========================================== */}
      <section className="slab-oxblood relative w-full overflow-hidden">
        <div className="shell section-pad">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-7">
              <p className="kicker mb-4">Tune in</p>
              <h2
                className="font-display font-medium tracking-[-0.03em]"
                style={{ color: 'var(--text)', fontSize: 'clamp(2.7rem, 7vw, 5.6rem)', lineHeight: 0.95 }}
              >
                Hear the music
              </h2>
              <p className="mt-5 max-w-xl leading-relaxed text-[15.5px] sm:text-[17px]" style={{ color: 'var(--text-muted)' }}>
                Stream and download music from our roster — singles, deep cuts, and new releases from every artist in the house.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link href="/music" className="btn-hero-gold !min-w-0 sm:!min-w-[200px]">
                  Listen now
                </Link>
                <Link
                  href="/artists"
                  className="inline-flex items-center justify-center min-h-[52px] px-6 rounded-[2px] font-semibold transition-colors"
                  style={{ border: '1px solid rgba(248,240,225,0.4)', color: 'var(--text)' }}
                >
                  Meet the artists
                </Link>
              </div>
            </div>

            {/* Record sleeve + vinyl */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-[250px] sm:w-[300px] lg:w-[340px] aspect-square select-none" aria-hidden="true">
                {/* Vinyl disc */}
                <div
                  className="absolute top-1/2 rounded-full"
                  style={{
                    width: '74%',
                    aspectRatio: '1 / 1',
                    right: 0,
                    transform: 'translate(20%, -50%)',
                    background: 'repeating-radial-gradient(circle at 50% 50%, #17110E 0 2px, #2A2019 2px 4px)',
                    border: '1px solid rgba(248,240,225,0.16)',
                    boxShadow: '0 26px 50px rgba(0,0,0,0.42)',
                  }}
                >
                  <div
                    className="absolute inset-[32%] rounded-full grid place-items-center"
                    style={{ background: '#7B2B26', border: '1px solid rgba(248,240,225,0.3)' }}
                  >
                    <img src="/beyond-legacy/logo-sm-white.webp" alt="" className="h-[48%] w-auto object-contain" />
                  </div>
                  <div className="absolute inset-[47%] rounded-full" style={{ background: '#E9BC7E' }} />
                </div>

                {/* Sleeve */}
                <div
                  className="relative z-10 w-[80%] h-full overflow-hidden"
                  style={{
                    borderRadius: 3,
                    border: '1px solid rgba(248,240,225,0.28)',
                    boxShadow: '0 30px 55px -18px rgba(0,0,0,0.55)',
                    background: '#1E1713',
                  }}
                >
                  <img
                    src="/uploads/images/home/music-cta-bg.webp"
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                  <div
                    className="absolute inset-0"
                    style={{ background: 'linear-gradient(180deg, rgba(24,14,10,0.10) 0%, rgba(24,14,10,0.72) 100%)' }}
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <p className="text-[15px]" style={{ color: '#E9BC7E', fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
                      From the vault
                    </p>
                    <p className="font-display text-white text-[1.2rem] sm:text-[1.4rem] leading-tight mt-1">
                      The Beyond Legacy catalogue
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================== */}
      {/* CONTACT CTA — correspondence card */}
      {/* ========================================== */}
      <section className="relative w-full section-pad" style={{ background: 'var(--bg-elev)' }}>
        <div className="shell">
          <div className="surface-card overflow-hidden" style={{ borderRadius: 4 }}>
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Photo plate */}
              <div className="relative lg:col-span-5 min-h-[220px] sm:min-h-[280px] lg:min-h-full overflow-hidden">
                <img
                  src="/uploads/images/home/contact-hand-bg.webp"
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{ background: 'linear-gradient(180deg, rgba(22,14,10,0.22) 0%, rgba(22,14,10,0.35) 45%, rgba(22,14,10,0.86) 100%)' }}
                />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <p className="text-[15px] sm:text-base" style={{ color: '#E9BC7E', fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
                    Correspondence
                  </p>
                  <p className="font-display text-white text-2xl sm:text-[1.8rem] leading-tight mt-1 max-w-[16ch]">
                    Every note reaches a person.
                  </p>
                </div>
              </div>

              {/* Content + sign-in panel */}
              <div className="lg:col-span-7 p-6 sm:p-9 lg:p-11">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-7 items-start">
                  <div className="md:col-span-7">
                    <p className="kicker mb-3">Get in touch</p>
                    <h2
                      className="font-display font-medium tracking-[-0.025em] mb-3"
                      style={{ color: 'var(--text)', fontSize: 'clamp(2.1rem, 4.4vw, 3.1rem)', lineHeight: 1 }}
                    >
                      Contact us
                    </h2>
                    <p className="text-[15px] leading-relaxed mb-5" style={{ color: 'var(--text-muted)' }}>
                      For business inquiries, artist submissions, or fan support — sign in and send us a message, or email us directly.
                    </p>

                    <a
                      href="mailto:info@beyondlegacy.com"
                      className="font-display text-xl sm:text-[1.55rem] break-all transition-colors hover:text-gold"
                      style={{ color: 'var(--text)', textDecoration: 'underline', textDecorationColor: 'var(--gold)', textUnderlineOffset: 6, textDecorationThickness: 1 }}
                    >
                      info@beyondlegacy.com
                    </a>
                    <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>beyondlegacy.com</p>

                    <p className="text-[13.5px] leading-relaxed mt-6" style={{ color: 'var(--text-muted)' }}>
                      For urgent gift or refund issues, include your PayMongo reference number so we can trace the payment quickly.
                    </p>
                  </div>

                  {/* Sign-in panel / signed-in view */}
                  <div className="md:col-span-5">
                    <div
                      className="p-5 sm:p-6 text-center flex flex-col items-center"
                      style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 3 }}
                    >
                      {isSignedIn ? (
                        <>
                          <div
                            className="w-14 h-14 rounded-full flex items-center justify-center mb-3 flex-shrink-0 overflow-hidden"
                            style={{ background: 'var(--gold-dim)', border: '1px solid var(--gold)' }}
                          >
                            {session.user.image ? (
                              <img src={session.user.image} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span className="font-display text-xl" style={{ color: 'var(--gold)' }}>
                                {(session.user.name || session.user.email || 'U')[0]?.toUpperCase()}
                              </span>
                            )}
                          </div>
                          <h3 className="font-display text-xl leading-tight mb-1" style={{ color: 'var(--text)' }}>
                            Welcome back
                          </h3>
                          <p className="font-script text-sm mb-2 truncate max-w-full px-1" style={{ color: 'var(--gold)' }}>
                            {session.user.name || session.user.email?.split('@')[0]}
                          </p>
                          <p className="text-[13px] leading-relaxed mb-5" style={{ color: 'var(--text-muted)' }}>
                            You&rsquo;re signed in. Send us a message about bookings, artist submissions, partnerships, or anything else.
                          </p>
                          <Link href="/contact" className="btn-gold w-full !min-h-[44px]">
                            <Mail size={16} />
                            Go to contact page
                          </Link>
                          <p className="text-[11.5px] mt-3 leading-relaxed" style={{ color: 'var(--text-dim)' }}>
                            Or email directly at{' '}
                            <a href="mailto:info@beyondlegacy.com" className="ed-link" style={{ color: 'var(--gold)' }}>info@beyondlegacy.com</a>
                          </p>
                        </>
                      ) : (
                        <>
                          <span
                            className="w-12 h-12 rounded-full flex items-center justify-center mb-3"
                            style={{ background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--border)' }}
                          >
                            <Lock size={19} />
                          </span>
                          <h3 className="font-display text-xl leading-tight mb-1" style={{ color: 'var(--text)' }}>
                            Sign in required
                          </h3>
                          <p className="text-[13px] leading-relaxed mb-5" style={{ color: 'var(--text-muted)' }}>
                            To prevent spam, please sign in with Google before sending a message. We never post anything to your account.
                          </p>
                          <Link href="/login?callbackUrl=/contact" className="btn-gold w-full !min-h-[44px]">
                            <span className="w-5 h-5 flex items-center justify-center rounded-full bg-white flex-shrink-0" aria-hidden="true">
                              <svg viewBox="0 0 24 24" width="15" height="15">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22z"/>
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                              </svg>
                            </span>
                            Sign in with Google
                          </Link>
                          <p className="text-[11.5px] mt-3 leading-relaxed" style={{ color: 'var(--text-dim)' }}>
                            Don&rsquo;t want to sign in? Email us directly at{' '}
                            <a href="mailto:info@beyondlegacy.com" className="ed-link" style={{ color: 'var(--gold)' }}>info@beyondlegacy.com</a>
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {selected && <VideoModal artist={selected} onClose={() => setSelected(null)} />}

      {thankYou && (
        <ThankYouModal
          open={!!thankYou}
          artist={thankYou.artist}
          giftType={thankYou.giftType}
          tier={thankYou.tier}
          amountPesos={thankYou.amountPesos}
          donationId={thankYou.donationId}
          videoCandidates={thankYou.videoCandidates}
          preferVideo={thankYou.preferVideo}
          onClose={() => setThankYou(null)}
        />
      )}
    </div>
  )
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <HomeContent />
    </Suspense>
  )
}
