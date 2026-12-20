'use client'
import { createContext, useContext, useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { useSession, signIn } from 'next-auth/react'
import SmartImage from '@/components/SmartImage'
import { DEFAULT_TRACK_COVER, thumbUrl, cardUrl, heroUrl } from '@/lib/covers'

// ==============================================================
// SPOTIFY-STYLE MUSIC PLAYER
// - PlayerProvider: wraps the app, exposes play/pause/queue state
// - MiniPlayer: docked at bottom of music page when a song is playing
// - FullScreenPlayer: Now Playing view (big cover + full controls)
// - TrackRow: song row used in album tracklist
// - AlbumCard: cover tile in the albums grid
// - PlayerSpacer: empty div to push content up above the MiniPlayer
//
// The audio element + playback state lives in context so music keeps
// playing while you navigate between albums — just like Spotify.
// ==============================================================

const PlayerContext = createContext(null)

export function PlayerProvider({ children }) {
  const [queue, setQueue] = useState([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [fullScreen, setFullScreen] = useState(false)
  const [shuffle, setShuffle] = useState(false)
  // Repeat mode: 'off' → stop at end; 'all' → loop the queue; 'one' → repeat current song
  const [repeat, setRepeat] = useState('off')
  const audioRef = useRef(null)
  const loggedRef = useRef({ plays: new Set(), downloads: new Set() })
  const historyRef = useRef([])
  // Ref mirror so callbacks can read latest repeat/shuffle without stale closures
  const repeatRef = useRef('off')
  const shuffleRef = useRef(false)
  useEffect(() => { repeatRef.current = repeat }, [repeat])
  useEffect(() => { shuffleRef.current = shuffle }, [shuffle])

  // Lazy-init audio element once on client
  useEffect(() => {
    if (!audioRef.current) {
      const el = document.createElement('audio')
      el.setAttribute('playsinline', '')
      el.setAttribute('webkit-playsinline', '')
      el.setAttribute('x5-playsinline', '')
      el.preload = 'auto'
      document.body.appendChild(el)
      audioRef.current = el
    }
  }, [])

  const current = queue[currentIdx] || null

  // Preload the NEXT track's audio so there's no gap / spinner when one song
  // ends and the next begins (only matters when queue length > 1). Uses a
  // lightweight <link rel="prefetch"> so the browser grabs a few hundred KB
  // of the next MP3 in the background without competing with the current song.
  useEffect(() => {
    if (typeof document === 'undefined') return
    const nextIdx = currentIdx + 1
    const nextTrack = nextIdx < queue.length ? queue[nextIdx] : (repeatRef.current === 'all' && queue.length ? queue[0] : null)
    const url = nextTrack?.audioUrl
    // Clean up any old preload link first
    const existing = document.getElementById('dle-audio-next')
    if (existing && existing.href !== url) existing.remove()
    if (url && (!existing || existing.href !== url)) {
      const link = document.createElement('link')
      link.id = 'dle-audio-next'
      link.rel = 'prefetch'
      link.as = 'audio'
      link.href = url
      document.head.appendChild(link)
    }
    if (!url && existing) existing.remove()
  }, [queue, currentIdx])

  // Fire-and-forget activity log
  const logActivity = useCallback((track, type) => {
    if (!track?._id) return
    const key = `${track._id}_${type}`
    const store = loggedRef.current[type === 'play' ? 'plays' : 'downloads']
    if (store.has(key)) return
    store.add(key)
    fetch('/api/music/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trackId: track._id,
        trackTitle: track.title,
        artistName: track.artistName,
        genreName: track.genreName || '',
        activityType: type,
      }),
    }).catch(() => {})
  }, [])

  // Audio event wiring — re-wire when current track changes
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !current) return
    const onTime = () => setProgress(audio.currentTime)
    const onMeta = () => setDuration(audio.duration || 0)
    const onPlayEvt = () => logActivity(current, 'play')
    const onEnd = () => {
      // Song ended — handle based on repeat mode
      if (repeatRef.current === 'one') {
        // Repeat one: restart current song
        audio.currentTime = 0
        audio.play().catch(() => {})
        setProgress(0)
        return
      }
      // All other cases — advance using our next() logic (which handles shuffle + repeat-all)
      advanceNext()
    }
    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('loadedmetadata', onMeta)
    audio.addEventListener('ended', onEnd)
    audio.addEventListener('play', onPlayEvt)
    return () => {
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('loadedmetadata', onMeta)
      audio.removeEventListener('ended', onEnd)
      audio.removeEventListener('play', onPlayEvt)
    }
  }, [current, queue.length, logActivity])

  // Load new track when currentIdx or queue changes
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !current) return
    if (audio.src !== current.audioUrl) {
      audio.src = current.audioUrl
      audio.load()
      setProgress(0)
    }
  }, [current, currentIdx])

  // Play / pause sync
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (playing) audio.play().catch(() => setPlaying(false))
    else audio.pause()
  }, [playing, currentIdx, queue])

  // --- Public controls ---
  // Fisher-Yates shuffle, keeping the starting track at index 0 so it plays first
  const shuffleList = useCallback((list, startTrackId = null) => {
    const arr = [...list]
    if (arr.length <= 1) return arr
    // If we have a starting track, put it first
    let startIdx = startTrackId ? arr.findIndex(t => t._id === startTrackId) : 0
    if (startIdx < 0) startIdx = 0
    // Swap start track to position 0
    if (startIdx !== 0) { [arr[0], arr[startIdx]] = [arr[startIdx], arr[0]] }
    // Shuffle positions 1..end
    for (let i = arr.length - 1; i > 1; i--) {
      const j = 1 + Math.floor(Math.random() * (i))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
  }, [])

  const playTracks = useCallback((tracks, startIndex = 0, options = {}) => {
    const list = Array.isArray(tracks) ? tracks : []
    if (!list.length) return
    const shouldShuffle = options.shuffle ?? shuffle
    let orderedList = list
    let idx = startIndex
    if (shouldShuffle) {
      orderedList = shuffleList(list, list[startIndex]?._id)
      idx = 0
    }
    historyRef.current = [] // reset history on new queue
    setQueue(orderedList)
    setCurrentIdx(idx)
    setPlaying(true)
    if (options.openFullScreen !== false) setFullScreen(true)
  }, [shuffle, shuffleList])

  const playTrack = useCallback((track, tracks, options = {}) => {
    const list = (Array.isArray(tracks) && tracks.length) ? tracks : [track]
    const idx = list.findIndex(t => t._id === track._id)
    playTracks(list, idx >= 0 ? idx : 0, options)
  }, [playTracks])

  // Helper: pick the next track index (shared by next() button and onEnd)
  const pickNextIdx = useCallback(() => {
    const len = queue.length
    if (len === 0) return 0
    if (shuffleRef.current && len > 1) {
      // Pick random that isn't current
      let n = Math.floor(Math.random() * (len - 1))
      if (n >= currentIdx) n++
      return n
    }
    // Sequential
    const atEnd = currentIdx >= len - 1
    if (atEnd) {
      if (repeatRef.current === 'all') return 0
      return -1 // signal stop
    }
    return currentIdx + 1
  }, [queue.length, currentIdx])

  const advanceNext = useCallback(() => {
    if (!queue.length) return
    historyRef.current.push(currentIdx)
    if (historyRef.current.length > 100) historyRef.current.shift()
    const n = pickNextIdx()
    if (n === -1) {
      setPlaying(false)
      return
    }
    setCurrentIdx(n)
    setPlaying(true)
  }, [queue.length, currentIdx, pickNextIdx])

  const togglePlay = useCallback(() => {
    if (!current) return
    setPlaying(p => !p)
  }, [current])

  const toggleShuffle = useCallback(() => {
    setShuffle(s => {
      const next = !s
      if (next && queue.length > 1) {
        setQueue(q => {
          const cur = q[currentIdx]
          if (!cur) return q
          historyRef.current = []
          const rest = q.filter((_, i) => i !== currentIdx)
          for (let i = rest.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1))
            ;[rest[i], rest[j]] = [rest[j], rest[i]]
          }
          const newQ = [cur, ...rest]
          // setCurrentIdx must happen outside setQueue updater; schedule it
          queueMicrotask(() => setCurrentIdx(0))
          return newQ
        })
      }
      return next
    })
  }, [queue.length, currentIdx])

  // Repeat cycles off → all → one → off
  const toggleRepeat = useCallback(() => {
    setRepeat(r => {
      if (r === 'off') return 'all'
      if (r === 'all') return 'one'
      return 'off'
    })
  }, [])

  const next = useCallback(() => {
    if (!queue.length) return
    if (repeatRef.current === 'one') {
      // Next button in repeat-one mode: still advance to next track (Spotify behavior)
      historyRef.current.push(currentIdx)
      if (historyRef.current.length > 100) historyRef.current.shift()
      const n = shuffleRef.current && queue.length > 1
        ? (() => { let x = Math.floor(Math.random() * (queue.length - 1)); if (x >= currentIdx) x++; return x })()
        : (currentIdx + 1) % queue.length
      setCurrentIdx(n)
      setPlaying(true)
      return
    }
    advanceNext()
  }, [queue.length, currentIdx, advanceNext])

  const prev = useCallback(() => {
    if (!queue.length) return
    const audio = audioRef.current
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0
      setProgress(0)
      return
    }
    if (shuffleRef.current && historyRef.current.length > 0) {
      const prevIdx = historyRef.current.pop()
      setCurrentIdx(prevIdx)
      setPlaying(true)
      return
    }
    // Sequential previous
    const atStart = currentIdx === 0
    if (atStart && repeatRef.current === 'all') {
      setCurrentIdx(queue.length - 1)
    } else {
      setCurrentIdx(i => (i - 1 + queue.length) % queue.length)
    }
    setPlaying(true)
  }, [queue.length, currentIdx])

  const seek = useCallback((t) => {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = t
    setProgress(t)
  }, [])

  const logDownload = useCallback((track) => {
    logActivity(track, 'download')
  }, [logActivity])

  const value = {
    current, playing, progress, duration, queue, currentIdx, fullScreen, shuffle, repeat,
    setFullScreen,
    playTracks, playTrack, togglePlay, toggleShuffle, toggleRepeat, next, prev, seek, logDownload,
    setPlaying,
  }

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
}

export function usePlayer() {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error('usePlayer must be used inside PlayerProvider')
  return ctx
}

// --- Utility helpers ---
export function fmtTime(s) {
  if (!s || isNaN(s)) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60).toString().padStart(2, '0')
  return `${m}:${sec}`
}

// Resolve the best cover for a track (always returns an optimized URL).
// Priority: track cover → genre cover → BL logo default.
// `sizeHint` = 'thumb' (track rows / mini, ~200px), 'card' (album tile, ~400px),
// 'hero' (full-screen hero, ~800px). Defaults to thumb since that's the
// majority use and it's the safest fallback.
export function coverOf(track, sizeHint = 'thumb') {
  const optimizer = sizeHint === 'hero' ? heroUrl : sizeHint === 'card' ? cardUrl : thumbUrl
  if (!track) return DEFAULT_TRACK_COVER
  const raw = track.coverImage || track.effectiveCover || track.genreCover || DEFAULT_TRACK_COVER
  return optimizer(raw)
}

// Group tracks into GENRE buckets (one card per genre).
// Genres with a cover use that cover; genres without fall back to DEFAULT_TRACK_COVER.
// Tracks without a genre go into an "Uncategorized" bucket.
export function groupByGenre(tracks, genres = []) {
  const genreMap = new Map()
  // index genres by id for fast lookup
  genres.forEach(g => genreMap.set(String(g._id), g))

  const buckets = new Map()
  tracks.forEach(t => {
    const gid = t.genreId ? String(t.genreId) : ''
    let key, name, cover, artist, isGenre
    if (gid && genreMap.has(gid)) {
      const g = genreMap.get(gid)
      key = gid
      name = g.name
      cover = g.coverImage || coverOf(t)
      artist = `${g.name} · Beyond Legacy Roster`
      isGenre = true
    } else {
      key = '__uncategorized__'
      name = 'Uncategorized'
      cover = coverOf(t)
      artist = 'Beyond Legacy'
      isGenre = false
    }
    if (!buckets.has(key)) {
      buckets.set(key, {
        name,
        cover,
        artist,
        tracks: [],
        year: null,
        isGenre,
      })
    }
    const entry = buckets.get(key)
    entry.tracks.push(t)
    // Upgrade cover if first track had a default and this one has something better
    const c = coverOf(t)
    if ((!entry.cover || entry.cover === DEFAULT_TRACK_COVER) && c && c !== DEFAULT_TRACK_COVER) {
      entry.cover = c
    }
  })

  // Sort: genres by name, Uncategorized at the end
  const list = Array.from(buckets.values())
  list.sort((a, b) => {
    if (a.name === 'Uncategorized') return 1
    if (b.name === 'Uncategorized') return -1
    return a.name.localeCompare(b.name)
  })
  // If only Uncategorized exists and has tracks, still show it
  return list
}

// Group tracks into album buckets (one card per album)
export function groupByAlbum(tracks) {
  const map = new Map()
  const singles = []
  tracks.forEach(t => {
    const key = (t.album && t.album.trim()) ? t.album.trim() : '__singles__'
    if (key === '__singles__') {
      singles.push(t)
    } else {
      if (!map.has(key)) map.set(key, {
        name: key,
        cover: coverOf(t),
        artist: t.artistName || 'Beyond Legacy',
        tracks: [],
        year: t.createdAt ? new Date(t.createdAt).getFullYear() : null,
      })
      const entry = map.get(key)
      entry.tracks.push(t)
      // Use first-available cover
      const c = coverOf(t)
      if ((!entry.cover || entry.cover === DEFAULT_TRACK_COVER) && c && c !== DEFAULT_TRACK_COVER) entry.cover = c
      const y = t.createdAt ? new Date(t.createdAt).getFullYear() : null
      if (y && !entry.year) entry.year = y
    }
  })
  const albums = Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name))
  if (singles.length) {
    // Find the first single that has a non-default cover; else default logo
    const singlesCover = singles.map(coverOf).find(c => c && c !== DEFAULT_TRACK_COVER) || DEFAULT_TRACK_COVER
    albums.push({
      name: 'Singles',
      cover: singlesCover,
      artist: 'Various Artists',
      tracks: singles,
      year: null,
      isSingles: true,
    })
  }
  return albums
}

// ----------------------------------------------------------------
// COMPONENTS
// ----------------------------------------------------------------

function TrackArtwork({ track, size = 'md' }) {
  const sizes = {
    xs: 'w-10 h-10',
    sm: 'w-12 h-12',
    md: 'w-14 h-14',
  }
  const src = track ? coverOf(track, 'thumb') : DEFAULT_TRACK_COVER
  const isDefault = src === DEFAULT_TRACK_COVER
  return (
    <div
      className={`${sizes[size]} flex-shrink-0 overflow-hidden sleeve`}
      style={{ background: isDefault ? '#1E1713' : 'var(--bg-elev)', border: '1px solid var(--border)' }}
    >
      <SmartImage
        src={src}
        alt=""
        className={`w-full h-full ${isDefault ? 'object-contain p-2 opacity-90' : 'mono-art object-cover'}`}
        width={96}
        height={96}
        fallback={DEFAULT_TRACK_COVER}
      />
    </div>
  )
}

// Small download button for track rows
function RowDownloadButton({ track }) {
  const { data: session } = useSession()
  const { logDownload } = usePlayer()

  if (!track?.audioUrl) return null

  if (!session?.user) {
    return (
      <button
        onClick={(e) => {
          e.stopPropagation()
          signIn('google', { callbackUrl: window.location.pathname })
        }}
        className="p-2 flex-shrink-0 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
        style={{ color: 'var(--text-dim)' }}
        title="Sign in to download"
      >
        <LockIcon size={14} />
      </button>
    )
  }
  return (
    <a
      href={track.audioUrl}
      download
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        e.stopPropagation()
        logDownload(track)
      }}
      className="p-2 flex-shrink-0 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:opacity-100"
      style={{ color: 'var(--text-muted)' }}
      title="Download"
    >
      <DownloadIcon size={14} />
    </a>
  )
}

// Row in a track list (album detail / queue)
export function TrackRow({ track, index, onPlay, showAlbum = false, showIndex = true }) {
  const { current, playing, togglePlay } = usePlayer()
  const isCurrent = current?._id === track._id

  const handleClick = () => {
    if (isCurrent) { togglePlay(); return }
    if (onPlay) onPlay(track, index)
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleClick() }
      }}
      className="group w-full flex items-center gap-3 px-2 sm:px-3 py-2.5 cursor-pointer transition-colors rounded-[2px] outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
      style={isCurrent
        ? { color: 'var(--gold)', background: 'var(--gold-dim)' }
        : { color: 'var(--text-muted)' }}
    >
      {showIndex && (
        <div className="w-6 text-center flex-shrink-0">
          {isCurrent && playing ? (
            <span className="inline-flex items-end gap-0.5 h-4 justify-center">
              <span className="w-0.5 inline-block animate-[eq_0.8s_ease-in-out_infinite]" style={{ height: '40%', background: 'var(--gold)' }} />
              <span className="w-0.5 inline-block animate-[eq_0.8s_ease-in-out_infinite]" style={{ height: '80%', animationDelay: '0.15s', background: 'var(--gold)' }} />
              <span className="w-0.5 inline-block animate-[eq_0.8s_ease-in-out_infinite]" style={{ height: '60%', animationDelay: '0.3s', background: 'var(--gold)' }} />
            </span>
          ) : (
            <>
              <span
                className="text-[11px] sm:text-xs font-mono group-hover:hidden"
                style={{ color: isCurrent ? 'var(--gold)' : 'var(--text-dim)' }}
              >
                {String((index ?? 0) + 1).padStart(2, '0')}
              </span>
              <span className="hidden group-hover:inline-block text-xs" style={{ color: 'var(--gold)' }}>▶</span>
            </>
          )}
        </div>
      )}
      <TrackArtwork track={track} size="sm" />
      <div className="flex-1 min-w-0">
        <p
          className="text-sm truncate font-medium"
          style={{ color: isCurrent ? 'var(--gold)' : 'var(--text)' }}
        >
          {track.title}
        </p>
        <p
          className="text-[11px] sm:text-xs truncate"
          style={{ color: isCurrent ? 'var(--gold)' : 'var(--text-muted)', opacity: isCurrent ? 0.85 : 1 }}
        >
          {track.artistName || 'Beyond Legacy'}
          {showAlbum && track.album ? <span style={{ color: 'var(--text-dim)' }}> · {track.album}</span> : null}
        </p>
      </div>
      <RowDownloadButton track={track} />
    </div>
  )
}

// Album card (cover tile) used in the browse grid
export function AlbumCard({ album, onClick }) {
  // Album card covers render at ~400px on desktop; ask Cloudinary for a
  // w_400,c_fill WebP instead of the original (often 2000px+ / 2MB+).
  const cardCover = album.cover && album.cover !== DEFAULT_TRACK_COVER
    ? cardUrl(album.cover)
    : DEFAULT_TRACK_COVER
  const isDefault = cardCover === DEFAULT_TRACK_COVER
  return (
    <button
      type="button"
      onClick={() => onClick && onClick(album)}
      className="w-full min-w-0 text-left group outline-none focus-visible:ring-2 focus-visible:ring-gold/60 rounded-b-[4px] active:scale-[0.98] transition-transform"
    >
      <div
        className="relative w-full aspect-square overflow-hidden sleeve mb-3"
        style={{ background: 'var(--bg-elev)', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}
      >
        <SmartImage
          src={cardCover}
          alt=""
          className={`w-full h-full ${isDefault ? 'object-contain p-6 bg-[#1E1713]' : 'mono-art object-cover group-hover:scale-[1.04] transition-transform duration-500'}`}
          width={400}
          height={400}
          fallback={DEFAULT_TRACK_COVER}
        />
        <span
          className="absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full flex items-center justify-center shadow-lg opacity-100 sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-200"
          style={{ background: 'var(--gold)', color: 'var(--on-accent)' }}
          aria-hidden="true"
        >
          <PlayIcon size={16} className="ml-0.5" />
        </span>
      </div>
      <p className="font-display text-[1.02rem] sm:text-[1.15rem] leading-tight truncate" style={{ color: 'var(--text)' }}>
        {album.name}
      </p>
      <p className="text-[11.5px] sm:text-xs truncate mt-1" style={{ color: 'var(--text-muted)' }}>
        {album.year ? `${album.year} · ` : ''}{album.artist || 'Beyond Legacy'}
      </p>
    </button>
  )
}

// Big hero for album detail view (Spotify-style gradient header)
export function AlbumHero({ album, onPlay, onShufflePlay, isPlayingThisAlbum }) {
  const { shuffle } = usePlayer()
  // Use hero-sized (800px) optimized URL for the big cover; keep the fallback
  // logo on its own dark plate so it reads in both themes.
  const hasCover = album.cover && album.cover !== DEFAULT_TRACK_COVER
  const heroCover = hasCover ? heroUrl(album.cover) : DEFAULT_TRACK_COVER
  const isDefault = !hasCover
  const coverClass = isDefault
    ? 'w-full h-full object-contain p-6 sm:p-8 opacity-90 bg-[#1E1713]'
    : 'w-full h-full mono-art object-cover'
  return (
    <div className="relative w-full overflow-hidden" style={{ background: 'var(--bg-elev)', borderBottom: '1px solid var(--border)' }}>
      {/* Warm atmosphere behind the album header */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 55% 85% at 12% 0%, rgb(var(--accent-rgb) / 0.14), transparent 68%), radial-gradient(ellipse 40% 70% at 95% 100%, rgb(var(--accent-rgb) / 0.07), transparent 70%)',
        }}
      />

      {/* MOBILE: centered column (below sm breakpoint) */}
      <div className="relative w-full sm:hidden px-5 pt-8 pb-6">
        <div className="flex flex-col items-center justify-center w-full">
          <div
            className="w-48 h-48 overflow-hidden sleeve mx-auto"
            style={{ background: 'var(--bg-elev)', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}
          >
            <img src={heroCover} alt="" className={coverClass} decoding="async" width={400} height={400} />
          </div>
          <div className="w-full text-center mt-6">
            <p className="kicker mb-2">
              {album.isSingles ? 'Collection' : album.isGenre ? 'Genre' : 'Album'}
            </p>
            <h1 className="font-display font-medium text-[2.1rem] leading-[1.02] break-words tracking-[-0.025em]" style={{ color: 'var(--text)' }}>
              {album.name}
            </h1>
            <p className="text-[13px] mt-2.5" style={{ color: 'var(--text-muted)' }}>
              <span style={{ color: 'var(--text)', fontWeight: 600 }}>{album.artist}</span>
              {album.year ? <span> · {album.year}</span> : null}
              <span> · {album.tracks.length} song{album.tracks.length !== 1 ? 's' : ''}</span>
            </p>
          </div>
        </div>
      </div>

      {/* DESKTOP: left-aligned row (sm and up) */}
      <div className="hidden sm:block relative px-6 md:px-8 pt-10 pb-6">
        <div className="flex flex-row items-end gap-7 max-w-5xl mx-auto">
          <div
            className="w-48 h-48 md:w-60 md:h-60 flex-shrink-0 overflow-hidden sleeve"
            style={{ border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}
          >
            <img src={heroCover} alt="" className={coverClass} decoding="async" width={500} height={500} />
          </div>
          <div className="flex-1 min-w-0 text-left pb-2">
            <p className="kicker mb-2.5">
              {album.isSingles ? 'Collection' : album.isGenre ? 'Genre' : 'Album'}
            </p>
            <h1
              className="font-display font-medium leading-[0.98] break-words tracking-[-0.03em] mb-4"
              style={{ color: 'var(--text)', fontSize: 'clamp(2.6rem, 5vw, 4.4rem)' }}
            >
              {album.name}
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              <span style={{ color: 'var(--text)', fontWeight: 600 }}>{album.artist}</span>
              {album.year ? <span> · {album.year}</span> : null}
              <span> · {album.tracks.length} song{album.tracks.length !== 1 ? 's' : ''}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Play controls */}
      <div className="relative w-full px-4 sm:px-6 md:px-8 pb-6 sm:pb-8">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={onPlay}
            className="h-[52px] w-[52px] rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-transform flex-shrink-0"
            style={{ background: 'var(--gold)', color: 'var(--on-accent)', boxShadow: 'var(--shadow)' }}
            aria-label="Play album"
            title={isPlayingThisAlbum ? 'Pause' : 'Play in order'}
          >
            {isPlayingThisAlbum ? <PauseIcon size={20} /> : <PlayIcon size={20} className="ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={onShufflePlay}
            className="p-2.5 flex-shrink-0 rounded-full transition-all active:scale-90"
            style={shuffle && isPlayingThisAlbum
              ? { color: 'var(--gold)', background: 'var(--gold-dim)' }
              : { color: 'var(--text-muted)' }}
            aria-label="Shuffle play"
            title="Shuffle play"
          >
            <ShuffleIcon size={21} />
            {shuffle && isPlayingThisAlbum && (
              <span className="block w-1 h-1 rounded-full mx-auto mt-1" style={{ background: 'var(--gold)' }} />
            )}
          </button>
          <span className="ml-1 text-[12.5px] hidden sm:inline" style={{ color: 'var(--text-muted)' }}>
            {isPlayingThisAlbum ? 'Now playing this collection' : 'Play in order or shuffle the set'}
          </span>
        </div>
      </div>
    </div>
  )
}

// Mini-player bar docked at bottom (Spotify persistent player)
export function MiniPlayer() {
  const { data: session } = useSession()
  const { current, playing, togglePlay, next, prev, progress, duration, seek, setFullScreen, logDownload } = usePlayer()

  if (!current) return null
  const pct = duration ? (progress / duration) * 100 : 0

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 safe-bottom backdrop-blur-md"
      style={{
        background: 'color-mix(in srgb, var(--bg-card) 94%, transparent)',
        borderTop: '1px solid var(--border)',
        boxShadow: '0 -16px 40px -24px rgba(0,0,0,0.45)',
      }}
    >
      <div className="max-w-7xl mx-auto">
        <div
          className="h-1 relative cursor-pointer"
          style={{ background: 'var(--border)' }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            const x = e.clientX - rect.left
            const t = (x / rect.width) * duration
            if (!isNaN(t)) seek(t)
          }}
        >
          <div className="h-full transition-colors" style={{ width: `${pct}%`, background: 'var(--gold)' }} />
        </div>
        <div className="flex items-center gap-2 sm:gap-3 h-16 sm:h-20 px-2 sm:px-4">
          <button
            type="button"
            onClick={() => setFullScreen(true)}
            className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0 rounded-[2px] p-1.5 text-left active:scale-[0.98] transition-colors"
            aria-label="Open now playing"
          >
            <div
              className="w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0 overflow-hidden sleeve"
              style={{ background: '#1E1713', border: '1px solid var(--border)' }}
            >
              <img
                src={coverOf(current, 'thumb')}
                alt=""
                className={`w-full h-full object-cover ${(current.coverImage || current.effectiveCover || current.genreCover) ? 'mono-art' : 'object-contain p-1.5'}`}
                loading="lazy"
                decoding="async"
                width={96}
                height={96}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[0.95rem] sm:text-base truncate leading-tight" style={{ color: 'var(--text)' }}>
                {current.title}
              </p>
              <p className="text-[11px] sm:text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {current.artistName || 'Beyond Legacy'}
              </p>
            </div>
          </button>
          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <button onClick={prev} className="p-2 active:scale-90 transition-transform" style={{ color: 'var(--text-muted)' }} aria-label="Previous">
              <PrevIcon size={18} />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
              style={{ background: 'var(--gold)', color: 'var(--on-accent)', boxShadow: 'var(--shadow)' }}
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <PauseIcon size={16} /> : <PlayIcon size={16} className="ml-0.5" />}
            </button>
            <button onClick={next} className="p-2 active:scale-90 transition-transform" style={{ color: 'var(--text-muted)' }} aria-label="Next">
              <NextIcon size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Full-screen "Now Playing" view (Spotify-style like your screenshot)
export function FullScreenPlayer({ onClose }) {
  const { current, playing, shuffle, repeat, toggleShuffle, toggleRepeat, togglePlay, next, prev, progress, duration, seek } = usePlayer()

  if (!current) return null
  const pct = duration ? (progress / duration) * 100 : 0
  const fullCover = coverOf(current, 'hero')
  const hasFullCover = !!(current.coverImage || current.effectiveCover || current.genreCover)

  return (
    <div
      className="theme-deep fixed inset-0 z-50 flex flex-col overflow-hidden safe-top safe-bottom"
      style={{
        background: hasFullCover
          ? 'linear-gradient(to bottom, #2A1F18 0%, #1A130F 42%, #0E0A08 100%)'
          : 'linear-gradient(to bottom, #231A14 0%, #0E0A08 100%)',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <button onClick={onClose} className="p-2 active:scale-90 transition-transform" style={{ color: 'var(--text-muted)' }} aria-label="Close">
          <ChevronDownIcon size={26} />
        </button>
        <div className="text-center px-2 min-w-0 flex-1">
          <p className="font-script text-[15px] leading-none" style={{ color: 'var(--gold)' }}>Playing from</p>
          <p className="text-xs sm:text-sm font-medium truncate mt-1" style={{ color: 'var(--text)' }}>{current.album || 'Beyond Legacy'}</p>
        </div>
        <button className="p-2 active:scale-90" style={{ color: 'var(--text-dim)' }} aria-label="More">
          <DotsIcon size={22} />
        </button>
      </div>

      {/* Cover */}
      <div className="flex-1 flex items-center justify-center px-6 sm:px-10 py-4 min-h-0">
        <div
          className={`w-full max-w-[20rem] aspect-square overflow-hidden sleeve transition-transform duration-300 ${playing ? '' : 'scale-95 opacity-95'}`}
          style={{ border: '1px solid var(--border)', boxShadow: '0 30px 70px -22px rgba(0,0,0,0.75)' }}
        >
          <img
            src={fullCover}
            alt=""
            className={`w-full h-full ${fullCover === DEFAULT_TRACK_COVER ? 'object-contain p-8 bg-[#1E1713]' : 'mono-art object-cover'}`}
            decoding="async"
            width={600}
            height={600}
          />
        </div>
      </div>

      {/* Song info + controls */}
      <div className="px-6 sm:px-10 pb-6 w-full max-w-xl mx-auto">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="min-w-0 flex-1">
            <h2 className="font-display font-medium text-2xl sm:text-3xl truncate leading-tight" style={{ color: 'var(--text)' }}>
              {current.title}
            </h2>
            <p className="font-script text-base sm:text-lg truncate mt-1" style={{ color: 'var(--gold)' }}>
              {current.artistName || 'Beyond Legacy'}
            </p>
          </div>
          <button className="p-2 active:scale-90 flex-shrink-0" style={{ color: 'var(--text-muted)' }} aria-label="Like">
            <HeartIcon size={23} />
          </button>
        </div>

        {/* Progress bar */}
        <div className="mb-5">
          <input
            type="range" min={0} max={duration || 0} value={progress}
            onChange={e => seek(parseFloat(e.target.value))}
            className="w-full fs-slider"
            aria-label="Seek"
            style={{
              background: `linear-gradient(to right, rgb(var(--accent-rgb)) ${pct}%, rgba(244,235,220,0.22) ${pct}%)`
            }}
          />
          <div className="flex justify-between text-[11px] sm:text-xs mt-1.5 font-mono" style={{ color: 'var(--text-muted)' }}>
            <span>{fmtTime(progress)}</span>
            <span>{fmtTime(duration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <button
            onClick={toggleShuffle}
            className="p-2 rounded-full transition-colors active:scale-90"
            style={{ color: shuffle ? 'var(--gold)' : 'var(--text-muted)' }}
            aria-label="Toggle shuffle"
            title={shuffle ? 'Shuffle on' : 'Shuffle off'}
          >
            <ShuffleIcon size={20} />
            {shuffle && <span className="block w-1 h-1 rounded-full mx-auto mt-1" style={{ background: 'var(--gold)' }} />}
          </button>
          <button onClick={prev} className="p-2 active:scale-90 transition-transform" style={{ color: 'var(--text)' }} aria-label="Previous">
            <PrevIcon size={30} />
          </button>
          <button
            onClick={togglePlay}
            className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
            style={{ background: 'var(--gold)', color: 'var(--on-accent)', boxShadow: '0 12px 34px -10px rgb(var(--accent-rgb) / 0.55)' }}
            aria-label="Play/Pause"
          >
            {playing ? <PauseIcon size={26} /> : <PlayIcon size={26} className="ml-1" />}
          </button>
          <button onClick={next} className="p-2 active:scale-90 transition-transform" style={{ color: 'var(--text)' }} aria-label="Next">
            <NextIcon size={30} />
          </button>
          <button
            onClick={toggleRepeat}
            className="p-2 rounded-full transition-colors active:scale-90 relative"
            style={{ color: repeat !== 'off' ? 'var(--gold)' : 'var(--text-muted)' }}
            aria-label={`Repeat: ${repeat}`}
            title={`Repeat: ${repeat === 'off' ? 'off' : repeat === 'all' ? 'all' : 'one'}`}
          >
            {repeat === 'one' ? <RepeatOneIcon size={20} /> : <RepeatIcon size={20} />}
            {repeat !== 'off' && <span className="block w-1 h-1 rounded-full mx-auto mt-1" style={{ background: 'var(--gold)' }} />}
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes eq {
          0%, 100% { height: 30%; }
          50% { height: 100%; }
        }
        .fs-slider {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 4px;
          border-radius: 2px;
          outline: none;
        }
        .fs-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 14px; height: 14px;
          border-radius: 50%;
          background: rgb(var(--accent-rgb));
          border: 2px solid #17110E;
          cursor: pointer;
        }
        .fs-slider::-moz-range-thumb {
          width: 14px; height: 14px;
          border-radius: 50%;
          background: rgb(var(--accent-rgb));
          border: 2px solid #17110E;
          cursor: pointer;
        }
      `}</style>
    </div>
  )
}

export function PlayerSpacer() {
  return <div className="h-16 sm:h-20" aria-hidden="true" />
}

// ----------------------------------------------------------------
// INLINE ICONS (no extra imports needed)
// ----------------------------------------------------------------
function PlayIcon({ size = 20, className = '' }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}><polygon points="6 3 20 12 6 21 6 3"/></svg>
}
function PauseIcon({ size = 20, className = '' }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>
}
function PrevIcon({ size = 20, className = '' }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}><polygon points="19 20 9 12 19 4 19 20"/><rect x="5" y="4" width="2" height="16" rx="0.5"/></svg>
}
function NextIcon({ size = 20, className = '' }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}><polygon points="5 4 15 12 5 20 5 4"/><rect x="17" y="4" width="2" height="16" rx="0.5"/></svg>
}
function DownloadIcon({ size = 16, className = '' }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
}
function LockIcon({ size = 14, className = '' }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
}
function ShuffleIcon({ size = 20, className = '' }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="16 3 21 3 21 8"/><line x1="4" x2="21" y1="20" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" x2="21" y1="15" y2="21"/><line x1="4" x2="9" y1="4" y2="9"/></svg>
}
function RepeatIcon({ size = 20, className = '' }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>
}
function RepeatOneIcon({ size = 20, className = '' }) {
  // Repeat with "1" badge (repeat-one mode)
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m17 2 4 4-4 4"/>
      <path d="M3 11v-1a4 4 0 0 1 4-4h14"/>
      <path d="m7 22-4-4 4-4"/>
      <path d="M21 13v1a4 4 0 0 1-4 4H3"/>
      <text x="12" y="14" textAnchor="middle" fontSize="8" fontWeight="bold" fill="currentColor" stroke="none">1</text>
    </svg>
  )
}
function HeartIcon({ size = 24, className = '' }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
}
function ChevronDownIcon({ size = 24, className = '' }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="6 9 12 15 18 9"/></svg>
}
function DotsIcon({ size = 22, className = '' }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>
}
