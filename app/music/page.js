'use client'
import { useEffect, useState, useMemo } from 'react'
import { Search, ArrowLeft, Lock, Disc3 } from 'lucide-react'
import { useSession, signIn } from 'next-auth/react'
import {
  usePlayer,
  groupByAlbum,
  groupByGenre,
  AlbumCard,
  AlbumHero,
  TrackRow,
  MiniPlayer,
  FullScreenPlayer,
  PlayerSpacer,
} from '@/components/MusicPlayer'

export default function MusicPage() {
  const { data: session } = useSession()
  const { current, playing, shuffle, toggleShuffle, togglePlay, playTracks, setFullScreen, fullScreen } = usePlayer()

  const [tracks, setTracks] = useState([])
  const [genres, setGenres] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [activeGenre, setActiveGenre] = useState('all') // 'all' or genre._id
  const [activeAlbum, setActiveAlbum] = useState(null) // album object when viewing an album

  useEffect(() => {
    setLoading(true)
    // Use the browser's HTTP cache — our /api/music and /api/genres endpoints
    // return Cache-Control: s-maxage=60, stale-while-revalidate=300 so repeat
    // visits / Back button / tab refocus loads instantly instead of waiting
    // on MongoDB + Cloudinary every time.
    Promise.all([
      fetch('/api/music', { cache: 'force-cache' }).then(r => r.json()).catch(() => []),
      fetch('/api/genres', { cache: 'force-cache' }).then(r => r.json()).catch(() => []),
    ]).then(([t, g]) => {
      setTracks(Array.isArray(t) ? t : [])
      setGenres(Array.isArray(g) ? g : [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  // Filter by genre first, then search
  const genreFilteredTracks = useMemo(() => {
    if (activeGenre === 'all') return tracks
    return tracks.filter(t => {
      if (!t.genreId && !t.genreName) return false
      return String(t.genreId || '') === String(activeGenre) || t.genreName === activeGenre
    })
  }, [tracks, activeGenre])

  // In "All" view, group by GENRE (each genre becomes an album-style card).
  // When a specific genre is selected, fall back to album grouping within it.
  const albums = useMemo(() => {
    if (activeGenre === 'all') return groupByGenre(genreFilteredTracks, genres)
    return groupByAlbum(genreFilteredTracks)
  }, [genreFilteredTracks, activeGenre, genres])

  // Filter albums/songs by search
  const filteredAlbums = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return albums
    return albums
      .map(album => {
        const nameMatch = album.name.toLowerCase().includes(q)
        const artistMatch = (album.artist || '').toLowerCase().includes(q)
        const matchedTracks = album.tracks.filter(t =>
          t.title?.toLowerCase().includes(q) ||
          t.artistName?.toLowerCase().includes(q) ||
          t.genreName?.toLowerCase().includes(q)
        )
        if (nameMatch || artistMatch) return album
        if (matchedTracks.length) return { ...album, tracks: matchedTracks }
        return null
      })
      .filter(Boolean)
  }, [albums, query])

  // Genres that actually have tracks (plus any that admin created, but we show all for discoverability)
  // Always show "All" first; sort by order, then by trackCount desc, then name
  const visibleGenres = useMemo(() => {
    const sorted = [...genres].sort((a, b) => {
      if ((a.order || 0) !== (b.order || 0)) return (a.order || 0) - (b.order || 0)
      if ((b.trackCount || 0) !== (a.trackCount || 0)) return (b.trackCount || 0) - (a.trackCount || 0)
      return (a.name || '').localeCompare(b.name || '')
    })
    return sorted
  }, [genres])

  const currentGenreName = useMemo(() => {
    if (activeGenre === 'all') return null
    const g = genres.find(x => x._id === activeGenre)
    return g ? g.name : null
  }, [activeGenre, genres])

  const isPlayingThisAlbum = activeAlbum && current &&
    activeAlbum.tracks.some(t => t._id === current._id) && playing

  const handlePlayAlbum = (album) => {
    const trackIds = new Set(album.tracks.map(t => t._id))
    if (current && trackIds.has(current._id)) {
      togglePlay()
      return
    }
    playTracks(album.tracks, 0, { shuffle: shuffle })
  }

  const handleShufflePlayAlbum = (album) => {
    const trackIds = new Set(album.tracks.map(t => t._id))
    if (shuffle && current && trackIds.has(current._id)) {
      toggleShuffle()
      return
    }
    if (!shuffle) toggleShuffle()
    playTracks(album.tracks, 0, { shuffle: true })
  }

  const handlePlayTrackInAlbum = (track, _idx) => {
    const list = activeAlbum ? activeAlbum.tracks : [track]
    playTracks(list, list.findIndex(t => t._id === track._id), { shuffle: shuffle })
  }

  return (
    <div className="relative min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* ======= BROWSE ALL ALBUMS ======= */}
      {!activeAlbum && (
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[380px]"
            style={{ background: 'radial-gradient(ellipse 60% 70% at 80% 0%, rgb(var(--accent-rgb) / 0.09), transparent 70%)' }}
          />
          <div className="shell relative z-10 pt-10 sm:pt-14 lg:pt-16 pb-10">
            {/* Editorial heading */}
            <div
              className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end pb-8 mb-8 md:mb-10"
              style={{ borderBottom: '1px solid var(--border)' }}
            >
              <div className="lg:col-span-7">
                <p className="kicker mb-3">The catalogue</p>
                <h1
                  className="font-display font-medium tracking-[-0.03em]"
                  style={{ color: 'var(--text)', fontSize: 'clamp(2.6rem, 7.2vw, 5.8rem)', lineHeight: 0.95 }}
                >
                  Our music
                </h1>
              </div>
              <div className="lg:col-span-5">
                <p className="text-[15px] leading-relaxed max-w-xl" style={{ color: 'var(--text-muted)' }}>
                  Pick a genre to explore — open any sleeve or song to play. Streaming is free; sign in with Google when you want to download.
                </p>
              </div>
            </div>

            {/* Search + genre pills */}
            <div className="flex flex-col lg:flex-row gap-4 lg:items-center mb-7 md:mb-9">
              <div className="relative w-full max-w-md flex-shrink-0">
                <Search size={17} className="absolute pointer-events-none" style={{ left: 15, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                <input
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search songs, artists, albums…"
                  aria-label="Search music"
                  className="form-input w-full"
                  style={{ paddingLeft: 44 }}
                />
              </div>
              {visibleGenres.length > 0 && (
                <div className="min-w-0 lg:flex-1 overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
                  <div className="flex gap-2 min-w-max pb-1 lg:justify-end">
                    <button
                      type="button"
                      onClick={() => setActiveGenre('all')}
                      aria-pressed={activeGenre === 'all'}
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-medium rounded-full transition-colors whitespace-nowrap ${activeGenre === 'all' ? '' : 'hover:text-gold'}`}
                      style={activeGenre === 'all'
                        ? { background: 'var(--gold)', color: 'var(--on-accent)', border: '1px solid var(--gold)' }
                        : { background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border-strong)' }}
                    >
                      <Disc3 size={14} /> All
                    </button>
                    {visibleGenres.map(g => {
                      const active = activeGenre === g._id
                      return (
                        <button
                          key={g._id}
                          type="button"
                          onClick={() => setActiveGenre(activeGenre === g._id ? 'all' : g._id)}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-medium rounded-full transition-colors whitespace-nowrap ${active ? '' : 'hover:text-gold'}`}
                          style={active
                            ? { background: 'var(--gold)', color: 'var(--on-accent)', border: '1px solid var(--gold)' }
                            : { background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border-strong)' }}
                        >
                          {g.name}
                          {typeof g.trackCount === 'number' && g.trackCount > 0 && (
                            <span
                              className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                              style={active
                                ? { background: 'rgb(var(--on-accent-rgb) / 0.16)', color: 'var(--on-accent)' }
                                : { background: 'var(--gold-dim)', color: 'var(--gold)' }}
                            >
                              {g.trackCount}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Active genre header */}
            {currentGenreName && (
              <div className="mb-6 flex items-center gap-3 flex-wrap">
                <span
                  className="px-3.5 py-1.5 rounded-full text-[12.5px] font-medium"
                  style={{ background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--border-strong)' }}
                >
                  {currentGenreName}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveGenre('all')}
                  className="text-xs flex items-center gap-1.5 transition-colors hover:text-gold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <ArrowLeft size={13} /> Clear filter
                </button>
              </div>
            )}

            {/* Sign-in banner for downloads */}
            {!session && (
              <div
                className="mb-8 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderLeft: '3px solid var(--gold)', borderRadius: 3 }}
              >
                <p className="text-[13.5px] sm:text-sm flex items-start sm:items-center gap-2.5 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  <Lock size={15} className="flex-shrink-0 mt-0.5 sm:mt-0" style={{ color: 'var(--gold)' }} />
                  <span>Streaming is free for everyone — <strong style={{ color: 'var(--text)', fontWeight: 600 }}>sign in with Google</strong> to download tracks.</span>
                </p>
                <button
                  type="button"
                  onClick={() => signIn('google', { callbackUrl: '/music' })}
                  className="btn-gold text-[13px] whitespace-nowrap flex-shrink-0"
                >
                  Sign in to download
                </button>
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-10">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="w-full animate-pulse">
                    <div className="w-full aspect-square sleeve mb-3" style={{ background: 'var(--bg-elev)', border: '1px solid var(--border)' }} />
                    <div className="h-4 rounded-sm w-3/4 mb-2" style={{ background: 'var(--bg-elev)' }} />
                    <div className="h-3 rounded-sm w-1/2" style={{ background: 'var(--bg-elev)' }} />
                  </div>
                ))}
              </div>
            ) : tracks.length === 0 ? (
              <div className="surface-card px-8 py-16 sm:py-20 text-center">
                <p className="font-display text-2xl sm:text-3xl" style={{ color: 'var(--text)' }}>Music coming soon</p>
                <p className="text-sm mt-2 max-w-md mx-auto" style={{ color: 'var(--text-muted)' }}>
                  New releases from the roster are on the way. Check back soon for the first drops.
                </p>
              </div>
            ) : filteredAlbums.length === 0 ? (
              <div className="surface-card p-10 sm:p-14 text-center">
                <p className="font-display text-2xl sm:text-3xl" style={{ color: 'var(--text)' }}>
                  {currentGenreName ? `No tracks in ${currentGenreName} yet` : 'No results'}
                </p>
                <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
                  Try another title or artist, or clear the filters to browse the full catalogue.
                </p>
                <button
                  type="button"
                  onClick={() => { setQuery(''); setActiveGenre('all') }}
                  className="btn-outline mt-6"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                <p className="font-script text-base mb-6" style={{ color: 'var(--text-muted)' }}>
                  {activeGenre === 'all'
                    ? `${filteredAlbums.length} genre${filteredAlbums.length !== 1 ? 's' : ''} — open a sleeve to play every track in that genre`
                    : `${filteredAlbums.length} collection${filteredAlbums.length !== 1 ? 's' : ''} in ${currentGenreName || 'this genre'}`}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-10">
                  {filteredAlbums.map(album => (
                    <AlbumCard
                      key={album.name + (album.isGenre ? '-g' : '-a')}
                      album={album}
                      onClick={(a) => setActiveAlbum(a)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ======= ALBUM DETAIL VIEW ======= */}
      {activeAlbum && (
        <div className="min-h-screen pt-4 sm:pt-0">
          <AlbumHero album={activeAlbum} onPlay={() => handlePlayAlbum(activeAlbum)} onShufflePlay={() => handleShufflePlayAlbum(activeAlbum)} isPlayingThisAlbum={isPlayingThisAlbum} />

          {/* Back button + tracklist */}
          <div className="w-full" style={{ background: 'var(--bg)' }}>
            <div className="shell py-6 sm:py-9">
              <div className="max-w-5xl mx-auto">
                <button
                  type="button"
                  onClick={() => setActiveAlbum(null)}
                  className="flex items-center gap-2 text-sm mb-5 p-2 -ml-2 active:scale-95 transition-all hover:text-gold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <ArrowLeft size={17} />
                  Back to all music
                </button>

                {/* Table header (desktop only) */}
                <div
                  className="hidden sm:grid grid-cols-[32px_1fr_auto] gap-3 px-3 pb-3 text-[11px] tracking-[0.14em] uppercase"
                  style={{ borderBottom: '1px solid var(--border-strong)', color: 'var(--text-dim)' }}
                >
                  <span className="text-right">#</span>
                  <span>Title</span>
                  <span aria-label="Duration">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  </span>
                </div>

                <div>
                  {activeAlbum.tracks.map((t, i) => (
                    <div key={t._id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <TrackRow
                        track={t}
                        index={i}
                        onPlay={handlePlayTrackInAlbum}
                      />
                    </div>
                  ))}
                </div>

                {/* End spacer */}
                <div className="h-24" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mini player bar (docked at bottom when a song is loaded) */}
      <MiniPlayer />
      <PlayerSpacer />

      {/* Full-screen now playing */}
      {fullScreen && current && (
        <FullScreenPlayer onClose={() => setFullScreen(false)} />
      )}

      {/* Equalizer animation keyframes (injected once) */}
      <style jsx global>{`
        @keyframes eq {
          0%, 100% { height: 30%; }
          50% { height: 100%; }
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  )
}
