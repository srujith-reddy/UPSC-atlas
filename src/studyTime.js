import { useEffect } from 'react'
import { supabase } from './supabase.js'

// Reading time, for signed-in users. A second counts only when all of these hold:
//  - the page is a study page (not home, the section hubs, account, groups or about),
//  - the tab is visible and the user did something on it (click, key, touch, mouse, scroll) in the last 2 minutes,
//  - the page has been still for 3 seconds: no scrolling, and not just opened (moving around is not reading),
//  - the user has stayed on this page for 10 still seconds: shorter visits, passing through sections, are dropped.
// Seconds pile up per local day in this browser and are sent to the account about once a minute
// (add_study_time in supabase/schema.sql).

const TICK = 1 // seconds
const IDLE = 120_000 // ms without input before the clock pauses
const STILL = 3_000 // ms after a scroll or a page change before reading counts again
const DWELL = 10 // still seconds on a page before any of its time counts
const FLUSH = 60_000
// pages that are not reading: home, hubs, account, groups, about
const NOT_STUDY = /^\/(?:|prelims|essentials|essentials\/practice|essentials\/games|essentials\/maps|account|about|groups(?:\/.*)?)\/?$/

export const localDay = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return z.toISOString().slice(0, 10)
}
export const timeZone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata' } catch { return 'Asia/Kolkata' } }

const key = (uid) => `upscatlas.studytime.${uid}`
function readPending(uid) { try { return JSON.parse(localStorage.getItem(key(uid))) || {} } catch { return {} } }
function writePending(uid, v) { try { localStorage.setItem(key(uid), JSON.stringify(v)) } catch { /* private mode */ } }

// seconds counted in this browser and not yet saved, for today (shown on top of the account's figure)
export function unsavedToday(uid) { return uid ? readPending(uid)[localDay()] || 0 : 0 }

export function useStudyTimer(uid) {
  useEffect(() => {
    if (!uid || !supabase) return
    let lastInput = Date.now()
    let lastMove = Date.now() // last scroll or page change
    let path = window.location.pathname
    let held = 0 // still seconds on this page not yet counted (until DWELL is reached)
    let sending = false
    const onInput = () => { lastInput = Date.now() }
    const onScroll = () => { lastInput = Date.now(); lastMove = Date.now() }
    const inputs = ['pointerdown', 'keydown', 'touchstart', 'mousemove']
    const scrolls = ['scroll'] // real scrolling only: zooming or dragging a map is not scrolling
    inputs.forEach((e) => window.addEventListener(e, onInput, { passive: true, capture: true }))
    scrolls.forEach((e) => window.addEventListener(e, onScroll, { passive: true, capture: true }))

    const add = (n) => {
      const p = readPending(uid)
      const d = localDay()
      p[d] = (p[d] || 0) + n
      writePending(uid, p)
    }
    const tick = setInterval(() => {
      const now = Date.now()
      if (window.location.pathname !== path) { path = window.location.pathname; held = 0; lastMove = now; return }
      if (document.visibilityState !== 'visible' || now - lastInput > IDLE || now - lastMove < STILL) return
      if (NOT_STUDY.test(path)) return
      if (held < DWELL) { held += TICK; if (held >= DWELL) add(held); return }
      add(TICK)
    }, TICK * 1000)

    async function flush() {
      if (sending) return
      const p = readPending(uid)
      const days = Object.keys(p).filter((d) => p[d] > 0)
      if (!days.length) return
      sending = true
      try {
        for (const d of days) {
          const s = Math.min(p[d], 900)
          const { error } = await supabase.rpc('add_study_time', { p_day: d, p_seconds: s })
          if (error) break // not set up yet, or offline: keep it for later
          const now = readPending(uid)
          now[d] = Math.max(0, (now[d] || 0) - s)
          if (!now[d]) delete now[d]
          writePending(uid, now)
        }
      } catch { /* kept for the next try */ }
      sending = false
      // anything older than 2 days can no longer be saved
      const left = readPending(uid)
      const cut = localDay(new Date(Date.now() - 2 * 86400e3))
      for (const d of Object.keys(left)) if (d < cut) delete left[d]
      writePending(uid, left)
    }
    const every = setInterval(flush, FLUSH)
    const onHide = () => { if (document.visibilityState === 'hidden') flush() }
    document.addEventListener('visibilitychange', onHide)
    flush()
    return () => {
      clearInterval(tick); clearInterval(every)
      document.removeEventListener('visibilitychange', onHide)
      inputs.forEach((e) => window.removeEventListener(e, onInput, { capture: true }))
      scrolls.forEach((e) => window.removeEventListener(e, onScroll, { capture: true }))
    }
  }, [uid])
}
