'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import {
  BadgeCheck,
  ChevronDown,
  CreditCard,
  Download,
  HelpCircle,
  Mail,
  MessageCircle,
  ReceiptText,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'

const faqs = [
  {
    category: 'Getting started',
    icon: HelpCircle,
    q: 'How do I support an artist or buy a gift?',
    a: 'Open the Support page, choose a gift or virtual product, sign in with Google, and choose either GCash / InstaPay QR or Cash App. The selected manual-payment option shows the exact amount and a unique order code before you submit your payment screenshot.',
  },
  {
    category: 'Account',
    icon: ShieldCheck,
    q: 'Do I need to sign in before purchasing?',
    a: 'Yes. Google sign-in connects the order to your private account, protects your receipt history, and helps prevent unauthorized or fraudulent purchases. Your payment credentials are handled by the payment provider, not stored on this site.',
  },
  {
    category: 'Payments',
    icon: CreditCard,
    q: 'What payment methods are available?',
    a: 'Two manual options are available temporarily: GCash / InstaPay QR for GCash and participating bank apps, or Cash App. After sending the exact amount through the selected option, submit a clear payment screenshot so the order can be completed.',
  },
  {
    category: 'Payments',
    icon: BadgeCheck,
    q: 'When is my payment considered received?',
    a: 'A manual payment is considered received only after the buyer submits the required screenshot and the order is automatically completed. Creating an order, opening the QR or Cash App, or merely attempting a transfer is not treated as received money.',
  },
  {
    category: 'Manual payments',
    icon: Smartphone,
    q: 'How do the GCash / InstaPay QR and Cash App payments work?',
    a: 'Create a payment order to receive your unique order code and the exact amount. For the static GCash / InstaPay QR, open GCash or a participating bank app, choose Scan QR, scan or upload the displayed QR, and enter the exact amount shown on the website. For Cash App, open the Cash App payment panel. Review and confirm the transfer, then return to submit the required payment screenshot. Creating the order or opening the payment panel does not complete the payment.',
  },
  {
    category: 'Manual payments',
    icon: ReceiptText,
    q: 'What do I need to submit for manual payment proof?',
    a: 'Only the payment screenshot is required for GCash / InstaPay QR or Cash App. No transaction ID or payer-name form is needed. Upload a clear JPG, PNG, or WebP screenshot no larger than 8 MB.',
  },
  {
    category: 'Manual payments',
    icon: BadgeCheck,
    q: 'What happens after I submit my payment screenshot?',
    a: 'The GCash / InstaPay QR or Cash App order is automatically approved and marked completed immediately after the screenshot is stored. The official receipt email is sent after submission. If email delivery is temporarily unavailable, you can still open the receipt from your private order history.',
  },
  {
    category: 'Orders & receipts',
    icon: ReceiptText,
    q: 'Where can I find my order code and official receipt?',
    a: 'Your order code is shown during checkout and is used to identify your purchase. After a confirmed or automatically completed payment, sign in and open Gift History to view your private order records and reopen the official receipt.',
  },
  {
    category: 'Orders & receipts',
    icon: Mail,
    q: 'Why did I not receive my receipt email?',
    a: 'Check your spam, promotions, and updates folders first. Receipts are sent to the email address connected to the Google account that created the order. If the order is completed but the email is missing, open Gift History to view the receipt and contact support with your order code.',
  },
  {
    category: 'Music',
    icon: Download,
    q: 'How do I download music?',
    a: 'Streaming and previews are free. To download a track, open the Music page, sign in with Google, and use the Download control. Downloads are for personal, non-commercial use only.',
  },
  {
    category: 'Getting started',
    icon: MessageCircle,
    q: 'Can I audition or join Beyond Legacy?',
    a: 'We review submissions periodically. Send your portfolio, experience, and contact details through the Contact page so the team can review your submission when opportunities are available.',
  },
  {
    category: 'Payments',
    icon: ShieldCheck,
    q: 'Can I request a refund?',
    a: 'Gifts are generally non-refundable because they represent voluntary fan support. If you believe a payment was made in error or there is a confirmed technical issue, contact us at info@beyondlegacy.com with your order code and receipt so the team can review it.',
  },
]

const categories = ['All', ...new Set(faqs.map(faq => faq.category))]

export default function FAQClient() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [openId, setOpenId] = useState(0)

  const visibleFaqs = useMemo(() => (
    activeCategory === 'All'
      ? faqs
      : faqs.filter(faq => faq.category === activeCategory)
  ), [activeCategory])

  const selectCategory = category => {
    setActiveCategory(category)
    setOpenId(0)
  }

  return (
    <main
      className="relative flex-1 min-w-0 overflow-x-hidden overflow-y-visible"
      style={{
        minHeight: 'calc(100dvh - var(--nav-h))',
        overflowWrap: 'anywhere',
        background: 'var(--bg)',
      }}
    >
      {/* Warm atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        style={{ background: 'radial-gradient(ellipse 58% 70% at 82% 0%, rgb(var(--accent-rgb) / 0.09), transparent 70%)' }}
      />

      <div className="shell relative z-10 pt-10 sm:pt-14 lg:pt-16 pb-16 sm:pb-20 lg:pb-24">
        <header className="max-w-4xl mx-auto text-center">
          <span className="inline-flex justify-center mb-5">
            <img
              src="/beyond-legacy/logo-sm-black.webp"
              alt="Beyond Legacy"
              width="220"
              height="262"
              className="block dark:hidden h-14 sm:h-16 w-auto object-contain"
            />
            <img
              src="/beyond-legacy/logo-sm-white.webp"
              alt=""
              aria-hidden="true"
              width="220"
              height="262"
              className="hidden dark:block h-14 sm:h-16 w-auto object-contain"
            />
          </span>
          <p className="kicker mb-3">Beyond Legacy · Support desk</p>
          <h1
            className="font-display font-medium tracking-[-0.03em]"
            style={{ color: 'var(--text)', fontSize: 'clamp(2.9rem, 8.4vw, 5.6rem)', lineHeight: 0.94 }}
          >
            Questions,
            <br />
            <span className="font-script" style={{ color: 'var(--gold)', fontWeight: 420 }}>answered.</span>
          </h1>
          <p className="max-w-2xl mx-auto mt-5 sm:mt-6 text-[15px] sm:text-base lg:text-[17px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Clear answers for gifts, GCash / InstaPay QR and Cash App screenshots, receipts, music, and everything in between.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-6 sm:mt-7">
            {[
              ['Secure checkout', CreditCard],
              ['Private receipts', ReceiptText],
              ['Screenshot-only manual payment proof', Smartphone],
            ].map(([label, Icon]) => (
              <span
                key={label}
                className="inline-flex max-w-full items-center justify-center gap-2 px-3.5 py-2 text-[12px] sm:text-[12.5px] rounded-full text-center break-words"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
              >
                <Icon size={14} className="flex-shrink-0" style={{ color: 'var(--gold)' }} /> {label}
              </span>
            ))}
          </div>
        </header>

        <div className="grid lg:grid-cols-[240px_minmax(0,1fr)] gap-6 lg:gap-10 mt-12 sm:mt-16">
          <aside className="lg:sticky lg:top-[calc(var(--nav-h)+24px)] lg:self-start">
            <div className="surface-card p-4 sm:p-5">
              <p className="font-script text-[15px] mb-3" style={{ color: 'var(--gold)' }}>Browse by topic</p>
              <nav aria-label="FAQ categories" className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible no-scrollbar pb-1 lg:pb-0">
                {categories.map(category => {
                  const active = activeCategory === category
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => selectCategory(category)}
                      className={`flex-shrink-0 lg:w-full text-left px-4 py-2.5 text-[13px] font-medium rounded-[2px] border transition-colors ${
                        active ? '' : 'hover:!border-[var(--gold)] hover:!bg-[var(--gold-dim)] hover:!text-[var(--gold)]'
                      }`}
                      style={active
                        ? { background: 'var(--gold)', color: 'var(--on-accent)', borderColor: 'var(--gold)' }
                        : { background: 'transparent', color: 'var(--text-muted)', borderColor: 'var(--border)' }}
                      aria-pressed={active}
                    >
                      {category}
                    </button>
                  )
                })}
              </nav>
            </div>

            <div className="hidden lg:block surface-card p-5 mt-4">
              <span
                className="w-10 h-10 rounded-full flex items-center justify-center mb-4"
                style={{ background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--border)' }}
              >
                <MessageCircle size={19} />
              </span>
              <h2 className="font-display text-xl leading-tight" style={{ color: 'var(--text)' }}>
                Need a direct answer?
              </h2>
              <p className="text-[13.5px] leading-relaxed mt-2" style={{ color: 'var(--text-muted)' }}>
                Send us your order code or question and the team will help.
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 mt-4 text-[13px] font-semibold transition-colors hover:text-gold"
                style={{ color: 'var(--gold)' }}
              >
                Contact support <span aria-hidden="true">→</span>
              </Link>
            </div>
          </aside>

          <section aria-labelledby="faq-list-heading" className="min-w-0">
            <div className="flex min-w-0 items-end justify-between gap-4 mb-5">
              <div>
                <p className="font-script text-[15px] mb-1" style={{ color: 'var(--text-muted)' }}>Support knowledge base</p>
                <h2 id="faq-list-heading" className="break-words font-display font-medium text-2xl sm:text-[2.1rem] leading-tight tracking-[-0.02em]" style={{ color: 'var(--text)' }}>
                  {activeCategory === 'All' ? 'Everything you need to know' : activeCategory}
                </h2>
              </div>
              <span className="font-script text-[15px] whitespace-nowrap" style={{ color: 'var(--text-dim)' }}>
                {visibleFaqs.length} answers
              </span>
            </div>

            <div className="space-y-3">
              {visibleFaqs.map((faq, index) => {
                const Icon = faq.icon
                const isOpen = openId === index
                return (
                  <article
                    key={faq.q}
                    className="min-w-0 overflow-hidden transition-all duration-300"
                    style={{
                      background: 'var(--bg-card)',
                      border: `1px solid ${isOpen ? 'var(--gold)' : 'var(--border)'}`,
                      borderRadius: 4,
                      boxShadow: isOpen ? 'var(--shadow)' : 'none',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? -1 : index)}
                      className="w-full min-w-0 flex items-center gap-3 sm:gap-4 text-left px-3.5 sm:px-5 py-4 sm:py-5"
                      aria-expanded={isOpen}
                    >
                      <span
                        className="flex h-9 w-9 sm:h-10 sm:w-10 flex-shrink-0 items-center justify-center rounded-[2px]"
                        style={isOpen
                          ? { background: 'var(--gold)', color: 'var(--on-accent)', border: '1px solid var(--gold)' }
                          : { background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--border)' }}
                      >
                        <Icon size={17} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-script text-[13px] leading-none mb-1.5" style={{ color: 'var(--gold)' }}>
                          {faq.category}
                        </span>
                        <span className="block break-words font-display font-medium text-[0.98rem] sm:text-[1.15rem] leading-snug" style={{ color: 'var(--text)' }}>
                          {faq.q}
                        </span>
                      </span>
                      <ChevronDown
                        size={20}
                        className={`flex-shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                        style={{ color: 'var(--gold)' }}
                      />
                    </button>
                    <div className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                      <div className="overflow-hidden">
                        <p
                          className="break-words border-t px-4 sm:px-5 pb-5 pt-4 sm:pl-[76px] text-sm sm:text-[15px] leading-relaxed max-w-4xl"
                          style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
                        >
                          {faq.a}
                        </p>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        </div>

        <section className="slab-oxblood relative overflow-hidden mt-12 sm:mt-16" style={{ borderRadius: 4 }}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -bottom-14 opacity-[0.08]"
          >
            <img src="/beyond-legacy/logo-white.webp" alt="" className="w-56 sm:w-72 max-w-none" loading="lazy" decoding="async" />
          </div>
          <div className="relative z-10 p-6 sm:p-9 md:p-11 flex flex-col md:flex-row md:items-center justify-between gap-7">
            <div className="max-w-xl">
              <p className="kicker mb-2">Still need a hand?</p>
              <h2 className="font-display font-medium text-3xl sm:text-[2.5rem] leading-tight tracking-[-0.025em]">
                We are here to help.
              </h2>
              <p className="text-sm sm:text-base leading-relaxed mt-3" style={{ color: 'var(--text-muted)' }}>
                For a payment question, include your order code. For artist or business inquiries, tell us what you are building.
              </p>
            </div>
            <div className="flex w-full flex-col sm:w-auto sm:flex-row gap-3 flex-shrink-0">
              <Link href="/contact" className="btn-gold w-full sm:w-auto">
                <Mail size={15} /> Contact support
              </Link>
              <Link href="/support/history" className="btn-outline w-full sm:w-auto">
                <ReceiptText size={15} /> View my receipts
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
