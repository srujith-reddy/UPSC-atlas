import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import maplibregl from 'maplibre-gl'
import { FONT, INDIA_LAYERS, VIEWS, WORLD_LAYERS } from '../maps/config.js'
import { baseStyle } from '../maps/mapLayers.js'
import { distanceToFeature, emptyFeatures, focusBox, loadFeatures, nearest, normalizeName, pathFeature, pinFeature } from '../maps/mapGameData.js'
import { shuffle } from '../shuffle.js'
import { useTheme } from '../theme.js'
import { useQuiet } from '../support.js'
import Spinner from '../Spinner.jsx'
import { Chips, CountField, Report, TIME_CHOICES, TimerBar, getBest, useAnswerKeys, useCountdown, useStored } from './kit.jsx'
import ModeSwitch from '../maps/ModeSwitch.jsx'
import { CoverageBar, recordAsked, setTotal, sumCoverage, useCoverage } from './coverage.jsx'

const LETTERS = 'ABCD'
const SKIP_GROUPS = new Set(['Reference lines'])
const MODES = {
  identify: ['Identify', 'Name the highlighted feature from four close options'],
  type: ['Type it', 'Name the highlighted feature without options'],
  locate: ['Locate', 'Drop a pin where the feature is: closer earns more'],
  state: ['Which state', 'Name the State or UT the feature lies in'],
}
const DIFFS = [['near', 'Look-alikes', 'Options are the features nearest to the answer'], ['random', 'Mixed', 'Options from anywhere on the map']]

function topicsFor(region) {
  return (region === 'india' ? INDIA_LAYERS : WORLD_LAYERS)
    .filter((g) => !SKIP_GROUPS.has(g.group))
    .map((g) => ({ group: g.group, items: g.items.filter((l) => l.poly || l.line || l.pts || l.label_only) }))
    .filter((g) => g.items.length)
}

// Lenient name check for typed answers: ignores case, accents, and generic words such as "National Park" or "Lake"
const GENERIC = /\b(national park|tiger reserve|biosphere reserve|wildlife sanctuary|sanctuary|reserve|lake|river|pass|la|dam|barrage|project|glacier|peak|hills?|range|mountains?|plateau|plains?|desert|sea|gulf|bay|strait|channel|ocean|islands?|the|of)\b/g
const core = (s) => normalizeName(s).replace(GENERIC, ' ').replace(/\s+/g, ' ').trim()
function edit(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}
function typedMatches(text, item) {
  const t = core(text)
  if (!t) return false
  return [...item.names].some((n) => {
    const c = core(n) || normalizeName(n)
    return c === t || (c.length >= 5 && edit(c, t) <= (c.length > 9 ? 2 : 1))
  })
}

export default function MapPractice() {
  const { region: param } = useParams()
  const region = param === 'world' ? 'world' : 'india'
  return <Practice key={region} region={region} />
}

const PROMPTS = { identify: 'Which feature is highlighted?', type: 'Name the highlighted feature', locate: 'Identify', state: 'Which State or UT has' }

function Practice({ region }) {
  const navigate = useNavigate()
  const [theme] = useTheme()
  const topics = useMemo(() => topicsFor(region), [region])
  const allLayers = useMemo(() => topics.flatMap((g) => g.items), [topics])
  const [storedTopics, setTopics] = useStored(`upscatlas.mapPractice.topics.${region}`, [region === 'india' ? 'np' : 'countries'])
  const picked = (Array.isArray(storedTopics) ? storedTopics : []).filter((id) => allLayers.some((l) => l.id === id))
  const [mode, setMode] = useStored('upscatlas.mapPractice.mode', 'identify')
  const [diff, setDiff] = useStored('upscatlas.mapPractice.diff', 'near')
  const [count, setCount] = useStored('upscatlas.mapPractice.count', 10)
  const [seconds, setSeconds] = useStored('upscatlas.mapPractice.time', 20)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const [run, setRun] = useState(null)
  const [mapError, setMapError] = useState(false)
  const req = useRef(null)
  useEffect(() => () => req.current?.abort(), [])
  // India: optionally only the features of chosen States / UTs
  const [onlyIn, setOnlyIn] = useStored('upscatlas.mapPractice.states', [])
  const [allStates, setAllStates] = useState([])
  useEffect(() => {
    if (region !== 'india') return
    const statesLayer = INDIA_LAYERS.flatMap((g) => g.items).find((l) => l.id === 'states')
    loadFeatures(statesLayer).then((f) => setAllStates(f.map((x) => x.name).sort((a, b) => a.localeCompare(b)))).catch(() => {})
  }, [region])
  const stateFilter = region === 'india' ? (Array.isArray(onlyIn) ? onlyIn : []).filter((n) => !allStates.length || allStates.includes(n)) : []

  const onlyStates = picked.length === 1 && picked[0] === 'states'
  const effMode = region === 'world' && mode === 'state' ? 'identify' : onlyStates && mode === 'state' ? 'identify' : mode
  const layers = allLayers.filter((l) => picked.includes(l.id))
  const topicLabel = layers.length === 1 ? layers[0].label : layers.length ? `${layers.length} topics` : ''
  const bestKey = `map:${region}:${[...picked].sort().join('+')}:${effMode}${stateFilter.length ? `:in:${[...stateFilter].sort().join('+')}` : ''}`

  async function start(retry) {
    if (!layers.length) { setStatus('Pick at least one topic.'); return }
    req.current?.abort()
    const ctl = new AbortController()
    req.current = ctl
    setStatus(''); setLoading(true)
    try {
      const statesLayer = INDIA_LAYERS.flatMap((g) => g.items).find((l) => l.id === 'states')
      const [pools, states] = await Promise.all([
        Promise.all(layers.map((l) => loadFeatures(l, ctl.signal))),
        effMode === 'state' ? loadFeatures(statesLayer, ctl.signal) : [],
      ])
      if (ctl.signal.aborted) return
      layers.forEach((l, i) => setTotal(`map:${region}:${l.id}`, new Set(pools[i].map((it) => it.name)).size))
      const stateNames = states.map((s) => s.name).sort((a, b) => a.localeCompare(b))
      const byLayer = new Map(pools.map((p, i) => [layers[i].id, p]))
      let eligible = pools.flat()
      if (stateFilter.length) eligible = eligible.filter((it) => it.layerId === 'states' ? stateFilter.includes(it.name) : stateFilter.some((s) => it.states.has(s)))
      if (effMode === 'state') eligible = eligible.filter((it) => it.layerId !== 'states' && stateNames.some((s) => it.states.has(s)))
      if (effMode === 'identify') eligible = eligible.filter((it) => byLayer.get(it.layerId).length >= 4)
      if (!eligible.length) {
        setStatus(stateFilter.length ? 'No features of these topics in the chosen States / UTs. Add topics or States.' : effMode === 'state' ? 'These topics have no State data. Pick other topics or another question type.' : 'Not enough named features in these topics. Add another topic.')
        return
      }
      const picks = retry ? retry.map((name) => eligible.find((e) => e.name === name)).filter(Boolean) : shuffle(eligible)
      const rounds = (count && !retry ? picks.slice(0, count) : picks).map((item) => {
        const pool = byLayer.get(item.layerId)
        let options = null
        if (effMode === 'identify') {
          const others = diff === 'near' ? shuffle(nearest(pool, item, 5)).slice(0, 3) : shuffle(pool.filter((o) => o.name !== item.name)).slice(0, 3)
          options = shuffle([item, ...others])
        }
        return { item, options, validStates: stateNames.filter((s) => item.states.has(s)) }
      })
      setRun({ rounds, stateNames, index: 0, score: 0, streak: 0, log: [], answer: null, mode: effMode, seconds,
        topicLabel: stateFilter.length ? `${topicLabel} in ${stateFilter.length > 2 ? `${stateFilter.length} States/UTs` : stateFilter.join(' & ')}` : topicLabel })
    } catch {
      if (!ctl.signal.aborted) setStatus('Could not load the map features. Check your connection and try again.')
    } finally {
      if (!ctl.signal.aborted) setLoading(false)
    }
  }

  const round = run && run.index < run.rounds.length ? run.rounds[run.index] : null
  const done = run && !round
  useQuiet(!!round && run.seconds > 0) // no support card during a timed round
  const stage = !run ? 'setup' : round ? 'play' : 'report'

  return (
    <div className={`mpx is-${stage}`}>
      <PracticeMap key={theme} region={region} run={run} round={round} onUnavailable={() => setMapError(true)}
        onClick={(e, map) => {
          if (!round || run.answer) return
          if (run.mode === 'locate') setRun((x) => ({ ...x, pin: e.lngLat.wrap().toArray(), pickedAt: performance.now() }))
          else if (run.mode === 'state') {
            const hit = map.queryRenderedFeatures(e.point, { layers: ['india-land'] })[0]
            if (hit?.properties.name) setRun((x) => ({ ...x, pickedState: hit.properties.name, pickedAt: performance.now() }))
          }
        }} />
      <ModeSwitch region={region} mode="practice" />

      {stage === 'setup' && (
        <aside className="mpx__panel mpx__setup" aria-label="Map practice setup">
          <div className="mpx__top">
            <Link to="/prelims/practice" className="crumb">Prelims / Practice</Link>
            <div className="seg" role="group" aria-label="Region">
              {['india', 'world'].map((r) => (
                <button key={r} type="button" className={region === r ? 'is-on' : ''} aria-pressed={region === r}
                  onClick={() => navigate(`/essentials/maps/${r}/practice`)}>{r === 'india' ? 'India' : 'World'}</button>
              ))}
            </div>
          </div>
          <div className="mpx__body">
            <h1>Map practice</h1>
            <p className="mpx__lede">Real boundaries from the Atlas. Pick how you want to be asked, then what to practise.</p>
            <div className="px-field">
              <span className="px-field__label"><b className="mpx__step">1</b>Question type</span>
              <div className="mpx__modes" role="radiogroup" aria-label="Question type">
                {Object.entries(MODES).filter(([id]) => region === 'india' || id !== 'state').map(([id, [name, hint]]) => {
                  const off = id === 'state' && onlyStates
                  return (
                    <button key={id} type="button" role="radio" aria-checked={effMode === id} disabled={off || loading}
                      className={effMode === id ? 'is-on' : ''} onClick={() => setMode(id)}>
                      <strong>{name}</strong><span>{hint}</span>
                    </button>
                  )
                })}
              </div>
            </div>
            <TopicPicker topics={topics} picked={picked} onChange={setTopics} disabled={loading} region={region} />
            <PickedCoverage region={region} picked={picked} />
            {region === 'india' && <StatePicker states={allStates} picked={stateFilter} onChange={setOnlyIn} disabled={loading} />}
            {effMode === 'identify' && <Chips label="Options" value={diff} options={DIFFS} onChange={setDiff} disabled={loading} />}
            <CountField value={count} onChange={setCount} disabled={loading} />
            <Chips label="Time per question" value={seconds} options={TIME_CHOICES} onChange={setSeconds} disabled={loading} />
            <p className="mpx__rules">
              {effMode === 'identify' ? 'Tap an option to answer: the result shows straight away, then Next.' : 'Answer, press Check to see the result straight away, then Next.'}
              {seconds ? ` If the ${seconds} s run out, your current answer is checked.` : ''}
              {' '}{effMode === 'locate' ? 'Up to 100 points a question, by how close your pin lands.' : `+10 correct${seconds ? ', up to +5 for speed' : ''} · −3 wrong.`}
            </p>
            {status && <p className="mpx__status" role="alert">{status}</p>}
            {mapError && <p className="mpx__status" role="alert">The map could not start on this device (WebGL is off).</p>}
          </div>
          <div className="mpx__start">
            <button type="button" className="btn btn--primary" onClick={() => start()} disabled={loading || mapError || !layers.length}>
              {loading ? <><Spinner size={14} /> Loading features…</> : <>Start · {topicLabel || 'pick a topic'}</>}
            </button>
            {getBest(bestKey) > 0 && <span className="mpx__best">Best {getBest(bestKey)}%</span>}
          </div>
        </aside>
      )}

      {round && <Play key={run.index} run={run} setRun={setRun} round={round} region={region} />}

      {done && (
        <aside className="mpx__panel mpx__report" aria-label="Report">
          <Report title={`${region === 'india' ? 'India' : 'World'} · ${run.topicLabel} · ${MODES[run.mode][0]}`} log={run.log} score={run.score} bestKey={bestKey}
            onAgain={() => { setRun(null); start() }}
            onRetryWrong={() => { const wrong = run.log.filter((r) => !r.correct).map((r) => r.item.name); setRun(null); start(wrong) }}
            onSetup={() => setRun(null)}
            onRow={(i) => setRun((x) => ({ ...x, reviewing: i }))} activeRow={run.reviewing} />
        </aside>
      )}
    </div>
  )
}

// Where: all of India, or only the features of chosen States / UTs
function StatePicker({ states, picked, onChange, disabled }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const set = new Set(picked)
  const shown = states.filter((n) => n.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <div className={`mpx-topic-picker${open ? ' is-open' : ''}`}>
      <span className="px-field__label">Where</span>
      <button type="button" className="tp__summary" aria-expanded={open} onClick={() => setOpen((o) => !o)} disabled={disabled || !states.length}>
        <span className="tp__chips">
          {!picked.length && <span className="tp__chip"><i style={{ background: 'var(--accent)' }} />All of India</span>}
          {picked.slice(0, 3).map((n) => <span key={n} className="tp__chip">{n}</span>)}
          {picked.length > 3 && <span className="tp__chip tp__chip--more">+{picked.length - 3}</span>}
        </span>
        <span className="tp__caret" aria-hidden>{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <div className="tp__panel">
          <div className="tp__group">
            <input className="tp__search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a State or UT…" aria-label="Find a State or UT" />
            <div className="tp__items">
              {shown.map((n) => (
                <button key={n} type="button" role="checkbox" aria-checked={set.has(n)} className={`tp__item${set.has(n) ? ' is-on' : ''}`}
                  onClick={() => onChange(set.has(n) ? picked.filter((x) => x !== n) : [...picked, n])}>
                  {n}
                  <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden><path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              ))}
            </div>
          </div>
          <footer>
            <button type="button" className="tp__link" onClick={() => onChange([])}>All of India</button>
            <button type="button" className="btn btn--primary" onClick={() => setOpen(false)}>Done · {picked.length || 'All'}</button>
          </footer>
        </div>
      )}
    </div>
  )
}

// Topics: one or more layers, grouped as in the Atlas, with "all" per group
// how much of the chosen topics has come up in rounds so far (topics count once their features have loaded)
function PickedCoverage({ region, picked }) {
  const cov = useCoverage()
  const keys = picked.map((id) => `map:${region}:${id}`)
  const c = sumCoverage(cov, keys)
  if (!c.total) return null
  const unseen = keys.filter((k) => !cov[k]?.total).length
  return (
    <p className="mpx-cov">
      <CoverageBar c={c} label={`${picked.length === 1 ? 'features' : 'features in these topics'} asked`} />
      {unseen > 0 && <span>{unseen} {unseen === 1 ? 'topic' : 'topics'} not played yet</span>}
    </p>
  )
}

function TopicPicker({ topics, picked, onChange, disabled, region }) {
  const [open, setOpen] = useState(false)
  const cov = useCoverage()
  const set = new Set(picked)
  const toggle = (id) => onChange(set.has(id) ? picked.filter((x) => x !== id) : [...picked, id])
  const labels = topics.flatMap((g) => g.items).filter((l) => set.has(l.id))
  const total = topics.reduce((n, g) => n + g.items.length, 0)
  return (
    <div className={`mpx-topic-picker${open ? ' is-open' : ''}`}>
      <span className="px-field__label" id="tp-label"><b className="mpx__step">2</b>Topics to practise</span>
      <button type="button" className="tp__summary" aria-expanded={open} aria-controls="tp-panel" aria-describedby="tp-label"
        onClick={() => setOpen((o) => !o)} disabled={disabled}>
        <span className="tp__chips">
          {!labels.length && <span className="tp__none">Choose topics…</span>}
          {labels.slice(0, 3).map((l) => <span key={l.id} className="tp__chip"><i style={{ background: l.color }} />{l.label}</span>)}
          {labels.length > 3 && <span className="tp__chip tp__chip--more">+{labels.length - 3}</span>}
        </span>
        <span className="tp__cta" aria-hidden>{open ? 'Close' : `${picked.length ? 'Change' : 'Choose'} · ${total} topics`}</span>
        <span className="tp__caret" aria-hidden>{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <div className="tp__panel" id="tp-panel">
          {topics.map((g) => {
            const n = g.items.filter((l) => set.has(l.id)).length
            const all = n === g.items.length
            return (
              <section key={g.group} className="tp__group">
                <header>
                  <span>{g.group}{n > 0 && <b>{n}</b>}</span>
                  {g.items.length > 1 && (
                    <button type="button" onClick={() => onChange(all ? picked.filter((x) => !g.items.some((l) => l.id === x))
                      : [...new Set([...picked, ...g.items.map((l) => l.id)])])}>{all ? 'Clear' : 'All'}</button>
                  )}
                </header>
                <div className="tp__items">
                  {g.items.map((l) => (
                    <button key={l.id} type="button" role="checkbox" aria-checked={set.has(l.id)} className={`tp__item${set.has(l.id) ? ' is-on' : ''}`}
                      onClick={() => toggle(l.id)}>
                      <i style={{ background: l.color }} aria-hidden />{l.label}
                      {cov[`map:${region}:${l.id}`]?.total > 0 && <CoverageBar compact c={sumCoverage(cov, [`map:${region}:${l.id}`])} />}
                      <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden><path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </button>
                  ))}
                </div>
              </section>
            )
          })}
          <footer>
            <button type="button" className="tp__link" onClick={() => onChange([])}>Clear all</button>
            <button type="button" className="btn btn--primary" onClick={() => setOpen(false)}>Done · {picked.length} selected</button>
          </footer>
        </div>
      )}
    </div>
  )
}

function Play({ run, setRun, round, region }) {
  const { item, options, validStates } = round
  const seconds = run.seconds
  const answered = run.answer != null
  const t0 = useRef(performance.now())
  const [typed, setTyped] = useState('')
  const cutoff = region === 'india' ? 400 : 1500

  function grade(answer) {
    const ms = answer.at ? answer.at - t0.current : null
    let correct = false, points = 0, given = null, note = ''
    if (run.mode === 'identify' && answer.index != null) { given = options[answer.index].name; correct = options[answer.index] === item }
    else if (run.mode === 'type' && answer.text) { given = answer.text; correct = typedMatches(answer.text, item) }
    else if (run.mode === 'state' && answer.state) { given = answer.state; correct = validStates.includes(answer.state) }
    if (run.mode === 'locate') {
      if (answer.pin) {
        const km = distanceToFeature(item.feature, answer.pin)
        points = Math.max(0, Math.round(100 * (1 - km / cutoff)))
        correct = km <= cutoff / 8
        given = km < 1 ? 'Right on it' : `${Math.round(km).toLocaleString('en-IN')} km away`
        answer.km = km
      }
    } else if (given != null) {
      const bonus = correct && seconds && ms != null ? Math.round(5 * Math.max(0, 1 - ms / (seconds * 1000))) : 0
      points = correct ? 10 + bonus : -3
    }
    if (given == null) note = answer.skip ? 'Skipped' : seconds ? 'Out of time' : ''
    const expected = run.mode === 'state' ? validStates.join(', ') : run.mode === 'locate' ? `${item.name}${item.states.size ? ` (${[...item.states].join(', ')})` : ''}` : item.name
    const q = run.mode === 'locate' || run.mode === 'state' ? `${PROMPTS[run.mode]} ${item.name}${run.mode === 'state' ? '?' : ''}` : `${item.layerLabel}: ${PROMPTS[run.mode].toLowerCase()}`
    return { correct, points, row: { item, q, given, expected, correct, ms: ms == null ? null : Math.min(ms, (seconds || 9e9) * 1000), points, note, pin: answer.pin, path: answer.path } }
  }

  function check(answer) {
    if (answered) return
    const { correct, points, row } = grade(answer)
    recordAsked(`map:${region}:${item.layerId}`, item.name, correct)
    setRun((r) => ({ ...r, answer: { ...answer, correct, points }, score: r.score + points, streak: correct ? r.streak + 1 : 0, log: [...r.log, row] }))
  }
  const next = () => setRun((r) => ({ ...r, index: r.index + 1, answer: null, pin: null, path: null, pickedState: null, choice: null, pickedAt: null }))
  const current = () => ({ index: run.choice ?? null, pin: run.pin, path: run.path && run.path.length > 1 ? run.path : null, state: run.pickedState, text: typed.trim() || null, at: run.pickedAt })
  // every answer is checked as soon as it is given, so its result shows before the next question
  const left = useCountdown(seconds, run.index, !answered, () =>
    check({ ...current(), timeout: true, at: run.mode === 'type' && typed.trim() ? performance.now() : run.pickedAt }))
  const choose = (i) => { if (!answered) check({ index: i, at: performance.now() }) }

  const a = run.answer
  const last = run.index === run.rounds.length - 1
  const ready = run.mode === 'locate' ? Boolean(run.pin) : run.mode === 'state' ? Boolean(run.pickedState) : Boolean(typed.trim())
  useAnswerKeys(options ? options.length : 0, choose, answered ? next : run.mode !== 'identify' && run.mode !== 'type' && ready ? () => check({ ...current(), at: run.pickedAt }) : null, true)
  return (
    <section className="mpx__play" aria-label="Question">
      <div className="mpx__hud">
        <span className="mpx__count">Q <strong>{run.index + 1}</strong>/{run.rounds.length}</span>
        <span>Score <strong>{run.score}</strong></span>
        <span className={run.streak >= 3 ? 'is-hot' : ''}>Streak <strong>{run.streak}</strong></span>
        <button type="button" className="px-end" onClick={() => setRun((r) => ({ ...r, index: r.rounds.length }))} title="End this round and see the report">
          <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden><rect x="3" y="3" width="10" height="10" rx="2" fill="currentColor" /></svg> End
        </button>
      </div>
      {seconds > 0 && !answered && <TimerBar timeLeft={left} seconds={seconds} />}
      <div className="mpx__card">
        <div className="mpx__qline">
          <span className="mpx__kicker">{item.layerLabel}</span>
          <h2 className="mpx__prompt">
            {PROMPTS[run.mode]}
            {(run.mode === 'locate' || run.mode === 'state') && <> <span className="mpx__place">{item.name}</span>{run.mode === 'state' && '?'}</>}
          </h2>
        </div>

        {run.mode === 'identify' && (
          <div className="px-options mpx__options">
            {options.map((o, i) => {
              const st = !answered ? '' : o === item ? ' is-right' : a.index === i ? ' is-wrong' : ' is-dim'
              return <button key={o.name} type="button" className={`px-option${st}`} disabled={answered} onClick={() => choose(i)}>
                <kbd>{LETTERS[i]}</kbd><span>{o.name}</span></button>
            })}
          </div>
        )}
        {run.mode === 'type' && (
          <form className="mpx__form" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) check({ text: typed.trim(), at: performance.now() }) }}>
            <input autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} disabled={answered} placeholder="Type the name…"
              autoComplete="off" spellCheck={false} aria-label="Feature name" />
          </form>
        )}
        {run.mode === 'state' && !answered && (
          <select className="mpx__stateselect" value={run.pickedState || ''} aria-label="State or UT"
            onChange={(e) => setRun((r) => ({ ...r, pickedState: e.target.value || null, pickedAt: performance.now() }))}>
            <option value="">Tap the map or choose…</option>
            {run.stateNames.map((s) => <option key={s}>{s}</option>)}
          </select>
        )}
        {run.mode === 'locate' && !answered && <p className="mpx__hint">{run.pin ? 'Tap again to move your pin.' : 'Tap the map to drop your pin.'}</p>}

        {answered && (
          <div className={`px-feedback is-${a.correct ? 'right' : a.timeout || a.skip ? 'late' : 'wrong'}`} role="status">
            <strong>{run.mode === 'locate' ? (a.pin ? `${a.points} points · ${a.km < 1 ? 'right on it' : `${Math.round(a.km).toLocaleString('en-IN')} km away`}` : 'Out of time · 0')
              : a.correct ? `Correct · +${a.points}` : a.skip ? 'Skipped' : a.points === 0 ? (seconds ? 'Out of time' : 'No answer') : 'Not quite · −3'}</strong>
            <p><b>{item.name}</b>{item.states.size > 0 && <> · {[...item.states].join(', ')}</>}</p>
            {item.desc && <p className="px-feedback__desc">{item.desc}</p>}
          </div>
        )}
        <div className="mpx__actions">
          {answered
            ? <button type="button" className="btn btn--primary" onClick={next} autoFocus>{last ? 'See report' : 'Next'} <kbd>↵</kbd></button>
            : run.mode === 'identify'
              ? <button type="button" className="btn" onClick={() => check({ skip: true })}>Skip · show answer</button>
              : <button type="button" className="btn btn--primary" disabled={!ready} onClick={() => check({ ...current(), at: run.mode === 'type' ? performance.now() : run.pickedAt })}>Check</button>}
        </div>
      </div>
    </section>
  )
}

// ------------------------------------------------------------------ the map
const ACCENT = { dark: ['#34d399', '#10b981'], light: ['#047857', '#059669'] }
const DECOY = '#f59e0b'
const IS_AREA = ['in', ['geometry-type'], ['literal', ['Polygon', 'MultiPolygon']]]
const IS_POINT = ['in', ['geometry-type'], ['literal', ['Point', 'MultiPoint']]]
const NOT_POINT = ['!', IS_POINT]
const LINE_W = (line, area) => ['case', ['in', ['geometry-type'], ['literal', ['LineString', 'MultiLineString']]], line, area]

// The part of the map not covered by the floating panels, as fitBounds padding: a panel along the bottom,
// the left or the right edge pushes the camera away from it.
function clearArea(container, base = 56) {
  const pad = { top: base + 50, bottom: base, left: base, right: base }
  if (!container) return pad
  const box = container.getBoundingClientRect()
  for (const el of (container.closest('.mpx') || container).querySelectorAll('.mpx__panel, .mpx__play')) {
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height) continue
    // the question card sits at the bottom centre: keep the map above it, centred left to right
    if (el.classList.contains('mpx__play') || r.width > box.width * 0.6) pad.bottom = Math.max(pad.bottom, box.bottom - r.top + base / 2)
    else if (r.left - box.left < box.width / 2) pad.left = Math.max(pad.left, r.right - box.left + base / 2)
    else pad.right = Math.max(pad.right, box.right - r.left + base / 2)
  }
  // never squeeze the map to nothing
  if (box.height - pad.top - pad.bottom < 120) pad.bottom = Math.max(base, box.height - pad.top - 120)
  if (box.width - pad.left - pad.right < 160) { pad.left = base; pad.right = base }
  return pad
}

function PracticeMap({ region, run, round, onClick, onUnavailable }) {
  const el = useRef(null)
  const mref = useRef(null)
  const marker = useRef(null)
  const framed = useRef(null)   // the question (and step) the camera was last moved for
  const refocus = useRef(null)  // moves the camera back to the feature being asked
  const [moved, setMoved] = useState(false)   // the player has dragged or zoomed since then
  const cb = useRef({})
  cb.current = { onClick, onUnavailable }
  const [ready, setReady] = useState(false)
  const [theme] = useTheme()

  useEffect(() => {
    const view = VIEWS[region]
    const style = baseStyle(region)
    style.layers = style.layers.filter((l) => l.type !== 'hillshade')
    delete style.sources.dem   // no relief shading here, so no terrain tiles to wait for
    let map
    try {
      map = new maplibregl.Map({ container: el.current, style, center: region === 'world' ? [20, 18] : view.center, zoom: region === 'world' ? 1.2 : view.zoom,
        minZoom: view.minZoom, maxZoom: 11, dragRotate: false, pitchWithRotate: false, attributionControl: false, renderWorldCopies: region === 'world' })
    } catch { cb.current.onUnavailable(); return }
    mref.current = map
    map.touchZoomRotate.disableRotation()
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
    const ro = new ResizeObserver(() => map.resize())
    ro.observe(el.current)
    map.on('click', (e) => cb.current.onClick?.(e, map))
    map.on('dragstart', () => setMoved(true))
    map.on('zoomstart', (e) => { if (e.originalEvent) setMoved(true) })
    map.once('load', () => {
      const [hi, fill] = ACCENT[theme]
      const halo = theme === 'light' ? '#ffffff' : '#05070a'
      const text = theme === 'light' ? '#101828' : '#f1f5f9'
      const empty = () => ({ type: 'geojson', data: emptyFeatures })
      ;['g-target', 'g-decoys', 'g-labels', 'g-pin', 'g-path'].forEach((id) => map.addSource(id, empty()))
      if (region === 'india') {
        map.addLayer({ id: 'g-state-pick', type: 'fill', source: 'states', filter: ['==', ['get', 'name'], ''],
          paint: { 'fill-color': '#f59e0b', 'fill-opacity': 0.28 } }, 'states-line')
        map.addLayer({ id: 'g-state-labels', type: 'symbol', source: 'stateLabels',
          layout: { 'text-field': ['get', 'name'], 'text-font': FONT.medium, 'text-size': ['interpolate', ['linear'], ['zoom'], 3.5, 9, 7, 12],
            'text-transform': 'uppercase', 'text-letter-spacing': 0.1, 'text-max-width': 8, visibility: 'none' },
          paint: { 'text-color': theme === 'light' ? '#8b93a0' : '#5b6678', 'text-halo-color': halo, 'text-halo-width': 1 } })
      }
      map.addLayer({ id: 'g-d-fill', type: 'fill', source: 'g-decoys', filter: IS_AREA, paint: { 'fill-color': DECOY, 'fill-opacity': 0.12 } })
      map.addLayer({ id: 'g-d-line', type: 'line', source: 'g-decoys', filter: NOT_POINT,
        paint: { 'line-color': DECOY, 'line-width': 1.6, 'line-dasharray': [2, 1.5], 'line-opacity': 0.9 } })
      map.addLayer({ id: 'g-d-pt', type: 'circle', source: 'g-decoys', filter: IS_POINT,
        paint: { 'circle-radius': 5, 'circle-color': DECOY, 'circle-stroke-color': halo, 'circle-stroke-width': 1.5 } })
      map.addLayer({ id: 'g-t-fill', type: 'fill', source: 'g-target', filter: IS_AREA, paint: { 'fill-color': fill, 'fill-opacity': 0.34 } })
      map.addLayer({ id: 'g-t-casing', type: 'line', source: 'g-target', filter: NOT_POINT,
        layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': halo, 'line-width': LINE_W(7, 4.5), 'line-opacity': 0.8 } })
      map.addLayer({ id: 'g-t-line', type: 'line', source: 'g-target', filter: NOT_POINT,
        layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': hi, 'line-width': LINE_W(4, 2.2) } })
      map.addLayer({ id: 'g-t-pt', type: 'circle', source: 'g-target', filter: IS_POINT,
        paint: { 'circle-radius': 7, 'circle-color': hi, 'circle-stroke-color': halo, 'circle-stroke-width': 2.5 } })
      map.addLayer({ id: 'g-path-line', type: 'line', source: 'g-path', filter: NOT_POINT, layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#f43f5e', 'line-width': 3, 'line-dasharray': [2, 1.2] } })
      map.addLayer({ id: 'g-path-pt', type: 'circle', source: 'g-path', filter: IS_POINT,
        paint: { 'circle-radius': 4.5, 'circle-color': '#f43f5e', 'circle-stroke-color': halo, 'circle-stroke-width': 1.5 } })
      map.addLayer({ id: 'g-pin', type: 'circle', source: 'g-pin',
        paint: { 'circle-radius': 7, 'circle-color': '#f43f5e', 'circle-stroke-color': halo, 'circle-stroke-width': 2.5 } })
      map.addLayer({ id: 'g-labels', type: 'symbol', source: 'g-labels',
        layout: { 'text-field': ['get', 'name'], 'text-font': FONT.medium, 'text-size': ['match', ['get', 'role'], 'target', 13.5, 11.5],
          'text-offset': [0, 1.1], 'text-anchor': 'top', 'text-max-width': 10, 'text-allow-overlap': true },
        paint: { 'text-color': ['match', ['get', 'role'], 'target', text, DECOY], 'text-halo-color': halo, 'text-halo-width': 1.6 } })
      setReady(true)
    })
    return () => { ro.disconnect(); marker.current?.remove(); map.remove(); mref.current = null }
  }, [region, theme])

  const answered = Boolean(round && run?.answer)
  const mode = run?.mode
  // show the target unless the question is "where is it?" or "which state?" and not yet answered
  const showTarget = Boolean(round) && (answered || (mode !== 'locate' && mode !== 'state'))
  const reviewItem = run && run.reviewing != null && !round ? run.log[run.reviewing]?.item : null

  useEffect(() => {
    const map = mref.current
    if (!ready || !map) return
    const target = showTarget ? round.item : reviewItem
    const decoys = answered && mode === 'identify' ? round.options.filter((o) => o !== round.item) : []
    map.getSource('g-target').setData(target ? target.feature : emptyFeatures)
    map.getSource('g-decoys').setData({ type: 'FeatureCollection', features: decoys.flatMap((d) => d.feature.features) })
    const labels = [...(answered || reviewItem ? [[target, 'target']] : []), ...decoys.map((d) => [d, 'decoy'])].filter(([t]) => t)
    map.getSource('g-labels').setData({ type: 'FeatureCollection', features: labels.map(([t, role]) => ({
      type: 'Feature', properties: { name: t.name, role }, geometry: { type: 'Point', coordinates: t.center } })) })
    if (map.getLayer('g-state-labels')) map.setLayoutProperty('g-state-labels', 'visibility', mode === 'state' && !answered ? 'none' : 'visible')

    // a soft pulse on a point or a small feature, so it is found at a glance
    marker.current?.remove(); marker.current = null
    const small = target && Math.max(target.box[2] - target.box[0], target.box[3] - target.box[1]) < (region === 'india' ? 1.5 : 5)
    if (target && (target.isPoint || small) && (!answered || reviewItem)) {
      const dot = document.createElement('div')
      dot.className = 'mpx__pulse'
      marker.current = new maplibregl.Marker({ element: dot }).setLngLat(target.center).addTo(map)
    }

    // camera: each new question glides to its highlighted feature, centred in the space the question card leaves free;
    // after that the map is the player's to drag and zoom. When the place itself is the answer (Where is it? Which state?)
    // the map shows the whole round first and goes to the feature only once it is answered.
    const fit = (boxes, opts) => {
      const b = boxes.reduce((acc, x) => [Math.min(acc[0], x[0]), Math.min(acc[1], x[1]), Math.max(acc[2], x[2]), Math.max(acc[3], x[3])])
      map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: clearArea(el.current), duration: 600, ...opts })
    }
    if (reviewItem) {
      const entry = run.log[run.reviewing]
      const boxes = [reviewItem.box]
      if (entry?.pin) boxes.push([...entry.pin, ...entry.pin])
      for (const c of entry?.path || []) boxes.push([...c, ...c])
      fit(boxes, { maxZoom: reviewItem.isPoint && !entry?.pin ? (region === 'india' ? 5.6 : 3.6) : region === 'india' ? 7.2 : 5 })
      return
    }
    if (round) {
      const toFeature = () => {
        const [x0, y0, x1, y1] = focusBox(round.item)
        const [mx, my] = [(x1 - x0) * 0.2, (y1 - y0) * 0.2]   // some of the surroundings, to place it by
        const boxes = [[x0 - mx, Math.max(-80, y0 - my), x1 + mx, Math.min(83, y1 + my)]]
        if (run.answer?.pin) boxes.push([...run.answer.pin, ...run.answer.pin])
        fit(boxes, { maxZoom: round.item.isPoint ? (region === 'india' ? 5.8 : 3.6) : region === 'india' ? 6.4 : 4.4, duration: 900 })
        setMoved(false)
      }
      refocus.current = showTarget ? toFeature : null
      const last = framed.current
      const step = showTarget ? 'feature' : 'all'
      const same = last?.rounds === run.rounds && last.index === run.index && last.step === step
      framed.current = { rounds: run.rounds, index: run.index, step }
      if (!same) {
        if (showTarget) toFeature()
        else { fit(run.rounds.map((r) => r.item.box), { maxZoom: region === 'india' ? 6.5 : 4.5 }); setMoved(false) }
      } else if (answered && !moved) {
        // the card grows when it shows the answer: keep the feature above it
        const box = el.current.getBoundingClientRect(), pad = clearArea(el.current, 0)
        const [x0, y0, x1] = focusBox(round.item)
        if (map.project([(x0 + x1) / 2, y0]).y > box.height - pad.bottom) toFeature()
      }
      return
    }
    refocus.current = null
    if (run) return   // the report: stay put
    framed.current = null
    if (region === 'india') map.fitBounds(VIEWS.india.bounds, { padding: clearArea(el.current, 10), duration: 500 })
    else {
      // an offset, not padding: easeTo would keep the padding and push every later question off centre
      const p = clearArea(el.current, 0)
      map.easeTo({ center: [20, 18], zoom: 1.2, duration: 500, offset: [(p.left - p.right) / 2, (p.top - p.bottom) / 2] })
    }
  }, [ready, round, showTarget, answered, mode, region, reviewItem]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const map = mref.current
    if (!ready || !map) return
    const reviewPin = run && run.reviewing != null && run.index >= run.rounds.length ? run.log[run.reviewing]?.pin : null
    map.getSource('g-pin').setData(pinFeature(run?.answer?.pin || run?.pin || reviewPin || null))
    const reviewPath = run && run.reviewing != null && run.index >= run.rounds.length ? run.log[run.reviewing]?.path : null
    map.getSource('g-path').setData(pathFeature(run?.answer?.path || run?.path || reviewPath || null))
    if (map.getLayer('g-state-pick')) map.setFilter('g-state-pick', ['==', ['get', 'name'], run?.pickedState || ''])
  }, [ready, run?.pin, run?.path, run?.answer, run?.pickedState, run?.reviewing, run?.index])

  const pickable = round && !answered && (mode === 'locate' || mode === 'state')
  return (
    <div className={`mpx__map${pickable ? ' is-picking' : ''}`}>
      <div ref={el} className="mpx__canvas" aria-label={pickable ? 'Map: tap to answer' : 'Practice map'} />
      {!ready && <div className="mpx__loading"><Spinner /> Loading map…</div>}
      {pickable && <div className="mpx__maptip">{mode === 'locate' ? 'Tap to drop your pin' : 'Tap a State or UT'}</div>}
      {round && showTarget && moved && <button type="button" className="mpx__refocus" onClick={() => refocus.current?.()}>Back to the feature</button>}
    </div>
  )
}

