// The world's land as one light picture (no borders), 1000 × 440, for the small maps under the 3D worlds: node scripts/geo/world_path.mjs
// x = (lon + 180) * 2.7778, y = (84 - lat) * 2.7778
import { readFileSync, writeFileSync } from 'fs'
const g = JSON.parse(readFileSync('public/data/world/countries.geojson', 'utf8')), k = 1000 / 360
let d = ''
for (const f of g.features) for (const poly of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) {
  const all = poly[0].map(([x, y]) => [(x + 180) * k, (84 - y) * k]), r = [all[0]]
  for (const p of all) if (Math.hypot(p[0] - r.at(-1)[0], p[1] - r.at(-1)[1]) > 1.1) r.push(p)
  if (r.length < 4) continue
  const q = r.map((p) => p.map((v) => Math.round(v * 2))); let l = q[0]
  d += `M${l}l` + q.slice(1).map((p) => { const s = `${p[0] - l[0]},${p[1] - l[1]}`; l = p; return s }).join(' ') + 'z'
}
writeFileSync('public/geo/common/land.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 440"><path transform="scale(.5)" d="${d}" fill="#8a7650" stroke="#8a7650" stroke-width="2" stroke-linejoin="round"/></svg>`)
console.log((d.length / 1024).toFixed(0) + ' KB')
