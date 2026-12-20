'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, CalendarDays, ChevronLeft, ChevronRight, FileText, History, Lock, RefreshCw } from 'lucide-react'
import { useSession, signIn } from 'next-auth/react'
import toast from 'react-hot-toast'
import { ReceiptOverlay } from '@/components/ThankYouModal'
import { GIFT_TYPES } from '@/lib/paymongo-config'

const PAGE_SIZE = 20

function formatUSD(value) {
  return '$' + Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function formatPHP(value) {
  return '₱' + Number(value || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function formatDate(value) {
  if (!value) return 'Date unavailable'
  try {
    return new Date(value).toLocaleString('en-PH', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: 'numeric', minute: '2-digit',
    })
  } catch (_) {
    return 'Date unavailable'
  }
}

function statusClass(status) {
  return {
    completed: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    pending: 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-200',
    failed: 'border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300',
    refunded: 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300',
  }[status] || ''
}

function StatusPill({ status }) {
  const cls = statusClass(status)
  return (
    <span
      className={`border px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] font-semibold rounded-[2px] whitespace-nowrap ${cls}`}
      style={cls ? undefined : { borderColor: 'var(--border-strong)', background: 'var(--bg-elev)', color: 'var(--text-muted)' }}
    >
      {status}
    </span>
  )
}

function recordTitle(record) {
  if (record.productName) return record.productName
  if (record.artistName && !/general/i.test(record.artistName)) return `Support for ${record.artistName}`
  return 'Beyond Legacy Support Gift'
}

function paymentLabel(record) {
  if (record.provider === 'cashapp' && String(record.paymentMethod || '').toLowerCase() === 'instapay') return 'GCash / InstaPay QR · manual verification'
  if (record.provider === 'cashapp') return 'Cash App · manual verification'
  if (record.provider === 'paypal') return 'PayPal'
  return record.paymentMethod && record.paymentMethod !== 'paymongo'
    ? `PayMongo · ${record.paymentMethod}`
    : 'PayMongo'
}

function giftLabel(record) {
  return GIFT_TYPES[record.giftType]?.label || 'Support Gift'
}

export default function GiftHistoryPage() {
  const { data: session, status: sessionStatus } = useSession()
  const [records, setRecords] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1, hasMore: false })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [receipt, setReceipt] = useState(null)
  const [receiptOpen, setReceiptOpen] = useState(false)
  const [receiptLoading, setReceiptLoading] = useState(false)
  const [receiptError, setReceiptError] = useState('')

  const fetchHistory = async (requestedPage = page) => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/donations/history?page=${requestedPage}&limit=${PAGE_SIZE}`, { cache: 'no-store' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not load gift history')
      setRecords(Array.isArray(data.donations) ? data.donations : [])
      setPagination(data.pagination || { page: requestedPage, limit: PAGE_SIZE, total: 0, totalPages: 1, hasMore: false })
    } catch (err) {
      setError(err.message || 'Could not load gift history')
      setRecords([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (sessionStatus === 'authenticated') fetchHistory(page)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionStatus, page])

  useEffect(() => {
    if (!receiptOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [receiptOpen])

  const loadReceipt = async donationId => {
    if (!donationId) return
    setReceiptLoading(true)
    setReceiptError('')
    try {
      const res = await fetch(`/api/donations/receipt/${donationId}`, { cache: 'no-store' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not load receipt')
      setReceipt(data)
    } catch (err) {
      setReceiptError(err.message || 'Could not load receipt')
    } finally {
      setReceiptLoading(false)
    }
  }

  const openReceipt = record => {
    setSelectedRecord(record)
    setReceipt(null)
    setReceiptError('')
    setReceiptOpen(true)
    loadReceipt(record._id)
  }

  const closeReceipt = () => {
    setReceiptOpen(false)
    setSelectedRecord(null)
    setReceipt(null)
    setReceiptError('')
  }

  const changePage = nextPage => {
    const safePage = Math.max(1, Math.min(nextPage, pagination.totalPages || 1))
    setPage(safePage)
    window.setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0)
  }

  // Keep the toast import available for existing error handling hooks.
  void toast

  const renderPage = () => {
    if (sessionStatus === 'loading') {
      return (
        <div className="text-center py-20 font-script text-lg" style={{ color: 'var(--text-muted)' }}>
          Checking your account…
        </div>
      )
    }

    if (!session) {
      return (
        <div className="surface-card max-w-lg mx-auto p-7 sm:p-10 text-center">
          <span
            className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center"
            style={{ background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--border)' }}
          >
            <Lock size={22} />
          </span>
          <p className="kicker mb-2">Private records</p>
          <h2 className="font-display text-2xl sm:text-[2rem] leading-tight" style={{ color: 'var(--text)' }}>
            Sign in to view history
          </h2>
          <p className="text-sm leading-relaxed mt-3 mb-6" style={{ color: 'var(--text-muted)' }}>
            Your paid gifts and official receipts are private and available only to your signed-in account.
          </p>
          <button
            type="button"
            onClick={() => signIn('google', { callbackUrl: '/support/history' })}
            className="btn-gold"
          >
            Sign in with Google
          </button>
        </div>
      )
    }

    if (loading && records.length === 0) {
      return (
        <div>
          <div className="text-center pb-5 font-script text-lg" style={{ color: 'var(--text-muted)' }}>
            Loading your gift history…
          </div>
          <div className="space-y-3" aria-hidden="true">
            {[1, 2, 3].map(i => (
              <div key={i} className="surface-card p-4 sm:p-5 flex items-start gap-4 animate-pulse">
                <div className="w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 sleeve" style={{ background: 'var(--bg-elev)' }} />
                <div className="flex-1 space-y-2.5 py-1">
                  <div className="h-3 w-24 rounded-sm" style={{ background: 'var(--bg-elev)' }} />
                  <div className="h-5 w-2/3 rounded-sm" style={{ background: 'var(--bg-elev)' }} />
                  <div className="h-3 w-1/2 rounded-sm" style={{ background: 'var(--bg-elev)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    }

    if (error && records.length === 0) {
      return (
        <div
          className="surface-card max-w-lg mx-auto p-7 text-center"
          style={{ borderColor: 'rgba(239, 68, 68, 0.4)' }}
        >
          <p className="text-sm font-medium text-red-600 dark:text-red-300">{error}</p>
          <button
            type="button"
            onClick={() => fetchHistory(page)}
            className="btn-outline mt-5 !min-h-[42px] !px-4 !py-2 text-[13px]"
          >
            <RefreshCw size={14} /> Try again
          </button>
        </div>
      )
    }

    if (records.length === 0) {
      return (
        <div className="surface-card max-w-lg mx-auto p-8 sm:p-12 text-center">
          <span
            className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center"
            style={{ background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--border)' }}
          >
            <History size={23} />
          </span>
          <h2 className="font-display text-2xl sm:text-[2rem] leading-tight" style={{ color: 'var(--text)' }}>
            No gifts yet
          </h2>
          <p className="text-sm leading-relaxed mt-3 mb-6" style={{ color: 'var(--text-muted)' }}>
            Your completed and pending gifts will appear here after checkout.
          </p>
          <Link href="/support" className="btn-gold">
            Browse gifts
          </Link>
        </div>
      )
    }

    return (
      <>
        <div className="flex items-center justify-between gap-3 mb-4 text-[12.5px]" style={{ color: 'var(--text-dim)' }}>
          <span>{pagination.total.toLocaleString()} record{pagination.total === 1 ? '' : 's'}</span>
          <span className="font-script text-[15px]">Newest first</span>
        </div>
        <div className="space-y-3 sm:space-y-4">
          {records.map(record => (
            <article key={record._id} className="surface-card p-4 sm:p-5">
              <div className="flex items-start gap-3 sm:gap-4">
                {record.productImageUrl ? (
                  <img
                    src={record.productImageUrl}
                    alt=""
                    className="w-16 h-16 sm:w-20 sm:h-20 object-cover sleeve flex-shrink-0"
                    style={{ border: '1px solid var(--border)', background: 'var(--bg-elev)' }}
                  />
                ) : (
                  <div
                    className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center text-2xl flex-shrink-0 sleeve"
                    style={{ border: '1px solid var(--border)', background: 'var(--bg-elev)' }}
                  >
                    🎁
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-script text-[13px] leading-none" style={{ color: 'var(--gold)' }}>
                        {record.productName ? 'Virtual TikTok Live Gift' : giftLabel(record)}
                      </p>
                      <h2 className="font-display font-medium text-lg sm:text-xl leading-tight mt-1.5 break-words" style={{ color: 'var(--text)' }}>
                        {recordTitle(record)}
                      </h2>
                    </div>
                    <StatusPill status={record.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2.5 text-[11.5px] sm:text-xs" style={{ color: 'var(--text-muted)' }}>
                    <span className="inline-flex items-center gap-1"><CalendarDays size={12} /> {formatDate(record.createdAt)}</span>
                    <span>{paymentLabel(record)}</span>
                    {record.shortCode && <span className="font-mono" style={{ color: 'var(--gold)' }}>{record.shortCode}</span>}
                    {record.provider === 'cashapp' && record.cashAppReviewStatus && (
                      <span className={record.cashAppReviewStatus === 'approved' ? 'text-emerald-700 dark:text-emerald-300' : ['rejected', 'failed'].includes(record.cashAppReviewStatus) ? 'text-red-700 dark:text-red-300' : 'text-amber-700 dark:text-amber-200'}>
                        Proof: {record.cashAppReviewStatus.replace('_', ' ')}
                      </span>
                    )}
                  </div>

                  <div
                    className="flex flex-wrap items-end justify-between gap-3 mt-4 pt-3.5"
                    style={{ borderTop: '1px solid var(--border)' }}
                  >
                    <div>
                      <p className="font-display font-semibold text-xl sm:text-2xl leading-none" style={{ color: 'var(--gold)' }}>
                        {formatUSD(record.amountUsd)} · {formatPHP(record.amountPhp)}
                      </p>
                      <p className="text-[11px] mt-1.5" style={{ color: 'var(--text-dim)' }}>
                        FX rate: $1 ≈ ₱{Number(record.exchangeRate || 0).toFixed(4)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openReceipt(record)}
                      className="btn-outline !min-h-[40px] !px-4 !py-2 text-[12.5px]"
                    >
                      <FileText size={14} /> View receipt
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {pagination.totalPages > 1 && (
          <nav aria-label="Gift history pages" className="flex items-center justify-center gap-3 mt-8">
            <button
              type="button"
              onClick={() => changePage(page - 1)}
              disabled={page <= 1 || loading}
              className="btn-outline !min-h-[40px] !px-4 !py-2 text-[12.5px] disabled:opacity-35"
            >
              <ChevronLeft size={14} /> Previous
            </button>
            <span className="font-script text-[15px]" style={{ color: 'var(--text-muted)' }}>
              Page {page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              onClick={() => changePage(page + 1)}
              disabled={page >= pagination.totalPages || loading}
              className="btn-outline !min-h-[40px] !px-4 !py-2 text-[12.5px] disabled:opacity-35"
            >
              Next <ChevronRight size={14} />
            </button>
          </nav>
        )}
      </>
    )
  }

  return (
    <div className="relative overflow-hidden min-h-[70vh]" style={{ background: 'var(--bg)' }}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        style={{ background: 'radial-gradient(ellipse 58% 70% at 82% 0%, rgb(var(--accent-rgb) / 0.09), transparent 70%)' }}
      />

      <div className="shell relative z-10 py-10 sm:py-14 lg:py-20">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between gap-4 mb-8">
            <Link
              href="/support"
              className="inline-flex items-center gap-2 text-[13px] transition-colors hover:!text-[var(--gold)]"
              style={{ color: 'var(--text-muted)' }}
            >
              <ArrowLeft size={15} /> Back to support
            </Link>
            {session && (
              <span className="text-[12px] truncate" style={{ color: 'var(--text-dim)' }}>{session.user?.email}</span>
            )}
          </div>

          <header className="text-center mb-9 sm:mb-12">
            <p className="kicker mb-3 inline-flex items-center gap-2">
              <History size={15} /> Your account
            </p>
            <h1
              className="font-display font-medium tracking-[-0.03em]"
              style={{ color: 'var(--text)', fontSize: 'clamp(2.7rem, 8vw, 4.9rem)', lineHeight: 0.95 }}
            >
              Gift <span className="font-script" style={{ color: 'var(--gold)', fontWeight: 420 }}>history</span>
            </h1>
            <p className="max-w-xl mx-auto mt-5 leading-relaxed text-[15px] sm:text-base" style={{ color: 'var(--text-muted)' }}>
              Find your previous gift payments and reopen the official receipt anytime.
            </p>
          </header>

          {renderPage()}
        </div>
      </div>

      {receiptOpen && (
        <ReceiptOverlay
          receipt={receipt}
          loading={receiptLoading}
          error={receiptError}
          fallback={{
            artistName: selectedRecord?.artistName || 'Beyond Legacy',
            giftType: selectedRecord?.giftType || 'gift',
            amountPesos: selectedRecord?.amountPhp || 0,
          }}
          onClose={closeReceipt}
          onRetry={() => selectedRecord && loadReceipt(selectedRecord._id)}
          closeLabel="Close Receipt"
        />
      )}
    </div>
  )
}
