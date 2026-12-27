// Builds public/data/daily/map.json for Daily 10: a small India map (outline and State borders as SVG paths) and the
// places its map question asks about. Run again after public/data/india changes: node scripts/build_daily_map.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const read = (f) => JSON.parse(readFileSync(new URL(`../public/data/india/${f}.geojson`, import.meta.url))).features
const K = Math.cos((23 * Math.PI) / 180), S = 20          // 20 units per degree of latitude
const X = (lng) => (lng - 67.5) * K * S, Y = (lat) => (37.6 - lat) * S
const r1 = (n) => Math.round(n * 10) / 10

function simplify(pts, tol) {                              // Douglas-Peucker
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1
  const stack = [[0, pts.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop(); let far = 0, at = -1
    const [ax, ay] = pts[a], dx = pts[b][0] - ax, dy = pts[b][1] - ay, len = Math.hypot(dx, dy)
    for (let i = a + 1; i < b; i++) {
      const px = pts[i][0] - ax, py = pts[i][1] - ay
      const d = len ? Math.abs(px * dy - py * dx) / len : Math.hypot(px, py)
      if (d > far) { far = d; at = i }
    }
    if (far > tol) { keep[at] = 1; stack.push([a, at], [at, b]) }
  }
  return pts.filter((_, i) => keep[i])
}
function path(features, tol, smallest) {
  let d = ''
  for (const f of features) for (const poly of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) for (const ring of poly) {
    const pts = ring.map(([a, b]) => [X(a), Y(b)]), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
    const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))
    if (size < smallest) continue
    const half = Math.floor(pts.length / 2)               // a ring starts where it ends: simplify it in two halves
    const s = [...simplify(pts.slice(0, half + 1), tol), ...simplify(pts.slice(half), tol).slice(1, -1)]
    if (s.length > 2) d += `M${s.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}Z`
  }
  return d
}

const LAYERS = [['np_pts', 'national park'], ['tr_pts', 'tiger reserve'], ['ramsar_pts', 'Ramsar site'], ['passes', 'mountain pass'],
  ['peaks', 'mountain peak'], ['dams', 'dam'], ['waterfalls', 'waterfall'], ['ports_major', 'major port']]
const places = []
for (const [file, kind] of LAYERS) {
  const seen = new Set()
  for (const { geometry: g, properties: p } of read(file)) {
    if (g?.type !== 'Point' || !p.name || p.src === 'approx' || !(p.st || p.state) || seen.has(p.name)) continue
    seen.add(p.name)
    const state = (p.st || '').split('|').filter(Boolean).join(', ') || p.state
    const about = p.desc || (p.river ? `On the ${p.river}.` : '') || (p.connects ? `Connects ${p.connects}.` : '') || (p.range ? `In the ${p.range} range${p.ele_m ? `, ${Number(p.ele_m).toLocaleString('en-IN')} m high` : ''}.` : '')
    places.push({ kind, name: p.name, x: r1(X(g.coordinates[0])), y: r1(Y(g.coordinates[1])), state, about })
  }
}
const out = { size: [Math.ceil(X(98)), Math.ceil(Y(6.2))], outline: path(read('outline'), .25, .5), states: path(read('states'), .45, 2), places }
const text = JSON.stringify(out)
writeFileSync(new URL('../public/data/daily/map.json', import.meta.url), text)
console.log(text.length, 'bytes,', places.length, 'places', out.size, Object.entries(places.reduce((a, p) => ({ ...a, [p.kind]: (a[p.kind] || 0) + 1 }), {})).join(' '))
