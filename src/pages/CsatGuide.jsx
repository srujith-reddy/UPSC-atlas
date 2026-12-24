import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { questionPath } from '../pyqLinks.js'
import { useHistoryView } from '../useRouteScroll.js'
import Spinner from '../Spinner.jsx'
import { FRESH, useData } from '../getData.js'
import { METHODS, SECTIONS } from './csatMethods.js'
import CsatReadingTricks from './CsatReadingTricks.jsx'
import { LESSONS } from './csatLessons/index.js'
import { LessonList, lastLesson } from './CsatLessonMenu.jsx'
import { CSAT_LESSONS } from '../nav.js'
import './csat.css'

// CSAT (GS Paper II): how the paper has changed since 2011, what to practise first, and a method card for every question
// type UPSC repeats, each with a real PYQ worked step by step. Numbers from scripts/analyse_csat.py (csat-guide.json).

const QUESTIONS = 80
const MARK = 2.5
const PENALTY = MARK / 3
const PASS = 66  // 33% of 200
const LETTER = ['a', 'b', 'c', 'd']
const SECTION_LABEL = Object.fromEntries(SECTIONS.map((s) => [s.id, s.label]))
const fmt = (n) => (Math.round(n * 100) / 100).toLocaleString('en-IN')
const practiseLink = (p) => `/prelims/pyq/questions?${new URLSearchParams({ paper: 'csat', topic: p.topic, micro: p.micro })}`

const MOVES = ['wheel', 'touchstart', 'keydown', 'pointerdown']
const jumped = new Set()  // history entries whose card link has been followed: Back returns to where the reader was

export default function CsatGuide() {
  const [data, error] = useData('/data/pyq/csat-guide.json', FRESH)
  const { key } = useLocation()
  const [tab, setTab] = useHistoryView('csat-tab', 'maths', true)
  // a link to #csat-<card id> opens that card's tab
  useEffect(() => {
    if (!data) return
    const id = decodeURIComponent(window.location.hash.replace('#csat-', ''))
    const card = data.cards.find((c) => c.id === id)
    if (!card || jumped.has(key)) return
    const mark = setTimeout(() => jumped.add(key))
    setTab(card.section)
    // the parts above the cards load a moment later and push them down, so keep the card at the top until the reader moves
    const show = () => document.getElementById(`csat-${id}`)?.scrollIntoView({ block: 'start', behavior: 'instant' })
    const watch = new ResizeObserver(show)
    const stop = () => { watch.disconnect(); clearTimeout(timer); clearTimeout(mark); MOVES.forEach((e) => window.removeEventListener(e, stop)) }
    const timer = setTimeout(stop, 4000)
    MOVES.forEach((e) => window.addEventListener(e, stop, { passive: true }))
    watch.observe(document.querySelector('.main'))
    return stop
  }, [data]) // eslint-disable-line react-hooks/exhaustive-deps
  if (error) return <div className="page"><p className="empty">The CSAT guide could not be loaded. Reload to try again.</p></div>
  if (!data) return <div className="page"><Spinner label="Loading the CSAT guide…" /></div>
  const { meta } = data
  const last = lastLesson()
  const open = (id, section) => {
    setTab(section)
    setTimeout(() => document.getElementById(`csat-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30)
  }
  return (
    <div className="page cs">
      <section className="hero hero--sm">
        <p className="eyebrow"><Link to="/prelims">Prelims</Link> · CSAT</p>
        <h1 className="display">CSAT: what UPSC asks, and how to solve it</h1>
        <p className="lede">
          We sorted all {meta.questions.toLocaleString('en-IN')} CSAT questions from {meta.years[0]} to {meta.years[1]} by type, to show how the paper has changed,
          which question types to practise first, and a method for each one, worked on a real past question.
        </p>
        <div className="cs__stats">
          <span><b>{QUESTIONS}</b> questions, 2 hours</span>
          <span><b>{MARK}</b> marks each</span>
          <span><b>−{fmt(PENALTY)}</b> for a wrong answer</span>
          <span><b>{PASS}</b> of 200 to qualify (33%)</span>
        </div>
      </section>

      <section className="cs__sec" id="lessons">
        <h2 className="cs__h2">Step-by-step lessons</h2>
        <p className="cs__sub">{CSAT_LESSONS.length} lessons, one for each question type. Each starts from zero and ends with the hardest PYQs. Tap one to open it.</p>
        {last && <Link className="cs-m__last" to={`/prelims/csat/learn/${last[0]}`}><small>Continue where you left off</small><b>{last[1]} →</b></Link>}
        <LessonList cards={data.cards} />
        <Link className="cs__learn cs__learn--facts" to="/prelims/csat/facts"><b>Facts to know by heart</b><span>Primes, digit counts, squares, fractions, clock angles, painted cubes: the lists that save time in the exam, all on one page</span></Link>
      </section>

      <PassMark />

      <PaperShift data={data} />

      <Priorities data={data} onOpen={open} />

      <CsatReadingTricks />

      <section className="cs__sec" id="methods">
        <h2 className="cs__h2">How to solve each type</h2>
        <p className="cs__sub">
          {data.cards.length} question types cover {Math.round((100 * data.cards.reduce((s, c) => s + c.total, 0)) / meta.questions)}% of every CSAT question since {meta.years[0]}.
          Each card says how to spot the type, how to solve it, the usual trap, and works one real PYQ step by step.
        </p>
        <div className="cs__tabs" role="tablist" aria-label="Section">
          {SECTIONS.map((s) => (
            <button key={s.id} type="button" role="tab" aria-selected={tab === s.id} onClick={() => setTab(s.id)}>
              {s.label}<span>{data.cards.filter((c) => c.section === s.id).length}</span>
            </button>
          ))}
        </div>
        <p className="cs__tabhint">{SECTIONS.find((s) => s.id === tab)?.hint}</p>
        <div className="cs__cards">
          {data.cards.filter((c) => c.section === tab).sort((a, b) => b.new - a.new).map((c) => <MethodCard key={c.id} c={c} meta={meta} />)}
        </div>
      </section>

      <section className="cs__sec cs__foot">
        <h2 className="cs__h2">Not covered by a card</h2>
        <ul>
          {data.not_carded.filter((x) => x.label === 'Decision Making').map((x) => (
            <li key={x.label}><b>Decision making</b> ({x.n} questions) appeared only in {x.years.join(', ')}, when these questions had no negative marks. UPSC has not set this type since.</li>
          ))}
          {(() => {
            const comm = data.not_carded.filter((x) => x.years.length === 1 && x.years[0] === meta.years[1])
            const n = comm.reduce((s, x) => s + x.n, 0)
            return n > 0 && (
              <li><b>Communication and interpersonal skills</b> ({n} questions: {comm.map((x) => x.label.toLowerCase()).join(', ')}) are new in {meta.years[1]}.
                One paper is too few to call a trend; read them in the <Link to={`/prelims/pyq/csat/${meta.years[1]}`}>{meta.years[1]} paper</Link>.</li>
            )
          })()}
          {data.not_carded.filter((x) => x.label === 'Meaning and Vocabulary').map((x) => (
            <li key={x.label}><b>Word meaning</b> ({x.n} questions since {x.years[0]}): rare. Read the sentence around the word and pick the meaning that fits there.</li>
          ))}
        </ul>
        <p className="cs__note">
          Counts use the same topic tags as the <Link to="/prelims/pyq?paper=csat">CSAT PYQs</Link> page, so every “Practise” link opens exactly the questions counted.
          {meta.provisional_years.length > 0 && <> The {meta.provisional_years.join(', ')} answers are from the provisional key.</>}
        </p>
      </section>
    </div>
  )
}

// ---------------------------------------------------------------- pass mark
function PassMark() {
  const [tried, setTried] = useState(35)
  const [right, setRight] = useState(30)
  const r = Math.min(right, tried)
  const wrong = tried - r
  const score = r * MARK - wrong * PENALTY
  const ok = score >= PASS
  // fewest right answers that qualify with this many wrong
  const need = (w) => Math.ceil((PASS + w * PENALTY) / MARK - 1e-9)
  return (
    <section className="cs__sec" id="pass-mark">
      <h2 className="cs__h2">The pass mark in plain numbers</h2>
      <p className="cs__sub">
        CSAT only has to be cleared, but under {PASS} you are out of Prelims, however well you do in GS Paper I. {Math.ceil(PASS / MARK)} right answers and no wrong ones is enough
        ({fmt(Math.ceil(PASS / MARK) * MARK)} marks). Each wrong answer takes away a third of a right one.
      </p>
      <div className="cs__calc">
        <label>
          <span>Questions you attempt <b>{tried}</b></span>
          <input type="range" min="27" max="80" value={tried} onChange={(e) => { const t = Number(e.target.value); setTried(t); if (right > t) setRight(t) }} />
        </label>
        <label>
          <span>Of those, right <b>{r}</b> <i>({Math.round((100 * r) / tried)}% accuracy)</i></span>
          <input type="range" min="0" max={tried} value={r} onChange={(e) => setRight(Number(e.target.value))} />
        </label>
        <div className={`cs__score ${ok ? 'is-ok' : 'is-bad'}`} aria-live="polite">
          <b>{fmt(score)}</b> / 200
          <span>{ok ? `Qualifies, ${fmt(score - PASS)} above ${PASS}` : `${fmt(PASS - score)} short of ${PASS}`}</span>
          <small>{r} × {MARK} − {wrong} × {fmt(PENALTY)}</small>
        </div>
      </div>
      <table className="cs__need">
        <caption>Right answers you need, by how many you get wrong</caption>
        <thead><tr><th>Wrong</th>{[0, 5, 10, 15, 20].map((w) => <th key={w}>{w}</th>)}</tr></thead>
        <tbody><tr><th>Right needed</th>{[0, 5, 10, 15, 20].map((w) => <td key={w}>{need(w)}</td>)}</tr></tbody>
      </table>
      <p className="cs__take">
        <span>In plain words</span>
        Accuracy matters more than attempts. Every 3 wrong answers cancel one right one, so 35 careful attempts with 30 right ({fmt(30 * MARK - 5 * PENALTY)}) beat
        50 rushed attempts with 32 right ({fmt(32 * MARK - 18 * PENALTY)}).
      </p>
    </section>
  )
}

// ---------------------------------------------------------------- how the paper changed
function PaperShift({ data }) {
  const { by_year: rows, meta } = data
  const avg = (key, from, to) => {
    const r = rows.filter((x) => x.year >= from && x.year <= to)
    return Math.round(r.reduce((s, x) => s + x[key], 0) / r.length)
  }
  const [o0, o1] = meta.old_years
  const [n0, n1] = meta.new_years
  const parts = [['maths', 'Maths & data'], ['reading', 'Reading'], ['reasoning', 'Reasoning']]
  return (
    <section className="cs__sec" id="paper">
      <h2 className="cs__h2">How the paper has changed</h2>
      <p className="cs__sub">Questions from each section, out of {QUESTIONS}, every year since {meta.years[0]}.</p>
      <div className="cs__legend">{parts.map(([k, l]) => <span key={k}><i className={`cs--${k}`} />{l}</span>)}</div>
      <div className="cs__years" role="table" aria-label="Questions per section by year">
        {rows.map((r) => (
          <div key={r.year} className="cs__year" role="row">
            <span role="rowheader">{r.year}</span>
            <div className="cs__stack" role="cell">
              {parts.map(([k, l]) => (
                <i key={k} className={`cs--${k}`} style={{ width: `${(100 * r[k]) / QUESTIONS}%` }} title={`${r.year}, ${l}: ${r[k]} of ${QUESTIONS}`}>{r[k] >= 8 ? r[k] : ''}</i>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="cs__take">
        <span>In plain words</span>
        Maths has grown from about {avg('maths', o0, o1)} questions a paper in {o0}–{o1} to {avg('maths', n0, n1)} in {n0}–{n1}, and is now the biggest section.
        Reading has shrunk from {avg('reading', o0, o1)} to {avg('reading', n0, n1)}, and reasoning from {avg('reasoning', o0, o1)} to {avg('reasoning', n0, n1)}.
        Old CSAT books lean on reading and charts; recent papers want number work.
      </p>
    </section>
  )
}

// ---------------------------------------------------------------- what to practise first
function Priorities({ data, onOpen }) {
  const { meta } = data
  const cards = [...data.cards].sort((a, b) => b.new - a.new)
  const max = Math.max(...cards.map((c) => Math.max(c.new, c.old)))
  return (
    <section className="cs__sec" id="priorities">
      <h2 className="cs__h2">What to practise first</h2>
      <p className="cs__sub">
        Every question type, by how many questions it gets per paper since {meta.new_years[0]}. The faint bar is {meta.old_years[0]}–{meta.old_years[1]}, for comparison.
        Tap a type to open its method.
      </p>
      <ol className="cs__prio">
        {cards.map((c) => {
          const m = METHODS[c.id]
          const up = c.new - c.old
          return (
            <li key={c.id}>
              <button type="button" onClick={() => onOpen(c.id, c.section)}>
                <span className="cs__prio-name"><i className={`cs--${c.section}`} aria-hidden />{m?.title || c.id}</span>
                <span className="cs__prio-bars" aria-hidden>
                  <span className="cs__prio-old" style={{ width: `${(100 * c.old) / max}%` }} />
                  <span className={`cs__prio-new cs--${c.section}`} style={{ width: `${(100 * c.new) / max}%` }} />
                </span>
                <span className="cs__prio-n"><b>{c.new}</b> a paper</span>
                <span className={`cs__prio-trend ${up >= 1 ? 'is-up' : up <= -1 ? 'is-down' : ''}`}>
                  {up >= 1 ? `up from ${c.old}` : up <= -1 ? `down from ${c.old}` : 'steady'}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      <p className="cs__take">
        <span>In plain words</span>
        The fastest risers are number questions: remainders and divisibility, digits, counting, and data sufficiency, which barely existed before {meta.new_years[0] - 5}.
        Long puzzles and chart reading, once the core of the paper, now get only a few questions each.
      </p>
    </section>
  )
}

// ---------------------------------------------------------------- one method card
function MethodCard({ c, meta }) {
  const m = METHODS[c.id]
  const ex = c.example
  const path = questionPath(ex.id)
  if (!m) return null
  return (
    <article className={`cs__card cs__card--${c.section}`} id={`csat-${c.id}`}>
      <header>
        <h3>{m.title}</h3>
        <span className="cs__card-n"><b>{c.new}</b> a paper since {meta.new_years[0]} · {c.total} PYQs in all</span>
      </header>
      <p className="cs__looks"><b>Looks like:</b> {m.looks}</p>
      {LESSONS[c.id] && (
        <Link className="cs__learn" to={`/prelims/csat/learn/${c.id}`}>
          <b>Learn it step by step</b><span>From the basics to the hardest PYQs: {LESSONS[c.id]} solved, easy to hard</span>
        </Link>
      )}
      <h4>How to solve it</h4>
      <ol className="cs__steps">{m.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <p className="cs__trap"><b>The usual trap:</b> {m.trap}</p>
      <details className="cs__ex">
        <summary>Worked example: UPSC {ex.year}, question {ex.num}</summary>
        {ex.passage && <blockquote className="cs__passage">{ex.passage}</blockquote>}
        <p className="cs__stem">{ex.stem}</p>
        <ol className="cs__opts">
          {ex.options.map((o, k) => <li key={k} className={LETTER[k] === ex.answer ? 'is-ans' : ''}><span>({LETTER[k]})</span>{o}</li>)}
        </ol>
        <h4>Solving it</h4>
        <ol className="cs__steps cs__steps--worked">{m.worked.map((s) => <li key={s}>{s}</li>)}</ol>
        <p className="cs__ans">Answer: ({ex.answer}){path && <> · <Link to={path}>Open this question</Link></>}</p>
      </details>
      <div className="cs__practise">
        <span>Practise:</span>
        {c.parts.map((p) => <Link key={p.micro} to={practiseLink(p)}>{p.label} <i>{p.n}</i></Link>)}
      </div>
    </article>
  )
}
