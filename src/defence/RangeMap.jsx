import { useEffect, useRef, useState } from 'react'
import maplibregl from 'maplibre-gl'
import { RANGES } from './content.js'
import { GLYPHS, FONT } from '../maps/config.js'
import { useTheme } from '../theme.js'

// How far India's missiles reach: true great-circle range rings drawn around a launch point the reader picks.

const SITES = [
  ['Central India (Nagpur)', [79.09, 21.15]],
  ['Abdul Kalam Island, Odisha', [87.08, 20.76]],
  ['Bay of Bengal (submarine)', [88, 15]],
]
const CITIES = [
  ['Islamabad', [73.05, 33.68]], ['Beijing', [116.4, 39.9]], ['Shanghai', [121.47, 31.23]], ['Tehran', [51.39, 35.69]],
  ['Riyadh', [46.68, 24.71]], ['Moscow', [37.62, 55.75]], ['Tokyo', [139.69, 35.69]], ['Jakarta', [106.85, -6.2]],
  ['Lhasa', [91.11, 29.65]], ['Urumqi', [87.62, 43.82]], ['Harbin', [126.53, 45.8]], ['Nairobi', [36.82, -1.29]],
  ['Perth', [115.86, -31.95]], ['Istanbul', [28.98, 41.01]],
]

// points `km` away in every direction from [lon, lat], on a sphere
function ring([lon, lat], km, n = 180) {
  const R = 6371, d = km / R, la1 = lat * Math.PI / 180, lo1 = lon * Math.PI / 180
  const pts = []
  for (let i = 0; i <= n; i++) {
    const b = (i / n) * 2 * Math.PI
    const la2 = Math.asin(Math.sin(la1) * Math.cos(d) + Math.cos(la1) * Math.sin(d) * Math.cos(b))
    const lo2 = lo1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la1), Math.cos(d) - Math.sin(la1) * Math.sin(la2))
    pts.push([lo2 * 180 / Math.PI, la2 * 180 / Math.PI])
  }
  return pts
}

function rings(site, on) {
  return {
    type: 'FeatureCollection',
    features: RANGES.filter(([n]) => on.has(n)).map(([name, km, color]) => ({
      type: 'Feature', properties: { name: `${name} · ${km.toLocaleString('en-IN')} km`, color },
      geometry: { type: 'LineString', coordinates: ring(site, km) },
    })),
  }
}

export default function RangeMap() {
  const el = useRef(null)
  const map = useRef(null)
  const [theme] = useTheme()
  const [site, setSite] = useState(0)
  const [on, setOn] = useState(() => new Set(['Pralay', 'Agni-I', 'Agni-Prime', 'Agni-III', 'K-4 (SLBM)', 'Agni-V']))
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const light = theme === 'light'
    const T = light
      ? { bg: '#dfe9f2', land: '#f7f8fa', border: '#c8d0da', india: '#d1fae5', text: '#344054', halo: '#ffffff' }
      : { bg: '#07101a', land: '#151c26', border: '#2a3442', india: '#0f3d30', text: '#c4ccd6', halo: '#07090d' }
    const m = new maplibregl.Map({
      container: el.current,
      style: {
        version: 8, glyphs: GLYPHS,
        sources: {
          countries: { type: 'geojson', data: '/data/world/countries.geojson' },
          rings: { type: 'geojson', data: rings(SITES[0][1], on) },
          cities: { type: 'geojson', data: { type: 'FeatureCollection', features: CITIES.map(([n, c]) => ({ type: 'Feature', properties: { n }, geometry: { type: 'Point', coordinates: c } })) } },
          site: { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: SITES[0][1] } } },
        },
        layers: [
          { id: 'bg', type: 'background', paint: { 'background-color': T.bg } },
          { id: 'land', type: 'fill', source: 'countries', paint: { 'fill-color': ['case', ['==', ['get', 'name'], 'India'], T.india, T.land] } },
          { id: 'borders', type: 'line', source: 'countries', paint: { 'line-color': T.border, 'line-width': 0.6 } },
          { id: 'rings', type: 'line', source: 'rings', paint: { 'line-color': ['get', 'color'], 'line-width': 2.2, 'line-opacity': 0.95 } },
          { id: 'ring-labels', type: 'symbol', source: 'rings', layout: { 'symbol-placement': 'line', 'text-field': ['get', 'name'], 'text-font': FONT.semibold, 'text-size': 11, 'symbol-spacing': 420 },
            paint: { 'text-color': ['get', 'color'], 'text-halo-color': T.halo, 'text-halo-width': 1.6 } },
          { id: 'cities', type: 'circle', source: 'cities', paint: { 'circle-radius': 3, 'circle-color': T.text } },
          { id: 'city-labels', type: 'symbol', source: 'cities', layout: { 'text-field': ['get', 'n'], 'text-font': FONT.medium, 'text-size': 11, 'text-offset': [0, 1], 'text-anchor': 'top' },
            paint: { 'text-color': T.text, 'text-halo-color': T.halo, 'text-halo-width': 1.4 } },
          { id: 'site', type: 'circle', source: 'site', paint: { 'circle-radius': 6, 'circle-color': '#10b981', 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 2 } },
        ],
      },
      center: [82, 22], zoom: 1.6, minZoom: 1, maxZoom: 6, attributionControl: false, cooperativeGestures: true, renderWorldCopies: false,
    })
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')
    m.on('load', () => {
      setReady(true)
      m.fitBounds([[30, -22], [135, 52]], { padding: 10, duration: 0 })
    })
    map.current = m
    return () => { m.remove(); map.current = null; setReady(false) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme])

  useEffect(() => {
    const m = map.current
    if (!m || !ready) return
    const c = SITES[site][1]
    m.getSource('rings')?.setData(rings(c, on))
    m.getSource('site')?.setData({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: c } })
  }, [site, on, ready])

  const flip = (n) => setOn((s) => { const x = new Set(s); x.has(n) ? x.delete(n) : x.add(n); return x })
  return (
    <figure className="dfn-widget dfn-range">
      <div className="dfn-widget__top">
        <figcaption>How far India's missiles reach</figcaption>
        <div className="dfn-tabs" role="tablist" aria-label="Launch point">
          {SITES.map(([n], i) => <button key={n} type="button" role="tab" aria-selected={site === i} className={site === i ? 'is-on' : ''} onClick={() => setSite(i)}>{n}</button>)}
        </div>
      </div>
      <div className="dfn-range__body">
        <div ref={el} className="dfn-range__map" />
        <ul className="dfn-range__keys">
          {RANGES.map(([n, km, c]) => (
            <li key={n}>
              <label><input type="checkbox" checked={on.has(n)} onChange={() => flip(n)} /><i style={{ background: c }} />{n}<span>{km.toLocaleString('en-IN')} km</span></label>
            </li>
          ))}
        </ul>
      </div>
      <p className="dfn-widget__foot">Rings are true great-circle distances, so they look stretched near the poles on a flat map. Ranges are open-source figures. From central India, <b>Agni-V reaches Beijing and most of China</b> (Beijing is about 4,100 km from Nagpur). A submarine can quietly sail closer to its target before firing, which is why the sea leg matters.</p>
    </figure>
  )
}
