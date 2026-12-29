import { INDIA_LAYERS } from '../maps/config.js'

// Shapes laid on the land. A crisp border is one that is mapped or notified; a soft glow is approximate: natural regions
// have no official edge, and for some reserves only the core, or the wider area around, is mapped.
const loose = () => true
const partly = (p) => /core|wider|partial|approx/.test(p.src || '')
export const SHAPES = {
  soils: { file: 'india/soils.geojson', fill: 0.3, approx: loose },
  plains: { file: 'india/physio_shapes.geojson', kind: 'plain', fill: 0.1, approx: loose },
  plateaus: { file: 'india/physio_shapes.geojson', kind: 'plateau', fill: 0.1, approx: loose },
  deserts: { file: 'india/physio_shapes.geojson', kind: 'desert', fill: 0.12, approx: loose },
  coasts: { file: 'india/physio_shapes.geojson', kind: 'coast', fill: 0.22, approx: loose },
  ranges: { file: 'india/ranges.geojson', fill: 0.2, approx: loose },
  hills: { file: 'india/ranges.geojson', fill: 0.14, approx: loose },
  'h-kingdoms': { file: 'india/kingdoms.geojson', fill: 0.26, approx: loose },
  'h-mahajanapadas': { file: 'india/mahajanapadas.geojson', fill: 0.2, approx: loose },
  br: { file: 'india/br.geojson', fill: 0.2, approx: partly },
  er: { file: 'india/er_core.geojson', fill: 0.2, approx: loose },
  tr: { file: 'india/tr.geojson', fill: 0.22, approx: partly },
  np: { file: 'india/np.geojson', fill: 0.26, approx: partly },
  ramsar: { file: 'india/ramsar.geojson', fill: 0.34, approx: () => false },
  glaciers: { file: 'india/glaciers.geojson', fill: 0.3, approx: () => false },
  lakes: { file: 'india/lakes.geojson', fill: 0.55, approx: () => false },
}
// The map opens as the satellite sees it: only lines and names. An area takes its colour once its layer is chosen
const COLOUR = { ranges: '#a9683a' } // brown, as mountains are on a printed atlas
const ON = []
// neighbours never share a colour (six colours)
const SIX = ['#f472b6', '#60a5fa', '#facc15', '#4ade80', '#a78bfa', '#fb923c']
const STATE_COLOURS = Object.fromEntries(Object.entries({
  'Jammu & Kashmir': 0, Ladakh: 1, 'Himachal Pradesh': 2, Punjab: 3, Chandigarh: 0, Uttarakhand: 4, Haryana: 1, Delhi: 5, 'Uttar Pradesh': 0, Rajasthan: 5, Gujarat: 1, 'Madhya Pradesh': 3, Bihar: 2, Jharkhand: 1, 'West Bengal': 4,
  Sikkim: 0, Assam: 2, 'Arunachal Pradesh': 0, Nagaland: 1, Manipur: 4, Mizoram: 0, Tripura: 3, Meghalaya: 5, Odisha: 0, Chhattisgarh: 4, Maharashtra: 2, Telangana: 5, 'Andhra Pradesh': 3, Karnataka: 1, Goa: 4, Kerala: 5, 'Tamil Nadu': 0, Puducherry: 2, 'Andaman & Nicobar': 3, Lakshadweep: 4, 'Dadra and Nagar Haveli and Daman and Diu': 5,
}).map(([k, v]) => [k, SIX[v]]))
// what a place's border rests on, for its card
export const BORDER = {
  official: 'Official boundary (Ramsar Sites Information Service)', osm: 'Mapped boundary (OpenStreetMap)', ejatlas: 'Mapped boundary (EJAtlas)', glims: 'Mapped outline (GLIMS)',
  'osm-core': 'Approximate: only the core area is mapped', 'osm-wider': 'Approximate: the wider protected area is shown', 'osm-partial': 'Approximate: only part is mapped',
  gmba: 'Approximate: natural regions have no official edge (GMBA mountain inventory)', dem: 'Approximate: drawn from the elevation',
  ne: 'Approximate: natural regions have no official edge (Natural Earth)', resolve: 'Approximate: from the matching ecoregion (RESOLVE)', approx: 'Approximate',
}

// What the 3D terrain can name: every place layer of the India atlas that has positions, in the atlas's own groups.
export const GROUPS = [
  { group: 'Lines', items: [
    { id: 'outline', label: 'India’s boundary', color: '#ffb629', line: 'india/outline.geojson', on: true },
    { id: 'states', label: 'State / UT boundaries', color: '#e2e8f0', line: 'india/states.geojson', labels: 'india/state_labels.geojson', on: true },
    { id: 'stateTint', label: 'Colour each state', color: '#a78bfa', on: false, shape: { file: 'india/states.geojson', fill: 0.34, approx: () => false, colour: (p) => STATE_COLOURS[p.name] || '#94a3b8' } },
    { id: 'rivers', label: 'Rivers', color: '#60a5fa', line: 'india/rivers.geojson', labels: 'india/river_labels.geojson', on: true },
  ] },
  ...['Relief', 'Lowlands & coasts', 'Water', 'Protected areas', 'Protected flora & fauna', 'Energy', 'Minerals & ores', 'Agriculture', 'Transport', 'Art & culture', 'History', 'Reference lines'].map((name) => {
    const g = INDIA_LAYERS.find((x) => x.group === name)
    return { group: name, items: (g?.items || []).filter((it) => (it.pts || it.label_only || it.line) && it.id !== 'rivers')
      .map((it) => ({ ...it, color: COLOUR[it.id] || it.color, on: ON.includes(it.id), shape: SHAPES[it.id] })) }
  }).filter((g) => g.items.length),
]
export const ITEMS = GROUPS.flatMap((g) => g.items)

// from how far away a name takes part (km; a layer's markers always do), and which names win when space is short
const REACH = { np: 650, lakes: 320, glaciers: 260, ranges: 5200, plateaus: 5200, plains: 5200, deserts: 5200, coasts: 5200, peaks: 1500, passes: 700, hills: 900, otherhills: 900 }
const RANK = { np: 6.5, glaciers: 7, lakes: 7.5, ranges: 2, plateaus: 2, plains: 2, deserts: 2, coasts: 2, hills: 3, otherhills: 3, peaks: 4, passes: 5 }
const SIGN = { np: 'sign-tree', lakes: 'sign-drop' } // these have no symbol of their own on the flat map
export const iconOf = (it) => SIGN[it.id] || it.icon || it.sign
// The view that takes in a place: its point, or the whole of its shape or river when that is known ([west, south, east, north])
export function viewOf(m, box) {
  let { lon, lat } = m, span = 0
  if (box) {
    const kx = 111.3 * Math.cos((lat * Math.PI) / 180)
    if (m.area) { lon = (box[0] + box[2]) / 2; lat = (box[1] + box[3]) / 2 }
    span = 2 * Math.max(Math.abs(box[2] - lon) * kx, Math.abs(box[0] - lon) * kx, Math.abs(box[3] - lat) * 111.3, Math.abs(box[1] - lat) * 111.3)
  }
  const near = m.layer === 'peaks' ? 26 : m.area ? (m.state ? 60 : 200) : 34
  const far = Math.min(3300, box ? Math.max(m.area ? 40 : near, span * 1.45) : near)
  return { lon, lat, far, yaw: 0, pitch: far > 500 ? -0.95 : m.area ? -0.65 : -0.42 }
}
export const keyOf = (layer, p) => `${layer}:${p.id ?? p.name}`

export function toMark(it, f) {
  const p = f.properties, [lon, lat] = f.geometry.coordinates
  const m = { key: keyOf(it.id, p), name: p.short || p.name, layer: it.id, label: it.label, color: (it.colorBy && p[it.colorBy]) || it.color, lon, lat, props: p,
    reach: REACH[it.id] ?? 1100, rank: RANK[it.id] ?? 6, icon: iconOf(it), area: !!(it.label_only || it.labelStyle) }
  if (it.id === 'states') Object.assign(m, { state: true, area: true, color: '#f8fafc', reach: p.area_km2 > 20000 ? 5200 : 1100, rank: p.area_km2 > 80000 ? 1 : 2.6 })
  if (it.id === 'rivers') Object.assign(m, { line: true, area: true, reach: (p.lk || 0) > 700 ? 2400 : (p.lk || 0) > 250 ? 900 : 350, rank: 3.5 - Math.min(0.9, (p.lk || 0) / 3000) })
  if (p.ele_m && ['peaks', 'passes'].includes(it.id)) m.sub = `${Number(p.ele_m).toLocaleString('en-IN')} m`
  if (it.id === 'rivers') m.rot = p.rot
  if (['Deccan Plateau', 'Thar Desert', 'Indo-Gangetic Plain', 'Western Ghats (Sahyadri)', 'Eastern Ghats', 'Aravalli Range'].includes(p.name)) m.rank = 0.8 // the big shapes are named before the states
  else if (it.id === 'ranges') m.rank -= Math.min(0.9, (p.area_km2 || 0) / 60000)
  if (p.name.startsWith('Dadra and')) m.name = 'DNH & DD'
  if (it.line && it.id !== 'states' && it.id !== 'rivers') Object.assign(m, { line: true, area: true, rot: p.rot, icon: null, reach: 5200, rank: 1.5 })
  if (it.timeSlider) Object.assign(m, { area: true, reach: 5200, rank: 1 })
  if (it.id === 'np') m.name = p.name.replace(' National Park', ' NP')
  if (it.id === 'peaks') m.rank -= Number(p.ele_m || 0) / 10000
  if (it.id === 'peaks' && Number(p.ele_m) < 3000) m.reach = 900
  return m
}

// views worth flying to: yaw 0 looks north, positive turns left; pitch below zero looks down; far in km
const deg = (d) => (d * Math.PI) / 180
export const HOME = { lon: 80, lat: 21.6, far: 3850, yaw: 0, pitch: deg(-50) }
export const HOME_TALL = { lon: 81, lat: 21.8, far: 5700, yaw: 0, pitch: deg(-54) }
export const VIEWS = [
  { name: 'Whole of India', lon: 80, lat: 22.6, home: true },
  { name: 'Kangchenjunga', lon: 88.147, lat: 27.703, far: 42, yaw: deg(-12), pitch: deg(-16), note: '8,586 m, the third-highest mountain in the world, on the Sikkim–Nepal border.' },
  { name: 'K2 and the Karakoram', lon: 76.514, lat: 35.882, far: 48, yaw: deg(-25), pitch: deg(-17), note: '8,611 m, the second-highest mountain in the world. Its glaciers feed the Baltoro.' },
  { name: 'Siachen Glacier', lon: 77.1, lat: 35.42, far: 62, yaw: deg(38), pitch: deg(-27), note: 'The longest glacier in the Karakoram. Its meltwater feeds the Nubra river.' },
  { name: 'Nanda Devi', lon: 79.971, lat: 30.376, far: 38, yaw: deg(20), pitch: deg(-18), note: '7,816 m, in Uttarakhand. A ring of peaks closes off the sanctuary around it.' },
  { name: 'Kashmir Valley', lon: 74.75, lat: 33.95, far: 150, yaw: deg(-42), pitch: deg(-27), note: 'A high basin between the Pir Panjal and the Great Himalaya, drained by the Jhelum.' },
  { name: 'Brahmaputra’s great bend', lon: 95.05, lat: 29.7, far: 105, yaw: deg(8), pitch: deg(-34), note: 'The Yarlung Tsangpo turns round Namcha Barwa and enters Arunachal Pradesh as the Siang.' },
  { name: 'Meghalaya’s southern edge', lon: 91.75, lat: 25.27, far: 62, yaw: deg(10), pitch: deg(-22), note: 'The plateau drops sharply to the plains of Bangladesh. Moist monsoon winds rise here over Cherrapunji and Mawsynram.' },
  { name: 'Narmada valley', lon: 77.6, lat: 22.65, far: 190, yaw: deg(78), pitch: deg(-24), note: 'A rift valley between the Vindhyas and the Satpuras. The Narmada flows west along it.' },
  { name: 'Aravallis at Mount Abu', lon: 72.78, lat: 24.65, far: 46, yaw: deg(-30), pitch: deg(-21), note: 'Guru Shikhar, 1,722 m, is the highest point of the Aravalli Range.' },
  { name: 'Western Ghats at Mahabaleshwar', lon: 73.66, lat: 17.93, far: 46, yaw: deg(-62), pitch: deg(-20), note: 'The steep western edge of the Deccan Plateau. The Krishna rises here.' },
  { name: 'Palghat Gap', lon: 76.65, lat: 10.78, far: 105, yaw: deg(-88), pitch: deg(-24), note: 'The main break in the Western Ghats, between the Nilgiri and Anaimalai hills.' },
  { name: 'Anamudi', lon: 77.061, lat: 10.17, far: 32, yaw: deg(15), pitch: deg(-19), note: '2,695 m, in Kerala. The highest peak of peninsular India.' },
  { name: 'Barren Island', lon: 93.858, lat: 12.278, far: 13, yaw: deg(15), pitch: deg(-24), note: 'India’s only active volcano, in the Andaman Sea.' },
]

export const LEGEND = ['states', 'ranges', 'peaks', 'passes', 'plateaus', 'plains', 'deserts', 'rivers', 'lakes', 'glaciers', 'np', 'coasts'].map((id) => ITEMS.find((i) => i.id === id))
export const SHORT = { states: 'States', ranges: 'Ranges', np: 'National parks', passes: 'Passes', plains: 'Plains' }
