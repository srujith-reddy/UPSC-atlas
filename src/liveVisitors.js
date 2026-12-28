// Live visitor count, through Supabase Realtime Presence: every open copy of the app joins
// one channel, and the count is the number of distinct browsers present on it. No table is
// involved. Without Supabase configured the count stays null and nothing is shown.
import { useSyncExternalStore } from 'react'
import { supabase } from './supabase.js'
import { isRobot } from './visitor.js'

const listeners = new Set()
let count = null
let joined = false

function visitorKey() {
  // one key per browser, so several tabs of the same visitor count once
  try {
    let key = localStorage.getItem('upscatlas.visitor')
    if (!key) {
      key = crypto.randomUUID?.() || Math.random().toString(36).slice(2)
      localStorage.setItem('upscatlas.visitor', key)
    }
    return key
  } catch {
    return Math.random().toString(36).slice(2)
  }
}

// only visitors on the real site count: local dev servers, Vercel previews and other copies stay out
const LIVE_HOSTS = ['upscatlas.in', 'www.upscatlas.in']

/** watchOnly: see the count without being part of it (the owner's page). Robots are never part of it. */
export function joinLiveVisitors(watchOnly = false) {
  if (joined || !supabase || !LIVE_HOSTS.includes(window.location.hostname)) return
  joined = true
  const channel = supabase.channel('live-visitors', { config: { presence: { key: visitorKey() } } })
  channel
    .on('presence', { event: 'sync' }, () => {
      count = Object.keys(channel.presenceState()).length
      listeners.forEach((notify) => notify())
    })
    .subscribe((status) => {
      if (status === 'SUBSCRIBED' && !watchOnly && !navigator.webdriver && !isRobot()) channel.track({ since: new Date().toISOString() })
    })
}

function subscribe(notify) {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

export function useLiveVisitors() {
  return useSyncExternalStore(subscribe, () => count, () => null)
}
