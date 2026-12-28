// A map beside the exhibit: drag and zoom, press a place to read about it, or walk a journey stop by stop.
import { useEffect, useMemo, useRef, useState } from 'react'
import { LAND, INDIA, BIG_RIVERS, RIVERS } from './basemap.js'

const INKS = ['#fbbf24', '#34d399', '#a5b4fc', '#fb7185']
const NAMES = [['Ganga', 81.9, 25.4], ['Indus', 68.85, 27.75], ['Narmada', 77.72, 22.76], ['Godavari', 77.3, 19.1], ['Krishna', 79.6, 16.7], ['Kaveri', 77.9, 11.3], ['Brahmaputra', 91.7, 26.17], ['Yamuna', 78.0, 27.15]]
const X = (lon) => lon * 9.2, Y = (lat) => -lat * 10
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
function Shape({ g, r }) { // every group has its own shape as well as its own colour
  if (g === 1) return <rect x={-r * 0.9} y={-r * 0.9} width={r * 1.8} height={r * 1.8} rx="1.5" />
  if (g === 2) return <path d={`M0 ${-r * 1.25}L${r * 1.15} ${r * 0.85}H${-r * 1.15}Z`} />
  if (g === 3) return <path d={`M0 ${-r * 1.3}L${r * 1.3} 0L0 ${r * 1.3}L${-r * 1.3} 0Z`} />
  return <circle r={r} />
}

export default function MuseumMap({ map, onClose }) {
  const box = useRef(null), close = useRef(null), drag = useRef(null), pen = useRef(null)
  const [size, setSize] = useState(null)
  const [view, setView] = useState(null)
  const [off, setOff] = useState([])     // groups that are switched off
  const [sel, setSel] = useState(null)
  const [step, setStep] = useState(0)
  const road = map.journey
  const points = useMemo(() => road ? road.filter((s, i) => road.findIndex((t) => t[0] === s[0]) === i) : map.points, [map, road])

  const fit = (s) => {
    const all = [...points, ...(map.routes || []).flatMap((r) => r[1])], xs = all.map((q) => X(q[1])), ys = all.map((q) => Y(q[2]))
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
    const k = Math.min((s.w - Math.min(190, s.w * 0.36)) / Math.max(x1 - x0, 22), (s.h - 120) / Math.max(y1 - y0, 14))
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, k }
  }
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => { const s = { w: e.contentRect.width, h: e.contentRect.height }; if (s.w && s.h) { setSize(s); setView(fit(s)) } })
    ro.observe(box.current); close.current?.focus({ preventScroll: true })
    return () => ro.disconnect()
  }, [map]) // eslint-disable-line react-hooks/exhaustive-deps
  const zoom = (f, px, py) => setView((v) => { // keeps the place under the pointer still
    const k = clamp(v.k * f, 0.8, 240), ox = (px ?? size.w / 2) - size.w / 2, oy = (py ?? size.h / 2) - size.h / 2
    return { x: v.x + ox / v.k - ox / k, y: v.y + oy / v.k - oy / k, k }
  })
  useEffect(() => { // the page itself must not scroll while the wheel zooms the map
    const el = box.current, w = (e) => { e.preventDefault(); const r = el.getBoundingClientRect(); zoom(Math.exp(-clamp(e.deltaY, -120, 120) * 0.0022), e.clientX - r.left, e.clientY - r.top) }
    el.addEventListener('wheel', w, { passive: false }); return () => el.removeEventListener('wheel', w)
  })
  useEffect(() => { // the line to the new stop is drawn, not switched on
    const l = pen.current
    if (!l || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const n = l.getTotalLength(); l.animate([{ strokeDasharray: `${n} ${n}`, strokeDashoffset: n }, { strokeDasharray: `${n} ${n}`, strokeDashoffset: 0 }], { duration: 900, easing: 'ease-in-out' })
  }, [step])

  const at = (lon, lat) => [(X(lon) - view.x) * view.k + size.w / 2, (Y(lat) - view.y) * view.k + size.h / 2]
  const arc = (a, b, n = 0) => { const [x1, y1] = at(a[1], a[2]), [x2, y2] = at(b[1], b[2]), s = 0.14 + (n % 3) * 0.06; return `M${x1} ${y1}Q${(x1 + x2) / 2 - (y2 - y1) * s} ${(y1 + y2) / 2 + (x2 - x1) * s} ${x2} ${y2}` }
  const chosen = road ? points.findIndex((q) => q[0] === road[step][0]) : sel
  const shown = points.map((q, i) => ({ q, i })).filter(({ q }) => !off.includes(q[4] || 0))

  // a name is written only where it touches no other name or mark; zooming in makes room for the rest
  let names = [], rivers = []
  if (view) {
    const taken = shown.map(({ q }) => { const [x, y] = at(q[1], q[2]); return [x - 8, y - 8, x + 8, y + 8] })
    const free = (b) => b[0] > 4 && b[2] < size.w - 4 && b[1] > 4 && b[3] < size.h - 4 && taken.every((t) => b[2] < t[0] || b[0] > t[2] || b[3] < t[1] || b[1] > t[3])
    const order = [...shown].sort((a, b) => (b.i === chosen) - (a.i === chosen))
    for (const { q, i } of order) {
      const [x, y] = at(q[1], q[2]), w = q[0].length * 7.7 + 6, h = 19
      if (x < 0 || y < 0 || x > size.w || y > size.h) continue
      const spot = [[x + 11, y - h / 2], [x - 11 - w, y - h / 2], [x - w / 2, y - 11 - h], [x - w / 2, y + 11], [x + 9, y - 9 - h], [x + 9, y + 8], [x - 9 - w, y - 9 - h], [x - 9 - w, y + 8]].find(([a, b]) => free([a, b, a + w, b + h]))
        || (i === chosen ? [clamp(x + 11, 4, size.w - w - 4), y - h / 2] : null)
      if (spot) { taken.push([spot[0], spot[1], spot[0] + w, spot[1] + h]); names.push({ i, t: q[0], x: spot[0] + 3, y: spot[1] + 14.5 }) }
    }
    if (view.k > 1.6) for (const [t, lon, lat] of NAMES) { const [x, y] = at(lon, lat), w = t.length * 6.6; if (free([x - w / 2, y - 16, x + w / 2, y + 2])) { taken.push([x - w / 2, y - 16, x + w / 2, y + 2]); rivers.push({ t, x, y: y - 4 }) } }
  }
  const down = (e) => { drag.current = { x: e.clientX, y: e.clientY, v: view }; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e) => { const d = drag.current; if (d) setView({ ...d.v, x: d.v.x - (e.clientX - d.x) / d.v.k, y: d.v.y - (e.clientY - d.y) / d.v.k }) }
  const tf = view && `matrix(${view.k} 0 0 ${view.k} ${size.w / 2 - view.x * view.k} ${size.h / 2 - view.y * view.k})`
  const card = road ? road[step] : sel !== null ? points[sel] : null
  const toStop = (i) => setStep(clamp(i, 0, road.length - 1))

  return (
    <section className="mu-map" role="dialog" aria-label={map.title} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } else if (road && e.key === 'ArrowRight') toStop(step + 1); else if (road && e.key === 'ArrowLeft') toStop(step - 1) }}>
      <header>
        <h2>{map.title}</h2>
        <button ref={close} type="button" onClick={onClose}>Close map</button>
      </header>
      {map.groups && <div className="mu-key">{map.groups.map((g, i) => <button key={g} type="button" aria-pressed={!off.includes(i)} onClick={() => { setOff((v) => v.includes(i) ? v.filter((k) => k !== i) : [...v, i]); setSel(null) }}><svg width="16" height="16" viewBox="-8 -8 16 16" fill={INKS[i]} aria-hidden><Shape g={i} r={5} /></svg>{g}</button>)}</div>}
      <div className="mu-land" ref={box}>
        {view && <svg width={size.w} height={size.h} onPointerDown={down} onPointerMove={move} onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}>
          <g transform={tf}>
            <path className="is-land" d={LAND} /><path className="is-india" d={INDIA} />
            <path className="is-river" d={BIG_RIVERS} />{view.k > 5 && <path className="is-river is-thin" d={RIVERS} />}
          </g>
          {rivers.map((r) => <text key={r.t} className="is-rivername" x={r.x} y={r.y}>{r.t}</text>)}
          {(map.routes || []).filter((r) => !off.includes(r[0])).map(([g, l], i) => <path key={i} className="is-road" stroke={INKS[g]} d={l.slice(1).map((b, j) => arc(l[j], b)).join('')} />)}
          {road && road.slice(1, step + 1).map((b, i) => <path key={i} ref={i === step - 1 ? pen : null} className={`is-road${i === step - 1 ? ' is-now' : ''}`} stroke={INKS[0]} d={arc(road[i], b, i)} />)}
          {shown.map(({ q, i }) => { const [x, y] = at(q[1], q[2]), g = q[4] || 0, been = !road || road.slice(0, step + 1).some((s) => s[0] === q[0]); return (
            <g key={q[0] + i} className={`is-place${i === chosen ? ' is-sel' : ''}${been ? '' : ' is-dim'}`} transform={`translate(${x} ${y})`} fill={INKS[g]} role="button" tabIndex={0} aria-label={`${q[0]}: ${q[3]}`}
              onPointerDown={(e) => e.stopPropagation()} onClick={() => road ? toStop(road.findIndex((s) => s[0] === q[0])) : setSel(i)} onKeyDown={(e) => { if (e.key === 'Enter') road ? toStop(road.findIndex((s) => s[0] === q[0])) : setSel(i) }}>
              <circle r="16" fill="transparent" stroke="none" />{i === chosen && <circle r="11" className="is-ring" />}<Shape g={g} r={i === chosen ? 7 : 5.5} />
              {map.numbered && <text className="is-num" y="4">{i + 1}</text>}
            </g>) })}
          {names.map((l) => <text key={l.i} className={`is-name${l.i === chosen ? ' is-sel' : ''}`} x={l.x} y={l.y}>{l.t}</text>)}
        </svg>}
        <div className="mu-zoom"><button type="button" aria-label="Zoom in" onClick={() => zoom(1.6)}>+</button><button type="button" aria-label="Zoom out" onClick={() => zoom(1 / 1.6)}>−</button><button type="button" aria-label="Show the whole map" onClick={() => setView(fit(size))}>All</button></div>
      </div>
      <footer aria-live="polite">
        {road && <div className="mu-steps"><button type="button" disabled={!step} onClick={() => toStop(step - 1)}>Back</button><button type="button" className="mu-next" disabled={step === road.length - 1} onClick={() => toStop(step + 1)}>Next stop</button></div>}
        <div>{card ? <><b>{road ? `${step + 1} of ${road.length}. ` : ''}{card[0]}</b><p>{card[3]}</p></> : <p>{map.note || 'Press a place to read about it. Zoom in to see more names.'}</p>}
          {road && map.note && <p className="mu-small">{map.note}</p>}</div>
      </footer>
    </section>
  )
}
