import { useEffect } from 'react'
import { supabase } from './supabase.js'

// Time spent studying, for signed-in users: counted while a UPSCAtlas tab is visible and the user has clicked,
// typed, scrolled or touched it in the last 2 minutes (a tab left open does not count). Seconds pile up per local
// day in this browser and are sent to the account about once a minute (add_study_time in supabase/schema.sql).

const TICK = 5 // seconds
const IDLE = 120_000 // ms without input before the clock pauses
const FLUSH = 60_000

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
    let sending = false
    const onInput = () => { lastInput = Date.now() }
    const events = ['pointerdown', 'keydown', 'scroll', 'wheel', 'touchstart', 'mousemove']
    events.forEach((e) => window.addEventListener(e, onInput, { passive: true, capture: true }))

    const tick = setInterval(() => {
      if (document.visibilityState !== 'visible' || Date.now() - lastInput > IDLE) return
      const p = readPending(uid)
      const d = localDay()
      p[d] = (p[d] || 0) + TICK
      writePending(uid, p)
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
      events.forEach((e) => window.removeEventListener(e, onInput, { capture: true }))
    }
  }, [uid])
}
