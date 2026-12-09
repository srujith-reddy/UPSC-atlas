import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import maplibregl from 'maplibre-gl'
import { FONT, INDIA_LAYERS, VIEWS, WORLD_LAYERS } from '../maps/config.js'
import { baseStyle } from '../maps/mapLayers.js'
import { distanceToFeature, emptyFeatures, loadFeatures, nearest, normalizeName, pinFeature } from '../maps/mapGameData.js'
import { shuffle } from '../shuffle.js'
import { useTheme } from '../theme.js'
import Spinner from '../Spinner.jsx'
import { Chips, COUNT_CHOICES, Hud, Results, TIME_CHOICES, getBest, useAnswerKeys, useCountdown, useStored } from './kit.jsx'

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

function Practice({ region }) {
  const navigate = useNavigate()
  const [theme] = useTheme()
  const topics = useMemo(() => topicsFor(region), [region])
  const allLayers = useMemo(() => topics.flatMap((g) => g.items), [topics])
  const [topic, setTopic] = useStored(`upscatlas.mapPractice.topic.${region}`, region === 'india' ? 'np' : 'countries')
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

  const layersOf = (t) => (t.startsWith('group:') ? topics.find((g) => g.group === t.slice(6))?.items || [] : allLayers.filter((l) => l.id === t))
  const isStates = topic === 'states'
  const effMode = region === 'world' && mode === 'state' ? 'identify' : isStates && mode === 'state' ? 'identify' : mode
  const topicLabel = topic.startsWith('group:') ? `${topic.slice(6)} (mixed)` : allLayers.find((l) => l.id === topic)?.label || ''
  const bestKey = `map:${region}:${topic}:${effMode}`

  async function start(retry) {
    req.current?.abort()
    const ctl = new AbortController()
    req.current = ctl
    setStatus(''); setLoading(true)
    try {
      const layers = layersOf(topic)
      const statesLayer = INDIA_LAYERS.flatMap((g) => g.items).find((l) => l.id === 'states')
      const [pools, states] = await Promise.all([
        Promise.all(layers.map((l) => loadFeatures(l, ctl.signal))),
        effMode === 'state' ? loadFeatures(statesLayer, ctl.signal) : [],
      ])
      if (ctl.signal.aborted) return
      const stateNames = states.map((s) => s.name).sort((a, b) => a.localeCompare(b))
      const byLayer = new Map(pools.map((p, i) => [layers[i].id, p]))
      let eligible = pools.flat()
      if (effMode === 'state') eligible = eligible.filter((it) => stateNames.some((s) => it.states.has(s)))
      if (effMode === 'identify') eligible = eligible.filter((it) => byLayer.get(it.layerId).length >= 4)
      if (!eligible.length) {
        setStatus(effMode === 'state' ? 'These features have no State data. Pick another topic or question type.' : 'Not enough named features in this topic. Pick another.')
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
      setRun({ rounds, stateNames, index: 0, score: 0, streak: 0, log: [], answer: null, mode: effMode, topicLabel })
    } catch {
      if (!ctl.signal.aborted) setStatus('Could not load the map features. Check your connection and try again.')
    } finally {
      if (!ctl.signal.aborted) setLoading(false)
    }
  }

  const round = run && run.index < run.rounds.length ? run.rounds[run.index] : null
  const done = run && !round

  return (
    <div className={`mpx${run ? ' is-playing' : ''}`}>
      <aside className="mpx__panel" aria-label="Map practice">
        <div className="mpx__top">
          <Link to="/essentials/practice" className="crumb">Practice</Link>
          <div className="seg" role="group" aria-label="Region">
            {['india', 'world'].map((r) => (
              <button key={r} type="button" className={region === r ? 'is-on' : ''} aria-pressed={region === r}
                onClick={() => navigate(`/essentials/practice/map/${r}`)} disabled={Boolean(run)}>{r === 'india' ? 'India' : 'World'}</button>
            ))}
          </div>
        </div>

        {!run && (
          <div className="mpx__setup">
            <h1>Map practice</h1>
            <p className="mpx__lede">Real boundaries from the Atlas. Pick a topic and how you want to be asked.</p>
            <label className="px-field">
              <span className="px-field__label">Topic</span>
              <select className="mpx__select" value={topic} onChange={(e) => setTopic(e.target.value)} disabled={loading}>
                {topics.map((g) => (
                  <optgroup key={g.group} label={g.group}>
                    {g.items.length > 1 && <option value={`group:${g.group}`}>All {g.group.toLowerCase()} (mixed)</option>}
                    {g.items.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <div className="px-field">
              <span className="px-field__label">Question type</span>
              <div className="mpx__modes" role="radiogroup" aria-label="Question type">
                {Object.entries(MODES).filter(([id]) => region === 'india' || id !== 'state').map(([id, [name, hint]]) => {
                  const off = id === 'state' && isStates
                  return (
                    <button key={id} type="button" role="radio" aria-checked={effMode === id} disabled={off || loading}
                      className={effMode === id ? 'is-on' : ''} onClick={() => setMode(id)}>
                      <strong>{name}</strong><span>{hint}</span>
                    </button>
                  )
                })}
              </div>
            </div>
            {effMode === 'identify' && <Chips label="Options" value={diff} options={DIFFS} onChange={setDiff} disabled={loading} />}
            <Chips label="Questions" value={count} options={COUNT_CHOICES} onChange={setCount} disabled={loading} />
            <Chips label="Time per question" value={seconds} options={TIME_CHOICES} onChange={setSeconds} disabled={loading} />
            <div className="mpx__start">
              <button type="button" className="btn btn--primary" onClick={() => start()} disabled={loading || mapError}>
                {loading ? <><Spinner size={14} /> Loading features…</> : 'Start practice'}
              </button>
              {getBest(bestKey) != null && <span className="mpx__best">Best {getBest(bestKey)}%</span>}
            </div>
            <p className="mpx__rules">{effMode === 'locate' ? 'Up to 100 points a question, by how close your pin lands.'
              : `+10 correct${seconds ? ', up to +5 for speed' : ''} · −3 wrong${seconds ? ' or out of time' : ''}`}</p>
            {status && <p className="mpx__status" role="alert">{status}</p>}
          </div>
        )}

        {round && <Play key={run.index} run={run} setRun={setRun} round={round} seconds={seconds} region={region} />}

        {done && (
          <div className="mpx__done">
            <h2>{run.topicLabel}</h2>
            <Results log={run.log} score={run.score} bestKey={bestKey}
              onAgain={() => { setRun(null); start() }}
              onRetryWrong={() => { const wrong = run.log.filter((r) => !r.correct).map((r) => r.item.name); setRun(null); start(wrong) }}
              onSetup={() => setRun(null)}
              renderRow={(r, i) => (
                <button type="button" className="mpx__review" onClick={() => setRun((x) => ({ ...x, reviewing: i }))}>
                  <b>{r.item.name}</b>
                  <span>{r.correct ? (r.note || 'Correct') : r.note}</span>
                </button>
              )} />
          </div>
        )}
        {mapError && <p className="mpx__status" role="alert">The map could not start on this device (WebGL is off).</p>}
      </aside>
      <PracticeMap key={theme} region={region} run={run} round={round} onUnavailable={() => setMapError(true)}
        onClick={(e, map) => {
          if (!round || run.answer) return
          if (run.mode === 'locate') setRun((x) => ({ ...x, pin: e.lngLat.wrap().toArray() }))
          else if (run.mode === 'state') {
            const hit = map.queryRenderedFeatures(e.point, { layers: ['india-land'] })[0]
            if (hit?.properties.name) setRun((x) => ({ ...x, pickedState: hit.properties.name }))
          }
        }} />
    </div>
  )
}

function Play({ run, setRun, round, seconds, region }) {
  const { item, options, validStates } = round
  const answered = run.answer != null
  const t0 = useRef(performance.now())
  const [typed, setTyped] = useState('')
  const cutoff = region === 'india' ? 400 : 1500

  function finish(answer) {
    if (answered) return
    const ms = performance.now() - t0.current
    let correct = false, points = 0, note = ''
    if (answer.timeout) note = `Out of time · ${item.name}`
    else if (run.mode === 'identify') { correct = options[answer.index] === item; note = correct ? '' : `You said ${options[answer.index].name}` }
    else if (run.mode === 'type') { correct = typedMatches(answer.text, item); note = correct ? '' : `You typed “${answer.text}”` }
    else if (run.mode === 'state') { correct = validStates.includes(answer.state); note = correct ? validStates.join(', ') : `You said ${answer.state} · it is in ${validStates.join(', ')}` }
    if (run.mode === 'locate' && !answer.timeout) {
      const km = distanceToFeature(item.feature, answer.pin)
      points = Math.max(0, Math.round(100 * (1 - km / cutoff)))
      correct = km <= cutoff / 8
      note = km < 1 ? 'Right on it' : `${Math.round(km).toLocaleString('en-IN')} km away`
      answer.km = km
    } else {
      const bonus = correct && seconds ? Math.round(5 * Math.max(0, 1 - ms / (seconds * 1000))) : 0
      points = correct ? 10 + bonus : -3
    }
    setRun((r) => ({ ...r, answer: { ...answer, correct, points }, score: r.score + points, streak: correct ? r.streak + 1 : 0,
      log: [...r.log, { item, correct, ms, note, points }] }))
  }
  const next = () => setRun((r) => ({ ...r, index: r.index + 1, answer: null, pin: null, pickedState: null }))
  const left = useCountdown(seconds, run.index, !answered, () => finish({ timeout: true }))
  useAnswerKeys(options ? options.length : 0, (i) => finish({ index: i }), answered ? next : null, true)

  const a = run.answer
  const last = run.index === run.rounds.length - 1
  const prompt = { identify: 'Which feature is highlighted?', type: 'Name the highlighted feature', locate: 'Where is this?', state: 'Which State or UT is this in?' }[run.mode]
  return (
    <div className="mpx__play">
      <Hud index={run.index} total={run.rounds.length} score={run.score} streak={run.streak} timeLeft={left} seconds={seconds}
        onQuit={() => setRun((r) => ({ ...r, index: r.rounds.length }))} />
      <p className="px-card__kicker">{item.layerLabel}</p>
      <h2 className="mpx__prompt">{prompt}</h2>
      {(run.mode === 'locate' || run.mode === 'state') && <p className="mpx__target">{item.name}</p>}

      {run.mode === 'identify' && (
        <div className="px-options is-stack">
          {options.map((o, i) => {
            const st = !answered ? '' : o === item ? ' is-right' : a.index === i ? ' is-wrong' : ' is-dim'
            return <button key={o.name} type="button" className={`px-option${st}`} disabled={answered} onClick={() => finish({ index: i })}>
              <kbd>{LETTERS[i]}</kbd><span>{o.name}</span></button>
          })}
        </div>
      )}
      {run.mode === 'type' && (
        <form className="mpx__form" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) finish({ text: typed.trim() }) }}>
          <input autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} disabled={answered} placeholder="Type the name…"
            autoComplete="off" spellCheck={false} aria-label="Feature name" />
          {!answered && <button className="btn btn--primary" disabled={!typed.trim()}>Check</button>}
        </form>
      )}
      {run.mode === 'state' && !answered && (
        <form className="mpx__form" onSubmit={(e) => { e.preventDefault(); if (run.pickedState) finish({ state: run.pickedState }) }}>
          <select value={run.pickedState || ''} onChange={(e) => setRun((r) => ({ ...r, pickedState: e.target.value }))} aria-label="State or UT">
            <option value="">Tap the map or choose…</option>
            {run.stateNames.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button className="btn btn--primary" disabled={!run.pickedState}>Check</button>
        </form>
      )}
      {run.mode === 'locate' && !answered && (
        <div className="mpx__form">
          <p className="mpx__hint">{run.pin ? 'Tap again to move your pin.' : 'Tap the map to drop your pin.'}</p>
          <button type="button" className="btn btn--primary" disabled={!run.pin} onClick={() => finish({ pin: run.pin })}>Check pin</button>
        </div>
      )}

      {answered && (
        <div className={`px-feedback is-${a.correct ? 'right' : a.timeout ? 'late' : 'wrong'}`} role="status">
          <div>
            <strong>{run.mode === 'locate' ? (a.timeout ? 'Out of time · 0' : `${a.points} points · ${a.km < 1 ? 'right on it' : `${Math.round(a.km).toLocaleString('en-IN')} km away`}`)
              : a.correct ? `Correct · +${a.points}` : a.timeout ? 'Out of time · −3' : 'Not quite · −3'}</strong>
            <p><b>{item.name}</b>{item.states.size > 0 && <> · {[...item.states].join(', ')}</>}</p>
            {item.desc && <p className="px-feedback__desc">{item.desc}</p>}
          </div>
          <button type="button" className="btn btn--primary" onClick={next} autoFocus>{last ? 'See results' : 'Next'} <kbd>↵</kbd></button>
        </div>
      )}
    </div>
  )
}

// ------------------------------------------------------------------ the map
const ACCENT = { dark: ['#34d399', '#10b981'], light: ['#047857', '#059669'] }
const DECOY = '#f59e0b'
const IS_AREA = ['in', ['geometry-type'], ['literal', ['Polygon', 'MultiPolygon']]]
const IS_POINT = ['in', ['geometry-type'], ['literal', ['Point', 'MultiPoint']]]
const NOT_POINT = ['!', IS_POINT]
const LINE_W = (line, area) => ['case', ['in', ['geometry-type'], ['literal', ['LineString', 'MultiLineString']]], line, area]

function PracticeMap({ region, run, round, onClick, onUnavailable }) {
  const el = useRef(null)
  const mref = useRef(null)
  const marker = useRef(null)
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
    map.once('load', () => {
      const [hi, fill] = ACCENT[theme]
      const halo = theme === 'light' ? '#ffffff' : '#05070a'
      const text = theme === 'light' ? '#101828' : '#f1f5f9'
      const empty = () => ({ type: 'geojson', data: emptyFeatures })
      ;['g-target', 'g-decoys', 'g-labels', 'g-pin'].forEach((id) => map.addSource(id, empty()))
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

    // a soft pulse around a point target, so it is found at a glance
    marker.current?.remove(); marker.current = null
    if (target?.isPoint && (!answered || reviewItem)) {
      const dot = document.createElement('div')
      dot.className = 'mpx__pulse'
      marker.current = new maplibregl.Marker({ element: dot }).setLngLat(target.center).addTo(map)
    }

    // camera: the target with enough surroundings to recognise it; decoys and pin included after answering
    const pad = window.innerWidth < 760 ? 36 : 70
    if (!target) {
      if (region === 'india') map.fitBounds(VIEWS.india.bounds, { padding: 10, duration: 500 })
      else map.easeTo({ center: [20, 18], zoom: 1.2, duration: 500 })
      return
    }
    const boxes = [target.box, ...decoys.map((d) => d.box)]
    if (answered && run.answer.pin) boxes.push([...run.answer.pin, ...run.answer.pin])
    const b = boxes.reduce((acc, x) => [Math.min(acc[0], x[0]), Math.min(acc[1], x[1]), Math.max(acc[2], x[2]), Math.max(acc[3], x[3])])
    const maxZoom = target.isPoint && !decoys.length && !run?.answer?.pin ? (region === 'india' ? 5.6 : 3.6) : region === 'india' ? 7.2 : 5
    map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: pad, maxZoom, duration: 700 })
  }, [ready, round, showTarget, answered, mode, region, reviewItem]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const map = mref.current
    if (!ready || !map) return
    map.getSource('g-pin').setData(pinFeature(run?.answer?.pin || run?.pin || null))
    if (map.getLayer('g-state-pick')) map.setFilter('g-state-pick', ['==', ['get', 'name'], run?.pickedState || ''])
  }, [ready, run?.pin, run?.answer, run?.pickedState])

  const pickable = round && !answered && (mode === 'locate' || mode === 'state')
  return (
    <div className={`mpx__map${pickable ? ' is-picking' : ''}`}>
      <div ref={el} className="mpx__canvas" aria-label={pickable ? 'Map: tap to answer' : 'Practice map'} />
      {!ready && <div className="mpx__loading"><Spinner /> Loading map…</div>}
      {pickable && <div className="mpx__maptip">{mode === 'locate' ? 'Tap to drop your pin' : 'Tap a State or UT'}</div>}
    </div>
  )
}

