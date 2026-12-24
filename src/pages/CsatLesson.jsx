import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { questionPath } from '../pyqLinks.js'
import Spinner from '../Spinner.jsx'
import { FRESH, useData } from '../getData.js'
import { CSAT_LESSONS } from '../nav.js'
import { loadLesson } from './csatLessons/index.js'
import { METHODS } from './csatMethods.js'
import Paper from './Paper.jsx'
import { FactLists } from './CsatFacts.jsx'
import { FACTS } from './csatFacts.js'
import { LessonMenu, rememberLesson } from './CsatLessonMenu.jsx'
import './csat.css'

// One CSAT question type taught from zero (/prelims/csat/learn/:id): the basics, how to spot which tool a question needs,
// each tool step by step, real PYQs from easy to hard solved from the first thought, then traps.
// Lesson text: csatLessons/<id>.js. Questions: csat.json. Counts and practice links: csat-guide.json.

const LETTER = ['a', 'b', 'c', 'd']
const LEVELS = [
  ['level-0', 'Level 0', 'The basics'],
  ['level-1', 'Level 1', 'Spot it'],
  ['level-2', 'Level 2', 'The tools'],
  ['by-heart', 'By heart', 'Ready facts'], // only in lessons with lists in csatFacts.js
  ['level-3', 'Level 3', 'Solve PYQs'],
  ['level-4', 'Level 4', 'Traps'],
]
const practiseLink = (p) => `/prelims/pyq/questions?${new URLSearchParams({ paper: 'csat', topic: p.topic, micro: p.micro })}`

// a question stem: plain lines become paragraphs, runs of markdown table lines (| a | b |) become a table
function Stem({ text }) {
  const blocks = []
  for (const line of text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    if (line.startsWith('|')) {
      const cells = line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
      const last = blocks.at(-1)
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue
      if (last?.rows) last.rows.push(cells)
      else blocks.push({ rows: [cells] })
    } else blocks.push({ line })
  }
  return (
    <div className="cs__stem">
      {blocks.map((b, i) => (b.rows ? <Table key={i} columns={b.rows[0]} rows={b.rows.slice(1)} /> : <p key={i}>{b.line}</p>))}
    </div>
  )
}

function Table({ columns, rows }) {
  return (
    <div className="cs-l__qtable">
      <table>
        <thead><tr>{columns.map((c, i) => <th key={i} scope="col">{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

export default function CsatLesson() {
  const { id } = useParams()
  const [lesson, setLesson] = useState(undefined)
  const [bank, bankFailed] = useData('/data/pyq/csat.json', FRESH)
  const [guide, guideFailed] = useData('/data/pyq/csat-guide.json', FRESH)
  const [error, setError] = useState(false)
  useEffect(() => {
    let live = true
    setLesson(undefined)
    loadLesson(id).then((l) => { if (live) setLesson(l); if (l) rememberLesson(id) }).catch(() => live && setError(true))
    return () => { live = false }
  }, [id])
  if (lesson === null) {
    return (
      <div className="page"><p className="empty">This lesson doesn’t exist yet. <Link to="/prelims/csat#methods">See all CSAT question types</Link>.</p></div>
    )
  }
  if (error || bankFailed || guideFailed) return <div className="page"><p className="empty">The lesson could not be loaded. Reload to try again.</p></div>
  if (!lesson || !bank || !guide) return <div className="page"><Spinner label="Loading the lesson…" /></div>
  const card = guide.cards.find((c) => c.id === id)
  const at = CSAT_LESSONS.findIndex(([x]) => x === id)
  const around = [['Previous lesson', CSAT_LESSONS[at - 1]], ['Next lesson', CSAT_LESSONS[at + 1]]]
  const byId = new Map(bank.questions.map((q) => [q.id, q]))
  const toolName = Object.fromEntries(lesson.tools.map((t) => [t.id, t.name]))
  return (
    <div className="page cs cs-l">
      <section className="hero hero--sm">
        <p className="eyebrow"><Link to="/prelims">Prelims</Link> · <Link to="/prelims/csat">CSAT</Link> · Lesson</p>
        <h1 className="display">{lesson.title}, step by step</h1>
        <p className="lede">{lesson.intro}</p>
        {card && (
          <div className="cs__stats">
            <span><b>{card.new}</b> questions a paper since {guide.meta.new_years[0]}</span>
            <span><b>{card.total}</b> PYQs since {guide.meta.years[0]}</span>
            <span><b>{lesson.ladder.length}</b> solved here, easy to hard</span>
          </div>
        )}
      </section>

      <div className="cs-l__bar">
        <LessonMenu cards={guide.cards} current={id} />
        <nav className="cs-l__nav" aria-label="Levels">
          {LEVELS.filter(([anchor]) => anchor !== 'by-heart' || FACTS[id]).map(([anchor, n, label]) => <a key={anchor} href={`#${anchor}`}><b>{n}</b>{label}</a>)}
        </nav>
      </div>

      {/* ---------------------------------------------------------- level 0 */}
      <section className="cs__sec" id="level-0">
        <h2 className="cs__h2"><span className="cs-l__lv">Level 0</span>The basics, from zero</h2>
        <p className="cs__sub">Learn these basics first. Already know a topic? Answer its “Check yourself” question. If you get it right, skip to the next topic.</p>
        <div className="cs-l__basics">
          {lesson.basics.map((b, i) => (
            <article key={b.h} className="cs-l__block">
              <h3>{b.h}</h3>
              {b.text?.slice(0, b.table ? 0 : undefined).map((t) => <p key={t}>{t}</p>)}
              {b.table && (
                <table className="cs-l__table">
                  {b.head && <thead><tr>{b.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>}
                  <tbody>{b.table.map(([n, r]) => <tr key={n}><td>{n}</td><td>{r}</td></tr>)}</tbody>
                </table>
              )}
              {b.table && b.text?.map((t) => <p key={t}>{t}</p>)}
              {b.paper && <Paper work={b.paper} small why={lesson.detail && (lesson.detail.basics?.[`${i}p`] || [])} />}
              {b.check && (
                <details className="cs-l__check">
                  <summary><b>Check yourself:</b> {b.check.q}</summary>
                  {b.check.paper ? <Paper work={b.check.paper} small why={lesson.detail && (lesson.detail.basics?.[`${i}c`] || [])} /> : <p>{b.check.a}</p>}
                </details>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- level 1 */}
      <section className="cs__sec" id="level-1">
        <h2 className="cs__h2"><span className="cs-l__lv">Level 1</span>Spot it: which tool does this question need?</h2>
        <p className="cs__sub">Before solving anything, decide the tool. This first thought is what saves time in the exam.</p>
        <h3 className="cs-l__h3">The first 15 seconds</h3>
        <ol className="cs__steps">{lesson.spot.routine.map((s) => <li key={s}>{s}</li>)}</ol>
        <h3 className="cs-l__h3">Clue in the question → tool to use</h3>
        <div className="cs-l__cues" role="table">
          <div className="cs-l__cue cs-l__cue--head" role="row"><span role="columnheader">If the question says…</span><span role="columnheader">Use</span></div>
          {lesson.spot.cues.map(([see, tool, anchor]) => (
            <div key={see} className="cs-l__cue" role="row">
              <span role="cell">{see}</span>
              <span role="cell"><a href={`#tool-${anchor}`}>{tool}</a></span>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- level 2 */}
      <section className="cs__sec" id="level-2">
        <h2 className="cs__h2"><span className="cs-l__lv">Level 2</span>The tools, one at a time</h2>
        <p className="cs__sub">
          {lesson.detail
            ? 'Each tool: when to use it, why it works, the steps, two examples with the reason for every line, the usual mistake, and one for you to try.'
            : 'Each tool: when to use it, the steps, and a tiny example to try in your head.'}
        </p>
        <div className="cs-l__tools">
          {lesson.tools.map((t, k) => {
            const d = lesson.detail?.tools[t.id]
            const used = lesson.ladder.map((x, i) => ({ ...x, i, q: byId.get(x.id) })).filter((x) => x.tool === t.id && x.q)
            return (
            <article key={t.id} id={`tool-${t.id}`} className="cs-l__tool">
              <h3><span>{k + 1}</span>{t.name}</h3>
              <p className="cs-l__when"><b>Use it when:</b> {t.when}</p>
              {d && <><h4>Why it works</h4><p>{d.why}</p><h4>The steps</h4></>}
              <ol className="cs__steps">{t.steps.map((s, i) => <li key={s}>{s}{d && <span className="cs-l__more">{d.steps[i]}</span>}</li>)}</ol>
              {t.paper ? (
                <div className="cs-l__egp"><p><b>{d ? 'Example 1' : 'Tiny example'}:</b> {t.eg}</p><Paper work={t.paper} small why={d?.words} /></div>
              ) : <p className="cs-l__eg"><b>Tiny example:</b> {t.eg}</p>}
              {d && (
                <>
                  <div className="cs-l__egp"><p><b>Example 2:</b> {d.more.q}</p><Paper work={d.more.paper} small why={[]} /></div>
                  <p className="cs__trap"><b>The usual mistake:</b> {d.slip}</p>
                  <details className="cs-l__check">
                    <summary><b>Your turn:</b> {d.try.q}</summary>
                    <Paper work={d.try.paper} small why={[]} />
                    <p>{d.try.a}</p>
                  </details>
                </>
              )}
              {used.length > 0 && (
                <p className="cs-l__used"><span>PYQs that use this tool:</span>
                  {used.map((x) => <a key={x.id} href={`#pyq-${x.i + 1}`}>UPSC {x.q.year}, Q{x.q.num}</a>)}
                </p>
              )}
            </article>
            )
          })}
        </div>
      </section>

      {/* ---------------------------------------------------------- facts to know by heart */}
      {FACTS[id] && (
        <section className="cs__sec" id="by-heart">
          <h2 className="cs__h2"><span className="cs-l__lv">By heart</span>Ready facts that save time</h2>
          <p className="cs__sub">Learn these, and you can write the result down instead of working it out. Read a list, hide the answers, and test yourself.</p>
          <FactLists key={id} id={id} />
        </section>
      )}

      {/* ---------------------------------------------------------- level 3 */}
      <section className="cs__sec" id="level-3">
        <h2 className="cs__h2"><span className="cs-l__lv">Level 3</span>Real PYQs, easy to hard</h2>
        <p className="cs__sub">
          Try each one before opening the solution. Every solution starts where you should start: what do you notice, and which tool does that point to?
        </p>
        <div className="cs-l__ladder">
          {lesson.ladder.map((x, k) => {
            const q = byId.get(x.id)
            if (!q) return null
            const path = questionPath(q.id)
            return (
              <article key={x.id} id={`pyq-${k + 1}`} className="cs-l__q">
                <header>
                  <span className={`cs-l__diff cs-l__diff--${x.level.toLowerCase()}`}>{x.level}</span>
                  <span className="cs-l__qn">Question {k + 1} of {lesson.ladder.length} · UPSC {q.year}, Q{q.num}</span>
                </header>
                {q.passage && bank.passages?.[q.passage] && (
                  <details className="cs-l__passage" open>
                    <summary>Passage</summary>
                    <p>{bank.passages[q.passage]}</p>
                  </details>
                )}
                <Stem text={q.stem} />
                {q.table && <Table columns={q.table.columns} rows={q.table.rows} />}
                <ol className="cs__opts">{q.options.map((o, i) => <li key={i}><span>({LETTER[i]})</span>{o}</li>)}</ol>
                <details className="cs-l__sol">
                  <summary>Show the solution</summary>
                  <div className="cs-l__think">
                    <p><b>1. What do you notice?</b> {x.notice}</p>
                    <p><b>2. Which tool?</b> <a href={`#tool-${x.tool}`}>{toolName[x.tool]}</a></p>
                    {x.paper ? (
                      <div>
                        <b>3. On your {x.steps ? 'rough sheet' : 'question paper'}{lesson.detail && ', with the reason for each line'}</b>
                        <Paper work={x.paper} q={{ ...q, passage: bank.passages?.[q.passage] }} why={lesson.detail?.why[x.id]} />
                        {!lesson.detail && x.steps && <><h4>In words</h4><ol className="cs__steps cs__steps--worked">{x.steps.map((s) => <li key={s}>{s}</li>)}</ol></>}
                      </div>
                    ) : <div><b>3. Step by step</b><ol className="cs__steps cs__steps--worked">{x.steps.map((s) => <li key={s}>{s}</li>)}</ol></div>}
                    <p><b>4. Check:</b> {x.check}</p>
                  </div>
                  <p className="cs__ans">Answer: ({q.answer}) {q.options[LETTER.indexOf(q.answer)]}{path && <> · <Link to={path}>Open this question</Link></>}</p>
                </details>
              </article>
            )
          })}
        </div>
      </section>

      {/* ---------------------------------------------------------- level 4 */}
      <section className="cs__sec" id="level-4">
        <h2 className="cs__h2"><span className="cs-l__lv">Level 4</span>Traps and checks</h2>
        <div className="cs-l__traps">
          {lesson.traps.map(([h, t]) => <div key={h} className="cs__trap"><b>{h}.</b> {t}</div>)}
        </div>
        <p className="cs__take"><span>Time</span>{lesson.speed}</p>
        {card && (
          <div className="cs__practise">
            <span>Practise all {card.total} PYQs:</span>
            {card.parts.map((p) => <Link key={p.micro} to={practiseLink(p)}>{p.label} <i>{p.n}</i></Link>)}
          </div>
        )}
        <nav className="cs-l__around" aria-label="Other lessons">
          {around.map(([label, l]) => (l
            ? <Link key={label} to={`/prelims/csat/learn/${l[0]}`}><small>{label}</small><strong>{l[1]}</strong></Link>
            : <span key={label} />))}
        </nav>
        <p className="cs__note"><Link to={`/prelims/csat#csat-${id}`}>Back to the {METHODS[id]?.title || 'CSAT'} card</Link> · <Link to="/prelims/csat#methods">All CSAT question types</Link></p>
      </section>
    </div>
  )
}
