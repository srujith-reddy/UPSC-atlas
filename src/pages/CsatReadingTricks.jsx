import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { questionPath } from '../pyqLinks.js'

// CSAT reading-comprehension tricks, each checked against the answer keys since 2011.
// Numbers from scripts/analyse_csat_tricks.py (public/data/pyq/csat-tricks.json).

const VERDICT = {
  works: { label: 'Use it', tone: 'good', group: 'use' },
  tiebreak: { label: 'Tie-breaker', tone: 'ok', group: 'use' },
  hint: { label: 'Just a hint', tone: 'warn', group: 'hint' },
  'too-few': { label: 'Too few to tell', tone: 'muted', group: 'hint' },
  fails: { label: 'Doesn’t work', tone: 'bad', group: 'skip' },
}
const GROUPS = [
  { id: 'use', title: 'Use these', hint: 'They do clearly better than not using a trick at all.' },
  { id: 'hint', title: 'Just hints', hint: 'They lean the right way, but too weakly or too rarely to trust on their own.' },
  { id: 'skip', title: 'Popular, but they don’t work', hint: 'The answer keys say these are no better than a blind guess.' },
]
const ORDER = ['works', 'tiebreak', 'hint', 'too-few', 'fails']
const FORM = { statements: 'Statement questions', options: 'One-sentence options', two: 'Two-statement codes' }

function numbers(t) {
  if (t.form === 'statements') {
    const what = t.predicts === 'valid' ? 'valid' : 'not valid'
    return <>{what[0].toUpperCase() + what.slice(1)} in <b>{t.held} of {t.n}</b> statements ({Math.round(t.rate)}%). Any statement: {Math.round(t.base)}% {what}.</>
  }
  if (t.form === 'two') return <>The answer in <b>{t.held} of {t.n}</b> questions ({Math.round(t.rate)}%). Each code by chance: 25%.</>
  if (t.predicts === 'wrong') return <>Wrong in <b>{t.held} of {t.n}</b> options ({Math.round(t.rate)}%). Any option: 75% wrong.</>
  if (t.id === 'longest-option' || t.id === 'copies-passage') return <>Right in <b>{t.held} of {t.n}</b> questions ({Math.round(t.rate)}%). A blind pick: 25%.</>
  return <>Right in <b>{t.held} of {t.n}</b> such options ({Math.round(t.rate)}%). A blind pick: 25%.</>
}

function Example({ t }) {
  const ex = t.example
  if (!ex) return null
  const path = questionPath(ex.id)
  const where = path ? <Link to={path}>{ex.year} Q{ex.num}</Link> : `${ex.year} Q${ex.num}`
  // did the trick call this example right?
  const held = t.form === 'statements' ? ex.valid === (t.predicts === 'valid') : (ex.letter === ex.answer) === (t.predicts === 'right')
  if (t.form === 'two') return <p className="cs__trk-ex">{where}: the answer was “{ex.text}”.</p>
  if (t.form === 'statements') {
    return (
      <p className="cs__trk-ex">
        {where}: “{ex.text}” <span className={held ? 'is-hit' : 'is-miss'}>Key: {ex.valid ? 'valid' : 'not valid'}.</span>
        {!held && <> The trick would have got this one wrong.</>}
      </p>
    )
  }
  const right = ex.letter === ex.answer
  return (
    <p className="cs__trk-ex">
      {where}, option ({ex.letter}): “{ex.text}” <span className={held ? 'is-hit' : 'is-miss'}>{right ? 'This was the answer.' : `Not the answer; that was (${ex.answer}).`}</span>
      {!held && <> The trick would have misled you here.</>}
    </p>
  )
}

export default function CsatReadingTricks() {
  const [d, setD] = useState(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    fetch('/data/pyq/csat-tricks.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject())).then(setD).catch(() => setFailed(true))
  }, [])
  if (failed) return <section className="cs__sec" id="reading-tricks"><p className="empty">The reading tricks could not be loaded. Reload to try again.</p></section>
  if (!d) return null
  const { meta, combined, statement_kinds: kinds } = d
  const tricks = [...d.tricks].sort((a, b) => ORDER.indexOf(a.verdict) - ORDER.indexOf(b.verdict) || b.z - a.z)
  const neither = d.tricks.find((t) => t.id === 'neither')
  return (
    <section className="cs__sec" id="reading-tricks">
      <h2 className="cs__h2">Reading tricks, tested on every passage</h2>
      <p className="cs__sub">
        We checked {d.tricks.length} common reading-comprehension tricks against the answer keys for {meta.questions} questions from {meta.years[0]} to {meta.years[1]}:
        {' '}{meta.sentence_questions} where you pick one sentence, and {meta.code_questions} where you judge numbered statements ({meta.statements} statements in all).
        About half of those statements ({Math.round(meta.valid_rate)}%) were valid, so a statement trick has to beat a coin toss; an option trick has to beat a blind pick (25%).
      </p>

      {GROUPS.map((g) => {
        const list = tricks.filter((t) => VERDICT[t.verdict].group === g.id)
        if (!list.length) return null
        return (
          <div key={g.id} className={`cs__trk-group cs__trk-group--${g.id}`}>
            <h3>{g.title}</h3>
            <p className="cs__tabhint">{g.hint}</p>
            <div className="cs__trk-list">
              {list.map((t) => {
                const v = VERDICT[t.verdict]
                const faded = t.faded && g.id !== 'skip'
                return (
                  <article key={t.id} className={`cs__trk cs__trk--${v.tone}`}>
                    <header>
                      <span className={`cs__chip cs__chip--${v.tone}`}>{v.label}</span>
                      <span className="cs__trk-form">{FORM[t.form]}</span>
                    </header>
                    <p className="cs__trk-claim">{t.claim}</p>
                    <p className="cs__trk-num">{numbers(t)}</p>
                    {t.recent?.rate != null && (
                      <p className="cs__trk-recent">
                        Since {meta.recent_from}: {Math.round(t.recent.rate)}% against {Math.round(t.recent.base)}%
                        {faded ? ', no better than chance. It worked in older papers, but not lately.' : '.'}
                      </p>
                    )}
                    {t.id === 'neither' && t.codes && (
                      <p className="cs__trk-recent">
                        Answers: “Neither” {t.codes.neither}, “Both” {t.codes.both}, and one statement only {t.codes.one} (split between the two “only” codes).
                      </p>
                    )}
                    <Example t={t} />
                  </article>
                )
              })}
            </div>
          </div>
        )
      })}

      <div className="cs__take">
        <span>In plain words</span>
        <p>
          The strongest signal is the wording of a statement: extreme words (“only”, “all”, “must”, “cannot”) usually mean it goes beyond the passage, and careful words
          (“may”, “some”, “often”) usually mean it stays inside it. In sentence questions, cutting every option with an extreme or negative word and picking from
          the rest would be right {Math.round(combined.random_after)}% of the time instead of 25%, but it also cut the right answer in {combined.cut_answer} of {combined.questions} questions. Read the option before you cut it.
        </p>
        {kinds?.Assumption && kinds?.Inference && (
          <p>
            Assumptions are rejected more often than inferences: {Math.round(kinds.Assumption.valid)}% of assumption statements were valid, against {Math.round(kinds.Inference.valid)}% of
            inferences{kinds.Implication ? ` and ${Math.round(kinds.Implication.valid)}% of implications` : ''}. That fits “Neither” being the most common answer
            {neither ? ` (${Math.round(neither.rate)}% of two-statement questions)` : ''}: don’t feel you must accept one.
          </p>
        )}
        <p>Whether an option copies the passage, how long it is, or whether it says “should” tells you nothing. Judge what it claims, not how it looks.</p>
      </div>
      <p className="cs__note">
        Only official keys are used, plus the provisional key for the latest year; {meta.skipped_editorial} older questions with editorial answers are left out.
      </p>
    </section>
  )
}
