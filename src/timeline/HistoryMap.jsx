import { useEffect, useRef, useState } from 'react'
import maplibregl from 'maplibre-gl'
import { FONT, GLYPHS } from '../maps/config.js'

const EMPTY = { type: 'FeatureCollection', features: [] }
const KIND_COLOR = { capital: '#fde047', battle: '#f87171', site: '#93c5fd', city: '#e5e7eb', port: '#67e8f9', temple: '#fbbf24' }

// Map of the selected period: approximate extent, key places, and any invasion route.
export default function HistoryMap({ map: spec, color, route, routeColor }) {
  const el = useRef(null)
  const mref = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const m = new maplibregl.Map({
      container: el.current,
      style: {
        version: 8, glyphs: GLYPHS,
        sources: {
          countries: { type: 'geojson', data: '/data/world/countries.geojson' },
          rivers: { type: 'geojson', data: '/data/india/rivers.geojson' },
          extent: { type: 'geojson', data: EMPTY },
          places: { type: 'geojson', data: EMPTY },
          route: { type: 'geojson', data: EMPTY },
        },
        layers: [
          { id: 'bg', type: 'background', paint: { 'background-color': '#070b12' } },
          { id: 'land', type: 'fill', source: 'countries', paint: { 'fill-color': '#121821' } },
          { id: 'borders', type: 'line', source: 'countries', paint: { 'line-color': '#1e2835', 'line-width': 0.6 } },
          { id: 'rivers', type: 'line', source: 'rivers', filter: ['>=', ['coalesce', ['get', 'lk'], 0], 450],
            paint: { 'line-color': '#1d4e89', 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.6, 7, 1.4], 'line-opacity': 0.8 } },
          { id: 'extent-fill', type: 'fill', source: 'extent', paint: { 'fill-color': ['get', 'c'], 'fill-opacity': 0.22 } },
          { id: 'extent-line', type: 'line', source: 'extent', paint: { 'line-color': ['get', 'c'], 'line-width': 1.6, 'line-dasharray': [2, 1.5] } },
          { id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' },
            paint: { 'line-color': ['get', 'c'], 'line-width': 2.6, 'line-dasharray': [1.2, 1.2] } },
          { id: 'places', type: 'circle', source: 'places',
            paint: { 'circle-radius': ['case', ['==', ['get', 'kind'], 'capital'], 5, 4], 'circle-color': ['get', 'c'],
              'circle-stroke-color': '#05070a', 'circle-stroke-width': 1.5 } },
          { id: 'place-labels', type: 'symbol', source: 'places',
            layout: { 'text-field': ['get', 'name'], 'text-font': FONT.medium, 'text-size': 11, 'text-anchor': 'top',
              'text-offset': [0, 0.6], 'text-max-width': 8, 'text-padding': 1 },
            paint: { 'text-color': '#e5e7eb', 'text-halo-color': '#05070a', 'text-halo-width': 1.3 } },
        ],
      },
      center: [80, 22], zoom: 3.2, attributionControl: false, dragRotate: false, pitchWithRotate: false,
    })
    m.touchZoomRotate.disableRotation()
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
    m.on('load', () => setReady(true))
    const ro = new ResizeObserver(() => m.resize())
    ro.observe(el.current)
    mref.current = m
    return () => { ro.disconnect(); m.remove() }
  }, [])

  useEffect(() => {
    const m = mref.current
    if (!m || !ready) return
    const s = spec || {}
    const ext = (s.extent ? (Array.isArray(s.extent[0][0]) ? s.extent : [s.extent]) : [])
    m.getSource('extent').setData({ type: 'FeatureCollection', features: ext.map((ring) => ({
      type: 'Feature', properties: { c: color }, geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]]] } })) })
    m.getSource('places').setData({ type: 'FeatureCollection', features: (s.places || []).map(([name, lon, lat, kind = 'city']) => ({
      type: 'Feature', properties: { name, kind, c: KIND_COLOR[kind] || '#e5e7eb' }, geometry: { type: 'Point', coordinates: [lon, lat] } })) })
    m.getSource('route').setData({ type: 'FeatureCollection', features: route ? [{
      type: 'Feature', properties: { c: routeColor || '#f87171' }, geometry: { type: 'LineString', coordinates: route } }] : [] })
    // frame everything shown
    const pts = [...ext.flat(), ...(s.places || []).map((p) => [p[1], p[2]]), ...(route || [])]
    if (s.center) m.flyTo({ center: s.center, zoom: s.zoom ?? 3.6, duration: 900 })
    else if (pts.length) {
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
      m.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { padding: 34, maxZoom: 6.5, duration: 900 })
    } else m.flyTo({ center: [80, 22], zoom: 3.2, duration: 900 })
  }, [spec, color, route, routeColor, ready])

  return (
    <div className="hmap">
      <div ref={el} className="hmap__map" />
      <div className="hmap__legend">
        <span><i style={{ background: color, opacity: 0.6 }} />Approx. extent</span>
        <span><i style={{ background: KIND_COLOR.capital, borderRadius: '50%' }} />Capital</span>
        <span><i style={{ background: KIND_COLOR.battle, borderRadius: '50%' }} />Battle</span>
        <span><i style={{ background: KIND_COLOR.site, borderRadius: '50%' }} />Site</span>
      </div>
    </div>
  )
}
