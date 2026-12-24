import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { questionPath } from '../pyqLinks.js'
import { CHAINS, DEFICITS, GROUPS, PLAYBOOK, WORDS } from './chains.js'
import './economy.css'

// Economy cause and effect (/essentials/economy). Five views (?view=): learn a change step by step (?chain=crr&way=down),
// match the step to the problem, the deficits in numbers, the words, and a mixed test. All views stay mounted, so a
// student can leave a test to look at a chain and come back to the same question.

const VIEWS = [['learn', 'Learn'], ['problems', 'Problems'], ['deficits', 'Deficits'], ['words', 'Words'], ['test', 'Test']]
const SIGNS = [[1, '↑', 'rises'], [-1, '↓', 'falls'], [0, '=', 'stays the same']]
const sign = (d) => SIGNS.find(([x]) => x === d)
const tone = (d) => (d > 0 ? 'up' : d < 0 ? 'down' : 'same')
const turn = (d, way) => (way === 'down' ? -d || 0 : d)
const why = (step, way) => step[way === 'down' ? 3 : 2]

// the words a chain uses, so that their meaning is one tap away
const FIND = {
  'Repo rate': /repo rate/i, 'Standing Deposit Facility (SDF)': /SDF/, 'Marginal Standing Facility (MSF)': /MSF/, 'Bank rate': /bank rate/i,
  'Money supply': /money supply/i, 'Money multiplier': /multiplier/i, 'Government securities (G-secs)': /securities|G-sec|treasury bill/i, Yield: /yield/i,
  'Current account': /current account/i, 'Capital account': /capital account/i, 'Appreciation, depreciation': /appreciat|depreciat/i, Devaluation: /devalu/i,
  Sterilisation: /sterilis/i, 'CPI and WPI': /CPI|WPI/, Stagflation: /stagflation/i, ECB: /ECB|External Commercial/,
}
const wordsIn = (c) => {
  const text = [c.start, c.but, c.trap, ...c.steps.flat()].join(' ')
  return WORDS.filter(([w]) => FIND[w]?.test(text) && w !== c.name)
}

// best score of each chain, kept in this browser
const KEY = 'atlas_economy'
const readBest = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }

function Pyqs({ ids }) {
  return (
    <p className="ec-pyq"><span>Asked in</span>
      {ids.map((id) => <Link key={id} to={questionPath(id)}>UPSC {id.slice(0, 4)}, Q{Number(id.slice(-3))}</Link>)}
    </p>
  )
}

function Guess({ what, onPick }) {
  return (
    <div className="ec-guess" role="group" aria-label={`What happens to: ${what}`}>
      {SIGNS.map(([d, mark, word]) => <button key={d} type="button" className={`is-${tone(d)}`} onClick={() => onPick(d)}><i aria-hidden>{mark}</i>{d ? word : 'same'}</button>)}
    </div>
  )
}

const Verdict = ({ pick, answer }) => (pick === answer
  ? <b className="is-right">Right. </b>
  : <b className="is-wrong">{`You said “${sign(pick)[2]}”. `}</b>)

function Topics({ now, best, onPick }) {
  return GROUPS.map(([id, label]) => (
    <div key={id} className="ec-group">
      <h3>{label}</h3>
      {CHAINS.filter((x) => x.group === id).map((x) => (
        <button key={x.id} type="button" aria-current={x.id === now ? 'true' : undefined} onClick={() => onPick(x.id)}>
          <span>{x.name}</span>
          {best[x.id] != null && <small className={best[x.id] === x.steps.length ? 'is-right' : ''} aria-label={`Best guess ${best[x.id]} of ${x.steps.length}`}>{best[x.id]}/{x.steps.length}</small>}
        </button>
      ))}
    </div>
  ))
}

function Words({ c }) {
  const list = useMemo(() => wordsIn(c), [c])
  const [open, setOpen] = useState(null)
  if (!list.length) return null
  const shown = list.find(([w]) => w === open)
  return (
    <div className="ec-terms">
      <span>New word?</span>
      {list.map(([w]) => <button key={w} type="button" aria-expanded={open === w} onClick={() => setOpen(open === w ? null : w)}>{w}</button>)}
      <p aria-live="polite" hidden={!shown}>{shown && <><b>{shown[0]}:</b> {shown[1]}</>}</p>
    </div>
  )
}

// The steps on one line. In guess mode each step opens when the one before it is answered.
function Flow({ c, way, guess, onScore, children }) {
  const [picked, setPicked] = useState([])
  const list = useRef(null)
  const total = c.steps.length
  const done = !guess || picked.length === total
  const right = picked.filter((d, i) => d === turn(c.steps[i][1], way)).length
  const pick = (d) => {
    const next = [...picked, d]
    setPicked(next)
    if (next.length === total) onScore(next.filter((x, i) => x === turn(c.steps[i][1], way)).length)
  }
  // the tapped button is gone after an answer: carry on from the next one
  useEffect(() => {
    if (!picked.length) return
    const at = list.current?.querySelector(done ? '.ec-score' : '.ec-guess button')
    at?.focus({ preventScroll: true })
    at?.closest('li, .ec-score')?.scrollIntoView({ block: 'nearest' })
  }, [picked.length, done])
  return (
    <div ref={list} className="ec-body">
      <div>
      <ol className="ec-flow">
        <li className="ec-flow__first"><i className="ec-node" aria-hidden /><strong>{c[way]}</strong></li>
        {c.steps.slice(0, guess ? picked.length + 1 : total).map((step, i) => {
          const answer = turn(step[1], way)
          const seen = !guess || i < picked.length
          return (
            <li key={step[0]} className={seen ? `is-${tone(answer)}` : 'is-open'}>
              <i className="ec-node" aria-hidden>{seen ? sign(answer)[1] : '?'}</i>
              <div className="ec-flow__what"><strong>{step[0]}</strong>{seen && <span>{sign(answer)[2]}</span>}</div>
              {seen
                ? <p key={way}>{guess && <Verdict pick={picked[i]} answer={answer} />}{why(step, way)}</p>
                : <Guess what={step[0]} onPick={pick} />}
            </li>
          )
        })}
      </ol>
      {guess && done && (
        <p className="ec-score" tabIndex={-1}>
          <b>{right} of {total} right.</b> {right === total ? 'You have this one.' : 'Read the ones marked in red once more.'}
          <button type="button" className="ec-link" onClick={() => setPicked([])}>Try again</button>
        </p>
      )}
      {guess && !done && <p className="ec-left">Step {picked.length + 1} of {total}</p>}
      </div>
      <aside>
      {done && (
        <div className="ec-notes">
          <p><b>But in real life</b>{c.but}</p>
          <p className="ec-trap"><b>UPSC trap</b>{c.trap}</p>
        </div>
      )}
      {children}
      </aside>
    </div>
  )
}

function Learn({ c, way, go, best, onScore, guess, setGuess }) {
  const card = useRef(null)
  const sheet = useRef(null)
  const list = useRef(null)
  const at = CHAINS.indexOf(c)
  const next = CHAINS[at + 1], prev = CHAINS[at - 1]
  // a new change starts at its top, wherever the student was on the page
  const open = (id) => {
    sheet.current?.close()
    go({ chain: id })
    if (card.current.getBoundingClientRect().top < 0) card.current.scrollIntoView({ block: 'start' })
    card.current.querySelector('h2').focus({ preventScroll: true })
  }
  // keep the chosen change in sight in the list, without moving the page
  const reveal = (box) => {
    const b = box?.querySelector('[aria-current]')
    if (b) box.scrollTop += b.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2
  }
  useEffect(() => reveal(list.current), [c.id])
  const tried = CHAINS.filter((x) => best[x.id] != null).length
  return (
    <div className="ec-main">
      <aside className="ec-list" ref={list} aria-label="All changes">
        <p className="ec-tried">{tried ? `You guessed ${tried} of ${CHAINS.length}` : `${CHAINS.length} changes`}<span><i style={{ width: `${(tried / CHAINS.length) * 100}%` }} /></span></p>
        <Topics now={c.id} best={best} onPick={open} />
      </aside>

      <article className="ec-chain" ref={card}>
        <button type="button" className="ec-pick" onClick={() => { sheet.current.showModal(); reveal(sheet.current) }}><span><small>{at + 1} of {CHAINS.length}</small>{c.name}</span><em>All changes</em></button>
        <header>
          <small>{at + 1} of {CHAINS.length} · {GROUPS.find(([g]) => g === c.group)[1]}</small>
          <h2 tabIndex={-1}>{c.name}</h2>
          <p>{c.start}</p>
        </header>
        <div className="ec-ways" role="group" aria-label="Which way does it go?">
          {['up', 'down'].map((w) => <button key={w} type="button" aria-pressed={way === w} onClick={() => go({ chain: c.id, way: w })}>{c[w]}</button>)}
        </div>
        <label className="ec-mode"><input type="checkbox" role="switch" checked={guess} onChange={(e) => setGuess(e.target.checked)} /><i aria-hidden /><span>Let me guess each step</span></label>
        <Flow key={guess ? `${c.id}-${way}` : c.id} c={c} way={way} guess={guess} onScore={(n) => onScore(c.id, n)}>
          <Words key={`w-${c.id}`} c={c} />
          <Pyqs ids={c.pyq} />
        </Flow>
        <footer>
          {prev ? <button type="button" className="ec-prev" aria-label={`Previous: ${prev.name}`} onClick={() => open(prev.id)}>← Previous</button> : <span />}
          {next
            ? <button type="button" className="ec-next" onClick={() => open(next.id)}><small>Next</small>{next.name} →</button>
            : <button type="button" className="ec-next" onClick={() => go({ view: 'test' })}><small>That was the last one</small>Take the test →</button>}
        </footer>
      </article>

      <dialog ref={sheet} className="ec-sheet" aria-label="All changes" onClick={(e) => { if (e.target === sheet.current) sheet.current.close() }}>
        <div>
          <p className="ec-sheet__top"><b>Pick a change</b><button type="button" onClick={() => sheet.current.close()}>Close</button></p>
          <Topics now={c.id} best={best} onPick={open} />
        </div>
      </dialog>
    </div>
  )
}

function Problems() {
  const [open, setOpen] = useState([])
  const all = open.length === PLAYBOOK.length
  return (
    <>
      <div className="ec-head">
        <div><h2>Which step fits the problem?</h2><p>Say what RBI and the government would do. Then open the answer.</p></div>
        <button type="button" className="ec-btn" onClick={() => setOpen(all ? [] : PLAYBOOK.map((_, i) => i))}>{all ? 'Hide all' : 'Show all'}</button>
      </div>
      <div className="ec-plays">
        {PLAYBOOK.map(([problem, rbi, govt, wrong, ids], i) => {
          const on = open.includes(i)
          return (
            <article key={problem} className={on ? 'is-on' : ''}>
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== i) : [...open, i])}><strong>{problem}</strong><span>{on ? 'Hide' : 'Show answer'}</span></button>
              {on && <div><dl><dt>RBI</dt><dd>{rbi}</dd><dt>Government</dt><dd>{govt}</dd><dt className="is-wrong">Wrong step</dt><dd>{wrong}</dd></dl><Pyqs ids={ids} /></div>}
            </article>
          )
        })}
      </div>
    </>
  )
}

const ROUND = 10
const ALL = CHAINS.flatMap((c) => ['up', 'down'].flatMap((way) => c.steps.map((s) => ({ c, way, s }))))
// ten questions, each from a different chain
function newRound() {
  const pool = ALL.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x)
  const used = new Set()
  return pool.filter((x) => !used.has(x.c.id) && used.add(x.c.id)).slice(0, ROUND)
}

function Test({ onOpen }) {
  const [round, setRound] = useState(newRound)
  const [picks, setPicks] = useState([])
  const [at, setAt] = useState(0)
  const go = useRef(null)
  const answered = picks.length > at
  useEffect(() => { if (answered) go.current?.focus({ preventScroll: true }) }, [answered])
  const ok = (i) => picks[i] === turn(round[i].s[1], round[i].way)
  const score = picks.filter((_, i) => ok(i)).length
  const again = () => { setRound(newRound()); setPicks([]); setAt(0) }
  const bar = <div className="ec-bar" aria-hidden>{round.map((_, i) => <i key={i} className={i < picks.length ? (ok(i) ? 'is-ok' : 'is-no') : i === at ? 'is-now' : ''} />)}</div>
  if (at === ROUND) {
    const missed = round.filter((_, i) => !ok(i))
    return (
      <div className="ec-test">
        {bar}
        <h2>{score} of {ROUND}</h2>
        <p>{missed.length ? 'Look at these again. Each one opens its full chain.' : 'All right. You can follow the arrows.'}</p>
        {missed.map(({ c, way, s }) => (
          <button key={c.id} type="button" className="ec-miss" onClick={() => onOpen(c.id, way)}><span><small>{c[way]}</small>{s[0]}: {sign(turn(s[1], way))[2]}</span><em>Open →</em></button>
        ))}
        <button type="button" className="ec-next" onClick={again}>Ten new questions</button>
      </div>
    )
  }
  const { c, way, s } = round[at]
  const answer = turn(s[1], way)
  return (
    <div className="ec-test">
      {bar}
      <small>Question {at + 1} of {ROUND}</small>
      <h2>{c[way]}.</h2>
      <p>What happens to this?</p>
      <div key={at} className={`ec-ask${answered ? ` is-${tone(answer)}` : ''}`} aria-live="polite">
        <strong>{s[0]}{answered && <span>{sign(answer)[1]} {sign(answer)[2]}</span>}</strong>
        {answered ? <p><Verdict pick={picks[at]} answer={answer} />{why(s, way)}</p> : <Guess what={s[0]} onPick={(d) => setPicks([...picks, d])} />}
      </div>
      {answered && (
        <div className="ec-test__go">
          <button ref={go} type="button" className="ec-next" onClick={() => setAt(at + 1)}>{at + 1 === ROUND ? 'See the score' : 'Next question'}</button>
          <button type="button" className="ec-link" onClick={() => onOpen(c.id, way)}>See the whole chain</button>
        </div>
      )}
    </div>
  )
}

export default function EconomyPage() {
  const [params, setParams] = useSearchParams()
  const [guess, setGuess] = useState(false)
  const [best, setBest] = useState(readBest)
  const [fromTest, setFromTest] = useState(false)
  const view = VIEWS.some(([v]) => v === params.get('view')) ? params.get('view') : 'learn'
  const c = CHAINS.find((x) => x.id === params.get('chain')) || CHAINS[0]
  const way = params.get('way') === 'down' ? 'down' : 'up'
  // moving between views can be undone with Back; moving between changes doesn't fill up the history
  const go = ({ view: v = 'learn', chain = c.id, way: w = 'up' }) => {
    const q = {}
    if (v !== 'learn') q.view = v
    if (chain !== CHAINS[0].id) q.chain = chain
    if (w === 'down') q.way = w
    setParams(q, { replace: v === view, preventScrollReset: true })
  }
  const show = (v) => { setFromTest(false); go({ view: v, way }) }
  const score = (id, n) => {
    const next = { ...best, [id]: Math.max(n, best[id] ?? 0) }
    setBest(next)
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private window */ }
  }
  const panel = (id, body) => <section key={id} className="ec-panel" aria-label={VIEWS.find(([v]) => v === id)[1]} hidden={view !== id}>{body}</section>
  return (
    <div className="page ec">
      <header className="ec-hero">
        <p className="eyebrow"><Link to="/essentials">Essentials</Link> · Economy</p>
        <h1 className="display">Economy: what leads to what</h1>
        <p>Pick a change and follow it step by step, with the reason for each step. Then turn it round.</p>
      </header>
      <nav className="ec-tabs" aria-label="Economy">
        {VIEWS.map(([v, label]) => <button key={v} type="button" aria-current={v === view ? 'page' : undefined} onClick={() => show(v)}>{label}</button>)}
      </nav>
      {panel('learn', <>
        {fromTest && <button type="button" className="ec-back" onClick={() => show('test')}>← Back to your test</button>}
        <Learn c={c} way={way} go={go} best={best} onScore={score} guess={guess} setGuess={setGuess} />
        <p className="ec-small">Each chain shows the usual effects when nothing else changes. Some steps cause the next one, and some are side effects of the first change.</p>
      </>)}
      {panel('problems', <Problems />)}
      {panel('deficits', <>
        <h2>Deficits in numbers</h2>
        <p>These are the numbers of a real question from UPSC 2025, in ₹ crore.</p>
        <dl className="ec-given">{DEFICITS.given.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v.toLocaleString('en-IN')}</dd></div>)}</dl>
        <div className="ec-defs">
          {DEFICITS.rows.map(([name, rule, sum, value, plain]) => (
            <article key={name}><h3>{name}</h3><b>{value.toLocaleString('en-IN')}</b><p className="ec-sum">{sum}</p><p>{rule}</p><p>{plain}</p></article>
          ))}
        </div>
        <Pyqs ids={DEFICITS.pyq} />
      </>)}
      {panel('words', <>
        <h2>Words in plain language</h2>
        <dl className="ec-words">{WORDS.map(([w, m]) => <div key={w}><dt>{w}</dt><dd>{m}</dd></div>)}</dl>
      </>)}
      {panel('test', <Test onOpen={(chain, w) => { setFromTest(true); setGuess(false); go({ chain, way: w }) }} />)}
    </div>
  )
}
