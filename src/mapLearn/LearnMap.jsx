import { useEffect, useRef, useState } from 'react'
import maplibregl from 'maplibre-gl'
import { FONT } from '../maps/config.js'
import { baseStyle } from '../maps/mapLayers.js'
import { emptyFeatures } from '../maps/mapGameData.js'
import { placeAt } from './places.js'
import Spinner from '../Spinner.jsx'

const isArea = ['in', ['geometry-type'], ['literal', ['Polygon', 'MultiPolygon']]]
const notPoint = ['!', ['in', ['geometry-type'], ['literal', ['Point', 'MultiPoint']]]]
const COLORS = {
  dark: { on: '#34d399', soft: '#7dd3fc', dot: '#e2e8f0', wrong: '#f87171', text: '#f8fafc', halo: '#05070a', base: '#8492a8', also: ['#a5b4fc', '#fbbf24', '#22d3ee', '#a3e635'] },
  light: { on: '#047857', soft: '#0369a1', dot: '#334155', wrong: '#dc2626', text: '#0f172a', halo: '#ffffff', base: '#7b8494', also: ['#4f46e5', '#b45309', '#0e7490', '#4d7c0f'] },
}

// a shape cut at the 180° line would show the cut as a border
const seam = (g) => /Polygon/.test(g.type) && (g.type === 'Polygon' ? g.coordinates : g.coordinates.flat()).some((r) => r.filter((c) => Math.abs(Math.abs(c[0]) - 180) < 1e-6).length > 1)

const PAD = { top: 20, bottom: 24, left: 44, right: 44 } // room for the names of places at the edge

// marks: [{ p, s: 'on' | 'soft' | 'dot' | 'wrong', text }] says how each place is drawn; text is its name when it may be seen
export default function LearnMap({ region, lesson, shapes, marks, theme, names, helps, help, onHelp, want, onTap, onFail }) {
  const el = useRef(null), mref = useRef(null), cb = useRef({}), framed = useRef(null)
  const [ready, setReady] = useState(false)
  const [moved, setMoved] = useState(false)
  cb.current = { onTap, shapes, want, pool: marks.map((m) => m.p) }

  const frame = (ms) => {
    const [w, s, e, n] = lesson.view
    mref.current.fitBounds([[w, s], [e, n]], { padding: PAD, duration: ms })
    setMoved(false)
  }

  useEffect(() => {
    const c = COLORS[theme]
    const style = baseStyle(region)
    style.layers = style.layers.filter((l) => l.type !== 'hillshade' && l.id !== 'neighbour-labels')
    delete style.sources.dem
    const [w, s, e, n] = lesson.view
    let map
    try {
      map = new maplibregl.Map({ container: el.current, style, bounds: [[w, s], [e, n]], fitBoundsOptions: { padding: PAD }, minZoom: -1, maxZoom: 9,
        dragRotate: false, pitchWithRotate: false, attributionControl: false, renderWorldCopies: true })
    } catch { onFail(); return }
    mref.current = map
    framed.current = lesson.path
    map.touchZoomRotate.disableRotation()
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
    const ro = new ResizeObserver(() => map.resize())
    ro.observe(el.current)
    map.on('dragstart', () => setMoved(true))
    map.on('zoomstart', (ev) => { if (ev.originalEvent) setMoved(true) })
    map.on('click', (ev) => {
      const now = cb.current
      if (!now.onTap) return
      const kmPerPx = (78.27 * Math.cos((ev.lngLat.lat * Math.PI) / 180)) / 2 ** map.getZoom()
      now.onTap(placeAt(now.pool, now.shapes, ev.lngLat.toArray(), kmPerPx, now.want))
    })
    map.once('load', () => {
      const kind = ['match', ['get', 'kind'], 'range', c.also[1], 'sea', c.also[2], 'park', c.also[3], c.also[0]]
      for (const id of ['l-shapes', 'l-dots', 'l-also', 'l-also-at']) map.addSource(id, { type: 'geojson', data: emptyFeatures })
      const by = (on, soft, wrong, dot) => ['match', ['get', 's'], 'on', on, 'soft', soft, 'wrong', wrong, dot]
      const tone = by(c.on, c.soft, c.wrong, c.dot)
      map.addLayer({ id: 'l-base-names', type: 'symbol', source: region === 'india' ? 'stateLabels' : 'countryLabels',
        ...(region === 'india' ? {} : { filter: ['>=', ['coalesce', ['get', 'area_km2'], 0], 5000] }), // small islands would only crowd it
        layout: { 'text-field': ['get', 'name'], 'text-font': FONT.medium, 'text-size': 10.5, 'text-max-width': 7, 'text-padding': 6, 'symbol-sort-key': ['-', 0, ['coalesce', ['get', 'area_km2'], 0]] },
        paint: { 'text-color': c.base, 'text-halo-color': c.halo, 'text-halo-width': 1 } })
      map.addLayer({ id: 'l-also-fill', type: 'fill', source: 'l-also', filter: isArea, paint: { 'fill-color': kind, 'fill-opacity': ['case', ['has', 'on'], 0.26, 0.1] } })
      map.addLayer({ id: 'l-also', type: 'line', source: 'l-also', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': kind, 'line-width': ['case', isArea, ['case', ['has', 'on'], 1.6, 0.8], ['case', ['has', 'on'], 4.5, 2.5]], 'line-opacity': ['case', ['has', 'seam'], 0, ['has', 'on'], 1, 0.6] } })
      map.addLayer({ id: 'l-fill', type: 'fill', source: 'l-shapes', filter: isArea, paint: { 'fill-color': tone, 'fill-opacity': by(0.42, 0.16, 0.34, 0.1) } })
      map.addLayer({ id: 'l-line', type: 'line', source: 'l-shapes', filter: notPoint, layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': tone, 'line-width': ['case', isArea, by(1.8, 0.8, 1.6, 0.6), by(4.5, 2.2, 4, 2)], 'line-opacity': ['case', ['has', 'seam'], 0, by(1, 0.85, 1, 0.6)] } })
      map.addLayer({ id: 'l-dots', type: 'circle', source: 'l-dots', layout: { 'circle-sort-key': by(3, 1, 2, 0) },
        paint: { 'circle-radius': by(8, 5, 7, 6), 'circle-color': tone, 'circle-stroke-color': c.halo, 'circle-stroke-width': 2 } })
      map.addLayer({ id: 'l-names', type: 'symbol', source: 'l-dots', filter: ['!', ['has', 'side']],
        layout: { 'text-field': ['get', 'text'], 'text-font': FONT.semibold, 'text-size': by(15, 12.5, 14, 12.5), 'text-max-width': 9, 'text-variable-anchor': ['top', 'bottom', 'left', 'right', 'top-left', 'top-right', 'bottom-left', 'bottom-right'],
          'text-radial-offset': 0.85, 'text-justify': 'auto', 'text-padding': 1, 'symbol-sort-key': by(0, 2, 1, 3) },
        paint: { 'text-color': c.text, 'text-halo-color': c.halo, 'text-halo-width': 1.8 } })
      map.addLayer({ id: 'l-also-names', type: 'symbol', source: 'l-also-at', layout: { 'text-field': ['get', 'name'], 'text-font': FONT.mediumItalic, 'text-size': ['case', ['has', 'on'], 13.5, 12], 'text-max-width': 7, 'symbol-sort-key': ['case', ['has', 'on'], 0, 1],
        'text-variable-anchor': ['center', 'bottom', 'top', 'left', 'right'], 'text-radial-offset': 0.5, 'text-padding': 2 }, paint: { 'text-color': kind, 'text-halo-color': c.halo, 'text-halo-width': 1.5 } }, 'l-names')
      // names that would meet keep a side of their own
      map.addLayer({ id: 'l-names-side', type: 'symbol', source: 'l-dots', filter: ['has', 'side'],
        layout: { 'text-field': ['get', 'text'], 'text-font': FONT.semibold, 'text-size': by(15, 12.5, 14, 12.5), 'text-anchor': ['get', 'side'], 'text-offset': ['match', ['get', 'side'], 'left', ['literal', [0.8, 0]], ['literal', [-0.8, 0]]], 'text-allow-overlap': true },
        paint: { 'text-color': c.text, 'text-halo-color': c.halo, 'text-halo-width': 1.8 } })
      if (import.meta.env.DEV) el.current.map = map // for the checks
      setReady(true)
    })
    return () => { ro.disconnect(); map.remove(); mref.current = null; setReady(false) }
  }, [region, theme]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const map = mref.current
    if (!ready || !map) return
    const feats = (f) => marks.flatMap(f)
    map.getSource('l-shapes').setData({ type: 'FeatureCollection', features: feats(({ p, s }) => (shapes.get(p.key).isPoint ? [] : shapes.get(p.key).feature.features.map((x) => ({ type: 'Feature', properties: seam(x.geometry) ? { s, seam: 1 } : { s }, geometry: x.geometry })))) })
    map.getSource('l-dots').setData({ type: 'FeatureCollection', features: feats(({ p, s, text }) => [{ type: 'Feature', properties: { s, text: text || '', ...(p.side && { side: p.side }) }, geometry: { type: 'Point', coordinates: shapes.get(p.key).dot } }]) })
    const also = (helps?.show && shapes.get(`also:${lesson.path}`)) || []
    const about = (a) => ({ kind: a.kind, name: a.name, ...(helps.on?.includes(a.key) && { on: 1 }) })
    map.getSource('l-also').setData({ type: 'FeatureCollection', features: also.flatMap((a) => a.feature.features.map((x) => ({ type: 'Feature', properties: { ...about(a), ...(seam(x.geometry) && { seam: 1 }) }, geometry: x.geometry }))) })
    map.getSource('l-also-at').setData({ type: 'FeatureCollection', features: also.filter((a) => a.label).map((a) => ({ type: 'Feature', properties: about(a), geometry: { type: 'Point', coordinates: a.label } })) })
    map.setLayoutProperty('l-also-names', 'visibility', helps?.hide ? 'none' : 'visible')
    map.setLayoutProperty('l-base-names', 'visibility', names ? 'visible' : 'none')
    if (framed.current !== lesson.path) { framed.current = lesson.path; frame(700) }
  }, [ready, marks, lesson, names, helps, shapes]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`ml-map${onTap ? ' is-asking' : ''}`}>
      <div ref={el} className="ml-canvas" aria-label="Map" />
      {!ready && <div className="ml-wait"><Spinner /> Loading map…</div>}
      {help && ready && <label className="ml-help"><input type="checkbox" checked={!!helps.show} onChange={(e) => onHelp(e.target.checked)} />Show {help}</label>}
      {moved && ready && <button type="button" className="ml-back" onClick={() => frame(500)}>Whole map</button>}
    </div>
  )
}
