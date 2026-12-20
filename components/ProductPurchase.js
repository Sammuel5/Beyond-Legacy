'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Heart, Lock, Shield } from 'lucide-react'
import { useSession, signIn } from 'next-auth/react'
import toast from 'react-hot-toast'
import CashAppPayment from './CashAppPayment'

export default function ProductPurchase({ product, onBack, initialArtistId = '' }) {
  const { data: session } = useSession()
  const [message, setMessage] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('instapay') // instapay | cashapp
  const [artists, setArtists] = useState([])
  const [artistsLoading, setArtistsLoading] = useState(true)
  const [artistId, setArtistId] = useState(initialArtistId || '')
  const [recipientChangeEnabled, setRecipientChangeEnabled] = useState(false)
  const amountPesos = useMemo(() => Number(product?.pricePesos || (Number(product?.priceCentavos || 0) / 100)), [product])
  const amountUsd = useMemo(() => Number(product?.priceUsd || 0), [product])
  const formattedUSD = `$${amountUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  const formattedPHP = `₱${amountPesos.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  const formattedAmount = `${formattedUSD} · ${formattedPHP}`

  useEffect(() => {
    let cancelled = false
    fetch('/api/artists', { cache: 'force-cache' })
      .then(res => res.json())
      .then(data => {
        if (!cancelled) setArtists(Array.isArray(data) ? data : [])
      })
      .catch(() => {
        if (!cancelled) setArtists([])
      })
      .finally(() => {
        if (!cancelled) setArtistsLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    // The artist page supplies this id when it opens Support Gifts. Use that
    // recipient by default, but let the supporter change it for another gift.
    setArtistId(initialArtistId || '')
    setRecipientChangeEnabled(false)
  }, [initialArtistId])

  if (!product) return null

  const contextArtist = initialArtistId
    ? artists.find(artist => String(artist._id) === String(initialArtistId))
    : null
  const hasLockedArtist = !!(initialArtistId && contextArtist)

  const requireLogin = () => {
    if (!session) {
      toast.error('Please sign in with Google first to purchase a gift securely')
      signIn('google', { callbackUrl: window.location.href })
      return false
    }
    return true
  }

  return (
    <div className="p-4 sm:p-6" style={{ color: 'var(--text)' }}>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-[13px] mb-5 transition-colors hover:!text-[var(--gold)]"
          style={{ color: 'var(--text-muted)' }}
        >
          <ArrowLeft size={15} /> Back to product details
        </button>
      )}

      <div className="flex items-start gap-4 mb-5">
        <div
          className="w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 overflow-hidden sleeve"
          style={{ border: '1px solid var(--border)', background: 'var(--bg-elev)' }}
        >
          <img src={product.imageUrl} alt="" className="mono-art w-full h-full object-cover" />
        </div>
        <div className="min-w-0">
          <p className="font-script text-[14px] leading-none" style={{ color: 'var(--gold)' }}>Virtual TikTok Live Gift</p>
          <h3 className="font-display font-medium text-xl sm:text-2xl leading-tight mt-1.5 tracking-[-0.02em]" style={{ color: 'var(--text)' }}>
            {product.name}
          </h3>
          <p className="font-display font-semibold text-lg mt-1.5" style={{ color: 'var(--gold)' }}>{formattedAmount}</p>
          {product.fxRate && (
            <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-dim)' }}>
              Live rate: $1 ≈ ₱{Number(product.fxRate).toFixed(2)}
            </p>
          )}
        </div>
      </div>

      <div className="mb-5">
        {hasLockedArtist && !recipientChangeEnabled ? (
          <div
            className="p-3.5 sm:p-4"
            style={{
              background: 'var(--bg-elev)',
              border: '1px solid var(--border)',
              borderLeft: '3px solid var(--gold)',
              borderRadius: 3,
            }}
          >
            <p className="font-script text-[14px] leading-none" style={{ color: 'var(--gold)' }}>Recipient selected from artist page</p>
            <div className="mt-2 flex items-center flex-wrap gap-2">
              <span className="font-display font-medium text-lg sm:text-xl leading-tight" style={{ color: 'var(--text)' }}>{contextArtist.name}</span>
              {contextArtist.isGroup && (
                <span
                  className="font-script text-[13px] px-2 py-0.5"
                  style={{ color: 'var(--gold)', border: '1px solid var(--border)', borderRadius: 2 }}
                >
                  Group
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed mt-1.5" style={{ color: 'var(--text-muted)' }}>
              This gift will be recorded for {contextArtist.name}.
            </p>
            <button
              type="button"
              onClick={() => setRecipientChangeEnabled(true)}
              className="btn-outline mt-3 !min-h-[38px] !px-3.5 !py-2 text-xs"
            >
              Change artist or group
            </button>
          </div>
        ) : (
          <>
            <label
              htmlFor="support-recipient"
              className="mb-2 block text-[12.5px] font-semibold"
              style={{ color: 'var(--text)' }}
            >
              Who is this gift for? <span style={{ color: 'var(--gold)' }}>*</span>
            </label>
            <p className="text-xs leading-relaxed mb-2" style={{ color: 'var(--text-muted)' }}>
              Choose the artist or group who will receive this support. This name will be recorded in Admin → Gifts.
            </p>
            {initialArtistId && !artistsLoading && (
              <p
                className="text-xs leading-relaxed mb-2 p-2.5"
                style={{ color: 'var(--text)', background: 'rgba(217,119,6,0.10)', border: '1px solid rgba(217,119,6,0.32)', borderRadius: 2 }}
              >
                That artist or group is no longer available. Please choose another recipient.
              </p>
            )}
            <select
              id="support-recipient"
              value={artistId}
              onChange={event => setArtistId(event.target.value)}
              disabled={artistsLoading}
              required
              className="form-input w-full text-sm"
              style={{ color: 'var(--text)' }}
            >
              <option value="" style={{ backgroundColor: 'var(--input-bg)', color: 'var(--text)', fontWeight: '600' }}>
                {artistsLoading ? 'Loading artists…' : 'Select an artist or group'}
              </option>
              {artists.map(artist => (
                <option
                  key={artist._id}
                  value={artist._id}
                  style={{ backgroundColor: 'var(--input-bg)', color: 'var(--text)', fontWeight: '600' }}
                >
                  {artist.name}{artist.isGroup ? ' · Group' : ''}
                </option>
              ))}
            </select>
            {!artistsLoading && artists.length === 0 && (
              <p
                className="text-xs mt-2 p-2.5"
                style={{ color: 'var(--text)', background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.35)', borderRadius: 2 }}
              >
                No active artists are available right now. Please try again later.
              </p>
            )}
          </>
        )}
      </div>

      {!session && (
        <div
          className="p-4 mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          style={{ background: 'var(--gold-dim)', border: '1px solid var(--border)', borderRadius: 3 }}
        >
          <p className="text-[13px] leading-relaxed flex items-start gap-2" style={{ color: 'var(--text)' }}>
            <Lock size={15} className="flex-shrink-0 mt-0.5" style={{ color: 'var(--gold)' }} />
            <span>Sign in is required so your order and live-gift receipt can be verified.</span>
          </p>
          <button
            type="button"
            onClick={() => signIn('google', { callbackUrl: window.location.href })}
            className="btn-gold !min-h-[40px] !px-3.5 !py-2 text-xs self-start sm:self-auto"
          >
            Sign in with Google
          </button>
        </div>
      )}

      <div className="mb-5">
        <label className="text-[12.5px] font-semibold mb-2 block" style={{ color: 'var(--text-muted)' }}>
          Message for the live host (optional)
        </label>
        <textarea
          value={message}
          onChange={e => setMessage(e.target.value)}
          maxLength={200}
          rows={3}
          placeholder="Example: Please show my gift during tonight's live."
          className="form-input resize-none"
        />
      </div>

      <div className="mb-5">
        <label className="text-[12.5px] font-semibold mb-2 block" style={{ color: 'var(--text-muted)' }}>Payment Method</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPaymentMethod('instapay')}
            className="p-3 text-center transition-all hover:!border-[#00D64F]/60"
            style={{
              border: `2px solid ${paymentMethod === 'instapay' ? '#00D64F' : 'var(--border)'}`,
              background: paymentMethod === 'instapay' ? 'rgba(0, 214, 79, 0.10)' : 'transparent',
              color: paymentMethod === 'instapay' ? 'var(--text)' : 'var(--text-muted)',
              borderRadius: 3,
            }}
          >
            <div className="text-lg mb-0.5">📱</div>
            <div className="text-[11px] sm:text-xs font-semibold tracking-wide">GCash / InstaPay QR</div>
            <div className="text-[10px] mt-0.5 opacity-70">GCash · Banks · Scan QR</div>
          </button>
          <button
            type="button"
            onClick={() => setPaymentMethod('cashapp')}
            className="p-3 text-center transition-all hover:!border-[#00D64F]/60"
            style={{
              border: `2px solid ${paymentMethod === 'cashapp' ? '#00D64F' : 'var(--border)'}`,
              background: paymentMethod === 'cashapp' ? 'rgba(0, 214, 79, 0.10)' : 'transparent',
              color: paymentMethod === 'cashapp' ? 'var(--text)' : 'var(--text-muted)',
              borderRadius: 3,
            }}
          >
            <div className="text-lg mb-0.5">💵</div>
            <div className="text-[11px] sm:text-xs font-semibold tracking-wide">Cash App</div>
            <div className="text-[10px] mt-0.5 opacity-70">Scan QR · Open link</div>
          </button>
        </div>
        <p className="text-[11px] mt-2 leading-relaxed" style={{ color: 'var(--text-dim)' }}>
          Both options use a manual payment screenshot. PayMongo is temporarily unavailable.
        </p>
      </div>

      <CashAppPayment
        key={paymentMethod}
        amountUsd={amountUsd}
        amountLabel={formattedAmount}
        context="product"
        productId={product._id}
        artistId={artistId || null}
        message={message}
        paymentMode={paymentMethod}
      />

      <div className="flex items-center justify-center gap-3 text-[10.5px] sm:text-xs flex-wrap pt-4" style={{ color: 'var(--text-dim)' }}>
        <span className="flex items-center gap-1"><Lock size={11} /> 256-bit SSL</span>
        <span className="flex items-center gap-1"><Shield size={11} /> Secure checkout</span>
        <span className="flex items-center gap-1"><Heart size={11} /> Receipt included</span>
      </div>
    </div>
  )
}
