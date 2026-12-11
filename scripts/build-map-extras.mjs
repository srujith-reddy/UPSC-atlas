// Extra Atlas layers built from scripts/map-extras-data.mjs:
//   world: groupings.json (membership picker), hqs, corridors, pipelines, pressure belts and cells, planetary winds,
//          monsoon winds, local winds, critical minerals, defence suppliers, crude / LNG / LPG suppliers, oil reserves
//   india: soils (clipped to India), new protected areas, critical minerals, strategic petroleum reserves
// Run with: node scripts/build-map-extras.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mapshaper from 'mapshaper'
import * as D from './map-extras-data.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const write = (rel, obj) => fs.writeFileSync(path.join(root, 'public/data', rel), JSON.stringify(obj))
const fc = (features) => ({ type: 'FeatureCollection', features })
const pt = (lon, lat, props) => ({ type: 'Feature', properties: props, geometry: { type: 'Point', coordinates: [lon, lat] } })
const line = (coords, props) => ({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: coords } })
const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50)
const r = (v) => Math.round(v * 1000) / 1000

// ------------------------------------------------------------------ geometry helpers
const mercY = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180 / Math.PI
// smooth a polyline (Chaikin), keeping its ends
function smooth(pts, n = 2) {
  let p = pts
  for (let k = 0; k < n; k++) {
    const out = [p[0]]
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b] = [p[i], p[i + 1]]
      out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75])
    }
    out.push(p.at(-1))
    p = out
  }
  return p.map(([x, y]) => [r(x), r(y)])
}
// quadratic curve from a to b bending through c
const curve = (a, c, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n
  return [r((1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0]), r((1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1])]
})
// a label point at the middle of a line, turned along it (text-rotate, clockwise degrees)
function midLabel(coords, props) {
  const at = Math.min(Math.max(Math.floor((coords.length - 1) / 2), 0), coords.length - 2)
  const [a, b] = [coords[at], coords[at + 1]]
  let rot = -Math.atan2(mercY(b[1]) - mercY(a[1]), b[0] - a[0]) * 180 / Math.PI
  if (rot > 90) rot -= 180
  if (rot < -90) rot += 180
  return pt(r((a[0] + b[0]) / 2), r((a[1] + b[1]) / 2), { ...props, rot: Math.round(rot) })
}
function lines(name, feats, labelEvery = 1) {
  write(`world/${name}.geojson`, fc(feats))
  write(`world/${name}_labels.geojson`, fc(feats.filter((_, i) => i % labelEvery === 0 && feats[i].properties.name)
    .map((f) => midLabel(f.geometry.coordinates, { ...f.properties, lk: 1000 }))))
}

// ------------------------------------------------------------------ groupings
const countries = JSON.parse(fs.readFileSync(path.join(root, 'public/data/world/countries.geojson'), 'utf8'))
const nameOf = new Map(countries.features.map((f) => [f.properties.code, f.properties.name]))
for (const g of D.GROUPINGS) {
  const bad = g.members.filter((c) => !nameOf.has(c))
  if (bad.length) throw new Error(`${g.name}: unknown codes ${bad}`)
  if (new Set(g.members).size !== g.members.length) throw new Error(`${g.name}: duplicate members`)
}
write('world/groupings.json', { kinds: D.GROUP_KINDS, groups: D.GROUPINGS.map((g) => ({ ...g, count: g.members.length, names: g.members.map((c) => nameOf.get(c)) })) })

// ------------------------------------------------------------------ HQs
const HQ_COL = { 'UN system': '#60a5fa', Courts: '#f472b6', 'Arms control': '#f87171', 'Economy & finance': '#34d399', 'Energy & environment': '#a3e635', Regional: '#fbbf24', Security: '#fb923c', Other: '#c4b5fd' }
// one point per city: Geneva, New York, Vienna... host many bodies, and separate points there would sit on top of each other
const cities = new Map()
for (const [name, city, lon, lat, kind, desc] of D.HQS) {
  if (!cities.has(city)) cities.set(city, { lon, lat, rows: [] })
  cities.get(city).rows.push({ name, kind, desc })
}
write('world/hqs.geojson', fc([...cities].map(([city, { lon, lat, rows }]) => {
  const kinds = [...new Set(rows.map((x) => x.kind))]
  // every point is named by its city, so the map shows where each body sits; the card lists the bodies
  return pt(lon, lat, { id: `hq-${slug(city)}`, name: rows.length > 1 ? `${city} (${rows.length})` : city, n: rows.length,
    type: rows.length > 1 ? `Headquarters of ${rows.length} bodies` : `Headquarters · ${rows[0].kind}`, category: kinds.join(', '),
    bodies: rows.map((x) => `${x.name} — ${x.desc}`).join('\n'), col: HQ_COL[kinds.length === 1 ? kinds[0] : 'UN system'], src: 'approx' })
})))

// ------------------------------------------------------------------ corridors and pipelines
const COR_COL = ['#f59e0b', '#fb7185', '#22d3ee', '#a3e635', '#c084fc', '#f87171', '#38bdf8', '#e2e8f0']
lines('corridors', D.CORRIDORS.map(([name, status, pts, desc], i) => line(smooth(pts), { id: `cor-${slug(name)}`, name: name.split(' – ')[0], type: 'Trade & transport corridor', status, desc: name.includes(' – ') ? `${name.split(' – ')[1]}. ${desc}` : desc, col: COR_COL[i % COR_COL.length] })))
const PIPE_COL = { Gas: '#38bdf8', Oil: '#f59e0b', 'Oil products': '#fb923c', 'Oil & gas': '#e879f9' }
lines('pipelines', D.PIPELINES.map(([name, kind, status, pts, desc]) => line(smooth(pts), { id: `pipe-${slug(name)}`, name, type: `${kind} pipeline`, status, desc, col: PIPE_COL[kind] })))

// ------------------------------------------------------------------ pressure belts: wavy latitude bands; an outer and an inner band overlap so the core looks denser
const wave = (lat, lon, amp = 1.6) => lat + amp * Math.sin((lon + 40) / 28) + 0.8 * Math.sin(lon / 11)
function band(lo, hi, props) {
  const xs = Array.from({ length: 73 }, (_, i) => -180 + i * 5)
  const top = xs.map((x) => [x, r(Math.min(84.9, wave(hi, x)))])
  const bot = xs.slice().reverse().map((x) => [x, r(Math.max(-84.9, wave(lo, x)))])
  return { type: 'Feature', properties: props, geometry: { type: 'Polygon', coordinates: [[...top, ...bot, top[0]]] } }
}
const BELTS = [
  ['Equatorial Low (Doldrums / ITCZ)', 'Low', -5, 5, 'Rising hot, moist air near the equator makes a belt of low pressure with calm winds (the Doldrums) and daily convectional rain. The trade winds of both hemispheres meet here at the Inter-Tropical Convergence Zone (ITCZ), which shifts north in July (to about 20–25°N over India, pulling in the monsoon) and south in January.'],
  ['Subtropical High (Horse latitudes) – north', 'High', 25, 35, 'Air that rose at the equator sinks here, warming and drying as it falls: calm, dry weather, which is why most hot deserts (Sahara, Thar, Arabian) lie near these latitudes. Sailors called it the horse latitudes. Trade winds blow out of it towards the equator, westerlies towards the poles.'],
  ['Subtropical High (Horse latitudes) – south', 'High', -35, -25, 'Southern subtropical high: the Atacama, Kalahari and Australian deserts lie near it, on the west coasts beside cold currents.'],
  ['Subpolar Low – north', 'Low', 55, 65, 'Warm westerlies meet cold polar easterlies along the polar front; the rising air brings cloudy, stormy weather and temperate cyclones.'],
  ['Subpolar Low – south', 'Low', -65, -55, 'Over the open Southern Ocean around Antarctica; stormy seas of the “Furious Fifties” and “Screaming Sixties”.'],
  ['Polar High – north', 'High', 78, 85, 'Very cold, dense, sinking air over the Arctic; polar easterlies blow out of it.'],
  ['Polar High – south', 'High', -85, -78, 'Cold, sinking air over the Antarctic ice sheet; the strongest polar high.'],
]
const beltFeats = []
for (const [name, kind, lo, hi, desc] of BELTS) {
  const props = { id: `belt-${slug(name)}`, name, type: `${kind}-pressure belt`, desc, col: kind === 'High' ? '#3b82f6' : '#ef4444' }
  const mid = (lo + hi) / 2; const q = (hi - lo) / 4
  beltFeats.push(band(lo, hi, props), band(mid - q, mid + q, props))
}
write('world/pressure_belts.geojson', fc(beltFeats))
write('world/pressure_belts_pts.geojson', fc(BELTS.flatMap(([name, kind, lo, hi, desc]) => [-150, -30, 75].map((x) => pt(x, r(wave((lo + hi) / 2, x)), {
  id: `belt-${slug(name)}`, name: `${kind === 'High' ? 'H · ' : 'L · '}${name.split(' (')[0].replace(' – north', '').replace(' – south', '')}`, type: `${kind}-pressure belt`, desc, col: kind === 'High' ? '#3b82f6' : '#ef4444', src: 'approx' })))))
write('world/pressure_cells.geojson', fc(D.PRESSURE_CELLS.map(([name, kind, lon, lat, desc]) => pt(lon, lat, { id: `cell-${slug(name)}`, name, type: `${kind}-pressure centre`, desc, col: kind === 'High' ? '#60a5fa' : '#f87171', src: 'approx' }))))

// ------------------------------------------------------------------ planetary winds: short curved arrows in each belt, bent the way Coriolis turns them
const WIND = {
  ne: ['North-east trade winds', '#fbbf24', 'Blow from the subtropical high towards the equator, turned to the right (Coriolis force) so they come from the north-east. Steady and reliable – sailing ships used them, hence “trade” winds. They bring rain to east coasts of continents and leave west coasts dry.'],
  se: ['South-east trade winds', '#fbbf24', 'Southern Hemisphere trades, turned to the left so they come from the south-east. Over the Indian Ocean in summer they cross the equator and turn into India’s south-west monsoon.'],
  wn: ['Westerlies (north)', '#34d399', 'Blow from the subtropical high towards the subpolar low, from the south-west in the Northern Hemisphere. They bring rain to western coasts (British Columbia, western Europe) and carry the western disturbances that give north India winter rain.'],
  ws: ['Westerlies (south) – Roaring Forties', '#34d399', 'From the north-west in the Southern Hemisphere. Over open ocean with little land to slow them they become very strong: the Roaring Forties, Furious Fifties and Screaming Sixties.'],
  pn: ['Polar easterlies (north)', '#93c5fd', 'Cold, dry winds blowing out of the polar high towards the subpolar low, from the north-east.'],
  ps: ['Polar easterlies (south)', '#93c5fd', 'Cold winds off Antarctica, from the south-east.'],
}
const windFeats = []
for (let lon = -170; lon <= 170; lon += 34) {
  const add = (k, a, c, b) => windFeats.push(line(curve(a, c, b), { id: `wind-${k}`, name: WIND[k][0], type: 'Planetary wind', desc: WIND[k][2], col: WIND[k][1] }))
  add('ne', [lon + 6, 27], [lon - 2, 20], [lon - 8, 8])
  add('se', [lon + 6, -27], [lon - 2, -20], [lon - 8, -8])
  add('wn', [lon - 8, 38], [lon + 4, 42], [lon + 10, 55])
  add('ws', [lon - 8, -38], [lon + 4, -42], [lon + 10, -55])
  add('pn', [lon + 8, 76], [lon + 1, 73], [lon - 8, 66])
  add('ps', [lon + 8, -76], [lon + 1, -73], [lon - 8, -66])
}
// names on two sets of arrows only: over the Atlantic (lon -34) and the Indian Ocean (lon 68); six arrows per longitude
write('world/winds.geojson', fc(windFeats))
write('world/winds_labels.geojson', fc(windFeats.filter((_, i) => Math.floor(i / 6) === 4 || Math.floor(i / 6) === 7)
  .map((f) => midLabel(f.geometry.coordinates, { ...f.properties, lk: 1000 }))))

// ------------------------------------------------------------------ monsoon winds
const SW = '#fb923c'; const NE = '#22d3ee'
const SWD = 'June–September. The heated land of north-west India makes a low; the ITCZ moves north and the south-east trades crossing the equator are turned to the right into south-westerlies. Strong, moist winds give India about three-quarters of its yearly rain. Onset over Kerala around 1 June.'
const NED = 'October–December (retreating and winter monsoon). Land cools and a high forms over Central Asia; dry north-east winds blow out to sea. Crossing the Bay of Bengal they pick up moisture and bring the main rain of the Tamil Nadu coast; they also cause cyclones in October–November.'
const MONSOON = [
  ['South-west monsoon · Arabian Sea branch', 'sw', [[55, -15], [52, -3], [54, 7], [63, 12], [70, 14], [74.5, 15.5]], 'Strikes the Western Ghats head-on: very heavy rain on the windward (Konkan, Malabar) side, a rain-shadow on the Deccan side.'],
  ['South-west monsoon · Arabian Sea branch (north)', 'sw', [[58, 10], [64, 16], [69, 20], [72.5, 23], [75, 27], [77, 29.5]], 'Gives little rain to Gujarat and Rajasthan because the Aravallis run parallel to its path; it joins the Bay branch over Punjab.'],
  ['Somali Jet (Findlater Jet)', 'sw', [[45, -10], [41, -2], [46, 5], [53, 10], [60, 12]], 'Low-level jet along the East African coast that feeds moisture into the Arabian Sea branch.'],
  ['South-west monsoon · Bay of Bengal branch', 'sw', [[82, -12], [84, -2], [87, 8], [90, 16], [91.5, 22], [91.7, 25.3]], 'Moves north-east up the Bay; trapped by the Garo–Khasi hills it drops record rain at Mawsynram and Cherrapunji.'],
  ['South-west monsoon · Bay branch along the Ganga plain', 'sw', [[89.5, 24.5], [88, 25.8], [84, 26.5], [80, 27.4], [77, 29]], 'Turned west by the Himalaya, it moves up the Ganga plain, raining less as it goes from Bengal to Punjab.'],
  ['North-east (winter) monsoon · Bay of Bengal', 'ne', [[91, 26], [88, 22], [85, 17], [82, 13.5], [80.4, 11.5]], NED],
  ['North-east (winter) monsoon · land', 'ne', [[80, 30], [76, 25], [72, 20], [66, 14], [60, 9]], 'Dry, offshore winds over most of India in winter, bringing the cold, clear weather season.'],
]
lines('monsoon', MONSOON.map(([name, k, pts, d]) => line(smooth(pts), { id: `mon-${slug(name)}`, name, type: k === 'sw' ? 'South-west (summer) monsoon' : 'North-east (winter) monsoon', season: k === 'sw' ? 'June–September' : 'October–December', desc: `${d} ${k === 'sw' ? SWD : ''}`.trim(), col: k === 'sw' ? SW : NE })))

// ------------------------------------------------------------------ local winds
const LW_COL = { Hot: '#f97316', Cold: '#38bdf8', Rain: '#a78bfa' }
// three short, slightly wavy strokes beside each wind, pointing where it blows
const lwLines = []
for (const [name, region, lon, lat, kind, desc] of D.LOCAL_WINDS) {
  const to = D.LOCAL_WIND_TO[name]
  if (to === undefined) throw new Error(`no direction for ${name}`)
  const k = 1 / Math.cos((lat * Math.PI) / 180)          // keep strokes the same length on screen at any latitude
  const dir = [Math.sin((to * Math.PI) / 180) * k, Math.cos((to * Math.PI) / 180)]
  const side = [dir[1] * k, -dir[0] / k]
  const L = 2.6
  for (const off of [-1, 0, 1]) {
    // strokes sit upwind of the badge and blow into it
    const back = L / 2 + 1.1
    const c = [lon + side[0] * off * 0.9 - dir[0] * back, lat + side[1] * off * 0.9 - dir[1] * back]
    const shift = off === 0 ? 0.6 : 0                        // the middle stroke runs a little ahead
    const a = [c[0] - dir[0] * L / 2 + dir[0] * shift, c[1] - dir[1] * L / 2 + dir[1] * shift]
    const b = [c[0] + dir[0] * L / 2 + dir[0] * shift, c[1] + dir[1] * L / 2 + dir[1] * shift]
    const m = [(a[0] + b[0]) / 2 + side[0] * 0.35, (a[1] + b[1]) / 2 + side[1] * 0.35]
    lwLines.push(line(curve(a, m, b, 8), { id: `lw-${slug(name)}`, name, type: `${kind === 'Rain' ? 'Rain-bearing' : kind} local wind`, region, desc, col: LW_COL[kind] }))
  }
}
write('world/local_winds_lines.geojson', fc(lwLines))
const RE_COL = { Mine: '#e879f9', Deposit: '#c084fc', Project: '#f0abfc', Refinery: '#fb7185' }
write('world/rare_earths.geojson', fc(D.RARE_EARTHS.map(([name, country, lon, lat, kind, desc]) => pt(lon, lat, { id: `ree-${slug(name)}`, name, type: `Rare earths · ${kind}`, country, category: kind, desc, col: RE_COL[kind], src: 'approx' }))))
write('world/local_winds.geojson', fc(D.LOCAL_WINDS.map(([name, region, lon, lat, kind, desc]) => pt(lon, lat, { id: `lw-${slug(name)}`, name, type: `${kind === 'Rain' ? 'Rain-bearing' : kind} local wind`, region, desc, col: LW_COL[kind], src: 'approx' }))))

// ------------------------------------------------------------------ minerals, defence, energy
const MIN_COL = { Lithium: '#a3e635', Graphite: '#94a3b8', 'Rare earths & titanium': '#e879f9', 'Rare earths': '#e879f9', 'Nickel, cobalt & chromite': '#2dd4bf', Nickel: '#2dd4bf', 'Cobalt & copper': '#38bdf8', Copper: '#fb923c', Tungsten: '#cbd5e1', Tin: '#fde68a', Phosphate: '#fcd34d', Potash: '#f472b6', Vanadium: '#c084fc', 'Platinum group metals': '#e2e8f0' }
const minPt = (prefix) => ([name, mineral, where, lon, lat, desc]) => pt(lon, lat, { id: `${prefix}-${slug(name)}`, name, type: 'Critical mineral', mineral, [prefix === 'cmw' ? 'country' : 'state']: where, desc, col: MIN_COL[mineral] || '#a3e635', src: 'approx' })
write('world/critical_minerals.geojson', fc(D.MINERALS_WORLD.map(minPt('cmw'))))
write('india/critical_minerals.geojson', fc(D.MINERALS_IN.map(minPt('cmi'))))
const RANK_COL = ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6']
write('world/defence.geojson', fc(D.DEFENCE.map(([country, lon, lat, rank, share, equipment]) => pt(lon, lat, { id: `def-${slug(country)}`, name: `${rank}. ${country}`, type: 'Defence supplier to India', status: share, desc: equipment, col: RANK_COL[rank - 1], src: 'approx' }))))
const energy = (file, rows, what) => write(`world/${file}.geojson`, fc(rows.map(([country, lon, lat, rank, share, desc]) => pt(lon, lat, { id: `${file}-${slug(country)}`, name: `${rank}. ${country}`, type: `${what} supplier to India`, status: share, desc, col: RANK_COL[rank - 1], src: 'approx' }))))
energy('crude_suppliers', D.CRUDE, 'Crude oil')
energy('lng_suppliers', D.LNG, 'LNG')
energy('lpg_suppliers', D.LPG, 'LPG')
write('world/oil_reserves.geojson', fc(D.RESERVES.map(([country, lon, lat, rank, desc]) => pt(lon, lat, { id: `res-${slug(country)}`, name: `${rank}. ${country}`, type: 'Proven crude oil reserves', desc, col: RANK_COL[rank - 1], src: 'approx' }))))
write('india/spr.geojson', fc(D.SPR.map(([name, lon, lat, cap, desc]) => pt(lon, lat, { id: `spr-${slug(name)}`, name, type: 'Strategic Petroleum Reserve', status: cap, desc, src: 'approx' }))))

// ------------------------------------------------------------------ India: new protected areas
const PA_COL = { 'Tiger reserve': '#f97316', 'Wildlife sanctuary': '#22c55e', 'Ramsar site': '#38bdf8' }
write('india/new_protected.geojson', fc(D.NEW_PAS.map(([name, kind, state, lon, lat, date, desc]) => pt(lon, lat, { id: `npa-${slug(name)}`, name, type: `New ${kind.toLowerCase()}`, category: kind, state, year: date, desc, col: PA_COL[kind], src: 'approx' }))))

// ------------------------------------------------------------------ India: soils, clipped to India's outline
const soilFeats = D.SOILS.flatMap(([soil, col, rings, desc], si) => rings.map((ring, k) => ({ type: 'Feature',
  properties: { id: `soil-${slug(soil)}`, name: soil, type: 'Soil type', desc, col, order: si, part: k },
  geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]]] } })))
const states = fs.readFileSync(path.join(root, 'public/data/india/states.geojson'), 'utf8')
const out = await mapshaper.applyCommands([
  '-i india.json name=india', '-dissolve',
  '-i soils.json name=soils', '-clip target=soils source=india',
  '-filter-slivers min-area=50km2', '-o soils_out.json format=geojson precision=0.001',
  '-points inner target=soils name=lbl', '-o lbl_out.json format=geojson precision=0.001',
].join(' '), { 'india.json': states, 'soils.json': JSON.stringify(fc(soilFeats)) })
write('india/soils.geojson', JSON.parse(out['soils_out.json']))
// one label per soil: on its first (largest) shape
const lbl = JSON.parse(out['lbl_out.json'])
write('india/soils_pts.geojson', fc(lbl.features.filter((f) => f.properties.part === 0)))

console.log('groupings', D.GROUPINGS.length, '· hqs', D.HQS.length, '· corridors', D.CORRIDORS.length, '· pipelines', D.PIPELINES.length,
  '· winds', windFeats.length, '· local winds', D.LOCAL_WINDS.length, '· soils', JSON.parse(out['soils_out.json']).features.length)
