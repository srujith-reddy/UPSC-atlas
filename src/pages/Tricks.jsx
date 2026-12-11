import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Spinner from '../Spinner.jsx'
import { QuestionCard, noteMistake } from './Pyq.jsx'
import AnswerPatterns from './AnswerPatterns.jsx'
import './tricks.css'

// Prelims elimination tricks, each tested against every CSE Prelims GS question since 2011.
// The numbers come from scripts/analyse_tricks.py (public/data/pyq/tricks.json).

const VERDICT = {
  strong: { label: 'Works', tone: 'good', text: 'Right at least 65% of the time and well above chance. Use it.' },
  useful: { label: 'Helps at 50:50', tone: 'ok', text: 'Right more often than not. Use it when you are stuck between two options.' },
  signal: { label: 'Warning sign only', tone: 'warn', text: 'Above chance, but still wrong about half the time. Be suspicious, do not eliminate on it alone.' },
  weak: { label: 'No real effect', tone: 'muted', text: 'Works about as often as a random guess.' },
  fails: { label: 'Does not hold', tone: 'bad', text: 'The data points the other way. Do not use it.' },
  'too-few': { label: 'Too few cases', tone: 'muted', text: 'UPSC has used this pattern too rarely to be sure, even where the numbers look good.' },
}
const ORDER = ['strong', 'useful', 'signal', 'weak', 'fails', 'too-few']
const LETTER = ['a', 'b', 'c', 'd']
const qn = (n) => (n === 1 ? 'question' : 'questions')

export default function Tricks() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const [practice, setPractice] = useState(null) // { title, items }
  useEffect(() => {
    fetch('/data/pyq/tricks.json').then((r) => (r.ok ? r.json() : Promise.reject())).then(setData).catch(() => setError(true))
  }, [])
  if (error) return <div className="page"><p className="empty">The tricks could not be loaded. Reload to try again.</p></div>
  if (!data) return <div className="page"><Spinner label="Loading the tricks…" /></div>
  const { meta } = data
  const yours = data.tricks.filter((t) => !t.found && !t.more)
  const more = data.tricks.filter((t) => t.more)
  const found = data.tricks.filter((t) => t.found)
  return (
    <div className="page tk">
      <section className="hero hero--sm">
        <p className="eyebrow">Prelims · Elimination</p>
        <h1 className="display">Elimination tricks, tested on real PYQs</h1>
        <p className="lede">
          Prelims is not only about knowledge: toppers also eliminate options with patterns in how UPSC writes statements.
          We checked {data.tricks.length} such tricks against every GS question from {meta.years[0]} to {meta.years[1]}, using the official answer keys,
          to see how often each one actually worked and how often it failed.
        </p>
      </section>

      <section className="tk__facts" aria-label="What was tested">
        <div><b>{meta.questions.toLocaleString('en-IN')}</b><span>questions with an answer key, {meta.years[0]}–{meta.years[1]}</span></div>
        <div><b>{meta.statements.toLocaleString('en-IN')}</b><span>statements and pairs whose truth the answer key gives</span></div>
        <div><b>{meta.base_true}%</b><span>of all statements are correct</span></div>
      </section>
      <p className="tk__key">
        <b>Read this first:</b> {meta.base_true}% of UPSC statements are correct, so “this statement is wrong” is right only {Math.round(100 - meta.base_true)}% of the
        time by pure chance. A trick is only useful if it beats that. Every trick below is compared with chance, and every one fails sometimes:
        use them to break a 50:50, never against what you actually know.
      </p>

      <Summary tricks={data.tricks} />

      <h2 className="tk__h2" id="your-tricks">The tricks, one by one</h2>
      {yours.map((t) => <TrickCard key={t.id} t={t} base={meta.base_true} onPractise={() => setPractice({ title: t.title, items: t.practice, trick: t })} />)}

      <h2 className="tk__h2" id="more-tricks">More tricks aspirants swear by</h2>
      <p className="tk__sub">Popular in prelims notes and channels. Same test: how often each held on real PYQs.</p>
      {more.map((t) => <TrickCard key={t.id} t={t} base={meta.base_true} onPractise={() => setPractice({ title: t.title, items: t.practice, trick: t })} />)}

      <h2 className="tk__h2" id="found">Patterns the data found</h2>
      <p className="tk__sub">Not on the original list: these came out of checking every word and format in the papers.</p>
      {found.map((t) => <TrickCard key={t.id} t={t} base={meta.base_true} onPractise={() => setPractice({ title: t.title, items: t.practice, trick: t })} />)}
      <NewPatterns items={data.new.filter((x) => x.id !== 'how-many' && x.id !== 'letters')} />

      <h2 className="tk__h2" id="answers">Which option was right: answer patterns</h2>
      <AnswerPatterns />

      <section className="tk__final" id="practice">
        <h2 className="tk__h2">Practise: solve these PYQs with the tricks</h2>
        <p className="tk__sub">
          {data.final.length} questions from past papers where a trick that works gets you to the answer, or close to it. Try each one using
          the trick before you check the answer. Wrong answers go to your mistakes notebook in Notes.
        </p>
        <button type="button" className="btn btn--primary" onClick={() => setPractice({ title: 'Mixed practice', items: data.final, mixed: data.tricks })}>
          Start the {data.final.length} questions
        </button>
      </section>

      <p className="tk__source">
        Source: {meta.source} A question counts only when its answer tells exactly which statements are correct; “how many” questions count only
        when the answer is all or none. Patterns were matched by wording, so a few matches may not be the kind of statement the trick means.
      </p>

      {practice && <Practice {...practice} onClose={() => setPractice(null)} />}
    </div>
  )
}

function Summary({ tricks }) {
  const sorted = [...tricks].sort((a, b) => ORDER.indexOf(a.verdict) - ORDER.indexOf(b.verdict) || (b.rate ?? 0) - (a.rate ?? 0))
  return (
    <section className="tk__summary" aria-label="All tricks at a glance">
      <h2 className="tk__h2">At a glance</h2>
      <div className="tk__table" role="table">
        <div className="tk__row tk__row--head" role="row">
          <span role="columnheader">Trick</span><span role="columnheader">Verdict</span>
          <span role="columnheader">Worked</span><span role="columnheader">Chance</span>
        </div>
        {sorted.map((t) => (
          <a key={t.id} className="tk__row" role="row" href={`#trick-${t.id}`}>
            <span role="cell">{t.title}{t.found && <em className="tk__new">found</em>}</span>
            <span role="cell"><Verdict v={t.verdict} /></span>
            <span role="cell"><b>{t.rate ?? '–'}%</b> <small>of {t.n}</small></span>
            <span role="cell">{t.base != null ? `${t.base}%` : '–'}</span>
          </a>
        ))}
      </div>
    </section>
  )
}

function Verdict({ v }) {
  const d = VERDICT[v] || VERDICT.weak
  return <span className={`tk__v tk__v--${d.tone}`} title={d.text}>{d.label}</span>
}

function TrickCard({ t, onPractise }) {
  const unit = t.unit
  const pr = t.practice?.length || 0
  return (
    <article className="tk__card" id={`trick-${t.id}`}>
      <header className="tk__head">
        <span className="tk__num">{t.found ? '★' : t.num}</span>
        <div>
          <h3>{t.title}</h3>
          <p className="tk__claim">{t.claim}</p>
        </div>
        <Verdict v={t.verdict} />
      </header>

      <div className="tk__result">
        <Bar held={t.held} failed={t.failed} />
        <p>
          Applies to <b>{t.n}</b> {unit}. It was right in <b>{t.held}</b> and wrong in <b>{t.failed}</b>
          {t.rate != null && <> (<b>{t.rate}%</b>)</>}.
          {t.base != null && <> By chance you would be right {t.base}% of the time{t.subjects?.length ? ` in ${t.subjects.join(' and ')}` : ''}.</>}
        </p>
        <p className="tk__verdict-text">{(VERDICT[t.verdict] || VERDICT.weak).text}</p>
        {t.note && <p className="tk__note">{t.note}</p>}
        {t.extra_line && <p className="tk__note">{t.extra_line}</p>}
        {t.compare && <p className="tk__note">{t.compare.label}: {t.compare.rate}% (of {t.compare.n}).</p>}
      </div>

      {t.elim && t.elim.questions > 0 && (
        <div className="tk__elim">
          <h4>If you eliminate options using only this trick</h4>
          <ul>
            <li className="is-good"><b>{t.elim.decisive}</b> {qn(t.elim.decisive)}: only the right answer was left</li>
            <li className="is-ok"><b>{t.elim.narrowed}</b> {qn(t.elim.narrowed)}: some wrong options went, the answer stayed</li>
            <li className="is-bad"><b>{t.elim.misled}</b> {qn(t.elim.misled)}: it knocked out the right answer</li>
          </ul>
          <p className="tk__note">Out of {t.elim.questions} statement questions where it flags something.</p>
        </div>
      )}

      {t.table && <PairTable rows={t.table} />}
      {t.pairs?.length > 0 && (
        <div className="tk__examples">
          <h4>The opposite pairs UPSC has set</h4>
          <ul>{t.pairs.map((p, k) => (
            <li key={k}><QLink id={p.q} year={p.year} /> “{p.a}” / “{p.b}” <small>{p.both_true ? 'both correct' : 'not both correct'}</small></li>
          ))}</ul>
        </div>
      )}

      {t.by_subject?.length > 1 && (
        <div className="tk__subjects">
          <h4>By subject</h4>
          <div className="tk__chips">
            {t.by_subject.map(([s, n, r]) => <span key={s} className="tk__chip">{s} <b>{r}%</b> <small>of {n}</small></span>)}
          </div>
        </div>
      )}

      {(t.examples_held?.length > 0 || t.examples_failed?.length > 0) && (
        <div className="tk__examples tk__examples--two">
          {t.examples_held?.length > 0 && <Examples title="Where it worked" items={t.examples_held} ok />}
          {t.examples_failed?.length > 0 && <Examples title="Where it failed" items={t.examples_failed} />}
        </div>
      )}

      {pr > 0 && (
        <button type="button" className="btn tk__practise" onClick={onPractise}>Practise on {pr} PYQ{pr > 1 ? 's' : ''}</button>
      )}
    </article>
  )
}

function Bar({ held, failed }) {
  const n = held + failed
  if (!n) return null
  return (
    <div className="tk__bar" aria-hidden="true">
      <span className="tk__bar-held" style={{ width: `${(100 * held) / n}%` }} />
      <span className="tk__bar-failed" style={{ width: `${(100 * failed) / n}%` }} />
    </div>
  )
}

function Examples({ title, items, ok }) {
  return (
    <div>
      <h4>{title}</h4>
      <ul>
        {items.map((e, k) => (
          <li key={k}>
            <QLink id={e.q} year={e.year} />{' '}
            {'option' in e ? <>{e.text} <i>Trick’s pick: {e.option}{e.answer ? `; answer: ${e.answer}` : ''}</i></>
              : <>“{e.text}” <small className={e.true ? 'is-true' : 'is-false'}>{e.true ? 'correct' : 'wrong'}</small></>}
            {!ok && null}
          </li>
        ))}
      </ul>
    </div>
  )
}

function QLink({ id, year }) {
  return <Link className="tk__q" to={`/prelims/pyq/questions?paper=gs&id=${encodeURIComponent(id)}`}>{year} Q{Number(id.split('-').pop())}</Link>
}

function PairTable({ rows }) {
  return (
    <div className="tk__pairs">
      <h4>How many pairs were correct</h4>
      <table>
        <thead><tr><th scope="col">Pairs in the question</th><th scope="col">Questions</th><th scope="col">Correct pairs (how often)</th><th scope="col">Your rule</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.pairs}>
              <td>{r.pairs}</td><td>{r.questions}</td>
              <td>{r.dist.filter(([, c]) => c).map(([k, c]) => <span key={k} className={k === r.mode ? 'is-mode' : ''}>{k}: {c}</span>)}</td>
              <td>{r.claim != null ? `${r.claim} correct: ${r.claim_hit} of ${r.questions}` : '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function NewPatterns({ items }) {
  return (
    <div className="tk__newgrid">
      {items.map((n) => (
        <article key={n.id} className="tk__card tk__card--small">
          <h3>{n.title}</h3>
          <p>{n.text}</p>
          {n.kind === 'words' && (
            <div className="tk__words">
              {n.false_words.length > 0 && <p>Leans wrong: {n.false_words.map((w) => <span key={w.word} className="tk__chip">{w.word} <b>{w.true_rate}%</b> correct <small>of {w.n}</small></span>)}</p>}
              {n.true_words.length > 0 && <p>Leans correct: {n.true_words.map((w) => <span key={w.word} className="tk__chip">{w.word} <b>{w.true_rate}%</b> correct <small>of {w.n}</small></span>)}</p>}
            </div>
          )}
          {n.kind === 'table' && (
            <table className="tk__mini">
              <thead><tr><th scope="col">Items</th><th scope="col">Questions</th><th scope="col">How many were correct</th></tr></thead>
              <tbody>{n.rows.map((r) => (
                <tr key={r.items}><td>{r.items}</td><td>{r.questions}</td><td>{r.dist.filter(([, c]) => c).map(([k, c]) => <span key={k}>{k}: {c} </span>)}</td></tr>
              ))}</tbody>
            </table>
          )}
        </article>
      ))}
    </div>
  )
}

// one question at a time; after answering, show what the trick flags
let gsCache = null
function loadGs() {
  gsCache ??= fetch('/data/pyq/gs.json').then((r) => r.json()).then((d) => Object.fromEntries(d.questions.map((q) => [q.id, q])))
  return gsCache
}

function Practice({ title, items, trick, mixed, onClose }) {
  const [qs, setQs] = useState(null)
  const [idx, setIdx] = useState(0)
  const [chosen, setChosen] = useState({})
  useEffect(() => { loadGs().then(setQs) }, [])
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])
  const byId = useMemo(() => Object.fromEntries((mixed || []).map((t) => [t.id, t])), [mixed])
  const list = items.filter((it) => qs?.[it.q])
  const it = list[Math.min(idx, list.length - 1)]
  const q = it && qs[it.q]
  const t = trick || byId[it?.trick]
  const answer = (id, letter) => {
    if (chosen[id]) return
    setChosen((c) => ({ ...c, [id]: letter }))
    noteMistake(qs[id], letter, 'gs', `tricks:${letter}:${new Date().toDateString()}`)
  }
  const done = Object.keys(chosen).filter((id) => list.some((x) => x.q === id))
  const right = done.filter((id) => qs[id].answer === chosen[id])
  return (
    <div className="tk__modal" role="dialog" aria-modal="true" aria-label={`Practice: ${title}`} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="tk__panel">
        <header className="tk__panel-head">
          <div>
            <p className="eyebrow">Practise with the trick</p>
            <h2>{title}</h2>
          </div>
          <button type="button" className="tk__close" onClick={onClose} aria-label="Close practice">×</button>
        </header>
        {!qs ? <Spinner label="Loading questions…" /> : !q ? <p className="empty">No questions to practise.</p> : (
          <>
            {t && <p className="tk__hint"><b>Trick:</b> {t.claim}</p>}
            <QuestionCard q={q} paper="gs" chosen={chosen[q.id]} onAnswer={answer} big />
            {chosen[q.id] && t && <TrickHint it={it} q={q} t={t} />}
            <div className="practice__nav">
              <button className="btn" disabled={idx === 0} onClick={() => setIdx((i) => i - 1)}>Previous</button>
              <span>{Math.min(idx, list.length - 1) + 1} / {list.length} · {right.length} of {done.length} right</span>
              <button className="btn btn--primary" disabled={idx >= list.length - 1} onClick={() => setIdx((i) => i + 1)}>Next</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function TrickHint({ it, q, t }) {
  const lines = q.stem.split('\n').map((l) => l.trim()).filter(Boolean)
  const statements = lines.filter((l) => /^(\d{1,2}|I{1,3}|IV|V|VI{0,2})[.)]\s/.test(l))
  if (it.flags?.length) {
    return (
      <div className="tk__how">
        <h4>How the trick applies</h4>
        <ul>{it.flags.map((k) => (
          <li key={k}>{statements[k] ? <>“{statements[k].replace(/^\S+\s/, '')}”</> : `Statement ${k + 1}`} → the trick says <b>{t.predicts}</b>.</li>
        ))}</ul>
        {it.neg
          ? <p>This question asks which statements are <b>not</b> correct, so the ones the trick calls wrong are the ones to keep. Cross out every option that disagrees.</p>
          : <p>Cross out every option that disagrees with this, then choose from what is left.</p>}
      </div>
    )
  }
  if (it.opt != null) {
    return <div className="tk__how"><h4>How the trick applies</h4><p>The trick points to option <b>({LETTER[it.opt]})</b> {q.options[it.opt]}.</p></div>
  }
  if (it.twins) {
    return <div className="tk__how"><h4>How the trick applies</h4><p>The look-alike pair is <b>({LETTER[it.twins[0]]})</b> and <b>({LETTER[it.twins[1]]})</b>. Set the other two aside and decide between these.</p></div>
  }
  if (it.pairs) {
    return <div className="tk__how"><h4>How the trick applies</h4><p>This question has {it.pairs} pairs, so the trick expects about <b>{it.expect}</b> of them to be correct. Check the pairs you are surest of first, then pick the option closest to {it.expect} correct.</p></div>
  }
  return <div className="tk__how"><h4>How the trick applies</h4><p>{t.claim}</p></div>
}
