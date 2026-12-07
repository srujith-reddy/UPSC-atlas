import { Link, useLocation, useNavigate } from 'react-router-dom'

const MARKS_PER_QUESTION = { gs: 2, csat: 2.5 }
const AREA_THRESHOLD = 70

export default function PyqTestResults({ paper, questions, answers, elapsed, submitted, browseUrl, onReview, onRetake }) {
  const { state } = useLocation()
  const navigate = useNavigate()
  const backUrl = state?.fromPyqFilters
  const keyed = questions.filter((question) => question.answer)
  const answered = questions.filter((question) => answers[question.id]).length
  const scored = keyed.filter((question) => answers[question.id])
  const correct = scored.filter((question) => answers[question.id] === question.answer).length
  const incorrect = scored.length - correct
  const unscored = answered - scored.length
  const marks = MARKS_PER_QUESTION[paper]
  const score = Math.round((correct - incorrect / 3) * marks * 100) / 100
  const average = answered && elapsed !== null ? Math.round(elapsed / answered) : null

  const topics = new Map()
  for (const question of questions) {
    const id = question.topicId || question.subject || 'unclassified'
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

  return (
    <section className="pyq-test-results" aria-labelledby="pyq-test-results-title">
      <div className="pyq-test-results__header">
        <div>
          <p role="status">{submitted ? 'Test submitted' : 'Time is up'}</p>
          <h2 id="pyq-test-results-title">Test results</h2>
        </div>
        <div className="pyq-test-results__actions">
          <button className="btn btn--primary" onClick={onReview}>Review answers</button>
          <button className="btn" onClick={onRetake}>Retake test</button>
        </div>
      </div>

      <dl className="pyq-test-results__metrics pyq-test-results__counts">
        <div>
          <dt>Attempted</dt>
          <dd>{answered} / {questions.length}</dd>
        </div>
        <div className="pyq-test-results__count--correct">
          <dt>Correct</dt>
          <dd>{correct}</dd>
        </div>
        <div className="pyq-test-results__count--incorrect">
          <dt>Incorrect</dt>
          <dd>{incorrect}</dd>
        </div>
      </dl>
      <dl className="pyq-test-results__metrics">
        <div>
          <dt>Score</dt>
          <dd>{keyed.length ? `${score} / ${keyed.length * marks}` : '—'}</dd>
          <dd className="pyq-test-results__detail">+{marks} correct · one-third penalty per incorrect answer</dd>
        </div>
        <div>
          <dt>Accuracy</dt>
          <dd>{scored.length ? `${Math.round(100 * correct / scored.length)}%` : '—'}</dd>
        </div>
        <div>
          <dt>Attempt rate</dt>
          <dd>{questions.length ? `${Math.floor(100 * answered / questions.length)}%` : '—'}</dd>
        </div>
        <div>
          <dt>Average time per answered question</dt>
          <dd>{average === null ? '—' : `${Math.floor(average / 60)}m ${average % 60}s`}</dd>
          <dd className="pyq-test-results__detail">Elapsed time ÷ answered questions</dd>
        </div>
      </dl>
      {unscored > 0 && <p className="pyq-test-results__note">{unscored} answered without an answer key.</p>}
      <div className="pyq-test-results__areas">
        <AreaList tone="strong" title="Strong areas" range={`At least ${AREA_THRESHOLD}% attempted and ${AREA_THRESHOLD}% accuracy`} areas={strong} />
        <AreaList tone="weak" title="Weak areas" range={`Attempt rate or accuracy below ${AREA_THRESHOLD}%`} areas={weak} />
        {unranked.length > 0 && <AreaList title="Areas without a score" range="Answer key unavailable for attempted questions" areas={unranked} />}
      </div>
      <p className="pyq-test-results__note">Area accuracy uses answered questions with an answer key.</p>
      {backUrl ? (
        <button className="btn pyq-test-results__back" onClick={() => navigate(-1)}>Go back</button>
      ) : <Link className="btn pyq-test-results__back" to={browseUrl}>Go back</Link>}
    </section>
  )
}

function AreaList({ title, range, areas, tone }) {
  return (
    <section className={tone ? `pyq-test-results__area--${tone}` : undefined}>
      <h3>{title}</h3>
      <p>{range}</p>
      {areas.length ? (
        <ul>
          {areas.map((area) => (
            <li key={area.id}>
              <span>{area.label}{area.subject && <small>{area.subject}</small>}</span>
              <span className="pyq-test-results__area-stats">
                <span>{area.attemptRate}% attempted · {area.attempted}/{area.total}</span>
                <span>{area.accuracy === null ? 'Accuracy unavailable' : `${area.accuracy}% accuracy · ${area.correct}/${area.scored}`}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : <p>No topics in this range.</p>}
    </section>
  )
}
