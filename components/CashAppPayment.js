'use client'

import { useMemo, useState } from 'react'
import { Check, CheckCircle2, Copy, Download, ExternalLink, FileImage, Smartphone, Upload } from 'lucide-react'
import { useSession, signIn } from 'next-auth/react'
import toast from 'react-hot-toast'

export const CASH_APP_URL = 'https://cash.app/$goaskalice2000?qr=1'
export const INSTAPAY_QR_IMAGE = '/gcash-instapay-qr.jpg'
// Best-effort mobile handoff for the static QR: GCash may open its QR payment
// screen when the app and browser support this URI. The displayed/downloadable
// QR remains the reliable fallback, and the payer must enter and confirm the amount.
export const INSTAPAY_QR_PAYLOAD = '00020101021127830012com.p2pqrpay0111GXCHPHM2XXX02089996440303152170200000006560417DWQM4TK3JDO46Z0IW5204601653036085802PH5912GA******E A.6015San Nicolas III6104123463041BBE'
export const GCASH_DEEP_LINK = `gcash://com.mynt.gcash/app/006300000800?qrCode=${encodeURIComponent(INSTAPAY_QR_PAYLOAD)}&sub=p2mpay`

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

const GREEN = '#00D64F'
const GREEN_HOVER = '#19e866'
const greenBorder = 'rgba(0, 214, 79, 0.42)'
const greenTint = 'rgba(0, 214, 79, 0.07)'

/**
 * Manual payment flow used for Cash App and the temporary GCash / InstaPay QR transfer.
 * The order is created first, payment happens outside the site, and a
 * screenshot is required before the order is automatically completed.
 */
export default function CashAppPayment({
  amountUsd = 0,
  amountLabel = '',
  context = 'gift',
  giftType = null,
  artistId = null,
  productId = null,
  message = '',
  paymentMode = 'cashapp',
}) {
  const { data: session } = useSession()
  const [order, setOrder] = useState(null)
  const [creating, setCreating] = useState(false)
  const [orderError, setOrderError] = useState('')
  const [proofFile, setProofFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submittedMessage, setSubmittedMessage] = useState('')
  const [copied, setCopied] = useState(false)
  const [showProofNotice, setShowProofNotice] = useState(false)

  const isInstaPay = paymentMode === 'instapay'
  const paymentName = isInstaPay ? 'GCash / InstaPay QR' : 'Cash App'
  const paymentShortName = isInstaPay ? 'GCash / InstaPay' : 'Cash App'
  const qrImage = isInstaPay ? INSTAPAY_QR_IMAGE : '/CashApp.png'
  const qrAlt = isInstaPay ? 'GCash and InstaPay payment QR code' : 'Scan to pay with Cash App'
  const paymentRecipient = isInstaPay ? 'SA****L B.' : '$goaskalice2000'
  const paymentMethod = isInstaPay ? 'instapay' : 'cashapp'

  const isSubmitted = order?.status === 'submitted'
  const isApproved = order?.status === 'approved'
  const isRejected = order?.status === 'rejected'
  const serverAmountLabel = useMemo(() => {
    if (!order) return amountLabel
    return isInstaPay
      ? `${formatPHP(order.amountPhp)} · ${formatUSD(order.amountUsd)}`
      : `${formatUSD(order.amountUsd)} · ${formatPHP(order.amountPhp)}`
  }, [amountLabel, isInstaPay, order])

  const createOrder = async () => {
    if (!session?.user) {
      toast.error(`Please sign in before creating a ${paymentName} order.`)
      signIn('google', { callbackUrl: window.location.href })
      return
    }
    if (!artistId) {
      toast.error('Choose the artist or group this gift is for first.')
      return
    }
    if (creating || order) return
    setCreating(true)
    setOrderError('')
    try {
      const payload = context === 'product'
        ? { productId, artistId, message, paymentMethod }
        : { artistId, giftType, amountUsd: Number(amountUsd), message, paymentMethod }
      const res = await fetch('/api/donations/cashapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || data.error) throw new Error(data.error || `Could not create ${paymentName} order`)
      setOrder(data)
    } catch (error) {
      setOrderError(error.message || `Could not create ${paymentName} order`)
      toast.error(error.message || `Could not create ${paymentName} order`)
    } finally {
      setCreating(false)
    }
  }

  const copyOrderCode = async () => {
    if (!order?.orderCode) return
    try {
      await navigator.clipboard.writeText(order.orderCode)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch (_) {
      toast('Your order code is ' + order.orderCode, { icon: '📋' })
    }
  }

  const submitProof = async event => {
    event.preventDefault()
    if (!order?.donationId || submitting || isApproved) return
    if (!proofFile) {
      toast.error(`Attach the ${paymentShortName} payment screenshot before submitting proof.`)
      return
    }

    setSubmitting(true)
    setSubmittedMessage('')
    try {
      const formData = new FormData()
      formData.append('proof', proofFile)
      const res = await fetch(`/api/donations/cashapp/${order.donationId}/proof`, {
        method: 'POST',
        body: formData,
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || data.error) throw new Error(data.error || 'Could not submit payment proof')
      setOrder(previous => ({ ...previous, status: data.status || 'approved', paymentStatus: data.paymentStatus || 'completed', receiptEmailSent: !!data.receiptEmailSent }))
      setSubmittedMessage(data.message || 'Payment screenshot submitted. Your order was automatically approved.')
      toast.success(`${paymentShortName} payment approved`)
    } catch (error) {
      toast.error(error.message || 'Could not submit payment proof')
    } finally {
      setSubmitting(false)
    }
  }

  if (!session?.user) {
    return (
      <div className="border p-4 sm:p-5 text-center" style={{ borderColor: 'rgba(0,214,79,0.35)', background: 'rgba(0,214,79,0.06)', borderRadius: 3 }}>
        <div className="flex items-center justify-center gap-2 font-semibold text-xs tracking-wide" style={{ color: 'var(--text)' }}>
          <Smartphone size={15} style={{ color: GREEN }} /> {paymentName}
        </div>
        <p className="text-xs sm:text-sm mt-2 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          Sign in first so this payment can be tied to your private order and history.
        </p>
        <button
          type="button"
          onClick={() => signIn('google', { callbackUrl: window.location.href })}
          className="mt-4 btn-gold !min-h-[42px] !px-4 !py-2 text-xs"
        >
          Sign in with Google
        </button>
      </div>
    )
  }

  return (
    <div className="border p-4 sm:p-5 text-center" style={{ borderColor: greenBorder, background: greenTint, borderRadius: 3 }}>
      <div className="flex items-center justify-center gap-2 font-semibold text-xs tracking-wide" style={{ color: 'var(--text)' }}>
        <Smartphone size={15} style={{ color: GREEN }} /> {paymentName}
      </div>

      {!order ? (
        <>
          <p className="text-xs sm:text-sm mt-2 leading-relaxed max-w-md mx-auto" style={{ color: 'var(--text-muted)' }}>
            Create your secure order code first. Then {isInstaPay ? 'the QR code will be shown with the exact amount to enter and payment instructions' : 'the Cash App payment panel will show the exact amount and instructions'}. After you pay, submit a screenshot of the completed payment to finish the order and receive your official receipt.
          </p>
          {!artistId && (
            <p
              className="text-xs mt-3 p-2.5"
              role="status"
              style={{ color: 'var(--text)', border: '1px solid rgba(217,119,6,0.35)', background: 'rgba(217,119,6,0.10)', borderRadius: 2 }}
            >
              Choose the artist or group this gift is for before creating the payment order.
            </p>
          )}
          {orderError && (
            <p
              className="text-xs mt-3 p-2.5"
              role="alert"
              style={{ color: 'var(--text)', border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.10)', borderRadius: 2 }}
            >
              {orderError}
            </p>
          )}
          <button
            type="button"
            onClick={() => setShowProofNotice(true)}
            disabled={creating || !artistId}
            className="mt-4 inline-flex items-center justify-center gap-2 min-h-11 px-5 py-3 font-semibold text-[13px] tracking-[0.01em] hover:!bg-[#19e866] transition-colors disabled:opacity-60 rounded-[2px]"
            style={{ background: GREEN, color: '#000000' }}
          >
            {creating ? 'Creating order…' : `Create ${paymentShortName} order`}
          </button>
        </>
      ) : (
        <>
          <div
            className="mt-4 p-3 sm:p-4 text-left"
            style={{ background: 'var(--bg-elev)', border: `1px solid ${greenBorder}`, borderRadius: 3 }}
          >
            <p className="text-[11px] font-semibold tracking-wide text-center" style={{ color: 'var(--text-muted)' }}>Your unique order code</p>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className="font-mono text-2xl sm:text-3xl font-bold tracking-[0.12em]" style={{ color: 'var(--text)' }}>{order.orderCode}</span>
              <button
                type="button"
                onClick={copyOrderCode}
                className="p-2 transition-colors hover:!text-[var(--gold)]"
                style={{ color: 'var(--text-muted)' }}
                title="Copy order code"
                aria-label="Copy order code"
              >
                {copied ? <Check size={16} style={{ color: GREEN }} /> : <Copy size={16} />}
              </button>
            </div>
            <p className="text-[11px] mt-1.5 leading-relaxed text-center" style={{ color: 'var(--text-muted)' }}>
              Include this code in the payment note/reference if your app allows it, and keep it for verification.
            </p>
          </div>

          <p className="font-display font-medium text-lg sm:text-xl mt-4" style={{ color: 'var(--text)' }}>
            Send {serverAmountLabel} via {paymentShortName}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            Recipient: <strong className="font-semibold" style={{ color: 'var(--text)' }}>{order.recipient || paymentRecipient}</strong>
          </p>

          {isInstaPay ? (
            <>
              <p className="text-xs sm:text-sm mt-4 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Tap <strong className="font-semibold" style={{ color: 'var(--text)' }}>Open in GCash app</strong>. When GCash opens, enter <strong className="font-semibold" style={{ color: 'var(--text)' }}>{formatPHP(order.amountPhp)}</strong> in the amount field, tap <strong className="font-semibold" style={{ color: 'var(--text)' }}>Next</strong>, review the recipient, and confirm the transfer.
              </p>
              <a
                href={qrImage}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-3 bg-white p-2 rounded-md shadow-lg"
                aria-label="Open GCash / InstaPay QR code"
              >
                <img src={qrImage} alt={qrAlt} className="w-60 h-auto sm:w-72 object-contain" />
              </a>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <a
                  href={GCASH_DEEP_LINK}
                  className="inline-flex items-center justify-center gap-2 min-h-10 px-3.5 py-2 text-xs font-semibold hover:!bg-[#19e866] transition-colors rounded-[2px]"
                  style={{ background: GREEN, color: '#000000' }}
                >
                  Open in GCash app <ExternalLink size={14} />
                </a>
                <a
                  href={qrImage}
                  download="gcash-instapay-qr.jpg"
                  className="inline-flex items-center justify-center gap-2 min-h-10 px-3.5 py-2 text-xs font-semibold transition-colors hover:!bg-[#00D64F]/10 rounded-[2px]"
                  style={{ border: `1px solid ${greenBorder}`, color: 'var(--text)' }}
                >
                  <Download size={14} style={{ color: GREEN }} /> Download QR
                </a>
              </div>
              <p className="text-[11px] leading-relaxed mt-3 max-w-md mx-auto" style={{ color: 'var(--text-dim)' }}>
                This is a static QR, so the website amount is not inserted into GCash automatically. The button only opens the GCash payment screen; entering the amount and tapping Next is required. If Next is disabled, enter {formatPHP(order.amountPhp)} manually. If the link does not open, use the QR above with GCash&apos;s scanner or upload-from-gallery option.
              </p>
            </>
          ) : (
            <>
              <p className="text-xs sm:text-sm mt-4 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Scan the QR code with another device, or open Cash App directly below.
              </p>
              <div className="flex flex-col items-center gap-4 mt-3">
                <a
                  href={CASH_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block bg-white p-2 rounded-md shadow-lg"
                  aria-label="Open Cash App payment QR code"
                >
                  <img src={qrImage} alt={qrAlt} className="w-52 h-auto sm:w-60 object-contain" />
                </a>
                <a
                  href={CASH_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-3 text-xs font-semibold hover:!bg-[#19e866] transition-colors rounded-[2px]"
                  style={{ background: GREEN, color: '#000000' }}
                >
                  Open Cash App <ExternalLink size={15} />
                </a>
              </div>
            </>
          )}

          <div className="mt-5 pt-5 text-left" style={{ borderTop: '1px solid var(--border)' }}>
            {isApproved ? (
              <div
                className="p-3.5 text-center"
                style={{ border: '1px solid rgba(16,185,129,0.45)', background: 'rgba(16,185,129,0.10)', borderRadius: 3 }}
              >
                <p className="flex items-center justify-center gap-1.5 text-sm font-semibold" style={{ color: 'var(--text)' }}>
                  <CheckCircle2 size={16} style={{ color: '#10b981' }} /> Payment approved automatically
                </p>
                <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--text-muted)' }}>Your screenshot was submitted and the order is complete.</p>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-muted)' }}>{order.receiptEmailSent ? 'Your official receipt was emailed to you.' : 'Your official receipt is available in your private order history.'}</p>
              </div>
            ) : (
              <form onSubmit={submitProof} className="space-y-3">
                <div>
                  <p className="font-display font-medium text-[15px]" style={{ color: 'var(--text)' }}>Submit payment screenshot</p>
                  <p className="text-[11.5px] mt-1 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    After paying, submit a screenshot of the completed {paymentShortName} payment. Your order is automatically approved and the official receipt email is sent after submission.
                  </p>
                </div>
                {isSubmitted && (
                  <p className="text-xs p-2.5 rounded-[2px]" style={{ color: 'var(--text)', border: '1px solid rgba(217,119,6,0.35)', background: 'rgba(217,119,6,0.10)' }}>
                    Screenshot submitted — completing your order.
                  </p>
                )}
                {isRejected && (
                  <p className="text-xs p-2.5 rounded-[2px]" style={{ color: 'var(--text)', border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.10)' }}>
                    This proof was rejected. Check the details and submit a new screenshot.
                  </p>
                )}
                {submittedMessage && (
                  <p className="text-xs p-2.5 rounded-[2px]" style={{ color: 'var(--text)', border: '1px solid rgba(16,185,129,0.45)', background: 'rgba(16,185,129,0.10)' }}>
                    {submittedMessage}
                  </p>
                )}

                <label className="block">
                  <span className="text-[11.5px] font-semibold mb-1.5 block" style={{ color: 'var(--text-muted)' }}>Payment screenshot (required)</span>
                  <span
                    className="mt-1 flex items-center gap-2 px-3 py-2.5 text-xs cursor-pointer transition-colors hover:!border-[#00D64F]"
                    style={{ border: '1px solid var(--border-strong)', background: 'var(--bg-card)', color: 'var(--text-muted)', borderRadius: 2 }}
                  >
                    <FileImage size={15} className="flex-shrink-0" style={{ color: GREEN }} />
                    <span className="truncate">{proofFile?.name || 'Choose JPG, PNG, or WebP screenshot'}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setProofFile(e.target.files?.[0] || null)} className="sr-only" disabled={submitting} required />
                  </span>
                </label>
                <button type="submit" disabled={submitting} className="btn-gold w-full">
                  <Upload size={15} /> {submitting ? 'Submitting screenshot…' : (isSubmitted || isRejected ? 'Resubmit screenshot' : 'Submit screenshot')}
                </button>
              </form>
            )}
          </div>

          <p className="text-[11px] leading-relaxed mt-4 max-w-md mx-auto" style={{ color: 'var(--text-dim)' }}>
            {isInstaPay
              ? 'GCash / InstaPay is a manual payment option. Opening GCash or creating the order does not send an email or complete the payment. Submit the screenshot when finished; that submission automatically completes the order and sends the official receipt email.'
              : 'Cash App is an external payment option. Opening Cash App or creating the order does not send an email or complete the payment. Submit the screenshot when finished; that submission automatically completes the order and sends the official receipt email.'}
          </p>
        </>
      )}

      {showProofNotice && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4" role="presentation">
          <button
            type="button"
            aria-label="Close payment screenshot notice"
            onClick={() => setShowProofNotice(false)}
            className="absolute inset-0 backdrop-blur-sm"
            style={{ background: 'var(--overlay)' }}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cash-app-proof-notice-title"
            className="relative z-10 w-full max-w-md p-5 sm:p-6 text-left"
            style={{
              background: 'var(--bg-card)',
              border: `1px solid ${greenBorder}`,
              borderRadius: 4,
              boxShadow: '0 30px 90px rgba(0,0,0,0.55)',
              color: 'var(--text)',
            }}
          >
            <div className="flex items-start gap-3.5">
              <span
                className="flex h-11 w-11 flex-shrink-0 items-center justify-center"
                style={{ border: '1px solid rgba(0,214,79,0.45)', background: 'rgba(0,214,79,0.10)', color: GREEN, borderRadius: 3 }}
              >
                <FileImage size={20} />
              </span>
              <div>
                <p className="font-script text-[14px] leading-none mb-1" style={{ color: 'var(--gold)' }}>Before you continue</p>
                <h2 id="cash-app-proof-notice-title" className="font-display font-medium text-xl sm:text-2xl leading-tight tracking-[-0.02em]" style={{ color: 'var(--text)' }}>
                  A screenshot is required
                </h2>
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              After you pay through {paymentShortName}, you must return here and upload a clear screenshot of the completed payment.
            </p>
            <div
              className="mt-4 p-3"
              style={{ border: '1px solid rgba(217,119,6,0.35)', background: 'rgba(217,119,6,0.10)', borderRadius: 2 }}
            >
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text)' }}>
                Creating the order or opening the payment app does not complete your payment and does not send a receipt. Your order is completed and your official receipt is sent only after you submit the screenshot.
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
              <button
                type="button"
                onClick={() => setShowProofNotice(false)}
                className="btn-outline !min-h-11 !px-4 !py-3 text-xs"
              >
                Go back
              </button>
              <button
                type="button"
                onClick={() => { setShowProofNotice(false); createOrder() }}
                disabled={creating}
                className="inline-flex min-h-11 items-center justify-center gap-2 px-4 py-3 text-xs font-semibold transition-colors hover:!bg-[#19e866] disabled:opacity-60 rounded-[2px]"
                style={{ background: GREEN, color: '#000000' }}
              >
                <Upload size={15} />
                {creating ? 'Creating order…' : 'I understand — continue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
