import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import PyqAnalysis from './PyqAnalysis.jsx'

const PAPERS = [
  { id: 'gs', label: 'General Studies', number: 'Paper I', file: '/data/pyq/gs.json' },
  { id: 'csat', label: 'CSAT', number: 'Paper II', file: '/data/pyq/csat.json' },
]
// The filter groups are broader than the subjects stored in the tag catalog.
const SUBJECT_GROUPS = {
  gs: {
    'Ancient History': ['Ancient History'],
    'Medieval History': ['Medieval History'],
    'Modern History': ['Modern History'],
    'Art & Culture': ['Art & Culture'],
    'Polity & Governance': ['Polity', 'Governance'],
    Geography: ['Geography'],
    'Economy & Agriculture': ['Economics', 'Agriculture'],
    Environment: ['Environment'],
    'Science & Technology': ['Science & Tech'],
    'International Relations': ['International Relations'],
    Miscellaneous: ['Miscellaneous'],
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
const MAJOR_SUBJECTS = Object.fromEntries(Object.entries(SUBJECT_GROUPS).map(([paper, groups]) => [
  paper, new Map(Object.entries(groups).flatMap(([group, subjects]) => subjects.map((subject) => [subject, group]))),
]))
const PYQ_PATH = '/prelims/pyq'

function pyqParams(paper, { years = [], subjects = [], topic = '', microTopic = '' } = {}) {
  const params = new URLSearchParams({ paper })
  for (const year of years) params.append('year', year)
  for (const subject of subjects) params.append('subject', subject)
  if (topic) params.set('topic', topic)
  if (microTopic) params.set('micro', microTopic)
  return params
}

function pyqUrl(paper, filters, results = false) {
  return `${PYQ_PATH}${results ? '/questions' : ''}?${pyqParams(paper, filters)}`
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

export default function Pyq({ showQuestions = false }) {
  const [params, setParams] = useSearchParams()
  const paper = params.get('paper') === 'csat' ? 'csat' : 'gs'
  const filters = useMemo(() => ({
    years: params.getAll('year').filter((year) => /^\d{4}$/.test(year)).map(Number),
    subjects: [...new Set(params.getAll('subject').flatMap((subject) => (
      paper === 'gs' && subject === 'History & Culture'
        ? ['Ancient History', 'Medieval History', 'Modern History', 'Art & Culture']
        : [subject]
    )))].filter((subject) => Object.hasOwn(SUBJECT_GROUPS[paper], subject)),
    topic: params.get('topic') ?? '',
    microTopic: params.get('micro') ?? '',
  }), [paper, params])
  const { years, subjects, topic, microTopic } = filters
  const [data, setData] = useState({})
  const [tags, setTags] = useState(null)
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
    return questions.map((question) => {
      const assignment = assignments?.[question.id]
      const subject = tags?.labels.get(assignment?.subjectId) ?? question.subject
      const majorSubject = MAJOR_SUBJECTS[paper].get(subject) ?? (paper === 'gs' ? 'Miscellaneous' : subject)
      return {
        ...question,
        majorSubject,
        subject: majorSubject === 'Miscellaneous' ? majorSubject : subject,
        topicId: assignment?.topicId,
        microTopicId: assignment?.microTopicId,
        parentTopic: tags?.labels.get(assignment?.topicId),
        topic: tags?.labels.get(assignment?.microTopicId) ?? question.topic,
      }
    })
  }, [paper, questions, tags])
  const allYears = useMemo(() => [...new Set(all.map((x) => x.year))].sort((a, b) => b - a), [all])
  const allSubjects = useMemo(() => {
    const available = new Set(all.map((x) => x.majorSubject))
    return Object.keys(SUBJECT_GROUPS[paper]).filter((subject) => available.has(subject))
  }, [all, paper])

  const topicGroups = useMemo(() => {
    const availableTopics = new Set(all.map((x) => x.topicId))
    return (tags?.catalog[paper] ?? [])
      .filter((subject) => !subjects.length || subjects.includes(MAJOR_SUBJECTS[paper].get(subject.label)))
      .map((subject) => ({ ...subject, topics: subject.topics.filter((item) => availableTopics.has(item.id)) }))
      .filter((subject) => subject.topics.length)
  }, [all, tags, paper, subjects])
  const availableMicroTopics = useMemo(() => {
    const selectedTopic = topicGroups.flatMap((group) => group.topics).find((item) => item.id === topic)
    const availableIds = new Set(all.filter((x) => x.topicId === topic).map((x) => x.microTopicId))
    return selectedTopic?.microTopics.filter((item) => availableIds.has(item.id)) ?? []
  }, [all, topic, topicGroups])

  const hasSelection = Boolean(years.length || subjects.length || topic || microTopic)
  const list = useMemo(() => {
    if (!showQuestions || !hasSelection) return NO_QUESTIONS
    const s = q.trim().toLowerCase()
    return all.filter((x) => (!years.length || years.includes(x.year)) &&
      (!subjects.length || subjects.includes(x.majorSubject)) &&
      (!topic || x.topicId === topic) && (!microTopic || x.microTopicId === microTopic) &&
      (!s || x.stem.toLowerCase().includes(s) || x.options.some((o) => o.toLowerCase().includes(s)) ||
        x.table?.rows.some((row) => row.some((cell) => cell.toLowerCase().includes(s)))))
  }, [all, showQuestions, hasSelection, years, subjects, topic, microTopic, q])

  useEffect(() => { setIdx(0); setLimit(40) }, [filters, q, paper])
  useEffect(() => {
    setQ('')
    if (showQuestions) window.scrollTo(0, 0)
  }, [showQuestions])

  const updateFilters = (changes) => {
    setParams(pyqParams(paper, { ...filters, ...changes }), { replace: true })
  }
  const questionUrl = (selection) => pyqUrl(paper, selection, true)
  const toggle = (values, value) => values.includes(value) ? values.filter((item) => item !== value) : [...values, value]

  const visibleSources = Object.values(data[paper]?.meta?.paper_sources ?? {}).filter(
    (source) => list.some((question) => question.year === source.year),
  )
  const attempted = list.filter((x) => progress[x.id])
  const correct = attempted.filter((x) => x.answer && progress[x.id] === x.answer)
  const answer = (id, letter) => setProgress((p) => ({ ...p, [id]: letter }))

  return (
    <div className="page pyq">
      <section className="hero hero--sm">
        <p className="eyebrow">
          <Link to="/prelims">Prelims</Link> / {showQuestions ? (
            <Link to={pyqUrl(paper, filters)}>Previous year questions</Link>
          ) : 'Previous year questions'}
        </p>
        <h1 className="display">{showQuestions ? 'Questions' : 'Prelims PYQs'}</h1>
        {showQuestions && (
          <p className="lede">{[
            PAPERS.find((item) => item.id === paper).label,
            ...years, ...subjects, tags?.labels.get(topic), tags?.labels.get(microTopic),
          ].filter(Boolean).join(' · ')}</p>
        )}
      </section>

      {!showQuestions && (<>
        <div className="pyq__papers" role="group" aria-label="Exam paper">
          {PAPERS.map((p) => (
            <button key={p.id} className="pyq__paper" aria-pressed={paper === p.id} onClick={() => setParams({ paper: p.id }, { replace: true })}>
              <span>{p.number}</span>
              <strong>{p.label}</strong>
            </button>
          ))}
        </div>

        <section className="pyq__filters" aria-labelledby="pyq-filter-title">
          <div className="pyq__filter-head">
            <h2 id="pyq-filter-title">Filter questions</h2>
            {hasSelection && <button className="link" onClick={() => setParams({ paper }, { replace: true })}>Clear filters</button>}
          </div>
          <FilterGroup label="Year" values={allYears} selected={years} onToggle={(year) => updateFilters({ years: toggle(years, year) })} />
          <FilterGroup label="Subject" values={allSubjects} selected={subjects} onToggle={(subject) => {
            updateFilters({ subjects: toggle(subjects, subject), topic: '', microTopic: '' })
          }} />
          <div className="pyq__topic-filters">
            <label>
              Subject
              <select value={subjects.length > 1 ? 'multiple' : subjects[0] ?? ''}
                onChange={(event) => updateFilters({ subjects: event.target.value ? [event.target.value] : [], topic: '', microTopic: '' })}>
                <option value="">All subjects</option>
                {subjects.length > 1 && <option value="multiple" disabled>Multiple subjects selected</option>}
                {allSubjects.map((subject) => <option key={subject}>{subject}</option>)}
              </select>
            </label>
            <label>
              Topic
              <select value={topic} disabled={!topicGroups.length}
                onChange={(event) => updateFilters({ topic: event.target.value, microTopic: '' })}>
                <option value="">All topics</option>
                {topicGroups.map((group) => (
                  <optgroup key={group.id} label={group.label}>
                    {group.topics.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <label>
              Sub-topic
              <select value={microTopic} disabled={!availableMicroTopics.length}
                onChange={(event) => updateFilters({ microTopic: event.target.value })}>
                <option value="">All sub-topics</option>
                {availableMicroTopics.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </label>
          </div>
          {hasSelection && (
            <div className="pyq__filter-action">
              <Link className="btn btn--primary" to={questionUrl(filters)}>View questions</Link>
            </div>
          )}
        </section>

        {all.length > 0 && (
          <PyqAnalysis key={paper} questions={all} years={allYears} subjects={allSubjects}
            catalog={tags?.catalog[paper]} majorSubjects={MAJOR_SUBJECTS[paper]} questionUrl={questionUrl} />
        )}
      </>)}

      {!data[paper] && <p className="empty">Loading questions…</p>}
      {data[paper] && !all.length && <p className="empty">No questions are available for this paper.</p>}
      {showQuestions && data[paper] && !hasSelection && (
        <p className="empty"><Link to={pyqUrl(paper)}>Choose a year, subject, or topic to browse questions.</Link></p>
      )}
      {showQuestions && data[paper] && hasSelection && (
        <section className="pyq__question-section" aria-label="Questions">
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
      <div className={`chips ${label === 'Year' ? 'chips--years' : 'chips--subjects'}`}>
        {values.map((value) => (
          <button key={value} className={`chip ${label === 'Year' ? 'chip--year' : 'chip--subject'}`}
            aria-pressed={selected.includes(value)} onClick={() => onToggle(value)}>
            {label === 'Subject' && <span className="chip__marker" aria-hidden="true" />}
            {value}
          </button>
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
      {passageText && (
        <details className="passage" open={big}>
          <summary>Passage</summary>
          <p>{passageText}</p>
        </details>
      )}
      <p className="qcard__stem">{q.stem}</p>
      {q.table && <QuestionTable table={q.table} />}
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


function QuestionTable({ table }) {
  return (
    <div className="qcard__table">
      <table>
        <thead>
          <tr>{table.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((row, index) => (
            <tr key={index}>{row.map((cell, column) => <td key={column}>{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
