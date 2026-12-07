import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

const PAPERS = [
  { id: 'gs', label: 'General Studies', number: 'Paper I', file: '/data/pyq/gs.json' },
  { id: 'csat', label: 'CSAT', number: 'Paper II', file: '/data/pyq/csat.json' },
]
// The filter groups are broader than the subjects stored in the tag catalog.
const SUBJECT_GROUPS = {
  gs: {
    'History & Culture': ['Ancient History', 'Medieval History', 'Modern History', 'Art & Culture'],
    'Polity & Governance': ['Polity', 'Governance'],
    Geography: ['Geography'],
    'Economy & Agriculture': ['Economics', 'Agriculture'],
    Environment: ['Environment'],
    'Science & Technology': ['Science & Tech'],
    'International Relations': ['International Relations'],
  },
  csat: {
    'Reading Comprehension': ['Comprehension'],
    'Quantitative Aptitude & Data Interpretation': [
      'Basic Numeracy', 'Arithmetic', 'Time and Distance & Time and Work',
      'Geometry & Mensuration', 'Permutation, Combination & Probability', 'Data Interpretation',
    ],
    'Logical Reasoning & Mental Ability': [
      'Logical Reasoning and Analytical Ability', 'General Mental Ability',
      'Decision-Making and Problem-Solving',
    ],
  },
}
const STORE = 'pyq-progress-v1'
const LETTERS = ['a', 'b', 'c', 'd']
const NO_QUESTIONS = []

async function loadTagData() {
  const [catalog, index] = await Promise.all(['tags', 'question-tags'].map(async (file) => {
    const response = await fetch(`/data/pyq/${file}.json`)
    if (!response.ok) throw new Error(`Could not load PYQ ${file}`)
    return response.json()
  }))
  if (catalog.version !== index.version) throw new Error('PYQ tag versions do not match')

  const labels = new Map()
  for (const subjects of Object.values(catalog.papers)) {
    for (const subject of subjects) {
      labels.set(subject.id, subject.label)
      for (const topic of subject.topics) labels.set(topic.id, topic.label)
    }
  }
  return { labels, assignments: index.papers }
}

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
  const [tags, setTags] = useState(null)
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

  useEffect(() => {
    let active = true
    loadTagData().then((result) => {
      if (active) setTags(result)
    }).catch(() => { /* older deployments can still show imported labels */ })
    return () => { active = false }
  }, [])

  useEffect(() => { setYears([]); setSubjects([]); setIdx(0) }, [paper])
  useEffect(() => saveProgress(progress), [progress])

  const questions = data[paper]?.questions || NO_QUESTIONS
  const all = useMemo(() => {
    const assignments = tags?.assignments[paper]
    if (!assignments) return questions
    return questions.map((question) => {
      const assignment = assignments[question.id]
      if (!assignment) return question
      return {
        ...question,
        subject: tags.labels.get(assignment.subjectId) ?? question.subject,
        topic: tags.labels.get(assignment.topicId) ?? question.topic,
      }
    })
  }, [paper, questions, tags])
  const allYears = useMemo(() => [...new Set(all.map((x) => x.year))].sort((a, b) => b - a), [all])
  const subjectGroups = SUBJECT_GROUPS[paper]
  const allSubjects = useMemo(() => {
    const available = new Set(all.map((x) => x.subject))
    return Object.keys(subjectGroups).filter((group) => subjectGroups[group].some((subject) => available.has(subject)))
  }, [all, subjectGroups])

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    const selectedSubjects = new Set(subjects.flatMap((group) => subjectGroups[group] ?? []))
    return all.filter((x) => (!years.length || years.includes(x.year)) &&
      (!subjects.length || selectedSubjects.has(x.subject)) &&
      (!s || x.stem.toLowerCase().includes(s) || x.options.some((o) => o.toLowerCase().includes(s))))
  }, [all, years, subjects, subjectGroups, q])

  useEffect(() => { setIdx(0); setLimit(40) }, [years, subjects, q, paper])

  const hasFilters = years.length > 0 || subjects.length > 0 || q.length > 0
  const clearFilters = () => {
    setYears([])
    setSubjects([])
    setQ('')
  }

  const attempted = list.filter((x) => progress[x.id])
  const correct = attempted.filter((x) => x.answer && progress[x.id] === x.answer)
  const toggle = (arr, set, v) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])
  const answer = (id, letter) => setProgress((p) => ({ ...p, [id]: letter }))

  return (
    <div className="page pyq">
      <section className="hero hero--sm">
        <p className="eyebrow"><Link to="/prelims">Prelims</Link> / Previous year questions</p>
        <h1 className="display">Prelims PYQs</h1>
      </section>

      <div className="pyq__papers" role="group" aria-label="Exam paper">
        {PAPERS.map((p) => (
          <button key={p.id} className="pyq__paper" aria-pressed={paper === p.id} onClick={() => setPaper(p.id)}>
            <span>{p.number}</span>
            <strong>{p.label}</strong>
          </button>
        ))}
      </div>

      <section className="pyq__filters" aria-labelledby="pyq-filter-title">
        <div className="pyq__filter-head">
          <h2 id="pyq-filter-title">Filter questions</h2>
          {hasFilters && <button className="link" onClick={clearFilters}>Clear filters</button>}
        </div>
        <div className="search pyq__search">
          <input type="search" aria-label="Search questions" value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Search questions or answer choices…" />
        </div>
        <FilterGroup label="Year" values={allYears} selected={years} onToggle={(y) => toggle(years, setYears, y)} />
        <FilterGroup label="Subject" values={allSubjects} selected={subjects} onToggle={(s) => toggle(subjects, setSubjects, s)} />
      </section>

      <section className="pyq__results" aria-label="Questions">
        <div className="pyq__stats">
          <span role="status"><strong>{list.length}</strong>{hasFilters && <span> of {all.length}</span>} questions</span>
          <span><strong>{attempted.length}</strong> attempted</span>
          <span><strong>{attempted.length ? Math.round((correct.length / attempted.length) * 100) : 0}%</strong> correct</span>
          {attempted.length > 0 && (
            <button className="link" onClick={() => setProgress((p) => {
              const n = { ...p }; list.forEach((x) => delete n[x.id]); return n
            })}>Reset attempts</button>
          )}
        </div>
        <div className="seg seg--inline" role="group" aria-label="Question view">
          <button className={mode === 'list' ? 'is-on' : ''} aria-pressed={mode === 'list'} onClick={() => setMode('list')}>List</button>
          <button className={mode === 'practice' ? 'is-on' : ''} aria-pressed={mode === 'practice'} onClick={() => setMode('practice')}>Practice</button>
        </div>
      </section>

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

function FilterGroup({ label, values, selected, onToggle }) {
  if (!values.length) return null

  return (
    <fieldset className="pyq__filter-group">
      <legend>{label}</legend>
      <div className="chips">
        {values.map((value) => (
          <button key={value} className={label === 'Subject' ? 'chip chip--subject' : 'chip'}
            aria-pressed={selected.includes(value)} onClick={() => onToggle(value)}>{value}</button>
        ))}
      </div>
    </fieldset>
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
