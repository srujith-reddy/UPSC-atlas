// The Art & Culture museum: a 3D walk through the halls, with the text of each exhibit beside it.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MUSEUM } from '../index.js'
import { PHOTOS } from '../photos.js'
import { SIZES } from '../sizes.js'
import { POINTS } from './points.js'
import { pyqQuestionLink } from '../../pyqLinks.js'
import './museum.css'

const base = '/essentials/museum'
const Arrow = ({ back }) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={back ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} /></svg>

function Credit({ photo, note }) {
  const p = PHOTOS[photo]
  if (!p) return null
  return <p className="mu-credit">{note ? `${note}. ` : ''}Photo: {p.by}, {p.licence}, <a href={p.page} target="_blank" rel="noreferrer">Wikimedia Commons</a></p>
}

const Rows = ({ rows }) => <dl className="mu-rows">{rows.map(([k, v]) => <div key={k + v}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>

function Exhibit({ x, i, n, pointed }) {
  const rest = (x.labels || []).filter((_, k) => !pointed?.[k]) // what has no line on the photo is told here
  return (
    <>
      <p className="mu-where">{x.room ? `${x.room} · ` : ''}{i + 1} of {n}</p>
      <h1>{x.title}</h1>
      <Rows rows={x.facts} />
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

function HallEnd({ hall }) {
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
      {part === 'places' && <Rows rows={(hall.sites || []).map(([a, b, d]) => [a, d ? `${b}. ${d}` : b])} />}
      {part === 'q' && (!qs ? <p>Loading the questions…</p> : <>
        {qs.pyq.length > 0 && <><h2>Prelims</h2><ol className="mu-qs">{qs.pyq.map((q) => <Question key={q.id} q={q} />)}</ol></>}
        {qs.mains.length > 0 && <><h2>Mains</h2><ul className="mu-mains">{qs.mains.map((q) => <li key={q.id}>{q.q} <span>{q.y}</span></li>)}</ul></>}
        {!qs.pyq.length && !qs.mains.length && <p>No past questions for this hall yet.</p>}
      </>)}
    </>
  )
}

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
  const box = useRef(null), canvas = useRef(null), panel = useRef(null), tabs = useRef(null), lines = useRef(null), marks = useRef([])
  const eng = useRef(null), now = useRef({}), startAt = useRef(0)
  const n = hall?.exhibits.length || 0
  const x = at >= 1 && at <= n ? hall?.exhibits[at - 1] : null
  const pts = x?.photo && POINTS[hall.id]?.[x.id]
  const spec = useMemo(() => hall
    ? { id: hall.id, name: hall.name, next: MUSEUM[h + 1] ? { id: MUSEUM[h + 1].id, name: MUSEUM[h + 1].name, photo: MUSEUM[h + 1].exhibits.find((e) => e.photo && SIZES[e.photo])?.photo } : null, exhibits: hall.exhibits.map((e) => ({ title: e.title, room: e.room, photo: e.photo && SIZES[e.photo] ? e.photo : null, facts: e.facts, points: e.photo && !!POINTS[hall.id]?.[e.id] })) }
    : { lobby: true, doors: MUSEUM.slice(0, 2).map((m) => ({ name: m.name, photo: m.exhibits.find((e) => e.photo).photo })) }, [hall, h])

  const specRef = useRef(spec); specRef.current = spec
  const enter = useCallback((k) => { setDark(true); setTimeout(() => nav(k ? `${base}/${k}` : base), 380) }, [nav])
  const go = useCallback((i) => {
    const { hall: H, n: N, h: ix, at: cur } = now.current
    if (!H) { eng.current?.go(i); setAt(i); setTimeout(() => enter(MUSEUM[i - 1].id), 1500); return }
    if (i > N + 1) return enter(MUSEUM[ix + 1]?.id)
    if (i < 0) return enter(MUSEUM[ix - 1]?.id)
    if (i === cur) { setNear((v) => { eng.current?.look(!v); return !v }); return }
    setAt(i); setNear(false); setMoving(true); eng.current?.go(i)
    if (panel.current) panel.current.scrollTop = 0
  }, [enter])
  now.current = { hall, n, h, at, x, pts, near, go }

  // the 3D engine: made once, kept while the visitor walks from hall to hall
  useEffect(() => {
    let off = false, e
    import('./museum3d.js').then(({ mountMuseum }) => {
      if (off) return
      try { e = mountMuseum(canvas.current, { onFrame: draw, onArrive: () => setMoving(false), onPick: (i) => now.current.go(i) }) } catch { setFlat(true); setDark(false); return }
      eng.current = e
      if (import.meta.env.DEV) window.__museum = e
      setFlat((v) => v); measure(); start()
    }).catch(() => { if (!off) { setFlat(true); setDark(false) } })
    return () => { off = true; e?.dispose(); eng.current = null }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function start() {
    if (!eng.current) return
    setNear(false); setMoving(true); setAt(0); setOpen(false)
    document.fonts.ready.then(() => { eng.current?.show(specRef.current, 0); measure(); requestAnimationFrame(() => setDark(false)) })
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
  const hasPanel = !!hall && at > 0
  useEffect(() => { measure(); window.addEventListener('resize', measure); return () => window.removeEventListener('resize', measure) }, [measure, hasPanel, near])

  // labels: a name at the side of the photo and a thin line to the very thing it names
  function draw({ moving: m, at: i, project }) {
    const { x: ex, pts: P, near: z } = now.current, svg = lines.current
    if (!svg) return
    const show = ex && P && !m && !z && box.current.clientWidth >= 900 && now.current.at === i
    svg.parentElement.classList.toggle('is-on', !!show)
    if (!show) return
    const a = project(i - 1, 0, 0), b = project(i - 1, 1, 1)
    if (!a) return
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
      const { hall: H, at: a, go: g, near: z } = now.current
      if (!H) return
      if (e.key === 'ArrowRight') { e.preventDefault(); g(a + 1) }
      if (e.key === 'ArrowLeft') { e.preventDefault(); g(a - 1) }
      if (e.key === 'Escape' && z) g(a)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  const wheel = useRef(0)
  const onWheel = (e) => { // one turn of the wheel over the hall is one step of the walk
    if (!hall || Math.abs(e.deltaY) < 12 || e.timeStamp - wheel.current < 900) return
    wheel.current = e.timeStamp; go(at + (e.deltaY > 0 ? 1 : -1))
  }
  useEffect(() => { document.title = id && hall ? `${hall.name}: Art & Culture Museum · UPSCAtlas` : 'Art & Culture Museum in 3D for UPSC · UPSCAtlas' }, [id, hall])
  useEffect(() => { const t = tabs.current, el = t?.querySelector('[aria-current]'); if (el) t.scrollTo({ left: el.offsetLeft - t.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' }) }, [id])

  return (
    <div className="mu" ref={box}>
      <canvas ref={canvas} onWheel={onWheel} aria-label={hall ? `${hall.name}, a 3D museum hall` : 'The museum entrance in 3D'} role="img" />
      {flat && x?.photo && <img className="mu-flat" src={`/museum/${x.photo}.webp`} alt={x.title} />}
      <div className="mu-marks" aria-hidden={!pts}>
        <svg ref={lines}><path className="mu-under" /><path />{pts && pts.map((p, i) => p ? <circle key={`${x.id}${i}`} r="4" /> : <circle key={`${x.id}${i}`} r="0" />)}</svg>
        {pts && x.labels.map(([t, more], i) => pts[i] && <p key={x.id + t} ref={(el) => { marks.current[i] = el }} className="mu-mark"><b>{t}</b>{h > 1 && <span>{more}</span>}</p>)}
      </div>
      <nav className="mu-tabs" ref={tabs} aria-label="Museum halls">
        <button type="button" aria-current={hall ? undefined : 'page'} onClick={() => hall && enter('')}>Entrance</button>
        {MUSEUM.map((m) => <button key={m.id} type="button" aria-current={m.id === id ? 'page' : undefined} onClick={() => m.id !== id && enter(m.id)}>{m.name}</button>)}
      </nav>
      {!hall && <div className="mu-hello">
        <p>Walk through {MUSEUM.length} halls of Indian art and culture. Start at the first door, or choose any hall above.</p>
        <button type="button" className="mu-go" onClick={() => go(1)}>Enter {MUSEUM[0].name}<Arrow /></button>
      </div>}
      {hall && at === 0 && <div className={`mu-title${moving ? '' : ' is-on'}`}>
        <p className="mu-where">Hall {h + 1} · {hall.when}</p>
        <h1>{hall.name}</h1>
        <p>{hall.opening}</p>
        <button type="button" className="mu-go" onClick={() => go(1)}>Start the walk<Arrow /></button>
      </div>}
      {hasPanel && <aside className={`mu-panel${open ? ' is-open' : ''}${near ? ' is-near' : ''}`} ref={panel}>
        <button type="button" className="mu-pull" onClick={() => setOpen((v) => !v)} aria-expanded={open}>{open ? 'Show the hall' : 'Read more'}</button>
        {x ? <Exhibit key={x.id} x={x} i={at - 1} n={n} pointed={window.innerWidth >= 900 ? pts : null} /> : <HallEnd key={hall.id} hall={hall} />}
      </aside>}
      {hall && at > 0 && <div className={`mu-walk${near ? ' is-near' : ''}`}>
        <button type="button" onClick={() => go(at - 1)} aria-label={at === 1 ? 'Back to the door of the hall' : 'Previous exhibit'}><Arrow back /></button>
        {x?.photo && <button type="button" className="mu-near" onClick={() => go(at)} aria-pressed={near}>{near ? 'Step back' : 'Look closer'}</button>}
        <button type="button" className="mu-next" onClick={() => go(at + 1)}>{at <= n - 1 ? 'Next' : at === n ? 'Finish the hall' : MUSEUM[h + 1] ? `Go to ${MUSEUM[h + 1].name}` : 'Back to the entrance'}<Arrow /></button>
      </div>}
      <div className={`mu-curtain${dark ? ' is-on' : ''}`} aria-hidden />
    </div>
  )
}
