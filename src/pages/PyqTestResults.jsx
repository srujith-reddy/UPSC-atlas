import { explanationFile } from '../pyqExplanations.js'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useGoodScore } from '../support.js'
import { SureCard } from './Sure.jsx'
import { WhyCard } from './WhyWrong.jsx'

const MARKS_PER_QUESTION = { gs: 2, csat: 2.5 }
const AREA_THRESHOLD = 70

const clock = (t) => { const s = Math.max(0, Math.round(t)); return s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s` }
const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2))

export default function PyqTestResults({ paper, questions, answers, elapsed, endedAt, submitted, browseUrl, onReview, onRetake, statements, attemptId, sure }) {
  const { state } = useLocation()
  const navigate = useNavigate()
  const backUrl = state?.fromPyqFilters
  const keyed = questions.filter((question) => question.answer)
  const answered = questions.filter((question) => answers[question.id]).length
  const scored = keyed.filter((question) => answers[question.id])
  const correct = scored.filter((question) => answers[question.id] === question.answer).length
  const incorrect = scored.length - correct
  const skipped = questions.length - answered
  const unscored = answered - scored.length
  const marks = MARKS_PER_QUESTION[paper] ?? 2
  const score = Math.round((correct - incorrect / 3) * marks * 100) / 100
  const max = keyed.length * marks
  const lost = Math.round((incorrect / 3) * marks * 100) / 100
  const pct = max ? Math.max(0, Math.min(100, (100 * score) / max)) : 0
  useGoodScore(pct, endedAt)
  const accuracy = scored.length ? Math.round((100 * correct) / scored.length) : null
  const attemptRate = questions.length ? Math.floor((100 * answered) / questions.length) : null
  const average = answered && elapsed !== null ? Math.round(elapsed / answered) : null
  const explained = questions.some((q) => explanationFile(q))

  const topics = new Map()
  for (const question of questions) {
    // group by topic; a question whose topic has no name falls back to its subject, as one row
    const id = (question.parentTopic && question.topicId) || question.subject || 'unclassified'
    const area = topics.get(id) ?? {
      label: question.parentTopic || question.subject || 'Unclassified',
      subject: question.parentTopic ? question.subject : '',
      total: 0, attempted: 0, scored: 0, correct: 0,
    }
    area.total += 1
    if (answers[question.id]) {
      area.attempted += 1
      if (question.answer) {
        area.scored += 1
        if (answers[question.id] === question.answer) area.correct += 1
      }
    }
    topics.set(id, area)
  }
  const areas = [...topics].map(([id, area]) => ({
    ...area,
    id,
    attemptRate: Math.floor(100 * area.attempted / area.total),
    accuracy: area.scored ? Math.floor(100 * area.correct / area.scored) : null,
  }))
  const concern = (area) => Math.min(area.attemptRate, area.accuracy ?? 100)
  const strong = areas.filter((area) => area.attemptRate >= AREA_THRESHOLD && area.accuracy >= AREA_THRESHOLD)
    .sort((a, b) => b.accuracy - a.accuracy || b.attemptRate - a.attemptRate)
  const weak = areas.filter((area) => concern(area) < AREA_THRESHOLD).sort((a, b) => concern(a) - concern(b))
  const unranked = areas.filter((area) => area.attemptRate >= AREA_THRESHOLD && area.accuracy === null)

  const status = (q) => {
    const a = answers[q.id]
    if (!a) return 'skip'
    if (!q.answer) return 'nokey'
    return a === q.answer ? 'right' : 'wrong'
  }
  const share = (n) => (questions.length ? `${(100 * n) / questions.length}%` : '0%')
  const R = 52
  const C = 2 * Math.PI * R

  return (
    <section className="rc" aria-labelledby="rc-title">
      <header className="rc__top">
        <div>
          <p className="rc__eyebrow" role="status"><span className="rc__dot" aria-hidden="true" />{submitted ? 'Test submitted' : 'Time is up'}{elapsed !== null && <> · {clock(elapsed)} taken</>}</p>
          <h2 id="rc-title">Your report card</h2>
        </div>
        <div className="rc__actions">
          <button className="btn btn--primary" onClick={() => onReview(0)}>{explained ? 'Review answers & explanations' : 'Review answers'}</button>
          <button className="btn" onClick={onRetake}>Retake test</button>
        </div>
      </header>

      <div className="rc__hero">
        <div className="rc__ring" role="img" aria-label={max ? `Score ${fmt(score)} out of ${max}` : 'No score'}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r={R} className="rc__ring-bg" />
            <circle cx="60" cy="60" r={R} className="rc__ring-fg" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} transform="rotate(-90 60 60)" />
          </svg>
          <div>
            <b className={score < 0 ? 'is-neg' : ''}>{max ? fmt(score) : '—'}</b>
            <span>{max ? `of ${max} marks` : 'no answer key'}</span>
          </div>
        </div>

        <div className="rc__summary">
          <div className="rc__bar" role="img" aria-label={`${correct} correct, ${incorrect} incorrect, ${skipped} skipped${unscored ? `, ${unscored} without a key` : ''}`}>
            <i className="is-right" style={{ width: share(correct) }} />
            <i className="is-wrong" style={{ width: share(incorrect) }} />
            {unscored > 0 && <i className="is-nokey" style={{ width: share(unscored) }} />}
            <i className="is-skip" style={{ width: share(skipped) }} />
          </div>
          <ul className="rc__legend">
            <li className="is-right"><b>{correct}</b>Correct<small>+{fmt(correct * marks)} marks</small></li>
            <li className="is-wrong"><b>{incorrect}</b>Incorrect<small>−{fmt(lost)} marks</small></li>
            <li className="is-skip"><b>{skipped}</b>Skipped<small>0 marks</small></li>
            {unscored > 0 && <li className="is-nokey"><b>{unscored}</b>No answer key<small>not scored</small></li>}
          </ul>
          {statements?.[1] > 0 && <p className="rc__hard">Hard mode: you judged <b>{statements[0]} of {statements[1]}</b> statements rightly.</p>}
          <dl className="rc__kpis">
            <div><dt>Accuracy</dt><dd>{accuracy === null ? '—' : `${accuracy}%`}</dd><dd className="rc__sub">of answered questions</dd></div>
            <div><dt>Attempted</dt><dd>{answered}<small>/{questions.length}</small></dd><dd className="rc__sub">{attemptRate === null ? '—' : `${attemptRate}% attempt rate`}</dd></div>
            <div><dt>Per question</dt><dd>{average === null ? '—' : clock(average)}</dd><dd className="rc__sub">average, answered only</dd></div>
            <div><dt>Lost to negatives</dt><dd className={lost ? 'is-neg' : ''}>{lost ? `−${fmt(lost)}` : '0'}</dd><dd className="rc__sub">one-third of {marks} per wrong answer</dd></div>
          </dl>
        </div>
      </div>

      <SureCard paper={paper} attemptId={attemptId} questions={questions} answers={answers} sure={sure} marks={marks} onReview={onReview} />
      <WhyCard questions={questions} answers={answers} onReview={onReview} />

      <section className="rc__card" aria-labelledby="rc-map">
        <div className="rc__card-head">
          <h3 id="rc-map">Question by question</h3>
          <p>Tap a number to open it in the review{explained ? ', with its explanation' : ''}.</p>
        </div>
        <ol className="rc__map">
          {questions.map((q, i) => {
            const st = status(q)
            const label = { right: 'correct', wrong: 'incorrect', skip: 'skipped', nokey: 'no answer key' }[st]
            return (
              <li key={q.id}>
                <button type="button" className={`is-${st}`} onClick={() => onReview(i)} aria-label={`Question ${i + 1}, ${label}`}>{i + 1}</button>
              </li>
            )
          })}
        </ol>
      </section>

      <div className="rc__areas">
        <AreaList tone="strong" title="Strong areas" range={`${AREA_THRESHOLD}%+ attempted and ${AREA_THRESHOLD}%+ accuracy`} areas={strong} />
        <AreaList tone="weak" title="Needs work" range={`Attempt rate or accuracy below ${AREA_THRESHOLD}%`} areas={weak} />
        {unranked.length > 0 && <AreaList title="Not scored" range="No answer key for the questions you attempted" areas={unranked} />}
      </div>

      <footer className="rc__foot">
        <p>Scoring: +{marks} for a correct answer, −{fmt(marks / 3)} for a wrong one, 0 if skipped. Area accuracy counts answered questions with an answer key.</p>
        {backUrl ? (
          <button className="btn" onClick={() => navigate(-1)}>Go back</button>
        ) : <Link className="btn" to={browseUrl}>Go back</Link>}
      </footer>
    </section>
  )
}

function AreaList({ title, range, areas, tone }) {
  const [all, setAll] = useState(false)
  const shown = all ? areas : areas.slice(0, 6)
  return (
    <section className={`rc__card rc__area${tone ? ` rc__area--${tone}` : ''}`}>
      <div className="rc__card-head">
        <h3>{title}<span>{areas.length}</span></h3>
        <p>{range}</p>
      </div>
      {areas.length ? (
        <ul>
          {shown.map((area) => (
            <li key={area.id}>
              <div className="rc__area-name">{area.label}{area.subject && <small>{area.subject}</small>}</div>
              <div className="rc__area-stat">
                <b>{area.accuracy === null ? '—' : `${area.accuracy}%`}</b>
                <small>{area.correct}/{area.scored} right · {area.attempted}/{area.total} tried</small>
              </div>
              <i className="rc__area-bar" aria-hidden="true"><em style={{ width: `${area.accuracy ?? 0}%` }} /><s style={{ width: `${area.attemptRate}%` }} /></i>
            </li>
          ))}
        </ul>
      ) : <p className="rc__empty">No topics here yet.</p>}
      {areas.length > 6 && (
        <button type="button" className="link rc__more" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${areas.length}`}</button>
      )}
    </section>
  )
}
