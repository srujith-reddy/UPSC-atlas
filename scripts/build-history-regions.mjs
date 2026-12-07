// Clips the kingdom outlines in src/timeline/data/regions.js to the real coastline and writes
//   public/data/history/regions.geojson         one feature per shape: { k: row id, v: version, s: shape, n: name, tone, from, to }
//   public/data/history/region_labels.geojson   a label point inside each shape
// Run with: npm run history-maps
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import mapshaper from 'mapshaper'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const { REGIONS } = await import(pathToFileURL(path.join(root, 'src/timeline/data/regions.js')).href)

const features = []
for (const [k, versions] of Object.entries(REGIONS)) {
  versions.forEach((v, vi) => v.shapes.forEach(([n, ring, tone], si) => {
    const r = ring[0][0] === ring.at(-1)[0] && ring[0][1] === ring.at(-1)[1] ? ring : [...ring, ring[0]]
    features.push({ type: 'Feature', properties: { k, v: vi, s: si, n, tone: tone || 'own', from: v.from, to: v.to }, geometry: { type: 'Polygon', coordinates: [r] } })
  }))
}

const countries = fs.readFileSync(path.join(root, 'public/data/world/countries.geojson'), 'utf8')
const out = await mapshaper.applyCommands(
  [
    '-i land.json name=land',
    '-clip bbox=55,-6,106,44',
    '-dissolve',
    '-i regions.json name=regions',
    '-clip target=regions source=land',
    '-filter-slivers min-area=20km2',
    '-simplify 40% keep-shapes',
    '-o regions_out.json format=geojson precision=0.001',
    '-points inner target=regions name=labels',
    '-o labels_out.json format=geojson precision=0.001',
  ].join(' '),
  { 'land.json': countries, 'regions.json': JSON.stringify({ type: 'FeatureCollection', features }) },
)

const dir = path.join(root, 'public/data/history')
fs.mkdirSync(dir, { recursive: true })
fs.writeFileSync(path.join(dir, 'regions.geojson'), out['regions_out.json'])
fs.writeFileSync(path.join(dir, 'region_labels.geojson'), out['labels_out.json'])
const n = JSON.parse(out['regions_out.json']).features.length
console.log(`${features.length} shapes in, ${n} clipped shapes out`)
