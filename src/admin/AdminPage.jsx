import { useCallback, useEffect, useState } from 'react'
import { useAccount } from '../AccountContext.jsx'
import { supabase } from '../supabase.js'
import { PARTS } from '../review.js'
import { SECTIONS, markOwner } from '../visitor.js'
import { joinLiveVisitors, useLiveVisitors } from '../liveVisitors.js'
import './admin.css'

// The owner's numbers. Everything comes from admin_report (supabase/admin.sql), which answers only accounts in the admins table.
const num = (n) => Number(n || 0).toLocaleString('en-IN')
const minutes = (s) => (Number(s) > 0 && s < 60 ? '<1' : num(Math.round(Number(s || 0) / 60)))
const percent = (a, b) => (Number(b) ? `${Math.round(a / b * 100)}%` : '–')
const date = (d, more) => new Date(String(d).length === 10 ? `${d}T00:00:00+05:30` : d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata', ...more })
const SECTION = Object.fromEntries(SECTIONS.map(([, id, name]) => [id, name]))
const RATED = Object.fromEntries(PARTS.flatMap(([, list]) => list))
const DEVICES = { mobile: 'Mobile', tablet: 'Tablet', laptop: 'Laptop or computer', unknown: 'Not known' }
const EXAMS = { cse: 'UPSC CSE (GS)', csat: 'UPSC CSE (CSAT)', cds: 'CDS', capf: 'CAPF', nda: 'NDA', cisf: 'CISF', geoscientist: 'Geo-Scientist', cso: 'CSO', cbi: 'CBI (DSP)', uppsc: 'UPPCS', 'up-ro': 'UP RO/ARO', 'up-lower': 'UP Lower Subordinate' }
const examName = (id) => EXAMS[Object.keys(EXAMS).find((k) => (id || '').startsWith(k))] || id || 'Other'
const STATES = { AN: 'Andaman and Nicobar', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh', AS: 'Assam', BR: 'Bihar', CG: 'Chhattisgarh', CT: 'Chhattisgarh', CH: 'Chandigarh', DH: 'Dadra, Nagar Haveli, Daman and Diu', DN: 'Dadra, Nagar Haveli, Daman and Diu', DD: 'Dadra, Nagar Haveli, Daman and Diu', DL: 'Delhi', GA: 'Goa', GJ: 'Gujarat', HP: 'Himachal Pradesh', HR: 'Haryana', JH: 'Jharkhand', JK: 'Jammu and Kashmir', KA: 'Karnataka', KL: 'Kerala', LA: 'Ladakh', LD: 'Lakshadweep', MH: 'Maharashtra', ML: 'Meghalaya', MN: 'Manipur', MP: 'Madhya Pradesh', MZ: 'Mizoram', NL: 'Nagaland', OD: 'Odisha', OR: 'Odisha', PB: 'Punjab', PY: 'Puducherry', RJ: 'Rajasthan', SK: 'Sikkim', TG: 'Telangana', TS: 'Telangana', TN: 'Tamil Nadu', TR: 'Tripura', UK: 'Uttarakhand', UT: 'Uttarakhand', UP: 'Uttar Pradesh', WB: 'West Bengal' }
const countries = new Intl.DisplayNames(['en'], { type: 'region' })
function regionName(id) {
  if (!id || id === 'unknown') return 'Not known'
  const [country, state] = id.split('-')
  if (country === 'IN') return STATES[state] || 'India'
  try { return countries.of(country) } catch { return country }
}
const words = (s) => s.replace(/[-_]+/g, ' ').replace(/^./, (c) => c.toUpperCase())
function pageName(path) {
  if (path === '/') return 'Home'
  const recall = path.match(/^\/prelims\/active-recall\/([^/]+)\/([^/]+)/)
  if (recall) return `${words(recall[1])}, ${words(recall[2]).toLowerCase()}`
  const title = (window.__pageTitleFor?.(path) || '').replace(/ · UPSCAtlas$/, '').replace(/,? (in 3D )?for UPSC( Prelims)?$/, '')
  return title && title !== 'UPSCAtlas' ? title : words(path.split('/').at(-1) || 'Home')
}
const chapterName = (id) => { const [s, c] = id.split('/'); return `${words(s)}${c ? `, ${words(c).toLowerCase()}` : ''}` }
const gameName = (id) => { const [kind, name] = id.split(':'); return kind === 'daily' ? 'Daily 10' : kind === 'map' ? `Map: ${words(name)}` : kind === 'polity' ? `Polity: ${words(name)}` : kind === 'box' ? `Which box? ${words(name)}` : words(kind) }

const MAIN = [['visitors', 'Visitors', num, 'visitors', 'Everyone who opened the site, signed in or not. One browser is one visitor.'], ['accounts', 'New accounts', num, 'new accounts', 'People who signed up.'], ['learners', 'Learners', num, 'learners', 'Signed-in people who answered a question or spent time studying. Guests are not in this number.'], ['seconds', 'Minutes studied', minutes, 'minutes studied', 'Study time of signed-in people. Time of guests is under People, Guests.']]
const ASKED = [['pyq', 'PYQs in practice', num, 'PYQs answered'], ['test', 'In timed tests', num, 'test questions answered'], ['daily', 'Daily 10', num, 'Daily 10 questions'], ['game', 'Practice games', num, 'game questions'], ['recall', 'Active Recall', num, 'recall cards opened']]
const TABS = [['live', 'Live'], ['numbers', 'Numbers'], ['sections', 'Sections'], ['questions', 'Questions'], ['people', 'People'], ['reviews', 'Reviews'], ['messages', 'Messages']]

function Change({ now, before, days }) {
  if (!Number(before)) return <small>&nbsp;</small>
  const p = Math.round((now - before) / before * 100)
  return <small className={p > 0 ? 'is-up' : p < 0 ? 'is-down' : ''}>{p > 0 ? `▲ ${num(p)}%` : p < 0 ? `▼ ${num(-p)}%` : 'Same'} <span>vs {days} days before</span></small>
}

function Days({ rows, measures, id }) {
  const [on, setOn] = useState(null)
  const [, , show, unit] = measures.find(([m]) => m === id)
  const top = Math.max(...rows.map((r) => Number(r[id])), 1), at = on === null ? null : rows[on]
  return (
    <figure className="ad-chart">
      <figcaption>{at ? <><b>{show(at[id])}</b> {unit}, {date(at.day, { weekday: 'short' })}</> : <>Each day. The highest is <b>{show(Math.max(...rows.map((r) => Number(r[id]))))}</b></>}</figcaption>
      <div className="ad-bars" onPointerLeave={() => setOn(null)}>
        {rows.map((r, i) => <button key={r.day} type="button" tabIndex={-1} className={on === i ? 'is-on' : ''} onPointerEnter={() => setOn(i)} onClick={() => setOn(i)} aria-label={`${date(r.day)}: ${show(r[id])}`}><i style={{ height: `${Number(r[id]) / top * 100}%` }} /></button>)}
      </div>
      <p className="ad-ends"><span>{date(rows[0].day)}</span><span>{date(rows.at(-1).day)}</span></p>
      <details><summary>Show as a table</summary><div className="ad-scroll"><table><thead><tr><th>Day</th>{measures.map(([k, t]) => <th key={k}>{t}</th>)}</tr></thead><tbody>{[...rows].reverse().map((r) => <tr key={r.day}><th>{date(r.day)}</th>{measures.map(([k, , f]) => <td key={k}>{f(r[k])}</td>)}</tr>)}</tbody></table></div></details>
    </figure>
  )
}

/** Names with a bar and a number, the largest first. */
function Ranked({ rows, max, empty }) {
  if (!rows.length) return <p className="ad-none">{empty}</p>
  const top = max || Math.max(...rows.map((r) => r.value), 1)
  return <ol className="ad-ranked">{rows.map((r) => <li key={r.name}><span>{r.name}</span><i><b style={{ width: `${r.value / top * 100}%` }} /></i><em>{r.text}</em></li>)}</ol>
}
/** head: names of the columns; rows: [key, cell, cell, …] with the first cell as the row's name. */
function Table({ head, rows, empty }) {
  if (!rows.length) return <p className="ad-none">{empty}</p>
  return <div className="ad-scroll"><table><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map(([key, first, ...rest]) => <tr key={key}><th>{first}</th>{rest.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table></div>
}
const Person = ({ p }) => <>{p.name || (p.email ? 'No name' : `Guest ${String(p.id).slice(0, 4)}`)}{p.email && <small>{p.email}</small>}</>

/** Tiles that choose what the chart below them shows. */
function Measures({ measures, r, days }) {
  const [pick, setPick] = useState(measures[0][0])
  const chosen = measures.find(([k]) => k === pick)
  return <>
    <div className="ad-tiles" style={{ '--n': measures.length }}>{measures.map(([k, t, f]) => <button key={k} type="button" aria-pressed={pick === k} onClick={() => setPick(k)}><span>{t}</span><strong>{f(r.totals[k])}</strong><Change now={Number(r.totals[k])} before={Number(r.prior[k])} days={days} /></button>)}</div>
    <section className="ad-card"><h2>{chosen[1]}</h2><p>{chosen[4] || 'Signed-in people only. Answers of guests are under People, Guests.'}</p><Days rows={r.days} measures={measures} id={pick} /></section>
  </>
}
const Card = ({ title, note, children }) => <section className="ad-card"><h2>{title}</h2>{note && <p className="ad-note">{note}</p>}{children}</section>

// people on the site at this moment; asked again every 30 seconds while the tab is in view
function Live({ list: now }) {
  const open = useLiveVisitors()
  useEffect(() => { joinLiveVisitors(true) }, [])
  if (!now) return <p className="ad-none">Loading…</p>
  const count = (f) => Object.entries(now.reduce((a, p) => { const k = f(p); a[k] = (a[k] || 0) + 1; return a }, {})).sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, value: n, text: num(n) }))
  return <>
    <Card title={now.length === 1 ? '1 person is active now' : `${num(now.length)} people are active now`} note={`Using the site in the last few minutes, without you. ${open === null ? '' : `The site is open in ${num(open)} ${open === 1 ? 'browser' : 'browsers'}, the number on the Essentials page: it also counts tabs left open in the background, and you. `}The list renews itself every 30 seconds.`}>
      <Table head={['Who', 'Page', 'Region', 'Device', 'Here for']} empty="Nobody has the site open at this moment."
        rows={now.map((p) => [p.id, <Person p={p} />, pageName(p.page), regionName(p.region), DEVICES[p.device || 'unknown'], `${minutes(p.seconds)} min`])} />
    </Card>
    {now.length > 0 && <div className="ad-two"><Card title="Regions now"><Ranked rows={count((p) => regionName(p.region))} /></Card><Card title="Sections now"><Ranked rows={count((p) => SECTIONS.find(([re]) => re.test(p.page))?.[2] || 'Other')} /></Card></div>}
  </>
}

function Sections({ r, days }) {
  const [pick, setPick] = useState(null)
  const id = pick || r.sections[0]?.id, pages = r.pages.filter((p) => p.section === id), s = r.sections.find((x) => x.id === id)
  const top = Math.max(...r.sections.map((x) => x.people), 1)
  if (!r.sections.length) return <Card title="Sections"><p className="ad-none">No visits counted yet.</p></Card>
  return <div className="ad-two ad-micro">
    <Card title="Sections" note={`Visitors in the last ${days} days. Choose one to look inside.`}>
      <div className="ad-picks">{r.sections.map((x) => <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setPick(x.id)}><span>{SECTION[x.id] || x.id}</span><i><b style={{ width: `${x.people / top * 100}%` }} /></i><em>{num(x.people)}</em></button>)}</div>
    </Card>
    <Card title={SECTION[id] || id}>
      <dl className="ad-facts">{[['Visitors', num(s.people)], ['Minutes', minutes(s.seconds)], ['Minutes each', (s.seconds / 60 / s.people).toFixed(1)], ['Clicks', num(s.clicks)]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <Table head={['Page', 'Visitors', 'Minutes', 'Clicks']} rows={pages.map((p) => [p.page, pageName(p.page), num(p.people), minutes(p.seconds), num(p.clicks)])} empty="Pages, minutes and clicks are counted from now on." />
    </Card>
  </div>
}

function Questions({ r, days }) {
  const exams = Object.values(r.exams.reduce((a, x) => { const k = examName(x.exam); a[k] ??= { name: k, value: 0 }; a[k].value += Number(x.n); return a }, {})).sort((a, b) => b.value - a.value)
  return <>
    <Measures measures={ASKED} r={r} days={days} />
    <div className="ad-two">
      <Card title="PYQs in practice, by exam"><Ranked rows={exams.map((x) => ({ ...x, text: num(x.value) }))} empty="None in these days." /></Card>
      <Card title="PYQs in practice, by paper"><Table head={['Paper', 'People', 'Answers']} rows={r.exams.map((x) => [`${x.exam}${x.year}`, `${examName(x.exam)} ${x.year || ''}`, num(x.people), num(x.n)])} empty="None in these days." /></Card>
      <Card title="Timed tests"><Table head={['Paper', 'People', 'Tests', 'Answered', 'Right']} rows={r.papers.map((x) => [x.id, x.id === 'gs' ? 'GS' : 'CSAT', num(x.people), num(x.times), `${num(x.answered)} of ${num(x.n)}`, percent(x.correct, x.answered)])} empty="None in these days." /></Card>
      <Card title="Daily 10 and games"><Table head={['Game', 'People', 'Rounds', 'Questions', 'Right']} rows={r.games.map((x) => [x.id, gameName(x.id), num(x.people), num(x.times), num(x.answered), percent(x.correct, x.answered)])} empty="None in these days." /></Card>
    </div>
    <Card title="Active Recall, by chapter"><Table head={['Chapter', 'People', 'Cards opened']} rows={r.chapters.map((x) => [x.id, chapterName(x.id), num(x.people), num(x.n)])} empty="None in these days." /></Card>
  </>
}

function Clicks({ list, days }) {
  const [open, setOpen] = useState(null)
  return <Card title="Clicks by each person" note={`The last ${days} days, the top 200. Choose a person to see their sections.`}>
    {list.length ? <ul className="ad-people">{list.map((p) => <li key={p.id}>
      <button type="button" aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)}><span><Person p={p} /></span><em>{num(p.clicks)} clicks · {minutes(p.seconds)} min · {p.sections.length === 1 ? '1 section' : `${p.sections.length} sections`}</em></button>
      {open === p.id && <Table head={['Section', 'Clicks', 'Minutes']} rows={p.sections.map((s) => [s.id, SECTION[s.id] || s.id, num(s.clicks), minutes(s.seconds)])} />}
    </li>)}</ul> : <p className="ad-none">Clicks are counted from now on.</p>}
  </Card>
}

function Guests({ r, days }) {
  const { guest: g, member: m } = r.audience
  const each = (x, k) => (x.people ? (x[k] / (k === 'seconds' ? 60 : 1) / x.people).toFixed(1) : '–')
  const right = (list) => percent(list.reduce((a, x) => a + Number(x.correct), 0), list.reduce((a, x) => a + Number(x.answered), 0))
  const members = { test: right(r.papers), daily: right(r.games.filter((x) => x.id === 'daily')), game: right(r.games.filter((x) => x.id !== 'daily')) }
  const names = { pyq: 'PYQs in practice', test: 'Timed tests', daily: 'Daily 10', game: 'Practice games', recall: 'Active Recall cards' }
  return <>
    <Card title="Guests and signed-in people" note={`The last ${days} days. A guest is a visitor who has not signed in.`}>
      <Table head={['', 'Guests', 'Signed in']} rows={[
        ['p', 'People', num(g.people), num(m.people)], ['s', 'Minutes', minutes(g.seconds), minutes(m.seconds)], ['e', 'Minutes each', each(g, 'seconds'), each(m, 'seconds')],
        ['c', 'Clicks each', each(g, 'clicks'), each(m, 'clicks')], ['a', 'Came back on another day', percent(g.again, g.people), percent(m.again, m.people)]]} />
    </Card>
    <div className="ad-two ad-micro">
      <Card title="What guests answer" note="How many they get right, next to signed-in people.">
        <Table head={['Kind', 'Guests', 'Answers', 'Right', 'Signed in, right']} empty="Answers of guests are counted from now on."
          rows={r.guest_scores.map((x) => [x.id, names[x.id], num(x.people), num(x.answered), x.id === 'recall' ? '–' : percent(x.correct, x.answered), members[x.id] || '–'])} />
      </Card>
      <Card title="Where guests go"><Table head={['Section', 'Guests', 'Minutes', 'Clicks']} rows={r.guest_sections.map((x) => [x.id, SECTION[x.id] || x.id, num(x.people), minutes(x.seconds), num(x.clicks)])} empty="Counted from now on." /></Card>
    </div>
  </>
}

function People({ r, days }) {
  const [part, setPart] = useState('clicks')
  return <>
    <div className="ad-parts" role="group" aria-label="What to list">{[['clicks', 'Clicks'], ['guests', 'Guests'], ['study', 'Study'], ['notes', 'Notes']].map(([k, t]) => <button key={k} type="button" aria-pressed={part === k} onClick={() => setPart(k)}>{t}</button>)}</div>
    {part === 'clicks' && <Clicks list={r.clickers} days={days} />}
    {part === 'guests' && <Guests r={r} days={days} />}
    {part === 'study' && <Card title="What each learner did" note={`Signed-in people in the last ${days} days, by time studied. The top 100.`}>
      <Table head={['Learner', 'Minutes', 'PYQs', 'Test questions', 'Daily 10', 'Games', 'Recall cards', 'Last active', 'Joined']} empty="Nobody in these days."
        rows={r.people.map((p) => [p.email, <Person p={p} />, minutes(p.seconds), num(p.pyq), num(p.test), num(p.daily), num(p.game), num(p.recall), date(p.last), date(p.joined)])} />
    </Card>}
    {part === 'notes' && <Card title={`${num(r.writers.length)} people keep notes`} note="All time. What they wrote stays private and is not shown here.">
      <Table head={['Who', 'Pages', 'Last changed']} rows={r.writers.map((p) => [p.email, <Person p={p} />, num(p.pages), date(p.last, { year: 'numeric' })])} empty="Nobody has made a note yet." />
    </Card>}
  </>
}

function Report({ r, days, live }) {
  const [tab, setTab] = useState('live')
  const count = { live: live?.length, reviews: r.reviews, messages: r.messages.length }
  const share = (list, name) => list.map((d) => ({ name: name(d.id), value: d.people, text: `${num(d.people)} · ${percent(d.people, r.totals.visitors)}` }))
  return <>
    <nav className="ad-tabs" role="tablist" aria-label="Parts of the page">{TABS.map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{t}{count[k] > 0 && <small>{num(count[k])}</small>}</button>)}</nav>
    {tab === 'live' && <Live list={live} />}
    {tab === 'numbers' && <>
      <Measures measures={MAIN} r={r} days={days} />
      <div className="ad-two">
        <Card title="Devices" note={`Visitors in the last ${days} days.`}><Ranked rows={share(r.devices, (id) => DEVICES[id])} empty="No visits counted yet." /></Card>
        <Card title="Regions" note="Read from the internet connection, so a phone can show a neighbouring state."><Ranked rows={share(r.regions, regionName)} empty="No visits counted yet." /></Card>
      </div>
      <Card title="Buy me a coffee" note="All time. A click is not a payment.">
        <p className="ad-big"><strong>{num(r.coffee.people)}</strong> people opened the link, <strong>{num(r.coffee.clicks)}</strong> clicks</p>
        {r.coffee.places.length > 0 && <Ranked rows={r.coffee.places.map((p) => ({ name: words(p.id), value: p.people, text: num(p.people) }))} />}
      </Card>
      <p className="ad-note">{r.counting_since ? `Visitors are counted since ${date(r.counting_since, { year: 'numeric' })}. ` : 'No visitor has been counted yet. '}The links that brought people are in <a href="https://vercel.com/dashboard" target="_blank" rel="noreferrer">Vercel Analytics</a>.</p>
    </>}
    {tab === 'sections' && <Sections r={r} days={days} />}
    {tab === 'questions' && <Questions r={r} days={days} />}
    {tab === 'people' && <People r={r} days={days} />}
    {tab === 'reviews' && <>
      <div className="ad-two">
        <Card title="Stars for each section" note={`${num(r.reviews)} reviews, all time.`}><Ranked max={5} rows={r.stars.map((s) => ({ name: RATED[s.id] || s.id, value: Number(s.stars), text: `${Number(s.stars).toFixed(1)} ★ · ${num(s.votes)}` }))} empty="No ratings yet." /></Card>
        <Card title="Liked the most" note="Votes, all time."><Ranked rows={r.liked.map((s) => ({ name: RATED[s.id] || s.id, value: s.votes, text: num(s.votes) }))} empty="No votes yet." /></Card>
      </div>
      <Card title="In their words"><ul className="ad-words">{r.words.map((w) => <li key={w.at}><small>{date(w.at)}</small>{w.weak && <p><b>Feels bad:</b> {w.weak}</p>}{w.suggestion && <p><b>Suggests:</b> {w.suggestion}</p>}</li>)}</ul>{!r.words.length && <p className="ad-none">Nobody has written anything yet.</p>}</Card>
    </>}
    {tab === 'messages' && <Card title="Messages" note="The latest 100, newest first."><ul className="ad-words">{r.messages.map((w) => <li key={w.at + w.message}><small>{date(w.at)} · {w.name || 'No name'}{w.email && ` · ${w.email}`}{w.page && ` · ${w.page}`}</small><p>{w.message}</p></li>)}</ul>{!r.messages.length && <p className="ad-none">No messages yet.</p>}</Card>}
  </>
}

export default function AdminPage() {
  const { user, loading } = useAccount()
  const [days, setDays] = useState(30), [report, setReport] = useState(null), [live, setLive] = useState(null), [problem, setProblem] = useState(''), [busy, setBusy] = useState(false)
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
    if (error || !data?.audience) { setReport(null); setProblem(!error ? 'setup' : /NOT_ADMIN/.test(error.message) ? 'private' : error.code === 'PGRST202' ? 'setup' : error.message) } else { markOwner(); setReport({ ...data, for: days }) }
  }, [uid, days])
  useEffect(() => { load() }, [load])
  const open = !!report
  useEffect(() => {
    if (!open) return
    let on = true
    const ask = () => { if (document.visibilityState === 'visible') supabase.rpc('admin_live').then(({ data }) => { if (on && data) setLive(data) }, () => {}) }
    ask()
    const id = setInterval(ask, 30_000)
    document.addEventListener('visibilitychange', ask)
    return () => { on = false; clearInterval(id); document.removeEventListener('visibilitychange', ask) }
  }, [open])

  return (
    <div className="ad">
      <header>
        <h1>UPSCAtlas numbers{report && <small>{num(report.all_accounts)} accounts in all</small>}</h1>
        {report && <div className="ad-range" role="group" aria-label="Period">{[7, 30, 90].map((d) => <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>{d} days</button>)}<button type="button" onClick={load} disabled={busy}>{busy ? 'Loading…' : 'Refresh'}</button></div>}
        <a href="/">Open the site</a>
      </header>
      <main>
        {loading || (busy && !report) ? <p className="ad-none" role="status">Loading…</p>
          : !user ? <div className="ad-gate"><p>This page is private. Sign in first, then come back to it.</p><a className="ad-go" href="/account">Sign in</a></div>
          : problem === 'private' ? <div className="ad-gate"><p>This page is private, and this account cannot open it.</p><a className="ad-go" href="/">Open UPSCAtlas</a></div>
          : problem ? <div className="ad-gate"><p>{problem === 'setup' ? 'The database is not ready for this page yet. Run the newest supabase/admin.sql in the Supabase SQL Editor.' : `The database answered: ${problem}`}</p><button type="button" className="ad-go" onClick={load}>Try again</button></div>
          : report && <div className={busy ? 'is-busy' : ''}><Report r={report} days={report.for} live={live} /></div>}
      </main>
    </div>
  )
}
