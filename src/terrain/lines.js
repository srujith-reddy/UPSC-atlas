import { latToWy, lonToWx } from './geo.js'

// Borders and rivers from the atlas, painted onto the ground: each tile gets one picture whose red, green and blue
// hold India's outline, the state lines and the rivers, so each can be shown or hidden without painting again.
const PART = 24
function chunks(fc, weight) {
  const out = []
  for (const f of fc.features) {
    const g = f.geometry
    if (!g) continue
    const lines = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates.flat() : g.coordinates
    const w = weight?.(f.properties) ?? 1
    for (const l of lines) for (let s = 0; s < l.length - 1; s += PART) {
      const n = Math.min(PART + 1, l.length - s), p = new Float64Array(n * 2)
      let x0 = 9, y0 = 9, x1 = -9, y1 = -9
      for (let i = 0; i < n; i++) {
        const x = p[i * 2] = lonToWx(l[s + i][0]), y = p[i * 2 + 1] = latToWy(l[s + i][1])
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y
      }
      out.push({ p, x0, y0, x1, y1, w })
    }
  }
  return out
}

export function makeLines(size) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const ctx = cv.getContext('2d', { willReadFrequently: true })
  ctx.lineJoin = ctx.lineCap = 'round'
  const sets = { outline: [], states: [], rivers: [] }
  const k = size / 512
  return {
    version: 0,
    set(name, fc) { this.version++; sets[name] = chunks(fc, name === 'rivers' ? (p) => p.lk || 0 : null) },
    // the picture of one tile, or null when no line crosses it
    paint(z, x, y) {
      const n = 2 ** z, a = x / n, b = y / n, s = 1 / n, pad = s * 0.02
      let any = false
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, size, size)
      ctx.globalCompositeOperation = 'lighter'
      const draw = (set, colour, width) => {
        ctx.strokeStyle = colour
        for (const c of set) {
          if (c.x1 < a - pad || c.x0 > a + s + pad || c.y1 < b - pad || c.y0 > b + s + pad) continue
          const w = width(c.w)
          if (!w) continue
          any = true
          ctx.lineWidth = w * k
          ctx.beginPath()
          for (let i = 0; i < c.p.length; i += 2) {
            const X = ((c.p[i] - a) / s) * size, Y = ((c.p[i + 1] - b) / s) * size
            i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y)
          }
          ctx.stroke()
        }
      }
      draw(sets.rivers, '#00f', (len) => (len < [0, 0, 0, 0, 900, 500, 250, 80][z] ? 0 : (len > 900 ? 2.6 : 1.8) * (z < 6 ? 0.8 : 1)))
      draw(sets.states, '#0f0', () => (z < 6 ? 1.2 : 1.8))
      draw(sets.outline, '#f00', () => (z < 6 ? 2.4 : 3.2))
      return any ? new Uint8Array(ctx.getImageData(0, 0, size, size).data.buffer) : null
    },
  }
}
