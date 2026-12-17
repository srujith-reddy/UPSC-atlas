import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import './mains.css'

// Mains: every GS question from 2011 to 2026, by syllabus tree (paper → syllabus pointer → micro-theme), by year
// (paper order), by theme and by subject. Data: public/data/mains/mains.json, built by scripts/mains.mjs.

const VIEWS = [['tree', 'Syllabus tree'], ['year', 'Year-wise'], ['theme', 'Theme-wise'], ['subject', 'Subject-wise']]
const PAPERS = [[0, 'All papers'], [1, 'GS I'], [2, 'GS II'], [3, 'GS III'], [4, 'GS IV']]
const ROMAN = ['', 'I', 'II', 'III', 'IV']

let cache = null
function useMains() {
  const [data, setData] = useState(cache)
  const [error, setError] = useState('')
  useEffect(() => {
    if (cache) return
    fetch('/data/mains/mains.json').then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then((d) => { cache = index(d); setData(cache) }).catch(() => setError('The Mains questions could not be loaded. Check your connection and reload.'))
  }, [])
  return { data, error }
}

function index(d) {
  const theme = Object.fromEntries(d.themes.map((t) => [t.id, t]))
  const micro = Object.fromEntries(d.micro.map((m) => [m.id, m]))
  const byMicro = {}, byTheme = {}
  for (const q of d.questions) {
    for (const m of q.mt || []) (byMicro[m] ||= []).push(q)
    if (q.t) (byTheme[q.t] ||= []).push(q)
  }
  const years = [...new Set(d.questions.map((q) => q.y))].sort((a, b) => b - a)
  return { ...d, theme, microById: micro, byMicro, byTheme, years }
}

const newest = (a, b) => b.y - a.y || a.p - b.p || a.n - b.n
const norm = (s) => s.toLowerCase()

export default function MainsPage() {
  const { data, error } = useMains()
  const [params, setParams] = useSearchParams()
  const view = VIEWS.some(([k]) => k === params.get('view')) ? params.get('view') : 'tree'
  const paper = Number(params.get('paper')) || 0
  const [query, setQuery] = useState('')
  const set = (k, v) => { const p = new URLSearchParams(params); if (v) p.set(k, v); else p.delete(k); setParams(p, { replace: true }) }

  const match = useMemo(() => {
    const words = norm(query).split(/\s+/).filter(Boolean)
    return (q) => (!paper || q.p === paper) && (!words.length || words.every((w) => norm(q.q).includes(w)))
  }, [query, paper])

  return (
    <div className="page mains">
      <header className="mains__head">
        <p className="eyebrow">Mains</p>
        <h1 className="display mains__title">Mains PYQs, 2011–2026</h1>
        <p className="lede">Every General Studies question from 60 papers, mapped to the official syllabus: browse by syllabus pointer and micro-theme, by year in paper order, by theme or by subject.</p>
        {data && (
          <dl className="mains__facts">
            <div><dt>{data.questions.length.toLocaleString('en-IN')}</dt><dd>questions</dd></div>
            <div><dt>{data.papers.length}</dt><dd>GS papers</dd></div>
            <div><dt>{data.pointers.length}</dt><dd>syllabus pointers</dd></div>
            <div><dt>{data.micro.length}</dt><dd>micro-themes</dd></div>
          </dl>
        )}
        <p className="mains__links"><Link to="/prelims/syllabus?stage=mains">Full Mains syllabus (GS I–IV, Essay, Optional) →</Link></p>
      </header>

      <div className="mains__bar">
        <div className="lb__tabs" role="tablist" aria-label="View">
          {VIEWS.map(([k, label]) => <button key={k} type="button" role="tab" aria-selected={view === k} className={view === k ? 'is-on' : ''} onClick={() => set('view', k === 'tree' ? '' : k)}>{label}</button>)}
        </div>
        <div className="seg seg--inline mains__papers" role="group" aria-label="Paper">
          {PAPERS.map(([p, label]) => <button key={p} type="button" className={paper === p ? 'is-on' : ''} aria-pressed={paper === p} onClick={() => set('paper', p ? String(p) : '')}>{label}</button>)}
        </div>
        <input className="mains__search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search questions, e.g. federalism" aria-label="Search questions" />
      </div>

      {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
      {!data ? !error && <p className="acct-loading" role="status"><span className="acct-spinner" aria-hidden /> Loading Mains questions…</p> : (
        <>
          {view === 'tree' && <Tree data={data} paper={paper} match={match} searching={Boolean(query.trim())} />}
          {view === 'year' && <Years data={data} paper={paper} match={match} />}
          {view === 'theme' && <Themes data={data} paper={paper} match={match} searching={Boolean(query.trim())} />}
          {view === 'subject' && <Subjects data={data} paper={paper} match={match} searching={Boolean(query.trim())} />}
          <p className="mains__note">Questions for 2013–2026 come from transcriptions of the papers; 2011 and 2012 (the older two-paper pattern) are shown from scans, with machine-read text that may contain errors. Themes, micro-themes and subjects are study aids: micro-themes are matched to questions automatically, and a question appears under a micro-theme only when its wording clearly fits. Check the official UPSC paper before relying on exact wording.</p>
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ syllabus tree */

function Tree({ data, paper, match, searching }) {
  const papers = paper ? [paper] : [1, 2, 3, 4]
  return papers.map((p) => {
    const pointers = data.pointers.filter((x) => x.paper === p)
    return (
      <section key={p} className="mains__paper">
        <h2 className="mains__paperhead">GS Paper {ROMAN[p]} <small>{pointers.length} syllabus pointers</small></h2>
        <ol className="tree">
          {pointers.map((pt) => <Pointer key={pt.id} pt={pt} data={data} match={match} searching={searching} />)}
        </ol>
      </section>
    )
  })
}

function Pointer({ pt, data, match, searching }) {
  const [open, setOpen] = useState(false)
  const micros = pt.micro.map((id) => ({ m: data.microById[id], qs: (data.byMicro[id] || []).filter(match) }))
  const total = new Set(micros.flatMap((x) => x.qs.map((q) => q.id))).size
  if (searching && !total) return null
  const shown = open || (searching && total > 0)
  return (
    <li className={`tree__pointer${shown ? ' is-open' : ''}`}>
      <button type="button" className="tree__ptbtn" onClick={() => setOpen(!open)} aria-expanded={shown}>
        <span className="tree__id">{pt.id.replace('GS', '').replace('.', '·')}</span>
        <span className="tree__text">{pt.text}</span>
        <span className="tree__count">{total} <small>Qs</small></span>
        <span className="tree__chev" aria-hidden>▸</span>
      </button>
      {shown && (
        <ul className="tree__micros">
          {micros.map(({ m, qs }) => (!searching || qs.length > 0) && <Micro key={m.id} m={m} qs={qs} data={data} />)}
        </ul>
      )}
    </li>
  )
}

function Micro({ m, qs, data }) {
  const [open, setOpen] = useState(false)
  const years = new Set(qs.map((q) => q.y))
  return (
    <li className={`tree__micro${open ? ' is-open' : ''}`}>
      <button type="button" className="tree__mbtn" onClick={() => setOpen(!open)} aria-expanded={open} disabled={!qs.length}>
        <span className="tree__dot" aria-hidden />
        <span className="tree__mname">{m.name}</span>
        <span className="tree__mmeta">{qs.length ? `${qs.length} ${qs.length === 1 ? 'question' : 'questions'} · ${years.size} ${years.size === 1 ? 'year' : 'years'}` : 'not asked yet'}</span>
      </button>
      {open && <QuestionList qs={[...qs].sort(newest)} data={data} hideMicro={m.id} />}
    </li>
  )
}

/* ------------------------------------------------------------------ year-wise */

function Years({ data, paper, match }) {
  const [year, setYear] = useState(data.years[0])
  const papers = data.papers.filter((p) => p.year === year && (!paper || p.paper === paper || p.scan))
  return (
    <>
      <div className="mains__years" role="group" aria-label="Year">
        {data.years.map((y) => <button key={y} type="button" className={year === y ? 'is-on' : ''} aria-pressed={year === y} onClick={() => setYear(y)}>{y}</button>)}
      </div>
      {papers.map((p) => {
        const qs = data.questions.filter((q) => q.y === year && q.p === p.paper && (p.scan ? true : match(q)))
        const scans = data.scans.filter((f) => f.startsWith(`${year}-${p.paper}-`))
        return (
          <section key={p.paper} className="mains__paper">
            <h2 className="mains__paperhead">{year} · {p.scan ? `General Studies Paper ${ROMAN[p.paper]} (old pattern)` : `GS Paper ${ROMAN[p.paper]}`} <small>{p.count} questions</small></h2>
            {p.scan && (
              <p className="mains__scan">Until 2012 Mains had two GS papers. These questions are machine-read from the scanned paper and may contain errors: read the scan for exact wording.
                {' '}{scans.map((f, i) => <a key={f} href={`/data/mains/scans/${f}`} target="_blank" rel="noopener noreferrer">page {i + 1}</a>).reduce((a, b) => [a, ' · ', b])}</p>
            )}
            {qs.length ? <QuestionList qs={qs} data={data} numbered /> : <p className="mains__empty">No question in this paper matches your search.</p>}
          </section>
        )
      })}
    </>
  )
}

/* ------------------------------------------------------------------ theme-wise and subject-wise */

function Themes({ data, paper, match, searching }) {
  const papers = paper ? [paper] : [1, 2, 3, 4]
  return papers.map((p) => {
    const sections = [...new Set(data.themes.filter((t) => t.paper === p).map((t) => t.section))]
    return (
      <section key={p} className="mains__paper">
        <h2 className="mains__paperhead">GS Paper {ROMAN[p]}</h2>
        {sections.map((s) => (
          <div key={s} className="mains__section">
            <h3>{s}</h3>
            <ul className="mains__groups">
              {data.themes.filter((t) => t.paper === p && t.section === s).map((t) => (
                <Group key={t.id} title={t.name} qs={(data.byTheme[t.id] || []).filter(match)} data={data} searching={searching} years={data.years} />
              ))}
            </ul>
          </div>
        ))}
      </section>
    )
  })
}

function Subjects({ data, paper, match, searching }) {
  const subjects = useMemo(() => {
    const out = new Map()
    for (const t of data.themes) {
      if (!t.paper || (paper && t.paper !== paper)) continue
      const key = `${t.paper}|${t.section}`
      if (!out.has(key)) out.set(key, { paper: t.paper, name: t.section, qs: [] })
      out.get(key).qs.push(...(data.byTheme[t.id] || []))
    }
    return [...out.values()].sort((a, b) => a.paper - b.paper) // stable: keeps syllabus order within a paper
  }, [data, paper])
  return (
    <ul className="mains__groups mains__groups--subjects">
      {subjects.map((s) => <Group key={`${s.paper}${s.name}`} title={s.name} tag={`GS ${ROMAN[s.paper]}`} qs={s.qs.filter(match)} data={data} searching={searching} years={data.years} />)}
    </ul>
  )
}

function Group({ title, tag, qs, data, searching, years }) {
  const [open, setOpen] = useState(false)
  if (searching && !qs.length) return null
  const per = Object.fromEntries(years.map((y) => [y, 0]))
  for (const q of qs) per[q.y]++
  const max = Math.max(1, ...Object.values(per))
  const shown = open || (searching && qs.length > 0 && qs.length <= 12)
  return (
    <li className={`mains__group${shown ? ' is-open' : ''}`}>
      <button type="button" className="mains__gbtn" onClick={() => setOpen(!open)} aria-expanded={shown}>
        <span className="mains__gname">{tag && <em>{tag}</em>}{title}</span>
        <span className="mains__spark" aria-label="Questions per year, 2011 to 2026">
          {[...years].reverse().map((y) => <i key={y} title={`${y}: ${per[y]}`} style={{ height: `${Math.max(8, (per[y] / max) * 100)}%` }} className={per[y] ? '' : 'is-zero'} />)}
        </span>
        <span className="tree__count">{qs.length} <small>Qs</small></span>
        <span className="tree__chev" aria-hidden>▸</span>
      </button>
      {shown && <QuestionList qs={[...qs].sort(newest)} data={data} />}
    </li>
  )
}

/* ------------------------------------------------------------------ questions */

function QuestionList({ qs, data, numbered, hideMicro }) {
  return (
    <ol className={`mq${numbered ? ' mq--numbered' : ''}`}>
      {qs.map((q) => (
        <li key={q.id} className={`mq__item${q.scan ? ' is-scan' : ''}`}>
          {numbered && <span className="mq__n">Q{q.n}</span>}
          <div className="mq__body">
            <p className="mq__text">{q.q}</p>
            <p className="mq__meta">
              {!numbered && <span className="mq__src">{q.y} · GS {ROMAN[q.p]} · Q{q.n}</span>}
              {q.m && <span>{q.m} marks</span>}
              {q.t && data.theme[q.t] && <span className="mq__chip">{data.theme[q.t].name}</span>}
              {(q.mt || []).filter((id) => id !== hideMicro).map((id) => <span key={id} className="mq__chip mq__chip--micro">{data.microById[id]?.name}</span>)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}
