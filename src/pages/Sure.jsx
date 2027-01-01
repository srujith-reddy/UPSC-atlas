import { useState } from 'react'

// How sure the person was of each answer in a test, and what each level earned them.
// attempt.sure: { [question id]: 'sure' | 'almost' | 'half' | 'guess' }. Marking it is always optional.
export const LEVELS = [
  ['sure', 'Sure', 'I know this'],
  ['almost', 'Almost sure', 'A small doubt'],
  ['half', '50-50', 'Stuck between two'],
  ['guess', 'Guess', 'No real idea'],
]
/** Right, but not really known: it comes back in Revise today. */
export const isLucky = (level) => level === 'half' || level === 'guess'

export function SurePicker({ value, onPick }) {
  return (
    <div className="sure" role="group" aria-label="How sure are you?">
      <span className="sure__q">How sure are you?</span>
      <div className="sure__opts">
        {LEVELS.map(([id, name, hint]) => (
          <button key={id} type="button" title={hint} aria-pressed={value === id} onClick={() => onPick(value === id ? undefined : id)}>{name}</button>
        ))}
      </div>
    </div>
  )
}

// every test so far, in this browser: { ids: [attempts already counted], gs: { sure: [right, wrong], … }, csat: … }
const KEY = 'upscatlas.sure'
function addUp(paper, id, rows) {
  let all = {}
  try { all = JSON.parse(localStorage.getItem(KEY)) || {} } catch { /* none yet */ }
  if (!(all.ids || []).includes(id)) {
    const sums = { ...all[paper] }
    for (const r of rows) sums[r.id] = [(sums[r.id]?.[0] || 0) + r.right.length, (sums[r.id]?.[1] || 0) + r.wrong.length]
    all = { ...all, [paper]: sums, ids: [...(all.ids || []), id].slice(-300) }
    try { localStorage.setItem(KEY, JSON.stringify(all)) } catch { /* private mode: only this test is shown */ }
  }
  return all[paper] || {}
}

const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + (Number.isInteger(Math.abs(n)) ? Math.abs(n) : Math.abs(n).toFixed(2))

/** On the report card. Nothing is shown when no answer was marked. */
export function SureCard({ paper, attemptId, questions, answers, sure, marks, onReview }) {
  const rows = LEVELS.map(([id, name, hint]) => {
    const at = questions.map((q, i) => [q, i]).filter(([q]) => sure[q.id] === id && answers[q.id] && q.answer)
    const pick = (ok) => at.filter(([q]) => (answers[q.id] === q.answer) === ok).map(([, i]) => i)
    return { id, name, hint, right: pick(true), wrong: pick(false) }
  })
  const used = rows.some((r) => r.right.length + r.wrong.length)
  const [sums] = useState(() => (used ? addUp(paper, attemptId, rows) : {}))
  if (!used) return null

  const net = (right, wrong) => Math.round((right - wrong / 3) * marks * 100) / 100
  const trap = [...rows[0].wrong, ...rows[1].wrong].sort((a, b) => a - b)
  const lucky = [...rows[2].right, ...rows[3].right].sort((a, b) => a - b)
  const risky = rows.slice(2).reduce((s, r) => [s[0] + r.right.length, s[1] + r.wrong.length], [0, 0])
  const unmarked = questions.filter((q) => answers[q.id] && q.answer && !sure[q.id]).length
  const numbers = (list) => <span className="sure-card__nums">{list.map((i) => <button key={i} type="button" onClick={() => onReview(i)} aria-label={`Open question ${i + 1}`}>{i + 1}</button>)}</span>

  return (
    <section className="rc__card sure-card" aria-labelledby="rc-sure">
      <div className="rc__card-head">
        <h3 id="rc-sure">How sure were you?</h3>
        <p>What each kind of answer earned you{unmarked > 0 && `. ${unmarked} not marked`}.</p>
      </div>
      <ul className="sure-card__rows">
        {rows.map((r) => {
          const n = r.right.length + r.wrong.length, m = net(r.right.length, r.wrong.length)
          const [a, b] = sums[r.id] || [0, 0]
          return (
            <li key={r.id} className={n ? '' : 'is-none'}>
              <div><b>{r.name}</b><small>{r.hint}</small></div>
              <i aria-hidden="true"><em style={{ width: `${n ? (100 * r.right.length) / n : 0}%` }} /></i>
              <div className="sure-card__n">{n ? <><b>{r.right.length} of {n} right</b>{a + b > n && <small>All tests: {a} of {a + b}</small>}</> : <small>None</small>}</div>
              <div className={`sure-card__m${m < 0 ? ' is-neg' : ''}`}>{n ? signed(m) : '—'}</div>
            </li>
          )
        })}
      </ul>
      {trap.length > 0 && (
        <div className="sure-card__note is-wrong"><p><b>You were sure or almost sure, but wrong.</b> Revise these first: you could repeat the same mistake in the exam.</p>{numbers(trap)}</div>
      )}
      {lucky.length > 0 && (
        <div className="sure-card__note"><p><b>Right, but you were not sure.</b> These will come back in Revise today.</p>{numbers(lucky)}</div>
      )}
      {risky[0] + risky[1] > 0 && (
        <p className="sure-card__foot">Your 50-50s and guesses together: <b>{signed(net(...risky))} marks</b>. Taking a risk gains marks only when more than 1 in 4 are right.</p>
      )}
    </section>
  )
}
