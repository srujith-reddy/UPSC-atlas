import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '../AccountContext.jsx'

export default function Account() {
  const { user, loading, configured, recovering } = useAccount()
  return (
    <div className="page account">
      <section className="hero hero--sm">
        <h1 className="display">{recovering ? 'Set a new password' : user ? 'My progress' : 'UPSCAtlas account'}</h1>
      </section>
      {!configured ? <Unavailable />
        : loading ? <p role="status">Loading account…</p>
        : recovering ? <NewPassword />
        : user ? <Progress key={user.id} />
        : <AccountForm />}
    </div>
  )
}

function Unavailable() {
  return (
    <section className="account__panel">
      <p>Accounts are not available on this site yet. You can use every page as a guest: practice answers stay in this browser.</p>
      <Link className="account__guest" to="/">Continue as guest</Link>
    </section>
  )
}

const ACTIONS = { signin: 'Sign in', signup: 'Create account' }

function AccountForm() {
  const { authenticate } = useAccount()
  const [action, setAction] = useState('signin') // signin | signup | forgot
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
    <section className="account__panel">
      <p>{forgot ? 'Enter your account email and we will send you a link to set a new password.'
        : 'Sign in to see your saved practice and timed-test history across devices.'}</p>
      {!forgot && (
        <div className="seg" role="group" aria-label="Account action">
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
        <label>Email<input name="email" autoComplete="email" type="email" required maxLength={254} /></label>
        {!forgot && (
          <label>
            Password
            <input name="password" autoComplete={signingUp ? 'new-password' : 'current-password'}
              type="password" required minLength={signingUp ? 8 : undefined} maxLength={128} />
          </label>
        )}
        {signingUp && <small>Use at least 8 characters.</small>}
        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
        <button className="btn btn--primary" disabled={busy}>
          {busy ? 'Please wait…' : forgot ? 'Send reset link' : ACTIONS[action]}
        </button>
      </form>
      <div className="account__verify-actions">
        {action === 'signin' && <button className="btn" type="button" disabled={busy} onClick={() => switchTo('forgot')}>Forgot password?</button>}
        {forgot && <button className="btn" type="button" disabled={busy} onClick={() => switchTo('signin')}>Back to sign in</button>}
      </div>
      <Link className="account__guest" to="/">Continue as guest</Link>
    </section>
  )
}

function ProfileFields() {
  return (
    <>
      <label>Name<input name="name" autoComplete="name" required maxLength={100} /></label>
      <label>UPSC attempts (optional)<input name="upscAttempts" type="number" min={0} max={99} step={1} /></label>
      <label>Optional subject (optional)<input name="optionalSubject" maxLength={100} /></label>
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
    <section className="account__panel" aria-labelledby="verify-email-title">
      <h2 id="verify-email-title">Verify your email</h2>
      <p>We sent an email to <strong>{verification.email}</strong>. Enter the code from it below, or open the link in it
        on this device. Check your spam folder if it has not arrived.</p>
      <form className="account__form" onSubmit={(event) => {
        event.preventDefault()
        request('verify', Object.fromEntries(new FormData(event.currentTarget)))
      }}>
        <label>
          Verification code
          <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} required />
        </label>
        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
        <button className="btn btn--primary" disabled={busy}>{busy ? 'Please wait…' : 'Verify email'}</button>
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
    <section className="account__panel">
      <p>Choose a new password for your account.</p>
      <form className="account__form" onSubmit={submit}>
        <label>New password<input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} /></label>
        <label>Repeat the new password<input name="confirm" type="password" autoComplete="new-password" required minLength={8} maxLength={128} /></label>
        <small>Use at least 8 characters.</small>
        {error && <p role="alert">{error}</p>}
        <button className="btn btn--primary" disabled={busy}>{busy ? 'Please wait…' : 'Save new password'}</button>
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

  return (
    <div className="account__progress">
      <div className="account__identity"><div><strong>{user.name}</strong><div>{user.email}{user.emailVerified ? ' · Verified' : ''}</div></div>
        <button className="btn" disabled={busy} onClick={logout}>Sign out</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {(user.upscAttempts !== null || user.optionalSubject) && (
        <section className="account__panel">
          <h2>Profile</h2>
          {user.upscAttempts !== null && <p>UPSC attempts: {user.upscAttempts}</p>}
          {user.optionalSubject && <p>Optional subject: {user.optionalSubject}</p>}
        </section>
      )}
      <section className="account__panel">
        <h2>PYQ practice</h2>
        <p><strong>{answered}</strong> {answered === 1 ? 'question' : 'questions'} answered</p>
        <Link className="btn" to="/prelims/pyq">Open Prelims PYQs</Link>
      </section>
      <section className="account__panel">
        <h2>Recent timed tests</h2>
        {historyError ? <p role="alert">{historyError}</p> : !tests ? <p>Loading tests…</p> : !tests.length ? (
          <p>Completed tests will appear here.</p>
        ) : (
          <ul className="account__tests">
            {tests.map((test) => (
              <li key={test.id}>
                <strong>{test.paper === 'csat' ? 'CSAT' : 'General Studies'}</strong>
                <span>{test.attempted} / {test.total} attempted · {test.correct} correct · {test.incorrect} incorrect</span>
                <time dateTime={new Date(test.completedAt).toISOString()}>{new Date(test.completedAt).toLocaleDateString()}</time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
