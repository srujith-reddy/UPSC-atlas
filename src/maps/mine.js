import { useMemo } from 'react'
import { putHidden, useNotes } from '../notes/store.js'
import { matchFeatures } from '../CommandBar.jsx'

// The user's own places and descriptions on the Atlas maps. They are hidden records among the notes pages, so they are
// kept in this browser, and in the account once signed in (notes/store.js, notes/sync.js), with no table of their own.
//   place, id 'mp' + random:            { map: 'place', name, lat, lon, text, u }      shown on both maps
//   description of a place on the map, id 'mx' + a hash of the place, so that two devices meet on one record:
//                                       { map: 'note', r: region, layer, key, name, text, u }

export const NAME_MAX = 80
export const TEXT_MAX = 4000
export const placeKey = (p) => `${p.id ?? ''}::${p.name}`

function hash(s) {
  let a = 0x811c9dc5, b = 0x1b873593
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 2246822519) + i }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36)
}
export const noteId = (region, layer, p) => `mx${hash(`${region}|${layer}|${placeKey(p)}`)}`

export function useMine() {
  const { pages } = useNotes()
  return useMemo(() => {
    const live = Object.entries(pages).filter(([, r]) => r.map && !r.del).map(([id, r]) => ({ id, ...r }))
    const byName = (a, b) => a.name.localeCompare(b.name)
    return {
      places: live.filter((r) => r.map === 'place' && Number.isFinite(r.lat) && Number.isFinite(r.lon)).sort(byName),
      notes: live.filter((r) => r.map === 'note').sort(byName),
    }
  }, [pages])
}

export function savePlace(id, { name, text, lat, lon }) {
  const key = id || `mp${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
  putHidden(key, { map: 'place', name: name.trim().slice(0, NAME_MAX), text: text.trim().slice(0, TEXT_MAX), lat: +lat.toFixed(5), lon: +lon.toFixed(5) })
  return key
}
export function saveNote(region, layer, p, text) {
  const t = text.trim().slice(0, TEXT_MAX)
  putHidden(noteId(region, layer, p), t ? { map: 'note', r: region, layer, key: placeKey(p), name: p.name, text: t } : null)
}
export const removeMine = (id) => putHidden(id, null)

// ------------------------------------------------------------------ latitude and longitude as people write them

// "28.61", "28.61 N", "-33.9", "28°36'50\"N", "28 36 50 N" -> degrees, or null. axis: 'lat' | 'lon'
export function parseDegrees(input, axis) {
  const s = String(input).trim().replace(/[−–]/g, '-')
  const side = s.match(/[NSEW]/gi) || []
  if (side.length > 1 || (side[0] && !(axis === 'lat' ? /[NS]/i : /[EW]/i).test(side[0]))) return null
  const bare = s.replace(/[NSEW]/gi, ' ').trim()
  if (!/^-?\d+(\.\d+)?([\s°º'′’"″”:]+\d+(\.\d+)?){0,2}[\s°º'′’"″”]*$/.test(bare)) return null
  const [d, m = 0, sec = 0] = bare.match(/\d+(\.\d+)?/g).map(Number)
  if (m >= 60 || sec >= 60) return null
  const v = (d + m / 60 + sec / 3600) * (bare.startsWith('-') || /[SW]/i.test(side[0] || '') ? -1 : 1)
  return Math.abs(v) <= (axis === 'lat' ? 90 : 180) ? v : null
}
// both in one go, as copied from a map: "28.6139, 77.2090" or "28°36'N 77°12'E" -> [lat text, lon text] or null
export function splitPair(input) {
  const s = String(input).trim()
  const m = s.match(/^(.+?)\s*[,;]\s*(.+)$/) || s.match(/^(.+?[NS])\s+(.+[EW])$/i) || s.match(/^(-?\d+\.\d+)\s+(-?\d+\.\d+)$/)
  return m && parseDegrees(m[1], 'lat') !== null && parseDegrees(m[2], 'lon') !== null ? [m[1].trim(), m[2].trim()] : null
}
export const fmtLat = (v) => `${Math.abs(v).toFixed(4)}° ${v < 0 ? 'S' : 'N'}`
export const fmtLon = (v) => `${Math.abs(v).toFixed(4)}° ${v < 0 ? 'W' : 'E'}`

// ------------------------------------------------------------------ is it on the map already?

const RAD = Math.PI / 180
export function km(lat1, lon1, lat2, lon2) {
  const a = Math.sin(((lat2 - lat1) * RAD) / 2) ** 2 + Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(((lon2 - lon1) * RAD) / 2) ** 2
  return 12742 * Math.asin(Math.min(1, Math.sqrt(a)))
}
// shortest way from the point to a line, measured on a flat map around the point (good enough for a few km)
function lineKm(geom, lat, lon) {
  const kx = 111.32 * Math.cos(lat * RAD), ky = 110.57
  let best = Infinity
  for (const line of geom.type === 'LineString' ? [geom.coordinates] : geom.coordinates) {
    for (let i = 1; i < line.length; i++) {
      const ax = (line[i - 1][0] - lon) * kx, ay = (line[i - 1][1] - lat) * ky
      const dx = (line[i][0] - lon) * kx - ax, dy = (line[i][1] - lat) * ky - ay
      const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)))
      best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy))
    }
  }
  return best
}
function inside(geom, lat, lon) {
  return (geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates).some((rings) => {
    let odd = false
    for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      if ((r[i][1] > lat) !== (r[j][1] > lat) && lon < ((r[j][0] - r[i][0]) * (lat - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) odd = !odd
    }
    return odd
  })
}

// Places that may be the one being added: same or similar name, or at the same spot. index: the map's search index
export function lookAlikes(index, places, { name, pin, region, skip }) {
  const found = new Map()
  const add = (key, x) => { if (!found.has(key)) found.set(key, x) }
  const near = region === 'india' ? 8 : 40
  const mine = places.filter((p) => p.id !== skip)
  const where = (d) => (d < 1 ? 'same spot' : `${Math.round(d)} km away`)
  const within = (r) => pin && r.area && inside(r.area, pin.lat, pin.lon)
  const INSIDE = 'your point is inside it'
  // the distance to a park or a lake would be to its middle, so it is left out
  const note = (r) => (!pin ? '' : within(r) ? INSIDE : r.pt && !r.area ? where(km(pin.lat, pin.lon, r.pt[1], r.pt[0])) : '')

  const q = name.trim().toLowerCase().replace(/\s+/g, ' ')
  if (q.length >= 3) {
    const own = mine.filter((p) => p.name.toLowerCase() === q)
    for (const p of own) add(p.id, { mine: p, note: 'You added this' })
    let hits = matchFeatures(index, q)
    if (hits.length > 8) hits = hits.filter((r) => r.props.name.toLowerCase() === q)
    // "Kanha National Park gate" also finds Kanha National Park
    if (!hits.length) hits = index.filter((r) => r.props.name.length > 4 && ` ${q} `.includes(` ${r.props.name.toLowerCase()} `))
    for (const r of hits.slice(0, 3)) add(`${r.layer}${placeKey(r.props)}`, { row: r, note: note(r) })
  }
  if (pin) {
    const close = []
    for (const p of mine) { const d = km(pin.lat, pin.lon, p.lat, p.lon); if (d < near / 4) close.push([d, p.id, { mine: p, note: `You added this, ${where(d)}` }]) }
    const pad = near / 80
    for (const r of index) {
      const [x0, y0, x1, y1] = r.bbox
      if (pin.lon < x0 - pad || pin.lon > x1 + pad || pin.lat < y0 - pad || pin.lat > y1 + pad) continue
      const key = `${r.layer}${placeKey(r.props)}`
      if (/species/i.test(r.layer)) continue // an animal is not a place
      if (x1 - x0 < 2 && y1 - y0 < 2 && within(r)) { close.push([0.5, key, { row: r, note: INSIDE }]); continue }
      const d = r.pt ? km(pin.lat, pin.lon, r.pt[1], r.pt[0]) : r.path ? lineKm(r.path, pin.lat, pin.lon) : Infinity
      if (d <= (r.path ? near / 4 : near)) close.push([d, key, { row: r, note: r.area ? '' : where(d) }])
    }
    for (const [, key, x] of close.sort((a, b) => a[0] - b[0])) add(key, x)
  }
  return [...found.values()].slice(0, 4)
}
