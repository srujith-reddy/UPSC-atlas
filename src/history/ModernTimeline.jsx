import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom'
import Quiz, { QuizButton, pickOne, shuffle, useQuiz } from '../quiz/Quiz.jsx'
import { Link as RouterLink } from 'react-router-dom'
import { COLUMNS as BASE_COLUMNS, ERAS, EVENTS as BASE_EVENTS } from '../data/modern-history.js'
import { useAccount } from '../AccountContext.jsx'
import { PERSONAL, TEXT_MAX, YEAR_MAX, YEAR_MIN, cleanEvent, deleteUserEvent, saveUserEvent, useUserEvents, useUserEventsStatus, useUserEventsSync } from './userEvents.js'

// Modern Indian history (1415–1950, plus the last European exits) as a horizontal timeline: years run left to right,
// and each kind of event (Europeans, Treaties, Wars...) has its own row, ordered by when that kind first appears.
// Clicking an event opens its description beside the timeline; clicking a year opens a summary of that year.
// The List view shows the same events year by year (the default on phones, where the panel becomes a bottom sheet).

// A signed-in user's own events (userEvents.js) join the built-in ones: rebuild() recomputes these indexes whenever
// they change, before the page renders. A "Personal" row appears once the user has an event in it.
const PERSONAL_COL = { id: PERSONAL, label: 'Personal: my own events', short: 'Personal', color: '#d6a35c' }
const KNOWN_COLS = new Set([...BASE_COLUMNS.map((c) => c.id), PERSONAL])
let COLUMNS, EVENTS, COL, BYID, CHILDREN, SORTED, YEARS, BY_YEAR, FIRST, COUNT, LAST, GGS
function rebuild(mine) {
  EVENTS = [...BASE_EVENTS, ...mine.map((e) => (KNOWN_COLS.has(e.col) ? e : { ...e, col: PERSONAL }))]
  COLUMNS = EVENTS.some((e) => e.col === PERSONAL) ? [...BASE_COLUMNS, PERSONAL_COL] : BASE_COLUMNS
  COL = new Map(COLUMNS.map((c) => [c.id, c]))
  BYID = new Map(EVENTS.map((e) => [e.id, e]))
  CHILDREN = new Map()
  for (const e of EVENTS) for (const [f, why] of e.from || []) {
    if (!CHILDREN.has(f)) CHILDREN.set(f, [])
    CHILDREN.get(f).push([e.id, why])
  }
  const colOrder = new Map(COLUMNS.map((c, i) => [c.id, i]))
  SORTED = EVENTS.map((e, i) => [e, i]).sort((a, b) => a[0].y - b[0].y || colOrder.get(a[0].col) - colOrder.get(b[0].col) || a[1] - b[1]).map(([e]) => e)
  YEARS = [...new Set(SORTED.map((e) => e.y))]
  BY_YEAR = new Map(YEARS.map((y) => [y, SORTED.filter((e) => e.y === y)]))
  FIRST = new Map(); COUNT = new Map()
  for (const e of SORTED) { if (!FIRST.has(e.col)) FIRST.set(e.col, e.y); COUNT.set(e.col, (COUNT.get(e.col) || 0) + 1) }
  LAST = YEARS[YEARS.length - 1]
  GGS = SORTED.filter((e) => e.col === 'gg')
}
rebuild([])
const ERA_OF = (y) => { let k = 0; ERAS.forEach((er, i) => { if (y >= er.from) k = i }); return k }
const eraRange = (i) => { const to = ERAS[i + 1] ? ERAS[i + 1].from - 1 : LAST; return to === ERAS[i].from ? `${to}` : `${ERAS[i].from}–${to}` }
const ggAt = (y) => GGS.filter((g) => g.y < y && (g.y2 ?? g.y) >= y).pop() // the Governor-General still in office in year y
const span = (e) => (e.y2 && e.y2 !== e.y ? `${e.y}–${e.y2}` : `${e.y}`)
const inCol = (id) => SORTED.filter((e) => e.col === BYID.get(id).col)
const firstSentence = (t) => { const m = t.match(/^.*?[.!?](\s|$)/); return m ? m[0].trim() : t }

const BOX_POS = new Map() // where each history entry's timeline was scrolled, for Back from another page
const YEAR_W = 96 // the List view's year gutter

function useStoredSet(key) {
  const [set, setSet] = useState(() => {
    try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return new Set(v.filter((id) => KNOWN_COLS.has(id))) } catch { return new Set() }
  })
  const save = (next) => { setSet(next); try { localStorage.setItem(key, JSON.stringify([...next])) } catch { /* private mode */ } }
  return [set, save]
}

const isPhone = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches

export default function ModernTimeline() {
  const { user } = useAccount()
  const userId = user?.id ?? null
  useUserEventsSync(userId)
  const mine = useUserEvents(userId)
  // the indexes are rebuilt during render (before any child reads them); `ver` tells memoised views they changed
  const ver = useMemo(() => { rebuild(mine); return mine }, [mine])
  // the add / edit form: null, { id: null } for a new event, or { id } to edit one of the user's events
  const [form, setForm] = useState(null)
  // the quiz (src/quiz/Quiz.jsx): its progress lasts the visit, and whether it is open belongs to the history entry
  const quiz = useQuiz('mh-quiz')
  const hideQuiz = () => { if (quiz.open) quiz.setOpen(false) }
  const [params, setParams] = useSearchParams()
  // List is the default view; the Timeline tab sets view=track
  const view = params.get('view') === 'track' ? 'track' : 'list'
  const sel = BYID.has(params.get('e')) ? params.get('e') : null
  const selYear = !sel && BY_YEAR.has(Number(params.get('y'))) ? Number(params.get('y')) : null
  const activeYear = sel ? BYID.get(sel).y : selYear
  const set = (patch) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) (v == null || v === '' ? next.delete(k) : next.set(k, String(v)))
    setParams(next, { replace: true })
  }
  // "back": opening an event from a year's box remembers that box, its scroll and the timeline's scroll,
  // so Back returns to exactly that view. Opening an event any other way forgets it.
  const [back, setBack] = useState(null)
  const restore = useRef(null)
  const scrollBox = () => document.querySelector('.mh-main > .mh-scroll')
  const select = (id) => { setBack(null); setForm(null); hideQuiz(); set({ e: id, y: null }) }
  const selectFromYear = (id) => {
    const box = scrollBox()
    setBack({ y: selYear, panel: document.querySelector('.mh-detail--year .mh-detail__body')?.scrollTop || 0, left: box?.scrollLeft || 0, top: box?.scrollTop || 0 })
    set({ e: id, y: null })
  }
  const goBack = () => {
    if (!back) return
    restore.current = { ...back, at: Date.now() } // used by the timeline and the year box as they reopen
    setBack(null)
    if (back.quiz) { quiz.setOpen(true); set({ y: null, e: null }); return }
    set({ y: back.y, e: null })
  }
  // "Open this event" from the quiz: Back returns to the same question, with the timeline where it was
  const selectFromQuiz = (id) => {
    const box = scrollBox()
    setBack({ quiz: true, left: box?.scrollLeft || 0, top: box?.scrollTop || 0 })
    hideQuiz(); setForm(null)
    set({ e: id, y: null })
  }
  const selectYear = (y) => { setBack(null); setForm(null); hideQuiz(); set({ y: selYear === y ? null : y, e: null }) }
  const close = () => { setBack(null); setForm(null); hideQuiz(); set({ e: null, y: null }) }
  const openForm = (f) => { setBack(null); setMinimised(false); hideQuiz(); setForm(f); set({ e: null, y: null }) }
  const toggleQuiz = () => {
    if (quiz.open) { hideQuiz(); return }
    setBack(null); setMinimised(false); setForm(null)
    quiz.setOpen(true)
    set({ e: null, y: null })
  }

  // Coming back to the timeline from another page (browser or site Back) puts it where it was scrolled.
  const { key: locKey } = useLocation()
  const navType = useNavigationType()
  const keyRef = useRef(locKey); keyRef.current = locKey
  const viewRef = useRef(view); viewRef.current = view
  useState(() => {
    const pos = navType === 'POP' && BOX_POS.get(`${locKey}:${view}`)
    if (pos) restore.current = { ...pos, at: Date.now() }
  })
  const saveBox = () => {
    const box = scrollBox()
    if (box) BOX_POS.set(`${keyRef.current}:${viewRef.current}`, { left: box.scrollLeft, top: box.scrollTop })
    if (BOX_POS.size > 100) BOX_POS.delete(BOX_POS.keys().next().value)
  }
  useLayoutEffect(() => saveBox, []) // also saved when the page closes (the boxes are still on screen here)
  const [hidden, setHidden] = useStoredSet('mh-hidden-cols')
  const [query, setQuery] = useState('')
  const [minimised, setMinimised] = useState(false)

  const q = query.trim().toLowerCase()
  const matches = useMemo(() => {
    if (!q) return null
    return new Set(EVENTS.filter((e) => [e.t, e.w, e.p, e.d, String(e.y), ...(e.k || [])].join(' ').toLowerCase().includes(q)).map((e) => e.id))
  }, [q, ver])
  const related = useMemo(() => {
    if (!sel) return new Set()
    return new Set([...(BYID.get(sel).from || []).map(([f]) => f), ...(CHILDREN.get(sel) || []).map(([c]) => c)])
  }, [sel, ver])

  // Keyboard: Esc closes; up/down step through the same column (an event) or to the next year (a year).
  useEffect(() => {
    const onKey = (ev) => {
      if (ev.target.closest?.('input, textarea, select')) return
      if (ev.key === 'Escape' && form && !sel && !selYear) { setForm(null); return }
      if (ev.key === 'Escape' && quiz.open && !sel && !selYear) { hideQuiz(); return }
      if (ev.key === 'Escape' && (sel || selYear)) { if (sel && back) goBack(); else close() }
      const keys = view === 'track' ? { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 } : { ArrowDown: 1, ArrowUp: -1 }
      const step = keys[ev.key]
      if (!step) return
      if (sel) {
        const list = inCol(sel); const n = list[list.findIndex((e) => e.id === sel) + step]
        if (n) { ev.preventDefault(); select(n.id) }
      } else if (selYear) {
        const n = YEARS[YEARS.indexOf(selYear) + step]
        if (n) { ev.preventDefault(); set({ y: n }) }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const [zoomInfo, setZoomInfo] = useState(null)
  const toggle = (id) => { const n = new Set(hidden); n.has(id) ? n.delete(id) : n.add(id); setHidden(n) }
  const shown = COLUMNS.filter((c) => !hidden.has(c.id)).length
  const quizOpen = Boolean(quiz.open && !sel && !selYear && !form)
  const open = sel || selYear || form || quizOpen

  return (
    <div className="mh">
      <header className="mh-bar">
        <div className="mh-bar__title">
          <span className="mh-eyebrow">Essentials · Modern India</span>
          <h1>Modern Indian History Timeline</h1>
          <p><b>{YEARS[0]}–{LAST}</b><i />{EVENTS.length} events<i />{COLUMNS.length} topics<i />{ERAS.length} periods</p>
        </div>
        <div className="env-tabs" role="tablist">
          <button role="tab" aria-selected={view === 'track'} className={view === 'track' ? 'is-on' : ''} onClick={() => set({ view: 'track' })}>Timeline</button>
          <button role="tab" aria-selected={view === 'list'} className={view === 'list' ? 'is-on' : ''} onClick={() => set({ view: 'list' })}>List</button>
        </div>
      </header>

      <div className="mh-tools">
        <label className="mh-search">
          <svg viewBox="0 0 20 20" aria-hidden><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M13 13l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          <input type="search" placeholder="Search events, people, years…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search the timeline" />
          {matches && <span className="mh-count">{matches.size}</span>}
        </label>
        {view === 'list' && <EraJump />}
        {view === 'track' && <YearZoom info={zoomInfo} />}
        <ColumnMenu hidden={hidden} toggle={toggle} setHidden={setHidden} shown={shown} />
        <QuizButton quiz={{ ...quiz, open: quizOpen }} onClick={toggleQuiz} />
        <button className={`mh-add-btn${form && !form.id ? ' is-on' : ''}`} onClick={() => (form && !form.id ? setForm(null) : openForm({ id: null }))}
          aria-expanded={Boolean(form && !form.id)} title="Add an event that is missing from the timeline">
          <span aria-hidden>+</span> Add<span className="mh-add-btn__long"> an event</span>{mine.length > 0 && <b>{mine.length}</b>}
        </button>
        <span className="mh-tip">{view === 'track' ? 'Zoom the years with − / + / Fit or ctrl + wheel · scroll or drag sideways · click a title for its story, empty space for that year' : 'Click a year to see everything in it · click an event for its full story'}</span>
      </div>

      <div className={`mh-main ${open ? 'has-detail' : ''} ${open && minimised ? 'is-min' : ''}`} onScrollCapture={(ev) => { if (ev.target.classList?.contains('mh-scroll')) saveBox() }}>
        {view === 'track'
          ? <Overview ver={ver} hidden={hidden} matches={matches} sel={sel} activeYear={activeYear} select={select} selectYear={selectYear} onZoomInfo={setZoomInfo} />
          : <List ver={ver} hidden={hidden} toggle={toggle} setHidden={setHidden} matches={matches} sel={sel} activeYear={activeYear} selYear={selYear} related={related} select={select} selectYear={selectYear} restore={restore} />}
        {sel && <Detail id={sel} select={(id) => set({ e: id, y: null })} selectYear={selectYear} close={close} minimised={minimised} setMinimised={setMinimised} back={back} goBack={goBack} onEdit={(id) => openForm({ id })} userId={userId} />}
        {selYear && <YearPanel y={selYear} hidden={hidden} select={selectFromYear} setYear={(y) => set({ y })} close={close} minimised={minimised} setMinimised={setMinimised} restore={restore} />}
        {quizOpen && <MhQuiz quiz={quiz} hidden={hidden} close={hideQuiz} minimised={minimised} setMinimised={setMinimised} open={selectFromQuiz} />}
        {form && !sel && !selYear && <EventForm key={form.id || 'new'} id={form.id} user={user} close={() => setForm(null)} minimised={minimised} setMinimised={setMinimised} select={select} />}
      </div>
    </div>
  )
}

// The Timeline view's year zoom: −, a slider, + and Fit, with the years on screen (see Overview)
const zoomTo = (detail) => window.dispatchEvent(new CustomEvent('mh-zoom', { detail }))
function YearZoom({ info }) {
  return (
    <div className="mh-zoomctl" role="group" aria-label="Zoom the years">
      <span className="mh-zoomctl__lbl">Zoom years</span>
      <button type="button" onClick={() => zoomTo({ step: -1 })} aria-label="Zoom out: more years on screen" title="Zoom out (ctrl + wheel)">−</button>
      <input type="range" min="0" max="1000" value={Math.round((info?.t ?? 0.5) * 1000)} onChange={(e) => zoomTo({ t: e.target.value / 1000 })} aria-label="Zoom level" />
      <button type="button" onClick={() => zoomTo({ step: 1 })} aria-label="Zoom in: fewer years, more room" title="Zoom in (ctrl + wheel)">+</button>
      <button type="button" className={info?.fit ? 'is-on' : ''} onClick={() => zoomTo({ fit: true })} title="All years on one screen">Fit</button>
      {info && <span className="mh-zoomctl__range" aria-live="polite">{info.from}–{info.to}</span>}
    </div>
  )
}

function EraJump() {
  const go = (i) => document.getElementById(`mh-era-list-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return (
    <select className="mh-era-jump" value="" onChange={(e) => go(e.target.value)} aria-label="Jump to a period">
      <option value="" disabled>Jump to a period…</option>
      {ERAS.map((er, i) => <option key={er.from} value={i}>{eraRange(i)} · {er.label}</option>)}
    </select>
  )
}

function ColumnMenu({ hidden, toggle, setHidden, shown }) {
  const ref = useRef(null)
  useEffect(() => {
    const off = (ev) => { if (ref.current && !ref.current.contains(ev.target)) ref.current.open = false }
    document.addEventListener('pointerdown', off)
    return () => document.removeEventListener('pointerdown', off)
  }, [])
  return (
    <details className="mh-cols" ref={ref}>
      <summary>Topics <b>{shown}/{COLUMNS.length}</b></summary>
      <div className="mh-cols__pop">
        <div className="mh-cols__acts">
          <span>In order of first appearance</span>
          <button onClick={() => setHidden(new Set())}>Show all</button>
          <button onClick={() => setHidden(new Set(COLUMNS.map((c) => c.id)))}>Hide all</button>
        </div>
        {COLUMNS.map((c) => (
          <label key={c.id} className="mh-cols__row">
            <input type="checkbox" checked={!hidden.has(c.id)} onChange={() => toggle(c.id)} />
            <i style={{ background: c.color }} />
            <span>{c.label}</span>
            <small>{FIRST.get(c.id)}</small>
            <button className="mh-cols__only" onClick={(ev) => { ev.preventDefault(); setHidden(new Set(COLUMNS.filter((x) => x.id !== c.id).map((x) => x.id))) }}>only</button>
          </label>
        ))}
      </div>
    </details>
  )
}

function Card({ e, sel, related, matches, select, showCol }) {
  const c = COL.get(e.col)
  const cls = ['mh-card', e.mine && 'is-mine', sel === e.id && 'is-sel', related.has(e.id) && 'is-rel', matches && !matches.has(e.id) && 'is-dim'].filter(Boolean).join(' ')
  return (
    <button id={`mh-ev-${e.id}`} className={cls} style={{ '--c': c.color }} onClick={(ev) => { ev.stopPropagation(); select(e.id) }} title={e.t}>
      {(showCol || e.mine) && <small className="mh-card__col">{showCol && c.short}{e.mine && <span className="mh-mine">Yours</span>}</small>}
      <em>{e.t}</em>
      {(e.y2 || e.d) && <span className="mh-card__when">{e.col === 'gg' ? span(e) : e.d || span(e)}</span>}
    </button>
  )
}

function EraBand({ i, view }) {
  return (
    <div id={`mh-era-${view}-${i}`} className="mh-era">
      <div className="mh-era__in">
        <span className="mh-era__no">Period {i + 1}</span>
        <span className="mh-era__range">{eraRange(i)}</span>
        <strong>{ERAS[i].label}</strong>
        <p>{ERAS[i].blurb}</p>
      </div>
    </div>
  )
}

// Back from an event: put the timeline exactly where it was instead of jumping to the year.
// A short window rather than a one-shot flag: effects can run twice (React's development check).
const fresh = (restore) => { const r = restore?.current; return r && Date.now() - r.at < 800 ? r : null }
function takeRestore(restore, box) {
  const r = fresh(restore)
  if (!r || !box) return false
  box.scrollTo({ left: r.left, top: r.top, behavior: 'instant' })
  return true
}

function useScrollToActive(scroller, sel, activeYear, deps, restore) {
  const jumped = useRef(false) // the first jump (opening a shared link) is instant, later ones glide
  useEffect(() => {
    const box = scroller.current
    if (takeRestore(restore, box)) return
    const el = sel ? document.getElementById(`mh-ev-${sel}`) : activeYear ? document.getElementById(`mh-y-${activeYear}`) : null
    if (!el || !box) return
    const b = box.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    // For a picked year, bring its first event into view sideways too, so the row never looks empty.
    const card = sel ? el : el.querySelector('.mh-card')
    const rc = card ? card.getBoundingClientRect() : r
    const head = 64
    const offX = card && (rc.left < b.left + YEAR_W || rc.right > b.right)
    const phone = isPhone() // the bottom sheet covers the lower part of the screen there
    const offY = r.top < b.top + head || r.top > (phone ? b.top + b.height * 0.22 : b.bottom - 80)
    if (offY || offX) {
      box.scrollTo({
        top: offY ? box.scrollTop + (r.top - b.top) - (phone ? 56 : Math.min(b.height / 3, 220)) : box.scrollTop,
        left: offX ? box.scrollLeft + (rc.left - b.left) - YEAR_W - 24 : box.scrollLeft,
        behavior: jumped.current ? 'smooth' : 'instant',
      })
    }
    jumped.current = true
  }, [sel, activeYear, ...deps]) // eslint-disable-line react-hooks/exhaustive-deps
}


// The Timeline view: one column for every year that has an event (runs of years with none fold into a thin hatched
// gap), one row for each kind of event. Every event is a box inside exactly its year's column (an event over several
// years runs from its first year's column to the end of its last), and its title is written inside the box: wrapped
// onto two or three lines where the row has room, cut with … where it has not (hover or click for all of it, or zoom in).
// Zoom: the toolbar's − / slider / + / Fit, ctrl or cmd + wheel, or a pinch; the wheel and a drag move along the years.
const ZOOMS = [0.1, 0.2, 0.35, 0.5, 0.7, 1, 1.4, 2, 3]
const ZMAX = 3
const MIN_COL = 34 // px a year column gets at zoom 1 at the least (room for its label)
const CAP_COL = 230 // px a year column may grow to at zoom 1, to fit its titles
let measureCtx = null
function textWidth(text, font) {
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d')
  measureCtx.font = font
  return measureCtx.measureText(text).width
}
const endOf = (e) => (e.y2 && e.y2 > e.y ? e.y2 : e.y)

function Overview({ ver, hidden, matches, sel, activeYear, select, selectYear, onZoomInfo }) {
  const wrap = useRef(null)
  const scroller = useRef(null)
  const [size, setSize] = useState(null)
  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const [zoom, setZoomRaw] = useState(() => Number(sessionStorage.getItem('mh-zoom2')) || 1)
  const [tip, setTipNow] = useState(null)
  const tipTimer = useRef(0)
  const setTip = (l) => { clearTimeout(tipTimer.current); if (!l) setTipNow(null); else tipTimer.current = setTimeout(() => setTipNow(l), 650) }
  useEffect(() => () => clearTimeout(tipTimer.current), [])

  const rows = COLUMNS.filter((c) => !hidden.has(c.id))
  const phone = (size?.w || 1000) < 640
  const LANE = phone ? 78 : 200
  const TOP = 48 // period band + year labels
  const BAR = 12 // room for the horizontal scrollbar
  const PAD = 16
  const viewW = size ? size.w - LANE : 800

  // what each row holds, year by year
  const base = useMemo(() => {
    const shown = new Set(rows.map((c) => c.id))
    const evs = SORTED.filter((e) => shown.has(e.col))
    const years = [...new Set(evs.flatMap((e) => [e.y, endOf(e)]))].sort((a, b) => a - b)
    const perRow = new Map()
    for (const c of rows) {
      const mine = evs.filter((e) => e.col === c.id)
      const spans = mine.filter((e) => endOf(e) > e.y)
      const singles = new Map()
      for (const e of mine) if (endOf(e) === e.y) singles.set(e.y, [...(singles.get(e.y) || []), e])
      // lines the row needs at the least (overlapping spans + one for that year's single events) and ideally (all stacked)
      let minNeed = 1, ideal = 1
      for (const y of years) {
        const live = spans.filter((s) => s.y <= y && endOf(s) >= y).length
        const n = singles.get(y)?.length || 0
        minNeed = Math.max(minNeed, live + (n ? 1 : 0))
        ideal = Math.max(ideal, live + n)
      }
      perRow.set(c.id, { spans, singles, minNeed, ideal })
    }
    return { evs, years, perRow }
  }, [hidden, ver]) // eslint-disable-line react-hooks/exhaustive-deps

  // heights: the rows share the screen height; each gets the lines it needs, and spare height lets titles wrap
  const rowsLay = useMemo(() => {
    if (!size) return null
    const avail = size.h - TOP - BAR
    // the largest text that lets every row fit; if even the smallest does not, the rows scroll up and down
    const sumMin = rows.reduce((n, c) => n + base.perRow.get(c.id).minNeed, 0)
    const sizes = [
      { fs: phone ? 11 : 11.5, lh: 1.22, lane: 19, pad: 4 }, { fs: 11, lh: 1.15, lane: 17, pad: 2 }, { fs: 10.5, lh: 1.15, lane: 16, pad: 2 },
      { fs: 9.5, lh: 1.15, lane: 15, pad: 2 }, { fs: 9, lh: 1.1, lane: 14, pad: 2 },
    ]
    const pick = sizes.find((t) => sumMin * t.lane + rows.length * t.pad <= avail) || sizes[2]
    const { fs, lh, pad: ROWPAD } = pick
    const minLane = pick.lane
    const total = Math.max(sumMin, Math.floor((avail - rows.length * ROWPAD) / minLane))
    const lanesOf = new Map(rows.map((c) => [c.id, base.perRow.get(c.id).minNeed]))
    for (let left = total - sumMin; left > 0; left--) {
      let pick = null, gap = 0
      for (const c of rows) { const { ideal } = base.perRow.get(c.id); const g = (ideal - lanesOf.get(c.id)) / ideal; if (g > gap) { gap = g; pick = c.id } }
      if (!pick) break
      lanesOf.set(pick, lanesOf.get(pick) + 1)
    }
    const usedLanes = rows.reduce((n, c) => n + lanesOf.get(c.id), 0)
    const lineStep = fs * lh
    const laneH = Math.max(minLane, Math.min(Math.round(lineStep * 3 + 7), Math.floor((avail - rows.length * ROWPAD) / usedLanes)))
    const lines = Math.max(1, Math.min(3, Math.floor((laneH - 4) / lineStep)))
    // spare height lifts the shortest rows to one common height (so most rows look alike; busy rows stay taller)
    const own = new Map(rows.map((c) => [c.id, lanesOf.get(c.id) * laneH + ROWPAD]))
    const hs = [...own.values()].sort((a, b) => a - b)
    let level = hs[0] || 0
    for (let i = 0; i < hs.length; i++) {
      const rest = avail - hs.slice(i + 1).reduce((a, b) => a + b, 0)
      const lv = rest / (i + 1)
      if (lv <= (hs[i + 1] ?? Infinity)) { level = Math.max(hs[i], lv); break }
    }
    const rowTop = new Map(), rowHt = new Map(), rowOff = new Map()
    let yy = TOP
    for (const c of rows) { const h = Math.max(own.get(c.id), level); rowTop.set(c.id, yy); rowHt.set(c.id, h); rowOff.set(c.id, (h - own.get(c.id)) / 2); yy += h }
    // each event's line, and for events sharing a year and a row with no free line, side-by-side places in the column
    const slot = new Map()
    const font = `500 ${fs}px ${getComputedStyle(document.body).fontFamily}`
    const need = new Map() // year -> px its column needs to show its titles in full (at most CAP_COL per place)
    for (const c of rows) {
      const L = lanesOf.get(c.id)
      const { spans, singles } = base.perRow.get(c.id)
      const busy = Array(L).fill(-Infinity)
      const starting = new Map()
      for (const s of spans) starting.set(s.y, [...(starting.get(s.y) || []), s])
      for (const y of base.years) {
        for (const s of (starting.get(y) || []).sort((a, b) => endOf(b) - endOf(a))) {
          const k = Math.max(0, busy.findIndex((b) => b < y))
          busy[k] = endOf(s)
          slot.set(s.id, { lane: k, sub: 0, n: 1 })
        }
        const list = singles.get(y)
        if (!list) continue
        const free = busy.map((b, k) => (b < y ? k : -1)).filter((k) => k >= 0)
        const F = Math.max(1, free.length)
        const n = Math.ceil(list.length / F)
        list.forEach((e, i) => slot.set(e.id, { lane: free[i % F] ?? 0, sub: Math.floor(i / F), n }))
        const per = Math.max(...list.map((e) => (textWidth(e.t, font) / lines) * 1.12 + 16))
        const prev = need.get(y) || { px: 0, n: 1 }
        need.set(y, { px: Math.max(prev.px, per * n), n: Math.max(prev.n, n) })
      }
    }
    return { fs, lh, laneH, lines, lanesOf, rowTop, rowHt, rowOff, slot, need, ROWPAD, contentH: yy + BAR }
  }, [size, base, phone]) // eslint-disable-line react-hooks/exhaustive-deps

  // widths: every year column, at a zoom
  // up to zoom 1 a column shrinks towards its label's width; past 1 every column grows evenly
  const colW = (y, z) => {
    const nd = rowsLay?.need.get(y)
    const s = Math.min(z, 1)
    return Math.max(MIN_COL * s, Math.min(CAP_COL * s * (nd?.n || 1), nd?.px || 0)) * Math.max(1, z)
  }
  const gapW = (z) => Math.max(3, Math.min(14, 14 * z))
  const widthAt = (z) => {
    let w = PAD * 2, prev = null
    for (const y of base.years) { if (prev != null && y > prev + 1) w += gapW(z); w += colW(y, z); prev = y }
    return w
  }
  const fitZoom = useMemo(() => {
    if (!rowsLay) return 0.05
    let lo = 0.002, hi = ZMAX
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (widthAt(m) <= viewW) lo = m; else hi = m }
    return lo
  }, [rowsLay, viewW]) // eslint-disable-line react-hooks/exhaustive-deps

  const layout = useMemo(() => {
    if (!rowsLay) return null
    const z = Math.max(zoom, fitZoom)
    const cols = [], gaps = [], at = new Map()
    let x = PAD, prev = null
    for (const y of base.years) {
      if (prev != null && y > prev + 1) { const g = gapW(z); gaps.push({ from: prev + 1, to: y - 1, x, w: g }); x += g }
      const col = { y, x, w: colW(y, z) }
      cols.push(col); at.set(y, col); x += col.w; prev = y
    }
    const W = x + PAD
    const xOf = (y) => {
      if (at.has(y)) return at.get(y).x
      const g = gaps.find((gg) => y >= gg.from && y <= gg.to)
      if (g) return g.x + ((y - g.from) / (g.to - g.from + 1)) * g.w
      return y < base.years[0] ? PAD : W - PAD
    }
    const endX = (y) => (at.has(y) ? at.get(y).x + at.get(y).w : xOf(y + 1))
    const eras = ERAS.map((er, i) => {
      const x0 = xOf(er.from), x1 = ERAS[i + 1] ? xOf(ERAS[i + 1].from) : W - PAD
      return { i, x: x0, w: Math.max(0, x1 - x0) }
    })
    const { slot, rowTop, rowOff, laneH, ROWPAD } = rowsLay
    const placed = new Map()
    for (const e of base.evs) {
      const s = slot.get(e.id), c = at.get(e.y)
      if (!s || !c) continue
      let bx, bw
      if (endOf(e) > e.y) { bx = c.x + 1; bw = endX(endOf(e)) - c.x - 2 }
      else { const sw = c.w / s.n; bx = c.x + s.sub * sw + 1; bw = sw - 2 }
      placed.set(e.id, { e, x: bx, w: Math.max(2, bw), top: rowTop.get(e.col) + rowOff.get(e.col) + ROWPAD / 2 + s.lane * laneH + 1 })
    }
    // year labels, centred on their columns, thinned out where columns are narrow
    const ticks = []
    let last = -Infinity
    for (const c of cols) { const mid = c.x + c.w / 2; if (mid - last >= (phone ? 34 : 38)) { ticks.push({ y: c.y, x: mid }); last = mid } }
    return { W, cols, gaps, at, xOf, eras, placed, ticks }
  }, [rowsLay, zoom, fitZoom]) // eslint-disable-line react-hooks/exhaustive-deps

  // zoom around a point on screen (px from the left of the scrolling area), keeping the year under it in place
  const anchor = useRef(null)
  const setZoom = (z, at = viewW / 2) => {
    const box = scroller.current
    const next = Math.min(ZMAX, Math.max(fitZoom, z))
    if (!box || !layout || Math.abs(next - Math.max(zoom, fitZoom)) < 1e-4) return
    const x = box.scrollLeft + at
    const col = layout.cols.find((c) => c.x + c.w >= x) || layout.cols[layout.cols.length - 1]
    anchor.current = { y: col.y, f: Math.min(1, Math.max(0, (x - col.x) / col.w)), at }
    setZoomRaw(next)
    try { sessionStorage.setItem('mh-zoom2', String(next)) } catch { /* private mode */ }
  }
  useLayoutEffect(() => {
    const a = anchor.current, box = scroller.current
    if (!a || !box || !layout) return
    anchor.current = null
    const c = layout.at.get(a.y)
    if (c) box.scrollLeft = c.x + a.f * c.w - a.at
  }, [layout])
  // the toolbar's year zoom (outside this component) talks to it through an 'mh-zoom' event; the slider is logarithmic
  const zMin = Math.min(fitZoom, ZMAX * 0.9)
  const zFromT = (t) => zMin * Math.pow(ZMAX / zMin, Math.min(1, Math.max(0, t)))
  const tFromZ = (z) => Math.log(Math.max(z, zMin) / zMin) / Math.log(ZMAX / zMin)
  const zoomStep = (dir) => {
    const cur = Math.max(zoom, fitZoom)
    const list = [...new Set([...ZOOMS.filter((z) => z > fitZoom), fitZoom])].sort((a, b) => a - b)
    const next = dir > 0 ? list.find((z) => z > cur * 1.01) : [...list].reverse().find((z) => z < cur * 0.99)
    if (next) setZoom(next)
  }
  useEffect(() => {
    const h = (ev) => { const d = ev.detail || {}; if (d.step) zoomStep(d.step); else if (d.fit) setZoom(fitZoom, 0); else if (d.t != null) setZoom(zFromT(d.t)) }
    window.addEventListener('mh-zoom', h)
    return () => window.removeEventListener('mh-zoom', h)
  })
  // tell the toolbar the zoom level and which years are on screen
  const yearAtX = (x) => (layout.cols.find((c) => c.x + c.w >= x) || layout.cols[layout.cols.length - 1]).y
  const report = () => {
    const box = scroller.current
    if (!box || !layout || !onZoomInfo || !layout.cols.length) return
    const z = Math.max(zoom, fitZoom)
    onZoomInfo({ t: tFromZ(z), from: yearAtX(box.scrollLeft), to: yearAtX(box.scrollLeft + box.clientWidth), fit: z <= fitZoom * 1.01 })
  }
  useEffect(report, [zoom, layout]) // eslint-disable-line react-hooks/exhaustive-deps
  const reportFrame = useRef(0)
  const onScroll = () => { setTip(null); cancelAnimationFrame(reportFrame.current); reportFrame.current = requestAnimationFrame(report) }

  // wheel: up/down and sideways move along the years; ctrl/cmd + wheel or a trackpad pinch zooms
  useEffect(() => {
    const box = scroller.current
    if (!box) return
    const h = (e) => {
      const at = e.clientX - box.getBoundingClientRect().left
      if (e.ctrlKey || e.metaKey) { e.preventDefault(); setZoom(Math.max(zoom, fitZoom) * Math.exp(-e.deltaY * (Math.abs(e.deltaY) < 40 ? 0.012 : 0.0025)), at); return }
      // up/down moves along the years, unless the rows themselves need scrolling (very short screens); shift + wheel always moves along
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && (e.shiftKey || !wrap.current?.classList.contains('is-tall'))) { e.preventDefault(); box.scrollLeft += e.deltaY }
    }
    box.addEventListener('wheel', h, { passive: false })
    return () => box.removeEventListener('wheel', h)
  })
  // mouse drag pans; two fingers pinch to zoom (one finger scrolls natively)
  const drag = useRef(null)
  const touches = useRef(new Map())
  const down = (e) => {
    setTip(null)
    if (e.pointerType === 'touch') {
      touches.current.set(e.pointerId, e.clientX)
      if (touches.current.size === 2) { const [a, b] = [...touches.current.values()]; drag.current = { pinch: Math.abs(a - b) || 1, z: Math.max(zoom, fitZoom), at: (a + b) / 2 - scroller.current.getBoundingClientRect().left } }
      return
    }
    if (e.button !== 0 || e.target.closest('button')) return
    drag.current = { x: e.clientX, l: scroller.current.scrollLeft, moved: false }
  }
  const move = (e) => {
    if (touches.current.has(e.pointerId)) touches.current.set(e.pointerId, e.clientX)
    const d = drag.current
    if (!d) return
    if (d.pinch) { if (touches.current.size === 2) { const [a, b] = [...touches.current.values()]; setZoom(d.z * (Math.abs(a - b) / d.pinch), d.at) } return }
    if (Math.abs(e.clientX - d.x) > 3) d.moved = true
    scroller.current.scrollLeft = d.l - (e.clientX - d.x)
  }
  const up = (e) => { touches.current.delete(e.pointerId); if (drag.current?.pinch && touches.current.size < 2) drag.current = null; else setTimeout(() => { drag.current = null }, 0) }

  // bring the picked event or year into view
  useEffect(() => {
    const box = scroller.current
    if (!box || !layout) return
    const x = sel && layout.placed.has(sel) ? layout.placed.get(sel).x : activeYear != null ? layout.xOf(activeYear) : null
    if (x == null) return
    if (x < box.scrollLeft + 20 || x > box.scrollLeft + box.clientWidth - 160) box.scrollTo({ left: x - box.clientWidth * 0.3, behavior: 'smooth' })
  }, [sel, activeYear, Boolean(layout)]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!layout) return <div className="mh-tx" ref={wrap}><div className="mh-tx__lanes" /><div className="mh-tx__scroll" ref={scroller} /></div>
  const { W, cols, gaps, at, xOf, eras, placed, ticks } = layout
  const { fs, lh, laneH, lines, rowTop, rowHt, contentH } = rowsLay
  const tall = contentH > size.h + 1
  const selE = sel ? BYID.get(sel) : null
  const links = selE && placed.has(sel) ? [...(selE.from || []).map(([f]) => f), ...(CHILDREN.get(sel) || []).map(([c]) => c)].filter((id) => placed.has(id)) : []
  const linked = new Set(links)
  const nowCol = activeYear != null ? at.get(activeYear) : null
  const pickYear = (ev) => {
    if (drag.current?.moved || ev.target.closest('button')) return
    const x = ev.clientX - scroller.current.getBoundingClientRect().left + scroller.current.scrollLeft
    const c = cols.find((cc) => x >= cc.x && x < cc.x + cc.w)
    if (c) selectYear(c.y)
  }
  const tiny = phone ? 22 : 26

  return (
    <div className={`mh-tx${phone ? ' is-phone' : ''}${tall ? ' is-tall' : ''}`} ref={wrap} style={{ '--lane': `${LANE}px`, '--top': `${TOP}px`, '--content-h': `${contentH}px` }}>
      <div className="mh-tx__lanes">
        <span className="mh-tx__corner">Topics ↓ · Years →</span>
        {rows.map((c) => (
          <button type="button" key={c.id} className={`mh-tx__lane${selE?.col === c.id ? ' is-on' : ''}`} style={{ top: rowTop.get(c.id), height: rowHt.get(c.id), '--c': c.color }}
            onClick={() => { const first = base.evs.find((e) => e.col === c.id && (!matches || matches.has(e.id))) || base.evs.find((e) => e.col === c.id); if (first) select(first.id) }}
            title={`${c.label} · from ${FIRST.get(c.id)} · ${COUNT.get(c.id)} events. Click for the first one`} aria-label={`${c.label}: go to its first event`}>
            <i /><em>{phone ? c.short.split(/[ &,:]/)[0] : c.short}</em>{!phone && <small>{COUNT.get(c.id)}</small>}
          </button>
        ))}
      </div>
      <div className="mh-tx__scroll" ref={scroller} onScroll={onScroll} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={pickYear} onPointerLeave={() => setTip(null)}>
        <div className="mh-tx__in" style={{ width: W }}>
          {eras.map((er) => er.w > 0 && (
            <div key={er.i} className={`mh-tx__era${er.i % 2 ? ' is-alt' : ''}`} style={{ left: er.x, width: er.w }} title={`${eraRange(er.i)} · ${ERAS[er.i].label}. ${ERAS[er.i].blurb}`}>
              <span className="mh-tx__eno">{er.w > 70 ? `Period ${er.i + 1}` : er.i + 1}</span>
              {er.w > 130 && <span className="mh-tx__elab">{ERAS[er.i].label}</span>}
            </div>
          ))}
          {gaps.map((g) => <i key={`gap${g.from}`} className="mh-tx__gap" style={{ left: g.x, width: g.w }} title={`${g.from === g.to ? g.from : `${g.from}–${g.to}`}: no events`} />)}
          {ticks.map((t) => <span key={`t${t.y}`} className="mh-tx__tick" style={{ left: t.x }}>{t.y}</span>)}
          {cols.map((c) => c.w >= 8 && <i key={`g${c.y}`} className="mh-tx__grid" style={{ left: c.x }} />)}
          {rows.map((c, i) => <div key={c.id} className={`mh-tx__row${i % 2 ? ' is-alt' : ''}${selE?.col === c.id ? ' is-on' : ''}`} style={{ top: rowTop.get(c.id), height: rowHt.get(c.id), '--c': c.color }} />)}
          {activeYear != null && (nowCol
            ? <i className="mh-tx__now is-col" style={{ left: nowCol.x, width: nowCol.w }}><b>{activeYear}</b></i>
            : <i className="mh-tx__now" style={{ left: xOf(activeYear) }}><b>{activeYear}</b></i>)}
          <svg className="mh-tx__svg" width={W} height={(tall ? contentH : size.h) - BAR} aria-hidden>
            {links.map((id) => {
              const a = placed.get(sel), b = placed.get(id)
              const ay = a.top + laneH / 2, by = b.top + laneH / 2
              const mx = (a.x + b.x) / 2
              return <path key={id} d={`M${a.x},${ay} C${mx},${ay} ${mx},${by} ${b.x},${by}`} />
            })}
          </svg>
          {[...placed.values()].map((l) => {
            const e = l.e
            const cls = ['mh-tx__ev', endOf(e) > e.y && 'is-span', l.w < tiny && 'is-tiny', e.mine && 'is-mine', sel === e.id && 'is-sel', linked.has(e.id) && 'is-rel',
              matches && !matches.has(e.id) && 'is-dim', sel && sel !== e.id && !linked.has(e.id) && 'is-quiet', !sel && activeYear === e.y && 'is-year'].filter(Boolean).join(' ')
            return (
              <button key={e.id} id={`mh-ev-${e.id}`} className={cls} style={{ left: l.x, top: l.top, width: l.w, height: laneH - 2, fontSize: fs, lineHeight: lh, '--c': COL.get(e.col).color, '--lines': lines }}
                onClick={(ev) => { ev.stopPropagation(); if (!drag.current?.moved) { setTip(null); select(e.id) } }}
                onPointerEnter={(ev) => { if (ev.pointerType === 'mouse' && !drag.current) setTip(l) }} onPointerLeave={() => setTip(null)} onFocus={() => setTip(l)} onBlur={() => setTip(null)} aria-label={`${span(e)}: ${e.t}`}>
                <span>{e.t}</span>
              </button>
            )
          })}
          {tip && (() => {
            const y = tip.top, left = tip.x - (scroller.current?.scrollLeft || 0) > viewW * 0.6
            const up = y > size.h * 0.6
            return (
              <div className={`mh-tx__tip${left ? ' is-left' : ''}${up ? ' is-up' : ''}`} style={{ left: left ? tip.x + Math.min(tip.w, 40) : tip.x, top: up ? y - 6 : y + laneH + 3, '--c': COL.get(tip.e.col).color }} role="tooltip">
                <small>{tip.e.d || span(tip.e)} · {COL.get(tip.e.col).short}</small>
                <strong>{tip.e.t}</strong>
              </div>
            )
          })()}
        </div>
      </div>
      {matches && !base.evs.some((e) => matches.has(e.id)) && <p className="mh-empty mh-tx__empty">Nothing matches that search.</p>}
    </div>
  )
}

function List({ ver, hidden, toggle, setHidden, matches, sel, activeYear, selYear, related, select, selectYear, restore }) {
  const scroller = useRef(null)
  const groups = useMemo(() => {
    const out = []
    let era = -1
    for (const y of YEARS) {
      const evs = BY_YEAR.get(y).filter((e) => !hidden.has(e.col) && (!matches || matches.has(e.id)))
      if (!evs.length) continue
      const k = ERA_OF(y)
      if (k !== era) { era = k; out.push({ era: k }) }
      out.push({ y, evs })
    }
    return out
  }, [hidden, matches, ver])
  useScrollToActive(scroller, sel, activeYear, [], restore)
  return (
    <div className="mh-scroll mh-scroll--list" ref={scroller}>
      <div className="mh-chips">
        <button className={hidden.size === 0 ? 'is-on' : ''} onClick={() => setHidden(new Set())}>All</button>
        {COLUMNS.map((c) => (
          <button key={c.id} className={hidden.size && !hidden.has(c.id) ? 'is-on' : ''} style={{ '--c': c.color }}
            onClick={() => (hidden.size === 0 ? setHidden(new Set(COLUMNS.filter((x) => x.id !== c.id).map((x) => x.id))) : toggle(c.id))}>
            <i />{c.short}
          </button>
        ))}
      </div>
      <div className="mh-list">
        {groups.map((g) => g.era != null
          ? <EraBand key={`era${g.era}`} i={g.era} view="list" />
          : (
            <div key={g.y} id={`mh-y-${g.y}`} className={['mh-list__year', activeYear === g.y && 'is-active', selYear === g.y && 'is-picked'].filter(Boolean).join(' ')}>
              <button className="mh-list__y" onClick={() => selectYear(g.y)} title={`Everything in ${g.y}`}>{g.y}<i /></button>
              <div className="mh-list__evs">
                {g.evs.map((e) => <Card key={e.id} e={e} sel={sel} related={related} matches={null} select={select} showCol />)}
              </div>
            </div>
          ))}
        {!groups.length && <p className="mh-empty">Nothing matches. Try another word or show all columns.</p>}
      </div>
    </div>
  )
}

function PanelTop({ color, tag, setMinimised, close }) {
  return (
    <div className="mh-detail__top" style={{ '--c': color }}>
      <span className="mh-detail__tag"><i />{tag}</span>
      <button onClick={() => setMinimised(true)} title="Minimise" aria-label="Minimise">–</button>
      <button onClick={close} title="Close (Esc)" aria-label="Close">×</button>
    </div>
  )
}

function Minimised({ color, label, setMinimised }) {
  return (
    <aside className="mh-detail mh-detail--min" style={{ '--c': color }}>
      <button className="mh-detail__restore" onClick={() => setMinimised(false)} title="Show the panel"><span>{label}</span></button>
    </aside>
  )
}

function Detail({ id, select, selectYear, close, minimised, setMinimised, back, goBack, onEdit, userId }) {
  const e = BYID.get(id)
  const c = COL.get(e.col)
  const list = inCol(id)
  const i = list.findIndex((x) => x.id === id)
  const prev = list[i - 1]; const next = list[i + 1]
  const body = useRef(null)
  useEffect(() => { body.current?.scrollTo(0, 0) }, [id])
  const kids = CHILDREN.get(id) || []
  const Link = ({ to, why }) => {
    const t = BYID.get(to); const tc = COL.get(t.col)
    return (
      <li>
        <button className="mh-link" style={{ '--c': tc.color }} onClick={() => select(to)}>
          <span className="mh-link__y">{t.y}</span><span className="mh-link__t">{t.t}</span><small>{tc.short}</small>
        </button>
        {why && <p>{why}</p>}
      </li>
    )
  }

  if (minimised) return <Minimised color={c.color} label={`${e.y} · ${e.t}`} setMinimised={setMinimised} />
  return (
    <aside className="mh-detail" style={{ '--c': c.color }} aria-label="Event details">
      <PanelTop color={c.color} tag={c.label} setMinimised={setMinimised} close={close} />
      <div className="mh-detail__body" ref={body}>
        {back && <button className="mh-back" onClick={goBack} title={back.quiz ? 'Back to the quiz (Esc)' : 'Back to the events of that year (Esc)'}>← Back to {back.quiz ? 'the quiz' : back.y}</button>}
        <p className="mh-detail__when">
          <button onClick={() => selectYear(e.y)} title={`Everything in ${e.y}`}>{e.y}</button>
          {e.d && e.d !== String(e.y) && <span>{e.d}</span>}
          {e.y2 && e.y2 !== e.y && <span>until {e.y2}</span>}
        </p>
        <h2>{e.t}</h2>
        {e.mine && <MineActions id={id} userId={userId} onEdit={onEdit} close={close} />}
        {e.role && <p className="mh-detail__role">{e.role}</p>}
        {e.w && <p className="mh-detail__what">{e.w}</p>}
        {e.p && <p className="mh-detail__people"><b>People</b>{e.p}</p>}
        {e.k?.length > 0 && (<>
          <h3>Points for the exam</h3>
          <ul className="mh-detail__pts">{e.k.map((k) => <li key={k}>{k}</li>)}</ul>
        </>)}
        {e.from?.length > 0 && (<>
          <h3>What led to it</h3>
          <ul className="mh-detail__links">{e.from.map(([f, why]) => <Link key={f} to={f} why={why} />)}</ul>
        </>)}
        {kids.length > 0 && (<>
          <h3>What it led to</h3>
          <ul className="mh-detail__links">{kids.map(([k, why]) => <Link key={k} to={k} why={why} />)}</ul>
        </>)}
      </div>
      <div className="mh-detail__nav">
        <button disabled={!prev} onClick={() => prev && select(prev.id)} title={prev ? prev.t : ''}>↑ {prev ? prev.y : 'Previous'}</button>
        <span>{c.short}<b>{i + 1} of {list.length}</b></span>
        <button disabled={!next} onClick={() => next && select(next.id)} title={next ? next.t : ''}>{next ? next.y : 'Next'} ↓</button>
      </div>
    </aside>
  )
}

function YearPanel({ y, hidden, select, setYear, close, minimised, setMinimised, restore }) {
  const evs = BY_YEAR.get(y)
  const k = ERA_OF(y)
  const i = YEARS.indexOf(y)
  const prev = YEARS[i - 1]; const next = YEARS[i + 1]
  const gg = GGS.filter((g) => g.y <= y && (g.y2 ?? g.y) >= y)
  const groups = COLUMNS.map((c) => [c, evs.filter((e) => e.col === c.id)]).filter(([, l]) => l.length)
  const body = useRef(null)
  useEffect(() => {
    const r = fresh(restore)
    body.current?.scrollTo(0, r && r.y === y ? r.panel : 0)
  }, [y]) // eslint-disable-line react-hooks/exhaustive-deps

  if (minimised) return <Minimised color="var(--accent)" label={`${y} · ${evs.length} event${evs.length > 1 ? 's' : ''}`} setMinimised={setMinimised} />
  return (
    <aside className="mh-detail mh-detail--year" style={{ '--c': 'var(--accent)' }} aria-label={`Events of ${y}`}>
      <PanelTop color="var(--accent)" tag={`Period ${k + 1} · ${ERAS[k].label}`} setMinimised={setMinimised} close={close} />
      <div className="mh-detail__body" ref={body}>
        <div className="mh-yp__head">
          <span className="mh-yp__y">{y}</span>
          <span className="mh-yp__n">{evs.length} event{evs.length > 1 ? 's' : ''}<br />in {groups.length} column{groups.length > 1 ? 's' : ''}</span>
        </div>
        {gg.length > 0 && (
          <p className="mh-yp__gg"><b>In office</b>{gg.map((g, n) => <span key={g.id}>{n > 0 && ', '}<button onClick={() => select(g.id)}>{g.t}</button> ({span(g)})</span>)}</p>
        )}
        {groups.map(([c, list]) => (
          <section key={c.id} className="mh-yp__group" style={{ '--c': c.color }}>
            <h3><i />{c.label}{hidden.has(c.id) && <small>hidden on the timeline</small>}</h3>
            {list.map((e) => (
              <button key={e.id} className="mh-yp__ev" onClick={() => select(e.id)}>
                <strong>{e.t}{e.mine && <span className="mh-mine">Yours</span>}</strong>
                {e.d && <span className="mh-yp__d">{e.d}</span>}
                {e.w && <span className="mh-yp__w">{firstSentence(e.w)}</span>}
              </button>
            ))}
          </section>
        ))}
      </div>
      <div className="mh-detail__nav">
        <button disabled={!prev} onClick={() => prev && setYear(prev)}>↑ {prev ?? 'Previous'}</button>
        <span>Year<b>{i + 1} of {YEARS.length}</b></span>
        <button disabled={!next} onClick={() => next && setYear(next)}>{next ?? 'Next'} ↓</button>
      </div>
    </aside>
  )
}

function MineActions({ id, userId, onEdit, close }) {
  const [confirm, setConfirm] = useState(false)
  useEffect(() => setConfirm(false), [id])
  return (
    <div className="mh-mine-acts">
      <span className="mh-mine">Your event</span>
      {confirm ? (<>
        <span className="mh-mine-acts__q">Delete this event?</span>
        <button className="is-danger" onClick={() => { deleteUserEvent(userId, id); close() }}>Delete</button>
        <button onClick={() => setConfirm(false)}>Keep</button>
      </>) : (<>
        <button onClick={() => onEdit(id)}>Edit</button>
        <button onClick={() => setConfirm(true)}>Delete</button>
      </>)}
    </div>
  )
}

const SYNC_NOTE = {
  local: '', syncing: 'Saving to your account…', synced: 'Saved to your account: it shows on every device you sign in on.',
  offline: 'Saved in this browser. It goes to your account when you are back online.',
  unavailable: 'Saved in this browser. Saving to your account is not switched on yet on this site.',
}

// Add an event (or edit one of the user's): year, what happened, and which row it belongs in.
function EventForm({ id, user, close, minimised, setMinimised, select }) {
  const editing = id ? BYID.get(id) : null
  const [y, setY] = useState(editing ? String(editing.y) : '')
  const [t, setT] = useState(editing?.t || '')
  const [col, setCol] = useState(editing?.col || '')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(null) // id of the event just added
  const status = useUserEventsStatus()
  const yearRef = useRef(null)
  useEffect(() => { if (user && !isPhone()) yearRef.current?.focus() }, [user])
  const title = editing ? 'Edit your event' : 'Add an event'

  if (minimised) return <Minimised color="var(--accent)" label={title} setMinimised={setMinimised} />
  const submit = (ev) => {
    ev.preventDefault()
    try {
      cleanEvent({ y, col, t })
      const key = saveUserEvent(user.id, id, { y, col, t })
      if (editing) { select(key); return }
      setSaved(key); setError(''); setT('')
    } catch (err) { setError(err.message) }
  }
  return (
    <aside className="mh-detail mh-detail--form" style={{ '--c': 'var(--accent)' }} aria-label={title}>
      <PanelTop color="var(--accent)" tag={title} setMinimised={setMinimised} close={close} />
      <div className="mh-detail__body">
        {!user ? (
          <div className="mh-form__guest">
            <h2>Add your own events</h2>
            <p>Is something missing? Sign in to add your own events to the timeline. They are saved to your account, so they show on every device.</p>
            <div className="mh-form__acts">
              <RouterLink className="btn btn--primary" to="/account?signup=1">Create a free account</RouterLink>
              <RouterLink className="btn" to="/account">Sign in</RouterLink>
            </div>
          </div>
        ) : (
          <form className="mh-form" onSubmit={submit} noValidate>
            <h2>{editing ? 'Edit your event' : 'Add a missing event'}</h2>
            <p className="mh-form__lead">{editing ? 'Change the year, the text or the row it sits in.' : 'It joins the timeline in its year and row, marked as yours. Only you can see it.'}</p>
            <label className="mh-form__f mh-form__f--year">
              <span>Year</span>
              <input ref={yearRef} type="number" inputMode="numeric" min={YEAR_MIN} max={YEAR_MAX} step="1" placeholder="e.g. 1905" value={y} onChange={(e) => { setY(e.target.value); setError('') }} required />
            </label>
            <label className="mh-form__f">
              <span>Category</span>
              <select value={col} onChange={(e) => { setCol(e.target.value); setError('') }} required>
                <option value="" disabled>Pick a row…</option>
                {BASE_COLUMNS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                <option value={PERSONAL}>Personal (none of these fits)</option>
              </select>
            </label>
            <label className="mh-form__f">
              <span>Event</span>
              <textarea rows={3} maxLength={TEXT_MAX} placeholder="e.g. Partition of Bengal announced by Curzon" value={t} onChange={(e) => { setT(e.target.value); setError('') }} required />
              <small>{t.length}/{TEXT_MAX}</small>
            </label>
            {error && <p className="mh-form__err" role="alert">{error}</p>}
            {saved && !error && BYID.has(saved) && (
              <p className="mh-form__ok" role="status">Added to {BYID.get(saved).y}. <button type="button" onClick={() => select(saved)}>See it on the timeline</button></p>
            )}
            <div className="mh-form__acts">
              <button type="submit" className="btn btn--primary">{editing ? 'Save changes' : 'Add to the timeline'}</button>
              <button type="button" className="btn" onClick={editing ? () => select(id) : close}>Cancel</button>
            </div>
            {saved && SYNC_NOTE[status] && <p className="mh-form__sync">{SYNC_NOTE[status]}</p>}
          </form>
        )}
      </div>
    </aside>
  )
}

// ------------------------------------------------------------------ quiz
// Questions are made from the built-in events in the topics on show (and a period, if picked):
// "In which year…?", "Which came first?" and "Who was Governor-General when…?". Screens: src/quiz/Quiz.jsx.
const QUIZ_N = 10
// the holders of the office in year y: in a year it changed hands (Cornwallis to Shore in 1793) either could be right
const holdersAt = (y) => GGS.filter((g) => g.y <= y && (g.y2 ?? g.y) >= y)

function makeRound(hidden, era) {
  const inEra = (e) => era == null || ERA_OF(e.y) === era
  const pool = SORTED.filter((e) => !e.mine && e.col !== 'gg' && !hidden.has(e.col) && inEra(e))
  if (pool.length < 4) return []
  // a title used more than once (e.g. "Congress session — Calcutta") has no single year to ask about
  const titles = new Map(); for (const e of SORTED) titles.set(e.t, (titles.get(e.t) || 0) + 1)
  const yearPool = pool.filter((e) => titles.get(e.t) === 1)
  const ggPool = hidden.has('gg') ? [] : pool.filter((e) => e.y >= 1774 && holdersAt(e.y).length === 1)
  const why = (e) => ({ when: span(e), title: e.t, text: e.w ? firstSentence(e.w) : '', color: COL.get(e.col).color, go: e.id })
  const used = new Set()
  const out = []
  for (let tries = 0; out.length < QUIZ_N && tries < 400; tries++) {
    const r = Math.random()
    if (r < 0.2 && ggPool.length) {
      const e = pickOne(ggPool); const g = holdersAt(e.y)[0]
      if (used.has(e.id)) continue
      const k = GGS.indexOf(g)
      const others = shuffle(GGS.filter((x, i) => i !== k && Math.abs(i - k) <= 5 && x.t !== g.t)).slice(0, 3)
      if (others.length < 3) continue
      used.add(e.id)
      out.push({
        prompt: [['Who was Governor-General or Viceroy at the time of '], [e.t, true], [` (${e.y})?`]],
        opts: shuffle([g, ...others]).map((x) => ({ v: x.id, label: x.t })), ans: g.id, why: [why(e), why(g)],
      })
    } else if (r < 0.5) {
      // two events 3–40 years apart: close enough to need thought, far enough apart to be certain
      const a = pickOne(pool)
      const near = pool.filter((x) => Math.abs(x.y - a.y) >= 3 && Math.abs(x.y - a.y) <= 40 && !used.has(x.id))
      if (!near.length || used.has(a.id)) continue
      const b = pickOne(near)
      used.add(a.id); used.add(b.id)
      const [first, second] = a.y < b.y ? [a, b] : [b, a]
      out.push({ prompt: [['Which came '], ['first', true], ['?']], opts: shuffle([a, b]).map((x) => ({ v: x.id, label: x.t })), ans: first.id, why: [why(first), why(second)] })
    } else {
      if (!yearPool.length) continue
      const e = pickOne(yearPool)
      if (used.has(e.id)) continue
      const years = new Set([e.y])
      for (let n = 0; years.size < 4 && n < 60; n++) {
        const y = e.y + (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 25))
        if (y >= 1400 && y <= 1965) years.add(y)
      }
      if (years.size < 4) continue
      used.add(e.id)
      out.push({ prompt: [['In which year: '], [e.t, true], ['?']], short: true, opts: [...years].sort((x, y) => x - y).map((y) => ({ v: y, label: String(y) })), ans: e.y, why: [why(e)] })
    }
  }
  return out
}

function MhQuiz({ quiz, hidden, close, minimised, setMinimised, open }) {
  const shownTopics = COLUMNS.filter((c) => c.id !== PERSONAL && !hidden.has(c.id)).length
  return (
    <Quiz quiz={quiz} size={QUIZ_N}
      intro="10 quick questions from the timeline: years, which came first, and who was Governor-General. Answer, then open the event to read more and come back to the quiz."
      scopes={[{ v: '', label: 'All periods' }, ...ERAS.map((er, k) => ({ v: String(k), label: `${eraRange(k)} · ${er.label}` }))]}
      note={`Uses the ${shownTopics} topic${shownTopics === 1 ? '' : 's'} shown on the timeline. Hide topics with the Topics menu to focus on some.`}
      makeRound={(scope) => makeRound(hidden, scope === '' ? null : Number(scope))}
      onOpen={(id) => BYID.has(id) && open(id)}
      frame={({ tag, body, nav }) => (minimised
        ? <Minimised color="var(--accent)" label={tag} setMinimised={setMinimised} />
        : (
          <aside className="mh-detail mh-detail--quiz" style={{ '--c': 'var(--accent)' }} aria-label="Timeline quiz">
            <PanelTop color="var(--accent)" tag={tag} setMinimised={setMinimised} close={close} />
            {body}
            {nav}
          </aside>
        ))} />
  )
}
