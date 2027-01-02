const collection = (features) => ({ type: 'FeatureCollection', features })

// Every named feature of a layer, one question per name, with its exact geometry. Approximate locations
// (src "approx") are left out, so a question only ever shows a mapped boundary, line or surveyed point.
const cache = new Map()
async function fetchFile(file, signal) {
  if (!cache.has(file)) {
    cache.set(file, fetch('/data/' + file, { signal }).then((r) => {
      if (!r.ok) throw new Error('Map features could not be loaded.')
      return r.json()
    }).catch((e) => { cache.delete(file); throw e }))
  }
  return (await cache.get(file)).features
}

// all: also the places whose position is only approximate (the lessons show them, the games do not ask for them)
export async function loadFeatures(layer, signal, all = false) {
  const files = [...new Set(['poly', 'line', 'pts', 'label_only'].map((key) => layer[key]).filter(Boolean))]
  const sources = await Promise.all(files.map((file) => fetchFile(file, signal)))
  const questions = new Map()
  for (const feature of sources.flat()) {
    const properties = feature.properties
    if (!properties?.name || !feature.geometry?.coordinates?.length) continue
    if (!all && properties.src === 'approx') continue
    if (layer.where && !layer.where.values.includes(properties[layer.where.key])) continue
    const name = properties.name.trim()
    const question = questions.get(name) ?? { name, shapes: [], points: [], states: new Set(), names: new Set([name]), desc: '' }
    const type = feature.geometry.type
    if (type === 'Point' || type === 'MultiPoint') question.points.push(feature)
    else question.shapes.push(feature)
    for (const state of (properties.st || properties.state || '').split('|').filter(Boolean)) question.states.add(state.trim())
    if (!question.desc && typeof properties.desc === 'string') question.desc = properties.desc
    if (typeof properties.alt_name === 'string') {
      for (const alias of properties.alt_name.split(/[;|]/)) if (alias.trim()) question.names.add(alias.trim())
    }
    questions.set(name, question)
  }
  return [...questions.values()].map(({ shapes, points, ...question }) => {
    const feature = collection((shapes.length ? shapes : points).map(({ geometry }) => ({ type: 'Feature', geometry, properties: {} })))
    const box = bbox(feature)
    return { ...question, layerId: layer.id, layerLabel: layer.label, isPoint: !shapes.length, feature, box,
      center: [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2] }
  })
}

export function bbox(feature) {
  const b = [Infinity, Infinity, -Infinity, -Infinity]
  const walk = (c) => {
    if (typeof c[0] === 'number') { b[0] = Math.min(b[0], c[0]); b[1] = Math.min(b[1], c[1]); b[2] = Math.max(b[2], c[0]); b[3] = Math.max(b[3], c[1]) }
    else c.forEach(walk)
  }
  for (const f of feature.features) walk(f.geometry.coordinates)
  return b
}

// The features nearest to this one (by centre), skipping any that share its name: the options aspirants confuse
export function nearest(pool, item, n) {
  const names = new Set([...item.names].map(normalizeName))
  return pool.filter((o) => o !== item && ![...o.names].some((x) => names.has(normalizeName(x))))
    .map((o) => [o, kmBetween(o.center, item.center)]).sort((a, b) => a[1] - b[1]).slice(0, n).map(([o]) => o)
}

export function normalizeName(name) {
  return name.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

export const emptyFeatures = collection([])
export const pinFeature = (coordinates) => collection(coordinates ? [
  { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates } },
] : [])

const deltaLongitude = (a, b) => ((a - b + 540) % 360 + 360) % 360 - 180
const radians = (degrees) => degrees * Math.PI / 180
const kmBetween = ([x, y], [lng, lat]) => {
  const h = Math.sin(radians(y - lat) / 2) ** 2
    + Math.cos(radians(y)) * Math.cos(radians(lat)) * Math.sin(radians(deltaLongitude(x, lng)) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)))
}

function lineDistance(line, pin) {
  let closest = Infinity
  const scale = Math.cos(radians(pin[1]))
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1]
    const [bx, by] = line[i]
    const dx = deltaLongitude(bx, ax)
    const dy = by - ay
    const length = (dx * scale) ** 2 + dy ** 2
    const along = length ? ((deltaLongitude(pin[0], ax) * dx * scale ** 2) + (pin[1] - ay) * dy) / length : 0
    const t = Math.max(0, Math.min(1, along))
    closest = Math.min(closest, kmBetween([ax + t * dx, ay + t * dy], pin))
  }
  return closest
}

function insideRing(ring, [lng, lat]) {
  if (!ring.length) return false
  let inside = false
  // Unwrap adjacent vertices so rings crossing the date line stay narrow.
  const firstX = ring[0][0]
  const x = firstX + deltaLongitude(lng, firstX)
  let previousX = firstX
  for (let i = 1; i < ring.length; i++) {
    const nextX = previousX + deltaLongitude(ring[i][0], ring[i - 1][0])
    const previousY = ring[i - 1][1]
    const nextY = ring[i][1]
    if ((previousY > lat) !== (nextY > lat)
      && x < previousX + (nextX - previousX) * (lat - previousY) / (nextY - previousY)) inside = !inside
    previousX = nextX
  }
  return inside
}

// The part of a feature the camera should centre on. A country's mainland counts, not a territory an ocean away, and
// a shape cut by the date line (Russia, Fiji) stays in one piece; longitudes may then run past 180.
export function focusBox(item) {
  const parts = []
  const add = (line) => {
    let x = line[0][0], area = 0
    const b = [x, line[0][1], x, line[0][1]]
    for (let i = 1; i < line.length; i++) {
      const nx = x + deltaLongitude(line[i][0], line[i - 1][0])
      area += x * line[i][1] - nx * line[i - 1][1]
      x = nx
      b[0] = Math.min(b[0], x); b[2] = Math.max(b[2], x); b[1] = Math.min(b[1], line[i][1]); b[3] = Math.max(b[3], line[i][1])
    }
    parts.push({ b, area: Math.abs(area) / 2 })
  }
  let areas = false
  for (const { geometry: { type, coordinates: c } } of item.feature.features) {
    if (type === 'Polygon') { areas = true; add(c[0]) }
    else if (type === 'MultiPolygon') { areas = true; c.forEach((p) => add(p[0])) }
    else if (type === 'LineString') add(c)
    else if (type === 'MultiLineString') c.forEach(add)
    else return item.box
  }
  if (!parts.length) return item.box
  const main = parts.reduce((m, p) => (areas ? p.area > m.area : p.b[2] - p.b[0] + p.b[3] - p.b[1] > m.b[2] - m.b[0] + m.b[3] - m.b[1]) ? p : m)
  const mid = (main.b[0] + main.b[2]) / 2
  const out = [...main.b]
  for (const { b, area } of parts) {
    const turn = Math.round((mid - (b[0] + b[2]) / 2) / 360) * 360
    const [x0, x1] = [b[0] + turn, b[2] + turn]
    const gap = Math.max(main.b[0] - x1, x0 - main.b[2], main.b[1] - b[3], b[1] - main.b[3])
    if (areas && gap > 4 && area < main.area * 0.25) continue
    out[0] = Math.min(out[0], x0); out[1] = Math.min(out[1], b[1]); out[2] = Math.max(out[2], x1); out[3] = Math.max(out[3], b[3])
  }
  return out
}

function geometryDistance({ type, coordinates }, pin) {
  switch (type) {
    case 'Point': return kmBetween(coordinates, pin)
    case 'MultiPoint': return Math.min(...coordinates.map((point) => kmBetween(point, pin)))
    case 'LineString': return lineDistance(coordinates, pin)
    case 'MultiLineString': return Math.min(...coordinates.map((line) => lineDistance(line, pin)))
    case 'Polygon': {
      const [outer, ...holes] = coordinates
      if (outer && insideRing(outer, pin) && !holes.some((hole) => insideRing(hole, pin))) return 0
      return Math.min(...coordinates.map((ring) => lineDistance(ring, pin)))
    }
    case 'MultiPolygon': return Math.min(...coordinates.map((polygon) => geometryDistance({ type: 'Polygon', coordinates: polygon }, pin)))
    default: return Infinity
  }
}

export function distanceToFeature(feature, pin) {
  return Math.min(...feature.features.map(({ geometry }) => geometryDistance(geometry, pin)))
}

// A drawn river course scored against the real one, in km:
// `off` is how far the drawn path strays from the river, `missed` how much of the river the path leaves out.
export function pathScore(feature, path) {
  if (!path || path.length < 2) return null
  const dense = []
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]]
    for (let k = 0; k < 8; k++) dense.push([a[0] + ((b[0] - a[0]) * k) / 8, a[1] + ((b[1] - a[1]) * k) / 8])
  }
  dense.push(path.at(-1))
  const vertices = []
  for (const { geometry: g } of feature.features) {
    if (g.type === 'LineString') vertices.push(...g.coordinates)
    else if (g.type === 'MultiLineString') g.coordinates.forEach((l) => vertices.push(...l))
  }
  if (!vertices.length) return null
  const step = Math.max(1, Math.floor(vertices.length / 80))
  const samples = vertices.filter((_, i) => i % step === 0)
  const drawn = collection([{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: path } }])
  const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length
  const off = mean(dense.map((p) => distanceToFeature(feature, p)))
  const missed = mean(samples.map((p) => distanceToFeature(drawn, p)))
  return { off, missed, km: (off + missed) / 2 }
}
export const pathFeature = (path) => collection(path && path.length ? [
  ...(path.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: path } }] : []),
  ...path.map((c) => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: c } })),
] : [])
