import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import BackButton from '../BackButton.jsx'
import { mountStage } from './stage.js'
import Captions from './cinema/Captions.jsx'
import Labels from './cinema/Labels.jsx'
import PlayBar from './cinema/PlayBar.jsx'
import { labels as labelMotion } from './cinema/labels.js'
import './geo.css'

// every world brings { name, wait, steps, build, More }
const WORLDS = {
  'earth-and-sun': () => import('./orbit/index.jsx'),
  'inside-the-earth': () => import('./inside/index.jsx'),
  plates: () => import('./plates/index.jsx'),
  minerals: () => import('./rocks/minerals/index.jsx'),
  igneous: () => import('./rocks/igneous/index.jsx'),
  sedimentary: () => import('./rocks/sedimentary/index.jsx'),
  metamorphic: () => import('./rocks/metamorphic/index.jsx'),
  'rock-cycle': () => import('./rocks/cycle/index.jsx'),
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

// when something did not arrive: say what helps, with a button that does it
const Reload = ({ late }) => <><p>{late ? 'This is taking longer than usual. If it does not open, please reload the page.' : 'The 3D animation did not load. Please reload the page.'}</p><button type="button" onClick={() => location.reload()}>Reload the page</button></>

export default function WorldPage() {
  const { world } = useParams(), [w, setW] = useState(null), [lost, setLost] = useState(false)
  useEffect(() => { let gone = false; setW(null); setLost(false); WORLDS[world]?.().then((m) => !gone && setW({ id: world, ...m.default })).catch((e) => { console.error(e); if (!gone) setLost(true) }); return () => { gone = true } }, [world])
  if (!WORLDS[world]) return <Navigate to="/geography/volcano" replace />
  return w?.id === world ? <World key={world} {...w} /> : <div className="geo"><section className="geo-stage">{lost && <div className="geo-load"><Reload /></div>}</section></div>
}

function World({ id, name, wait, steps: STEPS, build, More, kinds, film, cinema }) {
  // a story that explains itself inside the picture starts with its notes folded away
  const [slim, setSlim] = useState(!!film), [open, setOpen] = useState(null), [play, setPlay] = useState(true), [hand, setHand] = useState(false)
  const run = (on) => { setPlay(on); stage.current?.halt(!on) }, read = (m) => { setOpen(m); run(!m); if (!m) stage.current?.untap() }
  // each part of a cinema story can be switched on or off by itself: { captions, labels, bar }
  const { captions, labels, bar } = cinema ?? {}
  // the bar: one big button on the picture; a press on the picture or the space bar does the same
  const [ended, setEnded] = useState(false), [pulse, setPulse] = useState(0), toggle = useRef(null)
  toggle.current = () => { if (open) { read(null); return } setPulse((n) => n + 1); if (ended) { stage.current?.replay(); run(true) } else run(!play) }
  const box = useRef(null), canvas = useRef(null), card = useRef(null), stage = useRef(null)
  const [params, setParams] = useSearchParams()
  const at = Math.max(1, Math.min(STEPS.length, Number(params.get('step')) || 1)) - 1
  const [load, setLoad] = useState(0), [ready, setReady] = useState(false), [failed, setFailed] = useState(false), [late, setLate] = useState(false)
  // a picture that takes very long: say what helps
  useEffect(() => { setLate(false); if (ready || failed) return; const t = setTimeout(() => setLate(true), 25000); return () => clearTimeout(t) }, [ready, failed])
  const [mix, setMix] = useState(['sea', 'land', 'together'])
  // in the Plate Lab the student builds the step: two plates and the way they move
  const stepOf = (i, m = mix) => { const l = STEPS[i].lab; if (!l) return STEPS[i]; const [a, b, how] = m; return { ...STEPS[i], ...l[how === 'past' ? how : `${a === 'sea' ? a : b}|${a === 'sea' ? b : a}|${how}`] } }
  const choose = (k, v) => { setMix((o) => o.map((x, i) => (i === k ? v : x))); setOpen(null); run(true) }
  const now = useRef(at)
  const go = (i) => {
    const k = Math.max(0, Math.min(STEPS.length - 1, i))
    if (k !== now.current) setParams(k ? { step: k + 1 } : {}, { replace: true, preventScrollReset: true })
  }
  // the scene keeps clear of the card: to the right of it, or above it on a phone
  const fit = () => {
    const s = stage.current; if (!s) return
    if (film) s.shift(0, captions && !wide() ? .07 : bar ? -.03 : 0) // the picture has its own place
    else if (wide()) s.shift((card.current.offsetLeft + card.current.offsetWidth) / 2 / box.current.offsetWidth, 0)
    else s.shift(0, -card.current.offsetHeight / 2 / box.current.offsetHeight)
  }
  useEffect(() => {
    let gone = false
    // one moment later: in development React mounts everything twice, and two stages on one canvas would spoil each other's pictures
    const begin = setTimeout(() => mountStage(canvas.current, build, { opening: stepOf(now.current), movable: !!film, layers: labels ? [labelMotion] : [], onEnd: bar ? (e) => !gone && setEnded(e) : undefined, onPress: bar ? () => toggle.current() : undefined, onTap: (m) => { setOpen(m); run(false) }, onProgress: (p) => !gone && setLoad(p), onReady: () => !gone && setReady(true) }).then((s) => {
      if (gone) { s.dispose(); return }
      stage.current = s
      if (import.meta.env.DEV || import.meta.env.VITE_PROBE) window.__geo = s
      fit(); s.goTo(stepOf(now.current), true); s.start()
    }).catch((e) => { console.error(e); if (!gone) setFailed(true) }), 0)
    const watch = new ResizeObserver(fit)
    watch.observe(card.current); watch.observe(box.current)
    return () => { gone = true; clearTimeout(begin); watch.disconnect(); stage.current?.dispose(); stage.current = null }
  }, [])
  useEffect(() => { if (now.current !== at) { now.current = at; setOpen(null); setPlay(true); const s = stage.current, next = stepOf(at), late = s?.prepare(next); if (!late) { if (s) { s.goTo(next); setReady(true) } return } setReady(false); late.then(() => { if (now.current === at) { s.goTo(next); setReady(true) } }) } }, [at])
  useEffect(() => { if (STEPS[now.current].lab) stage.current?.goTo(stepOf(now.current)) }, [mix.join()])
  useEffect(fit, [slim, at])
  useEffect(() => {
    const key = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select,[contenteditable]') || box.current.getBoundingClientRect().bottom < 200) return
      if (e.key === 'Escape') read(null)
      if (bar && e.key === ' ' && !e.target.closest?.('button,a')) { e.preventDefault(); toggle.current(); return }
      if (e.key === 'ArrowRight') go(now.current + 1); else if (e.key === 'ArrowLeft') go(now.current - 1)
      else if (e.key === '+' || e.key === '=') stage.current?.zoom(.8); else if (e.key === '-') stage.current?.zoom(1.25)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [setParams])
  // on a phone the row of kinds is wider than the screen: bring the chosen one into view
  useEffect(() => { const a = box.current.querySelector('.geo-kinds [aria-current]'), n = a?.parentElement; if (n) n.scrollLeft = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2 }, [STEPS[at].kind])
  const s = stepOf(at), key_ = s.lab ? at + mix.join() : at, looks = Object.keys(KEY).filter((k) => s.marks.some((m) => m.kind === k)), last = at === STEPS.length - 1
  // the picture and what stands on it. A story that explains itself keeps all its words beside the picture, never on top of it
  const view = <>
        <canvas ref={canvas} role="img" aria-label={`3D scene. Step ${at + 1}: ${s.title}`} />
        {captions && s.caps && <Captions key={'cap' + key_} lines={s.caps} />}
        {labels && <Labels key={'cue' + key_} title={s.title} marks={s.marks} onMore={read} />}
        {!cinema && <div className="geo-marks" aria-hidden={!film} key={key_}>{s.marks.map((m, i) => <span key={m.text} data-mark={i} className={m.cal ? `is-cal is-${m.cal[4]}` : m.big ? 'is-big' : m.kind ? `is-kind is-${m.kind}${m.more ? ' is-more' : ''}` : undefined} style={m.c ? { '--c': m.c } : undefined}><i /><b {...(m.more ? { role: 'button', tabIndex: 0, onClick: () => read(m), onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); read(m) } } } : {})}>{m.cal ? <><u>{m.cal[0]}</u><em>{m.cal[1]}</em>{m.cal[2]}<small>{m.cal[3]}</small></> : m.kind ? <>{!film && TAGS[m.kind] && <u>{TAGS[m.kind]}</u>}{m.text}{m.sub && !film && <small>{m.sub}</small>}</> : m.text}</b></span>)}</div>}
        {!cinema && s.chain && <div className="geo-say" key={'say' + key_}><i className="geo-say-line" /><i className="geo-say-ring" /><button type="button" className="geo-tag" onClick={(e) => { const m = s.marks.find((x) => x.text === e.currentTarget.textContent); if (m?.more) read(m) }} /></div>}
        <div className="geo-back"><BackButton pathname={`/geography/${id}`} /></div>
        <div className="geo-zoom" role="group" aria-label={film ? 'Move and zoom' : 'Zoom'}>
          {film && <button type="button" aria-label="Move the picture" title={hand ? 'Dragging moves the picture. Press to turn it again' : 'Move the picture (or drag with the right mouse button)'} aria-pressed={hand} onClick={() => { setHand(!hand); stage.current?.hand(!hand) }}><svg viewBox="0 0 24 24" aria-hidden><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" /></svg></button>}
          <button type="button" aria-label="Zoom in" onClick={() => stage.current?.zoom(.8)}><svg viewBox="0 0 24 24" aria-hidden><path d="M12 5v14M5 12h14" /></svg></button>
          <button type="button" aria-label="Zoom out" onClick={() => stage.current?.zoom(1.25)}><svg viewBox="0 0 24 24" aria-hidden><path d="M5 12h14" /></svg></button>
          <button type="button" aria-label="Back to the first view" title="Back to the first view" onClick={() => stage.current?.home()}><svg viewBox="0 0 24 24" aria-hidden><path d="M5 11a7.500 7.500 0 1 1 1 5M5 5v6h6" /></svg></button>
        </div>
        <p className={`geo-note${at ? '' : ' is-first'}`}><span className="is-mouse">{film ? 'Drag to turn. Right-drag to move. Scroll to zoom.' : 'Drag to turn. Scroll to zoom in.'}</span><span className="is-touch">{film ? 'Drag to turn. Two fingers to move and zoom.' : 'Drag to turn. Pinch to zoom.'}</span> Not to scale.</p>
        {bar && <PlayBar id={key_} chain={s.chain} play={play} ended={ended} pulse={pulse} onToggle={() => toggle.current()} onSeek={(v) => { setOpen(null); run(true); stage.current?.seek(v) }} onAgain={() => { read(null); stage.current?.replay() }} />}
        <div className={`geo-load${ready ? ' is-gone' : ''}`} aria-hidden={ready}>{(failed || late) && !ready ? <Reload late={!failed} /> : <p>{wait}</p>}{!failed && <i><b style={{ transform: `scaleX(${load})` }} /></i>}</div>
  </>
  return (
    <div className="geo">
      <section ref={box} className={`geo-stage${hand ? ' is-hand' : ''}${film ? ' is-film' : ''}${cinema ? ' is-cinema' : ''}${bar ? ' has-bar' : ''}`} aria-label={`${name}, in 3D`}>
        {film ? <div className="geo-view">{view}</div> : view}
        {(s.clock || s.legend) && <div className="geo-bar">
        {s.clock && <label className="geo-clock"><b>{s.clock.say(0)}</b><span>{s.clock.ends[0]}<input type="range" min="0" max="1" step="0.001" defaultValue="0" aria-label={s.clock.name} onChange={(e) => { run(false); stage.current?.seek(+e.target.value) }} />{s.clock.ends[1]}</span></label>}
        {s.legend && <ul className="geo-legend">{s.legend.map(([c, t]) => <li key={t} style={{ '--c': c }}>{t}</li>)}</ul>}
        </div>}
        {open && <div className="geo-open" role="dialog" aria-label={open.text} style={{ '--c': open.c }}><button type="button" aria-label="Close" onClick={() => read(null)}><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg></button><h3>{open.text}</h3>{open.more.map(([k, t]) => <p key={k}><b>{k}</b>{rich(t)}</p>)}</div>}
        {looks.length > 1 && !film && <ul className="geo-key" aria-label="What the labels mean">{looks.map((k) => <li key={k} className={`is-${k}`}><i />{KEY[k]}</li>)}</ul>}
        <div ref={card} className={`geo-card${slim ? ' is-slim' : ''}`}>
          <div className="geo-top"><BackButton pathname={`/geography/${id}`} />
          <div className="geo-rail" role="group" aria-label="Steps">{STEPS.map((x, i) => <button key={x.title} type="button" className={i < at ? 'is-done' : ''} aria-current={i === at ? 'step' : undefined} aria-label={`Step ${i + 1}: ${x.title}`} title={x.title} onClick={() => go(i)}><i /></button>)}</div></div>
          <div key={at} className="geo-words" aria-live="polite">
            {at === 0 ? <h1><small>{film ? `Step 1 of ${STEPS.length}` : name}</small>{s.title}</h1> : <h2><small>Step {at + 1} of {STEPS.length}</small>{s.title}</h2>}
            {s.lab && <div className="geo-lab">{[['First plate', 0, [['sea', 'Sea'], ['land', 'Land']]], ['Second plate', 1, [['sea', 'Sea'], ['land', 'Land']]], ['They move', 2, [['together', 'Together'], ['apart', 'Apart'], ['past', 'Past']]]].map(([t, k, list]) => <fieldset key={t}><legend>{t}</legend><div>{list.map(([v, l]) => <button key={v} type="button" aria-pressed={mix[k] === v} onClick={() => choose(k, v)}>{l}</button>)}</div></fieldset>)}</div>}
            {!bar && s.chain && <div className="geo-segs" aria-hidden="true">{s.chain.map(([v, t], i) => <button key={t} type="button" tabIndex={-1} data-link={i} onClick={() => { setOpen(null); run(true); stage.current?.seek(v) }}><i /></button>)}</div>}
            {s.chain && <ol key={key_} className={`geo-plot${s.lab ? ' is-lab' : ''}`} aria-label="What happens, in order">{s.chain.map(([v, t, words, to, , term], i) => { const m = typeof to === 'string' && s.marks.find((x) => x.text === to); return <li key={t} data-link={i}><button type="button" onClick={() => { setOpen(null); run(true); stage.current?.seek(v) }}><i /><span>{t}</span></button><div className="geo-tell"><div><p>{rich(words)}</p>{term && <p className="geo-term"><span>In exams</span><b>{term}</b></p>}{m?.more && <button type="button" className="geo-ask" onClick={() => read(m)}>More about this<svg viewBox="0 0 24 24" aria-hidden><path d="M9 5l7 7-7 7" /></svg></button>}</div></div></li> })}</ol>}
            {film && !bar && <div className="geo-tools"><button type="button" aria-label={play ? 'Pause' : 'Play'} title={play ? 'Pause' : 'Play'} onClick={() => { setOpen(null); run(!play) }}><svg viewBox="0 0 24 24" aria-hidden>{play ? <path d="M9 6v12M15 6v12" /> : <path d="M8 5.500l10 6.500-10 6.500z" />}</svg></button><button type="button" aria-label="Start again" title="Start again" onClick={() => { read(null); stage.current?.replay() }}><svg viewBox="0 0 24 24" aria-hidden><path d="M5 12a7 7 0 1 0 2.200-5.100L5 9M5 4.500V9h4.500" /></svg></button></div>}
            {film && <button type="button" className="geo-fold" aria-expanded={!slim} onClick={() => setSlim(!slim)}>{slim ? 'Read the notes' : 'Close the notes'}<svg viewBox="0 0 24 24" aria-hidden><path d={slim ? 'M6 9l6 6 6-6' : 'M6 15l6-6 6 6'} /></svg></button>}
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
      </section>
      <More />
    </div>
  )
}
