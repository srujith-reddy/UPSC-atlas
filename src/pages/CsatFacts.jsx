import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CSAT_LESSONS } from '../nav.js'
import { questionPath } from '../pyqLinks.js'
import { FACTS } from './csatFacts.js'
import { say, tr, trAll, useCsatLang } from './csatHindi/index.js'
import LangButton from './csatHindi/LangButton.jsx'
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
                  return <td key={j}>{test && c && !seen.has(k) ? <button type="button" onClick={() => show(k)} aria-label={`${say('Show', 'दिखाएँ')}: ${r[0]}, ${g.head[j]}`}>?</button> : c}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {g.eg && <p className="cs-f__eg"><b>{g.eg[0]}</b> {test && !seen.has('eg') ? <button type="button" onClick={() => show('eg')}>{say('Show the answer', 'उत्तर देखें')}</button> : g.eg[1]}</p>}
      {g.pyq && (
        <p className="cs-f__pyq"><span>{say('Use it in:', 'इन प्रश्नों में काम आएगा:')}</span>
          {g.pyq.map((p) => <Link key={p} to={questionPath(`csat-${p}`)}>UPSC {p.slice(0, 4)}, {say('Q', 'प्रश्न ')}{Number(p.slice(-3))}</Link>)}
        </p>
      )}
    </article>
  )
}

function TestButton({ test, onChange }) {
  return <button type="button" className="cs-f__test" aria-pressed={test} onClick={() => onChange(!test)}>{test ? say('Show all answers', 'सभी उत्तर दिखाएँ') : say('Test yourself: hide the answers', 'खुद को परखें: उत्तर छिपाएँ')}</button>
}

// key: hiding again starts with every answer covered
const Lists = ({ lists, test }) => <div className="cs-f__lists">{lists.map((g) => <Fact key={`${g.h}${test}`} g={g} test={test} />)}</div>

export function FactLists({ id }) {
  const [test, setTest] = useState(false)
  return (
    <>
      <div className="cs-f__tools">
        <TestButton test={test} onChange={setTest} />
        <Link to="/prelims/csat/facts">{say('All CSAT facts on one page', 'CSAT के सभी तथ्य एक पेज पर')}</Link>
      </div>
      <Lists lists={trAll(FACTS[id])} test={test} />
    </>
  )
}

const words = (g) => [g.h, g.use, ...g.head, ...g.rows.flat(), ...(g.eg || [])].join(' ').toLowerCase()
const LESSONS = CSAT_LESSONS.filter(([id]) => FACTS[id])
const TOTAL = COUNT(Object.values(FACTS).flat())

export default function CsatFacts() {
  const { hi } = useCsatLang()
  const [query, setQuery] = useState('')
  const [test, setTest] = useState(false)
  const found = useMemo(() => {
    // 1001 also finds 1,001
    const q = query.toLowerCase().split(/\s+/).filter(Boolean)
    return LESSONS.map(([id, english]) => {
      const title = tr(english)
      const lists = trAll(FACTS[id]).filter((g, i) => { const t = `${title.toLowerCase()} ${words(g)} ${hi ? `${english.toLowerCase()} ${words(FACTS[id][i])}` : ''}`, plain = t.replace(/(\d),(?=\d)/g, '$1'); return q.every((w) => t.includes(w) || plain.includes(w)) })
      return { id, title, lists }
    }).filter((x) => x.lists.length)
  }, [query, hi]) // the search finds English words on the Hindi page too
  return (
    <div className="page cs cs-l" lang={hi ? 'hi' : undefined}>
      <section className="hero hero--sm">
        <div className="cs__top"><p className="eyebrow"><Link to="/prelims">{say('Prelims', 'प्रारंभिक परीक्षा')}</Link> · <Link to="/prelims/csat">CSAT</Link> · {say('Facts', 'तथ्य')}</p><LangButton /></div>
        <h1 className="display">{say('CSAT facts to know by heart', 'CSAT के याद रखने योग्य तथ्य')}</h1>
        <p className="lede">
          {say(
            <>{TOTAL} short facts and formulas that you can write down in the exam instead of working them out: how many primes are below 100,
              the factors of 1,001, how often each digit is written, clock angles, painted cubes and more. Learn one list a day.</>,
            <>{TOTAL} छोटे तथ्य और सूत्र, जिन्हें परीक्षा में निकालने के बजाय आप सीधे लिख सकते हैं: 100 से छोटी अभाज्य संख्याएँ कितनी हैं,
              1,001 के गुणनखंड, हर अंक कितनी बार लिखा जाता है, घड़ी के कोण, रंगे हुए घन और बहुत कुछ। रोज़ एक सूची याद करें।</>,
          )}
        </p>
      </section>

      <div className="cs-f__bar">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={say('Search: primes, 1001, clock, cube…', 'खोजें: अभाज्य, 1001, घड़ी, घन…')} aria-label={say('Search the facts', 'तथ्यों में खोजें')} />
        <TestButton test={test} onChange={setTest} />
      </div>
      {!query && (
        <nav className="cs-f__jump" aria-label={say('Topics', 'विषय')}>
          {LESSONS.map(([id, title]) => <a key={id} href={`#facts-${id}`}>{tr(title)}</a>)}
        </nav>
      )}

      {found.map(({ id, title, lists }) => (
        <section key={id} className="cs__sec" id={`facts-${id}`}>
          <h2 className="cs__h2">{title}</h2>
          <p className="cs__sub"><Link to={`/prelims/csat/learn/${id}`}>{say('Open the lesson', 'पाठ खोलें')}</Link></p>
          <Lists lists={lists} test={test} />
        </section>
      ))}
      {!found.length && <p className="empty">{say(<>No fact matches “{query}”. Try one word, like “prime” or “angle”.</>, <>“{query}” से कोई तथ्य नहीं मिला। एक ही शब्द लिखकर देखें, जैसे “अभाज्य” या “कोण”।</>)}</p>}
    </div>
  )
}
