import { useEffect, useState } from 'react'

/*
 * useArtists — the shared public artist list (homepage, /artists page,
 * purchase modal).
 *
 * Why this exists: each of those used to fetch '/api/artists' on its own.
 * Worse, the homepage fetch sat inside an effect that depended on
 * `artists` itself — every response stored a new array, which re-triggered
 * the effect, which fetched again… an endless GET /api/artists loop.
 * Centralizing the fetch here makes that impossible: components never
 * call the API directly, concurrent requests are deduped into one, and
 * the result is cached for the session (60s TTL — the same lifetime the
 * API already advertises via `Cache-Control: s-maxage=60`).
 *
 * After adding/editing/deleting an artist in Admin, call
 * invalidateArtistsCache() so the public pages refresh immediately
 * instead of waiting out the TTL.
 */

const TTL_MS = 60_000

let cache = null // { artists, ts } | null
let inFlight = null // Promise<artist[]> | null

function loadArtists() {
  if (cache && Date.now() - cache.ts < TTL_MS) return Promise.resolve(cache.artists)
  if (inFlight) return inFlight
  inFlight = fetch('/api/artists', { cache: 'force-cache' })
    .then(r => r.json())
    .then(data => {
      const artists = Array.isArray(data) ? data : []
      cache = { artists, ts: Date.now() }
      return artists
    })
    .catch(() => cache?.artists ?? [])
    .finally(() => { inFlight = null })
  return inFlight
}

export function invalidateArtistsCache() {
  cache = null
}

export function useArtists() {
  // Seed from cache when available: repeat visits render instantly and
  // stale data shows while a refresh is in flight (stale-while-revalidate).
  const [artists, setArtists] = useState(() => cache?.artists ?? [])
  const [loading, setLoading] = useState(() => !cache || Date.now() - cache.ts >= TTL_MS)

  useEffect(() => {
    let cancelled = false
    loadArtists().then(data => {
      if (cancelled) return
      setArtists(data)
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [])

  return { artists, loading }
}
