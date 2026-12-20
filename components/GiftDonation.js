'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Banknote, CalendarDays, Gift as GiftIcon, Heart, House, Lock, Shield, ShieldCheck, Wallet } from 'lucide-react'
import { GIFT_TYPES } from '@/lib/paymongo-config'
import { useSession, signIn } from 'next-auth/react'
import toast from 'react-hot-toast'
import CashAppPayment from './CashAppPayment'

// Keep Food/Clothes and the old Cash Tip type available in the backend for
// older records, but do not present them as public choices. The current artist
// support routes use USD source amounts and are converted to PHP at checkout.
const COMMISSARY = {
  id: 'commissary',
  name: GIFT_TYPES.commissary.label,
  description: GIFT_TYPES.commissary.description,
  defaultAmounts: GIFT_TYPES.commissary.presetAmounts,
  minimumUsd: GIFT_TYPES.commissary.minimumUsd,
}
const PTO_DAY = {
  id: 'pto',
  name: GIFT_TYPES.pto.label,
  description: GIFT_TYPES.pto.description,
  defaultAmounts: GIFT_TYPES.pto.presetAmounts,
  minimumUsd: GIFT_TYPES.pto.minimumUsd,
}
const HOME_3_DAYS = {
  id: 'home3',
  name: GIFT_TYPES.home3.label,
  description: GIFT_TYPES.home3.description,
  defaultAmounts: GIFT_TYPES.home3.presetAmounts,
  minimumUsd: GIFT_TYPES.home3.minimumUsd,
}
const HOME_5_DAYS = {
  id: 'home5',
  name: GIFT_TYPES.home5.label,
  description: GIFT_TYPES.home5.description,
  defaultAmounts: GIFT_TYPES.home5.presetAmounts,
  minimumUsd: GIFT_TYPES.home5.minimumUsd,
}

function GiftTypeIcon({ id, size = 24, strokeWidth = 1.8, className = '' }) {
  const Icon = id === 'commissary'
    ? Wallet
    : id === 'pto'
      ? CalendarDays
      : id === 'home3' || id === 'home5'
        ? House
        : id === 'money'
          ? Banknote
          : GiftIcon
  return <Icon size={size} strokeWidth={strokeWidth} className={className} />
}

export default function GiftDonation({ artist = null, onBack, onClose }) {
  const router = useRouter()
  const { data: session } = useSession()
  const [step, setStep] = useState('type') // type | home | amount | confirm | processing
  const [giftType, setGiftType] = useState(null)
  const [amount, setAmount] = useState(null)
  const [customAmount, setCustomAmount] = useState('')
  const [message, setMessage] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('instapay') // instapay | cashapp
  const [fxRate, setFxRate] = useState(58)

  useEffect(() => {
    let cancelled = false
    fetch('/api/currency', { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        if (!cancelled && Number.isFinite(Number(data?.rate)) && Number(data.rate) > 0) setFxRate(Number(data.rate))
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  const requireLogin = () => {
    if (!session) {
      toast.error('Please sign in with Google first to send a gift securely')
      signIn('google', { callbackUrl: window.location.href })
      return false
    }
    return true
  }

  const openSupportMarketplace = () => {
    // Keep the artist/group context when the supporter moves from an artist's
    // gift panel into the marketplace. Direct visits to /support do not have
    // this query parameter and keep the recipient selector.
    const artistId = artist?._id ? String(artist._id) : ''
    const destination = artistId
      ? `/support?artistId=${encodeURIComponent(artistId)}`
      : '/support'
    onClose?.()
    router.push(destination)
  }

  const pickGift = type => {
    if (!requireLogin()) return
    setGiftType(type)
    setAmount(null)
    setCustomAmount('')
    setStep('amount')
  }

  const openHomeChoices = () => {
    if (!requireLogin()) return
    setGiftType(null)
    setAmount(null)
    setCustomAmount('')
    setStep('home')
  }

  const pickAmount = a => {
    const minimum = Number(giftType?.minimumUsd || 1)
    if (!Number.isFinite(Number(a)) || Number(a) < minimum) {
      toast.error(`The minimum for this option is ${formatUSD(minimum)}.`)
      return
    }
    setAmount(Number(a))
    setCustomAmount('')
    setStep('confirm')
  }

  const getAmountUsd = () => {
    const a = customAmount ? parseFloat(customAmount) : amount
    return Number(a) || 0
  }

  const formattedAmount = () => formatDualAmount(getAmountUsd(), fxRate)
  const minimumUsd = Number(giftType?.minimumUsd || 1)
  const customAmountValue = Number.parseFloat(customAmount)
  const customAmountValid = Number.isFinite(customAmountValue) && customAmountValue >= minimumUsd

  const goBack = () => {
    if (step === 'confirm') return setStep('amount')
    if (step === 'amount' && (giftType?.id === 'home3' || giftType?.id === 'home5')) return setStep('home')
    setStep('type')
  }

  const routes = [
    {
      id: 'gift',
      iconId: 'gift',
      onClick: openSupportMarketplace,
      kicker: 'Marketplace',
      title: 'Support Gifts',
      description: 'Browse virtual gifts and choose one for your next live presentation.',
    },
    {
      id: 'commissary',
      iconId: 'commissary',
      onClick: () => pickGift(COMMISSARY),
      kicker: 'Artist support',
      title: 'Artist Commissary',
      description: 'A spending account the artist can use directly for food, clothing, and other personal needs.',
    },
    {
      id: 'pto',
      iconId: 'pto',
      onClick: () => pickGift(PTO_DAY),
      kicker: 'Time off',
      title: 'Purchase a PTO Day',
      description: 'Give the artist one paid day off. Minimum contribution: $250.',
    },
    {
      id: 'home',
      iconId: 'home3',
      onClick: openHomeChoices,
      kicker: 'A bigger gesture',
      title: 'Send Artist Home',
      description: 'Give the artist the opportunity to go home for three or five days.',
    },
  ]

  return (
    <div className="theme-deep p-4 sm:p-5 md:p-8" style={{ background: 'var(--bg-card)', color: 'var(--text)' }}>
      {step !== 'type' && (
        <button
          onClick={goBack}
          className="flex items-center gap-2 text-sm mb-4 active:scale-95 transition-colors hover:!text-[var(--gold)]"
          style={{ color: 'var(--text-muted)' }}
        >
          <ArrowLeft size={16} /> Back
        </button>
      )}

      {/* SECURITY BADGE */}
      <div
        className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 mb-4 px-3 py-1.5 text-[11px] leading-relaxed"
        style={{ border: '1px solid var(--border)', background: 'var(--gold-dim)', borderRadius: 2, color: 'var(--text)' }}
      >
        <ShieldCheck size={14} strokeWidth={1.8} style={{ color: 'var(--gold)', flexShrink: 0 }} />
        <span className="font-semibold">Secure checkout</span>
        <span style={{ color: 'var(--text-dim)' }}>·</span>
        <span style={{ color: 'var(--text-muted)' }}>GCash / InstaPay QR · Manual verification</span>
      </div>

      <div className="flex items-center gap-3.5 mb-2">
        <div
          className="h-12 w-12 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0"
          style={{ border: '1px solid var(--border-strong)', background: 'var(--gold-dim)' }}
        >
          {artist?.image ? (
            <img src={artist.image} alt="" className="mono-art h-full w-full object-cover" />
          ) : (
            <span className="font-display text-xl" style={{ color: 'var(--gold)' }}>{artist?.name?.[0] || 'B'}</span>
          )}
        </div>
        <div className="min-w-0">
          <p className="font-script text-[14px] leading-none mb-1" style={{ color: 'var(--gold)' }}>Supporting</p>
          <h2 className="font-display font-medium text-xl sm:text-2xl md:text-[1.85rem] leading-tight truncate tracking-[-0.02em]" style={{ color: 'var(--text)' }}>
            {artist?.name || 'Beyond Legacy'}
          </h2>
        </div>
      </div>
      <p className="text-xs sm:text-sm mb-5 sm:mb-6 max-w-xl leading-relaxed" style={{ color: 'var(--text-muted)' }}>
        Choose how you would like to support. Your payment is handled securely and recorded to your account.
      </p>

      {!session && (
        <div
          className="p-3.5 sm:p-4 mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          style={{ background: 'var(--gold-dim)', border: '1px solid var(--border)', borderRadius: 4 }}
        >
          <div className="flex items-start gap-2.5">
            <Shield size={15} className="flex-shrink-0 mt-0.5" style={{ color: 'var(--gold)' }} />
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Sign in is required before sending artist support. You can browse Support Gifts first.
            </p>
          </div>
          <button onClick={() => signIn('google')} className="btn-gold !min-h-[40px] !px-3.5 !py-2 text-xs self-start sm:self-auto">Sign in with Google</button>
        </div>
      )}

      {/* STEP 1: Choose a support route */}
      {step === 'type' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {routes.map(route => (
            <button
              key={route.id}
              type="button"
              onClick={route.onClick}
              className="gd-route group relative overflow-hidden text-left transition-all duration-300 active:scale-[0.99]"
              style={{ border: '1px solid var(--border)', background: 'var(--bg-elev)', borderRadius: 4, padding: '1.1rem 1.25rem' }}
            >
              <div
                aria-hidden="true"
                className="gd-ring absolute -right-8 -top-8 h-28 w-28 rounded-full pointer-events-none transition-colors"
                style={{ border: '1px solid var(--border)' }}
              />
              <div className="relative flex items-start justify-between gap-3">
                <div
                  className="h-11 w-11 sm:h-12 sm:w-12 flex items-center justify-center"
                  style={{ border: '1px solid var(--border-strong)', background: 'var(--gold-dim)', color: 'var(--gold)', borderRadius: 3 }}
                >
                  <GiftTypeIcon id={route.iconId} size={24} />
                </div>
                <ArrowRight
                  size={18}
                  className="gd-arrow mt-1 transition-transform"
                  style={{ color: 'var(--text-dim)' }}
                />
              </div>
              <div className="relative mt-4">
                <p className="font-script text-[14px] leading-none mb-1.5" style={{ color: 'var(--gold)' }}>{route.kicker}</p>
                <h3 className="font-display font-medium text-lg sm:text-xl leading-tight tracking-[-0.015em]" style={{ color: 'var(--text)' }}>
                  {route.title}
                </h3>
                <p className="text-xs leading-relaxed mt-1.5" style={{ color: 'var(--text-muted)' }}>{route.description}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* STEP 1B: Choose the length of a home visit */}
      {step === 'home' && (
        <div>
          <div className="flex items-start gap-3 mb-5">
            <div
              className="h-10 w-10 flex items-center justify-center flex-shrink-0"
              style={{ border: '1px solid var(--border-strong)', background: 'var(--gold-dim)', color: 'var(--gold)', borderRadius: 3 }}
            >
              <GiftTypeIcon id="home3" size={21} />
            </div>
            <div>
              <h3 className="font-display font-medium text-lg sm:text-xl leading-tight" style={{ color: 'var(--text)' }}>Send Artist Home</h3>
              <p className="text-xs sm:text-sm mt-1 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Choose how long the artist can be home. Each amount is a minimum; a larger contribution is welcome.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[HOME_3_DAYS, HOME_5_DAYS].map(option => (
              <button
                key={option.id}
                type="button"
                onClick={() => pickGift(option)}
                className="gd-option group text-left transition-all active:scale-[0.99]"
                style={{ border: '1px solid var(--border)', background: 'var(--bg-elev)', borderRadius: 4, padding: '1rem 1.1rem' }}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display font-medium text-base sm:text-lg" style={{ color: 'var(--text)' }}>
                    {option.id === 'home3' ? '3 Days Home' : '5 Days Home'}
                  </span>
                  <ArrowRight size={17} className="gd-arrow transition-transform" style={{ color: 'var(--text-dim)' }} />
                </div>
                <p className="font-display font-semibold text-xl sm:text-2xl mt-3" style={{ color: 'var(--gold)' }}>
                  {formatUSD(option.minimumUsd)} minimum
                </p>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-muted)' }}>{option.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2: Choose amount */}
      {step === 'amount' && giftType && (
        <div>
          <div className="flex items-center gap-3 mb-4" style={{ color: 'var(--gold)' }}>
            <div
              className="h-10 w-10 flex items-center justify-center"
              style={{ border: '1px solid var(--border-strong)', background: 'var(--gold-dim)', borderRadius: 3 }}
            >
              <GiftTypeIcon id={giftType.id} size={21} />
            </div>
            <span className="font-display font-medium text-lg sm:text-xl leading-tight" style={{ color: 'var(--text)' }}>{giftType.name}</span>
          </div>
          <p className="text-sm mb-2 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Choose an amount in US dollars. You can send more than the required minimum.
          </p>
          <p className="font-script text-[14px] mb-4" style={{ color: 'var(--gold)' }}>Minimum contribution: {formatUSD(minimumUsd)}</p>
          <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-4">
            {giftType.defaultAmounts.map(a => {
              const active = amount === a
              return (
                <button
                  key={a}
                  onClick={() => pickAmount(a)}
                  className={`gd-amount ${active ? 'is-active' : ''} p-3 sm:p-4 text-left transition-all active:scale-[0.98]`}
                  style={{
                    border: `2px solid ${active ? 'var(--gold)' : 'var(--border)'}`,
                    background: active ? 'var(--gold-dim)' : 'var(--bg-elev)',
                    color: active ? 'var(--gold)' : 'var(--text)',
                    borderRadius: 3,
                  }}
                >
                  <span className="block font-display font-semibold text-base sm:text-lg leading-none">{formatUSD(a)}</span>
                  <span className="block text-[11px] sm:text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>≈ {formatPHP(a * fxRate)}</span>
                </button>
              )
            })}
          </div>
          <div className="flex gap-2 items-center">
            <span className="text-lg" style={{ color: 'var(--text-muted)' }}>$</span>
            <input
              type="number"
              min={minimumUsd}
              step="0.01"
              inputMode="decimal"
              placeholder={`Custom amount (min ${formatUSD(minimumUsd)})`}
              value={customAmount}
              onChange={e => { setCustomAmount(e.target.value); setAmount(null) }}
              className="form-input flex-1"
            />
            <button
              onClick={() => customAmountValid && pickAmount(customAmountValue)}
              disabled={!customAmountValid}
              className="btn-gold disabled:opacity-40 px-4"
            >
              Next
            </button>
          </div>
          <p className="text-[11px] mt-2" style={{ color: 'var(--text-dim)' }}>
            Live rate: $1 ≈ ₱{fxRate.toFixed(2)} · Your payment is processed in PHP.
          </p>
        </div>
      )}

      {/* STEP 3: Confirm + payment methods + message + pay */}
      {step === 'confirm' && (
        <div className="space-y-4 sm:space-y-5">
          <div
            className="p-3.5 sm:p-4"
            style={{ background: 'var(--bg-elev)', border: '1px solid var(--border)', borderRadius: 4 }}
          >
            <div className="flex justify-between items-center gap-3">
              <span className="flex items-center gap-2 text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
                <GiftTypeIcon id={giftType.id} size={15} /> {giftType.name}
              </span>
              <span className="font-display font-semibold text-xl sm:text-2xl whitespace-nowrap" style={{ color: 'var(--gold)' }}>{formattedAmount()}</span>
            </div>
            {artist && <div className="text-xs mt-1.5 truncate" style={{ color: 'var(--text-dim)' }}>For: {artist.name}</div>}
          </div>

          <div>
            <label className="text-[12.5px] font-semibold mb-2 block" style={{ color: 'var(--text-muted)' }}>Payment Method</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('instapay')}
                className={`gd-pay ${paymentMethod === 'instapay' ? 'is-active' : ''} p-3 text-center transition-all`}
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
                className={`gd-pay ${paymentMethod === 'cashapp' ? 'is-active' : ''} p-3 text-center transition-all`}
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

          <div>
            <label className="text-[12.5px] font-semibold mb-2 block" style={{ color: 'var(--text-muted)' }}>Message (optional)</label>
            <textarea value={message} onChange={e => setMessage(e.target.value)} maxLength={200} rows={3}
              placeholder="Add a personal message..." className="form-input resize-none" />
          </div>

          <CashAppPayment
            key={paymentMethod}
            amountUsd={getAmountUsd()}
            amountLabel={formattedAmount()}
            context="gift"
            giftType={giftType?.id}
            artistId={artist?._id || null}
            message={message}
            paymentMode={paymentMethod}
          />

          <div className="flex items-center justify-center gap-3 sm:gap-4 text-[10.5px] sm:text-xs flex-wrap pt-1" style={{ color: 'var(--text-dim)' }}>
            <span className="flex items-center gap-1"><Lock size={11} /> 256-bit SSL</span>
            <span className="flex items-center gap-1"><Shield size={11} /> BSP Regulated</span>
            <span className="flex items-center gap-1"><Heart size={11} /> Direct to Artists</span>
          </div>
        </div>
      )}

      <style jsx>{`
        .gd-route:hover,
        .gd-option:hover {
          border-color: var(--gold) !important;
          transform: translateY(-2px);
          box-shadow: var(--shadow);
        }
        .gd-route:hover .gd-arrow,
        .gd-option:hover .gd-arrow {
          color: var(--gold);
          transform: translateX(3px);
        }
        .gd-route:hover .gd-ring {
          border-color: rgb(var(--accent-rgb) / 0.28);
        }
        .gd-amount:not(.is-active):hover {
          border-color: var(--gold) !important;
        }
        .gd-pay:not(.is-active):hover {
          border-color: rgba(0, 214, 79, 0.55) !important;
          color: var(--text) !important;
        }
      `}</style>
    </div>
  )
}

function formatUSD(value) {
  return '$' + Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatPHP(value) {
  return '₱' + Number(value || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatDualAmount(usd, rate) {
  const amountUsd = Number(usd || 0)
  if (!amountUsd) return ''
  const php = amountUsd * Number(rate || 58)
  return `${formatUSD(amountUsd)} · ${formatPHP(php)}`
}
