import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EXAM_DATE, NODES, PAPERS, addDays, pyqLink, recallFor, recallLink } from './engine.js'
import { getPlanner, logRevision, quickLook, restoreNode, setAuto, setPriority, setStage } from './store.js'
import { DEFAULTS, csatHours, hoursOn, isDone, makePlan, minutesFor, pyqMinutes, priorityOf, pyqTopic, quickMinutes, remake, rollOver, sameForAll, shorter, subjectOf, timeOf } from './week.js'

// The plan page: a road of thin bars, one for each day left, and the list of the day chosen on it.

const ROUND = ['Reading', '1st revision', '2nd revision', '3rd revision', '4th revision', '5th revision']
const TIMES = ['once', 'twice', '3 times', '4 times', '5 times']
const day = (d, o = { day: 'numeric', month: 'short' }) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', o)
const clock = (x) => { const m = Math.max(5, Math.round(x / 5) * 5); const h = Math.floor(m / 60); const r = m % 60; return h ? `${h} h${r ? ` ${r} min` : ''}` : `${r} min` }
const few = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const howOften = (p) => p.times.map((n, r) => [n, r]).filter(([n, r]) => n && r).reverse().map(([n, r], i) => `${n}${i ? '' : ' are revised'} ${TIMES[r - 1]}`).join(', ')
const label = (id) => NODES.get(id)?.label || 'Your own topic'

// ——— the road ———
function Road({ plan, auto, computed, at, onAt }) {
  const { days } = plan
  const time = timeOf(auto, computed)
  const load = days.map((d) => d.items.reduce((n, x) => n + time(...x), 0))
  const top = Math.max(60, ...load)
  const W = days.length * 4
  return (
    <div className="pw-road">
      <svg viewBox={`0 0 ${W} 64`} preserveAspectRatio="none" aria-hidden>
        {days.map((d, i) => {
          let y = 64
          const by = new Map()
          for (const [id, r, q] of d.items) by.set(q ? -1 : r, (by.get(q ? -1 : r) || 0) + time(id, r, q))
          return (
            <g key={d.d} className={i === at ? 'on' : ''}>
              {!by.size && <rect className="free" x={i * 4 + 0.6} y="60" width="2.8" height="4" />}
              {[...by].sort((a, b) => a[0] - b[0]).map(([r, m]) => { const h = (m / top) * 60; y -= h; return <rect key={r} className={r < 0 ? 'rq' : `r${r}`} x={i * 4 + 0.6} y={y} width="2.8" height={Math.max(0.5, h - 0.6)} /> })}
            </g>
          )
        })}
      </svg>
      <i className="pw-road__pin" style={{ left: `${((at + 0.5) / days.length) * 100}%` }} aria-hidden />
      <input type="range" min="0" max={days.length - 1} value={at} onChange={(e) => onAt(Number(e.target.value))}
        aria-label="Choose a day on the road to Prelims" aria-valuetext={day(days[at].d, { weekday: 'long', day: 'numeric', month: 'long' })} />
    </div>
  )
}

function Rounds({ plan }) {
  return (
    <ul className="pw-rounds">
      {plan.phases.map((p) => <li key={p.round}><i className={`r${p.round}`} aria-hidden /><b>{ROUND[p.round]}</b><span>{day(p.from)} – {day(p.to)}</span></li>)}
      {plan.quick.length > plan.seen && <li><i className="rq" aria-hidden /><b>Quick looks</b><span>a few on most days</span></li>}
    </ul>
  )
}

function Step({ value, min, max, by = 1, unit, name, onChange }) {
  return (
    <span className="pw-step" role="group" aria-label={name}>
      <button type="button" disabled={value <= min} onClick={() => onChange(Math.max(min, value - by))} aria-label={`Less: ${name}`}>−</button>
      <b aria-live="polite">{unit}</b>
      <button type="button" disabled={value >= max} onClick={() => onChange(Math.min(max, value + by))} aria-label={`More: ${name}`}>+</button>
    </span>
  )
}

// ——— every week till Prelims; a week opens into its days ———
function FullPlan({ plan, now }) {
  const [open, setOpen] = useState(false)
  const weeks = useMemo(() => {
    if (!open) return []
    const out = []
    for (const d of plan.days) {
      if (!out.length || new Date(`${d.d}T00:00:00`).getDay() === 1) out.push([])
      out.at(-1).push(d)
    }
    return out
  }, [plan, open])
  return (
    <details className="pw-more pw-full" open={open} onToggle={(e) => { if (e.target === e.currentTarget) setOpen(e.currentTarget.open) }}>
      <summary>See the full plan till Prelims</summary>
      {weeks.map((days, i) => {
        const all = days.flatMap((d) => d.items)
        const read = all.filter(([, r, q]) => !r && !q)
        const quick = all.filter((x) => x[2]).length
        const subjects = [...new Set(read.map(([id]) => label(subjectOf(id))))]
        const revise = all.length - read.length - quick
        return (
          <details key={days[0].d} className="pw-week" open={i === 0 || undefined}>
            <summary><b>{day(days[0].d)}{days.length > 1 && ` – ${day(days.at(-1).d)}`}</b>
              <span>{[read.length && `${read.length} to read`, revise && few(revise, 'revision'), quick && `${quick} quick`].filter(Boolean).join(', ') || 'Free'}</span>
              {subjects.length > 0 && <small>{subjects.join(', ')}</small>}</summary>
            {days.map((d) => (
              <div key={d.d} className="pw-week__day"><h4>{d.d === now ? 'Today' : day(d.d, { weekday: 'short', day: 'numeric', month: 'short' })}{d.light && <small> light day</small>}</h4>
                {d.items.length ? <ul>{[...d.items].sort((x, y) => Boolean(x[2]) - Boolean(y[2]) || x[1] - y[1]).map(([id, r, q]) => <li key={`${id}${r}`}><i className={q ? 'rq' : `r${r}`} aria-hidden />{label(id)}{(r > 0 || q) && <small> {q ? 'Quick look' : ROUND[r]}</small>}</li>)}</ul> : <p>{d.light ? 'For whatever you miss' : 'Free'}</p>}
              </div>))}
          </details>)
      })}
      {open && <p className="pw-week__end"><b>{day(EXAM_DATE)}</b> Prelims</p>}
      {open && <p className="pw-quiet">This is the plan as of today. It changes when you finish more, miss a day or change something.</p>}
    </details>
  )
}

// ——— the sentence that sets it up ———
export function PlanSetup({ auto, computed, picked = [], onDone, onCancel, onStop }) {
  const [a, setA] = useState(() => ({ ...DEFAULTS, ...auto }))
  const [at, setAt] = useState(0)
  const set = (change) => setA((x) => ({ ...x, ...change }))
  const slow = useDeferredValue(a) // the buttons answer at once, the plan follows
  const draft = useMemo(() => makePlan({ ...slow, pin: {} }, computed), [slow, computed])
  const total = draft.kept + draft.quick.length + draft.out.length
  const settled = useDeferredValue(draft) // the plan first, the suggestions just after
  const ideas = useMemo(() => (settled.kept < total ? [
    [{ all: true }, 'read more, revise the least asked less', !slow.all && slow.n > 1],
    [{ hw: slow.hw + 1, he: slow.he + 1 }, '1 more hour a day', slow.hw < 12 && slow.he < 14],
    [{ n: slow.n - 1 }, 'one revision less', slow.n > 2],
    [{ mins: slow.mins - 15 }, '15 minutes less on each topic', slow.mins > 30],
  ].filter(([, , ok]) => ok).map(([change, text]) => [change, text, makePlan({ ...slow, pin: {}, ...change }, computed).kept]).filter(([, , n]) => n > settled.kept) : []), [settled]) // eslint-disable-line react-hooks/exhaustive-deps
  // one tap: read it first. The next tap: already finished. The third: back to normal.
  const turn = (id) => setA((x) => (x.first.includes(id) ? { ...x, first: x.first.filter((k) => k !== id), known: [...x.known, id] }
    : x.known.includes(id) ? { ...x, known: x.known.filter((k) => k !== id) } : { ...x, first: [...x.first, id] }))

  return (
    <section className="pw-setup">
      <p className="pw-quiet pw-dyn"><b>This plan is not fixed.</b> Miss a day, finish early or change your hours, and it rearranges itself around what you have already done.</p>
      <p className="pw-say">
        I can study <Step name="hours on weekdays" value={a.hw} min={0} max={12} unit={few(a.hw, 'hour')} onChange={(hw) => set({ hw })} /> on weekdays
        and <Step name="hours on Saturday and Sunday" value={a.he} min={0} max={14} unit={few(a.he, 'hour')} onChange={(he) => set({ he })} /> on Saturday and Sunday.
        {' '}One topic takes me <Step name="minutes to read a topic" value={a.mins} min={15} max={120} by={15} unit={`${a.mins} minutes`} onChange={(mins) => set({ mins })} /> to read,
        and I want to revise everything <Step name="number of revisions" value={a.n} min={1} max={5} unit={TIMES[a.n - 1]} onChange={(n) => set({ n })} />.
        {' '}CSAT is <select className="pw-light" aria-label="How CSAT is for me" value={a.cs || 'normal'} onChange={(e) => set({ cs: e.target.value })}><option value="easy">easy</option><option value="normal">normal</option><option value="hard">hard</option></select> for me.
        {' '}My light day, to catch up, is <select className="pw-light" aria-label="Light day" value={a.light} onChange={(e) => set({ light: Number(e.target.value) })}>{WEEK.map((name, i) => <option key={name} value={i}>{name}</option>)}<option value={-1}>none</option></select>.
      </p>

      {a.hw + a.he === 0 ? <p className="pw-quiet">Add some hours to see your plan.</p> : <>
        <Road plan={draft} auto={a} computed={computed} at={Math.min(at, draft.days.length - 1)} onAt={setAt} />
        <Rounds plan={draft} />
        <p className="pw-fit"><b>{draft.kept}</b> of {total} topics in full{!sameForAll(slow) ? `. ${howOften(draft)}.` : `, each revised ${TIMES[slow.n - 1]}.`}{draft.quick.length > 0 && <> <b>{draft.quick.length}</b> with one quick look.</>}</p>
        {draft.kept < total && <p className="pw-quiet">Why not all in full? You have about {draft.haveHours} hours for topics till Prelims. Reading all {total} and revising them {TIMES[slow.n - 1]} needs about {draft.needHours}. So the topics least asked since 2011 get {quickMinutes(slow)} minutes each, once: the main facts and the PYQs.{draft.out.length > 0 ? ` Even so, ${draft.out.length} do not fit in these hours.` : ' No topic stays untouched.'}</p>}
        <p className="pw-quiet">CSAT gets about {csatHours(slow, draft, computed).join(' of these ')} hours.{slow.cs === 'easy' ? ' Its topics are revised once.' : ''}</p>
        {slow.all && <p className="pw-quiet"><button type="button" className="pw-link" onClick={() => set({ all: false })}>Revise every topic {TIMES[slow.n - 1]} instead</button></p>}
        {ideas.length > 0 && <p className="pw-ideas">{ideas.map(([change, text, n]) => <button key={text} type="button" onClick={() => set(change)}>{text} <b>{n} in full</b></button>)}</p>}
      </>}
      <p className="pw-quiet">Each revision is shorter than the one before: {Array.from({ length: a.n }, (_, i) => minutesFor(a.mins, i + 1)).join(', ')} minutes for a usual topic. Topics asked more get more time, and you can change that in any topic. A fifth of every day is kept for questions.</p>

      {a.hw + a.he > 0 && <FullPlan plan={draft} now={computed.now} />}
      <details className="pw-more">
        <summary>What to read first, what is already finished</summary>
        <p className="pw-quiet">Tap a subject once to read it first. Tap again if you have finished it: then it is only revised.</p>
        {PAPERS.map((p) => <div key={p.id}><h3>{p.id === 'csat' ? 'CSAT' : 'General Studies'}</h3>
          <div className="pw-chips">{p.kids.map((id) => { const at = a.first.indexOf(id); const done = a.known.includes(id); return (
            <button key={id} type="button" className={done ? 'is-known' : ''} aria-pressed={at >= 0 || done} aria-label={`${label(id)}: ${done ? 'already finished' : at >= 0 ? `read ${at + 1} in order` : 'normal'}`} onClick={() => turn(id)}>
              {at >= 0 && <b>{at + 1}</b>}{done && <b>✓</b>}{label(id)}{done && <small> finished</small>}</button>) })}</div></div>)}
      </details>

      <p className="pw-quiet">If it is not working out, change it on any day. Nothing you have finished is lost.</p>
      <div className="pw-go">
        <button type="button" className="btn btn--primary" disabled={a.hw + a.he === 0} onClick={() => onDone(remake({ ...a, on: true }, computed, computed.now, picked))}>{auto?.on ? 'Update my plan' : 'Start this plan'}</button>
        {onCancel && <button type="button" className="pw-link" onClick={onCancel}>{auto?.on ? 'Cancel' : 'Not now'}</button>}
        {onStop && <button type="button" className="pw-link" onClick={onStop}>Plan by hand instead</button>}
      </div>
    </section>
  )
}

// topics outside the plan, by name, so any of them can be pulled in: the plan makes room for it at once
function Left({ title, ids, act, onAct, onOpen }) {
  const [open, setOpen] = useState(false)
  const [count, setCount] = useState(20)
  return (
    <details className="pw-more" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{title}</summary>
      {open && <ul className="pw-list pa2-rows">{ids.slice(0, count).map((id) => (
        <li key={id}><div><button type="button" className="pw-name" onClick={() => onOpen(id)}>{label(id)}</button><p>{label(subjectOf(id))}</p></div><button type="button" className="pw-add" onClick={() => onAct(id)}>{act}</button></li>))}</ul>}
      {open && ids.length > count && <button type="button" className="pw-link" onClick={() => setCount((n) => n + 40)}>Show more</button>}
    </details>
  )
}

// ——— the day ———
export function PlanToday({ computed, auto, actions, say, onChange }) {
  const { now, leaf } = computed
  const [at, setAt] = useState(0)
  const [gone, setGone] = useState(false)
  useEffect(() => { const next = rollOver(auto, computed); if (next) setAuto(next, { quiet: true }) }, [auto, computed])
  const today = auto.day?.d === now ? auto.day : null
  const plan = useMemo(() => makePlan(auto, computed, now, today?.items), [auto, computed, now, today])
  const i = Math.min(at, plan.days.length - 1)
  if (!today || i < 0) return null

  const shown = plan.days[i]
  const isToday = i === 0
  const save = (next, msg) => { const before = auto; setAuto(next); if (msg) say(msg, () => setAuto(before)) }
  const pq = pyqTopic(auto, computed)
  const items = isToday ? today.items.filter(([id]) => NODES.has(id)) : shown.items
  const mins = timeOf(auto, computed)
  const pqMin = pyqMinutes(auto, shown.d)
  const withPq = isToday && pq && pqMin > 0
  const total = items.reduce((n, x) => n + mins(...x), 0) + (withPq ? pqMin : 0)
  const doneMin = isToday ? items.filter((x) => isDone(x, computed)).reduce((n, x) => n + mins(...x), 0) + (withPq && pq.done ? pqMin : 0) : 0
  const all = total > 0 && doneMin >= total
  const left = items.filter((x) => !isDone(x, computed))

  const tick = (item) => {
    const [id, round, quick] = item
    const before = getPlanner().nodes[id] || { s: 0 }
    const undo = () => restoreNode(id, before)
    if (isDone(item, computed)) { // tapped again: take it back
      if (!round) setStage(id, 0)
      else { const rev = (before.rev || []).slice(0, -1); restoreNode(id, { ...before, rev, s: Math.min(before.s || 0, rev.length ? 2 + rev.length : 1) }) }
      return
    }
    if (quick) { quickLook(id); return say(`${label(id)}: seen once. Star it if you want it in full`, undo) }
    if (round) logRevision(id); else setStage(id, 1)
    const goal = plan.goals.get(id) ?? auto.n
    say(round >= goal ? `${label(id)}: ${goal === 1 ? 'its revision is' : `all ${goal} revisions are`} done` : `${label(id)}: done. It comes back for a shorter revision`, undo)
  }
  const leaveOut = (id) => {
    const node = getPlanner().nodes[id] || { s: 0 }
    const before = auto
    setPriority(id, 'skip')
    say(`${label(id)} left out of your plan`, () => { restoreNode(id, node); setAuto(before) })
  }
  const move = (id, d) => {
    if (d === 'skip') return leaveOut(id)
    if (d === now) return save({ ...auto, day: { ...today, items: [...today.items, shown.items.find(([x]) => x === id)] } }, `${label(id)} moved to today`)
    save({ ...auto, pin: { ...auto.pin, [id]: d }, day: { ...today, items: today.items.filter((x) => x[0] !== id || isDone(x, computed)) } }, `${label(id)} moved to ${day(d, { weekday: 'long' })}`)
  }
  const more = () => {
    const had = new Set(today.items.map(([id]) => id))
    const next = plan.days.slice(1).flatMap((x) => x.items).find(([id]) => !had.has(id))
    if (next) save({ ...auto, day: { ...today, items: [...today.items, next] } }, `Added: ${label(next[0])}`)
  }
  const less = () => save(shorter(auto, computed), 'A shorter day. The rest has moved ahead')
  const landed = (today.missed || []).filter((id) => NODES.has(id))
  const until = landed.length ? landed.map((id) => plan.days.find((x) => x.items.some(([k]) => k === id))?.d).filter(Boolean).sort().at(-1) : null

  return (
    <section className="pw">
      <Road plan={plan} auto={auto} computed={computed} at={i} onAt={setAt} />
      <div className="pw-daybar">
        <h2>{isToday ? 'Today' : i === 1 ? 'Tomorrow' : day(shown.d, { weekday: 'long' })}<small>{day(shown.d, { day: 'numeric', month: 'long' })}</small></h2>
        <button type="button" disabled={i === 0} onClick={() => setAt(i - 1)} aria-label="Day before">‹</button>
        <button type="button" disabled={i >= plan.days.length - 1} onClick={() => setAt(i + 1)} aria-label="Next day">›</button>
        {!isToday && <button type="button" className="pw-link" onClick={() => setAt(0)}>Back to today</button>}
      </div>

      {isToday && landed.length > 0 && !gone && (
        <p className="pw-note">{today.away > 1 ? `Welcome back. ` : ''}{few(landed.length, 'unfinished topic')} {landed.length === 1 ? 'has' : 'have'} found a new day{until && until !== now ? `, by ${day(until, { weekday: 'long', day: 'numeric', month: 'short' })}` : ''}. Nothing is lost.
          <button type="button" className="pw-link" onClick={() => setGone(true)}>OK</button></p>
      )}

      {total > 0 && <p className="pw-sum">{all ? 'All done for today.' : isToday && doneMin ? `${clock(total - doneMin)} left` : `About ${clock(total)}`}<i aria-hidden><i style={{ width: `${total ? (doneMin / total) * 100 : 0}%` }} /></i></p>}

      {shown.light && <p className="pw-quiet">A light day: {isToday && landed.length > 0 ? 'time for what you missed this week.' : items.length ? 'only revision, with room for what you miss in the week.' : 'nothing to revise yet, so it is free for whatever you miss.'}</p>}

      <ul className="pw-list">
        {[...items].sort((x, y) => Boolean(x[2]) - Boolean(y[2]) || y[1] - x[1]).map((item) => {
          const [id, round, quick] = item
          const done = isToday && isDone(item, computed)
          const node = NODES.get(id)
          const rec = recallFor(id)[0]
          return (
            <li key={`${id}${round}`} className={done ? 'is-done' : ''}>
              {isToday ? <button type="button" className={`pw-tick ${quick ? 'rq' : `r${round}`}`} aria-pressed={done} onClick={() => tick(item)} aria-label={`${done ? 'Done' : 'Mark as done'}: ${node.label}`} /> : <i className={`pw-dot ${quick ? 'rq' : `r${round}`}`} aria-hidden />}
              <div>
                <button type="button" className="pw-name" onClick={() => actions.openNode(id)}>{node.label}{priorityOf(id, leaf.get(id)?.record) === 'must' && <span className="pw-must" title="Must do"> ★</span>}</button>
                <p>{quick ? 'Quick look' : ROUND[round]} · {mins(id, round, quick)} min · {label(subjectOf(id))}
                  {isToday && node.q.length > 0 && <> · <Link to={pyqLink(id)}>{few(node.q.length, 'PYQ')}</Link></>}
                  {isToday && rec && <> · <Link to={recallLink(rec)}>Recall</Link></>}</p>
              </div>
              {!done && (isToday || i < 14) && (
                <select value="" aria-label={`Move ${node.label} to another day`} onChange={(e) => move(id, e.target.value)}>
                  <option value="" disabled>Move</option>
                  {Array.from({ length: 7 }, (_, k) => addDays(now, k)).filter((d) => d !== shown.d && hoursOn(auto, d) > 0).map((d) => <option key={d} value={d}>{d === now ? 'Today' : d === addDays(now, 1) ? 'Tomorrow' : day(d, { weekday: 'long' })}</option>)}
                  <option value="skip">Leave out</option>
                </select>
              )}
            </li>
          )
        })}
        {withPq && (
          <li className={pq.done ? 'is-done' : ''}>
            <button type="button" className="pw-tick q" aria-pressed={pq.done} aria-label={`${pq.done ? 'Done' : 'Mark as done'}: questions`}
              onClick={() => { const { [pq.id]: _, ...rest } = auto.pq || {}; setAuto({ ...auto, pq: pq.done ? rest : { ...rest, [pq.id]: now } }) }} />
            <div><Link className="pw-name" to={pyqLink(pq.id)}>PYQs: {label(pq.id)}</Link>
              <p>{pqMin} min{leaf.get(pq.id).weak ? ` · you have ${Math.round(leaf.get(pq.id).acc.rate * 100)}% here` : ''}</p></div>
          </li>
        )}
      </ul>
      {!items.length && !shown.light && <p className="pw-quiet">{hoursOn(auto, shown.d) === 0 ? 'A day off.' : 'A free day. Use it for a full test or your weak topics.'}</p>}

      <div className="pw-acts">
        {isToday && left.reduce((n, x) => n + mins(...x), 0) > 60 && <button type="button" onClick={less}>Less time today</button>}
        {isToday && <button type="button" onClick={more}>{all ? 'I want more' : '+ One more topic'}</button>}
        <button type="button" onClick={onChange}>Change my plan</button>
      </div>
      <p className="pw-quiet">Not working out? Change your hours, revisions or subjects any day. The plan moves around what you have finished.</p>

      <Rounds plan={plan} />
      <p className="pw-quiet">{few(plan.kept, 'topic')} in full{!sameForAll(auto) ? `. ${howOften(plan)}.` : `, each revised ${TIMES[auto.n - 1]} before Prelims.`}{plan.quick.length > 0 && ` ${plan.quick.length} with one quick look${plan.seen ? `, ${plan.seen} of them done` : ''}.`}</p>
      <FullPlan plan={plan} now={now} />
      {plan.quick.length > 0 && <Left title={`${few(plan.quick.length, 'topic')} with only a quick look`} ids={plan.quick} act="Read in full" onAct={(id) => setPriority(id, 'must')} onOpen={actions.openNode} />}
      {plan.out.length > 0 && <Left title={`${few(plan.out.length, 'topic')} ${plan.out.length === 1 ? 'does' : 'do'} not fit in your hours`} ids={plan.out} act="Must do" onAct={(id) => setPriority(id, 'must')} onOpen={actions.openNode} />}
      {plan.skipped.length > 0 && <Left title={`${few(plan.skipped.length, 'topic')} left out by you`} ids={plan.skipped} act="Bring back" onAct={(id) => setPriority(id, 'normal')} onOpen={actions.openNode} />}
    </section>
  )
}
