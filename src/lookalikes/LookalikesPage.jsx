import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { questionPath } from '../pyqLinks.js'
import { SETS, SUBJECTS } from './sets.js'
import { PICS } from './pics.jsx'
import './lookalikes.css'

// Look-alikes (/essentials/look-alikes): ?set=ngt opens one set, ?view=all shows every set as pictures, ?view=game mixes them.
// All views stay mounted, so a student can leave the game to look at a set and come back to the same question.

const VIEWS = [['learn', 'Compare'], ['all', 'All sets'], ['game', 'Which one?']]
// the colour of item i: the same in its picture, its column and its button
const tone = (p, i) => ({ className: `lk-i${i}`, style: p.tones && { '--lk-tone': p.tones[i] } })
const list = (names) => names.length === 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
const name = (p) => p.name || list(p.items)
const COUNT = SETS.length

// best score of each set, kept in this browser
const KEY = 'atlas_lookalikes'
const readBest = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }

const Pic = ({ p, i, label }) => {
  const Draw = PICS[p.id][i], { className, style } = tone(p, i)
  return <svg viewBox="0 0 260 160" className={`lk-pic ${className}`} style={style} {...(label ? { role: 'img', 'aria-label': `Picture of ${label}` } : { 'aria-hidden': true })}><Draw /></svg>
}

function Topics({ now, best, onPick }) {
  return SUBJECTS.map(([id, label]) => (
    <div key={id} className="lk-group">
      <h3>{label}</h3>
      {SETS.filter((p) => p.subject === id).map((p) => (
        <button key={p.id} type="button" aria-current={p.id === now ? 'true' : undefined} onClick={() => onPick(p.id)}>
          <span>{name(p)}{p.name && <i>{p.items.join(', ')}</i>}</span>
          {best[p.id] != null && <small className={best[p.id] === p.quiz.length ? 'is-right' : ''} aria-label={`Best score ${best[p.id]} of ${p.quiz.length}`}>{best[p.id]}/{p.quiz.length}</small>}
        </button>
      ))}
    </div>
  ))
}

const Choice = ({ p, onPick }) => (
  <div className="lk-choice" role="group" aria-label="Which one is it?">
    {p.items.map((s, i) => <button key={s} type="button" {...tone(p, i)} onClick={() => onPick(i)}>{s}</button>)}
  </div>
)

// a few quick lines beside the comparison
function Check({ p, onScore }) {
  const [picks, setPicks] = useState([])
  const box = useRef(null)
  const total = p.quiz.length
  const right = picks.filter((x, i) => x === p.quiz[i][1]).length
  const done = picks.length === total
  const pick = (x) => {
    const next = [...picks, x]
    setPicks(next)
    if (next.length === total) onScore(next.filter((y, i) => y === p.quiz[i][1]).length)
  }
  // the tapped button is gone after an answer: carry on from the next one
  useEffect(() => { if (picks.length) box.current.querySelector(done ? '.lk-score' : '.lk-choice button')?.focus({ preventScroll: true }) }, [picks.length, done])
  return (
    <section className="lk-check" ref={box} aria-label="Check yourself">
      <h3>Check yourself <small>{done ? `${right} of ${total} right` : `${picks.length + 1} of ${total}`}</small></h3>
      <ul>
        {picks.map((x, i) => {
          const [text, answer] = p.quiz[i]
          return <li key={text} {...tone(p, answer)}><span className={x === answer ? 'is-right' : 'is-wrong'} aria-label={x === answer ? 'Right' : 'Wrong'}>{x === answer ? '✓' : '✗'}</span><p>{text}</p><b>{p.items[answer]}</b></li>
        })}
      </ul>
      {done
        ? <p className="lk-score" tabIndex={-1}>{right === total ? 'All right. You will not mix these up.' : 'Read the lines marked ✗ once more.'} <button type="button" className="lk-link" onClick={() => setPicks([])}>Try again</button></p>
        : <div className="lk-ask" key={picks.length}><p aria-live="polite">{p.quiz[picks.length][0]}</p><Choice p={p} onPick={pick} /></div>}
    </section>
  )
}

function Learn({ p, go, best, onScore }) {
  const card = useRef(null)
  const sheet = useRef(null)
  const list = useRef(null)
  const at = SETS.indexOf(p)
  const next = SETS[at + 1], prev = SETS[at - 1]
  const open = (id) => {
    sheet.current?.close()
    go({ set: id })
    if (card.current.getBoundingClientRect().top < 0) card.current.scrollIntoView({ block: 'start' })
    card.current.querySelector('h2').focus({ preventScroll: true })
  }
  // keep the chosen set in sight in the list, without moving the page
  const reveal = (box) => {
    const b = box?.querySelector('[aria-current]')
    if (b) box.scrollTop += b.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2
  }
  useEffect(() => reveal(list.current), [p.id])
  const tried = SETS.filter((x) => best[x.id] != null).length
  const many = p.items.length
  const hook = <p className="lk-hook"><b>Remember</b>{p.hook}</p>
  return (
    <div className="lk-main">
      <aside className="lk-list" ref={list} aria-label="All sets">
        <p className="lk-tried">{tried ? `You checked ${tried} of ${COUNT}` : `${COUNT} sets`}<span><i style={{ width: `${(tried / COUNT) * 100}%` }} /></span></p>
        <Topics now={p.id} best={best} onPick={open} />
      </aside>

      <article className="lk-card" ref={card}>
        <button type="button" className="lk-open" onClick={() => { sheet.current.showModal(); reveal(sheet.current) }}><span><small>{at + 1} of {COUNT} · {SUBJECTS.find(([s]) => s === p.subject)[1]}</small>{name(p)}</span><em>All sets</em></button>
        <h2 tabIndex={-1} className="lk-hide">{name(p)}</h2>
        {many > 2 && <p className="lk-swipe">Swipe to see all {many}</p>}
        <div className={`lk-pics has-${many}`} key={p.id} tabIndex={many > 2 ? 0 : undefined} role="group" aria-label="Pictures">
          {p.items.map((s, i) => <figure key={s} {...tone(p, i)}><figcaption>{s}</figcaption><Pic p={p} i={i} label={s} /></figure>)}{many === 5 && hook}
        </div>
        {hook}
        <div className={`lk-body has-${many}`}>
          <table className={`lk-table${many > 2 ? ' is-many' : ''}`}>
            <thead><tr><th scope="col"><span className="lk-hide">Point</span></th>{p.items.map((s, i) => <th key={s} scope="col" {...tone(p, i)}>{s}</th>)}</tr></thead>
            <tbody>{p.rows.map(([what, ...vals]) => (
              <tr key={what} className={vals.length === 1 ? 'is-same' : ''}><th scope="row">{what}</th>{vals.length === 1
                ? <td colSpan={many}>{vals[0]}<small> · same for {many === 2 ? 'both' : 'all'}</small></td>
                : vals.map((v, i) => <td key={p.items[i]} data-name={p.items[i]} {...tone(p, i)}><span>{v}</span></td>)}</tr>
            ))}</tbody>
          </table>
          <div className="lk-side">
            <div className="lk-notes">
              <div className="lk-trap">
                <h3>UPSC trap</h3><p>{p.trap}</p>
                <p className="lk-pyq">{p.pyq.map((id) => <Link key={id} to={questionPath(id)}>UPSC {id.slice(0, 4)}, Q{Number(id.slice(-3))}</Link>)}</p>
              </div>
              <div className="lk-know"><h3>Also remember</h3><ul>{p.know.map((k) => <li key={k}>{k}</li>)}</ul></div>
            </div>
            <Check key={p.id} p={p} onScore={(n) => onScore(p.id, n)} />
          </div>
        </div>
        <footer>
          {prev ? <button type="button" className="lk-prev" aria-label={`Previous: ${name(prev)}`} onClick={() => open(prev.id)}>← Previous</button> : <span />}
          {next
            ? <button type="button" className="lk-next" onClick={() => open(next.id)}><small>Next</small>{name(next)} →</button>
            : <button type="button" className="lk-next" onClick={() => go({ view: 'game' })}><small>That was the last one</small>Play “Which one?” →</button>}
        </footer>
      </article>

      <dialog ref={sheet} className="lk-sheet" aria-label="All sets" onClick={(e) => { if (e.target === sheet.current) sheet.current.close() }}>
        <div>
          <p className="lk-sheet__top"><b>Pick a set</b><button type="button" onClick={() => sheet.current.close()}>Close</button></p>
          <Topics now={p.id} best={best} onPick={open} />
        </div>
      </dialog>
    </div>
  )
}

const Filter = ({ value, onChange }) => (
  <div className="lk-filter" role="group" aria-label="Subject">
    {[['', 'All'], ...SUBJECTS].map(([id, label]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>{label}</button>)}
  </div>
)

function All({ best, onOpen }) {
  const [subject, setSubject] = useState('')
  const sets = SETS.filter((p) => !subject || p.subject === subject), twos = sets.filter((p) => p.items.length === 2)
  // cards of two items share a line; one left alone takes the whole line, like a card of three
  const alone = twos.length % 2 ? twos.at(-1) : null
  const shape = (p) => p.items.length > 3 ? 'is-wide' : p.items.length === 3 || p === alone ? 'is-wide is-three' : ''
  return (
    <>
      <Filter value={subject} onChange={setSubject} />
      <div className="lk-grid">
        {sets.map((p) => (
          <button key={p.id} type="button" className={shape(p)} onClick={() => onOpen(p.id)}>
            {(p.name || p === alone) && <strong>{name(p)}</strong>}
            <span className={`lk-duo has-${p.items.length}`}>{p.items.map((s, i) => <span key={s} {...tone(p, i)}><Pic p={p} i={i} /><b>{s}</b></span>)}</span>
            <span className="lk-grid__hook">{p.hook}</span>
            {best[p.id] != null && <small className={best[p.id] === p.quiz.length ? 'is-right' : ''}>Your best: {best[p.id]} of {p.quiz.length}</small>}
          </button>
        ))}
      </div>
    </>
  )
}

const ROUND = 10
const shuffle = (list) => list.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x)
// a subject can have fewer than ten sets: then sets come again, with other lines
function newRound(subject) {
  const sets = SETS.filter((p) => !subject || p.subject === subject)
  const decks = sets.map((p) => ({ p, qs: shuffle(p.quiz) }))
  const out = []
  for (let turn = 0; out.length < ROUND; turn++) for (const d of shuffle(decks)) if (d.qs[turn] && out.length < ROUND) out.push({ p: d.p, text: d.qs[turn][0], answer: d.qs[turn][1] })
  return out
}

function Game({ onOpen }) {
  const [subject, setSubject] = useState('')
  const [round, setRound] = useState(() => newRound(''))
  const [picks, setPicks] = useState([])
  const [at, setAt] = useState(0)
  const go = useRef(null)
  const answered = picks.length > at
  useEffect(() => { if (!answered) return; go.current?.focus({ preventScroll: true }); go.current?.closest('.lk-after').scrollIntoView({ block: 'nearest' }) }, [answered])
  const ok = (i) => picks[i] === round[i].answer
  const score = picks.filter((_, i) => ok(i)).length
  const start = (s) => { setSubject(s); setRound(newRound(s)); setPicks([]); setAt(0) }
  const missed = useMemo(() => (at === ROUND ? round.filter((q, i) => picks[i] !== q.answer) : []), [at, round, picks])
  const q = round[at]
  return (
    <>
      <Filter value={subject} onChange={start} />
      <div className="lk-game">
        <div className="lk-bar" aria-hidden>{round.map((_, i) => <i key={i} className={i < picks.length ? (ok(i) ? 'is-ok' : 'is-no') : i === at ? 'is-now' : ''} />)}</div>
        {!q ? (
          <>
            <h2>{score} of {ROUND}</h2>
            <p>{missed.length ? 'Look at these again. Each one opens its set.' : 'All right. The look-alikes can’t fool you.'}</p>
            {missed.map((m) => <button key={m.text + m.p.id} type="button" className="lk-miss" onClick={() => onOpen(m.p.id)}><span><small>{m.text}</small>{m.p.items[m.answer]}</span><em>Open →</em></button>)}
            <button type="button" className="lk-next" onClick={() => start(subject)}>Ten new questions</button>
          </>
        ) : (
          <>
            <small>Question {at + 1} of {ROUND} · {q.p.name || 'Which one is it?'}</small>
            <h2 key={at}>{q.text}</h2>
            <div className={`lk-cards${answered ? ' is-done' : ''}`}>
              {q.p.items.map((s, i) => (!answered || q.p.items.length === 2 || i === q.answer || i === picks[at]) && (
                <button key={`${at}${s}`} type="button" disabled={answered} style={tone(q.p, i).style} className={`lk-i${i}${answered && i === q.answer ? ' is-it' : ''}${answered && i === picks[at] && !ok(at) ? ' is-miss' : ''}`} onClick={() => setPicks([...picks, i])}>
                  {answered && <Pic p={q.p} i={i} />}<b>{s}</b>{answered && i === q.answer && <em>✓ This one</em>}{answered && i === picks[at] && !ok(at) && <em>✗ You said</em>}
                </button>
              ))}
            </div>
            {answered && (
              <div className="lk-after" aria-live="polite">
                <p><b className={ok(at) ? 'is-right' : 'is-wrong'}>{ok(at) ? 'Right. ' : `No, it is ${q.p.items[q.answer]}. `}</b>{q.p.hook}</p>
                <button ref={go} type="button" className="lk-next" onClick={() => setAt(at + 1)}>{at + 1 === ROUND ? 'See the score' : 'Next question'}</button>
                <button type="button" className="lk-link" onClick={() => onOpen(q.p.id)}>Compare them</button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}

export default function LookalikesPage() {
  const [params, setParams] = useSearchParams()
  const [best, setBest] = useState(readBest)
  const [fromGame, setFromGame] = useState(false)
  const view = VIEWS.some(([v]) => v === params.get('view')) ? params.get('view') : 'learn'
  const p = SETS.find((x) => x.id === params.get('set')) || SETS[0]
  // moving between views can be undone with Back; moving between sets doesn't fill up the history
  const go = ({ view: v = 'learn', set = p.id }) => {
    const q = {}
    if (v !== 'learn') q.view = v
    if (set !== SETS[0].id) q.set = set
    setParams(q, { replace: v === view, preventScrollReset: true })
  }
  const show = (v) => { setFromGame(false); go({ view: v }) }
  const score = (id, n) => {
    const next = { ...best, [id]: Math.max(n, best[id] ?? 0) }
    setBest(next)
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private window */ }
  }
  const visit = (set, game) => { setFromGame(game); go({ set }); window.scrollTo(0, 0) }
  const panel = (id, body) => <section key={id} className="lk-panel" aria-label={VIEWS.find(([v]) => v === id)[1]} hidden={view !== id}>{body}</section>
  return (
    <div className="page lk">
      <header className="lk-hero">
        <p className="eyebrow"><Link to="/essentials">Essentials</Link> · Look-alikes</p>
        <h1 className="display">Look-alikes</h1>
        <p>Things that UPSC loves to swap, side by side. See the difference first, then test yourself.</p>
      </header>
      <nav className="lk-tabs" aria-label="Look-alikes">
        {VIEWS.map(([v, label]) => <button key={v} type="button" aria-current={v === view ? 'page' : undefined} onClick={() => show(v)}>{label}</button>)}
      </nav>
      {panel('learn', <>
        {fromGame && <button type="button" className="lk-back" onClick={() => show('game')}>← Back to your game</button>}
        <Learn p={p} go={go} best={best} onScore={score} />
      </>)}
      {panel('all', <All best={best} onOpen={(id) => visit(id, false)} />)}
      {panel('game', <Game onOpen={(id) => visit(id, true)} />)}
    </div>
  )
}
