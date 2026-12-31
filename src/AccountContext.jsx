import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase.js'
import { syncLocalRecall } from './progress.js'
import { isOptionalSubject } from './optionals.js'
import { rememberPage } from './authOptions.js'

// Accounts run on Supabase: Supabase Auth handles sign-up, passwords and email verification, and the
// practice / tests tables (supabase/schema.sql) keep each user's progress behind row level security.
// Without VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY the app stays guest-only.

const AccountContext = createContext(null)
const PAGE = 1000 // Supabase returns at most 1000 rows per request

const EMAIL = /^[a-z0-9.!#$%&'*+/=?^_{|}~-]+@[a-z0-9.-]+\.[a-z]{2,63}$/
const redirectTo = () => `${window.location.origin}/account`

function readProfile(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const subject = typeof body?.optionalSubject === 'string' ? body.optionalSubject.trim() : ''
  const attempts = body?.upscAttempts === '' || body?.upscAttempts == null ? null : Number(body.upscAttempts)
  if (!name || name.length > 100 || (subject && !isOptionalSubject(subject)) ||
      (attempts !== null && (!Number.isInteger(attempts) || attempts < 0 || attempts > 99))) return null
  return { name, upscAttempts: attempts, optionalSubject: subject || null }
}

function toUser(authUser) {
  if (!authUser) return null
  const meta = authUser.user_metadata ?? {}
  return {
    id: authUser.id, email: authUser.email, name: meta.name || authUser.email,
    upscAttempts: Number.isInteger(meta.upscAttempts) ? meta.upscAttempts : null,
    optionalSubject: meta.optionalSubject || null, emailVerified: Boolean(authUser.email_confirmed_at),
    leaderboardHidden: meta.leaderboard === 'hidden',
  }
}

// Supabase's messages, in the app's words
function failure(error) {
  const code = error?.code || ''
  const status = error?.status
  if (code === 'invalid_credentials') return new Error('The email or password is incorrect.')
  if (code === 'user_already_exists' || code === 'email_exists') return new Error('An account already exists for this email. Sign in to continue.')
  if (code === 'weak_password') return new Error('Choose a stronger password: at least 8 characters.')
  if (code === 'otp_expired') return new Error('This code has expired or is incorrect. Request a new code.')
  if (code === 'same_password') return new Error('Choose a password different from your current one.')
  if (status === 429 || code.includes('rate_limit')) return new Error('Too many attempts. Wait a little and try again.')
  if (error?.name === 'AuthRetryableFetchError' || error?.message === 'Failed to fetch') return new Error('The account service could not be reached. Check your connection and try again.')
  return new Error(error?.message || 'The request could not be completed.')
}
const check = ({ data, error }) => { if (error) throw failure(error); return data }

async function loadPractice() {
  const out = {}
  for (let from = 0; ; from += PAGE) {
    const rows = check(await supabase.from('practice').select('question_id, answer').order('question_id').range(from, from + PAGE - 1))
    for (const row of rows) out[row.question_id] = row.answer
    if (rows.length < PAGE) return out
  }
}

// PYQ answers given as a guest (kept in this browser) move into the account the first time it signs in here,
// without overwriting answers the account already has. Active Recall questions seen as a guest come along too.
const GUEST_PYQ = 'pyq-progress-v1'
async function importGuest(userId, saved) {
  const flag = `upscatlas.guestImported.${userId}`
  try { if (localStorage.getItem(flag)) return saved } catch { return saved }
  let guest = {}
  try { guest = JSON.parse(localStorage.getItem(GUEST_PYQ)) || {} } catch { /* nothing to bring */ }
  const rows = Object.entries(guest)
    .filter(([id, answer]) => typeof id === 'string' && id.length <= 160 && /^[a-e]$/.test(answer) && !saved[id])
    .map(([question_id, answer]) => ({ user_id: userId, question_id, answer, updated_at: new Date().toISOString() }))
  try {
    for (let i = 0; i < rows.length; i += 500) {
      check(await supabase.from('practice').upsert(rows.slice(i, i + 500), { onConflict: 'user_id,question_id', ignoreDuplicates: true }))
    }
    await syncLocalRecall()
    localStorage.setItem(flag, '1')
  } catch { return saved } // try again next time
  return { ...Object.fromEntries(rows.map((r) => [r.question_id, r.answer])), ...saved }
}

export function AccountProvider({ children }) {
  const [authUser, setAuthUser] = useState(null)
  const [practice, setPractice] = useState({})
  const [authReady, setAuthReady] = useState(!supabase)
  const [practiceFor, setPracticeFor] = useState(null) // the user id whose practice is loaded
  const [recovering, setRecovering] = useState(false) // opened from a password-reset email
  const queue = useRef(Promise.resolve())
  const user = toUser(authUser)
  const userId = user?.id ?? null

  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setAuthUser(data.session?.user ?? null)
      setAuthReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
      // keep the same object when only the token was refreshed, so pages do not reload their data
      setAuthUser((current) => (current?.id === session?.user?.id && event === 'TOKEN_REFRESHED' ? current : session?.user ?? null))
      setAuthReady(true)
    })
    return () => { active = false; data.subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    if (!userId) { setPractice({}); setPracticeFor(null); return }
    let active = true
    loadPractice()
      .then((result) => importGuest(userId, result))
      .then((result) => { if (active) { setPractice(result); setPracticeFor(userId) } })
      .catch(() => { if (active) { setPractice({}); setPracticeFor(userId) } })
    return () => { active = false }
  }, [userId])

  const loading = !authReady || (userId !== null && practiceFor !== userId)

  async function authenticate(action, credentials = {}) {
    if (!supabase) throw new Error('Accounts are not set up on this site yet.')
    const email = typeof credentials.email === 'string' ? credentials.email.trim().toLowerCase() : ''
    const password = credentials.password
    const emailOk = EMAIL.test(email) && email.length <= 254

    if (action === 'signup' || action === 'signin') {
      if (!emailOk || typeof password !== 'string' || password.length > 128 || password.length < (action === 'signup' ? 8 : 1)) {
        throw new Error('Enter a valid email address and password. New passwords need at least 8 characters.')
      }
    }
    if (action === 'signup') {
      const profile = readProfile(credentials)
      if (!profile) throw new Error('Enter your name and, if supplied, a valid number of UPSC attempts.')
      const data = check(await supabase.auth.signUp({ email, password, options: { data: profile, emailRedirectTo: redirectTo() } }))
      // with email confirmation on, an existing address comes back as a user without identities
      if (data.user && !data.session && data.user.identities?.length === 0) {
        throw new Error('An account already exists for this email. Sign in to continue.')
      }
      if (data.session) return { user: toUser(data.user) }
      return { verification: { email } }
    }
    if (action === 'signin') {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error?.code === 'email_not_confirmed') {
        await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: redirectTo() } })
        return { verification: { email } }
      }
      if (error) throw failure(error)
      return { user: toUser(data.user) }
    }
    if (action === 'verify') {
      const code = typeof credentials.code === 'string' ? credentials.code.trim() : ''
      if (!/^\d{6,10}$/.test(code)) throw new Error('Enter the code from your email.')
      const data = check(await supabase.auth.verifyOtp({ email: credentials.verificationEmail, token: code, type: 'signup' }))
      return { user: toUser(data.user) }
    }
    if (action === 'resend') {
      check(await supabase.auth.resend({ type: 'signup', email: credentials.verificationEmail, options: { emailRedirectTo: redirectTo() } }))
      return {}
    }
    if (action === 'forgot') {
      if (!emailOk) throw new Error('Enter the email address of your account.')
      check(await supabase.auth.resetPasswordForEmail(email, { redirectTo: redirectTo() }))
      return {}
    }
    if (action === 'google') {
      rememberPage()
      check(await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectTo() } })) // leaves the site
      return {}
    }
    if (action === 'resetCode') {
      const code = typeof credentials.code === 'string' ? credentials.code.trim() : ''
      if (!/^\d{6,10}$/.test(code)) throw new Error('Enter the code from your email.')
      check(await supabase.auth.verifyOtp({ email, token: code, type: 'recovery' })) // opens "Set a new password"
      return {}
    }
    if (action === 'newPassword') {
      if (typeof password !== 'string' || password.length < 8 || password.length > 128) throw new Error('Use at least 8 characters.')
      check(await supabase.auth.updateUser({ password }))
      await supabase.auth.signOut({ scope: 'others' }).catch(() => {}) // whoever knew the old password is signed out
      setRecovering(false)
      return {}
    }
    throw new Error('Unknown account action.')
  }

  async function signOut() {
    await queue.current
    check(await supabase.auth.signOut())
    setRecovering(false)
  }

  // body: { questionId, answer } to save one answer, or { reset: [ids] } to clear answers
  function savePractice(body) {
    const accountId = userId
    const request = queue.current.then(async () => {
      if (!accountId) throw new Error('Sign in to save practice.')
      if (Array.isArray(body.reset)) {
        for (let i = 0; i < body.reset.length; i += 200) {
          check(await supabase.from('practice').delete().eq('user_id', accountId).in('question_id', body.reset.slice(i, i + 200)))
        }
        setPractice((current) => {
          const next = { ...current }
          for (const id of body.reset) delete next[id]
          return next
        })
      } else {
        check(await supabase.from('practice').upsert({ user_id: accountId, question_id: body.questionId, answer: body.answer, updated_at: new Date().toISOString() }))
        setPractice((current) => ({ ...current, [body.questionId]: body.answer }))
      }
    })
    queue.current = request.catch(() => {})
    return request
  }

  // show or hide the user's short name on the leaderboards (kept in their account metadata)
  async function setLeaderboardHidden(hidden) {
    const data = check(await supabase.auth.updateUser({ data: { leaderboard: hidden ? 'hidden' : 'shown' } }))
    setAuthUser(data.user)
  }

  async function loadTests() {
    const rows = check(await supabase.from('tests')
      .select('id, paper, total, attempted, correct, incorrect, elapsed, completed_at')
      .order('completed_at', { ascending: false }).limit(50))
    return rows.map(({ completed_at: completedAt, ...row }) => ({ ...row, completedAt: new Date(completedAt).getTime() }))
  }

  async function saveTest(summary) {
    if (!userId) throw new Error('Sign in to save test history.')
    // ignoreDuplicates: the same attempt saved twice keeps its first record
    check(await supabase.from('tests').upsert({ ...summary, user_id: userId }, { onConflict: 'user_id,id', ignoreDuplicates: true }))
  }

  return (
    <AccountContext.Provider value={{
      user, practice, loading, configured: Boolean(supabase), recovering,
      authenticate, signOut, savePractice, loadTests, saveTest, setLeaderboardHidden,
    }}>
      {children}
    </AccountContext.Provider>
  )
}

export function useAccount() {
  return useContext(AccountContext)
}
