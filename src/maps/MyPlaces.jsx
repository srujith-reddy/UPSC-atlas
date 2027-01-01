import { useEffect, useMemo, useRef, useState } from 'react'
import maplibregl from 'maplibre-gl'
import { Link } from 'react-router-dom'
import { useAccount } from '../AccountContext.jsx'
import SheetGrip from './SheetGrip.jsx'
import { fmtLat, fmtLon, lookAlikes, NAME_MAX, noteId, parseDegrees, removeMine, saveNote, savePlace, splitPair, TEXT_MAX } from './mine.js'
import './my-places.css'

export const MINE_COLOR = '#f43f5e'

export function PinIcon({ size = 16, plus = false }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M10 18s-6-5.2-6-9.6a6 6 0 0 1 12 0C16 12.8 10 18 10 18Z" />
      {plus ? <path d="M10 5.9v5M7.5 8.4h5" /> : <circle cx="10" cy="8.4" r="2" />}
    </svg>
  )
}

function SavedWhere() {
  const { user } = useAccount()
  return <p className="mine__small">{user ? 'Only you can see this.' : <>Only you can see this. It is saved in this browser. <Link to="/account">Sign in</Link> to have it on all your devices.</>}</p>
}

// On a phone the keyboard covers the bottom of the page, where the cards sit. While the user writes in one, the map page is told
// how tall the keyboard is (--kb) and how much stays visible (--seen), and the card moves up (my-places.css).
export function useKeyboardRoom(atlasRef) {
  useEffect(() => {
    const view = window.visualViewport
    const atlas = atlasRef.current
    if (!view || !atlas) return undefined
    const field = () => { const el = document.activeElement; return el?.matches?.('.info :is(input, textarea)') && atlas.contains(el) ? el : null }
    let was = 0
    const fit = () => {
      const el = field()
      const kb = el && view.scale < 1.05 ? Math.max(0, Math.round(atlas.getBoundingClientRect().bottom - view.offsetTop - view.height)) : 0
      const on = kb > 80 && window.matchMedia('(max-width: 820px)').matches
      atlas.classList.toggle('is-typing', on)
      atlas.style.setProperty('--kb', `${on ? kb : 0}px`)
      atlas.style.setProperty('--seen', `${Math.round(view.height)}px`)
      if (on && kb !== was) requestAnimationFrame(() => field()?.scrollIntoView({ block: 'nearest' }))
      was = on ? kb : 0
    }
    const later = () => setTimeout(fit, 60) // after the focus has moved to the next field
    view.addEventListener('resize', fit); view.addEventListener('scroll', fit)
    atlas.addEventListener('focusin', later); atlas.addEventListener('focusout', later)
    return () => { view.removeEventListener('resize', fit); view.removeEventListener('scroll', fit); atlas.removeEventListener('focusin', later); atlas.removeEventListener('focusout', later) }
  }, [atlasRef])
}

// what was typed for a new place and not saved yet: closing the card or leaving the page by mistake does not lose it
const DRAFT = 'upscatlas.mapDraft'
const readDraft = () => { try { return JSON.parse(sessionStorage.getItem(DRAFT)) } catch { return null } }
const writeDraft = (d) => { try { if (d) sessionStorage.setItem(DRAFT, JSON.stringify(d)); else sessionStorage.removeItem(DRAFT) } catch { /* private mode */ } }

// Add a place of one's own, or change one: tap the map, or type latitude and longitude.
// tapRef: while this card is open, a click on the map calls it instead of opening a place
export function AddPlace({ map, region, tapRef, index, places, edit: saved, onClose, onSaved, onUse }) {
  const [edit] = useState(saved)
  const [from] = useState(() => edit || readDraft())
  const [how, setHow] = useState('tap')
  const [pin, setPin] = useState(from && Number.isFinite(from.lat) ? { lat: from.lat, lon: from.lon } : null)
  const [lat, setLat] = useState(pin ? String(+pin.lat.toFixed(4)) : '')
  const [lon, setLon] = useState(pin ? String(+pin.lon.toFixed(4)) : '')
  const [name, setName] = useState(from?.name || '')
  const [text, setText] = useState(from?.text || '')
  const about = useRef(null)
  const [error, setError] = useState('')
  const marker = useRef(null)
  const card = useRef(null)

  useEffect(() => { if (!edit) writeDraft(name.trim() || text.trim() ? { name, text, lat: pin?.lat, lon: pin?.lon } : null) }, [edit, name, text, pin])

  const place = (p) => { setPin(p); setLat(p.lat.toFixed(4)); setLon(p.lon.toFixed(4)); setError('') }
  // keep the point in the part of the map that this card does not cover
  const show = (p, zoom) => {
    if (!map) return
    const box = map.getContainer()
    const phone = box.clientWidth <= 820
    const cover = phone ? card.current?.offsetHeight || 0 : 0
    map.easeTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), zoom), offset: [0, -cover / 2], duration: 700 })
  }

  useEffect(() => {
    tapRef.current = (ll) => { const w = ll.wrap(); place({ lat: w.lat, lon: w.lng }); setHow('tap') }
    return () => { tapRef.current = null }
  }, [tapRef])

  useEffect(() => {
    if (!map) return undefined
    const m = new maplibregl.Marker({ color: MINE_COLOR, draggable: true, scale: map.getContainer().clientWidth <= 820 ? 1.3 : 1 })
    m.on('dragend', () => { const w = m.getLngLat().wrap(); place({ lat: w.lat, lon: w.lng }) })
    marker.current = m
    map.getCanvas().style.cursor = 'crosshair'
    return () => { m.remove(); marker.current = null; map.getCanvas().style.cursor = '' }
  }, [map])
  useEffect(() => {
    if (!marker.current) return
    if (pin) marker.current.setLngLat([pin.lon, pin.lat]).addTo(map)
    else marker.current.remove()
  }, [pin, map])
  // after the first tap the card grows: on a phone it could cover the point
  const placed = Boolean(pin)
  useEffect(() => { if (placed && map && map.getContainer().clientWidth <= 820) requestAnimationFrame(() => show(pin, 0)) }, [placed]) // eslint-disable-line react-hooks/exhaustive-deps

  // typed coordinates: the point moves there after a short pause
  const typed = useRef(null)
  useEffect(() => () => clearTimeout(typed.current), [])
  function type(a, b) {
    setLat(a); setLon(b); setError('')
    clearTimeout(typed.current)
    const p = { lat: parseDegrees(a, 'lat'), lon: parseDegrees(b, 'lon') }
    if (p.lat === null || p.lon === null) { setPin(null); return }
    typed.current = setTimeout(() => { setPin(p); show(p, region === 'india' ? 6 : 4) }, 500)
  }
  const onLat = (v) => { const both = splitPair(v); if (both) type(...both); else type(v, lon) }
  const badLat = lat.trim() && parseDegrees(lat, 'lat') === null
  const badLon = lon.trim() && parseDegrees(lon, 'lon') === null
  // 77, 28 typed for 28, 77: the usual slip for a place in India
  const turned = how === 'type' && pin && pin.lat > 67 && pin.lat < 98 && pin.lon > 6 && pin.lon < 38

  const alike = useMemo(() => lookAlikes(index, places, { name, pin, region, skip: edit?.id }), [index, places, name, pin, region, edit])

  function save(e) {
    e.preventDefault()
    const p = how === 'type' ? { lat: parseDegrees(lat, 'lat'), lon: parseDegrees(lon, 'lon') } : pin
    if (!p || p.lat === null || p.lon === null) { setError(how === 'tap' ? 'Tap the map to choose the place first.' : 'Write both latitude and longitude.'); return }
    if (!name.trim()) { setError('Give the place a name.'); return }
    writeDraft(null)
    onSaved(savePlace(edit?.id, { name, text, ...p }))
  }

  return (
    <form ref={card} className="info mine" onSubmit={save} aria-label={edit ? 'Change your place' : 'Add your own place'}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }}>
      <SheetGrip label="Your place" peek={104} />
      <div className="mine__head">
        <h2>{edit ? 'Change your place' : 'Add your own place'}</h2>
        <button type="button" className="info__x" onClick={onClose} aria-label="Close">×</button>
      </div>
      <div className="seg mine__how" role="group" aria-label="How to choose the place">
        <button type="button" className={how === 'tap' ? 'is-on' : ''} aria-pressed={how === 'tap'} onClick={() => { setHow('tap'); setError('') }}>Tap on the map</button>
        <button type="button" className={how === 'type' ? 'is-on' : ''} aria-pressed={how === 'type'} onClick={() => { setHow('type'); setError('') }}>Type lat / long</button>
      </div>
      {how === 'tap' ? (
        <p className="mine__tip">{pin ? <><b>{fmtLat(pin.lat)}, {fmtLon(pin.lon)}</b><br />Tap again or drag the pin to move it.</> : 'Tap the place on the map. Zoom in first to be exact.'}</p>
      ) : (
        <>
          <div className="mine__two">
            <label>Latitude<input value={lat} onChange={(e) => onLat(e.target.value)} placeholder="28.6139" aria-invalid={Boolean(badLat)} autoComplete="off" /></label>
            <label>Longitude<input value={lon} onChange={(e) => type(lat, e.target.value)} placeholder="77.2090" aria-invalid={Boolean(badLon)} autoComplete="off" /></label>
          </div>
          {badLat || badLon ? <p className="mine__error">{badLat ? 'Latitude goes from 90 S to 90 N.' : 'Longitude goes from 180 W to 180 E.'} Write it like 28.6139 or 28°36′N.</p>
            : turned ? <p className="mine__tip">For a place in India, latitude is the smaller number. <button type="button" className="mine__link" onClick={() => type(lon, lat)}>Swap the two</button></p>
              : <p className="mine__tip">28.6139 or 28°36′50″N, both work. You can also paste the two together.</p>}
        </>
      )}
      {(pin || how === 'type') && (
        <>
          <label className="mine__field">Name<input value={name} maxLength={NAME_MAX} onChange={(e) => { setName(e.target.value); setError('') }} placeholder="Name of the place"
            enterKeyHint="next" autoComplete="off" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); about.current?.focus() } }} /></label>
          {alike.length > 0 && (
            <div className="mine__alike" role="status">
              <b>Already on the map</b>
              <p>Is it one of these? Then add your description there.</p>
              {alike.map((x) => (
                <button type="button" key={x.mine?.id || `${x.row.layer}${x.row.props.id || x.row.props.name}`} onClick={() => { writeDraft(null); onUse(x, text) }}>
                  <i style={{ background: x.mine ? MINE_COLOR : x.row.color }} />
                  <span>{x.mine?.name || x.row.props.name}<small>{[x.row?.layerLabel, x.note].filter(Boolean).join(' · ')}</small></span>
                </button>
              ))}
            </div>
          )}
          <label className="mine__field">Description<textarea ref={about} value={text} maxLength={TEXT_MAX} rows={3} onChange={(e) => setText(e.target.value)} placeholder="Why is it important? Write what you want to remember." /></label>
          <SavedWhere />
          <div className="mine__foot">
            {error && <p className="mine__error" role="alert">{error}</p>}
            <button className="btn btn--primary mine__save">{edit ? 'Save changes' : 'Save place'}</button>
          </div>
        </>
      )}
    </form>
  )
}

// On a place the user added: what they wrote, and changing or deleting it
export function MyPlace({ place, onEdit, onDeleted }) {
  const [sure, setSure] = useState(false)
  return (
    <>
      <span className="info__kind" style={{ color: MINE_COLOR }}>Your place</span>
      <h2>{place.name}</h2>
      {place.text && <p className="mine__text">{place.text}</p>}
      <dl>
        <div><dt>Latitude</dt><dd>{fmtLat(place.lat)}</dd></div>
        <div><dt>Longitude</dt><dd>{fmtLon(place.lon)}</dd></div>
      </dl>
      {sure ? (
        <div className="mine__row"><span>Delete this place?</span>
          <button type="button" className="btn mine__del" onClick={() => { removeMine(place.id); onDeleted() }}>Delete</button>
          <button type="button" className="btn" onClick={() => setSure(false)}>Keep</button>
        </div>
      ) : (
        <div className="mine__row">
          <button type="button" className="btn" onClick={onEdit}>{place.text ? 'Edit' : 'Add a description'}</button>
          <button type="button" className="btn" onClick={() => setSure(true)}>Delete</button>
        </div>
      )}
    </>
  )
}

// On any other place's card: the user's own description, below the map's
export function MyNote({ region, layer, p, notes, draft }) {
  const saved = notes.find((n) => n.id === noteId(region, layer, p))?.text || ''
  const [text, setText] = useState(draft ? [saved, draft].filter(Boolean).join('\n\n') : saved)
  const [open, setOpen] = useState(Boolean(draft))
  const box = useRef(null)
  useEffect(() => { if (open) { box.current?.scrollIntoView({ block: 'nearest' }); box.current?.focus({ preventScroll: true }) } }, [open])
  if (open) {
    return (
      <form className="mine__note" onSubmit={(e) => { e.preventDefault(); saveNote(region, layer, p, text); setOpen(false) }}>
        <label className="mine__field">Your description<textarea ref={box} value={text} maxLength={TEXT_MAX} rows={4} onChange={(e) => setText(e.target.value)} placeholder={`What do you want to remember about ${p.name}?`} /></label>
        <SavedWhere />
        <div className="mine__row mine__foot">
          <button className="btn btn--primary">Save</button>
          <button type="button" className="btn" onClick={() => { setText(saved); setOpen(false) }}>Cancel</button>
        </div>
      </form>
    )
  }
  if (!saved) return <button type="button" className="mine__addnote" onClick={() => { setText(''); setOpen(true) }}>+ Add your own description</button>
  return (
    <div className="mine__note">
      <b>Your description</b>
      <p className="mine__text">{saved}</p>
      <button type="button" className="mine__link" onClick={() => { setText(saved); setOpen(true) }}>Edit</button>
    </div>
  )
}

// In the side panel: everything the user has added, and a switch for the pins
export function MyPlacesList({ places, notes, shown, setShown, onAdd, onPlace, onNote }) {
  return (
    <section className="layer-group">
      <div className="layer-group__head">
        <h3>My places</h3>
        {places.length > 0 && <input type="checkbox" className="group-switch" checked={shown} onChange={(e) => setShown(e.target.checked)} aria-label="Show my places on the map" />}
      </div>
      <button type="button" className="mine__new" onClick={onAdd}><PinIcon plus /> Add your own place</button>
      {places.map((p) => <button type="button" key={p.id} className="result" onClick={() => onPlace(p)}><span className="dot" style={{ background: MINE_COLOR }} /><span className="result__name">{p.name}</span></button>)}
      {notes.map((n) => <button type="button" key={n.id} className="result" onClick={() => onNote(n)}><span className="dot mine__dot" /><span className="result__name">{n.name}</span><span className="result__meta">Your description</span></button>)}
    </section>
  )
}

// the user's pins as one map layer, above everything else
export function drawMine(map, places, shown, light) {
  if (!map.hasImage('mine-pin')) {
    const c = document.createElement('canvas')
    c.width = 44; c.height = 56
    const x = c.getContext('2d')
    x.fillStyle = MINE_COLOR; x.strokeStyle = '#fff'; x.lineWidth = 4; x.lineJoin = 'round'
    x.beginPath(); x.arc(22, 21, 17, Math.PI * 0.85, Math.PI * 0.15); x.quadraticCurveTo(33, 39, 22, 53); x.quadraticCurveTo(11, 39, 22 - 17 * Math.cos(Math.PI * 0.15), 21 + 17 * Math.sin(Math.PI * 0.15)); x.closePath(); x.stroke(); x.fill()
    x.fillStyle = '#fff'; x.beginPath(); x.arc(22, 21, 6, 0, Math.PI * 2); x.fill()
    map.addImage('mine-pin', x.getImageData(0, 0, 44, 56), { pixelRatio: 2 })
  }
  const data = { type: 'FeatureCollection', features: places.map((p) => ({ type: 'Feature', properties: { id: p.id, name: p.name }, geometry: { type: 'Point', coordinates: [p.lon, p.lat] } })) }
  if (map.getSource('mine')) map.getSource('mine').setData(data)
  else {
    map.addSource('mine', { type: 'geojson', data })
    map.addLayer({ id: 'mine-pin', type: 'symbol', source: 'mine',
      layout: { 'icon-image': 'mine-pin', 'icon-anchor': 'bottom', 'icon-allow-overlap': true, 'icon-ignore-placement': true,
        'text-field': ['get', 'name'], 'text-font': ['Inter SemiBold'], 'text-size': 12, 'text-anchor': 'top', 'text-offset': [0, 0.3], 'text-max-width': 9, 'text-optional': true },
      paint: { 'text-color': light ? '#9f1239' : '#fecdd3', 'text-halo-color': light ? '#fff' : '#07090d', 'text-halo-width': 1.6 } })
  }
  map.setLayoutProperty('mine-pin', 'visibility', shown ? 'visible' : 'none')
  map.moveLayer('mine-pin')
}
