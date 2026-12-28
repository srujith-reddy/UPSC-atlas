import { useCallback, useEffect, useState } from 'react'
import { useAccount } from '../AccountContext.jsx'
import { supabase } from '../supabase.js'
import { PARTS } from '../review.js'
import { SECTIONS, markOwner } from '../visitor.js'
import './admin.css'

// The owner's numbers. Everything comes from admin_report (supabase/admin.sql), which answers only accounts in the admins table.
const num = (n) => Number(n || 0).toLocaleString('en-IN')
const hours = (s) => { const h = Number(s || 0) / 3600; return h >= 10 ? num(Math.round(h)) : h.toFixed(1).replace(/\.0$/, '') }
const date = (d, more) => new Date(String(d).length === 10 ? `${d}T00:00:00+05:30` : d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata', ...more })
const SECTION = Object.fromEntries(SECTIONS.map(([, id, name]) => [id, name]))
const RATED = Object.fromEntries(PARTS.flatMap(([, list]) => list))
const MEASURES = [['visitors', 'Visitors', num, 'visitors'], ['accounts', 'New accounts', num, 'new accounts'], ['learners', 'Learners', num, 'signed-in people who studied'], ['seconds', 'Hours studied', hours, 'hours studied'], ['questions', 'Questions answered', num, 'questions answered']]
const TABS = [['numbers', 'Numbers'], ['sections', 'Sections'], ['reviews', 'Reviews'], ['messages', 'Messages'], ['learners', 'Learners']]

function Change({ now, before, days }) {
  if (!Number(before)) return <small>&nbsp;</small>
  const p = Math.round((now - before) / before * 100)
  return <small className={p > 0 ? 'is-up' : p < 0 ? 'is-down' : ''}>{p > 0 ? `▲ ${num(p)}%` : p < 0 ? `▼ ${num(-p)}%` : 'Same'} <span>vs {days} days before</span></small>
}

function Days({ rows, id, show, words }) {
  const [on, setOn] = useState(null)
  const top = Math.max(...rows.map((r) => Number(r[id])), 1), at = on === null ? null : rows[on]
  return (
    <figure className="ad-chart">
      <figcaption>{at ? <><b>{show(at[id])}</b> {words}, {date(at.day, { weekday: 'short' })}</> : <>Each day. The highest is <b>{show(Math.max(...rows.map((r) => Number(r[id]))))}</b></>}</figcaption>
      <div className="ad-bars" onPointerLeave={() => setOn(null)}>
        {rows.map((r, i) => <button key={r.day} type="button" tabIndex={-1} className={on === i ? 'is-on' : ''} onPointerEnter={() => setOn(i)} onClick={() => setOn(i)} aria-label={`${date(r.day)}: ${show(r[id])}`}><i style={{ height: `${Number(r[id]) / top * 100}%` }} /></button>)}
      </div>
      <p className="ad-ends"><span>{date(rows[0].day)}</span><span>{date(rows.at(-1).day)}</span></p>
      <details><summary>Show as a table</summary><div className="ad-scroll"><table><thead><tr><th>Day</th>{MEASURES.map(([k, t]) => <th key={k}>{t}</th>)}</tr></thead><tbody>{[...rows].reverse().map((r) => <tr key={r.day}><th>{date(r.day)}</th>{MEASURES.map(([k, , f]) => <td key={k}>{f(r[k])}</td>)}</tr>)}</tbody></table></div></details>
    </figure>
  )
}

/** Names with a bar and a number, the largest first. */
function Ranked({ rows, max, empty }) {
  if (!rows.length) return <p className="ad-none">{empty}</p>
  const top = max || Math.max(...rows.map((r) => r.value), 1)
  return <ol className="ad-ranked">{rows.map((r) => <li key={r.name}><span>{r.name}</span><i><b style={{ width: `${r.value / top * 100}%` }} /></i><em>{r.text}</em></li>)}</ol>
}
const Card = ({ title, note, children }) => <section className="ad-card"><h2>{title}</h2>{note && <p className="ad-note">{note}</p>}{children}</section>

function Report({ r, days }) {
  const [tab, setTab] = useState('numbers'), [pick, setPick] = useState('visitors')
  const m = MEASURES.find(([k]) => k === pick)
  const count = { reviews: r.reviews, messages: r.messages.length }
  return <>
    <nav className="ad-tabs" role="tablist" aria-label="Parts of the page">{TABS.map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{t}{count[k] > 0 && <small>{num(count[k])}</small>}</button>)}</nav>
    {tab === 'numbers' && <>
      <div className="ad-tiles">{MEASURES.map(([k, t, f]) => <button key={k} type="button" aria-pressed={pick === k} onClick={() => setPick(k)}><span>{t}</span><strong>{f(r.totals[k])}</strong><Change now={Number(r.totals[k])} before={Number(r.prior[k])} days={days} /></button>)}</div>
      <section className="ad-card"><h2>{m[1]}</h2><Days rows={r.days} id={m[0]} show={m[2]} words={m[3]} /></section>
      <div className="ad-two">
        <Card title="Buy me a coffee" note="All time. A click is not a payment.">
          <p className="ad-big"><strong>{num(r.coffee.people)}</strong> people opened the link, <strong>{num(r.coffee.clicks)}</strong> clicks</p>
          {r.coffee.places.length > 0 && <Ranked rows={r.coffee.places.map((p) => ({ name: p.id[0].toUpperCase() + p.id.slice(1), value: p.people, text: num(p.people) }))} />}
        </Card>
        <Card title="In all">
          <p className="ad-big"><strong>{num(r.all_accounts)}</strong> accounts</p>
          <p className="ad-big"><strong>{r.totals.visitors ? Math.round(r.phones / r.totals.visitors * 100) : 0}%</strong> of visitors are on a phone</p>
          <p className="ad-note">{r.counting_since ? `Visitors are counted since ${date(r.counting_since, { year: 'numeric' })}. ` : 'No visitor has been counted yet. '}Countries and links that brought people are in <a href="https://vercel.com/dashboard" target="_blank" rel="noreferrer">Vercel Analytics</a>.</p>
        </Card>
      </div>
    </>}
    {tab === 'sections' && <div className="ad-two">
      <Card title="Sections people open" note={`Visitors in the last ${days} days, signed in or not.`}><Ranked rows={r.sections.map((s) => ({ name: SECTION[s.id] || s.id, value: s.people, text: num(s.people) }))} empty="No visits counted yet." /></Card>
      <Card title="What signed-in people do" note="People, and how much they did."><Ranked rows={r.tools.filter((t) => t.people > 0).sort((a, b) => b.people - a.people).map((t) => ({ name: t.id, value: t.people, text: `${num(t.people)} · ${num(t.times)} ${t.unit}` }))} empty="Nothing in these days." /></Card>
    </div>}
    {tab === 'reviews' && <>
      <div className="ad-two">
        <Card title="Stars for each section" note={`${num(r.reviews)} reviews, all time.`}><Ranked max={5} rows={r.stars.map((s) => ({ name: RATED[s.id] || s.id, value: Number(s.stars), text: `${Number(s.stars).toFixed(1)} ★ · ${num(s.votes)}` }))} empty="No ratings yet." /></Card>
        <Card title="Liked the most" note="Votes, all time."><Ranked rows={r.liked.map((s) => ({ name: RATED[s.id] || s.id, value: s.votes, text: num(s.votes) }))} empty="No votes yet." /></Card>
      </div>
      <Card title="In their words"><ul className="ad-words">{r.words.map((w) => <li key={w.at}><small>{date(w.at)}</small>{w.weak && <p><b>Feels bad:</b> {w.weak}</p>}{w.suggestion && <p><b>Suggests:</b> {w.suggestion}</p>}</li>)}</ul>{!r.words.length && <p className="ad-none">Nobody has written anything yet.</p>}</Card>
    </>}
    {tab === 'messages' && <Card title="Messages" note="The latest 100, newest first."><ul className="ad-words">{r.messages.map((w) => <li key={w.at + w.message}><small>{date(w.at)} · {w.name || 'No name'}{w.email && ` · ${w.email}`}{w.page && ` · ${w.page}`}</small><p>{w.message}</p></li>)}</ul>{!r.messages.length && <p className="ad-none">No messages yet.</p>}</Card>}
    {tab === 'learners' && <Card title="Most active learners" note={`Signed-in people in the last ${days} days, by time studied. The top 50.`}>
      {r.people.length ? <div className="ad-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Last active</th><th>Hours</th><th>Questions</th></tr></thead><tbody>{r.people.map((p) => <tr key={p.email}><th>{p.name || 'No name'}</th><td>{p.email}</td><td>{date(p.joined)}</td><td>{date(p.last)}</td><td>{hours(p.seconds)}</td><td>{num(p.questions)}</td></tr>)}</tbody></table></div> : <p className="ad-none">Nobody in these days.</p>}
    </Card>}
  </>
}

export default function AdminPage() {
  const { user, loading } = useAccount()
  const [days, setDays] = useState(30), [report, setReport] = useState(null), [problem, setProblem] = useState(''), [busy, setBusy] = useState(false)
  useEffect(() => {
    document.title = 'UPSCAtlas numbers'
    const tag = document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex, nofollow' }))
    return () => tag.remove()
  }, [])
  const uid = user?.id
  const load = useCallback(async () => {
    if (!uid) return
    setBusy(true); setProblem('')
    const { data, error } = await supabase.rpc('admin_report', { p_days: days })
    setBusy(false)
    if (error) { setReport(null); setProblem(/NOT_ADMIN/.test(error.message) ? 'private' : error.code === 'PGRST202' ? 'setup' : error.message) } else { markOwner(); setReport({ ...data, for: days }) }
  }, [uid, days])
  useEffect(() => { load() }, [load])

  return (
    <div className="ad">
      <header>
        <h1>UPSCAtlas numbers</h1>
        {report && <div className="ad-range" role="group" aria-label="Period">{[7, 30, 90].map((d) => <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>{d} days</button>)}<button type="button" onClick={load} disabled={busy}>{busy ? 'Loading…' : 'Refresh'}</button></div>}
        <a href="/">Open the site</a>
      </header>
      <main>
        {loading || (busy && !report) ? <p className="ad-none" role="status">Loading…</p>
          : !user ? <div className="ad-gate"><p>This page is private. Sign in first, then come back to it.</p><a className="ad-go" href="/account">Sign in</a></div>
          : problem === 'private' ? <div className="ad-gate"><p>This page is private, and this account cannot open it.</p><a className="ad-go" href="/">Open UPSCAtlas</a></div>
          : problem ? <div className="ad-gate"><p>{problem === 'setup' ? 'The database is not set up for this page yet. Run supabase/admin.sql in the Supabase SQL Editor.' : `The database answered: ${problem}`}</p><button type="button" className="ad-go" onClick={load}>Try again</button></div>
          : report && <div className={busy ? 'is-busy' : ''}><Report r={report} days={report.for} /></div>}
      </main>
    </div>
  )
}
