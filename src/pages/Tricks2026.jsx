import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Spinner from '../Spinner.jsx'
import './tricks.css'
import './tricks2026.css'

// The 2026 Prelims GS paper, solved with the elimination tricks only: every question, step by step.
// Data: public/data/pyq/tricks-2026.json, built by scripts/solve_2026.py.

const L = 'abcd'
const GROUP = { use: 'Use it', careful: 'Be careful', skip: 'Last resort', unclear: 'High risk' }
const TONE = { use: 'good', careful: 'warn', skip: 'weak', unclear: 'risk' }
const RES = {
  right: { label: 'Right', mark: '+2', tone: 'good' },
  wrong: { label: 'Wrong', mark: '−0.67', tone: 'bad' },
  skip: { label: 'Skipped', mark: '0', tone: 'skip' },
}
const FILTERS = [['all', 'All'], ['right', 'Right'], ['wrong', 'Wrong'], ['skip', 'Skipped']]
const num = (x) => (x > 0 ? `+${x}` : x < 0 ? `−${Math.abs(x)}` : '0')

export default function Tricks2026() {
  const [d, setD] = useState(null)
  const [error, setError] = useState(false)
  const [show, setShow] = useState('all')
  const [subject, setSubject] = useState('all')
  const [openQ, setOpenQ] = useState(null)
  useEffect(() => {
    fetch('/data/pyq/tricks-2026.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject())).then(setD).catch(() => setError(true))
  }, [])
  const list = useMemo(() => (d ? d.questions.filter((q) => (show === 'all' || q.result === show) && (subject === 'all' || q.subject === subject)) : []), [d, show, subject])
  if (error) return <div className="page"><p className="empty">Couldn’t load the 2026 walkthrough. Refresh to try again.</p></div>
  if (!d) return <div className="page"><Spinner label="Loading the 2026 paper…" /></div>
  const t = d.total
  const used = Object.entries(d.tricks).filter(([, x]) => x.used).sort((a, b) => b[1].used - a[1].used)
  const subjects = [...new Set(d.questions.map((q) => q.subject))].sort()
  return (
    <div className="page tk tk--lite t26">
      <section className="hero hero--sm">
        <p className="eyebrow"><Link to="/prelims">Prelims</Link> · <Link to="/prelims/tricks">Elimination tricks</Link> · 2026 paper</p>
        <h1 className="display">Can tricks alone solve the 2026 paper?</h1>
        <p className="lede">
          We went through every question of Prelims {d.year} GS Paper I using only the tricks on this site, with no subject knowledge at all.
          Each question is worked out step by step below, with the tricks we used and the answer key.
        </p>
        <div className="t26__score">
          <div className="t26__big"><b>{num(t.marks)}</b><span>marks out of 200</span></div>
          <div><b className="is-good">{t.right}</b><span>right (+2 each)</span></div>
          <div><b className="is-bad">{t.wrong}</b><span>wrong (−0.67 each)</span></div>
          <div><b>{t.skipped + d.dropped.length}</b><span>skipped or dropped</span></div>
        </div>
        <p className="tk__key">
          <b>The short answer: no.</b> Tricks alone scored <b>{num(t.marks)}</b>, far below recent general cut-offs (roughly 75 to 90 marks).
          They were right on {t.accuracy}% of the {t.attempted} questions they answered, better than the 25% of a blind guess,
          which would score about {num(d.blind)} on the same questions. Over {d.past.from}–{d.past.to} the same method averaged <b>{num(d.past.per_year)}</b> a year,
          so {d.year} was a harder year than usual for tricks. Use them on top of what you know, not instead of it.
        </p>
      </section>

      <section className="t26__sec">
        <h2 className="tk__h2">How each question was solved</h2>
        <ol className="t26__how">
          <li><b>Start every statement at {Math.round(d.p0)}%.</b> Before {d.year}, {Math.round(d.p0)}% of all statements were correct, so with no clue a statement leans true.</li>
          <li><b>Apply the tricks.</b> Each trick that fires moves that chance up or down by exactly how well it did on {d.past.from}–{d.past.to} answer keys. Only tricks marked “Use it” or “Be careful” on that data count. Others are shown in grey but ignored.</li>
          <li><b>Give each option a chance.</b> An option is only right if all of its claims are, so options that agree with the tricks rise to the top.</li>
          <li><b>Mark or skip.</b> Mark the top option if its chance is at least {d.bar}%, otherwise skip. That bar is the one that would have scored the most on {d.past.from}–{d.past.to}, chosen before looking at {d.year}.</li>
        </ol>
      </section>

      <section className="t26__sec">
        <h2 className="tk__h2">Where the marks came from</h2>
        <div className="t26__grid2">
          <div className="tk__table t26__tbl">
            <div className="t26__tr t26__tr--head"><span>Question type</span><span>Tried</span><span>Right</span><span>Marks</span></div>
            {d.by_format.map((f) => (
              <div key={f.format} className="t26__tr"><span>{f.label} <small>{f.questions} Qs</small></span><span>{f.attempted}</span><span>{f.right}</span><b className={f.marks > 0 ? 'is-good' : f.marks < 0 ? 'is-bad' : ''}>{num(f.marks)}</b></div>
            ))}
          </div>
          <div className="tk__table t26__tbl">
            <div className="t26__tr t26__tr--head"><span>Trick</span><span>Used</span><span>Right</span><span>Hit</span></div>
            {used.map(([id, x]) => (
              <div key={id} className="t26__tr"><span>{x.title} <i className={`tk__v tk__v--${TONE[x.group]}`}>{GROUP[x.group]}</i></span><span>{x.used}</span><span>{x.right}</span><span>{Math.round((100 * x.right) / x.used)}%</span></div>
            ))}
          </div>
        </div>
        <p className="tk__sub t26__note">A question can use more than one trick, so the trick rows add up to more than the questions answered. Most single-answer questions (no statements) have no trick that applies, so they were skipped.</p>
        <div className="tk__table t26__tbl t26__subj">
          <div className="t26__tr t26__tr--head"><span>Subject</span><span>Tried</span><span>Right</span><span>Marks</span></div>
          {d.by_subject.map((s) => (
            <div key={s.subject} className="t26__tr"><span>{s.subject} <small>{s.questions} Qs</small></span><span>{s.attempted}</span><span>{s.right}</span><b className={s.marks > 0 ? 'is-good' : s.marks < 0 ? 'is-bad' : ''}>{num(s.marks)}</b></div>
          ))}
        </div>
      </section>

      <section className="t26__sec" id="questions">
        <h2 className="tk__h2">All 100 questions, step by step</h2>
        <p className="tk__sub">Tap a question to see how the tricks worked it out, one step at a time.</p>
        <div className="tkl__tabs t26__filters" role="tablist" aria-label="Show">
          {FILTERS.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={show === id} className="tkl__tab" onClick={() => setShow(id)}>
              {label} <span>{id === 'all' ? d.questions.length : d.questions.filter((q) => q.result === id).length}</span>
            </button>
          ))}
          <select className="t26__select" value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Subject">
            <option value="all">All subjects</option>
            {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <ul className="t26__list">
          {list.map((q) => <QRow key={q.q} q={q} d={d} open={openQ === q.q} toggle={() => setOpenQ(openQ === q.q ? null : q.q)} />)}
          {list.length === 0 && <li className="empty">No questions here.</li>}
        </ul>
        {d.dropped.map((x) => (
          <p key={x.num} className="t26__dropped">Q{x.num} ({x.stem}) has no official answer: UPSC dropped it, so it isn’t scored here.</p>
        ))}
      </section>
    </div>
  )
}

function QRow({ q, d, open, toggle }) {
  const r = RES[q.result]
  return (
    <li className={`t26__q t26__q--${r.tone}${open ? ' is-open' : ''}`}>
      <button type="button" className="t26__qhead" onClick={toggle} aria-expanded={open}>
        <span className="t26__qnum">Q{q.num}</span>
        <span className="t26__qmain"><b>{q.stem}</b><small>{q.subject}</small></span>
        <span className={`t26__res t26__res--${r.tone}`}>{r.label} <em>{r.mark}</em></span>
      </button>
      {open && <Steps q={q} d={d} />}
    </li>
  )
}

function Steps({ q, d }) {
  const steps = buildSteps(q, d)
  const [shown, setShown] = useState(1)
  return (
    <div className="t26__steps">
      <details className="t26__full">
        <summary>Read the full question</summary>
        <pre>{q.full}</pre>
        <ol type="a">{q.options.map((o, i) => <li key={i}>{o}</li>)}</ol>
      </details>
      <ol className="t26__stepl">
        {steps.slice(0, shown).map((s, i) => (
          <li key={i} className="t26__step">
            <p className="t26__stepn">Step {i + 1} of {steps.length} · {s.title}</p>
            {s.body}
          </li>
        ))}
      </ol>
      {shown < steps.length && (
        <div className="tkl__actions">
          <button type="button" className="btn btn--primary" onClick={() => setShown(shown + 1)}>Next step →</button>
          <button type="button" className="btn" onClick={() => setShown(steps.length)}>Show all steps</button>
        </div>
      )}
    </div>
  )
}

function Flag({ f, d }) {
  const t = d.tricks[f.trick] || { title: f.trick }
  const live = f.group === 'use' || f.group === 'careful'
  return (
    <li className={`t26__flag${live ? '' : ' is-off'}`}>
      <span className={`tk__v tk__v--${TONE[f.group]}`}>{GROUP[f.group]}</span>
      <span>
        <b>{t.title}</b>
        {f.word && <> · spotted “<mark>{f.word}</mark>”</>}
        {' '}→ says {f.says ? 'correct' : 'wrong'}.{' '}
        <small>{live ? `Before ${d.year} it was right ${t.rate}% of the time (${t.n} cases).` : `Not used: it didn’t hold up before ${d.year}.`}</small>
      </span>
    </li>
  )
}

function Bar({ p, best, label }) {
  return (
    <span className="t26__bar">
      <span className="t26__barl">{label}</span>
      <span className="t26__bart"><i className={best ? 'is-best' : ''} style={{ width: `${Math.max(p, 1)}%` }} /></span>
      <b>{Math.round(p)}%</b>
    </span>
  )
}

function buildSteps(q, d) {
  const steps = []
  const hasSt = q.statements && q.statements.length > 0 && q.format !== 'single'
  if (hasSt) {
    const anyLive = q.statements.some((s) => s.flags.some((f) => f.group === 'use' || f.group === 'careful'))
    steps.push({
      title: 'Check every statement for a trick',
      body: (
        <>
          {q.neg && <p className="t26__warn">This question asks which ones are <b>not</b> correct, so an option that lists a statement is calling it wrong.</p>}
          <ol className="t26__sts">
            {q.statements.map((s, i) => (
              <li key={i}>
                <p className="t26__stt">{s.text}</p>
                {s.flags.length > 0 ? <ul className="t26__flags">{s.flags.map((f, j) => <Flag key={j} f={f} d={d} />)}</ul>
                  : <p className="t26__none">No trick fires. It stays at {Math.round(d.p0)}%: statements lean true.</p>}
                <Bar p={s.p} label="Chance it’s correct" />
              </li>
            ))}
          </ol>
          {!anyLive && <p className="t26__none">No trusted trick fires on any statement, so only “lean true” is left to go on.</p>}
        </>
      ),
    })
  }
  if (q.format === 'which') {
    steps.push({
      title: 'Give each option a chance',
      body: (
        <>
          <p className="t26__p">An option is right only if every claim it makes is right. Multiply the chances of its claims:</p>
          <ul className="t26__opts">
            {q.options.map((o, k) => (
              <li key={k}>
                <span className="t26__opt">({L[k]}) {o}</span>
                <span className="t26__claims">{q.claims[k].map((c, i) => <i key={i} className={c ? 'is-y' : 'is-n'} title={`Statement ${i + 1}`}>{i + 1}{c ? '✓' : '✗'}</i>)}</span>
                <Bar p={q.probs[k]} best={k === q.pick} label="" />
              </li>
            ))}
          </ul>
        </>
      ),
    })
  } else if (q.format === 'howmany') {
    const n = q.statements.length
    steps.push({
      title: 'Start from how often each count was the answer',
      body: (
        <>
          <p className="t26__p">Before {d.year}, in “how many” questions with {n} items the answer was: {q.prior.map((c, k) => `${k === n ? 'all' : k === 0 ? 'none' : `${k}`} → ${c} time${c === 1 ? '' : 's'}`).join(', ')}. The tricks above then nudge those odds.</p>
          <ul className="t26__opts">{q.options.map((o, k) => <li key={k}><span className="t26__opt">({L[k]}) {o}</span><Bar p={q.probs[k]} best={k === q.pick} label="" /></li>)}</ul>
        </>
      ),
    })
  } else if (q.format === 'pairoption') {
    steps.push({
      title: 'Each option is one pair',
      body: (
        <>
          <p className="t26__p">{q.neg ? 'The question wants the pair that is wrong, so the pair most likely to be wrong rises.' : 'Only one pair is right, so the pair most likely to be correct rises.'}</p>
          <ul className="t26__opts">{q.options.map((o, k) => <li key={k}><span className="t26__opt">({L[k]}) {o}</span><Bar p={q.probs[k]} best={k === q.pick} label="" /></li>)}</ul>
        </>
      ),
    })
  } else if (q.format === 'single') {
    const picks = q.picks || []
    steps.push({
      title: 'Look for an option-picking trick',
      body: picks.length ? (
        <>
          <ul className="t26__flags">
            {picks.map((p, j) => {
              const t = d.tricks[p.trick]
              const live = p.group === 'use' || p.group === 'careful'
              return (
                <li key={j} className={`t26__flag${live ? '' : ' is-off'}`}>
                  <span className={`tk__v tk__v--${TONE[p.group]}`}>{GROUP[p.group]}</span>
                  <span><b>{t.title}</b> → points to ({L[p.option]}). <small>{live ? `Before ${d.year} it picked the answer ${t.rate}% of the time (${t.n} cases), against 25% for a guess.` : `Not used: it didn’t beat a guess before ${d.year}.`}</small></span>
                </li>
              )
            })}
          </ul>
          {q.probs && <ul className="t26__opts">{q.options.map((o, k) => <li key={k}><span className="t26__opt">({L[k]}) {o}</span><Bar p={q.probs[k]} best={k === q.pick} label="" /></li>)}</ul>}
        </>
      ) : <p className="t26__p">This is a one-answer question with no statements, and none of our option tricks applies to it. Every option stays at 25%.</p>,
    })
  } else {
    steps.push({ title: 'Check the format', body: <p className="t26__p">The options aren’t plain statement combinations, so the tricks can’t score them.</p> })
  }
  const top = q.pick != null ? q.probs[q.pick] : null
  steps.push({
    title: 'Mark or skip',
    body: q.result === 'skip' ? (
      <p className="t26__p">
        {top == null ? 'No trusted trick to go on: any pick would be a blind guess, which loses as much as it gains. ' : `The best option is (${L[q.pick]}) at ${Math.round(top)}%, below the ${d.bar}% bar. `}
        <b>Skip it: 0 marks.</b>
      </p>
    ) : (
      <p className="t26__p">The best option is <b>({L[q.pick]}) at {Math.round(top)}%</b>, which clears the {d.bar}% bar. <b>Mark ({L[q.pick]}).</b></p>
    ),
  })
  steps.push({
    title: 'Check the answer key',
    body: (
      <>
        <p className={`t26__key t26__key--${RES[q.result].tone}`}>
          Answer: <b>({L[q.answer]}) {q.options[q.answer]}</b>.{' '}
          {q.result === 'right' ? 'The tricks got it right: +2.' : q.result === 'wrong' ? `The tricks picked (${L[q.pick]}): −0.67.` : q.pick != null && q.pick === q.answer ? 'The top option was right, but it wasn’t likely enough to risk.' : 'Skipping cost nothing.'}
        </p>
        {hasSt && (
          <ul className="t26__truth">
            {q.statements.map((s, i) => <li key={i} className={s.true ? 'is-y' : 'is-n'}>{s.true ? '✓' : '✗'} <span>{s.text}</span></li>)}
          </ul>
        )}
        <p className="t26__p"><Link to={`/prelims/pyq/questions?paper=gs&id=${encodeURIComponent(q.q)}`}>Open this question in PYQs →</Link></p>
      </>
    ),
  })
  return steps
}
