'use client'

import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Heart, ListFilter, Lock, Package, Play, Search, X } from 'lucide-react'
import ProductPurchase from '@/components/ProductPurchase'
import SmartImage from '@/components/SmartImage'

const PRODUCTS_PER_PAGE = 20

export default function SupportPage() {
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState('name') // name | price-desc | price-asc
  const [page, setPage] = useState(1)
  const [detailProduct, setDetailProduct] = useState(null)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [artistContextId, setArtistContextId] = useState('')

  useEffect(() => {
    // Artist pages open this marketplace with ?artistId=... so the checkout
    // can keep the supporter on the artist/group they started from. A direct
    // visit to /support has no context id and keeps the recipient selector.
    const params = new URLSearchParams(window.location.search)
    setArtistContextId(params.get('artistId') || '')
  }, [])

  useEffect(() => {
    let cancelled = false
    fetch('/api/products', { cache: 'force-cache' })
      .then(res => res.json())
      .then(data => {
        if (!cancelled) setProducts(Array.isArray(data) ? data : [])
      })
      .catch(() => {
        if (!cancelled) setProducts([])
      })
      .finally(() => {
        if (!cancelled) setLoadingProducts(false)
      })
    return () => { cancelled = true }
  }, [])

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matches = q
      ? products.filter(product => (
          product.name?.toLowerCase().includes(q) ||
          product.description?.toLowerCase().includes(q)
        ))
      : products

    const priceCents = product => Number(product.priceUsdCents || 0)
    const alphabetical = (a, b) => (
      String(a.name || '').localeCompare(String(b.name || ''), undefined, { sensitivity: 'base', numeric: true })
      || Number(a.order || 0) - Number(b.order || 0)
    )

    return [...matches].sort((a, b) => {
      if (sortBy === 'price-desc') {
        return priceCents(b) - priceCents(a) || alphabetical(a, b)
      }
      if (sortBy === 'price-asc') {
        return priceCents(a) - priceCents(b) || alphabetical(a, b)
      }
      return alphabetical(a, b)
    })
  }, [products, query, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE))
  const currentPage = Math.min(page, totalPages)
  const pagedProducts = useMemo(() => {
    const start = (currentPage - 1) * PRODUCTS_PER_PAGE
    return filteredProducts.slice(start, start + PRODUCTS_PER_PAGE)
  }, [filteredProducts, currentPage])

  useEffect(() => {
    setPage(1)
  }, [query, sortBy])

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const changePage = nextPage => {
    const safePage = Math.max(1, Math.min(nextPage, totalPages))
    setPage(safePage)
    window.setTimeout(() => {
      document.getElementById('product-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 0)
  }

  const buyProduct = product => {
    setDetailProduct(null)
    setSelectedProduct(product)
    window.setTimeout(() => {
      document.getElementById('product-checkout')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 50)
  }

  const closeDetails = () => setDetailProduct(null)

  return (
    <div className="relative overflow-hidden w-full" style={{ background: 'var(--bg)' }}>
      {/* Warm atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        style={{ background: 'radial-gradient(ellipse 60% 70% at 82% 0%, rgb(var(--accent-rgb) / 0.09), transparent 70%)' }}
      />

      <div className="shell relative z-10 pt-10 sm:pt-14 lg:pt-16 pb-16 sm:pb-20 lg:pb-24">
        <header
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end pb-8 mb-10 md:mb-12"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <div className="lg:col-span-7">
            <p className="kicker mb-3 inline-flex items-center gap-2">
              <Package size={17} strokeWidth={1.7} /> TikTok Live gifts
            </p>
            <h1
              className="font-display font-medium tracking-[-0.03em]"
              style={{ color: 'var(--text)', fontSize: 'clamp(2.6rem, 7.2vw, 5.6rem)', lineHeight: 0.95 }}
            >
              Choose your gift
            </h1>
          </div>
          <div className="lg:col-span-5">
            <p className="leading-relaxed max-w-xl" style={{ color: 'var(--text-muted)', fontSize: 'clamp(0.96rem, 1.3vw, 1.08rem)' }}>
              Buy one of our original icon gifts. After payment, our live host can play its matching
              Gift Sneak Peek video on TikTok Live when your order is called.
            </p>
          </div>
        </header>

        <section aria-labelledby="product-shop-heading" className="mb-14 sm:mb-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-6 sm:mb-8">
            <div>
              <p className="font-script text-base mb-1" style={{ color: 'var(--gold)' }}>Original Beyond Legacy collection</p>
              <div className="flex items-baseline gap-3 flex-wrap">
                <h2 id="product-shop-heading" className="font-display font-medium text-3xl sm:text-[2.4rem] leading-none tracking-[-0.025em]" style={{ color: 'var(--text)' }}>
                  Live gifts
                </h2>
                <span className="font-script text-base" style={{ color: 'var(--text-muted)' }}>
                  {loadingProducts ? 'Loading…' : `${products.length} available`}
                </span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <div className="relative w-full sm:w-64">
                <Search size={16} className="absolute pointer-events-none" style={{ left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                <input
                  type="search"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search gifts…"
                  aria-label="Search products"
                  className="form-input w-full"
                  style={{ paddingLeft: 40 }}
                />
              </div>
              <div className="relative w-full sm:w-56">
                <ListFilter size={16} className="absolute pointer-events-none z-10" style={{ left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--gold)' }} />
                <label htmlFor="gift-sort" className="sr-only">Sort gifts</label>
                <select
                  id="gift-sort"
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  aria-label="Sort gifts"
                  className="form-input w-full"
                  style={{ paddingLeft: 40 }}
                >
                  <option value="name">Alphabetical (A–Z)</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="price-asc">Price: Low to High</option>
                </select>
              </div>
            </div>
          </div>

          {loadingProducts ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
              {Array.from({ length: 12 }).map((_, index) => (
                <div key={index} className="surface-card overflow-hidden animate-pulse">
                  <div className="aspect-[4/5]" style={{ background: 'var(--bg-elev)' }} />
                  <div className="p-3.5 space-y-2">
                    <div className="h-3.5 w-3/4 rounded-sm" style={{ background: 'var(--bg-elev)' }} />
                    <div className="h-3 w-1/2 rounded-sm" style={{ background: 'var(--bg-elev)' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="surface-card p-10 sm:p-14 text-center">
              <Package size={28} className="mx-auto mb-4" style={{ color: 'var(--gold)' }} />
              <p className="font-display text-2xl sm:text-3xl" style={{ color: 'var(--text)' }}>
                {query ? 'No gifts found' : 'Gift collection coming soon'}
              </p>
              <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
                {query ? 'Try a different name, or clear the search to see every gift.' : 'New live gifts will appear here as soon as they are ready.'}
              </p>
              {query && <button type="button" onClick={() => setQuery('')} className="btn-outline mt-6">Clear search</button>}
            </div>
          ) : (
            <div id="product-grid" className="scroll-mt-28">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
                {pagedProducts.map((product, index) => (
                  <ProductCard key={product._id || product.name} product={product} priority={currentPage === 1 && index < 6} onDetails={() => setDetailProduct(product)} />
                ))}
              </div>

              {totalPages > 1 && (
                <nav aria-label="Gift pages" className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mt-9 sm:mt-11">
                  <button
                    type="button"
                    onClick={() => changePage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="btn-outline !min-h-[42px] !px-4 !py-2 text-[13px] disabled:opacity-35 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={15} /> Previous
                  </button>
                  <span className="font-script text-[15px]" aria-live="polite" style={{ color: 'var(--text-muted)' }}>
                    Page {currentPage} of {totalPages} · {PRODUCTS_PER_PAGE} per page
                  </span>
                  <button
                    type="button"
                    onClick={() => changePage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="btn-outline !min-h-[42px] !px-4 !py-2 text-[13px] disabled:opacity-35 disabled:cursor-not-allowed"
                  >
                    Next <ChevronRight size={15} />
                  </button>
                </nav>
              )}
            </div>
          )}
        </section>

        <section id="product-checkout" className="scroll-mt-28 max-w-3xl mx-auto">
          {selectedProduct ? (
            <div className="surface-card overflow-hidden">
              <div
                className="px-5 sm:px-7 py-5 flex items-center justify-between gap-4"
                style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-elev)' }}
              >
                <div className="min-w-0">
                  <p className="font-script text-[15px] leading-none" style={{ color: 'var(--gold)' }}>Ready to purchase</p>
                  <h2 className="font-display text-xl sm:text-2xl mt-1.5 truncate leading-tight" style={{ color: 'var(--text)' }}>
                    {selectedProduct.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="w-10 h-10 flex items-center justify-center flex-shrink-0 rounded-full transition-colors hover:text-gold"
                  style={{ border: '1px solid var(--border-strong)', color: 'var(--text-muted)' }}
                  aria-label="Close checkout"
                >
                  <X size={18} />
                </button>
              </div>
              <ProductPurchase
                key={selectedProduct._id}
                product={selectedProduct}
                initialArtistId={artistContextId}
              />
            </div>
          ) : (
            <div className="surface-card p-8 sm:p-12 text-center">
              <span
                className="w-12 h-12 rounded-full inline-flex items-center justify-center mb-3"
                style={{ background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--border)' }}
              >
                <Heart size={21} />
              </span>
              <h2 className="font-display text-xl sm:text-2xl" style={{ color: 'var(--text)' }}>
                Select a gift to continue
              </h2>
              <p className="text-sm mt-2 max-w-md mx-auto leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Open any product above to watch its Gift Sneak Peek and see the purchase details.
              </p>
            </div>
          )}
        </section>

        <div className="flex items-center justify-center gap-2 mt-10 text-[12.5px] text-center" style={{ color: 'var(--text-dim)' }}>
          <Lock size={13} className="flex-shrink-0" /> Secure checkout · Official receipt · Live-host verification code
        </div>
      </div>

      {detailProduct && (
        <ProductDetailsModal product={detailProduct} onClose={closeDetails} onBuy={() => buyProduct(detailProduct)} />
      )}
    </div>
  )
}

function ProductCard({ product, priority, onDetails }) {
  return (
    <article
      className="group surface-card overflow-hidden transition-all duration-300 hover:-translate-y-0.5"
      style={{ borderRadius: 4 }}
    >
      <button type="button" onClick={onDetails} className="block w-full text-left">
        <div className="relative aspect-[4/5] overflow-hidden" style={{ background: 'var(--bg-elev)' }}>
          <SmartImage
            src={product.imageUrl}
            alt={product.name || 'Beyond Legacy gift'}
            className="mono-art absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            width={400}
            height={500}
            priority={priority}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(to top, rgba(18,12,9,0.45) 0%, rgba(18,12,9,0) 38%)' }}
          />
          <span
            className="absolute top-2.5 left-2.5 px-2.5 py-1 text-[10.5px] font-medium rounded-full backdrop-blur-sm"
            style={{ background: 'rgba(18,12,9,0.62)', color: '#F8F0E1', border: '1px solid rgba(248,240,225,0.22)' }}
          >
            Virtual gift
          </span>
        </div>
        <div className="p-3.5 sm:p-4">
          <h3 className="font-display text-[1.05rem] sm:text-[1.12rem] leading-tight truncate" title={product.name} style={{ color: 'var(--text)' }}>
            {product.name}
          </h3>
          <p className="font-display font-semibold text-[0.95rem] mt-1" style={{ color: 'var(--gold)' }}>{formatDualPrice(product)}</p>
          <p className="text-[12px] mt-1.5 line-clamp-2 min-h-[2.25rem] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {product.description || 'Original TikTok Live gift'}
          </p>
          <span
            className="mt-3.5 w-full inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2 py-2 text-[12.5px] font-semibold rounded-[2px] transition-colors group-hover:!bg-[var(--gold)] group-hover:!text-[var(--on-accent)] group-hover:!border-[var(--gold)]"
            style={{ border: '1px solid var(--border-strong)', color: 'var(--text)' }}
          >
            <Play size={13} fill="currentColor" /> View gift
          </span>
        </div>
      </button>
    </article>
  )
}

function ProductDetailsModal({ product, onClose, onBuy }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = event => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const directVideo = /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(product.videoUrl || '')

  return (
    <div
      className="fixed inset-0 z-[70] overflow-y-auto p-3 sm:p-6"
      style={{ background: 'var(--overlay)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
    >
      <div
        className="relative max-w-3xl mx-auto my-4 sm:my-10 surface-card overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 w-10 h-10 rounded-full backdrop-blur-sm flex items-center justify-center transition-colors"
          style={{ background: 'rgba(18,12,9,0.55)', color: '#F8F0E1', border: '1px solid rgba(248,240,225,0.25)' }}
          aria-label="Close product details"
        >
          <X size={19} />
        </button>
        <div className="grid md:grid-cols-2 gap-0">
          <div
            className="p-5 sm:p-8 flex flex-col justify-center"
            style={{ background: 'var(--bg-elev)' }}
          >
            <div
              className="aspect-square max-w-md mx-auto w-full overflow-hidden sleeve"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <SmartImage src={product.imageUrl} alt={product.name} className="mono-art w-full h-full object-cover" width={600} height={600} priority />
            </div>
          </div>
          <div className="p-5 sm:p-8 flex flex-col">
            <p className="kicker text-[15px]">Virtual TikTok Live Gift</p>
            <h2 className="font-display font-medium text-2xl sm:text-[2.1rem] leading-[1.05] mt-2 tracking-[-0.02em]" style={{ color: 'var(--text)' }}>
              {product.name}
            </h2>
            <p className="font-display font-semibold text-2xl mt-3" style={{ color: 'var(--gold)' }}>{formatDualPrice(product)}</p>
            {product.fxRate && (
              <p className="text-[11.5px] mt-1" style={{ color: 'var(--text-dim)' }}>
                Live rate: $1 ≈ ₱{Number(product.fxRate).toFixed(2)}
              </p>
            )}
            <p className="text-sm leading-relaxed mt-4" style={{ color: 'var(--text-muted)' }}>
              {product.description || 'An original Beyond Legacy gift made for TikTok Live.'}
            </p>

            <div className="mt-6">
              <p className="text-[12px] font-semibold tracking-[0.12em] uppercase mb-2.5" style={{ color: 'var(--text-dim)' }}>Gift Sneak Peek</p>
              {product.videoUrl ? (directVideo ? (
                <video src={product.videoUrl} controls playsInline className="w-full max-h-56 bg-[#17110E] object-contain sleeve" style={{ border: '1px solid var(--border)' }} />
              ) : (
                <a href={product.videoUrl} target="_blank" rel="noopener noreferrer" className="btn-outline w-full !min-h-[52px]">
                  <Play size={16} /> Open Gift Sneak Peek
                </a>
              )) : (
                <div
                  className="flex items-center justify-center w-full min-h-[56px] px-4 text-[13px] text-center rounded-[2px]"
                  style={{ border: '1px dashed var(--border-strong)', background: 'var(--bg)', color: 'var(--text-muted)' }}
                >
                  Gift Sneak Peek coming soon
                </div>
              )}
            </div>

            <button type="button" onClick={onBuy} className="btn-gold w-full mt-6 !min-h-[50px] text-sm font-semibold">
              Buy this gift · {formatDualPrice(product)}
            </button>
            <p className="text-[12px] text-center mt-3 leading-relaxed" style={{ color: 'var(--text-dim)' }}>
              After payment, quote your order code in the TikTok Live chat.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function formatDualPrice(product) {
  const usd = `$${Number(product?.priceUsd || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  const php = `₱${Number(product?.pricePesos || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  return `${usd} · ${php}`
}
