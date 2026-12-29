import { INDIA_LAYERS } from '../maps/config.js'

// What the 3D terrain can name: every place layer of the India atlas that has positions, in the atlas's own groups.
export const GROUPS = [
  { group: 'Lines', items: [
    { id: 'outline', label: 'India’s boundary', color: '#ffb629', line: 'india/outline.geojson', on: true },
    { id: 'states', label: 'State / UT boundaries', color: '#e2e8f0', line: 'india/states.geojson', labels: 'india/state_labels.geojson', on: true },
    { id: 'rivers', label: 'Rivers', color: '#60a5fa', line: 'india/rivers.geojson', labels: 'india/river_labels.geojson', on: true },
  ] },
  ...['Relief', 'Lowlands & coasts', 'Water', 'Protected areas', 'Protected flora & fauna', 'Energy', 'Minerals & ores', 'Agriculture', 'Transport', 'Art & culture', 'History'].map((name) => {
    const g = INDIA_LAYERS.find((x) => x.group === name)
    return { group: name, items: (g?.items || []).filter((it) => (it.pts || it.label_only) && !it.timeSlider && !it.line)
      .map((it) => ({ ...it, on: ['ranges', 'peaks'].includes(it.id) })) }
  }).filter((g) => g.items.length),
]
export const ITEMS = GROUPS.flatMap((g) => g.items)

// how far away a name is still shown (km), and which names win when space is short
const REACH = { ranges: 3200, plateaus: 3200, plains: 3200, deserts: 3200, coasts: 3200, peaks: 1500, passes: 700, hills: 900, otherhills: 900 }
const RANK = { ranges: 2, plateaus: 2, plains: 2, deserts: 2, coasts: 2, hills: 3, otherhills: 3, peaks: 4, passes: 5 }
export const keyOf = (layer, p) => `${layer}:${p.id ?? p.name}`

export function toMark(it, f) {
  const p = f.properties, [lon, lat] = f.geometry.coordinates
  const m = { key: keyOf(it.id, p), name: p.short || p.name, layer: it.id, label: it.label, color: (it.colorBy && p[it.colorBy]) || it.color, lon, lat, props: p,
    reach: REACH[it.id] ?? 1100, rank: RANK[it.id] ?? 6, area: !!(it.label_only || it.labelStyle) }
  if (it.id === 'states') Object.assign(m, { state: true, area: true, color: '#f8fafc', reach: p.area_km2 > 20000 ? 5200 : 1100, rank: 1 + (p.area_km2 > 80000 ? 0 : 2) })
  if (it.id === 'rivers') Object.assign(m, { area: true, reach: (p.lk || 0) > 700 ? 2400 : (p.lk || 0) > 250 ? 900 : 350, rank: 3.5 - Math.min(0.9, (p.lk || 0) / 3000) })
  if (it.id === 'peaks') m.rank -= Number(p.ele_m || 0) / 10000
  if (it.id === 'peaks' && Number(p.ele_m) < 3000) m.reach = 900
  return m
}

// views worth flying to: yaw 0 looks north, positive turns left; pitch below zero looks down; far in km
const deg = (d) => (d * Math.PI) / 180
export const HOME = { lon: 80, lat: 21.8, far: 3750, yaw: 0, pitch: deg(-62) }
export const HOME_TALL = { lon: 81, lat: 21.4, far: 4700, yaw: 0, pitch: deg(-70) }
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
