import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useRouteScroll } from '../useRouteScroll.js'
import Quiz, { QuizButton, useQuiz } from '../quiz/Quiz.jsx'
import { QUIZ_N, SCOPES, makeRound } from './quiz.js'
import TimelineBar from './TimelineBar.jsx'
import HistoryMap from './HistoryMap.jsx'
import { circa, fmtRange, fmtYear, POLITICAL_OPENING_VIEW, yearToU } from './scale.js'
import { setLang, tr, useLang } from './lang.js'
import { dimLabel, fold, search, snippet, splitHits } from './search.js'
import { keywords } from './keywords.js'
import { CONTEXT } from './data/context.js'
import { BY_ID, DIMS, ENTRIES, ERAS, EVENTS, EVENT_TYPES, INVASIONS, LANES, LINK_TYPES, LINKS, THEMES, TRACKS, TRACK_BY_ID, linksFor, partAt } from './data/index.js'

const TYPE = Object.fromEntries(LINK_TYPES.map((t) => [t.id, t]))
const ETYPE = Object.fromEntries(EVENT_TYPES.map((t) => [t.id, t]))
const LANE_LABEL = Object.fromEntries(LANES.map((l) => [l.id, l.label]))
// reading order for previous / next: kingdoms by start year, then themes
const ORDER = [...ENTRIES.filter((e) => e.lane !== 'theme').sort((a, b) => a.start - b.start), ...THEMES]

// text with the searched words marked
function Hl({ text, q }) {
  if (!q || !text) return text ?? null
  return splitHits(text, q).map((t, i) => (i % 2 ? <mark key={i} className="tp-hit">{t}</mark> : t))
}

// notes text with keywords marked (rulers, key terms, dates) and any searched words highlighted
function Rich({ text, q }) {
  if (!text) return null
  return keywords(text).map((p, i) => (p.k ? <strong key={i} className={`kw kw--${p.k}`}><Hl text={p.t} q={q} /></strong> : <Hl key={i} text={p.t} q={q} />))
}

// split on a separator outside brackets: "A (x; y); B" -> ["A (x; y)", "B"]
function splitTop(text, sep = ';') {
  const out = []
  let depth = 0, cur = ''
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '(' || ch === '[') depth++
    else if ((ch === ')' || ch === ']') && depth > 0) depth--
    if (ch === sep && depth === 0) { out.push(cur.trim()); cur = ''; continue }
    cur += ch
  }
  out.push(cur.trim())
  return out.filter(Boolean)
}
// "A (x), B (y), C (z)." -> ["A (x)", "B (y)", "C (z)"]: three or more "name (meaning)" items, else null
function bracketList(text) {
  const items = splitTop(text.replace(/\.$/, ''), ',')
  return items.length >= 3 && items.every((x) => /^[^()]{1,60}\(.+\)$/s.test(x)) ? items : null
}
// Break a text into points: { text, kids? }.
//   "a; b"                       -> two points
//   "A (x), B (y), C (z)"        -> three points
//   "Wazir (minister; finance)." -> "Wazir" with two sub-points; any text after the bracket becomes a point of its own
function expand(str) {
  str = str.trim().replace(/^[,.;:।]\s*/, '')
  if (!str) return []
  const parts = splitTop(str, ';')
  if (parts.length > 1) return parts.flatMap(expand)
  const list = bracketList(str)
  if (list) return list.flatMap(expand)
  let depth = 0, open = -1
  for (let i = 0; i < str.length; i++) {
    const ch = str[i]
    if (ch === '(') { if (depth === 0) open = i; depth++ }
    else if (ch === ')' && depth > 0) {
      depth--
      if (depth > 0) continue
      const inner = splitTop(str.slice(open + 1, i), ';')
      if (inner.length < 2) continue
      const before = str.slice(0, open).trim()
      const after = str.slice(i + 1).trim()
      const kids = inner.flatMap(expand)
      const here = before ? [{ text: before.replace(/[,:]$/, ''), kids }] : kids
      return after.replace(/^[.,;:।\s]+/, '') ? [...here, ...expand(after)] : here
    }
  }
  return [{ text: str }]
}
// "Iqta: assignment of ..." -> ["Iqta", "assignment of ..."]; only a short lead-in with no brackets or full stop
const LABEL = /^([^:.()\[\]]{2,48}):\s+(.+)$/s
const cap = (t) => t.replace(/^[a-z]/, (c) => c.toUpperCase())

function Nodes({ nodes, q, bare }) {
  return (
    <ul className={`tp-clauses${bare ? ' tp-clauses--bare' : ''}`}>
      {nodes.map((n, i) => (
        <li key={i}><Rich text={cap(n.text)} q={q} />{n.kids?.length > 0 && <Nodes nodes={n.kids} q={q} />}</li>
      ))}
    </ul>
  )
}

function Point({ text, q }) {
  const m = splitTop(text, ';')[0].match(LABEL)
  const nodes = expand(m ? text.slice(text.indexOf(':') + 1) : text)
  const single = nodes.length === 1 && !nodes[0].kids?.length
  if (m) {
    return single
      ? <><b className="tp-pt__label"><Hl text={m[1]} q={q} />:</b> <Rich text={nodes[0].text} q={q} /></>
      : <><b className="tp-pt__label"><Hl text={m[1]} q={q} /></b><Nodes nodes={nodes} q={q} /></>
  }
  if (single) return <Rich text={nodes[0].text} q={q} />
  // one lead with sub-points under it; otherwise the pieces are equals, each a full point
  if (nodes.length === 1) return <><Rich text={cap(nodes[0].text)} q={q} /><Nodes nodes={nodes[0].kids} q={q} /></>
  return <Nodes nodes={nodes} q={q} bare />
}

// short texts (key-term meanings, interaction labels, facts): one line each when there are several
function Lines({ text, q }) {
  const nodes = expand(String(text ?? ''))
  if (nodes.length === 1 && !nodes[0].kids?.length) return <Rich text={nodes[0].text} q={q} />
  const list = (ns) => <ul className="tp-lines">{ns.map((n, i) => <li key={i}><Rich text={cap(n.text)} q={q} />{n.kids?.length > 0 && list(n.kids)}</li>)}</ul>
  return list(nodes)
}

function Points({ block, q, num, from = 0 }) {
  if (!block) return null
  return Object.entries(block).map(([head, pts], hi) => (
    <div key={head} className="tp-block">
      <h4>{num != null && <span className="tp-num">{num}.{from + hi + 1}</span>}<Hl text={head.replace(/\s*;\s*/g, ', ')} q={q} /></h4>
      <ul>{pts.map((p, i) => <li key={i}><Point text={p} q={q} /></li>)}</ul>
    </div>
  ))
}

function Terms({ terms, q }) {
  if (!terms) return null
  return (
    <dl className="tp-terms">
      {Object.entries(terms).map(([k, v]) => (<div key={k}><dt><Hl text={k} q={q} /></dt><dd><Lines text={v} q={q} /></dd></div>))}
    </dl>
  )
}

const MapIcon = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden><path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M9 4v13.5M15 6.5V20" stroke="currentColor" strokeWidth="1.8" /></svg>
)
// the floating map button: like the command cube, it can be dragged anywhere and stays where it was left
const FAB = 44
const FAB_KEY = 'prepverse.mapFab'
const clampFab = (p) => ({
  x: Math.min(Math.max(8, p.x), window.innerWidth - FAB - 8),
  y: Math.min(Math.max(8, p.y), window.innerHeight - FAB - 8),
})
function MapFab({ open, onToggle }) {
  const [pos, setPos] = useState(() => {
    try { const s = JSON.parse(localStorage.getItem(FAB_KEY)); if (s && Number.isFinite(s.x) && Number.isFinite(s.y)) return clampFab(s) } catch { /* none saved */ }
    return clampFab({ x: window.innerWidth - FAB - 22, y: window.innerHeight - FAB - 210 })
  })
  const drag = useRef(null)
  useEffect(() => {
    const onResize = () => setPos((p) => clampFab(p))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  const save = (p) => { try { localStorage.setItem(FAB_KEY, JSON.stringify(p)) } catch { /* private mode */ } }
  const onDown = (e) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { sx: e.clientX, sy: e.clientY, x: pos.x, y: pos.y, moved: false }
  }
  const onMove = (e) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy
    if (!d.moved && Math.hypot(dx, dy) < 4) return
    d.moved = true
    setPos(clampFab({ x: d.x + dx, y: d.y + dy }))
  }
  const onUp = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.moved) setPos((p) => { save(p); return p })
    else onToggle()
  }
  const onKey = (e) => {
    const step = e.shiftKey ? 40 : 10
    const dir = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key]
    if (!dir) return
    e.preventDefault()
    setPos((p) => { const n = clampFab({ x: p.x + dir[0], y: p.y + dir[1] }); save(n); return n })
  }
  return (
    <button className={`map-fab ${open ? 'is-on' : ''}`} style={{ left: pos.x, top: pos.y }}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { drag.current = null }}
      onKeyDown={onKey}
      onClick={(e) => { if (e.detail === 0) onToggle() /* Enter / Space; mouse and touch toggle in onUp */ }}
      aria-pressed={open} aria-label={tr(open ? 'Close the map' : 'Open the map')}
      title={tr(open ? 'Close the map · drag to move' : 'Open the map · drag to move')}>
      <MapIcon size={20} />
    </button>
  )
}

const SearchIcon =({ size = 16 }) => (
  <svg viewBox="0 0 20 20" width={size} height={size} aria-hidden><path fill="currentColor" d="M8.5 3a5.5 5.5 0 1 0 3.4 9.83l3.63 3.64 1.06-1.06-3.63-3.64A5.5 5.5 0 0 0 8.5 3Zm0 1.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z" /></svg>
)

// search every word of ancient and medieval history; picking a hit opens its page at that point
function SearchBox({ initial, onPick, onClose }) {
  const lang = useLang()
  const [q, setQ] = useState(initial || '')
  const dq = useDeferredValue(q)
  const res = useMemo(() => search(dq), [dq, lang]) // eslint-disable-line react-hooks/exhaustive-deps
  const flat = useMemo(() => [...res.names, ...res.notes], [res])
  const [pick, setPick] = useState(0)
  const list = useRef(null)
  useEffect(() => setPick(0), [dq])
  useEffect(() => { list.current?.querySelector('.is-on')?.scrollIntoView({ block: 'nearest' }) }, [pick])
  const onKey = (ev) => {
    if (ev.key === 'ArrowDown') { ev.preventDefault(); setPick((i) => Math.min(i + 1, flat.length - 1)) }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); setPick((i) => Math.max(i - 1, 0)) }
    else if (ev.key === 'Enter' && flat[pick]) onPick(flat[pick], q)
  }
  const row = (h, i) => {
    const { r, entry, part } = h
    const name = r.kind === 'name'
    const path = [tr(entry.short || entry.name), part && !name ? tr(part.name) : null, !name ? dimLabel(r.dim) : null, r.head && r.head !== r.text ? r.head : null].filter(Boolean)
    return (
      <li key={i}>
        <button className={i === pick ? 'is-on' : ''} onMouseEnter={() => setPick(i)} onClick={() => onPick(h, q)} style={{ '--c': entry.color }}>
          {name ? (
            <>
              <span className="tp-s__name"><i /><span><Hl text={r.title} q={dq} /></span></span>
              <em>{r.where}</em>
            </>
          ) : (
            <>
              <span className="tp-s__path"><i />{path.join(' › ')}{r.year != null ? ` · ${fmtYear(r.year)}` : ''}</span>
              <span className="tp-s__text">{r.kind === 'term' && <b><Hl text={r.title} q={dq} /> · </b>}<Hl text={snippet(r.text, dq)} q={dq} /></span>
            </>
          )}
        </button>
      </li>
    )
  }
  return (
    <div className="tp-search" onMouseDown={(ev) => { if (ev.target === ev.currentTarget) onClose() }}>
      <div className="tp-search__box" role="dialog" aria-label={tr('Search history')}>
        <div className="tp-search__field">
          <SearchIcon size={18} />
          <input autoFocus value={q} onChange={(ev) => setQ(ev.target.value)} onKeyDown={onKey} spellCheck={false}
            placeholder={tr('Search a word, ruler, dynasty, term… e.g. dhamma, iqta, Tarain, Chola navy')} />
          <kbd>Esc</kbd>
        </div>
        <div className="tp-search__body" ref={list}>
          {dq.trim().length < 2 ? (
            <div className="tp-search__tip">
              <p>{tr('Searches every point, heading, key term, ruler and interaction in ancient and medieval history.')}</p>
              <div>{(lang === 'hi' ? ['अशोक', 'धम्म', 'इक्ता', 'तराइन', 'चोल', 'संगम', 'ज़ब्त', 'इब्न बतूता', 'नागर', 'मेगस्थनीज़'] : ['Ashoka', 'dhamma', 'iqta', 'Tarain', 'Chola navy', 'Sangam', 'zabt', 'Ibn Battuta', 'Nagara', 'Megasthenes']).map((x) => <button key={x} onClick={() => setQ(x)}>{x}</button>)}</div>
            </div>
          ) : flat.length === 0 ? (
            <div className="tp-search__tip"><p>{tr('Nothing found for “{q}”. Try a shorter word or another spelling.', { q: dq })}</p></div>
          ) : (
            <>
              {res.names.length > 0 && <><h3>{tr('Dynasties & rulers')}</h3><ul>{res.names.map((h, i) => row(h, i))}</ul></>}
              {res.notes.length > 0 && <><h3>{tr('In the notes')} <em>{res.total - res.names.length > res.notes.length ? tr('first {n} of {m}', { n: res.notes.length, m: res.total - res.names.length }) : res.notes.length}</em></h3><ul>{res.notes.map((h, i) => row(h, res.names.length + i))}</ul></>}
            </>
          )}
        </div>
        <div className="tp-search__foot"><span><kbd>↑</kbd><kbd>↓</kbd> {tr('pick')}</span><span><kbd>↵</kbd> {tr('open')}</span><span>{tr('Ctrl + / to search from anywhere on this page')}</span></div>
      </div>
    </div>
  )
}

// other kingdoms ruling during [a, b], grouped by region, with the kings on the throne then
function contemporaries(entryId, a, b) {
  const rows = TRACKS.filter((t) => !t.ext && t.entry !== entryId && t.start <= b && t.end >= a)
  const groups = {}
  for (const t of rows) {
    const kings = (t.kings || []).filter(([, s, e]) => s <= b && e >= a).map(([n]) => n)
    const mid = (Math.max(a, t.start) + Math.min(b, t.end)) / 2
    ;(groups[t.lane] ||= []).push({ t, kings, mid })
  }
  return LANES.filter((l) => groups[l.id]).map((l) => [l.id, groups[l.id]])
}

function Contents({ current, onPick, onClose }) {
  const [q, setQ] = useState('')
  const ql = fold(q.trim())
  const has = (name) => fold(name).includes(ql) || fold(tr(name)).includes(ql) // English names are found in Hindi too
  const hit = (e) => !ql || has(e.name) || (e.parts || []).some((p) => has(p.name))
  const groups = [...Object.entries(ERAS).map(([id, label]) => [tr(label), ORDER.filter((e) => e.era === id && e.lane !== 'theme')]), [tr('Themes, art & culture'), THEMES]]
  return (
    <div className="tp-drawer" onClick={onClose}>
      <div className="tp-drawer__box" onClick={(ev) => ev.stopPropagation()}>
        <div className="tp-drawer__head">
          <input autoFocus placeholder={tr('Search a dynasty, ruler or theme…')} value={q} onChange={(ev) => setQ(ev.target.value)} />
          <button onClick={onClose} aria-label={tr('Close')}>✕</button>
        </div>
        <div className="tp-drawer__body">
          {groups.map(([label, list]) => {
            const shown = list.filter(hit)
            if (!shown.length) return null
            return (
              <section key={label}>
                <h3>{label}</h3>
                {shown.map((e) => (
                  <div key={e.id} className="tp-drawer__row">
                    <button className={current === e.id ? 'is-on' : ''} onClick={() => onPick(e.id)} style={{ '--c': e.color }}>
                      <i /><span>{tr(e.name)}</span><em>{e.lane === 'theme' ? '' : fmtRange(e.start, e.end)}</em>
                    </button>
                    {ql && (e.parts || []).filter((p) => has(p.name)).map((p) => (
                      <button key={p.id} className="tp-drawer__part" onClick={() => onPick(e.id, p.id)}><span>{tr(p.name)}</span><em>{fmtRange(p.start, p.end)}</em></button>
                    ))}
                  </div>
                ))}
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default function TimelinePage() {
  const lang = useLang()
  const [params, setParams] = useSearchParams()
  const selectedEntry = BY_ID[params.get('e')]
  const entry = selectedEntry || BY_ID.maurya
  const part = entry.parts?.find((p) => p.id === params.get('p')) || null
  const openedFromTimeline = !params.toString()
  const mode = openedFromTimeline || params.get('v') === 'tl' ? 'tl' : 'study'
  const [timelineMode, setTimelineMode] = useState(() => {
    if (openedFromTimeline) return 'full'
    try { return localStorage.getItem('tl-mode') === 'compact' ? 'compact' : 'full' } catch { return 'full' }
  })
  const [politicalView, setPoliticalView] = useState(POLITICAL_OPENING_VIEW)
  const [detailedView, setDetailedView] = useState(() => [yearToU(-100), yearToU(100)])
  const [view, setView] = timelineMode === 'compact'
    ? [detailedView, setDetailedView]
    : [politicalView, setPoliticalView]
  const changeTimelineMode = (next) => {
    setTimelineMode(next)
    try { localStorage.setItem('tl-mode', next) } catch { /* private mode */ }
  }
  const [drawer, setDrawer] = useState(false)
  const [finder, setFinder] = useState(false)
  const [mapOpen, setMapOpen] = useState(true) // the map beside the notes: open at first, can be closed and reopened
  // the quiz: progress lasts the visit; open or not belongs to the history entry, so Back from its notes reopens it
  const quiz = useQuiz(lang === 'hi' ? 'tp-quiz-hi' : 'tp-quiz') // a round is written in one language
  const q = params.get('q') || ''
  const scroller = useRef(null)
  const restoringStudy = useRouteScroll('timeline-study', scroller)

  const go = (e, p, v = mode) => {
    const next = new URLSearchParams()
    if (e) next.set('e', e)
    if (p) next.set('p', p)
    if (v === 'tl' || !e) next.set('v', v)
    setParams(next)
  }
  const select = (e, p) => go(e, p)
  // a bar clicked on the timeline is already on screen: keep the view where it is
  const pickedOnBar = useRef(false)
  const selectOnBar = (e, p) => { pickedOnBar.current = true; go(e, p) }
  // "Open notes" in the event player: the study page of the event, scrolled to it (its words marked)
  const openNotes = (e, p, text, dim) => {
    const next = new URLSearchParams()
    next.set('e', e)
    if (p) next.set('p', p)
    if (text) next.set('q', text)
    if (dim) next.set('d', dim)
    setParams(next)
  }
  // open a search hit in the study view, with the words marked and the point scrolled into view
  const openHit = ({ r, entry: e, part: p }, text) => {
    const next = new URLSearchParams()
    next.set('e', e.id)
    if (p) next.set('p', p.id)
    next.set('q', text.trim())
    if (r.kind !== 'name' && r.dim) next.set('d', r.dim)
    setParams(next)
    setFinder(false)
  }
  const clearQ = () => { const next = new URLSearchParams(params); next.delete('q'); next.delete('d'); setParams(next, { replace: true }) }

  // keep the selection in view on the timeline; start study pages at the top
  useEffect(() => {
    if (pickedOnBar.current) { pickedOnBar.current = false; return }
    const a = yearToU(part?.start ?? entry.start), b = yearToU(part?.end ?? entry.end)
    if (entry.lane !== 'theme' && selectedEntry) setView(([v0, v1]) => (a >= v0 && b <= v1 ? [v0, v1] : (() => {
      const span = Math.max(v1 - v0, (b - a) * 1.6)
      const c = (a + b) / 2
      const n0 = Math.min(Math.max(c - span / 2, 0), 1 - Math.min(span, 1))
      return [n0, n0 + Math.min(span, 1)]
    })()))
  }, [selectedEntry, entry.id, part?.id, mode]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (ev) => {
      if (ev.key === 'Escape') { setDrawer(false); setFinder(false); if (quiz.open && !ev.target.closest?.('input, select, textarea')) quiz.setOpen(false) }
      // Ctrl + / (or Ctrl + K) opens the search
      if ((ev.ctrlKey || ev.metaKey) && (ev.key === '/' || ev.code === 'Slash' || ev.key.toLowerCase() === 'k')) { ev.preventDefault(); setFinder(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }) // re-bound each render so Esc sees whether the quiz is open

  // after a search, bring the first marked word into view (in the section the hit came from)
  useEffect(() => {
    if (!q || mode !== 'study' || restoringStudy) return
    const t = setTimeout(() => {
      const d = params.get('d')
      const m = (d && document.querySelector(`#dim-${d} mark.tp-hit`)) || document.querySelector('.tp-read mark.tp-hit')
      if (m) { m.scrollIntoView({ block: 'center' }); m.classList.add('is-first') }
      else if (d) document.getElementById(`dim-${d}`)?.scrollIntoView({ block: 'start' })
    }, 80)
    return () => clearTimeout(t)
  }, [q, entry.id, part?.id, mode]) // eslint-disable-line react-hooks/exhaustive-deps

  const invId = part?.invasion || entry.invasion
  const inv = invId ? INVASIONS[invId] : null
  const mapSpec = part?.map || entry.map
  const dimsHere = DIMS.filter((d) => part?.dims?.[d.id] || entry.dims?.[d.id])
  const related = useMemo(() => linksFor(entry.id).sort((a, b) => a.y - b.y), [entry.id])
  if (related.length) dimsHere.push({ id: 'links', label: tr('Interactions') })
  // events of this page (and of the part open), oldest first
  const pageEvents = EVENTS.filter((ev) => ev.e === entry.id && (!part || !ev.p || ev.p === part.id)).sort((a, b) => a.y - b.y)
  if (pageEvents.length) dimsHere.unshift({ id: 'events', label: tr('Key events') })
  const numOf = (id) => dimsHere.findIndex((d) => d.id === id) + 1
  const span = [part?.start ?? entry.start, part?.end ?? entry.end]
  const contemp = useMemo(() => (entry.lane === 'theme' ? [] : contemporaries(entry.id, span[0], span[1])), [entry.id, span[0], span[1]]) // eslint-disable-line react-hooks/exhaustive-deps

  const idx = ORDER.findIndex((e) => e.id === entry.id)
  const prev = ORDER[idx - 1], next = ORDER[idx + 1]

  const jump = (id) => document.getElementById(`dim-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const otherEnd = (l) => {
    const mine = new Set(TRACKS.filter((t) => t.entry === entry.id).map((t) => t.id))
    return TRACK_BY_ID[mine.has(l.from) ? l.to : l.from]
  }

  return (
    <div className={`tp ${lang === 'hi' ? 'tp--hi' : ''}`} lang={lang}>
      <header className="tp-bar">
        <button className="tp-bar__contents" onClick={() => setDrawer(true)} aria-label={tr('Contents')}>☰<span> {tr('Contents')}</span></button>
        <div className="tp-seg" role="tablist">
          <button role="tab" aria-selected={mode === 'tl'} className={mode === 'tl' ? 'is-on' : ''} onClick={() => go(selectedEntry?.id, part?.id, 'tl')}>🕰 {tr('Timeline')}</button>
          <button role="tab" aria-selected={mode === 'study'} className={mode === 'study' ? 'is-on' : ''} onClick={() => go(selectedEntry?.id, part?.id, 'study')}>📖 {tr('Study')}</button>
        </div>
        <button className="tp-bar__search" onClick={() => setFinder(true)} title={tr('Search all of ancient and medieval history (Ctrl + /)')} aria-label={tr('Search')}>
          <SearchIcon /><span>{tr('Search')}</span><kbd>Ctrl /</kbd>
        </button>
        <QuizButton quiz={quiz} t={tr} onClick={() => quiz.setOpen(!quiz.open)} />
        <button className="tp-lang" lang={lang === 'hi' ? 'en' : 'hi'} onClick={() => { if (q) clearQ(); setLang(lang === 'hi' ? 'en' : 'hi') }}
          title={lang === 'hi' ? 'Show the timeline in English' : 'समयरेखा हिंदी में देखें'} aria-label={lang === 'hi' ? 'English' : 'हिंदी'}>{lang === 'hi' ? <>En<span>glish</span></> : 'हिंदी'}</button>
        <div className="tp-bar__where" style={{ '--c': entry.color }}>
          <i /><b>{tr(entry.short || entry.name)}</b>{part && <span>› {tr(part.name)}</span>}
          <em>{fmtRange(span[0], span[1])}</em>
        </div>
        <div className="tp-bar__nav">
          <button disabled={!prev} onClick={() => prev && go(prev.id)} title={prev ? `${tr('Previous')}: ${tr(prev.name)}` : ''}>‹ {prev ? tr(prev.short || prev.name) : ''}</button>
          <button disabled={!next} onClick={() => next && go(next.id)} title={next ? `${tr('Next')}: ${tr(next.name)}` : ''}>{next ? tr(next.short || next.name) : ''} ›</button>
        </div>
      </header>

      {mode === 'study' && <MapFab open={mapOpen} onToggle={() => setMapOpen((o) => !o)} />}

      {mode === 'tl' ? (
        <div className="tp-tl">
          <TimelineBar tracks={TRACKS} links={LINKS} selected={{ entry: entry.id, part: part?.id }} onSelect={selectOnBar} onOpenNotes={openNotes} mode={timelineMode} onModeChange={changeTimelineMode} view={view} setView={setView} />
        </div>
      ) : (
        <div className={`tp-study ${mapOpen ? '' : 'is-nomap'}`} ref={scroller}>
          <article className="tp-read" style={{ '--c': entry.color }}>
            <header className="tp-head" style={{ '--c': entry.color }}>
              <p className="tp-eyebrow">{tr(ERAS[entry.era])}{entry.lane === 'theme' ? ` · ${tr('Theme')}` : ''} · {fmtRange(entry.start, entry.end)}</p>
              <h1>{tr(entry.name)}</h1>
              {(entry.capital || entry.founder) && (
                <div className="tp-facts">
                  {entry.founder && <span><b>{tr('Founder')}</b><Lines text={tr(entry.founder)} /></span>}
                  {entry.capital && entry.capital !== '—' && <span><b>{tr('Capital')}</b><Lines text={tr(entry.capital)} /></span>}
                </div>
              )}
              <p className="tp-summary"><Hl text={tr(entry.summary)} q={q} /></p>
              {entry.parts?.length > 0 && (
                <div className="tp-parts">
                  <button className={!part ? 'is-on' : ''} onClick={() => select(entry.id)}>{tr('Overview')}</button>
                  {entry.parts.map((p) => (
                    <button key={p.id} className={part?.id === p.id ? 'is-on' : ''} onClick={() => select(entry.id, p.id)}>
                      {tr(p.name)}<em>{fmtRange(p.start, p.end)}</em>
                    </button>
                  ))}
                </div>
              )}
            </header>

            {part && (
              <section className="tp-part" style={{ '--c': entry.color }}>
                <p className="tp-eyebrow">{fmtRange(part.start, part.end)}</p>
                <h2>{tr(part.title || part.name)}</h2>
                {part.summary && <p className="tp-summary"><Hl text={tr(part.summary)} q={q} /></p>}
              </section>
            )}

            {contemp.length > 0 && (
              <details className="tp-contemp" open={!!part}>
                <summary>{tr('Ruling at the same time')} <em>{fmtRange(span[0], span[1])}</em></summary>
                <div className="tp-contemp__grid">
                  {contemp.map(([lane, rows]) => (
                    <div key={lane}>
                      <h5>{tr(LANE_LABEL[lane])}</h5>
                      {rows.map(({ t, kings, mid }) => (
                        <button key={t.id} style={{ '--c': t.color }} onClick={() => select(t.entry, kings.length ? partAt(BY_ID[t.entry], mid) : undefined)}>
                          <i /><span>{tr(t.name)}</span>{kings.length > 0 && <em>{kings.slice(0, 3).map((k) => tr(k)).join(', ')}{kings.length > 3 ? '…' : ''}</em>}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </details>
            )}

            <div className="tp-legendkw" aria-label={tr('Colour key for the notes')}><span>{tr('Marked in the notes:')}</span><strong className="kw kw--ruler">{tr('rulers, dynasties and people')}</strong><strong className="kw kw--term">{tr('key terms and texts')}</strong><strong className="kw kw--date">{tr('dates')}</strong></div>
            <nav className="tp-dims">
              {dimsHere.map((d, i) => <button key={d.id} onClick={() => jump(d.id)}><span className="tp-num">{i + 1}</span>{tr(d.label)}</button>)}
              {q && (
                <div className="tp-qchip">
                  <SearchIcon size={13} /><span>{tr('Marked:')} <b>“{q}”</b></span>
                  <button onClick={() => setFinder(true)}>{tr('Search again')}</button>
                  <button onClick={clearQ} aria-label={tr('Clear the marks')}>✕</button>
                </div>
              )}
            </nav>

            {pageEvents.length > 0 && (
              <section id="dim-events" className="tp-sec">
                <h3><span className="tp-num">{numOf('events')}</span>{tr('Key events in order')}</h3>
                <p className="tp-context">{tr('The landmarks of this period, oldest first: religion, battles, travellers, coins, monuments, texts and reforms. They also appear on the timeline and in the event player.')}</p>
                <ol className="tp-events">
                  {pageEvents.map((ev, i) => {
                    const T = ETYPE[ev.t]
                    return (
                      <li key={i} style={{ '--c': T.color }}>
                        <span className="tp-events__year">{circa(ev.approx)}{fmtYear(ev.y)}</span>
                        <span className="tp-events__icon" title={tr(T.label)}>{T.icon}</span>
                        <div><b><Hl text={tr(ev.title)} q={q} /></b> <Rich text={tr(ev.text)} q={q} /></div>
                      </li>
                    )
                  })}
                </ol>
              </section>
            )}

            {lang === 'hi' && dimsHere.some((d) => d.id !== 'events' && d.id !== 'links') && (
              <p className="tp-ennote">{tr('The detailed notes below are in English for now.')}</p>
            )}

            {DIMS.map((d) => {
              const pd = part?.dims?.[d.id], ed = entry.dims?.[d.id]
              if (!pd && !ed) return null
              const n = numOf(d.id)
              const ctx = CONTEXT[entry.id]?.[d.id]
              return (
                <section key={d.id} id={`dim-${d.id}`} className="tp-sec">
                  <h3><span className="tp-num">{n}</span>{tr(d.label)}</h3>
                  {ctx && <p className="tp-context"><Rich text={ctx} q={q} /></p>}
                  {pd && (d.id === 'terms' ? <Terms terms={pd} q={q} /> : (
                    <div className="tp-sub"><p className="tp-subhead">{tr(part.name)}</p><Points block={pd} q={q} num={n} /></div>
                  ))}
                  {ed && (d.id === 'terms' ? <Terms terms={ed} q={q} /> : (
                    <div className="tp-sub">{pd && <p className="tp-subhead">{tr('{name}: the whole period', { name: tr(entry.short || entry.name) })}</p>}<Points block={ed} q={q} num={n} from={pd ? Object.keys(pd).length : 0} /></div>
                  ))}
                </section>
              )
            })}

            {related.length > 0 && (
              <section id="dim-links" className="tp-sec">
                <h3><span className="tp-num">{numOf('links')}</span>{tr('Interactions with other kingdoms')}</h3>
                <p className="tp-context">{tr('How this kingdom dealt with its neighbours and the wider world, in date order: wars, marriages, embassies, trade and religious missions.')}</p>
                <ul className="tp-links">
                  {related.map((l, i) => {
                    const o = otherEnd(l), T = TYPE[l.type]
                    return (
                      <li key={i} style={{ '--c': T.color }}>
                        <span className="tp-linktype">{T.icon} {tr(T.label)}</span>
                        <span className="tp-linkyear">{fmtYear(l.y)}</span>
                        <span className="tp-linktext"><Lines text={tr(l.label)} q={q} /></span>
                        {o && !o.ext && o.entry !== entry.id ? <button onClick={() => select(o.entry, o.part)}>{tr(o.name)} →</button> : <span />}
                      </li>
                    )
                  })}
                </ul>
                <button className="tp-ghost" onClick={() => go(entry.id, part?.id, 'tl')}>{tr('See these as arrows on the timeline')} →</button>
              </section>
            )}

            <footer className="tp-pager">
              {prev ? <button onClick={() => go(prev.id)}><em>{tr('Previous')}</em>{tr(prev.name)}</button> : <span />}
              {next ? <button onClick={() => go(next.id)}><em>{tr('Next')}</em>{tr(next.name)}</button> : <span />}
            </footer>
          </article>

          {mapOpen && <aside className="tp-aside">
            <div className="tp-mapcard">
              <button className="tp-mapclose" onClick={() => setMapOpen(false)} title={tr('Close the map (the floating map button opens it again)')} aria-label={tr('Close the map')}>✕</button>
              <HistoryMap entry={entry} part={part} map={mapSpec} color={entry.color} route={inv?.route} routeColor={inv?.invader.color} />
            </div>
            {mapSpec?.places?.length > 0 && (
              <div className="tp__card">
                <h3>{tr('Key places')}</h3>
                <ul className="tp__places">
                  {mapSpec.places.map(([n, , , k], i) => <li key={`${n}-${i}`}><i className={`k-${k || 'city'}`} />{tr(n)}</li>)}
                </ul>
              </div>
            )}
          </aside>}
        </div>
      )}


      {quiz.open && (
        <Quiz quiz={quiz} size={QUIZ_N} scopes={SCOPES.map((s) => ({ ...s, label: tr(s.label) }))} scopeLabel={tr('Part')} t={tr}
          intro={tr('10 quick questions from the timeline: which came first, which dynasty or age an event belongs to, who ruled next, and when. Answer, then open the notes to read more; Back brings you to the same question.')}
          makeRound={makeRound}
          onOpen={({ e, p }) => go(e, p, 'study')}
          frame={({ tag, body, nav }) => (
            <aside className="mh-detail qz-float" style={{ '--c': 'var(--accent)' }} aria-label={tr('Timeline quiz')}>
              <div className="mh-detail__top">
                <span className="mh-detail__tag"><i />{tag}</span>
                <button onClick={() => quiz.setOpen(false)} title={tr('Close (Esc)')} aria-label={tr('Close')}>×</button>
              </div>
              {body}
              {nav}
            </aside>
          )} />
      )}

      {finder && <SearchBox initial={q} onPick={openHit} onClose={() => setFinder(false)} />}

      {drawer && <Contents current={entry.id} onClose={() => setDrawer(false)} onPick={(e, p) => { setDrawer(false); go(e, p) }} />}
    </div>
  )
}
