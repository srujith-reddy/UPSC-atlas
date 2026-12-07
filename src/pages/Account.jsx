import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { accountRequest, useAccount } from '../AccountContext.jsx'

export default function Account() {
  const { user, loading } = useAccount()
  return (
    <div className="page account">
      <section className="hero hero--sm">
        <h1 className="display">{user ? 'My progress' : 'UPSCAtlas account'}</h1>
      </section>
      {loading ? <p role="status">Loading account…</p> : user ? <Progress key={user.id} /> : <AccountForm />}
    </div>
  )
}

function AccountForm() {
  const { authenticate } = useAccount()
  const [action, setAction] = useState('signin')
  const [verification, setVerification] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const signingUp = action === 'signup'

  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const result = await authenticate(action, Object.fromEntries(form))
      if (result.verification) setVerification(result.verification)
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
      <p>Sign in to see your saved practice and timed-test history across devices.</p>
      <div className="seg" role="group" aria-label="Account action">
        {['signin', 'signup'].map((item) => (
          <button type="button" key={item} className={action === item ? 'is-on' : ''} aria-pressed={action === item}
            disabled={busy} onClick={() => { setAction(item); setError('') }}>
            {item === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        ))}
      </div>
      <form className="account__form" key={action} onSubmit={submit}>
        {signingUp && <ProfileFields />}
        <label>Email<input name="email" autoComplete="email" type="email" required maxLength={254} /></label>
        <label>
          Password
          <input name="password" autoComplete={signingUp ? 'new-password' : 'current-password'}
            type="password" required minLength={signingUp ? 8 : undefined} maxLength={128} />
        </label>
        {signingUp && <small>Use at least 8 characters.</small>}
        {error && <p role="alert">{error}</p>}
        <button className="btn btn--primary" disabled={busy}>
          {busy ? 'Please wait…' : signingUp ? 'Create account' : 'Sign in'}
        </button>
      </form>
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
      await authenticate(action, { ...body, challenge: verification.challenge })
      if (action === 'resend') setMessage('A new code was sent.')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="account__panel" aria-labelledby="verify-email-title">
      <h2 id="verify-email-title">Verify your email</h2>
      <p>Enter the six-digit code sent to <strong>{verification.email}</strong>. It expires in 10 minutes.</p>
      <form className="account__form" onSubmit={(event) => {
        event.preventDefault()
        request('verify', Object.fromEntries(new FormData(event.currentTarget)))
      }}>
        <label>
          Verification code
          <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
        </label>
        {verification.needsProfile && <ProfileFields />}
        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
        <button className="btn btn--primary" disabled={busy}>{busy ? 'Please wait…' : 'Verify email'}</button>
      </form>
      <div className="account__verify-actions">
        <button className="btn" type="button" disabled={busy} onClick={() => request('resend')}>Resend code</button>
        <button className="btn" type="button" disabled={busy} onClick={onBack}>Back</button>
      </div>
    </section>
  )
}

function Progress() {
  const { user, practice, signOut } = useAccount()
  const answered = Object.keys(practice).length
  const [tests, setTests] = useState(null)
  const [historyError, setHistoryError] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    accountRequest('progress/tests').then((result) => {
      if (active) setTests(result.tests)
    }).catch((failure) => { if (active) setHistoryError(failure.message) })
    return () => { active = false }
  }, [])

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
      <div className="account__identity"><div><strong>{user.name}</strong><div>{user.email} · Verified</div></div>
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
