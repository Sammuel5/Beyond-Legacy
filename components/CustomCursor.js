'use client'
import { useEffect, useRef, useState } from 'react'
import { useTheme } from './ThemeProvider'

// Custom cursor: oxblood / brass ring + mini Beyond Legacy logo in center + short fading trail.
// Desktop/laptop only — automatically hides on touch devices (mobile/tablet).
// - Default: ring + official Beyond Legacy logo (white in espresso mode, black in paper mode)
// - Hover over clickables: logo grows slightly + soft accent glow
// - Click (mousedown): logo "pops" a little bigger
export default function CustomCursor() {
  const { theme, mounted } = useTheme()
  const isDark = mounted ? theme === 'dark' : false
  const ringRef = useRef(null)
  const shieldRef = useRef(null)
  const trailRef = useRef(null)
  const [enabled, setEnabled] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [clicked, setClicked] = useState(false)

  // Refs for 60fps animation loop (avoid re-renders during movement)
  const mouse = useRef({ x: -200, y: -200 })
  const ringPos = useRef({ x: -200, y: -200 })
  const shieldPos = useRef({ x: -200, y: -200 })
  const shieldScale = useRef(1)
  const ringScale = useRef(1)
  const particles = useRef([])
  const rafRef = useRef(null)

  // Smoothly interpolate scale toward targets based on state
  const targetShieldScale = useRef(1)
  const targetRingScale = useRef(1)
  // Ref used inside RAF loop for live theme color
  const isDarkRef = useRef(isDark)
  useEffect(() => { isDarkRef.current = isDark }, [isDark])

  useEffect(() => {
    // Hover scale: 1 → 1.25 (noticeable but not huge)
    targetShieldScale.current = hovering ? 1.25 : 1
    // Ring gently grows a touch too
    targetRingScale.current = hovering ? 1.08 : 1
  }, [hovering])

  useEffect(() => {
    // Click pop: briefly scale to 1.45 then relax back to hover target
    if (clicked) {
      shieldScale.current = 1.5
      targetShieldScale.current = hovering ? 1.25 : 1
    }
  }, [clicked, hovering])

  useEffect(() => {
    // Only enable on devices with a fine pointer (mouse)
    const hasFinePointer = typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!hasFinePointer) return
    setEnabled(true)

    // Hide the native cursor globally
    document.documentElement.style.cursor = 'none'
    const styleTag = document.createElement('style')
    styleTag.id = 'custom-cursor-style'
    styleTag.textContent = `
      html, body { cursor: none !important; }
      a, button, [role="button"], input[type="button"], input[type="submit"], input[type="reset"], input[type="checkbox"], input[type="radio"],
      label, summary, select, .cursor-pointer, [class*="cursor-pointer"] { cursor: none !important; }
    `
    document.head.appendChild(styleTag)

    const onMove = (e) => {
      mouse.current.x = e.clientX
      mouse.current.y = e.clientY
      if (ringRef.current && ringRef.current.style.opacity !== '1') {
        ringRef.current.style.opacity = '1'
        shieldRef.current.style.opacity = '1'
      }

      // Spawn trail particles (throttled to ~40/sec)
      const now = performance.now()
      if (!particles.lastSpawn || now - particles.lastSpawn > 25) {
        particles.lastSpawn = now
        const dx = e.clientX - (particles.lastX ?? e.clientX)
        const dy = e.clientY - (particles.lastY ?? e.clientY)
        const speed = Math.sqrt(dx * dx + dy * dy)
        if (speed > 2) {
          particles.current.push({
            x: e.clientX,
            y: e.clientY,
            age: 0,
            size: Math.min(3 + speed * 0.07, 6),
          })
        }
        particles.lastX = e.clientX
        particles.lastY = e.clientY
      }

      // Detect hover state
      const el = document.elementFromPoint(e.clientX, e.clientY)
      const textInputTypes = ['text', 'email', 'password', 'search', 'tel', 'url', 'number', '']
      let isTextInput = false
      let isClickable = false
      if (el) {
        const target = el.closest('a, button, [role="button"], label, summary, input, textarea, select, .cursor-pointer, [class*="cursor-pointer"]')
        if (target) {
          if (target.tagName === 'INPUT') {
            const t = (target.type || 'text').toLowerCase()
            if (textInputTypes.includes(t)) {
              isTextInput = true
            } else {
              isClickable = true
            }
          } else if (target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
            isTextInput = true
          } else {
            isClickable = true
          }
        }
      }
      setHovering(isClickable && !isTextInput)
      document.body.classList.toggle('over-text-input', isTextInput)
    }

    const onDown = () => setClicked(true)
    const onUp = () => setClicked(false)
    const onLeave = () => {
      mouse.current.x = -300
      mouse.current.y = -300
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    document.addEventListener('mouseleave', onLeave)

    // Main animation loop (60fps)
    const animate = () => {
      const tx = mouse.current.x
      const ty = mouse.current.y

      // Ease position toward mouse
      ringPos.current.x += (tx - ringPos.current.x) * 0.18
      ringPos.current.y += (ty - ringPos.current.y) * 0.18
      shieldPos.current.x += (tx - shieldPos.current.x) * 0.5
      shieldPos.current.y += (ty - shieldPos.current.y) * 0.5

      // Ease scale toward target (for hover/click animations)
      shieldScale.current += (targetShieldScale.current - shieldScale.current) * 0.2
      ringScale.current += (targetRingScale.current - ringScale.current) * 0.15

      if (ringRef.current) {
        ringRef.current.style.transform =
          `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%) scale(${ringScale.current})`
      }
      if (shieldRef.current) {
        shieldRef.current.style.transform =
          `translate3d(${shieldPos.current.x}px, ${shieldPos.current.y}px, 0) translate(-50%, -50%) scale(${shieldScale.current})`
      }

      // Render particle trail
      if (trailRef.current) {
        particles.current = particles.current.filter(p => p.age < 1)
        const particleRGB = isDarkRef.current ? '214,162,96' : '123,43,38'
        let html = ''
        for (let i = particles.current.length - 1; i >= 0; i--) {
          const p = particles.current[i]
          p.age += 0.04
          if (p.age < 1) {
            const opacity = (1 - p.age) * 0.5
            const size = p.size * (1 - p.age * 0.7)
            html += `<div style="position:absolute;left:${p.x}px;top:${p.y}px;width:${size}px;height:${size}px;border-radius:50%;background:rgba(${particleRGB},${opacity});transform:translate(-50%,-50%);pointer-events:none"></div>`
          }
        }
        trailRef.current.innerHTML = html
      }

      rafRef.current = requestAnimationFrame(animate)
    }
    rafRef.current = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      document.removeEventListener('mouseleave', onLeave)
      const st = document.getElementById('custom-cursor-style')
      if (st) st.remove()
      document.documentElement.style.cursor = ''
      document.body.classList.remove('over-text-input')
    }
  }, [])

  if (!enabled) return null

  return (
    <>
      {/* Trail layer */}
      <div
        ref={trailRef}
        aria-hidden="true"
        style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9998 }}
      />

      {/* Outer ring — oxblood on paper, brass on espresso */}
      <div
        ref={ringRef}
        className="dle-cursor-ring"
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0, left: 0,
          width: 30, height: 30,
          borderRadius: '50%',
          border: `1.5px solid ${isDark ? '#D6A260' : '#7B2B26'}`,
          pointerEvents: 'none',
          zIndex: 9999,
          willChange: 'transform',
          boxShadow: isDark
            ? '0 0 10px rgba(214,162,96,0.28)'
            : '0 0 10px rgba(123,43,38,0.18)',
          opacity: 0,
          transition: 'opacity 0.3s, border-color 0.4s, box-shadow 0.4s',
        }}
      />

      {/* Inner Beyond Legacy logo (official asset, no distortion) */}
      <div
        ref={shieldRef}
        aria-hidden="true"
        className={`dle-cursor-shield ${hovering ? 'hovering' : ''} ${clicked ? 'clicked' : ''}`}
        style={{
          position: 'fixed',
          top: 0, left: 0,
          width: 18, height: 22,
          pointerEvents: 'none',
          zIndex: 10000,
          willChange: 'transform',
          opacity: 0,
          transition: 'opacity 0.3s',
        }}
      >
        <img
          src={isDark ? '/beyond-legacy/logo-sm-white.webp' : '/beyond-legacy/logo-sm-black.webp'}
          alt=""
          draggable="false"
          className="dle-cursor-logo"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            userSelect: 'none',
            pointerEvents: 'none',
            display: 'block',
            transition: 'filter 0.2s ease-out',
            transformOrigin: 'center center',
          }}
        />
      </div>

      <style jsx global>{`
        .dle-cursor-shield .dle-cursor-logo {
          filter: drop-shadow(0 1px 3px rgba(34, 22, 16, 0.25));
        }
        .dle-cursor-shield.hovering .dle-cursor-logo {
          filter: drop-shadow(0 0 5px rgba(123, 43, 38, 0.55))
                  drop-shadow(0 0 12px rgba(123, 43, 38, 0.3));
        }
        .dle-cursor-shield.clicked .dle-cursor-logo {
          filter: drop-shadow(0 0 9px rgba(123, 43, 38, 0.75))
                  drop-shadow(0 0 18px rgba(123, 43, 38, 0.45));
        }
        html.dark .dle-cursor-shield .dle-cursor-logo {
          filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.5));
        }
        html.dark .dle-cursor-shield.hovering .dle-cursor-logo {
          filter: drop-shadow(0 0 5px rgba(214, 162, 96, 0.85))
                  drop-shadow(0 0 12px rgba(214, 162, 96, 0.5));
        }
        html.dark .dle-cursor-shield.clicked .dle-cursor-logo {
          filter: drop-shadow(0 0 9px rgba(214, 162, 96, 0.95))
                  drop-shadow(0 0 18px rgba(214, 162, 96, 0.65));
        }
        iframe, video { cursor: none !important; }
        body.over-text-input .dle-cursor-ring,
        body.over-text-input .dle-cursor-shield {
          opacity: 0 !important;
        }
      `}</style>
    </>
  )
}
