import { isHindi } from './lang.js'

// Piecewise-linear year scale: more room where history is dense (years are negative for BCE).
// u is 0..1 across the whole span.
export const STOPS = [
  [-10000, 0],
  [-2600, 0.05],
  [-600, 0.22],
  [700, 0.5],
  [1206, 0.66],
  [1860, 1],
]

export const MIN_YEAR = STOPS[0][0]
export const MAX_YEAR = STOPS[STOPS.length - 1][0]

export function yearToU(y) {
  if (y <= STOPS[0][0]) return 0
  for (let i = 1; i < STOPS.length; i++) {
    const [y1, u1] = STOPS[i]
    const [y0, u0] = STOPS[i - 1]
    if (y <= y1) return u0 + ((y - y0) / (y1 - y0)) * (u1 - u0)
  }
  return 1
}

export const POLITICAL_OPENING_VIEW = [-700, -250].map(yearToU)

export function uToYear(u) {
  if (u <= 0) return STOPS[0][0]
  for (let i = 1; i < STOPS.length; i++) {
    const [y1, u1] = STOPS[i]
    const [y0, u0] = STOPS[i - 1]
    if (u <= u1) return y0 + ((u - u0) / (u1 - u0)) * (y1 - y0)
  }
  return MAX_YEAR
}

export function fmtYear(y, { short = false } = {}) {
  if (y === undefined || y === null) return ''
  const r = Math.round(y)
  const hi = isHindi()
  const BCE = hi ? 'ई.पू.' : 'BCE'
  if (r < 0) {
    const a = -r
    if (a >= 10000) return hi ? `${(a / 1000).toLocaleString('en-IN')} हज़ार ${BCE}` : `${(a / 1000).toLocaleString('en-IN')}k BCE`
    return `${a.toLocaleString('en-IN')} ${BCE}`
  }
  return short ? `${r}` : `${r} ${hi ? 'ई.' : 'CE'}`
}

// "c. " before an approximate year
export const circa = (approx) => (approx ? (isHindi() ? 'लगभग ' : 'c. ') : '')

export function fmtRange(a, b) {
  if (a === undefined) return ''
  if (b === undefined || b === a) return fmtYear(a)
  const hi = isHindi()
  if (a < 0 && b < 0) return `${(-Math.round(a)).toLocaleString('en-IN')}–${(-Math.round(b)).toLocaleString('en-IN')} ${hi ? 'ई.पू.' : 'BCE'}`
  if (a >= 0) return `${Math.round(a)}–${Math.round(b)} ${hi ? 'ई.' : 'CE'}`
  return `${fmtYear(a)} – ${fmtYear(b)}`
}

// Ticks for the visible range: each scale segment gets its own step, chosen from how many pixels
// a century has in that segment, so ticks stay ~90 px apart everywhere.
export function ticks(u0, u1, width, densitySpan = u1 - u0) {
  const steps = [5000, 2000, 1000, 500, 200, 100, 50, 25, 10]
  const out = []
  for (let i = 1; i < STOPS.length; i++) {
    const [ya, ua] = STOPS[i - 1]
    const [yb, ub] = STOPS[i]
    if (ub < u0 || ua > u1) continue
    const pxPerCentury = ((ub - ua) / densitySpan) * width / ((yb - ya) / 100)
    let step = steps[0]
    for (const s of steps) if ((s / 100) * pxPerCentury >= 80) step = s
    const lo = Math.max(ya, uToYear(u0)), hi = Math.min(yb, uToYear(u1))
    for (let y = Math.ceil(lo / step) * step; y <= hi; y += step) if (y !== ya || i === 1) out.push(y)
  }
  return [...new Set(out)]
}
