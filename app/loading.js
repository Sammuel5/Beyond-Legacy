export default function Loading() {
  return (
    <div
      className="relative flex min-h-[70vh] w-full flex-col items-center justify-center overflow-hidden px-6"
      style={{ background: 'var(--bg)', color: 'var(--text)' }}
      role="status"
      aria-live="polite"
      aria-label="Loading Beyond Legacy"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 55% 42% at 50% 44%, rgb(var(--accent-rgb) / 0.09), transparent 70%)',
        }}
      />
      <span className="relative grid place-items-center">
        <img
          src="/beyond-legacy/logo-black.webp"
          alt="BEYOND LEGACY"
          width="1370"
          height="1634"
          className="col-start-1 row-start-1 block dark:hidden h-auto w-[108px] max-w-[36vw] select-none sm:w-[126px]"
          style={{ animation: 'bl-breathe 1.9s ease-in-out infinite' }}
        />
        <img
          src="/beyond-legacy/logo-white.webp"
          alt=""
          aria-hidden="true"
          width="1370"
          height="1634"
          className="col-start-1 row-start-1 hidden dark:block h-auto w-[108px] max-w-[36vw] select-none sm:w-[126px]"
          style={{ animation: 'bl-breathe 1.9s ease-in-out infinite' }}
        />
      </span>
      <p className="relative mt-6 font-script text-base" style={{ color: 'var(--text-muted)' }}>
        Turning the page…
      </p>
      <span className="relative mt-4 block h-px w-24 overflow-hidden" style={{ background: 'var(--border)' }}>
        <span
          className="block h-full w-1/2"
          style={{ background: 'var(--gold)', animation: 'bl-sweep 1.4s ease-in-out infinite' }}
        />
      </span>
      <span className="sr-only">Loading…</span>
      <style>{`
        @keyframes bl-breathe {
          0%, 100% { opacity: 0.55; transform: scale(0.985); }
          50% { opacity: 1; transform: scale(1); }
        }
        @keyframes bl-sweep {
          0% { transform: translateX(-110%); }
          100% { transform: translateX(220%); }
        }
        @media (prefers-reduced-motion: reduce) {
          [style*="bl-breathe"] { animation: none !important; opacity: 1 !important; }
          [style*="bl-sweep"] { animation: none !important; width: 100%; }
        }
      `}</style>
    </div>
  )
}
