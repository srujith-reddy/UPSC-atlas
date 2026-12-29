import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useHistoryView } from '../useRouteScroll.js'

// A short quiz shared by the history timelines. Each page makes its own questions (makeRound) and frames the
// panel its own way (frame); the screens, scoring and navigation are here.
//
// question: { prompt: [[text, bold?], ...], opts: [{ v, label }], ans: v, why: [{ when, title, text, color, go }] }
// `go` is whatever the page needs to open that item ("Open this event →" calls onOpen(go)).
//
// The progress (questions, answers, place) lives for the visit, so it survives opening an event and coming back
// (with Back or the quiz button). Whether the panel is open belongs to the history entry, so Back finds it open.

const progress = new Map()
const listeners = new Set()
const setProgress = (key, next) => {
  progress.set(key, typeof next === 'function' ? next(progress.get(key) || null) : next)
  for (const fn of listeners) fn()
}
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }

export function useQuiz(key) {
  const state = useSyncExternalStore(subscribe, () => progress.get(key) || null, () => null)
  const [open, setOpen] = useHistoryView(`${key}-open`, false, true)
  return { state, set: (next) => setProgress(key, next), open, setOpen, inRound: Boolean(state?.qs?.length && !state.done) }
}

export function QuizButton({ quiz, onClick, t = same }) {
  return (
    <button className={`mh-quiz-btn${quiz.open ? ' is-on' : ''}`} onClick={onClick} aria-expanded={quiz.open} title={t('Test yourself on the timeline')}
      aria-label={t(quiz.inRound ? 'Resume quiz' : 'Quiz')}>
      <span aria-hidden>?</span><em className="mh-quiz-btn__t">{t(quiz.inRound ? 'Resume quiz' : 'Quiz')}</em>
    </button>
  )
}

// the page can pass t(text, values) to show these screens in another language
const same = (s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m) : s)

const Prompt = ({ parts }) => parts.map(([t, b], k) => (b ? <b key={k}>{t}</b> : <span key={k}>{t}</span>))

export default function Quiz({ quiz, size = 10, intro, scopes, scopeLabel = 'Period', note, makeRound, onOpen, frame, t = same }) {
  const st = quiz.state || {}
  const qs = st.qs || []
  const i = Math.min(st.i || 0, Math.max(0, qs.length - 1))
  const picks = st.picks || {}
  const update = (patch) => quiz.set((v) => ({ ...(v || {}), ...(typeof patch === 'function' ? patch(v || {}) : patch) }))
  const [scope, setScope] = useState(st.scope ?? '')
  const start = () => quiz.set({ scope, qs: makeRound(scope), tried: true, i: 0, picks: {}, done: false })
  const restart = () => quiz.set({ scope: st.scope })
  const score = qs.filter((q, k) => picks[k] === q.ans).length
  const answered = Object.keys(picks).length
  const body = useRef(null)
  useEffect(() => { body.current?.scrollTo(0, 0) }, [i, st.done, st.qs])

  const tag = !qs.length ? t('Quiz') : st.done ? t('Quiz · {a} of {b}', { a: score, b: qs.length }) : t('Quiz · question {a} of {b}', { a: i + 1, b: qs.length })
  const label = (q, v) => q.opts.find((o) => o.v === v)?.label

  let content
  if (!qs.length) {
    content = (
      <div className="mh-quiz__start">
        <h2>{t('Test yourself')}</h2>
        <p>{intro}</p>
        {scopes?.length > 0 && (
          <label className="mh-form__f">
            <span>{scopeLabel}</span>
            <select value={scope} onChange={(e) => setScope(e.target.value)}>
              {scopes.map((s) => <option key={s.v} value={s.v}>{s.label}</option>)}
            </select>
          </label>
        )}
        {note && <p className="mh-quiz__note">{note}</p>}
        {st.tried && <p className="mh-form__err">{t('Not enough to ask about there. Pick another {scope} or show more topics.', { scope: scopeLabel.toLowerCase() })}</p>}
        <div className="mh-form__acts"><button className="btn btn--primary" onClick={start}>{t('Start {n} questions', { n: size })}</button></div>
      </div>
    )
  } else if (st.done) {
    content = (
      <div className="mh-quiz__end">
        <p className="mh-quiz__score"><b>{score}</b> {t('of {n} right', { n: qs.length })}</p>
        <ol className="mh-quiz__review">
          {qs.map((q, k) => (
            <li key={k} className={picks[k] === q.ans ? 'is-right' : 'is-wrong'}>
              <button onClick={() => update({ done: false, i: k })}>
                <span aria-hidden>{picks[k] === q.ans ? '✓' : '✗'}</span><span><Prompt parts={q.prompt} /></span>
              </button>
            </li>
          ))}
        </ol>
        <div className="mh-form__acts">
          <button className="btn btn--primary" onClick={start}>{t('New round')}</button>
          <button className="btn" onClick={restart}>{t('Change {scope}', { scope: scopeLabel.toLowerCase() })}</button>
        </div>
      </div>
    )
  } else {
    const q = qs[i]
    const pick = picks[i]
    const done = pick !== undefined
    content = (
      <div className="mh-quiz__q">
        <div className="mh-quiz__top">
          <div className="mh-quiz__bar"><i style={{ width: `${(answered / qs.length) * 100}%` }} /></div>
          <button onClick={restart}>{t('Start over')}</button>
        </div>
        <p className="mh-quiz__prompt"><Prompt parts={q.prompt} /></p>
        <div className={`mh-quiz__opts${q.short ? ' is-years' : ''}`}>
          {q.opts.map((o) => (
            <button key={o.v} disabled={done} onClick={() => update((v) => ({ picks: { ...(v.picks || {}), [i]: o.v } }))}
              className={done ? (o.v === q.ans ? 'is-right' : o.v === pick ? 'is-wrong' : 'is-off') : ''}>
              {o.label}
            </button>
          ))}
        </div>
        {done && (<>
          <p className={`mh-quiz__verdict ${pick === q.ans ? 'is-right' : 'is-wrong'}`}>{pick === q.ans ? t('Right!') : <>{t('Not quite. The answer is')} <b>{label(q, q.ans)}</b>{t('.')}</>}</p>
          <ul className="mh-quiz__why">
            {q.why.map((w, k) => (
              <li key={k} style={{ '--c': w.color }}>
                <span className="mh-quiz__y">{w.when}</span>
                <span><b>{w.title}</b>{w.text && <> · {w.text}</>}</span>
                {w.go != null && <button onClick={() => onOpen(w.go)}>{w.open || t('Open this event')} →</button>}
              </li>
            ))}
          </ul>
        </>)}
      </div>
    )
  }

  const nav = qs.length > 0 && !st.done && (
    <div className="mh-detail__nav">
      <button disabled={i === 0} onClick={() => update({ i: i - 1 })}>← {t('Previous')}</button>
      <span>{t('Score')}<b>{t('{a} of {b}', { a: score, b: answered })}</b></span>
      {i < qs.length - 1
        ? <button onClick={() => update({ i: i + 1 })}>{t('Next')} →</button>
        : <button disabled={answered < qs.length} onClick={() => update({ done: true })} title={answered < qs.length ? t('Answer every question first') : ''}>{t('See score')}</button>}
    </div>
  )
  return frame({ tag, body: <div className="mh-detail__body" ref={body}>{content}</div>, nav })
}

// helpers for the pages' question makers
export const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
export const pickOne = (a) => a[Math.floor(Math.random() * a.length)]
export const firstSentence = (t) => { const m = (t || '').match(/^.*?[.!?](\s|$)/); return m ? m[0].trim() : t }
