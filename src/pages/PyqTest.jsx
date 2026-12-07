import { useEffect, useState } from 'react'

const SECONDS_PER_QUESTION = { gs: 90, csat: 72 }

function newAttempt(duration) {
  return { deadline: Date.now() + duration * 1000, answers: {}, index: 0, submitted: false }
}

function loadAttempt(key, duration) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key))
    if (Number.isFinite(saved?.deadline) && Number.isInteger(saved.index) && saved.answers) return saved
  } catch { /* storage may be unavailable */ }
  return newAttempt(duration)
}

function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  const rest = String(seconds % 60).padStart(2, '0')
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`
}

export default function PyqTest({ paper, questions, selectionKey, renderQuestion }) {
  const total = questions.length
  const duration = total * SECONDS_PER_QUESTION[paper]
  const storageKey = `pyq-test-v1:${selectionKey}`
  const [attempt, setAttempt] = useState(() => loadAttempt(storageKey, duration))
  const [now, setNow] = useState(Date.now)
  const remaining = Math.max(0, Math.ceil((attempt.deadline - now) / 1000))
  const finished = attempt.submitted || remaining === 0
  const index = Math.max(0, Math.min(attempt.index, total - 1))
  const question = questions[index]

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

  const answered = questions.filter(({ id }) => attempt.answers[id])
  const correct = answered.filter(({ id, answer }) => answer && attempt.answers[id] === answer).length
  const unscored = answered.filter(({ answer }) => !answer).length
  const move = (next) => setAttempt((current) => ({ ...current, index: next }))
  const choose = (id, letter) => setAttempt((current) => {
    if (current.submitted || Date.now() >= current.deadline) return current
    return { ...current, answers: { ...current.answers, [id]: letter } }
  })

  return (
    <div className="pyq-test">
      <aside className="pyq-test__sidebar" aria-label="Test status">
        {finished ? (
          <>
            <h2 role="status">{attempt.submitted ? 'Test submitted' : 'Time is up'}</h2>
            <p>{correct} correct · {answered.length - correct - unscored} incorrect · {total - answered.length} unanswered</p>
            {unscored > 0 && <p>{unscored} answered without an answer key</p>}
            <button className="btn" onClick={() => {
              setNow(Date.now())
              setAttempt(newAttempt(duration))
            }}>Retake test</button>
          </>
        ) : (
          <>
            <p className="pyq-test__timer-label">Time remaining</p>
            <div className="pyq-test__timer" role="timer" aria-label="Time remaining">{formatTime(remaining)}</div>
            <p>{answered.length} of {total} answered</p>
            <button className="btn btn--primary" onClick={() => setAttempt((current) => ({ ...current, submitted: true }))}>
              Submit test
            </button>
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
