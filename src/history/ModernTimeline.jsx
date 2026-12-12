import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom'
import { useHistoryView } from '../useRouteScroll.js'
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
const SLOT_W = 184 // width of one year on the horizontal timeline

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
  // the quiz (its questions, answers and place) belongs to this history entry, so it survives Back from another page
  const [quiz, setQuiz] = useHistoryView('mh-quiz', null, true) // kept across the page's own URL updates (replace)
  const hideQuiz = () => setQuiz((q) => (q?.open ? { ...q, open: false } : q))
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
    if (back.quiz) { setQuiz((q) => q && { ...q, open: true }); set({ y: null, e: null }); return }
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
    if (quiz?.open) { hideQuiz(); return }
    setBack(null); setMinimised(false); setForm(null)
    setQuiz((q) => ({ ...(q || {}), open: true }))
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
      if (ev.key === 'Escape' && quiz?.open && !sel && !selYear) { hideQuiz(); return }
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

  const toggle = (id) => { const n = new Set(hidden); n.has(id) ? n.delete(id) : n.add(id); setHidden(n) }
  const shown = COLUMNS.filter((c) => !hidden.has(c.id)).length
  const quizOpen = Boolean(quiz?.open && !sel && !selYear && !form)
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
        <EraJump view={view} />
        <ColumnMenu hidden={hidden} toggle={toggle} setHidden={setHidden} shown={shown} />
        <button className={`mh-quiz-btn${quizOpen ? ' is-on' : ''}`} onClick={toggleQuiz} aria-expanded={quizOpen} title="Test yourself on the timeline">
          <span aria-hidden>?</span> {quiz?.qs && !quiz.done ? 'Resume quiz' : 'Quiz'}
        </button>
        <button className={`mh-add-btn${form && !form.id ? ' is-on' : ''}`} onClick={() => (form && !form.id ? setForm(null) : openForm({ id: null }))}
          aria-expanded={Boolean(form && !form.id)} title="Add an event that is missing from the timeline">
          <span aria-hidden>+</span> Add<span className="mh-add-btn__long"> an event</span>{mine.length > 0 && <b>{mine.length}</b>}
        </button>
        <span className="mh-tip">{view === 'track' ? 'Drag or scroll sideways through the years · ' : ''}Click a year to see everything in it · click an event for its full story</span>
      </div>

      <div className={`mh-main ${open ? 'has-detail' : ''} ${open && minimised ? 'is-min' : ''}`} onScrollCapture={(ev) => { if (ev.target.classList?.contains('mh-scroll')) saveBox() }}>
        {view === 'track'
          ? <Track ver={ver} hidden={hidden} toggle={toggle} matches={matches} sel={sel} activeYear={activeYear} selYear={selYear} related={related} select={select} selectYear={selectYear} restore={restore} />
          : <List ver={ver} hidden={hidden} toggle={toggle} setHidden={setHidden} matches={matches} sel={sel} activeYear={activeYear} selYear={selYear} related={related} select={select} selectYear={selectYear} restore={restore} />}
        {sel && <Detail id={sel} select={(id) => set({ e: id, y: null })} selectYear={selectYear} close={close} minimised={minimised} setMinimised={setMinimised} back={back} goBack={goBack} onEdit={(id) => openForm({ id })} userId={userId} />}
        {selYear && <YearPanel y={selYear} hidden={hidden} select={selectFromYear} setYear={(y) => set({ y })} close={close} minimised={minimised} setMinimised={setMinimised} restore={restore} />}
        {quizOpen && <Quiz quiz={quiz} setQuiz={setQuiz} hidden={hidden} close={hideQuiz} minimised={minimised} setMinimised={setMinimised} open={selectFromQuiz} />}
        {form && !sel && !selYear && <EventForm key={form.id || 'new'} id={form.id} user={user} close={() => setForm(null)} minimised={minimised} setMinimised={setMinimised} select={select} />}
      </div>
    </div>
  )
}

function EraJump({ view }) {
  const go = (i) => {
    const el = document.getElementById(`mh-era-${view}-${i}`)
    if (!el) return
    if (view !== 'track') { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return }
    const box = el.closest('.mh-scroll')
    box.scrollTo({ left: el.offsetLeft - laneWidth(box), behavior: 'smooth' })
  }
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

const laneWidth = (box) => box?.querySelector('.mh-lane')?.offsetWidth || 0

// Horizontal timeline: one slot per year that has events (empty years are skipped and shown as "+N yrs"),
// periods on top, one row per topic. The year header and the topic labels stay pinned while scrolling.
function Track({ ver, hidden, toggle, matches, sel, activeYear, selYear, related, select, selectYear, restore }) {
  const scroller = useRef(null)
  const slots = useMemo(() => {
    const out = []
    let prev = null; let era = -1
    for (const y of YEARS) {
      if (matches && !BY_YEAR.get(y).some((e) => matches.has(e.id))) continue
      const k = ERA_OF(y)
      out.push({ y, era: k, eraStart: k !== era, gap: prev != null && y - prev > 1 ? y - prev - 1 : 0, century: prev != null && Math.floor(prev / 100) !== Math.floor(y / 100) })
      prev = y; era = k
    }
    return out
  }, [matches, ver])
  const eras = useMemo(() => {
    const out = []
    slots.forEach((s, j) => { if (s.eraStart) out.push({ i: s.era, a: j, b: j }); else out[out.length - 1].b = j })
    return out
  }, [slots])
  const col = (j) => j + 2 // grid column of slot j (column 1 holds the topic labels)
  const activeJ = slots.findIndex((s) => s.y === activeYear)

  // Only the rows that have something in the years on screen are shown, so the view fits itself to what is
  // there (like the detailed ancient timeline). The picked event's row always stays.
  const [range, setRange] = useState(null) // [first, last] slot on screen, null until measured
  const measure = () => {
    const box = scroller.current
    if (!box) return
    const lane = laneWidth(box)
    const a = Math.max(0, Math.floor(box.scrollLeft / SLOT_W) - 1)
    const b = Math.ceil((box.scrollLeft + box.clientWidth - lane) / SLOT_W) + 1
    setRange((r) => (r && r[0] === a && r[1] === b ? r : [a, b]))
  }
  const raf = useRef(0)
  const onScroll = () => { cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(measure) }
  useEffect(() => {
    measure()
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf.current) }
  }, [slots]) // eslint-disable-line react-hooks/exhaustive-deps
  const inView = (c) => {
    const [a, b] = range || [0, slots.length]
    for (let j = a; j <= Math.min(b, slots.length - 1); j++) {
      const y = slots[j].y
      if (BY_YEAR.get(y).some((e) => e.col === c.id && (!matches || matches.has(e.id)))) return true
      if (c.id === 'gg' && !matches && ggAt(y)) return true
    }
    return false
  }
  const selCol = sel ? BYID.get(sel).col : null
  // clicking a row's name opens its first event on screen (or its first event at all)
  const firstOf = (c) => {
    const [a, b] = range || [0, slots.length]
    for (let j = a; j <= Math.min(b, slots.length - 1); j++) {
      const e = BY_YEAR.get(slots[j].y).find((x) => x.col === c.id && (!matches || matches.has(x.id)))
      if (e) return e
    }
    return SORTED.find((x) => x.col === c.id)
  }

  // Jump to the picked event or year: sideways always, up or down only for an event that is out of sight.
  const jumped = useRef(false)
  useEffect(() => {
    const box = scroller.current
    if (takeRestore(restore, box)) return
    const el = sel ? document.getElementById(`mh-ev-${sel}`) : activeYear ? document.getElementById(`mh-y-${activeYear}`) : null
    if (!el || !box) return
    const b = box.getBoundingClientRect(); const r = el.getBoundingClientRect()
    const lane = laneWidth(box)
    const head = (box.querySelector('.mh-ty')?.getBoundingClientRect().bottom ?? b.top) - b.top
    const phone = isPhone()
    const offX = r.left < b.left + lane || r.right > b.right
    const offY = sel && (r.top < b.top + head || r.bottom > (phone ? b.top + b.height * 0.3 : b.bottom))
    if (offX || offY) {
      box.scrollTo({
        left: offX ? box.scrollLeft + (r.left - b.left) - lane - (phone ? 12 : 48) : box.scrollLeft,
        top: offY ? box.scrollTop + (r.top - b.top) - head - 16 : box.scrollTop,
        behavior: jumped.current ? 'smooth' : 'instant',
      })
    }
    jumped.current = true
  }, [sel, activeYear, hidden, matches, ver])

  // Drag the background with the mouse to pan; Shift + wheel or a trackpad also scroll sideways.
  const drag = useRef(null)
  const down = (ev) => {
    if (ev.pointerType !== 'mouse' || ev.button !== 0 || ev.target.closest('button, a, input')) return
    const box = scroller.current
    drag.current = { x: ev.clientX, y: ev.clientY, l: box.scrollLeft, t: box.scrollTop }
    box.setPointerCapture(ev.pointerId)
    box.classList.add('is-dragging')
  }
  const move = (ev) => {
    const d = drag.current
    if (!d) return
    scroller.current.scrollLeft = d.l - (ev.clientX - d.x)
    scroller.current.scrollTop = d.t - (ev.clientY - d.y)
  }
  const up = () => { drag.current = null; scroller.current?.classList.remove('is-dragging') }

  const visible = COLUMNS.map((c, li) => [c, li]).filter(([c]) => c.id === selCol || inView(c))
  const lanes = visible.map(([c, li], k) => [c, k + 3, li])
  const rowsEnd = lanes.length + 3
  const quiet = COLUMNS.length - lanes.length
  return (
    <div className="mh-scroll mh-tscroll" ref={scroller} onScroll={onScroll} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      {!slots.length && <p className="mh-empty">Nothing matches that search.</p>}
      {slots.length > 0 && (
        <div className="mh-track" style={{ gridTemplateColumns: `var(--mh-lane) repeat(${slots.length}, ${SLOT_W}px)`, gridTemplateRows: `auto auto repeat(${Math.max(1, lanes.length)}, auto)` }}>
          {/* row backgrounds, period dividers and the picked year’s column sit behind the cards */}
          {lanes.map(([c, row]) => <div key={`bg${c.id}`} className={`mh-tbg${hidden.has(c.id) ? ' is-folded' : ''}`} style={{ gridRow: row, gridColumn: `2 / ${slots.length + 2}` }} />)}
          {slots.map((s, j) => (s.eraStart && j > 0) || s.century
            ? <div key={`d${s.y}`} className={`mh-tdiv${s.eraStart ? ' is-era' : ''}`} style={{ gridRow: `2 / ${rowsEnd}`, gridColumn: col(j) }} />
            : null)}
          {activeJ >= 0 && <div className={`mh-thl${selYear ? ' is-picked' : ''}`} style={{ gridRow: `2 / ${rowsEnd}`, gridColumn: col(activeJ) }} />}

          <div className="mh-tcorner" style={{ gridRow: '1 / 3', gridColumn: 1 }}>
            <span>Years →</span>
            <small>{slots.length} years with events{quiet > 0 ? ` · ${quiet} quiet rows hidden here` : ''}</small>
          </div>
          {eras.map((er) => (
            <div key={`e${er.i}`} id={`mh-era-track-${er.i}`} className="mh-hera" style={{ gridRow: 1, gridColumn: `${col(er.a)} / ${col(er.b) + 1}` }} title={ERAS[er.i].blurb}>
              <div className="mh-hera__in">
                <span className="mh-hera__no">Period {er.i + 1} · {eraRange(er.i)}</span>
                <strong>{ERAS[er.i].label}</strong>
              </div>
            </div>
          ))}
          {slots.map((s, j) => (
            <button key={`y${s.y}`} id={`mh-y-${s.y}`} style={{ gridRow: 2, gridColumn: col(j) }}
              className={['mh-ty', activeYear === s.y && 'is-active', selYear === s.y && 'is-picked', s.eraStart && 'is-era'].filter(Boolean).join(' ')}
              onClick={() => selectYear(s.y)} title={`Everything in ${s.y}`} aria-pressed={selYear === s.y}>
              {s.gap > 0 && <span className="mh-ty__gap">+{s.gap} yr{s.gap > 1 ? 's' : ''}</span>}
              <span className="mh-ty__n">{s.y}</span>
              <i className="mh-ty__dot" />
            </button>
          ))}

          {lanes.map(([c, row, li]) => {
            const folded = hidden.has(c.id)
            const first = !folded && firstOf(c)
            const label = (
              <button key={`l${c.id}`} className={`mh-lane${folded ? ' is-folded' : ''}${c.id === selCol ? ' is-on' : ''}`} style={{ gridRow: row, gridColumn: 1, '--c': c.color }}
                onClick={() => (folded ? toggle(c.id) : first && select(first.id))}
                title={folded ? `Show ${c.label}` : `${c.label}. Click to open its first event here${first ? ` (${first.y}: ${first.t})` : ''}.`}>
                <span className="mh-lane__no">{String(li + 1).padStart(2, '0')}</span>
                <span className="mh-lane__t">{folded ? c.short : c.label}</span>
                {!folded && <small>from {FIRST.get(c.id)} · {COUNT.get(c.id)} events</small>}
              </button>
            )
            if (folded) return label
            return [label, ...slots.map((s, j) => {
              const evs = BY_YEAR.get(s.y).filter((e) => e.col === c.id)
              const gg = c.id === 'gg' && !evs.length ? ggAt(s.y) : null
              if (!evs.length && !gg) return null
              return (
                <div key={`${c.id}${s.y}`} className="mh-tcell" style={{ gridRow: row, gridColumn: col(j), '--c': c.color }}>
                  {evs.map((e) => <Card key={e.id} e={e} sel={sel} related={related} matches={matches} select={select} />)}
                  {gg && <button className="mh-ttenure" onClick={() => select(gg.id)} title={`${gg.t}, in office ${span(gg)}`}>{gg.t}</button>}
                </div>
              )
            })]
          })}
        </div>
      )}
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
// "In which year…?", "Which came first?" and "Who was Governor-General when…?".
const QUIZ_N = 10
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const pickOne = (a) => a[Math.floor(Math.random() * a.length)]
const holderAt = (y) => GGS.filter((g) => g.y <= y && (g.y2 ?? g.y) >= y).pop()

function makeRound(hidden, era) {
  const inEra = (e) => era == null || ERA_OF(e.y) === era
  const pool = SORTED.filter((e) => !e.mine && e.col !== 'gg' && !hidden.has(e.col) && inEra(e))
  if (pool.length < 4) return []
  // a title used more than once (e.g. "Congress session — Calcutta") has no single year to ask about
  const titles = new Map(); for (const e of SORTED) titles.set(e.t, (titles.get(e.t) || 0) + 1)
  const yearPool = pool.filter((e) => titles.get(e.t) === 1)
  const used = new Set()
  const out = []
  // only years with a single holder: in a year the office changed hands (Cornwallis to Shore in 1793) either could be right
  const holders = (y) => GGS.filter((g) => g.y <= y && (g.y2 ?? g.y) >= y).length
  const ggPool = hidden.has('gg') ? [] : pool.filter((e) => e.y >= 1774 && holders(e.y) === 1)
  for (let tries = 0; out.length < QUIZ_N && tries < 400; tries++) {
    const r = Math.random()
    if (r < 0.2 && ggPool.length) {
      const e = pickOne(ggPool); const g = holderAt(e.y)
      if (used.has(e.id)) continue
      const k = GGS.indexOf(g)
      const others = shuffle(GGS.filter((x, i) => i !== k && Math.abs(i - k) <= 5 && x.t !== g.t)).slice(0, 3)
      if (others.length < 3) continue
      used.add(e.id)
      out.push({ type: 'gg', id: e.id, opts: shuffle([g.id, ...others.map((x) => x.id)]), ans: g.id })
    } else if (r < 0.5) {
      // two events 3–40 years apart: close enough to need thought, far enough apart to be certain
      const a = pickOne(pool)
      const near = pool.filter((x) => Math.abs(x.y - a.y) >= 3 && Math.abs(x.y - a.y) <= 40 && !used.has(x.id))
      if (!near.length || used.has(a.id)) continue
      const b = pickOne(near)
      used.add(a.id); used.add(b.id)
      out.push({ type: 'order', opts: shuffle([a.id, b.id]), ans: a.y < b.y ? a.id : b.id })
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
      out.push({ type: 'year', id: e.id, opts: [...years].sort((x, y) => x - y), ans: e.y })
    }
  }
  return out
}

function Quiz({ quiz, setQuiz, hidden, close, minimised, setMinimised, open }) {
  const qs = (quiz.qs || []).filter((q) => (q.id == null || BYID.has(q.id)) && (q.type !== 'order' || q.opts.every((id) => BYID.has(id))))
  const i = Math.min(quiz.i || 0, Math.max(0, qs.length - 1))
  const picks = quiz.picks || {}
  const body = useRef(null)
  useEffect(() => { body.current?.scrollTo(0, 0) }, [i, quiz.done, quiz.qs])
  const [era, setEra] = useState(quiz.era ?? '')
  const start = () => {
    const e = era === '' ? null : Number(era)
    setQuiz({ open: true, era: era, qs: makeRound(hidden, e), i: 0, picks: {}, done: false })
  }
  const score = qs.filter((q, k) => picks[k] === q.ans).length
  const answered = Object.keys(picks).length
  const tag = !quiz.qs || !qs.length ? 'Quiz' : quiz.done ? `Quiz · ${score} of ${qs.length}` : `Quiz · question ${i + 1} of ${qs.length}`
  if (minimised) return <Minimised color="var(--accent)" label={tag} setMinimised={setMinimised} />

  const label = (q, o) => (q.type === 'year' ? String(o) : BYID.get(o).t)
  const prompt = (q) => {
    if (q.type === 'year') return <>In which year: <b>{BYID.get(q.id).t}</b>?</>
    if (q.type === 'order') return <>Which came <b>first</b>?</>
    const e = BYID.get(q.id)
    return <>Who was Governor-General or Viceroy at the time of <b>{e.t}</b> ({e.y})?</>
  }
  const explain = (q) => {
    const ids = q.type === 'order' ? [...q.opts].sort((a, b) => BYID.get(a).y - BYID.get(b).y) : q.type === 'gg' ? [q.id, q.ans] : [q.id]
    return (
      <ul className="mh-quiz__why">
        {ids.map((id) => { const e = BYID.get(id); const c = COL.get(e.col); return (
          <li key={id} style={{ '--c': c.color }}>
            <span className="mh-quiz__y">{span(e)}</span>
            <span><b>{e.t}</b>{e.w && <> · {firstSentence(e.w)}</>}</span>
            <button onClick={() => open(id)}>Open this event →</button>
          </li>
        ) })}
      </ul>
    )
  }

  let content
  if (!quiz.qs || !qs.length) {
    const shownTopics = COLUMNS.filter((c) => c.id !== PERSONAL && !hidden.has(c.id)).length
    content = (
      <div className="mh-quiz__start">
        <h2>Test yourself</h2>
        <p>{QUIZ_N} quick questions from the timeline: years, which came first, and who was Governor-General. Answer, then open the event to read more and come back to the quiz.</p>
        <label className="mh-form__f">
          <span>Period</span>
          <select value={era} onChange={(e) => setEra(e.target.value)}>
            <option value="">All periods</option>
            {ERAS.map((er, k) => <option key={er.from} value={k}>{eraRange(k)} · {er.label}</option>)}
          </select>
        </label>
        <p className="mh-quiz__note">Uses the {shownTopics} topic{shownTopics === 1 ? '' : 's'} shown on the timeline. Hide topics with the Topics menu to focus on some.</p>
        {quiz.qs && !qs.length && <p className="mh-form__err">Not enough events there for a quiz. Pick another period or show more topics.</p>}
        <div className="mh-form__acts"><button className="btn btn--primary" onClick={start} disabled={shownTopics === 0}>Start {QUIZ_N} questions</button></div>
      </div>
    )
  } else if (quiz.done) {
    content = (
      <div className="mh-quiz__end">
        <p className="mh-quiz__score"><b>{score}</b> of {qs.length} right</p>
        <ol className="mh-quiz__review">
          {qs.map((q, k) => (
            <li key={k} className={picks[k] === q.ans ? 'is-right' : 'is-wrong'}>
              <button onClick={() => setQuiz((v) => ({ ...v, done: false, i: k }))}>
                <span aria-hidden>{picks[k] === q.ans ? '✓' : '✗'}</span>{prompt(q)}
              </button>
            </li>
          ))}
        </ol>
        <div className="mh-form__acts">
          <button className="btn btn--primary" onClick={start}>New round</button>
          <button className="btn" onClick={() => setQuiz({ open: true, era: quiz.era })}>Change period</button>
        </div>
      </div>
    )
  } else {
    const q = qs[i]
    const pick = picks[i]
    const done = pick !== undefined
    content = (
      <div className="mh-quiz__q">
        <div className="mh-quiz__top">
          <div className="mh-quiz__bar"><i style={{ width: `${(answered / qs.length) * 100}%` }} /></div>
          <button onClick={() => setQuiz({ open: true, era: quiz.era })}>Start over</button>
        </div>
        <p className="mh-quiz__prompt">{prompt(q)}</p>
        <div className={`mh-quiz__opts${q.type === 'year' ? ' is-years' : ''}`}>
          {q.opts.map((o) => (
            <button key={o} disabled={done} onClick={() => setQuiz((v) => ({ ...v, picks: { ...(v.picks || {}), [i]: o } }))}
              className={done ? (o === q.ans ? 'is-right' : o === pick ? 'is-wrong' : 'is-off') : ''}>
              {label(q, o)}
            </button>
          ))}
        </div>
        {done && (<>
          <p className={`mh-quiz__verdict ${pick === q.ans ? 'is-right' : 'is-wrong'}`}>{pick === q.ans ? 'Right!' : <>Not quite. The answer is <b>{label(q, q.ans)}</b>.</>}</p>
          {explain(q)}
        </>)}
      </div>
    )
  }

  const q = quiz.qs && !quiz.done && qs.length ? qs[i] : null
  return (
    <aside className="mh-detail mh-detail--quiz" style={{ '--c': 'var(--accent)' }} aria-label="Timeline quiz">
      <PanelTop color="var(--accent)" tag={tag} setMinimised={setMinimised} close={close} />
      <div className="mh-detail__body" ref={body}>{content}</div>
      {q && (
        <div className="mh-detail__nav">
          <button disabled={i === 0} onClick={() => setQuiz((v) => ({ ...v, i: i - 1 }))}>← Previous</button>
          <span>Score<b>{score} of {answered}</b></span>
          {i < qs.length - 1
            ? <button onClick={() => setQuiz((v) => ({ ...v, i: i + 1 }))}>Next →</button>
            : <button disabled={answered < qs.length} onClick={() => setQuiz((v) => ({ ...v, done: true }))} title={answered < qs.length ? 'Answer every question first' : ''}>See score</button>}
        </div>
      )}
    </aside>
  )
}
