import { useEffect, useRef } from 'react'
import { useTheme } from './theme.js'

// Home hero background: a field of pixels in slow waves that bend away from the pointer (with a slight colour split),
// and five floating 3D objects that tilt with the pointer. Pauses when off screen; still for reduced motion.

const CELL = 13
const RADIUS = 170

export function PixelField() {
  const ref = useRef(null)
  const [theme] = useTheme()
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const light = theme === 'light'
    const base = light ? [5, 150, 105] : [52, 211, 153]
    const warm = light ? [217, 70, 239] : [244, 114, 182]
    const cool = light ? [14, 116, 144] : [56, 189, 248]
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, power: 0, target: 0 }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = canvas.getBoundingClientRect()
      w = r.width; h = r.height
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (still) draw(0)
    }
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      const p = e.touches ? e.touches[0] : e
      mouse.tx = p.clientX - r.left; mouse.ty = p.clientY - r.top
      const inside = mouse.ty > -40 && mouse.ty < h + 40
      mouse.target = inside ? 1 : 0
      if (mouse.x < -1000) { mouse.x = mouse.tx; mouse.y = mouse.ty }
    }
    const onLeave = () => { mouse.target = 0 }

    function draw(t) {
      ctx.clearRect(0, 0, w, h)
      mouse.x += (mouse.tx - mouse.x) * 0.12
      mouse.y += (mouse.ty - mouse.y) * 0.12
      mouse.power += (mouse.target - mouse.power) * 0.06
      const time = t / 1000
      const cols = Math.ceil(w / CELL) + 1, rows = Math.ceil(h / CELL) + 1
      for (let j = 0; j < rows; j++) {
        const y0 = j * CELL
        const fadeY = Math.max(0, 1 - y0 / h) ** 1.4            // fade towards the bottom of the hero
        for (let i = 0; i < cols; i++) {
          const x0 = i * CELL
          const wave = 0.5 + 0.5 * Math.sin(x0 * 0.011 + time * 0.7) * Math.cos(y0 * 0.017 - time * 0.45 + Math.sin(x0 * 0.004 + time * 0.2))
          let a = (0.04 + wave * 0.17) * fadeY * (light ? 0.75 : 1)
          let size = 2 + wave * 2.2
          let x = x0, y = y0, split = 0
          const dx = x0 - mouse.x, dy = y0 - mouse.y
          const d = Math.hypot(dx, dy)
          if (d < RADIUS && mouse.power > 0.01) {
            const f = (1 - d / RADIUS) ** 2 * mouse.power
            const k = d > 0.001 ? 1 / d : 0
            const ripple = Math.sin(d * 0.08 - time * 6) * 0.5 + 0.5
            x += dx * k * f * 26; y += dy * k * f * 26
            size += f * (5 + ripple * 3)
            a = Math.min(0.75, a + f * (0.45 + ripple * 0.2))
            split = f * 5
          }
          if (a < 0.012) continue
          if (split > 0.6) {
            ctx.fillStyle = `rgba(${warm[0]},${warm[1]},${warm[2]},${a * 0.55})`
            ctx.fillRect(x - size / 2 - split, y - size / 2, size, size)
            ctx.fillStyle = `rgba(${cool[0]},${cool[1]},${cool[2]},${a * 0.55})`
            ctx.fillRect(x - size / 2 + split, y - size / 2, size, size)
          }
          ctx.fillStyle = `rgba(${base[0]},${base[1]},${base[2]},${a})`
          ctx.fillRect(x - size / 2, y - size / 2, size, size)
        }
      }
    }
    const loop = (t) => { if (visible) draw(t); raf = requestAnimationFrame(loop) }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(canvas)
    if (!still) {
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('touchmove', onMove, { passive: true })
      document.addEventListener('pointerleave', onLeave)
      raf = requestAnimationFrame(loop)
    }
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('touchmove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [theme])
  return <canvas ref={ref} className="hero-pixels" aria-hidden />
}

// Floating objects; each layer moves by its depth as the pointer moves
export function HeroObjects() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0, tx = 0, ty = 0, x = 0, y = 0
    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1
      ty = (e.clientY / window.innerHeight) * 2 - 1
    }
    const tick = () => {
      x += (tx - x) * 0.06; y += (ty - y) * 0.06
      el.style.setProperty('--mx', x.toFixed(3)); el.style.setProperty('--my', y.toFixed(3))
      raf = requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove) }
  }, [])
  return (
    <div ref={ref} className="hero-objects" aria-hidden>
      <div className="hobj hobj--globe" style={{ '--depth': 1.4 }}><div className="hobj__float"><Globe /></div></div>
      <div className="hobj hobj--chakra" style={{ '--depth': 2.2 }}><div className="hobj__float"><Chakra /></div></div>
      <div className="hobj hobj--book" style={{ '--depth': 2.8 }}><div className="hobj__float"><Book /></div></div>
      <div className="hobj hobj--paper" style={{ '--depth': 1.8 }}><div className="hobj__float"><Newspaper /></div></div>
      <div className="hobj hobj--pen" style={{ '--depth': 3.4 }}><div className="hobj__float"><Pen /></div></div>
    </div>
  )
}

function Globe() {
  return (
    <div className="globe">
      <div className="globe__map" />
      <div className="globe__shade" />
      <div className="globe__ring" />
    </div>
  )
}

// The Ashoka Chakra: a 24-spoked wheel
function Chakra() {
  const spokes = Array.from({ length: 24 }, (_, i) => i * 15)
  return (
    <div className="chakra">
      <svg viewBox="-100 -100 200 200" className="chakra__face">
        <defs>
          <radialGradient id="ch-fill" cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor="#3b5bdb" /><stop offset="1" stopColor="#0b1f6b" />
          </radialGradient>
        </defs>
        <circle r="92" fill="none" stroke="url(#ch-fill)" strokeWidth="10" />
        <circle r="84" fill="none" stroke="#1e3a8a" strokeWidth="1.5" opacity=".6" />
        {spokes.map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M0 -16 L4 -50 L0 -86 L-4 -50 Z" fill="url(#ch-fill)" />
            <circle cy="-88" r="3.2" fill="#1e3a8a" transform="rotate(7.5)" />
          </g>
        ))}
        <circle r="17" fill="url(#ch-fill)" />
        <circle r="7" fill="#c7d2fe" opacity=".5" />
      </svg>
    </div>
  )
}

function Book() {
  return (
    <svg viewBox="0 0 220 170" className="hobj__svg">
      <defs>
        <linearGradient id="bk-cover" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#10b981" /><stop offset="1" stopColor="#065f46" /></linearGradient>
        <linearGradient id="bk-spine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#064e3b" /><stop offset="1" stopColor="#047857" /></linearGradient>
        <linearGradient id="bk-pages" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8fafc" /><stop offset="1" stopColor="#cbd5e1" /></linearGradient>
      </defs>
      <path d="M30 60 L140 30 L200 70 L90 102 Z" fill="url(#bk-cover)" />
      <path d="M30 60 L90 102 L90 132 L30 90 Z" fill="url(#bk-spine)" />
      <path d="M90 102 L200 70 L200 98 L90 132 Z" fill="url(#bk-pages)" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M92 ${108 + i * 4.6} L198 ${77 + i * 4.4}`} stroke="#94a3b8" strokeWidth=".8" opacity=".7" />)}
      <path d="M58 64 L132 44 L170 70 L96 90 Z" fill="none" stroke="#a7f3d0" strokeWidth="1.5" opacity=".7" />
      <path d="M86 64 L128 53" stroke="#ecfdf5" strokeWidth="3" strokeLinecap="round" opacity=".85" />
      <path d="M94 72 L124 64" stroke="#ecfdf5" strokeWidth="2" strokeLinecap="round" opacity=".6" />
      <path d="M40 90 L84 120" stroke="#fbbf24" strokeWidth="3" opacity=".9" />
    </svg>
  )
}

function Newspaper() {
  return (
    <svg viewBox="0 0 200 160" className="hobj__svg">
      <defs>
        <linearGradient id="np-page" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f8fafc" /><stop offset="1" stopColor="#d6dde6" /></linearGradient>
        <linearGradient id="np-fold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#cbd5e1" /><stop offset="1" stopColor="#f1f5f9" /></linearGradient>
      </defs>
      <path d="M18 30 L100 18 L104 142 L22 150 Z" fill="url(#np-fold)" />
      <path d="M100 18 L184 28 L180 150 L104 142 Z" fill="url(#np-page)" />
      <path d="M30 40 L92 31" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
      <path d="M112 34 L172 41" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
      <rect x="112" y="50" width="30" height="24" fill="#94a3b8" transform="skewY(4)" opacity=".8" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={`l${i}`} d={`M30 ${52 + i * 10} L92 ${45 + i * 10}`} stroke="#64748b" strokeWidth="2" opacity=".55" />)}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={`r${i}`} d={`M148 ${58 + i * 10} L172 ${60 + i * 10}`} stroke="#64748b" strokeWidth="2" opacity=".55" />)}
      {[0, 1, 2, 3].map((i) => <path key={`b${i}`} d={`M112 ${88 + i * 11} L172 ${94 + i * 11}`} stroke="#64748b" strokeWidth="2" opacity=".55" />)}
    </svg>
  )
}

function Pen() {
  return (
    <svg viewBox="0 0 220 60" className="hobj__svg">
      <defs>
        <linearGradient id="pn-barrel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#334155" /><stop offset=".35" stopColor="#94a3b8" /><stop offset=".55" stopColor="#1e293b" /><stop offset="1" stopColor="#0f172a" /></linearGradient>
        <linearGradient id="pn-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde68a" /><stop offset=".5" stopColor="#d97706" /><stop offset="1" stopColor="#92400e" /></linearGradient>
      </defs>
      <rect x="20" y="18" width="130" height="24" rx="12" fill="url(#pn-barrel)" />
      <rect x="96" y="16" width="10" height="28" rx="2" fill="url(#pn-gold)" />
      <path d="M150 20 L176 24 L176 36 L150 40 Z" fill="url(#pn-barrel)" />
      <path d="M176 24 L206 30 L176 36 Z" fill="url(#pn-gold)" />
      <path d="M182 30 L204 30" stroke="#78350f" strokeWidth="1" />
      <rect x="30" y="14" width="56" height="5" rx="2.5" fill="url(#pn-gold)" />
    </svg>
  )
}
