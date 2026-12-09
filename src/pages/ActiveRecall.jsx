import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { isRecallSeen, recordRecallSeen } from '../progress.js'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'

import { useRouteScroll } from '../useRouteScroll.js'

const BASE = '/prelims/active-recall'
const SUBJECTS = [
  { id: 'polity', title: 'Polity', file: '/data/recall/polity.json' },
  { id: 'economy', title: 'Economy' },
  { id: 'geography', title: 'Geography', file: '/data/recall/geography.json' },
  { id: 'ancient-history', title: 'Ancient History', file: '/data/recall/ancient-history.json' },
  { id: 'medieval-history', title: 'Medieval History' },
  { id: 'modern-history', title: 'Modern History' },
  { id: 'art-and-culture', title: 'Art & Culture' },
  { id: 'environment', title: 'Environment', file: '/data/recall/environment.json' },
  { id: 'science-and-technology', title: 'Science & Technology' },
]

function countQuestions(count) {
  return `${count.toLocaleString('en-IN')} ${count === 1 ? 'question' : 'questions'}`
}

function chapterQuestionCount(chapter) {
  return chapter.sections.reduce((sum, section) => sum + section.cards.length, 0)
}

export default function ActiveRecall() {
  const { subject: subjectId } = useParams()
  const subject = SUBJECTS.find(({ id }) => id === subjectId)

  if (subject) return <SubjectRecall key={subject.id} subject={subject} />

  return (
    <div className="page recall">
      <RecallHeader title="Active Recall" />
      <div className="recall__index-search"><RecallTopicSearch /></div>
      <h2 className="section-title">Ready to practise</h2>
      <section className="recall__subjects" aria-label="Subjects ready to practise">
        {SUBJECTS.filter((item) => item.file).map((item) => (
          <Link key={item.id} className="recall__subject-card" to={`${BASE}/${item.id}`}>
            <span className="recall__subject-mark" aria-hidden>{item.title[0]}</span>
            <strong>{item.title}</strong>
            <span className="recall__subject-go">Practise <span aria-hidden>→</span></span>
          </Link>
        ))}
      </section>
      <h2 className="section-title recall__soon-title">Coming soon</h2>
      <section className="recall__subjects" aria-label="Subjects coming soon">
        {SUBJECTS.filter((item) => !item.file).map((item) => (
          <div key={item.id} className="recall__subject-card is-soon">
            <span className="recall__subject-mark" aria-hidden>{item.title[0]}</span>
            <strong>{item.title}</strong>
          </div>
        ))}
      </section>
    </div>
  )
}

function RecallHeader({ title }) {
  return (
    <header className="hero hero--sm">
      <nav className="eyebrow recall__crumbs" aria-label="Active Recall breadcrumbs">
        <Link to="/prelims">Prelims</Link>
      </nav>
      <h1 className="display">{title}</h1>
    </header>
  )
}

function SubjectRecall({ subject }) {
  const [result, setResult] = useState(null)
  const [showChapters, setShowChapters] = useState(false)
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

  return (
    <div className="page recall recall--subject">
      <header className="recall__subject-header">
        <Link to={BASE}>Active Recall</Link>
        <span aria-hidden="true">/</span>
        <h1>{subject.title}</h1>
        {result?.chapters && (
          <>
            <span className="recall__subject-total">
              {countQuestions(result.chapters.reduce((total, chapter) => total + chapterQuestionCount(chapter), 0))}
            </span>
            <RecallTopicSearch subject={subject} chapters={result.chapters} onPick={() => setShowChapters(false)} />
          </>
        )}
      </header>
      {!subject.file && <p className="empty">Chapters for {subject.title} are coming soon.</p>}
      {subject.file && !result && <p role="status">Loading questions…</p>}
      {result?.error && <p role="alert">Could not load questions. Reload to try again.</p>}
      {result?.chapters && <RecallWorkspace subject={subject} chapters={result.chapters} showChapters={showChapters} setShowChapters={setShowChapters} />}
    </div>
  )
}

function RecallTopicSearch({ subject, chapters, onPick }) {
  const [query, setQuery] = useState('')
  const [catalog, setCatalog] = useState(null)
  const navigate = useNavigate()
  const resultsId = useId()
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const searching = words.length > 0

  useEffect(() => {
    if (subject || !searching || catalog) return
    const controller = new AbortController()
    Promise.all(SUBJECTS.filter((item) => item.file).map(async (item) => {
      const response = await fetch(item.file, { signal: controller.signal })
      if (!response.ok) throw new Error('Recall topics unavailable')
      return { subject: item, chapters: (await response.json()).chapters }
    })).then((banks) => setCatalog({ banks })).catch(() => {
      if (!controller.signal.aborted) setCatalog({ error: true })
    })
    return () => controller.abort()
  }, [subject, searching, catalog])

  const banks = subject ? [{ subject, chapters }] : catalog?.banks ?? []
  const results = searching ? banks.flatMap((bank) => bank.chapters.flatMap((chapter) => {
    const path = `${BASE}/${bank.subject.id}/${chapter.id}`
    const group = `${bank.subject.title} · ${chapter.title}`
    return [
      { title: chapter.title, context: bank.subject.title, to: path },
      ...chapter.sections.map((section) => ({
        title: section.title, context: group, to: `${path}/${section.id}`,
      })),
    ]
  })).filter(({ title, context }) => {
    const text = `${title} ${context}`.toLowerCase()
    return words.every((word) => text.includes(word))
  }).sort((a, b) => Number(words.every((word) => b.title.toLowerCase().includes(word))) -
    Number(words.every((word) => a.title.toLowerCase().includes(word)))).slice(0, 12) : []

  const pick = () => {
    onPick?.()
    setQuery('')
  }

  return (
    <form role="search" className="recall__topic-search"
      onSubmit={(event) => {
        event.preventDefault()
        if (!results.length) return
        navigate(results[0].to)
        pick()
      }}
      onKeyDown={(event) => { if (event.key === 'Escape') setQuery('') }}>
      <input type="search" placeholder="Search topics…" aria-label="Search Active Recall topics"
        aria-controls={searching ? resultsId : undefined} value={query}
        onChange={(event) => setQuery(event.target.value)} />
      {searching && (
        <div id={resultsId} className="recall__topic-results">
          {results.length ? results.map(({ title, context, to }) => (
            <Link key={to} to={to} onClick={pick}>
              <strong>{title}</strong><small>{context}</small>
            </Link>
          )) : <p role="status">{catalog?.error ? 'Could not load topics.' :
            !subject && !catalog ? 'Loading topics…' : 'No matching topics.'}</p>}
        </div>
      )}
    </form>
  )
}

function RecallWorkspace({ subject, chapters, showChapters, setShowChapters }) {
  const { chapter: chapterId, section: sectionId } = useParams()
  const { key: routeKey } = useLocation()
  const [openChapters, setOpenChapters] = useState({})
  const sidebar = useRef(null)
  const activeTopic = useRef(null)
  const syncedRoute = useRef(null)
  const questionsPane = useRef(null)
  useRouteScroll('recall-questions', questionsPane)

  const chapter = chapterId ? chapters.find(({ id }) => id === chapterId) : chapters[0]
  const section = sectionId ? chapter?.sections.find(({ id }) => id === sectionId) : chapter?.sections[0]
  const subjectPath = `${BASE}/${subject.id}`
  const chapterPath = `${subjectPath}/${chapter?.id}`
  const nextInChapter = section && chapter.sections[chapter.sections.indexOf(section) + 1]
  const nextChapter = nextInChapter ? chapter : chapters[chapters.indexOf(chapter) + 1]
  const nextSection = nextInChapter ?? nextChapter?.sections[0]
  const nextUrl = nextSection ? `${subjectPath}/${nextChapter.id}/${nextSection.id}` : null

  useLayoutEffect(() => {
    const pane = sidebar.current
    const entry = activeTopic.current
    if (!pane?.clientHeight || !entry || syncedRoute.current === routeKey) return

    const paneBox = pane.getBoundingClientRect()
    const topicBox = entry.getBoundingClientRect()
    const chapterBox = entry.closest('.recall__chapter').getBoundingClientRect()
    if (topicBox.top < paneBox.top || topicBox.bottom > paneBox.top + pane.clientHeight * 0.7) {
      const start = topicBox.bottom - chapterBox.top < pane.clientHeight - 16 ? chapterBox.top : topicBox.top
      pane.scrollTop += start - paneBox.top - 8
    }
    syncedRoute.current = routeKey
  }, [routeKey, showChapters])

  return (
    <div className={`recall__workspace ${showChapters ? 'recall__workspace--chapters' : 'recall__workspace--questions'}`}>
      <div className="seg recall__mobile-tabs" role="group" aria-label="Active Recall view">
        <button type="button" className={showChapters ? 'is-on' : ''} aria-pressed={showChapters}
          onClick={() => setShowChapters(true)}>Chapters</button>
        <button type="button" className={!showChapters ? 'is-on' : ''} aria-pressed={!showChapters}
          onClick={() => setShowChapters(false)}>Questions</button>
      </div>
      <nav ref={sidebar} className="recall__sidebar" aria-label="Chapters and sub-chapters" tabIndex={0}>
        <h2>Chapters</h2>
        {chapters.map((item) => {
          const path = `${subjectPath}/${item.id}`
          const total = chapterQuestionCount(item)
          const selected = item.id === chapter?.id
          const preference = openChapters[item.id]
          const expanded = selected && preference?.routeKey !== routeKey ? true : preference?.expanded ?? false
          const subchapterListId = `recall-${subject.id}-${item.id}-subchapters`
          return (
            <div key={item.id} className="recall__chapter">
              <div className={`recall__chapter-row${selected ? ' is-selected' : ''}`}>
                <button type="button" className="recall__chapter-toggle"
                  aria-label={`${expanded ? 'Collapse' : 'Expand'} ${item.title}`}
                  aria-expanded={expanded} aria-controls={subchapterListId}
                  onClick={() => setOpenChapters((current) => ({ ...current, [item.id]: { expanded: !expanded, routeKey } }))}>
                  <span aria-hidden="true" />
                </button>
                <Link to={`${path}/${item.sections[0].id}`} className="recall__chapter-link" onClick={() => {
                  setOpenChapters((current) => ({ ...current, [item.id]: { expanded: true, routeKey } }))
                  setShowChapters(false)
                }}>
                  <span>{item.title}</span>
                  <QuestionCount count={total} />
                </Link>
              </div>
              <ul id={subchapterListId} className="recall__subchapters" hidden={!expanded}>
                {item.sections.map((sub) => (
                  <li key={sub.id}>
                    <Link to={`${path}/${sub.id}`} ref={selected && sub.id === section?.id ? activeTopic : undefined} aria-current={selected && sub.id === section?.id ? 'page' : undefined} onClick={() => setShowChapters(false)}>
                      <span>{sub.title}</span>
                      <QuestionCount count={sub.cards.length} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </nav>
      <section ref={questionsPane} className="recall__questions" aria-label="Questions" tabIndex={0}>
        <h2>{section?.title ?? chapter?.title ?? 'Questions'}</h2>
        {chapter?.mapReference && (
          <a className="link" href={chapter.mapReference} target="_blank" rel="noreferrer">Chapter map reference</a>
        )}
        {section
          ? <RecallPractice key={`${chapterPath}/${section.id}`} storageKey={`${chapterPath}/${section.id}`}
              cards={section.cards} nextUrl={nextUrl} />
          : <p className="empty">Chapter or sub-chapter unavailable.</p>}
      </section>
    </div>
  )
}

function QuestionCount({ count }) {
  return <span className="recall__nav-count" aria-label={countQuestions(count)}>{count}</span>
}

const NEXT_DELAY = 4000

function RecallPractice({ storageKey, cards, nextUrl }) {
  const navigate = useNavigate()
  const key = `upscatlas.recall:${storageKey}`
  const [marks, setMarks] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? {} } catch { return {} }
  })
  const ratingKey = `${key}:ratings`
  const [ratings, setRatings] = useState(() => {
    try { return JSON.parse(localStorage.getItem(ratingKey)) ?? {} } catch { return {} }
  })
  const [finished, setFinished] = useState(false)
  const scoreId = useId()

  useEffect(() => {
    if (!finished || !nextUrl) return
    const timer = setTimeout(() => navigate(nextUrl), NEXT_DELAY)
    return () => clearTimeout(timer)
  }, [finished, navigate, nextUrl])

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(marks)) } catch { /* practice remains available */ }
  }, [key, marks])

  useEffect(() => {
    try { localStorage.setItem(ratingKey, JSON.stringify(ratings)) } catch { /* ratings stay in memory */ }
  }, [ratingKey, ratings])

  // questions opened (answer viewed) count as practised: kept for My progress and the leaderboard
  const seenIds = useRef(new Set(cards.filter(({ id }) => isRecallSeen(`${storageKey}:${id}`)).map(({ id }) => id)))
  const [seen, setSeen] = useState(seenIds.current.size)
  const correct = cards.filter(({ id }) => marks[id] === 'right').length
  const incorrect = cards.filter(({ id }) => marks[id] === 'wrong').length

  return (
    <section aria-label="Recall questions">
      <p className="recall__count">{countQuestions(cards.length)} · {seen} viewed · {correct + incorrect} marked</p>
      <div className="recall__cards">
        {cards.map(({ id, question, answer, figure, answerFigure }) => (
          <details key={id} className="recall__card" onToggle={(e) => { if (e.currentTarget.open) { recordRecallSeen(`${storageKey}:${id}`); setSeen((n) => n + (seenIds.current.has(id) ? 0 : (seenIds.current.add(id), 1))) } }}>
            <summary>
              {question}
              {figure && <RecallFigure figure={figure} />}
            </summary>
            <div className="recall__answer">
              <p>{answer}</p>
              {answerFigure && <RecallFigure figure={answerFigure} />}
              <div className="recall__answer-actions">
                <div className="recall__marks" role="group" aria-label="Mark your answer">
                  <button type="button" className="btn recall__mark--right" aria-pressed={marks[id] === 'right'}
                    onClick={() => setMarks((current) => ({ ...current, [id]: 'right' }))}>Got it right</button>
                  <button type="button" className="btn recall__mark--wrong" aria-pressed={marks[id] === 'wrong'}
                    onClick={() => setMarks((current) => ({ ...current, [id]: 'wrong' }))}>Got it wrong</button>
                </div>
                <div className="recall__rating" role="group" aria-label="Rate this question">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} type="button" aria-label={`Rate ${star} out of 5`}
                      aria-pressed={ratings[id] === star}
                      className={star <= (ratings[id] ?? 0) ? 'is-filled' : undefined}
                      onClick={() => setRatings((current) => ({ ...current, [id]: star }))}>
                      <span aria-hidden="true">{star <= (ratings[id] ?? 0) ? '★' : '☆'}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </details>
        ))}
      </div>
      <div className="recall__footer">
        <button type="button" className="btn btn--primary" onClick={() => setFinished(true)}
          aria-expanded={finished} aria-controls={scoreId} disabled={finished}>{nextUrl ? 'Next' : 'Finish'}</button>
        <div id={scoreId} role="status">
          {finished && (
            <div className="recall__score">
              <strong>Score {correct}/{cards.length}</strong>
              <span>{correct} right · {incorrect} wrong · {cards.length - correct - incorrect} unmarked</span>
            </div>
          )}
        </div>
        {finished && nextUrl && (
          <div className="recall__countdown" role="progressbar" aria-label="Advancing in four seconds"
            style={{ '--recall-next-delay': `${NEXT_DELAY}ms` }}>
            <span />
          </div>
        )}
      </div>
    </section>
  )
}


function RecallFigure({ figure: { src, alt, width, height } }) {
  return <img className="recall__figure" src={src} alt={alt} width={width} height={height} loading="lazy" />
}
