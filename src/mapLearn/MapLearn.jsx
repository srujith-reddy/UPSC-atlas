import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Icon from '../icons.jsx'
import Spinner from '../Spinner.jsx'
import { useTheme } from '../theme.js'
import { useQuiet } from '../support.js'
import { useAnswerKeys } from '../practice/kit.jsx'
import { LESSONS, MODULES, axisOf } from './course.js'
import { setIdOf, useIndex, useMore, usePictures, useSet } from './sets.js'
import { alsoWords, loadPlaces } from './places.js'
import { again, seededSteps, groupName, isQuestion, testSteps } from './steps.js'
import { getHalf, saveDone, saveHalf, useDone, useHalf, useHelp } from './progress.js'
import LearnMap from './LearnMap.jsx'
import './learn.css'

const HOME = '/essentials/maps/learn'
const Tick = () => <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden><path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>

// ---------------------------------------------------------------- the list: one map, one topic at a time
const MAPS = [['india', 'India'], ['world', 'World']]
const FIRST = 'First steps'

const SAT = { india: [40, -46, 86, 46], world: [-175, -160, 365, 290] } // as in scripts/map_learn_pictures.py

/** A small satellite map with what is given of area and line (SVG paths) and dots [{ at: [x, y], tone }] on it */
function MiniMap({ region, map, color, area, line, dots = [], className = '' }) {
  const [x, y, w, h] = map.box, [a, b, c, d] = SAT[region], u = Math.min(w, h) / 100 // about one hundredth of the picture
  return (
    <svg className={`ml-mini ${className}`} viewBox={map.box.join(' ')} preserveAspectRatio="xMidYMid meet" style={{ '--c': color }} aria-hidden>
      <image href={`/data/map-learn/sat-${region}.webp`} x={a} y={b} width={c} height={d} preserveAspectRatio="none" />
      <path className="is-land" d={map.land} strokeWidth={u * (region === 'india' ? 0.35 : 0.2)} />
      {area && <path className="is-area" d={area} strokeWidth={u * 0.7} />}
      {line && <path className="is-case" d={line} strokeWidth={u * 2.1} />}
      {line && <path className="is-line" d={line} strokeWidth={u * 1.15} />}
      {dots.filter(({ at }) => at[0] > x && at[0] < x + w && at[1] > y && at[1] < y + h).map(({ at, tone }, n) => <circle key={n} cx={at[0]} cy={at[1]} r={u * (tone === 'is-on' ? 2.2 : 1.6)} strokeWidth={u * 0.55} className={tone} />)}
    </svg>
  )
}

// Leaving a lesson goes back to the list it was opened from; it never adds the list a second time, or Back would go round in circles.
function Leave({ to, children, ...rest }) {
  const navigate = useNavigate(), { state } = useLocation()
  return <Link to={to} replace {...rest} onClick={(e) => { if (state?.fromList && !e.ctrlKey && !e.metaKey) { e.preventDefault(); navigate(-1) } }}>{children}</Link>
}
const FROM = { fromList: true }

const doneOf = (done, id) => Object.keys(done).filter((k) => setIdOf(k) === id && !k.endsWith('-test')).length

export default function MapLearn() {
  const [params, setParams] = useSearchParams()
  const { value, failed } = useIndex()
  const done = useDone()
  const list = useRef(null)
  const region = params.get('map') === 'world' ? 'world' : 'india'
  const { value: pics } = usePictures(region)
  const topics = useMemo(() => value && [{ topic: FIRST, sets: MODULES.filter((m) => m.region === region).map((m) => ({ id: m.id, title: m.title, color: 'var(--accent)', lessons: m.lessons.length, first: m })) }, ...value[region]], [value, region])
  const topic = topics?.find((t) => t.topic === params.get('topic')) || topics?.[0]
  const finished = (s) => Math.min(s.lessons, s.first ? s.first.lessons.filter((l) => done[l.path]).length : doneOf(done, s.id))
  const show = (map, t) => setParams({ map, ...(t && t !== FIRST && { topic: t }) }, { replace: true })
  useEffect(() => { const b = list.current?.querySelector('[aria-current]'); if (b) list.current.scrollLeft = b.offsetLeft - 16 }, [topic])

  // the lesson after the one finished last
  const last = Object.entries(done).filter(([k]) => !k.endsWith('-test')).sort((a, b) => b[1].at - a[1].at)[0]?.[0]
  const go = useMemo(() => {
    if (!last || !value) return null
    const hand = LESSONS.find((l) => l.path === last)
    if (hand) { const l = hand.module.lessons.find((x) => !done[x.path]); return l && { to: l.path, title: l.title, set: hand.module.title } }
    const s = [...value.india, ...value.world].flatMap((t) => t.sets).find((x) => x.id === setIdOf(last))
    for (let n = 1; s && n <= s.lessons; n++) if (!done[`${s.id}.${n}`]) return { to: `${s.id}.${n}`, title: `Lesson ${n} of ${s.lessons}`, set: s.title }
    return null
  }, [last, value, done])

  return (
    <div className="page ml-home">
      <header>
        <div><h1>Learn the map</h1><p>A few places at a time: see them, then find them with the names hidden.</p></div>
        <div className="ml-tabs" role="group" aria-label="Which map">{MAPS.map(([id, label]) => <button key={id} type="button" aria-pressed={region === id} onClick={() => show(id)}>{label}</button>)}</div>
      </header>
      {go && <Link className="ml-go" to={`${HOME}/${go.to}`}><span>Continue</span><b>{go.set}</b><em>{go.title}</em><Chevron /></Link>}
      {failed && <p className="ml-say">The list could not be loaded. Check your connection and open the page again.</p>}
      {!failed && !value && <p className="ml-say"><Spinner /> Loading…</p>}
      {topic && <div className="ml-browse">
        <nav className="ml-topics" aria-label="Topics" ref={list}>{topics.map((t) => <button key={t.topic} type="button" aria-current={t === topic || undefined} onClick={() => show(region, t.topic)}>{t.topic}</button>)}</nav>
        <section>
          <h2>{topic.topic}</h2>
          {topic.topic === FIRST && <p className="ml-say">New to the map? Begin with these. They cover the most important places.</p>}
          <div className="ml-cards">{topic.sets.map((s) => {
            const n = finished(s)
            return (
              <Link key={s.id} to={`${HOME}/${s.id}`} className="ml-card">
                {pics ? <MiniMap className={/^india\.(states|state)/.test(s.id) ? 'is-all' : ''} region={region} map={pics} {...pics.sets[s.id]} dots={pics.sets[s.id].dots?.map((at) => ({ at }))} color={s.color} /> : <span className="ml-mini" />}
                <div><b>{s.title}</b><span>{n === s.lessons ? 'All done' : n ? `${n} of ${s.lessons} lessons done` : s.lessons === 1 ? '1 lesson' : `${s.lessons} lessons`}</span>
                  {n > 0 && <i className="ml-done"><i style={{ width: `${(n / s.lessons) * 100}%` }} /></i>}</div>
              </Link>
            )
          })}</div>
        </section>
      </div>}
    </div>
  )
}

// ---------------------------------------------------------------- one layer: its map, and its lessons as a path
function SetPage({ set }) {
  const done = useDone(), half = useHalf()
  const { value } = useIndex()
  const { value: pics } = usePictures(set.region)
  const [over, setOver] = useState(null)
  const main = set.lessons.filter((l) => !l.more), more = set.lessons.filter((l) => l.more)
  const next = set.lessons.find((l) => !done[l.path])
  const result = done[`${set.id}-test`]
  const on = over || next
  const flat = ([x, y]) => [x > 180 ? x - 360 : x, -Math.log(Math.tan(Math.PI / 4 + (Math.max(-84, Math.min(84, y)) * Math.PI) / 360)) * (180 / Math.PI)]
  const dotsOf = (l) => (l.built ? l.places.map((p) => flat(p.dot)) : value.first[l.path])
  const groups = main[0].kind === 'group'
  const dots = value && [...(groups ? [] : set.lessons.filter((l) => l !== on && (!l.more || done[l.path]))), ...(on ? [on] : [])].flatMap((l) => dotsOf(l).map((at) => ({ at, tone: l === on ? 'is-on' : done[l.path] ? 'is-done' : 'is-off' })))
  const farOf = (path) => (done[path] ? 100 : Math.round((half[path]?.far || 0) * 100))
  const bar = (path) => { const far = farOf(path), d = done[path]; return <span className="ml-far"><i><i style={{ width: `${far}%` }} /></i><em>{d ? `${d.right} of ${d.of} right` : `${far}%`}</em></span> }
  const row = (l, n) => (
    <li key={l.path} className={done[l.path] ? 'is-done' : l === next ? 'is-next' : ''} onMouseEnter={() => setOver(l)} onMouseLeave={() => setOver(null)}>
      <i>{done[l.path] ? <Tick /> : n}</i>
      <Link to={`${HOME}/${l.path}`} state={FROM} onFocus={() => setOver(l)} onBlur={() => setOver(null)}><b>{l.title}</b><small>{l.kind === 'group' ? l.full || `${l.places.length} members` : l.places.map((p) => p.label).join(', ')}</small>{bar(l.path)}</Link>
      <Link className="ml-only" state={FROM} to={`${HOME}/${l.path}?facts=1`} aria-label={`Facts of ${l.title}`}>Facts</Link>
    </li>
  )
  return (
    <div className="page ml-home ml-set">
      <div className="ml-side">
        <h1>{set.title}</h1>
        <p className="ml-say">{set.lessons.filter((l) => done[l.path]).length} of {set.lessons.length} lessons done</p>
        {value && pics && <MiniMap region={set.region} map={pics} dots={dots} color="var(--accent)" />}
        {next && <Link className="btn btn--primary" state={FROM} to={`${HOME}/${next.path}`}>{done[set.lessons[0].path] || half[next.path] ? 'Continue' : 'Start'}: {next.title}</Link>}
      </div>
      <div>
        <ol className="ml-path">
          {main.map((l, n) => row(l, n + 1))}
          {main.length > 1 && <li className={`is-test${result ? ' is-done' : ''}`}><i>{result ? <Tick /> : <Icon name="target" size={14} />}</i>
            <Link state={FROM} to={`${HOME}/${set.id}-test`}><b>Test</b><small>Questions from all the lessons above, names hidden</small>{bar(`${set.id}-test`)}</Link></li>}
        </ol>
        {more.length > 0 && <details open={more.some((l) => done[l.path]) || undefined}>
          <summary>{set.moreTitle || 'Less important places'}<span>{more.length} lessons</span></summary>
          <ol className="ml-path">{more.map((l, n) => row(l, main.length + n + 1))}</ol></details>}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- one layer, one lesson, or a test
export function MapLesson() {
  const { lesson: path } = useParams()
  const setId = setIdOf(path)
  const { value: set, failed } = useSet(setId)
  const lesson = (set?.lessons || LESSONS).find((l) => l.path === path)
  const module = setId ? set : lesson?.module || MODULES.find((m) => path === `${m.id}-test`)
  const [theme] = useTheme()
  const [round, setRound] = useState(0)
  if (setId && failed) return <div className="ml-sorry"><p>This lesson could not be loaded. Check your connection and open it again.</p><Link className="btn" to={HOME}>All lessons</Link></div>
  if (setId && !set) return <div className="ml-sorry"><Spinner /></div>
  const first = MODULES.find((m) => m.id === path)
  if (first || (setId && path === setId)) return <SetPage set={first || set} />
  if (!module || (!lesson && path !== `${module.id}-test`)) return <Navigate to={HOME} replace />
  return <Run key={`${path}:${round}`} path={path} lesson={lesson} module={module} theme={theme} onRepeat={() => setRound((r) => r + 1)} />
}

function Run({ path, lesson, module, theme, onRepeat }) {
  const done = useDone()
  const home = `${HOME}/${module.id}`
  const index = lesson ? module.lessons.indexOf(lesson) : -1
  // a lesson left part of the way opens at the question it was left at, with the same questions as before
  const [from] = useState(() => {
    const h = lesson && !done[path] && getHalf()[path]
    return h?.seed ? h : { seed: 1 + Math.floor(Math.random() * 2e9), before: index > 0 && lesson.kind !== 'group' && !!done[module.lessons[index - 1].path], at: 0, right: 0, of: 0, far: 0 }
  })
  const [steps, setSteps] = useState(() => (lesson ? seededSteps(lesson, from.before ? module.lessons[index - 1] : null, from.seed) : testSteps(module)))
  const [i, setI] = useState(() => Math.min(from.at, steps.length - 1))
  const furthest = useRef(i)
  const [answer, setAnswer] = useState(null) // { ok, given }
  const [placed, setPlaced] = useState([])   // the places put in order so far
  const [note, setNote] = useState('')
  const [score, setScore] = useState({ right: from.right, of: from.of, missed: [] })

  const [shapes, setShapes] = useState(null)
  const [failed, setFailed] = useState('')
  const panel = useRef(null)
  const seen = useRef({}) // what was answered at each step, for going back
  const [params, setParams] = useSearchParams()
  const { value: more } = useMore(!module.built) // the hand-written lessons keep theirs in one file
  const { state } = useLocation()
  const facts = !!lesson && params.has('facts')
  const [picked, setPicked] = useState(null) // the place looked at in the facts
  const showFacts = (on) => { setPicked(null); setParams(on ? { facts: '1' } : {}, { replace: true, state }); panel.current?.scrollTo(0, 0) }
  useQuiet(true)
  useEffect(() => {
    let here = true // no abort: an aborted download would be remembered as failed
    loadPlaces([...new Set(steps.flatMap((s) => (s.p ? [s.p.lesson] : [])).concat(lesson || []))]).then((m) => { if (here) setShapes(m) })
      .catch(() => { if (here) setFailed('The map could not be loaded. Check your connection and open the lesson again.') })
    return () => { here = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const step = steps[i]
  const over = !step
  const place = step?.p
  const view = place?.lesson || lesson || steps.at(-1).p.lesson
  const places = view.places

  const marks = useMemo(() => {
    const as = (p, s, text) => ({ p, s, text })
    if (facts) return places.map((p) => as(p, p === picked ? 'on' : 'soft', p.label))
    if (!step) return places.map((p) => as(p, 'soft', p.label))
    if (step.kind === 'show' || step.kind === 'fact') return step.seen.map((p) => as(p, p === place ? 'on' : 'soft', p.label))
    if (step.kind === 'order') return places.map((p) => { const n = placed.indexOf(p); return n >= 0 ? as(p, 'soft', `${n + 1}. ${p.label}`) : p.skip ? as(p, 'soft', p.label) : as(p, 'dot') })
    if (step.kind === 'group') return step.seen.map((p) => as(p, 'soft', p.label))
    if (step.kind === 'members') return step.seen.map((p) => (placed.includes(p) ? as(p, 'soft', p.label) : as(p, 'dot')))
    if (step.kind === 'member') return [as(place, 'on', place.label), ...(answer ? places.filter((p) => p !== place && p.name !== place.name).map((p) => as(p, 'soft')) : [])]
    const pool = step.seen || places
    if (!answer) return pool.map((p) => as(p, step.kind === 'name' && p === place ? 'on' : 'dot'))
    return pool.map((p) => (p === place ? as(p, 'on', p.label) : p === answer.given ? as(p, 'wrong', p.label) : as(p, 'dot')))
  }, [step, place, places, placed, answer, facts, picked])

  // what the place looked at belongs to is drawn stronger; its name would give a question away
  const asking = !facts && !!step && isQuestion(step) && !(answer && !answer.slip)
  const [help, setHelp] = useHelp()
  const helps = useMemo(() => {
    const p = facts ? picked : asking && step.kind !== 'name' ? null : place
    return { show: help, on: p?.near || null, hide: !!view.built && asking && step.kind !== 'order' }
  }, [facts, picked, step, place, asking, view, help])

  // in the testing parts an answered question moves on by itself; a wrong answer stays long enough to read what was right
  const [auto, setAuto] = useState(0)
  const goNow = useRef(null)
  useEffect(() => {
    if (!auto || facts) return
    const t = setTimeout(() => goNow.current(), auto)
    return () => clearTimeout(t)
  }, [auto, facts])

  const go = () => {
    if (i + 1 >= steps.length && score.of) saveDone(path, score.right, score.of)
    move(i + 1)
  }
  // back shows a step as it was left; forward also passes a question without answering it
  const move = (to) => {
    if (lesson && !done[path] && to > furthest.current && to < steps.length) {
      furthest.current = to
      const at = steps.slice(0, to).filter((s) => !s.tries).length // questions that came a second time are not counted
      saveHalf(path, { seed: from.seed, before: from.before, at, right: score.right, of: score.of, far: +(at / steps.filter((s) => !s.tries).length).toFixed(3) })
    }
    seen.current[i] = { answer, placed, note }
    const was = seen.current[to]
    setAuto(0); setI(to); setAnswer(was?.answer || null); setPlaced(was?.placed || []); setNote(was?.note || '')
    panel.current?.scrollTo(0, 0)
  }
  // only the first try of each question counts
  const count = (ok, p) => { if (!step.tries && i >= from.at) setScore((s) => ({ right: s.right + (ok ? 1 : 0), of: s.of + 1, missed: ok || !p || s.missed.includes(p) ? s.missed : [...s.missed, p] })) }
  const reply = (given) => {
    if (answer) return
    const ok = given === (step.right || place)
    setAnswer({ ok, given }); setNote(''); setAuto(ok ? 1000 : 3200)
    count(ok, place)
    if (!ok) setSteps((s) => again(s, i))
  }
  // finding all members of a group, in any order
  const pick = (p) => {
    if (!p || placed.includes(p)) { setNote(p ? '' : 'Nothing there. Tap on a country, or on its dot.'); return }
    if (!places.includes(p)) { setNote(`${p.label} is not a member.`); setAnswer({ slip: true }); return }
    const now = [...placed, p]
    setPlaced(now); setNote('')
    if (now.length === places.length) { count(!answer?.slip); setAuto(2000) }
  }
  const tap = (p) => { if (step.kind === 'members') pick(p); else if (p && (!step.seen || step.seen.includes(p))) reply(p); else setNote('Nothing there. Tap on a dot, or right beside it.') }
  const put = (p) => {
    if (placed.includes(p)) return
    const want = step.row[placed.length]
    if (p !== want) { setNote(`${p.label} comes later. Look for a place ${axisOf(view)[1]}${Array.isArray(view.axis) ? '' : ' of it'}.`); setAnswer((a) => a || { slip: true }); return }
    const now = [...placed, p]
    // the last one has only one place left
    setPlaced(now.length === step.row.length - 1 ? step.row : now); setNote('')
    if (now.length >= step.row.length - 1) { count(!answer?.slip); setAuto(2600) }
  }
  const ordered = (step?.kind === 'order' && placed.length === step.row.length) || (step?.kind === 'members' && placed.length === places.length)
  const canGo = step && (!isQuestion(step) || ordered || (answer && !answer.slip))
  useAnswerKeys(step?.options ? step.options.length : 0, (k) => !facts && step?.options && reply(step.options[k]), canGo && !facts ? go : null, true)

  goNow.current = go
  const nextLesson = lesson && module.lessons[index + 1]
  if (failed) return <div className="ml-sorry"><p>{failed}</p><Leave className="btn" to={home}>All lessons</Leave></div>
  const groups = [...new Set(steps.map((s) => s.g))]
  // the bar has one piece for each part of the lesson
  const parts = groups.map((g) => [g, steps.findIndex((s) => s.g === g), steps.filter((s) => s.g === g).length])
  return (
    <div className={`ml${over ? ' is-over' : ''}`}>
      {shapes ? <LearnMap region={module.region} lesson={view} shapes={shapes} marks={marks} theme={theme} names={module.id !== 'countries' && !module.hideNames} helps={helps} help={alsoWords(view)} onHelp={setHelp} want={step?.kind === 'find' ? place : null}
        onTap={facts ? (p) => { if (p) { setPicked(p); document.getElementById(`ml-f${places.indexOf(p)}`)?.scrollIntoView({ block: 'nearest' }) } } : (step?.kind === 'find' && !answer) || (step?.kind === 'members' && !ordered) ? tap : null} onFail={() => setFailed('The map could not start on this device (WebGL is off).')} />
        : <div className="ml-map"><div className="ml-wait"><Spinner /> Loading places…</div></div>}
      <section className="ml-panel" aria-label="Lesson">
        <div className="ml-head">
          <Leave to={home} className="ml-x" aria-label="Leave the lesson"><Icon name="close" size={16} /></Leave>
          <div className="ml-bar" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={i} aria-label="Progress">{parts.map(([g, from, n]) => <i key={g} style={{ flexGrow: n }}><i style={{ width: `${Math.max(0, Math.min(1, (i - from) / n)) * 100}%` }} /></i>)}</div>
          {!facts && <>
            <button type="button" className="ml-step" aria-label="Back" disabled={!i} onClick={() => move(i - 1)}><Chevron left /></button>
            <button type="button" className="ml-step" aria-label="Forward" disabled={over} onClick={go}><Chevron /></button>
          </>}
          {lesson && <button type="button" className="ml-step is-text" aria-pressed={facts} onClick={() => showFacts(!facts)}>{facts ? 'Lesson' : 'Facts'}</button>}
        </div>
        <div className="ml-body" ref={panel}>
          {facts && <AllFacts {...{ lesson, places, picked, setPicked, more }} />}
          {!facts && <>
          <p className="ml-kicker">{lesson ? lesson.title : `${module.title}: test`}{step && lesson && groups.length > 1 && <span>{groupName(step.g)}</span>}</p>

          {over && <Over {...{ lesson, module, score, nextLesson, onRepeat, home }} />}

          {step?.kind === 'show' && <><h1>{place.label}</h1><p className="ml-say">{place.layer === 'confluences' ? place.facts[0] : place.where || place.facts[0]}</p></>}

          {step?.kind === 'group' && <><h1>{lesson.full || lesson.title}</h1><p className="ml-say">{places.length} members are shown on the map.</p><ul className="ml-facts">{lesson.facts.map((f) => <li key={f}>{f}</li>)}</ul></>}

          {step?.kind === 'members' && <><h1>{ordered ? 'All found' : `Tap every member of ${lesson.title}`}</h1><p className="ml-say">{placed.length} of {places.length} found.</p></>}
          {step?.kind === 'member' && <h1>Is {place.label} a member of {view.title}?</h1>}

          {step?.kind === 'fact' && <><h1>{place.label}</h1><ul className="ml-facts">{place.facts.map((f) => <li key={f}>{f}</li>)}</ul><MoreFacts facts={place.more || more?.[place.key]} /></>}

          {step?.kind === 'order' && <>
            <h1>{ordered ? 'In order' : `Put them in order, ${axisOf(view)[0]}`}</h1>
            {ordered ? <ol className="ml-order">{step.row.map((p) => <li key={p.key}>{p.label}</li>)}</ol>
              : <><p className="ml-say">Tap number {placed.length + 1}.</p>
                <div className="ml-chips">{step.chips.map((p) => <button key={p.key} type="button" disabled={placed.includes(p)} onClick={() => put(p)}>{placed.includes(p) && <Tick />}{p.label}</button>)}</div></>}
          </>}

          {step?.kind === 'find' && <h1>{answer ? place.label : <>Tap <em>{place.label}</em> on the map</>}</h1>}
          {step?.kind === 'name' && <h1>Which one is marked?</h1>}
          {step?.kind === 'clue' && <h1 className="is-clue">{step.text}</h1>}
          {step?.options && (
            <div className="ml-options">{step.options.map((o) => (
              <button key={o.key} type="button" disabled={!!answer} onClick={() => reply(o)}
                className={!answer ? '' : o === (step.right || place) ? 'is-right' : o === answer.given ? 'is-wrong' : 'is-dim'}>{o.label}</button>))}</div>
          )}
          <p className={`ml-note${answer && !answer.slip ? (answer.ok ? ' is-right' : ' is-wrong') : ''}`} role="status">
            {answer && !answer.slip ? (step.right ? `${answer.ok ? 'Right. ' : ''}${place.label} is ${step.right.key === 'yes' ? '' : 'not '}a member.` : answer.ok ? 'Right.' : `${step.kind === 'find' ? `That was ${answer.given.label}.` : `It is ${place.label}.`} ${place.where}${(step.tries || 0) < 2 ? ' It will come once more.' : ''}`) : note}
          </p>
          </>}
        </div>
        {facts && <div className="ml-foot">
          {nextLesson ? <Link className="btn" replace state={state} to={`${HOME}/${nextLesson.path}?facts=1`}>Next facts: {nextLesson.title}</Link> : <Leave className="btn" to={home}>All lessons</Leave>}
        </div>}
        {step && !facts && <div className="ml-foot">
          {auto ? <i className="ml-auto" key={i} aria-hidden><i style={{ animationDuration: `${auto}ms` }} /></i>
            : canGo ? <button type="button" className="btn btn--primary" onClick={go}>{i + 1 === steps.length ? 'Finish' : 'Next'}</button>
            : ['find', 'order', 'members'].includes(step.kind) ? null : <span>Choose an answer</span>}
        </div>}
      </section>
    </div>
  )
}

const Chevron = ({ left }) => <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden><path d={left ? 'm10 3-5 5 5 5' : 'm6 3 5 5-5 5'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>

// the facts of a lesson alone, without questions; a tap on a place marks it on the map
/** What else is known: one sentence a line, or a label with its value. */
function MoreFacts({ facts, fold }) {
  if (!facts?.length) return null
  const list = (
      <ul>{facts.map((f) => { const at = f.search(/: /), label = at > 0 && at < 62 && !/[.;!?]/.test(f.slice(0, at)) ? f.slice(0, at) : ''; return <li key={f}>{label ? <><b>{label}</b>{f.slice(at + 2).replace(/\.$/, '').replace(/^./, (c) => c.toUpperCase())}</> : f}</li> })}</ul>
  )
  return fold ? <details className="ml-more"><summary>More facts<span>{facts.length}</span></summary>{list}</details> : <div className="ml-more"><h2>More facts</h2>{list}</div>
}

function AllFacts({ lesson, places, picked, setPicked, more }) {
  return (
    <>
      <p className="ml-kicker">{lesson.title}</p>
      {lesson.kind === 'group' && <><h1>{lesson.full || lesson.title}</h1><ul className="ml-facts">{lesson.facts.map((f) => <li key={f}>{f}</li>)}</ul><p className="ml-missed">Members: <b>{places.map((p) => p.label).join(', ')}</b></p></>}
      {lesson.kind !== 'group' && <div className="ml-all">{places.map((p, n) => (
        <div key={p.key}><button id={`ml-f${n}`} type="button" aria-pressed={p === picked} onClick={() => setPicked(p)}>
          <b>{p.label}</b>{p.where && <span>{p.where}</span>}{p.facts.filter((f) => f !== p.where).map((f) => <span key={f}>{f}</span>)}</button><MoreFacts fold facts={p.more || more?.[p.key]} /></div>))}</div>}
    </>
  )
}

function Over({ lesson, module, score, nextLesson, onRepeat, home }) {
  const { state } = useLocation()
  const test = module.lessons.filter((l) => !l.more).length > 1
  return (
    <>
      <h1>{lesson ? 'Lesson done' : 'Test done'}</h1>
      <p className="ml-say">{score.of ? `${score.right} of ${score.of} right the first time.` : 'You passed all the questions, so this lesson is not marked as done.'}</p>
      {score.missed.length > 0 && <p className="ml-missed">Look at these once more: <b>{score.missed.map((p) => p.label).join(', ')}</b></p>}
      <div className="ml-end">
        {nextLesson && <Link className="btn btn--primary" replace state={state} to={`${HOME}/${nextLesson.path}`}>Next: {nextLesson.title}</Link>}
        {lesson && !nextLesson && test && <Link className="btn btn--primary" replace state={state} to={`${HOME}/${module.id}-test`}>Take the test</Link>}
        <button type="button" className="btn" onClick={onRepeat}>{lesson ? 'Do it again' : 'Another test'}</button>
        <Leave className="btn" to={home}>All lessons</Leave>
      </div>
    </>
  )
}
