import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { POLITY_MODULES, CONSTITUTION_PDF } from '../data/polity-bank.js'
import { shuffle } from '../shuffle.js'
import { Chips, COUNT_CHOICES, Hud, Results, TIME_CHOICES, getBest, useAnswerKeys, useCountdown, useStored } from './kit.jsx'

const STYLES = [['mixed', 'Mixed'], ['forward', 'Find the Article'], ['reverse', 'Find the provision']]
const LETTERS = 'ABCD'

const answerText = (module, a) => (module.label ? `${module.label} ${a}` : a)

// The three items nearest to this one in its chapter (by position, so by Article number): the ones people mix up
function lookAlikes(items, i) {
  const near = items.map((it, j) => [it, Math.abs(i - j) + Math.random() * 1.5]).filter(([, d], j) => j !== i)
    .sort((a, b) => a[1] - b[1]).slice(0, 5).map(([it]) => it)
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
        id: `${ch.id}:${answer}`, chapter: ch.name, answer, provision, meta, reverse,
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
        <p className="eyebrow"><Link to="/essentials/practice">Practice</Link></p>
        <h1 className="display">Polity Recall</h1>
        {!run && <p className="lede">Articles, Amendments, Parts and Schedules of the Constitution. Wrong options are the
          neighbouring provisions people actually confuse.</p>}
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
            <Chips label="Questions" value={count} options={COUNT_CHOICES} onChange={setCount} />
            {!module.oneWay && <Chips label="Ask" value={style} options={STYLES} onChange={setStyle} />}
          </div>

          <p className="px-blurb">{module.blurb} <span>+10 correct{seconds ? ', up to +5 for speed' : ''} · −3 wrong{seconds ? ' or out of time' : ''}</span></p>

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

      {run && run.index >= run.questions.length && (<>
        <h2 className="px-done-title">Round complete · {run.set.chapters.length > 1 ? `All ${module.name}` : run.set.chapters[0].name}</h2>
        <Results log={run.log} score={run.score} bestKey={run.set.key}
          onAgain={() => start(run.set.chapters)}
          onRetryWrong={() => start(run.set.chapters, shuffle(run.log.filter((r) => !r.correct).map((r) => r.q)))}
          onSetup={() => setRun(null)}
          renderRow={(r) => (
            <>
              <p className="px-review__q">{r.q.reverse ? <><b>{r.q.statement}</b> deals with</> : r.q.statement}</p>
              <p className="px-review__a">
                {r.correct ? 'You answered ' : r.pick == null ? 'Out of time. Answer: ' : <>You said <s>{r.q.options[r.pick]}</s>. Answer: </>}
                <b>{r.q.options[r.q.correctIndex]}</b>
              </p>
            </>
          )} />
      </>)}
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

function Round({ run, setRun, module, seconds }) {
  const q = run.questions[run.index]
  const answered = run.picked != null
  const t0 = useRef(performance.now())

  function pick(i) {
    if (answered) return
    const ms = performance.now() - t0.current
    const correct = i === q.correctIndex
    const bonus = correct && seconds ? Math.round(5 * Math.max(0, 1 - ms / (seconds * 1000))) : 0
    setRun((r) => ({
      ...r, picked: i, score: r.score + (correct ? 10 + bonus : -3), streak: correct ? r.streak + 1 : 0,
      log: [...r.log, { q, pick: i < 0 ? null : i, correct, ms }], bonus,
    }))
  }
  const next = () => setRun((r) => ({ ...r, index: r.index + 1, picked: null, bonus: 0 }))
  const left = useCountdown(seconds, run.index, !answered, () => pick(-1))
  useAnswerKeys(q.options.length, pick, answered ? next : null, true)

  const last = run.index === run.questions.length - 1
  const result = !answered ? null : run.picked === q.correctIndex ? 'right' : run.picked < 0 ? 'late' : 'wrong'
  return (
    <section className="px-stage" aria-label="Question">
      <Hud index={run.index} total={run.questions.length} score={run.score} streak={run.streak}
        timeLeft={left} seconds={seconds} onQuit={() => setRun((r) => ({ ...r, index: r.questions.length }))} />
      <div className="px-card">
        <p className="px-card__kicker">{q.chapter}</p>
        <h2 className="px-card__prompt">{q.prompt}</h2>
        <blockquote className={`px-card__statement${module.quote ? ' is-quote' : ''}${q.reverse ? ' is-big' : ''}`}>{q.statement}</blockquote>
        <div className={`px-options${q.reverse ? ' is-long' : ''}`}>
          {q.options.map((o, i) => {
            const state = !answered ? '' : i === q.correctIndex ? ' is-right' : i === run.picked ? ' is-wrong' : ' is-dim'
            return (
              <button key={i} type="button" className={`px-option${state}`} onClick={() => pick(i)} disabled={answered}>
                <kbd>{LETTERS[i]}</kbd><span>{o}</span>
              </button>
            )
          })}
        </div>
        {answered && (
          <div className={`px-feedback is-${result}`} role="status">
            <div>
              <strong>{result === 'right' ? `Correct · +${10 + (run.bonus || 0)}` : result === 'late' ? 'Out of time · −3' : 'Not quite · −3'}</strong>
              <p><b>{answerText(module, q.answer)}</b> — {module.quote ? q.meta?.title : q.provision}
                {q.meta?.page && <> · <a className="link" href={`${CONSTITUTION_PDF}#page=${q.meta.page}`} target="_blank" rel="noreferrer">Official text</a></>}
              </p>
            </div>
            <button type="button" className="btn btn--primary" onClick={next} autoFocus>
              {last ? 'See results' : 'Next'} <kbd>↵</kbd>
            </button>
          </div>
        )}
      </div>
      {!answered && <p className="px-hint">Press <kbd>A</kbd>–<kbd>D</kbd> or <kbd>1</kbd>–<kbd>4</kbd> to answer</p>}
    </section>
  )
}
