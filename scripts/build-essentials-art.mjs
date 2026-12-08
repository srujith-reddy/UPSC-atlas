// Draws the Essentials "Map" card art: a dot-matrix world map (Equal Earth projection) from the app's own
// country boundaries, with India picked out. Run: node scripts/build-essentials-art.mjs
// Output: public/art/essentials-world.svg
import fs from 'node:fs'

const countries = JSON.parse(fs.readFileSync('public/data/world/countries.geojson', 'utf8')).features

// Equal Earth projection (Šavrič, Patterson & Jenny 2018), in radians
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2
const project = (lon, lat) => {
  const l = (lon * Math.PI) / 180, t = Math.asin(M * Math.sin((lat * Math.PI) / 180)), t2 = t * t, t6 = t2 * t2 * t2
  return [(2 * Math.sqrt(3) * l * Math.cos(t)) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)), t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))]
}
const unproject = (x, y) => {
  let t = y
  for (let i = 0; i < 12; i++) {
    const t2 = t * t, t6 = t2 * t2 * t2
    const f = t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2)) - y
    const d = A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)
    t -= f / d
  }
  const t2 = t * t, t6 = t2 * t2 * t2
  const lon = (3 * x * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)) / (2 * Math.sqrt(3) * Math.cos(t))
  return [(lon * 180) / Math.PI, (Math.asin(Math.sin(t) / M) * 180) / Math.PI]
}

// polygons with bounding boxes, for fast point-in-polygon
const polys = []
for (const f of countries) {
  const g = f.geometry
  if (!g) continue
  const list = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []
  for (const rings of list) {
    let [x0, y0, x1, y1] = [180, 90, -180, -90]
    for (const [x, y] of rings[0]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) }
    polys.push({ rings, box: [x0, y0, x1, y1], india: f.properties.code === 'IND' })
  }
}
const inRing = (ring, x, y) => {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
const landAt = (lon, lat) => {
  for (const p of polys) {
    const [x0, y0, x1, y1] = p.box
    if (lon < x0 || lon > x1 || lat < y0 || lat > y1) continue
    if (inRing(p.rings[0], lon, lat) && !p.rings.slice(1).some((h) => inRing(h, lon, lat))) return p.india ? 'india' : 'land'
  }
  return null
}

// the visible frame: the whole width, from 58°S (no Antarctica) to 80°N
const [XMAX] = project(180, 0)
const YTOP = project(0, 80)[1], YBOT = project(0, -58)[1]
const W = 320, scale = W / (2 * XMAX), H = Math.round((YTOP - YBOT) * scale)
const STEP = 3.2 // pixels between dots
const land = [], india = []
for (let py = STEP / 2; py < H; py += STEP) {
  for (let px = STEP / 2; px < W; px += STEP) {
    const x = px / scale - XMAX, y = YTOP - py / scale
    const [lon, lat] = unproject(x, y)
    if (!Number.isFinite(lon) || Math.abs(lon) > 180) continue // outside the map's outline
    const kind = landAt(lon, lat)
    if (kind) (kind === 'india' ? india : land).push(`M${px.toFixed(1)} ${py.toFixed(1)}h0`)
  }
}

// the map's oval outline, as a faint frame
const edge = []
for (let lat = 80; lat >= -58; lat -= 2) edge.push(project(180, lat))
for (let lat = -58; lat <= 80; lat += 2) edge.push(project(-180, lat))
const outline = edge.map(([x, y], i) => `${i ? 'L' : 'M'}${((x + XMAX) * scale).toFixed(1)} ${((YTOP - y) * scale).toFixed(1)}`).join('') + 'Z'
const [ix, iy] = project(79, 22) // India's centre, for the glow

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
  <!-- Built by scripts/build-essentials-art.mjs from public/data/world/countries.geojson (Equal Earth projection). -->
  <defs>
    <radialGradient id="glow"><stop offset="0" stop-color="#34d399" stop-opacity=".45"/><stop offset="1" stop-color="#34d399" stop-opacity="0"/></radialGradient>
  </defs>
  <path d="${outline}" fill="#34d399" fill-opacity=".03" stroke="#5eead4" stroke-opacity=".12" stroke-width=".8"/>
  <circle cx="${((ix + XMAX) * scale).toFixed(1)}" cy="${((YTOP - iy) * scale).toFixed(1)}" r="26" fill="url(#glow)"/>
  <path d="${land.join('')}" stroke="#9cc9c0" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>
  <path d="${india.join('')}" stroke="#34d399" stroke-width="2.3" stroke-linecap="round"/>
</svg>
`
fs.writeFileSync('public/art/essentials-world.svg', svg)
console.log(`${W}x${H}, ${land.length} land dots, ${india.length} India dots, ${(svg.length / 1024).toFixed(1)} KB`)
