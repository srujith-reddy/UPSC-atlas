import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

const PAPERS = [
  { id: 'gs', label: 'General Studies', file: '/data/pyq/gs.json' },
  { id: 'csat', label: 'CSAT', file: '/data/pyq/csat.json' },
]
const STORE = 'pyq-progress-v1'
const LETTERS = ['a', 'b', 'c', 'd']

function loadProgress() {
  try { return JSON.parse(localStorage.getItem(STORE)) || {} } catch { return {} }
}
function saveProgress(p) {
  try { localStorage.setItem(STORE, JSON.stringify(p)) } catch { /* private mode: progress not kept */ }
}

const ANSWER_SRC = {
  official: 'UPSC final answer key',
  provisional: 'Provisional key (UPSC final key not yet released)',
}

export default function Pyq() {
  const [paper, setPaper] = useState('gs')
  const [data, setData] = useState({})
  const [err, setErr] = useState(null)
  const [years, setYears] = useState([])
  const [subjects, setSubjects] = useState([])
  const [q, setQ] = useState('')
  const [mode, setMode] = useState('list')
  const [idx, setIdx] = useState(0)
  const [limit, setLimit] = useState(40)
  const [progress, setProgress] = useState(loadProgress)

  useEffect(() => {
    const p = PAPERS.find((x) => x.id === paper)
    if (data[paper]) return
    fetch(p.file)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${r.status}`))))
      .then((j) => setData((d) => ({ ...d, [paper]: j })))
      .catch(() => setData((d) => ({ ...d, [paper]: { questions: [], meta: {} } })))
  }, [paper, data])

  useEffect(() => { setYears([]); setSubjects([]); setIdx(0) }, [paper])
  useEffect(() => saveProgress(progress), [progress])

  const all = data[paper]?.questions || []
  const allYears = useMemo(() => [...new Set(all.map((x) => x.year))].sort((a, b) => b - a), [all])
  const allSubjects = useMemo(() => [...new Set(all.map((x) => x.subject).filter(Boolean))].sort(), [all])

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return all.filter((x) => (!years.length || years.includes(x.year)) &&
      (!subjects.length || subjects.includes(x.subject)) &&
      (!s || x.stem.toLowerCase().includes(s) || x.options.some((o) => o.toLowerCase().includes(s))))
  }, [all, years, subjects, q])

  useEffect(() => { setIdx(0); setLimit(40) }, [years, subjects, q, paper])

  const attempted = list.filter((x) => progress[x.id])
  const correct = attempted.filter((x) => x.answer && progress[x.id] === x.answer)
  const toggle = (arr, set, v) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])
  const answer = (id, letter) => setProgress((p) => ({ ...p, [id]: letter }))

  return (
    <div className="page pyq">
      <section className="hero hero--sm">
        <p className="eyebrow"><Link to="/prelims">Prelims</Link> / Previous year questions</p>
        <h1 className="display">Prelims PYQs</h1>
        <p className="lede">Every General Studies paper from 2011 to 2026 and every CSAT paper from 2011 to 2025, with UPSC's
          answer keys. Filter by year and subject, or practise one question at a time.</p>
      </section>

      <div className="pyq__bar">
        <div className="seg seg--inline">
          {PAPERS.map((p) => (
            <button key={p.id} className={paper === p.id ? 'is-on' : ''} onClick={() => setPaper(p.id)}>{p.label}</button>
          ))}
        </div>
        <div className="seg seg--inline">
          <button className={mode === 'list' ? 'is-on' : ''} onClick={() => setMode('list')}>List</button>
          <button className={mode === 'practice' ? 'is-on' : ''} onClick={() => setMode('practice')}>Practice</button>
        </div>
        <div className="search pyq__search">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search question text…" />
        </div>
      </div>

      <div className="pyq__filters">
        <div className="chips">
          {allYears.map((y) => (
            <button key={y} className={`chip ${years.includes(y) ? 'is-on' : ''}`} onClick={() => toggle(years, setYears, y)}>{y}</button>
          ))}
        </div>
        {allSubjects.length > 0 && (
          <div className="chips">
            {allSubjects.map((s) => (
              <button key={s} className={`chip chip--subject ${subjects.includes(s) ? 'is-on' : ''}`} onClick={() => toggle(subjects, setSubjects, s)}>{s}</button>
            ))}
          </div>
        )}
      </div>

      <div className="pyq__stats">
        <span><strong>{list.length}</strong> questions</span>
        <span><strong>{attempted.length}</strong> attempted</span>
        <span><strong>{attempted.length ? Math.round((correct.length / attempted.length) * 100) : 0}%</strong> correct</span>
        {attempted.length > 0 && (
          <button className="link" onClick={() => setProgress((p) => {
            const n = { ...p }; list.forEach((x) => delete n[x.id]); return n
          })}>Reset these</button>
        )}
      </div>

      {data[paper]?.meta?.source && (
        <p className="pyq__credit">Question text and answers: <a href={data[paper].meta.source.url} target="_blank" rel="noreferrer">{data[paper].meta.source.name}</a>,
          checked against UPSC's official 2020 key and your PYQ compilation. Set A numbering.</p>
      )}
      {!data[paper] ? <p className="empty">Loading…</p> : all.length === 0 ? (
        <p className="empty">No {paper === 'csat' ? 'CSAT' : 'GS'} questions have been imported yet.</p>
      ) : list.length === 0 ? <p className="empty">No questions match these filters.</p> : mode === 'list' ? (
        <div className="qlist">
          {list.slice(0, limit).map((x) => <QuestionCard key={x.id} q={x} passages={data[paper].passages} chosen={progress[x.id]} onAnswer={answer} />)}
          {list.length > limit && (
            <button className="btn more" onClick={() => setLimit((l) => l + 40)}>Show more ({list.length - limit} left)</button>
          )}
        </div>
      ) : (
        <div className="practice">
          <QuestionCard q={list[Math.min(idx, list.length - 1)]} passages={data[paper].passages}
            chosen={progress[list[Math.min(idx, list.length - 1)].id]} onAnswer={answer} big />
          <div className="practice__nav">
            <button className="btn" disabled={idx === 0} onClick={() => setIdx((i) => i - 1)}>Previous</button>
            <span>{Math.min(idx, list.length - 1) + 1} / {list.length}</span>
            <button className="btn btn--primary" disabled={idx >= list.length - 1} onClick={() => setIdx((i) => i + 1)}>Next</button>
          </div>
        </div>
      )}
    </div>
  )
}

function QuestionCard({ q, passages, chosen, onAnswer, big }) {
  const [reveal, setReveal] = useState(false)
  useEffect(() => setReveal(false), [q.id])
  const done = !!chosen
  const show = reveal || done
  return (
    <article className={`qcard ${big ? 'qcard--big' : ''}`}>
      <header className="qcard__head">
        <span className="qcard__num">Q{q.num}</span>
        <span className="tag">{q.year}</span>
        {q.subject && <span className="tag tag--subject">{q.subject}</span>}
        {q.topic && <span className="tag tag--muted">{q.topic}</span>}
      </header>
      {q.passage && passages?.[q.passage] && (
        <details className="passage" open={big}>
          <summary>Passage</summary>
          <p>{passages[q.passage]}</p>
        </details>
      )}
      <p className="qcard__stem">{q.stem}</p>
      {q.img && <img className="qcard__img" src={`/data/pyq/${q.img}`} alt={`Figure for ${q.year} question ${q.num}`} loading="lazy" />}
      <ol className="qcard__opts">
        {q.options.map((o, i) => {
          const L = LETTERS[i]
          const isAns = show && q.answer === L
          const isWrong = done && chosen === L && q.answer && q.answer !== L
          return (
            <li key={L}>
              <button className={`opt ${chosen === L ? 'is-chosen' : ''} ${isAns ? 'is-correct' : ''} ${isWrong ? 'is-wrong' : ''}`}
                onClick={() => onAnswer(q.id, L)}>
                <span className="opt__l">{L}</span><span>{o}</span>
              </button>
            </li>
          )
        })}
      </ol>
      <footer className="qcard__foot">
        {q.answer ? (
          show ? <span className="ans">Answer: <strong>({q.answer})</strong> · {ANSWER_SRC[q.answer_src]}</span>
            : <button className="link" onClick={() => setReveal(true)}>Show answer</button>
        ) : <span className="ans ans--none">{q.answer_note || 'Official answer key not available yet'}</span>}
        {q.answer_src === 'provisional' && show && <span className="qcard__src">Provisional</span>}
      </footer>
    </article>
  )
}
