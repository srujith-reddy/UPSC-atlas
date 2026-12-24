import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import BackButton from '../BackButton.jsx'
import { mountStage } from './stage.js'
import './geo.css'

// every world brings { name, wait, steps, build, More }
const WORLDS = {
  'earth-and-sun': () => import('./orbit/index.jsx'),
  'inside-the-earth': () => import('./inside/index.jsx'),
  volcano: () => import('./volcano/index.jsx'),
  'volcano-types': () => import('./types/index.jsx'),
  'latitude-longitude': () => import('./globe/index.jsx'),
  'magma-bodies': () => import('./bodies/index.jsx'),
}

// One world of the geography section: a 3D scene that fills the screen, told step by step (?step=), and more to read below it.
// labels come in kinds, each with its own look, so that a layer is never mistaken for a boundary
const KEY = { layer: 'Layer', line: 'Boundary between layers', wave: 'Wave', point: 'Place', zone: 'Zone', move: 'Movement' }, TAGS = { line: 'Boundary' }
const rich = (t) => t.split('**').map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))
const wide = () => window.innerWidth > 900

export default function WorldPage() {
  const { world } = useParams(), [w, setW] = useState(null)
  useEffect(() => { let gone = false; setW(null); WORLDS[world]?.().then((m) => !gone && setW({ id: world, ...m.default })); return () => { gone = true } }, [world])
  if (!WORLDS[world]) return <Navigate to="/geography/volcano" replace />
  return w?.id === world ? <World key={world} {...w} /> : <div className="geo"><section className="geo-stage" /></div>
}

function World({ id, name, wait, steps: STEPS, build, More, kinds }) {
  const box = useRef(null), canvas = useRef(null), card = useRef(null), stage = useRef(null)
  const [params, setParams] = useSearchParams()
  const at = Math.max(1, Math.min(STEPS.length, Number(params.get('step')) || 1)) - 1
  const [load, setLoad] = useState(0), [ready, setReady] = useState(false), [failed, setFailed] = useState(false)
  const now = useRef(at)
  const go = (i) => {
    const k = Math.max(0, Math.min(STEPS.length - 1, i))
    if (k !== now.current) setParams(k ? { step: k + 1 } : {}, { replace: true, preventScrollReset: true })
  }
  // the scene keeps clear of the card: to the right of it, or above it on a phone
  const fit = () => {
    const s = stage.current; if (!s) return
    if (wide()) s.shift((card.current.offsetLeft + card.current.offsetWidth) / 2 / box.current.offsetWidth, 0)
    else s.shift(0, -card.current.offsetHeight / 2 / box.current.offsetHeight)
  }
  useEffect(() => {
    let gone = false
    mountStage(canvas.current, build, { onProgress: (p) => !gone && setLoad(p), onReady: () => !gone && setReady(true) }).then((s) => {
      if (gone) { s.dispose(); return }
      stage.current = s
      if (import.meta.env.DEV) window.__geo = s
      fit(); s.goTo(STEPS[now.current], true); s.start()
    }).catch((e) => { console.error(e); if (!gone) setFailed(true) })
    const watch = new ResizeObserver(fit)
    watch.observe(card.current); watch.observe(box.current)
    return () => { gone = true; watch.disconnect(); stage.current?.dispose(); stage.current = null }
  }, [])
  useEffect(() => { if (now.current !== at) { now.current = at; stage.current?.goTo(STEPS[at]) } }, [at])
  useEffect(() => {
    const key = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select,[contenteditable]') || box.current.getBoundingClientRect().bottom < 200) return
      if (e.key === 'ArrowRight') go(now.current + 1); else if (e.key === 'ArrowLeft') go(now.current - 1)
      else if (e.key === '+' || e.key === '=') stage.current?.zoom(.8); else if (e.key === '-') stage.current?.zoom(1.25)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [setParams])
  // on a phone the row of kinds is wider than the screen: bring the chosen one into view
  useEffect(() => { const a = box.current.querySelector('.geo-kinds [aria-current]'), n = a?.parentElement; if (n) n.scrollLeft = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2 }, [STEPS[at].kind])
  const s = STEPS[at], looks = Object.keys(KEY).filter((k) => s.marks.some((m) => m.kind === k)), last = at === STEPS.length - 1
  return (
    <div className="geo">
      <section ref={box} className="geo-stage" aria-label={`${name}, in 3D`}>
        <canvas ref={canvas} role="img" aria-label={`3D scene. Step ${at + 1}: ${s.title}`} />
        <div className="geo-marks" aria-hidden key={at}>{s.marks.map((m, i) => <span key={m.text} data-mark={i} className={m.cal ? `is-cal is-${m.cal[4]}` : m.big ? 'is-big' : m.kind ? `is-kind is-${m.kind}` : undefined} style={m.c ? { '--c': m.c } : undefined}><i /><b>{m.cal ? <><u>{m.cal[0]}</u><em>{m.cal[1]}</em>{m.cal[2]}<small>{m.cal[3]}</small></> : m.kind ? <>{TAGS[m.kind] && <u>{TAGS[m.kind]}</u>}{m.text}{m.sub && <small>{m.sub}</small>}</> : m.text}</b></span>)}</div>
        {looks.length > 1 && <ul className="geo-key" aria-label="What the labels mean">{looks.map((k) => <li key={k} className={`is-${k}`}><i />{KEY[k]}</li>)}</ul>}
        <div className="geo-back"><BackButton pathname={`/geography/${id}`} /></div>
        <div ref={card} className="geo-card">
          <div className="geo-top"><BackButton pathname={`/geography/${id}`} />
          <div className="geo-rail" role="group" aria-label="Steps">{STEPS.map((x, i) => <button key={x.title} type="button" className={i < at ? 'is-done' : ''} aria-current={i === at ? 'step' : undefined} aria-label={`Step ${i + 1}: ${x.title}`} title={x.title} onClick={() => go(i)}><i /></button>)}</div></div>
          <div key={at} className="geo-words" aria-live="polite">
            {at === 0 ? <h1><small>{name}</small>{s.title}</h1> : <h2><small>Step {at + 1} of {STEPS.length}</small>{s.title}</h2>}
            {s.text.map((t) => <p key={t}>{rich(t)}</p>)}
            {s.stages && <div className="geo-parts"><ol>{s.stages.map(([, t], i) => <li key={t} data-part={i}><span>{rich(t)}</span></li>)}</ol><button type="button" onClick={() => stage.current?.replay()}>Play it again</button></div>}
            {s.next && <Link className="geo-next" to={s.next[1]}>{s.next[0]}</Link>}
            <p className="geo-like"><b>Real examples</b>{rich(s.eg)}</p>
            <div className="geo-exam"><b>For Prelims</b><ul><li><strong>{s.exam}</strong></li>{s.facts.map((f) => <li key={f}>{rich(f)}</li>)}</ul></div>
          </div>
          <div className="geo-go">
            <button type="button" onClick={() => go(at - 1)} disabled={!at} aria-label="Previous step"><svg viewBox="0 0 24 24" aria-hidden><path d="M15 5l-7 7 7 7" /></svg></button>
            <button type="button" className="is-next" onClick={() => go(last ? 0 : at + 1)}>{last ? 'Watch again' : 'Next'}<svg viewBox="0 0 24 24" aria-hidden>{last ? <path d="M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5" /> : <path d="M9 5l7 7-7 7" />}</svg></button>
          </div>
        </div>
        {kinds && <nav className="geo-kinds" aria-label="Kinds of volcano"><Link to="/geography/volcano" aria-current={s.kind ? undefined : 'true'}>How it works</Link>{kinds.map(([k, t, n]) => <Link key={k} to={`/geography/volcano-types${n > 1 ? `?step=${n}` : ''}`} replace={!!s.kind} preventScrollReset aria-current={s.kind === k ? 'true' : undefined}>{t}</Link>)}</nav>}
        <div className="geo-zoom" role="group" aria-label="Zoom">
          <button type="button" aria-label="Zoom in" onClick={() => stage.current?.zoom(.8)}><svg viewBox="0 0 24 24" aria-hidden><path d="M12 5v14M5 12h14" /></svg></button>
          <button type="button" aria-label="Zoom out" onClick={() => stage.current?.zoom(1.25)}><svg viewBox="0 0 24 24" aria-hidden><path d="M5 12h14" /></svg></button>
          <button type="button" aria-label="Back to the first view" title="Back to the first view" onClick={() => stage.current?.home()}><svg viewBox="0 0 24 24" aria-hidden><path d="M5 11a7.500 7.500 0 1 1 1 5M5 5v6h6" /></svg></button>
        </div>
        <p className={`geo-note${at ? '' : ' is-first'}`}><span className="is-mouse">Drag to turn. Scroll to zoom in.</span><span className="is-touch">Drag to turn. Pinch to zoom.</span> Not to scale.</p>
        <div className={`geo-load${ready ? ' is-gone' : ''}`} aria-hidden={ready}><p>{failed ? 'The 3D view could not open here. The story below still works.' : wait}</p>{!failed && <i><b style={{ transform: `scaleX(${load})` }} /></i>}</div>
      </section>
      <More />
    </div>
  )
}
