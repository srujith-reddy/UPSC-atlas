// Adds `area_km2` to each country label (from world/countries.geojson) and each Indian state label
// (from india/states.geojson), so the maps can name large places first when space is short (phones).
import fs from 'node:fs'
const dir = 'public/data/world/'
const polys = JSON.parse(fs.readFileSync(dir + 'countries.geojson', 'utf8'))
const labels = JSON.parse(fs.readFileSync(dir + 'country_labels.geojson', 'utf8'))
const R = 6371.0088
const ringArea = (r) => {
  // spherical excess approximation (good to a few percent, plenty for ranking)
  let a = 0
  for (let i = 0; i < r.length - 1; i++) {
    const [x1, y1] = r[i], [x2, y2] = r[i + 1]
    a += ((x2 - x1) * Math.PI / 180) * (2 + Math.sin(y1 * Math.PI / 180) + Math.sin(y2 * Math.PI / 180))
  }
  return Math.abs(a * R * R / 2)
}
const polyArea = (p) => ringArea(p[0]) - p.slice(1).reduce((s, h) => s + ringArea(h), 0)
const area = {}
for (const f of polys.features) {
  const code = f.properties.code ?? f.properties.ISO_A3 ?? f.properties.iso_a3
  const g = f.geometry
  if (!g || !code) continue
  const a = g.type === 'Polygon' ? polyArea(g.coordinates) : g.coordinates.reduce((s, p) => s + polyArea(p), 0)
  area[code] = (area[code] || 0) + a
}
let miss = 0
for (const f of labels.features) {
  const a = area[f.properties.code]
  if (a == null) miss++
  f.properties.area_km2 = Math.round(a ?? 0)
}
fs.writeFileSync(dir + 'country_labels.geojson', JSON.stringify(labels))
const top = [...labels.features].sort((x, y) => y.properties.area_km2 - x.properties.area_km2).slice(0, 6).map((f) => `${f.properties.name} ${f.properties.area_km2}`)
console.log(`${labels.features.length} labels, ${miss} without area; largest: ${top.join(', ')}`)

// India: state and union territory labels, matched by name
{
  const sp = JSON.parse(fs.readFileSync('public/data/india/states.geojson', 'utf8'))
  const sl = JSON.parse(fs.readFileSync('public/data/india/state_labels.geojson', 'utf8'))
  const sa = {}
  for (const f of sp.features) {
    const g = f.geometry
    if (!g) continue
    const a = g.type === 'Polygon' ? polyArea(g.coordinates) : g.coordinates.reduce((s, p) => s + polyArea(p), 0)
    sa[f.properties.name] = (sa[f.properties.name] || 0) + a
  }
  const missing = []
  for (const f of sl.features) {
    const a = sa[f.properties.name]
    if (a == null) missing.push(f.properties.name)
    f.properties.area_km2 = Math.round(a ?? 0)
  }
  fs.writeFileSync('public/data/india/state_labels.geojson', JSON.stringify(sl))
  const top = [...sl.features].sort((x, y) => y.properties.area_km2 - x.properties.area_km2).slice(0, 4).map((f) => `${f.properties.name} ${f.properties.area_km2}`)
  console.log(`${sl.features.length} state labels, missing: ${missing.join(', ') || 'none'}; largest: ${top.join(', ')}`)
}
