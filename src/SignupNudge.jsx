import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useAccount } from './AccountContext.jsx'
import { localActivity } from './progress.js'
import { supabase } from './supabase.js'
import SignupCard from './SignupCard.jsx'
import { loadAuthOptions } from './authOptions.js'
import { askedGuest, spendGuest } from './guestTime.js'
import { isQuiet, setTimeLeft, timeLeft, useQuiet, useSupport } from './support.js'

// Guests keep everything in this browser only. Once a guest has done 10 of anything (PYQs answered, Active Recall
// questions seen, Practice / game questions answered), ask them to create a free account so it is not lost.
// "Later" waits until they have done 25 more, and never sooner than 2 days.
// They are also asked once after 5 minutes on the site (guestTime.js), which counts their time here.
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
const PERKS = [['chart', 'Your progress on every device'], ['book', 'Notes, planner and mistakes kept safe'], ['target', 'Unlimited timed tests'], ['users', 'Study groups and leaderboards']]
const total = (c) => c.pyq + c.recall + c.practice
function readHide() {
  try { return JSON.parse(localStorage.getItem(HIDE_KEY)) || null } catch { return null }
}
// never interrupt a timed test, a game in progress, Daily 10 (its board asks by itself), or the sign-in page
const quietPath = (path) => path.startsWith('/prelims/pyq/test') || path.startsWith('/prelims/daily') || path.startsWith('/account') || /\/(game|practice)(\/|$)/.test(path)

export default function SignupNudge() {
  const { user, loading } = useAccount()
  const { pathname } = useLocation()
  const { quiet } = useSupport() // something timed, or focus mode, is running
  const [due, setDue] = useState(null) // the counts when it became due
  const [late, setLate] = useState(false) // 5 minutes are over
  const [ready, setReady] = useState(false) // the Google button is known, so nothing moves once the card is up
  const closed = useRef(0) // when it was last closed: the two reasons never follow each other at once
  const guest = !!supabase && !user && !loading
  const calm = !quietPath(pathname)
  const wanted = guest && calm && !!(due || late)
  const open = wanted && ready
  useQuiet(open) // the coffee and review cards wait

  useEffect(() => {
    if (!wanted || ready) return
    let active = true
    loadAuthOptions().then(() => { if (active) setReady(true) })
    return () => { active = false }
  }, [wanted, ready])

  useEffect(() => {
    if (!guest) return
    let last = Date.now()
    const id = setInterval(() => {
      const now = Date.now(), spent = Math.min(now - last, 5000) // a sleeping laptop does not count
      last = now
      if (document.visibilityState !== 'visible' || !spendGuest(spent, pathname)) return
      if (due || late || !calm || now - closed.current < 2 * 60_000 || isQuiet() || document.querySelector('[role="dialog"], dialog[open]')) return
      setLate(true)
    }, 1000)
    return () => clearInterval(id)
  }, [guest, calm, due, late, pathname])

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
    if (late) askedGuest()
    closed.current = Date.now()
    setTimeLeft(Math.max(timeLeft(), 5 * 60_000)) // no coffee card right behind this one
    setDue(null); setLate(false)
  }

  if (!open || quiet > 1) return null
  const toAccount = () => later(1)
  if (late) {
    return <SignupCard eyebrow="Glad you are here" title="Make UPSCAtlas yours" perks={PERKS} onLeave={toAccount} onClose={() => later()}
      text="A free account keeps your work on every device. As a guest you can look around for 30 minutes in all; after that, opening a new section needs an account." />
  }
  const stats = [[due.pyq, 'PYQs answered'], [due.recall, 'Active Recall questions'], [due.practice, 'practice questions']].filter(([n]) => n)
  return <SignupCard eyebrow="Nice going" title="Don’t lose your progress" stats={stats} perks={PERKS} onLeave={toAccount} onClose={() => later()}
    text="Right now this lives only in this browser. A free account keeps it safe, and your PYQ answers so far come with you." />
}
