import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '../AccountContext.jsx'
import { dismissMistake, liveMistakes, reviseMistake, useNotes } from '../notes/store.js'
import { QuestionCard } from '../pages/Pyq.jsx'
import { useAnswerKeys } from '../practice/kit.jsx'
import Spinner from '../Spinner.jsx'
import { useQuiet } from '../support.js'
import { loadQuestions } from './questions.js'
import { dayWord, dueOf, GAPS, minutes, pile, ROUND } from './schedule.js'
import './revise.css'

const L = 'abcd'
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

export default function RevisePage() {
  const notes = useNotes()
  const [round, setRound] = useState(null) // { items, found } while a round is on
  const [state, setState] = useState('')   // '' | 'loading' | 'failed'
  const all = liveMistakes(notes), p = pile(all)
  const extra = p.today === 0 && p.due.length > 0
  const items = p.due.slice(0, extra ? ROUND : p.today)

  async function start() {
    setState('loading')
    try {
      const found = await loadQuestions(items)
      for (const [key] of items) if (!found[key]) dismissMistake(key) // no longer on the site
      setState(''); setRound({ items: items.filter(([key]) => found[key]), found }); window.scrollTo({ top: 0 })
    } catch { setState('failed') }
  }

  if (round?.items.length) return <Round key={round.items[0][0] + round.items.length} {...round} onEnd={() => { setRound(null); window.scrollTo({ top: 0 }) }} />
  return (
    <Shell lede>
      {!all.length ? (
        <section className="rvs-card">
          <h2>Nothing to revise yet</h2>
          <p>Answer some questions first. The ones you get wrong will come back here tomorrow.</p>
          <div className="rvs-acts"><Link className="btn btn--primary" to="/prelims/pyq">Practise PYQs</Link><Link className="btn" to="/prelims/active-recall">Active Recall</Link></div>
        </section>
      ) : p.due.length ? (
        <section className="rvs-card">
          <p className="rvs-big">{extra ? 'Done for today' : <><strong>{items.length}</strong> to revise today</>}</p>
          <p>{extra ? `${plural(p.due.length, 'more question')} waiting. Do some now, or leave them for tomorrow.`
            : <>About {plural(minutes(items), 'minute')}.{p.due.length > items.length && ` ${p.due.length - items.length} more are waiting, so that you do not get them all at once.`}</>}</p>
          <div className="rvs-acts">
            <button type="button" className={extra ? 'btn' : 'btn btn--primary'} disabled={state === 'loading'} onClick={start}>{state === 'loading' ? <><Spinner /> Loading</> : extra ? `Do ${items.length} more` : 'Start'}</button>
            <Link className="rvs-link" to="/notes/mistakes">See all my mistakes</Link>
          </div>
          {state === 'failed' && <p role="alert">The questions could not be loaded. Check your connection and try again.</p>}
        </section>
      ) : (
        <section className="rvs-card">
          <p className="rvs-big">{p.doneToday ? 'Done for today' : 'Nothing to revise today'}</p>
          <p>{p.next ? <>{plural(p.nextCount, 'question')} will come back {dayWord(p.next)}.</> : 'You have learnt every mistake so far. Well done.'}</p>
          <div className="rvs-acts"><Link className="btn btn--primary" to="/prelims/pyq">Practise PYQs</Link><Link className="rvs-link" to="/notes/mistakes">See all my mistakes</Link></div>
        </section>
      )}
      <Steps />
      <Keep />
    </Shell>
  )
}

function Shell({ lede, children }) {
  return (
    <div className="page rvs">
      <header className="rvs-head">
        <p className="eyebrow"><Link to="/prelims">Prelims</Link></p>
        <h1 className="display">Revise today</h1>
        {lede && <p className="lede">The questions you got wrong come back here until you know them.</p>}
      </header>
      {children}
    </div>
  )
}

function Steps() {
  return (
    <section className="rvs-how">
      <h2>When a question comes back</h2>
      <ol aria-label={`After ${GAPS.join(', ')} days`}>{GAPS.map((g) => <li key={g}><b>{g}</b><span>{g === 1 ? 'day' : 'days'}</span></li>)}</ol>
      <p>Get it right each time and it is learnt. Get it wrong and it starts again from tomorrow.</p>
    </section>
  )
}

// signed out, the mistakes live only in this browser
function Keep() {
  const { user, loading } = useAccount()
  if (user || loading) return null
  return <p className="rvs-keep">Your mistakes are saved only in this browser. <Link to="/account">Sign in, it’s free</Link>, to keep them on all your devices.</p>
}

function Round({ items, found, onEnd }) {
  const [at, setAt] = useState(0)
  const [marks, setMarks] = useState([]) // right or wrong, one for each answered
  useQuiet(at < items.length)
  const answer = (ok, letter) => {
    if (marks.length > at) return
    setMarks([...marks, ok])
    reviseMistake(items[at][0], ok, letter)
  }
  const next = () => { setAt(at + 1); window.scrollTo({ top: 0 }) }
  if (at >= items.length) return <End items={items} marks={marks} onEnd={onEnd} />
  const [key] = items[at], it = found[key], done = marks.length > at
  return (
    <Shell>
      <ol className="rvs-marks" aria-label={`Question ${at + 1} of ${items.length}`}>
        {items.map(([k], i) => <li key={k} className={`${i < marks.length ? (marks[i] ? 'is-right' : 'is-wrong') : ''}${i === at ? ' is-at' : ''}`} />)}
      </ol>
      {it.type === 'pyq' ? <Pyq key={key} it={it} done={done} onAnswer={answer} onNext={next} /> : <Recall key={key} card={it.card} tag={it.tag} done={done} onAnswer={answer} onNext={next} />}
      {done && <Foot id={key} ok={marks[at]} last={at === items.length - 1} onNext={next} />}
    </Shell>
  )
}

function Pyq({ it, done, onAnswer, onNext }) {
  const [pick, setPick] = useState(undefined)
  const choose = (letter) => { if (!pick) { setPick(letter); onAnswer(letter === it.q.answer, letter) } }
  useAnswerKeys(it.q.options.length, (i) => choose(L[i]), done ? onNext : null, true)
  return <QuestionCard q={it.q} paper={it.paper} passages={it.passages} big chosen={pick} testMode={pick ? undefined : 'active'} onAnswer={(_, letter) => choose(letter)} />
}

const Figure = ({ figure: { src, alt, width, height } }) => <img className="rvs-fig" src={src} alt={alt} width={width} height={height} />
function Recall({ card, tag = 'Active Recall', done, onAnswer }) {
  const [open, setOpen] = useState(false)
  return (
    <article className="qcard qcard--big">
      <header className="qcard__head"><span className="tag tag--subject">{tag}</span></header>
      <div className="qcard__stem"><p>{card.question}</p>{card.figure && <Figure figure={card.figure} />}</div>
      {!open ? <button type="button" className="btn btn--primary" onClick={() => setOpen(true)}>Show the answer</button> : (
        <>
          <section className="qcard__explain" aria-label="Answer"><h4>Answer</h4><p>{card.answer}</p>{card.answerFigure && <Figure figure={card.answerFigure} />}</section>
          {!done && <div className="rvs-acts"><span>Did you know it?</span><button type="button" className="btn" onClick={() => onAnswer(true)}>Knew it</button><button type="button" className="btn" onClick={() => onAnswer(false)}>Didn’t know</button></div>}
        </>
      )}
    </article>
  )
}

function Foot({ id, ok, last, onNext }) {
  const m = liveMistakes(useNotes()).find(([key]) => key === id)?.[1]
  const next = useRef(null)
  useEffect(() => { next.current?.focus({ preventScroll: true }) }, [])
  return (
    <div className="rvs-foot">
      <p role="status"><b className={ok ? 'is-right' : 'is-wrong'}>{ok ? 'Right' : 'Not yet'}</b>{m && <span>{m.done ? 'Learnt. It will not come back.' : `Comes back ${dayWord(dueOf(m))}`}</span>}</p>
      <button ref={next} type="button" className="btn btn--primary" onClick={onNext}>{last ? 'Finish' : 'Next'}</button>
    </div>
  )
}

function End({ items, marks, onEnd }) {
  const all = liveMistakes(useNotes()), now = Object.fromEntries(all)
  const right = marks.filter(Boolean).length, wrong = marks.length - right
  const learnt = items.filter(([key]) => now[key]?.done).length
  const waiting = pile(all).due.length
  return (
    <Shell>
      <section className="rvs-card">
        <p className="rvs-big"><strong>{right}</strong> of {marks.length} right</p>
        <p>{wrong ? `${plural(wrong, 'question')} will come back tomorrow.` : 'Not one mistake repeated.'}{learnt > 0 && ` ${plural(learnt, 'question')} learnt for good.`}</p>
        <div className="rvs-acts">
          {waiting > 0 ? <button type="button" className="btn btn--primary" onClick={onEnd}>{waiting} more waiting</button> : <Link className="btn btn--primary" to="/prelims/pyq">Practise new PYQs</Link>}
          <Link className="rvs-link" to="/notes/mistakes">See all my mistakes</Link>
        </div>
      </section>
      <Keep />
    </Shell>
  )
}
