import { useEffect, useRef, useState } from 'react'
import { recordRound } from '../progress.js'

// Shared pieces of the Practice games: option chips, the score bar, the answer timer and the results screen.

export const TIME_CHOICES = [[0, 'Off'], [10, '10 s'], [20, '20 s'], [30, '30 s'], [45, '45 s']]
export const COUNT_CHOICES = [[5, '5'], [10, '10'], [20, '20'], [0, 'All']]
export const MAX_COUNT = 500

// Questions per set: the presets, or any number typed into the box (0 = all)
export function CountField({ value, onChange, disabled }) {
  const preset = COUNT_CHOICES.some(([v]) => v === value)
  const [text, setText] = useState(preset ? '' : String(value))
  const commit = (raw) => {
    const n = Math.round(Number(raw))
    if (Number.isFinite(n) && n >= 1) onChange(Math.min(n, MAX_COUNT))
  }
  return (
    <div className="px-field">
      <span className="px-field__label" id="px-count-label">Questions</span>
      <div className="px-chips" role="radiogroup" aria-labelledby="px-count-label">
        {COUNT_CHOICES.map(([v, label]) => (
          <button key={v} type="button" role="radio" aria-checked={value === v} disabled={disabled}
            className={value === v ? 'is-on' : ''} onClick={() => { setText(''); onChange(v) }}>{label}</button>
        ))}
        <label className={`px-chips__custom${preset ? '' : ' is-on'}`}>
          <input type="number" aria-label="Custom number of questions" inputMode="numeric" min="1" max={MAX_COUNT} placeholder="Custom" value={text} disabled={disabled}
            onChange={(e) => { setText(e.target.value); commit(e.target.value) }} />
        </label>
      </div>
    </div>
  )
}

export function Chips({ label, value, options, onChange, disabled }) {
  return (
    <div className="px-field">
      <span className="px-field__label">{label}</span>
      <div className="px-chips" role="radiogroup" aria-label={label}>
        {options.map(([v, text, hint]) => (
          <button key={String(v)} type="button" role="radio" aria-checked={value === v} disabled={disabled}
            className={value === v ? 'is-on' : ''} onClick={() => onChange(v)} title={hint}>{text}</button>
        ))}
      </div>
    </div>
  )
}

// Remembered settings and best scores (per browser)
export function useStored(key, initial) {
  const [v, setV] = useState(() => {
    try { const s = JSON.parse(localStorage.getItem(key)); return s ?? initial } catch { return initial }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* private mode */ } }, [key, v])
  return [v, setV]
}
const BEST = 'upscatlas.practice.best'
export function getBest(id) {
  try { return JSON.parse(localStorage.getItem(BEST))?.[id] ?? null } catch { return null }
}
export function saveBest(id, pct) {
  try {
    const all = JSON.parse(localStorage.getItem(BEST)) || {}
    if (all[id] == null || pct > all[id]) { all[id] = pct; localStorage.setItem(BEST, JSON.stringify(all)); return true }
  } catch { /* private mode */ }
  return false
}

// Counts down `seconds` for each new `roundKey`; calls onExpire once. Returns the fraction left (1 → 0).
export function useCountdown(seconds, roundKey, running, onExpire) {
  const [left, setLeft] = useState(1)
  const expire = useRef(onExpire)
  expire.current = onExpire
  const startedAt = useRef({ key: null, t: 0 })
  useEffect(() => {
    if (startedAt.current.key !== roundKey) { startedAt.current = { key: roundKey, t: performance.now() }; setLeft(1) }
    if (!seconds || !running) return
    const end = startedAt.current.t + seconds * 1000
    let raf
    const tick = () => {
      const f = Math.max(0, (end - performance.now()) / (seconds * 1000))
      setLeft(f)
      if (f <= 0) { expire.current(); return }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seconds, roundKey, running])
  return left
}

export function Hud({ index, total, score, streak, timeLeft, seconds, onQuit }) {
  const secs = Math.ceil(timeLeft * seconds)
  return (
    <div className="px-hud">
      <div className="px-hud__row">
        <span className="px-hud__q">Question <strong>{index + 1}</strong> / {total}</span>
        <span className="px-hud__stat" title="Score">Score <strong>{score}</strong></span>
        <span className={`px-hud__stat px-hud__streak${streak >= 3 ? ' is-hot' : ''}`} title="Correct answers in a row">
          Streak <strong>{streak}</strong>
        </span>
        {seconds > 0 && (
          <span className={`px-hud__clock${timeLeft < 0.25 ? ' is-low' : ''}`} aria-label={`${secs} seconds left`}>
            <svg viewBox="0 0 36 36" aria-hidden><circle cx="18" cy="18" r="15" pathLength="100" />
              <circle cx="18" cy="18" r="15" pathLength="100" style={{ strokeDashoffset: 100 - timeLeft * 100 }} /></svg>
            <b>{secs}</b>
          </span>
        )}
        {onQuit && <button type="button" className="px-hud__quit" onClick={onQuit} title="End this round and see the report">
          <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden><rect x="3" y="3" width="10" height="10" rx="2" fill="currentColor" /></svg>End</button>}
      </div>
      <div className="px-hud__bar" aria-hidden><i style={{ width: `${(index / total) * 100}%` }} /></div>
    </div>
  )
}

// End-of-round report: a summary, then every question with the answer given, the right answer, time and points.
// log rows: { q, given, expected, correct, ms, points, note? }
export function Report({ title, log, score, bestKey, onAgain, onRetryWrong, onSetup, onRow, activeRow }) {
  const right = log.filter((r) => r.correct).length
  const pct = log.length ? Math.round((right / log.length) * 100) : 0
  const bestStreak = log.reduce((acc, r) => { const s = r.correct ? acc.cur + 1 : 0; return { cur: s, max: Math.max(acc.max, s) } }, { cur: 0, max: 0 }).max
  const timed = log.filter((r) => r.ms != null)
  const avg = timed.length ? (timed.reduce((a, r) => a + r.ms, 0) / timed.length / 1000).toFixed(1) : null
  const [prevBest] = useState(() => (bestKey ? getBest(bestKey) : null))
  useEffect(() => { if (bestKey) saveBest(bestKey, pct) }, [bestKey, pct])
  useEffect(() => { recordRound(bestKey, right, log.length, score) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const newBest = Boolean(bestKey) && pct > 0 && (prevBest == null || pct > prevBest)
  const wrong = log.length - right
  const skipped = log.filter((r) => r.given == null).length
  return (
    <div className="px-results">
      <div className="px-results__top">
        {onSetup && (
          <button type="button" className="px-back" onClick={onSetup} title="Back to the game's settings">
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Back
          </button>
        )}
        {title && <p className="px-results__kicker">{title}</p>}
      </div>
      <div className="px-results__head">
        <div className="px-results__ring" style={{ '--pct': pct }}>
          <svg viewBox="0 0 36 36" aria-hidden><circle cx="18" cy="18" r="15.5" pathLength="100" />
            <circle cx="18" cy="18" r="15.5" pathLength="100" style={{ strokeDashoffset: 100 - pct }} /></svg>
          <span><strong>{pct}%</strong><small>accuracy</small></span>
        </div>
        <dl className="px-results__stats">
          <div><dt>Score</dt><dd>{score}</dd></div>
          <div><dt>Correct</dt><dd>{right} / {log.length}</dd></div>
          <div><dt>Unanswered</dt><dd>{skipped}</dd></div>
          <div><dt>Best streak</dt><dd>{bestStreak}</dd></div>
          {avg && <div><dt>Avg. time</dt><dd>{avg} s</dd></div>}
        </dl>
      </div>
      {newBest && log.length > 0 && <p className="px-results__best">New personal best for this set.</p>}
      <div className="px-results__actions">
        {wrong > 0 && onRetryWrong && <button type="button" className="btn btn--primary" onClick={onRetryWrong}>Retry {wrong} mistake{wrong > 1 ? 's' : ''}</button>}
        <button type="button" className={`btn${wrong > 0 && onRetryWrong ? '' : ' btn--primary'}`} onClick={onAgain}>Play again</button>
        <button type="button" className="btn" onClick={onSetup}>Change set</button>
      </div>
      <h3 className="px-results__title">Question-wise report{onRow && <small> · select a row to see it on the map</small>}</h3>
      <div className="px-qreport" role="table" aria-label="Question-wise report">
        <div className="px-qreport__row px-qreport__row--head" role="row">
          <span role="columnheader">#</span><span role="columnheader">Question</span><span role="columnheader">Your answer</span>
          <span role="columnheader">Correct answer</span><span role="columnheader">Time</span><span role="columnheader">Points</span>
        </div>
        {log.map((r, i) => {
          const Row = onRow ? 'button' : 'div'
          return (
            <Row key={i} type={onRow ? 'button' : undefined} role="row" onClick={onRow ? () => onRow(i) : undefined}
              className={`px-qreport__row ${r.correct ? 'is-right' : r.given == null ? 'is-skip' : 'is-wrong'}${activeRow === i ? ' is-active' : ''}`}>
              <span role="cell" className="px-qreport__n">
                <i aria-label={r.correct ? 'Correct' : r.given == null ? 'Not answered' : 'Wrong'}>{r.correct ? '✓' : r.given == null ? '–' : '✕'}</i>{i + 1}
              </span>
              <span role="cell" className="px-qreport__q">{r.q}</span>
              <span role="cell" className="px-qreport__given" data-label="You">{r.given ?? 'Not answered'}{r.note && <small>{r.note}</small>}</span>
              <span role="cell" className="px-qreport__exp" data-label="Answer">{r.expected}</span>
              <span role="cell" className="px-qreport__t" data-label="Time">{r.ms != null ? `${(r.ms / 1000).toFixed(1)} s` : '–'}</span>
              <span role="cell" className={`px-qreport__p${r.points > 0 ? ' is-plus' : r.points < 0 ? ' is-minus' : ''}`} data-label="Points">{r.points > 0 ? `+${r.points}` : r.points}</span>
            </Row>
          )
        })}
      </div>
    </div>
  )
}

// A small timer shown above a question: seconds left and a bar that runs down.
export function TimerBar({ timeLeft, seconds }) {
  if (!seconds) return null
  const secs = Math.ceil(timeLeft * seconds)
  return (
    <div className={`px-timer${timeLeft < 0.25 ? ' is-low' : ''}`} role="timer" aria-label={`${secs} seconds left`}>
      <span className="px-timer__n">{secs}s</span>
      <span className="px-timer__bar" aria-hidden><i style={{ transform: `scaleX(${timeLeft})` }} /></span>
    </div>
  )
}

// 1–4 or A–D picks an option; Enter / → moves on
export function useAnswerKeys(count, onPick, onNext, active) {
  const ref = useRef({ onPick, onNext })
  ref.current = { onPick, onNext }
  useEffect(() => {
    if (!active) return
    const onKey = (e) => {
      if (e.target.closest('input, select, textarea') || e.ctrlKey || e.metaKey || e.altKey) return
      const k = e.key.toLowerCase()
      const n = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k)
      if (n >= 0 && n < count) { e.preventDefault(); ref.current.onPick(n) }
      else if (k === 'enter' || k === 'arrowright') { if (ref.current.onNext) { e.preventDefault(); ref.current.onNext() } }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [count, active])
}
