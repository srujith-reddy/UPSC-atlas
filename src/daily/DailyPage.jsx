import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '../AccountContext.jsx'
import { useData } from '../getData.js'
import { myGroups } from '../groups/api.js'
import { noteMistake, QuestionCard } from '../pages/Pyq.jsx'
import { useAnswerKeys } from '../practice/kit.jsx'
import { loadDailyBoard, recordRound, sendRound } from '../progress.js'
import { useQuiet } from '../support.js'
import Spinner from '../Spinner.jsx'
import { dayNumber, msToNext, SIZE, today } from './day.js'
import { dailySet } from './pick.js'
import { abandonedLine, quitLine } from './quit.js'
import { roast } from './roast.js'
import { readDaily, streakOf, writeDaily } from './store.js'
import { useDaily } from './useDaily.js'
import './daily.css'

const L = 'abcd'
const MAP = '/data/daily/map.json'
const longDate = (date) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })

export default function DailyPage() {
  const [date, setDate] = useState(() => today())
  return <Day key={date} date={date} onNewDay={() => { setDate(today()); window.scrollTo({ top: 0 }) }} />
}

function Day({ date, onNewDay }) {
  const { user } = useAccount()
  const { saved, ready } = useDaily()
  const [bank, bankFailed] = useData('/data/pyq/gs.json')
  const [map, mapFailed] = useData(MAP)
  const set = useMemo(() => (bank && map ? dailySet(date, bank, map) : null), [bank, map, date])
  const [picks, setPicks] = useState(() => { const { now } = readDaily(); return now?.date === date ? now.picks : [] })
  const [at, setAt] = useState(() => picks.length)   // the question on screen; SIZE = the result
  const [left] = useState(() => leftLine(date))   // a word for whoever walked out halfway
  const [start] = useState(at)
  // played already, on this device or on another one: straight to the result
  const played = at < SIZE && (saved[date] != null || (!picks.length && readDaily().days[date] != null))
  useQuiet(at < SIZE && !played)   // no support card over the answers
  const ids = set?.map((q) => q.id).join()

  // a set changed by an update to the site: answers to the old one do not fit, unless it was already finished
  useEffect(() => {
    if (!ids) return
    const { now } = readDaily()
    if (now?.date === date && now.ids !== ids && now.picks.length < SIZE) { setPicks([]); setAt(0) }
  }, [ids, date])

  if (bankFailed || mapFailed) return <Shell date={date}><p className="d10-note" role="alert">Today’s questions could not be loaded. Check your connection and <button type="button" className="link" onClick={() => location.reload()}>try again</button>.</p></Shell>
  if (!set || (!ready && at < SIZE && !picks.length)) return <Shell date={date}><Spinner /></Shell>

  function answer(i) {
    if (picks[at] != null || at >= SIZE) return
    const next = [...picks, i], q = set[at]
    setPicks(next)
    if (q.type === 'pyq') noteMistake(q.q, L[i], 'gs', 'Daily 10')
    const marks = next.map((p, k) => p === set[k].right), now = { date, ids, picks: next, marks, sent: false }
    if (next.length < SIZE) { writeDaily({ now }); return }
    const right = marks.filter(Boolean).length
    recordRound(`daily:${date}`, right, SIZE, right * 10)
    writeDaily({ now: { ...now, sent: Boolean(user) }, days: { ...readDaily().days, [date]: right } })
  }
  const next = () => { setAt((n) => n + 1); window.scrollTo({ top: 0 }) }

  if (at >= SIZE || played) return <Shell date={date}><Result date={date} set={set} ids={ids} user={user} saved={saved} onNewDay={onNewDay} /></Shell>
  return (
    <Shell date={date} intro={at === 0}>
      {left && at === start && <p className="d10-quit">{left}</p>}
      <Marks picks={picks} set={set} at={at} />
      <Question key={at} q={set[at]} pick={picks[at]} onPick={answer} onNext={next} last={at === SIZE - 1} />
    </Shell>
  )
}

// today's set left open, or the last one never finished
function leftLine(date) {
  const { now } = readDaily(), n = now?.picks.length
  if (!n || n >= SIZE) return ''
  return (now.date === date ? quitLine : abandonedLine)(n, dayNumber(date))
}

function Shell({ date, intro, children }) {
  return (
    <div className="page d10">
      <header className="d10-head">
        <p className="eyebrow"><Link to="/prelims">Prelims</Link></p>
        <h1 className="display">Daily 10</h1>
        <p className="d10-when">No. {dayNumber(date)} · {longDate(date)}</p>
        {intro && <p className="lede">Ten questions, the same for everyone today: seven from past Prelims papers, two on the Constitution and one on the map. Your first tap is your answer, and your score gets roasted at the end.</p>}
      </header>
      {children}
    </div>
  )
}

function Marks({ picks, set, at }) {
  return (
    <ol className="d10-marks" aria-label={`Question ${at + 1} of ${SIZE}`}>
      {set.map((q, i) => <li key={q.id} className={`${picks[i] == null ? '' : picks[i] === q.right ? 'is-right' : 'is-wrong'}${i === at ? ' is-at' : ''}`} />)}
    </ol>
  )
}

function Question({ q, pick, onPick, onNext, last }) {
  const done = pick != null
  const next = useRef(null)
  useAnswerKeys(q.options.length, onPick, done ? onNext : null, true)
  useEffect(() => { if (done) next.current?.focus({ preventScroll: true }) }, [done])
  return (
    <>
      <Card q={q} pick={pick} onPick={onPick} />
      <div className="d10-next">
        {done && <>
          <span role="status" className={pick === q.right ? 'is-right' : 'is-wrong'}>{pick === q.right ? 'Correct' : `Not quite. The answer is (${L[q.right]}).`}</span>
          <button ref={next} type="button" className="btn btn--primary" onClick={onNext}>{last ? 'See my score' : 'Next question'}</button>
        </>}
      </div>
    </>
  )
}

function Card({ q, pick, onPick }) {
  const done = pick != null
  if (q.type === 'pyq') return <QuestionCard q={q.q} paper="gs" big chosen={done ? L[pick] : undefined} testMode={done ? undefined : 'active'} onAnswer={(_, letter) => onPick(L.indexOf(letter))} />
  return (
    <article className={`qcard qcard--big${done ? '' : ' qcard--test'}`}>
      <header className="qcard__head"><span className="tag tag--subject">{q.tag}</span></header>
      <div className="qcard__stem">
        <p>{q.prompt}</p>
        {q.statement && <p className="d10-said">{q.statement}</p>}
      </div>
      {q.type === 'map' && <IndiaMap x={q.x} y={q.y} />}
      <ol className="qcard__opts">
        {q.options.map((o, i) => (
          <li key={o}>
            <button type="button" aria-pressed={pick === i} onClick={() => onPick(i)}
              className={`opt${pick === i ? ' is-chosen' : ''}${done && i === q.right ? ' is-correct' : ''}${done && pick === i && i !== q.right ? ' is-wrong' : ''}`}>
              <span className="opt__l">{L[i]}</span><span className="opt__text">{o}</span>{!done && <span className="opt__indicator" aria-hidden />}
            </button>
          </li>
        ))}
      </ol>
      {done && <section className="qcard__explain" aria-label="Explanation"><h4>Why ({L[q.right]})</h4><p>{q.why}</p></section>}
    </article>
  )
}

function IndiaMap({ x, y }) {
  const [map] = useData(MAP)
  if (!map) return null
  return (
    <svg className="d10-map" viewBox={`0 0 ${map.size[0]} ${map.size[1]}`} role="img" aria-label="Map of India with one place marked">
      <path className="d10-map__land" d={map.outline} />
      <path className="d10-map__states" d={map.states} />
      <circle className="d10-map__ring" cx={x} cy={y} r="15" />
      <circle className="d10-map__dot" cx={x} cy={y} r="6" />
    </svg>
  )
}

function Result({ date, set, ids, user, saved, onNewDay }) {
  const [local] = useState(readDaily)
  const days = { ...local.days, ...saved }
  const now = local.now?.date === date && local.now.picks.length === SIZE ? local.now : null   // null: the set was played elsewhere
  const [sent, setSent] = useState(Boolean(now?.sent))
  const marks = now?.marks || [], right = days[date] ?? marks.filter(Boolean).length
  const same = marks.filter(Boolean).length === right && now   // this device's answers are the ones that count
  const streak = streakOf(days, date)
  const line = roast(right, dayNumber(date))
  const [wait, setWait] = useState(() => msToNext())
  const [copied, setCopied] = useState('')
  useEffect(() => { const t = setInterval(() => setWait(msToNext()), 20_000); return () => clearInterval(t) }, [])
  // finished signed out, then signed in: the score joins the board now
  useEffect(() => {
    if (!user || sent || !now || right == null || saved[date] != null) return
    sendRound(`daily:${date}`, right, SIZE, right * 10).then((ok) => { if (ok) { writeDaily({ now: { ...now, sent: true } }); setSent(true) } })
  }, [user, sent]) // eslint-disable-line react-hooks/exhaustive-deps

  async function share() {
    const text = `UPSCAtlas Daily 10, No. ${dayNumber(date)}: ${right}/${SIZE}\n${same ? `${marks.map((m) => (m ? '🟩' : '🟥')).join('')}\n` : ''}${line}\nhttps://upscatlas.in/prelims/daily`
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ text })
      else { await navigator.clipboard.writeText(text); setCopied('Copied. Paste it in your group.') }
    } catch (e) { if (e?.name !== 'AbortError') setCopied('Could not copy the result.') }
  }
  const mins = Math.ceil(wait / 6e4), over = today() !== date
  return (
    <>
      <section className="d10-score" aria-label="Your result">
        <div className="d10-score__top">
          <Ring right={right} />
          <div>
            <p className="d10-score__k">Your result</p>
            <p className="d10-roast">{line}</p>
          </div>
        </div>
        <dl className="d10-stats">
          <div><dt>Correct</dt><dd>{right}</dd></div>
          <div><dt>Wrong</dt><dd>{SIZE - right}</dd></div>
          <div><dt>Streak</dt><dd>{streak} <small>{streak === 1 ? 'day' : 'days'}</small></dd></div>
          <div><dt>Next set</dt><dd>{over ? 'Ready' : <>{mins >= 60 && <>{Math.floor(mins / 60)} <small>h</small> </>}{mins % 60} <small>min</small></>}</dd></div>
        </dl>
        {!now && <p className="d10-note d10-else">You played today’s set on another device, so your answers are not shown here.</p>}
        {same && now.ids === ids && (
          <ul className="d10-areas" aria-label="Result by subject">
            {set.map((q, i) => <li key={q.id}><Tick ok={marks[i]} />{q.type === 'pyq' ? q.q.subject : q.tag}</li>)}
          </ul>
        )}
        <div className="d10-score__acts">
          {over && <button type="button" className="btn btn--primary" onClick={onNewDay}>Play today’s set</button>}
          <button type="button" className={over ? 'btn' : 'btn btn--primary'} onClick={share}>Share result</button>
          {copied && <span className="d10-note" role="status">{copied}</span>}
        </div>
      </section>

      <Board date={date} user={user} refresh={sent} />

      {now?.ids === ids && (
        <section className="d10-review">
          <h2 className="section-title">Your answers</h2>
          {set.map((q, i) => <Review key={q.id} q={q} n={i + 1} pick={now.picks[i]} />)}
        </section>
      )}
    </>
  )
}

function Ring({ right }) {
  return (
    <div className="d10-ring" role="img" aria-label={`${right} of ${SIZE} correct`}>
      <svg viewBox="0 0 100 100" aria-hidden>
        <circle cx="50" cy="50" r="44" />
        {right > 0 && <circle className="is-on" cx="50" cy="50" r="44" pathLength="100" strokeDasharray={`${right * (100 / SIZE)} 100`} transform="rotate(-90 50 50)" />}
      </svg>
      <p aria-hidden><strong>{right}</strong><small>of {SIZE}</small></p>
    </div>
  )
}

const Tick = ({ ok }) => (
  <span className={`d10-tick ${ok ? 'is-right' : 'is-wrong'}`}>
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden><path d={ok ? 'M3.5 8.5l3 3 6-7' : 'M4.5 4.5l7 7m0-7-7 7'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    <span className="sr-only">{ok ? 'Right' : 'Wrong'}</span>
  </span>
)

function Review({ q, n, pick }) {
  const [open, setOpen] = useState(false)
  const line = q.type === 'pyq' ? q.q.stem.replace(/\s+/g, ' ') : [q.prompt, q.statement].filter(Boolean).join(' ')
  return (
    <details onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary><Tick ok={pick === q.right} /><span className="d10-review__q">{n}. {line}</span></summary>
      {open && <Card q={q} pick={pick} onPick={() => {}} />}
    </details>
  )
}

export function Board({ date, user, refresh }) {
  const [groups, setGroups] = useState([])
  const [scope, setScope] = useState('')          // '' = everyone, or a group's id
  const [boards, setBoards] = useState({})        // scope -> rows, or 'failed'
  const [again, setAgain] = useState(0)
  useEffect(() => { if (user) myGroups().then((g) => setGroups(g || [])).catch(() => {}) }, [user])
  useEffect(() => {
    if (!user) return
    let live = true
    // a moment for the score just sent to arrive
    const t = setTimeout(() => loadDailyBoard(date, scope || null)
      .then((r) => { if (live) setBoards((b) => ({ ...b, [scope]: r || [] })) })
      .catch(() => { if (live) setBoards((b) => ({ ...b, [scope]: 'failed' })) }), 700)
    return () => { live = false; clearTimeout(t) }
  }, [user, scope, date, refresh, again])
  const rows = boards[scope]
  return (
    <section className="dash__panel lb d10-board">
      <div className="dash__panelhead"><h2>Today’s leaderboard</h2>{rows?.[0]?.players > 0 && <span className="d10-note">{Number(rows[0].players).toLocaleString('en-IN')} played</span>}</div>
      {!user ? <div className="dash__empty"><p>Sign in to put today’s score on the board and compare with your study groups.</p><Link className="btn btn--primary" to="/account">Sign in, it’s free</Link></div> : <>
        {groups.length > 0 && (
          <div className="lb__scope" role="group" aria-label="Who to compare with">
            {[{ id: '', name: 'Everyone' }, ...groups].map((g) => <button key={g.id} type="button" aria-pressed={scope === g.id} className={scope === g.id ? 'is-on' : ''} onClick={() => setScope(g.id)}>{g.name}</button>)}
          </div>
        )}
        {rows === 'failed' ? <p className="d10-note">The board could not be loaded. <button type="button" className="link" onClick={() => { setBoards((b) => ({ ...b, [scope]: undefined })); setAgain((n) => n + 1) }}>Try again</button></p>
          : !rows ? <p className="dash__empty" role="status">Loading…</p>
          : !rows.length ? <p className="dash__empty">No scores here yet today.</p>
          : <ol className="lb__list">
              {rows.map((r, i) => (
                <li key={i} className={`lb__row${r.is_me ? ' is-me' : ''}${r.rank <= 3 ? ` is-top is-top${r.rank}` : ''}`}>
                  <span className="lb__rank">{r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : `#${r.rank}`}</span>
                  <span className="lb__name">{r.name}{r.is_me && <em>You</em>}</span>
                  <span className="lb__value">{r.correct} <small>of {SIZE}</small></span>
                </li>
              ))}
            </ol>}
        <p className="lb__note">Your first finished set of the day counts. {groups.length === 0 && <><Link to="/groups">Make a study group</Link> to see a board with just your friends.</>}</p>
      </>}
    </section>
  )
}
