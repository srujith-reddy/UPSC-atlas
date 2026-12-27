import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAccount } from '../AccountContext.jsx'
import { AccountForm, AuthShell } from '../pages/Account.jsx'
import * as api from './api.js'
import { ConsistencyMeter, Heatmap, Legend, fmtTime, summarise, toDays } from '../activity/ActivityCalendar.jsx'
import Icon from '../icons.jsx'
import './groups.css'

// Study groups: private groups of students who see each other's progress and share updates and resources.
// /groups lists your groups and lets you make or join one; /groups/:id is a group; /groups/join/:code an invite.

const PRIVACY = 'Members see your first name and initial and your progress totals: PYQs answered, timed tests, Practice points, Active Recall questions and planner topics. Other students can’t see the group. The site admin can see the group’s name and its members’ names.'

export default function GroupsPage({ view }) {
  const { user, loading, configured } = useAccount()
  let body
  if (!configured) body = <p className="grp-empty">Accounts are not available right now, so study groups are off. Every other page works as a guest.</p>
  else if (loading) body = <p className="acct-loading" role="status"><span className="acct-spinner" aria-hidden /> Loading…</p>
  else if (!user) body = <SignInFirst view={view} />
  else if (view === 'group') body = <Group />
  else if (view === 'join') body = <Join />
  else body = <MyGroups />
  return <div className="page grp">{body}</div>
}

const PITCH = {
  eyebrow: 'UPSCAtlas groups',
  title: 'Prepare together, not alone.',
  points: ['See each other’s weekly progress', 'Share notes, links and updates', 'Invite friends with one link'],
}

function SignInFirst({ view }) {
  return (
    <>
      <header className="grp-hero">
        <h1>{view === 'join' ? 'You have been invited to a study group' : 'Study groups'}</h1>
        <p>Sign in or create a free account to {view === 'join' ? 'see the group and join it' : 'start a group or join one'}.</p>
      </header>
      <AuthShell pitch={PITCH}><AccountForm /></AuthShell>
    </>
  )
}

/* ------------------------------------------------------------------ your groups, make one, join one */

function MyGroups() {
  const navigate = useNavigate()
  const [groups, setGroups] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let on = true
    api.myGroups().then((g) => { if (on) setGroups(g || []) }).catch((e) => { if (on) { setError(e.message); setGroups([]) } })
    return () => { on = false }
  }, [])
  return (
    <>
      <header className="grp-hero">
        <h1>Study groups</h1>
        <p>Private groups for your study circle. See everyone’s progress, post what you finished and share notes and links.</p>
      </header>
      {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
      <div className="grp-home">
        <section className="grp-panel" aria-labelledby="grp-mine">
          <div className="grp-board__bar">
            <h2 id="grp-mine">Your groups</h2>
            {groups?.length > 0 && <small className="grp-muted">{groups.length} of 10</small>}
          </div>
          {!groups ? <p className="grp-muted" role="status"><span className="acct-spinner" aria-hidden /> Loading…</p>
            : !groups.length ? <Empty title="No groups yet">Create one for your study circle, or join with an invite code from a friend.</Empty>
            : (
              <ul className="grp-list">
                {groups.map((g) => (
                  <li key={g.id}>
                    <Link to={`/groups/${g.id}`} className="grp-item">
                      <span className="grp-mark" aria-hidden>{initials(g.name)}</span>
                      <span className="grp-item__body">
                        <strong>{g.name}</strong>
                        <small>{plural(g.members, 'member')}{g.last_post ? ` · last post ${ago(g.last_post)}` : ''}</small>
                      </span>
                      {g.role === 'owner' ? <span className="grp-tag">Owner</span> : <span />}
                      <span className="grp-item__go"><Icon name="arrow" size={18} /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
        </section>
        <div className="grp-side">
          <CreateForm onDone={(id) => navigate(`/groups/${id}`)} />
          <JoinForm />
        </div>
      </div>
      <p className="grp-fine grp-fine--foot"><Icon name="lock" size={16} /><span>{PRIVACY} A group holds up to 50 members; you can be in up to 10 groups.</span></p>
    </>
  )
}

function CreateForm({ onDone }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const form = useRef(null)
  const notice = useRef(null)
  // the notice comes first; the group is made only after "Create group" there
  function ask(e) {
    e.preventDefault()
    setError('')
    notice.current.showModal()
  }
  async function create() {
    notice.current.close()
    const f = new FormData(form.current)
    setBusy(true)
    try { onDone(await api.createGroup(String(f.get('name')).trim(), String(f.get('about') || '').trim())) } catch (x) { setError(x.message); setBusy(false) }
  }
  return (
    <section className="grp-panel">
      <h2>Create a group</h2>
      <form ref={form} className="grp-form" onSubmit={ask}>
        <label className="field"><span className="field__label">Group name</span>
          <input name="name" required minLength={2} maxLength={60} placeholder="e.g. Prelims 2027 · Hyderabad" /></label>
        <label className="field"><span className="field__label">About <em>optional</em></span>
          <input name="about" maxLength={300} placeholder="e.g. 2 PYQ sets a day, weekly test on Sunday" /></label>
        {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
        <button className="btn btn--primary" disabled={busy}>{busy ? 'Creating…' : 'Create group'}</button>
      </form>
      <dialog ref={notice} className="grp-notice" aria-labelledby="grp-notice-title" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
        <div className="grp-notice__in">
          <h2 id="grp-notice-title">Before you create a group</h2>
          <dl>
            <div><dt><Icon name="users" size={18} />The site admin can see</dt><dd>The group’s name and its members’ names.</dd></div>
            <div><dt><Icon name="lock" size={18} />Not on the admin’s list</dt><dd>Your posts, shared links, email addresses and study progress.</dd></div>
          </dl>
          <div className="grp-actions">
            <button type="button" className="btn btn--primary" onClick={create}>Create group</button>
            <button type="button" className="btn" onClick={() => notice.current.close()}>Go back</button>
          </div>
        </div>
      </dialog>
    </section>
  )
}

// accepts a code or a whole invite link
function JoinForm() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  function submit(e) {
    e.preventDefault()
    const raw = String(new FormData(e.currentTarget).get('code') || '').trim()
    const code = (raw.match(/join\/([A-Za-z0-9]{8})/)?.[1] || raw).toUpperCase()
    if (!/^[A-Z0-9]{8}$/.test(code)) { setError('An invite code has 8 letters and digits, like 3F9A01BC.'); return }
    navigate(`/groups/join/${code}`)
  }
  return (
    <section className="grp-panel">
      <h2>Join with a code</h2>
      <form className="grp-form grp-form--row" onSubmit={submit}>
        <label className="field"><span className="field__label">Invite code or link</span>
          <input name="code" required autoComplete="off" spellCheck={false} placeholder="3F9A01BC" onChange={() => setError('')} /></label>
        <button className="btn">Find group</button>
      </form>
      {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
    </section>
  )
}

/* ------------------------------------------------------------------ an invite link */

function Join() {
  const { code } = useParams()
  const navigate = useNavigate()
  const [group, setGroup] = useState(undefined)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    let on = true
    api.previewGroup(code).then((g) => { if (on) setGroup(g) }).catch((e) => { if (on) { setError(e.message); setGroup(null) } })
    return () => { on = false }
  }, [code])
  async function join() {
    setBusy(true); setError('')
    try { navigate(`/groups/${await api.joinGroup(code)}`, { replace: true }) } catch (e) { setError(e.message); setBusy(false) }
  }
  return (
    <section className="grp-panel grp-invite">
      {group === undefined ? <p className="grp-muted" role="status"><span className="acct-spinner" aria-hidden /> Opening the invite…</p>
        : !group ? (
          <>
            <h1>Invite not found</h1>
            <p className="grp-muted">{error || 'This invite code does not match any group. The owner may have made a new link: ask them for it.'}</p>
            <Link className="btn" to="/groups">Your groups</Link>
          </>
        ) : (
          <>
            <span className="grp-mark grp-mark--lg" aria-hidden>{initials(group.name)}</span>
            <p className="grp-muted">You are invited to join</p>
            <h1>{group.name}</h1>
            {group.about && <p className="grp-about">{group.about}</p>}
            <p className="grp-meta"><span><Icon name="users" size={16} />{plural(group.members, 'member')}</span><span><Icon name="lock" size={16} />Private group</span></p>
            {group.is_member ? <Link className="btn btn--primary" to={`/groups/${group.id}`}>Open the group</Link> : (
              <>
                <p className="grp-consent">{PRIVACY}</p>
                {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
                <div className="grp-actions">
                  <button className="btn btn--primary" disabled={busy} onClick={join}>{busy ? 'Joining…' : 'Join the group'}</button>
                  <Link className="btn" to="/groups">Not now</Link>
                </div>
              </>
            )}
          </>
        )}
    </section>
  )
}

/* ------------------------------------------------------------------ a group */

const TABS = [['progress', 'Progress', 'chart'], ['feed', 'Posts', 'pen'], ['members', 'Members', 'users']]

function Group() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [group, setGroup] = useState(undefined)
  const [members, setMembers] = useState(null) // all-time progress rows double as the member list
  const [error, setError] = useState('')
  const [tab, setTab] = useState('progress')
  const [invite, setInvite] = useState(false)

  const reload = useCallback(async () => {
    try {
      const [g, m] = await Promise.all([api.loadGroup(id), api.groupProgress(id, null).catch(() => null)])
      setGroup(g); setMembers(m)
    } catch (e) { setError(e.message); setGroup(null) }
  }, [id])
  useEffect(() => { setGroup(undefined); setMembers(null); reload() }, [reload])

  if (group === undefined) return <p className="acct-loading" role="status"><span className="acct-spinner" aria-hidden /> Loading the group…</p>
  if (!group || !members) {
    return (
      <section className="grp-panel grp-invite">
        <h1>Group not available</h1>
        <p className="grp-muted">{error || 'This group does not exist, or you are not a member. Groups are visible to their members only.'}</p>
        <Link className="btn" to="/groups">Your groups</Link>
      </section>
    )
  }
  const me = members.find((m) => m.is_me)
  const owner = me?.role === 'owner'
  const names = Object.fromEntries(members.map((m) => [m.user_id, m.name]))

  return (
    <>
      <Link className="grp-back" to="/groups">All groups</Link>
      <header className="grp-head">
        <span className="grp-mark grp-mark--lg" aria-hidden>{initials(group.name)}</span>
        <div className="grp-head__who">
          <h1>{group.name}</h1>
          {group.about && <p className="grp-about">{group.about}</p>}
          <p className="grp-meta"><span><Icon name="users" size={16} />{plural(members.length, 'member')}</span><span><Icon name="lock" size={16} />Private</span>{owner && <span className="grp-tag">Owner</span>}</p>
        </div>
        <button className="btn btn--primary grp-head__invite" onClick={() => setInvite((v) => !v)} aria-expanded={invite}>{invite ? 'Close' : 'Invite members'}</button>
      </header>
      {invite && <Invite group={group} owner={owner} onReset={(code) => setGroup({ ...group, invite_code: code })} />}

      <div className="grp-tabs" role="tablist" aria-label="Group">
        {TABS.map(([k, label, icon]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}><Icon name={icon} size={17} />{label}</button>
        ))}
      </div>

      {tab === 'progress' && <><Board gid={id} allTime={members} /><Consistency gid={id} members={members} /></>}
      {tab === 'feed' && <Feed gid={id} names={names} me={me} owner={owner} />}
      {tab === 'members' && <Members group={group} members={members} owner={owner} reload={reload} onGone={() => navigate('/groups', { replace: true })} onRenamed={(g) => setGroup({ ...group, ...g })} />}
    </>
  )
}

function Invite({ group, owner, onReset }) {
  const link = api.inviteLink(group.invite_code)
  const [copied, setCopied] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function copy(text, what) {
    try { await navigator.clipboard.writeText(text); setCopied(what); setTimeout(() => setCopied(''), 1800) } catch { setError('Copy did not work here: select the link and copy it.') }
  }
  async function share() {
    try { await navigator.share({ title: group.name, text: `Join my UPSC study group "${group.name}" on UPSCAtlas`, url: link }) } catch { /* closed */ }
  }
  async function reset() {
    setBusy(true); setError('')
    try { onReset(await api.resetInvite(group.id)) } catch (e) { setError(e.message) }
    setBusy(false)
  }
  return (
    <section className="grp-panel grp-share">
      <h2>Invite members</h2>
      <p className="grp-share__lead">Anyone with this link or code can join, once they sign in. Share it only with people you want in the group.</p>
      <div className="grp-share__row">
        <input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Invite link" />
        <button className="btn btn--primary" onClick={() => copy(link, 'link')}>{copied === 'link' ? 'Copied' : 'Copy link'}</button>
        {typeof navigator !== 'undefined' && navigator.share && <button className="btn" onClick={share}>Share…</button>}
      </div>
      <p className="grp-muted">Code <button className="grp-code" onClick={() => copy(group.invite_code, 'code')} title="Copy the code">{group.invite_code}</button>{copied === 'code' && ' · copied'}
        {owner && <> · <ConfirmButton className="grp-linkbtn" busy={busy} label="Make a new link" confirm="Old link stops working. Make a new one?" onConfirm={reset} /></>}</p>
      {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
    </section>
  )
}

/* progress board */

const RANGES = [[7, 'This week'], [30, 'This month'], [null, 'All time']]
const SORTS = {
  pyq: ['PYQs answered', (r) => n(r.pyq)],
  tests: ['Timed tests', (r) => n(r.tests)],
  points: ['Practice points', (r) => n(r.points)],
  recall: ['Active Recall', (r) => n(r.recall)],
  topics: ['Topics revised', (r) => n(r.revised) * 1000 + n(r.read)],
  active: ['Last active', (r) => (r.last_active ? Date.parse(r.last_active) : 0)],
}

function Board({ gid, allTime }) {
  const [days, setDays] = useState(7)
  const [rows, setRows] = useState({ null: allTime })
  const [error, setError] = useState('')
  const [sort, setSort] = useState('pyq')
  useEffect(() => {
    if (rows[days]) return
    let on = true
    api.groupProgress(gid, days).then((r) => { if (on) setRows((x) => ({ ...x, [days]: r })) }).catch((e) => { if (on) setError(e.message) })
    return () => { on = false }
  }, [gid, days]) // eslint-disable-line react-hooks/exhaustive-deps
  const list = rows[days]
  const sorted = useMemo(() => list && [...list].sort((a, b) => SORTS[sort][1](b) - SORTS[sort][1](a)), [list, sort])
  const total = (k) => list.reduce((sum, r) => sum + n(r[k]), 0)
  return (
    <section className="grp-panel">
      <div className="grp-board__bar">
        <h2>Progress</h2>
        <div className="seg seg--inline" role="group" aria-label="Period">
          {RANGES.map(([d, label]) => <button key={label} type="button" className={days === d ? 'is-on' : ''} aria-pressed={days === d} onClick={() => setDays(d)}>{label}</button>)}
        </div>
      </div>
      {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
      {!sorted ? <p className="grp-muted" role="status"><span className="acct-spinner" aria-hidden /> Loading…</p> : (
        <>
          <dl className="grp-stats" aria-label="The whole group">
            {[['PYQs answered', total('pyq')], ['Timed tests', total('tests')], ['Practice points', total('points')], ['Active Recall', total('recall')]].map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{fmt(value)}</dd></div>
            ))}
          </dl>
          <div className="grp-board__bar grp-board__bar--sub">
            <h3>Members</h3>
            <label className="grp-sort">Sort by
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                {Object.entries(SORTS).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}
              </select>
            </label>
          </div>
          <div className="grp-table" role="table" aria-label="Members' progress">
            <div className="grp-tr grp-tr--head" role="row">
              <span role="columnheader">Member</span>
              <span role="columnheader">PYQs</span>
              <span role="columnheader">Timed tests</span>
              <span role="columnheader">Practice points</span>
              <span role="columnheader">Active Recall</span>
              <span role="columnheader">Topics read</span>
              <span role="columnheader">Last active</span>
            </div>
            {sorted.map((r) => (
              <div key={r.user_id} className={`grp-tr${r.is_me ? ' is-me' : ''}`} role="row">
                <span role="cell" className="grp-td-name"><span className="grp-mark grp-mark--sm" aria-hidden>{initials(r.name)}</span><span className="grp-name">{r.name}</span>{r.is_me && <em className="grp-you">You</em>}</span>
                <span role="cell" data-l="PYQs"><b>{fmt(r.pyq)}</b></span>
                <span role="cell" data-l="Timed tests"><b>{fmt(r.tests)}</b>{n(r.test_attempted) > 0 && <small>{pct(r.test_correct, r.test_attempted)} correct</small>}</span>
                <span role="cell" data-l="Practice points"><b>{fmt(r.points)}</b>{n(r.answered) > 0 && <small>{pct(r.correct, r.answered)} correct</small>}</span>
                <span role="cell" data-l="Active Recall"><b>{fmt(r.recall)}</b></span>
                <span role="cell" data-l="Topics read"><b>{fmt(r.read)}</b>{n(r.revised) > 0 && <small>{fmt(r.revised)} revised</small>}</span>
                <span role="cell" data-l="Last active" className="grp-td-when">{r.last_active ? ago(r.last_active) : '–'}</span>
              </div>
            ))}
          </div>
          <p className="grp-fine">Counts come from each member’s account: PYQs answered in practice, finished timed tests, Practice rounds (map games and Polity Recall), Active Recall questions viewed, and planner topics marked read or revised. {days ? `Only activity in the last ${days} days is counted.` : ''}</p>
        </>
      )}
    </section>
  )
}

/* consistency: everyone's last 12 weeks */

function Consistency({ gid, members }) {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let on = true
    api.groupCalendar(gid).then((r) => { if (on) setRows(r || []) }).catch((e) => { if (on) { setError(e.setup ? 'The consistency calendar is being set up.' : e.message); setRows([]) } })
    return () => { on = false }
  }, [gid])
  const cards = useMemo(() => {
    if (!rows) return null
    const by = {}
    for (const r of rows) (by[r.user_id] ||= []).push(r)
    return members.map((m) => {
      const days = toDays(by[m.user_id])
      return { m, days, s: summarise(days, 84) }
    }).sort((a, b) => b.s.consistency - a.s.consistency || b.s.week - a.s.week)
  }, [rows, members])
  return (
    <section className="grp-panel">
      <div className="grp-board__bar">
        <h2>Consistency <small className="grp-muted">last 12 weeks</small></h2>
        <Legend />
      </div>
      {error && <p className="grp-muted">{error}</p>}
      {!cards ? <p className="grp-muted" role="status"><span className="acct-spinner" aria-hidden /> Loading…</p> : (
        <ul className="grp-cons">
          {cards.map(({ m, days, s }) => (
            <li key={m.user_id} className={m.is_me ? 'is-me' : ''}>
              <ConsistencyMeter value={s.consistency} size={64} label={false} />
              <div className="grp-cons__who">
                <strong>{m.name}{m.is_me && <em className="grp-you">You</em>}</strong>
                <small>{s.current ? `${s.current}-day streak` : 'No streak'} · {s.last30} of 30 days active</small>
                <small>{fmtTime(s.week)} this week · {fmtTime(s.today)} today</small>
              </div>
              <div className="grp-cons__map"><Heatmap days={days} weeks={12} cell={10} gap={3} labels={false} /></div>
            </li>
          ))}
        </ul>
      )}
      <p className="grp-fine">The ring is consistency: the share of the last 30 days each member was active. Time counts while a member has UPSCAtlas open and is using it.</p>
    </section>
  )
}

/* updates and resources */

const KINDS = [['update', 'Progress update'], ['link', 'Resource link'], ['note', 'Note or tip']]
const SUBJECTS = ['Polity', 'History', 'Geography', 'Economy', 'Environment', 'Science & Tech', 'Art & Culture', 'International Relations', 'Current Affairs', 'CSAT', 'Ethics', 'Essay', 'Optional', 'General']

function Feed({ gid, names, me, owner }) {
  const [posts, setPosts] = useState(null)
  const [more, setMore] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  useEffect(() => {
    let on = true
    api.loadPosts(gid).then((p) => { if (on) { setPosts(p); setMore(p.length === 30) } }).catch((e) => { if (on) { setError(e.message); setPosts([]) } })
    return () => { on = false }
  }, [gid])
  async function older() {
    try { const p = await api.loadPosts(gid, posts[posts.length - 1].id); setPosts([...posts, ...p]); setMore(p.length === 30) } catch (e) { setError(e.message) }
  }
  async function remove(id) {
    try { await api.removePost(id); setPosts((p) => p.filter((x) => x.id !== id)) } catch (e) { setError(e.message) }
  }
  const shown = posts && (filter === 'all' ? posts : posts.filter((p) => (filter === 'resources' ? p.kind !== 'update' : p.kind === 'update')))
  return (
    <div className="grp-feed">
      <Composer gid={gid} onPosted={(p) => setPosts((x) => [p, ...(x || [])])} />
      <section className="grp-panel">
        <div className="grp-board__bar">
          <h2>Posts</h2>
          <div className="seg seg--inline" role="group" aria-label="Show">
            {[['all', 'All'], ['updates', 'Updates'], ['resources', 'Resources']].map(([k, label]) => (
              <button key={k} type="button" className={filter === k ? 'is-on' : ''} aria-pressed={filter === k} onClick={() => setFilter(k)}>{label}</button>
            ))}
          </div>
        </div>
        {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
        {!shown ? <p className="grp-muted" role="status"><span className="acct-spinner" aria-hidden /> Loading…</p>
          : !shown.length ? <Empty icon="pen" title="No posts yet">Post what you finished today, or share a good resource.</Empty>
          : (
            <ul className="grp-posts">
              {shown.map((p) => (
                <li key={p.id} className="grp-post">
                  <span className="grp-mark grp-mark--sm" aria-hidden>{initials(names[p.user_id] || '?')}</span>
                  <div className="grp-post__main">
                  <div className="grp-post__meta">
                    <strong>{p.user_id === me?.user_id ? 'You' : names[p.user_id] || 'Former member'}</strong>
                    <span className="grp-post__kind">{KINDS.find(([k]) => k === p.kind)?.[1]}</span>
                    {p.subject && <span className="chip-soft">{p.subject}</span>}
                    <time dateTime={p.created_at} title={new Date(p.created_at).toLocaleString('en-IN')}>{ago(p.created_at)}</time>
                    {(p.user_id === me?.user_id || owner) && <ConfirmButton className="grp-linkbtn grp-post__del" label="Delete" confirm="Delete this post?" onConfirm={() => remove(p.id)} />}
                  </div>
                  {p.kind === 'link' && <a className="grp-post__link" href={p.url} target="_blank" rel="noopener noreferrer nofollow ugc">{p.title || p.url}<span aria-hidden> ↗</span><small>{host(p.url)}</small></a>}
                  {p.kind !== 'link' && p.title && <p className="grp-post__title">{p.title}</p>}
                  {p.body && <p className="grp-post__body">{p.body}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        {more && filter === 'all' && <button className="btn grp-more" onClick={older}>Show older posts</button>}
      </section>
    </div>
  )
}

function Composer({ gid, onPosted }) {
  const [kind, setKind] = useState('update')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const text = (k) => String(f.get(k) || '').trim() || null
    let url = text('url')
    if (kind === 'link') {
      if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`
      try { const u = new URL(url); if (!/^https?:$/.test(u.protocol)) throw new Error() } catch { setError('Enter a web address, like https://example.com/notes.'); return }
    }
    const post = { kind, subject: text('subject'), title: kind === 'update' ? null : text('title'), body: text('body') || '', url: kind === 'link' ? url : null }
    if (kind !== 'link' && !post.body) { setError('Write something first.'); return }
    setBusy(true); setError('')
    try { onPosted(await api.addPost(gid, post)); form.reset() } catch (x) { setError(x.message) }
    setBusy(false)
  }
  return (
    <section className="grp-panel">
      <h2>Post to the group</h2>
      <div className="lb__tabs grp-kinds" role="tablist" aria-label="Kind of post">
        {KINDS.map(([k, label]) => <button key={k} type="button" role="tab" aria-selected={kind === k} className={kind === k ? 'is-on' : ''} onClick={() => { setKind(k); setError('') }}>{label}</button>)}
      </div>
      <form className="grp-form" onSubmit={submit}>
        {kind === 'link' && (
          <div className="field__row">
            <label className="field"><span className="field__label">Link</span><input name="url" required maxLength={500} inputMode="url" placeholder="https://…" /></label>
            <label className="field"><span className="field__label">Title</span><input name="title" required maxLength={120} placeholder="e.g. PIB summary: Budget 2027" /></label>
          </div>
        )}
        {kind === 'note' && <label className="field"><span className="field__label">Title <em>optional</em></span><input name="title" maxLength={120} placeholder="e.g. Trick for Schedules" /></label>}
        <label className="field"><span className="field__label">{kind === 'update' ? 'What did you finish?' : kind === 'link' ? 'Why it is useful' : 'Note'}{kind === 'link' && <em> optional</em>}</span>
          <textarea name="body" rows={kind === 'note' ? 4 : 2} maxLength={2000} required={kind !== 'link'}
            placeholder={kind === 'update' ? 'e.g. Laxmikant ch 10–12 done, 2 PYQ sets, revised Schedules' : kind === 'link' ? 'e.g. Clear tables of all the committees' : 'Share a tip, a mnemonic or a summary'} /></label>
        <div className="grp-form__foot">
          <label className="grp-sort">Subject
            <select name="subject" defaultValue=""><option value="">None</option>{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
          <button className="btn btn--primary" disabled={busy}>{busy ? 'Posting…' : 'Post'}</button>
        </div>
        {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
      </form>
    </section>
  )
}

/* members and settings */

function Members({ group, members, owner, reload, onGone, onRenamed }) {
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  async function act(fn) {
    setBusy(true); setError('')
    try { await fn() } catch (e) { setError(e.message) }
    setBusy(false)
  }
  async function save(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const name = String(f.get('name')).trim(), about = String(f.get('about') || '').trim()
    await act(async () => { await api.updateGroup(group.id, name, about); onRenamed({ name, about }); setSaved(true); setTimeout(() => setSaved(false), 1800) })
  }
  const sorted = [...members].sort((a, b) => (a.role === b.role ? Date.parse(a.joined_at) - Date.parse(b.joined_at) : a.role === 'owner' ? -1 : 1))
  return (
    <div className="grp-feed">
      <section className="grp-panel">
        <h2>{plural(members.length, 'member')} <small className="grp-muted">of 50</small></h2>
        {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
        <ul className="grp-members">
          {sorted.map((m) => (
            <li key={m.user_id}>
              <span className="grp-mark grp-mark--sm" aria-hidden>{initials(m.name)}</span>
              <span className="grp-item__body"><strong>{m.name}{m.is_me && <em className="grp-you">You</em>}</strong><small>Joined {new Date(m.joined_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</small></span>
              {m.role === 'owner' && <span className="grp-tag">Owner</span>}
              {owner && !m.is_me && <ConfirmButton className="grp-linkbtn" busy={busy} label="Remove" confirm={`Remove ${m.name}?`} onConfirm={() => act(async () => { await api.removeMember(group.id, m.user_id); await reload() })} />}
            </li>
          ))}
        </ul>
      </section>
      {owner && (
        <section className="grp-panel">
          <h2>Group settings</h2>
          <form className="grp-form" onSubmit={save}>
            <label className="field"><span className="field__label">Group name</span><input name="name" required minLength={2} maxLength={60} defaultValue={group.name} /></label>
            <label className="field"><span className="field__label">About <em>optional</em></span><input name="about" maxLength={300} defaultValue={group.about} /></label>
            <div className="grp-actions"><button className="btn btn--primary" disabled={busy}>{saved ? 'Saved' : 'Save'}</button></div>
          </form>
        </section>
      )}
      <section className="grp-panel grp-danger">
        <h2>Leave{owner ? ' or delete' : ''}</h2>
        <p className="grp-muted">{owner ? (members.length > 1 ? 'If you leave, the member who joined earliest becomes the owner. ' : 'You are the only member: leaving deletes the group. ') : 'You can join again later with an invite link. '}
          Your posts stay in the group until someone deletes them.</p>
        <div className="grp-actions">
          <ConfirmButton className="btn" busy={busy} label="Leave group" confirm="Yes, leave" onConfirm={() => act(async () => { await api.leaveGroup(group.id); onGone() })} />
          {owner && <ConfirmButton className="btn grp-btn-danger" busy={busy} label="Delete group" confirm="Delete it for everyone?" onConfirm={() => act(async () => { await api.deleteGroup(group.id); onGone() })} />}
        </div>
      </section>
    </div>
  )
}

function Empty({ icon = 'users', title, children }) {
  return (
    <div className="grp-none">
      <span className="grp-mark" aria-hidden><Icon name={icon} size={20} /></span>
      <strong>{title}</strong>
      <p className="grp-muted">{children}</p>
    </div>
  )
}

// two-step button for anything that can't be undone
function ConfirmButton({ label, confirm, onConfirm, className = '', busy }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => { if (!armed) return; const t = setTimeout(() => setArmed(false), 4000); return () => clearTimeout(t) }, [armed])
  return (
    <button type="button" className={`${className}${armed ? ' is-armed' : ''}`} disabled={busy}
      onClick={() => { if (armed) { setArmed(false); onConfirm() } else setArmed(true) }}>
      {armed ? confirm : label}
    </button>
  )
}

/* ------------------------------------------------------------------ helpers */

const n = (v) => Number(v) || 0
const fmt = (v) => n(v).toLocaleString('en-IN')
const pct = (a, b) => `${Math.round((n(a) / n(b)) * 100)}%`
const plural = (count, word) => `${n(count)} ${word}${n(count) === 1 ? '' : 's'}`
const initials = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?'
function host(url) { try { return new URL(url).hostname.replace(/^www\./, '') } catch { return '' } }
function ago(when) {
  const s = Math.max(0, (Date.now() - Date.parse(when)) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  if (s < 86400 * 7) { const d = Math.floor(s / 86400); return d === 1 ? 'yesterday' : `${d} days ago` }
  return new Date(when).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}
