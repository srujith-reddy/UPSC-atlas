// The Art & Culture museum: a 3D walk through the halls, with the text of each exhibit beside it.
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MUSEUM } from '../index.js'
import { PHOTOS } from '../photos.js'
import { SIZES } from '../sizes.js'
import { POINTS } from './points.js'
import { MAPS, sitesMap } from './maps.js'
import { pyqQuestionLink } from '../../pyqLinks.js'
import './museum.css'

const MuseumMap = lazy(() => import('./MuseumMap.jsx'))
const base = '/essentials/museum'
const photoOf = (m) => m?.exhibits.find((e) => e.photo && SIZES[e.photo])?.photo
const MapIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" /><circle cx="12" cy="10" r="2.3" /></svg>
const Arrow = ({ back, up, down }) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={up ? 'M5 15l7-7 7 7' : down ? 'M5 9l7 7 7-7' : back ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} /></svg>

// all the halls, in the order of the walk. Opens under the bar
function Halls({ id, onPick, onClose }) {
  const box = useRef(null)
  useEffect(() => { const el = box.current.querySelector('[aria-current]'); el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'nearest' }) }, [])
  const row = (k, num, name) => <li key={k}><button type="button" aria-current={k === id ? 'page' : undefined} onClick={() => onPick(k)}><span>{num}</span>{name}</button></li>
  return (
    <>
      <div className="mu-shade" onClick={onClose} />
      <div className="mu-halls" id="mu-halls" ref={box}><ol>{row('', '', 'Entrance')}{MUSEUM.map((m, i) => row(m.id, i + 1, m.name))}</ol></div>
    </>
  )
}

function Credit({ photo, note }) {
  const p = PHOTOS[photo]
  if (!p) return null
  return <p className="mu-credit">{note ? `${note}. ` : ''}Photo: {p.by}, {p.licence}, <a href={p.page} target="_blank" rel="noreferrer">Wikimedia Commons</a></p>
}

const Rows = ({ rows }) => <dl className="mu-rows">{rows.map(([k, v]) => <div key={k + v}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>

// everything in this hall, by room. It stays shut until the tab at the left edge is pressed
function HallList({ hall, at, onPick, onClose }) {
  const box = useRef(null)
  useEffect(() => { const el = box.current; (el.querySelector('[aria-current]') || el.querySelector('button')).focus({ preventScroll: true }); el.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' }) }, [])
  const rooms = []
  hall.exhibits.forEach((x, i) => { if (!rooms.length || rooms.at(-1).name !== x.room) rooms.push({ name: x.room, items: [] }); rooms.at(-1).items.push([x.title, i + 1]) })
  const n = hall.exhibits.length
  return (
    <div className="mu-list" id="mu-list" ref={box}>
      <header><h2>In this hall</h2><button type="button" onClick={onClose}>Close</button></header>
      {rooms.map((g) => <section key={g.items[0][1]}>{g.name && <h3>{g.name}</h3>}<ol>{g.items.map(([t, i]) => <li key={i}><button type="button" aria-current={i === at ? 'true' : undefined} onClick={() => onPick(i)}><span>{i}</span>{t}</button></li>)}</ol></section>)}
      <section><h3>End of the hall</h3><ol><li><button type="button" aria-current={at === n + 1 ? 'true' : undefined} onClick={() => onPick(n + 1)}><span aria-hidden>•</span>Small facts, places and past questions</button></li></ol></section>
    </div>
  )
}

function Exhibit({ x, i, n, pointed, onMap }) {
  const rest = (x.labels || []).filter((_, k) => !pointed?.[k]) // what has no line on the photo is told here
  return (
    <>
      <p className="mu-where">{x.room ? `${x.room} · ` : ''}{i + 1} of {n}</p>
      <h1>{x.title}</h1>
      <Rows rows={x.facts} />
      {onMap && <button type="button" className="mu-mapgo" onClick={onMap}><MapIcon />See it on the map</button>}
      {x.about.map((t) => <p key={t.slice(0, 40)}>{t}</p>)}
      <p className="mu-hook">{x.hook}</p>
      {x.photo && rest.length > 0 && <><h2>Look for</h2><Rows rows={rest} /></>}
      {x.photo && <Credit photo={x.photo} note={x.photoNote} />}
    </>
  )
}

function Question({ q }) {
  const [on, setOn] = useState(false)
  return (
    <li>
      <p className="mu-q">{q.q} <span>{q.y}</span></p>
      <ol type="a">{q.o.map((o, i) => <li key={i} className={on && 'abcd'[i] === q.a ? 'is-right' : ''}>{o}</li>)}</ol>
      {on ? <a href={pyqQuestionLink(q.id)}>Open this question</a> : <button type="button" className="mu-link" onClick={() => setOn(true)}>Show the answer</button>}
    </li>
  )
}

function HallEnd({ hall, onMap }) {
  const [part, setPart] = useState('facts')
  const [qs, setQs] = useState(null)
  useEffect(() => { let on = true; fetch('/museum/questions.json').then((r) => r.json()).then((d) => on && setQs(d[hall.id])).catch(() => {}); return () => { on = false } }, [hall.id])
  const c = hall.compare
  return (
    <>
      <p className="mu-where">End of the hall</p>
      <h1>{hall.name}: before you leave</h1>
      <div className="mu-parts" role="tablist">
        {[['facts', 'Small facts'], ['places', 'Places'], ['q', 'Past questions']].map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={part === k} onClick={() => setPart(k)}>{t}</button>)}
      </div>
      {part === 'facts' && <>
        <h2>Do not get these wrong</h2>
        <ul className="mu-must">{hall.must.map((t) => <li key={t}>{t}</li>)}</ul>
        {c && <><h2>{c.title}</h2><div className="mu-table"><table><thead><tr>{c.head.map((t, i) => <th key={i}>{t}</th>)}</tr></thead><tbody>{c.rows.map((r) => <tr key={r[0]}>{r.map((t, i) => i ? <td key={i}>{t}</td> : <th key={i} scope="row">{t}</th>)}</tr>)}</tbody></table></div></>}
        {hall.small.map(([t, rows]) => <section key={t}><h2>{t}</h2><Rows rows={rows} /></section>)}
      </>}
      {part === 'places' && <><button type="button" className="mu-mapgo" onClick={onMap}><MapIcon />See them on the map</button><Rows rows={(hall.sites || []).map(([a, b, d]) => [a, d ? `${b}. ${d}` : b])} /></>}
      {part === 'q' && (!qs ? <p>Loading the questions…</p> : <>
        {qs.pyq.length > 0 && <><h2>Prelims</h2><ol className="mu-qs">{qs.pyq.map((q) => <Question key={q.id} q={q} />)}</ol></>}
        {qs.mains.length > 0 && <><h2>Mains</h2><ul className="mu-mains">{qs.mains.map((q) => <li key={q.id}>{q.q} <span>{q.y}</span></li>)}</ul></>}
        {!qs.pyq.length && !qs.mains.length && <p>No past questions for this hall yet.</p>}
      </>)}
    </>
  )
}

const STEPS = { ArrowUp: 'go', KeyW: 'go', ArrowDown: 'back', KeyS: 'back', ArrowLeft: 'left', ArrowRight: 'right', KeyA: 'sideL', KeyD: 'sideR' }
const TURN = ['ArrowLeft', 'ArrowRight'] // in the guided walk these two go to the previous and next work

export default function MuseumPage() {
  const { hall: id } = useParams()
  const nav = useNavigate()
  const h = MUSEUM.findIndex((x) => x.id === id)
  const hall = MUSEUM[h]
  const [at, setAt] = useState(0)        // 0 = the door, 1..n = exhibits, n+1 = the end of the hall
  const [moving, setMoving] = useState(true)
  const [near, setNear] = useState(false) // the photo fills the view
  const [open, setOpen] = useState(false) // phone: the text sheet is pulled up
  const [flat, setFlat] = useState(false) // this device cannot draw 3D
  const [dark, setDark] = useState(true)  // curtain between halls
  const [roam, setRoam] = useState(false) // walking freely, without the guide
  const [walked, setWalked] = useState(false) // the walking hint goes away after the first steps
  const [ahead, setAhead] = useState(0)   // while walking: the work in front of the visitor
  const [halls, setHalls] = useState(false) // the list of all halls is open
  const [list, setList] = useState(false) // the list of this hall is open
  const [map, setMap] = useState(null)
  const [zoomed, setZoomed] = useState(false) // the picture is enlarged
  const through = useRef(null)            // walked through a doorway: 1 forward, -1 back
  const box = useRef(null), canvas = useRef(null), panel = useRef(null), lines = useRef(null), marks = useRef([])
  const eng = useRef(null), now = useRef({}), startAt = useRef(0)
  const n = hall?.exhibits.length || 0
  const x = at >= 1 && at <= n ? hall?.exhibits[at - 1] : null
  const pts = x?.photo && POINTS[hall.id]?.[x.id]
  const ownMap = x && MAPS[hall.id]?.[x.id]
  const spec = useMemo(() => hall
    ? { id: hall.id, name: hall.name, next: MUSEUM[h + 1] ? { id: MUSEUM[h + 1].id, name: MUSEUM[h + 1].name, photo: photoOf(MUSEUM[h + 1]) } : null, prev: MUSEUM[h - 1] ? { name: MUSEUM[h - 1].name, photo: photoOf(MUSEUM[h - 1]) } : null, exhibits: hall.exhibits.map((e) => ({ title: e.title, room: e.room, photo: e.photo && SIZES[e.photo] ? e.photo : null, facts: e.facts, points: e.photo && !!POINTS[hall.id]?.[e.id] })) }
    : { lobby: true, doors: MUSEUM.slice(0, 1).map((m) => ({ name: m.name, photo: m.exhibits.find((e) => e.photo).photo })) }, [hall, h])

  const specRef = useRef(spec); specRef.current = spec
  const enter = useCallback((k) => { setDark(true); setTimeout(() => nav(k ? `${base}/${k}` : base), 380) }, [nav])
  const pass = useCallback((way) => { // through a doorway on foot
    const { h: ix, hall: H } = now.current
    through.current = way
    enter(H ? MUSEUM[ix + way]?.id : MUSEUM[0].id)
  }, [enter])
  const go = useCallback((i) => {
    const { hall: H, n: N, h: ix, at: cur, roam: free } = now.current
    setList(false); setMap(null)
    if (free) {
      if (H ? i > N + 1 || i < 0 : i > 0) return pass(i < 0 ? -1 : 1) // a doorway pressed while walking: keep walking on the other side
      setRoam(false); setAhead(0)
      if (H) { setAt(i); setNear(false); setMoving(true); eng.current?.go(i); if (panel.current) panel.current.scrollTop = 0; return }
    }
    if (!H) { eng.current?.go(i); setAt(i); if (!i) return; setTimeout(() => enter(MUSEUM[i - 1].id), 1500); return }
    if (i > N + 1) return enter(MUSEUM[ix + 1]?.id)
    if (i < 0) return enter(MUSEUM[ix - 1]?.id)
    if (i === cur) { setNear((v) => { eng.current?.look(!v); return !v }); return }
    setAt(i); setNear(false); setMoving(true); eng.current?.go(i)
    if (panel.current) panel.current.scrollTop = 0
  }, [enter, pass])
  const free = () => { setList(false); setMap(null); eng.current?.roam() }
  const back = () => go(hall ? eng.current?.nearest() || 1 : 0)
  const showMap = (m) => { if (near) { setNear(false); eng.current?.look(false) } setList(false); setMap(m) }
  now.current = { hall, n, h, at, x, pts, near, zoomed, halls, go, pass, roam, ahead, list, walked, free, back }

  // the 3D engine: made once, kept while the visitor walks from hall to hall
  useEffect(() => {
    let off = false, e
    import('./museum3d.js').then(({ mountMuseum }) => {
      if (off) return
      try { e = mountMuseum(canvas.current, { onFrame: draw, onArrive: () => setMoving(false), onPick: (i) => now.current.go(i), onDoor: (way) => now.current.pass(way), onZoom: (k) => setZoomed(k > 1), onStep: () => { if (now.current.hall && now.current.at === 0) now.current.go(1) },
        onRoam: () => { setRoam(true); setNear(false); setOpen(false); setMoving(false) } }) } catch { setFlat(true); setDark(false); return }
      eng.current = e
      if (import.meta.env.DEV) window.__museum = e
      setFlat((v) => v); measure(); start()
    }).catch(() => { if (!off) { setFlat(true); setDark(false) } })
    return () => { off = true; e?.dispose(); eng.current = null }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function start() {
    if (!eng.current) return
    const way = through.current; through.current = null
    setNear(false); setMoving(!way); setAt(0); setOpen(false); setRoam(!!way); setAhead(0); setList(false); setMap(null); setHalls(false)
    document.fonts.ready.then(() => { eng.current?.show(specRef.current, 0, true, specRef.current.lobby && way > 0 ? null : way); if (specRef.current.lobby && way > 0) setRoam(false); measure(); requestAnimationFrame(() => setDark(false)) })
  }
  useEffect(() => { start() }, [spec]) // eslint-disable-line react-hooks/exhaustive-deps

  // the 3D view keeps the exhibit in the part of the screen the text does not cover
  const measure = useCallback(() => {
    const b = box.current?.getBoundingClientRect(), p = panel.current?.getBoundingClientRect(), top = 66
    if (!b || !eng.current) return
    if (!p || now.current.near) return eng.current.setFree({ x: 0.03, y: top / b.height, w: 0.94, h: (b.height - top - (now.current.near ? 84 : specRef.current.lobby ? 170 : 60)) / b.height })
    if (b.width >= 900) eng.current.setFree({ x: 0.015, y: top / b.height, w: (b.width - p.width - 40) / b.width, h: (b.height - top - 84) / b.height })
    else eng.current.setFree({ x: 0.04, y: top / b.height, w: 0.92, h: Math.max(0.2, (b.height * 0.52 - top) / b.height) })
  }, [])
  const hasPanel = !!hall && at > 0 && !roam
  useEffect(() => { measure(); window.addEventListener('resize', measure); return () => window.removeEventListener('resize', measure) }, [measure, hasPanel, near])

  // labels: a name at the side of the photo and a thin line to the very thing it names
  function draw({ moving: m, at: i, project, roam: free, ahead: a0, walking }) {
    const { x: ex, pts: P, ahead: was, walked: done } = now.current, svg = lines.current
    if (free && a0 !== was) { now.current.ahead = a0; setAhead(a0) }
    if (free && walking && !done) { now.current.walked = true; setWalked(true) }
    if (!svg) return
    const wide = box.current.clientWidth, may = ex && P && !m && !free && wide >= 900 && now.current.at === i
    const a = may && project(i - 1, 0, 0), b = may && project(i - 1, 1, 1), other = may && project(i - 1, 0, 1), last = may && project(i - 1, 1, 0)
    // when the visitor looks away and the picture leaves the view, its labels leave too
    const show = a && b && other && last && Math.min(a[0], b[0]) > -20 && Math.max(a[0], b[0]) < wide + 20
    svg.parentElement.classList.toggle('is-on', !!show)
    if (!show) { svg.querySelectorAll('path').forEach((p) => p.setAttribute('d', '')); return }
    const cols = { l: [], r: [] }
    P.forEach((p, k) => { if (p) { const [sx, sy] = project(i - 1, p[0], p[1]); cols[p[0] < 0.5 ? 'l' : 'r'].push({ k, sx, sy }) } })
    // keep the two sides even
    for (const [f, t] of [['l', 'r'], ['r', 'l']]) while (cols[f].length > cols[t].length + 1) { cols[f].sort((p, q) => (f === 'l' ? q.sx - p.sx : p.sx - q.sx)); cols[t].push(cols[f].shift()) }
    let d = ''
    for (const s of ['l', 'r']) {
      const list = cols[s].sort((p, q) => p.sy - q.sy), gap = now.current.h > 1 ? 82 : 58
      let y = -1e9
      list.forEach((o) => { o.y = Math.max(o.sy, y + gap); y = o.y })
      const over = y - Math.max(b[1], a[1] + list.length * gap); if (over > 0) list.forEach((o) => { o.y -= over })
      list.forEach((o) => {
        const el = marks.current[o.k]; if (!el) return
        const edge = s === 'l' ? Math.min(a[0], b[0]) - 34 : Math.max(a[0], b[0]) + 34
        el.className = `mu-mark is-${s}`
        el.style.transform = `translate(${edge.toFixed(1)}px, ${o.y.toFixed(1)}px)`
        d += `M${edge.toFixed(1)} ${o.y.toFixed(1)}L${(edge + (s === 'l' ? 16 : -16)).toFixed(1)} ${o.y.toFixed(1)}L${o.sx.toFixed(1)} ${o.sy.toFixed(1)}`
        const c = svg.querySelectorAll('circle')[o.k]; c?.setAttribute('cx', o.sx); c?.setAttribute('cy', o.sy)
      })
    }
    svg.querySelectorAll('path').forEach((p) => p.setAttribute('d', d))
  }

  useEffect(() => {
    const key = (e) => {
      if (e.target.closest?.('input, textarea, [role="dialog"]') || e.ctrlKey || e.metaKey || e.altKey) return
      const { hall: H, at: a, go: g, near: z, zoomed: big, halls: menu, roam: on, ahead: front, list: shown, free: start0, back: leave } = now.current
      if (e.key === 'Escape' && menu) return setHalls(false)
      if (e.key === 'Escape' && shown) return setList(false)
      if (e.target.closest?.('.mu-panel, .mu-list, .mu-map, .mu-halls')) return
      if (e.key === 'Escape' && big) return eng.current?.zoom(0)
      if (!on && a > 0 && (e.key === '+' || e.key === '=' || e.key === '-')) return eng.current?.zoom(e.key === '-' ? 1 / 1.5 : 1.5)
      const way = STEPS[e.code]
      if (way && (on || !TURN.includes(e.code))) { // walking keys start the free walk by themselves
        e.preventDefault(); if (!on) start0()
        eng.current?.hold(way, true); eng.current?.hold('fast', e.shiftKey); return
      }
      if (on) { if (e.key === 'Escape') leave(); if (e.key === 'Enter' && front && !e.target.closest?.('button, a')) g(front); return }
      if (!H) return
      if (e.key === 'ArrowRight') { e.preventDefault(); g(a + 1) }
      if (e.key === 'ArrowLeft') { e.preventDefault(); g(a - 1) }
      if (e.key === 'Escape' && z) g(a)
    }
    const lift = (e) => { const way = STEPS[e.code]; if (way) eng.current?.hold(way, false); if (e.key === 'Shift') eng.current?.hold('fast', false); if (e.key === 'Meta' || e.key === 'Alt') eng.current?.release() }
    const stop = () => eng.current?.release()
    window.addEventListener('keydown', key); window.addEventListener('keyup', lift); window.addEventListener('blur', stop); window.addEventListener('contextmenu', stop)
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('keyup', lift); window.removeEventListener('blur', stop); window.removeEventListener('contextmenu', stop) }
  }, [])
  useEffect(() => { document.title = id && hall ? `${hall.name}: Art & Culture Museum · UPSCAtlas` : 'Art & Culture Museum in 3D for UPSC · UPSCAtlas' }, [id, hall])

  const hold = (way) => { // a button that walks for as long as it is held
    const off = () => eng.current?.hold(way, false)
    return { onPointerDown: (e) => { e.currentTarget.setPointerCapture(e.pointerId); eng.current?.hold(way, true) }, onPointerUp: off, onPointerCancel: off, onLostPointerCapture: off, onContextMenu: (e) => e.preventDefault(),
      onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); eng.current?.hold(way, true) } }, onKeyUp: off, onBlur: off }
  }

  return (
    <div className="mu" ref={box}>
      <canvas ref={canvas} aria-label={hall ? `${hall.name}, a 3D museum hall` : 'The museum entrance in 3D'} role="img" />
      {flat && x?.photo && <img className="mu-flat" src={`/museum/${x.photo}.webp`} alt={x.title} />}
      <div className="mu-marks" aria-hidden={!pts}>
        <svg ref={lines}><path className="mu-under" /><path />{pts && pts.map((p, i) => p ? <circle key={`${x.id}${i}`} r="4" /> : <circle key={`${x.id}${i}`} r="0" />)}</svg>
        {pts && x.labels.map(([t, more], i) => pts[i] && <p key={x.id + t} ref={(el) => { marks.current[i] = el }} className="mu-mark"><b>{t}</b>{h > 1 && <span>{more}</span>}</p>)}
      </div>
      <nav className="mu-bar" aria-label="Museum halls">
        <button type="button" className="mu-home" disabled={!hall} onClick={() => enter('')}>Art &amp; Culture Museum</button>
        <div className="mu-pick">
          <button type="button" aria-label="Previous hall" disabled={!hall} onClick={() => enter(MUSEUM[h - 1]?.id)}><Arrow back /></button>
          <button type="button" className="mu-now" aria-expanded={halls} aria-controls="mu-halls" onClick={() => { setList(false); setHalls((v) => !v) }}><span>{hall ? hall.name : 'Choose a hall'}</span><Arrow down /></button>
          <button type="button" aria-label="Next hall" disabled={h === MUSEUM.length - 1} onClick={() => enter(MUSEUM[h + 1].id)}><Arrow /></button>
        </div>
        <p>{hall ? `Hall ${h + 1} of ${MUSEUM.length}` : `${MUSEUM.length} halls`}</p>
      </nav>
      {halls && <Halls id={id || ''} onClose={() => setHalls(false)} onPick={(k) => { setHalls(false); if (k !== (id || '')) enter(k) }} />}
      {!hall && !roam && <div className="mu-hello">
        <p>Walk through {MUSEUM.length} halls of Indian art and culture. Start at the door, or choose any hall above.</p>
        <div className="mu-ways"><button type="button" className="mu-go" onClick={() => go(1)}>Enter {MUSEUM[0].name}<Arrow /></button><button type="button" className="mu-free" onClick={free}>Walk freely</button></div>
      </div>}
      {hall && at === 0 && !roam && <div className={`mu-title${moving ? '' : ' is-on'}`}>
        <p className="mu-where">Hall {h + 1} · {hall.when}</p>
        <h1>{hall.name}</h1>
        <p>{hall.opening}</p>
        <div className="mu-ways"><button type="button" className="mu-go" onClick={() => go(1)}>Start the walk<Arrow /></button><button type="button" className="mu-free" onClick={free}>Walk freely</button></div>
      </div>}
      {hasPanel && <aside className={`mu-panel${open ? ' is-open' : ''}${near ? ' is-near' : ''}`} ref={panel}>
        <button type="button" className="mu-pull" onClick={() => setOpen((v) => !v)} aria-expanded={open}>{open ? 'Show the hall' : 'Read more'}</button>
        {x ? <Exhibit key={x.id} x={x} i={at - 1} n={n} pointed={window.innerWidth >= 900 ? pts : null} onMap={ownMap ? () => showMap(ownMap) : null} /> : <HallEnd key={hall.id} hall={hall} onMap={() => showMap(sitesMap(hall))} />}
      </aside>}
      {x && !roam && !map && !flat && <div className={`mu-zoomer${near ? ' is-near' : ''}`}>
        <button type="button" aria-label="Zoom in" onClick={() => eng.current?.zoom(1.6)}>+</button>
        <button type="button" aria-label="Zoom out" disabled={!zoomed} onClick={() => eng.current?.zoom(1 / 1.6)}>−</button>
      </div>}
      {roam && <div className="mu-roam">
        {ahead > 0 && hall?.exhibits[ahead - 1] && <button type="button" className="mu-go" onClick={() => go(ahead)}>Read: {hall.exhibits[ahead - 1].title}</button>}
        {!walked && <p>{matchMedia('(pointer: coarse)').matches ? 'Tap the floor to walk there. Drag to look around.' : 'Click the floor, or use the arrow keys, to walk. Drag to look around.'}</p>}
        <div>
          <button type="button" aria-label="Walk back" {...hold('back')}><Arrow down /></button>
          <button type="button" aria-label="Walk forward" {...hold('go')}><Arrow up /></button>
          <button type="button" onClick={back}>{hall ? 'Guided walk' : 'Back to the front'}</button>
        </div>
      </div>}
      {hall && !map && <button type="button" className="mu-edge" aria-expanded={list} aria-controls="mu-list" onClick={() => { setMap(null); setList((v) => !v) }}>In this hall</button>}
      {hall && list && <HallList hall={hall} at={roam ? ahead : at} onClose={() => setList(false)} onPick={(i) => { if (i === at && !roam) setList(false); else go(i) }} />}
      {map && <Suspense fallback={null}><MuseumMap key={map.title} map={map} onClose={() => setMap(null)} /></Suspense>}
      {hall && at > 0 && !roam && <div className={`mu-walk${near ? ' is-near' : ''}`}>
        <button type="button" onClick={() => go(at - 1)} aria-label={at === 1 ? 'Back to the door of the hall' : 'Previous exhibit'}><Arrow back /></button>
        {x?.photo && <button type="button" className="mu-near" onClick={() => go(at)} aria-pressed={near}>{near ? 'Step back' : 'Look closer'}</button>}
        {ownMap && <button type="button" className="mu-mapbtn" aria-label="Map" onClick={() => showMap(ownMap)}><MapIcon /><span>Map</span></button>}
        <button type="button" className="mu-freebtn" onClick={free}>Walk freely</button>
        <button type="button" className="mu-next" onClick={() => go(at + 1)}>{at <= n - 1 ? 'Next' : at === n ? 'Finish the hall' : MUSEUM[h + 1] ? `Go to ${MUSEUM[h + 1].name}` : 'Back to the entrance'}<Arrow /></button>
      </div>}
      <div className={`mu-curtain${dark ? ' is-on' : ''}`} aria-hidden />
    </div>
  )
}
