import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ModeSwitch from '../maps/ModeSwitch.jsx'
import SheetGrip from '../maps/SheetGrip.jsx'
import Sign from '../maps/Sign.jsx'
import Spinner from '../Spinner.jsx'
import { mountTerrain } from './engine.js'
import { GROUPS, HOME, HOME_TALL, ITEMS, toMark, VIEWS } from './places.js'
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
const FACTS = [['desc', 'About'], ['type', 'Type'], ['ele_m', 'Elevation (m)'], ['ele_high_m', 'Highest elevation (m)'], ['height_m', 'Height (m)'], ['range', 'Range'], ['river', 'River'], ['rises', 'Rises at'],
  ['mouth', 'Ends in'], ['length_km', 'Length (km)'], ['connects', 'Connects'], ['state', 'State / UT'], ['region', 'Region'], ['area_km2', 'Area (km²)'], ['note', 'Note']]
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const compass = (yaw) => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round((((-yaw * 180) / Math.PI) % 360 + 360) / 45) % 8]
const km = (v) => (v >= 100 ? Math.round(v).toLocaleString('en-IN') : v.toFixed(1))

export default function TerrainPage() {
  const navigate = useNavigate()
  const canvas = useRef(null), names = useRef(null), world = useRef(null), needle = useRef(null), readout = useRef(null)
  const [broken, setBroken] = useState(null)      // 'webgl' | 'lost'
  const [offline, setOffline] = useState(false)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(true)
  const [panel, setPanel] = useState(() => !isPhone())
  const [tab, setTab] = useState('views')
  const [query, setQuery] = useState('')
  const [on, setOn] = useState(() => Object.fromEntries(ITEMS.map((i) => [i.id, i.on])))
  const [marks, setMarks] = useState({})          // layer id -> its places
  const [card, setCard] = useState(null)          // the place that was tapped or searched
  const [view, setView] = useState(null)          // one of VIEWS
  const [heights, setHeights] = useState(1.5)
  const [mode, setMode] = useState('move')
  const [tips, setTips] = useState(() => { try { return !localStorage.getItem(TIPS) } catch { return true } })
  const [touch] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const info = card || view
  const home = () => (canvas.current.clientWidth < canvas.current.clientHeight ? HOME_TALL : HOME)

  useEffect(() => {
    let w
    try {
      w = mountTerrain({
        canvas: canvas.current, layer: names.current,
        onLoading: ({ failed, pending, arrived }) => {
          if (failed) { setOffline(true); return }
          setBusy(pending > 0)
          if (arrived >= 6 || (arrived && !pending)) setReady(true)
          if (!pending) setOffline(false)
        },
        onView: (v) => {
          if (needle.current) needle.current.style.transform = `rotate(${v.yaw}rad)`
          if (readout.current) readout.current.textContent = `${Math.abs(v.lat).toFixed(2)}°N ${v.lon.toFixed(2)}°E · ground ${v.ground.toLocaleString('en-IN')} m · ${km(v.above)} km up · facing ${compass(v.yaw)}`
        },
        onPick: (m) => { setCard(m); if (m && isPhone()) setPanel(false) },
        onLost: () => setBroken('lost'),
      })
    } catch (e) { console.warn(e); setBroken('webgl'); return }
    world.current = w
    if (import.meta.env.DEV || /[?&]debug3d/.test(window.location.search)) window.__terrain = w
    w.setInset(panel && !isPhone() ? 352 : 0)
    w.goTo(home(), { jump: true })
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
  const finding = query.trim().length >= 2
  useEffect(() => { if (finding) load(ITEMS) }, [finding])

  useEffect(() => {
    const list = ITEMS.filter((i) => on[i.id]).flatMap((i) => marks[i.id] || [])
    if (card && !list.some((m) => m.key === card.key)) list.push(card)
    world.current?.setMarks(list)
    world.current?.choose(card?.key ?? null)
  }, [on, marks, card])
  useEffect(() => { world.current?.show(on) }, [on])
  useEffect(() => { world.current?.setHeights(heights) }, [heights])
  useEffect(() => { world.current?.setMode(mode) }, [mode])
  useEffect(() => {
    const fit = () => world.current?.setInset(isPhone() ? 0 : (panel ? 352 : 0) - (info ? 332 : 0))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [panel, !!info])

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

  const goMark = (m) => {
    setCard(m); setView(null)
    if (isPhone()) setPanel(false)
    const far = m.state ? Math.min(1100, Math.max(60, Math.sqrt(m.props.area_km2 || 5000) * 1.9)) : m.layer === 'ranges' ? 260 : m.layer === 'rivers' ? 160 : m.area ? 200 : m.layer === 'peaks' ? 26 : 34
    world.current?.goTo({ lon: m.lon, lat: m.lat, far, yaw: 0, pitch: m.state ? -0.85 : m.area ? -0.6 : -0.38 })
  }
  const goView = (v) => {
    setCard(null); setView(v.home ? null : v)
    if (isPhone()) setPanel(false)
    world.current?.goTo(v.home ? home() : v)
  }
  const closeTips = () => { setTips(false); try { localStorage.setItem(TIPS, '1') } catch { /* private mode */ } }

  return (
    <div className={`atlas t3${panel ? ' has-browser' : ''}${info ? ' has-info' : ''}${touch ? ' is-touch' : ''}`}>
      <div className="atlas__mobile-tools" role="group" aria-label="Map controls">
        <div className="seg" aria-label="Map region" role="group">
          <button aria-pressed className="is-on">India</button>
          <button aria-pressed={false} onClick={() => navigate('/essentials/maps/world')}>World</button>
        </div>
        <button className="atlas__browse" aria-expanded={panel} aria-controls="t3-browser" onClick={() => setPanel((o) => !o)}>{panel ? 'Close browser' : 'Places & layers'}</button>
      </div>

      <aside id="t3-browser" inert={!panel ? '' : undefined} className={`atlas__panel ${panel ? '' : 'is-collapsed'}`}>
        <SheetGrip label="Places and layers" peek={84} />
        <div className="atlas__head">
          <Link to="/essentials" className="crumb">Essentials / Atlas</Link>
          <div className="search">
            <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden><path fill="currentColor" d="M8.5 3a5.5 5.5 0 1 0 3.4 9.83l3.63 3.64 1.06-1.06-3.63-3.64A5.5 5.5 0 0 0 8.5 3Zm0 1.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z" /></svg>
            <input aria-label="Search places to fly to" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Fly to a peak, pass, river, state…" />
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
              <button className={tab === 'views' ? 'is-on' : ''} onClick={() => setTab('views')}>Fly to</button>
              <button className={tab === 'layers' ? 'is-on' : ''} onClick={() => setTab('layers')}>Layers</button>
            </div>
            {tab === 'views' ? (
              <div className="results t3-views">
                {VIEWS.map((v) => (
                  <button key={v.name} className={`result${view === v ? ' is-on' : ''}`} onClick={() => goView(v)}>
                    <span className="result__name">{v.name}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="layers">
                {GROUPS.map((g) => (
                  <section key={g.group} className="layer-group">
                    <h3>{g.group}</h3>
                    {g.items.map((it) => (
                      <label key={it.id} className="layer">
                        <input type="checkbox" checked={!!on[it.id]} onChange={(e) => setOn((o) => ({ ...o, [it.id]: e.target.checked }))} />
                        {it.icon || it.sign ? <span className="swatch swatch--sign"><Sign name={it.icon || it.sign} color={it.color} /></span>
                          : <span className={`swatch swatch--${it.line ? 'line' : it.label_only ? 'text' : 'area'}`} style={{ '--c': it.color }} />}
                        <span className="layer__name">{it.label}</span>
                        <span className="layer__count">{it.id === 'outline' ? '' : marks[it.id]?.length ?? ''}</span>
                      </label>
                    ))}
                  </section>
                ))}
              </div>
            )}
          </>
        )}
        <p className="t3-credit">
          Heights: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">Terrain Tiles</a> (Mapzen, AWS). Colour:{' '}
          <a href="https://esa-worldcover.org" target="_blank" rel="noreferrer">© ESA WorldCover</a> project, contains modified Copernicus Sentinel data (2021), CC BY 4.0. Borders and places: as on the India map.
        </p>
      </aside>
      <button className="panel-toggle" onClick={() => setPanel((o) => !o)} aria-label="Toggle panel" aria-expanded={panel} aria-controls="t3-browser">{panel ? '‹' : '›'}</button>

      <div className="atlas__map t3-stage">
        <canvas ref={canvas} aria-label="3D terrain of India. Drag to move, scroll to zoom, right-drag to turn." />
        <div ref={names} className="t3-names" aria-hidden />
        {!broken && ready && <div className="t3-read" ref={readout} />}
        {!broken && (
          <div className="t3-tools" role="group" aria-label="View controls">
            <button type="button" onClick={() => world.current?.north()} title="Face north" aria-label="Face north">
              <svg ref={needle} viewBox="0 0 24 24" width="22" height="22" aria-hidden><path d="M12 2.5 16 12H8z" fill="#ef4444" /><path d="M12 21.5 8 12h8z" fill="currentColor" opacity=".55" /></svg>
            </button>
            <button type="button" onClick={() => world.current?.zoom(-0.7)} title="Go closer" aria-label="Go closer">+</button>
            <button type="button" onClick={() => world.current?.zoom(0.7)} title="Go farther" aria-label="Go farther">−</button>
            <button type="button" onClick={() => goView(VIEWS[0])} title="Whole of India" aria-label="Show the whole of India">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" /></svg>
            </button>
            <button type="button" onClick={() => setTips(true)} title="How to move" aria-label="How to move">?</button>
          </div>
        )}
        {!broken && (
          <div className="t3-opts">
            <div className="seg" role="group" aria-label="What dragging does">
              <button aria-pressed={mode === 'move'} className={mode === 'move' ? 'is-on' : ''} onClick={() => setMode('move')}>Drag moves</button>
              <button aria-pressed={mode === 'look'} className={mode === 'look' ? 'is-on' : ''} onClick={() => setMode('look')}>Drag looks</button>
            </div>
            <div className="seg t3-heights" role="group" aria-label="How tall heights are drawn">
              <span>Heights</span>
              {[1, 1.5, 3].map((k) => <button key={k} aria-pressed={heights === k} className={heights === k ? 'is-on' : ''} title={k === 1 ? 'True to scale' : `Drawn ${k} times taller than they are`} onClick={() => setHeights(k)}>{k === 1 ? 'True' : `×${k}`}</button>)}
            </div>
          </div>
        )}
        {!broken && touch && <Stick world={world} />}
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

      {info && (
        <div className="info">
          <SheetGrip label="Place details" peek={104} />
          <div className="info__bar"><span className="info__kind" style={{ color: card?.color || 'var(--accent-2)' }}>{card ? (card.state ? 'State / UT' : card.label) : 'View'}</span>
            <button className="info__x" onClick={() => { setCard(null); setView(null) }} aria-label="Close">×</button></div>
          <h2>{card ? card.props.name : view.name}</h2>
          {view && !card ? <p className="t3-note">{view.note}</p> : (
            <>
              <dl>{FACTS.filter(([k]) => card.props[k] != null && card.props[k] !== '').map(([k, label]) => (
                <div key={k} className={String(card.props[k]).length > 90 ? 'info__wide' : ''}><dt>{label}</dt><dd>{/^\d{4,}$/.test(card.props[k]) ? Number(card.props[k]).toLocaleString('en-IN') : String(card.props[k])}</dd></div>
              ))}</dl>
              <button className="btn t3-go" onClick={() => goMark(card)}>Fly here</button>
            </>
          )}
        </div>
      )}

      {tips && !broken && ready && (
        <div className="t3-tips" role="dialog" aria-label="How to move">
          <h2>Move freely</h2>
          {touch ? (
            <ul>
              <li><b>One finger</b> slides the land</li>
              <li><b>Two fingers</b> pinch to zoom, twist to turn, slide up or down to tilt</li>
              <li><b>The round stick</b> flies; the arrows beside it go up and down</li>
              <li><b>Double tap</b> flies closer</li>
            </ul>
          ) : (
            <ul>
              <li><b>Drag</b> slides the land, <b>scroll</b> zooms to the pointer</li>
              <li><b>Right-drag</b> (or Ctrl + drag) turns and tilts</li>
              <li><b>W A S D</b> flies, <b>Q / E</b> goes down and up, <b>← →</b> turns, <b>R / F</b> looks up and down, <b>Shift</b> is faster</li>
              <li><b>Double-click</b> flies closer; click a name to read about it</li>
            </ul>
          )}
          <button className="btn btn--primary" onClick={closeTips}>Start exploring</button>
        </div>
      )}
    </div>
  )
}

// the on-screen stick for phones: push to fly, with up and down beside it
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
  const lift = (u) => ({
    onPointerDown: (e) => { e.currentTarget.setPointerCapture(e.pointerId); world.current?.rise(u) }, onPointerUp: () => world.current?.rise(0), onPointerCancel: () => world.current?.rise(0),
    onContextMenu: (e) => e.preventDefault(),
  })
  return (
    <div className="t3-fly">
      <div className="t3-stick" role="application" aria-label="Fly: push in the direction you want to go" onPointerDown={move} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}><i ref={knob} /></div>
      <div className="t3-lift">
        <button type="button" aria-label="Go up" {...lift(1)}>↑</button>
        <button type="button" aria-label="Go down" {...lift(-1)}>↓</button>
      </div>
    </div>
  )
}
