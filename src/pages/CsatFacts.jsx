import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CSAT_LESSONS } from '../nav.js'
import { questionPath } from '../pyqLinks.js'
import { FACTS } from './csatFacts.js'
import './csat.css'

// The CSAT facts to know by heart (csatFacts.js): the lists of one lesson (FactLists, used by CsatLesson.jsx),
// and all of them on one page with a search box (/prelims/csat/facts).

const COUNT = (lists) => lists.reduce((n, g) => n + g.rows.length, 0)

// Which columns are the answer. A table may hold two or three tables side by side: the heading of its first column comes again.
const answers = (g) => g.head.map((h, i) => i >= (g.given || 1) && h !== g.head[0])

function Fact({ g, test }) {
  const [seen, setSeen] = useState(() => new Set())
  const hidden = answers(g)
  const show = (k) => setSeen((s) => new Set(s).add(k))
  return (
    <article className="cs-f__list">
      <h3>{g.h}</h3>
      <p>{g.use}</p>
      <div className="cs-f__scroll">
        <table className={g.head.length > 4 ? 'cs-f__wide' : undefined}>
          <thead><tr>{g.head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
          <tbody>
            {g.rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => {
                  const k = `${i}-${j}`
                  if (!hidden[j]) return <td key={j} className="cs-f__key">{c}</td>
                  return <td key={j}>{test && c && !seen.has(k) ? <button type="button" onClick={() => show(k)} aria-label={`Show: ${r[0]}, ${g.head[j]}`}>?</button> : c}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {g.eg && <p className="cs-f__eg"><b>{g.eg[0]}</b> {test && !seen.has('eg') ? <button type="button" onClick={() => show('eg')}>Show the answer</button> : g.eg[1]}</p>}
      {g.pyq && (
        <p className="cs-f__pyq"><span>Use it in:</span>
          {g.pyq.map((p) => <Link key={p} to={questionPath(`csat-${p}`)}>UPSC {p.slice(0, 4)}, Q{Number(p.slice(-3))}</Link>)}
        </p>
      )}
    </article>
  )
}

function TestButton({ test, onChange }) {
  return <button type="button" className="cs-f__test" aria-pressed={test} onClick={() => onChange(!test)}>{test ? 'Show all answers' : 'Test yourself: hide the answers'}</button>
}

// key: hiding again starts with every answer covered
const Lists = ({ lists, test }) => <div className="cs-f__lists">{lists.map((g) => <Fact key={`${g.h}${test}`} g={g} test={test} />)}</div>

export function FactLists({ id }) {
  const [test, setTest] = useState(false)
  return (
    <>
      <div className="cs-f__tools">
        <TestButton test={test} onChange={setTest} />
        <Link to="/prelims/csat/facts">All CSAT facts on one page</Link>
      </div>
      <Lists lists={FACTS[id]} test={test} />
    </>
  )
}

const words = (g) => [g.h, g.use, ...g.head, ...g.rows.flat(), ...(g.eg || [])].join(' ').toLowerCase()
const LESSONS = CSAT_LESSONS.filter(([id]) => FACTS[id])
const TOTAL = COUNT(Object.values(FACTS).flat())

export default function CsatFacts() {
  const [query, setQuery] = useState('')
  const [test, setTest] = useState(false)
  const found = useMemo(() => {
    // 1001 also finds 1,001
    const q = query.toLowerCase().split(/\s+/).filter(Boolean)
    return LESSONS.map(([id, title]) => {
      const lists = FACTS[id].filter((g) => { const t = `${title.toLowerCase()} ${words(g)}`, plain = t.replace(/(\d),(?=\d)/g, '$1'); return q.every((w) => t.includes(w) || plain.includes(w)) })
      return { id, title, lists }
    }).filter((x) => x.lists.length)
  }, [query])
  return (
    <div className="page cs cs-l">
      <section className="hero hero--sm">
        <p className="eyebrow"><Link to="/prelims">Prelims</Link> · <Link to="/prelims/csat">CSAT</Link> · Facts</p>
        <h1 className="display">CSAT facts to know by heart</h1>
        <p className="lede">
          {TOTAL} short facts and formulas that you can write down in the exam instead of working them out: how many primes are below 100,
          the factors of 1,001, how often each digit is written, clock angles, painted cubes and more. Learn one list a day.
        </p>
      </section>

      <div className="cs-f__bar">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search: primes, 1001, clock, cube…" aria-label="Search the facts" />
        <TestButton test={test} onChange={setTest} />
      </div>
      {!query && (
        <nav className="cs-f__jump" aria-label="Topics">
          {LESSONS.map(([id, title]) => <a key={id} href={`#facts-${id}`}>{title}</a>)}
        </nav>
      )}

      {found.map(({ id, title, lists }) => (
        <section key={id} className="cs__sec" id={`facts-${id}`}>
          <h2 className="cs__h2">{title}</h2>
          <p className="cs__sub"><Link to={`/prelims/csat/learn/${id}`}>Open the lesson</Link></p>
          <Lists lists={lists} test={test} />
        </section>
      ))}
      {!found.length && <p className="empty">No fact matches “{query}”. Try one word, like “prime” or “angle”.</p>}
    </div>
  )
}
