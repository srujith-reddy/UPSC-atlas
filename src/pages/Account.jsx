import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '../AccountContext.jsx'
import { loadLeaderboard, loadMyActivity, loadMyCalendar, localActivity } from '../progress.js'
import { ActivityPanel, toDays } from '../activity/ActivityCalendar.jsx'
import { unsavedToday } from '../studyTime.js'
import { OPTIONAL_LITERATURES, OPTIONAL_SUBJECTS } from '../optionals.js'

export default function Account() {
  const { user, loading, configured, recovering } = useAccount()
  const body = !configured ? <AuthShell><Unavailable /></AuthShell>
    : loading ? <p className="acct-loading" role="status"><span className="acct-spinner" aria-hidden /> Loading your account…</p>
    : recovering ? <AuthShell><NewPassword /></AuthShell>
    : user ? <Progress key={user.id} />
    : <AuthShell><AccountForm /></AuthShell>
  return <div className={`page account${user && !recovering ? ' account--dash' : ''}`}>{body}</div>
}

// Sign-in, sign-up and password screens: a brand panel beside the form.
export function AuthShell({ children }) {
  return (
    <div className="auth">
      <aside className="auth__brand" aria-hidden>
        <span className="auth__mark"><svg viewBox="0 0 32 32" width="18" height="18"><path d="M7 24 L16 7 L25 24 Z" fill="currentColor" /></svg></span>
        <p className="auth__eyebrow">UPSCAtlas account</p>
        <h2 className="auth__pitch">Your preparation, saved and in sync.</h2>
        <ul className="auth__points">
          <li><Check />PYQ practice answers on every device</li>
          <li><Check />History of every timed test</li>
          <li><Check />Free. Only your name and email</li>
        </ul>
        <img className="auth__art" src="/art/essentials-world.svg" alt="" />
      </aside>
      <div className="auth__main">{children}</div>
    </div>
  )
}

function Check() {
  return <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

function Unavailable() {
  return (
    <section className="auth__card">
      <h1 className="auth__title">Accounts are coming soon</h1>
      <p className="auth__sub">You can use every page as a guest: practice answers stay in this browser.</p>
      <Link className="btn btn--primary auth__submit" to="/">Continue as guest</Link>
    </section>
  )
}

const ACTIONS = { signin: 'Sign in', signup: 'Create account' }

export function AccountForm() {
  const { authenticate } = useAccount()
  // /account?signup=1 (from the save-your-progress prompt) opens on Create account
  const [action, setAction] = useState(() => (new URLSearchParams(window.location.search).has('signup') ? 'signup' : 'signin')) // signin | signup | forgot
  const [verification, setVerification] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const signingUp = action === 'signup'
  const forgot = action === 'forgot'

  const switchTo = (next) => { setAction(next); setError(''); setMessage('') }

  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const result = await authenticate(action, Object.fromEntries(form))
      if (result.verification) setVerification(result.verification)
      if (forgot) setMessage('If an account exists for this email, a link to set a new password is on its way. Open it on this device.')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  if (verification) {
    return <VerifyEmail verification={verification} onBack={() => { setError(''); setVerification(null) }} />
  }

  return (
    <section className="auth__card">
      <h1 className="auth__title">{forgot ? 'Reset your password' : signingUp ? 'Create your account' : 'Welcome back'}</h1>
      <p className="auth__sub">{forgot ? 'Enter your account email and we will send you a link to set a new password.'
        : signingUp ? 'Takes a few seconds. Your progress starts saving right away.'
        : 'Sign in to pick up your practice and test history where you left off.'}</p>
      {!forgot && (
        <div className="seg auth__seg" role="group" aria-label="Account action">
          {Object.entries(ACTIONS).map(([item, label]) => (
            <button type="button" key={item} className={action === item ? 'is-on' : ''} aria-pressed={action === item}
              disabled={busy} onClick={() => switchTo(item)}>
              {label}
            </button>
          ))}
        </div>
      )}
      <form className="account__form" key={action} onSubmit={submit}>
        {signingUp && <ProfileFields />}
        <Field label="Email"><input name="email" autoComplete="email" type="email" required maxLength={254} placeholder="you@example.com" /></Field>
        {!forgot && (
          <Field label="Password" hint={signingUp ? 'At least 8 characters.' : null}>
            <PasswordInput name="password" autoComplete={signingUp ? 'new-password' : 'current-password'}
              minLength={signingUp ? 8 : undefined} />
          </Field>
        )}
        {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
        {message && <p className="auth__msg" role="status">{message}</p>}
        <button className="btn btn--primary auth__submit" disabled={busy}>
          {busy ? <><span className="acct-spinner" aria-hidden /> Please wait…</> : forgot ? 'Send reset link' : ACTIONS[action]}
        </button>
      </form>
      {/* "Forgot password?" is hidden: without an email sender, reset emails don't reach users.
          To bring it back once SMTP is set up in Supabase, show a button that calls switchTo('forgot'). */}
      <div className="auth__divider"><span>or</span></div>
      <Link className="auth__guest" to="/">Continue as guest <span aria-hidden>→</span></Link>
      <p className="auth__fine">Guest practice stays in this browser only.</p>
    </section>
  )
}

function Field({ label, hint, optional, children }) {
  return (
    <label className="field">
      <span className="field__label">{label}{optional && <em> optional</em>}</span>
      {children}
      {hint && <small className="field__hint">{hint}</small>}
    </label>
  )
}

function PasswordInput(props) {
  const [shown, setShown] = useState(false)
  return (
    <span className="field__pw">
      <input {...props} type={shown ? 'text' : 'password'} required maxLength={128} />
      <button type="button" className="field__reveal" onClick={() => setShown((v) => !v)}
        aria-label={shown ? 'Hide password' : 'Show password'} aria-pressed={shown}>
        {shown ? 'Hide' : 'Show'}
      </button>
    </span>
  )
}

function ProfileFields() {
  return (
    <>
      <Field label="Name"><input name="name" autoComplete="name" required maxLength={100} placeholder="Your name" /></Field>
      <div className="field__row">
        <Field label="UPSC attempts" optional><input name="upscAttempts" type="number" min={0} max={99} step={1} placeholder="0" /></Field>
        <Field label="Optional subject" optional>
          <select name="optionalSubject" defaultValue="">
            <option value="">Not decided yet</option>
            <optgroup label="Subjects">{OPTIONAL_SUBJECTS.map((s) => <option key={s}>{s}</option>)}</optgroup>
            <optgroup label="Literature">{OPTIONAL_LITERATURES.map((s) => <option key={s}>{s}</option>)}</optgroup>
          </select>
        </Field>
      </div>
    </>
  )
}

function VerifyEmail({ verification, onBack }) {
  const { authenticate } = useAccount()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function request(action, body) {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await authenticate(action, { ...body, verificationEmail: verification.email })
      if (action === 'resend') setMessage('A new email was sent.')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="auth__card" aria-labelledby="verify-email-title">
      <h1 className="auth__title" id="verify-email-title">Verify your email</h1>
      <p className="auth__sub">We sent an email to <strong>{verification.email}</strong>. Enter the code from it below, or open the link in it
        on this device. Check your spam folder if it has not arrived.</p>
      <form className="account__form" onSubmit={(event) => {
        event.preventDefault()
        request('verify', Object.fromEntries(new FormData(event.currentTarget)))
      }}>
        <Field label="Verification code">
          <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} required />
        </Field>
        {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
        {message && <p className="auth__msg" role="status">{message}</p>}
        <button className="btn btn--primary auth__submit" disabled={busy}>{busy ? 'Please wait…' : 'Verify email'}</button>
      </form>
      <div className="account__verify-actions">
        <button className="btn" type="button" disabled={busy} onClick={() => request('resend')}>Resend email</button>
        <button className="btn" type="button" disabled={busy} onClick={onBack}>Back</button>
      </div>
    </section>
  )
}

function NewPassword() {
  const { authenticate } = useAccount()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    const { password, confirm } = Object.fromEntries(new FormData(event.currentTarget))
    if (password !== confirm) { setError('The two passwords do not match.'); return }
    setBusy(true)
    setError('')
    try {
      await authenticate('newPassword', { password })
    } catch (failure) {
      setError(failure.message)
      setBusy(false)
    }
  }

  return (
    <section className="auth__card">
      <h1 className="auth__title">Set a new password</h1>
      <p className="auth__sub">Choose a new password for your account.</p>
      <form className="account__form" onSubmit={submit}>
        <Field label="New password" hint="At least 8 characters."><PasswordInput name="password" autoComplete="new-password" minLength={8} /></Field>
        <Field label="Repeat the new password"><PasswordInput name="confirm" autoComplete="new-password" minLength={8} /></Field>
        {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
        <button className="btn btn--primary auth__submit" disabled={busy}>{busy ? 'Please wait…' : 'Save new password'}</button>
      </form>
    </section>
  )
}

function Progress() {
  const { user, practice, signOut, loadTests } = useAccount()
  const answered = Object.keys(practice).length
  const [tests, setTests] = useState(null)
  const [historyError, setHistoryError] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    loadTests().then((result) => {
      if (active) setTests(result)
    }).catch((failure) => { if (active) setHistoryError(failure.message) })
    return () => { active = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function logout() {
    setBusy(true)
    setError('')
    try {
      await signOut()
    } catch (failure) {
      setError(failure.message)
      setBusy(false)
    }
  }

  const done = tests || []
  const stats = summarise(done)
  const initials = (user.name || user.email || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

  return (
    <div className="dash">
      <header className="dash__head">
        <div className="dash__avatar" aria-hidden>{initials}</div>
        <div className="dash__who">
          <p className="dash__eyebrow">My progress</p>
          <h1 className="dash__name">{user.name || 'Your account'}</h1>
          <p className="dash__email">{user.email}</p>
          {(user.upscAttempts !== null || user.optionalSubject) && (
            <div className="dash__chips">
              {user.upscAttempts !== null && <span className="chip-soft">{user.upscAttempts} UPSC {user.upscAttempts === 1 ? 'attempt' : 'attempts'}</span>}
              {user.optionalSubject && <span className="chip-soft">Optional: {user.optionalSubject}</span>}
            </div>
          )}
        </div>
        <button className="btn dash__out" disabled={busy} onClick={logout}>{busy ? 'Signing out…' : 'Sign out'}</button>
      </header>
      {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}

      <section className="dash__stats" aria-label="Summary">
        <Stat label="PYQs practised" value={answered.toLocaleString('en-IN')} note="answered in practice mode" />
        <Stat label="Timed tests" value={tests ? done.length : '…'} note={stats.last ? `last on ${fmtDate(stats.last)}` : 'none yet'} />
        <Stat label="Accuracy" value={stats.accuracy === null ? '–' : `${stats.accuracy}%`} note="correct of attempted, in tests" tone={stats.accuracy === null ? '' : stats.accuracy >= 60 ? 'good' : stats.accuracy >= 40 ? 'mid' : 'low'} />
        <Stat label="Best test score" value={stats.best ? `${stats.best.pct}%` : '–'} note={stats.best ? `${stats.best.label}, UPSC marking` : 'after your first test'} />
      </section>

      <Activity answered={answered + done.reduce((sum, t) => sum + (t.attempted || 0), 0)} />
      <MyCalendar uid={user.id} />
      <Leaderboards />

      <section className="dash__panel">
        <div className="dash__panelhead">
          <h2>Recent timed tests</h2>
          <Link className="dash__link" to="/prelims/pyq/test">Take a test <span aria-hidden>→</span></Link>
        </div>
        {historyError ? <p className="auth__msg auth__msg--error" role="alert">{historyError}</p>
          : !tests ? <p className="dash__empty" role="status"><span className="acct-spinner" aria-hidden /> Loading tests…</p>
          : !tests.length ? (
            <div className="dash__empty">
              <p>No timed tests yet. Finished tests appear here with your score, accuracy and time.</p>
              <Link className="btn btn--primary" to="/prelims/pyq/test">Start a timed test</Link>
            </div>
          ) : (
            <ul className="dash__tests">
              {tests.map((test) => <TestRow key={test.id} test={test} />)}
            </ul>
          )}
      </section>

      <section className="dash__next" aria-label="Continue">
        <Link to="/prelims/pyq" className="dash__card">
          <strong>Practise PYQs</strong><span>Prelims questions by year and topic, with answers saved here.</span>
        </Link>
        <Link to="/prelims/pyq/test" className="dash__card">
          <strong>Timed test</strong><span>GS or CSAT questions against the clock, scored the UPSC way.</span>
        </Link>
        <Link to="/groups" className="dash__card">
          <strong>Study groups</strong><span>Private groups: see friends’ progress, share updates and resources.</span>
        </Link>
      </section>
    </div>
  )
}

// Practice outside the PYQ bank: Active Recall questions viewed and Practice rounds (map games, Polity Recall)
function Activity({ answered }) {
  const local = useMemo(() => localActivity(), [])
  const [server, setServer] = useState(null)
  useEffect(() => {
    let active = true
    loadMyActivity().then((r) => { if (active && r) setServer(r) }).catch(() => {})
    return () => { active = false }
  }, [])
  // the account's count once the server has it; until then (or before the database is set up) this browser's
  const recall = Math.max(Number(server?.recall ?? 0), local.recallSeen)
  const rounds = Math.max(Number(server?.rounds ?? 0), local.rounds)
  const points = Math.max(Number(server?.points ?? 0), local.points)
  const correct = Number(server?.answered ?? 0) >= local.answered ? Number(server?.correct ?? 0) : local.correct
  const total = Math.max(Number(server?.answered ?? 0), local.answered)
  return (
    <section className="dash__stats dash__stats--activity" aria-label="Practice activity">
      <Stat label="Active Recall" value={recall.toLocaleString('en-IN')} note="questions viewed" />
      <Stat label="Practice rounds" value={rounds.toLocaleString('en-IN')} note="map games and Polity Recall" />
      <Stat label="Practice points" value={points.toLocaleString('en-IN')} note={total ? `${Math.round((correct / total) * 100)}% correct of ${total.toLocaleString('en-IN')}` : 'play a round to start'} />
      <Stat label="PYQs answered" value={answered.toLocaleString('en-IN')} note="practice and tests; counts towards the PYQ board" />
    </section>
  )
}

// the activity calendar, consistency and time studied
function MyCalendar({ uid }) {
  const [days, setDays] = useState({})
  const [error, setError] = useState('')
  const [extra, setExtra] = useState(() => unsavedToday(uid))
  useEffect(() => {
    let active = true
    const load = () => loadMyCalendar().then((r) => { if (active) { setDays(toDays(r)); setExtra(unsavedToday(uid)) } })
      .catch(() => { if (active) setError('The calendar is being set up. Your activity is still being counted.') })
    load()
    const t = setInterval(load, 120_000)
    return () => { active = false; clearInterval(t) }
  }, [uid])
  return <ActivityPanel days={days} extraToday={extra} error={error} />
}

// id, tab name, unit beside each number (kept short so names fit on phones), what the board counts
const BOARDS = [
  ['pyq', 'PYQs', 'answered', '/prelims/pyq', 'PYQs answered in practice and timed tests'],
  ['recall', 'Active Recall', 'viewed', '/prelims/active-recall', 'Active Recall questions viewed'],
  ['practice', 'Practice', 'points', '/prelims/practice', 'Points from map games and Polity Recall'],
]

function Leaderboards() {
  const { user, setLeaderboardHidden } = useAccount()
  const [board, setBoard] = useState('pyq')
  const [rows, setRows] = useState({})
  const [failed, setFailed] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    if (rows[board] || failed[board]) return
    let active = true
    loadLeaderboard(board)
      .then((r) => { if (active) setRows((x) => ({ ...x, [board]: r || [] })) })
      .catch(() => { if (active) setFailed((x) => ({ ...x, [board]: true })) })
    return () => { active = false }
  }, [board]) // eslint-disable-line react-hooks/exhaustive-deps
  const [, label, unit, to, about] = BOARDS.find(([id]) => id === board)
  const list = rows[board]
  async function toggleHidden() {
    setBusy(true); setError('')
    try { await setLeaderboardHidden(!user.leaderboardHidden); setRows({}); setFailed({}) } catch (e) { setError(e.message) }
    setBusy(false)
  }
  return (
    <section className="dash__panel lb">
      <div className="dash__panelhead">
        <h2>Leaderboards</h2>
        <label className="lb__privacy">
          <input type="checkbox" checked={!user.leaderboardHidden} disabled={busy} onChange={toggleHidden} />
          <span>Show me ({shortName(user.name)})</span>
        </label>
      </div>
      <div className="lb__tabs" role="tablist" aria-label="Leaderboard">
        {BOARDS.map(([id, name]) => (
          <button key={id} type="button" role="tab" aria-selected={board === id} className={board === id ? 'is-on' : ''} onClick={() => setBoard(id)}>{name}</button>
        ))}
      </div>
      <p className="lb__about">{about}</p>
      {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
      {failed[board] ? <p className="dash__empty">Leaderboards are not available yet. Your own counts above are still kept.</p>
        : !list ? <p className="dash__empty" role="status"><span className="acct-spinner" aria-hidden /> Loading…</p>
        : !list.length ? (
          <div className="dash__empty"><p>No one is on the {label} board yet. Be the first.</p><Link className="btn btn--primary" to={to}>Start</Link></div>
        ) : (
          <ol className="lb__list">
            {list.map((r) => (
              <li key={`${r.rank}-${r.name}-${r.is_me}`} className={`lb__row${r.is_me ? ' is-me' : ''}${r.rank <= 3 ? ` is-top is-top${r.rank}` : ''}`}>
                <span className="lb__rank">{r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : `#${r.rank}`}</span>
                <span className="lb__name">{r.name}{r.is_me && <em>You</em>}</span>
                <span className="lb__value">{Number(r.value).toLocaleString('en-IN')} <small>{unit}</small></span>
              </li>
            ))}
          </ol>
        )}
      <p className="lb__note">Boards show a first name and initial only. {user.leaderboardHidden ? 'You are hidden from them.' : 'Untick “Show me” to leave them.'}</p>
    </section>
  )
}

function shortName(name = '') {
  const [first = 'Aspirant', second] = name.trim().split(/\s+/)
  return second ? `${first} ${second[0]}.` : first
}

// UPSC Prelims marking: GS +2, CSAT +2.5 per correct answer; a third of that deducted per wrong answer.
const MARKS = { gs: 2, csat: 2.5 }

function score(test) {
  const per = MARKS[test.paper] ?? 2
  const marks = test.correct * per - test.incorrect * (per / 3)
  const max = test.total * per
  return { marks: Math.round(marks * 100) / 100, max, pct: max ? Math.round((marks / max) * 100) : 0 }
}

function summarise(tests) {
  const attempted = tests.reduce((n, t) => n + t.correct + t.incorrect, 0)
  const correct = tests.reduce((n, t) => n + t.correct, 0)
  const best = tests.map((t) => ({ ...score(t), label: t.paper === 'csat' ? 'CSAT' : 'GS' })).sort((a, b) => b.pct - a.pct)[0] || null
  return { accuracy: attempted ? Math.round((correct / attempted) * 100) : null, best, last: tests[0]?.completedAt ?? null }
}

function fmtDate(ms) {
  return new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function fmtTime(seconds) {
  if (!Number.isFinite(seconds)) return null
  const h = Math.floor(seconds / 3600), m = Math.round((seconds % 3600) / 60)
  return h ? `${h} h ${m} min` : `${m} min`
}

function Stat({ label, value, note, tone = '' }) {
  return (
    <div className={`stat${tone ? ` stat--${tone}` : ''}`}>
      <span className="stat__label">{label}</span>
      <strong className="stat__value">{value}</strong>
      <span className="stat__note">{note}</span>
    </div>
  )
}

function TestRow({ test }) {
  const s = score(test)
  const skipped = Math.max(0, test.total - test.correct - test.incorrect)
  const pct = (n) => `${test.total ? (n / test.total) * 100 : 0}%`
  const time = fmtTime(test.elapsed)
  return (
    <li className="trow">
      <div className="trow__top">
        <span className={`trow__paper trow__paper--${test.paper === 'csat' ? 'csat' : 'gs'}`}>{test.paper === 'csat' ? 'CSAT' : 'GS'}</span>
        <strong className="trow__title">{test.paper === 'csat' ? 'CSAT Paper II' : 'General Studies Paper I'}</strong>
        <time className="trow__date" dateTime={new Date(test.completedAt).toISOString()}>{fmtDate(test.completedAt)}</time>
      </div>
      <div className="trow__bar" role="img" aria-label={`${test.correct} correct, ${test.incorrect} incorrect, ${skipped} not attempted`}>
        <span className="trow__ok" style={{ width: pct(test.correct) }} />
        <span className="trow__bad" style={{ width: pct(test.incorrect) }} />
      </div>
      <div className="trow__meta">
        <span><i className="dot dot--ok" />{test.correct} correct</span>
        <span><i className="dot dot--bad" />{test.incorrect} wrong</span>
        <span><i className="dot" />{skipped} skipped</span>
        {time && <span>{time}</span>}
        <span className="trow__score">{s.marks} / {s.max} <em>({s.pct}%)</em></span>
      </div>
    </li>
  )
}
