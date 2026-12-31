import { useEffect, useMemo, useState } from 'react'
import { SECTIONS } from '../visitor.js'
import { getData } from '../getData.js'
import { IndiaMap, Plot, Ring, Split, num, percent } from './charts.jsx'

// The deeper parts of the owner's page. Their numbers come from admin_deep (supabase/admin-deeper.sql).
export const SECTION = Object.fromEntries(SECTIONS.map(([, id, name]) => [id, name]))
export const day = (d, more) => new Date(String(d).length === 10 ? `${d}T00:00:00+05:30` : d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata', ...more })
export const minutes = (s) => (Number(s) > 0 && s < 60 ? '<1' : num(Math.round(Number(s || 0) / 60)))
const longDay = (d) => day(d, { weekday: 'short' })
const steps = (list, n, keep = () => true, k = 'people') => { const out = Array(n).fill(0); list.filter(keep).forEach((x) => { out[x.id] += Number(x[k]) }); return out }
const share = (list) => { const all = list.reduce((a, b) => a + b, 0); return list.map((v) => (all ? Math.round(v / all * 1000) / 10 : 0)) }
const SPENT = ['Under 1', '1 to 5', '5 to 15', '15 to 30', '30 to 60', 'Over 60']
const DAYS = ['1 day', '2 days', '3–4', '5–7', '8–14', '15+']

export const Card = ({ title, note, side, className = '', children }) => <section className={`ad-card ${className}`}><header><div><h2>{title}</h2>{note && <p className="ad-note">{note}</p>}</div>{side}</header>{children}</section>
const Table = ({ head, rows }) => <details><summary>Show as a table</summary><div className="ad-scroll"><table><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map(([first, ...rest]) => <tr key={first}><th>{first}</th>{rest.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table></div></details>

/** One measure, day by day, with the same days of the period before as a dashed line. */
export function Trend({ rows, name, id, days, before, since }) {
  const time = id === 'seconds', read = (v) => (time ? Math.round(v / 60) : Number(v))
  const now = rows.map((r) => (id === 'visitors' && since && r.day < since ? null : read(r[id]))), early = (d) => id === 'visitors' && since && new Date(d) - days * 864e5 < new Date(since) // nobody was counted yet
  const then = before?.some((v) => v) ? before.map((v, i) => (early(rows[i].day) ? null : read(v))) : null
  if (rows.length === 1) return <p className="ad-big"><strong>{num(now[0])}</strong> today{then && then[0] !== null && <>, {num(then[0])} yesterday</>}</p>
  return <>
    <Plot names={rows.map((r) => day(r.day))} full={rows.map((r) => longDay(r.day))} label={`${name}, each day`} height={280}
      series={[{ name: `These ${days} days`, color: 1, values: now }, ...(then ? [{ name: `The ${days} days before`, color: 1, soft: true, values: then }] : [])]} />
    <Table head={['Day', name, ...(then ? [`${days} days before`] : [])]} rows={rows.map((r, i) => [day(r.day), now[i] === null ? '–' : num(now[i]), ...(then ? [then[i] === null ? '–' : num(then[i])] : [])]).reverse()} />
  </>
}

/** Whether visitors were already counted in the whole of the period before this one; if not, a comparison would mislead. */
export const comparable = (rows, days, since) => !!since && new Date(rows[0].day) - days * 864e5 >= new Date(since)

export function Audience({ d, r, days, since }) {
  const [by, setBy] = useState('fresh')
  const list = d.days.filter((x) => !since || x.day >= since), sum = (k) => list.reduce((a, x) => a + Number(x[k]), 0)
  const pair = by === 'fresh' ? [['again', 'Came back', 1], ['fresh', 'First time here', 2]] : [['members', 'Signed in', 1], ['guests', 'Guests', 2]]
  const guest = steps(d.spent, 6, (x) => !x.member), member = steps(d.spent, 6, (x) => x.member), all = guest.reduce((a, b) => a + b, 0)
  const once = steps(d.often, 6, (x) => !x.member), more = steps(d.often, 6, (x) => x.member)
  const DEVICE = { mobile: ['Mobile', 1], laptop: ['Laptop or computer', 2], tablet: ['Tablet', 3], unknown: ['Not known', 0] }
  const devices = <Card title="Devices" note="What visitors use."><Split parts={r.devices.map((x) => ({ name: DEVICE[x.id][0], color: DEVICE[x.id][1], value: Number(x.people) }))} /></Card>
  return <>
    {list.length > 1 && <Card title="Who comes each day" note={by === 'fresh' ? `On a usual day ${percent(sum('again'), sum('again') + sum('fresh'))} of visitors have been here before.` : `On a usual day ${percent(sum('members'), sum('members') + sum('guests'))} of visitors are signed in.`}
      side={<div className="ad-parts" role="group" aria-label="Compare">{[['fresh', 'New and returning'], ['members', 'Guests and signed in']].map(([k, t]) => <button key={k} type="button" aria-pressed={by === k} onClick={() => setBy(k)}>{t}</button>)}</div>}>
      <Plot kind="columns" stack names={list.map((x) => day(x.day))} full={list.map((x) => longDay(x.day))} label="Visitors each day, in two groups" series={pair.map(([k, name, color]) => ({ name, color, values: list.map((x) => Number(x[k])) }))} />
      <Table head={['Day', ...pair.map((p) => p[1])]} rows={list.map((x) => [day(x.day), ...pair.map(([k]) => num(x[k]))]).reverse()} />
    </Card>}
    <div className="ad-two ad-wide">
      <Card title="Time on the site" note={all ? `Minutes in ${days === 1 ? 'one day' : `these ${days} days`}. ${percent(guest[4] + guest[5], all)} of guests stay over 30 minutes, where an account is asked for.` : 'Minutes in all.'}>
        <Plot kind="columns" names={SPENT} full={SPENT.map((s) => `${s} minutes`)} unit="%" show={(v) => v} label="Share of guests and of signed-in people by minutes spent" series={[{ name: 'Guests, %', color: 2, values: share(guest) }, { name: 'Signed in, %', color: 1, values: share(member) }]} />
        <Table head={['Minutes', 'Guests', 'Signed in']} rows={SPENT.map((s, i) => [s, num(guest[i]), num(member[i])])} />
      </Card>
      {days === 1 ? devices : <Card title="Days they came" note={`Of the last ${days} days. ${percent(once[0], once.reduce((a, b) => a + b, 0))} of guests came on one day only.`}>
        <Plot kind="columns" names={DAYS} unit="%" show={(v) => v} label="Share of guests and of signed-in people by the number of days they came" series={[{ name: 'Guests, %', color: 2, values: share(once) }, { name: 'Signed in, %', color: 1, values: share(more) }]} />
          <Table head={['Days', 'Guests', 'Signed in']} rows={DAYS.map((s, i) => [s, num(once[i]), num(more[i])])} />
      </Card>}
    </div>
    {days > 1 && devices}
  </>
}

const ALIAS = { CT: 'CG', OR: 'OD', TS: 'TG', UT: 'UK', DN: 'DH', DD: 'DH' }
/** The states of India on a map, and every place in a list. */
export function Places({ d, signups, regionName, days }) {
  const [on, setOn] = useState(null)
  const rate = Object.fromEntries((signups?.regions || []).map((x) => [x.id, x]))
  const all = d.places.reduce((a, p) => a + Number(p.people), 0), states = {}
  for (const p of d.places) if (/^IN-/.test(p.id)) {
    const code = ALIAS[p.id.slice(3)] || p.id.slice(3), s = (states[code] ??= { name: regionName(p.id), value: 0, members: 0, seconds: 0 })
    s.value += Number(p.people); s.members += Number(p.members); s.seconds += Number(p.seconds)
  }
  const top = Object.entries(states).sort((a, b) => b[1].value - a[1].value), at = states[on], abroad = d.places.filter((p) => p.id !== 'unknown' && !/^IN/.test(p.id)).reduce((a, p) => a + Number(p.people), 0)
  if (!all) return <Card title="Places"><p className="ad-none">No visits counted yet.</p></Card>
  return <>
    <Card title="Where visitors are" note="Read from the internet connection, so a phone can show a neighbouring state.">
      <div className="ad-map">
        <div>
          <IndiaMap states={states} on={on} pick={setOn} label="Visitors in each state of India; the list beside it has the numbers" />
          <p className="ch-ramp"><span>Fewer</span><i /><span>More visitors</span></p>
        </div>
        <div>
          <div className="ad-place">{on ? <><h3>{at?.name || regionName(`IN-${on}`)}</h3>{at ? <dl className="ad-facts ad-facts--3">{[['Visitors', num(at.value)], ['Signed in', percent(at.members, at.value)], ['Minutes each', (at.seconds / 60 / at.value).toFixed(1)]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl> : <p className="ad-note">Nobody in these days.</p>}</>
            : <><h3>{num(top.length)} states and union territories</h3><dl className="ad-facts ad-facts--3">{[['Top three', percent(top.slice(0, 3).reduce((a, s) => a + s[1].value, 0), all)], ['Outside India', percent(abroad, all)], ['Visitors', num(all)]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></>}</div>
          <ol className="ad-ranked ad-ranked--pick">{top.slice(0, 12).map(([code, s]) => <li key={code} className={code === on ? 'is-on' : ''} onPointerEnter={() => setOn(code)} onPointerLeave={() => setOn(null)}><span>{s.name}</span><i><b style={{ width: `${s.value / top[0][1].value * 100}%` }} /></i><em><b>{num(s.value)}</b> {percent(s.value, all)}</em></li>)}</ol>
        </div>
      </div>
    </Card>
    <Card title="Every place" note={days === 1 ? 'Today.' : `The last ${days} days. Sign-up rate: of those who came without an account.`}>
      <div className="ad-scroll"><table><thead><tr>{['Place', 'Visitors', 'Signed in', 'Came again', 'Minutes each', 'Sign-up rate'].map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{d.places.map((p) => <tr key={p.id}><th>{regionName(p.id)}</th><td>{num(p.people)}</td><td>{percent(p.members, p.people)}</td><td>{percent(p.again, p.people)}</td><td>{(p.seconds / 60 / p.people).toFixed(1)}</td><td>{rate[p.id] ? percent(rate[p.id].signed, rate[p.id].came) : '–'}</td></tr>)}</tbody></table></div>
    </Card>
  </>
}

export function sectionDays(d, id) { const at = d.trend[id] || {}; return d.days.map((x) => Number(at[x.day] || 0)) }

/** Of the people who opened one section, how many also opened another. */
export function Together({ d }) {
  const at = Object.fromEntries(d.together.map((x) => [`${x.a} ${x.b}`, Number(x.people)]))
  const ids = d.together.filter((x) => x.a === x.b).sort((a, b) => b.people - a.people).map((x) => x.a)
  if (ids.length < 3) return null
  return <Card title="What goes together" note="Read across: of the people who opened the section on the left, how many also opened the one above.">
    <div className="ad-scroll"><table className="ad-heat ad-heat--named"><thead><tr><th>Opened</th>{ids.map((id) => <th key={id}>{SECTION[id] || id}</th>)}</tr></thead>
      <tbody>{ids.map((a) => <tr key={a}><th>{SECTION[a] || a}<small>{num(at[`${a} ${a}`])} people</small></th>{ids.map((b) => { const s = (at[`${a} ${b}`] || 0) / at[`${a} ${a}`]; return <td key={b}>{a === b ? <span className="is-self">·</span> : <span style={{ background: `color-mix(in srgb, var(--accent-solid) ${Math.round(6 + s * 94)}%, var(--surface))` }} className={s > .4 ? 'is-deep' : ''} title={`${num(at[`${a} ${b}`])} of ${num(at[`${a} ${a}`])}`}>{Math.round(s * 100)}%</span>}</td> })}</tr>)}</tbody></table></div>
  </Card>
}

const FEATURES = { pyq: 'PYQs in practice', test: 'Timed tests', daily: 'Daily 10', game: 'Practice games', recall: 'Active Recall', notes: 'Notes', saved: 'Saved questions', planner: 'Syllabus and planner', groups: 'Study groups' }
export function Features({ d, accounts }) {
  const n = steps(d.feature_count, 6), g = d.groups, top = Math.max(...d.features.map((f) => Number(f.people)), 1)
  return <div className="ad-two">
    <Card title="What accounts have tried" note={`All time, of ${num(accounts)} accounts.`}>
      <ol className="ad-ranked">{Object.keys(FEATURES).map((id) => ({ id, people: Number(d.features.find((f) => f.id === id)?.people || 0) })).sort((a, b) => b.people - a.people).map((f) => <li key={f.id}><span>{FEATURES[f.id]}</span><i><b style={{ width: `${f.people / top * 100}%` }} /></i><em><b>{num(f.people)}</b> {percent(f.people, accounts)}</em></li>)}</ol>
    </Card>
    <Card title="How many of these each account uses" note={`${percent(n[0], accounts)} of accounts have used none of them yet.`}>
      <Plot kind="columns" height={236} names={['None', '1', '2', '3', '4', '5+']} full={['None', 'One', 'Two', 'Three', 'Four', 'Five or more']} label="Accounts by the number of features used" series={[{ name: 'Accounts', color: 1, values: n }]} />
      <p className="ad-note">Study groups: {num(g.groups)} groups, {num(g.members)} members, {num(g.posts)} posts in this period in {num(g.busy)} {Number(g.busy) === 1 ? 'group' : 'groups'}.</p>
    </Card>
  </div>
}

export function NewAccounts({ d, r, all, days }) {
  const p = d.profile, att = steps(p.attempts, 5), told = att.reduce((a, b) => a + b, 0), top = Number(p.subjects[0]?.people || 1)
  let left = Number(all) - r.days.reduce((a, x) => a + Number(x.accounts), 0)
  const total = r.days.map((x) => (left += Number(x.accounts)))
  return <>
    {days > 1 && <Card title="Accounts in all" note={`${num(all)} now, ${num(all - (total[0] - r.days[0].accounts))} more than ${days} days ago.`}>
      <Plot names={r.days.map((x) => day(x.day))} full={r.days.map((x) => longDay(x.day))} label="All accounts, day by day" series={[{ name: 'Accounts', color: 1, values: total }]} /></Card>}
    <div className="ad-two">
      <Card title="Who the new accounts are" note={days === 1 ? 'Accounts made today.' : `Accounts made in the last ${days} days.`}>
        {Number(p.joined) ? <><Split parts={[{ name: 'Signed up with email', color: 1, value: p.joined - p.google }, { name: 'With Google', color: 2, value: Number(p.google) }]} />
          {Number(p.waiting) > 0 && <p className="ad-note ad-flag">{num(p.waiting)} {Number(p.waiting) === 1 ? 'has' : 'have'} not entered the code from the email yet.</p>}
          <h3>UPSC attempts so far</h3>{told ? <Plot kind="columns" height={190} names={['0', '1', '2', '3', '4+']} full={['No attempt yet', 'One attempt', 'Two attempts', 'Three attempts', 'Four or more']} label="New accounts by UPSC attempts" series={[{ name: 'Accounts', color: 1, values: att }]} /> : <p className="ad-none">Nobody has filled this in.</p>}</> : <p className="ad-none">No new accounts in these days.</p>}
      </Card>
      <Card title="Their optional subjects" note="Of the new accounts that chose one.">{p.subjects.length ? <ol className="ad-ranked">{p.subjects.map((s) => <li key={s.id}><span>{s.id}</span><i><b style={{ width: `${s.people / top * 100}%` }} /></i><em><b>{num(s.people)}</b></em></li>)}</ol> : <p className="ad-none">Nobody has filled this in.</p>}</Card>
    </div>
  </>
}

export function Habits({ d, x, days, Change }) {
  const n = steps(d.habit, 6), all = n.reduce((a, b) => a + b, 0), s = d.slipping, a = x.active
  return <>
    <div className="ad-two">
      <Card title="Active learners" note="Signed-in people who answered something or studied. The ring: of those active in the last 30 days, how many came today.">
        <div className="ad-ringed"><Ring share={a.day / a.month}><b>{percent(a.day, a.month)}</b></Ring><dl className="ad-facts ad-facts--1">{[['Today', a.day, a.yesterday], ['Last 7 days', a.week, a.week_before], ['Last 30 days', a.month, a.month_before]].map(([k, v, was]) => <div key={k}><dt>{k}</dt><dd>{num(v)}<Change now={Number(v)} before={Number(was)} brief /></dd></div>)}</dl></div>
      </Card>
      <Card title="Days each learner studied" note={days === 1 ? 'Choose a longer period to see this.' : `In the last ${days} days. ${percent(n[3] + n[4] + n[5], all)} studied on 5 days or more.`}>
        {days > 1 && <Plot kind="columns" height={220} names={DAYS} label="Learners by the number of days they studied" series={[{ name: 'Learners', color: 1, values: n }]} />}
      </Card>
    </div>
    <Card title={`${num(s.people)} regular ${Number(s.people) === 1 ? 'learner has' : 'learners have'} stopped coming`} note="Active on 3 days or more in the last 60, and not at all in the last 7. A short, kind email can bring some of them back.">
      {s.list.length ? <div className="ad-scroll"><table><thead><tr>{['Learner', 'Last active', 'Days active', 'Minutes', ''].map((h, i) => <th key={i}>{h}</th>)}</tr></thead><tbody>{s.list.map((p) => <tr key={p.email}><th>{p.name || 'No name'}<small>{p.email}</small></th><td>{day(p.last)}</td><td>{num(p.days)}</td><td>{minutes(p.seconds)}</td><td><a href={`mailto:${p.email}`}>Write</a></td></tr>)}</tbody></table></div> : <p className="ad-none">Nobody at the moment.</p>}
    </Card>
  </>
}

const ENOUGH = 3
// "Consider the following statements" says nothing by itself, so the first statement goes with it
const brief = (stem) => { const l = stem.split('\n').filter(Boolean), t = l[0].length < 60 && l[1] ? `${l[0]} ${l[1]}` : l[0]; return t.length > 150 ? `${t.slice(0, t.lastIndexOf(' ', 150))}…` : t }
/** Tests and PYQs: the marks people get, and the subjects and questions they get wrong. */
export function Mistakes({ d }) {
  const [bank, setBank] = useState(null), [failed, setFailed] = useState(false)
  useEffect(() => { let on = true; getData('/data/pyq/gs.json').then((b) => on && setBank(b), () => on && setFailed(true)); return () => { on = false } }, [])
  const found = useMemo(() => {
    if (!bank) return null
    const at = Object.fromEntries(bank.questions.map((q) => [q.id, q])), subjects = {}, hard = []
    for (const [id, ...n] of d.answers) {
      const q = at[id], k = 'abcd'.indexOf(q?.answer)
      if (k < 0 || !q.answer) continue
      const all = n.reduce((a, b) => a + b, 0), right = n[k], s = (subjects[q.subject] ??= { name: q.subject, all: 0, right: 0 })
      s.all += all; s.right += right
      const wrong = n.map((c, i) => (i === k ? -1 : c)), most = wrong.indexOf(Math.max(...wrong))
      if (all >= ENOUGH) hard.push({ q, all, right, most, took: wrong[most] })
    }
    return { subjects: Object.values(subjects).filter((s) => s.all >= 10).sort((a, b) => a.right / a.all - b.right / b.all), hard: hard.sort((a, b) => a.right / a.all - b.right / b.all || b.all - a.all).slice(0, 25) }
  }, [bank, d])
  const gs = steps(d.scores, 10, (s) => s.paper === 'gs', 'tests'), cs = steps(d.scores, 10, (s) => s.paper === 'csat', 'tests'), tens = Array.from({ length: 10 }, (_, i) => `${i * 10}–${i * 10 + 10}`)
  return <>
    <Card title="Marks in timed tests" note="Net marks as a share of the full marks, with a third taken off for each wrong answer.">
      {d.scores.length ? <><Plot kind="columns" names={tens} full={tens.map((t) => `${t}% of the marks`)} label="Timed tests by net marks" series={[{ name: 'GS tests', color: 1, values: gs }, ...(cs.some(Boolean) ? [{ name: 'CSAT tests', color: 2, values: cs }] : [])]} />
        <dl className="ad-facts">{d.test_facts.flatMap((t) => { const p = t.id === 'gs' ? 'GS' : 'CSAT'; return [[`${p}: questions tried`, `${t.tried}%`], [`${p}: seconds a question`, t.pace ?? '–']] }).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></> : <p className="ad-none">No tests in these days.</p>}
    </Card>
    {failed ? <Card title="Hard subjects and questions"><p className="ad-none">The question bank did not load. Refresh to try again.</p></Card> : !found ? <p className="ad-none">Loading the question bank…</p> : <div className="ad-two ad-micro">
      <Card title="Right answers by subject" note="Prelims GS questions since 2011, answered in practice. The weakest first.">
        {found.subjects.length ? <ol className="ad-ranked">{found.subjects.map((s) => <li key={s.name}><span>{s.name}</span><i className="is-full"><b style={{ width: `${s.right / s.all * 100}%` }} /></i><em><b>{percent(s.right, s.all)}</b> of {num(s.all)}</em></li>)}</ol> : <p className="ad-none">Not enough answers in these days.</p>}
      </Card>
      <Card title="Questions people get wrong the most" note={`With ${ENOUGH} answers or more. If nearly everyone picks the same other option, check our key.`}>
        {found.hard.length ? <ul className="ad-hard">{found.hard.map(({ q, all, right, most, took }) => <li key={q.id}><a href={`/prelims/pyq/${q.year}`} target="_blank" rel="noreferrer">{q.year}, question {Number(q.id.split('-').at(-1))}</a><small>{q.subject}</small><p>{brief(q.stem)}</p><p className="ad-note"><b>{percent(right, all)} right</b> of {num(all)}. Answer {q.answer}{took > 0 && `; ${num(took)} chose ${'abcd'[most]}`}.</p></li>)}</ul> : <p className="ad-none">Not enough answers in these days.</p>}
      </Card>
    </div>}
  </>
}

export function StarSpread({ d, stars }) {
  const n = [5, 4, 3, 2, 1].map((s) => [s, Number(d.stars.find((x) => x.id === s)?.people || 0)]), all = n.reduce((a, x) => a + x[1], 0), top = Math.max(...n.map((x) => x[1]), 1)
  if (!all) return null
  return <Card title="UPSCAtlas overall" note={`${num(all)} ratings, all time.`}><div className="ad-ringed"><Ring share={stars / 5}><b>{stars.toFixed(1)}</b><small>of 5</small></Ring><ol className="ad-ranked">{n.map(([s, c]) => <li key={s}><span>{s} ★</span><i><b style={{ width: `${c / top * 100}%` }} /></i><em><b>{num(c)}</b> {percent(c, all)}</em></li>)}</ol></div></Card>
}
