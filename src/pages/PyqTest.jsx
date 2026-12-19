import { useEffect, useRef, useState } from 'react'
import { useBlocker } from 'react-router-dom'
import PyqTestResults from './PyqTestResults.jsx'
import { useAccount } from '../AccountContext.jsx'
import { recordTestAnswers } from '../planner/store.js'

const SECONDS_PER_QUESTION = { gs: 72, csat: 90 }
const PREVIOUS_SECONDS_PER_QUESTION = { gs: 90, csat: 72 }

function attemptId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(18)), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function newAttempt(duration) {
  return { id: attemptId(), deadline: Date.now() + duration * 1000, duration, answers: {}, index: 0, submitted: false }
}

function loadAttempt(key, duration, previousDuration) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key))
    if (Number.isFinite(saved?.deadline) && Number.isInteger(saved.index) && saved.answers) {
      saved.id ??= attemptId()
      if (saved.duration !== undefined) return saved
      // Keep elapsed time when adjusting a pending attempt created with the old rates.
      const active = !saved.submitted && saved.deadline > Date.now()
      return { ...saved, duration: active ? duration : previousDuration, deadline: saved.deadline + (active ? (duration - previousDuration) * 1000 : 0) }
    }
  } catch { /* storage may be unavailable */ }
  return newAttempt(duration)
}

function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  const rest = String(seconds % 60).padStart(2, '0')
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`
}

export default function PyqTest({ paper, questions, selectionKey, browseUrl, renderQuestion, onMistakes }) {
  const total = questions.length
  const duration = total * SECONDS_PER_QUESTION[paper]
  const { user, saveTest } = useAccount()
  const accountId = user?.id
  const storageKey = accountId ? `pyq-test-v1:${accountId}:${selectionKey}` : `pyq-test-v1:${selectionKey}`
  const [saveError, setSaveError] = useState('')
  const [saveRetry, setSaveRetry] = useState(0)
  const [attempt, setAttempt] = useState(() => loadAttempt(storageKey, duration, total * PREVIOUS_SECONDS_PER_QUESTION[paper]))
  const [now, setNow] = useState(Date.now)
  const [review, setReview] = useState(false)
  const remaining = Math.max(0, Math.ceil((attempt.deadline - now) / 1000))
  const finished = attempt.submitted || remaining === 0
  const index = Math.max(0, Math.min(attempt.index, total - 1))
  const question = questions[index]
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    !finished && (currentLocation.pathname !== nextLocation.pathname || currentLocation.search !== nextLocation.search),
  )

  useEffect(() => {
    if (finished) return
    const warnOnUnload = (event) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warnOnUnload)
    return () => window.removeEventListener('beforeunload', warnOnUnload)
  }, [finished])

  const leaveTest = () => {
    if (!finished) {
      try { sessionStorage.removeItem(storageKey) } catch { /* storage may be unavailable */ }
    }
    blocker.proceed()
  }

  useEffect(() => {
    if (finished) return
    const tick = () => setNow(Date.now())
    const interval = window.setInterval(tick, 250)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [finished])

  useEffect(() => {
    try { sessionStorage.setItem(storageKey, JSON.stringify(attempt)) } catch { /* storage may be unavailable */ }
  }, [attempt, storageKey])

  const answered = questions.filter(({ id }) => attempt.answers[id]).length
  const endedAt = attempt.submitted ? attempt.submittedAt : attempt.deadline
  const elapsed = Number.isFinite(endedAt)
    ? Math.max(0, Math.min(attempt.duration, attempt.duration - (attempt.deadline - endedAt) / 1000))
    : null
  // the answers feed the planner's accuracy for each subtopic, signed in or not
  useEffect(() => { if (finished) recordTestAnswers(attempt.answers) }, [finished, attempt.answers])
  // wrong answers go to the mistakes notebook in Notes (once per attempt, even if this page is reopened)
  useEffect(() => { if (finished) onMistakes?.(attempt.answers, attempt.id) }, [finished, attempt.id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!finished || !accountId) return
    let active = true
    setSaveError('')
    const correct = questions.filter(({ id, answer }) => answer && attempt.answers[id] === answer).length
    const incorrect = questions.filter(({ id, answer }) => answer && attempt.answers[id] && attempt.answers[id] !== answer).length
    saveTest({
      id: attempt.id, paper, total, attempted: answered, correct, incorrect,
      elapsed: elapsed === null ? null : Math.round(elapsed),
    }).catch((error) => { if (active) setSaveError(error.message) })
    return () => { active = false }
  }, [finished, accountId, attempt.id, attempt.answers, paper, questions, total, answered, elapsed, saveRetry])

  const retake = () => {
    setReview(false)
    setNow(Date.now())
    setAttempt(newAttempt(duration))
  }
  const submit = () => setAttempt((current) => {
    const submittedAt = Date.now()
    if (current.submitted || submittedAt >= current.deadline) return current
    return { ...current, submitted: true, submittedAt }
  })
  const move = (next) => setAttempt((current) => ({ ...current, index: next }))
  const choose = (id, letter) => setAttempt((current) => {
    if (current.submitted || Date.now() >= current.deadline) return current
    return { ...current, answers: { ...current.answers, [id]: letter } }
  })

  const leaveDialog = blocker.state === 'blocked' && (
    <LeaveTestDialog onStay={blocker.reset} onLeave={leaveTest} finished={finished} />
  )

  if (finished && !review) {
    return (
      <>
        {leaveDialog}
        {saveError && <p role="alert">Test history could not be saved. {saveError}{' '}
          <button className="link" onClick={() => setSaveRetry((value) => value + 1)}>Retry save</button>
        </p>}
        <PyqTestResults paper={paper} questions={questions} answers={attempt.answers} elapsed={elapsed}
          submitted={attempt.submitted} browseUrl={browseUrl} onReview={(i = 0) => { move(i); setReview(true); window.scrollTo(0, 0) }} onRetake={retake} />
      </>
    )
  }

  return (
    <div className="pyq-test">
      {leaveDialog}
      <aside className="pyq-test__sidebar" aria-label="Test status">
        {finished ? (
          <button className="btn" onClick={() => setReview(false)}>Back to results</button>
        ) : (
          <>
            <p className="pyq-test__timer-label">Time remaining</p>
            <div className="pyq-test__timer" role="timer" aria-label="Time remaining">{formatTime(remaining)}</div>
            <p>{answered} of {total} answered</p>
            <button className="btn btn--primary" onClick={submit}>Submit test</button>
          </>
        )}
        <QuestionPalette questions={questions} answers={attempt.answers} current={index}
          finished={finished} onGo={(i) => { move(i); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
      </aside>
      <section className="pyq-test__question" aria-label="Test question">
        {renderQuestion(question, attempt.answers[question.id], choose, finished)}
        <div className="practice__nav">
          <button className="btn" disabled={index === 0} onClick={() => move(index - 1)}>Previous</button>
          <span aria-label={`Question ${index + 1} of ${total}`}>{index + 1} / {total}</span>
          <button className="btn btn--primary" disabled={index >= total - 1} onClick={() => move(index + 1)}>Next</button>
        </div>
      </section>
    </div>
  )
}


// Grid of question numbers: jump to any question, and see at a glance which are answered.
// After the test it shows right / wrong / skipped instead.
function QuestionPalette({ questions, answers, current, finished, onGo }) {
  const [filter, setFilter] = useState('all')
  const stateOf = (q) => {
    const a = answers[q.id]
    if (!finished) return a ? 'answered' : 'open'
    if (!a) return 'open'
    if (!q.answer) return 'answered'
    return a === q.answer ? 'right' : 'wrong'
  }
  const items = questions.map((q, i) => ({ i, state: stateOf(q), done: Boolean(answers[q.id]) }))
  const doneCount = items.filter((item) => item.done).length
  const filters = [
    ['all', 'All', items.length],
    ['done', 'Answered', doneCount],
    ['open', finished ? 'Skipped' : 'Pending', items.length - doneCount],
  ]
  const shown = items.filter((item) => filter === 'all' || (filter === 'done') === item.done)
  const label = { answered: 'answered', open: finished ? 'skipped' : 'not answered', right: 'correct', wrong: 'wrong' }
  const nextOpen = items.find((item) => !item.done && item.i > current) ?? items.find((item) => !item.done)

  return (
    <nav className="qpal" aria-label="Questions">
      <div className="qpal__filters" role="group" aria-label="Show questions">
        {filters.map(([key, text, count]) => (
          <button key={key} type="button" className={`qpal__filter${filter === key ? ' is-on' : ''}`}
            aria-pressed={filter === key} title={key === 'open' && !finished ? 'Questions not answered yet' : undefined} onClick={() => setFilter(key)}>
            <b>{count}</b><span>{text}</span>
          </button>
        ))}
      </div>
      {shown.length ? (
        <ol className="qpal__grid">
          {shown.map(({ i, state }) => (
            <li key={i}>
              <button type="button" className={`qpal__q is-${state}${i === current ? ' is-current' : ''}`}
                aria-current={i === current ? 'step' : undefined}
                aria-label={`Question ${i + 1}, ${label[state]}`} onClick={() => onGo(i)}>{i + 1}</button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="qpal__empty">{filter === 'done' ? 'Nothing answered yet.' : 'All questions answered.'}</p>
      )}
      {!finished && nextOpen && nextOpen.i !== current && (
        <button type="button" className="qpal__next" onClick={() => onGo(nextOpen.i)}>
          Next unanswered: Q{nextOpen.i + 1} →
        </button>
      )}
      <ul className="qpal__legend" aria-hidden="true">
        {finished ? (
          <><li><i className="is-right" />Correct</li><li><i className="is-wrong" />Wrong</li><li><i className="is-open" />Skipped</li></>
        ) : (
          <><li><i className="is-answered" />Answered</li><li><i className="is-open" />Unanswered</li><li><i className="is-current" />Current</li></>
        )}
      </ul>
    </nav>
  )
}

function LeaveTestDialog({ onStay, onLeave, finished }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog ref={dialog} className="pyq-test__leave" aria-labelledby="pyq-leave-title"
      aria-describedby="pyq-leave-description" onCancel={(event) => { event.preventDefault(); onStay() }}>
      <h2 id="pyq-leave-title">Leave this test?</h2>
      <p id="pyq-leave-description">
        {finished ? 'The test has ended. You can return to review your answers.' : 'Your progress will be lost if you leave this test.'}
      </p>
      <div className="pyq-test__leave-actions">
        <button className="btn btn--primary" autoFocus onClick={onStay}>{finished ? 'Review answers' : 'Keep taking test'}</button>
        <button className="btn" onClick={onLeave}>Leave test</button>
      </div>
    </dialog>
  )
}
