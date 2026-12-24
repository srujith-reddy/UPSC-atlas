// Draws the map art from the app's own boundaries: real coastlines and borders (Equal Earth projection), with India in
// its full official outline. Also prints the path of the small India icon. Run: node scripts/build-essentials-art.mjs
// Output: public/art/essentials-world.svg
import fs from 'node:fs'

const countries = JSON.parse(fs.readFileSync('public/data/world/countries.geojson', 'utf8')).features

// Equal Earth projection (Šavrič, Patterson & Jenny 2018), in radians
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2
const project = (lon, lat) => {
  const l = (lon * Math.PI) / 180, t = Math.asin(M * Math.sin((lat * Math.PI) / 180)), t2 = t * t, t6 = t2 * t2 * t2
  return [(2 * Math.sqrt(3) * l * Math.cos(t)) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)), t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))]
}

// ---------------------------------------------------------------- helpers
// Douglas-Peucker: drop points that move the line by less than `tol`
const simplify = (pts, tol) => {
  if (pts.length < 4) return pts
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1
  // a ring starts and ends at one point, so it is split at the point farthest from it
  let far = 0, best = -1
  pts.forEach(([x, y], i) => { const d = (x - pts[0][0]) ** 2 + (y - pts[0][1]) ** 2; if (d > best) { best = d; far = i } })
  keep[far] = 1
  const stack = [[0, far], [far, pts.length - 1]]
  while (stack.length) {
    const [i, j] = stack.pop(), [ax, ay] = pts[i], [bx, by] = pts[j], L = Math.hypot(bx - ax, by - ay)
    let worst = 0, k = -1
    for (let n = i + 1; n < j; n++) {
      const d = L ? Math.abs((bx - ax) * (ay - pts[n][1]) - (ax - pts[n][0]) * (by - ay)) / L : Math.hypot(pts[n][0] - ax, pts[n][1] - ay)
      if (d > worst) { worst = d; k = n }
    }
    if (worst > tol) { keep[k] = 1; stack.push([i, k], [k, j]) }
  }
  return pts.filter((_, i) => keep[i])
}
const area = (r) => Math.abs(r.reduce((s, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]; return s + x * v - u * y }, 0)) / 2
// short relative path, one decimal place (two for the icon)
const path = (pts, dp = 1) => {
  const k = 10 ** dp; let px = 0, py = 0, d = ''
  pts.slice(0, -1).forEach(([x, y], i) => {
    const X = Math.round(x * k), Y = Math.round(y * k)
    if (i && X === px && Y === py) return
    d += i ? `${i === 1 ? 'l' : ' '}${(X - px) / k} ${(Y - py) / k}` : `M${X / k} ${Y / k}`
    px = X; py = Y
  })
  return d.replace(/ -/g, '-').replace(/(^|[^\d])0\./g, '$1.') + 'z'
}
const rings = (f) => (f.geometry?.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry?.type === 'MultiPolygon' ? f.geometry.coordinates : [])

// ---------------------------------------------------------------- the world map
// the whole width, from 57 S (no Antarctica) to 84 N
const W = 960, XMAX = project(180, 0)[0], k = W / (2 * XMAX), TOP = project(0, 84)[1]
const at = ([lon, lat]) => { const [x, y] = project(lon, lat); return [(x + XMAX) * k, (TOP - y) * k] }
const H = Math.round(at([0, -57])[1])
let land = '', india = ''
for (const f of countries) {
  if (f.properties.code === 'ATA') continue
  const own = f.properties.code === 'IND'
  for (const [outer, ...holes] of rings(f)) {
    const r = outer.map(at)
    if (own) {
      // India keeps every island: one too small to see is drawn as a small dot
      const a = area(r)
      if (a > 0.6) india += path(simplify(r, 0.12))
      else if (a > 0.004) india += `M${r[0][0].toFixed(1)} ${r[0][1].toFixed(1)}m-.6 0a.6.6 0 1 0 1.2 0a.6.6 0 1 0-1.2 0z`
    } else if (area(r) > 1.6) {
      land += path(simplify(r, 0.42))
      for (const h of holes) { const q = h.map(at); if (area(q) > 3) land += path(simplify(q, 0.32)) }
    }
  }
}
// latitudes and longitudes every 30 degrees
const grid = []
const curve = (pts) => pts.map((p, i) => { const [x, y] = at(p); return `${i ? 'L' : 'M'}${x.toFixed(0)} ${y.toFixed(0)}` }).join('')
for (let lon = -180; lon <= 180; lon += 30) grid.push(curve(Array.from({ length: 16 }, (_, i) => [lon, -57 + i * 9.4])))
for (let lat = -30; lat <= 60; lat += 30) grid.push(curve([[-180, lat], [180, lat]]))
const [ix, iy] = at([80, 23])

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
  <!-- Built by scripts/build-essentials-art.mjs from public/data/world/countries.geojson (Equal Earth projection). -->
  <defs>
    <radialGradient id="g"><stop offset="0" stop-color="#34d399" stop-opacity=".42"/><stop offset="1" stop-color="#34d399" stop-opacity="0"/></radialGradient>
    <linearGradient id="i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2fd39a"/><stop offset="1" stop-color="#059669"/></linearGradient>
  </defs>
  <path d="${grid.join('')}" fill="none" stroke="#4aa893" stroke-opacity=".17" stroke-width="1"/>
  <path d="${land}" fill="#4aa893" fill-opacity=".34" fill-rule="evenodd" stroke="#4aa893" stroke-opacity=".62" stroke-width=".9" stroke-linejoin="round"/>
  <circle cx="${ix.toFixed(0)}" cy="${iy.toFixed(0)}" r="92" fill="url(#g)"/>
  <path d="${india}" fill="url(#i)" stroke="#059669" stroke-width=".8" stroke-linejoin="round"/>
</svg>
`
fs.writeFileSync('public/art/essentials-world.svg', svg)
console.log(`${W}x${H}, ${(svg.length / 1024).toFixed(1)} KB`)

// ---------------------------------------------------------------- the small India icon (24 x 24) for src/icons.jsx
const outline = JSON.parse(fs.readFileSync('public/data/india/outline.geojson', 'utf8')).features[0]
const c = Math.cos((22.5 * Math.PI) / 180)
const main = rings(outline).map((p) => p[0]).sort((a, b) => area(b) - area(a))[0].map(([x, y]) => [x * c, -y])
const xs = main.map((p) => p[0]), ys = main.map((p) => p[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
const z = 22.6 / Math.max(x1 - x0, y1 - y0)
const icon = main.map(([x, y]) => [12 + (x - (x0 + x1) / 2) * z, 12 + (y - (y0 + y1) / 2) * z])
console.log(path(simplify(icon, 0.16), 1))
