import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAccount } from '../AccountContext.jsx'
import {
  NODES, PAPERS, LEAVES, PYQ_YEARS, pathOf, leavesUnder, computeAll, planToday, pct, rollColor, pyqLink,
  articleNode, WEAK, STRONG, NEGLECT_DAYS,
} from './engine.js'
import {
  usePlanner, advance, restoreNode, setStage, logRevision, updateNode, resetNode, addScore, addCurrentAffair,
  setExam, setDaily, setDay, STAGES, STAGE_SHORT, exportPlan, importPlan,
} from './store.js'
import { usePlannerSyncStatus } from './sync.js'

// Prelims syllabus tracker and study planner (/prelims/planner).
// Views: Today (what to do now), Syllabus (the tree with one-tap status) and Coverage (heatmap and exam countdown).
// ?n=<subtopic id> opens a subtopic's page over the view, so Back closes it.

const VIEWS = [['today', 'Today'], ['syllabus', 'Syllabus'], ['coverage', 'Coverage']]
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
const crumbs = (id) => pathOf(id).slice(1, -1).map((n) => n.label).join(' › ')

export default function Planner() {
  const [params, setParams] = useSearchParams()
  const view = VIEWS.some(([v]) => v === params.get('v')) ? params.get('v') : 'today'
  const openId = params.get('n')
  const plan = usePlanner()
  const { user, practice } = useAccount()
  const [guestPyq] = useState(readGuestPyq)
  const pyqAnswers = user ? practice : guestPyq
  const computed = useMemo(() => computeAll(plan, pyqAnswers), [plan, pyqAnswers])
  const today = useMemo(() => planToday(plan, computed), [plan, computed])
  const [toast, setToast] = useState(null)
  const [expanded, setExpanded] = useState(() => new Set(PAPERS.map((p) => p.id)))

  // keep the day's new subtopics fixed once picked
  useEffect(() => {
    if (!today.pickedToday && today.freshIds.length) setDay({ date: computed.now, fresh: today.freshIds })
  }, [today.pickedToday, today.freshIds, computed.now])

  const go = (changes, push = false) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(changes)) { if (v) next.set(k, v); else next.delete(k) }
    setParams(next, { replace: !push })
  }
  const openNode = (id) => go({ n: id }, true)
  const closeNode = () => {
    if ((window.history.state?.idx ?? 0) > 0) window.history.back()
    else go({ n: null })
  }
  const showInTree = (id) => {
    setExpanded((s) => new Set([...s, ...pathOf(id).map((n) => n.id)]))
    go({ v: 'syllabus', n: null })
    setTimeout(() => document.getElementById(`pl-${id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60)
  }

  const tap = (id) => {
    const before = advance(id)
    const st = before.s || 0
    const label = st >= 6 ? 'Revision logged' : `Marked ${STAGES[st + 1].toLowerCase()}`
    setToast({ key: Date.now(), msg: `${label}: ${NODES.get(id).label}`, undo: () => restoreNode(id, before) })
  }
  const revise = (id) => {
    const before = computed.leaf.get(id).record
    logRevision(id)
    setToast({ key: Date.now(), msg: `Revision logged: ${NODES.get(id).label}`, undo: () => restoreNode(id, before) })
  }
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(t)
  }, [toast])

  const { all } = computed
  const actions = { tap, revise, openNode }

  return (
    <div className="page planner">
      <header className="pl-head">
        <div>
          <p className="eyebrow"><Link to="/prelims">Prelims</Link> / Planner</p>
          <h1 className="pl-title">Syllabus tracker</h1>
          <p className="pl-sub">
            <strong>{all.complete}</strong> of {all.total} subtopics complete ({pct(all)}%)
            {plan.exam && today.daysLeft !== null && <> · <strong>{today.daysLeft >= 0 ? plural(today.daysLeft, 'day') : 'Exam date passed'}</strong>{today.daysLeft >= 0 && ' to Prelims'}</>}
            {all.due > 0 && <> · <span className="pl-warn">{plural(all.due, 'revision')} due</span></>}
            {all.red > 0 && <> · <span className="pl-bad">{all.red} weak</span></>}
          </p>
        </div>
        <Search onOpen={openNode} onShow={showInTree} />
        <SyncNote signedIn={Boolean(user)} />
      </header>

      <nav className="pl-tabs" aria-label="Planner views">
        {VIEWS.map(([v, label]) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => go({ v: v === 'today' ? null : v })}>
            {label}
            {v === 'today' && today.due.length > 0 && <span className="pl-count">{today.due.length}</span>}
          </button>
        ))}
      </nav>

      {view === 'today' && <TodayView plan={plan} today={today} computed={computed} actions={actions} />}
      {view === 'syllabus' && <TreeView computed={computed} expanded={expanded} setExpanded={setExpanded} actions={actions} />}
      {view === 'coverage' && <CoverageView plan={plan} today={today} computed={computed} actions={actions} />}

      {openId && NODES.get(openId) && !NODES.get(openId).kids && (
        <NodeSheet id={openId} st={computed.leaf.get(openId)} pyqAnswers={pyqAnswers} plan={plan} onClose={closeNode} onShowInTree={() => showInTree(openId)} actions={actions} />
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

function StageButton({ id, st, onTap }) {
  const next = st.stage >= 6 ? 'log another revision' : `mark ${STAGES[st.stage + 1].toLowerCase()}`
  return (
    <button type="button" className={`pl-stage is-${st.color}`} onClick={(e) => { e.stopPropagation(); onTap(id) }}
      title={`${STAGES[st.stage]}. Tap to ${next}.`} aria-label={`${NODES.get(id).label}: ${STAGES[st.stage]}. Tap to ${next}.`}>
      <span className="pl-stage__bar" aria-hidden>{STAGES.slice(1).map((_, i) => <i key={i} className={i < st.stage ? 'on' : ''} />)}</span>
      <span className="pl-stage__lbl">{STAGE_SHORT[st.stage]}</span>
    </button>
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
const Pr = ({ pr }) => <span className={`pl-pr is-${pr}`} title={`${PR_LABEL[pr]} priority, from how often UPSC has asked about it`}>{PR_LABEL[pr]}</span>

function LeafRow({ node, st, actions, extra, action }) {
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
    </li>
  )
}

// ——— Today ————————————————————————————————————————————————————————

function TodayView({ plan, today, computed, actions }) {
  const { leaf } = computed
  const parts = []
  if (today.dueShown.length) parts.push(`Revise ${plural(today.dueShown.length, 'topic')}`)
  const freshLeft = today.fresh.filter((e) => leaf.get(e.node.id).stage === 0).length
  if (today.fresh.length) parts.push(`study ${today.fresh.length} new`)
  if (today.pyq) parts.push(`attempt ${today.pyq.count} PYQs on ${today.pyq.node.label}`)
  const summary = parts.length ? parts.join(', ').replace(/^./, (c) => c.toUpperCase()) + '.' : 'Nothing scheduled. Every subtopic is started and no revision is due.'

  return (
    <div className="pl-today">
      <p className="pl-summary">{summary}</p>
      {!plan.exam && (
        <div className="pl-note">
          <span>Set your Prelims date to see days left and the pace you need.</span>
          <ExamInput plan={plan} />
        </div>
      )}
      {today.needed !== null && today.daysLeft > 0 && (
        <p className="pl-pace">
          {today.untouched ? <>To start the {today.untouched} untouched subtopics a month before the exam, cover <strong>{plural(today.needed, 'new subtopic')} a day</strong>.</> : <>Every subtopic is started. Use the days left for revision and PYQs.</>}
        </p>
      )}

      <div className="pl-cols">
        <section className="pl-card">
          <h2>Revise <span>{today.due.length ? `${today.due.length} due` : 'none due'}</span></h2>
          {today.dueShown.length ? (
            <ul className="pl-list">
              {today.dueShown.map(({ node }) => {
                const st = leaf.get(node.id)
                return <LeafRow key={node.id} node={node} st={st} actions={actions}
                  extra={<>{st.overdue ? <span className={st.neglected ? 'pl-bad' : 'pl-warn'}>{plural(st.overdue, 'day')} overdue</span> : 'Due today'} · last {fmtDate(st.lastRev)}</>}
                  action={<button type="button" className="pl-btn" onClick={() => actions.revise(node.id)}>Revised</button>} />
              })}
            </ul>
          ) : <p className="pl-empty">No revisions due. Subtopics come back here 3, 7, 15, 30 and 60 days after each revision, sooner when confidence or accuracy is low.</p>}
          {today.due.length > today.dueShown.length && <p className="pl-more">{today.due.length - today.dueShown.length} more due. Raise the daily number in Coverage to see them here.</p>}
        </section>

        <section className="pl-card">
          <h2>Study new <span>{freshLeft ? `${freshLeft} to go` : today.fresh.length ? 'done for today' : ''}</span></h2>
          {today.fresh.length ? (
            <ul className="pl-list">
              {today.fresh.map(({ node }) => (
                <LeafRow key={node.id} node={node} st={leaf.get(node.id)} actions={actions}
                  extra={<><Pr pr={node.pr} /> {node.q.length ? `${node.q.length} PYQs` : 'no PYQs yet'} · {pathOf(node.id)[1].label}</>} />
              ))}
            </ul>
          ) : <p className="pl-empty">Every subtopic has been started.</p>}
          <p className="pl-hint">Picked from untouched subtopics, high priority first. Tap the status to mark it read.</p>
        </section>

        <section className="pl-card">
          <h2>PYQs</h2>
          {today.pyq ? (
            <div className="pl-pyq">
              <p>Attempt <strong>{today.pyq.count} PYQs</strong> on <button type="button" className="pl-link" onClick={() => actions.openNode(today.pyq.node.id)}>{today.pyq.node.label}</button></p>
              <p className="pl-leaf__meta">{crumbs(today.pyq.node.id)} · {plural(today.pyq.node.q.length, 'UPSC question')}
                {today.pyq.st.acc.total > 0 ? <> · accuracy so far <Acc acc={today.pyq.st.acc} /></> : ' · not attempted yet'}</p>
              <Link className="btn btn--primary" to={pyqLink(today.pyq.node.id)}>Practise these PYQs</Link>
            </div>
          ) : <p className="pl-empty">Start a subtopic first: PYQs are suggested for what you have studied, weakest first.</p>}
        </section>

        <section className="pl-card">
          <h2>Weak spots <span>{today.weak.length || 'none'}</span></h2>
          {today.weak.length ? (
            <ul className="pl-list">
              {today.weak.slice(0, 6).map(({ node }) => {
                const st = leaf.get(node.id)
                return <LeafRow key={node.id} node={node} st={st} actions={actions} extra={<span className="pl-bad">{st.reasons.join(' · ')}</span>} />
              })}
            </ul>
          ) : <p className="pl-empty">Nothing weak yet. A subtopic turns red below {Math.round(WEAK * 100)}% accuracy, when a revision is more than {NEGLECT_DAYS} days overdue, or at confidence 1.</p>}
          {today.weak.length > 6 && <p className="pl-more">{today.weak.length - 6} more in Coverage.</p>}
        </section>
      </div>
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
      return <LeafRow key={id} node={n} st={st} actions={actions}
        extra={<><Pr pr={n.pr} />{n.q.length ? ` ${n.q.length} PYQs${n.last ? ` · last ${n.last}` : ''}` : ' No PYQs yet'}{st.acc.total ? <> · <Acc acc={st.acc} /></> : null}{st.nextDue && (st.due ? <> · <span className={st.neglected ? 'pl-bad' : 'pl-warn'}>{st.overdue ? `revision ${plural(st.overdue, 'day')} overdue` : 'revision due today'}</span></> : <> · next {fmtDate(st.nextDue)}</>)}</>} />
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
      <p className="pl-hint">Each subtopic moves Read → Notes → Revised ×1, ×2, ×3 → Tested. Tap its status to move it on; a subtopic is complete once revised and tested (PYQs or a test score). Topic, subject and paper percentages are the share of complete subtopics.</p>
      <ul className="pl-root">{PAPERS.map((p) => render(p.id, 0))}</ul>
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
        <div><span>Exam date</span><ExamInput plan={plan} /></div>
        <div><span>Days remaining</span><strong>{today.daysLeft === null ? '—' : Math.max(0, today.daysLeft)}</strong></div>
        <div><span>Syllabus remaining</span><strong>{left}</strong><small>of {all.total} subtopics not complete; {untouched} untouched</small></div>
        <div><span>Pace needed</span><strong>{today.needed === null ? '—' : today.daysLeft > 0 ? `${today.needed}/day` : '—'}</strong><small>{today.daysLeft > 0 ? 'new subtopics, finishing a month early' : 'set an exam date'}</small></div>
        <div><span>Test accuracy</span><strong className={all.attempted ? (all.correct / all.attempted < WEAK ? 'pl-bad' : '') : ''}>{all.attempted ? `${Math.round((all.correct / all.attempted) * 100)}%` : '—'}</strong><small>{all.attempted ? `${all.correct} of ${all.attempted} right` : 'no PYQs or tests yet'}</small></div>
        <div><span>Revisions due</span><strong className={all.due ? 'pl-warn' : ''}>{all.due}</strong><small>{all.red} subtopics weak or neglected</small></div>
      </section>

      {today.daysLeft !== null && today.daysLeft > 0 && (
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
        <h2>Daily plan</h2>
        <div className="pl-settings__row">
          <NumberSetting label="New subtopics a day" value={plan.daily.fresh} min={0} max={12} onChange={(v) => setDaily({ fresh: v })} />
          <NumberSetting label="Revisions shown a day" value={plan.daily.revise} min={1} max={30} onChange={(v) => setDaily({ revise: v })} />
          <NumberSetting label="PYQs in a set" value={plan.daily.pyq} min={5} max={50} onChange={(v) => setDaily({ pyq: v })} />
        </div>
        <p className="pl-hint">When an exam date needs a faster pace, Today raises the number of new subtopics to match. Signed in, your progress is saved to your account; signed out, it stays in this browser. A backup file works either way.</p>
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

function ExamInput({ plan }) {
  return <input className="pl-date" type="date" value={plan.exam} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setExam(e.target.value)} aria-label="Prelims exam date" />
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

function NodeSheet({ id, st, pyqAnswers, plan, onClose, onShowInTree, actions }) {
  const node = NODES.get(id)
  const r = st.record
  const { bank, failed } = useBank(true)
  const [showAll, setShowAll] = useState(false)
  const body = useRef(null)
  useEffect(() => {
    body.current?.focus({ preventScroll: true }) // not the close button: an Enter that opened the sheet would press it
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    document.body.classList.add('pl-locked')
    return () => { window.removeEventListener('keydown', onKey); document.body.classList.remove('pl-locked') }
  }, [onClose])

  const qs = showAll ? node.q : node.q.slice(0, 8)
  return (
    <div className="pl-sheet" role="dialog" aria-modal="true" aria-labelledby="pl-sheet-title" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <article className="pl-sheet__body" ref={body} tabIndex={-1}>
        <header className="pl-sheet__head">
          <div>
            <p className="pl-crumbs">{crumbs(id)}</p>
            <h2 id="pl-sheet-title"><Dot color={st.color} /> {node.label}</h2>
            <p className="pl-leaf__meta"><Pr pr={node.pr} /> {node.q.length ? `${plural(node.q.length, 'UPSC PYQ')}, last asked ${node.last}` : 'No UPSC PYQ tagged yet'}{st.reasons.length > 0 && <> · <span className="pl-bad">{st.reasons.join(' · ')}</span></>}</p>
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
            <button type="button" className="btn btn--primary" onClick={() => actions.tap(id)}>{st.stage >= 6 ? 'Log a revision' : `Mark ${STAGES[st.stage + 1].toLowerCase()}`}</button>
            <span className="pl-leaf__meta">{st.complete ? 'Complete: read, revised and tested.' : `Complete once revised and tested${st.tested ? ' (tested ✓)' : ''}.`}</span>
          </div>
        </section>

        <section className="pl-sec pl-grid2">
          <div>
            <h3>Revision</h3>
            <p>Last: <strong>{st.lastRev ? fmtDate(st.lastRev) : '—'}</strong>{r.rev?.length ? ` · revised ${plural(r.rev.length, 'time')}` : ''}</p>
            <p>Next due: <strong className={st.neglected ? 'pl-bad' : st.due ? 'pl-warn' : ''}>{st.nextDue ? fmtDate(st.nextDue) : 'after you read it'}</strong>{st.overdue > 0 && ` (${plural(st.overdue, 'day')} overdue)`}</p>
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
