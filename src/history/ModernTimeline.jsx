import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { COLUMNS, ERAS, EVENTS } from '../data/modern-history.js'

// Modern Indian history (1498–1950) as a vertical timeline: years run down the left, and each event sits in its column
// (Acts, Treaties, Governors-General...) at its year. Clicking an event opens its description beside the grid
// (a bottom sheet on phones), with what it came from and what it led to. Phones get a list by default.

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
const ERA_OF = (y) => { let k = 0; ERAS.forEach((er, i) => { if (y >= er.from) k = i }); return k }
const GGS = SORTED.filter((e) => e.col === 'gg')
const ggAt = (y) => GGS.filter((g) => g.y < y && (g.y2 ?? g.y) >= y).pop() // the Governor-General still in office in year y
const span = (e) => (e.y2 && e.y2 !== e.y ? `${e.y}–${e.y2}` : `${e.y}`)
const inCol = (id) => SORTED.filter((e) => e.col === BYID.get(id).col)

const YEAR_W = 74
const COL_MIN = 156
const FOLDED = 34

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
  const set = (patch) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) (v == null || v === '' ? next.delete(k) : next.set(k, v))
    setParams(next, { replace: true })
  }
  const select = (id) => set({ e: id })
  const close = () => set({ e: null })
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

  // Keyboard: Esc closes, up/down step through the same column.
  useEffect(() => {
    const onKey = (ev) => {
      if (ev.target.closest?.('input, textarea, select')) return
      if (ev.key === 'Escape' && sel) close()
      if (sel && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) {
        const list = inCol(sel); const i = list.findIndex((e) => e.id === sel)
        const n = list[i + (ev.key === 'ArrowDown' ? 1 : -1)]
        if (n) { ev.preventDefault(); select(n.id) }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const toggle = (id) => { const n = new Set(hidden); n.has(id) ? n.delete(id) : n.add(id); setHidden(n) }
  const shown = COLUMNS.length - hidden.size

  return (
    <div className="mh">
      <header className="mh-bar">
        <div className="mh-bar__title">
          <h1>Modern Indian History Timeline</h1>
          <p>1498 to 1950 · {EVENTS.length} events in {COLUMNS.length} columns · click any event for the full story</p>
        </div>
        <div className="env-tabs" role="tablist">
          <button role="tab" aria-selected={view === 'grid'} className={view === 'grid' ? 'is-on' : ''} onClick={() => set({ view: 'grid' })}>Year × column grid</button>
          <button role="tab" aria-selected={view === 'list'} className={view === 'list' ? 'is-on' : ''} onClick={() => set({ view: 'list' })}>Year-wise list</button>
        </div>
      </header>

      <div className="mh-tools">
        <input className="mh-search" type="search" placeholder="Search events, people, years…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search the timeline" />
        {matches && <span className="mh-count">{matches.size} found</span>}
        <EraJump view={view} />
        <ColumnMenu hidden={hidden} toggle={toggle} setHidden={setHidden} shown={shown} />
      </div>

      <div className={`mh-main ${sel ? 'has-detail' : ''} ${sel && minimised ? 'is-min' : ''}`}>
        {view === 'grid'
          ? <Grid hidden={hidden} toggle={toggle} matches={matches} sel={sel} related={related} select={select} />
          : <List hidden={hidden} toggle={toggle} setHidden={setHidden} matches={matches} sel={sel} related={related} select={select} />}
        {sel && <Detail id={sel} select={select} close={close} minimised={minimised} setMinimised={setMinimised} />}
      </div>
    </div>
  )
}

function EraJump({ view }) {
  const go = (i) => {
    const el = document.getElementById(`mh-era-${view}-${i}`)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return (
    <select className="mh-era-jump" value="" onChange={(e) => go(e.target.value)} aria-label="Jump to a period">
      <option value="" disabled>Jump to a period…</option>
      {ERAS.map((er, i) => <option key={er.from} value={i}>{er.from}{ERAS[i + 1] ? `–${ERAS[i + 1].from - 1}` : '–1950'}: {er.label}</option>)}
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
      <summary>Columns · {shown}/{COLUMNS.length}</summary>
      <div className="mh-cols__pop">
        <div className="mh-cols__acts">
          <button onClick={() => setHidden(new Set())}>Show all</button>
          <button onClick={() => setHidden(new Set(COLUMNS.map((c) => c.id)))}>Hide all</button>
        </div>
        {COLUMNS.map((c) => (
          <label key={c.id} className="mh-cols__row">
            <input type="checkbox" checked={!hidden.has(c.id)} onChange={() => toggle(c.id)} />
            <i style={{ background: c.color }} />
            <span>{c.label}</span>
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
    <button id={`mh-ev-${e.id}`} className={cls} style={{ '--c': c.color }} onClick={() => select(e.id)} title={e.t}>
      {showCol && <small className="mh-card__col">{c.short}</small>}
      <em>{e.t}</em>
      {(e.y2 || e.d) && <span className="mh-card__when">{e.col === 'gg' ? span(e) : e.d || span(e)}</span>}
    </button>
  )
}

function Grid({ hidden, toggle, matches, sel, related, select }) {
  const scroller = useRef(null)
  const jumped = useRef(false) // the first jump (opening a shared link) is instant, later ones glide
  const cols = `${YEAR_W}px ` + COLUMNS.map((c) => (hidden.has(c.id) ? `${FOLDED}px` : `minmax(${COL_MIN}px, 1fr)`)).join(' ')
  const minW = YEAR_W + (COLUMNS.length - hidden.size) * COL_MIN + hidden.size * FOLDED
  const counts = useMemo(() => { const m = {}; for (const e of EVENTS) m[e.col] = (m[e.col] || 0) + 1; return m }, [])

  const rows = useMemo(() => {
    const out = []
    let era = -1
    for (const y of YEARS) {
      const evs = SORTED.filter((e) => e.y === y)
      if (matches && !evs.some((e) => matches.has(e.id))) continue
      const k = ERA_OF(y)
      if (k !== era) { era = k; out.push({ era: k }) }
      out.push({ y, evs })
    }
    return out
  }, [matches])

  // Bring the selected card into view (both directions), without jumping if it is already visible.
  useEffect(() => {
    if (!sel) return
    const el = document.getElementById(`mh-ev-${sel}`)
    const box = scroller.current
    if (!el || !box) return
    const r = el.getBoundingClientRect(); const b = box.getBoundingClientRect()
    const head = 46
    if (r.top < b.top + head || r.bottom > b.bottom || r.left < b.left + YEAR_W || r.right > b.right) {
      box.scrollTo({
        top: box.scrollTop + (r.top - b.top) - b.height / 2 + r.height / 2,
        left: r.left < b.left + YEAR_W || r.right > b.right ? box.scrollLeft + (r.left - b.left) - YEAR_W - 24 : box.scrollLeft,
        behavior: jumped.current ? 'smooth' : 'instant',
      })
    }
    jumped.current = true
  }, [sel, hidden])

  return (
    <div className="mh-scroll" ref={scroller}>
      <div className="mh-grid" style={{ minWidth: minW }}>
        <div className="mh-row mh-row--head" style={{ gridTemplateColumns: cols }}>
          <div className="mh-year mh-year--head">Year</div>
          {COLUMNS.map((c) => hidden.has(c.id)
            ? <button key={c.id} className="mh-head is-folded" style={{ '--c': c.color }} onClick={() => toggle(c.id)} title={`Show ${c.label}`}><span>{c.short}</span></button>
            : <button key={c.id} className="mh-head" style={{ '--c': c.color }} onClick={() => toggle(c.id)} title={`${c.label} — click to fold this column`}>
                <span>{c.label}</span><small>{counts[c.id] || 0}</small>
              </button>)}
        </div>
        {rows.map((r) => r.era != null
          ? (
            <div key={`era${r.era}`} id={`mh-era-grid-${r.era}`} className="mh-era">
              <div className="mh-era__in">
                <b>{ERAS[r.era].from}{ERAS[r.era + 1] ? `–${ERAS[r.era + 1].from - 1}` : '–1950'}</b>
                <strong>{ERAS[r.era].label}</strong>
                <span>{ERAS[r.era].blurb}</span>
              </div>
            </div>
          )
          : (
            <div key={r.y} className="mh-row" style={{ gridTemplateColumns: cols }}>
              <div className="mh-year">{r.y}</div>
              {COLUMNS.map((c) => {
                if (hidden.has(c.id)) return <div key={c.id} className="mh-cell is-folded" />
                const evs = r.evs.filter((e) => e.col === c.id)
                const gg = c.id === 'gg' && !evs.length ? ggAt(r.y) : null
                return (
                  <div key={c.id} className="mh-cell" style={{ '--c': c.color }}>
                    {evs.map((e) => <Card key={e.id} e={e} sel={sel} related={related} matches={matches} select={select} />)}
                    {gg && <button className="mh-tenure" onClick={() => select(gg.id)} title={`${gg.t} in office ${span(gg)}`}>{gg.t}</button>}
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

function List({ hidden, toggle, setHidden, matches, sel, related, select }) {
  const groups = useMemo(() => {
    const out = []
    let era = -1
    for (const y of YEARS) {
      const evs = SORTED.filter((e) => e.y === y && !hidden.has(e.col) && (!matches || matches.has(e.id)))
      if (!evs.length) continue
      const k = ERA_OF(y)
      if (k !== era) { era = k; out.push({ era: k }) }
      out.push({ y, evs })
    }
    return out
  }, [hidden, matches])
  useEffect(() => {
    if (sel) document.getElementById(`mh-ev-${sel}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [sel])
  return (
    <div className="mh-scroll mh-scroll--list">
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
          ? (
            <div key={`era${g.era}`} id={`mh-era-list-${g.era}`} className="mh-list__era">
              <b>{ERAS[g.era].from}{ERAS[g.era + 1] ? `–${ERAS[g.era + 1].from - 1}` : '–1950'}</b>
              <strong>{ERAS[g.era].label}</strong>
            </div>
          )
          : (
            <div key={g.y} className="mh-list__year">
              <div className="mh-list__y">{g.y}</div>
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

function Detail({ id, select, close, minimised, setMinimised }) {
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

  if (minimised) {
    return (
      <aside className="mh-detail mh-detail--min" style={{ '--c': c.color }}>
        <button className="mh-detail__restore" onClick={() => setMinimised(false)} title="Show the description">
          <span>{e.y} · {e.t}</span>
        </button>
      </aside>
    )
  }
  return (
    <aside className="mh-detail" style={{ '--c': c.color }} aria-label="Event details">
      <div className="mh-detail__top">
        <span className="mh-detail__tag"><i />{c.label}</span>
        <button onClick={() => setMinimised(true)} title="Minimise" aria-label="Minimise">–</button>
        <button onClick={close} title="Close (Esc)" aria-label="Close">×</button>
      </div>
      <div className="mh-detail__body" ref={body}>
        <p className="mh-detail__when">{e.d ? `${e.d}` : span(e)}{e.d && e.y2 ? ` · ${span(e)}` : ''}</p>
        <h2>{e.t}</h2>
        {e.role && <p className="mh-detail__role">{e.role}</p>}
        <p className="mh-detail__what">{e.w}</p>
        {e.p && <p className="mh-detail__people"><b>People:</b> {e.p}</p>}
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
        <button disabled={!prev} onClick={() => prev && select(prev.id)} title={prev ? prev.t : ''}>↑ {prev ? `${prev.y}` : ''} Previous</button>
        <span>{c.short} {i + 1}/{list.length}</span>
        <button disabled={!next} onClick={() => next && select(next.id)} title={next ? next.t : ''}>Next {next ? `${next.y}` : ''} ↓</button>
      </div>
    </aside>
  )
}
