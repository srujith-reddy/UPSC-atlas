import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { questionPath } from './pyqLinks.js'

// Shared by “Polity: how it works” and “Science: how it works”. An item has id, name, group and check: [[statement, true or false, why]].
// The ec- and po- classes are in economy.css and polity.css.

export function Pyqs({ ids }) {
  if (!ids.length) return null
  return (
    <p className="ec-pyq"><span>Asked in</span>
      {ids.map((id) => <Link key={id} to={questionPath(id)}>UPSC {id.slice(0, 4)}, Q{Number(id.slice(-3))}</Link>)}
    </p>
  )
}

export function TrueFalse({ onPick }) {
  return (
    <div className="ec-guess po-tf" role="group" aria-label="True or false?">
      {[true, false].map((v) => <button key={String(v)} type="button" onClick={() => onPick(v)}>{v ? 'True' : 'False'}</button>)}
    </div>
  )
}

const Verdict = ({ pick, line: [, answer, why] }) => (
  <p><b className={pick === answer ? 'is-right' : 'is-wrong'}>{pick === answer ? 'Right.' : 'Not right.'} It is {answer ? 'true' : 'false'}.</b> {why}</p>
)

export function Topics({ groups, items, now, best, onPick }) {
  return groups.map(([id, label]) => (
    <div key={id} className="ec-group">
      <h3>{label}</h3>
      {items.filter((x) => x.group === id).map((x) => (
        <button key={x.id} type="button" aria-current={x.id === now ? 'true' : undefined} onClick={() => onPick(x.id)}>
          <span>{x.name}</span>
          {best[x.id] != null && <small className={best[x.id] === x.check.length ? 'is-right' : ''} aria-label={`Best score ${best[x.id]} of ${x.check.length}`}>{best[x.id]}/{x.check.length}</small>}
        </button>
      ))}
    </div>
  ))
}

export function Check({ p, onScore }) {
  const [picks, setPicks] = useState({})
  const n = p.check.length
  const pick = (i, v) => {
    const next = { ...picks, [i]: v }
    setPicks(next)
    if (Object.keys(next).length === n) onScore(p.check.filter((c, k) => c[1] === next[k]).length)
  }
  const done = Object.keys(picks).length === n
  return (
    <section className="po-check">
      <h3>Check yourself</h3>
      <ol>
        {p.check.map((line, i) => (
          <li key={line[0]} aria-live="polite">
            <strong>{line[0]}</strong>
            {picks[i] == null ? <TrueFalse onPick={(v) => pick(i, v)} /> : <Verdict pick={picks[i]} line={line} />}
          </li>
        ))}
      </ol>
      {done && <p className="ec-score"><b>{p.check.filter((c, k) => c[1] === picks[k]).length} of {n} right.</b><button type="button" className="ec-link" onClick={() => setPicks({})}>Try again</button></p>}
    </section>
  )
}

const ROUND = 10
// ten statements, each from a different item
const newRound = (items) => items.map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).slice(0, ROUND)
  .map(([, p]) => ({ p, line: p.check[Math.floor(Math.random() * p.check.length)] }))

export function Test({ items, onOpen, word }) {
  const [round, setRound] = useState(() => newRound(items))
  const [picks, setPicks] = useState([])
  const [at, setAt] = useState(0)
  const go = useRef(null)
  const answered = picks.length > at
  useEffect(() => { if (answered) go.current?.focus({ preventScroll: true }) }, [answered])
  const ok = (i) => picks[i] === round[i].line[1]
  const missed = useMemo(() => round.filter((x, i) => i < picks.length && picks[i] !== x.line[1]), [round, picks])
  const bar = <div className="ec-bar" aria-hidden>{round.map((_, i) => <i key={i} className={i < picks.length ? (ok(i) ? 'is-ok' : 'is-no') : i === at ? 'is-now' : ''} />)}</div>
  if (at === ROUND) {
    return (
      <div className="ec-test">
        {bar}
        <h2>{ROUND - missed.length} of {ROUND}</h2>
        <p>{missed.length ? `Look at these again. Each one opens its full ${word}.` : 'All right. You know how it works.'}</p>
        {missed.map(({ p, line }) => (
          <button key={p.id} type="button" className="ec-miss" onClick={() => onOpen(p.id)}><span><small>{p.name}</small>{line[0]}</span><em>Open →</em></button>
        ))}
        <button type="button" className="ec-next" onClick={() => { setRound(newRound(items)); setPicks([]); setAt(0) }}>Ten new statements</button>
      </div>
    )
  }
  const { p, line } = round[at]
  return (
    <div className="ec-test">
      {bar}
      <small>Statement {at + 1} of {ROUND} · {p.name}</small>
      <h2>True or false?</h2>
      <div key={at} className="ec-ask" aria-live="polite">
        <strong>{line[0]}</strong>
        {answered ? <Verdict pick={picks[at]} line={line} /> : <TrueFalse onPick={(x) => setPicks([...picks, x])} />}
      </div>
      {answered && (
        <div className="ec-test__go">
          <button ref={go} type="button" className="ec-next" onClick={() => setAt(at + 1)}>{at + 1 === ROUND ? 'See the score' : 'Next statement'}</button>
          <button type="button" className="ec-link" onClick={() => onOpen(p.id)}>See the whole {word}</button>
        </div>
      )}
    </div>
  )
}
