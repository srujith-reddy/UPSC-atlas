import { Fragment, useCallback, useEffect, useState } from 'react'
import { useAccount } from '../AccountContext.jsx'
import { supabase } from '../supabase.js'
import { OVERALL, PARTS } from '../review.js'
import { Spark, num, percent } from './charts.jsx'
import { Audience, Card, Features, Habits, Mistakes, NewAccounts, Places, SECTION, StarSpread, Together, comparable, Trend, day as date, minutes, sectionDays } from './Deep.jsx'
import { SECTIONS, markOwner } from '../visitor.js'
import { joinLiveVisitors, useLiveVisitors } from '../liveVisitors.js'
import { MODES, datesOf, hours, priceOf } from '../openMocks/api.js'
import './admin.css'

// The owner's numbers. Everything comes from admin_report (supabase/admin.sql), admin_visits and admin_insights (admin-filters.sql), and admin_deep (admin-deeper.sql),
// which answer only accounts in the admins table.
const span = (days) => (days === 1 ? 'Today' : `The last ${days} days`)
const each = (x, k) => (Number(x.people) ? (x[k] / (k === 'seconds' ? 60 : 1) / x.people).toFixed(1) : '–')
const RATED = { [OVERALL]: 'UPSCAtlas overall', ...Object.fromEntries(PARTS.flatMap(([, list]) => list)) }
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
const TABS = [['overview', 'Overview'], ['live', 'Live now'], ['sections', 'Sections'], ['places', 'Places'], ['signups', 'Sign-ups'], ['retention', 'Coming back'], ['questions', 'Questions'], ['people', 'People'], ['mocks', 'Open mocks'], ['species', 'Species'], ['supporters', 'Supporters'], ['reviews', 'Reviews'], ['messages', 'Messages'], ['news', 'Announcements']]
const INBOX = 'mocks' // from here on, what people sent and what you send
const FILTERED = ['overview', 'live', 'sections', 'places', 'signups'] // the other parts come from accounts, not from visits
const NONE = { who: '', device: '', region: '' }

function Change({ now, before, days, brief }) {
  if (!Number(before)) return <small>{brief ? '–' : <>&nbsp;</>}</small>
  const p = Math.round((now - before) / before * 100)
  return <small className={p > 0 ? 'is-up' : p < 0 ? 'is-down' : ''}>{p > 0 ? `▲ ${num(p)}%` : p < 0 ? `▼ ${num(-p)}%` : 'Same'}{!brief && <span> vs {days === 1 ? 'yesterday' : `${days} days before`}</span>}</small>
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
function Measures({ measures, r, days, d }) {
  const [pick, setPick] = useState(measures[0][0])
  const chosen = measures.find(([k]) => k === pick)
  const before = d && (pick === 'visitors' ? d.days.map((x) => Number(x.before)) : d.before[0]?.[pick] !== undefined ? d.before.map((x) => Number(x[pick])) : null)
  return <section className="ad-card ad-main">
    <div className="ad-tiles" style={{ '--n': measures.length }}>{measures.map(([k, t, f]) => <button key={k} type="button" aria-pressed={pick === k} onClick={() => setPick(k)}><span>{t}</span><strong>{f(r.totals[k])}</strong><Change now={Number(r.totals[k])} before={k === 'visitors' && !comparable(r.days, days, r.counting_since) ? 0 : Number(r.prior[k])} days={days} /><Spark values={r.days.map((x) => Number(x[k]))} /></button>)}</div>
    <div className="ad-main__chart"><h2>{chosen[1]}, day by day</h2><p className="ad-note">{chosen[4] || 'Signed-in people only. Answers of guests are under People, Guests.'}</p>
      <Trend key={pick} rows={r.days} id={pick} name={chosen[1]} days={days} before={before} since={r.counting_since} /></div>
  </section>
}

// people on the site at this moment; asked again every 30 seconds while the tab is in view
function Live({ list, f }) {
  const open = useLiveVisitors()
  useEffect(() => { joinLiveVisitors(true) }, [])
  if (!list) return <p className="ad-none">Loading…</p>
  const now = list.filter((p) => (!f.who || (f.who === 'guest') === !p.email) && (!f.device || (p.device || 'unknown') === f.device) && (!f.region || (p.region || 'unknown') === f.region))
  const count = (f) => Object.entries(now.reduce((a, p) => { const k = f(p); a[k] = (a[k] || 0) + 1; return a }, {})).sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, value: n, text: num(n) }))
  return <>
    <Card title={now.length === 1 ? '1 person is active now' : `${num(now.length)} people are active now`} note={`Using the site in the last few minutes, without you. ${open === null ? '' : `The site is open in ${num(open)} ${open === 1 ? 'browser' : 'browsers'}, the number on the Essentials page: it also counts tabs left open in the background, and you. `}The list renews itself every 30 seconds.`}>
      <Table head={['Who', 'Page', 'Region', 'Device', 'Here for']} empty={list.length ? 'Nobody here now fits these filters.' : 'Nobody is using the site at this moment.'}
        rows={now.map((p) => [p.id, <Person p={p} />, pageName(p.page), regionName(p.region), DEVICES[p.device || 'unknown'], `${minutes(p.seconds)} min`])} />
    </Card>
    {now.length > 0 && <div className="ad-two"><Card title="Regions now"><Ranked rows={count((p) => regionName(p.region))} /></Card><Card title="Sections now"><Ranked rows={count((p) => SECTIONS.find(([re]) => re.test(p.page))?.[2] || 'Other')} /></Card></div>}
  </>
}

function Sections({ r, d, days, filtered }) {
  const [pick, setPick] = useState(null)
  const id = r.sections.some((x) => x.id === pick) ? pick : r.sections[0]?.id, pages = r.pages.filter((p) => p.section === id), s = r.sections.find((x) => x.id === id)
  const top = Math.max(...r.sections.map((x) => x.people), 1)
  if (!r.sections.length) return <Card title="Sections"><p className="ad-none">No visits counted yet.</p></Card>
  return <>
    <Card title="Sections" note={`${span(days)}, by visitors. Choose one to look inside.`}>
      <div className="ad-picks"><p aria-hidden><span>Section</span><span>Visitors</span><span /><span>Change</span><span>Minutes each</span><span>Day by day</span></p>{r.sections.map((x) => <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setPick(x.id)}>
        <span>{SECTION[x.id] || x.id}</span><em>{num(x.people)}</em><i><b style={{ width: `${x.people / top * 100}%` }} /></i>
        <Change now={Number(x.people)} before={comparable(r.days, days, r.counting_since) ? Number(d?.section_before[x.id] || 0) : 0} days={days} brief /><em>{(x.seconds / 60 / x.people).toFixed(1)}</em>{d ? <Spark tall={26} values={sectionDays(d, x.id)} /> : <span />}</button>)}</div>
    </Card>
    <Card title={SECTION[id] || id} className="ad-inside">
      <dl className="ad-facts">{[['Visitors', num(s.people)], ['Minutes', minutes(s.seconds)], ['Minutes each', (s.seconds / 60 / s.people).toFixed(1)], ['Clicks', num(s.clicks)]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {d && days > 1 && <Trend rows={d.days.map((x, i) => ({ day: x.day, visitors: sectionDays(d, id)[i] }))} id="visitors" name="Visitors" days={days} since={r.counting_since} />}
      <Table head={['Page', 'Visitors', 'Minutes', 'Minutes each', 'Clicks']} rows={pages.map((p) => [p.page, pageName(p.page), num(p.people), minutes(p.seconds), (p.seconds / 60 / p.people).toFixed(1), num(p.clicks)])} empty="No pages counted in these days." />
    </Card>
    {d && <Together d={d} />}
    {d && !filtered && <Features d={d} accounts={r.all_accounts} />}
  </>
}

function Questions({ r, d, days }) {
  const exams = Object.values(r.exams.reduce((a, x) => { const k = examName(x.exam); a[k] ??= { name: k, value: 0 }; a[k].value += Number(x.n); return a }, {})).sort((a, b) => b.value - a.value)
  return <>
    <Measures measures={ASKED} r={r} days={days} />
    {d && <Mistakes d={d} />}
    <div className="ad-two">
      <Card title="PYQs in practice, by exam"><Ranked rows={exams.map((x) => ({ ...x, text: num(x.value) }))} empty="None in these days." /></Card>
      <Card title="PYQs in practice, by paper"><Table head={['Paper', 'People', 'Answers']} rows={r.exams.map((x) => [`${x.exam}${x.year}`, `${examName(x.exam)} ${x.year || ''}`, num(x.people), num(x.n)])} empty="None in these days." /></Card>
      <Card title="Timed tests"><Table head={['Paper', 'People', 'Tests', 'Answered', 'Right']} rows={r.papers.map((x) => [x.id, x.id === 'gs' ? 'GS' : 'CSAT', num(x.people), num(x.times), `${num(x.answered)} of ${num(x.n)}`, percent(x.correct, x.answered)])} empty="None in these days." /></Card>
      <Card title="Daily 10 and games"><Table head={['Game', 'People', 'Rounds', 'Questions', 'Right']} rows={r.games.map((x) => [x.id, gameName(x.id), num(x.people), num(x.times), num(x.answered), percent(x.correct, x.answered)])} empty="None in these days." /></Card>
    </div>
    <Card title="Active Recall, by chapter"><Table head={['Chapter', 'People', 'Cards opened']} rows={r.chapters.map((x) => [x.id, chapterName(x.id), num(x.people), num(x.n)])} empty="None in these days." /></Card>
  </>
}

function Clicks({ list, days, find }) {
  const [open, setOpen] = useState(null)
  return <Card title="Clicks by each person" note={`${span(days)}, the top 200. Choose a person to see their sections.`}>
    {list.length ? <ul className="ad-people">{list.map((p) => <li key={p.id}>
      <button type="button" aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)}><span><Person p={p} /></span><em>{num(p.clicks)} clicks · {minutes(p.seconds)} min · {p.sections.length === 1 ? '1 section' : `${p.sections.length} sections`}</em></button>
      {open === p.id && <Table head={['Section', 'Clicks', 'Minutes']} rows={p.sections.map((s) => [s.id, SECTION[s.id] || s.id, num(s.clicks), minutes(s.seconds)])} />}
    </li>)}</ul> : <p className="ad-none">{find ? 'Nobody fits.' : 'No clicks counted in these days.'}</p>}
  </Card>
}

function Guests({ r, days }) {
  const { guest: g, member: m } = r.audience
  const right = (list) => percent(list.reduce((a, x) => a + Number(x.correct), 0), list.reduce((a, x) => a + Number(x.answered), 0))
  const members = { test: right(r.papers), daily: right(r.games.filter((x) => x.id === 'daily')), game: right(r.games.filter((x) => x.id !== 'daily')) }
  const names = { pyq: 'PYQs in practice', test: 'Timed tests', daily: 'Daily 10', game: 'Practice games', recall: 'Active Recall cards' }
  return <>
    <Card title="Guests and signed-in people" note={`${span(days)}. A guest is a visitor who has not signed in.`}>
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
  const [part, setPart] = useState('clicks'), [find, setFind] = useState('')
  const q = find.trim().toLowerCase()
  const match = (p) => !q || `${p.name || ''} ${p.email || `guest ${String(p.id).slice(0, 4)}`}`.toLowerCase().includes(q)
  return <>
    <div className="ad-row"><div className="ad-parts" role="group" aria-label="What to list">{[['clicks', 'Clicks'], ['guests', 'Guests'], ['study', 'Study'], ['notes', 'Notes']].map(([k, t]) => <button key={k} type="button" aria-pressed={part === k} onClick={() => setPart(k)}>{t}</button>)}</div>{part !== 'guests' && <input className="ad-find" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a name or email" aria-label="Find a name or email" />}</div>
    {part === 'clicks' && <Clicks list={r.clickers.filter(match)} find={q} days={days} />}
    {part === 'guests' && <Guests r={r} days={days} />}
    {part === 'study' && <Card title="What each learner did" note={`${span(days)}, signed-in people, by time studied. The top 100.`}>
      <Table head={['Learner', 'Minutes', 'PYQs', 'Test questions', 'Daily 10', 'Games', 'Recall cards', 'Last active', 'Joined']} empty="Nobody in these days."
        rows={r.people.filter(match).map((p) => [p.email, <Person p={p} />, minutes(p.seconds), num(p.pyq), num(p.test), num(p.daily), num(p.game), num(p.recall), date(p.last), date(p.joined)])} />
    </Card>}
    {part === 'notes' && <Card title={`${num(r.writers.length)} people keep notes`} note="All time. What they wrote stays private and is not shown here.">
      <Table head={['Who', 'Pages', 'Last changed']} rows={r.writers.filter(match).map((p) => [p.email, <Person p={p} />, num(p.pages), date(p.last, { year: 'numeric' })])} empty="Nobody has made a note yet." />
    </Card>}
  </>
}

/** Steps of a journey: each bar is a share of the first. */
function Steps({ rows }) {
  const all = Number(rows[0][1])
  return <ol className="ad-steps">{rows.map(([name, n, of = all]) => <li key={name}><p><span>{name}</span><em><b>{num(n)}</b> {percent(n, of)}</em></p><i><b style={{ width: `${of ? n / of * 100 : 0}%` }} /></i></li>)}</ol>
}

function Signups({ s, r, d, days, filtered }) {
  const rate = (name) => (x) => [x.id, name(x.id), num(x.came), num(x.signed), percent(x.signed, x.came)]
  const head = (first) => [first, 'Came as guests', 'Signed up', 'Rate'], g = s.stages
  const WAIT = ['The same day', '1 to 3 days later', '4 to 7 days later', 'More than a week later']
  return <>
    <Card title="Guests who became members" note={`${span(days)}. The browser visited as a guest first, and the account was made that day or later.`}>
      <dl className="ad-facts">{[['Came without an account', num(s.came)], ['Signed up', num(s.signed)], ['Sign-up rate', percent(s.signed, s.came)], ['New accounts in all', num(s.accounts)]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {filtered ? <p className="ad-note">New accounts in all are not filtered.</p> : s.accounts > s.signed && <p className="ad-note">{num(s.accounts - s.signed)} of the new accounts could not be matched to a guest visit. {s.since && `Accounts and browsers are linked only since ${date(s.since, { year: 'numeric' })}.`}</p>}
    </Card>
    {d && <NewAccounts d={d} r={r} all={r.all_accounts} days={days} />}
    <div className="ad-two ad-micro">
      <div>
        <Card title="How far they get before signing up" note="Everyone who came without an account. The groups overlap.">{Number(g.counted) ? <Steps rows={[['Opened the site', g.counted], ['Saw a second page', g.pages2], ['Stayed a minute', g.min1], ['Stayed 5 minutes', g.min5], ['Stayed 15 minutes', g.min15], ['Came back another day', g.again], ['Signed up', s.signed]]} /> : <p className="ad-none">Nothing counted yet.</p>}</Card>
        <Card title="By section" note="What they had opened up to the day they signed up."><Table head={head('Section')} rows={s.sections.map(rate((id) => SECTION[id] || id))} empty="No visits counted yet." /></Card>
      </div>
      <div>
        <Card title="How long they waited" note="From the first visit to the account."><Ranked rows={s.waited.map((w) => ({ name: WAIT[w.id], value: w.people, text: num(w.people) }))} empty="No sign-ups in these days." /></Card>
        <Card title="By device"><Table head={head('Device')} rows={s.devices.map(rate((id) => DEVICES[id]))} empty="No visits counted yet." /></Card>
        <Card title="By region"><Table head={head('Region')} rows={s.regions.map(rate(regionName))} empty="No visits counted yet." /></Card>
      </div>
    </div>
    <Card title="Who signed up" note="The latest 100.">
      <Table head={['Who', 'Account made', 'First visit', 'Region', 'Device', 'Opened before']} empty="Nobody in these days."
        rows={s.list.map((p) => [p.email, <Person p={p} />, date(p.at), date(p.first), regionName(p.region), DEVICES[p.device], p.sections.map((x) => SECTION[x] || x).join(', ') || 'Home'])} />
    </Card>
  </>
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const clock = (h) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`
const shade = (part) => (part > 0 ? { background: `color-mix(in srgb, var(--accent-solid) ${Math.round(14 + part * 86)}%, var(--bg-2))` } : undefined)
function Hours({ list }) {
  const [on, setOn] = useState(null)
  if (!list.length) return <p className="ad-none">No answers in these days.</p>
  const at = Object.fromEntries(list.map((x) => [`${x.d}-${x.h}`, Number(x.n)])), top = Math.max(...Object.values(at)), best = list.reduce((a, x) => (Number(x.n) > Number(a.n) ? x : a))
  const say = (x) => <><b>{WEEKDAYS[x.d - 1]}, {clock(x.h)} to {clock((x.h + 1) % 24)}</b>: {num(x.n)} {Number(x.n) === 1 ? 'learner' : 'learners'}</>
  return <figure className="ad-hours">
    <figcaption>{on ? say(on) : <>Busiest: {say(best)}</>}</figcaption>
    <div onPointerLeave={() => setOn(null)}>{WEEKDAYS.map((name, d) => <Fragment key={name}><span>{name}</span>{Array.from({ length: 24 }, (_, h) => { const n = at[`${d + 1}-${h}`] || 0; return <i key={h} style={shade(n / top)} onPointerEnter={() => setOn({ d: d + 1, h, n })} /> })}</Fragment>)}
      <span />{Array.from({ length: 24 }, (_, h) => <small key={h}>{h % 6 ? '' : clock(h)}</small>)}</div>
  </figure>
}

function Retention({ x, d, days }) {
  const { active: a, steps: s } = x, most = Math.max(...x.cohorts.map((c) => c.kept.length), 1)
  return <>
    {d ? <Habits d={d} x={x} days={days} Change={Change} /> : <Card title="Active learners" note="Signed-in people who answered something or studied. These do not change with the period.">
      <dl className="ad-facts ad-facts--3">{[['Today', a.day, a.yesterday, 1], ['Last 7 days', a.week, a.week_before, 7], ['Last 30 days', a.month, a.month_before, 30]].map(([k, now, before, d]) => <div key={k}><dt>{k}</dt><dd>{num(now)}</dd><Change now={Number(now)} before={Number(before)} days={d} /></div>)}</dl>
    </Card>}
    <Card title="Do they come back?" note="Each row is the people who joined in one week. The numbers are how many of them were active in each week after that. The latest week is not over yet.">
      {x.cohorts.length ? <div className="ad-scroll"><table className="ad-heat"><thead><tr><th>Joined in the week of</th><th>People</th>{Array.from({ length: most }, (_, i) => <th key={i}>{i ? `Week ${i}` : 'First week'}</th>)}</tr></thead><tbody>{x.cohorts.map((c) => <tr key={c.week}><th>{date(c.week)}</th><td>{num(c.size)}</td>{Array.from({ length: most }, (_, i) => { const k = c.kept[i]; return k === undefined ? <td key={i} /> : <td key={i} title={`${num(k)} of ${num(c.size)}`}><span style={shade(k / c.size)} className={k / c.size > .45 ? 'is-deep' : ''}>{percent(k, c.size)}</span></td> })}</tr>)}</tbody></table></div> : <p className="ad-none">No accounts in the last 8 weeks.</p>}
    </Card>
    <div className="ad-two">
      <Card title="What new accounts do" note={`${span(days)}. Accounts made in this period.`}>{Number(s.joined) ? <Steps rows={[['Made an account', s.joined], ['Answered or studied', s.studied], ['Active on a second day', s.twice], ...(Number(s.old) ? [[`Active a week later (of ${num(s.old)} old enough)`, s.later, Number(s.old)]] : [])]} /> : <p className="ad-none">No new accounts in these days.</p>}</Card>
      <Card title="When they study" note={`${span(days)}, Indian time. A stronger green means more learners were answering in that hour.`}><Hours list={x.hours} /></Card>
    </div>
  </>
}

/** A few sentences the numbers support; each needs enough people behind it. */
function findings(r, v, x) {
  const out = [], n = (k) => Number(k || 0), grow = (now, before) => Math.round((now - before) / before * 100)
  if (n(r.prior.accounts) >= 10) { const p = grow(n(r.totals.accounts), n(r.prior.accounts)); if (Math.abs(p) >= 10) out.push(`New accounts are ${p > 0 ? 'up' : 'down'} ${Math.abs(p)}% on the period before.`) }
  const s = v?.signups
  if (s && n(s.came) >= 30) {
    out.push(`${percent(s.signed, s.came)} of the people who came without an account signed up.`)
    const good = s.sections.filter((k) => n(k.came) >= 20 && !['home', 'menus', 'about', 'groups'].includes(k.id)).sort((a, b) => b.signed / b.came - a.signed / a.came)[0]
    if (good && n(good.signed) >= 3) out.push(`Guests who open ${SECTION[good.id]} sign up the most: ${percent(good.signed, good.came)} of them.`)
  }
  const deep = r.sections.filter((k) => n(k.people) >= 20 && n(k.seconds)).sort((a, b) => b.seconds / b.people - a.seconds / a.people)[0]
  if (deep) out.push(`People stay longest in ${SECTION[deep.id] || deep.id}: ${each(deep, 'seconds')} minutes each.`)
  if (x) {
    const old = x.cohorts.filter((c) => c.kept.length > 2), size = old.reduce((a, c) => a + n(c.size), 0)
    if (size >= 20) out.push(`${percent(old.reduce((a, c) => a + n(c.kept[1]), 0), size)} of new members are active again the week after they join.`)
    if (x.hours.length && x.hours.reduce((a, h) => a + n(h.n), 0) >= 50) { const by = Array(24).fill(0); x.hours.forEach((h) => { by[h.h] += n(h.n) }); const h = by.indexOf(Math.max(...by)); out.push(`The busiest hour for study is ${clock(h)} to ${clock((h + 1) % 24)}.`) }
  }
  return out.slice(0, 5)
}

function Overview({ r, v, x, d, days, filtered }) {
  const share = (list, name) => list.map((d) => ({ name: name(d.id), value: d.people, text: `${num(d.people)} · ${percent(d.people, r.totals.visitors)}` }))
  const said = filtered ? [] : findings(r, v, x), q = v?.quality
  return <>
    <Measures key={filtered} measures={filtered ? MAIN.slice(0, 1) : MAIN} r={r} days={days} d={d} />
    {said.length > 0 && <Card title="What stands out"><ul className="ad-said">{said.map((s) => <li key={s}>{s}</li>)}</ul></Card>}
    {q && Number(q.counted) > 0 && <Card title="How deep visits go" note={span(days)}>
      <dl className="ad-facts">{[['Minutes each', (q.seconds / 60 / q.counted).toFixed(1)], ['Pages each', (q.pages / q.counted).toFixed(1)], ['Saw only one page', percent(q.one, q.counted)], ['Came on more than one day', percent(q.again, q.counted)]].map(([k, val]) => <div key={k}><dt>{k}</dt><dd>{val}</dd></div>)}</dl>
    </Card>}
    {d ? <Audience d={d} r={r} days={days} since={r.counting_since} /> : <div className="ad-two">
      <Card title="Devices" note={`${span(days)}, visitors.`}><Ranked rows={share(r.devices, (id) => DEVICES[id])} empty="No visits counted yet." /></Card>
      <Card title="Regions" note="Read from the internet connection, so a phone can show a neighbouring state."><Ranked rows={share(r.regions.slice(0, 10), regionName)} empty="No visits counted yet." /></Card>
    </div>}
    {!filtered && <Card title="Buy me a chai" note="All time. A click is not a payment.">
      <p className="ad-big"><strong>{num(r.coffee.people)}</strong> people opened the link, <strong>{num(r.coffee.clicks)}</strong> clicks</p>
      {r.coffee.places.length > 0 && <Ranked rows={r.coffee.places.map((p) => ({ name: words(p.id), value: p.people, text: num(p.people) }))} />}
    </Card>}
    <p className="ad-note">{r.counting_since ? `Visitors are counted since ${date(r.counting_since, { year: 'numeric' })}. ` : 'No visitor has been counted yet. '}</p>
  </>
}

function Filters({ f, set, regions, who }) {
  const pick = (k) => (e) => set({ ...f, [k]: e.target.value })
  return <div className="ad-filters" role="group" aria-label="Filters">
    {who && <label>Who<select value={f.who} onChange={pick('who')}><option value="">Everyone</option><option value="guest">Guests</option><option value="member">Signed in</option></select></label>}
    <label>Device<select value={f.device} onChange={pick('device')}><option value="">All devices</option>{Object.entries(DEVICES).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
    <label>Region<select value={f.region} onChange={pick('region')}><option value="">All regions</option>{regions.map((id) => <option key={id} value={id}>{regionName(id)}</option>)}</select></label>
    {(f.device || f.region || (who && f.who)) && <button type="button" onClick={() => set(NONE)}>Clear</button>}
  </div>
}

// open mocks people sent (supabase/open-mocks.sql): nothing shows on the site until it is approved here
function Mocks({ list, problem, reload }) {
  const [busy, setBusy] = useState(''), [failed, setFailed] = useState('')
  if (problem) return <Card title="One step left"><p className="ad-note">{problem}</p></Card>
  if (!list) return <p className="ad-none">Loading…</p>
  const set = async (id, status) => {
    setBusy(id); setFailed('')
    const { error } = await supabase.rpc('admin_open_mock_set', { p_id: id, p_status: status })
    if (error) setFailed(`The database answered: ${error.message}`)
    await reload(); setBusy('')
  }
  const items = (status) => <ul className="ad-words ad-mocks">{list.filter((m) => m.status === status).map((m) => <li key={m.id}>
    <div>
      <p><b>{m.institute}</b>, {datesOf(m).map((d) => date(d, { weekday: 'short', year: 'numeric' })).join(' · ')}</p>
      <p>{[m.gs && `GS: ${hours(m.gs_start, m.gs_end)}`, m.csat && `CSAT: ${hours(m.csat_start, m.csat_end)}`, MODES[m.mode] + (m.places.length ? `: ${m.places.join(', ')}` : ''), priceOf(m)].filter(Boolean).join(' · ')}</p>
      {m.info && <p>{m.info}</p>}
      {m.link && <p><a href={m.link} target="_blank" rel="noopener noreferrer nofollow">{m.link}</a></p>}
      <small>Sent {date(m.at)} by {m.name || 'No name'}{m.email && ` · ${m.email}`}</small>
    </div>
    <div>{status === 'waiting' && <button type="button" className="ad-go" disabled={!!busy} onClick={() => set(m.id, 'approved')}>Approve</button>}<button type="button" className="ad-no" disabled={!!busy} onClick={() => set(m.id, 'refused')}>{status === 'waiting' ? 'Refuse' : 'Take down'}</button></div>
  </li>)}</ul>
  const waiting = list.filter((m) => m.status === 'waiting').length, showing = list.length - waiting
  return <>
    {failed && <p className="ad-none" role="alert">{failed}</p>}
    <Card title="Waiting for you" note="Nobody sees these until you approve them. Check the date and the link with the institute first.">{waiting ? items('waiting') : <p className="ad-none">Nothing is waiting.</p>}</Card>
    <Card title="On the site" note="Each one leaves the page by itself after its last date.">{showing ? items('approved') : <p className="ad-none">No open mock is showing.</p>}</Card>
  </>
}

// species people sent for everyone (supabase/species.sql): nothing shows on the site until it is approved here
function SentSpecies({ list, problem, reload }) {
  const [busy, setBusy] = useState(''), [failed, setFailed] = useState('')
  if (problem) return <Card title="One step left"><p className="ad-note">{problem}</p></Card>
  if (!list) return <p className="ad-none">Loading…</p>
  const set = async (id, status) => {
    setBusy(id); setFailed('')
    const { error } = await supabase.rpc('admin_species_set', { p_id: id, p_status: status })
    if (error) setFailed(`The database answered: ${error.message}`)
    await reload(); setBusy('')
  }
  const items = (status) => <ul className="ad-words ad-mocks">{list.filter((s) => s.status === status).map((s) => <li key={s.id}>
    {s.photo && <img className="ad-photo" src={s.photo} alt={s.name} />}
    <div>
      <p><b>{s.name}</b></p>
      <p style={{ whiteSpace: 'pre-wrap' }}>{s.text}</p>
      <small>Sent {date(s.at)} by {s.by || 'No name'}{s.email && ` · ${s.email}`}</small>
    </div>
    <div>{status === 'waiting' && <button type="button" className="ad-go" disabled={!!busy} onClick={() => set(s.id, 'approved')}>Approve</button>}<button type="button" className="ad-no" disabled={!!busy} onClick={() => set(s.id, 'refused')}>{status === 'waiting' ? 'Refuse' : 'Take down'}</button></div>
  </li>)}</ul>
  const waiting = list.filter((s) => s.status === 'waiting').length, showing = list.length - waiting
  return <>
    {failed && <p className="ad-none" role="alert">{failed}</p>}
    <Card title="Waiting for you" note="Nobody else sees these until you approve them. Check the facts and the photo first.">{waiting ? items('waiting') : <p className="ad-none">Nothing is waiting.</p>}</Card>
    <Card title="On the site" note="These show in the Species Atlas as added by an aspirant.">{showing ? items('approved') : <p className="ad-none">No species from aspirants is showing.</p>}</Card>
  </>
}

// people who say they have paid on /support (supabase/supporters.sql): nobody shows there until approved here
const SHOWS = { full: 'Full name', first: 'First name only', hidden: 'Anonymous' }
function Supporters({ list, problem, reload }) {
  const [busy, setBusy] = useState(''), [failed, setFailed] = useState('')
  if (problem) return <Card title="One step left"><p className="ad-note">{problem}</p></Card>
  if (!list) return <p className="ad-none">Loading…</p>
  const set = async (id, keep) => {
    setBusy(id); setFailed('')
    const { error } = await supabase.rpc('admin_supporter_set', { p_id: id, p_keep: keep })
    if (error) setFailed(`The database answered: ${error.message}`)
    await reload(); setBusy('')
  }
  const drop = (s) => { if (window.confirm(`Delete the entry of ${s.name || 'this person'}? This cannot be undone.`)) set(s.id, false) }
  const items = (status) => <ul className="ad-words ad-mocks">{list.filter((s) => s.status === status).map((s) => <li key={s.id}>
    <div><p><b>{s.name || 'No name given'}</b>{s.amount ? `, ₹${num(s.amount)}` : ', own amount'}</p><small>{date(s.at)} · Shown as: {SHOWS[s.show]}</small></div>
    <div>{status === 'waiting' && <button type="button" className="ad-go" disabled={!!busy} onClick={() => set(s.id, true)}>Approve</button>}<button type="button" className="ad-no" disabled={!!busy} onClick={() => drop(s)}>{status === 'waiting' ? 'Refuse' : 'Remove'}</button></div>
  </li>)}</ul>
  const waiting = list.filter((s) => s.status === 'waiting').length
  return <>
    {failed && <p className="ad-none" role="alert">{failed}</p>}
    <Card title="Waiting for you" note="Find the payment in your UPI app first. The amount is what they chose on the page, not proof that they paid.">{waiting ? items('waiting') : <p className="ad-none">Nothing is waiting.</p>}</Card>
    <Card title="On the merit list" note="Others see the name as the person chose, and the month. Never the amount.">{list.length - waiting ? items('approved') : <p className="ad-none">Nobody is on the list yet.</p>}</Card>
  </>
}

// what the bell in the site's top bar shows (supabase/announcements.sql)
function News() {
  const [list, setList] = useState(null), [f, setF] = useState({ title: '', body: '', link: '' }), [busy, setBusy] = useState(false), [note, setNote] = useState('')
  const say = (error) => setNote(error.code === 'PGRST202' ? 'Run supabase/announcements.sql in the Supabase SQL Editor first.' : error.code === '23514' ? 'Check the link: a page of this site starts with /, any other with https://' : `The database answered: ${error.message}`)
  const load = useCallback(() => supabase.rpc('announcements_list').then(({ data, error }) => { if (error) say(error); else setList(data) }), [])
  useEffect(() => { load() }, [load])
  const act = async (name, args) => {
    setBusy(true); setNote('')
    const { error } = await supabase.rpc(name, args)
    if (error) say(error); else await load()
    setBusy(false)
    return !error
  }
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  return <>
    <Card title="Write an announcement" note="Everyone sees it at once under the bell in the top bar, with a dot until they open it.">
      <form className="ad-form" onSubmit={async (e) => { e.preventDefault(); if (await act('admin_announce', { p_title: f.title, p_body: f.body, p_link: f.link })) { setF({ title: '', body: '', link: '' }); setNote('Posted.') } }}>
        <label>Title<input value={f.title} onChange={set('title')} required minLength={2} maxLength={80} /></label>
        <label>Text (optional)<textarea rows="3" value={f.body} onChange={set('body')} maxLength={500} /></label>
        <label>Link (optional)<input value={f.link} onChange={set('link')} maxLength={300} placeholder="/prelims/open-mocks or https://" /></label>
        <button className="ad-go" disabled={busy}>Post</button>
        {note && <p className="ad-note" role="status">{note}</p>}
      </form>
    </Card>
    <Card title="Under the bell now" note="The latest 10.">
      {list?.length ? <ul className="ad-words ad-mocks">{list.map((n) => <li key={n.id}><div><small>{date(n.at)}</small><p><b>{n.title}</b></p>{n.body && <p>{n.body}</p>}{n.link && <p>{n.link}</p>}</div>
        <div><button type="button" className="ad-no" disabled={busy} onClick={() => { if (window.confirm(`Remove “${n.title}” for everyone? This cannot be undone.`)) act('admin_announcement_remove', { p_id: n.id }) }}>Remove</button></div></li>)}</ul> : <p className="ad-none">{list ? 'Nothing posted yet.' : 'Not loaded.'}</p>}
    </Card>
  </>
}

function Report({ r: all, days, live }) {
  const [tab, setTab] = useState('overview'), [f, setF] = useState(NONE)
  const [visits, setVisits] = useState(null), [deep, setDeep] = useState(null), [deepProblem, setDeepProblem] = useState(''), [insights, setInsights] = useState(null), [problem, setProblem] = useState(''), [busy, setBusy] = useState(false)
  const failed = (error) => setProblem(error.code === 'PGRST202' ? 'Run supabase/admin-filters.sql in the Supabase SQL Editor to see this.' : `The database answered: ${error.message}`)
  useEffect(() => {
    let on = true
    setBusy(true)
    supabase.rpc('admin_visits', { p_days: days, p_who: f.who || null, p_device: f.device || null, p_region: f.region || null })
      .then(({ data, error }) => { if (!on) return; setBusy(false); if (error) failed(error); else { setProblem(''); setVisits({ ...data, f }) } })
    supabase.rpc('admin_deep', { p_days: days, p_who: f.who || null, p_device: f.device || null, p_region: f.region || null })
      .then(({ data, error }) => { if (!on) return; setDeepProblem(!error ? '' : error.code === 'PGRST202' ? 'Run supabase/admin-deeper.sql in the Supabase SQL Editor to see the deeper charts.' : `The deeper charts did not load. The database answered: ${error.message}`); setDeep(data || null) })
    return () => { on = false }
  }, [all, days, f])
  useEffect(() => {
    let on = true
    supabase.rpc('admin_insights', { p_days: days }).then(({ data, error }) => { if (!on) return; if (error) failed(error); else setInsights(data) })
    return () => { on = false }
  }, [all, days])
  const [mocks, setMocks] = useState(null), [mocksProblem, setMocksProblem] = useState('')
  const loadMocks = useCallback(() => supabase.rpc('admin_open_mocks').then(({ data, error }) => {
    if (error) setMocksProblem(error.code === 'PGRST202' ? 'Run supabase/open-mocks.sql in the Supabase SQL Editor to see this.' : `The database answered: ${error.message}`)
    else { setMocksProblem(''); setMocks(data) }
  }), [])
  useEffect(() => { loadMocks() }, [all, loadMocks])
  const [species, setSpecies] = useState(null), [speciesProblem, setSpeciesProblem] = useState('')
  const loadSpecies = useCallback(() => supabase.rpc('admin_species').then(({ data, error }) => {
    if (error) setSpeciesProblem(error.code === 'PGRST202' ? 'Run supabase/species.sql in the Supabase SQL Editor to see this.' : `The database answered: ${error.message}`)
    else { setSpeciesProblem(''); setSpecies(data) }
  }), [])
  useEffect(() => { loadSpecies() }, [all, loadSpecies])
  const [supporters, setSupporters] = useState(null), [supportersProblem, setSupportersProblem] = useState('')
  const loadSupporters = useCallback(() => supabase.rpc('admin_supporters').then(({ data, error }) => {
    if (error) setSupportersProblem(error.code === 'PGRST202' ? 'Run supabase/supporters.sql in the Supabase SQL Editor to see this.' : `The database answered: ${error.message}`)
    else { setSupportersProblem(''); setSupporters(data) }
  }), [])
  useEffect(() => { loadSupporters() }, [all, loadSupporters])
  const [said, setSaid] = useState(null) // the reviews with emails (supabase/admin-deeper.sql); before that is run, the words alone
  useEffect(() => { let on = true; supabase.rpc('admin_reviews').then(({ data }) => { if (on && data) setSaid(data) }, () => {}); return () => { on = false } }, [all])
  const d = deep && deep.days.length === all.days.length ? deep : null // not while another period is loading
  const filtered = !!(visits && (visits.f.who || visits.f.device || visits.f.region))
  const byDay = filtered && Object.fromEntries(visits.days.map((d) => [d.day, d.visitors]))
  const r = filtered ? { ...all, days: all.days.map((d) => ({ ...d, visitors: byDay[d.day] || 0 })), totals: { ...all.totals, visitors: visits.visitors }, prior: {}, sections: visits.sections, pages: visits.pages, devices: visits.devices, regions: visits.regions } : all
  const count = { live: live?.length, mocks: mocks?.filter((m) => m.status === 'waiting').length, species: species?.filter((s) => s.status === 'waiting').length, supporters: supporters?.filter((s) => s.status === 'waiting').length, reviews: all.reviews, messages: all.messages.length }
  const need = problem ? <Card title={problem.startsWith('Run') ? 'One step left' : 'Something went wrong'}><p className="ad-note">{problem}</p></Card> : <p className="ad-none">Loading…</p>
  const regions = [...new Set([...(visits?.all_regions || []), ...(live || []).map((p) => p.region || 'unknown')])]
  return <div className="ad-body">
    <nav className="ad-tabs" role="tablist" aria-label="Parts of the page">{TABS.map(([k, t]) => <button key={k} type="button" role="tab" className={k === INBOX ? 'is-first' : ''} aria-selected={tab === k} onClick={(e) => { setTab(k); window.scrollTo(0, 0); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center' }) }}>{t}{count[k] > 0 && <small>{num(count[k])}</small>}</button>)}</nav>
    <div className={busy ? 'ad-view is-busy' : 'ad-view'}>
    <h2 className="ad-title">{TABS.find(([k]) => k === tab)[1]}</h2>
    {visits && FILTERED.includes(tab) && <Filters f={f} set={setF} regions={regions} who={tab !== 'signups'} />}
    {deepProblem && ['overview', 'sections', 'places', 'signups', 'retention', 'questions'].includes(tab) && <Card title="One step left"><p className="ad-note">{deepProblem}</p></Card>}
    {tab === 'places' && (d ? <Places d={d} signups={visits?.signups} regionName={regionName} days={days} /> : !deepProblem && need)}
    {tab === 'overview' && <Overview d={d} r={r} v={visits} x={insights} days={days} filtered={filtered} />}
    {tab === 'live' && <Live list={live} f={f} />}
    {tab === 'signups' && (visits ? <Signups d={d} r={all} s={visits.signups} days={days} filtered={!!(visits.f.device || visits.f.region)} /> : need)}
    {tab === 'retention' && (insights ? <Retention d={d} x={insights} days={days} /> : need)}
    {tab === 'sections' && <Sections d={d} r={r} days={days} filtered={filtered} />}
    {tab === 'questions' && <Questions d={d} r={all} days={days} />}
    {tab === 'people' && <People r={{ ...all, clickers: visits && !filtered ? visits.clickers : all.clickers }} days={days} />}
    {tab === 'mocks' && <Mocks list={mocks} problem={mocksProblem} reload={loadMocks} />}
    {tab === 'species' && <SentSpecies list={species} problem={speciesProblem} reload={loadSpecies} />}
    {tab === 'supporters' && <Supporters list={supporters} problem={supportersProblem} reload={loadSupporters} />}
    {tab === 'news' && <News />}
    {tab === 'reviews' && <>
      {d && <StarSpread d={d} stars={Number(r.stars.find((s) => s.id === OVERALL)?.stars || 0)} />}
      <div className="ad-two">
        <Card title="Stars for each section" note={`${num(r.reviews)} reviews, all time.`}><Ranked max={5} rows={r.stars.filter((s) => s.id !== OVERALL).map((s) => ({ name: RATED[s.id] || s.id, value: Number(s.stars), text: `${Number(s.stars).toFixed(1)} ★ · ${num(s.votes)}` }))} empty="No ratings yet." /></Card>
        <Card title="Liked the most" note="Votes, all time."><Ranked rows={r.liked.map((s) => ({ name: RATED[s.id] || s.id, value: s.votes, text: num(s.votes) }))} empty="No votes yet." /></Card>
      </div>
      <Card title="In their words"><ul className="ad-words">{(said || r.words).map((w, i) => <li key={`${w.at}${i}`}><small>{date(w.at)}{w.overall && ` · ${w.overall} ★ overall`}{w.email && <> · <a href={`mailto:${w.email}?subject=Your%20UPSCAtlas%20review`}>{w.email}</a></>}</small>{w.weak && <p><b>Feels bad:</b> {w.weak}</p>}{w.suggestion && <p><b>Suggests:</b> {w.suggestion}</p>}</li>)}</ul>{!(said || r.words).length && <p className="ad-none">Nobody has written anything yet.</p>}</Card>
    </>}
    {tab === 'messages' && <Card title="Messages" note="The latest 100, newest first."><ul className="ad-words">{r.messages.map((w) => <li key={w.at + w.message}><small>{date(w.at)} · {w.name || 'No name'}{w.email && ` · ${w.email}`}{w.page && ` · ${w.page}`}</small><p>{w.message}</p></li>)}</ul>{!r.messages.length && <p className="ad-none">No messages yet.</p>}</Card>}
    </div>
  </div>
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
        {report && <div className="ad-range" role="group" aria-label="Period">{[1, 7, 30, 90].map((d) => <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>{d === 1 ? 'Today' : `${d} days`}</button>)}<button type="button" onClick={load} disabled={busy}>{busy ? 'Loading…' : 'Refresh'}</button></div>}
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
