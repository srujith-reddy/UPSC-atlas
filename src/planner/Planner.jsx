import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useHistoryView } from '../useRouteScroll.js'
import { useAccount } from '../AccountContext.jsx'
import {
  NODES, PAPERS, LEAVES, PYQ_YEARS, pathOf, leavesUnder, computeAll, planToday, pct, rollColor, pyqLink,
  articleNode, EXAM_DATE, WEAK, STRONG, NEGLECT_DAYS, CUSTOM, recallFor, recallLink,
} from './engine.js'
import {
  usePlanner, restoreNode, setStage, tapStage, setTested, logRevision, updateNode, resetNode, addScore, addCurrentAffair,
  setDaily, togglePick, addCustom, removeCustom, STAGES, STAGE_SHORT, exportPlan, importPlan,
  setAuto, setPriority,
  setSize,
} from './store.js'
import { PlanSetup, PlanToday } from './Plan.jsx'
import { isDone, makePlan, nextDates, priorityOf, sizeMinutes, sizeOf } from './week.js'
import AnalysisView from './Analysis.jsx'
import './plan.css'
import { usePlannerSyncStatus } from './sync.js'

// Prelims syllabus tracker and study planner (/prelims/planner).
// Views: Today (what to do now), Syllabus (the tree with one-tap status) and Coverage (heatmap and exam countdown).
// ?n=<subtopic id> opens a subtopic's page over the view, so Back closes it.

const EXAM_LABEL = new Date(`${EXAM_DATE}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const VIEWS = [['today', 'Today'], ['analysis', 'Analysis'], ['syllabus', 'Syllabus'], ['coverage', 'Coverage']]
const COLOR_LABEL = { green: 'Strong', yellow: 'In progress', red: 'Weak or overdue', none: 'Not started' }
const PR_LABEL = { high: 'High', medium: 'Medium', low: 'Low' }

function readGuestPyq() {
  try { return JSON.parse(localStorage.getItem('pyq-progress-v1')) || {} } catch { return {} }
}

// UPSC CSE question banks, loaded once when a page needs question text
let bankRequest = null
function loadBank() {
  if (!bankRequest) {
    const get = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.json() })
    bankRequest = Promise.all(['/data/pyq/gs.json', '/data/pyq/cse-1995-2010.json', '/data/pyq/csat.json'].map(get))
      .then((files) => new Map(files.flatMap((f) => f.questions).map((q) => [q.id, q])))
      .catch((e) => { bankRequest = null; throw e })
  }
  return bankRequest
}
function useBank(wanted) {
  const [bank, setBank] = useState(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!wanted || bank) return
    let on = true
    loadBank().then((b) => on && setBank(b)).catch(() => on && setFailed(true))
    return () => { on = false }
  }, [wanted, bank])
  return { bank, failed }
}

const fmtDate = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
const plural = (n, one, many = `${one}s`) => `${n.toLocaleString('en-IN')} ${n === 1 ? one : many}`
const crumbs = (id) => {
  const n = NODES.get(id)
  if (n?.custom) return [n.parent && NODES.get(n.parent).label, n.topic].filter(Boolean).join(' › ') || 'My own topic'
  return pathOf(id).slice(1, -1).map((x) => x.label).join(' › ')
}

export default function Planner() {
  const [params, setParams] = useSearchParams()
  const view = VIEWS.some(([v]) => v === params.get('v')) ? params.get('v') : 'today'
  const openId = params.get('n')
  const plan = usePlanner()
  const { user, practice } = useAccount()
  const [guestPyq] = useState(readGuestPyq)
  const pyqAnswers = user ? practice : guestPyq
  // while a plan runs, its own days are the only revision dates shown anywhere on these pages
  const computed = useMemo(() => {
    const plain = computeAll(plan, pyqAnswers)
    if (!plan.auto?.on) return plain
    return computeAll(plan, pyqAnswers, nextDates(makePlan(plan.auto, plain, plain.now, plan.auto.day?.d === plain.now ? plan.auto.day.items.filter((x) => !isDone(x, plain)) : null)))
  }, [plan, pyqAnswers])
  const today = useMemo(() => planToday(plan, computed), [plan, computed])
  const [toast, setToast] = useState(null)
  // the open branches belong to the history entry, so Back from another page finds the tree as it was (and its scroll fits)
  const [expanded, setExpanded] = useHistoryView('planner-expanded', new Set([...PAPERS.map((p) => p.id), 'my']), true)

  const go = (changes, push = false) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(changes)) { if (v) next.set(k, v); else next.delete(k) }
    setParams(next, push ? { state: { keepScroll: true } } : { replace: true }) // a push opens a sheet over the page: keep its scroll
  }
  const openNode = (id) => go({ n: id }, true)
  const closeNode = () => {
    if ((window.history.state?.idx ?? 0) > 0) window.history.back()
    else go({ n: null })
  }
  const showInTree = (id) => {
    setExpanded((s) => new Set([...s, ...pathOf(id).map((n) => n.id), 'my']))
    go({ v: 'syllabus', n: null })
    setTimeout(() => document.getElementById(`pl-${id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60)
  }

  const tap = (id, step) => {
    const before = tapStage(id, step)
    const now = Math.min(5, plan.nodes[id]?.s || 0) === step ? step - 1 : step
    setToast({ key: Date.now(), msg: `${NODES.get(id).label}: ${STAGES[now].toLowerCase()}`, undo: () => restoreNode(id, before) })
  }
  const revise = (id) => {
    const before = computed.leaf.get(id).record
    logRevision(id)
    setToast({ key: Date.now(), msg: `Revision logged: ${NODES.get(id).label}`, undo: () => restoreNode(id, before) })
  }
  const { all } = computed
  const say = (msg, undo) => setToast({ key: Date.now(), msg, undo })
  const [setup, setSetup] = useState(false)
  const used = all.started > 0 || today.picks.length > 0 || CUSTOM.length > 0 // someone who knows the planner: their page first
  const auto = plan.auto
  const { bank: analysisBank } = useBank(view === 'analysis' && params.get('a') === 'answers') // question texts, only where they are needed
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(t)
  }, [toast])

  const actions = { tap, revise, openNode }

  return (
    <div className="page planner">
      <header className={`pl-head${view === 'syllabus' ? '' : ' is-slim'}`}>
        <div>
          <h1 className="pl-title">Planner</h1>
          <p className="pl-sub">
            <strong>{all.complete}</strong> of {all.total} subtopics complete ({pct(all)}%)
            {' · '}<strong>{today.daysLeft >= 0 ? plural(today.daysLeft, 'day') : 'Prelims 2027 is over'}</strong>{today.daysLeft >= 0 && <> to Prelims ({EXAM_LABEL})</>}
            {!auto?.on && all.due > 0 && <> · <span className="pl-warn">{plural(all.due, 'revision')} due</span></>}
            {!auto?.on && all.red > 0 && <> · <span className="pl-bad">{all.red} weak</span></>}
          </p>
        </div>
        <Search onOpen={openNode} onShow={showInTree} />
      </header>

      <div className="pl-viewbar">
      <nav className="pl-tabs" aria-label="Planner views">
        {VIEWS.map(([v, label]) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => go({ v: v === 'today' ? null : v })}>
            {label}
            {v === 'today' && !auto?.on && today.due.length > 0 && <span className="pl-count">{today.due.length}</span>}
          </button>
        ))}
      </nav>
      <SyncNote signedIn={Boolean(user)} />
      </div>

      {view === 'today' && (setup || (!auto && !used)) && (
        <PlanSetup key={auto?.on ? 'edit' : 'new'} auto={auto} picked={auto?.on ? [] : today.picks.map((e) => e.node.id)} computed={computed}
          onDone={(next) => { setAuto(next); setSetup(false); window.scrollTo(0, 0) }}
          onCancel={setup || !auto ? () => { setSetup(false); if (!auto) setAuto({ on: false }) } : null}
          onStop={auto?.on ? () => { setAuto({ ...auto, on: false }); setSetup(false) } : null} />
      )}
      {view === 'today' && !setup && auto?.on && <PlanToday computed={computed} auto={auto} actions={actions} say={say} onChange={() => { setSetup(true); window.scrollTo(0, 0) }} />}
      {view === 'today' && !setup && !auto?.on && (auto || used) && (
        <div className="pw-invite"><p><b>Let the planner make your plan.</b> Tell it your hours and how many revisions you want.</p><button type="button" className="btn btn--primary" onClick={() => setSetup(true)}>Make my plan</button></div>
      )}
      {view === 'analysis' && <AnalysisView plan={plan} computed={computed} practice={pyqAnswers} bank={analysisBank} picks={today.picks.map((e) => e.node.id)} openNode={openNode} showInTree={showInTree} toToday={() => go({ v: null })} />}
      {view === 'today' && !setup && auto?.on && <section className="pw-own"><Picker picks={today.picks.map((e) => e.node.id)} computed={computed} closed /></section>}
      {view === 'today' && !setup && !auto?.on && (auto || used) && <TodayView today={today} computed={computed} actions={actions} pyqAnswers={pyqAnswers} tests={plan.tests} />}
      {view === 'syllabus' && <TreeView computed={computed} expanded={expanded} setExpanded={setExpanded} actions={actions} />}
      {view === 'coverage' && <CoverageView plan={plan} today={today} computed={computed} actions={actions} />}

      {openId && NODES.get(openId) && !NODES.get(openId).kids && (
        <NodeSheet id={openId} picked={today.picks.some((e) => e.node.id === openId)} st={computed.leaf.get(openId)} pyqAnswers={pyqAnswers} plan={plan} onClose={closeNode} onShowInTree={() => showInTree(openId)} actions={actions} />
      )}

      {toast && (
        <div className="pl-toast" role="status" key={toast.key}>
          <span>{toast.msg}</span>
          <button type="button" onClick={() => { toast.undo(); setToast(null) }}>Undo</button>
        </div>
      )}
    </div>
  )
}

const SYNC_TEXT = {
  syncing: 'Saving to your account…', synced: 'Saved to your account', offline: 'Not saved to your account yet: kept in this browser and retried',
  unavailable: 'Account sync is not set up yet: kept in this browser', local: 'Kept in this browser',
}
function SyncNote({ signedIn }) {
  const status = usePlannerSyncStatus()
  return (
    <p className={`pl-sync is-${signedIn ? status : 'guest'}`} role="status">
      {signedIn ? SYNC_TEXT[status] : <>Kept in this browser. <Link to="/account">Sign in</Link> to keep it in your account.</>}
    </p>
  )
}

// ——— one-tap status ———————————————————————————————————————————————

// Five small buttons, one per step, so a slip of the finger cannot jump two steps
function StageButton({ id, st, onTap }) {
  const name = NODES.get(id).label
  return (
    <span className={`pl-steps is-${st.color}`} role="group" aria-label={`${name}: ${STAGES[st.stage]}`} onClick={(e) => e.stopPropagation()}>
      {STAGE_SHORT.slice(1).map((label, i) => {
        const step = i + 1
        const on = st.stage >= step
        return (
          <button key={step} type="button" className={on ? 'on' : ''} aria-pressed={on}
            title={st.stage === step ? `${STAGES[step]}: tap again to undo` : `Mark ${STAGES[step].toLowerCase()}`}
            aria-label={`${STAGES[step]}${st.stage === step ? ' (tap again to undo)' : ''}`} onClick={() => onTap(id, step)}>{label}</button>
        )
      })}
    </span>
  )
}

const Dot = ({ color }) => <span className={`pl-dot is-${color}`} aria-label={COLOR_LABEL[color]} title={COLOR_LABEL[color]} />
const Bar = ({ r }) => (
  <span className="pl-bar" aria-hidden>
    <i className="g" style={{ width: `${(r.green / r.total) * 100}%` }} />
    <i className="y" style={{ width: `${(r.yellow / r.total) * 100}%` }} />
    <i className="r" style={{ width: `${(r.red / r.total) * 100}%` }} />
  </span>
)
const Pr = ({ pr }) => pr && <span className={`pl-pr is-${pr}`} title={`${PR_LABEL[pr]} priority, from how often UPSC has asked about it`}>{PR_LABEL[pr]}</span>

function LeafRow({ node, st, actions, extra, action, after }) {
  return (
    <li className="pl-leaf" id={`pl-${node.id}`}>
      <button type="button" className="pl-leaf__main" onClick={() => actions.openNode(node.id)}>
        <Dot color={st.color} />
        <span className="pl-leaf__text">
          <span className="pl-leaf__name">{node.label}</span>
          <span className="pl-leaf__meta">
            {extra ?? crumbs(node.id)}
          </span>
        </span>
      </button>
      {action ?? <StageButton id={node.id} st={st} onTap={actions.tap} />}
      {after}
    </li>
  )
}

// ——— Today ————————————————————————————————————————————————————————

function TodayView({ today, computed, actions, pyqAnswers, tests }) {
  const { leaf } = computed
  const done = today.picks.filter((e) => leaf.get(e.node.id).stage >= 1).length

  return (
    <div className="pl-today">
      <section className="pl-card pl-mine">
        <h2>My study for today <span>{today.picks.length ? `${done} of ${today.picks.length} started` : 'nothing picked yet'}</span></h2>
        {today.picks.length > 0 && (
          <ul className="pl-list">
            {today.picks.map(({ node }) => {
              const st = leaf.get(node.id)
              return <LeafRow key={node.id} node={node} st={st} actions={actions}
                extra={<><Pr pr={node.pr} /> {node.custom ? 'Your own topic' : node.q.length ? <Link className="pl-plink" to={pyqLink(node.id)}>{plural(node.q.length, 'PYQ')} to practise</Link> : 'no PYQs yet'}{st.acc.total ? <> · <Acc acc={st.acc} /></> : null} · {node.custom ? crumbs(node.id) : pathOf(node.id)[1].label}</>}
                after={<button type="button" className="pl-del" aria-label={`Remove ${node.label} from today`} title="Remove from today" onClick={() => togglePick(node.id)}>×</button>} />
            })}
          </ul>
        )}
        <Picker picks={today.picks.map((e) => e.node.id)} computed={computed} />
      </section>

      {today.picks.length > 0 && <PracticeCard picks={today.picks} computed={computed} pyqAnswers={pyqAnswers} tests={tests} />}

      <div className="pl-cols">
        <section className="pl-card">
          <h2>Revisions due <span>{today.due.length ? `${today.due.length} due` : 'none due'}</span></h2>
          {today.dueShown.length ? (
            <ul className="pl-list">
              {today.dueShown.map(({ node }) => {
                const st = leaf.get(node.id)
                return <LeafRow key={node.id} node={node} st={st} actions={actions}
                  extra={<>{st.overdue ? <span className={st.neglected ? 'pl-bad' : 'pl-warn'}>{plural(st.overdue, 'day')} overdue</span> : 'Due today'} · last {fmtDate(st.lastRev)}</>}
                  action={<button type="button" className="pl-btn" onClick={() => actions.revise(node.id)}>Revised</button>} />
              })}
            </ul>
          ) : <p className="pl-empty">No revisions due. A subtopic comes back here 3, 7, 15, 30 and 60 days after each revision, sooner when confidence or accuracy is low.</p>}
          {today.due.length > today.dueShown.length && <p className="pl-more">{today.due.length - today.dueShown.length} more due. Raise the number in Coverage to see them here.</p>}
        </section>

        <section className="pl-card">
          <h2>Weak spots <span>{today.weak.length || 'none'}</span></h2>
          {today.weak.length ? (
            <ul className="pl-list">
              {today.weak.slice(0, 6).map(({ node }) => {
                const st = leaf.get(node.id)
                return <LeafRow key={node.id} node={node} st={st} actions={actions} extra={<span className="pl-bad">{st.reasons.join(' · ')}</span>}
                  action={<PickButton id={node.id} picked={today.picks.some((e) => e.node.id === node.id)} />} />
              })}
            </ul>
          ) : <p className="pl-empty">Nothing weak yet. A subtopic turns red below {Math.round(WEAK * 100)}% accuracy, when a revision is more than {NEGLECT_DAYS} days overdue, or at confidence 1.</p>}
          {today.weak.length > 6 && <p className="pl-more">{today.weak.length - 6} more in Coverage.</p>}
        </section>
      </div>
    </div>
  )
}

// What to practise for today's picks: the subtopic's UPSC PYQs (new ones first, then ones answered wrong)
// and the Active Recall sections that cover it.
function PracticeCard({ picks, computed, pyqAnswers, tests }) {
  return (
    <section className="pl-card pl-practice">
      <h2>Practise what you study <span>PYQs and Active Recall for today’s picks</span></h2>
      <ul className="pl-practice__list">
        {picks.map(({ node }) => {
          const st = computed.leaf.get(node.id)
          const fresh = node.q.filter(([qid]) => !(tests[qid]?.a || pyqAnswers[qid])).length
          const wrong = st.acc.wrong.length
          const rec = recallFor(node.id)
          return (
            <li key={node.id}>
              <strong>{node.label}</strong>
              <div className="pl-practice__acts">
                {node.q.length > 0 && (
                  <Link className="pl-chip is-pyq" to={pyqLink(node.id)}>
                    <b>PYQs</b>{fresh ? `${fresh} new` : 'all answered'}{wrong ? ` · ${wrong} to retry` : ''} of {node.q.length}
                  </Link>
                )}
                {rec.map((r) => (
                  <Link key={r[2] + r[1]} className="pl-chip is-recall" to={recallLink(r)} title={r[3]}>
                    <b>Active Recall</b>{r[3].split(': ').pop()} · {r[4]} Qs
                  </Link>
                ))}
                {!node.q.length && !rec.length && <span className="pl-leaf__meta">{node.custom ? 'Your own topic: use your notes and mocks, and add test scores on its page.' : 'No PYQs or Active Recall questions are linked to this subtopic yet.'}</span>}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// a topic the student cannot find in the list: they name the subject, topic and subtopic themselves
function CustomForm({ subject, onDone }) {
  const [sub, setSub] = useState(subject || '')
  const [topic, setTopic] = useState('')
  const [label, setLabel] = useState('')
  const add = (e) => {
    e.preventDefault()
    if (!label.trim()) return
    addCustom({ sub, topic, label })
    setTopic(''); setLabel('')
    onDone?.()
  }
  return (
    <form className="pl-custom" onSubmit={add}>
      <p className="pl-picker__topic">Add your own topic</p>
      <select value={sub} onChange={(e) => setSub(e.target.value)} aria-label="Subject of your topic">
        <option value="">Subject (optional)</option>
        {PAPERS.map((p) => (
          <optgroup key={p.id} label={p.label}>
            {p.kids.map((k) => <option key={k} value={k}>{NODES.get(k).label}</option>)}
          </optgroup>
        ))}
      </select>
      <input type="text" value={topic} maxLength={120} onChange={(e) => setTopic(e.target.value)} placeholder="Topic, e.g. Bhakti movement" aria-label="Topic" />
      <input type="text" value={label} maxLength={120} onChange={(e) => setLabel(e.target.value)} placeholder="Subtopic, e.g. Kabir and Nanak" aria-label="Subtopic" required />
      <button type="submit" className="pl-btn" disabled={!label.trim()}>Add for today</button>
    </form>
  )
}

// one tap makes a topic a priority of the student's own, another tap takes it back
function Star({ id, st }) {
  const on = priorityOf(id, st.record) === 'must'
  return <button type="button" className="pw-star" aria-pressed={on} title={on ? 'Must do: goes first in your plan' : 'Mark as must do'} aria-label={`Must do: ${NODES.get(id).label}`} onClick={() => setPriority(id, on ? 'normal' : 'must')}>{on ? '★' : '☆'}</button>
}

function PickButton({ id, picked }) {
  return <button type="button" className={`pl-btn${picked ? ' is-on' : ''}`} aria-pressed={picked} onClick={() => togglePick(id)}>{picked ? '✓ Today' : '+ Today'}</button>
}

// choose subtopics for today: a subject, then tick subtopics, or type to find one
function Picker({ picks, computed, closed = false }) {
  const subjects = PAPERS.flatMap((p) => p.kids.map((k) => NODES.get(k)))
  const [subject, setSubject] = useState('')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(!closed && picks.length === 0)
  const [own, setOwn] = useState(false)
  const query = norm(q.trim())
  const mine = CUSTOM.filter((c) => (query.length >= 2 ? query.split(/\s+/).every((w) => norm(`${c.label} ${c.topic}`).includes(w)) : c.parent === subject))
  const shown = [...mine, ...(query.length >= 2
    ? SEARCHABLE.filter((s) => !s.n.kids && query.split(/\s+/).every((w) => s.text.includes(w))).slice(0, 30).map((s) => s.n)
    : subject ? leavesUnder(subject) : [])]
  if (!open) return <button type="button" className="pl-btn pl-add" onClick={() => setOpen(true)}>{closed ? '+ Add any topic, or your own' : '+ Add subtopics for today'}</button>
  return (
    <div className="pl-picker">
      <div className="pl-picker__bar">
        <select value={subject} onChange={(e) => { setSubject(e.target.value); setQ('') }} aria-label="Subject">
          <option value="">Choose a subject…</option>
          {PAPERS.map((p) => (
            <optgroup key={p.id} label={p.label}>
              {p.kids.map((k) => <option key={k} value={k}>{NODES.get(k).label}</option>)}
            </optgroup>
          ))}
        </select>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="or type: Buddhism, GST, repo rate…" aria-label="Find a subtopic" />
        {(closed || picks.length > 0) && <button type="button" className="pl-btn" onClick={() => setOpen(false)}>Done</button>}
      </div>
      {shown.length > 0 && (
        <ul className="pl-picker__list">
          {shown.map((n, i) => {
            const st = computed.leaf.get(n.id)
            const prevTopic = i > 0 && shown[i - 1].parent === n.parent
            return (
              <li key={n.id}>
                {!prevTopic && <p className="pl-picker__topic">{n.custom ? `Your own${n.topic ? ` · ${n.topic}` : ''}` : query ? crumbs(n.id) : NODES.get(n.parent).label}</p>}
                <label>
                  <input type="checkbox" checked={picks.includes(n.id)} onChange={() => togglePick(n.id)} />
                  <Dot color={st.color} />
                  <span>{n.label}</span>
                  <small>{st.stage ? STAGES[st.stage] : ''}{n.q.length ? `${st.stage ? ' · ' : ''}${n.q.length} PYQs` : ''}{recallFor(n.id).length ? `${st.stage || n.q.length ? ' · ' : ''}Recall` : ''}</small>
                </label>
              </li>
            )
          })}
        </ul>
      )}
      {!shown.length && <p className="pl-hint">{query ? 'No subtopic matches.' : `Pick from any of the ${subjects.length} subjects. You decide what to study; the planner only tracks it.`}</p>}
      {own
        ? <CustomForm subject={subject} onDone={() => setOwn(false)} />
        : <button type="button" className="pl-linkbtn" onClick={() => setOwn(true)}>Can’t find your topic? Add your own topic and subtopic</button>}
    </div>
  )
}

const Acc = ({ acc }) => (
  <span className={acc.rate < WEAK ? 'pl-bad' : acc.rate >= STRONG ? 'pl-good' : 'pl-warn'}>
    {Math.round(acc.rate * 100)}% ({acc.correct}/{acc.total})
  </span>
)

// ——— Syllabus tree ————————————————————————————————————————————————

function TreeView({ computed, expanded, setExpanded, actions }) {
  const toggle = (id) => setExpanded((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const [filter, setFilter] = useState('all')
  const keep = (st, node) => filter === 'all' || (filter === 'high' ? node.pr === 'high' : filter === 'due' ? st.due : filter === 'red' ? st.color === 'red' : !st.touched)
  const filtering = filter !== 'all'
  const render = (id, depth) => {
    const n = NODES.get(id)
    if (!n.kids) {
      const st = computed.leaf.get(id)
      if (!keep(st, n)) return null
      return <LeafRow key={id} node={n} st={st} actions={actions} after={<Star id={id} st={st} />}
        extra={<>{priorityOf(id, st.record) === 'skip' ? 'Left out · ' : ''}<Pr pr={n.pr} />{st.tested && <span className="pl-good"> Tested ✓ ·</span>}{n.q.length ? ` ${n.q.length} PYQs${n.last ? ` · last ${n.last}` : ''}` : ' No PYQs yet'}{st.acc.total ? <> · <Acc acc={st.acc} /></> : null}{st.nextDue && (st.due ? <> · <span className={st.neglected ? 'pl-bad' : 'pl-warn'}>{st.overdue ? `revision ${plural(st.overdue, 'day')} overdue` : 'revision due today'}</span></> : <> · next {fmtDate(st.nextDue)}</>)}</>} />
    }
    const r = computed.roll.get(id)
    const kids = (expanded.has(id) || filtering) ? n.kids.map((k) => render(k, depth + 1)).filter(Boolean) : null
    if (filtering && !kids.length) return null
    const open = expanded.has(id) || filtering
    return (
      <li key={id} className={`pl-branch d${depth}`} id={`pl-${id}`}>
        <button type="button" className="pl-branch__row" aria-expanded={open} onClick={() => toggle(id)}>
          <span className="pl-caret" aria-hidden>{open ? '▾' : '▸'}</span>
          <span className="pl-branch__name">{n.label}</span>
          <span className="pl-branch__stat"><Bar r={r} /><b>{pct(r)}%</b><small>{r.complete}/{r.total}</small></span>
        </button>
        {open && kids && <ul>{kids}</ul>}
      </li>
    )
  }
  return (
    <div className="pl-tree">
      <div className="pl-filters" role="group" aria-label="Show">
        {[['all', 'All'], ['high', 'High priority'], ['due', 'Due'], ['red', 'Weak'], ['new', 'Not started']].map(([f, l]) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>{l}</button>
        ))}
      </div>
      <p className="pl-hint">Each subtopic has five steps: Read, Notes, Rev 1, Rev 2, Rev 3. Tap a step to mark it; tap it again to undo. A subtopic is complete once revised and tested; tested comes from PYQs you answer, test scores you add, or marking it on the subtopic page. Topic, subject and paper percentages are the share of complete subtopics.</p>
      <ul className="pl-root">
        {PAPERS.map((p) => render(p.id, 0))}
        {CUSTOM.length > 0 && (() => {
          const open = expanded.has('my') || filtering
          const kids = CUSTOM.filter((c) => keep(computed.leaf.get(c.id), c))
          if (filtering && !kids.length) return null
          return (
            <li className="pl-branch d0" id="pl-my">
              <button type="button" className="pl-branch__row" aria-expanded={open} onClick={() => toggle('my')}>
                <span className="pl-caret" aria-hidden>{open ? '▾' : '▸'}</span>
                <span className="pl-branch__name">My own topics</span>
                <span className="pl-branch__stat"><b>{kids.length}</b></span>
              </button>
              {open && <ul>{kids.map((c) => {
                const st = computed.leaf.get(c.id)
                return <LeafRow key={c.id} node={c} st={st} actions={actions} after={<Star id={c.id} st={st} />} extra={<>{crumbs(c.id)}{st.acc.total ? <> · <Acc acc={st.acc} /></> : null}</>} />
              })}</ul>}
            </li>
          )
        })()}
      </ul>
    </div>
  )
}

// ——— Coverage ——————————————————————————————————————————————————————

function CoverageView({ plan, today, computed, actions }) {
  const { all, leaf, roll } = computed
  const left = all.total - all.complete
  const untouched = today.untouched
  return (
    <div className="pl-coverage">
      <section className="pl-stats">
        <div><span>Prelims 2027</span><strong className="pl-examdate">{EXAM_LABEL}</strong><small>UPSC CSE Preliminary Examination</small></div>
        <div><span>Days remaining</span><strong>{Math.max(0, today.daysLeft)}</strong></div>
        <div><span>Syllabus remaining</span><strong>{left}</strong><small>of {all.total} subtopics not complete; {untouched} untouched</small></div>
        <div><span>Pace needed</span><strong>{today.needed === null ? '—' : today.daysLeft > 0 ? `${today.needed}/day` : '—'}</strong><small>new subtopics a day, starting everything a month early</small></div>
        <div><span>Test accuracy</span><strong className={all.attempted ? (all.correct / all.attempted < WEAK ? 'pl-bad' : '') : ''}>{all.attempted ? `${Math.round((all.correct / all.attempted) * 100)}%` : '—'}</strong><small>{all.attempted ? `${all.correct} of ${all.attempted} right` : 'no PYQs or tests yet'}</small></div>
        <div><span>Revisions due</span><strong className={all.due ? 'pl-warn' : ''}>{all.due}</strong><small>{all.red} subtopics weak or neglected</small></div>
      </section>

      {today.daysLeft > 0 && (
        <div className="pl-race" aria-label="Time used against syllabus covered">
          <div><span>Syllabus complete</span><i style={{ width: `${pct(all)}%` }} /><b>{pct(all)}%</b></div>
          <div><span>Started</span><i className="y" style={{ width: `${Math.round((all.started / all.total) * 100)}%` }} /><b>{Math.round((all.started / all.total) * 100)}%</b></div>
        </div>
      )}

      <div className="pl-legend">
        {['green', 'yellow', 'red', 'none'].map((c) => <span key={c}><Dot color={c} />{COLOR_LABEL[c]} <b>{c === 'none' ? all.total - all.started : all[c]}</b></span>)}
      </div>

      {PAPERS.map((p) => (
        <section key={p.id} className="pl-heat">
          <h2>{p.label} <small>{pct(roll.get(p.id))}% complete</small></h2>
          {p.kids.map((sid) => {
            const s = NODES.get(sid); const r = roll.get(sid)
            return (
              <div key={sid} className="pl-heat__row">
                <div className="pl-heat__label"><Dot color={rollColor(r)} /><span>{s.label}</span><b>{pct(r)}%</b></div>
                <div className="pl-heat__cells">
                  {s.kids.map((tid) => (
                    <span key={tid} className="pl-heat__topic" title={`${NODES.get(tid).label}: ${pct(roll.get(tid))}%`}>
                      {leavesUnder(tid).map((l) => {
                        const st = leaf.get(l.id)
                        return <button key={l.id} type="button" className={`pl-cell is-${st.color}`} onClick={() => actions.openNode(l.id)}
                          title={`${l.label} · ${STAGES[st.stage]}${st.reasons.length ? ` · ${st.reasons.join(', ')}` : ''}`} aria-label={`${l.label}: ${COLOR_LABEL[st.color]}`} />
                      })}
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </section>
      ))}

      <section className="pl-card pl-settings">
        <h2>Today view</h2>
        <div className="pl-settings__row">
          <NumberSetting label="Revisions shown a day" value={plan.daily.revise} min={1} max={30} onChange={(v) => setDaily({ revise: v })} />
        </div>
        <p className="pl-hint">Signed in, your progress is saved to your account; signed out, it stays in this browser. A backup file works either way.</p>
        <Backup />
      </section>
      <p className="pl-hint">Priority comes from UPSC CSE Prelims questions {PYQ_YEARS[0]}–{PYQ_YEARS[1]} tagged to each subtopic: questions from the last five years count double, those before 2011 count half. Linked PYQs and accuracy use UPSC CSE questions only.</p>
    </div>
  )
}

function NumberSetting({ label, value, min, max, onChange }) {
  return (
    <label className="pl-num">
      <span>{label}</span>
      <input type="number" inputMode="numeric" min={min} max={max} value={value}
        onChange={(e) => { const v = Math.round(Number(e.target.value)); if (Number.isFinite(v)) onChange(Math.min(max, Math.max(min, v))) }} />
    </label>
  )
}

function Backup() {
  const [msg, setMsg] = useState('')
  const file = useRef(null)
  const download = () => {
    const url = URL.createObjectURL(new Blob([exportPlan()], { type: 'application/json' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `upscatlas-planner-${new Date().toISOString().slice(0, 10)}.json` })
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const restore = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    try { importPlan(await f.text()); setMsg('Backup restored.') } catch (err) { setMsg(err.message || 'That file could not be read.') }
    e.target.value = ''
  }
  return (
    <div className="pl-backup">
      <button type="button" className="pl-btn" onClick={download}>Download backup</button>
      <button type="button" className="pl-btn" onClick={() => file.current?.click()}>Restore backup</button>
      <input ref={file} type="file" accept="application/json,.json" hidden onChange={restore} />
      {msg && <span role="status">{msg}</span>}
    </div>
  )
}

// ——— Search ————————————————————————————————————————————————————————

const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '')
const SEARCHABLE = [...NODES.values()].filter((n) => n.parent).map((n) => ({
  n, text: norm([n.label, n.alias || '', ...pathOf(n.id).slice(1, -1).map((p) => p.label)].join(' ')), label: norm(n.label),
}))
const stemCache = new WeakMap()
const normStems = (bank) => {
  if (!stemCache.has(bank)) stemCache.set(bank, new Map([...bank].map(([id, x]) => [id, norm(x.stem || '')])))
  return stemCache.get(bank)
}
let articles = null
const loadArticles = () => (articles ||= import('../data/constitution.js').then((m) => new Map(m.PARTS.flatMap(([, , , items]) => items))))

function Search({ onOpen, onShow }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [articleMap, setArticleMap] = useState(null)
  const query = norm(q.trim())
  const wantText = query.length >= 4
  const { bank } = useBank(wantText)
  const artNum = q.match(/\b(?:art(?:icle)?s?\.?\s*)(\d{1,3}[a-z]{0,2})\b/i)?.[1].toUpperCase()
  useEffect(() => { if (artNum && !articleMap) loadArticles().then(setArticleMap).catch(() => {}) }, [artNum, articleMap])

  const results = useMemo(() => {
    if (!query) return []
    const out = []
    if (artNum) {
      const num = artNum
      const id = articleNode(num)
      if (id) out.push({ id, kind: 'article', title: `Article ${num}${articleMap?.get(num) ? `: ${articleMap.get(num)}` : ''}`, sub: `${NODES.get(id).label} · ${crumbs(id)}` })
    }
    const words = query.split(/\s+/).filter(Boolean)
    const scored = SEARCHABLE.filter((s) => words.every((w) => s.text.includes(w)))
      .map((s) => ({ s, score: (s.label.includes(query) ? 0 : 1) + (s.n.kids ? 0.5 : 0) }))
      .sort((a, b) => a.score - b.score).slice(0, 8)
    for (const { s } of scored) if (!out.some((o) => o.id === s.n.id)) out.push({ id: s.n.id, kind: s.n.kids ? 'branch' : 'leaf', title: s.n.label, sub: crumbs(s.n.id) || NODES.get(s.n.parent)?.label })
    // the subtopics whose PYQs mention the words
    if (bank && wantText) {
      const stems = normStems(bank)
      const counts = new Map()
      for (const l of LEAVES) {
        let c = 0
        for (const [qid] of l.q) if (stems.get(qid)?.includes(query)) c++
        if (c) counts.set(l.id, c)
      }
      for (const [id, c] of [...counts].sort((a, b) => b[1] - a[1]).slice(0, 6)) {
        const hit = out.find((o) => o.id === id)
        if (hit) hit.pyq = c
        else out.push({ id, kind: 'leaf', title: NODES.get(id).label, sub: crumbs(id), pyq: c })
      }
    }
    return out.slice(0, 12)
  }, [query, artNum, articleMap, bank, wantText])

  const pick = (r) => { setOpen(false); setQ(''); if (r.kind === 'branch') onShow(r.id); else onOpen(r.id) }
  return (
    <div className="pl-search" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <input type="search" value={q} placeholder="Search: Article 356, repo rate, Federalism…" aria-label="Search the syllabus"
        onChange={(e) => { setQ(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)}
        onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) pick(results[0]); if (e.key === 'Escape') setOpen(false) }} />
      {open && query && (
        <ul className="pl-results" role="listbox">
          {results.length ? results.map((r) => (
            <li key={r.id + r.kind}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(r)}>
                <strong>{r.title}</strong>
                <span>{r.kind === 'branch' ? 'Topic · ' : ''}{r.sub}{r.pyq ? ` · ${plural(r.pyq, 'PYQ')} mention “${q.trim()}”` : ''}</span>
              </button>
            </li>
          )) : <li className="pl-results__none">{wantText && !bank ? 'Searching questions…' : 'No match in the syllabus.'}</li>}
        </ul>
      )}
    </div>
  )
}

// ——— Subtopic page ————————————————————————————————————————————————

function NodeSheet({ id, st, picked, pyqAnswers, plan, onClose, onShowInTree, actions }) {
  const node = NODES.get(id)
  const r = st.record
  const { bank, failed } = useBank(true)
  const [showAll, setShowAll] = useState(false)
  const body = useRef(null)
  useEffect(() => {
    body.current?.focus({ preventScroll: true }) // not the close button: an Enter that opened the sheet would press it
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    document.documentElement.classList.add('pl-locked')
    return () => { window.removeEventListener('keydown', onKey); document.documentElement.classList.remove('pl-locked') }
  }, [onClose])

  const qs = showAll ? node.q : node.q.slice(0, 8)
  return (
    <div className="pl-sheet" role="dialog" aria-modal="true" aria-labelledby="pl-sheet-title" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <article className="pl-sheet__body" ref={body} tabIndex={-1}>
        <header className="pl-sheet__head">
          <div>
            <p className="pl-crumbs">{crumbs(id)}</p>
            <h2 id="pl-sheet-title"><Dot color={st.color} /> {node.label}</h2>
            <p className="pl-leaf__meta"><Pr pr={node.pr} /> {node.custom ? 'Your own topic' : node.q.length ? `${plural(node.q.length, 'UPSC PYQ')}, last asked ${node.last}` : 'No UPSC PYQ tagged yet'}{st.reasons.length > 0 && <> · <span className="pl-bad">{st.reasons.join(' · ')}</span></>}</p>
          </div>
          <button type="button" className="pl-x" onClick={onClose} aria-label="Close">×</button>
        </header>

        <section className="pl-sec">
          <h3>Status</h3>
          <ol className="pl-ladder">
            {STAGES.map((s, i) => (
              <li key={s}><button type="button" aria-pressed={st.stage === i} className={i <= st.stage && i > 0 ? 'done' : ''} onClick={() => setStage(id, i)}>{s}</button></li>
            ))}
          </ol>
          <div className="pl-row">
            <label className="pl-check">
              <input type="checkbox" checked={st.tested} disabled={st.tested && !st.manualTested} onChange={(e) => setTested(id, e.target.checked)} />
              Tested{st.acc.total > 0 ? ` (${st.acc.total} answers recorded)` : ''}
            </label>
            <PickButton id={id} picked={picked} />
          </div>
          <p className="pl-leaf__meta">{st.complete ? 'Complete: read, revised and tested.' : 'Complete once revised (Rev 1 or more) and tested.'}</p>
        </section>

        <section className="pl-sec">
          <h3>Your priority</h3>
          <ol className="pl-ladder">
            {[['must', 'Must do'], ['normal', 'Normal'], ['skip', 'Leave out']].map(([p, name]) => (
              <li key={p}><button type="button" aria-pressed={priorityOf(id, r) === p} onClick={() => setPriority(id, p)}>{name}</button></li>
            ))}
          </ol>
          <p className="pl-leaf__meta">“Must do” topics go first in your plan. “Leave out” keeps one away from it.</p>
        </section>

        {plan.auto?.on && <section className="pl-sec">
          <h3>Time it needs</h3>
          <ol className="pl-ladder">
            {[['small', 'Small'], ['normal', 'Usual'], ['big', 'Big']].map(([z, name]) => (
              <li key={z}><button type="button" aria-pressed={sizeOf(id, r) === z} onClick={() => setSize(id, z)}>{name} · {sizeMinutes(plan.auto.mins, z)} min</button></li>
            ))}
          </ol>
          <p className="pl-leaf__meta">{r.z ? 'Chosen by you.' : 'Our guess, from how often it is asked. Change it if the topic is longer or shorter for you.'}</p>
        </section>}

        <section className="pl-sec pl-grid2">
          <div>
            <h3>Revision</h3>
            <p>Last: <strong>{st.lastRev ? fmtDate(st.lastRev) : '—'}</strong>{r.rev?.length ? ` · revised ${plural(r.rev.length, 'time')}` : ''}</p>
            <p>Next due: <strong className={st.neglected ? 'pl-bad' : st.due ? 'pl-warn' : ''}>{st.nextDue ? fmtDate(st.nextDue) : st.stage >= 1 ? 'no more in your plan' : 'after you read it'}</strong>{st.overdue > 0 && ` (${plural(st.overdue, 'day')} overdue)`}</p>
            {st.stage >= 1 && <button type="button" className="pl-btn" onClick={() => actions.revise(id)}>Revised today</button>}
          </div>
          <div>
            <h3>Confidence</h3>
            <div className="pl-conf" role="radiogroup" aria-label="Confidence, 1 to 5">
              {[1, 2, 3, 4, 5].map((c) => (
                <button key={c} type="button" role="radio" aria-checked={r.conf === c} onClick={() => updateNode(id, { conf: r.conf === c ? undefined : c })}>{c}</button>
              ))}
            </div>
            <p className="pl-hint">1 = shaky, 5 = could teach it. Low confidence brings revisions sooner.</p>
          </div>
        </section>

        <section className="pl-sec">
          <h3>Test accuracy</h3>
          {st.acc.total ? (
            <p><Acc acc={st.acc} />{st.acc.pyqAttempted ? ` · PYQs ${st.acc.pyqCorrect}/${st.acc.pyqAttempted}` : ''}{st.acc.manualTotal ? ` · your tests ${st.acc.manualCorrect}/${st.acc.manualTotal}` : ''}</p>
          ) : <p className="pl-leaf__meta">No answers yet. PYQs you answer in Practice or a timed test count here, and so do mock scores you add.</p>}
          <ScoreForm id={id} />
          {r.scores?.length > 0 && (
            <ul className="pl-items">
              {r.scores.map((s, i) => (
                <li key={i}><span>{fmtDate(s.d)} · {s.label || 'Test'} · {s.c}/{s.t} ({Math.round((s.c / s.t) * 100)}%)</span>
                  <button type="button" className="pl-del" aria-label="Remove score" onClick={() => updateNode(id, { scores: r.scores.filter((_, j) => j !== i) })}>×</button></li>
              ))}
            </ul>
          )}
        </section>

        <section className="pl-sec">
          <h3>Linked PYQs <span>{node.q.length}</span></h3>
          {node.q.length ? (
            <>
              <ul className="pl-qs">
                {qs.map(([qid, key, year]) => {
                  const x = bank?.get(qid)
                  const mine = plan.tests[qid]?.a || pyqAnswers[qid]
                  return (
                    <li key={qid}>
                      <span className="pl-qs__y">{year}</span>
                      <span className="pl-qs__stem">{x ? x.stem : failed ? qid : '…'}</span>
                      {mine && <span className={mine === key ? 'pl-good' : 'pl-bad'}>{mine === key ? '✓' : '✗'}</span>}
                    </li>
                  )
                })}
              </ul>
              <div className="pl-row">
                {node.q.length > 8 && <button type="button" className="pl-btn" onClick={() => setShowAll((v) => !v)}>{showAll ? 'Show fewer' : `Show all ${node.q.length}`}</button>}
                <Link className="pl-btn" to={pyqLink(id)}>Practise these PYQs</Link>
              </div>
            </>
          ) : <p className="pl-leaf__meta">No UPSC CSE question is tagged to this subtopic yet.</p>}
        </section>

        {recallFor(id).length > 0 && (
          <section className="pl-sec">
            <h3>Active Recall <span>{recallFor(id).reduce((a, r) => a + r[4], 0)}</span></h3>
            <div className="pl-practice__acts">
              {recallFor(id).map((r) => <Link key={r[1] + r[2]} className="pl-chip is-recall" to={recallLink(r)}><b>Active Recall</b>{r[3]} · {r[4]} Qs</Link>)}
            </div>
          </section>
        )}

        <section className="pl-sec">
          <h3>My notes</h3>
          <NotesBox id={id} value={r.notes || ''} />
          <h3>Resources</h3>
          <ItemList items={r.links || []} onRemove={(i) => updateNode(id, { links: r.links.filter((_, j) => j !== i) })} />
          <ItemForm placeholder="Book chapter, video or page" withUrl onAdd={({ t, u }) => updateNode(id, { links: [...(r.links || []), { t, u }] })} />
        </section>

        <section className="pl-sec">
          <h3>Current affairs</h3>
          <ItemList items={r.ca || []} dated onRemove={(i) => updateNode(id, { ca: r.ca.filter((_, j) => j !== i) })} />
          <ItemForm placeholder="News item linked to this subtopic" withUrl onAdd={(item) => addCurrentAffair(id, item)} />
        </section>

        <footer className="pl-row pl-sheet__foot">
          <button type="button" className="pl-btn" onClick={onShowInTree}>Show in syllabus</button>
          {node.custom && <button type="button" className="pl-btn pl-btn--quiet" onClick={() => { if (window.confirm(`Delete your topic “${node.label}” and its progress?`)) { removeCustom(id); onClose() } }}>Delete this topic</button>}
          {Object.keys(r).some((k) => k !== 'u' && (k !== 's' || r.s)) && <button type="button" className="pl-btn pl-btn--quiet" onClick={() => { if (window.confirm(`Clear all progress, notes and scores for “${node.label}”?`)) resetNode(id) }}>Clear this subtopic</button>}
        </footer>
      </article>
    </div>
  )
}

function ScoreForm({ id }) {
  const [c, setC] = useState(''); const [t, setT] = useState(''); const [label, setLabel] = useState('')
  const ok = Number(t) > 0 && Number(c) >= 0 && Number(c) <= Number(t) && c !== ''
  return (
    <form className="pl-form" onSubmit={(e) => { e.preventDefault(); if (!ok) return; addScore(id, Number(c), Number(t), label.trim().slice(0, 80)); setC(''); setT(''); setLabel('') }}>
      <input type="text" placeholder="Mock or test name" value={label} onChange={(e) => setLabel(e.target.value)} aria-label="Test name" />
      <input type="number" inputMode="numeric" min="0" placeholder="Right" value={c} onChange={(e) => setC(e.target.value)} aria-label="Questions right" />
      <span>of</span>
      <input type="number" inputMode="numeric" min="1" placeholder="Total" value={t} onChange={(e) => setT(e.target.value)} aria-label="Questions in total" />
      <button type="submit" className="pl-btn" disabled={!ok}>Add score</button>
    </form>
  )
}

function NotesBox({ id, value }) {
  const [text, setText] = useState(value)
  useEffect(() => setText(value), [id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (text === value) return
    const t = setTimeout(() => updateNode(id, { notes: text.slice(0, 20000) }), 400)
    return () => clearTimeout(t)
  }, [text]) // eslint-disable-line react-hooks/exhaustive-deps
  return <textarea className="pl-notes" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Key points, mnemonics, what you keep getting wrong…" aria-label="My notes" />
}

function ItemList({ items, dated, onRemove }) {
  if (!items.length) return null
  return (
    <ul className="pl-items">
      {items.map((it, i) => (
        <li key={i}>
          <span>{dated && it.d ? `${fmtDate(it.d)} · ` : ''}{it.u ? <a className="link" href={it.u} target="_blank" rel="noreferrer noopener">{it.t}</a> : it.t}</span>
          <button type="button" className="pl-del" aria-label="Remove" onClick={() => onRemove(i)}>×</button>
        </li>
      ))}
    </ul>
  )
}

function ItemForm({ placeholder, withUrl, onAdd }) {
  const [t, setT] = useState(''); const [u, setU] = useState('')
  const url = u.trim() && !/^https?:\/\//i.test(u.trim()) ? `https://${u.trim()}` : u.trim()
  return (
    <form className="pl-form" onSubmit={(e) => { e.preventDefault(); if (!t.trim()) return; onAdd({ t: t.trim().slice(0, 200), u: url.slice(0, 500) }); setT(''); setU('') }}>
      <input type="text" value={t} onChange={(e) => setT(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
      {withUrl && <input type="url" value={u} onChange={(e) => setU(e.target.value)} placeholder="Link (optional)" aria-label="Link" />}
      <button type="submit" className="pl-btn" disabled={!t.trim()}>Add</button>
    </form>
  )
}
