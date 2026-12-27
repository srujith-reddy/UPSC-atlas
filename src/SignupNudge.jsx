import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAccount } from './AccountContext.jsx'
import { localActivity } from './progress.js'
import { supabase } from './supabase.js'

// Guests keep everything in this browser only. Once a guest has done 10 of anything (PYQs answered, Active Recall
// questions seen, Practice / game questions answered), ask them to create a free account so it is not lost.
// "Later" waits until they have done 25 more, and never sooner than 2 days.
const AFTER = 10
const AGAIN = 25
const HIDE_KEY = 'upscatlas.signupNudge'
const DAY = 24 * 60 * 60 * 1000

function counts() {
  let pyq = 0
  try { pyq = Object.keys(JSON.parse(localStorage.getItem('pyq-progress-v1')) || {}).length } catch { /* none */ }
  const a = localActivity()
  return { pyq, recall: a.recallSeen, practice: a.answered }
}
const total = (c) => c.pyq + c.recall + c.practice
function readHide() {
  try { return JSON.parse(localStorage.getItem(HIDE_KEY)) || null } catch { return null }
}
// never interrupt a timed test, a game in progress, Daily 10 (its board asks by itself), or the sign-in page
const quietPath = (path) => path.startsWith('/prelims/pyq/test') || path.startsWith('/prelims/daily') || path.startsWith('/account') || /\/(game|practice)(\/|$)/.test(path)

export default function SignupNudge() {
  const { user, loading } = useAccount()
  const { pathname } = useLocation()
  const [due, setDue] = useState(null) // the counts when it became due

  useEffect(() => {
    if (!supabase || user || loading || due) return
    const check = () => {
      const c = counts()
      if (Math.max(c.pyq, c.recall, c.practice) < AFTER) return
      const hide = readHide()
      if (hide && (Date.now() < hide.until || total(c) < hide.total + AGAIN)) return
      setDue(c)
    }
    check()
    const id = setInterval(check, 3000)
    return () => clearInterval(id)
  }, [user, loading, due])

  // days: how long before it may show again (it also waits for AGAIN more answers)
  const later = (days = 2) => {
    try { localStorage.setItem(HIDE_KEY, JSON.stringify({ until: Date.now() + days * DAY, total: total(counts()) })) } catch { /* private mode */ }
    setDue(null)
  }
  const toAccount = () => later(1)

  useEffect(() => {
    if (!due) return
    const onKey = (e) => { if (e.key === 'Escape') later() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [due])

  if (!due || user || quietPath(pathname)) return null
  const done = [
    due.pyq && `${due.pyq} PYQ${due.pyq === 1 ? '' : 's'} answered`,
    due.recall && `${due.recall} Active Recall question${due.recall === 1 ? '' : 's'}`,
    due.practice && `${due.practice} practice question${due.practice === 1 ? '' : 's'}`,
  ].filter(Boolean)

  return (
    <div className="nudge" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) later() }}>
      <section className="nudge__card" role="dialog" aria-modal="true" aria-labelledby="nudge-title" aria-describedby="nudge-text">
        <button type="button" className="nudge__x" aria-label="Close" onClick={() => later()}>×</button>
        <p className="nudge__eyebrow">Nice going</p>
        <h2 id="nudge-title" className="nudge__title">Don’t lose your progress</h2>
        <ul className="nudge__done">{done.map((d) => <li key={d}>{d}</li>)}</ul>
        <p id="nudge-text" className="nudge__text">
          Right now this lives only in this browser. Clearing your history, switching phones or using another browser wipes it.
          A free account keeps it safe and on every device, and your PYQ answers so far come with you.
        </p>
        <ul className="nudge__perks">
          <li>PYQ accuracy and progress on every device</li>
          <li>Your notes, planner and mistakes notebook synced</li>
          <li>A place on the leaderboards</li>
        </ul>
        <div className="nudge__actions">
          <Link className="btn btn--primary" to="/account?signup=1" onClick={toAccount}>Create a free account</Link>
          <button type="button" className="btn" onClick={() => later()}>Later</button>
        </div>
        <p className="nudge__small">Takes under a minute. Already have one? <Link to="/account" onClick={toAccount}>Sign in</Link></p>
      </section>
    </div>
  )
}
