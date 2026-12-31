import logo from '../logo.svg'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAccount } from '../AccountContext.jsx'
import { loadLeaderboard, loadMyActivity, loadMyCalendar, localActivity } from '../progress.js'
import { ActivityPanel, toDays } from '../activity/ActivityCalendar.jsx'
import { unsavedToday } from '../studyTime.js'
import { groupProgress, myGroups } from '../groups/api.js'
import { OPTIONAL_LITERATURES, OPTIONAL_SUBJECTS } from '../optionals.js'
import { clearProblem, signInProblem, takePage, useAuthOptions } from '../authOptions.js'
import './account.css'

export default function Account() {
  const { user, loading, configured, recovering } = useAccount()
  const navigate = useNavigate()
  // back from Google: on to the page they were on
  useEffect(() => {
    if (!user || recovering) return
    const page = takePage()
    if (page) navigate(page, { replace: true })
  }, [user, recovering, navigate])
  const body = !configured ? <AuthShell><Unavailable /></AuthShell>
    : loading ? <p className="acct-loading" role="status"><span className="acct-spinner" aria-hidden /> Loading your account…</p>
    : recovering ? <AuthShell><NewPassword /></AuthShell>
    : user ? <Progress key={user.id} />
    : <AuthShell><AccountForm /></AuthShell>
  return <div className={`page account${user && !recovering ? ' account--dash' : ''}`}>{body}</div>
}

// Sign-in, sign-up and password screens: a brand panel beside the form.
// pitch: what the left side says; the study groups page brings its own
const PITCH = {
  eyebrow: 'UPSCAtlas account',
  title: 'Your preparation, saved and in sync.',
  points: ['PYQ practice answers on every device', 'History of every timed test', 'Free. Only your name and email'],
}

export function AuthShell({ children, pitch = PITCH }) {
  return (
    <div className="auth">
      <aside className="auth__brand" aria-hidden>
        <span className="auth__mark"><img src={logo} width="36" height="36" alt="" /></span>
        <p className="auth__eyebrow">{pitch.eyebrow}</p>
        <h2 className="auth__pitch">{pitch.title}</h2>
        <ul className="auth__points">
          {pitch.points.map((p) => <li key={p}><Check />{p}</li>)}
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
  const options = useAuthOptions()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  // /account?signup=1 (from the save-your-progress prompt) opens on Create account, ?forgot=1 on Reset your password
  const [action, setAction] = useState(() => (new URLSearchParams(window.location.search).has('signup') ? 'signup'
    : new URLSearchParams(window.location.search).has('forgot') ? 'forgot' : 'signin')) // signin | signup | forgot
  const [verification, setVerification] = useState(null)
  const [resetFor, setResetFor] = useState(null) // the email a reset code was sent to
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(signInProblem)
  const signingUp = action === 'signup'
  const forgot = action === 'forgot'

  useEffect(clearProblem, []) // shown once
  // coming back with the browser's Back button from Google must not leave the buttons switched off
  useEffect(() => {
    const wake = (event) => { if (event.persisted) setBusy(false) }
    window.addEventListener('pageshow', wake)
    return () => window.removeEventListener('pageshow', wake)
  }, [])

  const switchTo = (next) => { setAction(next); setError('') }

  async function google() {
    setBusy(true)
    setError('')
    try {
      await authenticate('google')
    } catch (failure) {
      setError(failure.message)
      setBusy(false)
    }
  }

  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const result = await authenticate(action, Object.fromEntries(form))
      if (result.verification) setVerification(result.verification)
      if (forgot) setResetFor(String(form.get('email')).trim().toLowerCase())
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  if (verification) {
    return <VerifyEmail verification={verification} onBack={() => { setError(''); setVerification(null) }} />
  }

  if (resetFor) return <ResetCode email={resetFor} onBack={() => { setError(''); setResetFor(null) }} />

  return (
    <section className="auth__card">
      <h1 className="auth__title">{forgot ? 'Reset your password' : signingUp ? 'Create your account' : 'Welcome back'}</h1>
      <p className="auth__sub">{forgot ? 'Enter the email of your account and we will send you a code.'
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
      {!forgot && options.google && <>
        <button type="button" className="auth__google" disabled={busy} onClick={google}><GoogleMark /> Continue with Google</button>
        <div className="auth__divider"><span>or with email</span></div>
      </>}
      <form className="account__form" key={action} onSubmit={submit}>
        {signingUp && <ProfileFields />}
        <Field label="Email"><input name="email" autoComplete="email" type="email" required maxLength={254} placeholder="you@example.com" /></Field>
        {!forgot && (
          <Field label="Password" hint={signingUp ? 'At least 8 characters.' : null}>
            <PasswordInput name="password" autoComplete={signingUp ? 'new-password' : 'current-password'}
              minLength={signingUp ? 8 : undefined} />
          </Field>
        )}
        {action === 'signin' && options.reset && (
          <button type="button" className="auth__forgot" disabled={busy}
            onClick={() => (pathname === '/account' ? switchTo('forgot') : navigate('/account?forgot=1'))}>Forgot password?</button>
        )}
        {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
        <button className="btn btn--primary auth__submit" disabled={busy}>
          {busy ? <><span className="acct-spinner" aria-hidden /> Please wait…</> : forgot ? 'Send code' : ACTIONS[action]}
        </button>
      </form>
      {forgot && <div className="account__verify-actions"><button className="btn" type="button" disabled={busy} onClick={() => switchTo('signin')}>Back to sign in</button></div>}
      {signingUp && <p className="auth__fine"><Link to="/privacy">What we keep, and why</Link></p>}
      {!forgot && <>
        <div className="auth__divider"><span>or</span></div>
        <Link className="auth__guest" to="/">Continue as guest <span aria-hidden>→</span></Link>
        <p className="auth__fine">Guest practice stays in this browser only.</p>
      </>}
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

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  )
}

// after "Forgot password?": the code from the email signs them in and opens "Set a new password"
function ResetCode({ email, onBack }) {
  const { authenticate } = useAccount()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function request(action, body) {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await authenticate(action, { ...body, email })
      if (action === 'forgot') setMessage('A new code was sent. Use the newest one.')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="auth__card">
      <h1 className="auth__title">Check your email</h1>
      <p className="auth__sub">If <strong>{email}</strong> has an account, a code is on its way. It can take a minute; look in your spam folder too.</p>
      <form className="account__form" onSubmit={(event) => {
        event.preventDefault()
        request('resetCode', Object.fromEntries(new FormData(event.currentTarget)))
      }}>
        <Field label="Code from the email">
          <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} required autoFocus />
        </Field>
        {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
        {message && <p className="auth__msg" role="status">{message}</p>}
        <button className="btn btn--primary auth__submit" disabled={busy}>{busy ? 'Please wait…' : 'Continue'}</button>
      </form>
      <div className="account__verify-actions">
        <button className="btn" type="button" disabled={busy} onClick={() => request('forgot')}>Send a new code</button>
        <button className="btn" type="button" disabled={busy} onClick={onBack}>Back</button>
      </div>
    </section>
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

      <h2 className="dash__group">Prelims PYQs</h2>
      <section className="dash__stats" aria-label="Prelims PYQs">
        <Stat icon="list" hue="green" label="Practised" value={answered.toLocaleString('en-IN')} note="in practice mode" />
        <Stat icon="timer" hue="blue" label="Timed tests" value={tests ? done.length : '…'} note={stats.last ? `last on ${fmtDate(stats.last)}` : 'none yet'} />
        <Stat icon="target" hue="amber" label="Accuracy" value={stats.accuracy === null ? '–' : `${stats.accuracy}%`} note="in timed tests" tone={stats.accuracy === null ? '' : stats.accuracy >= 60 ? 'good' : stats.accuracy >= 40 ? 'mid' : 'low'} />
        <Stat icon="trophy" hue="rose" label="Best score" value={stats.best ? `${stats.best.pct}%` : '–'} note={stats.best ? `${stats.best.label} · UPSC marking` : 'after your first test'} />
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
          <span className="stat__icon stat__icon--green" aria-hidden>{ICONS.list}</span>
          <span className="dash__cardtext"><strong>Practise PYQs</strong><span>By year and topic, answers saved</span></span>
          <span className="dash__cardgo" aria-hidden>→</span>
        </Link>
        <Link to="/prelims/pyq/test" className="dash__card">
          <span className="stat__icon stat__icon--blue" aria-hidden>{ICONS.timer}</span>
          <span className="dash__cardtext"><strong>Take a timed test</strong><span>GS or CSAT, scored the UPSC way</span></span>
          <span className="dash__cardgo" aria-hidden>→</span>
        </Link>
        <Link to="/groups" className="dash__card">
          <span className="stat__icon stat__icon--violet" aria-hidden>{ICONS.people}</span>
          <span className="dash__cardtext"><strong>Study groups</strong><span>Study alongside friends</span></span>
          <span className="dash__cardgo" aria-hidden>→</span>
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
    <>
      <h2 className="dash__group">Practice</h2>
      <section className="dash__stats dash__stats--activity" aria-label="Practice">
        <Stat icon="eye" hue="violet" label="Active Recall" value={recall.toLocaleString('en-IN')} note="questions viewed" />
        <Stat icon="map" hue="teal" label="Practice rounds" value={rounds.toLocaleString('en-IN')} note="map games · Polity Recall" />
        <Stat icon="star" hue="amber" label="Practice points" value={points.toLocaleString('en-IN')} note={total ? `${Math.round((correct / total) * 100)}% correct` : 'play a round to start'} />
        <Stat icon="layers" hue="green" label="PYQs answered" value={answered.toLocaleString('en-IN')} note="practice + tests" />
      </section>
    </>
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

// what each board counts, from a group member's progress row (the same totals as the public boards)
const GROUP_VALUE = {
  pyq: (m) => Number(m.pyq) + Number(m.test_attempted),
  recall: (m) => Number(m.recall),
  practice: (m) => Number(m.points),
}

// a group's members ranked for one board: the top 20 and the user, equal totals sharing a rank
function rankMembers(members, board) {
  const list = members.map((m) => ({ id: m.user_id, name: m.name, is_me: m.is_me, value: GROUP_VALUE[board](m) }))
    .filter((m) => m.value > 0).sort((a, b) => b.value - a.value)
  return list.map((m) => ({ ...m, rank: list.findIndex((x) => x.value === m.value) + 1 })).filter((m) => m.rank <= 20 || m.is_me)
}

function Leaderboards() {
  const { user, setLeaderboardHidden } = useAccount()
  const [board, setBoard] = useState('pyq')
  const [rows, setRows] = useState({})
  const [failed, setFailed] = useState({})
  const [groups, setGroups] = useState(null)   // the user's study groups; null until loaded (or if they can't be)
  const [scope, setScope] = useState('all')    // 'all' or a group's id
  const [members, setMembers] = useState({})   // group id -> its members' progress, or 'failed'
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
  useEffect(() => {
    let active = true
    myGroups().then((g) => { if (active) setGroups(g || []) }).catch(() => {})
    return () => { active = false }
  }, [])
  useEffect(() => {
    if (scope === 'all' || (members[scope] && members[scope] !== 'failed')) return
    let active = true
    setMembers((x) => ({ ...x, [scope]: undefined }))
    groupProgress(scope).then((m) => { if (active) setMembers((x) => ({ ...x, [scope]: m || [] })) })
      .catch(() => { if (active) setMembers((x) => ({ ...x, [scope]: 'failed' })) })
    return () => { active = false }
  }, [scope]) // eslint-disable-line react-hooks/exhaustive-deps
  const [, label, unit, to, about] = BOARDS.find(([id]) => id === board)
  const group = scope === 'all' ? null : groups?.find((g) => g.id === scope)
  const isFailed = group ? members[scope] === 'failed' : failed[board]
  const list = !group ? rows[board] : Array.isArray(members[scope]) ? rankMembers(members[scope], board) : null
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
      {groups?.length > 0 && (
        <div className="lb__scope" role="group" aria-label="Who to compare with">
          {[{ id: 'all', name: 'Everyone' }, ...groups].map((g) => (
            <button key={g.id} type="button" aria-pressed={scope === g.id} className={scope === g.id ? 'is-on' : ''} onClick={() => setScope(g.id)}>{g.name}</button>
          ))}
        </div>
      )}
      <div className="lb__tabs" role="tablist" aria-label="Leaderboard">
        {BOARDS.map(([id, name]) => (
          <button key={id} type="button" role="tab" aria-selected={board === id} className={board === id ? 'is-on' : ''} onClick={() => setBoard(id)}>{name}</button>
        ))}
      </div>
      <p className="lb__about">{about}{group && <> · <Link to={`/groups/${group.id}`}>Open group</Link></>}</p>
      {error && <p className="auth__msg auth__msg--error" role="alert">{error}</p>}
      {isFailed ? <p className="dash__empty">{group ? 'This group’s board could not be loaded. Please try again in a moment.' : 'Leaderboards are not available yet. Your own counts above are still kept.'}</p>
        : !list ? <p className="dash__empty" role="status"><span className="acct-spinner" aria-hidden /> Loading…</p>
        : !list.length ? (
          <div className="dash__empty"><p>No one {group ? `in ${group.name}` : ''} is on the {label} board yet. Be the first.</p><Link className="btn btn--primary" to={to}>Start</Link></div>
        ) : (
          <ol className="lb__list">
            {list.map((r) => (
              <li key={r.id || `${r.rank}-${r.name}-${r.is_me}`} className={`lb__row${r.is_me ? ' is-me' : ''}${r.rank <= 3 ? ` is-top is-top${r.rank}` : ''}`}>
                <span className="lb__rank">{r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : `#${r.rank}`}</span>
                <span className="lb__name">{r.name}{r.is_me && <em>You</em>}</span>
                <span className="lb__value">{Number(r.value).toLocaleString('en-IN')} <small>{unit}</small></span>
              </li>
            ))}
          </ol>
        )}
      <p className="lb__note">
        {group ? 'Only members of this group can see this board. “Show me” is for the Everyone board.'
          : <>Boards show a first name and initial only. {user.leaderboardHidden ? 'You are hidden from them.' : 'Untick “Show me” to leave them.'}</>}
        {groups?.length === 0 && <> <Link to="/groups">Make a study group</Link> to see a board with just your friends.</>}
      </p>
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

// small line icons for the stat cards (24×24, drawn with the text colour)
const ICON_PATHS = {
  list: 'M9 6h11M9 12h11M9 18h11M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17',
  timer: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2.5 2M9.5 2.5h5',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v1.5A3.5 3.5 0 0 1 16.6 10M7 5H4v1.5A3.5 3.5 0 0 0 7.4 10',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
  star: 'm12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3z',
  layers: 'm12 3 9 5-9 5-9-5 9-5zM3 13l9 5 9-5',
  people: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 12 0v1M16 3.5a4 4 0 0 1 0 7.5M18 14.5a6 6 0 0 1 4 5.5v1',
}
const ICONS = Object.fromEntries(Object.entries(ICON_PATHS).map(([k, d]) => [k,
  <svg key={k} viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>]))

function Stat({ label, value, note, tone = '', icon, hue = 'green' }) {
  return (
    <div className={`stat${tone ? ` stat--${tone}` : ''}`}>
      <div className="stat__top">
        <span className="stat__label">{label}</span>
        {icon && <span className={`stat__icon stat__icon--${hue}`} aria-hidden>{ICONS[icon]}</span>}
      </div>
      <strong className="stat__value">{value}</strong>
      {note && <span className="stat__note">{note}</span>}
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
