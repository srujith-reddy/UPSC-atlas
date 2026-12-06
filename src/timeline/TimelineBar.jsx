import { useEffect, useMemo, useRef, useState } from 'react'
import { fmtYear, ticks, uToYear, yearToU } from './scale.js'
import { LANES, LINK_TYPES, partAt, BY_ID, TRACK_BY_ID } from './data/index.js'

const LABEL_W = 112
const ROW_H = 34
const BAR_H = 27
const EXT_ROW = 19 // slim rows for powers outside India
const EXT_BAR = 15
const rowH = (laneId) => (laneId === 'abroad' ? EXT_ROW : ROW_H)
const barH = (t) => (t.ext ? EXT_BAR : BAR_H)
const LANE_PAD = 6
const AXIS_H = 22
const TYPE = Object.fromEntries(LINK_TYPES.map((t) => [t.id, t]))

// greedy packing: rows of one lane that overlap in time go to separate sub-rows
function pack(tracks) {
  const ends = []
  const placed = []
  for (const t of [...tracks].sort((a, b) => a.start - b.start)) {
    const u0 = yearToU(t.start), u1 = yearToU(t.end)
    let r = ends.findIndex((end) => end <= u0 - 0.002)
    if (r === -1) { r = ends.length; ends.push(u1) } else ends[r] = u1
    placed.push({ t, row: r, u0, u1 })
  }
  return { rows: Math.max(ends.length, 1), placed }
}

const textW = (s, px = 10.5) => s.length * px * 0.56 + 10

export default function TimelineBar({ tracks, links, selected, onSelect, view, setView }) {
  const wrap = useRef(null)
  const body = useRef(null)
  const [width, setWidth] = useState(1000)
  const [tip, setTip] = useState(null)
  const [cursor, setCursor] = useState(null)
  const [types, setTypes] = useState(() => new Set(LINK_TYPES.map((t) => t.id)))
  const [showLinks, setShowLinks] = useState(true)

  useEffect(() => {
    const ro = new ResizeObserver(([en]) => setWidth(Math.max(320, en.contentRect.width - LABEL_W)))
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])

  const [v0, v1] = view
  const x = (u) => ((u - v0) / (v1 - v0)) * width
  const xy = (y) => x(yearToU(y))

  // layout: lanes → sub-rows → y of every track
  const layout = useMemo(() => {
    let y = 4
    const lanes = LANES.map((l) => {
      const p = pack(tracks.filter((t) => t.lane === l.id))
      const top = y
      const rh = rowH(l.id)
      y += p.rows * rh + LANE_PAD * 2
      return { ...l, ...p, top, rh }
    })
    const rowY = {}
    for (const l of lanes) for (const { t, row } of l.placed) rowY[t.id] = l.top + LANE_PAD + row * l.rh
    return { lanes, rowY, height: y + 4 }
  }, [tracks])

  // wheel = zoom around the pointer (vertical scroll with shift), drag = pan
  const drag = useRef(null)
  useEffect(() => {
    const el = body.current
    const h = (e) => {
      if (e.shiftKey) return
      e.preventDefault()
      const r = el.getBoundingClientRect()
      const px = Math.min(Math.max(e.clientX - r.left - LABEL_W, 0), width)
      const [a, b] = view
      const at = a + (px / width) * (b - a)
      const k = Math.exp((e.deltaY || e.deltaX) * 0.0015)
      const span = Math.min(1, Math.max(0.006, (b - a) * k))
      const n0 = Math.min(Math.max(at - (px / width) * span, 0), 1 - span)
      setView([n0, n0 + span])
    }
    el.addEventListener('wheel', h, { passive: false })
    return () => el.removeEventListener('wheel', h)
  }, [view, width, setView])
  const onDown = (e) => { if (e.button === 0) drag.current = { x: e.clientX, v: view, moved: false } }
  const onMove = (e) => {
    const r = body.current.getBoundingClientRect()
    const px = e.clientX - r.left - LABEL_W
    setCursor(px >= 0 && px <= width ? px : null)
    if (tip) setTip((t) => t && { ...t, x: e.clientX - wrap.current.getBoundingClientRect().left, y: e.clientY - wrap.current.getBoundingClientRect().top })
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    if (Math.abs(dx) > 3) drag.current.moved = true
    const [a, b] = drag.current.v
    const n0 = Math.min(Math.max(a + (-dx / width) * (b - a), 0), 1 - (b - a))
    setView([n0, n0 + (b - a)])
  }
  const onUp = () => { setTimeout(() => { drag.current = null }, 0) }
  const click = (fn) => () => { if (!drag.current?.moved) fn() }
  const showTip = (e, content) => {
    const r = wrap.current.getBoundingClientRect()
    setTip({ x: e.clientX - r.left, y: e.clientY - r.top, content })
  }

  const tk = ticks(v0, v1, width)
  const { lanes, rowY, height } = layout
  const selEntry = selected?.entry
  const cursorYear = cursor !== null ? uToYear(v0 + (cursor / width) * (v1 - v0)) : null

  // contemporaries at the cursor year
  const contemporaries = useMemo(() => {
    if (cursorYear === null) return []
    const out = []
    for (const l of LANES) for (const t of tracks) {
      if (t.lane !== l.id || cursorYear < t.start || cursorYear > t.end) continue
      const k = t.kings?.find(([, a, b]) => cursorYear >= a && cursorYear <= b)
      out.push({ id: t.id, dyn: t.short || t.name, king: k?.[0], color: t.color })
    }
    return out
  }, [cursorYear, tracks])

  const visLinks = showLinks ? links.filter((l) => types.has(l.type) && rowY[l.from] !== undefined && rowY[l.to] !== undefined) : []
  const toggleType = (id) => setTypes((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })

  return (
    <div className="tl" ref={wrap}>
      <div className="tl__bar">
        <div className="tl__zoom">
          <button onClick={() => setView([0, 1])}>All</button>
          {[['Harappan–Vedic', -2800, -500], ['Mauryas–Guptas', -400, 600], ['Early medieval', 550, 1220], ['Sultanate', 1180, 1530], ['Mughals', 1500, 1860]].map(([n, a, b]) => (
            <button key={n} onClick={() => setView([yearToU(a), yearToU(b)])}>{n}</button>
          ))}
        </div>
        <div className="tl__types">
          <button className={`tl__chip ${showLinks ? 'is-on' : ''}`} onClick={() => setShowLinks((s) => !s)}>Arrows {showLinks ? 'on' : 'off'}</button>
          {showLinks && LINK_TYPES.map((t) => (
            <button key={t.id} className={`tl__chip ${types.has(t.id) ? 'is-on' : ''}`} style={{ '--c': t.color }} onClick={() => toggleType(t.id)} title={`Show ${t.label.toLowerCase()} arrows`}>
              <i>{t.icon}</i>{t.label}
            </button>
          ))}
        </div>
      </div>

      <svg width={width + LABEL_W} height={AXIS_H} className="tl__axis">
        <g transform={`translate(${LABEL_W},0)`}>
          {tk.map((t) => (
            <text key={t} x={xy(t)} y={14} className="tl__tick">{t === 0 ? '0' : fmtYear(t, { short: true }).replace(' BCE', ' BC')}</text>
          ))}
          {cursorYear !== null && <g transform={`translate(${cursor},0)`}><rect x={-30} y={1} width={60} height={18} rx={4} className="tl__cursorlbl" /><text y={14} className="tl__cursortxt">{fmtYear(cursorYear, { short: true }).replace(' BCE', ' BC')}</text></g>}
        </g>
      </svg>

      <div className="tl__body" ref={body} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={() => { onUp(); setCursor(null); setTip(null) }}>
        <svg width={width + LABEL_W} height={height} className="tl__svg">
          <defs>
            {LINK_TYPES.map((t) => (
              <marker key={t.id} id={`ah-${t.id}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill={t.color} />
              </marker>
            ))}
          </defs>
          {lanes.map((l, li) => (
            <rect key={l.id} x={0} y={l.top} width={width + LABEL_W} height={l.rows * l.rh + LANE_PAD * 2} className={`tl__lane ${li % 2 ? 'is-odd' : ''}`} />
          ))}
          <g transform={`translate(${LABEL_W},0)`}>
            {tk.map((t) => <line key={t} x1={xy(t)} x2={xy(t)} y1={0} y2={height} className="tl__grid" />)}

            {/* dynasty rows with their kings */}
            {lanes.map((l) => l.placed.map(({ t, u0, u1 }) => {
              const a = x(u0), b = x(u1)
              if (b < -40 || a > width + 40) return null
              const y = rowY[t.id]
              const w = Math.max(b - a, 4)
              const on = !t.ext && selEntry === t.entry
              const dim = selEntry && !on && !t.ext
              const clipId = `tc-${t.id}`
              const bh = barH(t)
              const vis0 = Math.max(a, 0), vis1 = Math.min(a + w, width)
              const name = t.short || t.name
              return (
                <g key={t.id} className={`tl__track ${on ? 'is-on' : ''} ${dim ? 'is-dim' : ''} ${t.ext ? 'is-ext' : ''}`} style={{ '--c': t.color }}>
                  <clipPath id={clipId}><rect x={a} y={y} width={w} height={bh} rx={5} /></clipPath>
                  <rect x={a} y={y} width={w} height={bh} rx={5} className="tl__trackbg"
                    onClick={t.ext ? undefined : click(() => onSelect(t.entry, t.part || null))}
                    onMouseEnter={(e) => showTip(e, { title: t.name, sub: `${fmtYear(t.start)} – ${fmtYear(t.end)}${t.ext ? ' · outside India' : ''}` })}
                    onMouseLeave={() => setTip(null)} />
                  <g clipPath={`url(#${clipId})`} pointerEvents="none">
                    <text x={vis0 + 5} y={y + (t.ext ? 10.5 : 10)} className="tl__dyn">{vis1 - vis0 > 30 ? name : ''}</text>
                  </g>
                  {(t.kings || []).map(([kn, ka, kb], ki) => {
                    const ka_ = xy(ka), kb_ = xy(Math.max(kb, ka + 0.5))
                    if (kb_ < -10 || ka_ > width + 10) return null
                    const kw = Math.max(kb_ - ka_, 1.5)
                    const kOn = on && selected?.part && (t.part ? selected.part === t.part : partAt(BY_ID[t.entry], (ka + kb) / 2) === selected.part)
                    const sx = Math.max(ka_, 0), ex = Math.min(ka_ + kw, width)
                    return (
                      <g key={ki} clipPath={`url(#${clipId})`}>
                        <rect x={ka_} y={y + 13} width={kw} height={BAR_H - 14} className={`tl__king ${ki % 2 ? 'is-alt' : ''} ${kOn ? 'is-on' : ''}`}
                          onClick={t.ext ? undefined : click(() => onSelect(t.entry, t.part || partAt(BY_ID[t.entry], (ka + kb) / 2) || null))}
                          onMouseEnter={(e) => showTip(e, { title: kn, sub: `${t.name} · ${fmtYear(ka)}${kb !== ka ? ` – ${fmtYear(kb)}` : ''}` })}
                          onMouseLeave={() => setTip(null)} />
                        {ex - sx > textW(kn, 9.5) && <text x={sx + 4} y={y + 23.5} className="tl__kinglbl" pointerEvents="none">{kn}</text>}
                      </g>
                    )
                  })}
                </g>
              )
            }))}

            {/* interaction arrows */}
            {visLinks.map((l, i) => {
              const lx = xy(l.y)
              if (lx < -20 || lx > width + 20) return null
              const hf = barH(TRACK_BY_ID[l.from]) / 2, ht = barH(TRACK_BY_ID[l.to]) / 2
              const ya = rowY[l.from] + hf, yb = rowY[l.to] + ht
              const down = yb > ya
              const y1 = ya + (down ? hf : -hf), y2 = yb + (down ? -ht - 1 : ht + 1)
              const bow = (i % 2 ? 1 : -1) * Math.min(46, 12 + Math.abs(y2 - y1) * 0.18)
              const d = Math.abs(y2 - y1) < 2
                ? `M${lx - 14},${y1} C${lx - 6},${y1 - 18} ${lx + 6},${y1 - 18} ${lx + 14},${y1}`
                : `M${lx},${y1} C${lx + bow},${y1 + (y2 - y1) * 0.3} ${lx + bow},${y1 + (y2 - y1) * 0.7} ${lx},${y2}`
              const T = TYPE[l.type]
              const rel = !selEntry || [l.from, l.to].some((id) => tracks.find((t) => t.id === id)?.entry === selEntry)
              const mid = { x: lx + bow * 0.75, y: (y1 + y2) / 2 }
              const target = tracks.find((t) => t.id === l.to)
              const source = tracks.find((t) => t.id === l.from)
              const go = (target && !target.ext ? target : source)
              return (
                <g key={i} className={`tl__link tl__link--${l.type} ${rel ? '' : 'is-faint'}`} style={{ '--c': T.color }}
                  onMouseEnter={(e) => showTip(e, { title: `${T.icon} ${T.label} · ${fmtYear(l.y)}`, sub: l.label, link: true })}
                  onMouseLeave={() => setTip(null)}
                  onClick={click(() => go && !go.ext && onSelect(go.entry, go.part || partAt(BY_ID[go.entry], l.y) || null))}>
                  <path d={d} className="tl__linkhit" />
                  <path d={d} className="tl__linkpath" markerEnd={`url(#ah-${l.type})`} />
                  {rel && <circle r={2.6} className="tl__linkdot"><animateMotion dur={`${1.6 + (i % 5) * 0.25}s`} repeatCount="indefinite" path={d} /></circle>}
                  <g transform={`translate(${mid.x},${mid.y})`} className="tl__linkicon"><circle r={7.5} /><text y={3.4}>{T.icon}</text></g>
                </g>
              )
            })}

            {cursor !== null && <line x1={cursor} x2={cursor} y1={0} y2={height} className="tl__cursor" />}
          </g>
          {lanes.map((l) => (
            <g key={l.id} transform={`translate(0,${l.top})`}>
              <rect width={LABEL_W - 4} height={l.rows * l.rh + LANE_PAD * 2} className="tl__lanelblbg" />
              <text x={10} y={LANE_PAD + 15} className="tl__lanelbl">{l.label}</text>
            </g>
          ))}
        </svg>
      </div>

      <div className="tl__now">
        {cursorYear !== null && contemporaries.length > 0 ? (
          <>
            <b>{fmtYear(cursorYear)}</b>
            {contemporaries.map((c) => (
              <span key={c.id}><i style={{ background: c.color }} />{c.dyn}{c.king ? `: ${c.king}` : ''}</span>
            ))}
          </>
        ) : <span className="tl__hint">Hover the timeline to see who ruled at the same time · scroll to zoom · drag to pan · shift+scroll to move down · click a bar, king or arrow to open it</span>}
      </div>

      {tip && (
        <div className={`tl__tip ${tip.content.link ? 'is-link' : ''}`} style={{ left: Math.min(tip.x + 14, width + LABEL_W - 300), top: tip.y + 18 }}>
          <b>{tip.content.title}</b>
          <span>{tip.content.sub}</span>
        </div>
      )}
    </div>
  )
}
