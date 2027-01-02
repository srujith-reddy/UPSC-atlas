import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Spinner from '../Spinner.jsx'
import { useAccount } from '../AccountContext.jsx'
import { FRESH, useData } from '../getData.js'
import { noteMistake, QuestionCard } from '../pages/Pyq.jsx'
import { setPyqLang, usePyqHindi } from '../pages/pyqHindi.js'
import { useQuiet } from '../support.js'
import { recordTestAnswers, saveCheck, setAuto, today, usePlanner } from '../planner/store.js'
import { AGAIN_DAYS, EACH, PARTS, PART_SECONDS, checkDue, idsOf, levelsOf, markPart, nextSet } from './sets.js'
import './check.css'

// The CSAT check (/prelims/csat/check): five questions from each part of CSAT, each part on its own clock, and a level
// for each part that can go into the plan. The questions and the rule are in sets.js.
const KEY = 'upscatlas.csatCheck'
const OLD_MS = 3 * 3600e3 // a check left open longer than this starts again
const LEVELS = [['hard', 'Weak'], ['normal', 'Okay'], ['easy', 'Strong']]
const MEANS = { hard: 'The plan gives it more time and more practice.', normal: 'The plan gives it the usual time.', easy: 'The plan gives it less time, and GS gets the rest.' }
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const date = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })

function load() {
  try { const t = JSON.parse(localStorage.getItem(KEY)); return t?.at > Date.now() - OLD_MS ? t : null } catch { return null }
}
function metBefore(tests, practice) {
  let guest = {}
  try { guest = JSON.parse(localStorage.getItem('pyq-progress-v1')) || {} } catch { /* none */ }
  return { ...guest, ...practice, ...tests }
}

export default function CsatCheck() {
  const [data, failed] = useData('/data/pyq/csat.json', FRESH)
  const plan = usePlanner()
  const { user, practice, loading } = useAccount()
  const hindi = usePyqHindi('csat')
  // { at, k: which check, part, until: end of this part or null, i, answers, guess, late: the last part ran out of time, done }
  const [run, setRun] = useState(load)
  const [shown, setShown] = useState(null) // a finished check being looked at
  useEffect(() => { try { if (run) localStorage.setItem(KEY, JSON.stringify(run)); else localStorage.removeItem(KEY) } catch { /* private mode */ } }, [run])
  const byId = useMemo(() => new Map(data?.questions.map((q) => [q.id, q])), [data])
  const going = Boolean(run && !run.done)
  useQuiet(going)

  const endPart = (late) => setRun((t) => (t && !t.done && t.until ? { ...t, part: t.part + 1, until: null, i: 0, late, done: t.part + 1 === PARTS.length } : t))

  // finished: keep the result once, and feed the planner and the mistakes notebook as every test does
  useEffect(() => {
    if (!run?.done || !data) return
    const check = { at: run.at, d: today(), k: run.k, r: Object.fromEntries(PARTS.map(([p]) => [p, markPart(run.k, p, run.answers, run.guess)])) }
    saveCheck(check)
    recordTestAnswers(run.answers)
    for (const [id, letter] of Object.entries(run.answers)) noteMistake(byId.get(id), letter, 'csat', `check:${run.at}`, Boolean(run.guess[id]))
    setShown({ at: run.at, answers: run.answers })
    setRun(null)
    window.scrollTo(0, 0)
  }, [run?.done, data]) // eslint-disable-line react-hooks/exhaustive-deps

  if (failed) return <div className="page cc"><p className="empty">The questions could not be loaded. Reload to try again.</p></div>
  if (!data || loading || hindi.waiting || run?.done) return <div className="page cc"><Spinner label="Loading the CSAT check" /></div>

  const begin = () => { setShown(null); setRun({ at: Date.now(), k: nextSet(plan.ck, metBefore(plan.tests, user ? practice : {})), part: 0, until: null, i: 0, answers: {}, guess: {}, done: false }); window.scrollTo(0, 0) }
  const result = shown && plan.ck.find((x) => x.at === shown.at)
  const lang = <button type="button" className="lang-btn" lang={hindi.hi ? 'en' : 'hi'} onClick={() => setPyqLang(hindi.hi ? 'en' : 'hi', 'csat')}>{hindi.hi ? 'English' : 'हिंदी'}</button>

  return (
    <div className="page cc">
      {run?.until ? <Part run={run} setRun={setRun} onEnd={endPart} byId={byId} passages={data.passages} hindi={hindi} lang={lang} />
        : run ? <Break run={run} onStart={() => { setRun((t) => ({ ...t, until: Date.now() + PART_SECONDS * 1000, late: false })); window.scrollTo(0, 0) }} onStop={() => setRun(null)} lang={lang} />
        : result ? <Result check={result} answers={shown.answers} plan={plan} byId={byId} passages={data.passages} hindi={hindi} lang={lang} />
        : <Intro plan={plan} onBegin={begin} />}
    </div>
  )
}

function Intro({ plan, onBegin }) {
  const last = plan.ck?.at(-1)
  return (
    <section className="cc-card">
      <p className="eyebrow"><Link to="/prelims/csat">CSAT</Link></p>
      <h1>How good are you at each part of CSAT?</h1>
      <p>Find out with 15 questions UPSC asked from 2024 to 2026. At the end, each part is marked weak, okay or strong, and your planner can use it.</p>
      <ul className="cc-parts">{PARTS.map(([p, name]) => <li key={p}><b>{name}</b><span>{EACH} questions</span><span>{clock(PART_SECONDS)} minutes</span></li>)}</ul>
      <p className="cc-note">This is the pace of the real paper. Each part has its own clock, and you can rest between them.</p>
      {last && <p className="cc-note">Your last check was on {date(last.d)}{!checkDue(last) && `. Another makes sense ${AGAIN_DAYS} days after it`}.</p>}
      <button type="button" className="btn btn--primary" onClick={onBegin}>{last ? 'Take another check' : 'Start the check'}</button>
      {last && <History checks={plan.ck} />}
    </section>
  )
}

function Break({ run, onStart, onStop, lang }) {
  const [, name] = PARTS[run.part]
  const before = PARTS[run.part - 1]?.[1]
  return (
    <section className="cc-card">
      <div className="cc-top"><p className="eyebrow">Part {run.part + 1} of {PARTS.length}</p>{lang}</div>
      {before && <p className="cc-note" role="status">{run.late ? `Time is up for ${before}. What you answered is counted.` : `${before} is done.`}</p>}
      <h1>{name}</h1>
      <p>{EACH} questions, {clock(PART_SECONDS)} minutes. The clock starts when you tap the button.</p>
      <p className="cc-note">If you guess, tap “I guessed”. A lucky answer does not show what you know. Leave a question empty if you have no idea.</p>
      <button type="button" className="btn btn--primary" onClick={onStart}>Start {name}</button>
      <button type="button" className="cc-link" onClick={onStop}>Stop the check</button>
    </section>
  )
}

function Part({ run, setRun, onEnd, byId, passages, hindi, lang }) {
  const [part, name] = PARTS[run.part]
  const ids = idsOf(run.k, part)
  const q = byId.get(ids[run.i])
  const [now, setNow] = useState(Date.now)
  const [sure, setSure] = useState(false)
  const top = useRef(null)
  const left = Math.max(0, Math.ceil((run.until - now) / 1000))
  useEffect(() => {
    const tick = () => { setNow(Date.now()); if (Date.now() >= run.until) onEnd(true) }
    tick()
    const t = setInterval(tick, 250)
    document.addEventListener('visibilitychange', tick)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', tick) }
  }, [run.until]) // eslint-disable-line react-hooks/exhaustive-deps
  const live = (t) => t && t.until && Date.now() < t.until
  const go = (i) => { setSure(false); setRun((t) => ({ ...t, i })); top.current?.scrollIntoView({ block: 'start' }) }
  const choose = (id, letter) => setRun((t) => (live(t) ? { ...t, answers: { ...t.answers, [id]: letter } } : t))
  const clear = (id) => setRun((t) => { if (!live(t)) return t; const answers = { ...t.answers }, guess = { ...t.guess }; delete answers[id]; delete guess[id]; return { ...t, answers, guess } })
  const empty = ids.filter((id) => !run.answers[id]).length
  const end = () => { if (empty && !sure) setSure(true); else onEnd(false) }
  const last = run.i === ids.length - 1
  return (
    <section ref={top} className="cc-run">
      <header className="cc-bar">
        <b>{name}</b>
        <div className="cc-dots" role="group" aria-label="Questions">{ids.map((id, i) => <button key={id} type="button" aria-current={i === run.i} className={run.answers[id] ? 'is-in' : ''} aria-label={`Question ${i + 1}${run.answers[id] ? ', answered' : ''}`} onClick={() => go(i)}>{i + 1}</button>)}</div>
        <time className={left <= 60 ? 'is-low' : ''} role="timer" aria-label="Time left">{clock(left)}</time>
      </header>
      <div className="cc-lang">{lang}</div>
      <QuestionCard key={q.id} q={q} passages={passages} chosen={run.answers[q.id]} onAnswer={choose} big testMode="active" hindi={hindi} />
      <div className="cc-mine">{run.answers[q.id] && <>
        <button type="button" className="cc-guess" aria-pressed={Boolean(run.guess[q.id])} onClick={() => setRun((t) => (live(t) ? { ...t, guess: { ...t.guess, [q.id]: !t.guess[q.id] } } : t))}>I guessed</button>
        <button type="button" className="cc-link" onClick={() => clear(q.id)}>Clear my answer</button></>}</div>
      {sure && empty > 0 && <p className="cc-note" role="alert">{empty === 1 ? '1 question has' : `${empty} questions have`} no answer. Finish anyway?</p>}
      <footer className="cc-foot">
        <button type="button" className="btn" disabled={run.i === 0} onClick={() => go(run.i - 1)}>Back</button>
        {last ? <button type="button" className="btn btn--primary" onClick={end}>{sure && empty ? 'Yes, finish' : `Finish ${name}`}</button>
          : <button type="button" className="btn btn--primary" onClick={() => go(run.i + 1)}>Next</button>}
      </footer>
    </section>
  )
}

function Result({ check, answers, plan, byId, passages, hindi, lang }) {
  const go = useNavigate()
  const [lv, setLv] = useState(() => levelsOf(check))
  const [open, setOpen] = useState(null)
  const on = plan.auto?.on
  const use = () => {
    saveCheck({ ...check, lv })
    if (on) setAuto({ ...plan.auto, cw: lv })
    go('/prelims/planner?v=plan')
  }
  return (
    <>
      <section className="cc-card">
        <p className="eyebrow">CSAT check, {date(check.d)}</p>
        <h1>Your levels</h1>
        <ul className="cc-levels">{PARTS.map(([p, name]) => { const m = check.r[p]; return (
          <li key={p}>
            <div><b>{name}</b><p>{m.right} of {EACH} right{m.guessed > 0 && `, ${m.guessed} by a guess`}{m.blank > 0 && `, ${m.blank} left empty`}. {MEANS[lv[p]]}</p></div>
            <div className="cc-choice" role="group" aria-label={`${name} level`}>{LEVELS.map(([v, text]) => <button key={v} type="button" aria-pressed={lv[p] === v} onClick={() => setLv((x) => ({ ...x, [p]: v }))}>{text}</button>)}</div>
          </li>) })}</ul>
        <p className="cc-note">Strong needs all {EACH} right without a guess, okay needs 3 or 4. Five questions give only a rough idea, so change a level if it does not feel right.</p>
        {on && plan.auto.papers === 'gs' ? <p>Your plan is only for GS. To add CSAT, open the <Link to="/prelims/planner">planner</Link> and tap Change my plan.</p>
          : <button type="button" className="btn btn--primary" onClick={use}>{on ? 'Use this in my plan' : 'Make my plan with this'}</button>}
        <History checks={plan.ck} />
      </section>
      <section className="cc-review">
        <div className="cc-top"><h2>See every answer</h2>{lang}</div>
        <div className="cc-choice" role="group" aria-label="Part to look at">{PARTS.map(([p, name]) => <button key={p} type="button" aria-pressed={open === p} onClick={() => setOpen(open === p ? null : p)}>{name}</button>)}</div>
        {open && idsOf(check.k, open).map((id) => <QuestionCard key={id} q={byId.get(id)} paper="csat" passages={passages} chosen={answers[id]} onAnswer={() => {}} testMode="review" hindi={hindi} />)}
      </section>
    </>
  )
}

function History({ checks }) {
  if (checks.length < 2) return null
  return (
    <div className="cc-past"><h2>Your checks</h2>
      <table><thead><tr><th scope="col">Date</th>{PARTS.map(([p, name]) => <th key={p} scope="col">{name}</th>)}</tr></thead>
        <tbody>{checks.slice(-6).map((c) => <tr key={c.at}><th scope="row">{date(c.d)}</th>{PARTS.map(([p]) => <td key={p}>{c.r[p].known} of {EACH}</td>)}</tr>)}</tbody></table>
      <p className="cc-note">Right answers, without the guesses.</p>
    </div>
  )
}
