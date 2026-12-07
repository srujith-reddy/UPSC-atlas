const MARKS_PER_QUESTION = { gs: 2, csat: 2.5 }
const STRONG_ACCURACY = 0.7

export default function PyqTestResults({ paper, questions, answers, elapsed, submitted, onReview, onRetake }) {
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
  for (const question of scored) {
    const id = question.topicId || question.subject || 'unclassified'
    const area = topics.get(id) ?? {
      label: question.parentTopic || question.subject || 'Unclassified',
      subject: question.parentTopic ? question.subject : '',
      correct: 0, attempted: 0,
    }
    area.attempted += 1
    if (answers[question.id] === question.answer) area.correct += 1
    topics.set(id, area)
  }
  const areas = [...topics].map(([id, area]) => ({ ...area, id, accuracy: area.correct / area.attempted }))
  const strong = areas.filter((area) => area.accuracy >= STRONG_ACCURACY).sort((a, b) => b.accuracy - a.accuracy)
  const weak = areas.filter((area) => area.accuracy < STRONG_ACCURACY).sort((a, b) => a.accuracy - b.accuracy)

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

      <dl className="pyq-test-results__metrics">
        <div>
          <dt>Score</dt>
          <dd>{keyed.length ? `${score} / ${keyed.length * marks}` : '—'}</dd>
          <dd className="pyq-test-results__detail">+{marks} correct · one-third penalty per incorrect answer</dd>
        </div>
        <div>
          <dt>Accuracy</dt>
          <dd>{scored.length ? `${Math.round(100 * correct / scored.length)}%` : '—'}</dd>
          <dd className="pyq-test-results__detail">{correct} correct · {incorrect} incorrect</dd>
        </div>
        <div>
          <dt>Average time per answered question</dt>
          <dd>{average === null ? '—' : `${Math.floor(average / 60)}m ${average % 60}s`}</dd>
          <dd className="pyq-test-results__detail">{answered} of {questions.length} answered</dd>
        </div>
      </dl>
      {unscored > 0 && <p className="pyq-test-results__note">{unscored} answered without an answer key.</p>}
      <div className="pyq-test-results__areas">
        <AreaList title="Strong areas" range="70% accuracy or higher" areas={strong} />
        <AreaList title="Weak areas" range="Below 70% accuracy" areas={weak} />
      </div>
      <p className="pyq-test-results__note">Area accuracy uses answered questions with an answer key.</p>
    </section>
  )
}

function AreaList({ title, range, areas }) {
  return (
    <section>
      <h3>{title}</h3>
      <p>{range}</p>
      {areas.length ? (
        <ul>
          {areas.map((area) => (
            <li key={area.id}>
              <span>{area.label}{area.subject && <small>{area.subject}</small>}</span>
              <span>{Math.floor(area.accuracy * 100)}% · {area.correct}/{area.attempted}</span>
            </li>
          ))}
        </ul>
      ) : <p>No topics in this range.</p>}
    </section>
  )
}
