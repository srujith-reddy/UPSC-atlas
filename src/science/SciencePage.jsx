import { useEffect, useRef, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Check, Pyqs, Test, Topics } from '../essentials-parts.jsx'
import Art from './Art.jsx'
import { AS_ON, GROUPS, PROJECTS, TOPICS } from './data.js'
import '../economy/economy.css'
import '../polity/polity.css'
import './science.css'

// Science: how it works (/essentials/science). Four views (?view=): a topic step by step with a picture that grows with each step
// (?p=crispr), India’s projects and where they stand, every word explained, and a mixed test.
// All views stay mounted, so a test is not lost.

const VIEWS = [['learn', 'Learn'], ['india', 'India’s projects'], ['words', 'Words'], ['test', 'Test']]
const KEY = 'atlas_science_how'
const readBest = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }

function Stage({ topic }) {
  const [at, setAt] = useState(1)
  const [all, setAll] = useState(false)
  const n = topic.steps.length
  return (
    <>
      <div className="sc-stage">
        <figure className="sc-art">
          <Art topic={topic} step={at} />
          <figcaption>
            <button type="button" onClick={() => setAt(at - 1)} disabled={at === 1}>Back</button>
            <span className="sc-at"><span>Step {at} of {n}</span><i aria-hidden>{topic.steps.map((s, i) => <b key={s[0]} className={i < at ? 'is-done' : ''} />)}</i></span>
            <button type="button" className="is-main" onClick={() => setAt(at === n ? 1 : at + 1)}>{at === n ? 'Start again' : 'Next step'}</button>
          </figcaption>
        </figure>
        <ol className="sc-steps">
          {topic.steps.map(([title, text], i) => (
            <li key={title} className={i + 1 === at ? 'is-on' : i + 1 < at ? 'is-done' : ''}>
              <button type="button" aria-expanded={all || i + 1 === at} aria-current={i + 1 === at ? 'step' : undefined} onClick={() => setAt(i + 1)}><i aria-hidden>{i + 1}</i>{title}</button>
              {(all || i + 1 === at) && <p>{text}</p>}
            </li>
          ))}
        </ol>
      </div>
      <label className="ec-mode"><input type="checkbox" role="switch" checked={all} onChange={(e) => setAll(e.target.checked)} /><i aria-hidden /><span>Open all steps, for quick revision</span></label>
    </>
  )
}

function Learn({ t, go, best, onScore }) {
  const card = useRef(null)
  const sheet = useRef(null)
  const list = useRef(null)
  const at = TOPICS.indexOf(t)
  const next = TOPICS[at + 1], prev = TOPICS[at - 1]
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
  useEffect(() => reveal(list.current), [t.id])
  const tried = TOPICS.filter((x) => best[x.id] != null).length
  const topics = <Topics groups={GROUPS} items={TOPICS} now={t.id} best={best} onPick={open} />
  return (
    <div className="ec-main">
      <aside className="ec-list" ref={list} aria-label="All topics">
        <p className="ec-tried">{tried ? `You checked ${tried} of ${TOPICS.length}` : `${TOPICS.length} topics`}<span><i style={{ width: `${(tried / TOPICS.length) * 100}%` }} /></span></p>
        {topics}
      </aside>

      <article className="ec-chain" ref={card}>
        <button type="button" className="ec-pick" onClick={() => { sheet.current.showModal(); reveal(sheet.current) }}><span><small>{at + 1} of {TOPICS.length}</small>{t.name}</span><em>All</em></button>
        <header>
          <small>{at + 1} of {TOPICS.length} · {GROUPS.find(([g]) => g === t.group)[1]}</small>
          <h2 tabIndex={-1}>{t.name}</h2>
          <p>{t.start}</p>
        </header>
        <Stage key={t.id} topic={t} />
        <div className="ec-body">
          <div>
            <div className="sc-can">
              <section className="is-yes"><h3>What it can do</h3><ul>{t.can.map((x) => <li key={x}>{x}</li>)}</ul></section>
              <section className="is-no"><h3>What it can’t do</h3><ul>{t.cant.map((x) => <li key={x}>{x}</li>)}</ul></section>
            </div>
            <section className="sc-facts"><h3>In India, and names to know</h3><dl>{t.india.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>
            <section className="sc-facts"><h3>Words</h3><dl>{t.words.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>
          </div>
          <aside>
            <div className="ec-notes"><p className="ec-trap"><b>UPSC trap</b>{t.trap}</p></div>
            <Check key={t.id} p={t} onScore={(n) => onScore(t.id, n)} />
            <Pyqs ids={t.pyq} />
          </aside>
        </div>
        <footer>
          {prev ? <button type="button" className="ec-prev" aria-label={`Previous: ${prev.name}`} onClick={() => open(prev.id)}>← Previous</button> : <span />}
          {next
            ? <button type="button" className="ec-next" onClick={() => open(next.id)}><small>Next</small>{next.name} →</button>
            : <button type="button" className="ec-next" onClick={() => go({ view: 'test' })}><small>That was the last one</small>Take the test →</button>}
        </footer>
      </article>

      <dialog ref={sheet} className="ec-sheet" aria-label="All topics" onClick={(e) => { if (e.target === sheet.current) sheet.current.close() }}>
        <div>
          <p className="ec-sheet__top"><b>Pick a topic</b><button type="button" onClick={() => sheet.current.close()}>Close</button></p>
          {topics}
        </div>
      </dialog>
    </div>
  )
}

const COLS = ['What it is', 'Who runs it', 'Where it stands']
function India({ onOpen }) {
  return (
    <>
      <h2>India’s projects</h2>
      <p>Checked in {AS_ON}. UPSC often asks who runs a project and what it is for. Pick a name to see how it works.</p>
      <div className="po-table sc-table" tabIndex={0} role="region" aria-label="Table of projects">
        <table>
          <thead><tr><th scope="col">Project</th>{COLS.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
          <tbody>
            {PROJECTS.map(([name, what, who, now, id]) => (
              <tr key={name}><th scope="row"><button type="button" onClick={() => onOpen(id)}>{name}</button></th>{[what, who, now].map((x, i) => <td key={COLS[i]} data-k={COLS[i]}>{x}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

// the first topic that explains a word keeps it
const ALL_WORDS = [...new Map(TOPICS.flatMap((t) => t.words.map(([w, m]) => [w.toLowerCase(), [w, m, t]])).reverse()).values()].sort((a, b) => a[0].localeCompare(b[0]))
function Words({ onOpen }) {
  const [q, setQ] = useState('')
  const find = q.trim().toLowerCase()
  const hits = ALL_WORDS.filter(([w, m]) => !find || `${w} ${m}`.toLowerCase().includes(find))
  return (
    <>
      <h2>Words</h2>
      <p>{ALL_WORDS.length} words in simple language. Each one leads to its topic.</p>
      <input type="search" className="sc-find" placeholder="Search a word" aria-label="Search a word" value={q} onChange={(e) => setQ(e.target.value)} />
      {hits.length
        ? <dl className="ec-words">{hits.map(([w, m, t]) => <div key={w}><dt>{w}</dt><dd>{m}. <button type="button" className="sc-to" onClick={() => onOpen(t.id)}>{t.name}</button></dd></div>)}</dl>
        : <p>No word matches “{q}”.</p>}
    </>
  )
}

export default function SciencePage() {
  const [params, setParams] = useSearchParams()
  const [best, setBest] = useState(readBest)
  const [from, setFrom] = useState(null)
  const view = VIEWS.some(([v]) => v === params.get('view')) ? params.get('view') : 'learn'
  const t = TOPICS.find((x) => x.id === params.get('p')) || TOPICS[0]
  // moving between views can be undone with Back; moving between topics doesn’t fill up the history
  const go = ({ view: v = 'learn', p: id = t.id }) => {
    const q = {}
    if (v !== 'learn') q.view = v
    if (id !== TOPICS[0].id) q.p = id
    setParams(q, { replace: v === view, preventScrollReset: true })
  }
  const show = (v) => { setFrom(null); go({ view: v }) }
  const openFrom = (v) => (id) => { setFrom(v); go({ p: id }); window.scrollTo(0, 0) }
  const score = (id, n) => {
    const next = { ...best, [id]: Math.max(n, best[id] ?? 0) }
    setBest(next)
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private window */ }
  }
  const panel = (id, body) => <section key={id} className="ec-panel" aria-label={VIEWS.find(([v]) => v === id)[1]} hidden={view !== id}>{body}</section>
  return (
    <div className="page ec po sc">
      <header className="ec-hero">
        <p className="eyebrow"><Link to="/essentials">Essentials</Link> · Science and technology</p>
        <h1 className="display">Science: how it works</h1>
        <p>Pick a topic and watch it build up, one step at a time. Then see what it can and can’t do, where India stands, and the trap UPSC sets.</p>
      </header>
      <nav className="ec-tabs po-tabs" aria-label="Science">
        {VIEWS.map(([v, label]) => <button key={v} type="button" aria-current={v === view ? 'page' : undefined} onClick={() => show(v)}>{label}</button>)}
      </nav>
      {panel('learn', <>
        {from && <button type="button" className="ec-back" onClick={() => show(from)}>← Back to {{ test: 'your test', india: 'India’s projects', words: 'the words' }[from]}</button>}
        <Learn t={t} go={go} best={best} onScore={score} />
      </>)}
      {panel('india', <India onOpen={openFrom('india')} />)}
      {panel('words', <Words onOpen={openFrom('words')} />)}
      {panel('test', <Test items={TOPICS} word="topic" onOpen={openFrom('test')} />)}
    </div>
  )
}
