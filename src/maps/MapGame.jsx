import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import maplibregl from 'maplibre-gl'
import { INDIA_LAYERS, WORLD_LAYERS, VIEWS } from './config.js'
import { shuffle } from '../shuffle.js'
import { useTheme } from '../theme.js'
import { baseStyle } from './mapLayers.js'
import { distanceToFeature, emptyFeatures, loadFeatures, normalizeName, pinFeature } from './mapGameData.js'

const MODES = { options: 'Options', typed: 'No options', pin: 'Pin' }

export default function MapGame() {
  const { region: param } = useParams()
  const region = param === 'world' ? 'world' : 'india'
  return <Game key={region} region={region} />
}

function Game({ region }) {
  const [theme] = useTheme()
  const layers = (region === 'india' ? INDIA_LAYERS : WORLD_LAYERS).flatMap((group) => group.items)
    .filter((layer) => layer.poly || layer.line || layer.pts || layer.label_only)
  const [category, setCategory] = useState(region === 'india' ? 'np' : 'countries')
  const [mode, setMode] = useState('options')
  const [pinMode, setPinMode] = useState(region === 'india' ? 'state' : 'distance')
  const [status, setStatus] = useState('')
  const [game, setGame] = useState(null)
  const [answer, setAnswer] = useState('')
  const [pin, setPin] = useState(null)
  const [mapError, setMapError] = useState(false)
  const request = useRef(null)
  useEffect(() => () => request.current?.abort(), [])
  const distanceMode = mode === 'pin' && pinMode === 'distance'
  const stateMode = mode === 'pin' && pinMode === 'state'
  const cutoff = region === 'india' ? 500 : 1000
  const current = game?.rounds[game.index]
  const result = game?.result
  const done = game && !current
  const editable = Boolean(current && !result)
  const loading = status === 'Loading questions…'

  async function start() {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setStatus('Loading questions…')
    try {
      const layer = layers.find(({ id }) => id === category)
      const [features, states] = await Promise.all([
        loadFeatures(layer, controller.signal),
        stateMode ? loadFeatures(INDIA_LAYERS.flatMap((group) => group.items).find(({ id }) => id === 'states'), controller.signal) : [],
      ])
      if (controller.signal.aborted) return
      const stateNames = states.map(({ name }) => name).sort((a, b) => a.localeCompare(b))
      const eligible = stateMode ? features.filter((item) => stateNames.some((state) => item.states.has(state))) : features
      if (!eligible.length || (mode === 'options' && eligible.length < 4)) {
        setStatus(mode === 'options' ? 'Choose a category with at least four named features.' : 'No features in this category have state data. Try another category or Distance mode.')
        return
      }
      const rounds = shuffle(eligible).slice(0, 10).map((item) => ({
        ...item,
        choices: mode === 'options' ? shuffle([item.name, ...shuffle(eligible.filter((other) => other !== item)).slice(0, 3).map(({ name }) => name)]) : [],
        validStates: stateNames.filter((state) => item.states.has(state)),
      }))
      setGame({ rounds, stateNames, index: 0, score: 0, result: null })
      setStatus('')
      setAnswer('')
      setPin(null)
    } catch {
      if (!controller.signal.aborted) setStatus('Could not load map questions. Try again.')
    }
  }

  function submit(value) {
    if (!editable) return
    const distance = distanceMode ? distanceToFeature(current.feature, value) : null
    const correct = stateMode ? current.validStates.includes(value)
      : !distanceMode && [...current.names].some((name) => normalizeName(name) === normalizeName(value))
    const points = distanceMode ? Math.max(0, Math.round(100 * (1 - distance / cutoff))) : correct ? 10 : -5
    setGame((latest) => latest.index !== game.index || latest.result ? latest : {
      ...latest, score: latest.score + points, result: { points, distance, correct },
    })
  }

  function next() {
    setGame({ ...game, index: game.index + 1, result: null })
    setAnswer('')
    setPin(null)
  }

  function reset() {
    request.current?.abort()
    setStatus('')
    setGame(null)
    setAnswer('')
    setPin(null)
  }

  return (
    <div className="map-game">
      <aside className="map-game__panel" aria-label="Map game">
        <Link className="link" to={`/essentials/maps/${region}`}>Back to map</Link>
        <h1>Map game</h1>
        {!game && (
          <>
            <div className="seg map-game__modes" role="group" aria-label="Game mode">
              {Object.entries(MODES).map(([id, label]) => <button key={id} type="button" disabled={loading}
                onClick={() => { setMode(id); setStatus('') }} aria-pressed={mode === id} className={mode === id ? 'is-on' : ''}>{label}</button>)}
            </div>
            {mode === 'pin' && region === 'india' && (
              <div className="seg" role="group" aria-label="Pin mode">
                {['state', 'distance'].map((id) => <button key={id} type="button" disabled={loading}
                  onClick={() => { setPinMode(id); setStatus('') }} aria-pressed={pinMode === id} className={pinMode === id ? 'is-on' : ''}>
                  {id === 'state' ? 'State' : 'Distance'}
                </button>)}
              </div>
            )}
            <label>Feature category<select disabled={loading} value={category} onChange={(e) => { setCategory(e.target.value); setStatus('') }}>
              {layers.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select></label>
            <p>{distanceMode ? `Hit the feature for 100 points. A miss of ${cutoff.toLocaleString('en-IN')} km or more earns 0.` : '+10 for a correct answer · −5 for an incorrect answer'}</p>
            <button className="btn btn--primary" disabled={loading || mapError} onClick={start}>Start game</button>
            <p role="status">{status}</p>
          </>
        )}
        {current && (
          <>
            <div className="map-game__progress"><span>Question {game.index + 1} of {game.rounds.length}</span><strong>Score {game.score}</strong></div>
            <h2>{stateMode ? 'Which state or union territory contains this feature?' : distanceMode
              ? 'Where is this feature?' : 'Name the highlighted feature'}</h2>
            {mode === 'pin' && <strong>{current.name}</strong>}
            {mode === 'options' && <div className="map-game__answers">
              {current.choices.map((choice) => <button className="btn" key={choice} disabled={!editable} onClick={() => submit(choice)}>{choice}</button>)}
            </div>}
            {mode === 'typed' && (
              <form onSubmit={(event) => { event.preventDefault(); if (answer.trim()) submit(answer) }}>
                <label>Feature name<input value={answer} onChange={(event) => setAnswer(event.target.value)} disabled={!editable} autoComplete="off" /></label>
                <button className="btn" disabled={!editable || !answer.trim()}>Check answer</button>
              </form>
            )}
            {stateMode && <form onSubmit={(event) => { event.preventDefault(); if (answer) submit(answer) }}>
              <label>State or union territory<select value={answer} onChange={(event) => setAnswer(event.target.value)} disabled={!editable}>
                <option value="">Select a state or tap the map</option>
                {game.stateNames.map((name) => <option key={name}>{name}</option>)}
              </select></label>
              <button className="btn" disabled={!editable || !answer}>Check answer</button>
            </form>}
            {distanceMode && !result && <>
              <p>Tap the map to place or move your pin.</p>
              <button className="btn" disabled={!pin} onClick={() => submit(pin)}>Check pin</button>
            </>}
            {result && <div className="map-game__feedback" role="status">
              <strong>{distanceMode ? `${result.points} points` : result.correct ? 'Correct · +10' : 'Incorrect · −5'}</strong>
              <p>{distanceMode ? `${Math.round(result.distance).toLocaleString('en-IN')} km from the nearest mapped part of the feature.`
                : stateMode ? current.validStates.join(', ') : current.name}</p>
              <button className="btn btn--primary" onClick={next}>{game.index === game.rounds.length - 1 ? 'See score' : 'Next question'}</button>
            </div>}
            <button className="link" onClick={reset}>End game</button>
          </>
        )}
        {done && <>
          <h2>Final score</h2><p>{game.score} / {game.rounds.length * (distanceMode ? 100 : 10)} points</p>
          <button className="btn btn--primary" onClick={reset}>Play again</button>
        </>}
        {mapError && <p role="alert">The game map could not start. Check that hardware acceleration is enabled.</p>}
      </aside>
      <GameMap key={theme} region={region} question={current} shown={Boolean(current && (mode !== 'pin' || result))}
        selectedState={stateMode ? answer : ''} pin={pin}
        onPick={editable && mode === 'pin' ? (event, map) => {
          if (distanceMode) setPin(event.lngLat.wrap().toArray())
          else {
            const hit = map.queryRenderedFeatures(event.point, { layers: ['india-land'] })[0]
            if (hit?.properties.name) setAnswer(hit.properties.name)
          }
        } : null} onUnavailable={() => setMapError(true)} />
    </div>
  )
}

function GameMap({ region, question, shown, selectedState, pin, onPick, onUnavailable }) {
  const container = useRef(null)
  const mapRef = useRef(null)
  const callbacks = useRef({})
  callbacks.current = { onPick, onUnavailable }
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const view = VIEWS[region]
    const style = baseStyle(region)
    style.layers = style.layers.filter(({ type }) => type !== 'symbol' && type !== 'hillshade')
    let map
    try {
      map = new maplibregl.Map({ container: container.current, style, center: region === 'world' ? [0, 12] : view.center, zoom: view.minZoom,
        minZoom: view.minZoom, maxZoom: 12, dragRotate: false, pitchWithRotate: false, renderWorldCopies: region === 'world' })
    } catch {
      callbacks.current.onUnavailable()
      return
    }
    mapRef.current = map
    map.touchZoomRotate.disableRotation()
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
    const resize = new ResizeObserver(() => map.resize())
    resize.observe(container.current)
    map.on('click', (event) => callbacks.current.onPick?.(event, map))
    map.once('style.load', () => {
      if (region === 'india') {
        map.addLayer({ id: 'game-state', type: 'fill', source: 'states', filter: ['==', ['get', 'name'], ''],
          paint: { 'fill-color': '#fbbf24', 'fill-opacity': 0.34 } }, 'states-line')
      }
      map.addSource('game-feature', { type: 'geojson', data: emptyFeatures })
      map.addSource('game-pin', { type: 'geojson', data: emptyFeatures })
      map.addLayer({ id: 'game-area', source: 'game-feature', type: 'fill', paint: { 'fill-color': '#34d399', 'fill-opacity': 0.44 } })
      map.addLayer({ id: 'game-outline', source: 'game-feature', type: 'line', paint: { 'line-color': '#6ee7b7', 'line-width': 3 } })
      map.addLayer({ id: 'game-point', source: 'game-feature', type: 'circle', paint: {
        'circle-color': '#6ee7b7', 'circle-radius': 8, 'circle-stroke-color': '#09221a', 'circle-stroke-width': 2,
      } })
      map.addLayer({ id: 'game-guess', source: 'game-pin', type: 'circle', paint: {
        'circle-color': '#fbbf24', 'circle-radius': 7, 'circle-stroke-color': '#111827', 'circle-stroke-width': 2,
      } })
      setReady(true)
    })
    return () => { resize.disconnect(); map.remove(); mapRef.current = null }
  }, [region])

  useEffect(() => {
    const map = mapRef.current
    if (!ready || !map) return
    map.getSource('game-feature').setData(shown ? question.feature : emptyFeatures)
    if (!shown) {
      if (pin) return
      if (VIEWS[region].bounds) map.fitBounds(VIEWS[region].bounds, { padding: 22, duration: 0 })
      else map.jumpTo({ center: [0, 12], zoom: VIEWS[region].minZoom })
      return
    }
    const coordinates = pin ? [pin] : []
    function collect(values) {
      if (typeof values[0] === 'number') coordinates.push(values)
      else values.forEach(collect)
    }
    for (const { geometry } of question.feature.features) collect(geometry.coordinates)
    const bounds = new maplibregl.LngLatBounds()
    coordinates.forEach((coord) => bounds.extend(coord))
    if (!bounds.isEmpty()) map.fitBounds(bounds, { padding: 50, maxZoom: 7, duration: 0 })
  }, [question, shown, ready, region, pin])

  useEffect(() => {
    const map = mapRef.current
    if (!ready || !map) return
    map.getSource('game-pin').setData(pinFeature(pin))
    if (map.getLayer('game-state')) map.setFilter('game-state', ['==', ['get', 'name'], selectedState])
  }, [selectedState, pin, ready])

  return <div ref={container} className="map-game__canvas" aria-label={onPick ? 'Map for placing your answer' : 'Practice map'} />
}
