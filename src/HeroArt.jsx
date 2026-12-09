import { useEffect, useRef, useState } from 'react'
import { useTheme } from './theme.js'

// Home hero art.
// PixelField: a fine grid of pixels that shimmers slowly; under the pointer it swells like a lens, the pixels grow,
// take the accent colour and trail the pointer's motion. HeroObjects: a WebGL scene (loaded on demand) with a dotted
// globe, the Ashoka Chakra, a book, a newspaper and a fountain pen. Both pause off screen and stay still for
// reduced motion.

const GAP = 17

export function PixelField() {
  const ref = useRef(null)
  const [theme] = useTheme()
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const light = theme === 'light'
    const ink = light ? [30, 41, 59] : [203, 213, 225]
    const glow = light ? [5, 150, 105] : [52, 211, 153]
    let w = 0, h = 0, raf = 0, visible = true
    const m = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, power: 0, target: 0, seen: false }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = canvas.getBoundingClientRect()
      w = r.width; h = r.height
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (still) draw(0)
    }
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      const p = e.touches ? e.touches[0] : e
      m.tx = p.clientX - r.left; m.ty = p.clientY - r.top
      m.target = m.ty > -60 && m.ty < h ? 1 : 0
      if (!m.seen) { m.x = m.tx; m.y = m.ty; m.seen = true }
    }
    const onLeave = () => { m.target = 0 }

    function draw(t) {
      ctx.clearRect(0, 0, w, h)
      const px = m.x, py = m.y
      m.x += (m.tx - m.x) * 0.14; m.y += (m.ty - m.y) * 0.14
      m.vx += (m.x - px - m.vx) * 0.2; m.vy += (m.y - py - m.vy) * 0.2
      m.power += (m.target - m.power) * 0.08
      const time = t / 1000
      const R = Math.max(120, Math.min(230, w * 0.18))
      const R2 = R * R
      const lens = m.power > 0.005

      // a soft light under the pointer
      if (lens) {
        const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, R * 1.3)
        g.addColorStop(0, `rgba(${glow[0]},${glow[1]},${glow[2]},${(light ? 0.07 : 0.09) * m.power})`)
        g.addColorStop(1, `rgba(${glow[0]},${glow[1]},${glow[2]},0)`)
        ctx.fillStyle = g
        ctx.fillRect(m.x - R * 1.3, m.y - R * 1.3, R * 2.6, R * 2.6)
      }

      const cols = Math.ceil(w / GAP) + 1, rows = Math.ceil(h / GAP) + 1
      const ox = (w - (cols - 1) * GAP) / 2
      for (let j = 0; j < rows; j++) {
        const y0 = j * GAP + GAP / 2
        const fade = Math.max(0, 1 - y0 / h) ** 1.15
        if (fade <= 0.01) continue
        for (let i = 0; i < cols; i++) {
          const x0 = ox + i * GAP
          // slow drifting shimmer
          const s = 0.5 + 0.5 * Math.sin(x0 * 0.012 + y0 * 0.008 + time * 0.55) * Math.sin(y0 * 0.010 - x0 * 0.004 - time * 0.35)
          let a = (0.07 + 0.14 * s * s) * fade * (light ? 0.75 : 1)
          let size = 1.3
          let x = x0, y = y0, tint = 0
          if (lens) {
            const dx = x0 - m.x, dy = y0 - m.y
            const d2 = dx * dx + dy * dy
            if (d2 < R2 * 2.2) {
              const f = Math.exp(-d2 / R2 * 1.4) * m.power
              x += dx * f * 0.55 + m.vx * f * 2.2      // lens bulge, then a short trail along the motion
              y += dy * f * 0.55 + m.vy * f * 2.2
              size += f * 3.6
              a = Math.min(0.95, a + f * 0.75)
              tint = Math.min(1, f * 1.4)
            }
          }
          if (a < 0.015) continue
          const r = ink[0] + (glow[0] - ink[0]) * tint
          const g = ink[1] + (glow[1] - ink[1]) * tint
          const b = ink[2] + (glow[2] - ink[2]) * tint
          ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${a.toFixed(3)})`
          ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size)
        }
      }
    }
    const loop = (t) => { if (visible && !document.hidden) draw(t); raf = requestAnimationFrame(loop) }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(canvas)
    if (!still) {
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('touchmove', onMove, { passive: true })
      document.addEventListener('pointerleave', onLeave)
      window.addEventListener('blur', onLeave)
      raf = requestAnimationFrame(loop)
    }
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('touchmove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
    }
  }, [theme])
  return <canvas ref={ref} className="hero-pixels" aria-hidden />
}

// The 3D scene is its own chunk (three.js), loaded after the page shows; without WebGL the hero is text only
export function HeroObjects() {
  const ref = useRef(null)
  const [theme] = useTheme()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let alive = true
    let scene = null
    setReady(false)
    import('./hero3d.js').then(({ mountHero3D }) => {
      if (!alive || !ref.current) return
      try {
        scene = mountHero3D(ref.current, { light: theme === 'light', onReady: () => { if (alive) setReady(true) } })
      } catch { /* no WebGL */ }
    }).catch(() => {})
    return () => { alive = false; scene?.dispose() }
  }, [theme])
  return (
    <div className={`hero-objects${ready ? ' is-ready' : ''}`} aria-hidden>
      <canvas key={theme} ref={ref} />
    </div>
  )
}
