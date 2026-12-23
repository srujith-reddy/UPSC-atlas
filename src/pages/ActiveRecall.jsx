import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { isRecallSeen, recordRecallSeen } from '../progress.js'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'

import { useRouteScroll } from '../useRouteScroll.js'
import BookmarkButton from '../notes/BookmarkButton.jsx'
import { markRight, recallBookmarkKey, recordMistake } from '../notes/store.js'

const BASE = '/prelims/active-recall'
const SUBJECTS = [
  { id: 'polity', title: 'Polity', file: '/data/recall/polity.json', blurb: 'Constitution, Parliament, judiciary, federalism and governance' },
  { id: 'economy', title: 'Economy' },
  { id: 'geography', title: 'Geography', file: '/data/recall/geography.json', blurb: 'Physical, Indian and world geography' },
  { id: 'ancient-history', title: 'Ancient History', file: '/data/recall/ancient-history.json', blurb: 'From the Stone Age to the early medieval kingdoms' },
  { id: 'medieval-history', title: 'Medieval History' },
  { id: 'modern-history', title: 'Modern History', file: '/data/recall/modern-history.json', blurb: 'From European trading companies to independence and Partition' },
  { id: 'art-and-culture', title: 'Art & Culture' },
  { id: 'environment', title: 'Environment', file: '/data/recall/environment.json', blurb: 'Ecology, biodiversity, climate and conservation' },
  { id: 'science-and-technology', title: 'Science & Technology' },
]

function countQuestions(count) {
  return `${count.toLocaleString('en-IN')} ${count === 1 ? 'question' : 'questions'}`
}

// how far a topic has got: cards marked Knew it / Didn't know, kept in this browser
function topicDone(path, cards) {
  try {
    const marks = JSON.parse(localStorage.getItem(`upscatlas.recall:${path}`)) ?? {}
    return cards.length > 0 && cards.every(({ id }) => marks[id])
  } catch { return false }
}
const LAST_KEY = 'upscatlas.recall.last'
function readLast() {
  try { return JSON.parse(localStorage.getItem(LAST_KEY)) } catch { return null }
}

function chapterQuestionCount(chapter) {
  return chapter.sections.reduce((sum, section) => sum + section.cards.length, 0)
}

export default function ActiveRecall() {
  const { subject: subjectId } = useParams()
  const subject = SUBJECTS.find(({ id }) => id === subjectId)

  if (subject) return <SubjectRecall key={subject.id} subject={subject} />

  return <RecallIndex />
}

function RecallIndex() {
  const [counts, setCounts] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    // no-cache: revalidate with the server each visit, so a newly added subject shows its counts at once
    fetch('/data/recall/index.json', { signal: controller.signal, cache: 'no-cache' })
      .then((response) => (response.ok ? response.json() : null)).then(setCounts).catch(() => {})
    return () => controller.abort()
  }, [])
  const ready = SUBJECTS.filter((item) => item.file)
  const soon = SUBJECTS.filter((item) => !item.file)
  const [last] = useState(readLast)
  const total = counts ? ready.reduce((sum, item) => sum + (counts[item.id]?.questions ?? 0), 0) : null

  return (
    <div className="page recall">
      <RecallHeader title="Active Recall"
        lede="Test your memory, one topic at a time. Read a question, answer it in your head, then tap to check." />
      <p className="recall__coverage">
        <span className="recall__coverage-icon" aria-hidden>📘</span>
        <span><strong>Every line from your favourite standard books, tested.</strong> The questions are written line by line from those books, so practising a subject here covers 99.9% of its static portion.</span>
      </p>
      <ol className="recall__how">
        <li><b>1</b><span><strong>Think first</strong> Say the answer in your head before you look.</span></li>
        <li><b>2</b><span><strong>Tap to check</strong> The answer opens under the question.</span></li>
        <li><b>3</b><span><strong>Be honest</strong> Mark “Knew it” or “Didn’t know”. Misses go to your mistakes notebook in Notes.</span></li>
      </ol>
      {last?.to && (
        <Link className="recall__continue" to={last.to}>
          <span className="recall__continue-text"><small>Continue where you left off</small><strong>{last.label}</strong></span>
          <span className="recall__continue-go" aria-hidden>→</span>
        </Link>
      )}
      <div className="recall__index-bar">
        <RecallTopicSearch />
        {total != null && <span className="recall__index-total"><strong>{total.toLocaleString('en-IN')}</strong> questions across {ready.length} subjects</span>}
      </div>
      <section className="recall__subjects" aria-label="Subjects ready to practise">
        {ready.map((item) => {
          const c = counts?.[item.id]
          return (
            <Link key={item.id} className="recall__subject-card" to={`${BASE}/${item.id}`}>
              <strong>{item.title} <span className="recall__subject-go" aria-hidden>→</span></strong>
              <span className="recall__subject-blurb">{item.blurb}</span>
              <span className="recall__subject-meta">
                {c ? <>{c.questions.toLocaleString('en-IN')} questions · {c.chapters} chapters</> : <>&nbsp;</>}
              </span>
            </Link>
          )
        })}
      </section>
      <div className="recall__soon">
        <span className="recall__soon-label">Coming soon</span>
        <ul>{soon.map((item) => <li key={item.id}>{item.title}</li>)}</ul>
      </div>
    </div>
  )
}

function RecallHeader({ title, lede }) {
  return (
    <header className="hero hero--sm">
      <nav className="eyebrow recall__crumbs" aria-label="Active Recall breadcrumbs">
        <Link to="/prelims">Prelims</Link>
      </nav>
      <h1 className="display">{title}</h1>
      {lede && <p className="lede">{lede}</p>}
    </header>
  )
}

function SubjectRecall({ subject }) {
  const [result, setResult] = useState(null)
  const [showChapters, setShowChapters] = useState(false)
  useEffect(() => {
    if (!subject.file) return
    const controller = new AbortController()
    fetch(subject.file, { signal: controller.signal, cache: 'no-cache' }).then((response) => {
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
      const response = await fetch(item.file, { signal: controller.signal, cache: 'no-cache' })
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
  const prevInChapter = section && chapter.sections[chapter.sections.indexOf(section) - 1]
  const prevChapter = prevInChapter ? chapter : chapters[chapters.indexOf(chapter) - 1]
  const prevSection = prevInChapter ?? prevChapter?.sections.at(-1)
  const prev = prevSection ? { url: `${subjectPath}/${prevChapter.id}/${prevSection.id}`, title: prevSection.title } : null
  const next = nextSection ? { url: nextUrl, title: nextSection.title } : null
  const topicNo = section ? chapter.sections.indexOf(section) + 1 : 0
  useEffect(() => {
    if (!section) return
    try { localStorage.setItem(LAST_KEY, JSON.stringify({ to: `${chapterPath}/${section.id}`, label: `${subject.title} · ${section.title}` })) } catch { /* private mode */ }
  }, [chapterPath, section, subject.title])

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
                  <span>{subject.id === "modern-history" && `${item.number}. `}{item.title}</span>
                  <small className="recall__nav-muted">{total}</small>
                </Link>
              </div>
              <ul id={subchapterListId} className="recall__subchapters" hidden={!expanded}>
                {item.sections.map((sub) => (
                  <li key={sub.id}>
                    <Link to={`${path}/${sub.id}`} ref={selected && sub.id === section?.id ? activeTopic : undefined} aria-current={selected && sub.id === section?.id ? 'page' : undefined} onClick={() => setShowChapters(false)}>
                      <span>{sub.title}</span>
                      {topicDone(`${path}/${sub.id}`, sub.cards)
                        ? <span className="recall__nav-done" aria-label="Done">✓</span>
                        : <small className="recall__nav-muted">{sub.cards.length}</small>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </nav>
      <section ref={questionsPane} className="recall__questions" aria-label="Questions" tabIndex={0}>
        <header className="recall__qhead">
          <p className="recall__qkicker">
            <span>{subject.id === "modern-history" && chapter && `Chapter ${chapter.number} · `}{chapter?.title}</span>
            {section && <span>Topic {topicNo} of {chapter.sections.length}</span>}
          </p>
          <h2>{section?.title ?? chapter?.title ?? 'Questions'}</h2>
          <p className="recall__tip">Answer in your head first, then tap a question to check.</p>
          {chapter?.mapReference && (
            <a className="link recall__mapref" href={chapter.mapReference} target="_blank" rel="noreferrer">Chapter map reference ↗</a>
          )}
        </header>
        {section
          ? <RecallPractice key={`${chapterPath}/${section.id}`} storageKey={`${chapterPath}/${section.id}`}
              cards={section.cards} next={next} prev={prev}
              where={{ subject: subject.id, chapter: chapter.id, section: section.id, label: `${subject.title} · ${chapter.title} · ${section.title}` }} />
          : <p className="empty">Chapter or sub-chapter unavailable.</p>}
      </section>
    </div>
  )
}

const NEXT_DELAY = 4000

function RecallPractice({ storageKey, cards, next, prev, where }) {
  const nextUrl = next?.url
  const { hash } = useLocation()
  const listRef = useRef(null)
  // a question opened from the Bookmarks page in Notes (#q-<card id>): shown open, scrolled into view
  useEffect(() => {
    const id = decodeURIComponent(hash.slice(1))
    if (!id.startsWith('q-')) return
    const item = listRef.current?.querySelector(`[id="${CSS.escape(id)}"]`)
    if (!item) return
    item.querySelector('details')?.setAttribute('open', '')
    item.scrollIntoView({ block: 'center' })
    item.classList.add('is-target')
  }, [hash])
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
  const footerRef = useRef(null)

  useEffect(() => {
    if (!finished) return
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    footerRef.current?.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' })
  }, [finished])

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

  const pct = (n) => `${cards.length ? (n / cards.length) * 100 : 0}%`

  return (
    <section aria-label="Recall questions" className="recall__practice">
      <div className="recall__progress recall__progress--lite">
        <p className="recall__progress-line">
          <span><b>{seen}</b> of {cards.length} checked</span>
          {correct > 0 && <span className="is-right">✓ {correct} knew</span>}
          {incorrect > 0 && <span className="is-wrong">✗ {incorrect} didn’t</span>}
        </p>
        <div className="recall__progress-bar" aria-hidden>
          <span className="is-right" style={{ width: pct(correct) }} />
          <span className="is-wrong" style={{ width: pct(incorrect) }} />
          <span className="is-seen" style={{ width: pct(Math.max(0, seen - correct - incorrect)) }} />
        </div>
      </div>
      <ol className="recall__cards" ref={listRef}>
        {cards.map(({ id, question, answer, figure, answerFigure }, i) => (
          <li key={id} id={`q-${id}`}>
            <details className={`recall__card${marks[id] ? ` is-${marks[id]}` : ''}`} onToggle={(e) => {
              if (!e.currentTarget.open) return
              recordRecallSeen(`${storageKey}:${id}`)
              if (!seenIds.current.has(id)) { seenIds.current.add(id); setSeen(seenIds.current.size) }
            }}>
              <summary>
                <span className="recall__qnum" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                <span className="recall__qtext">
                  {question}
                  {figure && <RecallFigure figure={figure} />}
                </span>
                {where && (
                  <BookmarkButton className="recall__bmk" bookmarkKey={recallBookmarkKey(where.subject, where.chapter, where.section, id)}
                    item={{ kind: 'recall', text: question, meta: where.label, to: `${BASE}/${where.subject}/${where.chapter}/${where.section}#q-${id}` }} />
                )}
                <span className="recall__chev" aria-hidden />
              </summary>
              <div className="recall__answer">
                <span className="recall__answer-label">Answer</span>
                <p>{answer}</p>
                {answerFigure && <RecallFigure figure={answerFigure} />}
                <div className="recall__answer-actions">
                  <div className="recall__marks" role="group" aria-label="Did you recall it?">
                    <span className="recall__actions-label">Did you know it?</span>
                    <button type="button" className="recall__mark recall__mark--right" aria-pressed={marks[id] === 'right'}
                      onClick={() => { setMarks((current) => ({ ...current, [id]: 'right' })); if (where) markRight(recallBookmarkKey(where.subject, where.chapter, where.section, id)) }}>
                      <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden><path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      Knew it
                    </button>
                    <button type="button" className="recall__mark recall__mark--wrong" aria-pressed={marks[id] === 'wrong'}
                      onClick={() => {
                        setMarks((current) => ({ ...current, [id]: 'wrong' }))
                        // counted once a day, so missing the same card on another day shows it is still weak
                        if (where) recordMistake(recallBookmarkKey(where.subject, where.chapter, where.section, id),
                          { kind: 'recall', text: question, meta: where.label, to: `${BASE}/${where.subject}/${where.chapter}/${where.section}#q-${id}` }, `m:${new Date().toDateString()}`)
                      }}>
                      <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden><path d="m4 4 8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                      Didn’t know
                    </button>
                  </div>
                  <div className="recall__rating" role="group" aria-label="Rate this question">
                    <span className="recall__actions-label">Good question?</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} type="button" aria-label={`Rate ${star} out of 5`}
                        aria-pressed={ratings[id] === star}
                        className={star <= (ratings[id] ?? 0) ? 'is-filled' : undefined}
                        onClick={() => setRatings((current) => ({ ...current, [id]: star }))}>
                        <span aria-hidden="true">★</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </details>
          </li>
        ))}
      </ol>
      <div className="recall__footer" ref={footerRef}>
        {!finished && (
          <div className="recall__footer-row">
            {prev ? (
              <Link className="recall__pager recall__pager--prev" to={prev.url}>
                <small>← Previous topic</small><span>{prev.title}</span>
              </Link>
            ) : <span />}
            <button type="button" className="btn btn--primary recall__finish" onClick={() => setFinished(true)}
              aria-expanded={finished} aria-controls={scoreId}>
              {next ? <>Done, next topic <span className="recall__finish-next">· {next.title}</span> →</> : 'Done with this subject'}
            </button>
          </div>
        )}
        {/* the report takes the button's place, so it shows where the reader already is */}
        <div id={scoreId} role="status">
          {finished && (
            <div className="recall__score">
              <strong>You knew {correct} of {cards.length}</strong>
              <span>{incorrect > 0 ? `${incorrect} to revisit (saved in your mistakes notebook)` : 'Nothing to revisit'}{cards.length - correct - incorrect > 0 ? ` · ${cards.length - correct - incorrect} not marked` : ''}{nextUrl ? ' · moving to the next topic…' : ''}</span>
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
