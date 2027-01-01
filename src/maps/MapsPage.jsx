import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import maplibregl from 'maplibre-gl'
import { INDIA_LAYERS, VIEWS, WORLD_LAYERS } from './config.js'
import { addIcons, addThematic, addTopLabels, baseStyle, highlight, interactiveIds, layerIds } from './mapLayers.js'
import StatePanel from './StatePanel.jsx'
import Sign from './Sign.jsx'
import PlaceFacts from './PlaceFacts.jsx'
import SheetGrip from './SheetGrip.jsx'
import ModeSwitch from './ModeSwitch.jsx'
import { GroupPicker, YearSlider } from './MapExtras.jsx'
import { AddPlace, drawMine, MINE_COLOR, MyNote, MyPlace, MyPlacesList, PinIcon, useKeyboardRoom } from './MyPlaces.jsx'
import { noteId, placeKey, useMine } from './mine.js'
import Spinner from '../Spinner.jsx'
import { getTheme } from '../theme.js'
import { useDragDock } from '../timeline/useDragDock.js'
import { matchFeatures, fuzzyName } from '../CommandBar.jsx'

const DATA = '/data/'
const MOBILE_MAP = '(max-width: 820px)'
const isMobileMap = () => window.matchMedia(MOBILE_MAP).matches

function mapPadding(map, desktop, sheetFraction = 0) {
  if (map.getContainer().clientWidth > 820) return desktop
  return { top: 24, right: 54, bottom: 24 + Math.round(map.getContainer().clientHeight * sheetFraction), left: 24 }
}

// Small areas (under about 3 km): zooms in until the whole shape fills part of the map. Returns false, and leaves the map
// alone, when the area is larger or already big enough to see.
const SMALL = 0.03
function showSmall(map, [x0, y0, x1, y1], left) {
  if (x1 - x0 > SMALL || y1 - y0 > SMALL) return false
  const a = map.project([x0, y1]), b = map.project([x1, y0]), { clientWidth: w, clientHeight: h } = map.getContainer()
  const big = Math.max(b.x - a.x, b.y - a.y) >= 70
  if (big && a.x > 0 && a.y > 0 && b.x < w && b.y < h) return true
  map.fitBounds([[x0, y0], [x1, y1]], { padding: mapPadding(map, { top: 80, bottom: 80, left, right: 400 }, 0.36), maxZoom: 14.3, duration: 1100 })
  return true
}

function bboxOf(geom) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  const walk = (c) => {
    if (typeof c[0] === 'number') {
      if (c[0] < x0) x0 = c[0]
      if (c[0] > x1) x1 = c[0]
      if (c[1] < y0) y0 = c[1]
      if (c[1] > y1) y1 = c[1]
    } else c.forEach(walk)
  }
  walk(geom.coordinates)
  return [x0, y0, x1, y1]
}

const cache = new Map()
function getJSON(path) {
  if (!cache.has(path)) {
    cache.set(path, fetch(DATA + path).then((r) => {
      if (!r.ok) throw new Error(`${path}: ${r.status}`)
      return r.json()
    }))
  }
  return cache.get(path)
}

// Narrow a shared file down to one feature type (one toggle per type)
const rowKey = (p) => `${p.id ?? ''}::${p.name}`
const groupKey = (p) => p.state || p.system || p.region || p.country || p.kind || '—'
function groupRows(rows) {
  const g = {}
  for (const r of rows) (g[groupKey(r.props)] ||= []).push(r)
  return Object.entries(g).sort(([a], [b]) => a.localeCompare(b))
}

// a world-sized polygon with India cut out: dims everything outside India
function maskAround(features) {
  const holes = []
  for (const f of features) {
    const g = f.geometry
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []
    for (const p of polys) holes.push(p[0])
  }
  return { type: 'FeatureCollection', features: holes.length ? [{ type: 'Feature', properties: {},
    geometry: { type: 'Polygon', coordinates: [[[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]], ...holes] } }] : [] }
}

function applyWhere(fc, where) {
  if (!where) return fc
  return { ...fc, features: fc.features.filter((f) => where.values.includes(f.properties?.[where.key])) }
}

function applyLayerCmd(items, v, c) {
  const has = (id) => items.some((i) => i.id === id)
  if (c.mode === 'reset') return Object.fromEntries(items.map((i) => [i.id, i.on]))
  if (c.mode === 'clean') return Object.fromEntries(items.map((i) => [i.id, false]))  // boundaries too
  if (c.mode === 'fill') return Object.fromEntries(items.map((i) => [i.id, true]))    // every layer, boundaries too
  if (c.mode === 'all' || c.mode === 'none') return Object.fromEntries(items.map((i) => [i.id, i.base ? v[i.id] : c.mode === 'all']))
  if (c.mode === 'only') return Object.fromEntries(items.map((i) => [i.id, i.base ? v[i.id] : c.on.includes(i.id)]))
  const next = { ...v }
  for (const id of c.on) if (has(id)) next[id] = true
  for (const id of c.off) if (has(id)) next[id] = false
  return next
}

export default function MapsPage() {
  const { region: param } = useParams()
  const region = param === 'world' ? 'world' : 'india'
  const navigate = useNavigate()
  const groups = region === 'india' ? INDIA_LAYERS : WORLD_LAYERS
  const items = useMemo(() => groups.flatMap((g) => g.items), [groups])

  const mapEl = useRef(null)
  const mapRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [mapUnavailable, setMapUnavailable] = useState(false)
  const [data, setData] = useState({})
  const [visible, setVisible] = useState(() => Object.fromEntries(items.map((i) => [i.id, i.on])))
  const [hillshade, setHillshade] = useState(true)
  const [selected, setSelected] = useState(null)
  const [stateAside, setStateAside] = useState(false)   // state profile moved to the side by the user
  const atlasRef = useRef(null)
  useKeyboardRoom(atlasRef)
  const selectedRef = useRef(null)
  selectedRef.current = selected
  const returnTo = useRef(null)  // where the user was before a place card opened: camera, panels, scroll positions
  const panelOpenRef = useRef(true)
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState('layers')
  const [hidden, setHidden] = useState({})        // per-feature toggles: { layerId: { rowKey: {id, name} } }
  const [openIdx, setOpenIdx] = useState({})      // expanded layers in the Index tab
  const [panelOpen, setPanelOpen] = useState(() => !isMobileMap())
  useEffect(() => { panelOpenRef.current = panelOpen }, [panelOpen])
  const [jump, setJump] = useState(null)          // { tab, id }: scroll to (and flash) a layer row after switching tabs
  const [err, setErr] = useState(null)
  const [selStates, setSelStates] = useState([])  // states / UTs picked by double-click, in order
  const [activeState, setActiveState] = useState(null)
  const [histYear, setHistYear] = useState(-250)     // year slider of "Kingdoms through time"
  const [groupSel, setGroupSel] = useState('g20')     // grouping shown by "Groupings"
  const [groupInfo, setGroupInfo] = useState(null)
  const pickerOn = items.some((it) => it.picker && visible[it.id])
  useEffect(() => { if (pickerOn && !groupInfo) getJSON('world/groupings.json').then(setGroupInfo).catch(() => {}) }, [pickerOn, groupInfo])
  const group = groupInfo?.groups.find((g) => g.id === groupSel)
  const [pickedCountry, setPickedCountry] = useState(null)  // a member clicked in the grouping card: its borders glow
  useEffect(() => { setPickedCountry(null) }, [groupSel])
  // the user's own places and descriptions. adding: null | {} (a new one) | { edit: place }
  const mine = useMine()
  const [mineShown, setMineShown] = useState(true)
  const [adding, setAdding] = useState(null)
  const tapRef = useRef(null)
  const baseFilters = useRef({})
  const selRef = useRef([])
  useEffect(() => { selRef.current = selStates }, [selStates])

  useEffect(() => {
    const layout = window.matchMedia(MOBILE_MAP)
    const syncPanel = () => setPanelOpen(!layout.matches)
    layout.addEventListener('change', syncPanel)
    return () => layout.removeEventListener('change', syncPanel)
  }, [])

  // reset UI state when switching region
  useEffect(() => {
    // a layer command typed on another page (CommandBar) is applied once this map's defaults are set
    const defaults = Object.fromEntries(items.map((i) => [i.id, i.on]))
    const pending = window.__atlasPendingLayers
    setVisible(pending ? applyLayerCmd(items, defaults, pending) : defaults)
    setHillshade(pending?.mode === 'clean' ? false : true)
    if (pending) setTimeout(() => { if (window.__atlasPendingLayers === pending) window.__atlasPendingLayers = null }, 1000)
    setSelected(null)
    setAdding(null)
    setQuery('')
    setHidden({})
    setOpenIdx({})
    setSelStates([])
    setActiveState(null)
  }, [region, items])

  // command bar: "/gujarat", "/up", "/kerala+tn" open state profiles, "/-gujarat" deselects (India map)
  useEffect(() => {
    if (region !== 'india') return
    // detail: { add: [...], remove: [...] } ("/kerala+tn", "/-gujarat"); a plain list means add
    const open = (d) => {
      const { add = [], remove = [] } = Array.isArray(d) ? { add: d } : d
      remove.forEach((n) => removeState(n))
      add.forEach((n) => openState(n))
    }
    const on = (e) => open(e.detail)
    window.addEventListener('atlas:states', on)
    // typed on another page: open once this map is set up (kept for a moment so a re-run of the reset effect can't drop it)
    const p = window.__atlasPendingStates
    if (p) {
      open(p)
      setTimeout(() => { if (window.__atlasPendingStates === p) window.__atlasPendingStates = null }, 1000)
    }
    return () => window.removeEventListener('atlas:states', on)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [region])

  // command bar (Ctrl+Space): /onlyriver, /river+tr-ramsar, /all, /fill, /none, /reset
  useEffect(() => {
    const on = (e) => {
      setVisible((v) => applyLayerCmd(items, v, e.detail))
      // "hillshade" / "terrain" switches the relief shading (not a layer in the list)
      if (e.detail.mode === 'clean') setHillshade(false)
      if (e.detail.mode === 'reset') setHillshade(true)
      if (e.detail.mode === 'fill') { setHillshade(true); setHidden({}) }  // and bring back features hidden one by one
      if (e.detail.on.includes('__hillshade')) setHillshade(true)
      if (e.detail.off.includes('__hillshade')) setHillshade(false)
    }
    window.addEventListener('atlas:layers', on)
    return () => window.removeEventListener('atlas:layers', on)
  }, [items])

  // load data for the region: the layers shown at the start first, so the map is usable quickly;
  // the rest (search, counts, the Index) follow in the background, and a layer switched on
  // before then is fetched straight away
  const requested = useRef(new Set())
  const failedRef = useRef(new Set())
  const loadLayers = useRef(null)
  loadLayers.current = (list) => {
    const todo = list.filter((it) => !requested.current.has(it.id))
    if (!todo.length) return Promise.resolve()
    todo.forEach((it) => requested.current.add(it.id))
    const jobs = []
    for (const it of todo) {
      for (const k of ['poly', 'pts', 'line', 'label_only', 'labels', 'ends', 'core']) {
        if (it[k]) jobs.push(getJSON(it[k]).then((j) => [it.id, k, applyWhere(j, it.where)]).catch((e) => [it.id, k, null, e]))
      }
    }
    const forItems = items
    return Promise.all(jobs).then((res) => {
      if (loadLayers.items !== forItems) return // region changed meanwhile
      const d = {}
      const failed = new Set()
      for (const [id, k, j, e] of res) {
        if (e) { failed.add(id); console.warn(e); continue }
        ;(d[id] ||= {})[k] = j
      }
      for (const id of failed) { delete d[id]; failedRef.current.add(id) }
      setData((prev) => ({ ...prev, ...d }))
      const all = [...failedRef.current]
      setErr(all.length ? `${all.length} layer(s) unavailable: ${all.join(', ')}` : null)
    })
  }

  useEffect(() => {
    let cancelled = false
    requested.current = new Set()
    failedRef.current = new Set()
    loadLayers.items = items
    setData({})
    setErr(null)
    const defaults = Object.fromEntries(items.map((i) => [i.id, i.on]))
    const pending = window.__atlasPendingLayers
    const shown = pending ? applyLayerCmd(items, defaults, pending) : defaults
    const first = items.filter((it) => shown[it.id] || it.base)
    loadLayers.current(first).then(() => {
      if (cancelled) return
      const later = () => { if (!cancelled) loadLayers.current(items) }
      if ('requestIdleCallback' in window) window.requestIdleCallback(later, { timeout: 1500 })
      else setTimeout(later, 300)
    })
    return () => { cancelled = true }
  }, [items])

  // a layer switched on before the background load reached it
  useEffect(() => {
    const want = items.filter((it) => visible[it.id] && !requested.current.has(it.id))
    if (want.length) loadLayers.current(want)
  }, [visible, items])

  // create map
  useEffect(() => {
    if (!mapEl.current) return
    setReady(false)
    const v = VIEWS[region]
    setMapUnavailable(false)
    let map
    try {
      map = new maplibregl.Map({
        container: mapEl.current,
        style: baseStyle(region),
        center: region === 'world' && isMobileMap() ? [0, 15] : v.center,
        zoom: region === 'world' && isMobileMap() ? v.minZoom : v.zoom,
        minZoom: v.minZoom,
        maxZoom: 15.5, // close enough to see the shape of the smallest park
        attributionControl: false,
        renderWorldCopies: region === 'world',
        dragRotate: false,
        pitchWithRotate: false,
        doubleClickZoom: region !== 'india', // India: double-click / double-tap opens the state view
      })
    } catch {
      setMapUnavailable(true)
      setPanelOpen(true)
      return
    }
    map.touchZoomRotate.disableRotation()
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left')
    if (region === 'india' && v.bounds) map.fitBounds([[68, 6.5], [97.5, 37.2]], { padding: 30, duration: 0 })
    map.once('style.load', () => { addIcons(map); setReady(true) })
    // keep the canvas matched to its container (window/pane resizes, panel toggles)
    const ro = new ResizeObserver(() => map.resize())
    ro.observe(mapEl.current)
    mapRef.current = map
    baseFilters.current = {}
    if (import.meta.env.DEV) window.__map = map
    return () => { ro.disconnect(); map.remove(); mapRef.current = null }
  }, [region])

  // add thematic layers once both map and data are ready
  useEffect(() => {
    const map = mapRef.current
    // a freshly recreated map can be ahead of `ready`; wait until its own style has loaded
    if (!map || !ready || !Object.keys(data).length || !map.style?._loaded) return
    for (const it of items) {
      if (it.base || !data[it.id] || map.getSource(`${it.id}-poly`) || map.getSource(`${it.id}-pts`) || map.getSource(`${it.id}-axis`) || map.getSource(`${it.id}-ends`) ||
        map.getSource(`${it.id}-src`) || map.getSource(`${it.id}-lbl`)) continue
      addThematic(map, { ...it, on: visible[it.id] }, data[it.id])
    }
    // draw order: polygons < lines < points
    const order = ['fill', 'line', 'axis', 'line-hit', 'arrow', 'hl', 'hit', 'end', 'bg', 'pt', 'label2', 'label', 'endlbl']
    // base layers (country / state outlines) go first, so thematic layers listed above them in the catalogue still draw on top
    const ordered = [...items.filter((it) => it.base), ...items.filter((it) => !it.base)]
    for (const suffix of order) for (const it of ordered) if (map.getLayer(`${it.id}-${suffix}`)) map.moveLayer(`${it.id}-${suffix}`)
    if (!map.getLayer('state-labels') && !map.getLayer('country-labels')) {
      addTopLabels(map, region)
      for (const it of items) for (const sfx of ['bg', 'pt']) if (map.getLayer(`${it.id}-${sfx}`)) map.moveLayer(`${it.id}-${sfx}`)
      for (const it of items) if (map.getLayer(`${it.id}-label`)) map.moveLayer(`${it.id}-label`)
    }
    // India map: relief names give way to everything; points next; soils and kingdoms (few, large) win over points
    if (region === 'india') {
      const lbl = (it) => map.getLayer(`${it.id}-label`) && `${it.id}-label`
      const relief = items.filter((it) => it.labelStyle && !it.labelOverlap).map(lbl)
      const points = items.filter((it) => !it.labelStyle).map(lbl)
      for (const id of [...relief, ...points]) if (id) map.moveLayer(id)
    }
    // label priority, lowest to highest (top-most symbol layers win collisions): land regions < seas < gulfs/bays
    // < channels < straits < capitals < state / country names
    for (const id of ['np-label', 'tr-label', 'rivers-label', 'w-seas-label', 'w-bays-label', 'w-gulfs-label', 'w-channels-label',
      'w-straits-pt', 'w-straits-label', 'state-labels', 'country-labels']) if (map.getLayer(id)) map.moveLayer(id)
    // spread labels (HQ cities) and the India map's soils / kingdoms go above everything
    for (const it of items) if ((it.spreadLabels || (region === 'india' && it.labelOverlap)) && map.getLayer(`${it.id}-label`)) map.moveLayer(`${it.id}-label`)
    // invisible marker blockers sit above every label, so no name is placed over an icon
    for (const it of items) if (map.getLayer(`${it.id}-block`)) map.moveLayer(`${it.id}-block`)

    const clickable = items.flatMap((it) => (it.base ? [] : interactiveIds(it)))
    // search a small box around the pointer so thin lines, small markers and text labels are easy to hit
    const near = (pt, r = 7) => [[pt.x - r, pt.y - r], [pt.x + r, pt.y + r]]
    const rank = (f) => (f.geometry.type === 'Point' && !f.layer.id.endsWith('-label') ? 0
      : /Line/.test(f.geometry.type) ? 1 : f.layer.id.endsWith('-label') ? 2 : 3)
    let clearTimer = null
    const onClick = (e) => {
      if (tapRef.current) { tapRef.current(e.lngLat); return } // choosing where an own place goes
      const own = map.getLayer('mine-pin') && map.queryRenderedFeatures(near(e.point, 4), { layers: ['mine-pin'] })[0]
      if (own) { openInfo({ mine: own.properties.id }); return }
      // a click outside the selected states clears the selection (deferred so a double-click can add a state instead)
      if (region === 'india' && selRef.current.length) {
        const st = map.queryRenderedFeatures(e.point, { layers: ['india-land'] })[0]
        if (!st || !selRef.current.includes(st.properties.name)) {
          clearTimeout(clearTimer)
          clearTimer = setTimeout(() => { setSelStates([]); setActiveState(null) }, 320)
        }
      }
      const feats = map.queryRenderedFeatures(near(e.point, isMobileMap() ? 12 : region === 'world' ? 9 : 7), { layers: clickable.filter((id) => map.getLayer(id)) })
      if (!feats.length) {
        if (region === 'india') {
          const st = map.queryRenderedFeatures(e.point, { layers: ['india-land'] })[0]
          if (st) openInfo({ layer: 'states', props: { name: st.properties.name, type: 'State / Union Territory', src: 'official-state' } })
          else closeInfo()
        } else {
          const c = map.queryRenderedFeatures(e.point, { layers: ['countries-fill'] })[0]
          if (c) openInfo({ layer: 'countries', props: { name: c.properties.name, type: 'Country', capital: c.properties.capital,
            continent: c.properties.continent, subregion: c.properties.subregion, src: 'ne' } })
          else closeInfo()
        }
        return
      }
      // most specific feature wins: markers, then lines, then relief labels, then the smallest area
      const area = (f) => { const b = bboxOf(f.geometry); return (b[2] - b[0]) * (b[3] - b[1]) }
      const f = [...feats].sort((a, b) => rank(a) - rank(b) || area(a) - area(b))[0]
      const layer = items.find((it) => f.layer.id.startsWith(it.id + '-'))?.id
      openInfo({ layer, props: f.properties })
      // a place a few km across is only a speck from far away: go in until its shape can be seen
      const shape = data[layer]?.poly?.features.find((x) => (f.properties.id ? x.properties.id === f.properties.id : x.properties.name === f.properties.name))
      if (shape) showSmall(map, bboxOf(shape.geometry), 60)
    }
    const onMove = (e) => {
      if (tapRef.current) { map.getCanvas().style.cursor = 'crosshair'; return }
      const ids = [...clickable, 'mine-pin'].filter((id) => map.getLayer(id))
      const f = ids.length && map.queryRenderedFeatures(near(e.point), { layers: ids })
      map.getCanvas().style.cursor = f && f.length ? 'pointer' : ''
    }
    const onDbl = (e) => {
      if (tapRef.current) { e.preventDefault(); return }
      if (region !== 'india') return
      clearTimeout(clearTimer)
      // exact hit first; otherwise the smallest state/UT within a few pixels (tiny UTs and islands at low zoom)
      let st = map.queryRenderedFeatures(e.point, { layers: ['india-land'] })[0]
      if (!st) {
        const area = (f) => { const b = bboxOf(f.geometry); return (b[2] - b[0]) * (b[3] - b[1]) }
        st = map.queryRenderedFeatures(near(e.point, 10), { layers: ['india-land'] }).sort((a, b) => area(a) - area(b))[0]
      }
      if (st) { e.preventDefault(); openState(st.properties.name) }
    }
    map.on('click', onClick)
    map.on('dblclick', onDbl)
    map.on('mousemove', onMove)
    return () => { clearTimeout(clearTimer); map.off('click', onClick); map.off('dblclick', onDbl); map.off('mousemove', onMove) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, data, items, region])

  // the user's pins, above every other layer (the place being changed is shown by the card's own pin)
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready || !map.style?._loaded) return
    drawMine(map, mine.places.filter((p) => p.id !== adding?.edit?.id), mineShown, getTheme() === 'light')
  }, [mine.places, mineShown, adding, ready, data, items, region, selStates])

  // visibility toggles
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    for (const it of items) {
      const vis = visible[it.id] ? 'visible' : 'none'
      if (it.id === 'states') {
        for (const id of ['states-line', 'state-labels']) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', vis)
        continue
      }
      if (it.id === 'countries') {
        for (const id of ['countries-line', 'country-labels']) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', vis)
        continue
      }
      for (const id of layerIds(it)) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', vis)
    }
    if (map.getLayer('hillshade')) map.setLayoutProperty('hillshade', 'visibility', hillshade ? 'visible' : 'none')
  }, [visible, hillshade, ready, data, items])

  // selected states: dim everything else and give the selection a glowing outline
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready || region !== 'india' || !map.getSource('states')) return
    if (!map.getSource('sel-mask')) {
      map.addSource('sel-mask', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
      // dimming = everything outside India (one polygon with India cut out) + every unselected state.
      // (Cutting each selected state out of one big polygon breaks when two selected states share a border.)
      const dim = getTheme() === 'light' ? { 'fill-color': '#eef1f5', 'fill-opacity': 0.78 } : { 'fill-color': '#04060a', 'fill-opacity': 0.66 }
      map.addLayer({ id: 'state-mask', type: 'fill', source: 'sel-mask', paint: { ...dim, 'fill-antialias': false } })
      map.addLayer({ id: 'state-dim', type: 'fill', source: 'states', filter: ['==', ['get', 'name'], '__none__'], paint: { ...dim, 'fill-antialias': false } })
      // one soft halo + one solid line: steady at every zoom (no blur)
      map.addLayer({ id: 'state-glow', type: 'line', source: 'states', filter: ['==', ['get', 'name'], '__none__'],
        layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#22d3ee', 'line-width': 5, 'line-opacity': 0.22 } })
      map.addLayer({ id: 'state-focus', type: 'line', source: 'states', filter: ['==', ['get', 'name'], '__none__'],
        layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#67e8f9', 'line-width': 1.8 } })
      map.addLayer({ id: 'state-active', type: 'line', source: 'states', filter: ['==', ['get', 'name'], '__none__'],
        layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#fde047', 'line-width': 2 } })
    }
    for (const id of ['state-mask', 'state-dim', 'state-glow', 'state-focus', 'state-active']) map.moveLayer(id)
    const inSel = ['in', ['get', 'name'], ['literal', selStates]]
    for (const id of ['state-glow', 'state-focus']) map.setFilter(id, inSel)
    map.setFilter('state-dim', selStates.length ? ['!', inSel] : ['==', ['get', 'name'], '__none__'])
    map.setFilter('state-active', ['==', ['get', 'name'], activeState || '__none__'])
    let cancelled = false
    getJSON('india/outline.geojson').then((fc) => {
      if (cancelled || !map.getSource('sel-mask')) return
      map.getSource('sel-mask').setData(selStates.length ? maskAround(fc.features) : { type: 'FeatureCollection', features: [] })
    })
    return () => { cancelled = true }
  }, [selStates, activeState, ready, region, data])

  async function fitStates(names) {
    const map = mapRef.current
    if (!map || !names.length) return
    const fc = await getJSON('india/states.geojson')
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    for (const f of fc.features) {
      if (!names.includes(f.properties.name)) continue
      const b = bboxOf(f.geometry)
      x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3])
    }
    if (x0 === Infinity) return
    map.fitBounds([[x0, y0], [x1, y1]], { padding: mapPadding(map, { top: 40, bottom: 40, left: panelOpen ? 380 : 40, right: 400 }, 0.49), maxZoom: 9, duration: 900 })
  }

  function openState(name) {
    if (isMobileMap()) setPanelOpen(false)
    closeInfo() // the double-click's first click may have opened a feature card
    setStateAside(false)
    setActiveState(name)
    setSelStates((cur) => {
      const next = cur.includes(name) ? cur : [...cur, name]
      fitStates(next)
      return next
    })
  }

  function removeState(name) {
    setSelStates((cur) => {
      const next = cur.filter((n) => n !== name)
      setActiveState((a) => (a === name ? next[next.length - 1] ?? null : a))
      return next
    })
  }

  function clearStates() {
    setSelStates([])
    setActiveState(null)
  }

  // Open a place card. The first card remembers the view it was opened from, so Back can return to it exactly.
  function openInfo(sel) {
    setAdding(null)
    if (!selectedRef.current) {
      const map = mapRef.current
      const scrolls = [...(atlasRef.current?.querySelectorAll('*') || [])].filter((el) => el.scrollTop > 0).map((el) => [el, el.scrollTop])
      returnTo.current = { camera: map ? { center: map.getCenter(), zoom: map.getZoom() } : null, panelOpen: panelOpenRef.current, scrolls }
    }
    if (isMobileMap()) setPanelOpen(false)   // on a phone the card is the only sheet on screen
    setSelected(sel)
  }
  function closeInfo() { setSelected(null); returnTo.current = null }
  function backFromInfo() {
    const r = returnTo.current
    closeInfo()
    if (!r) return
    setPanelOpen(r.panelOpen)
    if (r.camera) mapRef.current?.flyTo({ ...r.camera, duration: 700 })
    // restore scroll positions once the panels are back on screen
    requestAnimationFrame(() => requestAnimationFrame(() => { for (const [el, top] of r.scrolls) if (el.isConnected) el.scrollTop = top }))
  }

  function startAdding(edit) {
    closeInfo()
    if (isMobileMap()) setPanelOpen(false)
    setMineShown(true)
    setAdding(edit ? { edit } : {})
  }
  function openMine(p) {
    setMineShown(true)
    openInfo({ mine: p.id })
    if (isMobileMap()) setPanelOpen(false)
    const map = mapRef.current
    if (!map) return
    map.flyTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), region === 'india' ? 7 : 4), duration: 900, offset: isMobileMap() ? [0, -map.getContainer().clientHeight * 0.17] : [0, 0] })
  }
  const rowOfNote = (n) => index.find((r) => r.layer === n.layer && placeKey(r.props) === n.key)
  function openNote(n) {
    const row = rowOfNote(n)
    if (row) focus(row)
    else openInfo({ layer: n.layer, props: { id: n.key.split('::')[0] || undefined, name: n.name } })
  }
  // "already on the map": go there, with what was typed so far
  function goExisting(x, draft) {
    setAdding(null)
    if (x.mine) openMine(x.mine)
    else focus(x.row, draft.trim())
  }

  function pickByName(name) {
    const r = index.find((x) => x.props.name === name)
    if (r) focus(r)
  }

  // per-feature show / hide (Index tab): exclude hidden ids and names on every layer of that type;
  // with states selected (India), keep only features tagged with one of them (`st` = "|Gujarat|Rajasthan|", scripts/tag_states.py)
  const stateScoped = (it) => region === 'india' && selStates.length > 0 && !it.base && !it.refLine
  const inSelStates = (p) => selStates.some((n) => (p.st || '').includes(`|${n}|`))
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    const stf = ['any', ...selStates.map((n) => ['in', `|${n}|`, ['to-string', ['coalesce', ['get', 'st'], '']]])]
    for (const it of items) {
      if (it.base) continue
      const h = Object.values(hidden[it.id] || {})
      const ids = h.map((x) => x.id).filter((x) => x !== undefined && x !== null)
      const names = h.map((x) => x.name)
      for (const lid of layerIds(it)) {
        if (lid.endsWith('-hl') || lid.includes('-core-') || !map.getLayer(lid)) continue
        if (!(lid in baseFilters.current)) baseFilters.current[lid] = map.getFilter(lid) ?? null
        const parts = [baseFilters.current[lid]]
        if (h.length) {
          parts.push(['!', ['any', ['in', ['to-string', ['coalesce', ['get', 'id'], '']], ['literal', ids.map(String)]],
            ['in', ['to-string', ['coalesce', ['get', 'name'], '']], ['literal', names]]]])
        }
        if (stateScoped(it)) parts.push(stf)
        if (it.timeSlider) parts.push(['all', ['<=', ['get', 'from'], histYear], ['>=', ['get', 'to'], histYear]])
        if (it.picker) parts.push(['in', ['get', 'code'], ['literal', group?.members ?? []]])
        const f = parts.filter(Boolean)
        map.setFilter(lid, f.length > 1 ? ['all', ...f] : f[0] ?? null)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    // a grouping is drawn in its own colour
    for (const it of items) {
      if (!it.picker || !group) continue
      for (const [lid, prop] of [[`${it.id}-fill`, 'fill-color'], [`${it.id}-line`, 'line-color']]) if (map.getLayer(lid)) map.setPaintProperty(lid, prop, group.color)
    }
  }, [hidden, ready, data, items, selStates, region, histYear, group])

  // glowing border around the member country picked in the grouping card
  useEffect(() => {
    const map = mapRef.current
    const it = items.find((i) => i.picker)
    if (!map || !ready || !it || !map.getSource(`${it.id}-poly`)) return
    const f = ['==', ['get', 'code'], pickedCountry && visible[it.id] ? pickedCountry : '__none__']
    if (!map.getLayer('pick-glow')) {
      map.addLayer({ id: 'pick-glow', type: 'line', source: `${it.id}-poly`, filter: f,
        paint: { 'line-color': group?.color || '#f59e0b', 'line-width': 9, 'line-blur': 6, 'line-opacity': 0.9 } })
      map.addLayer({ id: 'pick-edge', type: 'line', source: `${it.id}-poly`, filter: f,
        paint: { 'line-color': '#ffffff', 'line-width': 1.8 } })
    }
    map.setFilter('pick-glow', f)
    map.setFilter('pick-edge', f)
    if (group) map.setPaintProperty('pick-glow', 'line-color', group.color)
    map.moveLayer('pick-glow'); map.moveLayer('pick-edge')
  }, [pickedCountry, group, ready, data, items, visible])

  function pickCountry(code) {
    setPickedCountry(code)
    const map = mapRef.current
    const it = items.find((i) => i.picker)
    const feats = (data[it?.id]?.poly?.features || []).filter((f) => f.properties.code === code)
    if (!map || !feats.length) return
    const b = new maplibregl.LngLatBounds()
    const walk = (c) => (typeof c[0] === 'number' ? b.extend(c) : c.forEach(walk))
    // countries spread over the date line (Russia, Fiji...) would fit the whole world: use their largest part
    const polys = feats.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates))
    const area = (p) => { const r = p[0]; let a = 0; for (let k = 0; k < r.length - 1; k++) a += r[k][0] * r[k + 1][1] - r[k + 1][0] * r[k][1]; return Math.abs(a) }
    walk(polys.sort((x, y) => area(y) - area(x))[0])
    map.fitBounds(b, { padding: { top: 60, bottom: isMobileMap() ? 260 : 60, left: 60, right: isMobileMap() ? 40 : 480 }, maxZoom: 5.5, duration: 800 })
  }

  // zoom to every shape of one kingdom standing in the slider's year
  function focusKingdom(type) {
    const map = mapRef.current
    const it = items.find((i) => i.timeSlider)
    const feats = (data[it?.id]?.poly?.features || []).filter((f) => f.properties.type === type && f.properties.from <= histYear && f.properties.to >= histYear)
    if (!map || !feats.length) return
    const b = new maplibregl.LngLatBounds()
    const walk = (c) => (typeof c[0] === 'number' ? b.extend(c) : c.forEach(walk))
    feats.forEach((f) => walk(f.geometry.coordinates))
    map.fitBounds(b, { padding: 80, maxZoom: 6, duration: 700 })
  }

  function toggleFeature(r, show) {
    setHidden((h) => {
      const cur = { ...(h[r.layer] || {}) }
      if (show) delete cur[rowKey(r.props)]
      else cur[rowKey(r.props)] = { id: r.props.id, name: r.props.name }
      return { ...h, [r.layer]: cur }
    })
  }

  function setAllFeatures(layer, rows, show) {
    setHidden((h) => ({ ...h, [layer]: show ? {} : Object.fromEntries(rows.map((r) => [rowKey(r.props), { id: r.props.id, name: r.props.name }])) }))
  }

  // highlight selection
  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    const p = selected?.props
    highlight(map, items, p && !selected.mine ? { layer: selected.layer, key: p.id ? 'id' : 'name', value: p.id ?? p.name } : null)
  }, [selected, ready, items, data])

  // search index across loaded features
  const index = useMemo(() => {
    const out = []
    for (const it of items) {
      const d = data[it.id]
      if (!d) continue
      const src = d.pts || d.line || d.label_only || d.poly
      const polyById = new Map()
      if (d.poly) for (const f of d.poly.features) polyById.set(f.properties.id ?? f.properties.name, f)
      // a marker with core areas (elephant reserves) is framed together with its parks
      const coreBox = new Map()
      if (d.core) for (const f of d.core.features) {
        for (const id of String(f.properties.ers || '').split('|').filter(Boolean)) {
          const b = bboxOf(f.geometry), c = coreBox.get(id)
          coreBox.set(id, c ? [Math.min(c[0], b[0]), Math.min(c[1], b[1]), Math.max(c[2], b[2]), Math.max(c[3], b[3])] : b)
        }
      }
      for (const f of src.features) {
        const p = f.properties
        if (!p?.name || !f.geometry) continue
        const poly = polyById.get(p.id ?? p.name)
        let bbox = bboxOf((poly || f).geometry)
        const cb = coreBox.get(p.id)
        if (cb) bbox = [Math.min(bbox[0], cb[0]), Math.min(bbox[1], cb[1]), Math.max(bbox[2], cb[2]), Math.max(bbox[3], cb[3])]
        out.push({ layer: it.id, layerLabel: it.label, color: it.color, props: p, bbox,
          // where it is, to notice that a place being added is on the map already (regions and borders are too wide for that)
          pt: f.geometry.type === 'Point' && !it.label_only && !it.base && !it.timeSlider ? f.geometry.coordinates : null,
          path: /Line/.test(f.geometry.type) && !it.refLine ? f.geometry : null,
          area: !it.base && !it.timeSlider && /Polygon/.test((poly || f).geometry.type) ? (poly || f).geometry : null })
      }
    }
    return out.sort((a, b) => a.props.name.localeCompare(b.props.name))
  }, [data, items])

  // /show and /hide from the command bar act on individual features
  const featCmd = useRef(null)
  featCmd.current = (c) => {
    const say = (tone, text) => window.dispatchEvent(new CustomEvent('commandbar:msg', { detail: { tone, text } }))
    const found = [], missing = []
    for (const name of c.names) {
      const hits = matchFeatures(index, name)
      if (!hits.length) missing.push(name)
      else if (hits.length > 15) missing.push(`${name} (${hits.length} matches, be more specific)`)
      else found.push(...hits)
    }
    if (!found.length) { say('err', `Nothing on this map matches ${missing.join(', ')}`); return }
    const show = c.action === 'show'
    setHidden((h) => {
      const next = { ...h }
      for (const r of found) {
        const cur = { ...(next[r.layer] || {}) }
        if (show) delete cur[rowKey(r.props)]
        else cur[rowKey(r.props)] = { id: r.props.id, name: r.props.name }
        next[r.layer] = cur
      }
      return next
    })
    if (show) {
      setVisible((v) => ({ ...v, ...Object.fromEntries(found.map((r) => [r.layer, true])) }))
      if (found.length === 1) focus(found[0])
      else {
        const map = mapRef.current
        const b = found.reduce((a, r) => [Math.min(a[0], r.bbox[0]), Math.min(a[1], r.bbox[1]), Math.max(a[2], r.bbox[2]), Math.max(a[3], r.bbox[3])],
          [Infinity, Infinity, -Infinity, -Infinity])
        map?.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: mapPadding(map, { top: 80, bottom: 80, left: panelOpen ? 380 : 60, right: 60 }), maxZoom: 9, duration: 900 })
      }
    } else if (selected && found.some((r) => r.layer === selected.layer && r.props.name === selected.props.name)) setSelected(null)
    const names = [...new Set(found.map((r) => `${r.props.name}`))]
    say(missing.length ? 'err' : 'ok', `${show ? 'Showing' : 'Hidden'}: ${names.slice(0, 4).join(', ')}${names.length > 4 ? ` +${names.length - 4} more` : ''}` +
      (missing.length ? ` · not found: ${missing.join(', ')}` : ''))
  }
  useEffect(() => {
    window.__atlasIndex = index
    const on = (e) => featCmd.current(e.detail)
    window.addEventListener('atlas:features', on)
    // a /show or /hide typed on another page waits for this map's features to load
    if (window.__atlasPendingFeatures && index.length) {
      const c = window.__atlasPendingFeatures
      window.__atlasPendingFeatures = null
      featCmd.current(c)
    }
    return () => { window.removeEventListener('atlas:features', on); if (window.__atlasIndex === index) window.__atlasIndex = null }
  }, [index, data, items])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2) return []
    const names = index.filter((r) => r.props.name.toLowerCase() === q)
    const related = index.filter((r) => r.props.name.toLowerCase() !== q && (
      r.props.name.toLowerCase().includes(q) || (r.props.state || '').toLowerCase().includes(q) ||
      (r.props.river || '').toLowerCase().includes(q)
    ))
    const matches = [...names, ...related]
    // Allow a small typo when no direct match is found.
    return (matches.length ? matches : index.filter((r) => fuzzyName(r.props.name, q))).slice(0, 40)
  }, [query, index])

  function focus(r, draft) {
    const map = mapRef.current
    if (isMobileMap()) setPanelOpen(false)
    setVisible((v) => ({ ...v, [r.layer]: true }))
    if (hidden[r.layer]?.[rowKey(r.props)]) toggleFeature(r, true)
    openInfo({ layer: r.layer, props: r.props, draft })
    if (!map) return
    const [x0, y0, x1, y1] = r.bbox
    const padding = mapPadding(map, { top: 80, bottom: 80, left: panelOpen ? 380 : 60, right: 400 }, 0.36)  // the place card opens on the right
    if (r.area && showSmall(map, r.bbox, padding.left)) return
    if (x1 - x0 < 0.02 && y1 - y0 < 0.02) {
      const offset = isMobileMap() ? [(padding.left - padding.right) / 2, (padding.top - padding.bottom) / 2] : [0, 0]
      map.flyTo({ center: [x0, y0], zoom: Math.max(map.getZoom(), 8), duration: 900, offset })
    } else map.fitBounds([[x0, y0], [x1, y1]], { padding, maxZoom: 10, duration: 900 })
  }

  const q = query.trim().toLowerCase()
  const mineFound = q.length < 2 ? [] : mine.places.filter((p) => p.name.toLowerCase().includes(q) || p.text.toLowerCase().includes(q))
  const selectedMine = selected?.mine && mine.places.find((p) => p.id === selected.mine)

  const counts = useMemo(() => {
    const c = {}
    for (const it of items) {
      const d = data[it.id]
      if (d) c[it.id] = (d.pts || d.line || d.label_only || d.poly).features.length
    }
    return c
  }, [data, items])

  const indexLayers = items.filter((it) => !it.base && visible[it.id] && counts[it.id])

  // "Only this layer": hide every other layer (base boundaries stay); pressing it again brings the others back
  const soloPrev = useRef(null)
  const soloId = (() => {
    const on = items.filter((i) => !i.base && visible[i.id])
    return on.length === 1 ? on[0].id : null
  })()
  function solo(it) {
    if (soloId === it.id && soloPrev.current) { setVisible(soloPrev.current); soloPrev.current = null; return }
    soloPrev.current = visible
    setVisible((v) => applyLayerCmd(items, v, { mode: 'only', on: [it.id] }))
  }
  const SoloBtn = ({ it }) => (
    <button type="button" className={`jump-btn solo-btn${soloId === it.id ? ' is-on' : ''}`}
      title={soloId === it.id ? 'Show the other layers again' : `Show only ${it.label}`}
      aria-label={soloId === it.id ? 'Show the other layers again' : `Show only ${it.label} on the map`} aria-pressed={soloId === it.id}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); solo(it) }}>
      <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <circle cx="8" cy="8" r="5.5" /><circle cx="8" cy="8" r="2" fill="currentColor" />
      </svg>
    </button>
  )

  // Layers -> Selected layers: turn the layer on, open its list in the Selected layers tab
  function goIndex(it) {
    setVisible((v) => ({ ...v, [it.id]: true }))
    setOpenIdx((o) => ({ ...o, [it.id]: true }))
    setTab('index')
    setJump({ tab: 'index', id: it.id, t: Date.now() })
  }
  // Index -> Layers: back to the layer's row in the Layers tab
  function goLayers(it) {
    setTab('layers')
    setJump({ tab: 'layers', id: it.id, t: Date.now() })
  }
  useEffect(() => {
    if (!jump || jump.tab !== tab) return
    const el = document.getElementById(`${jump.tab === 'index' ? 'idx' : 'lyr'}-${jump.id}`)
    if (!el) return
    el.scrollIntoView({ block: jump.tab === 'index' ? 'start' : 'center', behavior: 'smooth' })
    el.classList.remove('is-flash'); void el.offsetWidth; el.classList.add('is-flash')
  }, [jump, tab, indexLayers.length])

  return (
    <div ref={atlasRef} className={`atlas${region === 'india' && selStates.length ? ' has-states' : ''}${panelOpen ? ' has-browser' : ''}${selected || adding ? ' has-info' : ''}`}>
      <div className="atlas__mobile-tools" role="group" aria-label="Map controls">
        <div className="seg" aria-label="Map region" role="group">
          <button aria-pressed={region === 'india'} className={region === 'india' ? 'is-on' : ''} onClick={() => navigate('/essentials/maps/india')}>India</button>
          <button aria-pressed={region === 'world'} className={region === 'world' ? 'is-on' : ''} onClick={() => navigate('/essentials/maps/world')}>World</button>
        </div>
        <button className="atlas__browse" aria-expanded={panelOpen} aria-controls="atlas-browser"
          onClick={() => setPanelOpen((open) => !open)}>{panelOpen ? 'Close browser' : 'Search & layers'}</button>
      </div>
      <aside id="atlas-browser" inert={!panelOpen ? '' : undefined} className={`atlas__panel ${panelOpen ? '' : 'is-collapsed'}`}>
        <SheetGrip label="Search and layers" peek={84} />
        <div className="atlas__head">
          <Link to="/essentials" className="crumb">Essentials / Atlas</Link>
          <div className="seg">
            <button className={region === 'india' ? 'is-on' : ''} onClick={() => navigate('/essentials/maps/india')}>India</button>
            <button className={region === 'world' ? 'is-on' : ''} onClick={() => navigate('/essentials/maps/world')}>World</button>
          </div>
          <div className="search">
            <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden><path fill="currentColor" d="M8.5 3a5.5 5.5 0 1 0 3.4 9.83l3.63 3.64 1.06-1.06-3.63-3.64A5.5 5.5 0 0 0 8.5 3Zm0 1.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z" /></svg>
            <input aria-label="Search map features" value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder={region === 'india' ? 'Search parks, rivers, passes, states…' : 'Search countries, seas, ranges…'} />
            {query && <button className="search__x" onClick={() => setQuery('')} aria-label="Clear">×</button>}
          </div>
        </div>

        {results.length > 0 || mineFound.length > 0 ? (
          <div className="results">
            {mineFound.map((p) => (
              <button key={p.id} className="result" onClick={() => openMine(p)}>
                <span className="dot" style={{ background: MINE_COLOR }} />
                <span className="result__name">{p.name}</span>
                <span className="result__meta">Your place</span>
              </button>
            ))}
            {results.map((r, i) => (
              <button key={i} className="result" onClick={() => focus(r)}>
                <span className="dot" style={{ background: r.color }} />
                <span className="result__name">{r.props.name}</span>
                <span className="result__meta">{r.layerLabel}{r.props.state ? ` · ${r.props.state}` : ''}</span>
              </button>
            ))}
          </div>
        ) : query.trim().length >= 2 ? (
          <div className="empty">No matches.
            <button type="button" className="mine__new" onClick={() => startAdding()}><PinIcon plus /> Add your own place</button>
          </div>
        ) : (
          <>
            <div className="tabs">
              <button className={tab === 'layers' ? 'is-on' : ''} onClick={() => setTab('layers')}>Layers</button>
              <button className={tab === 'index' ? 'is-on' : ''} onClick={() => setTab('index')}>Selected layers</button>
            </div>
            {tab === 'layers' ? (
              <div className="layers">
                <MyPlacesList places={mine.places} notes={mine.notes.filter((n) => n.r === region)} shown={mineShown} setShown={setMineShown}
                  onAdd={() => startAdding()} onPlace={openMine} onNote={openNote} />
                {groups.map((g) => {
                  const onCount = g.items.filter((it) => visible[it.id]).length
                  const all = onCount === g.items.length
                  return (
                  <section key={g.group} className="layer-group">
                    <div className="layer-group__head">
                      <h3>{g.group}</h3>
                      <input type="checkbox" className={`group-switch${onCount && !all ? ' is-mixed' : ''}`} checked={all}
                        aria-label={`Show all ${g.group}`} title={all ? `Hide all ${g.group.toLowerCase()}` : `Show all ${g.group.toLowerCase()}`}
                        onChange={() => setVisible((v) => ({ ...v, ...Object.fromEntries(g.items.map((it) => [it.id, !all])) }))} />
                    </div>
                    {g.items.map((it) => (
                      <label key={it.id} id={`lyr-${it.id}`} className="layer">
                        <input type="checkbox" checked={!!visible[it.id]}
                          onChange={(e) => setVisible((v) => ({ ...v, [it.id]: e.target.checked }))} />
                        <Swatch it={it} />
                        <span className="layer__name">{it.label}</span>
                        <span className="layer__count">{counts[it.id] ?? ''}</span>
                        {!it.base && <SoloBtn it={it} />}
                        {!it.base && (
                          <button type="button" className="jump-btn" title={`List ${it.label} in Selected layers`} aria-label={`List ${it.label} in Selected layers`}
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); goIndex(it) }}>
                            <IndexIcon />
                          </button>
                        )}
                      </label>
                    ))}
                  </section>
                  )
                })}
                <section className="layer-group">
                  <h3>Base</h3>
                  <label className="layer">
                    <input type="checkbox" checked={hillshade} onChange={(e) => setHillshade(e.target.checked)} />
                    <span className="swatch swatch--relief" />
                    <span className="layer__name">Relief shading</span>
                  </label>
                </section>
              </div>
            ) : (
              <div className="index">
                {!indexLayers.length && <p className="empty">Switch layers on in the Layers tab: each one you select is listed here with its places, to show, hide or find one by one.</p>}
                {indexLayers.map((it) => {
                  const rows = index.filter((r) => r.layer === it.id && (!stateScoped(it) || inSelStates(r.props)))
                  const h = hidden[it.id] || {}
                  const nHidden = rows.filter((r) => h[rowKey(r.props)]).length
                  const open = !!openIdx[it.id]
                  return (
                    <section key={it.id} id={`idx-${it.id}`} className={`index__layer${open ? ' is-open' : ''}`}>
                      <div className="index__head">
                        <button className="index__expand" onClick={() => setOpenIdx((o) => ({ ...o, [it.id]: !open }))} aria-expanded={open}>
                          <span className="index__caret">{open ? '▾' : '▸'}</span>
                          <Swatch it={it} />
                          <span className="index__label">{it.label}</span>
                          <span className="layer__count">{rows.length - nHidden}/{rows.length}</span>
                        </button>
                        <input type="checkbox" className={`group-switch${nHidden && nHidden < rows.length ? ' is-mixed' : ''}`} checked={!nHidden}
                          aria-label={`Show every ${it.label}`} title={nHidden ? 'Show all' : 'Hide all'}
                          onChange={() => setAllFeatures(it.id, rows, !!nHidden)} />
                        <SoloBtn it={it} />
                        <button type="button" className="jump-btn" title={`Back to ${it.label} in Layers`} aria-label={`Back to ${it.label} in Layers`}
                          onClick={() => goLayers(it)}>
                          <LayersIcon />
                        </button>
                      </div>
                      {open && groupRows(rows).map(([k, rs]) => (
                        <div key={k} className="index__group">
                          <h4>{k}</h4>
                          {rs.map((r, i) => {
                            const on = !h[rowKey(r.props)]
                            return (
                              <div key={i} className={`index__row${on ? '' : ' is-off'}`}>
                                <input type="checkbox" checked={on} onChange={(e) => toggleFeature(r, e.target.checked)} aria-label={`Show ${r.props.name}`} />
                                <button className="index__name" onClick={() => focus(r)}>{r.props.name}</button>
                              </div>
                            )
                          })}
                        </div>
                      ))}
                    </section>
                  )
                })}
              </div>
            )}
          </>
        )}
        {err && <p className="error">{err}</p>}
      </aside>

      <button className="panel-toggle" onClick={() => setPanelOpen((o) => !o)} aria-label="Toggle panel" aria-expanded={panelOpen} aria-controls="atlas-browser">
        {panelOpen ? '‹' : '›'}
      </button>

      <div ref={mapEl} className="atlas__map" />
      <ModeSwitch region={region} mode="read" />
      {ready && items.some((it) => visible[it.id] && !it.base && !data[it.id] && !failedRef.current.has(it.id)) && (
        <div className="atlas__busy" role="status"><Spinner size={14} /> Loading layers…</div>
      )}
      {ready && items.some((it) => it.timeSlider && visible[it.id]) && (
        <YearSlider year={histYear} setYear={setHistYear} onFocus={focusKingdom}
          kingdoms={data[items.find((it) => it.timeSlider).id]?.pts?.features} />
      )}
      {ready && pickerOn && <GroupPicker info={groupInfo} sel={groupSel} setSel={setGroupSel} picked={pickedCountry} onPick={pickCountry} />}
      {!ready && <div className="loading" role="status">
        {mapUnavailable ? 'The interactive map is unavailable. You can still search and browse places.' : <><Spinner size={16} /> Loading map…</>}
      </div>}

      {region === 'india' && selStates.length > 0 && (
        <aside className={`state-side${stateAside || selected ? ' is-aside' : ''}`} aria-hidden={stateAside || selected ? true : undefined}>
          <SheetGrip label="State profile" peek={110} />
          <div className="state-side__bar">
            <div className="state-chips">
              {selStates.map((n) => (
                <span key={n} className={`state-chip${n === activeState ? ' is-on' : ''}`}>
                  <button onClick={() => { setActiveState(n); fitStates([n]) }}>{n}</button>
                  <button className="state-chip__x" onClick={() => removeState(n)} aria-label={`Remove ${n}`}>×</button>
                </span>
              ))}
            </div>
            <button className="state-side__clear" onClick={clearStates}>Clear</button>
            <button className="state-side__aside" onClick={() => setStateAside(true)} aria-label="Move the state profile to the side" title="Move to the side">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m6 4 4 4-4 4M13 3v10" /></svg>
            </button>
          </div>
          {activeState && <StatePanel key={activeState} name={activeState} onPick={pickByName} onOpenState={openState} />}
          <p className="state-side__hint">Double-click more states to compare; click anywhere outside them to clear. The panel shows the most recently picked one.</p>
        </aside>
      )}

      {region === 'india' && selStates.length > 0 && stateAside && !selected && (
        <button type="button" className="state-tab" onClick={() => setStateAside(false)} aria-label="Show the state profile">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m10 4-4 4 4 4" /></svg>
          <span>{activeState || selStates[selStates.length - 1]}{selStates.length > 1 ? ` +${selStates.length - 1}` : ''}</span>
        </button>
      )}

      {ready && !adding && (
        <button type="button" className="mine__open" onClick={() => startAdding()} title="Add your own place"><PinIcon size={18} plus /><span>Add a place</span></button>
      )}
      {adding && (
        <AddPlace key={`${region}${adding.edit?.id || ''}`} map={mapRef.current} region={region} tapRef={tapRef} index={index} places={mine.places} edit={adding.edit}
          onClose={() => setAdding(null)} onUse={goExisting} onSaved={(id) => { setAdding(null); openInfo({ mine: id }) }} />
      )}
      {selectedMine && <InfoCard key={selectedMine.id} sel={{ props: {} }} items={items} onClose={closeInfo} onBack={returnTo.current ? backFromInfo : null}>
        <MyPlace place={selectedMine} onEdit={() => startAdding(selectedMine)} onDeleted={closeInfo} />
      </InfoCard>}
      {selected && !selected.mine && <InfoCard sel={selected} items={items} onClose={closeInfo} onBack={returnTo.current ? backFromInfo : null}
        onState={region === 'india' && selected.layer === 'states' ? () => openState(selected.props.name) : null}
        note={<MyNote key={`${noteId(region, selected.layer, selected.props)}${selected.draft || ''}`} region={region} layer={selected.layer} p={selected.props} notes={mine.notes} draft={selected.draft} />} />}
    </div>
  )
}

// children: a card of its own content (the user's places). note: the user's description, under the map's facts
function InfoCard({ sel, items, onClose, onBack, onState, note, children }) {
  const p = sel.props
  const it = items.find((i) => i.id === sel.layer)
  const dock = useDragDock('upscatlas.infoPos', 'Move the place details (drag, or arrow keys). Double-click to put it back.')
  return (
    <div className="info" {...dock.dockProps}>
      <SheetGrip label="Place details" peek={104} />
      <div className="info__bar">
        {onBack && (
          <button type="button" className="info__back" onClick={onBack} title="Back to where you were">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M10 3 5 8l5 5" /></svg>
            Back
          </button>
        )}
        <span className="info__grip" {...dock.handleProps}><i /><i /><i /><i /><i /><i /></span>
        <button className="info__x" onClick={onClose} aria-label="Close place details">×</button>
      </div>
      {children || (
        <>
          <span className="info__kind" style={{ color: it?.color }}>{it?.label || p.type}</span>
          <h2>{p.name}</h2>
          <PlaceFacts p={p} />
        </>
      )}
      {note}
      {onState && <button className="btn btn--primary info__state" onClick={onState}>View state profile</button>}
      {onState && <p className="info__hint">Tip: double-click (or double-tap) states to select one or more; their profiles open on the right.</p>}
    </div>
  )
}

function IndexIcon() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M6 4h7M6 8h7M6 12h7" /><circle cx="3" cy="4" r=".6" fill="currentColor" /><circle cx="3" cy="8" r=".6" fill="currentColor" /><circle cx="3" cy="12" r=".6" fill="currentColor" />
    </svg>
  )
}

function LayersIcon() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M8 2 14.5 5.5 8 9 1.5 5.5Z" /><path d="M1.5 8.5 8 12l6.5-3.5" /><path d="M1.5 11.3 8 14.8l6.5-3.5" opacity=".6" />
    </svg>
  )
}

function Swatch({ it }) {
  const sign = it.icon || it.sign
  if (sign) return <span className="swatch swatch--sign"><Sign name={sign} color={it.color} /></span>
  return <span className={`swatch swatch--${it.refLine || it.dashLine ? 'dash' : it.line ? 'line' : it.label_only ? 'text' : 'area'}`} style={{ '--c': it.color }} />
}
