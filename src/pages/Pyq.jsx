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
  if (catalog.version !== 2 || catalog.version !== index.version) throw new Error('PYQ tag versions do not match')

  const labels = new Map()
  for (const subjects of Object.values(catalog.papers)) {
    for (const subject of subjects) {
      labels.set(subject.id, subject.label)
      for (const topic of subject.topics) {
        labels.set(topic.id, topic.label)
        for (const micro of topic.microTopics) labels.set(micro.id, micro.label)
      }
    }
  }
  return { labels, catalog: catalog.papers, assignments: index.papers }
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
  const [topic, setTopic] = useState('')
  const [microTopic, setMicroTopic] = useState('')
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
        topicId: assignment.topicId,
        microTopicId: assignment.microTopicId,
        parentTopic: tags.labels.get(assignment.topicId),
        topic: tags.labels.get(assignment.microTopicId) ?? question.topic,
      }
    })
  }, [paper, questions, tags])
  const allYears = useMemo(() => [...new Set(all.map((x) => x.year))].sort((a, b) => b - a), [all])
  const subjectGroups = SUBJECT_GROUPS[paper]
  const allSubjects = useMemo(() => {
    const available = new Set(all.map((x) => x.subject))
    return Object.keys(subjectGroups).filter((group) => subjectGroups[group].some((subject) => available.has(subject)))
  }, [all, subjectGroups])

  const selectedSubjects = useMemo(
    () => new Set(subjects.flatMap((group) => subjectGroups[group] ?? [])),
    [subjects, subjectGroups],
  )
  const topicGroups = useMemo(() => {
    const availableTopics = new Set(all.map((x) => x.topicId))
    return (tags?.catalog[paper] ?? [])
      .filter((subject) => !selectedSubjects.size || selectedSubjects.has(subject.label))
      .map((subject) => ({ ...subject, topics: subject.topics.filter((item) => availableTopics.has(item.id)) }))
      .filter((subject) => subject.topics.length)
  }, [all, tags, paper, selectedSubjects])
  const availableMicroTopics = useMemo(() => {
    const selectedTopic = topicGroups.flatMap((group) => group.topics).find((item) => item.id === topic)
    const availableIds = new Set(all.filter((x) => x.topicId === topic).map((x) => x.microTopicId))
    return selectedTopic?.microTopics.filter((item) => availableIds.has(item.id)) ?? []
  }, [all, topic, topicGroups])

  const hasSelection = Boolean(years.length || subjects.length || topic || microTopic)
  const list = useMemo(() => {
    if (!hasSelection) return NO_QUESTIONS
    const s = q.trim().toLowerCase()
    return all.filter((x) => (!years.length || years.includes(x.year)) &&
      (!selectedSubjects.size || selectedSubjects.has(x.subject)) &&
      (!topic || x.topicId === topic) && (!microTopic || x.microTopicId === microTopic) &&
      (!s || x.stem.toLowerCase().includes(s) || x.options.some((o) => o.toLowerCase().includes(s))))
  }, [all, hasSelection, years, selectedSubjects, topic, microTopic, q])

  useEffect(() => { setIdx(0); setLimit(40) }, [years, subjects, topic, microTopic, q, paper])

  const changeTopic = (value) => {
    setTopic(value)
    setMicroTopic('')
  }
  const clearFilters = () => {
    setYears([])
    setSubjects([])
    changeTopic('')
    setQ('')
  }
  const changePaper = (value) => {
    if (paper === value) return
    clearFilters()
    setPaper(value)
  }

  const visibleSources = Object.values(data[paper]?.meta?.paper_sources ?? {}).filter(
    (source) => list.some((question) => question.year === source.year),
  )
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
          <button key={p.id} className="pyq__paper" aria-pressed={paper === p.id} onClick={() => changePaper(p.id)}>
            <span>{p.number}</span>
            <strong>{p.label}</strong>
          </button>
        ))}
      </div>

      <section className="pyq__filters" aria-labelledby="pyq-filter-title">
        <div className="pyq__filter-head">
          <h2 id="pyq-filter-title">Filter questions</h2>
          {hasSelection && <button className="link" onClick={clearFilters}>Clear filters</button>}
        </div>
        <FilterGroup label="Year" values={allYears} selected={years} onToggle={(y) => toggle(years, setYears, y)} />
        <FilterGroup label="Subject" values={allSubjects} selected={subjects} onToggle={(subject) => {
          toggle(subjects, setSubjects, subject)
          changeTopic('')
        }} />
        {topicGroups.length > 0 && (
          <div className="pyq__topic-filters">
            <label>
              Topic
              <select value={topic} onChange={(event) => changeTopic(event.target.value)}>
                <option value="">All topics</option>
                {topicGroups.map((group) => (
                  <optgroup key={group.id} label={group.label}>
                    {group.topics.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            {availableMicroTopics.length > 0 && (
              <label>
                Micro-topic
                <select value={microTopic} onChange={(event) => setMicroTopic(event.target.value)}>
                  <option value="">All micro-topics</option>
                  {availableMicroTopics.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              </label>
            )}
          </div>
        )}
      </section>

      {!data[paper] && <p className="empty">Loading questions…</p>}
      {data[paper] && !all.length && <p className="empty">No questions are available for this paper.</p>}
      {all.length > 0 && !hasSelection && <p className="empty">Select a year, subject, or topic to show questions.</p>}

      {hasSelection && (
        <section className="pyq__question-section" aria-labelledby="pyq-questions-title">
          <h2 id="pyq-questions-title">Questions</h2>
          <div className="search pyq__search">
            <input type="search" aria-label="Search questions" value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Search the selected questions…" />
          </div>
          <div className="pyq__results">
            <div className="pyq__stats">
              <span role="status"><strong>{list.length}</strong> of {all.length} questions</span>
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
          </div>

          {visibleSources.map((source) => (
            <p className="pyq__credit" key={source.year}>
              <a href={source.paperUrl} target="_blank" rel="noreferrer">{source.year} Set {source.set} question paper</a>
              {' · '}
              <a href={source.answerKeyUrl} target="_blank" rel="noreferrer">Provisional answer key</a>
            </p>
          ))}

          {list.length === 0 ? <p className="empty">No questions match these filters.</p> : mode === 'list' ? (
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
        </section>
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
  const passageText = passages?.[q.passage]
  return (
    <article className={`qcard ${big ? 'qcard--big' : ''}`}>
      <header className="qcard__head">
        <span className="qcard__num">Q{q.num}</span>
        <span className="tag">{q.year}</span>
        {q.subject && <span className="tag tag--subject">{q.subject}</span>}
        {q.parentTopic && <span className="tag tag--muted">{q.parentTopic}</span>}
        {q.topic && <span className="tag tag--muted">{q.topic}</span>}
      </header>
      {(passageText || q.contextScans) && (
        <details className="passage" open={big}>
          <summary>{q.passage ? 'Passage' : 'Shared directions and answer choices'}</summary>
          {q.contextScans ? (
            <QuestionScans paths={q.contextScans} description={q.passage ? 'Reading passage' : 'Shared directions and answer choices'}
              transcript={passageText} />
          ) : <p>{passageText}</p>}
        </details>
      )}
      {q.scans ? (
        <QuestionScans paths={q.scans} description={`${q.year} question ${q.num}`} transcript={q.stem} />
      ) : <p className="qcard__stem">{q.stem}</p>}
      {q.img && <img className="qcard__img" src={`/data/pyq/${q.img}`} alt={`Figure for ${q.year} question ${q.num}`} loading="lazy" />}
      <ol className={q.scans ? "qcard__opts qcard__opts--letters" : "qcard__opts"}>
        {q.options.map((o, i) => {
          const L = LETTERS[i]
          const isAns = show && q.answer === L
          const isWrong = done && chosen === L && q.answer && q.answer !== L
          return (
            <li key={L}>
              <button className={`opt ${chosen === L ? 'is-chosen' : ''} ${isAns ? 'is-correct' : ''} ${isWrong ? 'is-wrong' : ''}`}
                aria-label={o ? undefined : `Option ${L.toUpperCase()}`} onClick={() => onAnswer(q.id, L)}>
                <span className="opt__l">{L}</span>{o && <span>{o}</span>}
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


function QuestionScans({ paths, description, transcript }) {
  return (
    <div className="qcard__scans">
      {paths.map((path, index) => (
        <img key={path} src={`/data/pyq/${path}`} loading="lazy"
          alt={index === 0 && transcript ? transcript : `${description}, part ${index + 1}`} />
      ))}
    </div>
  )
}
