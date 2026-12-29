import { latToWy, lonToWx } from './geo.js'

// Borders and rivers from the atlas, laid onto the ground. Each tile gets a small picture of how far every spot is from
// the nearest line (red: India's outline, green: state lines, blue: long rivers, alpha: short ones). The light programme
// draws the lines from it, so they keep the same place, shape and thickness on screen however near the eye is, and
// however coarse the tile. A second picture does the same for the edges of the coloured areas.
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

export const REACH = 9 // how far from a line the distance is kept, in pixels of the tile's picture

export function makeLines(small) {
  const LS = small ? 192 : 256, ES = 128, TS = small ? 192 : 320
  const sets = { outline: [], states: [], rivers: [], waterways: [], 'ref-tropic': [], 'ref-meridian': [] }
  const tcv = document.createElement('canvas')
  tcv.width = tcv.height = TS
  const tctx = tcv.getContext('2d', { willReadFrequently: true })
  const U = 512 * 4096, UX = lonToWx(80), UY = latToWy(23) // shapes in pixels of zoom 12, counted from the middle of India
  let tints = [], glow = null, raised = null
  const linear = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2)

  // writes, into one channel, how near each pixel is to the line p (255 on it, 0 at REACH pixels or more)
  function near(out, n, ch, p, a, b, k) {
    let X = (p[0] - a) * k - 0.5, Y = (p[1] - b) * k - 0.5
    for (let i = 2; i < p.length; i += 2) {
      const x = (p[i] - a) * k - 0.5, y = (p[i + 1] - b) * k - 0.5, dx = x - X, dy = y - Y, l2 = dx * dx + dy * dy
      if (l2 < 0.36 && i < p.length - 2) continue // too short to matter at this size
      const x0 = Math.max(0, Math.ceil(Math.min(x, X) - REACH)), x1 = Math.min(n - 1, Math.floor(Math.max(x, X) + REACH))
      const y0 = Math.max(0, Math.ceil(Math.min(y, Y) - REACH)), y1 = Math.min(n - 1, Math.floor(Math.max(y, Y) + REACH))
      const len = Math.sqrt(l2) || 1
      for (let v = y0; v <= y1; v++) for (let u = x0; u <= x1; u++) {
        const px = u - X, py = v - Y
        if (Math.abs(px * dy - py * dx) > REACH * len) continue
        const t = l2 ? Math.min(1, Math.max(0, (px * dx + py * dy) / l2)) : 0, ex = px - dx * t, ey = py - dy * t, d2 = ex * ex + ey * ey
        if (d2 >= REACH * REACH) continue
        const q = 255 * (1 - Math.sqrt(d2) / REACH), at = (v * n + u) * 4 + ch
        if (q > out[at]) out[at] = q
      }
      X = x; Y = y
    }
  }
  const outside = (c, a, b, s, pad) => c.x1 < a - pad || c.x0 > a + s + pad || c.y1 < b - pad || c.y0 > b + s + pad

  function outlineOf(features) {
    if (!features?.length) return null
    const path = new Path2D()
    for (const f of features) if (/Polygon/.test(f.geometry.type)) for (const p of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) for (const r of p) {
      r.forEach(([lo, la], i) => { const x = (lonToWx(lo) - UX) * U, y = (latToWy(la) - UY) * U; i ? path.lineTo(x, y) : path.moveTo(x, y) })
      path.closePath()
    }
    return { path, rim: chunks({ features }), lines: features.some((f) => /Line/.test(f.geometry.type)) }
  }
  function fillIn(path, q, a, b) { // a shape in white, for the tile at a, b
    tctx.setTransform(1, 0, 0, 1, 0, 0)
    tctx.globalCompositeOperation = 'source-over'
    tctx.globalAlpha = 1
    tctx.clearRect(0, 0, TS, TS)
    tctx.setTransform(q, 0, 0, q, -(a - UX) * U * q, -(b - UY) * U * q)
    tctx.fillStyle = '#fff'
    tctx.fill(path, 'evenodd')
  }

  return {
    version: 0, tintVersion: 0, glowVersion: 0,
    // the one thing that was picked: its whole river, or the edge and inside of its area
    setGlow(features) { this.glowVersion++; glow = outlineOf(features) },
    // the state that is lifted off the land
    setRaise(features) { this.glowVersion++; raised = outlineOf(features) },
    // red: distance to it, green: inside it; blue and alpha: the same for the lifted state
    paintGlow(z, x, y) {
      if (!glow && !raised) return null
      const n = 2 ** z, a = x / n, b = y / n, s = 1 / n, pad = (s * REACH) / ES, out = new Uint8Array(ES * ES * 4)
      let any = false, up = false
      if (raised) {
        for (const c of raised.rim) if (!outside(c, a, b, s, pad)) { up = true; near(out, ES, 2, c.p, a, b, ES / s) }
        fillIn(raised.path, ES / (s * U), a, b)
        const d = tctx.getImageData(0, 0, ES, ES).data
        for (let i = 3; i < d.length; i += 4) if (out[i] = d[i]) up = true
      }
      if (glow) for (const c of glow.rim) if (!outside(c, a, b, s, pad)) { any = true; near(out, ES, 0, c.p, a, b, ES / s) }
      if (glow && !glow.lines) {
        const e = TS / ES
        fillIn(glow.path, TS / (s * U), a, b)
        const d = tctx.getImageData(0, 0, TS, TS).data
        for (let j = 0; j < ES; j++) for (let i = 0; i < ES; i++) if (out[(j * ES + i) * 4 + 1] = d[(Math.floor((j + 0.5) * e) * TS + Math.floor((i + 0.5) * e)) * 4 + 3]) any = true
      }
      return any || up ? { px: out, up } : null
    },
    set(name, fc) { this.version++; sets[name] = chunks(fc, name === 'rivers' ? (p) => p.lk || 0 : null) },
    // list: [{ fc, colour(properties), fill, approx(properties) }], the lowest first. A mapped border is a crisp line; an
    // approximate one is a soft glow that fades inwards
    setTints(list) {
      this.tintVersion++
      tints = list.flatMap(({ fc, colour, fill, approx }) => fc.features.filter((f) => /Polygon/.test(f.geometry?.type)).map((f) => {
        const path = new Path2D(), rim = chunks({ features: [f] })
        for (const p of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) for (const r of p) {
          r.forEach(([lo, la], i) => { const x = (lonToWx(lo) - UX) * U, y = (latToWy(la) - UY) * U; i ? path.lineTo(x, y) : path.moveTo(x, y) })
          path.closePath()
        }
        const of = (k, g) => rim.reduce((m, c) => g(m, c[k]), rim[0][k])
        return { path, rim, x0: of('x0', Math.min), y0: of('y0', Math.min), x1: of('x1', Math.max), y1: of('y1', Math.max), colour: colour(f.properties), fill, soft: approx(f.properties) }
      }))
    },
    // the colour of the areas on one tile (its strength in alpha, times 1.8), and the distance to their edges
    paintTint(z, x, y) {
      const n = 2 ** z, a = x / n, b = y / n, s = 1 / n, pad = (s * REACH) / ES
      const here = tints.filter((t) => !outside(t, a, b, s, pad))
      if (!here.length) return null
      const q = TS / (s * U)
      tctx.setTransform(1, 0, 0, 1, 0, 0)
      tctx.clearRect(0, 0, TS, TS)
      tctx.setTransform(q, 0, 0, q, -(a - UX) * U * q, -(b - UY) * U * q)
      const edge = new Uint8Array(ES * ES * 4)
      for (const t of here) { // where areas overlap, the last one shows
        tctx.globalCompositeOperation = 'destination-out'
        tctx.globalAlpha = 1
        tctx.fill(t.path, 'evenodd')
        tctx.globalCompositeOperation = 'lighter'
        tctx.globalAlpha = Math.min(1, t.fill * 1.8)
        tctx.fillStyle = t.colour
        tctx.fill(t.path, 'evenodd')
        for (const c of t.rim) if (!outside(c, a, b, s, pad)) near(edge, ES, t.soft ? 1 : 0, c.p, a, b, ES / s)
      }
      const d = tctx.getImageData(0, 0, TS, TS).data, fill = new Uint8Array(TS * TS * 4)
      for (let i = 0; i < d.length; i += 4) {
        const al = d[i + 3]
        if (!al) continue
        fill[i] = linear[d[i]] * al; fill[i + 1] = linear[d[i + 1]] * al; fill[i + 2] = linear[d[i + 2]] * al; fill[i + 3] = al
      }
      return { fill, edge }
    },
    // the same for lines that are off at first (red: waterways, green: tropic, blue: meridian)
    paintMore(z, x, y) {
      const n = 2 ** z, a = x / n, b = y / n, s = 1 / n, pad = (s * REACH) / LS
      let out = null
      ;['waterways', 'ref-tropic', 'ref-meridian'].forEach((k, ch) => { for (const c of sets[k]) if (!outside(c, a, b, s, pad)) near(out ||= new Uint8Array(LS * LS * 4), LS, ch, c.p, a, b, LS / s) })
      return out
    },
    // the distances of one tile, or null when no line comes near it
    paint(z, x, y) {
      const n = 2 ** z, a = x / n, b = y / n, s = 1 / n, pad = (s * REACH) / LS
      let out = null, outline = false
      const draw = (set, ch) => {
        for (const c of set) {
          if (outside(c, a, b, s, pad)) continue
          const at = typeof ch === 'function' ? ch(c.w) : ch
          if (at < 0) continue
          near(out ||= new Uint8Array(LS * LS * 4), LS, at, c.p, a, b, LS / s)
          if (at === 0) outline = true
        }
      }
      draw(sets.outline, 0)
      draw(sets.states, 1)
      draw(sets.rivers, (len) => (len >= 600 ? 2 : 3))
      return out && { px: out, outline }
    },
  }
}
