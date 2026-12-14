import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CONVENTIONS, CONVENTION_GROUPS, ERAS, EVENTS, LANES } from '../data/climate-conventions.js'

// Environment & climate conventions: a vertical timeline (left) and the same events as a flowchart by track (right).
// Every line in the flowchart is a "led to" link with its reason; clicking any event or line opens the details.

const BYID = new Map(EVENTS.map((e) => [e.id, e]))
const LANE = new Map(LANES.map((l) => [l.id, l]))
const CHILDREN = new Map(EVENTS.map((e) => [e.id, []]))
for (const e of EVENTS) for (const [p, why] of e.from) CHILDREN.get(p).push([e.id, why])

// chronological, and inside a year every event comes after the events it grew out of
const ORDER = (() => {
  const byYear = new Map()
  EVENTS.forEach((e) => { if (!byYear.has(e.year)) byYear.set(e.year, []); byYear.get(e.year).push(e) })
  const out = []
  for (const y of [...byYear.keys()].sort((a, b) => a - b)) {
    const list = byYear.get(y), ids = new Set(list.map((e) => e.id)), done = new Set()
    const visit = (e) => {
      if (done.has(e.id)) return
      done.add(e.id)
      for (const [p] of e.from) if (ids.has(p)) visit(BYID.get(p))
      out.push(e)
    }
    list.forEach(visit)
  }
  return out
})()
const eraOf = (year) => ERAS.reduce((cur, era, i) => (year >= era.from ? i : cur), 0)
const LINKS = EVENTS.reduce((n, e) => n + e.from.length, 0)

function chainOf(id) {
  const set = new Set([id])
  const up = (x) => BYID.get(x).from.forEach(([p]) => { if (!set.has(p)) { set.add(p); up(p) } })
  const down = (x) => CHILDREN.get(x).forEach(([c]) => { if (!set.has(c)) { set.add(c); down(c) } })
  up(id); down(id)
  return set
}

const ERA_ROW = 70
const FOLDED = 40 // width of a hidden track's column
// Box size. Tracks never get narrower than minLane; past that the chart scrolls sideways. Boxes carry their year
// above the box and grow taller to fit the whole title.
const SIZES = {
  compact: { row: 62, top: 19, h: 44, bottom: 9, minLane: 80, gap: 22, yearOut: true, fit: true },
}
// How tall a compact box must be to show its whole title at this width (same font as .env-node: 500 11px/1.2).
let measureCtx = null
function titleHeight(title, width) {
  if (typeof document === 'undefined') return 0
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d')
  const fam = getComputedStyle(document.documentElement).getPropertyValue('--sans').trim() || 'sans-serif'
  measureCtx.font = `500 11px ${fam}`
  const room = width - 20 // padding 8 + 8, borders 3 + 1
  let lines = 1; let line = ''
  for (const w of title.split(/\s+/)) {
    const next = line ? `${line} ${w}` : w
    if (line && measureCtx.measureText(next).width > room) { lines++; line = w } else line = next
  }
  return Math.ceil(lines * 13.2 + 10)
}

// a remembered choice from the top bar (arrows on/off)
function useStored(key, initial, allowed) {
  const [v, setV] = useState(() => {
    const got = localStorage.getItem(key)
    return allowed.includes(got) ? got : initial
  })
  useEffect(() => { localStorage.setItem(key, v) }, [key, v])
  return [v, setV]
}
// the timeline column narrows on smaller screens to leave room for the flowchart
const tlWidth = (w) => (w >= 1400 ? 300 : w >= 1100 ? 240 : w > 900 ? 200 : 132)
function useTimelineWidth() {
  const [w, setW] = useState(() => tlWidth(window.innerWidth))
  useEffect(() => {
    const on = () => setW(tlWidth(window.innerWidth))
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return w
}

export default function EnvTimeline() {
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'list' ? 'list' : 'flow'
  const sel = BYID.has(params.get('e')) ? params.get('e') : null
  const via = params.get('via')
  const set = (patch, replace = true) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) (v == null || v === '' ? next.delete(k) : next.set(k, v))
    setParams(next, { replace })
  }
  const select = (id, viaId = null) => set({ e: id, via: viaId, view: null })
  const size = 'compact'
  const [arrows, setArrows] = useStored('env-arrows', 'on', ['on', 'off'])

  return (
    <div className="env">
      <header className="env-bar">
        <div className="env-bar__title">
          <h1>Environment &amp; Climate Conventions</h1>
          <p>1945 to COP31 · {EVENTS.length} events · {LINKS} links, each with its reason · {CONVENTIONS.length} conventions</p>
        </div>
        <div className="env-tabs" role="tablist">
          <button role="tab" aria-selected={view === 'flow'} className={view === 'flow' ? 'is-on' : ''} onClick={() => set({ view: null })}>Timeline &amp; flowchart</button>
          <button role="tab" aria-selected={view === 'list'} className={view === 'list' ? 'is-on' : ''} onClick={() => set({ view: 'list' })}>All conventions</button>
        </div>
        {view === 'flow' && (<>
          <div className="env-tabs env-tabs--opt" role="group" aria-label="Arrows">
            <button className={arrows === 'on' ? 'is-on' : ''} aria-pressed={arrows === 'on'} onClick={() => setArrows('on')}>Show arrows</button>
            <button className={arrows === 'off' ? 'is-on' : ''} aria-pressed={arrows === 'off'} onClick={() => setArrows('off')}>No arrows</button>
          </div>
        </>)}
      </header>
      {view === 'flow'
        ? <Flow sel={sel} via={via} select={select} close={() => set({ e: null, via: null })} size={size} arrows={arrows === 'on'} />
        : <Directory open={(id) => select(id)} />}
    </div>
  )
}

function Flow({ sel, via, select, close, size, arrows }) {
  const [hidden, setHidden] = useState(() => new Set())
  const [query, setQuery] = useState('')
  const [chain, setChain] = useState(false)
  const [minimised, setMinimised] = useState(false)
  const jumped = useRef(false) // the first jump to a linked event is instant, later ones glide
  const TL_W = useTimelineWidth()
  const S = SIZES[size], ROW = S.row, NODE_TOP = S.top, MIN_LANE = S.minLane
  const scroller = useRef(null)
  const chipsRef = useRef(null)
  // the track buttons slide with the chart when it scrolls sideways
  // (on phones the track buttons are their own scrolling row, so they stay put)
  const onScroll = (ev) => { if (chipsRef.current && window.innerWidth > 900) chipsRef.current.style.transform = `translateX(${-ev.currentTarget.scrollLeft}px)` }
  // phones show the timeline as a list; the flowchart is one tap away and scrolls sideways
  const [mView, setMView] = useStored('env-mobile-view', 'list', ['list', 'flow'])
  const flowRef = useRef(null)
  const [flowW, setFlowW] = useState(0)

  useLayoutEffect(() => {
    const el = flowRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setFlowW(el.clientWidth))
    ro.observe(el)
    setFlowW(el.clientWidth)
    return () => ro.disconnect()
  }, [])

  const lanes = LANES.filter((l) => !hidden.has(l.id))
  const chainSet = useMemo(() => (chain && sel ? chainOf(sel) : null), [chain, sel])
  const q = query.trim().toLowerCase()
  const visible = useMemo(() => ORDER.filter((e) => {
    if (e.id === sel) return true
    if (hidden.has(e.lane)) return false
    if (chainSet && !chainSet.has(e.id)) return false
    if (q && !`${e.title} ${e.place} ${e.what} ${e.year}`.toLowerCase().includes(q)) return false
    return true
  }), [hidden, chainSet, q, sel])

  // a hidden track keeps a narrow column, so the track buttons always line up with the columns below
  const laneIdx = new Map(lanes.map((l, i) => [l.id, i]))
  const laneW = lanes.length ? Math.max(0, (flowW - hidden.size * FOLDED) / lanes.length) : 0
  const laneX = new Map()
  LANES.reduce((x, l) => { laneX.set(l.id, x); return x + (hidden.has(l.id) ? FOLDED : laneW) }, 0)
  const cx = (lane) => (laneX.get(lane) ?? 0) + laneW / 2
  const cols = LANES.map((l) => (hidden.has(l.id) ? `${FOLDED}px` : `minmax(${MIN_LANE}px, 1fr)`)).join(' ')
  const gridMin = TL_W + lanes.length * MIN_LANE + hidden.size * FOLDED
  const nodeW = Math.max(40, laneW - S.gap)

  // rows: an era band before the first event of each era, then one row per event. Compact boxes grow taller
  // (never wider) until the whole title fits, so each row is as tall as its box needs.
  const [fontsReady, setFontsReady] = useState(false)
  useEffect(() => { document.fonts?.ready.then(() => setFontsReady(true)) }, [])
  const { rows, pos, height, hOf } = useMemo(() => {
    const rows = [], pos = new Map(), hs = new Map()
    let y = 0, era = -1
    for (const e of visible) {
      const ei = eraOf(e.year)
      if (ei !== era) { rows.push({ era: ERAS[ei], y }); y += ERA_ROW; era = ei }
      const h = S.fit ? Math.max(S.h, titleHeight(e.title, nodeW)) : S.h
      const rh = Math.max(ROW, S.top + h + S.bottom)
      hs.set(e.id, h)
      rows.push({ ev: e, y, h: rh }); pos.set(e.id, y); y += rh
    }
    return { rows, pos, height: y + 40, hOf: (id) => hs.get(id) ?? S.h }
  }, [visible, ROW, S, nodeW, fontsReady]) // eslint-disable-line react-hooks/exhaustive-deps

  const related = useMemo(() => {
    if (!sel) return null
    const e = BYID.get(sel)
    return new Set([sel, ...e.from.map(([p]) => p), ...CHILDREN.get(sel).map(([c]) => c)])
  }, [sel])

  // flowchart lines
  const edges = useMemo(() => {
    if (!laneW) return []
    const out = []
    const lastInLane = new Map()
    const prevSameLane = new Map() // id -> id of the previous visible event in the same lane
    for (const e of visible) { prevSameLane.set(e.id, lastInLane.get(e.lane)); lastInLane.set(e.lane, e.id) }
    let k = 0
    for (const e of visible) {
      for (const [p, why] of e.from) {
        if (!pos.has(p) || !laneIdx.has(e.lane) || !laneIdx.has(BYID.get(p).lane)) continue
        const pe = BYID.get(p)
        const y1 = pos.get(p) + NODE_TOP + hOf(p), y2 = pos.get(e.id) + NODE_TOP
        const x1 = cx(pe.lane), x2 = cx(e.lane)
        let d
        if (pe.lane === e.lane) {
          if (prevSameLane.get(e.id) === p) d = `M${x1},${y1} V${y2}`
          else {
            // run down the gutter beside the lane so the line doesn't cross the boxes in between
            const gx = x1 + nodeW / 2 + 4 + (k++ % 3) * 3
            const a = pos.get(p) + NODE_TOP + hOf(p) / 2, b = pos.get(e.id) + NODE_TOP + hOf(e.id) / 2
            d = `M${x1 + nodeW / 2},${a} Q${gx},${a} ${gx},${a + 8} V${b - 8} Q${gx},${b} ${x2 + nodeW / 2},${b}`
          }
        } else {
          const m = Math.min(70, (y2 - y1) / 2)
          d = `M${x1},${y1} C${x1},${y1 + m} ${x2},${y2 - m} ${x2},${y2}`
        }
        out.push({ key: `${p}>${e.id}`, p, c: e.id, why, d })
      }
    }
    return out
  }, [visible, pos, hOf, laneW, lanes.length, NODE_TOP, nodeW])

  // keep the selected event in view
  useEffect(() => {
    if (!sel || !scroller.current || !pos.has(sel)) return
    const el = scroller.current, y = pos.get(sel) + 46
    const to = {}
    if (y < el.scrollTop + 40 || y + ROW > el.scrollTop + el.clientHeight - 20) to.top = Math.max(0, y - el.clientHeight / 3)
    const lane = BYID.get(sel).lane
    if (laneW && laneIdx.has(lane)) {
      const x = TL_W + cx(lane), half = nodeW / 2 + 10
      if (x - half < el.scrollLeft + TL_W || x + half > el.scrollLeft + el.clientWidth) to.left = Math.max(0, x - TL_W - (el.clientWidth - TL_W) / 2)
    }
    if (Object.keys(to).length) el.scrollTo({ ...to, behavior: jumped.current ? 'smooth' : 'auto' })
    if (laneW) jumped.current = true
  }, [sel, pos, laneW, minimised])

  // arrow keys walk through the events, Escape closes
  useEffect(() => {
    const onKey = (ev) => {
      if (ev.target.closest?.('input, textarea')) return
      if (ev.key === 'Escape' && sel) { close(); return }
      if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return
      const i = visible.findIndex((e) => e.id === sel)
      const j = ev.key === 'ArrowDown' ? i + 1 : (i < 0 ? visible.length - 1 : i - 1)
      if (visible[j]) { ev.preventDefault(); select(visible[j].id) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const toggleLane = (id) => setHidden((h) => {
    const n = new Set(h)
    if (n.has(id)) n.delete(id)
    else if (n.size < LANES.length - 1) n.add(id)
    return n
  })
  const only = (id) => setHidden(new Set(LANES.filter((l) => l.id !== id).map((l) => l.id)))

  let lastYear = null
  return (
    <div className={`env-body ${sel ? 'has-detail' : ''} ${mView === 'flow' ? 'is-mflow' : ''}`}>
      <div className="env-tools env-tools--flow" style={{ gridTemplateColumns: `${TL_W}px minmax(0, 1fr)` }}>
        <div className="env-tools__search">
          <input className="env-search" type="search" placeholder="Search events…" value={query} onChange={(e) => setQuery(e.target.value)} />
          {hidden.size > 0 && <button className="env-showall" onClick={() => setHidden(new Set())} title="Show every track">Show all</button>}
        </div>
        <div className="env-tools__lanes">
          <div className={`env-lanes env-lanes--cols ${laneW && laneW < 112 ? 'is-narrow' : ''}`} ref={chipsRef} aria-label="Tracks" style={{ gridTemplateColumns: cols, width: flowW || undefined }}>
            {LANES.map((l) => (
              <span key={l.id} className="env-lanes__cell">
                <button className={`env-chip ${hidden.has(l.id) ? 'is-off' : ''}`} style={{ '--c': l.color }}
                  onClick={() => toggleLane(l.id)} onDoubleClick={() => only(l.id)}
                  title={`${l.label}. Click to ${hidden.has(l.id) ? 'show' : 'hide'} it, double-click to show only this track.`}>
                  <i /><span>{l.short}</span>
                </button>
              </span>
            ))}
          </div>
        </div>
        {sel && (
          <label className="env-chain env-chain--row">
            <input type="checkbox" checked={chain} onChange={(e) => setChain(e.target.checked)} />
            Only the chain of “{BYID.get(sel).title.length > 28 ? `${BYID.get(sel).title.slice(0, 28)}…` : BYID.get(sel).title}”
          </label>
        )}
      </div>

      <div className="env-mview">
        <div className="env-mview__seg" role="group" aria-label="How to show the timeline">
          <button type="button" aria-pressed={mView === 'list'} className={mView === 'list' ? 'is-on' : ''} onClick={() => setMView('list')}>List</button>
          <button type="button" aria-pressed={mView === 'flow'} className={mView === 'flow' ? 'is-on' : ''} onClick={() => setMView('flow')}>Flowchart</button>
        </div>
        <p className="env-hint">{mView === 'flow' ? 'Swipe sideways to see every track. Tap a box or a line to see why one led to the other.' : 'Tap an event to see why it happened and what it led to.'}</p>
      </div>
      <div className={`env-main ${sel ? (minimised ? 'is-min' : 'is-open') : ''}`}>
      <div className={`env-scroll env-size--${size}`} ref={scroller} onScroll={onScroll}>
        <div className="env-heads" style={{ gridTemplateColumns: `${TL_W}px minmax(0, 1fr)`, minWidth: gridMin }}>
          <div className="env-heads__tl">Timeline</div>
          <div className={`env-heads__flow ${laneW && laneW < 112 ? 'is-narrow' : ''}`} style={{ gridTemplateColumns: cols }}>
            {LANES.map((l) => <span key={l.id} className={hidden.has(l.id) ? 'is-off' : ''} style={{ '--c': l.color }} title={hidden.has(l.id) ? `${l.label} (hidden)` : l.label}><i />{!hidden.has(l.id) && l.short}</span>)}
          </div>
        </div>
        <div className="env-grid" style={{ height, gridTemplateColumns: `${TL_W}px minmax(0, 1fr)`, minWidth: gridMin }}>
          <ol className="env-tl">
            {rows.map((r) => {
              if (r.era) return (
                <li key={`era-${r.era.from}`} className="env-era" style={{ top: r.y, height: ERA_ROW }}>
                  <b>{r.era.label}</b><span>{r.era.blurb}</span>
                </li>
              )
              const e = r.ev, lane = LANE.get(e.lane)
              const showYear = e.year !== lastYear
              lastYear = e.year
              return (
                <li key={e.id} style={{ top: r.y, height: r.h, '--c': lane.color }}
                  className={`env-tl__row ${sel === e.id ? 'is-sel' : ''} ${related && !related.has(e.id) ? 'is-dim' : ''}`}>
                  <span className="env-tl__year">{showYear ? e.year : ''}</span>
                  <button className="env-tl__item" onClick={() => select(e.id)}>
                    <i className="env-tl__dot" />
                    <span className="env-tl__text"><b>{e.title}</b><small>{e.place}</small></span>
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="env-flow" ref={flowRef}>
            <div className="env-flow__lanes" style={{ gridTemplateColumns: cols }}>
              {LANES.map((l) => <span key={l.id} className={hidden.has(l.id) ? 'is-off' : ''} style={{ '--c': l.color }} />)}
            </div>
            {rows.filter((r) => r.era).map((r) => <div key={r.era.from} className="env-flow__era" style={{ top: r.y, height: ERA_ROW }} />)}
            {arrows && <svg className="env-edges" width={flowW} height={height} aria-hidden>
              <defs>
                <marker id="env-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L8,4 L0,8 z" fill="context-stroke" /></marker>
              </defs>
              {edges.map((ed) => {
                const on = sel && (ed.p === sel || ed.c === sel)
                const color = on ? LANE.get(BYID.get(ed.p === sel ? ed.c : ed.p).lane).color : undefined
                return (
                  <g key={ed.key} className={`env-edge ${on ? 'is-on' : ''} ${sel && !on ? 'is-dim' : ''} ${on && via === ed.p && ed.c === sel ? 'is-via' : ''}`}
                    onClick={() => select(ed.c, ed.p)} style={color ? { '--c': color } : undefined}>
                    <title>{`${BYID.get(ed.p).title} → ${BYID.get(ed.c).title}: ${ed.why}`}</title>
                    <path className="env-edge__hit" d={ed.d} />
                    <path className="env-edge__line" d={ed.d} markerEnd="url(#env-arrow)" />
                  </g>
                )
              })}
            </svg>}
            {S.yearOut && visible.map((e) => laneIdx.has(e.lane) && laneW > 0 && (
              <span key={`y${e.id}`} className={`env-node__yr ${related && !related.has(e.id) ? 'is-dim' : ''}`} aria-hidden
                style={{ top: pos.get(e.id) + NODE_TOP - 15, left: cx(e.lane) - nodeW / 2 + 3, '--c': LANE.get(e.lane).color }}>{e.year}</span>
            ))}
            {visible.map((e) => laneIdx.has(e.lane) && laneW > 0 && (
              <button key={e.id} className={`env-node ${sel === e.id ? 'is-sel' : ''} ${related && !related.has(e.id) ? 'is-dim' : ''} ${related?.has(e.id) && sel !== e.id ? 'is-rel' : ''}`}
                style={{ top: pos.get(e.id) + NODE_TOP, height: hOf(e.id), left: cx(e.lane) - nodeW / 2, width: nodeW, '--c': LANE.get(e.lane).color }}
                onClick={() => select(e.id)} title={`${e.year} · ${e.title}`}>
                {!S.yearOut && <span>{e.year}</span>}<em>{e.title}</em>
              </button>
            ))}
          </div>
        </div>
        {!visible.length && <p className="env-empty">No events match. Clear the search or show more tracks.</p>}
      </div>

      {sel && <Detail id={sel} via={via} select={select} close={close} chain={chain} setChain={setChain} order={visible} minimised={minimised} setMinimised={setMinimised} />}
      </div>
    </div>
  )
}

function Detail({ id, via, select, close, chain, setChain, order, minimised, setMinimised }) {
  const e = BYID.get(id), lane = LANE.get(e.lane)
  const kids = CHILDREN.get(id)
  const ref = useRef(null)
  useEffect(() => { ref.current?.scrollTo({ top: 0 }) }, [id])
  const i = order.findIndex((x) => x.id === id)
  const prev = order[i - 1], next = order[i + 1]
  const conv = CONVENTIONS.find((c) => c.event === id)
  if (minimised) return (
    <aside className="env-detail env-detail--min" style={{ '--c': lane.color }}>
      <button className="env-detail__expand" onClick={() => setMinimised(false)} title="Show the description">
        <span aria-hidden>‹</span><b>{e.year} · {e.title}</b>
      </button>
    </aside>
  )
  return (
    <aside className="env-detail" ref={ref} style={{ '--c': lane.color }} aria-label={e.title}>
      <div className="env-detail__top">
        <span className="env-detail__lane"><i />{lane.label}</span>
        <span className="env-detail__btns">
          <button className="env-detail__x" onClick={() => setMinimised(true)} aria-label="Minimise" title="Minimise (keeps the chart full width)">–</button>
          <button className="env-detail__x" onClick={close} aria-label="Close" title="Close (Esc)">×</button>
        </span>
      </div>
      <p className="env-detail__meta">{e.kind} · {e.date} · {e.place}</p>
      <h2>{e.title}</h2>
      <p className="env-detail__what">{e.what}</p>
      {conv && (
        <p className="env-detail__conv">
          <b>{conv.binding ? 'Legally binding' : 'Not legally binding'}</b> · Adopted {conv.adopted}{conv.inForce !== '—' ? ` · In force ${conv.inForce}` : ''} · Secretariat: {conv.seat} · India: {conv.india}
        </p>
      )}

      <h3>Why it happened</h3>
      {e.from.length ? (
        <ul className="env-links">
          {e.from.map(([p, why]) => {
            const pe = BYID.get(p)
            return (
              <li key={p} className={via === p ? 'is-via' : ''} style={{ '--c': LANE.get(pe.lane).color }}>
                <button onClick={() => select(p)}><i /><span>{pe.year}</span> {pe.title}</button>
                <p>{why}</p>
              </li>
            )
          })}
        </ul>
      ) : <p className="env-detail__none">A starting point: it did not grow out of an earlier event on this timeline.</p>}

      {e.outcomes.length > 0 && (<>
        <h3>What came out of it</h3>
        <ul className="env-detail__list">{e.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
      </>)}

      <h3>What it led to</h3>
      {kids.length ? (
        <ul className="env-links">
          {kids.map(([c, why]) => {
            const ce = BYID.get(c)
            return (
              <li key={c} style={{ '--c': LANE.get(ce.lane).color }}>
                <button onClick={() => select(c, id)}><i /><span>{ce.year}</span> {ce.title}</button>
                <p>{why}</p>
              </li>
            )
          })}
        </ul>
      ) : <p className="env-detail__none">Nothing later on this timeline builds on it yet.</p>}

      {e.upsc.length > 0 && (<>
        <h3>Points for the exam</h3>
        <ul className="env-detail__list env-detail__list--exam">{e.upsc.map((o) => <li key={o}>{o}</li>)}</ul>
      </>)}

      <label className="env-chain env-chain--detail">
        <input type="checkbox" checked={chain} onChange={(ev) => setChain(ev.target.checked)} />
        Show only this event’s chain (everything before and after it)
      </label>
      <div className="env-detail__nav">
        <button disabled={!prev} onClick={() => prev && select(prev.id)}>← {prev ? prev.title : 'Start'}</button>
        <button disabled={!next} onClick={() => next && select(next.id)}>{next ? next.title : 'End'} →</button>
      </div>
    </aside>
  )
}

function Directory({ open }) {
  const [group, setGroup] = useState('')
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const list = CONVENTIONS.filter((c) => (!group || c.group === group) && (!q || `${c.name} ${c.about} ${c.seat} ${c.india}`.toLowerCase().includes(q)))
  return (
    <div className="env-dir">
      <div className="env-tools">
        <input className="env-search" type="search" placeholder="Search conventions: Basel, Bonn, GMO…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="env-lanes">
          <button className={`env-chip ${group ? 'is-off' : ''}`} onClick={() => setGroup('')}>All ({CONVENTIONS.length})</button>
          {CONVENTION_GROUPS.map((g) => (
            <button key={g} className={`env-chip ${group && group !== g ? 'is-off' : ''} ${group === g ? 'is-pick' : ''}`} onClick={() => setGroup(group === g ? '' : g)}>
              {g} ({CONVENTIONS.filter((c) => c.group === g).length})
            </button>
          ))}
        </div>
      </div>
      <div className="env-dir__scroll">
        {CONVENTION_GROUPS.map((g) => {
          const items = list.filter((c) => c.group === g)
          if (!items.length) return null
          return (
            <section key={g} className="env-dir__group">
              <h2>{g}</h2>
              <table className="env-table">
                <thead><tr><th>Convention</th><th>Adopted</th><th>In force</th><th>Secretariat / HQ</th><th>India</th><th /></tr></thead>
                <tbody>
                  {items.map((c) => (
                    <tr key={c.name}>
                      <td>
                        <b>{c.name}</b>
                        {!c.binding && <span className="env-tag">Not binding</span>}
                        <p>{c.about}</p>
                      </td>
                      <td data-l="Adopted">{c.adopted}</td>
                      <td data-l="In force">{c.inForce}</td>
                      <td data-l="Secretariat">{c.seat}</td>
                      <td data-l="India">{c.india}</td>
                      <td>{c.event && <button className="env-dir__go" onClick={() => open(c.event)}>On timeline →</button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )
        })}
        {!list.length && <p className="env-empty">No conventions match.</p>}
        <p className="env-dir__note">Days to remember: World Wetlands Day 2 Feb · World Wildlife Day 3 Mar · International Day of Forests 21 Mar · Earth Day 22 Apr · Biodiversity Day 22 May · World Environment Day 5 Jun · Desertification and Drought Day 17 Jun · World Ozone Day 16 Sep.</p>
      </div>
    </div>
  )
}
