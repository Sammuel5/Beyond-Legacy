'use client'
import Link from 'next/link'

const ASSET = {
  future: '/uploads/images/home/about/hero-atmosphere.webp',
  section2Bg: '/uploads/images/home/about/section-2-bg.webp',
}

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
          SECTION 1 — COVER: masthead + the Future poster
          ============================================================ */}
      <section className="relative w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[480px]"
          style={{ background: 'radial-gradient(ellipse 58% 70% at 84% 0%, rgb(var(--accent-rgb) / 0.09), transparent 70%)' }}
        />

        <div className="shell relative z-10 pt-8 sm:pt-12 lg:pt-16 pb-14 sm:pb-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center mb-5 sm:mb-6 rise" style={{ animationDelay: '0.02s' }}>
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

              <div className="rise" style={{ animationDelay: '0.08s' }}>
                <p className="kicker mb-3 sm:mb-4">For artists who refuse to dim their light.</p>
              </div>

              <h1
                className="font-display font-medium tracking-[-0.035em] rise"
                style={{ color: 'var(--text)', fontSize: 'clamp(3.1rem, 10.5vw, 7.2rem)', lineHeight: 0.88, animationDelay: '0.14s' }}
              >
                About
                <span
                  className="block font-script mt-1.5 sm:mt-2.5"
                  style={{ color: 'var(--gold)', fontWeight: 420, fontSize: '0.6em', lineHeight: 1.02 }}
                >
                  Beyond Legacy
                </span>
              </h1>

              <p
                className="mt-6 max-w-md text-[15.5px] sm:text-[17px] leading-relaxed rise"
                style={{ color: 'var(--text-muted)', animationDelay: '0.22s' }}
              >
                An entertainment and artist development house built to give exceptional talent a global stage.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3 rise" style={{ animationDelay: '0.3s' }}>
                <button type="button" onClick={() => scrollToId('story')} className="btn-gold">
                  Our story
                </button>
                <Link href="/artists" className="btn-outline">
                  Meet the artists
                </Link>
              </div>
            </div>

            {/* The one artifact: the Future poster, pasted print */}
            <div className="lg:col-span-5 rise" style={{ animationDelay: '0.34s' }}>
              <figure className="m-0 mx-auto max-w-[340px] sm:max-w-[380px]">
                <div
                  className="relative overflow-hidden"
                  style={{
                    border: '2px solid var(--border-strong)',
                    boxShadow: '10px 10px 0 #FFD60A',
                    background: '#131317',
                    transform: 'rotate(-1.2deg)',
                  }}
                >
                  <img
                    src={ASSET.future}
                    alt="Beyond Legacy — Future: The Fabric of Time poster"
                    className="block w-full h-auto object-cover"
                    loading="eager"
                    decoding="async"
                  />
                </div>
                <figcaption className="flex items-baseline justify-between gap-4 mt-4 px-1">
                  <span className="font-script text-[15px]" style={{ color: 'var(--gold)' }}>The Fabric of Time</span>
                  <span className="text-[12px]" style={{ color: 'var(--text-dim)' }}>Beyond Legacy · 01.03.2027</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Chrome-yellow ticker — the house motto */}
      <div className="marquee-band" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map(k => (
            <div className="marquee-group" key={k}>
              {['Live', 'Create', 'Perform', 'Inspire', 'Live', 'Create', 'Perform', 'Inspire'].map((word, i) => (
                <span key={`${word}-${i}`} className="inline-flex items-center">
                  {word}
                  <span className="star" style={{ margin: '0 1rem', fontSize: '0.8em' }}>✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ============================================================
          SECTION 2 — STORY (#story): dark espresso band
          ============================================================ */}
      <section
        id="story"
        className="theme-deep relative w-full overflow-hidden scroll-mt-24"
        style={{ backgroundColor: '#0B0B0D' }}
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

          <h2
            className="font-display font-medium tracking-[-0.03em]"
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
          SECTION 3 — WHAT WE ARE: statement + two print plates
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 lg:gap-16 mt-12 sm:mt-16 items-start max-w-5xl mx-auto">
            <article
              className="relative p-6 sm:p-8"
              style={{
                background: 'var(--bg-elev)',
                border: '2px solid var(--border)',
                borderTop: '3px solid var(--gold)',
                boxShadow: 'var(--shadow)',
              }}
            >
              <p className="kicker mb-4">The platform</p>
              <p className="leading-[1.8] text-[15px] sm:text-base" style={{ color: 'var(--text-muted)' }}>
                Our interactive gifting platform allows supporters worldwide to express their appreciation through exclusive giftable animations, personalized digital experiences, and virtual gifts celebrating their favorite artists. Every contribution supports the continued development of our talent, production capabilities, and entertainment platforms. Purchase a preset or order a personalized animation and send your order number in the chat on your viewing platform of choice and watch your beautiful gift come to life right on the screen.
              </p>
            </article>

            <article
              className="relative p-6 sm:p-8 md:mt-14"
              style={{
                background: 'var(--bg-elev)',
                border: '2px solid var(--border)',
                borderTop: '3px solid var(--gold)',
                boxShadow: 'var(--shadow)',
              }}
            >
              <p className="kicker mb-4">The development</p>
              <p className="leading-[1.8] text-[15px] sm:text-base" style={{ color: 'var(--text-muted)' }}>
                We build platforms, create opportunities, and develop the careers of tomorrow&rsquo;s most compelling talent. From vocalists and dancers to performers and creators, Beyond Legacy provides the professional training, creative resources, and industry opportunities necessary to transform exceptional talent into sustainable careers. We are the home of artists who refuse to dim their light.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4 — THE WORK: ultramarine slab, stats, CTA
          ============================================================ */}
      <section className="slab-oxblood relative w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 70% 60% at 78% 10%, rgb(var(--accent-rgb) / 0.16), transparent 70%)' }}
        />

        <div className="shell relative z-10 section-pad">
          <div className="max-w-4xl">
            <p className="font-script text-lg mb-3" style={{ color: 'var(--gold)' }}>The work</p>
            <h2
              className="font-display font-medium tracking-[-0.03em]"
              style={{ color: 'var(--text)', fontSize: 'clamp(2.3rem, 5.4vw, 4.4rem)', lineHeight: 1.0 }}
            >
              Every play. Every download.
              <br />
              <span className="font-script" style={{ color: 'var(--gold)', fontWeight: 420 }}>Every gift. Every show.</span>
            </h2>

            <p className="mt-5 text-[16px] sm:text-[18px] leading-relaxed max-w-xl" style={{ color: 'var(--text-muted)' }}>
              We turn voltage into velocity for the artists who carry the current.
            </p>

            <div
              className="grid grid-cols-1 sm:grid-cols-3 mt-9 max-w-3xl"
              style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}
            >
              {[
                { n: '100%', t: 'Secure payments via PayMongo, BSP-licensed' },
                { n: '24/7', t: 'Artist support & fan engagement' },
                { n: 'Global', t: 'Fan community from anywhere in the world' },
              ].map((s) => (
                <div
                  key={s.n}
                  className="py-5 sm:px-5 sm:first:pl-0 sm:last:pr-0 border-t sm:border-t-0 sm:border-l sm:first:border-l-0 first:border-t-0"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div
                    className="font-display font-semibold"
                    style={{ color: 'var(--gold)', fontSize: 'clamp(2rem, 4vw, 3.1rem)', lineHeight: 1 }}
                  >
                    {s.n}
                  </div>
                  <div className="text-[13px] leading-relaxed mt-2 max-w-[24ch]" style={{ color: 'var(--text-muted)' }}>
                    {s.t}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Link href="/artists" className="btn-hero-gold">
                Explore the roster
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
