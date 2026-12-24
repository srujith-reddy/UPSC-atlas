import { useEffect, useRef } from 'react'
import { useTheme } from './theme.js'

// Home hero art.
// LightFall: a WebGL curtain of light that falls behind the headline, with dust floating in it; it leans towards the pointer.
// HeroSigns: faint outlined signs of the syllabus that drift at the sides and brighten when the pointer comes near.
// Both pause off screen and stay still for reduced motion. Without WebGL the hero keeps a plain CSS glow.

const VERT = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'
const FRAG = `
precision highp float;
uniform vec2 size; uniform float time, light, unit; uniform vec3 mouse;
float hash(vec2 p) { vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// dust: one mote in some cells of a slowly rising grid
float dust(vec2 q, float cell, float seed) {
  q /= cell; q.y += time * (0.10 + seed * 0.05);
  vec2 id = floor(q), f = fract(q) - 0.5; float r = hash(id + seed * 17.0);
  if (r < 0.62) return 0.0;
  vec2 at = 0.32 * vec2(sin(time * 0.5 + r * 40.0), cos(time * 0.4 + r * 70.0));
  float tw = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(time * (0.8 + r) + r * 90.0), 2.0);
  float d = length(f - at) * cell, s = 0.7 + 1.2 * fract(r * 31.0);
  return ((1.0 - smoothstep(s * 0.3, s, d)) + 0.22 * exp(-d * d / (s * s * 9.0))) * tw;
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / unit, full = size / unit;   // CSS pixels, from the top left
  float y = px.y / full.y, reach = clamp(full.x * 0.27, 190.0, 400.0);
  float lean = mouse.x * 0.16;
  float x = (px.x - full.x * 0.5) / reach - lean * y * 1.6 - 0.10 * sin(time * 0.17);
  // rays: the same noise stretched far down the page; two layers that slide past each other
  float fan = x / (0.75 + y * 0.75);
  float a = noise(vec2(fan * 5.0 + time * 0.10, y * 0.7 - time * 0.16));
  float b = noise(vec2(fan * 13.0 - time * 0.13, y * 0.9 - time * 0.24 + 9.0));
  float c = noise(vec2(fan * 34.0 + time * 0.07, y * 0.5 - time * 0.3 + 30.0));
  float rays = 0.34 + 0.72 * a * a + 0.36 * b * a + 0.14 * c * b;
  float body = exp(-fan * fan * 1.5) * pow(max(0.0, 1.0 - y * 0.97), 1.25);
  float core = exp(-fan * fan * 9.0) * pow(max(0.0, 1.0 - y * 1.25), 1.8);
  float m = exp(-dot(px - mouse.yz, px - mouse.yz) / 42000.0);
  float glow = body * rays * (0.78 + 0.10 * sin(time * 0.6)) + core * 0.26 * (0.6 + 0.6 * b) + m * 0.10 * (1.0 - smoothstep(0.7, 1.0, y));
  float motes = (dust(px, 46.0, 1.0) + dust(px + 300.0, 74.0, 2.0)) * (exp(-fan * fan * 0.45) * 0.9 + m) * (1.0 - smoothstep(0.72, 1.0, y));
  float grain = (hash(gl_FragCoord.xy + fract(time)) - 0.5) * 0.022;
  vec3 deep = mix(vec3(0.015, 0.34, 0.23), vec3(0.42, 0.90, 0.72), light);
  vec3 bright = mix(vec3(0.42, 1.0, 0.72), vec3(0.10, 0.76, 0.54), light);
  vec3 col = mix(deep, bright, clamp(glow * 0.85, 0.0, 1.0));
  float al = clamp(glow * mix(0.44, 0.40, light) + grain * step(0.02, glow), 0.0, 0.88);
  vec3 mote = mix(vec3(0.75, 1.0, 0.88), vec3(0.02, 0.48, 0.34), light);
  float ma = clamp(motes * 0.85, 0.0, 1.0);
  gl_FragColor = vec4(mix(col * al, mote, ma), max(al, ma));
}`

export function LightFall() {
  const ref = useRef(null)
  const [theme] = useTheme()
  useEffect(() => {
    // a fresh canvas each time: a canvas whose context was given up cannot be used again
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' })
    if (!gl) return undefined
    const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
    const prog = gl.createProgram()
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return undefined
    ref.current.append(canvas)
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const at = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
    const u = Object.fromEntries(['size', 'time', 'light', 'unit', 'mouse'].map((k) => [k, gl.getUniformLocation(prog, k)]))
    gl.uniform1f(u.light, theme === 'light' ? 1 : 0)

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const m = { x: 0, px: -999, py: -999, tx: 0, tpx: -999, tpy: -999 }
    let raf = 0, last = 0, clock = 20, visible = true

    const draw = () => {
      gl.uniform1f(u.time, clock)
      gl.uniform3f(u.mouse, m.x, m.px, m.py)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const resize = () => {
      const unit = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * unit)); canvas.height = Math.max(1, Math.round(canvas.clientHeight * unit))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(u.size, canvas.width, canvas.height); gl.uniform1f(u.unit, unit)
      draw()
    }
    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      const r = canvas.getBoundingClientRect()
      if (m.tpx < -900) { m.px = e.clientX - r.left; m.py = e.clientY - r.top }
      m.tpx = e.clientX - r.left; m.tpy = e.clientY - r.top
      m.tx = (m.tpx / r.width) * 2 - 1
    }
    const loop = (t) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      if (!visible || document.hidden) return
      clock += dt
      const k = 1 - Math.exp(-dt / 0.35)
      m.x += (m.tx - m.x) * k; m.px += (m.tpx - m.px) * k; m.py += (m.tpy - m.py) * k
      draw()
    }
    resize()
    canvas.classList.add('is-on')
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(canvas)
    if (!still) {
      window.addEventListener('pointermove', onMove, { passive: true })
      raf = requestAnimationFrame(loop)
    }
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
      window.removeEventListener('pointermove', onMove)
      canvas.remove()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [theme])
  return <div className="hero-light" ref={ref} aria-hidden />
}

const line = (d, extra) => <svg viewBox="0 0 64 64"><path d={d} />{extra}</svg>
const spokes = Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12; return `M${32 + 5 * Math.cos(a)} ${32 + 5 * Math.sin(a)}L${32 + 25 * Math.cos(a)} ${32 + 25 * Math.sin(a)}` }).join('')
const ICONS = {
  scales: line('M32 8v44M20 54h24M12 16h40M12 16 4 36h16zM52 16l-8 20h16zM4 36a8 6 0 0 0 16 0M44 36a8 6 0 0 0 16 0'),
  book: line('M32 16C26 11 16 10 6 12v38c10-2 20-1 26 4 6-5 16-6 26-4V12c-10-2-20-1-26 4zM32 16v38M13 21c5-.6 9 0 13 2M13 29c5-.6 9 0 13 2M51 21c-5-.6-9 0-13 2M51 29c-5-.6-9 0-13 2'),
  chakra: line(spokes, <><circle cx="32" cy="32" r="28" /><circle cx="32" cy="32" r="5" /></>),
  compass: line('M40 24 35 35 24 40 29 29zM32 4v6M32 54v6M4 32h6M54 32h6', <circle cx="32" cy="32" r="22" />),
  paper: line('M8 12h40v36a6 6 0 0 0 6 6H14a6 6 0 0 1-6-6zM48 22h8v26a6 6 0 0 1-6 6M15 20h26M15 28h11v11H15zM31 28h10M31 34h10M31 40h10M15 46h26'),
  globe: line('M4 32h56M32 4c10 8 10 48 0 56M32 4c-10 8-10 48 0 56M9 17c14 6 32 6 46 0M9 47c14-6 32-6 46 0', <circle cx="32" cy="32" r="28" />),
}
// [sign, x %, y %, size, tilt, boxed]; the middle stays free for the words
const SIGNS = [
  ['scales', 9, 22, 62, -8], ['Art. 21', 19, 43, 22, 7, true], ['1857', 5, 57, 26, -10], ['book', 18, 71, 58, 9], ['23½° N', 13, 89, 19, -5],
  ['₹', 22, 13, 30, 10, true], ['CSAT', 4, 82, 18, 6, true],
  ['chakra', 90, 24, 66, 0], ['82½° E', 79, 43, 20, -7], ['1950', 91, 57, 24, 9, true], ['compass', 82, 73, 58, -8], ['GS I', 75, 93, 19, 6, true],
  ['globe', 73, 11, 42, 8], ['paper', 90, 88, 48, -6],
]

export function HeroSigns() {
  const ref = useRef(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce), (hover: none)').matches) return undefined
    const box = ref.current
    const signs = [...box.children]
    let raf = 0, e = null
    // reads first, then writes, at most once a frame
    const apply = () => {
      raf = 0
      const r = box.getBoundingClientRect()
      const x = e.clientX - r.left, y = e.clientY - r.top
      if (y > r.height + 200) return
      signs.forEach((el, i) => {
        const [, sx, sy] = SIGNS[i]
        const dx = (sx / 100) * r.width - x, dy = (sy / 100) * r.height - y
        const near = Math.exp(-(dx * dx + dy * dy) / 28000), depth = 8 + (i % 4) * 6
        el.style.setProperty('--near', near.toFixed(3))
        el.style.translate = `${((0.5 - x / r.width) * depth).toFixed(1)}px ${((0.5 - y / r.height) * depth).toFixed(1)}px`
      })
    }
    const onMove = (ev) => { e = ev; if (!raf) raf = requestAnimationFrame(apply) }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove) }
  }, [])
  return (
    <div className="hero-signs" ref={ref} aria-hidden>
      {SIGNS.map(([s, x, y, size, tilt, boxed], i) => (
        <span key={s} style={{ left: `${x}%`, top: `${y}%`, '--size': `${size}px`, '--tilt': `${tilt}deg`, '--i': i }}>
          <i className={boxed ? 'is-boxed' : undefined}>{ICONS[s] || s}</i>
        </span>
      ))}
    </div>
  )
}
