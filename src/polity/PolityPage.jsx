import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { questionPath } from '../pyqLinks.js'
import { ACTORS, GROUPS, MAJORITY, PROCESSES, REMOVALS, USED_FOR, VOTES } from './data.js'
import '../economy/economy.css'
import './polity.css'

// Polity: how it works (/essentials/polity). Four views (?view=): a process step by step with a real case beside each step
// (?p=money), a vote calculator for the four majorities, a table of who can be removed and how, and a mixed test.
// The layout and the ec- classes come from the Economy page. All views stay mounted, so a test is not lost.

const VIEWS = [['learn', 'Learn'], ['votes', 'Will it pass?'], ['removal', 'Who removes whom'], ['test', 'Test']]
const KEY = 'atlas_polity_how'
const readBest = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }

const ICON = {
  ls: 'M3 19h18M5 19v-6M9.7 19v-6M14.3 19v-6M19 19v-6M3 13h18M6 13a6 6 0 0 1 12 0M12 7V4',
  rs: 'M3 19h18M5 19v-7M9.7 19v-7M14.3 19v-7M19 19v-7M3 12h18M4 12l8-7 8 7',
  both: 'M2 19h20M4 19v-6M9 19v-6M15 19v-6M20 19v-6M2.500 13h8M13.500 13h8M3.500 13a3 3 0 0 1 6 0M14.500 13l3-4 3 4',
  pres: 'M12 4l2.300 4.900 5.300.7-3.900 3.700 1 5.300L12 16l-4.700 2.600 1-5.300-3.900-3.700 5.300-.7z',
  gov: 'M4 20V9l8-5 8 5v11M9 20v-6h6v6M3 20h18',
  cab: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  spk: 'M13.500 4.500l5 5M10 8l5 5M11.800 6.200l5 5M12 10.500L4.500 18M13 20h7',
  sc: 'M12 4v16M8 20h8M5 7h14M5 7l-2.500 6h5zM19 7l-2.500 6h5z',
  ec: 'M5 11h14v9H5zM8 11V4h8v7M10 7h4M9 14h6',
  mp: 'M12 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM5 20c0-4 3-6 7-6s7 2 7 6',
  st: 'M12 21c4-5 6-8 6-11a6 6 0 0 0-12 0c0 3 2 6 6 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  desk: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7',
  people: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c0-3 2.500-5 6-5s6 2 6 5M16 5.500a3 3 0 0 1 0 5.500M17 14c2.500.4 4 2 4 5',
}
// a “what if” that is a full sentence of its own, and not the result of a failed step
const NOTE = /^(If |Even |Without |A |There |Things |The President can )/
const Icon = ({ who }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[who]} /></svg>

function Pyqs({ ids }) {
  if (!ids.length) return null
  return (
    <p className="ec-pyq"><span>Asked in</span>
      {ids.map((id) => <Link key={id} to={questionPath(id)}>UPSC {id.slice(0, 4)}, Q{Number(id.slice(-3))}</Link>)}
    </p>
  )
}

function TrueFalse({ onPick }) {
  return (
    <div className="ec-guess po-tf" role="group" aria-label="True or false?">
      {[true, false].map((v) => <button key={String(v)} type="button" onClick={() => onPick(v)}>{v ? 'True' : 'False'}</button>)}
    </div>
  )
}

const Verdict = ({ pick, line: [, answer, why] }) => (
  <p><b className={pick === answer ? 'is-right' : 'is-wrong'}>{pick === answer ? 'Right.' : 'Not right.'} It is {answer ? 'true' : 'false'}.</b> {why}</p>
)

function Topics({ now, best, onPick }) {
  return GROUPS.map(([id, label]) => (
    <div key={id} className="ec-group">
      <h3>{label}</h3>
      {PROCESSES.filter((x) => x.group === id).map((x) => (
        <button key={x.id} type="button" aria-current={x.id === now ? 'true' : undefined} onClick={() => onPick(x.id)}>
          <span>{x.name}</span>
          {best[x.id] != null && <small className={best[x.id] === x.check.length ? 'is-right' : ''} aria-label={`Best score ${best[x.id]} of ${x.check.length}`}>{best[x.id]}/{x.check.length}</small>}
        </button>
      ))}
    </div>
  ))
}

function Check({ p, onScore }) {
  const [picks, setPicks] = useState({})
  const n = p.check.length
  const pick = (i, v) => {
    const next = { ...picks, [i]: v }
    setPicks(next)
    if (Object.keys(next).length === n) onScore(p.check.filter((c, k) => c[1] === next[k]).length)
  }
  const done = Object.keys(picks).length === n
  return (
    <section className="po-check">
      <h3>Check yourself</h3>
      <ol>
        {p.check.map((line, i) => (
          <li key={line[0]} aria-live="polite">
            <strong>{line[0]}</strong>
            {picks[i] == null ? <TrueFalse onPick={(v) => pick(i, v)} /> : <Verdict pick={picks[i]} line={line} />}
          </li>
        ))}
      </ol>
      {done && <p className="ec-score"><b>{p.check.filter((c, k) => c[1] === picks[k]).length} of {n} right.</b><button type="button" className="ec-link" onClick={() => setPicks({})}>Try again</button></p>}
    </section>
  )
}

function Learn({ p, go, best, onScore, real, setReal }) {
  const card = useRef(null)
  const sheet = useRef(null)
  const list = useRef(null)
  const at = PROCESSES.indexOf(p)
  const next = PROCESSES[at + 1], prev = PROCESSES[at - 1]
  const open = (id) => {
    sheet.current?.close()
    go({ p: id })
    if (card.current.getBoundingClientRect().top < 0) card.current.scrollIntoView({ block: 'start' })
    card.current.querySelector('h2').focus({ preventScroll: true })
  }
  const reveal = (box) => {
    const b = box?.querySelector('[aria-current]')
    if (b) box.scrollTop += b.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2
  }
  useEffect(() => reveal(list.current), [p.id])
  const tried = PROCESSES.filter((x) => best[x.id] != null).length
  return (
    <div className="ec-main">
      <aside className="ec-list" ref={list} aria-label="All processes">
        <p className="ec-tried">{tried ? `You checked ${tried} of ${PROCESSES.length}` : `${PROCESSES.length} processes`}<span><i style={{ width: `${(tried / PROCESSES.length) * 100}%` }} /></span></p>
        <Topics now={p.id} best={best} onPick={open} />
      </aside>

      <article className="ec-chain" ref={card}>
        <button type="button" className="ec-pick" onClick={() => { sheet.current.showModal(); reveal(sheet.current) }}><span><small>{at + 1} of {PROCESSES.length}</small>{p.name}</span><em>All</em></button>
        <header>
          <small>{at + 1} of {PROCESSES.length} · {GROUPS.find(([g]) => g === p.group)[1]}</small>
          <h2 tabIndex={-1}>{p.name}</h2>
          <p>{p.start}</p>
        </header>
        <p className="po-law">{p.law}</p>
        <label className="ec-mode"><input type="checkbox" role="switch" checked={real} onChange={(e) => setReal(e.target.checked)} /><i aria-hidden /><span>Show the example at each step</span></label>
        <div className="ec-body">
          <div>
            {real && <p className="po-case"><span>Example</span><b>{p.case}</b></p>}
            <ol className="ec-flow po-flow">
              {p.steps.map(([who, title, art, vote, rule, eg, fail], i) => (
                <li key={title}>
                  <i className="ec-node" aria-hidden><Icon who={who} /></i>
                  <div className="ec-flow__what"><strong>{title}</strong></div>
                  <small className="po-by">{ACTORS[who]} · {art}</small>
                  <p>{rule}</p>
                  {vote && <p className="po-vote"><b>{MAJORITY[vote][0]}</b>{p.steps.findIndex((s) => s[3] === vote) === i && !/two-thirds/i.test(rule) && MAJORITY[vote][1]}</p>}
                  {real && eg && <p className="po-eg">{eg}</p>}
                  {fail && <p className="po-fail"><b>{NOTE.test(fail) ? 'Note:' : 'If not:'}</b> {fail}</p>}
                </li>
              ))}
            </ol>
          </div>
          <aside>
            <div className="ec-notes">
              <p className="ec-trap"><b>UPSC trap</b>{p.trap}</p>
              <div className="po-more"><b>More examples</b><dl>{p.more.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
            </div>
            <Check key={p.id} p={p} onScore={(n) => onScore(p.id, n)} />
            <Pyqs ids={p.pyq} />
          </aside>
        </div>
        <footer>
          {prev ? <button type="button" className="ec-prev" aria-label={`Previous: ${prev.name}`} onClick={() => open(prev.id)}>← Previous</button> : <span />}
          {next
            ? <button type="button" className="ec-next" onClick={() => open(next.id)}><small>Next</small>{next.name} →</button>
            : <button type="button" className="ec-next" onClick={() => go({ view: 'test' })}><small>That was the last one</small>Take the test →</button>}
        </footer>
      </article>

      <dialog ref={sheet} className="ec-sheet" aria-label="All processes" onClick={(e) => { if (e.target === sheet.current) sheet.current.close() }}>
        <div>
          <p className="ec-sheet__top"><b>Pick a process</b><button type="button" onClick={() => sheet.current.close()}>Close</button></p>
          <Topics now={p.id} best={best} onPick={open} />
        </div>
      </dialog>
    </div>
  )
}

// The same vote, tested against all four majorities
function Votes() {
  const [v, setV] = useState({ total: 543, empty: 3, yes: 300, no: 180 })
  const [real, setReal] = useState(null)
  const now = v.total - v.empty
  const away = now - v.yes - v.no
  const set = (k, x) => {
    setReal(null)
    setV((o) => {
      const n = { ...o, [k]: x }
      if (k === 'total') return { total: x, empty: 0, yes: Math.round(x * 0.55), no: Math.round(x * 0.3) }
      const room = n.total - n.empty
      // the vote that was not moved gives way when the House is full
      if (n.yes + n.no > room) { if (k === 'yes') n.no = Math.max(0, room - n.yes); else n.yes = Math.max(0, room - n.no) }
      n.yes = Math.min(n.yes, room); n.no = Math.min(n.no, room - n.yes)
      return n
    })
  }
  const counts = { total: v.total, now, yes: v.yes, no: v.no }
  const slider = (k, label, max) => (
    <label className={`po-slide is-${k}`}><span>{label}<b>{v[k]}</b></span><input type="range" min="0" max={max} value={v[k]} onChange={(e) => set(k, Number(e.target.value))} /></label>
  )
  return (
    <>
      <h2>Will it pass?</h2>
      <p>Move the votes and see which majorities are met. Members who stay away change the answer more than you may think.</p>
      <div className="po-calc">
        <div className="po-calc__in">
          <div className="ec-ways" role="group" aria-label="Which House?">
            {[[543, 'Lok Sabha'], [245, 'Rajya Sabha']].map(([t, l]) => <button key={t} type="button" aria-pressed={(v.total > 300) === (t > 300)} onClick={() => set('total', t)}>{l}</button>)}
          </div>
          <div className="po-house" role="img" aria-label={`${v.yes} yes, ${v.no} no, ${away} did not vote, ${v.empty} seats empty, out of ${v.total}`}>
            <i className="is-yes" style={{ flexGrow: v.yes }} /><i className="is-no" style={{ flexGrow: v.no }} /><i className="is-away" style={{ flexGrow: away }} /><i className="is-empty" style={{ flexGrow: v.empty }} />
          </div>
          {slider('yes', 'Yes', now)}
          {slider('no', 'No', now)}
          {slider('empty', 'Empty seats', 40)}
          <p className="po-away">The House has {v.total} seats. {away} {away === 1 ? 'member' : 'members'} did not vote.</p>
          <h3>Try a real vote</h3>
          <div className="po-real">
            {VOTES.map((r, i) => <button key={r[0]} type="button" aria-pressed={real === i} onClick={() => { setReal(i); setV({ total: r[1], empty: 0, yes: r[2], no: r[3] }) }}>{r[0]}</button>)}
          </div>
          {real != null && <p className="po-eg" aria-live="polite">{VOTES[real][5]}</p>}
        </div>
        <div className="po-rules">
          {Object.entries(MAJORITY).map(([k, [name, rule, need]]) => {
            const n = need(counts), ok = v.yes >= n
            return (
              <article key={k} className={`${ok ? 'is-ok' : 'is-no'}${real != null && VOTES[real][4] === k ? ' is-used' : ''}`}>
                <h3>{name}<span>{ok ? '✓ Passes' : '✗ Fails'}</span></h3>
                <p>{rule}.</p>
                <div className="po-need" aria-hidden><i style={{ width: `${(v.yes / v.total) * 100}%` }} /><em style={{ left: `${(n / v.total) * 100}%` }} /></div>
                <p><b>Needs {n}, has {v.yes}.</b> {real != null && VOTES[real][4] === k && 'This was the rule for this vote.'}</p>
                <small>Used for: {USED_FOR[k]}.</small>
              </article>
            )
          })}
        </div>
      </div>
    </>
  )
}

const COLS = ['Who starts it', 'Ground', 'Majority', 'Last step', 'Used?']
function Removal() {
  return (
    <>
      <h2>Who removes whom</h2>
      <p>UPSC mixes these up. Read the majority column first.</p>
      <div className="po-table" tabIndex={0} role="region" aria-label="Table of removals">
        <table>
          <thead><tr><th scope="col">Office</th>{COLS.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
          <tbody>
            {REMOVALS.map(([office, ...cells]) => (
              <tr key={office}><th scope="row">{office}<small>Article {cells[5]}</small></th>{cells.slice(0, 5).map((x, i) => <td key={COLS[i]} data-k={COLS[i]}>{x}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

const ROUND = 10
// ten statements, each from a different process
const newRound = () => PROCESSES.map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).slice(0, ROUND)
  .map(([, p]) => ({ p, line: p.check[Math.floor(Math.random() * p.check.length)] }))

function Test({ onOpen }) {
  const [round, setRound] = useState(newRound)
  const [picks, setPicks] = useState([])
  const [at, setAt] = useState(0)
  const go = useRef(null)
  const answered = picks.length > at
  useEffect(() => { if (answered) go.current?.focus({ preventScroll: true }) }, [answered])
  const ok = (i) => picks[i] === round[i].line[1]
  const missed = useMemo(() => round.filter((x, i) => i < picks.length && picks[i] !== x.line[1]), [round, picks])
  const bar = <div className="ec-bar" aria-hidden>{round.map((_, i) => <i key={i} className={i < picks.length ? (ok(i) ? 'is-ok' : 'is-no') : i === at ? 'is-now' : ''} />)}</div>
  if (at === ROUND) {
    return (
      <div className="ec-test">
        {bar}
        <h2>{ROUND - missed.length} of {ROUND}</h2>
        <p>{missed.length ? 'Look at these again. Each one opens its full process.' : 'All right. You know how it works.'}</p>
        {missed.map(({ p, line }) => (
          <button key={p.id} type="button" className="ec-miss" onClick={() => onOpen(p.id)}><span><small>{p.name}</small>{line[0]}</span><em>Open →</em></button>
        ))}
        <button type="button" className="ec-next" onClick={() => { setRound(newRound()); setPicks([]); setAt(0) }}>Ten new statements</button>
      </div>
    )
  }
  const { p, line } = round[at]
  return (
    <div className="ec-test">
      {bar}
      <small>Statement {at + 1} of {ROUND} · {p.name}</small>
      <h2>True or false?</h2>
      <div key={at} className="ec-ask" aria-live="polite">
        <strong>{line[0]}</strong>
        {answered ? <Verdict pick={picks[at]} line={line} /> : <TrueFalse onPick={(x) => setPicks([...picks, x])} />}
      </div>
      {answered && (
        <div className="ec-test__go">
          <button ref={go} type="button" className="ec-next" onClick={() => setAt(at + 1)}>{at + 1 === ROUND ? 'See the score' : 'Next statement'}</button>
          <button type="button" className="ec-link" onClick={() => onOpen(p.id)}>See the whole process</button>
        </div>
      )}
    </div>
  )
}

export default function PolityPage() {
  const [params, setParams] = useSearchParams()
  const [real, setReal] = useState(true)
  const [best, setBest] = useState(readBest)
  const [fromTest, setFromTest] = useState(false)
  const view = VIEWS.some(([v]) => v === params.get('view')) ? params.get('view') : 'learn'
  const p = PROCESSES.find((x) => x.id === params.get('p')) || PROCESSES[0]
  // moving between views can be undone with Back; moving between processes doesn't fill up the history
  const go = ({ view: v = 'learn', p: id = p.id }) => {
    const q = {}
    if (v !== 'learn') q.view = v
    if (id !== PROCESSES[0].id) q.p = id
    setParams(q, { replace: v === view, preventScrollReset: true })
  }
  const show = (v) => { setFromTest(false); go({ view: v }) }
  const score = (id, n) => {
    const next = { ...best, [id]: Math.max(n, best[id] ?? 0) }
    setBest(next)
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private window */ }
  }
  const panel = (id, body) => <section key={id} className="ec-panel" aria-label={VIEWS.find(([v]) => v === id)[1]} hidden={view !== id}>{body}</section>
  return (
    <div className="page ec po">
      <header className="ec-hero">
        <p className="eyebrow"><Link to="/essentials">Essentials</Link> · Polity</p>
        <h1 className="display">Polity: how it works</h1>
        <p>Pick a process and follow it step by step: who acts, which Article, what majority, and what really happened in one case.</p>
      </header>
      <nav className="ec-tabs po-tabs" aria-label="Polity">
        {VIEWS.map(([v, label]) => <button key={v} type="button" aria-current={v === view ? 'page' : undefined} onClick={() => show(v)}>{label}</button>)}
      </nav>
      {panel('learn', <>
        {fromTest && <button type="button" className="ec-back" onClick={() => show('test')}>← Back to your test</button>}
        <Learn p={p} go={go} best={best} onScore={score} real={real} setReal={setReal} />
      </>)}
      {panel('votes', <Votes />)}
      {panel('removal', <Removal />)}
      {panel('test', <Test onOpen={(id) => { setFromTest(true); go({ p: id }) }} />)}
    </div>
  )
}
