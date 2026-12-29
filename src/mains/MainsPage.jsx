import { useEffect, useMemo, useState } from 'react'
import { FRESH, getData } from '../getData.js'
import { Link, useSearchParams } from 'react-router-dom'
import { search, wordSet } from './search.js'
import { hindiText, setLang, t, useHindi } from './lang.js'
import './mains.css'

// Mains: every GS question from 2011 to 2026, by syllabus tree (paper → syllabus pointer → micro-theme), by year
// (paper order), by theme and by subject. Data: public/data/mains/mains.json, built by scripts/mains.mjs.

const VIEWS = [['tree', 'Syllabus tree'], ['year', 'Year-wise'], ['theme', 'Theme-wise'], ['subject', 'Subject-wise']]
const PAPERS = [[0, 'All papers'], [1, 'GS I'], [2, 'GS II'], [3, 'GS III'], [4, 'GS IV']]
const ROMAN = ['', 'I', 'II', 'III', 'IV']
const PAGE = 40 // search results shown at a time

let cache = null
function useMains() {
  const [data, setData] = useState(cache)
  const [error, setError] = useState('')
  useEffect(() => {
    if (cache) return
    getData('/data/mains/mains.json', FRESH)
      .then((d) => { cache = index(d); setData(cache) }).catch(() => setError('The Mains questions could not be loaded. Check your connection and reload.'))
  }, [])
  return { data, error }
}

function index(d) {
  const theme = Object.fromEntries(d.themes.map((t) => [t.id, t]))
  const micro = Object.fromEntries(d.micro.map((m) => [m.id, m]))
  const old = new Set(d.papers.filter((p) => p.old).map((p) => `${p.year}-${p.paper}`))
  const byMicro = {}, byTheme = {}, byPointer = {} // byPointer: questions on a pointer that none of its micro-themes covers
  const entries = []
  for (const q of d.questions) {
    for (const m of q.mt || []) (byMicro[m] ||= []).push(q)
    for (const p of q.pt || []) (byPointer[p] ||= []).push(q)
    if (q.t) (byTheme[q.t] ||= []).push(q)
    // 2011 and 2012 had two GS papers with a different split, so there the paper filter goes by the topic's paper today
    q.old = old.has(`${q.y}-${q.p}`)
    q.in = q.old ? theme[q.t]?.paper || 0 : q.p
    entries.push({ q, text: wordSet(q.q), topics: wordSet([theme[q.t]?.name, ...(q.mt || []).map((m) => micro[m]?.name)].join(' ')) })
  }
  const years = [...new Set(d.questions.map((q) => q.y))].sort((a, b) => b - a)
  return { ...d, theme, microById: micro, byMicro, byTheme, byPointer, entries, years, loose: d.questions.filter((q) => !q.t) }
}

const words = new Map()
function hindiWords(q) {
  if (!words.has(q.id)) words.set(q.id, wordSet(hindiText(q.id) || ''))
  return words.get(q.id)
}

const newest = (a, b) => b.y - a.y || a.p - b.p || a.n - b.n || (a.s || '').localeCompare(b.s || '')

export default function MainsPage() {
  const { data, error } = useMains()
  const { hi, failed } = useHindi()
  const [params, setParams] = useSearchParams()
  const view = VIEWS.some(([k]) => k === params.get('view')) ? params.get('view') : 'tree'
  const paper = Number(params.get('paper')) || 0
  const [query, setQuery] = useState('')
  const set = (k, v) => { const p = new URLSearchParams(params); if (v) p.set(k, v); else p.delete(k); setParams(p, { replace: true }) }

  const searching = Boolean(query.trim())
  const match = useMemo(() => (q) => !paper || q.in === paper, [paper])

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
          {VIEWS.map(([k, label]) => <button key={k} type="button" role="tab" aria-selected={!searching && view === k} className={!searching && view === k ? 'is-on' : ''} onClick={() => { setQuery(''); set('view', k === 'tree' ? '' : k) }}>{label}</button>)}
        </div>
        <div className="seg seg--inline mains__papers" role="group" aria-label="Paper">
          {PAPERS.map(([p, label]) => <button key={p} type="button" className={paper === p ? 'is-on' : ''} aria-pressed={paper === p} onClick={() => set('paper', p ? String(p) : '')}>{label}</button>)}
        </div>
        <input className="mains__search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={hi ? 'सभी वर्षों में खोजें, जैसे संघवाद' : 'Search all years, e.g. federalism'} aria-label="Search questions from all years" />
        <button type="button" className="mains__lang" lang={hi ? 'en' : 'hi'} onClick={() => setLang(hi ? 'en' : 'hi')}
          title={hi ? 'Show the questions in English' : 'प्रश्न हिंदी में देखें'}>{hi ? 'English' : 'हिंदी'}</button>
      </div>

      {failed && <p className="auth__msg auth__msg--error" role="alert">The Hindi questions could not be loaded. Check your connection and try again.</p>}
      {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
      {!data ? !error && <p className="acct-loading" role="status"><span className="acct-spinner" aria-hidden /> Loading Mains questions…</p> : (
        <>
          {searching ? <Results key={`${query}|${paper}`} data={data} paper={paper} match={match} query={query} /> : (
            <>
              {view === 'tree' && <Tree data={data} paper={paper} match={match} />}
              {view === 'year' && <Years data={data} paper={paper} match={match} />}
              {view === 'theme' && <Themes data={data} paper={paper} match={match} />}
              {view === 'subject' && <Subjects data={data} paper={paper} match={match} />}
            </>
          )}
          <p className="mains__note">Questions for 2013–2026 come from transcriptions of the papers; 2011 and 2012 (the older two-paper pattern) were typed from the scanned papers, which are linked in the year-wise view. Marks and word limits were checked against published copies of the papers. The Hindi is UPSC’s own Hindi text from the same papers, typed from the scans; no scan was found for 2013, so that year follows published copies. Themes, micro-themes and subjects are study aids, not official. Check the official UPSC paper before relying on exact wording.</p>
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ search */

function Results({ data, paper, match, query }) {
  const [limit, setLimit] = useState(PAGE)
  const { hi } = useHindi()
  const { byText, byTopic } = useMemo(() => {
    const found = search(data.entries.filter((e) => match(e.q)).map((e) => (hi ? { ...e, text: [...e.text, ...hindiWords(e.q)] } : e)), query)
    return { byText: found.byText.sort(newest), byTopic: found.byTopic.sort(newest) }
  }, [data, match, query, hi])
  const total = byText.length + byTopic.length
  const where = paper ? `in GS ${ROMAN[paper]}` : 'in all papers'
  if (!total) {
    return (
      <p className="mains__empty" role="status">
        No question {where} matches “{query.trim()}”. {paper ? 'Try All papers, or use fewer words.' : 'Try fewer words, or a different one.'}
      </p>
    )
  }
  const text = byText.slice(0, limit)
  const topic = byTopic.slice(0, Math.max(0, limit - byText.length))
  return (
    <section className="mains__paper" aria-label="Search results">
      <h2 className="mains__paperhead" role="status">{total} {total === 1 ? 'question' : 'questions'} <small>{where}, 2011–2026, newest first</small></h2>
      {text.length > 0 && <QuestionList qs={text} data={data} />}
      {topic.length > 0 && <h3 className="mains__sub">{byText.length ? 'Also on this topic, without the exact words' : 'On this topic, without the exact words'}</h3>}
      {topic.length > 0 && <QuestionList qs={topic} data={data} />}
      {limit < total && <button type="button" className="mains__more" onClick={() => setLimit(limit + PAGE)}>Show {Math.min(PAGE, total - limit)} more of {total}</button>}
    </section>
  )
}

/* ------------------------------------------------------------------ syllabus tree */

const elsewhere = (paper) => `Asked in GS ${ROMAN[paper]}, on a topic from another paper`

const onPointer = (pt, data) => [...pt.micro.flatMap((id) => data.byMicro[id] || []), ...(data.byPointer[pt.id] || [])]

function Tree({ data, paper, match }) {
  const papers = paper ? [paper] : [1, 2, 3, 4]
  const others = paper ? data.pointers.filter((x) => x.paper !== paper && onPointer(x, data).some(match)) : []
  const loose = data.loose.filter(match)
  return (
    <>
      {papers.map((p) => {
        const pointers = data.pointers.filter((x) => x.paper === p)
        return (
          <section key={p} className="mains__paper">
            <h2 className="mains__paperhead">GS Paper {ROMAN[p]} <small>{pointers.length} syllabus pointers</small></h2>
            <ol className="tree">{pointers.map((pt) => <Pointer key={pt.id} pt={pt} data={data} match={match} />)}</ol>
          </section>
        )
      })}
      {others.length > 0 && (
        <section className="mains__paper">
          <h2 className="mains__paperhead">{elsewhere(paper)}</h2>
          <ol className="tree">{others.map((pt) => <Pointer key={pt.id} pt={pt} data={data} match={match} onlyAsked />)}</ol>
        </section>
      )}
      {loose.length > 0 && <Loose qs={loose} data={data} />}
    </>
  )
}

// questions that no topic on the current syllabus covers; all of them are from the old 2011 and 2012 papers
function Loose({ qs, data }) {
  return (
    <section className="mains__paper">
      <h2 className="mains__paperhead">Not on today’s GS syllabus</h2>
      <ul className="mains__groups"><Group title="Statistics, first aid and names in the news (2011 and 2012)" qs={qs} data={data} years={data.years} /></ul>
    </section>
  )
}

function Pointer({ pt, data, match, onlyAsked }) {
  const [open, setOpen] = useState(false)
  const micros = pt.micro.map((id) => ({ m: data.microById[id], qs: (data.byMicro[id] || []).filter(match) }))
  const rest = (data.byPointer[pt.id] || []).filter(match)
  const total = new Set([...micros.flatMap((x) => x.qs), ...rest].map((q) => q.id)).size
  return (
    <li className={`tree__pointer${open ? ' is-open' : ''}`}>
      <button type="button" className="tree__ptbtn" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="tree__id">{pt.id.replace('GS', '').replace('.', '·')}</span>
        <span className="tree__text">{pt.text}</span>
        <span className="tree__count">{total} <small>Qs</small></span>
        <span className="tree__chev" aria-hidden>▸</span>
      </button>
      {open && (
        <ul className="tree__micros">
          {micros.map(({ m, qs }) => (!onlyAsked || qs.length > 0) && <Micro key={m.id} m={m} qs={qs} data={data} />)}
          {rest.length > 0 && <Micro m={{ id: pt.id, name: 'Other questions on this pointer' }} qs={rest} data={data} />}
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
        <span className="tree__mmeta">{qs.length ? `${qs.length} ${qs.length === 1 ? 'question' : 'questions'} · ${years.size} ${years.size === 1 ? 'year' : 'years'}` : 'no question found'}</span>
      </button>
      {open && <QuestionList qs={[...qs].sort(newest)} data={data} hideMicro={m.id} />}
    </li>
  )
}

/* ------------------------------------------------------------------ year-wise */

function Years({ data, paper, match }) {
  const [year, setYear] = useState(data.years[0])
  const papers = data.papers.filter((p) => p.year === year)
    .map((p) => ({ ...p, qs: data.questions.filter((q) => q.y === year && q.p === p.paper && match(q)) })).filter((p) => p.qs.length)
  return (
    <>
      <div className="mains__years" role="group" aria-label="Year">
        {data.years.map((y) => <button key={y} type="button" className={year === y ? 'is-on' : ''} aria-pressed={year === y} onClick={() => setYear(y)}>{y}</button>)}
      </div>
      {papers.map((p) => {
        const scans = data.scans.filter((f) => f.startsWith(`${year}-${p.paper}-`))
        return (
          <section key={p.paper} className="mains__paper">
            <h2 className="mains__paperhead">{year} · {p.old ? `General Studies Paper ${ROMAN[p.paper]} (old pattern)` : `GS Paper ${ROMAN[p.paper]}`} <small>{p.qs.length} questions</small></h2>
            {p.old && (
              <p className="mains__scan">Until 2012 Mains had two GS papers, with a choice inside most questions.{paper > 0 && ` Showing only the questions on today’s GS ${ROMAN[paper]} topics.`} Typed from the scanned paper:
                {' '}{scans.map((f, i) => <a key={f} href={`/data/mains/scans/${f}`} target="_blank" rel="noopener noreferrer">page {i + 1}</a>).reduce((a, b) => [a, ' · ', b])}</p>
            )}
            {p.groups ? p.groups.map((g) => {
              const qs = p.qs.filter((q) => q.n === g.n)
              return qs.length > 0 && (
                <div key={g.n} className="mains__section">
                  <h3 className="mains__instr"><b>Q{g.n}</b> <Instruction id={`${year}-${p.paper}-${g.n}`} text={g.text} /></h3>
                  <QuestionList qs={qs} data={data} numbered />
                </div>
              )
            }) : <QuestionList qs={p.qs} data={data} numbered />}
          </section>
        )
      })}
      {!papers.length && <p className="mains__empty">No {year} question is on a GS {ROMAN[paper]} topic.</p>}
    </>
  )
}

/* ------------------------------------------------------------------ theme-wise and subject-wise */

function Themes({ data, paper, match }) {
  const papers = paper ? [paper] : [1, 2, 3, 4]
  const group = (t) => <Group key={t.id} title={t.name} tag={paper && t.paper !== paper ? `GS ${ROMAN[t.paper]}` : ''} qs={(data.byTheme[t.id] || []).filter(match)} data={data} years={data.years} />
  const others = paper ? data.themes.filter((t) => t.paper && t.paper !== paper && (data.byTheme[t.id] || []).some(match)) : []
  const loose = data.loose.filter(match)
  return (
    <>
      {papers.map((p) => {
        const sections = [...new Set(data.themes.filter((t) => t.paper === p).map((t) => t.section))]
        return (
          <section key={p} className="mains__paper">
            <h2 className="mains__paperhead">GS Paper {ROMAN[p]}</h2>
            {sections.map((s) => (
              <div key={s} className="mains__section">
                <h3>{s}</h3>
                <ul className="mains__groups">{data.themes.filter((t) => t.paper === p && t.section === s).map(group)}</ul>
              </div>
            ))}
          </section>
        )
      })}
      {others.length > 0 && (
        <section className="mains__paper">
          <h2 className="mains__paperhead">{elsewhere(paper)}</h2>
          <ul className="mains__groups">{others.map(group)}</ul>
        </section>
      )}
      {loose.length > 0 && <Loose qs={loose} data={data} />}
    </>
  )
}

function Subjects({ data, paper, match }) {
  const subjects = useMemo(() => {
    const out = new Map()
    for (const t of data.themes) {
      if (!t.paper) continue
      const key = `${t.paper}|${t.section}`
      if (!out.has(key)) out.set(key, { paper: t.paper, name: t.section, qs: [] })
      out.get(key).qs.push(...(data.byTheme[t.id] || []).filter(match))
    }
    return [...out.values()].sort((a, b) => a.paper - b.paper) // stable: keeps syllabus order within a paper
  }, [data, match])
  const group = (s) => <Group key={`${s.paper}${s.name}`} title={s.name} tag={`GS ${ROMAN[s.paper]}`} qs={s.qs} data={data} years={data.years} />
  const others = paper ? subjects.filter((s) => s.paper !== paper && s.qs.length) : []
  const loose = data.loose.filter(match)
  return (
    <>
      <ul className="mains__groups mains__groups--subjects">{subjects.filter((s) => !paper || s.paper === paper).map(group)}</ul>
      {others.length > 0 && (
        <section className="mains__paper">
          <h2 className="mains__paperhead">{elsewhere(paper)}</h2>
          <ul className="mains__groups">{others.map(group)}</ul>
        </section>
      )}
      {loose.length > 0 && <Loose qs={loose} data={data} />}
    </>
  )
}

function Group({ title, tag, qs, data, years }) {
  const [open, setOpen] = useState(false)
  const per = Object.fromEntries(years.map((y) => [y, 0]))
  for (const q of qs) per[q.y]++
  const max = Math.max(1, ...Object.values(per))
  return (
    <li className={`mains__group${open ? ' is-open' : ''}`}>
      <button type="button" className="mains__gbtn" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="mains__gname">{tag && <em>{tag}</em>}{title}</span>
        <span className="mains__spark" aria-label="Questions per year, 2011 to 2026">
          {[...years].reverse().map((y) => <i key={y} title={`${y}: ${per[y]}`} style={{ height: `${Math.max(8, (per[y] / max) * 100)}%` }} className={per[y] ? '' : 'is-zero'} />)}
        </span>
        <span className="tree__count">{qs.length} <small>Qs</small></span>
        <span className="tree__chev" aria-hidden>▸</span>
      </button>
      {open && <QuestionList qs={[...qs].sort(newest)} data={data} />}
    </li>
  )
}

/* ------------------------------------------------------------------ questions */

const label = (q) => `Q${q.n}${q.s ? `(${q.s})` : ''}`

function Instruction({ id, text }) {
  const { hi } = useHindi()
  const h = hi && hindiText(id)
  return h ? <span lang="hi">{h}</span> : text
}

function QuestionList({ qs, data, numbered, hideMicro }) {
  const { hi } = useHindi()
  return (
    <ol className={`mq${numbered ? ' mq--numbered' : ''}`}>
      {qs.map((q) => (
        <li key={q.id} className="mq__item">
          {numbered && <span className="mq__n">{label(q)}</span>}
          <div className="mq__body">
            {hi && hindiText(q.id) ? <div className="mq__hi" lang="hi"><QuestionText text={hindiText(q.id)} /></div> : <QuestionText text={q.q} />}
            {hi && !hindiText(q.id) && <p className="mq__nohi" lang="hi">इस प्रश्न का हिंदी पाठ उपलब्ध नहीं है।</p>}
            <p className="mq__meta">
              {!numbered && <span className="mq__src">{q.y} · {q.old ? 'old ' : ''}GS {ROMAN[q.p]} · {label(q)}</span>}
              {(q.m || q.w) && <span className="mq__marks">{[q.m && `${q.m} ${t(q.m === 1 ? 'mark' : 'marks')}`, q.w && (typeof q.w === 'number' ? `${q.w} ${t('words')}` : q.w)].filter(Boolean).join(' · ')}</span>}
              {q.t && data.theme[q.t] && <span className="mq__chip">{data.theme[q.t].name}</span>}
              {(q.mt || []).filter((id) => id !== hideMicro).map((id) => <span key={id} className="mq__chip mq__chip--micro">{data.microById[id]?.name}</span>)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}

// Lines that start with "|" are table rows; the first row of each table is its heading.
function QuestionText({ text }) {
  if (!text.includes('\n|') && !text.startsWith('|')) return <p className="mq__text">{text}</p>
  const blocks = []
  for (const line of text.split('\n')) {
    const table = line.startsWith('|')
    const last = blocks[blocks.length - 1]
    if (last && last.table === table) last.lines.push(line)
    else blocks.push({ table, lines: [line] })
  }
  const cells = (line) => line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
  return blocks.map((b, i) => (b.table ? (
    <div key={i} className="mq__tablewrap">
      <table className="mq__table">
        <thead><tr>{cells(b.lines[0]).map((c, j) => <th key={j} scope="col">{c}</th>)}</tr></thead>
        <tbody>{b.lines.slice(1).map((l, k) => <tr key={k}>{cells(l).map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  ) : <p key={i} className="mq__text">{b.lines.join('\n')}</p>))
}
