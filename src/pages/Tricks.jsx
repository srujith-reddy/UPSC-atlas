import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigationType } from 'react-router-dom'
import { useHistoryView } from '../useRouteScroll.js'
import Spinner from '../Spinner.jsx'
import { QuestionCard, noteMistake } from './Pyq.jsx'
import AnswerPatterns from './AnswerPatterns.jsx'
import './tricks.css'

// Prelims elimination tricks, each tested against every CSE Prelims GS question since 2011.
// The numbers come from scripts/analyse_tricks.py (public/data/pyq/tricks.json).

// plain-words verdicts; `group` decides which tab a trick sits in
const VERDICT = {
  strong: { label: 'Use it', tone: 'good', group: 'use', text: 'Works most of the time.' },
  useful: { label: 'Tie-breaker', tone: 'ok', group: 'use', text: 'Works more often than not. Use it when you’re stuck between two options.' },
  signal: { label: 'Just a hint', tone: 'warn', group: 'careful', text: 'Makes a statement a bit suspicious, but it’s still wrong about half the time. Don’t cut an option on this alone.' },
  weak: { label: 'Doesn’t work', tone: 'muted', group: 'skip', text: 'Does no better than not using it.' },
  fails: { label: 'Backfires', tone: 'bad', group: 'skip', text: 'You’d do better without it. Avoid it.' },
  'too-few': { label: 'Not enough data', tone: 'muted', group: 'unclear', text: 'UPSC hasn’t used this pattern enough to tell, even where the numbers look good.' },
}
const ORDER = ['strong', 'useful', 'signal', 'weak', 'fails', 'too-few']
const TABS = [
  { id: 'use', label: 'Use these', hint: 'They do clearly better than not using a trick at all.' },
  { id: 'careful', label: 'Be careful', hint: 'A hint at best. Don’t cut options on these alone.' },
  { id: 'skip', label: 'Skip these', hint: 'Popular, but the answer keys say they don’t work.' },
  { id: 'unclear', label: 'Not enough data', hint: 'UPSC has used these too rarely to judge.' },
]
const SOURCE = (t) => (t.found ? 'Found in the data' : 'Common trick')
const LETTER = ['a', 'b', 'c', 'd']
const qn = (n) => (n === 1 ? 'question' : 'questions')
const times = (n) => (n === 1 ? 'time' : 'times')

export default function Tricks() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  // The tab and any open popup (step by step, practice) belong to this history entry, so Back from a question
  // link brings the page back exactly as it was, popup and step included (the page's scroll is restored by App).
  const [tab, setTab] = useHistoryView('tricks-tab', 'use', true)
  // null | { kind: 'walk', id, step } | { kind: 'practice', id, idx, chosen } | { kind: 'mixed', idx, chosen }
  const [open, setOpen] = useHistoryView('tricks-open', null)
  const returning = useNavigationType() === 'POP' && (window.history.state?.idx ?? 0) > 0
  useEffect(() => {
    fetch('/data/pyq/tricks.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject())).then(setData).catch(() => setError(true))
  }, [])
  // a link to #trick-<id> opens the tab that trick is in
  useEffect(() => {
    if (!data) return
    const id = decodeURIComponent(window.location.hash.replace('#trick-', ''))
    const t = data.tricks.find((x) => x.id === id)
    if (t) {
      setTab(VERDICT[t.verdict].group)
      if (!returning) setTimeout(() => document.getElementById(`trick-${id}`)?.scrollIntoView({ block: 'start' }), 50)
    }
  }, [data]) // eslint-disable-line react-hooks/exhaustive-deps
  if (error) return <div className="page"><p className="empty">The tricks could not be loaded. Reload to try again.</p></div>
  if (!data) return <div className="page"><Spinner label="Loading the tricks…" /></div>
  const { meta } = data
  const sorted = [...data.tricks].sort((a, b) => ORDER.indexOf(a.verdict) - ORDER.indexOf(b.verdict) || (b.rate ?? 0) - (a.rate ?? 0))
  const inTab = (id) => sorted.filter((t) => VERDICT[t.verdict].group === id)
  const shown = inTab(tab)
  const guessWrong = Math.round(100 - meta.base_true)
  const ext = data.tricks.find((t) => t.id === 'extremes')
  const rng = data.tricks.find((t) => t.id === 'range-data')
  const practiceTrick = open?.kind === 'practice' ? data.tricks.find((t) => t.id === open.id) : null
  return (
    <div className="page tk tk--lite">
      <section className="hero hero--sm">
        <p className="eyebrow"><Link to="/prelims">Prelims</Link> · Elimination tricks</p>
        <h1 className="display">Which Prelims tricks actually work?</h1>
        <p className="lede">
          We took {data.tricks.length} popular guessing tricks and checked each one against every UPSC answer key from {meta.years[0]} to {meta.years[1]}.
          Here’s what holds up, what doesn’t, and PYQs to practise on.
        </p>
        <div className="tkl__stats">
          <span><b>{meta.questions.toLocaleString('en-IN')}</b> PYQs checked</span>
          <span><b>{inTab('use').length}</b> tricks that work</span>
          <span><b>{inTab('skip').length}</b> that don’t</span>
        </div>
      </section>

      <section className="tkl__know" aria-label="How to read the scores">
        <h2>How to read the scores</h2>
        <div className="tkl__hundred">
          <div className="tkl__dots" role="img" aria-label={`100 statements: ${Math.round(meta.base_true)} true, ${guessWrong} false`}>
            {Array.from({ length: 100 }, (_, k) => <i key={k} className={k < Math.round(meta.base_true) ? 'is-t' : 'is-f'} />)}
          </div>
          <div>
            <p>
              We checked all {meta.statements.toLocaleString('en-IN')} statements in UPSC Prelims papers from 2011 to 2026 against the answer keys, and found
              that <b className="is-t">{Math.round(meta.base_true)}% are true</b> and <b className="is-f">{guessWrong}% are false</b>. Picture it as 100 statements:
              about {Math.round(meta.base_true)} true, {guessWrong} false.
            </p>
            <p>
              Now say you knew nothing and simply called <i>every</i> statement false. You’d be right on the {guessWrong} false ones: <b>{guessWrong}%</b>.
              That’s the number to beat. A “this is false” trick is only useful if it’s right <b>more than {guessWrong}%</b> of the time.
            </p>
            <p>
              The same goes the other way: calling every statement true gets you {Math.round(meta.base_true)}%, so a “this is true” trick has to beat {Math.round(meta.base_true)}%.
              And for tricks that pick one option out of four, picking any option at random is right 25% of the time, so they have to beat 25%.
            </p>
            <p className="tkl__itself">
              <b>This is a trick in itself.</b> When you have no idea about a statement and no other trick applies, lean towards <b>true</b>.
              You’ll be right about {Math.round(meta.base_true / 10)} times in 10.
            </p>
            <p className="tkl__know-small">
              On each card, <b>“without the trick”</b> is the number that trick has to beat. It changes from card to card because each trick is
              measured against its own group: “false” tricks against {guessWrong}%, “true” tricks against {Math.round(meta.base_true)}%, tricks used on one
              subject against that subject’s own share (for example, Science &amp; Tech statements are true more often), and option-picking tricks against 25%.
              Tap “Why?” on any card to see where its number comes from.
            </p>
          </div>
        </div>
        <div className="tkl__know-ex">
          {ext && (
            <div className="is-good">
              <span className="tkl__know-mark" aria-hidden>✓</span>
              <p><b>A trick that works:</b> “Statements with <i>only</i>, <i>all</i> or <i>never</i> are false.” Out of {ext.n} such statements,
                {' '}{ext.held} really were false ({Math.round(ext.rate)}%). That beats the {guessWrong}% you’d get calling everything false, so use it.</p>
            </div>
          )}
          {rng && (
            <div className="is-bad">
              <span className="tkl__know-mark" aria-hidden>✗</span>
              <p><b>A trick that doesn’t:</b> “Statements with <i>about</i> or <i>up to</i> are true.” Only {Math.round(rng.rate)}% of them were true,
                {' '}while {Math.round(meta.base_true)}% of all statements are true anyway. The trick does worse than not using it, so skip it.</p>
            </div>
          )}
        </div>
        <p className="tkl__know-small">No trick is right every time. Use them only when you’re stuck between two options, never against what you actually know.</p>
      </section>

      <div className="tkl__tabs" role="tablist" aria-label="Tricks by result">
        {TABS.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} className={`tkl__tab tkl__tab--${x.id}`} onClick={() => setTab(x.id)}>
            {x.label} <span>{inTab(x.id).length}</span>
          </button>
        ))}
      </div>
      <p className="tkl__tabhint">{TABS.find((x) => x.id === tab).hint}</p>

      <div className="tkl__grid" role="tabpanel">
        {shown.map((t) => (
          <TrickCard key={t.id} t={t} onPractise={() => setOpen({ kind: 'practice', id: t.id, idx: 0, chosen: {} })}
            walk={open?.kind === 'walk' && open.id === t.id ? open : null}
            setWalk={(w) => setOpen(w ? { kind: 'walk', id: t.id, step: 0, ...w } : null)} />
        ))}
      </div>

      {data.combine && <Combine c={data.combine} />}

      <section className="tkl__final" id="practice">
        <div>
          <h2 className="tk__h2">Try them on real PYQs</h2>
          <p className="tk__sub">
            {data.final.length} past questions where a working trick gets you to the answer, or close. Answer first, then see how the trick applies.
            Wrong answers go to your mistakes notebook in Notes.
          </p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => setOpen({ kind: 'mixed', idx: 0, chosen: {} })}>
          Start {data.final.length} questions
        </button>
      </section>

      <h2 className="tk__h2" id="answers">Which option is usually right?</h2>
      <AnswerPatterns />

      <details className="tkl__more">
        <summary>More things the data noticed</summary>
        <NewPatterns items={data.new.filter((x) => x.id !== 'how-many' && x.id !== 'letters')} />
      </details>

      {open?.kind === 'practice' && practiceTrick && (
        <Practice title={practiceTrick.title} items={practiceTrick.practice} trick={practiceTrick} view={open} setView={setOpen} onClose={() => setOpen(null)} />
      )}
      {open?.kind === 'mixed' && <Practice title="Mixed practice" items={data.final} mixed={data.tricks} view={open} setView={setOpen} onClose={() => setOpen(null)} />}
    </div>
  )
}

// one real PYQ on the card itself: where the trick worked (or, for tricks that don't work, where it slipped)
function Example({ t }) {
  const good = ['strong', 'useful', 'signal'].includes(t.verdict)
  const e = (good ? t.examples_held : t.examples_failed)?.[0] || t.examples_held?.[0]
  if (!e) return null
  const worked = t.examples_held?.includes(e)
  return (
    <figure className={`tkl__ex ${worked ? 'is-hit' : 'is-miss'}`}>
      <figcaption>{worked ? 'Real example: it worked' : 'Real example: it slipped'} · <QLink id={e.q} year={e.year} /></figcaption>
      {'option' in e ? (
        <p>{e.text.length > 160 ? `${e.text.slice(0, 158)}…` : e.text}<br />
          <span className="tkl__ex-out">Trick picks “{e.option}”{worked ? ', and that was the answer.' : <>, but the answer was “{e.answer}”.</>}</span></p>
      ) : (
        <p>“{e.text.length > 200 ? `${e.text.slice(0, 198)}…` : e.text}”<br />
          <span className="tkl__ex-out">The trick says {t.predicts}. Answer key: <b>{e.true ? 'correct' : 'wrong'}</b>.</span>
          {e.caught_by?.length > 0 && <span className="tkl__ex-save">But “{e.caught_by[0]}” gets it right. See “When two tricks disagree” below.</span>}</p>
      )}
    </figure>
  )
}

// using several tricks on one question
function Combine({ c }) {
  const cut = c.cut_wording
  const ex = c.example
  const L = ['a', 'b', 'c', 'd']
  return (
    <section className="tkl__combine" id="combine">
      <h2 className="tk__h2">Using more than one trick on a question</h2>
      <p className="tk__sub">Many questions trigger two or three tricks at once. How you combine them matters more than which tricks you use.</p>

      <div className="tkl__vs">
        <div className="tkl__way is-bad">
          <h3>✗ Cut every option a trick disagrees with</h3>
          <p>
            Every trick slips sometimes, and when you cut with several, any one slip throws out the right answer.
            Across {cut.questions} questions where the working tricks flag something, this threw out the right answer <b>{cut.misled} times ({Math.round((100 * cut.misled) / cut.questions)}%)</b>.
          </p>
        </div>
        <div className="tkl__way is-good">
          <h3>✓ Score the options instead</h3>
          <p>
            Give each option +1 for every trick it agrees with and −1 for every trick it goes against. Pick the highest score.
            This picked the right answer <b>{c.score_wording.right} times out of {c.score_wording.questions} ({Math.round(c.score_wording.rate)}%)</b>, more than twice
            the 25% of a random pick. When two or more of the strongest tricks flag the question, it was right <b>{c.score_strong2.right} of {c.score_strong2.questions}</b>.
          </p>
        </div>
      </div>

      {ex?.q && (
        <div className="tkl__worked">
          <h3>Worked example · <QLink id={ex.q} year={ex.year} /></h3>
          <ol className="tkl__worked-flags">
            {ex.flags.map((f) => (
              <li key={f.i}>
                <span className="tkl__worked-n">{['I', 'II', 'III', 'IV'][f.i] || f.i + 1}</span>
                <span>“{f.text}”<br /><small>{f.by[0]} → says <b>{f.says ? 'true' : 'false'}</b></small></span>
              </li>
            ))}
          </ol>
          <div className="tkl__worked-scores">
            {ex.options.map((o, k) => (
              <span key={k} className={k === ex.answer ? 'is-answer' : ''}>
                ({L[k]}) {o.text} <b>{o.score > 0 ? `+${o.score}` : o.score}</b>
              </span>
            ))}
          </div>
          <p className="tk__note">({L[ex.answer]}) scores highest, and it was the answer.</p>
        </div>
      )}

      {c.fights?.length > 0 && (
        <div className="tkl__fights" id="disagree">
          <h3>When two tricks disagree</h3>
          <p className="tk__sub">Sometimes one trick says true and another says false about the same statement. Here’s which one was usually right.</p>
          <div className="tkl__fight-list">
            {c.fights.map((f, k) => (
              <div key={k} className="tkl__fight">
                <p className="tkl__fight-who">
                  <span className={f.winner === 'true' ? 'is-win' : ''}>{f.true_trick}</span>
                  <em>vs</em>
                  <span className={f.winner === 'false' ? 'is-win' : ''}>{f.false_trick}</span>
                </p>
                <p className="tkl__fight-res">
                  <b>{f.winner === 'true' ? f.true_trick : f.false_trick}</b> was right {f.won} of {f.n} times ({Math.round(f.rate)}%).
                </p>
                {f.example && <p className="tkl__fight-ex"><QLink id={f.example.q} year={f.example.year} /> “{f.example.text.length > 140 ? `${f.example.text.slice(0, 138)}…` : f.example.text}” <small>{f.example.true ? 'true' : 'false'}</small></p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

function Verdict({ v }) {
  const d = VERDICT[v] || VERDICT.weak
  return <span className={`tk__v tk__v--${d.tone}`}>{d.label}</span>
}

function TrickCard({ t, onPractise, walk, setWalk }) {
  const pr = t.practice?.length || 0
  const d = VERDICT[t.verdict] || VERDICT.weak
  const thing = t.unit === 'questions' ? 'questions' : 'statements'
  return (
    <article className={`tkl__card tkl__card--${d.tone}`} id={`trick-${t.id}`}>
      <div className="tkl__top">
        <span className="tkl__src">{SOURCE(t)}</span>
        <Verdict v={t.verdict} />
      </div>
      <h3>{t.title}</h3>
      <p className="tkl__claim">{t.claim}</p>

      {t.rate != null && t.n > 0 && (
        <div className="tkl__score">
          <b>{Math.round(t.rate)}%</b>
          <span>worked {t.held} of {t.n} {times(t.n)}{t.base != null && <><br />without the trick: {Math.round(t.base)}%</>}</span>
        </div>
      )}
      {t.n > 0 && <Bar held={t.held} failed={t.failed} base={t.base} />}
      {t.base_why && (
        <details className="tkl__why">
          <summary>Why is it {Math.round(t.base)}% without the trick?</summary>
          <p>{t.base_why}</p>
        </details>
      )}
      <p className="tkl__verdict">{t.verdict_note || d.text}</p>
      {t.how?.length > 0 && (
        <div className={`tkl__how${d.group === 'skip' ? ' is-skip' : ''}`}>
          <h4>{d.group === 'skip' ? 'What to do instead' : 'How to use it'}</h4>
          <ol>{t.how.map((x, k) => <li key={k}>{x}</li>)}</ol>
        </div>
      )}
      <Example t={t} />

      <details className="tkl__proof">
        <summary>See the proof</summary>
        <div className="tkl__proof-body">
          {t.by_year && <YearBars rows={t.by_year} base={t.base} />}
          <p>Checked on <b>{t.n}</b> {thing}{t.subjects?.length ? ` in ${t.subjects.join(' and ')}` : ''}: it was right <b>{t.held}</b> {times(t.held)} and wrong <b>{t.failed}</b>.</p>
          {t.note && <p className="tk__note">{t.note}</p>}
          {t.extra_line && <p className="tk__note">{t.extra_line}</p>}
          {t.compare && <p className="tk__note">{t.compare.label}: {t.compare.rate}% (of {t.compare.n}).</p>}

          {t.elim && t.elim.questions > 0 && (
            <div className="tk__elim">
              <h4>Using only this trick, in {t.elim.questions} {qn(t.elim.questions)}</h4>
              <ul>
                <li className="is-good"><b>{t.elim.decisive}</b> {times(t.elim.decisive)} it led straight to the answer<ElimQs list={t.elim.qs?.decisive} /></li>
                <li className="is-ok"><b>{t.elim.narrowed}</b> {times(t.elim.narrowed)} it cut some wrong options<ElimQs list={t.elim.qs?.narrowed} /></li>
                <li className="is-bad"><b>{t.elim.misled}</b> {times(t.elim.misled)} it threw out the right answer<ElimQs list={t.elim.qs?.misled} /></li>
              </ul>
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
                {t.by_subject.map(([s, n, r]) => <span key={s} className="tk__chip">{s} <b>{Math.round(r)}%</b> <small>of {n}</small></span>)}
              </div>
            </div>
          )}

          {(t.examples_held?.length > 0 || t.examples_failed?.length > 0) && (
            <div className="tk__examples tk__examples--two">
              {t.examples_held?.length > 0 && <Examples title="Where it worked" items={t.examples_held} />}
              {t.examples_failed?.length > 0 && <Examples title="Where it slipped" items={t.examples_failed} />}
            </div>
          )}
        </div>
      </details>

      <div className="tkl__actions">
        {t.walk && <button type="button" className="btn btn--primary tkl__walk-btn" onClick={() => setWalk({})}>▶ Show me step by step</button>}
        {pr > 0 && d.group !== 'skip' && (
          <button type="button" className="btn tkl__try" onClick={onPractise}>Try it on {pr} PYQ{pr > 1 ? 's' : ''} →</button>
        )}
      </div>
      {walk && <Walkthrough t={t} group={d.group} step={walk.step || 0} setStep={(f) => setWalk({ step: typeof f === 'function' ? f(walk.step || 0) : f })} onClose={() => setWalk(null)} />}
    </article>
  )
}

function Bar({ held, failed, base }) {
  const n = held + failed
  if (!n) return null
  return (
    <div className="tk__bar" aria-hidden="true">
      <span className="tk__bar-held" style={{ width: `${(100 * held) / n}%` }} />
      <span className="tk__bar-failed" style={{ width: `${(100 * failed) / n}%` }} />
      {base != null && <i className="tkl__guess" style={{ left: `${base}%` }} />}
    </div>
  )
}

function Examples({ title, items }) {
  return (
    <div>
      <h4>{title}</h4>
      <ul>
        {items.map((e, k) => (
          <li key={k}>
            <QLink id={e.q} year={e.year} />{' '}
            {'option' in e ? <>{e.text} <i>Trick’s pick: {e.option}{e.answer ? `; answer: ${e.answer}` : ''}</i></>
              : <>“{e.text}” <small className={e.true ? 'is-true' : 'is-false'}>{e.true ? 'correct' : 'wrong'}</small></>}
          </li>
        ))}
      </ul>
    </div>
  )
}

// highlight the clue words inside a statement
function Marked({ text, marks }) {
  if (!marks?.length) return text
  const esc = marks.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length)
  const parts = text.split(new RegExp(`(${esc.join('|')})`, 'g'))
  return parts.map((p, k) => (marks.includes(p) ? <mark key={k} className="tkw__mark">{p}</mark> : p))
}

const ROMAN = ['1', '2', '3', '4', '5', '6']
const LET = ['a', 'b', 'c', 'd']

// a tutorial on one real PYQ: read, spot the clue, decide, cut, check
function Walkthrough({ t, group, step, setStep, onClose }) {
  const w = t.walk
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setStep((s) => Math.min(s + 1, steps.length - 1))
      if (e.key === 'ArrowLeft') setStep((s) => Math.max(s - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden' // on html: locking body (height 100%) would jump the page to the top
    return () => { window.removeEventListener('keydown', onKey); document.documentElement.style.overflow = '' }
  })
  const how = t.how || []
  const isSt = w.kind === 'statements'
  const flagged = isSt ? w.statements.map((x, i) => [x, i]).filter(([x]) => 'says' in x) : []
  const countTrick = t.id.startsWith('option-count')
  const ansCut = isSt && w.options[w.answer]?.cut != null
  const steps = isSt
    ? [
        { title: 'Read the question', text: 'Start like you would in the exam: read the question and each statement. Don’t look at the options yet.' },
        { title: 'Spot the clue', text: countTrick
            ? 'Now look at the options and count how many of them include each statement.'
            : how[0] || 'Look for the clue words.' },
        { title: 'Decide what the trick says', text: flagged.map(([x, i]) => `Statement ${ROMAN[i]} is probably ${x.says ? 'true' : 'false'}.`).join(' ') +
            (how[1] && !countTrick ? ` ${how[1]}` : '') },
        { title: 'Cut the options', text: `Cross out every option that disagrees. ${w.left === 1 ? 'Only one option is left.' : `${w.left} options are left; pick between them with what you know.`}` },
        { title: 'Check with the answer key', text: ansCut
            ? `The answer is (${LET[w.answer]}), and the trick crossed it out. Across all PYQs it worked only ${t.held} of ${t.n} times. That’s why it is in “Skip these”: judge the facts instead.`
            : `The answer is (${LET[w.answer]}). ${w.left === 1 ? 'The trick alone got you there.' : 'The trick narrowed it down and the answer was among the options left.'}` +
            (group !== 'use' ? ` It worked here, but across all PYQs it worked only ${t.held} of ${t.n} times, so don’t lean on it.` : '') },
      ]
    : [
        { title: 'Read the question', text: 'Read the question and all four options first.' },
        { title: 'Apply the trick', text: how.slice(0, 2).join(' ') || t.claim },
        { title: 'Check with the answer key', text: `The answer is (${LET[w.answer]}). ${w.pick === w.answer ? 'The trick picked it.' : 'The trick picked the wrong option here.'}` +
            (group === 'skip' ? ` Across all PYQs it worked only ${t.held} of ${t.n} times, no better than a random pick. That’s why it is in “Skip these”.`
              : group !== 'use' ? ` Across all PYQs it worked ${t.held} of ${t.n} times, so treat it as a hint only.` : '') },
      ]
  const last = steps.length - 1
  const S = steps[step]
  const showOptions = isSt ? step >= 1 : true
  return (
    <div className="tk__modal" role="dialog" aria-modal="true" aria-label={`Step by step: ${t.title}`} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="tk__panel tkw">
        <header className="tk__panel-head">
          <div>
            <p className="eyebrow">Step by step · <QLink id={w.q} year={w.year} /></p>
            <h2>{t.title}</h2>
          </div>
          <button type="button" className="tk__close" onClick={onClose} aria-label="Close">×</button>
        </header>

        <ol className="tkw__dots" aria-label="Steps">
          {steps.map((x, k) => (
            <li key={k} className={k === step ? 'is-on' : k < step ? 'is-done' : ''}>
              <button type="button" onClick={() => setStep(k)} aria-label={`Step ${k + 1}: ${x.title}`}>{k + 1}</button>
            </li>
          ))}
        </ol>

        <div className="tkw__say" aria-live="polite">
          <b>Step {step + 1} of {steps.length}: {S.title}</b>
          <p>{S.text}</p>
        </div>

        <div className="tkw__q">
          <p className="tkw__stem">{w.stem}</p>
          {isSt && (
            <ol className="tkw__sts">
              {w.statements.map((x, i) => {
                const hit = 'says' in x
                const dim = step >= 1 && step < last && !hit
                const verdict = step === last ? (x.true ? 'true' : 'false') : null
                return (
                  <li key={i} className={`${hit && step >= 1 ? 'is-hit' : ''}${dim ? ' is-dim' : ''}`}>
                    <span className="tkw__n">{ROMAN[i]}</span>
                    <span className="tkw__t">
                      {step >= 1 && hit ? <Marked text={x.text} marks={x.marks} /> : x.text}
                      {step >= 1 && countTrick && x.in != null && <> <em className="tkw__chip">in {x.in} of 4 options</em></>}
                      {step >= 2 && hit && step < last && <em className={`tkw__chip is-${x.says ? 't' : 'f'}`}>probably {x.says ? 'true' : 'false'}</em>}
                      {verdict && <em className={`tkw__chip is-${x.true ? 't' : 'f'}`}>answer key: {verdict}</em>}
                    </span>
                  </li>
                )
              })}
            </ol>
          )}
          {showOptions && (
            <ul className="tkw__opts">
              {w.options.map((o, k) => {
                const text = typeof o === 'string' ? o : o.text
                const cut = isSt && step >= 3 && o.cut != null
                const picked = !isSt && step >= 1 && k === w.pick
                const ans = step === last && k === w.answer
                return (
                  <li key={k} className={`${cut ? 'is-cut' : ''}${picked ? ' is-pick' : ''}${ans ? ' is-ans' : ''}`}>
                    <b>({LET[k]})</b> <span>{text}</span>
                    {cut && <small>cut: says statement {ROMAN[o.cut]} is {w.statements[o.cut].says ? 'false' : 'true'}</small>}
                    {picked && <small>the trick picks this</small>}
                    {ans && <small className="is-ans">answer</small>}
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="tkw__nav">
          <button type="button" className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>← Back</button>
          {step < last
            ? <button type="button" className="btn btn--primary" onClick={() => setStep(step + 1)}>Next →</button>
            : <button type="button" className="btn btn--primary" onClick={onClose}>Got it</button>}
        </div>
      </div>
    </div>
  )
}

// how the trick did in each four-year block, with the "without the trick" line
function YearBars({ rows, base }) {
  const shown = rows.filter((r) => r.n > 0)
  if (shown.length < 2) return null
  return (
    <div className="tkl__years">
      <h4>How it did over the years</h4>
      {rows.map((r) => (
        <div key={r.from} className="tkl__year">
          <span className="tkl__year-l">{r.from}–{String(r.to).slice(2)}</span>
          {r.n >= 5 ? (
            <>
              <span className="tkl__year-bar">
                <i className={r.rate > (base ?? 0) ? 'is-up' : 'is-down'} style={{ width: `${r.rate}%` }} />
                {base != null && <em style={{ left: `${base}%` }} />}
              </span>
              <span className="tkl__year-v"><b>{Math.round(r.rate)}%</b> of {r.n}</span>
            </>
          ) : (
            <span className="tkl__year-few">{r.n === 0 ? 'not used' : `only ${r.n}, too few`}</span>
          )}
        </div>
      ))}
      {base != null && <p className="tkl__year-key"><em /> line = without the trick ({Math.round(base)}%). Green bars beat it, red bars don’t.</p>}
    </div>
  )
}

// up to four of the questions behind a number, so people can open and see them
function ElimQs({ list }) {
  if (!list?.length) return null
  return <span className="tk__elim-qs"><span className="tk__eg">e.g.</span>{list.map((x) => <QLink key={x.q} id={x.q} year={x.year} />)}</span>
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

function Practice({ title, items, trick, mixed, view, setView, onClose }) {
  const [qs, setQs] = useState(null)
  const idx = view.idx || 0
  const chosen = view.chosen || {}
  const setIdx = (f) => setView((v) => ({ ...v, idx: f(v.idx || 0) }))
  const setChosen = (f) => setView((v) => ({ ...v, chosen: f(v.chosen || {}) }))
  useEffect(() => { loadGs().then(setQs) }, [])
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden' // on html: locking body (height 100%) would jump the page to the top
    return () => { window.removeEventListener('keydown', onKey); document.documentElement.style.overflow = '' }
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
            <p className="eyebrow">Try the trick</p>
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
        <h4>How the trick helps here</h4>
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
    return <div className="tk__how"><h4>How the trick helps here</h4><p>The trick points to option <b>({LETTER[it.opt]})</b> {q.options[it.opt]}.</p></div>
  }
  if (it.twins) {
    return <div className="tk__how"><h4>How the trick helps here</h4><p>The look-alike pair is <b>({LETTER[it.twins[0]]})</b> and <b>({LETTER[it.twins[1]]})</b>. Set the other two aside and decide between these.</p></div>
  }
  if (it.pairs) {
    return <div className="tk__how"><h4>How the trick helps here</h4><p>This question has {it.pairs} pairs, so the trick expects about <b>{it.expect}</b> of them to be correct. Check the pairs you are surest of first, then pick the option closest to {it.expect} correct.</p></div>
  }
  return <div className="tk__how"><h4>How the trick helps here</h4><p>{t.claim}</p></div>
}
