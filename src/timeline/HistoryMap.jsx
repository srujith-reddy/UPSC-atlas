import { useEffect, useMemo, useRef, useState } from 'react'
import maplibregl from 'maplibre-gl'
import { FONT, GLYPHS } from '../maps/config.js'
import { TRACKS } from './data/index.js'
import { REGIONS } from './data/regions.js'
import { fmtYear } from './scale.js'
import { riversFor } from './rivers.js'
import { useTheme } from '../theme.js'
import { tr } from './lang.js'
import Spinner from '../Spinner.jsx'

const EMPTY = { type: 'FeatureCollection', features: [] }
const KIND_COLOR = { capital: '#fde047', battle: '#f87171', site: '#93c5fd', city: '#e5e7eb', port: '#67e8f9', temple: '#fbbf24' }
const KIND_COLOR_LIGHT = { capital: '#ca8a04', battle: '#dc2626', site: '#2563eb', city: '#475467', port: '#0891b2', temple: '#d97706' }
// base-map colours for each site theme
const MAP_TONES = {
  dark: { bg: '#070b12', land: '#121821', border: '#1a2330', other: '#94a3b8', otherLine: '#64748b', river: '#3b82d6', riverLabel: '#7fb3ef',
    halo: '#05070a', own: '#f8fafc', otherLabel: '#94a3b8', place: '#e5e7eb', kind: KIND_COLOR },
  light: { bg: '#dce8f2', land: '#fbfaf7', border: '#c9c6bf', other: '#64748b', otherLine: '#94a3b8', river: '#2563eb', riverLabel: '#1d4ed8',
    halo: '#ffffff', own: '#101828', otherLabel: '#667085', place: '#1f2937', kind: KIND_COLOR_LIGHT },
}
// one colour per kingdom when a page has several (Indo-Greeks, Shakas, Parthians, Kushanas…)
const PALETTE = ['#f59e0b', '#22d3ee', '#c084fc', '#f472b6', '#4ade80', '#fb7185', '#60a5fa', '#facc15']

let shapesP = null
const loadShapes = () => (shapesP ||= Promise.all(['/data/history/regions.geojson', '/data/history/region_labels.geojson'].map((u) => fetch(u).then((r) => r.json()))))

const mid = (v) => (v.from + v.to) / 2
// the version of a row's outline for a year; with no year, its peak (or the latest)
function pick(versions, year) {
  if (year == null) { const p = versions.findIndex((v) => v.peak); return p >= 0 ? p : versions.length - 1 }
  const i = versions.findIndex((v) => year >= v.from && year <= v.to)
  if (i >= 0) return i
  let best = 0
  versions.forEach((v, k) => { if (Math.abs(mid(v) - year) < Math.abs(mid(versions[best]) - year)) best = k })
  return best
}

// what the map shows for a page: its own kingdom(s) in colour, the others ruling at the same time in grey.
// focus = one row of a page that covers several kingdoms (Indo-Greeks, Shakas…); null shows them all together.
export function mapPlan(entry, part, focus = null) {
  const rows = TRACKS.filter((t) => t.entry === entry.id && !t.ext && REGIONS[t.id])
  let own = rows
  let year = null
  if (part) {
    const sub = rows.filter((t) => t.part === part.id)
    if (sub.length) own = sub
    else if (rows.length > 1) own = rows.filter((t) => part.start <= t.end && part.end >= t.start)
    year = (part.start + (part.end ?? part.start)) / 2
  } else if (focus) own = rows.filter((t) => t.id === focus)
  const together = own.length > 1 && !part // several kingdoms of different times shown at once
  const picks = own.map((t) => {
    const vi = pick(REGIONS[t.id], together ? null : year)
    return { t, vi, v: REGIONS[t.id][vi] }
  })
  let ref = year
  if (ref == null && picks.length && !together) ref = Math.min(Math.max(mid(picks[0].v), entry.start), entry.end)
  const ownIds = new Set(own.map((t) => t.id))
  const others = ref == null ? [] : TRACKS.filter((t) => !t.ext && !ownIds.has(t.id) && REGIONS[t.id] && t.start <= ref && t.end >= ref)
    .map((t) => ({ t, vi: REGIONS[t.id].findIndex((v) => ref >= v.from && ref <= v.to) }))
    .filter((o) => o.vi >= 0)
  // colours: stable per kingdom across the views of a page, one per ruled shape
  const order = rows.flatMap((t) => REGIONS[t.id].flatMap((v, vi) => v.shapes.map((sh, si) => (sh[2] ? null : `${t.id}|${vi}|${si}`)).filter(Boolean)))
  const legend = []
  for (const { t, vi, v } of picks) v.shapes.forEach(([n, , tone], si) => {
    if (tone === 'muted') return
    legend.push({ k: t.id, vi, si, n, tone: tone || 'own' })
  })
  const many = rows.length > 1 || legend.filter((l) => l.tone === 'own').length > 1
  let last = null
  for (const l of legend) {
    if (!many) { l.color = null; continue }
    if (l.tone === 'own') last = PALETTE[Math.max(order.indexOf(`${l.k}|${l.vi}|${l.si}`), 0) % PALETTE.length]
    l.color = last || PALETTE[0]
  }
  return { picks, others, ref, legend, rows }
}

function bbox(features) {
  let x0 = 180, y0 = 90, x1 = -180, y1 = -90
  const walk = (c) => (typeof c[0] === 'number' ? (x0 = Math.min(x0, c[0]), x1 = Math.max(x1, c[0]), y0 = Math.min(y0, c[1]), y1 = Math.max(y1, c[1])) : c.forEach(walk))
  features.forEach((f) => walk(f.geometry.coordinates))
  return x0 <= x1 ? [[x0, y0], [x1, y1]] : null
}

// Map of the selected period: the kingdoms and their neighbours, key places, and any invasion route.
export default function HistoryMap({ entry, part, map: spec, color, route, routeColor }) {
  const el = useRef(null)
  const mref = useRef(null)
  const [theme] = useTheme()
  const T = MAP_TONES[theme]
  const [ready, setReady] = useState(false)
  const [shapes, setShapes] = useState(null)
  const [focus, setFocus] = useState(null)
  useEffect(() => setFocus(null), [entry.id, part?.id])
  const plan = useMemo(() => mapPlan(entry, part, focus), [entry, part, focus])
  const rivers = useMemo(() => riversFor(entry, part, spec), [entry, part, spec])

  useEffect(() => { loadShapes().then(setShapes).catch(() => setShapes([EMPTY, EMPTY])) }, [])

  useEffect(() => {
    const m = new maplibregl.Map({
      container: el.current,
      style: {
        version: 8, glyphs: GLYPHS,
        sources: {
          countries: { type: 'geojson', data: '/data/world/countries.geojson' },
          rivers: { type: 'geojson', data: '/data/india/rivers.geojson' },
          others: { type: 'geojson', data: EMPTY },
          own: { type: 'geojson', data: EMPTY },
          labels: { type: 'geojson', data: EMPTY },
          extent: { type: 'geojson', data: EMPTY },
          places: { type: 'geojson', data: EMPTY },
          route: { type: 'geojson', data: EMPTY },
        },
        layers: [
          { id: 'bg', type: 'background', paint: { 'background-color': T.bg } },
          { id: 'land', type: 'fill', source: 'countries', paint: { 'fill-color': T.land } },
          { id: 'borders', type: 'line', source: 'countries', paint: { 'line-color': T.border, 'line-width': 0.5 } },
          // other kingdoms of the same time
          { id: 'others-fill', type: 'fill', source: 'others', paint: { 'fill-color': T.other, 'fill-opacity': 0.07 } },
          { id: 'others-line', type: 'line', source: 'others', paint: { 'line-color': T.otherLine, 'line-width': 0.9, 'line-opacity': 0.8 } },
          // this page's kingdom(s)
          { id: 'own-fill', type: 'fill', source: 'own', paint: { 'fill-color': ['get', 'c'], 'fill-opacity': ['match', ['get', 'tone'], 'sphere', 0.1, 0.3] } },
          { id: 'own-line', type: 'line', source: 'own', filter: ['!=', ['get', 'tone'], 'sphere'], paint: { 'line-color': ['get', 'c'], 'line-width': 1.8 } },
          { id: 'own-sphere', type: 'line', source: 'own', filter: ['==', ['get', 'tone'], 'sphere'], paint: { 'line-color': ['get', 'c'], 'line-width': 1.4, 'line-dasharray': [2, 2] } },
          { id: 'extent-fill', type: 'fill', source: 'extent', paint: { 'fill-color': ['get', 'c'], 'fill-opacity': 0.22 } },
          { id: 'extent-line', type: 'line', source: 'extent', paint: { 'line-color': ['get', 'c'], 'line-width': 1.6, 'line-dasharray': [2, 1.5] } },
          // rivers: none until the page says which ones it needs (see rivers.js)
          { id: 'rivers', type: 'line', source: 'rivers', filter: ['in', ['get', 'name'], ['literal', []]],
            paint: { 'line-color': T.river, 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 1.1, 7, 2.2], 'line-opacity': 0.95 } },
          { id: 'river-labels', type: 'symbol', source: 'rivers', filter: ['in', ['get', 'name'], ['literal', []]],
            layout: { 'symbol-placement': 'line', 'text-field': ['get', 'name'], 'text-font': FONT.medium, 'text-size': 10.5, 'symbol-spacing': 260, 'text-letter-spacing': 0.04 },
            paint: { 'text-color': T.riverLabel, 'text-halo-color': T.halo, 'text-halo-width': 1.4 } },
          { id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' },
            paint: { 'line-color': ['get', 'c'], 'line-width': 2.6, 'line-dasharray': [1.2, 1.2] } },
          { id: 'region-labels', type: 'symbol', source: 'labels',
            layout: { 'text-field': ['get', 'n'], 'text-font': FONT.medium, 'text-size': ['match', ['get', 'role'], 'own', 12, 10],
              'text-max-width': 9, 'text-padding': 2, 'symbol-sort-key': ['match', ['get', 'role'], 'own', 0, 1], 'text-letter-spacing': 0.02 },
            paint: { 'text-color': ['get', 'c'], 'text-halo-color': T.halo, 'text-halo-width': 1.6 } },
          { id: 'places', type: 'circle', source: 'places',
            paint: { 'circle-radius': ['case', ['==', ['get', 'kind'], 'capital'], 5, 4], 'circle-color': ['get', 'c'],
              'circle-stroke-color': T.halo, 'circle-stroke-width': 1.5 } },
          { id: 'place-labels', type: 'symbol', source: 'places',
            layout: { 'text-field': ['get', 'name'], 'text-font': FONT.medium, 'text-size': 11, 'text-anchor': 'top',
              'text-offset': [0, 0.6], 'text-max-width': 8, 'text-padding': 1 },
            paint: { 'text-color': T.place, 'text-halo-color': T.halo, 'text-halo-width': 1.3 } },
        ],
      },
      center: [80, 22], zoom: 3.2, attributionControl: false, dragRotate: false, pitchWithRotate: false,
    })
    m.touchZoomRotate.disableRotation()
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
    setReady(false)
    m.on('load', () => setReady(true))
    const ro = new ResizeObserver(() => m.resize())
    ro.observe(el.current)
    mref.current = m
    return () => { ro.disconnect(); m.remove() }
  }, [theme]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const m = mref.current
    // a map that is still loading has no sources yet (after a remount or a hot reload): wait for its load event
    if (!m || !ready || !shapes || !m.getSource('own')) return
    const [polys, lbls] = shapes
    const s = spec || {}
    const key = (f) => `${f.properties.k}|${f.properties.v}|${f.properties.s}`
    const ownColor = new Map(plan.legend.map((l) => [`${l.k}|${l.vi}|${l.si}`, l.color || color]))
    const ownKeys = new Set(plan.picks.flatMap(({ t, vi, v }) => v.shapes.map((sh, si) => [`${t.id}|${vi}|${si}`, sh[2]]).filter(([, tone]) => tone !== 'muted').map(([k]) => k)))
    const mutedKeys = new Set(plan.picks.flatMap(({ t, vi, v }) => v.shapes.map((sh, si) => [`${t.id}|${vi}|${si}`, sh[2]]).filter(([, tone]) => tone === 'muted').map(([k]) => k)))
    const otherKeys = new Set(plan.others.flatMap(({ t, vi }) => REGIONS[t.id][vi].shapes.map((sh, si) => (sh[2] === 'muted' ? null : `${t.id}|${vi}|${si}`)).filter(Boolean)))
    const own = polys.features.filter((f) => ownKeys.has(key(f))).map((f) => ({ ...f, properties: { ...f.properties, c: ownColor.get(key(f)) } }))
    const others = polys.features.filter((f) => mutedKeys.has(key(f)) || otherKeys.has(key(f)))
    const labels = lbls.features
      .filter((f) => ownKeys.has(key(f)) || mutedKeys.has(key(f)) || otherKeys.has(key(f)))
      .map((f) => {
        const mine = ownKeys.has(key(f))
        const short = f.properties.n.replace(/\s*\(.*?\)\s*/g, ' ').trim()
        return { ...f, properties: { n: mine ? f.properties.n : short, role: mine ? 'own' : 'other', c: mine ? T.own : T.otherLabel } }
      })
    m.getSource('own').setData({ type: 'FeatureCollection', features: own })
    m.getSource('others').setData({ type: 'FeatureCollection', features: others })
    m.getSource('labels').setData({ type: 'FeatureCollection', features: labels })
    // no outline for this page (themes, movements): fall back to the page's own extent, if any
    const ext = !own.length && s.extent ? (Array.isArray(s.extent[0][0]) ? s.extent : [s.extent]) : []
    m.getSource('extent').setData({ type: 'FeatureCollection', features: ext.map((ring) => ({
      type: 'Feature', properties: { c: color }, geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]]] } })) })
    m.getSource('places').setData({ type: 'FeatureCollection', features: (s.places || []).map(([name, lon, lat, kind = 'city']) => ({
      type: 'Feature', properties: { name, kind, c: T.kind[kind] || T.place }, geometry: { type: 'Point', coordinates: [lon, lat] } })) })
    // only the rivers this page needs
    const rv = ['in', ['get', 'name'], ['literal', rivers]]
    m.setFilter('rivers', rv)
    m.setFilter('river-labels', rv)
    m.getSource('route').setData({ type: 'FeatureCollection', features: route ? [{
      type: 'Feature', properties: { c: routeColor || '#f87171' }, geometry: { type: 'LineString', coordinates: route } }] : [] })
    // frame the kingdom, its places and any route
    const frame = [...own.filter((f) => f.properties.tone !== 'sphere'),
      ...ext.map((ring) => ({ geometry: { coordinates: ring } })),
      ...(s.places || []).map((p) => ({ geometry: { coordinates: [p[1], p[2]] } })),
      ...(route ? [{ geometry: { coordinates: route } }] : [])]
    const b = bbox(frame)
    if (s.center) m.flyTo({ center: s.center, zoom: s.zoom ?? 3.6, duration: 900 })
    else if (b) m.fitBounds(b, { padding: 34, maxZoom: 6.2, duration: 900 })
    else m.flyTo({ center: [80, 22], zoom: 3.2, duration: 900 })
  }, [plan, spec, color, route, routeColor, ready, shapes, rivers])

  return (
    <div className="hmap">
      <div ref={el} className="hmap__map" />
      {(!ready || !shapes) && <div className="hmap__loading" role="status"><Spinner size={16} /> {tr('Loading map…')}</div>}
      {!part && plan.rows.length > 1 && (
        <div className="hmap__pick" role="tablist" aria-label={tr('Kingdom shown on the map')}>
          <button className={!focus ? 'is-on' : ''} onClick={() => setFocus(null)}>{tr('All')}</button>
          {plan.rows.map((t) => <button key={t.id} className={focus === t.id ? 'is-on' : ''} onClick={() => setFocus(t.id)}>{tr(t.short || t.name)}</button>)}
        </div>
      )}
      <div className="hmap__legend">
        {plan.legend.length > 0 ? plan.legend.map((l) => (
          <span key={`${l.k}${l.vi}${l.si}`} className={l.tone === 'sphere' ? 'is-sphere' : ''}><i style={{ background: l.color || color, '--c': l.color || color }} />{l.n}</span>
        )) : <span><i style={{ background: color, opacity: 0.6 }} />{tr('Approx. extent')}</span>}
        {plan.others.length > 0 && <span className="is-other"><i />{tr('Other kingdoms, c. {year}', { year: fmtYear(Math.round(plan.ref)) })}</span>}
        {rivers.length > 0 && <span className="is-river"><i />{rivers.length === 1 ? tr('{name} river', { name: rivers[0] }) : tr('Rivers: {names}', { names: rivers.join(', ') })}</span>}
        <span className="hmap__kinds">
          <em><i style={{ background: KIND_COLOR.capital }} />{tr('Capital')}</em>
          <em><i style={{ background: KIND_COLOR.battle }} />{tr('Battle')}</em>
          <em><i style={{ background: KIND_COLOR.site }} />{tr('Site')}</em>
        </span>
      </div>
    </div>
  )
}
