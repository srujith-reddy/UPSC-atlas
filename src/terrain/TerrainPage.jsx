import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ModeSwitch from '../maps/ModeSwitch.jsx'
import { YearSlider } from '../maps/MapExtras.jsx'
import SheetGrip from '../maps/SheetGrip.jsx'
import Sign from '../maps/Sign.jsx'
import PlaceFacts from '../maps/PlaceFacts.jsx'
import StatePanel from '../maps/StatePanel.jsx'
import Icon from '../icons.jsx'
import Spinner from '../Spinner.jsx'
import { mountTerrain } from './engine.js'
import { BORDER, GROUPS, HOME, HOME_TALL, iconOf, ITEMS, keyOf, sameAs, toMark, viewOf } from './places.js'
import './terrain.css'

// India in 3D: real heights and satellite colour, with the atlas's own borders, rivers and places on top.
const PHONE = '(max-width: 820px)'
const isPhone = () => window.matchMedia(PHONE).matches
const TIPS = 'upscatlas.terrainTips'
const cache = new Map()
const getJSON = (path) => {
  if (!cache.has(path)) {
    const p = fetch(`/data/${path}`).then((r) => { if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.json() })
    p.catch(() => cache.delete(path))
    cache.set(path, p)
  }
  return cache.get(path)
}
async function marksOf(it) {
  const path = it.labels || it.pts || it.label_only
  if (!path) return []
  const fc = await getJSON(path)
  return fc.features.filter((f) => f.geometry?.type === 'Point' && f.properties?.name && (!it.where || it.where.values.includes(f.properties[it.where.key]))).map((f) => toMark(it, f))
}
// what is drawn of a place on the land: its shape, its whole river, its state
const idOf = (p) => p.id ?? p.name
async function shapeOf(m) {
  const it = ITEMS.find((i) => i.id === m.layer), path = it.line || it.shape?.file
  if (!path) return []
  return (await getJSON(path)).features.filter((f) => f.geometry && (m.layer === 'er' ? f.properties.ers?.includes(`|${m.props.id}|`) : idOf(f.properties) === idOf(m.props) || (it.line && f.properties.name === m.props.name)))
}
async function boxOf(m) {
  const b = [180, 90, -180, -90]
  const eat = (c) => { if (typeof c[0] === 'number') { b[0] = Math.min(b[0], c[0]); b[1] = Math.min(b[1], c[1]); b[2] = Math.max(b[2], c[0]); b[3] = Math.max(b[3], c[1]) } else c.forEach(eat) }
  for (const f of await shapeOf(m)) eat(f.geometry.coordinates)
  return b[0] < b[2] ? b : null
}
// is this one of the layer's things, and does it stand in the chosen year?
const shownIn = (it, p, year) => (!it.where || it.where.values.includes(p[it.where.key])) && (!it.timeSlider || (p.from <= year && p.to >= year))
const within = (g, x, y) => {
  let inside = false
  for (const p of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) for (const r of p) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) inside = !inside
  return inside
}
// some 200 points spread over a state, to tell which kingdoms and soils lie on it
const dotted = (g) => {
  const b = [180, 90, -180, -90], out = []
  for (const q of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) for (const [x, y] of q[0]) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y) }
  for (let i = 0; i < 20; i++) for (let k = 0; k < 20; k++) { const x = b[0] + ((i + 0.5) / 20) * (b[2] - b[0]), y = b[1] + ((k + 0.5) / 20) * (b[3] - b[1]); if (within(g, x, y)) out.push([x, y]) }
  return out
}
const spread = (g) => { // rough size, to prefer the smaller of two areas that overlap
  let n = 0
  for (const p of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) for (let r = p[0], i = 0, j = r.length - 1; i < r.length; j = i++) n += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1])
  return Math.abs(n)
}
// what lies under a point of the land: a river close by, else the smallest area there that is switched on
async function under(at, on, year, off) {
  const kx = 111.3 * Math.cos((at.lat * Math.PI) / 180)
  if (on.rivers) {
    let best = null, near = at.km
    const pad = at.km / 90, it = ITEMS.find((i) => i.id === 'rivers')
    for (const f of (await getJSON(it.line)).features) {
      if (sameAs(off.rivers, 'rivers', f.properties)) continue
      if ((f.properties.lk || 0) < 600 && at.far > 450) continue // not drawn from this far
      for (const l of f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates) for (let i = 1; i < l.length; i++) {
        const a = l[i - 1], b = l[i]
        if (Math.max(a[1], b[1]) < at.lat - pad || Math.min(a[1], b[1]) > at.lat + pad || Math.max(a[0], b[0]) < at.lon - pad || Math.min(a[0], b[0]) > at.lon + pad) continue
        const ax = (a[0] - at.lon) * kx, ay = (a[1] - at.lat) * 111.3, dx = (b[0] - a[0]) * kx, dy = (b[1] - a[1]) * 111.3
        const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(ax + dx * t, ay + dy * t)
        if (d < near) { near = d; best = f }
      }
    }
    if (best) return { it, f: best }
  }
  let best = null, size = Infinity
  for (const it of ITEMS) {
    if (!on[it.id] || !it.shape || it.id === 'stateTint') continue
    for (const f of (await getJSON(it.shape.file).catch(() => ({ features: [] }))).features) {
      if (!/Polygon/.test(f.geometry?.type) || (it.shape.kind && f.properties.kind !== it.shape.kind) || (!it.shape.kind && !shownIn(it, f.properties, year)) || sameAs(off[it.id], it.id, f.properties)) continue
      if (within(f.geometry, at.lon, at.lat)) { const s = spread(f.geometry); if (s < size) { size = s; best = { it, f } } }
    }
  }
  return best
}
// the state or union territory at a point of the land; close by will do for the smallest
async function stateAt(at) {
  const fs = (await getJSON('india/states.geojson')).features, dy = at.km / 111.3, dx = dy / Math.cos((at.lat * Math.PI) / 180)
  for (const [x, y] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const f = fs.filter((s) => within(s.geometry, at.lon + x * dx, at.lat + y * dy)).sort((a, b) => spread(a.geometry) - spread(b.geometry))[0]
    if (f) return f
  }
  return null
}
const inGroups = (ms) => { // as in the index of the flat map: by state, or by what the place belongs to
  const g = {}
  for (const m of ms) (g[m.props.state || m.props.system || m.props.region || m.props.country || m.props.kind || ''] ||= []).push(m)
  return Object.entries(g).sort(([a], [b]) => a.localeCompare(b)).map(([k, l]) => [k, l.sort((a, b) => a.props.name.localeCompare(b.props.name))])
}
const ORDER = ['stateTint', 'soils', 'plains', 'plateaus', 'deserts', 'coasts', 'h-kingdoms', 'h-mahajanapadas', 'ranges', 'hills', 'br', 'er', 'tr', 'np', 'ramsar', 'glaciers', 'lakes']
const SIGNS = [...new Set(ITEMS.map(iconOf).filter(Boolean))]
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const compass = (yaw) => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round((((-yaw * 180) / Math.PI) % 360 + 360) / 45) % 8]
const km = (v) => (v >= 100 ? Math.round(v).toLocaleString('en-IN') : v.toFixed(1))

export default function TerrainPage() {
  const navigate = useNavigate()
  const signs = useRef(null), pickRef = useRef(null), drawn = useRef(new Set()), picking = useRef(0)
  const canvas = useRef(null), names = useRef(null), dblRef = useRef(null), world = useRef(null), needle = useRef(null), needle2 = useRef(null), page = useRef(null), readout = useRef(null)
  const [broken, setBroken] = useState(null)      // 'webgl' | 'lost'
  const [offline, setOffline] = useState(false)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(true)
  const [panel, setPanel] = useState(() => !isPhone())
  const [tab, setTab] = useState('layers') // layers, chosen, settings
  const [query, setQuery] = useState('')
  const [on, setOn] = useState(() => Object.fromEntries(ITEMS.map((i) => [i.id, i.on])))
  const [marks, setMarks] = useState({})          // layer id -> its places
  const [card, setCard] = useState(null)          // the place that was tapped or searched
  const [year, setYear] = useState(-250)          // of "Kingdoms through time"
  const [colours, setColours] = useState(true)    // areas filled with colour, or only their borders
  const [off, setOff] = useState({})              // layer id -> { place key: true }, the places taken off one by one
  const offRef = useRef(off)
  const [open, setOpen] = useState({})            // layer id -> its places are listed
  const [lifted, setLifted] = useState(null)      // the state that is raised off the land
  const [style, setStyle] = useState({})         // layer id -> { fill: 0..1, names: false, icons: true }; icons are off until asked for
  const [heights, setHeights] = useState(1.5)
  const [mode, setMode] = useState('move')
  const [tips, setTips] = useState(() => { try { return !localStorage.getItem(TIPS) } catch { return true } })
  const [touch] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const info = card
  const options = (
    <>
      <div className="seg" role="group" aria-label="Colours of areas">
        <span>Area colours</span>
        <button aria-pressed={!colours} className={colours ? '' : 'is-on'} onClick={() => setColours(false)}>Off</button>
        <button aria-pressed={colours} className={colours ? 'is-on' : ''} onClick={() => setColours(true)}>On</button>
      </div>
      <div className="seg" role="group" aria-label="What dragging does">
        <button aria-pressed={mode === 'move'} className={mode === 'move' ? 'is-on' : ''} onClick={() => setMode('move')}>Drag to move</button>
        <button aria-pressed={mode === 'look'} className={mode === 'look' ? 'is-on' : ''} onClick={() => setMode('look')}>Drag to look</button>
      </div>
      <div className="seg t3-heights" role="group" aria-label="How tall heights are drawn">
        <span>Heights</span>
        {[1, 1.5, 3].map((k) => <button key={k} aria-pressed={heights === k} className={heights === k ? 'is-on' : ''} title={k === 1 ? 'True to scale' : `Drawn ${k} times taller than they are`} onClick={() => setHeights(k)}>{k === 1 ? 'True' : `×${k}`}</button>)}
      </div>
    </>
  )
  const aim = useRef(null) // where to, last asked for
  const go = (...to) => { aim.current = to; world.current?.goTo(...to) }
  const home = () => (canvas.current.clientWidth < canvas.current.clientHeight ? HOME_TALL : HOME)

  useEffect(() => {
    let w
    try {
      w = mountTerrain({
        canvas: canvas.current, layer: names.current,
        icon: (name) => signs.current?.querySelector(`[data-sign="${name}"] svg`)?.cloneNode(true),
        onLoading: ({ failed, pending, arrived }) => {
          if (failed) { setOffline(true); return }
          setBusy(pending > 0)
          if (arrived >= 6 || (arrived && !pending)) setReady(true)
          if (!pending) setOffline(false)
        },
        onView: (v) => {
          for (const n of [needle, needle2]) if (n.current) n.current.style.transform = `rotate(${v.yaw}rad)`
          if (readout.current) readout.current.textContent = `${Math.abs(v.lat).toFixed(2)}°N ${v.lon.toFixed(2)}°E · ground ${v.ground.toLocaleString('en-IN')} m · ${km(v.above)} km up · facing ${compass(v.yaw)}`
        },
        onPick: (m, at) => pickRef.current(m, at),
        onDouble: (at) => dblRef.current(at),
        onLost: () => setBroken('lost'),
      })
    } catch (e) { console.warn(e); setBroken('webgl'); return }
    world.current = w
    if (import.meta.env.DEV || /[?&]debug3d/.test(window.location.search)) window.__terrain = w
    w.setInset(panel && !isPhone() ? 352 : 0)
    // opens from high above and settles into place
    w.goTo({ ...home(), far: home().far * 1.3, yaw: -0.22, pitch: -1.3 }, { jump: true })
    setTimeout(() => { if (world.current === w) w.goTo(...(aim.current || [home()])) }, 120) // a place chosen before the land was there is flown to now
    for (const id of ['outline', 'states', 'rivers']) getJSON(ITEMS.find((i) => i.id === id).line).then((fc) => { if (world.current === w) w.lines(id, fc) }).catch(() => {})
    return () => { world.current = null; w.dispose() }
  }, [])

  // places: those shown first, the rest when someone searches
  const asked = useRef(new Set())
  const load = (list) => list.filter((it) => !asked.current.has(it.id)).forEach((it) => {
    asked.current.add(it.id)
    marksOf(it).then((m) => setMarks((all) => ({ ...all, [it.id]: m }))).catch(() => asked.current.delete(it.id))
  })
  useEffect(() => { load(ITEMS.filter((i) => on[i.id])) }, [on])
  useEffect(() => { // the rest in the background, for the counts and the search
    if (!ready) return
    const t = setTimeout(() => load(ITEMS), 2500)
    return () => clearTimeout(t)
  }, [ready])
  const finding = query.trim().length >= 2
  useEffect(() => { if (finding) load(ITEMS) }, [finding])

  useEffect(() => {
    const list = ITEMS.filter((i) => on[i.id]).flatMap((i) => (i.timeSlider ? (marks[i.id] || []).filter((m) => shownIn(i, m.props, year)) : marks[i.id] || []).filter((m) => !off[i.id]?.[m.key]).map((m) => ({ ...m, mute: style[i.id]?.names === false, bare: !style[i.id]?.icons })))
    if (card && !list.some((m) => m.key === card.key)) list.push({ ...card, bare: !style[card.layer]?.icons })
    world.current?.setMarks(list)
    world.current?.choose(card && card.props.name !== lifted?.properties.name ? card.key : null)
  }, [on, marks, card, year, style, off, lifted])
  useEffect(() => { world.current?.raise(lifted && [lifted], lifted?.properties.name) }, [lifted])
  useEffect(() => { // rivers and borders without those taken off
    const was = offRef.current
    offRef.current = off
    for (const it of ITEMS) if (it.line && off[it.id] !== was[it.id]) getJSON(it.line).then((fc) => { if (offRef.current === off) world.current?.lines(it.id, { features: fc.features.filter((f) => shownIn(it, f.properties, year) && !sameAs(off[it.id], it.id, f.properties)) }) }).catch(() => {})
  }, [off])
  useEffect(() => { // only the picked river, area or place glows
    if (!card || (card.state && card.props.name === lifted?.properties.name)) { world.current?.glow(null); return }
    let old = false
    shapeOf(card).catch(() => []).then((fs) => { if (!old) world.current?.glow(fs, card.layer === 'rivers' ? '#38c8ff' : card.state ? '#ffd45e' : card.color) })
    return () => { old = true }
  }, [card, lifted])
  useEffect(() => {
    world.current?.show(on)
    for (const id of ['waterways', 'ref-tropic', 'ref-meridian']) if (on[id] && !drawn.current.has(id)) {
      const it = ITEMS.find((i) => i.id === id)
      drawn.current.add(id)
      getJSON(it.line).then((fc) => world.current?.lines(id, { features: fc.features.filter((f) => shownIn(it, f.properties) && !sameAs(offRef.current[id], id, f.properties)) })).catch(() => drawn.current.delete(id))
    }
  }, [on])
  // the shapes of the areas that are switched on, largest kinds lowest
  useEffect(() => {
    let old = false
    const list = [...ITEMS].filter((i) => on[i.id] && i.shape).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id))
    Promise.all(list.map((it) => getJSON(it.shape.file).then((fc) => {
      const { kind, fill, approx, colour } = it.shape
      const fs = fc.features.filter((f) => (!kind || f.properties.kind === kind) && (kind || shownIn(it, f.properties, year)) && !sameAs(off[it.id], it.id, f.properties))
      return { fc: { features: fs }, fill: colours ? Math.max(0.02, fill * 2 * (style[it.id]?.fill ?? 0.5)) : 0.02, approx, colour: colour || ((p) => (it.colorBy && p[it.colorBy]) || it.color) }
    }).catch(() => null))).then((l) => { if (!old) world.current?.tints(l.filter(Boolean)) })
    return () => { old = true }
  }, [on, year, colours, style, off])
  useEffect(() => { world.current?.setHeights(heights) }, [heights])
  useEffect(() => { world.current?.setMode(mode) }, [mode])
  useEffect(() => {
    const fit = () => world.current?.setInset(isPhone() ? 0 : panel ? 352 : 0)
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [panel])

  useEffect(() => { // on a phone the view keeps to the part of the map above the open sheet
    const sheet = page.current?.querySelector(panel ? '.atlas__panel' : info ? '.info' : '.state-side')
    const tell = () => world.current?.setLow(sheet && isPhone() ? sheet.offsetHeight + 8 : 0)
    tell()
    if (!sheet) return
    const ro = new ResizeObserver(tell)
    ro.observe(sheet)
    return () => ro.disconnect()
  }, [panel, !!info, !!lifted])
  useEffect(() => { // as on the flat map: open beside the map, closed on a phone
    const m = window.matchMedia(PHONE), turn = () => setPanel(!m.matches)
    m.addEventListener('change', turn)
    return () => m.removeEventListener('change', turn)
  }, [])

  const results = useMemo(() => {
    const q = plain(query.trim())
    if (q.length < 2) return []
    const seen = new Set(), out = []
    for (const it of ITEMS) for (const m of marks[it.id] || []) {
      const n = plain(m.props.name)
      const score = n === q ? 0 : n.startsWith(q) ? 1 : n.includes(` ${q}`) ? 2 : n.includes(q) ? 3 : 9
      if (score > 3 || seen.has(m.key)) continue
      seen.add(m.key)
      out.push([score, m])
    }
    return out.sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name)).slice(0, 40).map((x) => x[1])
  }, [query, marks])

  const flying = useRef(0)
  // a click: on a name, or on the land where a river or an area is drawn; on empty land it lets go
  pickRef.current = async (m, at) => {
    const turn = ++picking.current
    if (lifted && (m ? !world.current?.onRaised(m) : !at || !world.current?.onRaised(at))) { setLifted(null); setCard(null); return } // a click elsewhere lets the state down
    if (!m && at) {
      const got = await under(at, on, year, off).catch(() => null)
      if (turn !== picking.current) return
      if (got) {
        const p = got.f.properties, all = got.it.id === 'er' ? (await marksOf(got.it)).filter((x) => p.ers?.includes(`|${x.props.id}|`)) : (await marksOf(got.it)).filter((x) => idOf(x.props) === idOf(p) || x.props.name === p.name)
        if (turn !== picking.current) return
        m = all.sort((a, b) => Math.hypot(a.lon - at.lon, a.lat - at.lat) - Math.hypot(b.lon - at.lon, b.lat - at.lat))[0] || toMark(got.it, { properties: p, geometry: { coordinates: [at.lon, at.lat] } })
        if (card?.key === m.key) m = null // a second click lets go
      }
    }
    setCard(m || null)
    if (m) { if (isPhone()) setPanel(false) }
  }
  // two clicks on a state lift it off the land; true when they did
  dblRef.current = (at) => {
    if (lifted && world.current?.onRaised(at)) return false
    const turn = ++picking.current
    if (at.lon < 67 || at.lon > 98 || at.lat < 5 || at.lat > 38) return false
    stateAt(at).then(async (f) => {
      if (turn !== picking.current || !f) return
      const m = (await marksOf(ITEMS.find((i) => i.id === 'states')).catch(() => [])).find((x) => x.props.name === f.properties.name)
      if (turn !== picking.current) return
      setLifted(f); setCard(null)
      if (isPhone()) { setPanel(false); if (m) boxOf(m).then((box) => { if (turn === picking.current) { const to = viewOf(m, box); go({ ...to, far: Math.min(3300, to.far * 1.7) }) } }).catch(() => {}) }
    }).catch(() => {})
    return true
  }
  useEffect(() => {
    if (!lifted) return
    const esc = (e) => { if (e.key === 'Escape') { setLifted(null); setCard(null) } }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [lifted])
  const liftState = (name) => {
    getJSON('india/states.geojson').then(async (fc) => {
      const f = fc.features.find((x) => x.properties.name === name)
      if (!f) return
      setLifted(f); setCard(null)
      if (isPhone()) setPanel(false)
      const m = (await marksOf(ITEMS.find((i) => i.id === 'states'))).find((x) => x.props.name === name), box = m && (await boxOf(m)), to = m && viewOf(m, box)
      if (to) go({ ...to, far: Math.min(3300, to.far * (isPhone() ? 1.7 : 1.25)) })
    }).catch(() => {})
  }
  // With a state raised, the Selected list holds that state's places alone. As on the flat map they are told by their
  // `st` tag ("|Gujarat|Rajasthan|"); a place without one, by where it lies or how much of the state its shape covers.
  const [covers, setCovers] = useState({}) // state -> layer -> keys of the shapes that lie on it
  useEffect(() => {
    if (!lifted) return
    const { name } = lifted.properties
    for (const it of ITEMS) if (on[it.id] && it.shape && it.id !== 'stateTint' && !covers[name]?.[it.id] && marks[it.id]?.some((m) => !m.props.st)) getJSON(it.shape.file).then((fc) => {
      const pts = dotted(lifted.geometry), keys = {}
      for (const f of fc.features) if (pts.filter(([x, y]) => within(f.geometry, x, y)).length > pts.length * 0.03) keys[keyOf(it.id, f.properties)] = true
      setCovers((c) => ({ ...c, [name]: { ...c[name], [it.id]: keys } }))
    }).catch(() => {})
  }, [lifted, on, marks, covers])
  const inLifted = (it, m) => {
    if (!lifted || it.refLine) return true
    const { name } = lifted.properties
    if (m.state) return m.props.name === name
    if (m.props.st) return m.props.st.replaceAll(' and ', ' & ').includes(`|${name}|`)
    return !!covers[name]?.[it.id]?.[m.key] || within(lifted.geometry, m.lon, m.lat)
  }
  // a place named in the state's profile: from a layer that is on, if it is in several
  const pickByName = (name) => {
    const found = ITEMS.flatMap((it) => (it.id === 'states' ? [] : marks[it.id] || [])).filter((m) => m.props.name === name)
    const m = found.find((x) => on[x.layer]) || found[0]
    if (m) goMark(m)
  }
  const goMark = (m) => {
    if (lifted && !world.current?.onRaised(m) && !inLifted(ITEMS.find((i) => i.id === m.layer), m)) setLifted(null)
    setCard(m)
    if (isPhone()) setPanel(false)
    const turn = ++flying.current // only the last place asked for counts
    Promise.race([boxOf(m).catch(() => null), new Promise((r) => { setTimeout(r, 1500) })]).then((box) => { if (turn === flying.current) go(viewOf(m, box), { see: true }) })
  }
  const goLayer = (it) => { // the view that takes in every place of a layer
    const ms = (marks[it.id] || []).filter((m) => shownIn(it, m.props, year))
    if (!ms.length || it.id === 'states') { goHome(); return }
    const b = [180, 90, -180, -90]
    for (const m of ms) { b[0] = Math.min(b[0], m.lon); b[1] = Math.min(b[1], m.lat); b[2] = Math.max(b[2], m.lon); b[3] = Math.max(b[3], m.lat) }
    if (b[2] - b[0] > 16 || b[3] - b[1] > 18) { goHome(); return } // spread over the whole country
    flying.current++
    if (isPhone()) setPanel(false)
    const to = viewOf({ ...ms[0], area: true, lon: (b[0] + b[2]) / 2, lat: (b[1] + b[3]) / 2 }, [b[0] - 0.2, b[1] - 0.2, b[2] + 0.2, b[3] + 0.2])
    go({ ...to, far: isPhone() ? Math.min(3300, to.far * 1.6) : to.far })
  }
  const goHome = () => {
    flying.current++
    setCard(null); setLifted(null)
    if (isPhone()) setPanel(false)
    go(home())
  }
  const [facts, setFacts] = useState(null)        // what the flat map knows of the chosen line, which its name alone does not carry
  useEffect(() => {
    setFacts(null)
    const it = card && !card.state && ITEMS.find((i) => i.id === card.layer)
    if (!it?.line) return
    let old = false
    shapeOf(card).then(([f]) => { if (!old && f) setFacts(f.properties) }).catch(() => {})
    return () => { old = true }
  }, [card])
  const [border, setBorder] = useState(null)      // where the border of the chosen place comes from
  useEffect(() => {
    setBorder(null)
    const it = card && ITEMS.find((i) => i.id === card.layer)
    if (!it?.shape) return
    let old = false
    getJSON(it.shape.file).then((fc) => {
      if (old) return
      const f = fc.features.find((x) => (x.properties.id ?? x.properties.name) === (card.props.id ?? card.props.name))
      setBorder(f ? BORDER[f.properties.src] || (it.id === 'er' ? 'Approximate: only its parks are mapped' : 'Approximate') : it.id === 'er' ? 'Approximate: only its parks are mapped' : 'Not shown: no open map of its border was found')
    }).catch(() => {})
    return () => { old = true }
  }, [card])
  useEffect(() => { world.current?.nudge() }, [tips, info, panel, on, lifted]) // names make room for what has opened
  const closeTips = () => { setTips(false); try { localStorage.setItem(TIPS, '1') } catch { /* private mode */ } }

  const chosen = ITEMS.filter((it) => on[it.id] && it.id !== 'outline')
  const withIcons = chosen.filter((it) => marks[it.id]?.some((m) => !m.state && !m.line)), noIcons = withIcons.every((it) => !style[it.id]?.icons)
  // "only this layer", as on the flat map: borders stay, and pressing it again brings the others back
  const before = useRef(null)
  const BASE = ['outline', 'states'], plainOn = ITEMS.filter((i) => on[i.id] && !BASE.includes(i.id)), soloId = plainOn.length === 1 ? plainOn[0].id : null
  const solo = (it) => {
    if (soloId === it.id && before.current) { setOn(before.current); before.current = null; return }
    before.current = on
    setOn({ outline: on.outline, states: on.states, [it.id]: true })
  }
  const listOf = (it) => {
    setOn((o) => ({ ...o, [it.id]: true })); setOpen({ [it.id]: true }); setTab('chosen')
    setTimeout(() => page.current?.querySelector(`#sel-${it.id}`)?.scrollIntoView({ block: 'start' }), 60)
  }
  return (
    <div ref={page} className={`atlas t3${panel ? ' has-browser' : ''}${lifted ? ' has-states' : ''}${info ? ' has-info' : ''}${touch ? ' is-touch' : ''}`}>
      <div className="atlas__mobile-tools" role="group" aria-label="Map controls">
        <div className="seg" aria-label="Map region" role="group">
          <button aria-pressed className="is-on">India</button>
          <button aria-pressed={false} onClick={() => navigate('/essentials/maps/world')}>World</button>
        </div>
        <button className="atlas__browse" aria-expanded={panel} aria-controls="t3-browser" onClick={() => setPanel((o) => !o)}>{panel ? 'Close browser' : 'Search & layers'}</button>
      </div>

      <aside id="t3-browser" inert={!panel ? '' : undefined} className={`atlas__panel ${panel ? '' : 'is-collapsed'}`}>
        <SheetGrip label="Places and layers" peek={84} />
        <div className="atlas__head">
          <Link to="/essentials" className="crumb">Essentials / Atlas</Link>
          <div className="search">
            <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden><path fill="currentColor" d="M8.5 3a5.5 5.5 0 1 0 3.4 9.83l3.63 3.64 1.06-1.06-3.63-3.64A5.5 5.5 0 0 0 8.5 3Zm0 1.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z" /></svg>
            <input aria-label="Search places" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search peaks, rivers, parks, states…" />
            {query && <button className="search__x" onClick={() => setQuery('')} aria-label="Clear">×</button>}
          </div>
        </div>
        {finding ? (
          results.length ? (
            <div className="results">
              {results.map((m) => (
                <button key={m.key} className="result" onClick={() => goMark(m)}>
                  <span className="dot" style={{ background: m.color }} />
                  <span className="result__name">{m.props.name}</span>
                  <span className="result__meta">{m.state ? 'State / UT' : m.label}{m.props.state ? ` · ${m.props.state}` : ''}</span>
                </button>
              ))}
            </div>
          ) : <p className="empty">No matches.</p>
        ) : (
          <>
            <div className="tabs">
              <button className={tab === 'layers' ? 'is-on' : ''} onClick={() => setTab('layers')}>Layers</button>
              <button className={tab === 'chosen' ? 'is-on' : ''} onClick={() => setTab('chosen')}>Selected<span className="t3-n">{chosen.length}</span></button>
              <button className={tab === 'settings' ? 'is-on' : ''} onClick={() => setTab('settings')}>Settings</button>
            </div>
            {tab === 'chosen' ? (
              <div className="layers"><section className="layer-group">
                <div className="t3-active__head"><h3>{lifted ? `In ${lifted.properties.name}` : 'On the map'}</h3>{chosen.length > 0 && <button type="button" onClick={() => setOn((o) => ({ outline: o.outline }))}><Power />Turn all off</button>}</div>
                {!chosen.length && <p className="t3-note">No layers are on. Choose some under Layers, and they appear here.</p>}
                {chosen.map((it) => {
                  const rows = (marks[it.id] || []).filter((m) => shownIn(it, m.props, year) && inLifted(it, m)), h = off[it.id] || {}
                  const gone = rows.filter((m) => h[m.key]).length, wide = !!open[it.id]
                  return (
                    <div key={it.id} id={`sel-${it.id}`}>
                      <div className="t3-row" style={{ '--c': it.color }}>
                        <button type="button" className="t3-row__open" disabled={!rows.length} aria-expanded={wide} onClick={() => setOpen((o) => ({ ...o, [it.id]: !wide }))}>
                          <span className="index__caret" aria-hidden>{rows.length ? (wide ? '▾' : '▸') : ''}</span>
                          {iconOf(it) ? <span className="t3-act__sign"><Sign name={iconOf(it)} color="currentColor" size={13} /></span> : <i />}
                          <b>{it.label}</b><small>{gone ? `${rows.length - gone}/${rows.length}` : rows.length || (lifted && marks[it.id]?.length ? 'none' : '')}</small>
                        </button>
                        {rows.length > 0 && <input type="checkbox" className={`group-switch${gone && gone < rows.length ? ' is-mixed' : ''}`} checked={!gone} aria-label={`Show every place of ${it.label}`} title={gone ? 'Show all' : 'Hide all'}
                          onChange={() => setOff((o) => ({ ...o, [it.id]: { ...o[it.id], ...Object.fromEntries(rows.map((m) => [m.key, !gone])) } }))} />}
                        <button type="button" className="t3-row__off" onClick={() => setOn((o) => ({ ...o, [it.id]: false }))} aria-label={`Turn off ${it.label}`} title="Turn off"><Power /></button>
                      </div>
                      {wide && inGroups(rows).map(([k, ms]) => (
                        <div key={k} className="index__group">
                          {k && <h4>{k}</h4>}
                          {ms.map((m, i) => (
                            <div key={i} className={`index__row${h[m.key] ? ' is-off' : ''}`}>
                              <input type="checkbox" checked={!h[m.key]} aria-label={`Show ${m.props.name}`} onChange={(e) => { const hide = !e.target.checked; if (hide && card?.key === m.key) setCard(null); setOff((o) => ({ ...o, [it.id]: { ...o[it.id], [m.key]: hide } })) }} />
                              <button type="button" className="index__name" onClick={() => goMark(m)}>{m.props.name}</button>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )
                })}
              </section></div>
            ) : tab === 'settings' ? (
              <div className="layers">
                <section className="layer-group t3-inpanel"><h3>View</h3>{options}</section>
                <p className="t3-key"><i /> Mapped border <i className="is-soft" /> Approximate border</p>
                <section className="layer-group t3-active">
                  <div className="t3-active__head"><h3>Layers on the map</h3>{withIcons.length > 0 && <button type="button" aria-pressed={!noIcons} onClick={() => setStyle((s) => ({ ...s, ...Object.fromEntries(withIcons.map((it) => [it.id, { ...s[it.id], icons: noIcons }])) }))}>All icons {noIcons ? 'off' : 'on'}</button>}</div>
                  {!chosen.length && <p className="t3-note">No layers are on. Choose some under Layers, and they have their settings here.</p>}
                  {chosen.map((it) => (
                    <div key={it.id} className="t3-act" style={{ '--c': it.color }}>
                      <div className="t3-act__top">
                        {iconOf(it) ? <span className="t3-act__sign"><Sign name={iconOf(it)} color="currentColor" size={13} /></span> : <i />}
                        <b>{it.label}</b><small>{marks[it.id]?.length || ''}</small>
                      </div>
                      <div className="t3-act__row">
                        <button type="button" onClick={() => goLayer(it)}>Zoom to layer</button>
                        {marks[it.id]?.length > 0 && <button type="button" aria-pressed={style[it.id]?.names !== false} onClick={() => setStyle((s) => ({ ...s, [it.id]: { ...s[it.id], names: s[it.id]?.names === false } }))}>Names {style[it.id]?.names === false ? 'off' : 'on'}</button>}
                        {withIcons.includes(it) && <button type="button" aria-pressed={!!style[it.id]?.icons} onClick={() => setStyle((s) => ({ ...s, [it.id]: { ...s[it.id], icons: !s[it.id]?.icons } }))}>Icons {style[it.id]?.icons ? 'on' : 'off'}</button>}
                        {it.shape && <label>Colour<input type="range" min="0" max="1" step="0.05" disabled={!colours} value={style[it.id]?.fill ?? 0.5} aria-label={`Strength of the colour of ${it.label}`} onChange={(e) => { const fill = Number(e.target.value); setStyle((s) => ({ ...s, [it.id]: { ...s[it.id], fill } })) }} /></label>}
                      </div>
                    </div>
                  ))}
                </section>
              </div>
            ) : (
              <div className="layers">
                {GROUPS.map((g) => {
                  const n = g.items.filter((it) => on[it.id]).length, all = n === g.items.length
                  return (
                  <section key={g.group} className="layer-group">
                    <div className="layer-group__head">
                      <h3>{g.group}</h3>
                      <input type="checkbox" className={`group-switch${n && !all ? ' is-mixed' : ''}`} checked={all} aria-label={`Show all ${g.group}`} title={all ? 'Hide all' : 'Show all'}
                        onChange={() => setOn((o) => ({ ...o, ...Object.fromEntries(g.items.map((it) => [it.id, !all])) }))} />
                    </div>
                    {g.items.map((it) => (
                      <label key={it.id} className="layer">
                        <input type="checkbox" checked={!!on[it.id]} onChange={(e) => setOn((o) => ({ ...o, [it.id]: e.target.checked }))} />
                        {it.icon || it.sign ? <span className="swatch swatch--sign"><Sign name={iconOf(it)} color={it.color} /></span>
                          : <span className={`swatch swatch--${it.line ? 'line' : it.label_only ? 'text' : 'area'}`} style={{ '--c': it.color }} />}
                        <span className="layer__name">{it.label}</span>
                        <span className="layer__count">{it.id === 'outline' ? '' : marks[it.id]?.length ?? ''}</span>
                        {!BASE.includes(it.id) && it.id !== 'stateTint' && <>
                          <button type="button" className={`jump-btn solo-btn${soloId === it.id ? ' is-on' : ''}`} aria-pressed={soloId === it.id} title={soloId === it.id ? 'Show the other layers again' : `Show only ${it.label}`} aria-label={soloId === it.id ? 'Show the other layers again' : `Show only ${it.label} on the map`}
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); solo(it) }}><svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><circle cx="8" cy="8" r="5.5" /><circle cx="8" cy="8" r="2" fill="currentColor" /></svg></button>
                          <button type="button" className="jump-btn" title={`List ${it.label} under Selected`} aria-label={`List ${it.label} under Selected`}
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); listOf(it) }}><svg viewBox="0 0 16 16" width="13" height="13" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M6 4h7M6 8h7M6 12h7M3 4v.01M3 8v.01M3 12v.01" /></svg></button>
                        </>}
                      </label>
                    ))}
                  </section>
                  )
                })}
              </div>
            )}
          </>
        )}
        <details className={`t3-credit${tab === 'settings' && !finding ? ' is-here' : ''}`}>
          <summary>Map credits</summary>
          <p>
          Heights: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">Terrain Tiles</a> (Mapzen, AWS). Colour:{' '}
          <a href="https://esa-worldcover.org" target="_blank" rel="noreferrer">© ESA WorldCover</a> project, contains modified Copernicus Sentinel data (2021), CC BY 4.0. Natural regions: Natural Earth and <a href="https://ecoregions.appspot.com" target="_blank" rel="noreferrer">RESOLVE Ecoregions 2017</a>, CC BY 4.0. Some marker models: <a href="https://polyfork.dev" target="_blank" rel="noreferrer">Polyfork</a>, <a href="/data/terrain/models/CREDITS.md" target="_blank" rel="noreferrer">CC BY 4.0, changed</a>, and Poly Haven. Other borders and places: as on the India map.
          </p>
        </details>
      </aside>
      <button className="panel-toggle" onClick={() => setPanel((o) => !o)} aria-label="Toggle panel" aria-expanded={panel} aria-controls="t3-browser">{panel ? '‹' : '›'}</button>

      <div className="atlas__map t3-stage">
        <canvas ref={canvas} aria-label="3D terrain of India. Drag to move, scroll to zoom, right-drag to turn." />
        <div ref={names} className="t3-names" aria-hidden />
        {!broken && ready && <div className="t3-read" ref={readout} />}
        {!broken && <Navigate3D world={world} needle={needle} needle2={needle2} touch={touch} onHome={() => goHome()} onHelp={() => { if (tips && !info) closeTips(); else { setCard(null); setTips(true) } }} />}
        {!broken && <div className="t3-opts">{options}</div>}
        {on['h-kingdoms'] && <YearSlider year={year} setYear={setYear} kingdoms={marks['h-kingdoms']?.map((m) => ({ properties: m.props }))}
          onFocus={(type) => { const m = (marks['h-kingdoms'] || []).find((x) => x.props.type === type && x.props.from <= year && x.props.to >= year); if (m) goMark(m) }} />}
        <div ref={signs} hidden>{SIGNS.map((n) => <span key={n} data-sign={n}><Sign name={n} color="currentColor" size={13} /></span>)}</div>
      </div>

      <ModeSwitch region="india" mode="3d" />
      {!broken && ready && busy && <div className="t3-busy" role="status"><Spinner size={13} /> Sharpening</div>}
      {!broken && !ready && <div className="loading" role="status">{offline ? 'The terrain could not be downloaded. Check your connection.' : <><Spinner size={16} /> Loading terrain…</>}</div>}
      {broken && (
        <div className="loading t3-broken" role="alert">
          <p>{broken === 'lost' ? 'The 3D view stopped, because your device ran short of graphics memory.' : 'This browser can’t show the 3D terrain.'}</p>
          {broken === 'lost' && <button className="btn" onClick={() => window.location.reload()}>Try again</button>}
          <Link className="btn" to="/essentials/maps/india">Open the 2D map</Link>
        </div>
      )}

      {lifted && (
        <aside className={`state-side${info ? ' is-aside' : ''}`} aria-hidden={info ? true : undefined}>
          <SheetGrip label="State profile" peek={110} />
          <div className="state-side__bar">
            <div className="state-chips"><span className="state-chip is-on"><button onClick={() => liftState(lifted.properties.name)}>{lifted.properties.name}</button><button className="state-chip__x" onClick={() => setLifted(null)} aria-label={`Remove ${lifted.properties.name}`}>×</button></span></div>
            <button className="state-side__clear" onClick={() => setLifted(null)}>Clear</button>
          </div>
          <StatePanel key={lifted.properties.name} name={lifted.properties.name} onPick={pickByName} onOpenState={liftState} />
        </aside>
      )}

      {info && (
        <div className="info">
          <SheetGrip label="Place details" peek={104} />
          <div className="info__bar"><span className="info__kind" style={{ color: card?.color || 'var(--accent-2)' }}>{card.state ? 'State / UT' : card.label}</span>
            <button className="info__x" onClick={() => { setCard(null) }} aria-label="Close">×</button></div>
          <h2>{card.props.name}</h2>
            <>
              <PlaceFacts p={facts || card.props}>
                {border && <div className="info__wide"><dt>Border</dt><dd>{border}</dd></div>}
              </PlaceFacts>
              {card.state && <button className="btn btn--primary info__state" onClick={() => liftState(card.props.name)}>View state profile</button>}
            </>
        </div>
      )}

      {tips && !info && !lifted && !broken && ready && <MoveHelp touch={touch} onClose={closeTips} onResize={() => world.current?.nudge()} />}
    </div>
  )
}

const Power = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M12 3v9M7 6.3a8 8 0 1 0 10 0" /></svg>

// How to move: only what works on this device, one short line for each
const MOUSE = { // a mouse with the part in use lit, and which way it goes
  drag: <path className="is-lit" d="M7 10V8a5 5 0 0 1 5-5v7z" />,
  wheel: <><path className="is-lit" d="M10.8 6.2h2.4v4.6h-2.4z" /><path d="m19.5 9 1.8-2 1.8 2M19.5 15l1.8 2 1.8-2" /></>,
  right: <path className="is-lit" d="M17 10V8a5 5 0 0 0-5-5v7z" />,
  twice: <><path className="is-lit" d="M7 10V8a5 5 0 0 1 5-5v7z" /><path d="M4.4 6.6A8 8 0 0 1 6 3.4M1.8 5.8A11 11 0 0 1 4 1.6" /></>,
}
const dot = (x, y) => <circle className="is-lit" cx={x} cy={y} r="2.6" />
const TOUCH = {
  one: <>{dot(12, 12)}<path d="M12 6V2.5M12 21.5V18M6 12H2.5M21.5 12H18" /></>,
  pinch: <>{dot(7.5, 16.5)}{dot(16.5, 7.5)}<path d="M17 3h4v4M7 21H3v-4" /></>,
  twist: <>{dot(8, 12)}{dot(16, 12)}<path d="M4.5 7.5A8.8 8.8 0 0 1 18 5.4M18.6 2v3.8h-3.8M19.5 16.5A8.8 8.8 0 0 1 6 18.6M5.4 22v-3.800h3.8" /></>,
  tilt: <>{dot(8, 12)}{dot(16, 12)}<path d="m9.5 5 2.5-2.500L14.5 5M9.5 19l2.5 2.5 2.5-2.5" /></>,
  twice: <>{dot(12, 12)}<circle cx="12" cy="12" r="5.6" /><circle cx="12" cy="12" r="9" /></>,
}
const Pic = ({ children }) => <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>
const Mouse = ({ part }) => <Pic><rect x="7" y="3" width="10" height="18" rx="5" />{MOUSE[part]}</Pic>
function MoveHelp({ touch, onClose, onResize }) {
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])
  const row = (pic, how, what) => <li key={how}>{pic}<span>{how}</span><b>{what}</b></li>
  const keys = (list, what) => <li key={what}><span className="t3-tips__keys">{list.map((k) => <kbd key={k}>{k}</kbd>)}</span><b>{what}</b></li>
  return (
    <section className="t3-tips" role="dialog" aria-label="How to move">
      <header><h2>Controls</h2><button type="button" onClick={onClose} aria-label="Close controls" title="Close"><Pic><path d="m7 7 10 10M17 7 7 17" /></Pic></button></header>
      {touch ? (
        <ul>
          {row(<Pic>{TOUCH.one}</Pic>, 'One finger', 'Move')}
          {row(<Pic>{TOUCH.pinch}</Pic>, 'Pinch', 'Zoom')}
          {row(<Pic>{TOUCH.twist}</Pic>, 'Twist', 'Turn')}
          {row(<Pic>{TOUCH.tilt}</Pic>, 'Two fingers up', 'Tilt')}
          {row(<Pic>{TOUCH.twice}</Pic>, 'Double tap', 'Raise a state')}
        </ul>
      ) : (
        <>
          <ul>
            {row(<Mouse part="drag" />, 'Drag', 'Move')}
            {row(<Mouse part="wheel" />, 'Scroll', 'Zoom')}
            {row(<Mouse part="right" />, 'Right-drag', 'Turn and tilt')}
            {row(<Mouse part="twice" />, 'Double-click', 'Raise a state')}
          </ul>
          <details onToggle={onResize}>
            <summary>Keyboard</summary>
            <ul>
              {keys(['W', 'A', 'S', 'D'], 'Fly')}
              {keys(['Q', 'E'], 'Down, up')}
              {keys(['←', '→'], 'Turn')}
              {keys(['R', 'F'], 'Look up, down')}
              {keys(['Shift'], 'Faster')}
            </ul>
          </details>
        </>
      )}
    </section>
  )
}

// The navigation buttons. Hold one to keep going. Turning, tilting and zooming keep the middle of the view in place.
const A = { up: 'm6 14 6-6 6 6', down: 'm6 10 6 6 6-6', left: 'm14 6-6 6 6 6', right: 'm10 6 6 6-6 6', plus: 'M12 6v12M6 12h12', minus: 'M6 12h12',
  turnL: 'M4.5 9.5A8 8 0 1 1 5 16M4 4.5v5.2h5.2', turnR: 'M19.5 9.5A8 8 0 1 0 19 16M20 4.5v5.2h-5.2',
  flat: 'M3 17.5h18M7 13l5-6 5 6', top: 'M3 17.5h18M7 6.5l5 6 5-6' }
function Hold({ world, k, d, label }) {
  const off = useRef(0)
  const start = () => { clearTimeout(off.current); world.current?.hold(k, true) }
  const stop = () => { clearTimeout(off.current); off.current = setTimeout(() => world.current?.hold(k, false), 120) } // a tap still moves a clear step
  return (
    <button type="button" className={`t3-b t3-b--${k}`} aria-label={label} title={label} onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); start() }} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}
      onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); start() } }} onKeyUp={stop} onBlur={stop}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
    </button>
  )
}
function Navigate3D({ world, needle, needle2, touch, onHome, onHelp }) {
  const H = (p) => <Hold world={world} {...p} />
  const [open, setOpen] = useState(false)
  useEffect(() => { world.current?.nudge() }, [open])
  return (
    <>
      <div className="t3-ctl" role="group" aria-label="View">
        <button type="button" onClick={() => world.current?.north()} title="Face north" aria-label="Face north">
          <svg ref={needle} viewBox="0 0 24 24" width="22" height="22" aria-hidden><path d="M12 2.5 16 12H8z" fill="#f05252" /><path d="M12 21.5 8 12h8z" fill="currentColor" opacity=".5" /></svg>
        </button>
        <button type="button" className="is-reset" onClick={onHome} title="Back to the whole map" aria-label="Reset the view to the whole map"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 12a8 8 0 1 0 2.600-5.900M4 4v4.500h4.500" /><circle cx="12" cy="12" r="1.600" fill="currentColor" stroke="none" /></svg><span>Reset</span></button>
        <button type="button" className={open ? 'is-on' : ''} onClick={() => setOpen((o) => !o)} title={open ? 'Hide the movement controls' : 'Movement controls'} aria-label="Movement controls" aria-expanded={open} aria-controls="t3-pad">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3v18M3 12h18M9.500 5.500 12 3l2.500 2.500M9.500 18.500 12 21l2.500-2.500M5.500 9.500 3 12l2.500 2.500M18.500 9.500 21 12l-2.500 2.500" /></svg>
        </button>
        <button type="button" onClick={onHelp} title="How to move" aria-label="How to move"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 2.2M12 17.5v.1" /></svg></button>
      </div>
      <div className="t3-rail">{/* on a phone: zoom where the flat map has it, and four small buttons; fingers do the rest */}
        <div role="group" aria-label="Zoom">{H({ k: 'zi', d: A.plus, label: 'Zoom in' })}{H({ k: 'zo', d: A.minus, label: 'Zoom out' })}</div>
        <div role="group" aria-label="View">
          <button type="button" className="t3-b" onClick={() => world.current?.north()} aria-label="Face north"><svg ref={needle2} viewBox="0 0 24 24" width="22" height="22" aria-hidden><path d="M12 2.5 16 12H8z" fill="#f05252" /><path d="M12 21.5 8 12h8z" fill="currentColor" opacity=".5" /></svg></button>
          <button type="button" className="t3-b is-reset" onClick={onHome} aria-label="Reset the view to the whole map"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 12a8 8 0 1 0 2.600-5.900M4 4v4.500h4.500" /><circle cx="12" cy="12" r="1.600" fill="currentColor" stroke="none" /></svg><span>Reset</span></button>
          <button type="button" className="t3-b" onClick={() => world.current?.tilt()} aria-label="Tilt, or look from above"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden><path d="M7.500 8h9L21 17H3z" /><path d="M12 8v9M5.300 12.500h13.400" opacity=".55" /></svg></button>
          <button type="button" className="t3-b" onClick={onHelp} aria-label="How to move"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden><path d="M9 9a3 3 0 1 1 4.200 2.800c-.8.4-1.200 1-1.200 2.200M12 17.500v.1" /></svg></button>
        </div>
      </div>
      {open && touch && <Stick world={world} />}
      {open && <div id="t3-pad" className="t3-pad" role="group" aria-label="Move the view">
        {!touch && (
          <div className="t3-group t3-move"><div>
            {H({ k: 'f', d: A.up, label: 'Move forward' })}{H({ k: 'l', d: A.left, label: 'Move left' })}{H({ k: 'r', d: A.right, label: 'Move right' })}{H({ k: 'b', d: A.down, label: 'Move back' })}
          </div><span>Move</span></div>
        )}
        <div className="t3-group"><div>{H({ k: 'zi', d: A.plus, label: 'Zoom in' })}{H({ k: 'zo', d: A.minus, label: 'Zoom out' })}</div><span>Zoom</span></div>
        <div className="t3-group"><div>{H({ k: 'or', d: A.turnL, label: 'Turn left' })}{H({ k: 'ol', d: A.turnR, label: 'Turn right' })}</div><span>Turn</span></div>
        <div className="t3-group"><div>{H({ k: 'ou', d: A.flat, label: 'Tilt up, towards the horizon' })}{H({ k: 'od', d: A.top, label: 'Tilt down, to look from above' })}</div><span>Tilt</span></div>
      </div>}
    </>
  )
}
// the on-screen stick for phones: push to fly
function Stick({ world }) {
  const knob = useRef(null)
  const move = (e) => {
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId)
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const r = e.currentTarget.getBoundingClientRect(), R = r.width / 2
    let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R
    const l = Math.hypot(x, y)
    if (l > 1) { x /= l; y /= l }
    knob.current.style.transform = `translate(${x * R * 0.55}px, ${y * R * 0.55}px)`
    world.current?.stick(x, -y)
  }
  const stop = () => { knob.current.style.transform = ''; world.current?.stick(0, 0) }
  return (
    <div className="t3-fly">
      <div className="t3-stick" role="application" aria-label="Fly: push in the direction you want to go" onPointerDown={move} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}><i ref={knob} /></div>
      <span>Move</span>
    </div>
  )
}
