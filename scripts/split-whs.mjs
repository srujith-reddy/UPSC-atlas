// India has 45 inscribed World Heritage properties, but several are serial sites (Western Ghats, Hill Forts of
// Rajasthan, Maratha Military Landscapes...) made of many parts. public/data/india/whs.geojson (scripts/build_more.py)
// has one point per part. This writes:
//   india/whs_sites.geojson   one point per inscribed property (45); a serial site sits at its first part
//   india/whs_parts.geojson   the parts of the serial sites
// Run with: node scripts/split-whs.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'public/data/india')
const src = JSON.parse(fs.readFileSync(path.join(dir, 'whs.geojson'), 'utf8'))
const bySite = new Map()
for (const f of src.features) {
  const k = f.properties.site || f.properties.name
  if (!bySite.has(k)) bySite.set(k, [])
  bySite.get(k).push(f)
}
const sites = []
const parts = []
for (const [site, feats] of bySite) {
  if (feats.length === 1 && !feats[0].properties.site) { sites.push(feats[0]); continue }
  const p0 = feats[0].properties
  const states = [...new Set(feats.map((f) => f.properties.state).filter(Boolean))]
  const st = `|${[...new Set(feats.flatMap((f) => (f.properties.st || '').split('|').filter(Boolean)))].join('|')}|`
  sites.push({ type: 'Feature', geometry: feats[0].geometry, properties: {
    id: `whs-site-${p0.id.replace(/^whs-/, '')}`, name: site, type: 'World Heritage Site (serial)', category: p0.category, year: p0.year,
    ...(states.length ? { state: states.join(', ') } : {}), st,
    desc: `${p0.desc ? `${p0.desc} ` : ''}One inscribed site made of ${feats.length} parts: ${feats.map((f) => f.properties.name).join(', ')}. Turn on “Parts of serial World Heritage sites” to see each one.`,
    src: p0.src } })
  for (const f of feats) parts.push({ ...f, properties: { ...f.properties, type: 'Part of a serial World Heritage Site' } })
}
if (sites.length !== 45) console.warn(`expected 45 inscribed sites, found ${sites.length}`)
fs.writeFileSync(path.join(dir, 'whs_sites.geojson'), JSON.stringify({ type: 'FeatureCollection', features: sites }))
fs.writeFileSync(path.join(dir, 'whs_parts.geojson'), JSON.stringify({ type: 'FeatureCollection', features: parts }))
console.log(`${sites.length} sites, ${parts.length} parts of ${bySite.size - sites.filter((f) => !f.properties.type.includes('serial')).length} serial sites`)
