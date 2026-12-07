import { useEffect, useRef, useState } from 'react'
import { useBlocker } from 'react-router-dom'
import PyqTestResults from './PyqTestResults.jsx'

const SECONDS_PER_QUESTION = { gs: 72, csat: 90 }
const PREVIOUS_SECONDS_PER_QUESTION = { gs: 90, csat: 72 }

function newAttempt(duration) {
  return { deadline: Date.now() + duration * 1000, duration, answers: {}, index: 0, submitted: false }
}

function loadAttempt(key, duration, previousDuration) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key))
    if (Number.isFinite(saved?.deadline) && Number.isInteger(saved.index) && saved.answers) {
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

export default function PyqTest({ paper, questions, selectionKey, browseUrl, renderQuestion }) {
  const total = questions.length
  const duration = total * SECONDS_PER_QUESTION[paper]
  const storageKey = `pyq-test-v1:${selectionKey}`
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
        <PyqTestResults paper={paper} questions={questions} answers={attempt.answers} elapsed={elapsed}
          submitted={attempt.submitted} browseUrl={browseUrl} onReview={() => { move(0); setReview(true) }} onRetake={retake} />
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
