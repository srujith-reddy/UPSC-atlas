import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { localDay } from '../studyTime.js'
import './activity.css'

// The activity calendar (a heatmap of the last weeks, like LeetCode's), the consistency meter and time studied.
// `days` maps 'YYYY-MM-DD' → { actions, seconds }. A day counts as active with any activity or 5+ minutes of study.

export const isActive = (d) => Boolean(d) && (d.actions > 0 || d.seconds >= 300)
const score = (d) => (d ? d.actions + Math.floor(d.seconds / 300) : 0)
const level = (s) => (s <= 0 ? 0 : s < 5 ? 1 : s < 15 ? 2 : s < 35 ? 3 : 4)
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function toDays(rows) {
  const out = {}
  for (const r of rows || []) out[String(r.day).slice(0, 10)] = { actions: Number(r.actions) || 0, seconds: Number(r.seconds) || 0 }
  return out
}

const back = (n) => localDay(new Date(Date.now() - n * 86400e3))

// streaks, consistency and time over the calendar
export function summarise(days, span = 365) {
  const today = localDay()
  let current = 0
  // today still counts if it is not over yet: a streak stays alive until a whole day is missed
  for (let i = isActive(days[today]) ? 0 : 1; i < span; i++) { if (isActive(days[back(i)])) current++; else break }
  let longest = 0, run = 0, activeDays = 0, total = 0, actions = 0
  for (let i = span - 1; i >= 0; i--) {
    const d = days[back(i)]
    if (isActive(d)) { run++; activeDays++; longest = Math.max(longest, run) } else run = 0
    if (d) { total += d.seconds; actions += d.actions }
  }
  let last30 = 0, week = 0
  for (let i = 0; i < 30; i++) { if (isActive(days[back(i)])) last30++; if (i < 7) week += days[back(i)]?.seconds || 0 }
  return { current, longest, activeDays, total, actions, week, today: days[today]?.seconds || 0, consistency: Math.round((last30 / 30) * 100), last30 }
}

export function fmtTime(s) {
  const m = Math.round((Number(s) || 0) / 60)
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60), r = m % 60
  return r ? `${h} h ${r} min` : `${h} h`
}

export function consistencyLabel(p) {
  return p >= 80 ? 'Excellent' : p >= 60 ? 'Good' : p >= 35 ? 'Building' : p > 0 ? 'Patchy' : 'Not started'
}

// grid of weeks × days, Sunday on top, newest week on the right
export function Heatmap({ days, weeks = 53, cell = 11, gap = 3, labels = true }) {
  const [tip, setTip] = useState(null)
  const box = useRef(null)
  // on narrow screens the newest weeks (right end) show first
  useEffect(() => { if (box.current) box.current.scrollLeft = box.current.scrollWidth }, [weeks])
  // the tip is drawn on the page body (the grid scrolls sideways and would clip it), so close it when anything scrolls
  useEffect(() => {
    if (!tip) return
    const close = () => setTip(null)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => { window.removeEventListener('scroll', close, true); window.removeEventListener('resize', close) }
  }, [tip])
  const show = (c) => (e) => setTip({ c, at: e.currentTarget.getBoundingClientRect() })
  const grid = useMemo(() => {
    const end = new Date()
    const start = new Date(end); start.setDate(end.getDate() - end.getDay() - (weeks - 1) * 7)
    const cols = []
    for (let w = 0; w < weeks; w++) {
      const col = []
      for (let r = 0; r < 7; r++) {
        const dt = new Date(start); dt.setDate(start.getDate() + w * 7 + r)
        col.push(dt > end ? null : { key: localDay(dt), dt })
      }
      cols.push(col)
    }
    return cols
  }, [weeks])
  const step = cell + gap
  const top = labels ? 16 : 0, left = labels ? 26 : 0
  const width = left + weeks * step, height = top + 7 * step
  let lastMonth = -1
  return (
    <div className="hm" ref={box} onMouseLeave={() => setTip(null)}>
      <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label={`Activity over the last ${weeks} weeks`}>
        {labels && grid.map((col, w) => {
          const first = col.find(Boolean)
          if (!first || first.dt.getMonth() === lastMonth || first.dt.getDate() > 7) return null
          lastMonth = first.dt.getMonth()
          return <text key={`m${w}`} x={left + w * step} y={10} className="hm__label">{MONTHS[lastMonth]}</text>
        })}
        {labels && [1, 3, 5].map((r) => <text key={`d${r}`} x={0} y={top + r * step + cell - 2} className="hm__label">{['', 'Mon', '', 'Wed', '', 'Fri'][r]}</text>)}
        {grid.map((col, w) => col.map((c, r) => c && (
          <rect key={c.key} x={left + w * step} y={top + r * step} width={cell} height={cell} rx={2.5}
            className={`hm__c hm__c--${level(score(days[c.key]))}${c.key === localDay() ? ' is-today' : ''}`}
            onMouseEnter={show(c)} onClick={show(c)} />
        )))}
      </svg>
      {tip && createPortal(<Tip tip={tip} day={days[tip.c.key]} />, document.body)}
    </div>
  )
}

const TIP_W = 170
function Tip({ tip, day }) {
  const date = tip.c.dt.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  const what = !day ? 'No activity' : [day.actions ? `${day.actions} ${day.actions === 1 ? 'activity' : 'activities'}` : '', day.seconds >= 60 ? `${fmtTime(day.seconds)} studied` : ''].filter(Boolean).join(' · ') || 'No activity'
  const { left, top, bottom, width } = tip.at
  const x = Math.min(Math.max(left + width / 2 - TIP_W / 2, 6), window.innerWidth - TIP_W - 6)
  // opens above the cell when there is room under the top bar, otherwise below it
  const above = top > 120
  return <div className="hm__tip" style={above
    ? { left: x, top: top - 6, transform: 'translateY(-100%)' }
    : { left: x, top: bottom + 6 }}><strong>{what}</strong><span>{date}</span></div>
}

export function Legend() {
  return <span className="hm__legend">Less {[0, 1, 2, 3, 4].map((l) => <i key={l} className={`hm__c--${l}`} />)} More</span>
}

// ring gauge: share of the last 30 days with study
export function ConsistencyMeter({ value, size = 96, label = true }) {
  const r = (size - 10) / 2, c = 2 * Math.PI * r
  const tone = value >= 80 ? 'great' : value >= 60 ? 'good' : value >= 35 ? 'mid' : 'low'
  return (
    <div className={`cm cm--${tone}`} style={{ width: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} className="cm__track" />
        <circle cx={size / 2} cy={size / 2} r={r} className="cm__bar" strokeDasharray={`${(value / 100) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <span className="cm__value" style={{ fontSize: size * 0.24 }}>{value}%</span>
      {label && <span className="cm__label">{consistencyLabel(value)}</span>}
    </div>
  )
}

// the full panel for one person
export function ActivityPanel({ days, extraToday = 0, error }) {
  const all = useMemo(() => {
    if (!extraToday) return days
    const t = localDay()
    return { ...days, [t]: { actions: days[t]?.actions || 0, seconds: (days[t]?.seconds || 0) + extraToday } }
  }, [days, extraToday])
  const s = summarise(all)
  return (
    <section className="dash__panel act">
      <div className="dash__panelhead">
        <h2>Consistency</h2>
        <Legend />
      </div>
      {error && <p className="dash__empty">{error}</p>}
      <div className="act__top">
        <ConsistencyMeter value={s.consistency} />
        <dl className="act__stats">
          <div><dt>Current streak</dt><dd>{s.current ? `🔥 ${s.current}` : 0} <small>{s.current === 1 ? 'day' : 'days'}</small></dd></div>
          <div><dt>Longest streak</dt><dd>{s.longest} <small>days</small></dd></div>
          <div><dt>Active days</dt><dd>{s.activeDays} <small>this year · {s.last30} of the last 30</small></dd></div>
          <div><dt>Studied today</dt><dd>{fmtTime(s.today)}</dd></div>
          <div><dt>This week</dt><dd>{fmtTime(s.week)}</dd></div>
          <div><dt>This year</dt><dd>{fmtTime(s.total)}</dd></div>
        </dl>
      </div>
      <div className="act__map"><Heatmap days={all} /></div>
      <details className="dash__how">
        <summary>How is this counted?</summary>
        <ul>
          <li><strong>Active day:</strong> you answer a PYQ, finish a test or Practice round, view Active Recall, update a planner topic, or study for 5 minutes.</li>
          <li><strong>Study time:</strong> reading time on study pages, after the first 10 seconds. Scrolling, moving between pages, and the home, account and group pages don’t count; it pauses after 2 idle minutes.</li>
          <li><strong>Consistency:</strong> the share of the last 30 days you were active.</li>
        </ul>
      </details>
    </section>
  )
}
