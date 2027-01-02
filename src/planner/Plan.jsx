import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EXAM_DATE, NODES, PAPERS, addDays, daysBetween, pyqLink, recallFor, recallLink } from './engine.js'
import { getPlanner, logRevision, quickLook, restoreNode, setAuto, setPriority, setStage, usePlanner } from './store.js'
import { EACH, levelsOf } from '../csatCheck/sets.js'
import { CheckMarks } from '../csatCheck/CheckStrip.jsx'
import { CSAT_PARTS, DEFAULTS, csatHours, csatLevel, hoursOn, inLastWeek, isDone, isEve, isTest, LAST_WEEK, lookMinutes, makePlan, minutesFor, newsMinutes, pyqMinutes, priorityOf, pyqTopic, quickMinutes, remake, rollOver, sameForAll, usualDay, shorter, subjectOf, TEST_MINUTES, testPaper, timeOf } from './week.js'

// Today (the week and the list of a day), Plan (every week till Prelims, the calendar, the last week) and the set-up.

const ROUND = ['Reading', '1st revision', '2nd revision', '3rd revision', '4th revision', '5th revision', '6th revision', '7th revision', '8th revision']
const kindOf = (r, kind) => (kind === 'q' ? 'Quick look' : kind === 'l' ? 'Last look' : ROUND[r])
const tone = (r, kind) => kind === 'q' ? 'rq' : kind === 'l' ? 'rl' : `r${Math.min(r, 5)}` // later rounds share the last colour
const TIMES = ['once', 'twice', '3 times', '4 times', '5 times']
const day = (d, o = { day: 'numeric', month: 'short' }) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', o)
const clock = (x) => { const m = Math.max(5, Math.round(x / 5) * 5); const h = Math.floor(m / 60); const r = m % 60; return h ? `${h} h${r ? ` ${r} min` : ''}` : `${r} min` }
const few = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const howOften = (p) => p.times.map((n, r) => [n, r]).filter(([n, r]) => n && r).reverse().map(([n, r], i) => `${n}${i ? '' : ' are revised'} ${TIMES[r - 1]}`).join(', ')
const label = (id) => NODES.get(id)?.label || 'Your own topic'

// about how much a usual day holds
const about = (n) => (n < 0.75 ? 0 : Math.round(n))
const dayLine = (day) => [[about(day[0]), 'topic', ' to read'], [about(day[1]), 'revision', ''], [about(day[2]), 'quick look', '']].filter(([n]) => n).map(([n, one, end]) => few(n, one) + end).join(', ') || 'less than one topic'

// the colours of a day or a week: minutes of each round, in order
const mix = (items, time) => { const by = new Map(); for (const [id, r, q] of items) { const k = q === 'q' ? -1 : q === 'l' ? 9 : r; by.set(k, (by.get(k) || 0) + time(id, r, q)) } return [...by].sort((a, b) => a[0] - b[0]) }
const shade = (k) => (k < 0 ? 'rq' : k === 9 ? 'rl' : tone(k))
const Mix = ({ items, time }) => mix(items, time).map(([k, m]) => <i key={k} className={shade(k)} style={{ flexGrow: m }} />)

// ——— the road: one bar for each week left ———
function Road({ plan, auto, computed, at, onAt }) {
  const time = timeOf(auto, computed)
  const weeks = []
  for (const d of plan.days) {
    if (!weeks.length || new Date(`${d.d}T00:00:00`).getDay() === 1) weeks.push({ from: d.d, items: [] })
    const w = weeks.at(-1); w.to = d.d; w.items.push(...d.items)
  }
  const load = weeks.map((w) => w.items.reduce((n, x) => n + time(...x), 0))
  const top = Math.max(60, ...load)
  const now = at ? weeks.findIndex((w) => at >= w.from && at <= w.to) : -1
  const said = (w) => `${day(w.from)} to ${day(w.to)}: ${counts(w.items) || 'nothing planned'}`
  return (
    <div className="pw-road" role={onAt ? undefined : 'img'} aria-label={onAt ? undefined : 'Your plan, week by week till Prelims'}>
      <div className="pw-road__weeks" aria-hidden>
        {weeks.map((w, k) => {
          const month = day(w.to, { month: 'short' })
          return (
            <div key={w.from} className={k === now ? 'on' : ''} title={said(w)} onClick={onAt ? () => onAt(w.from) : undefined}>
              <span><span style={{ height: `${(load[k] / top) * 100}%` }}><Mix items={w.items} time={time} /></span></span>
              <small>{!k || month !== day(weeks[k - 1].to, { month: 'short' }) ? month : ''}</small>
            </div>
          )
        })}
      </div>
      {onAt && <input type="range" min="0" max={weeks.length - 1} value={Math.max(0, now)} onChange={(e) => onAt(weeks[Number(e.target.value)].from)} aria-label="Choose a week till Prelims" aria-valuetext={said(weeks[Math.max(0, now)])} />}
    </div>
  )
}

// ——— seven days, to go from one to another ———
function Strip({ plan, auto, computed, at, onAt }) {
  const time = timeOf(auto, computed)
  const from = Math.floor(at / 7) * 7
  return (
    <div className="pw-strip" role="group" aria-label="Days">
      {plan.days.slice(from, from + 7).map((d, k) => (
        <button key={d.d} type="button" aria-pressed={from + k === at} onClick={() => onAt(from + k)} aria-label={day(d.d, { weekday: 'long', day: 'numeric', month: 'long' })}>
          <small>{day(d.d, { weekday: 'short' })}</small><b>{Number(d.d.slice(8))}</b><span aria-hidden><Mix items={d.items} time={time} /></span>
        </button>
      ))}
    </div>
  )
}

function Rounds({ plan }) {
  return (
    <ul className="pw-rounds">
      {plan.phases.map((p) => <li key={p.round}><i className={tone(p.round)} aria-hidden /><b>{ROUND[p.round]}</b><span>{day(p.from)} – {day(p.to)}</span></li>)}
      {plan.quick.length > plan.seen && <li><i className="rq" aria-hidden /><b>Quick looks</b><span>a few on most days</span></li>}
      {plan.last && <li><i className="rl" aria-hidden /><b>Last look</b><span>{day(plan.last.from)} – {day(plan.last.to)}</span></li>}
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

// ——— the whole plan as a calendar: a month at a time, and the topics of the day tapped ———
const counts = (items) => {
  const read = items.filter(([, r, q]) => !r && !q).length
  const quick = items.filter((x) => x[2] === 'q').length
  const looks = items.filter((x) => x[2] === 'l').length
  const revise = items.length - read - quick - looks
  return [read && `${read} to read`, revise && few(revise, 'revision'), quick && few(quick, 'quick look'), looks && few(looks, 'last look')].filter(Boolean).join(', ')
}
const monthOf = (d) => d.slice(0, 7)
function Calendar({ plan, auto, computed, now, onOff, sel, setSel }) {
  const time = timeOf(auto, computed)
  const minutes = (items) => items.reduce((n, x) => n + time(...x), 0)
  const byDay = useMemo(() => new Map(plan.days.map((d) => [d.d, d])), [plan])
  const top = useMemo(() => Math.max(60, ...plan.days.map((d) => minutes(d.items))), [plan]) // eslint-disable-line react-hooks/exhaustive-deps
  const months = [...new Set([...plan.days.map((d) => monthOf(d.d)), monthOf(EXAM_DATE)])]
  const month = months.includes(monthOf(sel)) ? monthOf(sel) : months[0]
  const first = `${month}-01`
  const cells = []
  for (let d = first; monthOf(d) === month; d = addDays(d, 1)) cells.push(d)
  const gap = (new Date(`${first}T00:00:00`).getDay() + 6) % 7
  const inMonth = plan.days.filter((d) => monthOf(d.d) === month)
  const tests = inMonth.filter((d) => d.test).length
  const shown = byDay.get(sel)
  const off = auto.off || []
  const range = off.find(([x, y]) => sel >= x && sel <= y)
  const long = range ? daysBetween(range[0], range[1]) + 1 : 0
  const swap = (next) => onOff([...off.filter((o) => o !== range && o[1] >= now), ...(next ? [next] : [])].sort())
  return (
    <section className="pw-cal" aria-label="The full plan till Prelims">
      <div className="pw-cal__head"><h3>Every day till Prelims</h3>
        <div className="pw-cal__months" role="group" aria-label="Month">{months.map((m) => <button key={m} type="button" aria-pressed={m === month} onClick={() => setSel(m === monthOf(now) ? now : `${m}-01`)}>{day(`${m}-01`, { month: 'short' })}</button>)}</div></div>
      <p className="pw-quiet">{[counts(inMonth.flatMap((d) => d.items)), tests && few(tests, 'full test')].filter(Boolean).join(', ') || 'Nothing planned'} in {day(first, { month: 'long' })}. Tap a day to see its topics.</p>
      <div className="pw-cal__two">
        <div className="pw-cal__grid">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((x, i) => <span key={i} className="pw-cal__wd" aria-hidden>{x}</span>)}
          {cells.map((d, i) => {
            const at = byDay.get(d)
            const style = i ? undefined : { gridColumnStart: gap + 1 }
            if (d === EXAM_DATE) return <button key={d} type="button" style={style} className={`is-exam${sel === d ? ' on' : ''}`} onClick={() => setSel(d)} aria-pressed={sel === d}><b>{Number(d.slice(8))}</b><small>Prelims</small></button>
            if (!at) return <span key={d} style={style} className="pw-cal__no">{Number(d.slice(8))}</span>
            const away = hoursOn(auto, d) === 0
            return (
              <button key={d} type="button" style={style} className={`${d === now ? 'is-now ' : ''}${away ? 'is-off ' : ''}${sel === d ? 'on' : ''}`} onClick={() => setSel(d)} aria-pressed={sel === d}
                aria-label={`${day(d, { weekday: 'long', day: 'numeric', month: 'long' })}: ${away ? 'day off' : [at.test && 'full test', counts(at.items)].filter(Boolean).join(', ') || 'free'}`}>
                <b>{Number(d.slice(8))}</b>
                <small>{away ? 'Off' : at.test ? 'Test' : at.items.length || (at.light ? 'Light' : 'Free')}</small>
                <i aria-hidden style={{ width: `${Math.max(12, (minutes(at.items) / top) * 100)}%` }}><Mix items={at.items} time={time} /></i>
              </button>
            )
          })}
        </div>
        <div className="pw-cal__day">
          <h4>{sel === now ? 'Today' : day(sel, { weekday: 'long' })}<small>{day(sel, { day: 'numeric', month: 'long' })}</small></h4>
          {sel === EXAM_DATE ? <p>Prelims. Everything here leads to this day.</p> : shown && <>
            <p>{range || hoursOn(auto, sel) === 0 ? 'A day off.' : <>
              {shown.test && `Full test: ${testPaper(auto, sel)}. `}{shown.items.length ? `${counts(shown.items)} · ${clock(minutes(shown.items))}` : shown.test ? 'Then go through every mistake.' : shown.light ? 'A light day, for whatever you miss.' : 'Free. Use it for a full test.'}</>}</p>
            {shown.items.length > 0 && <ul>{[...shown.items].sort((x, y) => (x[2] === 'q') - (y[2] === 'q') || x[1] - y[1]).map(([id, r, q]) => <li key={`${id}${r}`}><i className={tone(r, q)} aria-hidden /><span>{label(id)}{(r > 0 || q) && <small> {kindOf(r, q)}</small>}</span></li>)}</ul>}
            {range ? <div className="pw-cal__away">Away from {day(range[0])} for <Step name="days away" value={long} min={1} max={60} unit={few(long, 'day')} onChange={(n) => swap([range[0], addDays(range[0], n - 1)])} /><button type="button" className="pw-link" onClick={() => { swap(null) }}>I can study after all</button></div>
              : hoursOn(auto, sel) > 0 && <button type="button" className="pw-add" onClick={() => swap([sel, sel])}>I will be away</button>}
          </>}
        </div>
      </div>
    </section>
  )
}

// ——— the last week, day by day ———
const lastAdvice = (auto, d, test) => (isEve(d) ? 'Stop early. Keep the admit card, photo ID and a black pen ready, and sleep on time.'
  : test ? `Your last full test: ${testPaper(auto, d)}. Go through every mistake the same day.` : 'Nothing new. Short notes and your own mistakes only.')
function LastWeek({ plan, auto, computed }) {
  const time = timeOf(auto, computed)
  const days = plan.days.filter((d) => inLastWeek(d.d))
  if (!plan.last || days.length < 2) return null
  return (
    <section className="pw-last">
      <h3>Your last week</h3>
      <p className="pw-quiet">Nothing new from {day(LAST_WEEK)}. The topics UPSC asks most, your starred ones and your weak ones come back once more. That is {plan.last.topics} topics in all, {lookMinutes(auto)} minutes or less each.</p>
      <ol>{days.map((d) => {
        const by = new Map()
        for (const x of d.items) by.set(subjectOf(x[0]), (by.get(subjectOf(x[0])) || 0) + 1)
        const top = [...by].sort((x, y) => y[1] - x[1]); const names = top.slice(0, 3).map(([s]) => label(s))
        return <li key={d.d}><b>{day(d.d, { weekday: 'short', day: 'numeric', month: 'short' })}</b>
          <div>{hoursOn(auto, d.d) === 0 ? <span>A day off</span> : <><span>{[d.test && `Full test: ${testPaper(auto, d.d)}`, names.join(', ') + (top.length > 3 ? ' and more' : '')].filter(Boolean).join(' · ') || 'Free'}</span>
            <small>{d.items.length > 0 && `${few(d.items.length, 'topic')} · ${clock(d.items.reduce((n, x) => n + time(...x), 0))}. `}{(d.test || isEve(d.d)) && lastAdvice(auto, d.d, d.test)}</small></>}</div></li>
      })}<li className="is-exam"><b>{day(EXAM_DATE, { weekday: 'short', day: 'numeric', month: 'short' })}</b><div><span>Prelims</span><small>GS 9:30 to 11:30 am, CSAT 2:30 to 4:30 pm. In this week, study GS in the morning and CSAT in the afternoon. Check the times on your admit card.</small></div></li></ol>
    </section>
  )
}

// ——— setting it up: one line for each thing the plan needs to know ———
function Field({ name, hint, children }) { return <div className="pw-field"><span><b>{name}</b>{hint && <small>{hint}</small>}</span>{children}</div> }
function Choice({ name, value, options, onChange }) {
  return <div className="pw-choice" role="group" aria-label={name}>{options.map(([v, text]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{text}</button>)}</div>
}

export function PlanSetup({ auto, computed, picked = [], onDone, onCancel, onStop }) {
  const check = usePlanner().ck?.at(-1) // their last CSAT check
  const [a, setA] = useState(() => ({ ...DEFAULTS, ...auto, ...(check && !auto?.on ? { cw: levelsOf(check) } : {}) }))
  const both = !a.papers || a.papers === 'both'
  const set = (change) => setA((x) => ({ ...x, ...change }))
  const slow = useDeferredValue(a) // the buttons answer at once, the plan follows
  const draft = useMemo(() => makePlan({ ...slow, pin: {} }, computed), [slow, computed])
  const total = draft.kept + draft.quick.length + draft.out.length
  // the plan first; the suggestions one by one, once the buttons have been still for a moment
  const [ideas, setIdeas] = useState([])
  useEffect(() => {
    setIdeas([])
    const list = draft.kept < total ? [
    [{ all: true }, 'read more, revise the least asked less', !slow.all && slow.n > 1],
    [{ hw: slow.hw + 1, he: slow.he + 1 }, '1 more hour a day', slow.hw < 12 && slow.he < 14],
    [{ n: slow.n - 1 }, 'one revision less', slow.n > 2],
    [{ mins: slow.mins - 15 }, '15 minutes less on each topic', slow.mins > 30],
    ].filter(([, , ok]) => ok) : []
    let timer
    const next = () => {
      const [change, text] = list.shift()
      const n = makePlan({ ...slow, pin: {}, ...change }, computed).kept
      if (n > draft.kept) setIdeas((all) => [...all, [change, text, n]])
      if (list.length) timer = setTimeout(next, 30)
    }
    if (list.length) timer = setTimeout(next, 500)
    return () => clearTimeout(timer)
  }, [draft]) // eslint-disable-line react-hooks/exhaustive-deps
  // one tap: read it first. The next tap: already finished. The third: back to normal.
  const turn = (id) => setA((x) => (x.first.includes(id) ? { ...x, first: x.first.filter((k) => k !== id), known: [...x.known, id] }
    : x.known.includes(id) ? { ...x, known: x.known.filter((k) => k !== id) } : { ...x, first: [...x.first, id] }))

  // what their own answers say about a part of CSAT, once there are enough of them
  const score = (part) => {
    const subjects = CSAT_PARTS.find(([k]) => k === part)[2]; let right = 0; let asked = 0
    for (const [id, st] of computed.leaf) if (subjects.includes(subjectOf(id).replace('csat/', ''))) { right += st.acc.correct; asked += st.acc.total }
    return asked >= 10 ? `${Math.round((right / asked) * 100)}% of your ${asked} PYQs right` : null
  }
  const none = a.hw + a.he === 0
  const start = () => onDone(remake({ ...a, on: true }, computed, computed.now, picked))

  return (
    <section className="pw-setup">
      <div className="pw-set">
        <div className="pw-say">
          <h2>{auto?.on ? 'Change your plan' : 'Make your plan'}</h2>
          <p className="pw-quiet pw-dyn">Nothing here is fixed. Change it on any day, and the plan moves around what you have finished.</p>
          <Field name="Plan for"><Choice name="What the plan is for" value={a.papers || 'both'} options={[['both', 'GS and CSAT'], ['gs', 'GS'], ['csat', 'CSAT']]} onChange={(papers) => set({ papers })} /></Field>
          {a.papers !== 'gs' && <div className="pw-csat"><p>In CSAT, how good are you at</p>
            {CSAT_PARTS.map(([part, name]) => <Field key={part} name={name} hint={[check && `${check.r[part].known} of ${EACH} on ${day(check.d)}`, score(part)].filter(Boolean).join('. ')}><Choice name={`${name} for me`} value={csatLevel(a, part)} options={[['hard', 'Weak'], ['normal', 'Okay'], ['easy', 'Strong']]}
              onChange={(level) => set({ cw: { ...Object.fromEntries(CSAT_PARTS.map(([k]) => [k, csatLevel(a, k)])), [part]: level } })} /></Field>)}
            <Link className="btn pw-take" to="/prelims/csat/check">{check ? 'Take the CSAT check again' : 'Not sure? Take the CSAT check'}</Link></div>}
          <Field name="Weekdays"><Step name="hours on weekdays" value={a.hw} min={0} max={12} unit={few(a.hw, 'hour')} onChange={(hw) => set({ hw })} /></Field>
          <Field name="Saturday and Sunday"><Step name="hours on Saturday and Sunday" value={a.he} min={0} max={14} unit={few(a.he, 'hour')} onChange={(he) => set({ he })} /></Field>
          <Field name="Reading one topic" hint="A normal one. Big ones get more."><Step name="minutes to read a topic" value={a.mins} min={15} max={120} by={15} unit={`${a.mins} min`} onChange={(mins) => set({ mins })} /></Field>
          <Field name="Revise everything" hint={`In ${Array.from({ length: a.n }, (_, i) => minutesFor(a.mins, i + 1)).join(', ')} minutes`}><Step name="number of revisions" value={a.n} min={1} max={5} unit={TIMES[a.n - 1]} onChange={(n) => set({ n })} /></Field>
          {a.papers !== 'csat' && <Field name="Newspaper a day"><Step name="minutes for the newspaper" value={a.ca || 0} min={0} max={120} by={15} unit={a.ca ? `${a.ca} min` : 'none'} onChange={(ca) => set({ ca })} /></Field>}
          <Field name="Light day" hint="Half the work, to catch up"><select className="pw-light" aria-label="Light day" value={a.light} onChange={(e) => set({ light: Number(e.target.value) })}>{WEEK.map((name, i) => <option key={name} value={i}>{name}</option>)}<option value={-1}>None</option></select></Field>
        </div>

        <div className="pw-result">
          {none ? <p className="pw-quiet">Add some hours to see your plan.</p> : <>
            <p className="pw-fit"><b>{draft.kept}</b> of {total} topics in full{!sameForAll(slow) ? `. ${howOften(draft)}.` : `, each revised ${draft.extra ? 'at least ' : ''}${TIMES[slow.n - 1]}.`}{draft.quick.length > 0 && <> <b>{draft.quick.length}</b> with one quick look.</>}</p>
            <Road plan={draft} auto={slow} computed={computed} />
            <Rounds plan={draft} />
            <div className="pw-bar">
              <span aria-hidden><b>{draft.kept}</b> in full{draft.quick.length > 0 && <><br /><b>{draft.quick.length}</b> quick looks</>}</span>
              <button type="button" className="btn btn--primary" onClick={start}>{auto?.on ? 'Update my plan' : 'Start this plan'}</button>
            </div>
            <dl className="pw-facts">
              <div><dt>Your usual day</dt><dd>{dayLine(usualDay(slow, draft))}</dd></div>
              <div><dt>Questions and tests</dt><dd>A fifth of every day{a.light >= 0 && ', and a full test on your light day in the last two months'}</dd></div>
            </dl>
            {draft.kept < total && <p className="pw-quiet">Everything in full needs about {draft.needHours} hours, and you have {csatHours(slow, draft, computed)[1]}. So the topics least asked, mostly since 2020, get {quickMinutes(slow)} minutes each, once.{draft.out.length > 0 ? ` Even so, ${draft.out.length} do not fit in these hours.` : both ? ' No topic stays untouched.' : ` No ${slow.papers === 'gs' ? 'GS' : 'CSAT'} topic stays untouched.`}</p>}
            {draft.extra && <p className="pw-quiet">You have time to spare, so topics come back for extra short revisions.</p>}
            {slow.all && <p className="pw-quiet"><button type="button" className="pw-link" onClick={() => set({ all: false })}>Revise every topic {TIMES[slow.n - 1]} instead</button></p>}
            {ideas.length > 0 && <div className="pw-ideas"><p>To read more in full</p>{ideas.map(([change, text, n]) => <button key={text} type="button" onClick={() => set(change)}>{text} <b>{n}</b></button>)}</div>}
          </>}
        </div>
      </div>

      <section className="pw-order">
        <h3>What to read first</h3>
        <p className="pw-quiet">Tap a subject once to read it first. Tap again if you have finished it: then it is only revised.</p>
        {PAPERS.filter((p) => both || p.id === a.papers).map((p) => <div key={p.id}><h4>{p.id === 'csat' ? 'CSAT' : 'General Studies'}</h4>
          <div className="pw-chips">{p.kids.map((id) => { const at = a.first.indexOf(id); const done = a.known.includes(id); return (
            <button key={id} type="button" className={done ? 'is-known' : ''} aria-pressed={at >= 0 || done} aria-label={`${label(id)}: ${done ? 'already finished' : at >= 0 ? `read ${at + 1} in order` : 'normal'}`} onClick={() => turn(id)}>
              {at >= 0 && <b>{at + 1}</b>}{done && <b>✓</b>}{label(id)}{done && <small> finished</small>}</button>) })}</div></div>)}
      </section>

      <div className="pw-go">
        {onCancel && <button type="button" className="pw-link" onClick={onCancel}>{auto?.on ? 'Cancel' : 'Not now'}</button>}
        {onStop && <button type="button" className="pw-link" onClick={onStop}>Plan by hand instead</button>}
      </div>
    </section>
  )
}

// topics outside the plan, by name, so any of them can be pulled in: the plan makes room for it at once
function Left({ lists, onOpen }) {
  const [at, setAt] = useState(null)
  const [count, setCount] = useState(20)
  const list = lists.find((x) => x.key === at)
  if (!lists.length) return null
  return (
    <section className="pw-left">
      <h3>Not in full</h3>
      <div className="pw-chips">{lists.map((x) => <button key={x.key} type="button" aria-pressed={x.key === at} onClick={() => { setAt(x.key === at ? null : x.key); setCount(20) }}><b>{x.ids.length}</b>{x.title}</button>)}</div>
      {list && <ul className="pw-list pa2-rows">{list.ids.slice(0, count).map((id) => (
        <li key={id}><div><button type="button" className="pw-name" onClick={() => onOpen(id)}>{label(id)}</button><p>{label(subjectOf(id))}</p></div><button type="button" className="pw-add" onClick={() => list.onAct(id)}>{list.act}</button></li>))}</ul>}
      {list && list.ids.length > count && <button type="button" className="pw-link" onClick={() => setCount((n) => n + 40)}>Show more</button>}
    </section>
  )
}

// the revisions of one subject: one line, which opens into its topics
function Group({ name, list, left, minutes, isToday, children }) {
  return (
    <li className={`pw-group${isToday && !left ? ' is-done' : ''}`}>
      <details><summary><b>{left || '✓'}</b><span><span className="pw-name">{name}</span><small>{few(list.length, 'revision')} · {clock(minutes)}{isToday && left > 0 && left < list.length ? ` · ${left} left` : ''}</small></span></summary>
        <ul className="pw-list">{children}</ul></details>
    </li>
  )
}

// the running plan: today's list is fixed for the day, everything after it is worked out again
function useRunning(auto, computed) {
  const { now } = computed
  useEffect(() => { const next = rollOver(auto, computed); if (next) setAuto(next, { quiet: true }) }, [auto, computed])
  const today = auto.day?.d === now ? auto.day : null
  const plan = useMemo(() => makePlan(auto, computed, now, today?.items), [auto, computed, now, today])
  return [today, plan]
}

// ——— the whole plan ———
export function PlanFull({ computed, auto, actions, say, onChange }) {
  const { now } = computed
  const [today, plan] = useRunning(auto, computed)
  const [sel, setSel] = useState(now)
  if (!today || !plan.days.length) return null
  // days away, marked in the calendar: if today becomes one, its list goes; if it stops being one, a new list is made
  const away = (off) => {
    const next = { ...auto, off }
    const was = hoursOn(auto, now); const is = hoursOn(next, now)
    if (was && !is) next.day = { ...today, items: today.items.filter((x) => isDone(x, computed)), missed: [] }
    setAuto(!was && is ? remake(next, computed, now) : next)
    say(off.length > (auto.off || []).length ? 'Marked as away. The plan moves around it' : off.length < (auto.off || []).length ? 'You can study again. The plan uses these days' : 'Days away changed', () => setAuto(auto))
  }
  return (
    <section className="pw-full">
      <div className="pw-full__top">
        <p className="pw-fit"><b>{plan.kept}</b> {plan.kept === 1 ? 'topic' : 'topics'} in full{!sameForAll(auto) ? `. ${howOften(plan)}.` : `, each revised ${plan.extra ? 'at least ' : ''}${TIMES[auto.n - 1]}.`}{plan.quick.length > 0 && <> <b>{plan.quick.length}</b> with one quick look{plan.seen ? `, ${plan.seen} of them done` : ''}.</>}</p>
        <button type="button" className="pw-add" onClick={onChange}>Change my plan</button>
      </div>
      <Road plan={plan} auto={auto} computed={computed} at={sel} onAt={setSel} />
      <Rounds plan={plan} />
      <Calendar plan={plan} auto={auto} computed={computed} now={now} onOff={away} sel={sel} setSel={setSel} />
      <div className="pw-two">
        <LastWeek plan={plan} auto={auto} computed={computed} />
        <Left onOpen={actions.openNode} lists={[
          { key: 'quick', title: 'with a quick look', ids: plan.quick, act: 'Read in full', onAct: (id) => setPriority(id, 'must') },
          { key: 'out', title: 'do not fit in your hours', ids: plan.out, act: 'Must do', onAct: (id) => setPriority(id, 'must') },
          { key: 'skipped', title: 'left out by you', ids: plan.skipped, act: 'Bring back', onAct: (id) => setPriority(id, 'normal') },
        ].filter((x) => x.ids.length)} />
      </div>
    </section>
  )
}

// ——— the day ———
export function PlanToday({ computed, auto, actions, say, onChange, onFull, picker }) {
  const { now, leaf, all: syllabus } = computed
  const [at, setAt] = useState(0)
  const [gone, setGone] = useState(false)
  const [today, plan] = useRunning(auto, computed)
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
  const news = newsMinutes(auto, shown.d)
  const read = auto.nw === now
  const test = isTest(auto, shown.d)
  const tested = (auto.tests || []).includes(now)
  const total = items.reduce((n, x) => n + mins(...x), 0) + (withPq ? pqMin : 0) + news + (test ? TEST_MINUTES : 0)
  const doneMin = isToday ? items.filter((x) => isDone(x, computed)).reduce((n, x) => n + mins(...x), 0) + (withPq && pq.done ? pqMin : 0) + (read ? news : 0) + (test && tested ? TEST_MINUTES : 0) : 0
  const all = total > 0 && doneMin >= total
  const left = items.filter((x) => !isDone(x, computed))

  const tick = (item) => {
    const [id, round, kind] = item
    const quick = kind === 'q'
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
    say(round >= goal && !plan.days.slice(1).some((d) => d.items.some(([x]) => x === id)) ? `${label(id)}: ${goal === 1 ? 'its revision is' : `all ${goal} revisions are`} done` : `${label(id)}: done. It comes back for a shorter revision`, undo)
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
  const notToday = () => save({ ...auto, off: [...(auto.off || []), [now, now]], day: { ...today, items: today.items.filter((x) => isDone(x, computed)), missed: [] } }, 'Today is a day off. The rest has moved ahead')
  // many short revisions are easier subject by subject
  const revising = items.filter(([, r]) => r > 0)
  const groups = revising.length > 5 ? [...new Set(revising.map(([id]) => subjectOf(id)))].map((s) => [s, revising.filter(([id]) => subjectOf(id) === s)]).sort((x, y) => y[1].length - x[1].length) : []
  const single = (groups.length ? items.filter(([, r]) => !r) : [...items]).sort((x, y) => (x[2] === 'q') - (y[2] === 'q') || y[1] - x[1])
  const less = () => save(shorter(auto, computed), 'A shorter day. The rest has moved ahead')
  const row = (item, grouped) => {
    const [id, round, kind] = item
    const quick = kind === 'q'
    const done = isToday && isDone(item, computed)
    const node = NODES.get(id)
    const rec = recallFor(id)[0]
    return (
      <li key={`${id}${round}`} className={done ? 'is-done' : ''}>
        {isToday ? <button type="button" className={`pw-tick ${tone(round, kind)}`} aria-pressed={done} onClick={() => tick(item)} aria-label={`${done ? 'Done' : 'Mark as done'}: ${node.label}`} /> : <i className={`pw-dot ${tone(round, kind)}`} aria-hidden />}
        <div>
          <button type="button" className="pw-name" onClick={() => actions.openNode(id)}>{node.label}{priorityOf(id, leaf.get(id)?.record) === 'must' && <span className="pw-must" title="Must do"> ★</span>}</button>
          <p>{round > 0 && kind !== 'l' && `${kindOf(round, kind)} · `}{mins(...item)} min{grouped !== true && ` · ${label(subjectOf(id))}`}
            {isToday && node.q.length > 0 && <> · <Link to={pyqLink(id)}>{few(node.q.length, 'PYQ')}</Link></>}
            {isToday && rec && <> · <Link to={recallLink(rec)}>Recall</Link></>}</p>
        </div>
        {!done && (isToday || i < 14) && (
          <label className="pw-move" title="Move or leave out"><span aria-hidden>⋯</span><select value="" aria-label={`Move ${node.label} to another day`} onChange={(e) => move(id, e.target.value)}>
            <option value="" disabled>Move</option>
            {Array.from({ length: 7 }, (_, k) => addDays(now, k)).filter((d) => d !== shown.d && hoursOn(auto, d) > 0).map((d) => <option key={d} value={d}>{d === now ? 'Today' : d === addDays(now, 1) ? 'Tomorrow' : day(d, { weekday: 'long' })}</option>)}
            <option value="skip">Leave out</option>
          </select></label>
        )}
      </li>
    )
  }
  // the list in parts, each with its own name and time
  const part = (name, rows, time) => rows.length > 0 && [<li key={name} className="pw-part"><h3>{name}</h3><span>{clock(time)}</span></li>, ...rows]
  const sum = (list) => list.reduce((n, x) => n + mins(...x), 0)
  const looks = revising.length > 0 && revising.every((x) => x[2] === 'l')
  const reads = single.filter(([, r, q]) => !r && !q); const quicks = single.filter((x) => x[2] === 'q'); const revs = single.filter(([, r]) => r > 0)
  const ahead = plan.days.slice(1)
  const nextTest = ahead.find((d) => d.test)
  const coming = [nextTest && [nextTest.d, `Full test: ${testPaper(auto, nextTest.d)}`], plan.last && plan.last.from > now && [plan.last.from, 'Your last week begins'], [EXAM_DATE, 'Prelims']].filter(Boolean)
  const landed = (today.missed || []).filter((id) => NODES.has(id))
  const until = landed.length ? landed.map((id) => plan.days.find((x) => x.items.some(([k]) => k === id))?.d).filter(Boolean).sort().at(-1) : null

  return (
    <section className="pw">
      <div className="pw-main">
        <Strip plan={plan} auto={auto} computed={computed} at={i} onAt={setAt} />
        <div className="pw-daybar">
          <h2>{isToday ? 'Today' : i === 1 ? 'Tomorrow' : day(shown.d, { weekday: 'long' })}<small>{day(shown.d, { day: 'numeric', month: 'long' })}</small></h2>
          {!isToday && <button type="button" className="pw-link" onClick={() => setAt(0)}>Back to today</button>}
          <button type="button" disabled={i === 0} onClick={() => setAt(i - 1)} aria-label="Day before">‹</button>
          <button type="button" disabled={i >= plan.days.length - 1} onClick={() => setAt(i + 1)} aria-label="Next day">›</button>
        </div>

        {isToday && landed.length > 0 && !gone && (
          <p className="pw-note">{today.away > 1 ? `Welcome back. ` : ''}{few(landed.length, 'unfinished topic')} {landed.length === 1 ? 'has' : 'have'} found a new day{until && until !== now ? `, by ${day(until, { weekday: 'long', day: 'numeric', month: 'short' })}` : ''}. Nothing is lost.
            <button type="button" className="pw-link" onClick={() => setGone(true)}>OK</button></p>
        )}

        {total > 0 && <p className="pw-sum">{all ? 'All done for today.' : isToday && doneMin ? `${clock(total - doneMin)} left` : `About ${clock(total)}`}{isToday && <i aria-hidden><i style={{ width: `${total ? (doneMin / total) * 100 : 0}%` }} /></i>}</p>}

        {shown.light && !test && <p className="pw-quiet">A light day: {isToday && landed.length > 0 ? 'time for what you missed this week.' : 'half the work, with room for what you miss in the week.'}</p>}
        {inLastWeek(shown.d) && hoursOn(auto, shown.d) > 0 && <p className="pw-quiet">{lastAdvice(auto, shown.d, test)}</p>}

        <ul className="pw-list">
          {test && (
            <li className={isToday && tested ? 'is-done' : ''}>
              {isToday ? <button type="button" className="pw-tick q" aria-pressed={tested} aria-label={`${tested ? 'Done' : 'Mark as done'}: full test`} onClick={() => setAuto({ ...auto, tests: tested ? auto.tests.filter((d) => d !== now) : [...(auto.tests || []), now] })} /> : <i className="pw-dot" aria-hidden />}
              <div><Link className="pw-name" to={testPaper(auto, shown.d) === 'CSAT' ? '/prelims/pyq?paper=csat' : '/prelims/pyq/test'}>Full test: {testPaper(auto, shown.d)}</Link>
                <p>2 h, in one sitting, like the real exam. Then go through every wrong answer.</p></div>
            </li>
          )}
          {news > 0 && (
            <li className={isToday && read ? 'is-done' : ''}>
              {isToday ? <button type="button" className="pw-tick q" aria-pressed={read} aria-label={`${read ? 'Done' : 'Mark as done'}: newspaper`} onClick={() => setAuto({ ...auto, nw: read ? null : now })} /> : <i className="pw-dot" aria-hidden />}
              <div><span className="pw-name">Newspaper</span><p>{news} min</p></div>
            </li>
          )}
          {part(looks ? 'Last look' : 'Revise', groups.length ? groups.map(([s, list]) => <Group key={s} name={label(s)} list={list} left={isToday ? list.filter((x) => !isDone(x, computed)).length : list.length} minutes={sum(list)} isToday={isToday}>{list.map((x) => row(x, true))}</Group>) : revs.map(row), sum(revising))}
          {part('Read', reads.map(row), sum(reads))}
          {part('Quick looks', quicks.map(row), sum(quicks))}
          {withPq && part('Practise', [
            <li key="pq" className={pq.done ? 'is-done' : ''}>
              <button type="button" className="pw-tick q" aria-pressed={pq.done} aria-label={`${pq.done ? 'Done' : 'Mark as done'}: questions`}
                onClick={() => { const { [pq.id]: _, ...rest } = auto.pq || {}; setAuto({ ...auto, pq: pq.done ? rest : { ...rest, [pq.id]: now } }) }} />
              <div>{inLastWeek(now) ? <Link className="pw-name" to="/prelims/revise">Questions you got wrong</Link> : <Link className="pw-name" to={pyqLink(pq.id)}>PYQs: {label(pq.id)}</Link>}
                <p>{pqMin} min{!inLastWeek(now) && leaf.get(pq.id).weak ? ` · you have ${Math.round(leaf.get(pq.id).acc.rate * 100)}% here` : ''}</p></div>
            </li>], pqMin)}
        </ul>
        {!items.length && !test && <p className="pw-quiet">{hoursOn(auto, shown.d) === 0 ? 'A day off.' : 'Nothing left here. Add a topic, or practise your weak ones.'}</p>}

        {isToday && <div className="pw-acts">
          <button type="button" onClick={more}>{all ? 'I want more' : '+ One more topic'}</button>
          {left.reduce((n, x) => n + mins(...x), 0) > 60 && <button type="button" onClick={less}>Less time today</button>}
          {left.length > 0 && <button type="button" onClick={notToday}>I can’t study today</button>}
        </div>}
        {isToday && picker}
      </div>

      <aside className="pw-side" aria-label="Your plan in short">
        <div>
          <h3>Syllabus read</h3>
          <p className="pw-side__big"><b>{syllabus.started}</b> of {syllabus.total} topics</p>
          <span className="pw-meter" aria-hidden><i style={{ width: `${(syllabus.started / syllabus.total) * 100}%` }} /></span>
        </div>
        <div>
          <h3>Coming up</h3>
          <ul>{coming.map(([d, text]) => <li key={text}><span>{day(d)}</span>{text}</li>)}</ul>
        </div>
        <CheckMarks />
        <div className="pw-side__acts">
          <button type="button" className="pw-add" onClick={onFull}>See every day</button>
          <button type="button" className="pw-add" onClick={onChange}>Change my plan</button>
          <p>Not working out? Change it on any day. Nothing you have finished is lost.</p>
        </div>
      </aside>
    </section>
  )
}
