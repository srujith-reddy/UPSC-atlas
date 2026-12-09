const collection = (features) => ({ type: 'FeatureCollection', features })

export async function loadFeatures(layer, signal) {
  const files = [...new Set(['poly', 'line', 'pts', 'label_only'].map((key) => layer[key]).filter(Boolean))]
  const sources = await Promise.all(files.map(async (file) => {
    const response = await fetch('/data/' + file, { signal })
    if (!response.ok) throw new Error('Map features could not be loaded.')
    return (await response.json()).features
  }))
  const questions = new Map()
  for (const feature of sources.flat()) {
    const properties = feature.properties
    if (!properties?.name || !feature.geometry?.coordinates?.length) continue
    if (layer.where && !layer.where.values.includes(properties[layer.where.key])) continue
    const name = properties.name.trim()
    const question = questions.get(name) ?? { name, shapes: [], points: [], states: new Set(), names: new Set([name]) }
    const type = feature.geometry.type
    if (type === 'Point') question.points.push(feature)
    else question.shapes.push(feature)
    for (const state of (properties.st || properties.state || '').split('|').filter(Boolean)) question.states.add(state.trim())
    if (typeof properties.alt_name === 'string') {
      for (const alias of properties.alt_name.split(/[;|]/)) question.names.add(alias.trim())
    }
    questions.set(name, question)
  }
  return [...questions.values()].map(({ shapes, points, ...question }) => ({
    ...question,
    feature: collection((shapes.length ? shapes : points).map(({ geometry }) => ({ type: 'Feature', geometry, properties: {} }))),
  }))
}

export function shuffle(values) {
  const shuffled = [...values]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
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
