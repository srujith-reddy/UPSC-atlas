import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { POLITY_MODULES, CONSTITUTION_PDF } from '../data/polity-bank.js'
import { shuffle } from '../shuffle.js'
import { Chips, CountField, Report, TIME_CHOICES, TimerBar, getBest, useAnswerKeys, useCountdown, useStored } from './kit.jsx'

const STYLES = [['mixed', 'Mixed'], ['forward', 'Find the Article'], ['reverse', 'Find the provision']]
const LETTERS = 'ABCD'

const answerText = (module, a) => (module.label ? `${module.label} ${a}` : a)

// The three items nearest to this one in its chapter (by position, so by Article number): the ones people mix up
// Items that share the answer (several changes made by one Amendment) are never offered as wrong options.
function lookAlikes(items, i) {
  const seen = new Set([items[i][0]])
  const near = items.map((it, j) => [it, Math.abs(i - j) + Math.random() * 1.5])
    .sort((a, b) => a[1] - b[1]).map(([it]) => it)
    .filter((it) => !seen.has(it[0]) && seen.add(it[0])).slice(0, 5)
  return shuffle(near).slice(0, 3)
}

function buildRound(module, chapters, { count, style }) {
  const qs = []
  for (const ch of chapters) {
    ch.items.forEach((item, i) => {
      const [answer, provision, meta] = item
      const reverse = !module.oneWay && (style === 'reverse' || (style === 'mixed' && Math.random() < 0.5))
      const others = lookAlikes(ch.items, i)
      const opts = shuffle([item, ...others])
      qs.push({
        id: `${ch.id}:${answer}:${i}`, chapter: ch.name, answer, provision, meta, reverse,
        prompt: reverse ? module.reverse(answer) : module.ask,
        statement: reverse ? answerText(module, answer) : provision,
        options: opts.map(([a, p]) => (reverse ? p : answerText(module, a))),
        correctIndex: opts.indexOf(item),
      })
    })
  }
  const all = shuffle(qs)
  return count ? all.slice(0, count) : all
}

export default function PolityPractice() {
  const [moduleId, setModuleId] = useStored('upscatlas.polity.module', 'articles')
  const [seconds, setSeconds] = useStored('upscatlas.polity.time', 20)
  const [count, setCount] = useStored('upscatlas.polity.count', 10)
  const [style, setStyle] = useStored('upscatlas.polity.style', 'mixed')
  const module = POLITY_MODULES.find((m) => m.id === moduleId) || POLITY_MODULES[0]
  const [run, setRun] = useState(null)   // { set, questions, index, score, streak, log, picked }

  function start(chapters, questions) {
    const set = { chapters, key: `polity:${module.id}:${chapters.length > 1 ? 'all' : chapters[0].id}` }
    setRun({ set, questions: questions || buildRound(module, chapters, { count, style }), index: 0, score: 0, streak: 0, log: [], picked: null, t0: performance.now() })
    window.scrollTo({ top: 0 })
  }

  return (
    <div className={`page px px--polity${run ? ' is-playing' : ''}`}>
      <header className="px-head">
        <p className="eyebrow"><Link to="/essentials/practice">Practice</Link>{run && <> · Polity Recall</>}</p>
        {!run && <h1 className="display">Polity Recall</h1>}
        {!run && <p className="lede">Every Article, all 106 Amendments, the Parts, the Schedules and the Preamble. Catch the right
          bubble before it lands; the wrong ones are the neighbouring provisions people actually confuse.</p>}
      </header>

      {!run && (
        <>
          <div className="px-modules" role="tablist" aria-label="Topics">
            {POLITY_MODULES.map((m) => (
              <button key={m.id} type="button" role="tab" aria-selected={m.id === module.id}
                className={m.id === module.id ? 'is-on' : ''} onClick={() => setModuleId(m.id)}>
                <strong>{m.name}</strong><span>{m.chapters.reduce((n, c) => n + c.items.length * (m.oneWay ? 1 : 2), 0)} questions</span>
              </button>
            ))}
          </div>

          <div className="px-settings">
            <Chips label="Time per question" value={seconds} options={TIME_CHOICES} onChange={setSeconds} />
            <CountField value={count} onChange={setCount} />
            {!module.oneWay && <Chips label="Ask" value={style} options={STYLES} onChange={setStyle} />}
          </div>

          <p className="px-blurb">{module.blurb} <span>{seconds ? `Bubbles land in ${seconds} s and the next question follows · ` : 'Untimed: Check, then Next · '}+10 correct{seconds ? ', up to +5 for speed' : ''} · −3 wrong{seconds ? ' or missed' : ''}</span></p>

          <div className="px-sets">
            {module.chapters.length > 1 && (
              <SetCard title={`All ${module.name}`} sub={`${module.chapters.length} chapters mixed`} id={`polity:${module.id}:all`}
                n={module.chapters.reduce((a, c) => a + c.items.length, 0)} featured onClick={() => start(module.chapters)} />
            )}
            {module.chapters.map((ch) => (
              <SetCard key={ch.id} title={ch.name} sub={ch.range} n={ch.items.length} id={`polity:${module.id}:${ch.id}`}
                onClick={() => start([ch])} />
            ))}
          </div>
        </>
      )}

      {run && run.index < run.questions.length && (
        <Round key={run.index} run={run} setRun={setRun} module={module} seconds={seconds} />
      )}

      {run && run.index >= run.questions.length && (
        <Report title={`Polity Recall · ${run.set.chapters.length > 1 ? `All ${module.name}` : run.set.chapters[0].name}`}
          log={run.log} score={run.score} bestKey={run.set.key}
          onAgain={() => start(run.set.chapters)}
          onRetryWrong={() => start(run.set.chapters, shuffle(run.log.filter((r) => !r.correct).map((r) => r.question)))}
          onSetup={() => setRun(null)} />
      )}
    </div>
  )
}

function SetCard({ title, sub, n, id, onClick, featured }) {
  const best = useMemo(() => getBest(id), [id])
  return (
    <button type="button" className={`px-set${featured ? ' px-set--all' : ''}`} onClick={onClick}>
      <span className="px-set__title">{title}</span>
      <span className="px-set__sub">{sub} · {n} items</span>
      <span className="px-set__foot">
        {best != null ? <span className="px-set__best">Best {best}%</span> : <span className="px-set__new">Not played yet</span>}
        <span className="px-set__go" aria-hidden>Start →</span>
      </span>
    </button>
  )
}

const LANES = ['#34d399', '#38bdf8', '#a78bfa', '#fbbf24']
const REVEAL_MS = 1500   // timed rounds: how long the answer shows before the next question

// Answers fall as bubbles towards the clue. Tap (or press A–D) to choose one; you can switch until they land.
// Timed: when they land the answer is revealed and the next question follows by itself.
// Untimed: the bubbles float in place; Check, then Next.
function Round({ run, setRun, module, seconds }) {
  const q = run.questions[run.index]
  const t0 = useRef(performance.now())
  const [choice, setChoice] = useState(null)
  const [pickedAt, setPickedAt] = useState(null)
  const [result, setResult] = useState(null)   // { pick, correct, points }
  const timed = seconds > 0
  const answered = result != null

  function grade(pick, at) {
    if (answered) return
    const ms = pick == null ? null : at - t0.current
    const correct = pick === q.correctIndex
    const bonus = correct && timed && ms != null ? Math.round(5 * Math.max(0, 1 - ms / (seconds * 1000))) : 0
    const points = pick == null ? (timed ? -3 : 0) : correct ? 10 + bonus : -3
    setResult({ pick, correct, points })
    const row = {
      question: q, q: q.reverse ? q.prompt : `${q.prompt} ${q.statement}`,
      given: pick == null ? null : q.options[pick], expected: q.options[q.correctIndex], correct, ms, points,
      note: pick == null && timed ? 'Out of time' : '',
    }
    setRun((r) => ({ ...r, score: r.score + points, streak: correct ? r.streak + 1 : 0, log: [...r.log, row] }))
  }
  const next = () => setRun((r) => ({ ...r, index: r.index + 1 }))
  const left = useCountdown(seconds, run.index, !answered, () => grade(choice, pickedAt))
  useEffect(() => {
    if (!timed || !answered) return
    const t = setTimeout(next, REVEAL_MS)
    return () => clearTimeout(t)
  }, [timed, answered]) // eslint-disable-line react-hooks/exhaustive-deps
  const choose = (i) => { if (!answered) { setChoice(i); setPickedAt(performance.now()) } }
  useAnswerKeys(q.options.length, choose, answered ? next : timed ? () => { grade(choice, pickedAt); next() } : choice != null ? () => grade(choice, pickedAt) : null, true)

  const last = run.index === run.questions.length - 1
  const long = q.reverse
  const verdict = !answered ? null : result.correct ? 'right' : result.pick == null ? 'late' : 'wrong'
  return (
    <section className="pb" aria-label="Question">
      <div className="pb-hud">
        <span className="pb-hud__q">Q <strong>{run.index + 1}</strong>/{run.questions.length}</span>
        <span>Score <strong>{run.score}</strong></span>
        <span className={run.streak >= 3 ? 'is-hot' : ''}>Streak <strong>{run.streak}</strong>{run.streak >= 3 && ' 🔥'}</span>
        <button type="button" className="px-end" onClick={() => setRun((r) => ({ ...r, index: r.questions.length }))} title="End this round and see the report">
          <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden><rect x="3" y="3" width="10" height="10" rx="2" fill="currentColor" /></svg> End
        </button>
      </div>
      {timed && <TimerBar timeLeft={answered ? 0 : left} seconds={seconds} />}

      <div className="pb-stage">
        <div className={`pb-ground${verdict ? ` is-${verdict}` : ''}`}>
          <p className="px-card__kicker">{q.chapter}</p>
          <h2 className="pb-prompt">{q.prompt}</h2>
          <blockquote className={`pb-clue${module.quote ? ' is-quote' : ''}${q.reverse ? ' is-big' : ''}`}>{q.statement}</blockquote>
          {answered && (
            <div className="pb-verdict" role="status">
              <strong>{verdict === 'right' ? `Correct · +${result.points}` : verdict === 'late' ? (timed ? 'Out of time · −3' : 'No answer') : 'Not quite · −3'}</strong>
              <p><b>{answerText(module, q.answer)}</b>: {module.quote ? q.meta?.title : q.provision}
                {q.meta?.page && <> · <a className="link" href={`${CONSTITUTION_PDF}#page=${q.meta.page}`} target="_blank" rel="noreferrer">Official text</a></>}
              </p>
            </div>
          )}
          {!timed && (
            <div className="pb-actions">
              {!answered
                ? <button type="button" className="btn btn--primary" disabled={choice == null} onClick={() => grade(choice, pickedAt)}>Check</button>
                : <button type="button" className="btn btn--primary" onClick={next} autoFocus>{last ? 'See report' : 'Next'} <kbd>↵</kbd></button>}
            </div>
          )}
          {timed && (
            <div className="pb-actions">
              {/* timed: Next locks in the current choice (or skips) and moves straight on */}
              <button type="button" className="btn btn--primary" onClick={() => { if (!answered) grade(choice, pickedAt); next() }}>
                {last ? 'See report' : 'Next'} <kbd>↵</kbd>
              </button>
            </div>
          )}
          {timed && !answered && <p className="px-hint">{choice == null ? 'Tap a bubble, or press A–D, before they land.' : 'Answer chosen. You can switch until the bubbles land.'}</p>}
        </div>
        <div className={`pb-sky${long ? ' is-long' : ''}${timed ? ' is-falling' : ' is-floating'}${answered ? ' is-done' : ''}`}
          style={{ '--fall': `${seconds}s` }} role="group" aria-label="Answer bubbles">
          {q.options.map((o, i) => {
            const state = !answered ? (choice === i ? ' is-picked' : '') : i === q.correctIndex ? ' is-right' : i === result.pick ? ' is-wrong' : ' is-dim'
            const [tag, main] = !long && module.label && o.startsWith(`${module.label} `) ? [module.label, o.slice(module.label.length + 1)] : [null, o]
            return (
              <div key={i} className="pb-lane" style={{ '--c': LANES[i] }}>
                <div className="pb-drop">
                  <button type="button" className={`pb-bubble${state}`} onClick={() => choose(i)} disabled={answered} aria-pressed={choice === i} title={long ? o : undefined}>
                    <kbd>{LETTERS[i]}</kbd>
                    {tag && <small>{tag}</small>}
                    <span>{main}</span>
                  </button>
                </div>
              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}
