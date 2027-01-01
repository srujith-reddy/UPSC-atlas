import GoogleButton from '../GoogleButton.jsx'
import SignupCard from '../SignupCard.jsx'
import { useEffect, useRef, useState } from 'react'
import { Link, useBlocker } from 'react-router-dom'
import PyqTestResults from './PyqTestResults.jsx'
import { useAccount } from '../AccountContext.jsx'
import { hardOf, letterOf, tally } from './hard.js'
import { SurePicker } from './Sure.jsx'
import { WhyWrong } from './WhyWrong.jsx'
import { popupSeen } from '../popupGap.js'
import { useQuiet } from '../support.js'
import { recordTestAnswers } from '../planner/store.js'
import { GUEST_TEST_LIMIT, countGuestAttempt, guestAnswered } from './guestTestLimit.js'

const SECONDS_PER_QUESTION = { gs: 72, csat: 90 }
const PREVIOUS_SECONDS_PER_QUESTION = { gs: 90, csat: 72 }
const PAPER_NAMES = { gs: 'GS Paper I', csat: 'CSAT' }

function attemptId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(18)), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

// a new attempt waits on the start screen: the clock starts only when the aspirant presses Start
function newAttempt(duration) {
  return { id: attemptId(), deadline: null, duration, answers: {}, marked: {}, index: 0, submitted: false }
}

function loadAttempt(key, duration, previousDuration) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key))
    if ((saved?.deadline === null || Number.isFinite(saved?.deadline)) && Number.isInteger(saved.index) && saved.answers) {
      saved.id ??= attemptId()
      saved.marked ??= {}
      if (saved.deadline === null) return { ...saved, duration }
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

const isTyping = (target) => target?.closest?.('input, textarea, select, [contenteditable="true"]')

export default function PyqTest({ paper, questions, selectionKey, browseUrl, renderQuestion, onMistakes, title, poolSize = 0, onPickLength, hard = false }) {
  const total = questions.length
  const duration = total * SECONDS_PER_QUESTION[paper]
  const { user, saveTest, loading, configured } = useAccount()
  const accountId = user?.id
  const storageKey = accountId ? `pyq-test-v1:${accountId}:${selectionKey}` : `pyq-test-v1:${selectionKey}`
  const [saveError, setSaveError] = useState('')
  const [saveRetry, setSaveRetry] = useState(0)
  const [attempt, setAttempt] = useState(() => loadAttempt(storageKey, duration, total * PREVIOUS_SECONDS_PER_QUESTION[paper]))
  const [now, setNow] = useState(Date.now)
  const [review, setReview] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [leaving, setLeaving] = useState(false) // the end of the review
  const [sheet, setSheet] = useState(false)   // the question grid on a phone
  const questionTop = useRef(null)
  const started = attempt.deadline !== null
  const remaining = started ? Math.max(0, Math.min(attempt.duration, Math.ceil((attempt.deadline - now) / 1000))) : attempt.duration
  const finished = attempt.submitted || (started && remaining === 0)
  useQuiet(!finished) // no support card before or during a test
  const index = Math.max(0, Math.min(attempt.index, total - 1))
  const question = questions[index]
  // a guest past the free limit for this paper may finish a test already under way, but not start a new one
  const guest = configured && !user
  const [limitPopup, setLimitPopup] = useState(false)
  const overLimit = guest && guestAnswered(paper) >= GUEST_TEST_LIMIT
  const gated = overLimit && !finished && Object.keys(attempt.answers).length === 0
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    started && !finished && !gated && (currentLocation.pathname !== nextLocation.pathname || currentLocation.search !== nextLocation.search),
  )

  useEffect(() => {
    if (!started || finished || gated) return
    const warnOnUnload = (event) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warnOnUnload)
    return () => window.removeEventListener('beforeunload', warnOnUnload)
  }, [started, finished, gated])

  const leaveTest = () => {
    if (!finished) {
      try { sessionStorage.removeItem(storageKey) } catch { /* storage may be unavailable */ }
    }
    blocker.proceed()
  }

  useEffect(() => {
    if (!started || finished) return
    const tick = () => setNow(Date.now())
    const interval = window.setInterval(tick, 250)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [started, finished])

  useEffect(() => {
    try { sessionStorage.setItem(storageKey, JSON.stringify(attempt)) } catch { /* storage may be unavailable */ }
  }, [attempt, storageKey])

  const answered = questions.filter(({ id }) => attempt.answers[id]).length
  const markedCount = questions.filter(({ id }) => attempt.marked?.[id]).length
  const endedAt = attempt.submitted ? attempt.submittedAt : attempt.deadline
  const elapsed = Number.isFinite(endedAt)
    ? Math.max(0, Math.min(attempt.duration, attempt.duration - (attempt.deadline - endedAt) / 1000))
    : null
  // the answers feed the planner's accuracy for each subtopic, signed in or not
  useEffect(() => { if (finished) recordTestAnswers(attempt.answers) }, [finished, attempt.answers])
  // guests: count this test's answers towards the free limit, and say so once it is reached
  useEffect(() => {
    if (!finished || !guest || loading) return
    const answeredNow = questions.filter(({ id }) => attempt.answers[id]).length
    const right = questions.filter(({ id, answer }) => answer && attempt.answers[id] === answer).length
    if (answeredNow > 0 && countGuestAttempt(paper, attempt.id, answeredNow, right) >= GUEST_TEST_LIMIT) { popupSeen(); setLimitPopup(true) }
  }, [finished, guest, loading, attempt.id]) // eslint-disable-line react-hooks/exhaustive-deps
  // wrong answers go to the mistakes notebook in Notes (once per attempt, even if this page is reopened)
  useEffect(() => { if (finished) onMistakes?.(attempt.answers, attempt.id, attempt.sure ?? {}) }, [finished, attempt.id]) // eslint-disable-line react-hooks/exhaustive-deps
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

  const start = () => {
    setNow(Date.now())
    setAttempt((current) => (current.deadline !== null ? current : { ...current, deadline: Date.now() + current.duration * 1000 }))
    window.scrollTo(0, 0)
  }
  const retake = () => {
    setReview(false)
    setNow(Date.now())
    setAttempt({ ...newAttempt(duration), deadline: Date.now() + duration * 1000 })
  }
  const submit = () => {
    setConfirming(false)
    setAttempt((current) => {
      const submittedAt = Date.now()
      if (current.submitted || submittedAt >= current.deadline) return current
      return { ...current, submitted: true, submittedAt }
    })
  }
  const live = (current) => !current.submitted && current.deadline !== null && Date.now() < current.deadline
  // moving to a question brings its top into view (on a phone, Next is far below it)
  const move = (next) => {
    setAttempt((current) => ({ ...current, index: next }))
    setSheet(false)
  }
  const shownIndex = useRef(index)
  useEffect(() => {
    if (shownIndex.current === index) return
    shownIndex.current = index
    const el = questionTop.current
    const bar = parseFloat(getComputedStyle(el ?? document.body).scrollMarginTop) || 72
    if (el && el.getBoundingClientRect().top < bar) el.scrollIntoView({ block: 'start' })
  }, [index])
  const choose = (id, letter) => setAttempt((current) => (live(current) ? { ...current, answers: { ...current.answers, [id]: letter },
    earlier: { ...current.earlier, [id]: `${current.earlier?.[id] ?? ''}${current.answers[id] ?? ''}` } } : current)) // earlier: what was chosen before
  const clear = (id) => setAttempt((current) => {
    if (!live(current) || !(current.answers[id] || current.picks?.[id])) return current
    const answers = { ...current.answers }, picks = { ...current.picks }, sure = { ...current.sure }
    delete answers[id]
    delete picks[id]
    delete sure[id]
    return { ...current, answers, picks, sure }
  })
  // hard mode: what is marked for each statement; the question counts as answered once all are marked
  const pickStatement = (q, picks) => setAttempt((current) => {
    if (!live(current)) return current
    const answers = { ...current.answers }, letter = letterOf(q, picks)
    if (letter) answers[q.id] = letter
    else delete answers[q.id]
    return { ...current, answers, picks: { ...current.picks, [q.id]: picks } }
  })
  // how sure they are of this answer (Sure.jsx); optional
  const pickSure = (id, level) => setAttempt((current) => (live(current) ? { ...current, sure: { ...current.sure, [id]: level } } : current))
  const toggleMark = (id) => setAttempt((current) => (live(current) ? { ...current, marked: { ...current.marked, [id]: !current.marked?.[id] } } : current))

  // keyboard: A–D or 1–4 to answer, ← → to move, M to mark for review
  const active = started && !finished && !gated && !confirming && blocker.state !== 'blocked'
  useEffect(() => {
    if (!active && !(finished && review)) return
    const onKey = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || isTyping(event.target)) return
      const key = event.key.toLowerCase()
      if (key === 'escape' && sheet) { setSheet(false); return }
      const step = key === 'arrowright' ? 1 : key === 'arrowleft' ? -1 : 0
      if (step) {
        const next = index + step
        if (next >= 0 && next < total) { event.preventDefault(); move(next) }
        return
      }
      if (!active) return
      const pick = 'abcd'.indexOf(key) >= 0 ? 'abcd'.indexOf(key) : '1234'.indexOf(key)
      if (!(hard && hardOf(question)) && pick >= 0 && pick < (question.options?.length ?? 4) && !question.unscored) { event.preventDefault(); choose(question.id, 'abcd'[pick]) }
      else if (key === 'm') { event.preventDefault(); toggleMark(question.id) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  const leaveDialog = blocker.state === 'blocked' && (
    <LeaveTestDialog onStay={blocker.reset} onLeave={leaveTest} finished={finished} />
  )

  if (gated) {
    if (loading) return <p className="empty">Loading…</p>
    return <TestSignInGate paper={paper} browseUrl={browseUrl} />
  }

  const popup = limitPopup && !user && <LimitPopup paper={paper} onClose={() => { popupSeen(); setLimitPopup(false) }} />

  if (!started) {
    return <StartScreen paper={paper} title={title} total={total} duration={duration} poolSize={poolSize} onPickLength={onPickLength} onStart={start} hard={hard} hardCount={hard ? questions.filter(hardOf).length : 0} />
  }

  if (finished && !review) {
    return (
      <>
        {leaveDialog}
        {popup}
        {saveError && <p role="alert">Test history could not be saved. {saveError}{' '}
          <button className="link" onClick={() => setSaveRetry((value) => value + 1)}>Retry save</button>
        </p>}
        <PyqTestResults paper={paper} questions={questions} answers={attempt.answers} attemptId={attempt.id} sure={attempt.sure ?? {}} elapsed={elapsed} endedAt={endedAt}
          statements={hard ? questions.filter((q) => hardOf(q) && attempt.answers[q.id]).map((q) => tally(hardOf(q), attempt.picks?.[q.id])).reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0]) : null}
          submitted={attempt.submitted} browseUrl={browseUrl} onReview={(i = 0) => { move(i); setReview(true); window.scrollTo(0, 0) }} onRetake={retake} />
      </>
    )
  }

  const low = !finished && remaining <= 300
  const timeClass = `pyq-test__timer${low ? ' is-low' : ''}${!finished && remaining <= 60 ? ' is-last' : ''}`
  const isMarked = Boolean(attempt.marked?.[question.id])
  const isLast = index >= total - 1
  const isWrong = (q) => Boolean(q.answer && attempt.answers[q.id] && attempt.answers[q.id] !== q.answer)
  const wrongAfter = finished ? questions.map((q, i) => (i > index && isWrong(q) ? i : -1)).filter((i) => i >= 0) : []
  const unanswered = total - answered
  const firstOpen = questions.findIndex(({ id }) => !attempt.answers[id])

  return (
    <div className="pyq-test">
      {leaveDialog}
      {confirming && (
        <SubmitDialog answered={answered} total={total} marked={markedCount} remaining={remaining}
          onStay={() => setConfirming(false)} onSubmit={submit}
          onGoOpen={firstOpen >= 0 ? () => { setConfirming(false); move(firstOpen) } : null} />
      )}

      {leaving && <EndReviewDialog browseUrl={browseUrl} onStay={() => setLeaving(false)} onResults={() => { setLeaving(false); setReview(false); window.scrollTo(0, 0) }} />}

      {/* a phone: one slim bar that stays on screen while scrolling */}
      <div className="pyq-test__bar" role="group" aria-label="Test status">
        {finished ? (
          <button type="button" className="btn" onClick={() => setReview(false)}>Back to results</button>
        ) : (
          <span className={timeClass} role="timer" aria-label="Time remaining">{formatTime(remaining)}</span>
        )}
        <button type="button" className="pyq-test__bar-q" onClick={() => setSheet(true)} aria-haspopup="dialog">
          <b>{index + 1}</b>/{total}<small>{finished ? 'Questions' : `${answered} done`}</small>
          <GridIcon />
        </button>
        {!finished && <button type="button" className="btn btn--primary pyq-test__bar-submit" onClick={() => setConfirming(true)}>Submit</button>}
      </div>

      {sheet && <div className="pyq-test__scrim" onClick={() => setSheet(false)} aria-hidden="true" />}
      <aside className={`pyq-test__sidebar${sheet ? ' is-open' : ''}`} aria-label="Test status">
        <div className="pyq-test__sheet-head">
          <b>Questions</b>
          <button type="button" className="nudge__x" aria-label="Close" onClick={() => setSheet(false)}>×</button>
        </div>
        {finished ? (
          <button className="btn" onClick={() => setReview(false)}>Back to results</button>
        ) : (
          <div className="pyq-test__status">
            <p className="pyq-test__timer-label">Time remaining</p>
            <div className={timeClass} role="timer" aria-label="Time remaining">{formatTime(remaining)}</div>
            {low && <p className="pyq-test__warn" role="status">{remaining <= 60 ? 'Under a minute left' : 'Last 5 minutes'}</p>}
            <p>{answered} of {total} answered{markedCount ? ` · ${markedCount} marked` : ''}</p>
            <button className="btn btn--primary" onClick={() => setConfirming(true)}>Submit test</button>
          </div>
        )}
        <QuestionPalette questions={questions} answers={attempt.answers} marked={attempt.marked ?? {}} current={index}
          finished={finished} onGo={(i) => move(i)} />
        {!finished && <p className="pyq-test__keys">Keys: {!(hard && hardOf(question)) && <><kbd>A</kbd>–<kbd>D</kbd> answer · </>}<kbd>←</kbd> <kbd>→</kbd> move · <kbd>M</kbd> mark</p>}
      </aside>

      <section className="pyq-test__question" aria-label="Test question" ref={questionTop}>
        {renderQuestion(question, attempt.answers[question.id], choose, finished, hard && hardOf(question) ? { picks: attempt.picks?.[question.id], onPick: pickStatement } : undefined)}
        {finished && isWrong(question) && (
          <WhyWrong key={question.id} q={question} hard={Boolean(hard && hardOf(question))} hadRight={Boolean(attempt.earlier?.[question.id]?.includes(question.answer))}
            left={wrongAfter.length} onNext={() => move(wrongAfter[0])} />
        )}
        {!finished && !question.unscored && <SurePicker value={attempt.sure?.[question.id]} onPick={(level) => pickSure(question.id, level)} />}
        {!finished && (
          <div className="pyq-test__tools">
            <button type="button" className={`pyq-test__tool${isMarked ? ' is-on' : ''}`} aria-pressed={isMarked} onClick={() => toggleMark(question.id)}>
              <FlagIcon /> {isMarked ? 'Marked for review' : 'Mark for review'}
            </button>
            <button type="button" className="pyq-test__tool" disabled={!attempt.answers[question.id] && !attempt.picks?.[question.id]} onClick={() => clear(question.id)}>Clear answer</button>
          </div>
        )}
        <div className="practice__nav pyq-test__nav">
          <button className="btn" disabled={index === 0} onClick={() => move(index - 1)}>Previous</button>
          <span aria-label={`Question ${index + 1} of ${total}`}>{index + 1} / {total}</span>
          {isLast && !finished ? (
            <button className="btn btn--primary" onClick={() => setConfirming(true)}>Finish{unanswered ? ` (${unanswered} left)` : ''}</button>
          ) : isLast ? (
            <button className="btn btn--primary" onClick={() => setLeaving(true)}>Finish review</button>
          ) : (
            <button className="btn btn--primary" onClick={() => move(index + 1)}>Next</button>
          )}
        </div>
      </section>
    </div>
  )
}

const GridIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" />
  </svg>
)
const FlagIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
  </svg>
)

const MARKS = { gs: 2, csat: 2.5 }
const LENGTHS = [15, 25, 50, 100]
function durationText(seconds) {
  // exact, so that it always agrees with the clock (CSAT: 15 questions are 22 min 30 s)
  const h = Math.floor(seconds / 3600)
  const m = Math.floor(seconds / 60) % 60
  const s = seconds % 60
  return [h && `${h}\u00a0h`, m && `${m}\u00a0min`, s && `${s}\u00a0s`].filter(Boolean).join(' ')
}

// Before the clock starts: what the test is, how it is marked, and a sensible length to pick.
function StartScreen({ paper, title, total, duration, poolSize, onPickLength, onStart, hard, hardCount }) {
  const perQ = SECONDS_PER_QUESTION[paper]
  const marks = MARKS[paper]
  const lengths = onPickLength ? LENGTHS.filter((n) => n < poolSize) : []
  const long = total > 100
  const go = useRef(null)
  useEffect(() => { go.current?.focus({ preventScroll: true }) }, [])
  return (
    <section className="test-start" aria-labelledby="test-start-title">
      <p className="test-start__eyebrow">{PAPER_NAMES[paper]}{hard ? ' · Hard mode' : ''}{title ? ` · ${title}` : ''}</p>
      <h2 id="test-start-title">{total.toLocaleString('en-IN')} {total === 1 ? 'question' : 'questions'} · {durationText(duration)}</h2>
      {long && <p className="test-start__note">That is a long test. Most aspirants practise in shorter sets — pick a length below, or take all {total.toLocaleString('en-IN')} if you have the time.</p>}

      {lengths.length > 0 && (
        <div className="test-start__lengths" role="group" aria-label="Test length">
          {lengths.map((n) => (
            <button key={n} type="button" className={`test-start__len${n === total ? ' is-on' : ''}`} aria-pressed={n === total} onClick={() => { if (n !== total) onPickLength(n) }}>
              <b>{n}</b><span>{durationText(n * perQ)}</span>{n === 100 && <small>Full paper</small>}
            </button>
          ))}
          <span className="test-start__len-note">random questions from the {poolSize.toLocaleString('en-IN')} that match</span>
        </div>
      )}

      <ul className="test-start__rules">
        {hard && <li><b>Hard mode</b>: {hardCount === 0 ? 'these questions have no statements, so they all have their options.'
          : <>{hardCount === total ? 'every question has' : `the first ${hardCount} question${hardCount === 1 ? ' has' : 's have'}`} no options. Mark every statement right or wrong; the question is right only if all of them are.{hardCount < total && ` The other ${total - hardCount} ${total - hardCount === 1 ? 'has its' : 'have their'} options.`}</>}</li>}
        <li><b>Timer</b> starts when you press Start: {durationText(duration)} in all, about {durationText(perQ)} a question, the real exam’s pace.</li>
        <li><b>Marking</b> like UPSC: +{marks} for a right answer, −{Math.round((marks / 3) * 100) / 100} for a wrong one, 0 if you leave it.</li>
        <li><b>Move freely</b>: skip, come back, <em>mark for review</em> and clear an answer at any time. Nothing is scored until you submit.</li>
        <li><b>How sure?</b> Mark each answer as Sure, Almost sure, 50-50 or Guess if you like. The result shows what each one earned you.</li>
        <li><b>Safe</b>: a reload or a dropped connection keeps your answers and the clock.</li>
      </ul>
      <p className="test-start__keys">On a keyboard: {!hard && <><kbd>A</kbd>–<kbd>D</kbd> to answer, </>}<kbd>←</kbd> <kbd>→</kbd> to move, <kbd>M</kbd> to mark.</p>
      <div className="test-start__go">
        <button ref={go} type="button" className="btn btn--primary test-start__btn" onClick={onStart}>Start test</button>
      </div>
    </section>
  )
}

function SubmitDialog({ answered, total, marked, remaining, onStay, onSubmit, onGoOpen }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])
  const open = total - answered
  return (
    <dialog ref={dialog} className="pyq-test__leave" aria-labelledby="pyq-submit-title"
      onCancel={(event) => { event.preventDefault(); onStay() }}>
      <h2 id="pyq-submit-title">Submit the test?</h2>
      <ul className="pyq-test__sum">
        <li><b>{answered}</b>answered</li>
        <li className={open ? 'is-open' : ''}><b>{open}</b>not answered</li>
        {marked > 0 && <li className="is-marked"><b>{marked}</b>marked for review</li>}
        <li><b>{formatTime(remaining)}</b>left</li>
      </ul>
      <p>{open ? 'Unanswered questions score 0. ' : ''}Once submitted, you can’t change answers.</p>
      <div className="pyq-test__leave-actions">
        <button className="btn btn--primary" onClick={onSubmit}>Submit</button>
        <button className="btn" autoFocus onClick={onStay}>Keep going</button>
        {open > 0 && onGoOpen && <button className="link" onClick={onGoOpen}>Go to the first unanswered</button>}
      </div>
    </dialog>
  )
}

// Grid of question numbers: jump to any question, and see at a glance which are answered.
// After the test it shows right / wrong / skipped instead.
function QuestionPalette({ questions, answers, marked = {}, current, finished, onGo }) {
  const [filter, setFilter] = useState('all')
  const stateOf = (q) => {
    const a = answers[q.id]
    if (!finished) return a ? 'answered' : 'open'
    if (!a) return 'open'
    if (!q.answer) return 'answered'
    return a === q.answer ? 'right' : 'wrong'
  }
  const items = questions.map((q, i) => ({ i, state: stateOf(q), done: Boolean(answers[q.id]), marked: Boolean(marked[q.id]) }))
  const doneCount = items.filter((item) => item.done).length
  const markedCount = items.filter((item) => item.marked).length
  const filters = [
    ['all', 'All', items.length],
    ['done', 'Answered', doneCount],
    ['open', finished ? 'Skipped' : 'Pending', items.length - doneCount],
    ...(markedCount ? [['marked', 'Marked', markedCount]] : []),
  ]
  const shown = items.filter((item) => filter === 'all' || (filter === 'marked' ? item.marked : (filter === 'done') === item.done))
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
          {shown.map(({ i, state, marked: flagged }) => (
            <li key={i}>
              <button type="button" className={`qpal__q is-${state}${i === current ? ' is-current' : ''}${flagged ? ' is-marked' : ''}`}
                aria-current={i === current ? 'step' : undefined}
                aria-label={`Question ${i + 1}, ${label[state]}${flagged ? ', marked for review' : ''}`} onClick={() => onGo(i)}>{i + 1}</button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="qpal__empty">{filter === 'done' ? 'Nothing answered yet.' : filter === 'marked' ? 'Nothing marked.' : 'All questions answered.'}</p>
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
          <><li><i className="is-answered" />Answered</li><li><i className="is-open" />Unanswered</li><li><i className="is-marked" />Marked</li><li><i className="is-current" />Current</li></>
        )}
      </ul>
    </nav>
  )
}

// After the last question of the review
function EndReviewDialog({ browseUrl, onStay, onResults }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])
  return (
    <dialog ref={dialog} className="pyq-test__leave" aria-labelledby="end-review-title" aria-describedby="end-review-text"
      onCancel={(event) => { event.preventDefault(); onStay() }}>
      <h2 id="end-review-title">You have reached the end</h2>
      <p id="end-review-text">You will leave the review. You can open it again from your report card.</p>
      <div className="pyq-test__leave-actions">
        <button type="button" className="btn btn--primary" autoFocus onClick={onResults}>Go to report card</button>
        <Link className="btn" to={browseUrl}>More questions</Link>
        <button type="button" className="btn" onClick={onStay}>Stay here</button>
      </div>
    </dialog>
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

const signInPerks = (
  <ul className="nudge__perks">
    <li>Unlimited timed tests in GS Paper I and CSAT</li>
    <li>Test history, accuracy and weak sub-topics on every device</li>
    <li>Your notes, planner and mistakes notebook synced</li>
  </ul>
)

// Shown over the results of the test that used up a guest's free questions for this paper.
function LimitPopup({ paper, onClose }) {
  return <SignupCard eyebrow="Nice work" title="Want to keep practising?" later="See my results" onClose={onClose} perks={LIMIT_PERKS}
    text={<>You have finished {GUEST_TEST_LIMIT}+ {PAPER_NAMES[paper]} questions already. Sign up and take as many timed tests as you like, completely free.</>} />
}
const LIMIT_PERKS = [['shuffle', 'Unlimited tests in GS Paper I and CSAT'], ['chart', 'Test history and accuracy on every device'], ['target', 'Your weak sub-topics'], ['book', 'Notes, planner and mistakes kept safe']]

// In place of a new test, once a guest has used up the free questions for this paper.
function TestSignInGate({ paper, browseUrl }) {
  return (
    <section className="test-gate" aria-labelledby="gate-title">
      <p className="nudge__eyebrow">You’re on a roll 🎉</p>
      <h2 id="gate-title" className="nudge__title">Want to practise more {PAPER_NAMES[paper]} tests for FREE?</h2>
      <p className="nudge__text">
        You’re doing well: {GUEST_TEST_LIMIT}+ questions done already! Sign up to keep going with unlimited timed tests,
        completely free, and your scores are saved for you.
      </p>
      {signInPerks}
      <GoogleButton />
      <div className="nudge__actions">
        <Link className="btn btn--primary" to="/account?signup=1">Sign up free</Link>
        <Link className="btn" to="/account">Sign in</Link>
      </div>
      {browseUrl && <p className="nudge__small">Or keep practising without a timer: <Link to={browseUrl}>view these questions</Link></p>}
    </section>
  )
}
