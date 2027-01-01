import { liveMistakes, pyqBookmarkKey, updateMistake, useNotes } from '../notes/store.js'

// Why an answer was wrong: marked under each wrong answer when a test is reviewed. Kept on the mistake itself
// (notes/store.js, `reasons`), so it also shows in the mistakes notebook, on every device of a signed-in person.
export const REASONS = [
  ['concept', 'Concept not clear', 'Read this topic again before doing more questions on it.'],
  ['facts', 'Forgot the facts', 'You had read it. Revise the facts more often, a little every day.'],
  ['misread', 'Misread the question', 'Read the last line of the question once more before you mark the answer.'],
  ['not', 'Missed a word like “not” or “incorrect”', 'Underline words like “not”, “incorrect” and “only” as you read.'],
  ['confused', 'Confused two similar options', 'Write the two side by side in your notes, with the one thing that separates them.'],
  ['changed', 'Changed a correct answer', 'Change an answer only when you can say why the first one is wrong.'],
  ['elimination', 'Poor elimination', 'Before you choose, say why each of the other options is wrong.'],
  ['time', 'Time pressure', 'Do the easy questions first, and come back for the long ones.'],
]
const NAMES = Object.fromEntries(REASONS.map(([id, name]) => [id, name]))
export const reasonNames = (m) => (m.reasons || []).map((id) => NAMES[id]).filter(Boolean)
/** [[reason id, how many], …], the most common first. */
export function countReasons(mistakes) {
  const n = {}
  for (const m of mistakes) for (const id of m?.reasons || []) if (NAMES[id]) n[id] = (n[id] || 0) + 1
  return Object.entries(n).sort((a, b) => b[1] - a[1])
}
const mistakeOf = (notes, q) => Object.fromEntries(liveMistakes(notes))[pyqBookmarkKey(q.id)]

/** Under a wrong answer in the review. hard: judged without options. hadRight: the right answer was chosen first. */
export function WhyWrong({ q, hard, hadRight, left, onNext }) {
  const m = mistakeOf(useNotes(), q)
  if (!m) return null // removed from the notebook
  const on = m.reasons || []
  const toggle = (id) => {
    const reasons = on.includes(id) ? on.filter((x) => x !== id) : [...on, id]
    updateMistake(pyqBookmarkKey(q.id), { reasons: reasons.length ? reasons : undefined })
  }
  return (
    <section className="why" aria-labelledby="why-title">
      <h3 id="why-title">Why did you get it wrong?</h3>
      <p>{hadRight ? 'You had chosen the right answer first, then changed it.' : 'Pick one or more.'}</p>
      <div className="why__opts">
        {REASONS.filter(([id]) => !(hard && id === 'elimination')).map(([id, name]) => (
          <button key={id} type="button" aria-pressed={on.includes(id)} onClick={() => toggle(id)}>{hard && id === 'confused' ? 'Confused two similar things' : name}</button>
        ))}
      </div>
      {left > 0 && <button type="button" className="btn why__next" onClick={onNext}>Next wrong answer ({left} left)</button>}
    </section>
  )
}

/** On the report card: what the marked reasons add up to. */
export function WhyCard({ questions, answers, onReview }) {
  const notes = useNotes()
  const wrong = questions.map((q, i) => [q, i]).filter(([q]) => q.answer && answers[q.id] && answers[q.id] !== q.answer)
  if (!wrong.length) return null
  const byKey = Object.fromEntries(liveMistakes(notes))
  const mine = wrong.map(([q, i]) => [byKey[pyqBookmarkKey(q.id)], i])
  const open = mine.filter(([m]) => m && !m.reasons?.length)
  const counts = countReasons(mine.map(([m]) => m))
  const top = counts[0] && REASONS.find(([id]) => id === counts[0][0])
  return (
    <section className="rc__card why-card" aria-labelledby="rc-why">
      <div className="rc__card-head">
        <h3 id="rc-why">Why you got them wrong</h3>
        <p>{counts.length ? `Marked for ${mine.length - open.length} of ${wrong.length} wrong answers.` : `Mark a reason under each of your ${wrong.length} wrong answers, and see what costs you the most.`}</p>
      </div>
      {counts.length > 0 && (
        <ul>
          {counts.map(([id, n]) => <li key={id}><span>{NAMES[id]}</span><i aria-hidden="true"><em style={{ width: `${(100 * n) / counts[0][1]}%` }} /></i><b>{n}</b></li>)}
        </ul>
      )}
      {top && <p className="why-card__tip"><b>{top[1]}:</b> {top[2]}</p>}
      {open.length > 0 && <button type="button" className={`btn${counts.length ? '' : ' btn--primary'}`} onClick={() => onReview(open[0][1])}>{counts.length ? `Mark the other ${open.length}` : 'Mark the reasons'}</button>}
    </section>
  )
}
