import { useEffect, useSyncExternalStore } from 'react'
import { popupFree, popupSeen } from './popupGap.js'
import { supabase } from './supabase.js'
import { counted, visitorId } from './visitor.js'

// When the "Buy me a chai" card appears. Its button opens the support page (supportPage/SupportPage.jsx). Only time with the tab in view counts, added up across pages and visits:
//  - first after 5 minutes (a guest: 10, as the sign-up pop-up comes at 5), then every 45 minutes after it is closed
//  - after 15 seconds or more away in a payment app or on the coffee page, or after "I've sent it": quiet for 30 days, then 5 minutes, then every 45 minutes again
//  - back within 15 seconds: too short to pay, so nothing changes; a click on the card itself then counts as closing it
//  - right after a test scored above 45%
//  - never within 20 minutes of any other pop-up (popupGap.js)
//  - never while a timed test or a timed practice round is running, nor in the minute after it (useQuiet)
export const COFFEE_URL = 'https://buymeacoffee.com/srujithredp'
const MIN = 60 * 1000
const DAY = 24 * 60 * MIN
export const FIRST_MS = 5 * MIN
export const EVERY_MS = 45 * MIN
export const GUEST_FIRST_MS = 10 * MIN
const CLICK_QUIET_MS = 30 * DAY
const PAY_MS = 15 * 1000 // nobody can pay faster than this
const GOOD_SCORE = 45
const SHOW_SCORE_FIRST_MS = 4000 // the score is seen before the card slides in

export const LEFT_KEY = 'upscatlas.support.left' // visible time left before the next card
const CLICK_KEY = 'upscatlas.support.quietUntil'
const TRIP_KEY = 'upscatlas.support.trip' // on the way to the coffee page: '1', then the time the site was left
const TEST_KEY = 'upscatlas.support.lastTest'
const OLD_TIME = 'upscatlas.support.time'
const OLD_HIDE = 'upscatlas.support.hideUntil'

// private mode can refuse storage: the values then last until the page is closed
const spare = {}
const read = (key) => { try { return localStorage.getItem(key) ?? spare[key] ?? null } catch { return spare[key] ?? null } }
const write = (key, value) => { spare[key] = String(value); try { localStorage.setItem(key, String(value)) } catch { /* kept in spare */ } }

// The first version hid the card for 7 days after closing and 60 after a click; someone who clicked keeps 30 days.
try {
  const hide = Number(localStorage.getItem(OLD_HIDE)) || 0
  if (hide > Date.now() + 7 * DAY && !localStorage.getItem(CLICK_KEY)) localStorage.setItem(CLICK_KEY, String(hide - 30 * DAY))
  localStorage.removeItem(OLD_HIDE)
  localStorage.removeItem(OLD_TIME)
} catch { /* storage refused */ }

export const timeLeft = () => { const v = read(LEFT_KEY); return v === null || !Number.isFinite(Number(v)) ? FIRST_MS : Number(v) }
export const setTimeLeft = (ms) => write(LEFT_KEY, Math.max(0, ms))
export const clickedLately = () => Number(read(CLICK_KEY)) > Date.now()

// a small store: what the card should show now
let state = { due: null, quiet: 0 } // due: null | { score: number | null }
const listeners = new Set()
const set = (next) => { state = { ...state, ...next }; listeners.forEach((fn) => fn()) }
export const useSupport = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn) }, () => state)
export const isQuiet = () => state.quiet > 0

export function showSupport(score = null) {
  if (!popupFree()) return
  popupSeen()
  set({ due: { score } })
}
export const dropSupport = () => set({ due: null })
/** A way to pay was used on the support page: being away for 15 seconds or more then counts like a visit to the coffee page. */
export const payStarted = () => write(TRIP_KEY, 1)
/** They say they have paid: no card for 30 days. */
export function paid() { write(CLICK_KEY, Date.now() + CLICK_QUIET_MS); setTimeLeft(FIRST_MS); dropSupport() }
/** A link to the support page, from the card, the bars or the footer. */
export function supportOpened(event) { countClick(event?.currentTarget); if (state.due) closeSupport() }
export function closeSupport() { popupSeen(); setTimeLeft(EVERY_MS); dropSupport() }
// A click alone does not prove anything: how long the person is away decides (see below).
export const coffeeClicked = payStarted

// One row for each click (table coffee_clicks). The visitor is a random number kept in this browser, so people can be counted, not named.
function countClick(link) {
  if (!supabase || !counted()) return
  const place = link?.closest('.support') ? 'card' : link?.closest('.site-footer, .about__chai') ? 'footer' : link?.closest('.topbar') ? 'top bar' : 'phone menu'
  supabase.from('coffee_clicks').insert({ visitor: visitorId(), place }).then(() => {}, () => {}) // counting must never get in the way
}

const left = () => { if (Number(read(TRIP_KEY)) === 1) write(TRIP_KEY, Date.now()) }
const back = () => {
  const since = Number(read(TRIP_KEY))
  if (!(since > 1)) return
  write(TRIP_KEY, 0)
  if (Date.now() - since < PAY_MS) return
  write(CLICK_KEY, Date.now() + CLICK_QUIET_MS)
  setTimeLeft(FIRST_MS)
  dropSupport()
}
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'hidden' ? left() : back()))
  if (document.visibilityState === 'visible') back() // the tab was closed on the way, and the site is opened again
}

/** Keeps the card away while something timed is running. */
export function useQuiet(on) {
  useEffect(() => {
    if (!on) return
    set({ quiet: state.quiet + 1 })
    return () => {
      set({ quiet: state.quiet - 1 })
      if (timeLeft() < MIN) setTimeLeft(MIN) // time that ran out meanwhile: not the moment the score appears
    }
  }, [on])
}

/** A finished test: one card for a score above 45%, once for each test. */
export function useGoodScore(pct, endedAt) {
  useEffect(() => {
    if (!(pct > GOOD_SCORE) || !Number.isFinite(endedAt)) return
    const id = setTimeout(() => {
      if (clickedLately() || endedAt <= Number(read(TEST_KEY))) return
      write(TEST_KEY, endedAt)
      showSupport(Math.floor(pct))
    }, SHOW_SCORE_FIRST_MS)
    return () => clearTimeout(id)
  }, [pct, endedAt])
}
