import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { circa, fmtYear, POLITICAL_OPENING_VIEW, ticks, uToYear, yearToU } from './scale.js'
import TimelineFind from './TimelineFind.jsx'
import { useDragDock } from './useDragDock.js'
import { tr, useLang } from './lang.js'
import { EVENTS, EVENT_TYPES, LANES, LINK_TYPES, partAt, BY_ID, TRACK_BY_ID } from './data/index.js'

// the column of region names; on phones it is narrower, so the years get the room (Political names break into two lines)
const labelWidth = (narrow, full) => (!narrow ? 128 : full ? 64 : 88)
const NARROW = 600
const AXIS_H = 22
const OPENING_MS = 5000
const POLITICAL_OPENING_MS = 3_000
const POLITICAL_STRETCH_MS = 30_000
const POLITICAL_BRAKE_MS = 1_200
const FIRST_SWEEP_MS = 6_000
const easeOut = (progress) => 1 - (1 - progress) ** 2
const lerp = (start, end, progress) => start + (end - start) * progress
// Outside India is shown in Political view to give cross-border arrows a destination.
const POLITICAL_LANES = LANES.filter((l) => l.id !== 'culture')
const SHOWN = POLITICAL_LANES.filter((l) => l.id !== 'abroad')
const ALL_ARROW_IDS = LINK_TYPES.map((type) => type.id)
const TYPE = Object.fromEntries(LINK_TYPES.map((t) => [t.id, t]))
const ETYPE = Object.fromEntries(EVENT_TYPES.map((t) => [t.id, t]))
// sizes per view: the detailed view has room for king names and arrows; the compact one is fitted to the screen
const FULL = { row: 40, bar: 33, ext: 21, extBar: 17, pad: 6, fs: 11, two: true }

// greedy packing: rows of one lane that overlap in time go to separate sub-rows (a dynasty that ends the
// year its successor starts shares the row, so the succession reads left to right)
function pack(tracks) {
  const ends = []
  const placed = []
  for (const t of [...tracks].sort((a, b) => a.start - b.start)) {
    const u0 = yearToU(t.start), u1 = yearToU(t.end)
    let r = ends.findIndex((end) => end <= u0 + 0.0002)
    if (r === -1) { r = ends.length; ends.push(u1) } else ends[r] = u1
    placed.push({ t, row: r, u0, u1 })
  }
  return { rows: Math.max(ends.length, 1), placed }
}

// "NW & invaders" -> ["NW &", "invaders"]
const twoLines = (s) => { const i = s.lastIndexOf(' '); return i < 0 ? [s] : [s.slice(0, i), s.slice(i + 1)] }
// Hindi vowel signs share the width of their letter, so its width is measured and cut between whole letters
const hindiW = new Map()
let ruler = null
const letters = new Intl.Segmenter('hi', { granularity: 'grapheme' })
function hindi(s) {
  let m = hindiW.get(s)
  if (!m) {
    ruler ||= document.createElement('canvas').getContext('2d')
    ruler.font = "600 100px Inter, 'Noto Sans Devanagari', sans-serif"
    const cut = [...letters.segment(s)].map((g) => g.segment)
    hindiW.set(s, m = { em: ruler.measureText(s).width / 100, cut })
  }
  return m
}
document.fonts?.addEventListener('loadingdone', () => hindiW.clear()) // measured before the Hindi font arrived
const isHi = (s) => /[\u0900-\u097f]/.test(s)
const textW = (s, px = 10.5) => (isHi(s) ? hindi(s).em * px : s.length * px * 0.56) + 10
// shorten a label to fit w px, ending in an ellipsis (empty when not even a few letters fit)
const fit = (s, w, px = 9.5) => {
  if (isHi(s)) {
    const { em, cut } = hindi(s)
    if (em * px <= w) return s
    const k = Math.floor((w / (em * px)) * cut.length) - 1
    return k < 2 ? '' : cut.slice(0, k).join('').trimEnd() + '…'
  }
  const n = Math.floor(w / (px * 0.56)); return n >= s.length ? s : n < 3 ? '' : s.slice(0, n - 1).trimEnd() + '…'
}
const ALL_EV = new Set(EVENT_TYPES.map((t) => t.id))
// compact view: the contacts between kingdoms (the arrows of the detailed view) become boxes in the event rows
const CONTACT = { id: 'contact', label: 'Diplomacy & tribute', short: 'Contacts', icon: '⇋', color: '#a3e635' }
const ROW_TYPES = [...EVENT_TYPES, CONTACT]
const ALL_ROWS = new Set(ROW_TYPES.map((t) => t.id))
const LINK_ROW = { war: 'battle', invasion: 'battle', succession: 'battle', trade: 'coin', religion: 'religion', marriage: 'contact', alliance: 'contact', embassy: 'contact', tribute: 'contact' }
const linkTitle = (label) => label.split(/:\s|\s\(|;\s|,\s(?=[a-z])/)[0]
const EV_ITEMS = EVENTS.map((ev) => ({ key: `e${ev.y}${ev.title}`, y: ev.y, approx: ev.approx, title: ev.title, text: ev.text, row: ev.t, ic: ETYPE[ev.t].icon, col: ETYPE[ev.t].color, kindLabel: ETYPE[ev.t].label, ev }))
// what an item is called on screen (its own title stays in English: it identifies the item)
const nameOf = (it) => (it.link ? linkTitle(tr(it.link.label)) : tr(it.title))
const yearLbl = (y, approx) => `${circa(approx)}${fmtYear(y)}`

// one chronological list for the event player: events plus the contacts between kingdoms
function sequence(evOn, linkOn, links) {
  const a = EVENTS.filter((ev) => evOn.has(ev.t)).map((ev) => ({ ...ev, kind: 'event', source: ev }))
  const b = links.filter((l) => linkOn.has(l.type)).map((l) => {
    const from = TRACK_BY_ID[l.from], to = TRACK_BY_ID[l.to]
    const page = to && !to.ext ? to : from
    return { kind: 'link', y: l.y, t: l.type, title: l.label, link: l, e: page?.ext ? null : page?.entry, p: page?.part || (page && !page.ext ? partAt(BY_ID[page.entry], l.y) : null), who: [from?.short || from?.name, to?.short || to?.name].filter(Boolean) }
  })
  return [...a, ...b].sort((x, y) => x.y - y.y)
}

function ZoomTip() {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const timeout = setTimeout(() => setVisible(false), 7000)
    return () => clearTimeout(timeout)
  }, [])

  if (!visible) return null
  return (
    <aside className="tl__zoom-tip" aria-label={tr('Timeline zoom tip')}>
      <span role="status">{tr('zoom as much as you want, It works')}</span>
      <button type="button" onClick={() => setVisible(false)} aria-label={tr('Dismiss zoom tip')}>×</button>
    </aside>
  )
}

export default function TimelineBar({ tracks, links, selected, onSelect, onOpenNotes, mode, onModeChange, view, setView: updateView }) {
  const lang = useLang()
  const wrap = useRef(null)
  const body = useRef(null)
  const openingFrame = useRef(0)
  const full = mode === 'full'
  const openingDuration = full ? POLITICAL_OPENING_MS : OPENING_MS
  const [openingElapsed, setOpeningElapsed] = useState(null)
  const navDock = useDragDock('upscatlas.tlNavPos')
  const [wrapW, setWrapW] = useState(1128)
  const narrow = wrapW <= NARROW
  const LABEL_W = labelWidth(narrow, full)
  const width = Math.max(1, wrapW - LABEL_W)
  const [bodyH, setBodyH] = useState(500)
  const [tip, setTip] = useState(null)
  const [cursor, setCursor] = useState(null)
  // a finger cannot hover: on touch screens the year line stays on the chart, in the middle until a tap moves it
  const [touchScreen, setTouchScreen] = useState(() => window.matchMedia('(hover: none)').matches)
  const [types, setTypes] = useState(() => new Set(ALL_ARROW_IDS))
  const allArrowsVisible = types.size === ALL_ARROW_IDS.length
  const [selectedEventRow, setSelectedEventRow] = useState(null)
  const evOn = ALL_ROWS
  const [play, setPlay] = useState(null) // index into seq, or null when the player is closed
  const [auto, setAuto] = useState(false)
  const [rowOnly, setRowOnly] = useState(null) // a row key: the player steps only through that row's events
  const [found, setFound] = useState(null) // { id, k }: a dynasty or king picked in Find, marked for a few seconds
  const shownTracks = useMemo(() => tracks.filter((t) => !t.ext && SHOWN.some((l) => l.id === t.lane)), [tracks])

  useLayoutEffect(() => {
    setWrapW(wrap.current.clientWidth)
    setBodyH(body.current.clientHeight)
    const ro = new ResizeObserver(([en]) => setWrapW(en.contentRect.width))
    ro.observe(wrap.current)
    const rb = new ResizeObserver(([en]) => setBodyH(en.contentRect.height))
    rb.observe(body.current)
    return () => { ro.disconnect(); rb.disconnect() }
  }, [])

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOpeningElapsed(null)
      return
    }

    let started
    setOpeningElapsed(0)
    function pan(now) {
      started ??= now
      const elapsed = Math.min(openingDuration, now - started)
      setOpeningElapsed(elapsed)
      openingFrame.current = elapsed < openingDuration ? requestAnimationFrame(pan) : 0
    }
    openingFrame.current = requestAnimationFrame(pan)
    return () => cancelAnimationFrame(openingFrame.current)
  }, [openingDuration])

  const [layoutStart, layoutEnd] = view
  const span = layoutEnd - layoutStart
  const politicalOpening = openingElapsed !== null && full && layoutStart === POLITICAL_OPENING_VIEW[0] && layoutEnd === POLITICAL_OPENING_VIEW[1]
  const openingRemaining = 1 - easeOut((openingElapsed ?? openingDuration) / openingDuration)
  const brakeStart = POLITICAL_OPENING_MS - POLITICAL_BRAKE_MS
  const elapsed = openingElapsed ?? 0
  const braking = Math.max(0, (elapsed - brakeStart) / POLITICAL_BRAKE_MS)
  // Integrate a smooth drop in speed from full speed to zero.
  const stretchElapsed = elapsed - POLITICAL_BRAKE_MS * braking ** 3 * (1 - braking / 2)
  const stretchProgress = easeOut(stretchElapsed / POLITICAL_STRETCH_MS)
  const panDistance = span * 0.085
  const distance = panDistance * openingRemaining
  const offset = layoutStart >= panDistance ? -distance : Math.min(distance, 1 - layoutEnd)
  const barScale = politicalOpening ? 1 : 1 - 0.52 * openingRemaining
  const firstSweep = Math.min(1, stretchElapsed / FIRST_SWEEP_MS)
  const settle = Math.max(0, (stretchElapsed - FIRST_SWEEP_MS) / (POLITICAL_STRETCH_MS - FIRST_SWEEP_MS))
  const [v0, v1] = politicalOpening
    ? [lerp(yearToU(-650), layoutStart, stretchProgress),
      stretchElapsed < FIRST_SWEEP_MS
        ? lerp(yearToU(650), yearToU(-200), easeOut(firstSweep))
        : lerp(yearToU(-200), layoutEnd, easeOut(settle))]
    : [layoutStart + offset, layoutEnd + offset]
  function setView(next) {
    const panning = politicalOpening || openingFrame.current !== 0
    cancelAnimationFrame(openingFrame.current)
    openingFrame.current = 0
    setOpeningElapsed(null)
    updateView(typeof next === 'function' && panning ? next([v0, v1]) : next)
  }

  // Keep the final row packing while the bars grow and the dates drift into place.
  const panX = politicalOpening ? 0 : (layoutStart - v0) / (v1 - v0) * width
  const x = (u) => ((u - v0) / (v1 - v0)) * width
  const xy = (y) => x(yearToU(y))

  const items = useMemo(() => [...EV_ITEMS, ...links.map((l, i) => {
    const T = TYPE[l.type]
    const who = [TRACK_BY_ID[l.from], TRACK_BY_ID[l.to]].map((t) => t?.short || t?.name).filter(Boolean)
    return { key: `l${i}`, y: l.y, title: linkTitle(l.label), text: `${tr(l.label)}${who.length ? ` (${who.map((n) => tr(n)).join(' → ')})` : ''}`, row: LINK_ROW[l.type] || 'contact', ic: T.icon, col: T.color, kindLabel: T.label, link: l }
  })], [links, lang])

  // layout: lanes → sub-rows → y of every track.
  // Compact: events and kingdoms share one chart. Only the event types and sub-rows that have something in the
  // years on screen get a row, so a zoomed-in view needs few rows and each row stays readable.
  const layout = useMemo(() => {
    const packed = (full ? POLITICAL_LANES : SHOWN).map((l) => ({ l, p: pack(tracks.filter((t) => t.lane === l.id)) }))
    let S = FULL
    let lanesIn = packed.map(({ l, p }) => ({ l, rows: p.rows, placed: p.placed }))
    let evTypes = []
    let evPacked = []
    let nEv = 0
    if (!full) {
      const m = (layoutEnd - layoutStart) * 0.01
      const inView = (u0, u1) => u1 >= layoutStart - m && u0 <= layoutEnd + m
      evTypes = ROW_TYPES.filter((T) => evOn.has(T.id) && items.some((it) => it.row === T.id && inView(yearToU(it.y), yearToU(it.y))))
      lanesIn = packed.map(({ l, p }) => {
        const vis = p.placed.filter((q) => inView(q.u0, q.u1))
        const used = [...new Set(vis.map((q) => q.row))].sort((a, b) => a - b)
        return { l, rows: used.length, placed: vis.map((q) => ({ ...q, row: used.indexOf(q.row) })) }
      }).filter((x) => x.rows)
      const pad = 2
      const nIn = lanesIn.filter(({ l }) => l.id !== 'abroad').reduce((s, x) => s + x.rows, 0)
      const nExt = lanesIn.find(({ l }) => l.id === 'abroad')?.rows || 0
      const evX = (yr) => ((yearToU(yr) - layoutStart) / (layoutEnd - layoutStart)) * width
      const want = (it) => Math.min(textW(nameOf(it), 11) + 17, 150)
      const packEv = (maxSub) => evTypes.map((T) => {
        const list = items.filter((it) => it.row === T.id).map((it) => ({ it, px: evX(it.y) }))
          .filter(({ px }) => px > -160 && px < width + 12).sort((a, b) => a.px - b.px)
        // ends: where each line is free again; starts: where its last box begins (a box keeps at least
        // 120 px, about 16 letters, before a later one may slide in after it)
        const ends = [], starts = []
        for (const e of list) {
          let r = ends.findIndex((end) => end <= e.px)
          if (r < 0 && ends.length < maxSub) { r = ends.length; ends.push(-Infinity); starts.push(-Infinity) }
          e.bx = e.px
          if (r < 0) {
            // every line is busy: take the line that frees up first and slide the box right (a leader marks
            // the real year); if that is more than 150 px off, it starts at its year and covers the earlier box
            const at = ends.map((end, k) => Math.max(e.px, Math.min(end, starts[k] + 120)))
            r = at.indexOf(Math.min(...at))
            if (at[r] - e.px <= 150) e.bx = at[r]
          }
          e.sub = r
          starts[r] = e.bx
          ends[r] = e.bx + want(e.it) + 3
        }
        return { T, subs: Math.max(1, ends.length), list }
      })
      const groups = lanesIn.length + (evTypes.length ? 1 : 0)
      const room = bodyH - groups * pad * 2 - 8
      const half = (v) => Math.round(v * 2) / 2
      const er = 22
      // as many lines per event type as the screen allows (3, else 2, else 1)
      for (const maxSub of [3, 2, 1]) {
        evPacked = packEv(maxSub)
        nEv = evPacked.reduce((n, p) => n + p.subs, 0)
        if ((nEv + nIn + nExt * 0.8) * 16 <= room) break
      }
      const tall = nIn ? Math.floor((room - nEv * er) / (nIn + nExt * 0.8)) : 99
      if (tall >= 30) {
        // room for two lines: dynasty name on top, every king named in the strip below
        const row = Math.min(38, tall)
        const ext = Math.round(row * 0.8)
        S = { row, bar: row - 3, ext, extBar: ext - 2, pad, two: true, erow: er, ebar: er - 3, fs: half(Math.min(12, Math.max(10.5, row * 0.33))), efs: 11 }
      } else {
        // one line: kings fill the bar, the dynasty name first and then each king's name where it fits
        const row = Math.max(16, Math.min(26, Math.floor(room / (nEv + nIn + nExt * 0.8))))
        const ext = Math.round(row * 0.8)
        const fs = half(Math.min(12.5, Math.max(10.5, row * 0.5)))
        S = { row, bar: row - 3, ext, extBar: ext - 2, pad, two: false, erow: row, ebar: row - 3, fs, efs: fs }
      }
    }
    let y = 3
    const evRows = evPacked.flatMap((p) => Array.from({ length: p.subs }, (_, sub) => ({ T: p.T, sub, first: sub === 0, list: p.list.filter((e) => e.sub === sub) })))
    const evLane = evRows.length ? { top: y, rows: evRows, h: evRows.length * S.erow + S.pad * 2 } : null
    if (evLane) y += evLane.h + 2
    const lanes = lanesIn.map(({ l, rows, placed }) => {
      const top = y
      const rh = l.id === 'abroad' ? S.ext : S.row
      y += rows * rh + S.pad * 2
      return { ...l, rows, placed, top, rh }
    })
    const rowY = {}
    for (const l of lanes) for (const { t, row } of l.placed) rowY[t.id] = l.top + S.pad + row * l.rh
    return { lanes, rowY, height: y + 3, S, evLane }
  }, [tracks, items, full, bodyH, full ? 0 : layoutStart, full ? 0 : layoutEnd, full ? 0 : width, evOn, lang]) // eslint-disable-line react-hooks/exhaustive-deps
  const { lanes, rowY, height, S, evLane } = layout
  const overflows = height > bodyH + 2
  const barH = (t) => (t.ext ? S.extBar : S.bar)

  const seq = useMemo(() => sequence(full ? ALL_EV : evOn, full ? types : new Set(LINK_TYPES.filter((t) => evOn.has(LINK_ROW[t.id])).map((t) => t.id)), links), [full, evOn, types, links])
  const cur = play !== null ? seq[play] : null
  useEffect(() => { if (play !== null && play >= seq.length) setPlay(seq.length ? seq.length - 1 : null) }, [seq.length, play])

  // scroll up/down = move between the regions (the body scrolls as usual); scroll sideways or shift+scroll =
  // move through time; ctrl/cmd+scroll or a trackpad pinch = zoom around the pointer; drag = move both ways.
  // View changes are functional, so quick runs of wheel events all count.
  const drag = useRef(null)
  const zoomAt = (k, frac = 0.5) => setView(([a, b]) => {
    const at = a + frac * (b - a)
    const span = Math.min(1, Math.max(0.006, (b - a) * k))
    const n0 = Math.min(Math.max(at - frac * span, 0), 1 - span)
    return [n0, n0 + span]
  })
  const panBy = (f) => setView(([a, b]) => {
    const n0 = Math.min(Math.max(a + f * (b - a), 0), 1 - (b - a))
    return [n0, n0 + (b - a)]
  })
  const scrollRows = (dy) => body.current?.scrollBy({ top: dy, behavior: 'smooth' })
  useEffect(() => {
    const el = wrap.current
    const h = (e) => {
      if (!e.target.closest?.('.tl__body, .tl__axis')) return
      const r = body.current.getBoundingClientRect()
      const frac = Math.min(Math.max(e.clientX - r.left - LABEL_W, 0), width) / width
      // lines or pages (some mice) -> pixels
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? body.current.clientHeight : 1
      const dx = e.deltaX * unit, dy = e.deltaY * unit
      if (e.ctrlKey || e.metaKey) {
        // zoom: a pinch sends small steps, a mouse wheel large ones
        e.preventDefault()
        zoomAt(Math.exp(dy * (Math.abs(dy) < 40 ? 0.01 : 0.0022)), frac)
      } else if (e.shiftKey && Math.abs(dy) > Math.abs(dx)) {
        e.preventDefault()
        panBy(dy / width)
      } else if (Math.abs(dx) > Math.abs(dy)) {
        e.preventDefault()
        panBy(dx / width)
      } else if (e.target.closest('.tl__axis')) {
        // over the year scale: scroll the regions below it
        e.preventDefault()
        body.current.scrollBy({ top: dy })
      }
      // otherwise a vertical scroll: the body scrolls up and down as usual
    }
    el.addEventListener('wheel', h, { passive: false })
    return () => el.removeEventListener('wheel', h)
  }, [width, setView]) // eslint-disable-line react-hooks/exhaustive-deps
  // Mouse: drag moves through time sideways and between regions up and down. Touch: a sideways swipe moves through
  // time and keeps gliding after a flick; an up/down swipe scrolls the regions natively (touch-action: pan-y);
  // two fingers pinch to zoom around the pinch. View updates are batched to one per frame.
  const touches = useRef(new Map())
  const glide = useRef(0)
  const frame = useRef({ id: 0, next: null })
  const viewSoon = (next) => {
    frame.current.next = next
    if (!frame.current.id) frame.current.id = requestAnimationFrame(() => { frame.current.id = 0; setView(frame.current.next) })
  }
  useEffect(() => () => { cancelAnimationFrame(glide.current); cancelAnimationFrame(frame.current.id) }, [])
  const fracAt = (x) => Math.min(Math.max(x - body.current.getBoundingClientRect().left - LABEL_W, 0), width) / width
  const startPinch = () => {
    const [p, q] = [...touches.current.values()]
    drag.current = { pinch: true, d0: Math.hypot(p.x - q.x, p.y - q.y) || 1, frac: fracAt((p.x + q.x) / 2), v: [v0, v1], moved: true }
  }
  const onDown = (e) => {
    cancelAnimationFrame(glide.current)
    const touch = e.pointerType === 'touch'
    if (touch) {
      setTouchScreen(true)
      if (e.isPrimary) touches.current.clear() // first finger down: forget any finger whose lift was never reported
      touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (touches.current.size === 2) { startPinch(); return }
    }
    if (e.button === 0) drag.current = { x: e.clientX, y: e.clientY, top: body.current.scrollTop, v: [v0, v1], moved: false, touch, trail: [[e.clientX, e.timeStamp]] }
  }
  const onMove = (e) => {
    const r = body.current.getBoundingClientRect()
    const px = e.clientX - r.left - LABEL_W
    if (e.pointerType !== 'touch') setCursor(px >= 0 && px <= width ? px : null)
    if (tip) setTip((t) => t && { ...t, x: e.clientX - wrap.current.getBoundingClientRect().left, y: e.clientY - wrap.current.getBoundingClientRect().top })
    if (touches.current.has(e.pointerId)) touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const d = drag.current
    if (!d) return
    if (d.pinch) {
      if (touches.current.size < 2) return
      const [p, q] = [...touches.current.values()]
      const [a, b] = d.v
      const at = a + d.frac * (b - a)
      const span = Math.min(1, Math.max(0.006, (b - a) * (d.d0 / (Math.hypot(p.x - q.x, p.y - q.y) || 1))))
      const n0 = Math.min(Math.max(at - d.frac * span, 0), 1 - span)
      viewSoon([n0, n0 + span])
      return
    }
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (d.touch && !d.moved) {
      // a finger is never quite still: small shifts are still a tap, and an up/down swipe is left to the browser
      if (Math.hypot(dx, dy) < 8) return
      d.moved = true
      d.vertical = Math.abs(dy) > Math.abs(dx)
      setTip(null)
      // the bar under the finger can leave the chart mid-swipe: let the chart itself follow the finger
      if (!d.vertical) body.current.setPointerCapture(e.pointerId)
    }
    if (d.vertical) return
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) d.moved = true
    const [a, b] = d.v
    const n0 = Math.min(Math.max(a + (-dx / width) * (b - a), 0), 1 - (b - a))
    viewSoon([n0, n0 + (b - a)])
    if (!d.touch) body.current.scrollTop = d.top - dy // touch scrolls up and down natively
    d.trail.push([e.clientX, e.timeStamp])
    if (d.trail.length > 6) d.trail.shift()
  }
  const onUp = (e) => {
    const d = drag.current
    if (e?.pointerId != null) touches.current.delete(e.pointerId)
    // a pinch that loses a finger carries on as a swipe with the one left
    if (d?.pinch && touches.current.size === 1) {
      const [p] = [...touches.current.values()]
      drag.current = { x: p.x, y: p.y, top: body.current.scrollTop, v: frame.current.next || [v0, v1], moved: true, touch: true, trail: [] }
      return
    }
    // a tap moves the year line there
    if (d?.touch && !d.moved && e?.type === 'pointerup') {
      const px = e.clientX - body.current.getBoundingClientRect().left - LABEL_W
      if (px >= 0 && px <= width) setCursor(px)
    }
    // a flick keeps moving and slows down
    if (d && !d.pinch && !d.vertical && d.touch && e?.type === 'pointerup' && d.trail.length > 1) {
      const [x0, t0] = d.trail[0], [x1, t1] = d.trail[d.trail.length - 1]
      let vel = t1 > t0 && e?.timeStamp - t1 < 80 ? (x1 - x0) / (t1 - t0) : 0 // px per ms
      if (Math.abs(vel) > 0.25) {
        let last = performance.now()
        const run = (now) => {
          const dt = Math.min(48, now - last); last = now
          panBy((-vel * dt) / width)
          vel *= Math.pow(0.94, dt / 16)
          glide.current = Math.abs(vel) > 0.03 ? requestAnimationFrame(run) : 0
        }
        glide.current = requestAnimationFrame(run)
      }
    }
    setTimeout(() => { drag.current = null }, 0)
  }
  const onLeave = (e) => {
    if (e.pointerType === 'touch') return // lifting a finger also "leaves"; onUp has already handled it
    onUp(); setCursor(null); setTip(null)
  }
  const click = (fn) => () => { if (!drag.current?.moved) fn() }
  const showTip = (e, content) => {
    const r = wrap.current.getBoundingClientRect()
    setTip({ x: e.clientX - r.left, y: e.clientY - r.top, content })
  }

  // ---- event player: centre the timeline on the event, bring its row into view
  const goTo = (i) => {
    if (!seq.length) return
    const k = Math.max(0, Math.min(seq.length - 1, i))
    setPlay(k)
    const ev = seq[k]
    const u = yearToU(ev.y)
    const [a, b] = view
    const span = Math.min(b - a, 0.16)
    const n0 = Math.min(Math.max(u - span / 2, 0), 1 - span)
    setView([n0, n0 + span])
    if (touchScreen) setCursor(((u - n0) / span) * width) // the bar below names who ruled when it happened
    if (full && ev.kind === 'link') {
      const ys = [rowY[ev.link.from], rowY[ev.link.to]].filter((v) => v !== undefined)
      if (ys.length) body.current?.scrollTo({ top: Math.max(0, (Math.min(...ys) + Math.max(...ys)) / 2 - bodyH / 2), behavior: 'smooth' })
    }
  }
  // the row an item sits in on the timeline: its event type, or for a contact its arrow type (detailed) or the
  // event row it joins (compact)
  const rowOf = (q) => (q.kind === 'event' ? q.t : full ? `link:${q.t}` : LINK_ROW[q.t] || 'contact')
  const rowName = (key) => {
    if (!key) return ''
    if (key.startsWith('link:')) { const T = TYPE[key.slice(5)]; return T ? `${T.icon} ${tr(T.label)}` : '' }
    const T = ROW_TYPES.find((t) => t.id === key)
    return T ? `${T.icon} ${tr(T.label)}` : ''
  }
  // the index one step on (dir = 1 or -1), within one row when key is given; -1 when there is none
  const stepFrom = (i, dir, key) => {
    if (!key) return i + dir >= 0 && i + dir < seq.length ? i + dir : -1
    for (let j = i + dir; j >= 0 && j < seq.length; j += dir) if (rowOf(seq[j]) === key) return j
    return -1
  }
  const step = (dir, key = rowOnly) => { if (play === null) return; const j = stepFrom(play, dir, key); if (j >= 0) goTo(j) }
  // picking an event on the timeline (or in Find) keeps the player in that event's row; ▶ Event player walks all
  const openAt = (ev) => { if (!ev) return; setRowOnly(rowOf(ev)); goTo(seq.indexOf(ev)) }
  // Find: events and contacts open in the event player; dynasties and kings are framed and marked
  const onFind = (r) => {
    const frame = (y0, y1, grow, min) => {
      const u0 = yearToU(y0), u1 = yearToU(y1)
      const span = Math.min(1, Math.max(min, (u1 - u0) * grow))
      const n0 = Math.min(Math.max((u0 + u1) / 2 - span / 2, 0), 1 - span)
      setView([n0, n0 + span])
    }
    if (r.kind === 'event' || r.kind === 'link') {
      const i = seq.findIndex((q) => (r.link ? q.link === r.link : q.kind === 'event' && q.title === r.ev.title && q.y === r.ev.y))
      if (i >= 0) { setRowOnly(rowOf(seq[i])); goTo(i) }
      else frame(r.y0, r.y1, 1, 0.12) // its arrows are switched off: just move there
      return
    }
    setPlay(null); setAuto(false)
    frame(r.y0, r.y1, r.kind === 'track' ? 1.4 : 6, r.kind === 'track' ? 0.02 : 0.03)
    setFound({ id: r.t.id, k: r.k || null, at: Date.now() })
  }
  useEffect(() => {
    if (!found) return
    // detailed view: bring the row into view
    if (full && rowY[found.id] !== undefined) body.current?.scrollTo({ top: Math.max(0, rowY[found.id] - bodyH / 2 + 20), behavior: 'smooth' })
    const t = setTimeout(() => setFound(null), 7000)
    return () => clearTimeout(t)
  }, [found]) // eslint-disable-line react-hooks/exhaustive-deps
  const firstFrom = (u) => { const i = seq.findIndex((ev) => yearToU(ev.y) >= u); return i < 0 ? 0 : i }
  const startPlayer = () => { setRowOnly(null); goTo(cur ? play : firstFrom(v0)) }
  useEffect(() => {
    if (!auto || play === null) return
    const t = setTimeout(() => { const j = stepFrom(play, 1, rowOnly); if (j >= 0) goTo(j); else setAuto(false) }, 3800)
    return () => clearTimeout(t)
  }, [auto, play, seq.length, rowOnly]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (play === null) return
    const k = (e) => {
      if (e.target.closest?.('input, textarea, select, summary, [contenteditable]')) return
      // → ←: next / previous (in the row when the player is kept to one); > <: always within the current event's row
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
      else if (e.key === '>' || e.key === '.') { e.preventDefault(); const key = rowOf(seq[play]); setRowOnly(key); step(1, key) }
      else if (e.key === '<' || e.key === ',') { e.preventDefault(); const key = rowOf(seq[play]); setRowOnly(key); step(-1, key) }
      else if (e.key === ' ') { e.preventDefault(); setAuto((a) => !a) }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [play, seq, view, full, rowY, bodyH, rowOnly]) // eslint-disable-line react-hooks/exhaustive-deps
  const closePlayer = () => { setPlay(null); setAuto(false); setRowOnly(null) }

  // Keep the same tick spacing as the opening stretches so the ruler does not jump between intervals.
  const tickSpan = politicalOpening ? yearToU(650) - yearToU(-650) : v1 - v0
  const tk = ticks(v0, v1, width, tickSpan)
  const selEntry = selected?.entry
  const line = cursor === null ? (touchScreen ? width / 2 : null) : Math.min(cursor, width)
  const showYearZero = !full && line === null && v0 <= yearToU(0) && yearToU(0) <= v1
  const cursorX = showYearZero ? xy(0) : line
  const cursorYear = showYearZero ? 0 : line === null ? null : uToYear(v0 + (line / width) * (v1 - v0))

  // contemporaries at the cursor year
  const contemporaries = useMemo(() => {
    if (cursorYear === null) return []
    const out = []
    for (const l of SHOWN) for (const t of tracks) {
      if (t.lane !== l.id || cursorYear < t.start || cursorYear > t.end) continue
      const k = t.kings?.find(([, a, b]) => cursorYear >= a && cursorYear <= b)
      out.push({ id: t.id, dyn: tr(t.short || t.name), king: k && tr(k[0]), color: t.color })
    }
    return out
  }, [cursorYear, tracks, lang])

  const visLinks = full ? links.filter((l) => types.has(l.type) && rowY[l.from] !== undefined && rowY[l.to] !== undefined) : []
  const toggleArrow = (id) => {
    const next = new Set(types)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    updateArrowTypes(next)
  }
  const updateArrowTypes = (next) => {
    if (cur) {
      const nextSequence = sequence(ALL_EV, next, links)
      const index = nextSequence.findIndex((event) => event.kind === cur.kind && (event.source || event.link) === (cur.source || cur.link))
      if (index < 0) closePlayer()
      else setPlay(index)
    }
    setTypes(next)
  }
  const selectEventRow = (id) => setSelectedEventRow((current) => current === id ? null : id)

  const curX = cur ? xy(cur.y) : null
  const itemOn = (it) => (it.link ? cur?.kind === 'link' && cur.link === it.link : cur?.kind === 'event' && cur.title === it.title && cur.y === it.y)
  const itemSeq = (it) => seq.find((q) => (it.link ? q.link === it.link : q.kind === 'event' && q.title === it.title && q.y === it.y))

  return (
    <div className={`tl tl--${mode} ${touchScreen ? 'tl--touch' : ''}`} ref={wrap}>
      <div className="tl__bar">
        <div className="tl__modes" role="radiogroup" aria-label={tr('Timeline view')}>
          <button role="radio" aria-checked={full} className={full ? 'is-on' : ''} onClick={() => onModeChange('full')} title={tr('Every king named, with arrows for wars, marriages, embassies and trade. Scroll down for all regions.')}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden><path d="M2 4h7M2 8h5M2 12h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M11 3.5c2 1 2 4-1 5" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M9.2 7.4l.9 1.3-1.5.4" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
            {tr('Political')}
          </button>
          <button role="radio" aria-checked={!full} className={!full ? 'is-on' : ''} onClick={() => onModeChange('compact')} title={tr('Kingdoms and events in one chart, no arrows; only the rows with something in the years on screen are shown')}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden><path d="M2 4h9M2 7h6M2 10h10M2 13h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            {tr('Detailed')}
          </button>
        </div>
        <div className="tl__zoom">
          <button onClick={() => setView([0, 1])}>{tr('All')}</button>
          {[['Harappan–Vedic', -2800, -500], ['Mauryas–Guptas', -400, 600], ['Early medieval', 550, 1220], ['Sultanate', 1180, 1530], ['Mughals', 1500, 1860]].map(([n, a, b]) => (
            <button key={n} onClick={() => setView([yearToU(a), yearToU(b)])}>{tr(n)}</button>
          ))}
        </div>
        <div className="tl__actions">
          {full && (
            <details className="tl__arrows" onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
            }} onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.stopPropagation()
                event.currentTarget.open = false
                event.currentTarget.querySelector('summary').focus()
              }
            }}>
              <summary className="tl__findbtn">{tr('Arrows')} <span aria-hidden="true">▾</span></summary>
              <div className="tl__findpop tl__arrow-options" role="group" aria-label={tr('Arrow types')}>
                <label>
                  <input type="checkbox" checked={allArrowsVisible}
                    ref={(input) => { if (input) input.indeterminate = types.size > 0 && !allArrowsVisible }}
                    onChange={(event) => updateArrowTypes(new Set(event.target.checked ? ALL_ARROW_IDS : []))} />
                  {tr('All arrows')}
                </label>
                {LINK_TYPES.map((type) => (
                  <label key={type.id} style={{ '--c': type.color }}>
                    <input type="checkbox" checked={types.has(type.id)} onChange={() => toggleArrow(type.id)} />
                    <span className="tl__arrow-icon" aria-hidden="true">{type.icon}</span>
                    {tr(type.label)}
                  </label>
                ))}
              </div>
            </details>
          )}
          <TimelineFind tracks={shownTracks} events={EVENTS} eventTypes={EVENT_TYPES} links={links} linkTypes={LINK_TYPES} linkTitle={linkTitle} onPick={onFind} />
          <button className={`tl__playbtn ${cur ? 'is-on' : ''}`} onClick={() => (cur ? closePlayer() : startPlayer())} title={tr('Step through every event in order with Next and Back (← → keys)')}>
            {cur ? `✕ ${tr('Close player')}` : `▶ ${tr('Event player')}`}
          </button>
        </div>
      </div>

      <svg width={width + LABEL_W} height={AXIS_H} className="tl__axis">
        <g transform={`translate(${LABEL_W},0)`}>
          {tk.map((t) => (
            <text key={t} x={xy(t)} y={14} className="tl__tick">{t === 0 ? '0' : fmtYear(t, { short: true }).replace(' BCE', ' BC')}</text>
          ))}
          {cursorYear !== null && <g transform={`translate(${cursorX},0)`}><rect x={-30} y={1} width={60} height={18} rx={4} className="tl__cursorlbl" /><text y={14} className="tl__cursortxt">{fmtYear(cursorYear, { short: true }).replace(' BCE', ' BC')}</text></g>}
        </g>
      </svg>

      <div className="tl__body" ref={body} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onPointerLeave={onLeave}>
        <svg width={width + LABEL_W} height={height} className="tl__svg" style={{ '--fs': `${S.fs}px`, '--efs': `${S.efs || S.fs}px` }}>
          <defs>
            {LINK_TYPES.map((t) => (
              <marker key={t.id} id={`ah-${t.id}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill={t.color} />
              </marker>
            ))}
          </defs>
          {lanes.map((l, li) => (
            <rect key={l.id} x={0} y={l.top} width={width + LABEL_W} height={l.rows * l.rh + S.pad * 2} className={`tl__lane ${li % 2 ? 'is-odd' : ''}`} />
          ))}
          {evLane && <rect x={0} y={evLane.top} width={width + LABEL_W} height={evLane.h} className="tl__lane tl__lane--ev" />}
          <g transform={`translate(${LABEL_W},0)`}>
            {tk.map((t) => <line key={t} x1={xy(t)} x2={xy(t)} y1={0} y2={height} className="tl__grid" />)}
            {curX !== null && <line x1={curX} x2={curX} y1={0} y2={height} className="tl__playline" />}

            {/* compact: event rows above the kingdoms (one to three lines per type), each event a box starting at its year */}
            {evLane && evLane.rows.map(({ T, sub, list: row }, ri) => {
              const y = evLane.top + S.pad + ri * S.erow
              return (
                <g key={T.id + sub}>
                  {selectedEventRow === T.id && (
                    <rect x={0} y={y - 1} width={width} height={S.erow} className="tl__eventrow-selected" style={{ '--category-color': T.color }} />
                  )}
                  {sub === 0 && ri > 0 && <line x1={-LABEL_W} x2={width} y1={y - 1.5} y2={y - 1.5} className="tl__evsep" />}
                  {row.map(({ it, px, bx }, i) => {
                    const nx = row[i + 1]?.bx ?? Infinity
                    const lead = bx - px
                    const w = Math.max(5, Math.min(textW(nameOf(it), S.efs) + S.efs + 6, 150, nx - bx - 2)) * barScale
                    const lbl = fit(nameOf(it), w - S.efs - 9, S.efs)
                    return (
                      <g key={it.key} className={`tl__evbox ${itemOn(it) ? 'is-on' : ''} ${it.approx ? 'is-approx' : ''} ${it.link ? 'is-link' : ''}`} style={{ '--c': it.col }} transform={`translate(${bx + panX},${y})`}
                        onMouseEnter={(e) => showTip(e, { title: `${it.ic} ${nameOf(it)}`, sub: `${yearLbl(it.y, it.approx)} · ${tr(it.kindLabel)}`, text: tr(it.text) })}
                        onMouseLeave={() => setTip(null)}
                        onClick={click(() => openAt(itemSeq(it)))}>
                        {lead > 1 && <path d={`M${-lead},${S.ebar} v2 H0`} className="tl__evlead" />}
                        <rect width={w} height={S.ebar} rx={3} />
                        {w >= 13 && <text x={S.efs * 0.6 + 1} y={S.ebar / 2 + S.efs * 0.34} className="tl__evboxicon">{it.ic}</text>}
                        {lbl && <text x={S.efs + 4} y={S.ebar / 2 + S.efs * 0.36} className="tl__evboxlbl">{lbl}</text>}
                      </g>
                    )
                  })}
                </g>
              )
            })}

            {/* dynasty rows with their kings */}
            {lanes.map((l) => l.placed.map(({ t, u0, u1 }) => {
              const a = x(u0), b = x(u1)
              if (b < -40 || a > width + 40) return null
              const y = rowY[t.id]
              const w = Math.max(b - a, 4) * barScale
              const on = !t.ext && selEntry === t.entry
              const dim = selEntry && !on && !t.ext
              const clipId = `tc-${t.id}`
              const bh = barH(t)
              const vis0 = Math.max(a - panX, 0) + panX, vis1 = Math.min(a - panX + w, width) + panX
              const name = tr(t.short || t.name)
              // two lines: name on top, kings in a strip below (each named). one line: kings fill the bar, the
              // dynasty name comes first and each king is named after it where there is room
              const two = S.two && !t.ext
              const nameH = S.fs + 4
              const kTop = two ? y + nameH : y
              const kH = two ? bh - nameH - 1 : bh
              const nameY = two ? y + nameH - 3.5 : y + bh / 2 + S.fs * 0.36
              const kingY = kTop + kH / 2 + S.fs * 0.36
              const shown = fit(name, vis1 - vis0 - 8, S.fs)
              const showName = !!shown
              const nameEnd = two ? -Infinity : vis0 + 5 + textW(shown, S.fs) + 2
              return (
                <g key={t.id} className={`tl__track ${on ? 'is-on' : ''} ${dim ? 'is-dim' : ''} ${t.ext ? 'is-ext' : ''} ${found?.id === t.id && !found.k ? 'is-found' : ''}`} style={{ '--c': t.color }}>
                  <clipPath id={clipId}><rect x={a} y={y} width={w} height={bh} rx={full ? 5 : 3} /></clipPath>
                  <rect x={a} y={y} width={w} height={bh} rx={full ? 5 : 3} className="tl__trackbg"
                    onClick={t.ext ? undefined : click(() => onSelect(t.entry, t.part || null))}
                    onMouseEnter={(e) => showTip(e, { title: tr(t.name), sub: `${fmtYear(t.start)} – ${fmtYear(t.end)}${t.ext ? ` · ${tr('outside India')}` : ''}` })}
                    onMouseLeave={() => setTip(null)} />
                  {(t.kings || []).map(([kn, ka, kb], ki) => {
                    const ka_ = a + (xy(ka) - a) * barScale
                    const kb_ = a + (xy(Math.max(kb, ka + 0.5)) - a) * barScale
                    if (kb_ < -10 || ka_ > width + 10) return null
                    const kw = Math.max(kb_ - ka_, 1.5 * barScale)
                    const kOn = on && selected?.part && (t.part ? selected.part === t.part : partAt(BY_ID[t.entry], (ka + kb) / 2) === selected.part)
                    const sx = Math.max(ka_ - panX, 0) + panX, ex = Math.min(ka_ - panX + kw, width) + panX
                    return (
                      <g key={ki} clipPath={`url(#${clipId})`}>
                        <rect x={ka_} y={kTop} width={kw} height={kH} className={`tl__king ${ki % 2 ? 'is-alt' : ''} ${kOn ? 'is-on' : ''} ${found?.id === t.id && found.k === kn ? 'is-found' : ''}`}
                          onClick={t.ext ? undefined : click(() => onSelect(t.entry, t.part || partAt(BY_ID[t.entry], (ka + kb) / 2) || null))}
                          onMouseEnter={(e) => showTip(e, { title: tr(kn), sub: `${tr(t.name)} · ${fmtYear(ka)}${kb !== ka ? ` – ${fmtYear(kb)}` : ''}` })}
                          onMouseLeave={() => setTip(null)} />
                        {(() => {
                          // one-line bars: start after the dynasty name; the king's name is shortened to its strip
                          const lx = Math.max(sx, nameEnd) + 4
                          const kl = fit(tr(kn), ex - lx - 3, S.fs)
                          return kl && <text x={lx} y={kingY} className={`tl__kinglbl ${kOn ? 'is-on' : ''} ${two ? '' : 'is-inline'}`} pointerEvents="none">{kl}</text>
                        })()}
                      </g>
                    )
                  })}
                  <g clipPath={`url(#${clipId})`} pointerEvents="none">
                    {showName && <text x={vis0 + 5} y={nameY} className="tl__dyn">{shown}</text>}
                  </g>
                </g>
              )
            }))}

            {/* interaction arrows (detailed view only) */}
            {visLinks.map((l, i) => {
              const lx = xy(l.y)
              if (lx < -20 || lx > width + 20) return null
              const hf = barH(TRACK_BY_ID[l.from]) / 2, ht = barH(TRACK_BY_ID[l.to]) / 2
              const ya = rowY[l.from] + hf, yb = rowY[l.to] + ht
              const down = yb > ya
              const y1 = ya + (down ? hf : -hf), y2 = yb + (down ? -ht - 1 : ht + 1)
              const bow = (i % 2 ? 1 : -1) * Math.min(46, 12 + Math.abs(y2 - y1) * 0.18)
              const d = Math.abs(y2 - y1) < 2
                ? `M-14,${y1} C-6,${y1 - 18} 6,${y1 - 18} 14,${y1}`
                : `M0,${y1} C${bow},${y1 + (y2 - y1) * 0.3} ${bow},${y1 + (y2 - y1) * 0.7} 0,${y2}`
              const T = TYPE[l.type]
              const playing = cur?.kind === 'link' && cur.link === l
              const rel = playing || (!cur && (!selEntry || [l.from, l.to].some((id) => TRACK_BY_ID[id]?.entry === selEntry)))
              const mid = { x: bow * 0.75, y: (y1 + y2) / 2 }
              const target = TRACK_BY_ID[l.to]
              const source = TRACK_BY_ID[l.from]
              const go = target && !target.ext ? target : source
              const endpoints = `${tr(source.name)} → ${tr(target.name)}`
              return (
                <g key={i} transform={`translate(${lx},0)`} className={`tl__link tl__link--${l.type} ${rel ? '' : 'is-faint'} ${playing ? 'is-play' : ''} ${rel && selEntry ? 'is-focus' : ''}`} style={{ '--c': T.color }}
                  onMouseEnter={(e) => showTip(e, { title: `${T.icon} ${tr(T.label)} · ${fmtYear(l.y)}`, sub: `${endpoints} · ${tr(l.label)}`, link: true })}
                  onMouseLeave={() => setTip(null)}
                  onClick={click(() => go && !go.ext && onSelect(go.entry, go.part || partAt(BY_ID[go.entry], l.y) || null))}>
                  <path d={d} className="tl__linkhit" />
                  <path d={d} className="tl__linkpath" markerEnd={`url(#ah-${l.type})`} />
                  {rel && <circle r={2.6} className="tl__linkdot"><animateMotion dur={`${1.6 + (i % 5) * 0.25}s`} repeatCount="indefinite" path={d} /></circle>}
                  <g transform={`translate(${mid.x},${mid.y})`} className="tl__linkicon"><circle r={7.5} /><text y={3.4}>{T.icon}</text></g>
                </g>
              )
            })}

            {cursorX !== null && <line x1={cursorX} x2={cursorX} y1={0} y2={height} className="tl__cursor" />}
          </g>
          {evLane && (
            <g className="tl__eventrail" transform={`translate(0,${evLane.top})`}>
              <rect width={LABEL_W} height={evLane.h} className="tl__eventrail-bg" />
              <line x1={LABEL_W - 0.5} x2={LABEL_W - 0.5} y2={evLane.h} className="tl__eventrail-edge" />
              {evLane.rows.map(({ T, first }, ri) => first && (
                <g key={T.id} className="tl__eventrail-label" role="button" tabIndex={0}
                  aria-label={tr(T.short || T.label)} aria-pressed={selectedEventRow === T.id}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={() => selectEventRow(T.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      event.stopPropagation()
                      selectEventRow(T.id)
                    }
                  }}
                  transform={`translate(${narrow ? 4 : 8},${S.pad + ri * S.erow + S.ebar / 2})`} style={{ '--category-color': T.color }}>
                  <title>{tr(T.label)}</title>
                  <rect x={0.5} y={-(S.erow - 2) / 2} width={LABEL_W - (narrow ? 9 : 17)} height={S.erow - 2} rx={5} />
                  <circle cx={narrow ? 8 : 10} r={2.75} />
                  <text x={narrow ? 15 : 20} dominantBaseline="central">{tr(T.short || T.label)}</text>
                </g>
              ))}
            </g>
          )}
          {lanes.map((l) => (
            <g key={l.id} transform={`translate(0,${l.top})`}>
              <rect width={LABEL_W - 4} height={l.rows * l.rh + S.pad * 2} className="tl__lanelblbg" />
              {narrow && full
                ? <text className="tl__lanelbl">{twoLines(tr(l.label)).map((t, i) => <tspan key={i} x={6} y={S.pad + 15 + i * 14}>{t}</tspan>)}</text>
                : <text x={narrow ? 6 : 10} y={full ? S.pad + 15 : S.pad + l.rh / 2 + 2} className="tl__lanelbl">{tr(l.label)}</text>}
            </g>
          ))}
        </svg>
      </div>

      {cur && (
        <div className="tl__player" style={{ '--c': (ETYPE[cur.t] || TYPE[cur.t]).color }} onPointerDown={(e) => e.stopPropagation()}>
          <div className="tl__ptop">
            <span className="tl__ptype">{(ETYPE[cur.t] || TYPE[cur.t]).icon} {tr((ETYPE[cur.t] || TYPE[cur.t]).label)}</span>
            <span className="tl__pyear">{yearLbl(cur.y, cur.approx)}</span>
            <span className="tl__pcount">{rowOnly
              ? `${seq.slice(0, play + 1).filter((q) => rowOf(q) === rowOnly).length} / ${seq.filter((q) => rowOf(q) === rowOnly).length}`
              : `${play + 1} / ${seq.length}`}</span>
            <button className="tl__px" onClick={closePlayer} aria-label={tr('Close the player')}>✕</button>
          </div>
          <div className="tl__prow" role="radiogroup" aria-label={tr('Which events Next and Back go through')}>
            <button role="radio" aria-checked={!!rowOnly} className={rowOnly ? 'is-on' : ''} onClick={() => setRowOnly(rowOf(cur))} title={tr('Next and Back stay in this row (> and < keys)')}>{tr('Only {row}', { row: rowName(rowOf(cur)) })}</button>
            <button role="radio" aria-checked={!rowOnly} className={!rowOnly ? 'is-on' : ''} onClick={() => setRowOnly(null)} title={tr('Next and Back go through every event in order')}>{tr('All events')}</button>
          </div>
          <b className="tl__ptitle">{tr(cur.title)}</b>
          {cur.text && <p className="tl__ptext">{tr(cur.text)}</p>}
          {cur.kind === 'link' && cur.who.length > 0 && <p className="tl__ptext">{cur.who.map((n) => tr(n)).join(' → ')}</p>}
          <div className="tl__pctl">
            <button onClick={() => step(-1)} disabled={stepFrom(play, -1, rowOnly) < 0} title={tr(rowOnly ? 'Previous in this row (← or <)' : 'Previous event (←)')}>‹ {tr('Back')}</button>
            <button className="tl__pplay" onClick={() => setAuto((a) => !a)} title={tr('Play / pause (space)')}>{auto ? `❚❚ ${tr('Pause')}` : `▶ ${tr('Play')}`}</button>
            <button onClick={() => step(1)} disabled={stepFrom(play, 1, rowOnly) < 0} title={tr(rowOnly ? 'Next in this row (→ or >)' : 'Next event (→)')}>{tr('Next')} ›</button>
            {cur.e && <button className="tl__popen" onClick={() => { closePlayer(); onOpenNotes(cur.e, cur.p || null, tr(cur.kind === 'event' ? cur.title : cur.link.label), cur.kind === 'event' ? 'events' : 'links') }}>{tr('Open notes')} →</button>}
          </div>
          <div className="tl__pbar"><i style={{ width: `${((play + 1) / seq.length) * 100}%` }} /></div>
        </div>
      )}

      <div className="tl__nav" {...navDock.dockProps} onPointerDown={(e) => e.stopPropagation()}>
        <span className="tl__navgrip" {...navDock.handleProps}><i /><i /><i /><i /><i /><i /></span>
        <div className="tl__navgrp" aria-label={tr('Move through time')}>
          <button onClick={() => panBy(-0.35)} title={tr('Earlier (shift+scroll up)')}>◀</button>
          <button onClick={() => panBy(0.35)} title={tr('Later (shift+scroll down)')}>▶</button>
        </div>
        <div className="tl__navgrp" aria-label={tr('Zoom')}>
          <button onClick={() => zoomAt(1 / 1.6)} title={tr('Zoom in (ctrl+scroll or pinch)')}>＋</button>
          <button onClick={() => zoomAt(1.6)} title={tr('Zoom out (ctrl+scroll or pinch)')}>－</button>
        </div>
        {(full || overflows) && (
          <div className="tl__navgrp" aria-label={tr('Move between regions')}>
            <button onClick={() => scrollRows(-220)} title={tr('Up (scroll)')}>▲</button>
            <button onClick={() => scrollRows(220)} title={tr('Down (scroll)')}>▼</button>
          </div>
        )}
        <button className="tl__navfit" onClick={() => setView([0, 1])} title={tr('Show all years')}>{tr('Fit all')}</button>
      </div>

      {!full && <ZoomTip />}

      <div className="tl__now">
        {cursorYear !== null && contemporaries.length > 0 ? (
          <>
            <b>{fmtYear(cursorYear)}</b>
            {contemporaries.map((c) => (
              <span key={c.id}><i style={{ background: c.color }} />{c.dyn}{c.king ? `: ${c.king}` : ''}</span>
            ))}
          </>
        ) : touchScreen && cursorYear !== null ? (
          <><b>{fmtYear(cursorYear)}</b><span className="tl__hint">{tr('No kingdom on the chart in this year')}</span></>
        ) : <span className="tl__hint">{tr(full
          ? 'Hover to see who ruled at the same time · scroll up/down to move between regions · scroll sideways, shift+scroll or drag to move through time · ctrl+scroll or pinch to zoom · click a bar, king, arrow or event'
          : 'Hover to see who ruled at the same time · scroll sideways, shift+scroll or drag to move through time · scroll up/down to move between rows · ctrl+scroll or pinch to zoom · click a bar, king or event')}</span>}
      </div>

      {tip && (
        <div className={`tl__tip ${tip.content.link ? 'is-link' : ''}`} style={{ left: Math.min(tip.x + 14, width + LABEL_W - 320), top: tip.y + 18 }}>
          <b>{tip.content.title}</b>
          <span>{tip.content.sub}</span>
          {tip.content.text && <span className="tl__tiptext">{tip.content.text}</span>}
        </div>
      )}
    </div>
  )
}
