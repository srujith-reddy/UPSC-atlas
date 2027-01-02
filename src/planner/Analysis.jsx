import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { liveMistakes, useNotes } from '../notes/store.js'
import { LEVELS } from '../pages/Sure.jsx'
import { REASONS, countReasons } from '../pages/WhyWrong.jsx'
import { EXAM_DATE, NODES, addDays } from './engine.js'
import { analyse, byKind } from './analysis.js'
import { togglePick } from './store.js'

// A deep look at the preparation, in four short parts. Every line comes from what the student has marked and answered;
// nothing is guessed, and a part with too little behind it says so or stays away.

const few = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const STATE = { weak: 'Weak', none: 'Not started', untested: 'Needs questions', strong: 'Strong', going: 'Going on' }
const PARTS = [['all', 'Overall'], ['subjects', 'Subjects'], ['answers', 'Answers'], ['habits', 'Habits'], ['coverage', 'Coverage']]
const KNOWLEDGE = new Set(['concept', 'facts', 'confused']) // the other reasons are about care in the exam, not study
const per = (n) => (n < 1 ? 'under 1' : Math.round(n))
const pc = (x) => `${Math.round(x * 100)}%`
const short = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
const ago = (n) => (n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`)
const readSure = () => { try { return JSON.parse(localStorage.getItem('upscatlas.sure'))?.gs || {} } catch { return {} } }

function Part({ title, children }) { return <section className="pa2"><h2>{title}</h2>{children}</section> }
const Lines = ({ rows }) => (
  <ul className="pa2-why">{rows.map((r) => <li key={r.name} className={r.low ? 'is-low' : ''}><span>{r.name}{r.note && <small> {r.note}</small>}</span><i aria-hidden><i style={{ width: pc(r.v) }} /></i><b>{r.show ?? pc(r.v)}</b></li>)}</ul>
)
// right answers of a group; the lowest is marked when it is clearly behind
const rated = (list) => { const low = list.length > 1 ? Math.min(...list.map((r) => r.c / r.t)) : -1; const top = Math.max(...list.map((r) => r.c / r.t)); return list.map((r) => ({ name: r.name, note: `${r.c} of ${r.t}`, v: r.c / r.t, low: r.c / r.t === low && top - low >= 0.1 })) }

function Row({ node, note, picked, onOpen }) {
  return (
    <li>
      <div><button type="button" className="pw-name" onClick={() => onOpen(node.id)}>{node.label}</button><p>{NODES.get(node.id.split('/').slice(0, 2).join('/'))?.label} · {note}</p></div>
      <button type="button" className="pw-add" aria-pressed={picked} onClick={() => togglePick(node.id)}>{picked ? 'Added' : '+ Today'}</button>
    </li>
  )
}

export default function AnalysisView({ plan, computed, practice, bank, picks, openNode, showInTree, toToday, coverage }) {
  const a = useMemo(() => analyse(plan, computed, practice), [plan, computed, practice])
  const kinds = useMemo(() => (bank ? byKind(a.answers, bank) : null), [a.answers, bank])
  const [params, setParams] = useSearchParams()
  const part = params.get('v') === 'coverage' ? 'coverage' : PARTS.some(([id]) => id === params.get('a')) ? params.get('a') : 'all'
  const setPart = (id) => { const next = new URLSearchParams(params); next.set('v', 'analysis'); if (id === 'all') next.delete('a'); else next.set('a', id); setParams(next, { replace: true }) }
  const notes = useNotes()
  const mistakes = liveMistakes(notes).map(([, m]) => m).filter((m) => m.kind === 'pyq' && !m.done)
  const wrong = mistakes.filter((m) => !m.lucky)
  const reasons = countReasons(wrong)
  const marked = reasons.reduce((n, [, k]) => n + k, 0)
  const careless = reasons.filter(([id]) => !KNOWLEDGE.has(id)).reduce((n, [, k]) => n + k, 0)
  const lucky = mistakes.length - wrong.length
  const again = wrong.filter((m) => m.n >= 2).length
  const [sure] = useState(readSure)
  const levels = LEVELS.map(([id, name]) => ({ name, c: sure[id]?.[0] || 0, t: (sure[id]?.[0] || 0) + (sure[id]?.[1] || 0) })).filter((r) => r.t >= 5)
  const [year, setYear] = useState(2026)
  const [openSubject, setOpenSubject] = useState(null)
  const paper = a.papers.find((p) => p.year === year)
  const inPicks = (id) => picks.includes(id)

  const nav = <nav className="pa2-parts" aria-label="Parts of the analysis">{PARTS.map(([id, name]) => <button key={id} type="button" aria-pressed={part === id} onClick={() => setPart(id)}>{name}</button>)}</nav>
  if (part === 'coverage') return <div className="pa2-wrap">{nav}{coverage}</div>
  if (a.empty) return (
    <div className="pa2-wrap">{nav}<div className="pa2-empty">
      <div className="pa2-paper" aria-hidden>{Array.from({ length: 100 }, (_, i) => <i key={i} />)}</div>
      <h2>Your analysis starts with your first topic</h2>
      <p>These are the 100 questions of a real paper. Each topic you read fills in the questions it was behind.</p>
      <button type="button" className="btn btn--primary" onClick={toToday}>Go to today</button>
    </div></div>
  )

  const weak = [...a.subjects].filter((s) => s.state === 'weak').sort((x, y) => y.perPaper * (1 - y.rate) - x.perPaper * (1 - x.rate))[0]
  const open = a.subjects.find((s) => s.open >= 1)
  const known = a.signs.filter((s) => s.v !== null)
  const link = known.reduce((low, s) => (s.v < low.v ? s : low), known[0])
  const best = known.reduce((top, s) => (s.v > top.v ? s : top), known[0])
  const slow = a.pace && a.pace.left > 0 && a.pace.week < a.pace.need * 0.9
  const todo = [
    <>{link.tip} <b>{link.name}</b> is your weakest sign now.</>,
    !a.planned && <>{a.readLately ? `You read ${few(a.readLately, 'topic')} in the last four weeks` : 'You have read no new topic in the last four weeks'}. <button type="button" className="pw-link" onClick={toToday}>Make a plan</button> that fits the hours you have.</>,
    slow && <>Your plan needs about <b>{few(Math.ceil(a.pace.need), 'topic')}</b> a week, and you read {Math.round(a.pace.week)}. Change the plan to hours you can really keep.</>,
    weak && <>Your weakest subject is <b>{weak.label}</b>: {weak.correct} right of {weak.total}. Revise it before reading anything new in it.</>,
    a.slipping.length > 0 && link.id !== 'fresh' && <><b>{few(a.slipping.length, 'topic')}</b> read more than a week ago {a.slipping.length === 1 ? 'has' : 'have'} not been revised even once.</>,
    open && <><b>{open.label}</b> has the most left to gain: about {per(open.open)} questions a paper come from topics you have not read.</>,
  ].filter(Boolean).slice(0, 3)
  const trend = a.late.t >= 20 && a.early.t >= 20 ? [a.early.c / a.early.t, a.late.c / a.late.t] : null
  const most = Math.max(...a.subjects.map((s) => s.asked))
  const busiest = Math.max(1, ...a.weeks.map((w) => w.read + w.rev))

  return (
    <div className="pa2-wrap">
      {nav}
      <div className={`pa2-body is-${part}`}>

      {part === 'all' && <>
        <section className="pa2-top">
          <div className="pa2-paper" role="img" aria-label={`${year} paper: ${paper.revised} questions from topics you have revised, ${paper.read - paper.revised} from topics read once, ${paper.total - paper.read} from topics not read`}>
            {Array.from({ length: paper.total }, (_, i) => <i key={i} className={i < paper.revised ? 'v' : i < paper.read ? 'r' : ''} />)}
          </div>
          <div>
            <p className="pa2-big"><b>{paper.read}</b> of the {paper.total} questions in {year} came from topics you have read.</p>
            <p className="pw-quiet">You have revised the topics behind {paper.revised} of them. This counts topics, not marks.</p>
            <div className="pa2-years" role="group" aria-label="Paper">{a.papers.map((p) => <button key={p.year} type="button" aria-pressed={p.year === year} onClick={() => setYear(p.year)}>{p.year}</button>)}</div>
            <ul className="pa2-key"><li><i className="v" />Revised</li><li><i className="r" />Seen once</li><li><i />Not read</li></ul>
          </div>
        </section>

        <Part title="Five signs of your preparation">
          <ul className="pa2-signs">{a.signs.map((s) => (
            <li key={s.id} className={s === link && known.length > 1 ? 'is-low' : ''}>
              <div><b>{s.name}</b><strong>{s.v === null ? '–' : pc(s.v)}</strong></div>
              <i aria-hidden><i style={{ width: pc(s.v || 0) }} /></i>
              <p>{s.v === null ? 'Nothing to count yet.' : `${pc(s.v)} ${s.what}.`}</p>
            </li>))}</ul>
          {best !== link && <p className="pa2-line"><b>{best.name}</b> is your strongest sign. <b>{link.name}</b> is holding you back.</p>}
        </Part>

        <Part title="What to do now"><ol className="pa2-todo">{todo.map((t, i) => <li key={i}>{t}</li>)}</ol></Part>

        {a.pace && a.pace.left > 0 && <Part title="Your real speed">
          <Lines rows={[{ name: 'Topics you read in a week', v: a.pace.week / Math.max(a.pace.week, a.pace.need), show: a.pace.week.toFixed(a.pace.week < 10 ? 1 : 0), low: slow }, { name: 'Topics a week you need', v: a.pace.need / Math.max(a.pace.week, a.pace.need), show: Math.ceil(a.pace.need) }]} />
          <p className="pa2-line">{!a.pace.finish ? 'No new topic in the last four weeks.' : a.pace.finish < EXAM_DATE ? <>At this speed the reading ends on <b>{short(a.pace.finish)}</b>{a.pace.finish > addDays(EXAM_DATE, -30) ? ', which leaves little time to revise.' : '.'}</> : <>At this speed the reading would <b>not end before Prelims</b>.</>}</p>
        </Part>}
      </>}

      {part === 'subjects' && <>
        <Part title="Where the marks are">
          <ul className="pa2-subjects">
            {a.subjects.map((s) => (
              <li key={s.id}>
                <button type="button" aria-expanded={openSubject === s.id} onClick={() => setOpenSubject((id) => (id === s.id ? null : s.id))}>
                  <span><b>{s.label}</b><small>about {per(s.perPaper)} a paper</small></span>
                  <i aria-hidden style={{ width: `${Math.max(6, (s.asked / most) * 100)}%` }}><i style={{ width: pc(s.share) }} /></i>
                  <em className={`is-${s.state}`}>{STATE[s.state]}{s.total >= 10 ? ` · ${pc(s.rate)}` : ''}</em>
                </button>
                {openSubject === s.id && (
                  <div className="pa2-more">
                    <p>{s.begun ? <>Read {s.begun} of {few(s.topics, 'topic')}, revised {s.revised}. Last studied {ago(s.away)}.</> : <>None of its {few(s.topics, 'topic')} read yet.</>} {s.total > 0 && <>{s.correct} of {few(s.total, 'answer')} right.</>}</p>
                    {s.weakest.length > 0 && <p>Weakest here: {s.weakest.map((w, i) => <span key={w.id}>{i > 0 && ', '}<button type="button" className="pw-link" onClick={() => openNode(w.id)}>{w.label}</button> ({w.c} of {w.t})</span>)}.</p>}
                    <button type="button" className="pw-link" onClick={() => showInTree(s.id)}>Open in syllabus</button>
                  </div>)}
              </li>
            ))}
          </ul>
          <p className="pw-quiet">Counted from the papers of 2011 to 2026. The longer the line, the more it is asked. The filled part is what you have read. Tap a subject for more.</p>
        </Part>
        {(() => { const cold = a.subjects.filter((s) => s.away > 14).sort((x, y) => y.away - x.away); return cold.length > 0 && <Part title="Left alone for long"><p className="pa2-line">{cold.slice(0, 4).map((s, i) => <span key={s.id}>{i > 0 && ', '}<b>{s.label}</b> ({s.away} days)</span>)}. A short revision now saves a full reading later.</p></Part> })()}
        {a.unread.length > 0 && <Part title="Read these next">
          <ul className="pw-list pa2-rows">{a.unread.map((x) => <Row key={x.node.id} node={x.node} note={`${few(x.asked, 'question')} since 2011, ${x.late} of them since 2020`} picked={inPicks(x.node.id)} onOpen={openNode} />)}</ul>
        </Part>}
      </>}

      {part === 'answers' && (!computed.all.attempted ? <Part title="Your answers"><p className="pw-quiet">No answers yet. Practise some PYQs and this page fills up.</p></Part> : <>
        <Part title="Your answers">
          <p className="pa2-big"><b>{pc(computed.all.correct / computed.all.attempted)}</b> right, from {few(computed.all.attempted, 'answer')}.</p>
          {trend && <p className="pa2-line">In timed GS tests: {pc(trend[0])} before, <b>{pc(trend[1])}</b> in the last four weeks.</p>}
          {a.csat.total >= 10 && <p className="pa2-line">In CSAT: <b>{pc(a.csat.correct / a.csat.total)}</b>, from {few(a.csat.total, 'answer')}.</p>}
        </Part>
        {a.marks && <Part title="What wrong answers cost you">
          <Lines rows={[{ name: 'Won by right answers', v: a.marks.won / 200, show: `+${Math.round(a.marks.won)}` }, { name: 'Lost by wrong answers', v: a.marks.lost / 200, show: `−${Math.round(a.marks.lost)}`, low: true }]} />
          <p className="pw-quiet">Your {few(a.marks.total, 'GS answer')}, counted as if they were a paper of 100. It is not a prediction: in the exam you can leave questions.</p>
        </Part>}
        {!kinds ? <p className="pw-quiet">Looking at the questions you answered…</p> : <>
          {kinds.how.length > 1 && <Part title="By kind of question"><Lines rows={rated(kinds.how)} /></Part>}
          {kinds.long.length > 1 && <Part title="By length of question"><Lines rows={rated(kinds.long)} /><p className="pw-quiet">The 2026 paper was the longest since 2011, so long questions are worth the practice.</p></Part>}
          {kinds.age.length > 1 && <Part title="New papers and old ones"><Lines rows={rated(kinds.age)} /></Part>}
        </>}
        {levels.length > 1 && <Part title="When you feel sure, are you right?"><Lines rows={rated(levels)} />
          <p className="pw-quiet">{levels[0].name === 'Sure' && levels[0].c / levels[0].t < 0.75 ? 'You are wrong too often when you feel sure. Read the options once more before you mark.' : 'From the tests where you marked how sure you were, in this browser.'}</p></Part>}
        {reasons.length > 0 && <Part title="Why answers go wrong">
          <Lines rows={reasons.slice(0, 5).map(([id, n]) => ({ name: REASONS.find((r) => r[0] === id)[1], v: n / reasons[0][1], show: n }))} />
          {marked >= 5 && <p className="pa2-line"><b>{careless} of {marked}</b> are about care in the exam, not about study.</p>}
          <p className="pw-quiet">{REASONS.find((r) => r[0] === reasons[0][0])[2]}</p></Part>}
        {wrong.length > 0 && !reasons.length && <p className="pw-quiet">After a test, mark why each answer was wrong, and the pattern shows here.</p>}
        {(again > 0 || lucky > 0) && <Part title="Not settled yet">
          {again > 0 && <p className="pa2-line"><b>{few(again, 'question')}</b> went wrong more than once.</p>}
          {lucky > 0 && <p className="pa2-line"><b>{few(lucky, 'answer')}</b> {lucky === 1 ? 'was' : 'were'} right, but you were not sure.</p>}
          <Link className="pw-link" to="/prelims/revise">Revise today</Link></Part>}
      </>)}

      {part === 'habits' && <>
        {a.begun > 0 && <Part title="How well you are keeping it">
          <div className="pa2-kept">{['Read only', 'Revised once', 'Twice', '3 or more'].map((t, i) => <div key={t}><b>{a.kept[i]}</b><i aria-hidden style={{ height: `${Math.max(3, (a.kept[i] / Math.max(1, ...a.kept)) * 64)}px` }} className={`k${i}`} /><span>{t}</span></div>)}</div>
          {a.helps && <p className="pa2-line">You get <b>{pc(a.helps[1])}</b> right in topics you have revised, and <b>{pc(a.helps[0])}</b> in topics only read.</p>}
        </Part>}
        {a.slipping.length > 0 && <Part title="Slipping away">
          <ul className="pw-list pa2-rows">{a.slipping.slice(0, 5).map((x) => <Row key={x.node.id} node={x.node} note={`read ${x.days} days ago, never revised`} picked={inPicks(x.node.id)} onOpen={openNode} />)}</ul></Part>}
        <Part title="Your last eight weeks">
          <div className="pa2-weeks">{a.weeks.map((w, i) => (
            <div key={w.from} title={`Week of ${short(w.from)}: ${few(w.read, 'topic')} read, ${few(w.rev, 'revision')}, ${few(w.q, 'test question')}`}>
              <span className="pa2-weeks__bar"><i className="r" style={{ height: `${(w.rev / busiest) * 100}%` }} /><i style={{ height: `${(w.read / busiest) * 100}%` }} /></span>
              <b>{w.days}<small>/7</small></b><span>{i === 7 ? 'Now' : short(w.from)}</span>
            </div>))}</div>
          <ul className="pa2-key"><li><i className="v" />Topics read</li><li><i className="r" />Revisions</li></ul>
          <p className="pw-quiet">The number below each bar is the days you studied that week.</p>
        </Part>
        {a.habits && <Part title="Your habits">
          <p className="pa2-line">{a.habits.run > 1 ? <>You have studied <b>{a.habits.run} days in a row</b>. </> : null}{a.habits.rest > 1 ? <>Your longest break in eight weeks was <b>{a.habits.rest} days</b>.</> : 'You have not taken a break longer than a day in eight weeks.'}</p>
          <div className="pa2-dow">{a.habits.days.map((d) => <span key={d.name} title={`${d.name}: ${d.n} of the last 8`}><i aria-hidden style={{ opacity: 0.12 + 0.88 * Math.min(1, d.n / 8) }} />{d.name.slice(0, 3)}<small>{d.n}/8</small></span>)}</div>
          <p className="pw-quiet">How many of the last eight of each day you studied on.</p>
        </Part>}
      </>}
      </div>
    </div>
  )
}
