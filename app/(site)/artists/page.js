'use client'
import { useEffect, useState, useMemo } from 'react'
import { Play, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import VideoModal from '@/components/VideoModal'
import SmartImage from '@/components/SmartImage'
import { MobileSwipeRow } from '@/components/TalentCarousel'

/*
 * TalentCard — editorial "sleeve" card mirrored from the homepage roster:
 * arched full-colour portrait on a hairline frame, serif name + role below.
 */
function TalentCard({ artist, onClick }) {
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
          style={{ color: 'var(--text)', fontSize: 'clamp(1.05rem, 1.6vw, 1.22rem)' }}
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

export default function ArtistsPage() {
  const [artists, setArtists] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all') // 'all' | 'group' | 'solo'

  useEffect(() => {
    // Use browser HTTP cache so Back button / new tab / revisits load
    // instantly. Server sets Cache-Control: s-maxage=60, stale-while-revalidate=300.
    fetch('/api/artists', { cache: 'force-cache' })
      .then(r => r.json())
      .then(data => { setArtists(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  // PayMongo return toast + auto-open artist
  useEffect(() => {
    if (typeof window === 'undefined') return
    const url = new URL(window.location.href)
    const giftStatus = url.searchParams.get('gift')
    const artistId = url.searchParams.get('artistId')
    const artistName = url.searchParams.get('artist')

    if (giftStatus === 'success') {
      const name = artistName ? decodeURIComponent(artistName) : 'the artist'
      toast.success(`🎁 Thank you! Your gift to ${name} was sent successfully.`, { duration: 6000 })
    } else if (giftStatus === 'cancelled') {
      toast('Gift cancelled — no payment was taken.', { icon: 'ℹ️' })
    }

    if ((giftStatus === 'success' || giftStatus === 'cancelled') && artistId) {
      const tryOpen = () => {
        const found = artists.find(a => String(a._id) === String(artistId))
        if (found) {
          setSelected(found)
          window.history.replaceState({}, '', '/artists')
        }
      }
      if (artists.length) tryOpen()
      else {
        const t = setInterval(() => { if (artists.length) { tryOpen(); clearInterval(t) } }, 200)
        setTimeout(() => clearInterval(t), 8000)
      }
    }
  }, [artists])

  // Keep the group relationship available to search. A group name should
  // also find all of its artist members, even when the member's own name does
  // not contain the search text.
  const groupById = useMemo(() => {
    const map = new Map()
    artists.filter(a => a.isGroup).forEach(group => map.set(String(group._id), group))
    return map
  }, [artists])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matchesOwnFields = a => (
      a.name?.toLowerCase().includes(q) ||
      a.title?.toLowerCase().includes(q) ||
      a.bio?.toLowerCase().includes(q)
    )

    return artists.filter(a => {
      if (filter === 'solo' && a.isGroup) return false
      if (filter === 'group' && !a.isGroup) return false
      if (!q) return true

      // Include an artist when the searched text matches their parent group.
      const parentGroup = a.groupId ? groupById.get(String(a.groupId)) : null
      const parentMatches = !!parentGroup && matchesOwnFields(parentGroup)

      // Also keep the group visible when the searched text matches one of its
      // members, which makes related search results work in both directions.
      const memberMatches = a.isGroup && artists.some(member => (
        !member.isGroup &&
        member.groupId && String(member.groupId) === String(a._id) &&
        matchesOwnFields(member)
      ))

      return matchesOwnFields(a) || parentMatches || memberMatches
    })
  }, [artists, query, filter, groupById])

  const groups = filtered.filter(a => a.isGroup)
  const individuals = filtered.filter(a => !a.isGroup)

  const parentGroup = (artist) => {
    if (!artist.groupId) return null
    return artists.find(g => g.isGroup && String(g._id) === String(artist.groupId)) || null
  }

  const renderGroupCaption = (a) => {
    const g = parentGroup(a)
    if (!g) return null
    return (
      <p className="font-script text-[13px] text-center px-1 truncate mt-1.5" style={{ color: 'var(--text-muted)' }}>
        with <span style={{ color: 'var(--gold)' }}>{g.name}</span>
      </p>
    )
  }

  const renderCard = (a) => (
    <div key={a._id} style={{ minWidth: 0 }}>
      <TalentCard artist={a} onClick={() => setSelected(a)} />
      {!a.isGroup && renderGroupCaption(a)}
    </div>
  )

  const filterButtons = [
    { id: 'all', label: 'All' },
    { id: 'group', label: 'Groups' },
    { id: 'solo', label: 'Artists' },
  ]

  return (
    <div className="relative w-full" style={{ background: 'var(--bg)' }}>
      {/* Decorative warm glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        style={{ background: 'radial-gradient(ellipse 60% 70% at 82% 0%, rgb(var(--accent-rgb) / 0.09), transparent 70%)' }}
      />

      <div className="shell relative z-10 pt-10 sm:pt-14 lg:pt-16 pb-16 sm:pb-20 lg:pb-24">
        {/* Editorial heading */}
        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end pb-8 mb-8 md:mb-10"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <div className="lg:col-span-7">
            <p className="kicker mb-3">The roster</p>
            <h1
              className="font-display font-medium tracking-[-0.03em]"
              style={{ color: 'var(--text)', fontSize: 'clamp(2.6rem, 7.2vw, 5.8rem)', lineHeight: 0.95 }}
            >
              Our talents
            </h1>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[15px] leading-relaxed max-w-xl" style={{ color: 'var(--text-muted)' }}>
              Browse all groups and artists. Open any card to watch their video and send gifts — every artist, solo or in a group, is listed here.
            </p>
          </div>
        </div>

        {/* Search + filters */}
        <div className="flex flex-col md:flex-row gap-3 md:items-center mb-8 md:mb-12">
          <div className="relative flex-1 max-w-xl">
            <Search size={17} className="absolute pointer-events-none" style={{ left: 15, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search artists by name, title…"
              aria-label="Search artists"
              className="form-input w-full"
              style={{ paddingLeft: 44 }}
            />
          </div>
          <div className="flex gap-2 flex-wrap md:ml-auto">
            {filterButtons.map(f => {
              const active = filter === f.id
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={active}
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

        {loading ? (
          <>
            <div className="hidden md:grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 md:gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
                <div key={i} className="arch-top animate-pulse" style={{ aspectRatio: '3/4', background: 'var(--bg-elev)', border: '1px solid var(--border)' }} />
              ))}
            </div>
            <div className="md:hidden">
              <MobileSwipeRow>
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="snap-start flex-shrink-0 arch-top animate-pulse" style={{ width: '46vw', maxWidth: 190, aspectRatio: '3/4', background: 'var(--bg-elev)', border: '1px solid var(--border)' }} />
                ))}
              </MobileSwipeRow>
            </div>
          </>
        ) : filtered.length === 0 ? (
          <div className="surface-card p-10 sm:p-14 text-center">
            <p className="font-display text-2xl sm:text-3xl" style={{ color: 'var(--text)' }}>
              No artists found
            </p>
            <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
              Try a different name, or clear the search to see the whole roster.
            </p>
            {(query || filter !== 'all') && (
              <button
                type="button"
                onClick={() => { setQuery(''); setFilter('all') }}
                className="btn-outline mt-6"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div>
            {/* ======= DESKTOP (md+): editorial grid ======= */}
            <div className="hidden md:block">
              {filter === 'all' ? (
                <div className="space-y-12 md:space-y-16">
                  {groups.length > 0 && (
                    <section>
                      <div className="flex items-baseline gap-3 mb-6">
                        <h2 className="font-display text-2xl md:text-[1.8rem]" style={{ color: 'var(--text)' }}>Groups</h2>
                        <span className="font-script text-base" style={{ color: 'var(--text-muted)' }}>{groups.length} on file</span>
                      </div>
                      <div className="grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 md:gap-6">
                        {groups.map(g => renderCard(g))}
                      </div>
                    </section>
                  )}
                  {individuals.length > 0 && (
                    <section>
                      <div className="flex items-baseline gap-3 mb-6">
                        <h2 className="font-display text-2xl md:text-[1.8rem]" style={{ color: 'var(--text)' }}>Artists</h2>
                        <span className="font-script text-base" style={{ color: 'var(--text-muted)' }}>{individuals.length} on file</span>
                      </div>
                      <div className="grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 md:gap-6">
                        {individuals.map(a => renderCard(a))}
                      </div>
                    </section>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 md:gap-6">
                  {filtered.map(a => renderCard(a))}
                </div>
              )}
            </div>

            {/* ======= MOBILE (< md): swipeable editorial rows ======= */}
            <div className="md:hidden">
              {filter === 'all' ? (
                <div className="space-y-10">
                  {groups.length > 0 && (
                    <section>
                      <div className="flex items-baseline gap-2 mb-4 px-0.5">
                        <h2 className="font-display text-[1.45rem]" style={{ color: 'var(--text)' }}>Groups</h2>
                        <span className="font-script text-sm" style={{ color: 'var(--text-muted)' }}>{groups.length} on file</span>
                      </div>
                      <MobileSwipeRow>
                        {groups.map(g => (
                          <div key={g._id} className="snap-start flex-shrink-0" style={{ width: '46vw', maxWidth: 190 }}>
                            <TalentCard artist={g} onClick={() => setSelected(g)} />
                          </div>
                        ))}
                      </MobileSwipeRow>
                    </section>
                  )}
                  {individuals.length > 0 && (
                    <section>
                      <div className="flex items-baseline gap-2 mb-4 px-0.5">
                        <h2 className="font-display text-[1.45rem]" style={{ color: 'var(--text)' }}>Artists</h2>
                        <span className="font-script text-sm" style={{ color: 'var(--text-muted)' }}>{individuals.length} on file</span>
                      </div>
                      <MobileSwipeRow>
                        {individuals.map(a => (
                          <div key={a._id} className="snap-start flex-shrink-0" style={{ width: '46vw', maxWidth: 190 }}>
                            <TalentCard artist={a} onClick={() => setSelected(a)} />
                            {renderGroupCaption(a)}
                          </div>
                        ))}
                      </MobileSwipeRow>
                    </section>
                  )}
                </div>
              ) : (
                <MobileSwipeRow>
                  {filtered.map(a => (
                    <div key={a._id} className="snap-start flex-shrink-0" style={{ width: '46vw', maxWidth: 190 }}>
                      <TalentCard artist={a} onClick={() => setSelected(a)} />
                      {!a.isGroup && renderGroupCaption(a)}
                    </div>
                  ))}
                </MobileSwipeRow>
              )}
            </div>
          </div>
        )}
      </div>

      {selected && <VideoModal artist={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
