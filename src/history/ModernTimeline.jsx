import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { COLUMNS, ERAS, EVENTS } from '../data/modern-history.js'

// Modern Indian history (1415–1950) as a vertical timeline: years run down the left, and each event sits in its column
// (Europeans, Treaties, Wars...) at its year. Columns are ordered by when that kind of event first appears.
// Clicking an event opens its description beside the grid; clicking a year selects the whole row and opens a summary
// of that year. On phones the grid becomes a year-wise list and the panel a bottom sheet.

const COL = new Map(COLUMNS.map((c) => [c.id, c]))
const BYID = new Map(EVENTS.map((e) => [e.id, e]))
const CHILDREN = new Map()
for (const e of EVENTS) for (const [f, why] of e.from || []) {
  if (!CHILDREN.has(f)) CHILDREN.set(f, [])
  CHILDREN.get(f).push([e.id, why])
}
const colOrder = new Map(COLUMNS.map((c, i) => [c.id, i]))
const SORTED = EVENTS.map((e, i) => [e, i]).sort((a, b) => a[0].y - b[0].y || colOrder.get(a[0].col) - colOrder.get(b[0].col) || a[1] - b[1]).map(([e]) => e)
const YEARS = [...new Set(SORTED.map((e) => e.y))]
const BY_YEAR = new Map(YEARS.map((y) => [y, SORTED.filter((e) => e.y === y)]))
const FIRST = new Map(); const COUNT = new Map()
for (const e of SORTED) { if (!FIRST.has(e.col)) FIRST.set(e.col, e.y); COUNT.set(e.col, (COUNT.get(e.col) || 0) + 1) }
const ERA_OF = (y) => { let k = 0; ERAS.forEach((er, i) => { if (y >= er.from) k = i }); return k }
const eraRange = (i) => { const to = ERAS[i + 1] ? ERAS[i + 1].from - 1 : 1950; return to === ERAS[i].from ? `${to}` : `${ERAS[i].from}–${to}` }
const GGS = SORTED.filter((e) => e.col === 'gg')
const ggAt = (y) => GGS.filter((g) => g.y < y && (g.y2 ?? g.y) >= y).pop() // the Governor-General still in office in year y
const span = (e) => (e.y2 && e.y2 !== e.y ? `${e.y}–${e.y2}` : `${e.y}`)
const inCol = (id) => SORTED.filter((e) => e.col === BYID.get(id).col)
const firstSentence = (t) => { const m = t.match(/^.*?[.!?](\s|$)/); return m ? m[0].trim() : t }

const YEAR_W = 96
const COL_MIN = 168
const FOLDED = 36

function useStoredSet(key) {
  const [set, setSet] = useState(() => {
    try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return new Set(v.filter((id) => COL.has(id))) } catch { return new Set() }
  })
  const save = (next) => { setSet(next); try { localStorage.setItem(key, JSON.stringify([...next])) } catch { /* private mode */ } }
  return [set, save]
}

const isPhone = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches

export default function ModernTimeline() {
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'list' || (params.get('view') !== 'grid' && isPhone()) ? 'list' : 'grid'
  const sel = BYID.has(params.get('e')) ? params.get('e') : null
  const selYear = !sel && BY_YEAR.has(Number(params.get('y'))) ? Number(params.get('y')) : null
  const activeYear = sel ? BYID.get(sel).y : selYear
  const set = (patch) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) (v == null || v === '' ? next.delete(k) : next.set(k, String(v)))
    setParams(next, { replace: true })
  }
  const select = (id) => set({ e: id, y: null })
  const selectYear = (y) => set({ y: selYear === y ? null : y, e: null })
  const close = () => set({ e: null, y: null })
  const [hidden, setHidden] = useStoredSet('mh-hidden-cols')
  const [query, setQuery] = useState('')
  const [minimised, setMinimised] = useState(false)

  const q = query.trim().toLowerCase()
  const matches = useMemo(() => {
    if (!q) return null
    return new Set(EVENTS.filter((e) => [e.t, e.w, e.p, e.d, String(e.y), ...(e.k || [])].join(' ').toLowerCase().includes(q)).map((e) => e.id))
  }, [q])
  const related = useMemo(() => {
    if (!sel) return new Set()
    return new Set([...(BYID.get(sel).from || []).map(([f]) => f), ...(CHILDREN.get(sel) || []).map(([c]) => c)])
  }, [sel])

  // Keyboard: Esc closes; up/down step through the same column (an event) or to the next year (a year).
  useEffect(() => {
    const onKey = (ev) => {
      if (ev.target.closest?.('input, textarea, select')) return
      if (ev.key === 'Escape' && (sel || selYear)) close()
      if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return
      const step = ev.key === 'ArrowDown' ? 1 : -1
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
  const shown = COLUMNS.length - hidden.size
  const open = sel || selYear

  return (
    <div className="mh">
      <header className="mh-bar">
        <div className="mh-bar__title">
          <span className="mh-eyebrow">Essentials · Modern India</span>
          <h1>Modern Indian History Timeline</h1>
          <p><b>1415–1950</b><i />{EVENTS.length} events<i />{COLUMNS.length} columns<i />{ERAS.length} periods</p>
        </div>
        <div className="env-tabs" role="tablist">
          <button role="tab" aria-selected={view === 'grid'} className={view === 'grid' ? 'is-on' : ''} onClick={() => set({ view: 'grid' })}>Grid</button>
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
        <span className="mh-tip">Click a year to see everything that happened in it · click an event for its full story</span>
      </div>

      <div className={`mh-main ${open ? 'has-detail' : ''} ${open && minimised ? 'is-min' : ''}`}>
        {view === 'grid'
          ? <Grid hidden={hidden} toggle={toggle} matches={matches} sel={sel} activeYear={activeYear} selYear={selYear} related={related} select={select} selectYear={selectYear} />
          : <List hidden={hidden} toggle={toggle} setHidden={setHidden} matches={matches} sel={sel} activeYear={activeYear} selYear={selYear} related={related} select={select} selectYear={selectYear} />}
        {sel && <Detail id={sel} select={select} selectYear={selectYear} close={close} minimised={minimised} setMinimised={setMinimised} />}
        {selYear && <YearPanel y={selYear} hidden={hidden} select={select} setYear={(y) => set({ y })} close={close} minimised={minimised} setMinimised={setMinimised} />}
      </div>
    </div>
  )
}

function EraJump({ view }) {
  const go = (i) => document.getElementById(`mh-era-${view}-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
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
      <summary>Columns <b>{shown}/{COLUMNS.length}</b></summary>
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
  const cls = ['mh-card', sel === e.id && 'is-sel', related.has(e.id) && 'is-rel', matches && !matches.has(e.id) && 'is-dim'].filter(Boolean).join(' ')
  return (
    <button id={`mh-ev-${e.id}`} className={cls} style={{ '--c': c.color }} onClick={(ev) => { ev.stopPropagation(); select(e.id) }} title={e.t}>
      {showCol && <small className="mh-card__col">{c.short}</small>}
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

function useScrollToActive(scroller, sel, activeYear, deps) {
  const jumped = useRef(false) // the first jump (opening a shared link) is instant, later ones glide
  useEffect(() => {
    const box = scroller.current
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

function Grid({ hidden, toggle, matches, sel, activeYear, selYear, related, select, selectYear }) {
  const scroller = useRef(null)
  const cols = `${YEAR_W}px ` + COLUMNS.map((c) => (hidden.has(c.id) ? `${FOLDED}px` : `minmax(${COL_MIN}px, 1fr)`)).join(' ')
  const minW = YEAR_W + (COLUMNS.length - hidden.size) * COL_MIN + hidden.size * FOLDED

  const rows = useMemo(() => {
    const out = []
    let era = -1; let prev = null
    for (const y of YEARS) {
      const evs = BY_YEAR.get(y)
      if (matches && !evs.some((e) => matches.has(e.id))) continue
      const k = ERA_OF(y)
      if (k !== era) { era = k; out.push({ era: k }); prev = null }
      out.push({ y, evs, gap: prev != null && y - prev > 1 ? y - prev - 1 : 0, century: prev != null && Math.floor(prev / 100) !== Math.floor(y / 100) })
      prev = y
    }
    return out
  }, [matches])
  useScrollToActive(scroller, sel, activeYear, [hidden])

  return (
    <div className="mh-scroll" ref={scroller}>
      <div className="mh-grid" style={{ minWidth: minW }}>
        <div className="mh-row mh-row--head" style={{ gridTemplateColumns: cols }}>
          <div className="mh-year mh-year--head"><span>Year</span></div>
          {COLUMNS.map((c, i) => hidden.has(c.id)
            ? <button key={c.id} className="mh-head is-folded" style={{ '--c': c.color }} onClick={() => toggle(c.id)} title={`Show ${c.label}`}><span>{c.short}</span></button>
            : (
              <button key={c.id} className="mh-head" style={{ '--c': c.color }} onClick={() => toggle(c.id)} title={`${c.label}. Click to fold this column.`}>
                <span className="mh-head__no">{String(i + 1).padStart(2, '0')}</span>
                <span className="mh-head__t">{c.label}</span>
                <small>from {FIRST.get(c.id)} · {COUNT.get(c.id)} events</small>
              </button>
            ))}
        </div>
        {rows.map((r) => r.era != null
          ? <EraBand key={`era${r.era}`} i={r.era} view="grid" />
          : (
            <div key={r.y} id={`mh-y-${r.y}`}
              className={['mh-row', activeYear === r.y && 'is-active', selYear === r.y && 'is-picked', r.century && 'is-century'].filter(Boolean).join(' ')}
              style={{ gridTemplateColumns: cols }}>
              <button className="mh-year" onClick={() => selectYear(r.y)} title={`Everything in ${r.y}`} aria-pressed={selYear === r.y}>
                <span className="mh-year__n">{r.y}</span>
                {r.gap > 0 && <span className="mh-year__gap">+{r.gap} yr{r.gap > 1 ? 's' : ''}</span>}
                <i className="mh-year__dot" />
              </button>
              {COLUMNS.map((c) => {
                if (hidden.has(c.id)) return <div key={c.id} className="mh-cell is-folded" />
                const evs = r.evs.filter((e) => e.col === c.id)
                const gg = c.id === 'gg' && !evs.length ? ggAt(r.y) : null
                return (
                  <div key={c.id} className="mh-cell" style={{ '--c': c.color }}>
                    {evs.map((e) => <Card key={e.id} e={e} sel={sel} related={related} matches={matches} select={select} />)}
                    {gg && <button className="mh-tenure" onClick={() => select(gg.id)} title={`${gg.t}, in office ${span(gg)}`}>{gg.t}</button>}
                  </div>
                )
              })}
            </div>
          ))}
        {!rows.length && <p className="mh-empty">Nothing matches that search.</p>}
      </div>
    </div>
  )
}

function List({ hidden, toggle, setHidden, matches, sel, activeYear, selYear, related, select, selectYear }) {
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
  }, [hidden, matches])
  useScrollToActive(scroller, sel, activeYear, [])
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

function Detail({ id, select, selectYear, close, minimised, setMinimised }) {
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
        <p className="mh-detail__when">
          <button onClick={() => selectYear(e.y)} title={`Everything in ${e.y}`}>{e.y}</button>
          {e.d && e.d !== String(e.y) && <span>{e.d}</span>}
          {e.y2 && e.y2 !== e.y && <span>until {e.y2}</span>}
        </p>
        <h2>{e.t}</h2>
        {e.role && <p className="mh-detail__role">{e.role}</p>}
        <p className="mh-detail__what">{e.w}</p>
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

function YearPanel({ y, hidden, select, setYear, close, minimised, setMinimised }) {
  const evs = BY_YEAR.get(y)
  const k = ERA_OF(y)
  const i = YEARS.indexOf(y)
  const prev = YEARS[i - 1]; const next = YEARS[i + 1]
  const gg = GGS.filter((g) => g.y <= y && (g.y2 ?? g.y) >= y)
  const groups = COLUMNS.map((c) => [c, evs.filter((e) => e.col === c.id)]).filter(([, l]) => l.length)
  const body = useRef(null)
  useEffect(() => { body.current?.scrollTo(0, 0) }, [y])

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
            <h3><i />{c.label}{hidden.has(c.id) && <small>hidden in the grid</small>}</h3>
            {list.map((e) => (
              <button key={e.id} className="mh-yp__ev" onClick={() => select(e.id)}>
                <strong>{e.t}</strong>
                {e.d && <span className="mh-yp__d">{e.d}</span>}
                <span className="mh-yp__w">{firstSentence(e.w)}</span>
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
