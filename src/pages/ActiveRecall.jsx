import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

const BASE = '/prelims/active-recall'
const SUBJECTS = [
  { id: 'polity', title: 'Polity', file: '/data/recall/polity.json' },
  { id: 'economy', title: 'Economy' },
  { id: 'geography', title: 'Geography' },
  { id: 'ancient-history', title: 'Ancient History' },
  { id: 'medieval-history', title: 'Medieval History' },
  { id: 'modern-history', title: 'Modern History' },
  { id: 'art-and-culture', title: 'Art & Culture' },
  { id: 'environment', title: 'Environment' },
  { id: 'science-and-technology', title: 'Science & Technology' },
]

function countQuestions(count) {
  return `${count} ${count === 1 ? 'question' : 'questions'}`
}

export default function ActiveRecall() {
  const { subject: subjectId } = useParams()
  const subject = SUBJECTS.find(({ id }) => id === subjectId)

  if (subject) return <SubjectRecall key={subject.id} subject={subject} />

  return (
    <div className="page recall">
      <RecallHeader title="Active Recall" />
      <section className="recall__subjects" aria-label="Subjects">
        {SUBJECTS.map((item) => (
          <Link key={item.id} className="module module--live" to={`${BASE}/${item.id}`}>
            <strong>{item.title}</strong>
            {item.file ? <span className="pill pill--live">Practise</span> : <span className="pill">Coming soon</span>}
          </Link>
        ))}
      </section>
    </div>
  )
}

function RecallHeader({ title, subject, chapter }) {
  const subjectPath = subject ? `${BASE}/${subject.id}` : BASE
  return (
    <header className="hero hero--sm">
      <nav className="eyebrow recall__crumbs" aria-label="Active Recall breadcrumbs">
        <Link to="/prelims">Prelims</Link>
        {subject && <> / <Link to={BASE}>Active Recall</Link></>}
        {chapter && <> / <Link to={subjectPath}>{subject.title}</Link></>}
        {chapter && title !== chapter.title && <> / <Link to={`${subjectPath}/${chapter.id}`}>{chapter.title}</Link></>}
      </nav>
      <h1 className="display">{title}</h1>
    </header>
  )
}

function SubjectRecall({ subject }) {
  const { chapter: chapterId, section: sectionId } = useParams()
  const [result, setResult] = useState(null)
  useEffect(() => {
    if (!subject.file) return
    const controller = new AbortController()
    fetch(subject.file, { signal: controller.signal }).then((response) => {
      if (!response.ok) throw new Error('Recall data unavailable')
      return response.json()
    }).then((data) => setResult(data)).catch(() => {
      if (!controller.signal.aborted) setResult({ error: true })
    })
    return () => controller.abort()
  }, [subject.file])

  const chapter = result?.chapters?.find(({ id }) => id === chapterId)
  const section = chapter?.sections.find(({ id }) => id === sectionId)
  const subjectPath = `${BASE}/${subject.id}`
  const chapterPath = `${subjectPath}/${chapter?.id}`

  return (
    <div className="page recall">
      <RecallHeader title={section?.title ?? chapter?.title ?? subject.title} subject={subject} chapter={chapter} />
      {!subject.file && <p className="empty">Chapters for {subject.title} are coming soon.</p>}
      {subject.file && !result && <p role="status">Loading questions…</p>}
      {result?.error && <p role="alert">Could not load questions. Reload to try again.</p>}
      {result?.chapters && chapterId && (!chapter || (sectionId && !section)) &&
        <p className="empty">Chapter or sub-chapter unavailable. <Link to={subjectPath}>Browse {subject.title}</Link></p>}
      {section && <RecallPractice key={`${chapterPath}/${section.id}`} storageKey={`${chapterPath}/${section.id}`} cards={section.cards} />}
      {chapter && !sectionId && (
        <section className="module-list" aria-label="Sub-chapters">
          {chapter.sections.map((item) => (
            <Link key={item.id} className="module module--live" to={`${chapterPath}/${item.id}`}>
              <strong>{item.title}</strong><span className="recall__count">{countQuestions(item.cards.length)}</span>
            </Link>
          ))}
        </section>
      )}
      {!chapterId && result?.chapters && (
        <section className="module-list" aria-label="Chapters">
          {result.chapters.map((item) => (
            <Link key={item.id} className="module module--live" to={`${subjectPath}/${item.id}`}>
              <strong><span className="recall__count">Chapter {item.number} · </span>{item.title}</strong>
              <span className="recall__count">{countQuestions(item.sections.reduce((sum, entry) => sum + entry.cards.length, 0))}</span>
            </Link>
          ))}
        </section>
      )}
    </div>
  )
}

function RecallPractice({ storageKey, cards }) {
  const key = `upscatlas.recall:${storageKey}`
  const [marks, setMarks] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? {} } catch { return {} }
  })
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(marks)) } catch { /* practice remains available */ }
  }, [key, marks])

  const correct = cards.filter(({ id }) => marks[id] === 'right').length
  const incorrect = cards.filter(({ id }) => marks[id] === 'wrong').length

  return (
    <section aria-label="Recall questions">
      <p className="recall__count">{countQuestions(cards.length)} · {correct + incorrect} marked</p>
      <div className="recall__cards">
        {cards.map(({ id, question, answer }) => (
          <details key={id} className="recall__card">
            <summary>{question}</summary>
            <div className="recall__answer">
              <p>{answer}</p>
              <div className="recall__marks" role="group" aria-label="Mark your answer">
                <button type="button" className="btn recall__mark--right" aria-pressed={marks[id] === 'right'}
                  onClick={() => setMarks((current) => ({ ...current, [id]: 'right' }))}>Got it right</button>
                <button type="button" className="btn recall__mark--wrong" aria-pressed={marks[id] === 'wrong'}
                  onClick={() => setMarks((current) => ({ ...current, [id]: 'wrong' }))}>Got it wrong</button>
              </div>
            </div>
          </details>
        ))}
      </div>
      <div className="recall__footer">
        <button type="button" className="btn btn--primary" onClick={() => setFinished(true)}
          aria-expanded={finished} aria-controls="recall-score">End chapter</button>
        <div id="recall-score" role="status">
          {finished && (
            <div className="recall__score">
              <strong>Score {correct}/{cards.length}</strong>
              <span>{correct} right · {incorrect} wrong · {cards.length - correct - incorrect} unmarked</span>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
