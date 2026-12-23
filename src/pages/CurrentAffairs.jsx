import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Spinner from '../Spinner.jsx'
import './current-affairs.css'

// Monthly current affairs for Prelims (/essentials/current-affairs and /essentials/current-affairs/:month).
// Data: public/data/ca/index.json (the months) and public/data/ca/<yyyy-mm>.json (items + practice questions).

// subject groups, in the order a month is read
export const CA_SUBJECTS = [
  { id: 'polity', label: 'Polity & Governance', from: ['polity', 'governance'], pyq: 'Polity & Governance', recall: 'polity' },
  { id: 'social', label: 'Social sector & schemes', from: ['social'], pyq: 'Polity & Governance' },
  { id: 'economy', label: 'Economy & Agriculture', from: ['economy', 'agriculture'], pyq: 'Economy & Agriculture' },
  { id: 'environment', label: 'Environment & Ecology', from: ['environment'], pyq: 'Environment', recall: 'environment' },
  { id: 'geography', label: 'Geography & places', from: ['geography'], pyq: 'Geography', recall: 'geography' },
  { id: 'science', label: 'Science & Technology', from: ['science-tech'], pyq: 'Science & Technology' },
  { id: 'defence', label: 'Defence & Security', from: ['defence'], pyq: 'Science & Technology' },
  { id: 'ir', label: 'International Relations', from: ['international-relations'], pyq: 'International Relations' },
  { id: 'culture', label: 'History, Art & Culture', from: ['history-culture'], pyq: 'Art & Culture', recall: 'ancient-history' },
]
const groupOf = (subject) => CA_SUBJECTS.find((s) => s.from.includes(subject)) ?? CA_SUBJECTS[0]

const TYPE_LABEL = {
  scheme: 'Scheme', report: 'Report', index: 'Index', species: 'Species', 'protected-area': 'Protected area', place: 'Place in news',
  law: 'Law', judgment: 'Judgment', institution: 'Institution', organisation: 'Organisation', summit: 'Summit', scitech: 'Technology',
  space: 'Space', health: 'Health', defence: 'Defence', economy: 'Economy', culture: 'Culture', award: 'Award', disaster: 'Disaster',
}
const LETTER = ['a', 'b', 'c', 'd']
const fmtDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

// revised items, per browser
const DONE_KEY = 'upscatlas-ca-done'
function useDone() {
  const [done, setDone] = useState(() => { try { return new Set(JSON.parse(localStorage.getItem(DONE_KEY) || '[]')) } catch { return new Set() } })
  const toggle = (id) => setDone((prev) => {
    const next = new Set(prev)
    if (next.has(id)) next.delete(id); else next.add(id)
    try { localStorage.setItem(DONE_KEY, JSON.stringify([...next])) } catch { /* storage full or blocked */ }
    return next
  })
  return [done, toggle]
}

function useJson(url) {
  const [state, setState] = useState({ data: null, error: false })
  useEffect(() => {
    let live = true
    setState({ data: null, error: false })
    fetch(url, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject())).then((data) => live && setState({ data, error: false })).catch(() => live && setState({ data: null, error: true }))
    return () => { live = false }
  }, [url])
  return state
}

export default function CurrentAffairs() {
  const { month } = useParams()
  return month ? <Month id={month} /> : <Hub />
}

// ---------- the list of months ----------
function Hub() {
  const { data, error } = useJson('/data/ca/index.json')
  if (error) return <div className="page"><p className="empty">Current affairs could not be loaded. Reload to try again.</p></div>
  if (!data) return <div className="page"><Spinner label="Loading current affairs…" /></div>
  const year = 2026
  const months = Array.from({ length: 12 }, (_, i) => {
    const id = `${year}-${String(i + 1).padStart(2, '0')}`
    return { id, label: new Date(year, i, 1).toLocaleDateString('en-IN', { month: 'long' }), live: data.months.find((m) => m.id === id) }
  })
  const latest = data.months[data.months.length - 1]
  return (
    <div className="page ca">
      <section className="hero hero--sm">
        <p className="eyebrow">Essentials · Current affairs</p>
        <h1 className="display">Current affairs for Prelims 2027</h1>
        <p className="lede">Month by month, only the news that UPSC tends to ask about. Each item gives what happened, the static concept behind it and the facts most likely to be tested, so you don’t need a second source. Each month ends with practice questions in the Prelims format.</p>
        {latest && <p className="ca__cta"><Link className="btn btn--primary" to={`/essentials/current-affairs/${latest.id}`}>Open the latest: {latest.label} →</Link></p>}
      </section>

      <div className="ca__why">
        <p><b>Why it’s built this way.</b> In the 2022–26 papers almost half the GS questions came from the news, but most of them test a <i>static concept</i> the news brought up, like a species, an Article or a treaty. Only about one in six was pure news. So every item here leads to the concept, and party politics, crime and most sports are left out. <Link to="/prelims/analysis#news">See the analysis</Link>.</p>
      </div>

      <h2 className="ca__h2">{year}</h2>
      <div className="ca__months">
        {months.map((m) => m.live ? (
          <Link key={m.id} to={`/essentials/current-affairs/${m.id}`} className="ca__month is-live">
            <b>{m.label} {m.id === latest?.id && <em className="ca__new">Latest</em>}</b>
            <span>{m.live.items} items · {m.live.questions} questions</span>
          </Link>
        ) : (
          <div key={m.id} className="ca__month"><b>{m.label}</b><span>Coming soon</span></div>
        ))}
      </div>
    </div>
  )
}

// ---------- one month ----------
function Month({ id }) {
  const { data, error } = useJson(`/data/ca/${encodeURIComponent(id)}.json`)
  const { data: index } = useJson('/data/ca/index.json')
  const [tab, setTab] = useState('read')
  const [subject, setSubject] = useState('all')
  const [query, setQuery] = useState('')
  const [mustOnly, setMustOnly] = useState(false)
  const [done, toggleDone] = useDone()
  useEffect(() => { setTab('read'); setSubject('all'); setQuery(''); setMustOnly(false) }, [id])

  const groups = useMemo(() => {
    if (!data) return []
    const q = query.trim().toLowerCase()
    const match = (it) => !q || [it.title, ...it.what, ...it.background, ...it.prelims, ...(it.keywords ?? [])].join(' ').toLowerCase().includes(q)
    return CA_SUBJECTS.map((g) => ({
      ...g,
      items: data.items.filter((it) => groupOf(it.subject).id === g.id && (subject === 'all' || subject === g.id) && (!mustOnly || it.importance === 3) && match(it))
        .sort((a, b) => b.importance - a.importance || a.date.localeCompare(b.date)),
    })).filter((g) => g.items.length)
  }, [data, subject, query, mustOnly])

  if (error) return <div className="page"><p className="empty">This month could not be loaded. <Link to="/essentials/current-affairs">See all months</Link>.</p></div>
  if (!data) return <div className="page"><Spinner label="Loading current affairs…" /></div>

  const counts = Object.fromEntries(CA_SUBJECTS.map((g) => [g.id, data.items.filter((it) => groupOf(it.subject).id === g.id).length]))
  const shown = groups.reduce((s, g) => s + g.items.length, 0)
  const doneHere = data.items.filter((it) => done.has(it.id)).length

  return (
    <div className="page ca">
      <MonthBar months={index?.months ?? []} id={id} year={data.year} />
      <section className="hero hero--sm">
        <p className="eyebrow"><Link to="/essentials/current-affairs">Current affairs</Link> · {data.year}</p>
        <h1 className="display">{data.label}</h1>
        <p className="lede">{data.items.length} news items that matter for Prelims, each with the static concept behind it and the facts most likely to be asked, plus {data.questions.length} practice questions.</p>
        <p className="ca__progress"><span style={{ width: `${(doneHere / data.items.length) * 100}%` }} /><em>{doneHere} of {data.items.length} revised</em></p>
      </section>

      <div className="ca__tabs" role="tablist" aria-label="View">
        {[['read', 'Read'], ['revise', 'Quick revision'], ['practice', `Practice (${data.questions.length})`]].map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>

      {tab !== 'practice' && (
        <div className="ca__filters">
          <div className="ca__chips" role="group" aria-label="Subject">
            <button type="button" className={subject === 'all' ? 'is-on' : ''} onClick={() => setSubject('all')}>All <span>{data.items.length}</span></button>
            {CA_SUBJECTS.filter((g) => counts[g.id]).map((g) => (
              <button key={g.id} type="button" className={subject === g.id ? 'is-on' : ''} onClick={() => setSubject(g.id)}>{g.label} <span>{counts[g.id]}</span></button>
            ))}
          </div>
          <div className="ca__row">
            <input type="search" placeholder="Search this month" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search this month" />
            <label className="ca__toggle"><input type="checkbox" checked={mustOnly} onChange={(e) => setMustOnly(e.target.checked)} /> Must-know only</label>
          </div>
        </div>
      )}

      {tab === 'read' && (
        <>
          {!shown && <p className="empty">Nothing matches. Clear the search or pick another subject.</p>}
          {groups.map((g) => (
            <section key={g.id} className="ca__group">
              <h2 className="ca__h2">{g.label}</h2>
              {g.items.map((it) => <Item key={it.id} it={it} group={g} done={done.has(it.id)} onDone={() => toggleDone(it.id)} />)}
            </section>
          ))}
        </>
      )}

      {tab === 'revise' && (
        <div className="ca__revise">
          {!shown && <p className="empty">Nothing matches. Clear the search or pick another subject.</p>}
          {groups.map((g) => (
            <section key={g.id} className="ca__group">
              <h2 className="ca__h2">{g.label}</h2>
              {g.items.map((it) => (
                <div key={it.id} className={`ca__rev ${done.has(it.id) ? 'is-done' : ''}`}>
                  <h3>{it.title} {it.importance === 3 && <span className="ca__must">Must-know</span>}</h3>
                  <ul>{it.prelims.map((p, i) => <li key={i}>{p}</li>)}</ul>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}

      {tab === 'practice' && <Practice questions={data.questions} items={data.items} />}
      <MonthNav months={index?.months ?? []} id={id} />
    </div>
  )
}

// all twelve months of the year in one row: published months are links, the open one is highlighted
function MonthBar({ months, id, year }) {
  const live = new Set(months.map((m) => m.id))
  return (
    <nav className="ca__monthbar" aria-label="Months">
      <Link to="/essentials/current-affairs" className="ca__mb-all">All months</Link>
      {Array.from({ length: 12 }, (_, i) => {
        const mid = `${year}-${String(i + 1).padStart(2, '0')}`
        const name = new Date(year, i, 1).toLocaleDateString('en-IN', { month: 'short' })
        if (mid === id) return <span key={mid} className="ca__mb is-on" aria-current="page">{name}</span>
        if (live.has(mid)) return <Link key={mid} to={`/essentials/current-affairs/${mid}`} className="ca__mb">{name}</Link>
        return <span key={mid} className="ca__mb is-soon" title="Coming soon">{name}</span>
      })}
    </nav>
  )
}

// previous / next month, at the end of the page
function MonthNav({ months, id }) {
  const i = months.findIndex((m) => m.id === id)
  if (i < 0 || months.length < 2) return null
  const prev = months[i - 1], next = months[i + 1]
  return (
    <nav className="ca__monthnav" aria-label="Previous and next month">
      {prev ? <Link to={`/essentials/current-affairs/${prev.id}`} onClick={() => window.scrollTo(0, 0)}><small>Previous month</small>← {prev.label}</Link> : <span />}
      {next ? <Link to={`/essentials/current-affairs/${next.id}`} onClick={() => window.scrollTo(0, 0)} className="is-next"><small>Next month</small>{next.label} →</Link> : <span />}
    </nav>
  )
}

function Item({ it, group, done, onDone }) {
  return (
    <article className={`ca__item ${done ? 'is-done' : ''}`} id={it.id}>
      <header>
        <p className="ca__meta">
          <time dateTime={it.date}>{fmtDate(it.date)}</time>
          <span className="ca__type">{TYPE_LABEL[it.type] ?? it.type}</span>
          {it.importance === 3 && <span className="ca__must">Must-know</span>}
        </p>
        <h3>{it.title}</h3>
      </header>
      <div className="ca__blocks">
        <div className="ca__block"><h4>What happened</h4><ul>{it.what.map((p, i) => <li key={i}>{p}</li>)}</ul></div>
        <div className="ca__block"><h4>The concept behind it</h4><ul>{it.background.map((p, i) => <li key={i}>{p}</li>)}</ul></div>
        <div className="ca__block ca__block--key"><h4>For Prelims</h4><ul>{it.prelims.map((p, i) => <li key={i}>{p}</li>)}</ul></div>
      </div>
      {it.places?.length > 0 && <p className="ca__places">Places: {it.places.map((p) => p.name).join(' · ')}</p>}
      <footer>
        <label className="ca__check"><input type="checkbox" checked={done} onChange={onDone} /> Revised</label>
        <span className="ca__links">
          <Link to={`/prelims/pyq/questions?paper=gs&subject=${encodeURIComponent(group.pyq)}`}>{group.pyq} PYQs</Link>
          {group.recall && <Link to={`/prelims/active-recall/${group.recall}`}>Active Recall</Link>}
        </span>
      </footer>
    </article>
  )
}

function Practice({ questions, items }) {
  const [picked, setPicked] = useState({})
  const answered = Object.keys(picked).length
  const right = questions.filter((q) => picked[q.id] === q.answer).length
  const title = (id) => items.find((it) => it.id === id)?.title
  return (
    <div className="ca__practice">
      <div className="ca__score">
        <span>{answered} of {questions.length} answered · <b>{right}</b> right</span>
        {answered > 0 && <button type="button" className="btn" onClick={() => setPicked({})}>Start again</button>}
      </div>
      {questions.map((q, n) => {
        const got = picked[q.id]
        const shown = got !== undefined
        return (
          <article key={q.id} className="ca__q">
            <p className="ca__qtext"><b>{n + 1}.</b> {q.question}</p>
            <div className="ca__opts">
              {q.options.map((o, i) => (
                <button key={i} type="button" disabled={shown}
                  className={shown ? (i === q.answer ? 'is-right' : i === got ? 'is-wrong' : '') : ''}
                  onClick={() => setPicked((p) => ({ ...p, [q.id]: i }))}>{o}</button>
              ))}
            </div>
            {shown && (
              <div className="ca__exp">
                <p><b>{got === q.answer ? 'Correct.' : `Answer: (${LETTER[q.answer]}).`}</b></p>
                <ul>{q.explanation.map((e, i) => <li key={i}>{e}</li>)}</ul>
                {q.items?.length > 0 && <p className="ca__from">Read again: {q.items.map(title).filter(Boolean).join(' · ')}</p>}
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}
