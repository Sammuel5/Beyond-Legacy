'use client'
import Link from 'next/link'

const ASSET = {
  hero: '/uploads/images/home/about/hero-atmosphere.webp',
  kd: '/uploads/images/home/about/artist-kd.webp',
  storm: '/uploads/images/home/about/artist-storm.webp',
  xbound: '/uploads/images/home/about/artist-x-bound.webp',
  anghel: '/uploads/images/home/about/artist-anghel.webp',
  section2Bg: '/uploads/images/home/about/section-2-bg.webp',
}

// Fixed paper & ink used inside the always-printed plates and the closing slab,
// so they stay legible no matter which site theme is active.
const PAPER = '#F2EADB'
const INK = '#221A16'
const INK_SOFT = 'rgba(34, 26, 22, 0.72)'
const OXBLOOD = '#7B2B26'

function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  const navH =
    parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--nav-h')
    ) || 88
  const y = el.getBoundingClientRect().top + window.scrollY - navH + 8
  window.scrollTo({ top: y, behavior: 'smooth' })
}

export default function AboutPage() {
  return (
    <div className="relative w-full overflow-x-hidden" style={{ background: 'var(--bg)' }}>
      {/* ============================================================
          SECTION 1 — EDITORIAL COVER
          ============================================================ */}
      <section className="relative w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[480px]"
          style={{ background: 'radial-gradient(ellipse 58% 70% at 84% 0%, rgb(var(--accent-rgb) / 0.09), transparent 70%)' }}
        />

        <div className="shell relative z-10 pt-8 sm:pt-12 lg:pt-16 pb-14 sm:pb-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center mb-5 sm:mb-6">
                <img
                  src="/beyond-legacy/logo-sm-black.webp"
                  alt="Beyond Legacy"
                  width="220"
                  height="262"
                  className="block dark:hidden h-16 sm:h-20 w-auto object-contain"
                />
                <img
                  src="/beyond-legacy/logo-sm-white.webp"
                  alt=""
                  aria-hidden="true"
                  width="220"
                  height="262"
                  className="hidden dark:block h-16 sm:h-20 w-auto object-contain"
                />
              </span>

              <p className="kicker mb-3 sm:mb-4">For artists who refuse to dim their light.</p>
              <h1
                className="font-display font-medium tracking-[-0.035em]"
                style={{ color: 'var(--text)', fontSize: 'clamp(3.1rem, 10.5vw, 7.2rem)', lineHeight: 0.88 }}
              >
                About
                <span
                  className="block font-script mt-1.5 sm:mt-2.5"
                  style={{ color: 'var(--gold)', fontWeight: 420, fontSize: '0.6em', lineHeight: 1.02 }}
                >
                  Beyond Legacy
                </span>
              </h1>

              <p className="mt-6 max-w-md text-[15.5px] sm:text-[17px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                An entertainment and artist development house built to give exceptional talent a global stage.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <button type="button" onClick={() => scrollToId('story')} className="btn-gold">
                  Our story
                </button>
                <Link href="/artists" className="btn-outline">
                  Meet the artists
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="m-0">
                <div
                  className="relative overflow-hidden arch-top"
                  style={{
                    aspectRatio: '4 / 5',
                    maxHeight: 640,
                    border: '1px solid var(--border)',
                    boxShadow: 'var(--shadow)',
                    background: '#1E1713',
                  }}
                >
                  <img
                    src={ASSET.hero}
                    alt="Beyond Legacy artists performing on stage"
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ objectPosition: 'center 45%' }}
                    loading="eager"
                    decoding="async"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{ background: 'linear-gradient(180deg, rgba(20,13,10,0) 55%, rgba(20,13,10,0.58) 100%)' }}
                  />
                </div>
                <figcaption className="flex items-baseline justify-between gap-4 mt-3 px-0.5">
                  <span className="font-script text-[15px]" style={{ color: 'var(--gold)' }}>Inside the house</span>
                  <span className="text-[12px]" style={{ color: 'var(--text-dim)' }}>Live stages · Original productions</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 2 — STORY (#story): dark espresso band + KD
          ============================================================ */}
      <section
        id="story"
        className="theme-deep relative w-full overflow-hidden scroll-mt-24"
        style={{ backgroundColor: '#15100D' }}
      >
        {/* Honeycomb texture */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `url(${ASSET.section2Bg})`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center 22%',
            backgroundSize: 'cover',
            opacity: 0.42,
            maskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 26%, rgba(0,0,0,1) 76%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 26%, rgba(0,0,0,1) 76%, rgba(0,0,0,0) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 62% 55% at 50% 46%, rgba(214,162,96,0.16), transparent 70%)' }}
        />

        <div className="shell relative z-10 py-16 sm:py-20 lg:py-28 flex flex-col items-center text-center">
          <span className="inline-flex justify-center mb-6">
            <img
              src="/beyond-legacy/logo-sm-white.webp"
              alt="Beyond Legacy"
              width="220"
              height="262"
              className="h-20 sm:h-24 w-auto object-contain"
              loading="lazy"
              decoding="async"
            />
          </span>

          <p className="kicker mb-6">Live · Create · Perform · Inspire</p>

          {/* KD portrait on a fixed paper plate */}
          <div
            className="arch-top overflow-hidden w-full max-w-[390px] sm:max-w-[420px] mx-auto"
            style={{
              background: PAPER,
              border: '1px solid rgba(34,26,22,0.14)',
              boxShadow: '0 34px 70px -30px rgba(0,0,0,0.85)',
              padding: '1.25rem 1.25rem 0',
            }}
          >
            <img
              src={ASSET.kd}
              alt="KD, founder of Beyond Legacy"
              className="block w-full h-auto object-contain mx-auto"
              style={{ mixBlendMode: 'multiply', maxHeight: 430 }}
              loading="lazy"
              decoding="async"
            />
          </div>

          <h2
            className="font-display font-medium tracking-[-0.03em] mt-7 sm:mt-9"
            style={{ color: 'var(--text)', fontSize: 'clamp(2.5rem, 7vw, 5rem)', lineHeight: 0.95 }}
          >
            Beyond Legacy
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed text-[15px] sm:text-[16.5px]" style={{ color: 'var(--text-muted)' }}>
            The house where exceptional talent is developed, produced, and brought to a worldwide audience.
          </p>
        </div>
      </section>

      {/* ============================================================
          SECTION 3 — BRIDGE + ANGHEL / STORM (paper)
          ============================================================ */}
      <section className="relative w-full section-pad">
        <div className="shell">
          <div className="max-w-4xl mx-auto text-center">
            <p className="kicker mb-4">What we are</p>
            <p
              className="font-display font-medium tracking-[-0.02em]"
              style={{ color: 'var(--text)', fontSize: 'clamp(1.7rem, 4.4vw, 3.1rem)', lineHeight: 1.18 }}
            >
              An elite entertainment and artist development company providing a global platform for exceptional talent to create, perform, and inspire.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 lg:gap-16 mt-12 sm:mt-16 items-start">
            <article>
              <div
                className="arch-top relative overflow-hidden"
                style={{
                  aspectRatio: '4 / 5',
                  background: PAPER,
                  border: '1px solid rgba(34,26,22,0.14)',
                  boxShadow: 'var(--shadow)',
                }}
              >
                <img
                  src={ASSET.anghel}
                  alt="Anghel"
                  className="absolute inset-0 w-full h-full object-contain p-4 sm:p-6"
                  style={{ mixBlendMode: 'multiply' }}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <p className="font-script text-lg mt-4" style={{ color: 'var(--gold)' }}>Anghel</p>
              <p className="mt-2 leading-[1.8] text-[15px] sm:text-base" style={{ color: 'var(--text-muted)' }}>
                Our interactive gifting platform allows supporters worldwide to express their appreciation through exclusive giftable animations, personalized digital experiences, and virtual gifts celebrating their favorite artists. Every contribution supports the continued development of our talent, production capabilities, and entertainment platforms. Purchase a preset or order a personalized animation and send your order number in the chat on your viewing platform of choice and watch your beautiful gift come to life right on the screen.
              </p>
            </article>

            <article className="md:mt-14">
              <div
                className="arch-top relative overflow-hidden"
                style={{
                  aspectRatio: '4 / 5',
                  background: PAPER,
                  border: '1px solid rgba(34,26,22,0.14)',
                  boxShadow: 'var(--shadow)',
                }}
              >
                <img
                  src={ASSET.storm}
                  alt="Storm"
                  className="absolute inset-0 w-full h-full object-contain p-4 sm:p-6"
                  style={{ mixBlendMode: 'multiply' }}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <p className="font-script text-lg mt-4" style={{ color: 'var(--gold)' }}>Storm</p>
              <p className="mt-2 leading-[1.8] text-[15px] sm:text-base" style={{ color: 'var(--text-muted)' }}>
                We build platforms, create opportunities, and develop the careers of tomorrow&rsquo;s most compelling talent. From vocalists and dancers to musicians, performers, and music producers, Beyond Legacy provides the professional training, creative resources, and industry opportunities necessary to transform exceptional talent into sustainable careers. We are the home of artists who refuse to dim their light.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4 — X-BOUND / STATS / CTA (fixed paper slab)
          ============================================================ */}
      <section
        className="relative w-full overflow-hidden"
        style={{ background: PAPER, color: INK }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40"
          style={{ background: 'linear-gradient(180deg, rgba(34,26,22,0.08), transparent)' }}
        />

        <div className="shell relative z-10 section-pad">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-12 items-center">
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="relative mx-auto w-full max-w-[460px]">
                <img
                  src={ASSET.xbound}
                  alt="Beyond Legacy X-Bound"
                  className="block w-full h-auto object-contain"
                  style={{ mixBlendMode: 'multiply', maxHeight: 520 }}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>

            <div className="lg:col-span-7 order-1 lg:order-2">
              <p className="font-script text-lg mb-3" style={{ color: OXBLOOD }}>The work</p>
              <h2
                className="font-display font-medium tracking-[-0.03em]"
                style={{ color: INK, fontSize: 'clamp(2.3rem, 5.4vw, 4.4rem)', lineHeight: 1.0 }}
              >
                Every play. Every download.
                <br />
                <span className="font-script" style={{ color: OXBLOOD, fontWeight: 420 }}>Every gift. Every show.</span>
              </h2>

              <p className="mt-5 text-[16px] sm:text-[18px] leading-relaxed max-w-xl" style={{ color: INK_SOFT }}>
                We turn voltage into velocity for the artists who carry the current.
              </p>

              <div
                className="grid grid-cols-1 sm:grid-cols-3 mt-9"
                style={{ borderTop: '1px solid rgba(34,26,22,0.18)', borderBottom: '1px solid rgba(34,26,22,0.18)' }}
              >
                {[
                  { n: '100%', t: 'Secure payments via PayMongo, BSP-licensed' },
                  { n: '24/7', t: 'Artist support & fan engagement' },
                  { n: 'Global', t: 'Fan community from anywhere in the world' },
                ].map((s) => (
                  <div
                    key={s.n}
                    className="py-5 sm:px-5 sm:first:pl-0 sm:last:pr-0 border-t sm:border-t-0 sm:border-l sm:first:border-l-0 first:border-t-0"
                    style={{ borderColor: 'rgba(34,26,22,0.16)' }}
                  >
                    <div
                      className="font-display font-semibold"
                      style={{ color: OXBLOOD, fontSize: 'clamp(2rem, 4vw, 3.1rem)', lineHeight: 1 }}
                    >
                      {s.n}
                    </div>
                    <div className="text-[13px] leading-relaxed mt-2 max-w-[24ch]" style={{ color: INK_SOFT }}>
                      {s.t}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <Link
                  href="/artists"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-[2px] font-semibold text-[0.92rem] transition-transform hover:-translate-y-px active:scale-[0.98]"
                  style={{ background: OXBLOOD, color: '#FAF3E7', border: `1px solid ${OXBLOOD}` }}
                >
                  Explore the roster <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
