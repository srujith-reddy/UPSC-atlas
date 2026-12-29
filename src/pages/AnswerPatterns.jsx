import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import { pyqQuestionLink } from '../pyqLinks.js'
import Spinner from '../Spinner.jsx'
import { FRESH, useData } from '../getData.js'

// Which option was right, how often: answer letters, statement combinations, the 2022+ "how many" options and the
// Statement-I / II format. Numbers from scripts/analyse_answers.py (public/data/pyq/answer-patterns.json).

const LETTERS = ['a', 'b', 'c', 'd']
const FORMATS = [
  ['single', 'Single answer'], ['statements', 'Which statements'], ['pairs', 'Which pairs'],
  ['how-many', 'How many'], ['statement-i-ii', 'Assertion–Reason'],
]
const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : 0)
const sum = (xs) => xs.reduce((s, x) => s + x, 0)

export default function AnswerPatterns() {
  const [d, error] = useData('/data/pyq/answer-patterns.json', FRESH)
  if (error) return <p className="empty">The answer patterns could not be loaded. Reload to try again.</p>
  if (!d) return <Spinner label="Loading answer patterns…" />
  const { letters } = d
  const total = sum(letters.overall)
  const top = letters.overall.indexOf(Math.max(...letters.overall))
  const c3 = d.combos['3']
  const c4 = d.combos['4']
  const c2 = d.combos['2']
  const hm = d.howmany
  const si = d.statement_i_ii
  const siTotal = sum(si.two.map(([, n]) => n))
  const hm4 = hm.by_items.find((b) => b.items === 4)?.rows.find((r) => r.option === 'Only two')
  return (
    <div className="ap">
      <p className="tk__sub">
        We sorted every answer in {d.meta.questions.toLocaleString('en-IN')} GS questions ({d.meta.years[0]}–{d.meta.years[1]}) by question type.
        These rules won’t replace knowing the answer, but when you’re stuck between two options they tip the odds your way.
      </p>

      <div className="ap__rules">
        <Rule big={`${pct(c3.correct_count[2][1], c3.questions)}%`} title="Three statements? Usually two are right."
          text={`Exactly two were correct in ${c3.correct_count[2][1]} of ${c3.questions} questions. None correct: just ${c3.correct_count[0][1]} times. But this doesn’t help you finish: once you know one statement is wrong, “the other two are right” was the answer only ${d.one_wrong.right} of ${d.one_wrong.n} times, hardly better than guessing among what is left (${Math.round(d.one_wrong.chance)}%).`}
          ex={d.examples?.three_two} />
        <Rule big={`${pct(c4.correct_count[2][1] + c4.correct_count[3][1], c4.questions)}%`} title="Four statements? Two or three are right."
          text={`All four correct happened ${c4.correct_count[4][1]} times in ${c4.questions}; none correct, never. Be wary of “1 only” and “all four”: both won less often than a random pick when they were offered.`}
          ex={d.examples?.four_mid} />
        {hm4 && <Rule big={`${hm4.rate}%`} title="“How many” with four items? Bet on “Only two”."
          text={`It was the answer ${hm4.right} times in ${hm4.offered}. “Only one” won just ${hm.by_items.find((b) => b.items === 4)?.rows.find((r) => r.option === 'Only one')?.right ?? 0} times.`}
          ex={d.examples?.hm4_two} />}
        <Rule big={`${siTotal - (si.two.find((x) => x[0].startsWith('Both correct, II does not'))?.[1] ?? 0)}/${siTotal}`} title="Assertion and Reason both look right? The Reason explains it."
          text={`In assertion–reason questions, Statement I is the assertion and Statement II the reason. “Both correct, but the reason does not explain the assertion” was the answer only ${si.two.find((x) => x[0].startsWith('Both correct, II does not'))?.[1] ?? 0} times in ${siTotal}. The other three answers came up about equally often, so check both statements.`}
          ex={d.examples?.si_explains} />
        <Rule big={`${pct(c2.rows.find((r) => r.option === 'Both 1 and 2')?.right, c2.questions)}%`} title="Two statements? “Both” wins, slightly."
          text={`“Both 1 and 2” was right most often; “1 only” least (${pct(c2.rows.find((r) => r.option === '1 only')?.right, c2.questions)}%). A small lean, only for a true coin-toss.`}
          ex={d.examples?.two_both} />
        <Rule big="25%" title="Don’t count letters."
          text={`Each letter is the answer about a quarter of the time, and a question repeats the previous answer’s letter exactly 25% of the time. Five (c)s in a row means nothing; don’t change an answer to “balance” them.`} />
      </div>

      <details className="ap__all">
        <summary>See all the charts and numbers</summary>

      <nav className="ap__toc" aria-label="Sections">
        <a href="#ap-letters">Answer letters</a><a href="#ap-two">2 statements</a><a href="#ap-three">3 statements</a>
        <a href="#ap-four">4 statements</a><a href="#ap-howmany">How many (2022+)</a><a href="#ap-si">Assertion–Reason</a><a href="#ap-formats">Formats by year</a>
      </nav>

      {/* ------------------------------------------------------------ letters */}
      <section className="ap__sec" id="ap-letters">
        <h2 className="tk__h2">Which letter was right</h2>
        <div className="ap__tiles">
          <Tile big={`(${LETTERS[top]}) ${pct(letters.overall[top], total)}%`} text={`(${LETTERS[top]}) was the answer most often. Each letter would get 25% if spread perfectly evenly.`} />
          <Tile big={`${letters.same_as_previous.rate}%`} text={`Answers that repeat the previous question’s letter: exactly what you’d expect if the letters were random (25%). The letter sequence is random.`} />
          <Tile big={Math.max(...letters.longest_run.map((r) => r.run))} text="Longest run of one letter in a row (2022). Runs of 4 or 5 happen every year, so do not change an answer to break a streak." />
        </div>
        <Takeaway>
          Overall the letters are close to even, and the sequence follows no pattern: never pick a letter because “there have been too many (c)s”.
          The real skews come from the format, not the letter: in “how many” questions (b) wins because (b) is usually “Only two”, and
          assertion–reason (Statement I / II) answers are rarely (b), where UPSC puts “both correct, but the reason does not explain the assertion”. Read the option, not the letter.
        </Takeaway>
        <Legend items={LETTERS.map((l, k) => [`(${l})`, `var(--ap-${k + 1})`])} />
        <h3 className="ap__h3">By question format</h3>
        <StackRows rows={letters.by_format.map((r) => ({ label: FORMATS.find((f) => f[0] === r.format)?.[1] || r.format, n: r.n }))} />
        <h3 className="ap__h3">Year by year</h3>
        <Heatmap rows={letters.by_year.map((r) => ({ label: r.year, n: r.n }))} total={{ label: 'All years', n: letters.overall }} />
        <h3 className="ap__h3">By subject</h3>
        <SubjectLetters letters={letters} />
      </section>

      {/* ------------------------------------------------------------ 2 statements */}
      <section className="ap__sec" id="ap-two">
        <h2 className="tk__h2">Two statements: 1 only, 2 only, both or neither</h2>
        <p className="tk__sub">{c2.questions} questions. All four options are always offered, so a random pick would be right 25% of the time.</p>
        <WinRows rows={c2.rows} />
        <Takeaway>
          “Both 1 and 2” wins most ({pct(c2.rows.find((r) => r.option === 'Both 1 and 2')?.right, c2.questions)}%) and “1 only” least.
          The lean is mild: if you are sure one statement is correct and truly cannot judge the other, “both” is the slightly better bet.
        </Takeaway>
      </section>

      {/* ------------------------------------------------------------ 3 statements */}
      <section className="ap__sec" id="ap-three">
        <h2 className="tk__h2">Three statements: which combination was right</h2>
        <CountDist title="How many of the three statements were correct" rows={c3.correct_count} n={c3.questions} />
        <Takeaway>
          Two of three statements were correct in {pct(c3.correct_count[2][1], c3.questions)}% of questions; none correct in only {c3.correct_count[0][1]} of {c3.questions}.
          Knowing that one is wrong doesn’t settle the other two: “the other two” was the answer {d.one_wrong.right} of {d.one_wrong.n} times, against {Math.round(d.one_wrong.chance)}% for a random pick among the options left.
          “None of them” is rarely the answer because it is rarely offered; when it is, it wins about as often as any other option, so don’t rule it out.
        </Takeaway>
        <h3 className="ap__h3">Each option: how often offered, how often right</h3>
        <WinRows rows={c3.rows} />
        <p className="tk__note">The win rate counts only the questions where that option was offered. “2 only” is offered less often but wins more often when it is.</p>
        <h3 className="ap__h3">Where “all of them” sits, and how it did</h3>
        <div className="ap__pos">
          {d.all_position.filter((r) => r.offered >= 10).map((r) => (
            <div key={r.letter}><b>({r.letter})</b> offered {r.offered} times, right {r.right} times <strong>{r.rate}%</strong></div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------ 4 statements */}
      <section className="ap__sec" id="ap-four">
        <h2 className="tk__h2">Four statements</h2>
        <CountDist title="How many of the four statements were correct" rows={c4.correct_count} n={c4.questions} />
        <Takeaway>
          With four statements, two or three are correct {pct(c4.correct_count[2][1] + c4.correct_count[3][1], c4.questions)}% of the time. All four correct happened
          {' '}{c4.correct_count[4][1]} times in {c4.questions}; none correct never.
        </Takeaway>
        <h3 className="ap__h3">The options that came up most</h3>
        <WinRows rows={c4.rows.filter((r) => r.offered >= 15).slice(0, 10)} />
      </section>

      {/* ------------------------------------------------------------ how many */}
      <section className="ap__sec" id="ap-howmany">
        <h2 className="tk__h2">“How many of the above are correct?” (2022 on)</h2>
        <p className="tk__sub">
          UPSC moved to “Only one / Only two / All / None” options in 2022 and used them heavily in 2023. {hm.questions} such questions so far.
        </p>
        {hm.by_items.filter((b) => b.questions >= 10).map((b) => (
          <div key={b.items} className="ap__block">
            <h3 className="ap__h3">{b.items} statements or pairs <small>{b.questions} questions</small></h3>
            <WinRows rows={b.rows} />
          </div>
        ))}
        <Takeaway>
          With four items, “Only two” was right in {pct(hm.by_items.find((b) => b.items === 4)?.rows.find((r) => r.option === 'Only two')?.right, hm.by_items.find((b) => b.items === 4)?.questions)}%
          {' '}of questions, more than twice what a random pick gets (25%). With three items, “Only two” still leads, and “Only one” is the weakest. When stuck between two counts, the middle count is the better bet.
        </Takeaway>
        <p className="tk__note">Five-item “how many” questions are too few to chart (5 so far; “Only three” was right in 4).</p>
        <h3 className="ap__h3">The right answer, year by year</h3>
        <YearStack rows={hm.by_year} />
      </section>

      {/* ------------------------------------------------------------ statement I / II */}
      <section className="ap__sec" id="ap-si">
        <h2 className="tk__h2">Assertion–Reason: Statement I / Statement II (2023 on)</h2>
        <p className="tk__sub">
          {siTotal} questions. UPSC calls them Statement I and Statement II, but they work like assertion and reason: Statement I is the <b>assertion</b> (a claim),
          Statement II the <b>reason</b> (offered as its explanation). You judge whether each is correct, and whether the reason explains the assertion.
        </p>
        <WinRows rows={si.two.map(([option, right]) => ({ option: arLabel(option), right, offered: siTotal, rate: pct(right, siTotal) }))} />
        <Takeaway>
          “Both correct, but the reason does not explain the assertion” was the answer only {si.two.find((x) => x[0].startsWith('Both correct, II does not'))?.[1] ?? 0} times in {siTotal}.
          When the assertion and the reason both look correct, UPSC almost always means the reason explains the assertion. The other three answers
          came up {si.two.filter((x) => !x[0].startsWith('Both correct, II does not')).map((x) => x[1]).join(', ')} times, too close to favour one: the error is planted in the reason about as often as in the assertion.
        </Takeaway>
        {si.three.length > 0 && (
          <>
            <h3 className="ap__h3">With a Statement III: one assertion, two reasons (2024–25)</h3>
            <WinRows rows={si.three.map(([option, right]) => ({ option: arLabel(option), right, offered: sum(si.three.map((x) => x[1])), rate: pct(right, sum(si.three.map((x) => x[1]))) }))} />
          </>
        )}
        {si.two_by_year?.length > 1 && <SiByYear si={si} latest={d.meta.years[1]} />}
      </section>

      {/* ------------------------------------------------------------ formats */}
      <section className="ap__sec" id="ap-formats">
        <h2 className="tk__h2">How the paper’s formats changed</h2>
        <Legend items={FORMATS.map(([, l], k) => [l, `var(--ap-${k + 1})`])} />
        <FormatColumns rows={d.formats_by_year} />
        <Takeaway>
          2023 was the year of “how many” questions ({d.formats_by_year.find((r) => r.year === 2023)?.['how-many']} of 100). By 2026 the paper had swung back
          to classic “which statements” questions. Practise both formats.
        </Takeaway>
      </section>
      </details>
    </div>
  )
}

// assertion–reason (Statement I / II) option labels, with the assertion / reason names added
const AR = {
  'I incorrect, II correct': 'Assertion (I) wrong, reason (II) correct',
  'I correct, II incorrect': 'Assertion (I) correct, reason (II) wrong',
  'Both correct, II explains I': 'Both correct, reason (II) explains assertion (I)',
  'Both correct, II does not explain I': 'Both correct, reason (II) does not explain assertion (I)',
  'II and III correct, both explain I': 'Both reasons (II, III) correct, both explain the assertion (I)',
  'Only one of II and III correct, and it explains I': 'One reason correct, and it explains the assertion (I)',
  'II and III correct, only one explains I': 'Both reasons correct, only one explains the assertion (I)',
}
const arLabel = (o) => AR[o] || o

// Statement I / II options are long sentences: say them briefly
function shortAnswer(a) {
  const o = a.toLowerCase().replace(/-/g, ' ')
  if (/^both statement i and statement ii are correct/.test(o)) return /not|does not/.test(o.split('correct')[1] || '') ? 'both correct, the reason (II) does not explain the assertion (I)' : 'both correct, the reason (II) explains the assertion (I)'
  if (/statement i is (not correct|incorrect)/.test(o)) return 'assertion (I) wrong, reason (II) correct'
  if (/statement i is correct but/.test(o)) return 'assertion (I) correct, reason (II) wrong'
  return a.length > 60 ? `${a.slice(0, 58)}…` : a
}

function Rule({ big, title, text, ex }) {
  return (
    <article className="ap__rule">
      <b className="ap__rule-big">{String(big).replace(/(\d+\.\d+)%/, (_, x) => `${Math.round(x)}%`)}</b>
      <h3>{title}</h3>
      <p>{text}</p>
      {ex?.length > 0 && (
        <div className="ap__rule-ex">
          <span>For example</span>
          <ul>{ex.slice(0, 2).map((e) => (
            <li key={e.q}>
              <Link to={pyqQuestionLink(e.q)}>{e.year} Q{Number(e.q.split('-').pop())}</Link>{' '}
              {e.line.length > 110 ? `${e.line.slice(0, 108)}…` : e.line} <em>Answer: {shortAnswer(e.answer)}</em>
            </li>
          ))}</ul>
        </div>
      )}
    </article>
  )
}

function Tile({ big, text }) {
  return <div className="ap__tile"><b>{big}</b><span>{text}</span></div>
}

function Takeaway({ children }) {
  return <p className="ap__take"><span>In plain words</span>{children}</p>
}

function Legend({ items }) {
  return (
    <div className="ap__legend">
      {items.map(([label, color]) => <span key={label}><i style={{ background: color }} />{label}</span>)}
    </div>
  )
}

// 100% stacked rows, one per format; segment labels when wide enough
function StackRows({ rows }) {
  return (
    <div className="ap__stack">
      {rows.map((r) => {
        const t = sum(r.n)
        return (
          <div key={r.label} className="ap__stack-row">
            <span className="ap__stack-label">{r.label} <small>{t}</small></span>
            <div className="ap__stack-bar">
              {r.n.map((v, k) => (
                <span key={k} style={{ width: `${(100 * v) / t}%`, background: `var(--ap-${k + 1})` }}
                  title={`(${LETTERS[k]}): ${v} of ${t} (${pct(v, t)}%)`}>
                  {(100 * v) / t >= 11 && <em>{Math.round((100 * v) / t)}%</em>}
                </span>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// rows x letters; cell shade = share of that row (one hue, light to dark)
// subject x letter, for all questions or one kind at a time: statement questions and single-answer questions lean differently,
// and the all-questions view hides it (history statement questions lean to (b); history single-answer ones don't)
const SUBJECT_VIEWS = [['all', 'All questions'], ['statements', 'Statement questions'], ['single', 'Single answer']]
function SubjectLetters({ letters }) {
  const [view, setView] = useState('all')
  const sf = letters.by_subject_format
  const rows = view === 'all' || !sf ? letters.by_subject : sf[view]
  const hist = sf?.statements?.find((r) => r.subject === 'History (all four)')
  const histSingle = sf?.single?.find((r) => r.subject === 'History (all four)')
  const share = (r, k) => Math.round((100 * r.n[k]) / sum(r.n))
  return (
    <>
      {sf && (
        <div className="tkl__sbs-tabs" role="tablist" aria-label="Which questions">
          {SUBJECT_VIEWS.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={view === id} onClick={() => setView(id)}>{label}</button>
          ))}
        </div>
      )}
      <Heatmap rows={rows.map((r) => ({ label: `${r.subject} (${sum(r.n)})`, n: r.n }))} share />
      {view === 'statements' && hist && (
        <Takeaway>
          History statement questions lean hard to (b): {share(hist, 1)}% across {sum(hist.n)} questions, against {share(hist, 0)}% for (a) and {share(hist, 3)}% for (d).
          That comes from how UPSC orders the codes (the middle-sized combination usually sits at (b)), so read it as “expect a middle-sized answer”, and use the letter only as a last tie-break.
          Science &amp; Tech leans the other way, to (c) and (d), where “all of them” usually sits.
        </Takeaway>
      )}
      {view === 'single' && histSingle && (
        <Takeaway>
          Single-answer questions have no letter worth betting on in any subject: history’s (b) lean disappears here ({share(histSingle, 1)}% across {sum(histSingle.n)} questions).
          Rule out an option instead; that is worth far more than any letter.
        </Takeaway>
      )}
    </>
  )
}

// Assertion-Reason (two statements), year by year: which answer UPSC favoured has changed
const SI_SHORT = {
  'Both correct, II explains I': 'Both right, explains', 'Both correct, II does not explain I': 'Both right, doesn’t explain',
  'I correct, II incorrect': 'Assertion right, reason wrong', 'I incorrect, II correct': 'Assertion wrong, reason right',
}
function SiByYear({ si, latest }) {
  const rows = si.two_by_year
  const top = (r) => si.two_order[r.n.indexOf(Math.max(...r.n))]
  const last = rows[rows.length - 1]
  return (
    <>
      <h3 className="ap__h3">Year by year (two statements)</h3>
      <Heatmap rows={rows.map((r) => ({ label: `${r.year} (${sum(r.n)})`, n: r.n }))} cols={si.two_order.map((k) => SI_SHORT[k] || k)} />
      <Takeaway>
        The favourite answer has kept changing:{' '}
        {rows.map((r, k) => (
          <Fragment key={r.year}>{k > 0 && (k === rows.length - 1 ? ', then ' : ', ')}“{(SI_SHORT[top(r)] || top(r)).toLowerCase()}” in {r.year} ({Math.max(...r.n)} of {sum(r.n)})</Fragment>
        ))}.
        The one steady pattern: “both right, but the reason doesn’t explain” has almost never been the answer. With so few questions a year, don’t bet on any one year’s favourite.
        {last.year < latest && <> There were none after {last.year}.</>}
      </Takeaway>
    </>
  )
}

function Heatmap({ rows, total, share, cols }) {
  const all = total ? [...rows, { ...total, total: true }] : rows
  return (
    <div className="ap__heat" role="table">
      <div className="ap__heat-row ap__heat-row--head" role="row">
        <span role="columnheader" />{(cols || LETTERS.map((l) => `(${l})`)).map((l) => <span key={l} role="columnheader">{l}</span>)}
      </div>
      {all.map((r) => {
        const t = sum(r.n)
        const m = Math.max(...r.n)
        return (
          <div key={r.label} className={`ap__heat-row${r.total ? ' is-total' : ''}`} role="row">
            <span role="rowheader">{r.label}</span>
            {r.n.map((v, k) => {
              const s = v / t
              // shade from 18% share (lightest) to 36% (darkest)
              const a = Math.max(0, Math.min(1, (s - 0.16) / 0.2))
              return (
                <span key={k} role="cell" className={v === m ? 'is-max' : ''} title={`${r.label}, ${cols ? cols[k] : `(${LETTERS[k]})`}: ${v} of ${t} (${pct(v, t)}%)`}
                  style={{ background: `color-mix(in srgb, var(--ap-seq) ${Math.round(12 + a * 70)}%, transparent)` }}>
                  {share ? `${Math.round(100 * s)}%` : v}
                </span>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

// horizontal win-rate bars with the 25% chance line
function WinRows({ rows: all }) {
  // options offered fewer than 5 times say nothing; one scale (0-60%) for every chart so bars compare across charts
  const rows = all.filter((r) => r.offered >= 5)
  const max = Math.max(60, ...rows.map((r) => r.rate || 0))
  const best = Math.max(...rows.map((r) => (r.offered >= 10 ? r.rate || 0 : 0)))
  return (
    <div className="ap__win">
      <div className="ap__win-axis" aria-hidden="true">
        <span style={{ left: `${(25 / max) * 100}%` }}>random pick 25%</span>
      </div>
      {rows.map((r) => (
        <div key={r.option} className={`ap__win-row${r.rate === best && r.offered >= 10 ? ' is-best' : ''}`}>
          <span className="ap__win-label">{r.option}</span>
          <div className="ap__win-track" title={`${r.option}: right ${r.right} of ${r.offered} times offered`}>
            <span className="ap__win-bar" style={{ width: `${((r.rate || 0) / max) * 100}%` }} />
            <span className="ap__win-chance" style={{ left: `${(25 / max) * 100}%` }} />
          </div>
          <span className="ap__win-val"><b>{r.rate ?? 0}%</b> <small>{r.right} of {r.offered}</small></span>
        </div>
      ))}
    </div>
  )
}

function CountDist({ title, rows, n }) {
  const max = Math.max(...rows.map(([, c]) => c))
  return (
    <div className="ap__dist">
      <h3 className="ap__h3">{title} <small>{n} questions</small></h3>
      <div className="ap__dist-cols">
        {rows.map(([k, c]) => (
          <div key={k} className="ap__dist-col" title={`${k} correct: ${c} questions (${pct(c, n)}%)`}>
            <em>{pct(c, n)}%</em>
            <span style={{ height: `${(c / max) * 100}%` }} className={c === max ? 'is-max' : ''} />
            <b>{k === rows.length - 1 ? `All ${k}` : k === 0 ? 'None' : `${k} correct`}</b>
          </div>
        ))}
      </div>
    </div>
  )
}

const HM_ORDER = ['None', 'Only one', 'Only two', 'Only three', 'Only four', 'All']
function YearStack({ rows }) {
  return (
    <>
      <Legend items={HM_ORDER.slice(0, 4).concat('All').filter((x, i, a) => a.indexOf(x) === i).map((l, k) => [l, `var(--ap-${k + 1})`])} />
      <div className="ap__stack">
        {rows.map((r) => {
          const m = Object.fromEntries(r.right)
          const parts = ['None', 'Only one', 'Only two', 'Only three', 'All'].map((k) => m[k] || 0)
          const four = m['Only four'] || 0
          if (four) parts[3] += four
          return (
            <div key={r.year} className="ap__stack-row">
              <span className="ap__stack-label">{r.year} <small>{r.total}</small></span>
              <div className="ap__stack-bar">
                {parts.map((v, k) => v > 0 && (
                  <span key={k} style={{ width: `${(100 * v) / r.total}%`, background: `var(--ap-${k + 1})` }}
                    title={`${r.year}: ${['None', 'Only one', 'Only two', 'Only three (or four)', 'All'][k]} was right ${v} of ${r.total}`}>
                    {(100 * v) / r.total >= 12 && <em>{v}</em>}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <p className="tk__note">“Only three” includes 3 questions in 2025 where the answer was “Only four”.</p>
    </>
  )
}

function FormatColumns({ rows }) {
  return (
    <div className="ap__cols" role="img" aria-label="Question formats in each year">
      {rows.map((r) => {
        const t = sum(FORMATS.map(([k]) => r[k] || 0))
        return (
          <div key={r.year} className="ap__col" title={FORMATS.map(([k, l]) => `${l}: ${r[k] || 0}`).join('\n')}>
            <div className="ap__col-bar">
              {FORMATS.map(([k], i) => (r[k] ? <span key={k} style={{ height: `${(100 * r[k]) / t}%`, background: `var(--ap-${i + 1})` }} /> : null))}
            </div>
            <b>{String(r.year).slice(2)}</b>
          </div>
        )
      })}
    </div>
  )
}
