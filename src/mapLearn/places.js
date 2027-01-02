import { INDIA_LAYERS, WORLD_LAYERS } from '../maps/config.js'
import { distanceToFeature, focusBox, loadFeatures } from '../maps/mapGameData.js'

const layerOf = (region, id) => (region === 'india' ? INDIA_LAYERS : WORLD_LAYERS).flatMap((g) => g.items).find((l) => l.id === id)
const wrap = (x) => ((x % 360) + 540) % 360 - 180

// where the dot of a place goes: the point asked for, moved onto the line for a river
function dotOf(item, at) {
  if (item.isPoint) return item.feature.features[0].geometry.coordinates
  const lines = item.feature.features.flatMap(({ geometry: g }) => (g.type === 'LineString' ? g.coordinates : g.type === 'MultiLineString' ? g.coordinates.flat() : []))
  const b = focusBox(item)
  const want = at || [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]
  if (!lines.length) return want
  return lines.reduce((best, c) => ((c[0] - want[0]) ** 2 + (c[1] - want[1]) ** 2 < (best[0] - want[0]) ** 2 + (best[1] - want[1]) ** 2 ? c : best))
}

// what is drawn to help: [layer, name]; a name alone is a river
const KINDS = { rivers: 'river', 'w-rivers': 'river', ranges: 'range', 'w-ranges': 'range', 'w-seas': 'sea', 'w-gulfs': 'sea', 'w-bays': 'sea', 'w-straits': 'sea', 'w-lakes': 'sea', np: 'park', tr: 'park' }
const alsoOf = (l) => (l.also || []).map((a) => (Array.isArray(a) ? a : ['rivers', a]))
const WORDS = { river: 'rivers', range: 'mountain ranges', sea: 'seas', park: 'parks' }
/** "rivers and seas": what the helping layers of a lesson are */
export const alsoWords = (l) => [...new Set(alsoOf(l).map(([id]) => WORDS[KINDS[id]]))].join(' and ')

/** Where the name of a helping river, range or sea goes: on it, inside the view, away from the dots and names already there. */
export function labelPoint(feature, [w, s, e, n], taken) {
  const px = 360 / (e - w), pad = [(e - w) * 0.12, (n - s) * 0.08], see = ([x, y]) => x > w + pad[0] && x < e - pad[0] && y > s + pad[1] && y < n - pad[1]
  const lines = feature.features.flatMap(({ geometry: g }) => (g.type === 'LineString' ? g.coordinates : g.type === 'MultiLineString' ? g.coordinates.flat() : []))
  const around = (x) => (e > 180 && x < e - 360 ? x + 360 : x)
  let from = lines.map(([x, y]) => [around(x), y]).filter(see)
  if (from.length > 120) from = from.filter((_, i) => i % Math.ceil(from.length / 120) === 0)
  const rings = lines.length ? [] : feature.features.flatMap(({ geometry: g }) => (g.type === 'Polygon' ? g.coordinates[0] : g.type === 'MultiPolygon' ? g.coordinates.flatMap((q) => q[0]) : [])).map(([x, y]) => [around(x), y])
  const edge = (k, f) => rings.reduce((a, c) => f(a, c[k]), f === Math.min ? Infinity : -Infinity)
  const [x0, x1, y0, y1] = [Math.max(w, edge(0, Math.min)), Math.min(e, edge(0, Math.max)), Math.max(s, edge(1, Math.min)), Math.min(n, edge(1, Math.max))]
  if (rings.length && x1 > x0 && y1 > y0) for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const c = [x0 + ((x1 - x0) * i) / 12, y0 + ((y1 - y0) * j) / 12]; if (see(c) && distanceToFeature(feature, [wrap(c[0]), c[1]]) === 0) from.push(c) }
  let best = null
  for (const c of from) {
    const d = taken.map((t) => Math.hypot((t[0] - c[0]) * px * 0.7, (t[1] - c[1]) * px * 1.5)), score = Math.min(70, ...d) - Math.min(400, ...d.slice(0, 7)) * 0.02
    if (!best || score > best.score) best = { c, score }
  }
  return best?.c || null
}

/** The shapes of every place of these lessons: Map of place key to { feature, dot, box }. Extra rivers sit under "also:lesson". */
export async function loadPlaces(lessons) {
  const need = new Map()
  const placesOf = (l) => [...l.places, ...(l.others || [])]
  for (const l of lessons) for (const [id] of alsoOf(l)) need.set(`${l.module.region}|${id}`, null)
  for (const l of lessons) for (const p of placesOf(l)) need.set(`${l.module.region}|${p.layer}`, null)
  await Promise.all([...need.keys()].map(async (k) => { need.set(k, await loadFeatures(layerOf(...k.split('|')), undefined, true)) }))
  const out = new Map()
  for (const l of lessons) {
    for (const p of placesOf(l)) {
      const item = need.get(`${l.module.region}|${p.layer}`).find((f) => f.name === p.name)
      if (!item) throw new Error(`${p.name} is not on the map`)
      out.set(p.key, { feature: item.feature, box: item.box, dot: p.dot || dotOf(item, p.at), isPoint: item.isPoint })
    }
    const at = l.places.map((p) => out.get(p.key).dot)
    out.set(`also:${l.path}`, alsoOf(l).map(([id, name]) => {
      const { feature } = need.get(`${l.module.region}|${id}`).find((f) => f.name === name), label = labelPoint(feature, l.view, at)
      if (label) at.push(label)
      return { key: `${id}|${name}`, kind: KINDS[id] || 'area', name: name.replace(/ ?(\(|:).*/, ''), feature, label }
    }))
  }
  return out
}

/** Which of these places was tapped: inside its area, or within a finger's width of its line or dot.
 *  Kingdoms and ranges can lie over each other: then a tap inside the one asked for counts for it. */
export function placeAt(places, shapes, lngLat, kmPerPx, want) {
  const pin = [wrap(lngLat[0]), lngLat[1]]
  const dot = (c) => ({ features: [{ geometry: { type: 'Point', coordinates: [wrap(c[0]), c[1]] } }] })
  const area = (b) => (b[2] - b[0]) * (b[3] - b[1])
  const near = places.map((p) => {
    const s = shapes.get(p.key)
    return { p, px: Math.min(distanceToFeature(s.feature, pin), distanceToFeature(dot(s.dot), pin)) / kmPerPx, toDot: distanceToFeature(dot(s.dot), pin) / kmPerPx, size: area(s.box) }
  }).filter((x) => x.px <= 34)
  // right on a dot wins; then the smaller of two areas
  const hit = near.sort((a, b) => ((a.toDot <= 14 ? a.toDot - 100 : 0) - (b.toDot <= 14 ? b.toDot - 100 : 0)) || a.px - b.px || a.size - b.size)[0]
  const asked = near.find((x) => x.p === want)
  return (asked?.px === 0 && hit.toDot > 14 ? asked : hit)?.p || null
}
