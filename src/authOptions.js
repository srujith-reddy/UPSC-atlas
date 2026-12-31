import { useEffect, useState } from 'react'
import { authUrl, authKey } from './supabase.js'

// Which ways in the site can offer is read from Supabase's own public settings, so a button appears by itself once
// it works: Google when its provider is switched on, "Forgot password?" when "Confirm email" is on (that needs a
// working email sender, and so do reset emails). Until then, or if the settings cannot be read, neither is shown.
const NONE = { google: false, reset: false }
let asked, known = NONE

/** Reads the settings once; never fails. */
export function loadAuthOptions() {
  if (!authUrl || !authKey) return Promise.resolve(NONE)
  return (asked ??= fetch(`${authUrl}/auth/v1/settings`, { headers: { apikey: authKey }, signal: AbortSignal.timeout(8000) })
    .then((r) => { if (!r.ok) throw new Error('settings'); return r.json() })
    .then((s) => (known = { google: s.external?.google === true, reset: s.external?.email === true && s.mailer_autoconfirm === false }))
    .catch(() => { asked = undefined; return NONE }))
}

export function useAuthOptions() {
  const [options, setOptions] = useState(known)
  useEffect(() => {
    if (!authUrl || !authKey) return
    let active = true
    loadAuthOptions().then((o) => { if (active) setOptions(o) })
    return () => { active = false }
  }, [])
  return options
}

// Google sends people back to /account; the page they came from is remembered for this tab only.
const BACK = 'upscatlas.signInFrom'
const params = new URLSearchParams(window.location.search)
let returned = window.location.pathname === '/account' && (params.has('code') || params.has('error'))
let problem = returned && params.has('error')
  ? params.get('error') === 'access_denied' ? 'Google sign-in was cancelled.' : 'Google sign-in did not finish. Try again, or use your email.'
  : ''

export function rememberPage() {
  const { pathname, search } = window.location
  try {
    if (pathname === '/account') sessionStorage.removeItem(BACK)
    else sessionStorage.setItem(BACK, pathname + search)
  } catch { /* they land on the account page instead */ }
}
/** The page to go back to, once, right after Google; null at any other time. */
export function takePage() {
  if (!returned) return null
  returned = false
  try {
    const page = sessionStorage.getItem(BACK)
    sessionStorage.removeItem(BACK)
    return page && /^\/(?!\/)/.test(page) ? page : null
  } catch { return null }
}
/** Why Google sign-in did not work, if it just failed. */
export const signInProblem = () => problem
export const clearProblem = () => { problem = '' }
