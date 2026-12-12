import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from '../supabase.js'

// Events a signed-in user adds to the Modern History timeline. Like notes and bookmarks (src/notes/store.js and
// sync.js), they are kept in this browser and in the user's account (timeline_events in supabase/schema.sql): on
// opening the timeline both copies are merged record by record, the copy changed last winning (a deletion is a
// change too, kept as { del: true, u }), and after that each edit is saved a moment later. The account's copy is read
// again when the tab comes back into view, so events added on another device show up.
//
// event (key 'u' + random): { y: year, col: a timeline column id or 'mine' (Personal), t: the event text, u, del? }
// `owner` is the account the events belong to: they show only while that account is signed in.

const KEY = 'upscatlas.timelineEvents.v1'
const EMPTY = { v: 1, owner: null, items: {} }
const TABLE = 'timeline_events'
const PAGE = 1000
const BATCH = 100
const MISSING = new Set(['42P01', 'PGRST205', 'PGRST202'])
export const PERSONAL = 'mine'
export const YEAR_MIN = 1000
export const YEAR_MAX = 2100
export const TEXT_MAX = 300

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY))
    if (raw && raw.v === 1 && raw.items && typeof raw.items === 'object') return { ...EMPTY, ...raw }
  } catch { /* unreadable: start fresh */ }
  return EMPTY
}

let state = typeof window === 'undefined' ? EMPTY : load()
const listeners = new Set()
const changeListeners = new Set()
function commit(next, changed) {
  state = next
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode: kept for this visit */ }
  for (const fn of listeners) fn()
  if (changed) for (const fn of changeListeners) fn(changed)
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => { if (e.key === KEY) { state = load(); for (const fn of listeners) fn() } })
}
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }

// the live events of `userId`, as timeline events ({ id, y, col, t, mine: true }), oldest first
let cache = { state: null, userId: null, list: [] }
function liveFor(userId) {
  if (cache.state === state && cache.userId === userId) return cache.list
  const list = !userId || state.owner !== userId ? [] : Object.entries(state.items)
    .filter(([, r]) => !r.del && Number.isInteger(r.y) && typeof r.t === 'string' && r.t)
    .map(([id, r]) => ({ id, y: r.y, col: r.col, t: r.t, w: '', mine: true, u: r.u }))
    .sort((a, b) => a.y - b.y || a.u - b.u)
  cache = { state, userId, list }
  return list
}
export function useUserEvents(userId) {
  return useSyncExternalStore(subscribe, () => liveFor(userId), () => [])
}

export function cleanEvent({ y, col, t }) {
  const year = Number(y)
  const text = String(t ?? '').replace(/\s+/g, ' ').trim()
  if (!Number.isInteger(year) || year < YEAR_MIN || year > YEAR_MAX) throw new Error(`Enter a year between ${YEAR_MIN} and ${YEAR_MAX}.`)
  if (!text) throw new Error('Write what happened.')
  if (text.length > TEXT_MAX) throw new Error(`Keep it under ${TEXT_MAX} characters.`)
  if (typeof col !== 'string' || !/^[a-z]{2,12}$/.test(col)) throw new Error('Pick a category.')
  return { y: year, col, t: text }
}

// a different account's events in this browser are dropped before this account's are added
function own(userId) { return state.owner === userId ? state : { ...EMPTY, owner: userId } }

export function saveUserEvent(userId, id, fields) {
  if (!userId) throw new Error('Sign in to add events.')
  const base = own(userId)
  const key = id || `u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
  commit({ ...base, items: { ...base.items, [key]: { ...cleanEvent(fields), u: Date.now() } } }, [key])
  return key
}

export function deleteUserEvent(userId, id) {
  if (!userId || state.owner !== userId || !state.items[id]) return
  commit({ ...state, items: { ...state.items, [id]: { del: true, u: Date.now() } } }, [id])
}

// ------------------------------------------------------------------ sync with the account

let status = 'local' // local | syncing | synced | offline | unavailable
const statusListeners = new Set()
function setStatus(s) { if (s !== status) { status = s; for (const fn of statusListeners) fn() } }
export function useUserEventsStatus() {
  return useSyncExternalStore((fn) => { statusListeners.add(fn); return () => statusListeners.delete(fn) }, () => status, () => 'local')
}

const ok = ({ data, error }) => { if (error) throw error; return data }
const stamp = (iso) => new Date(iso).getTime() || 0
const isMissing = (error) => MISSING.has(error?.code) || (/timeline_events/.test(error?.message || '') && /not find|does not exist/.test(error?.message || ''))

async function pull() {
  const rows = []
  for (let from = 0; ; from += PAGE) {
    const got = ok(await supabase.from(TABLE).select('event_id, record, updated_at').order('event_id').range(from, from + PAGE - 1))
    rows.push(...got)
    if (got.length < PAGE) return rows
  }
}

async function push(userId, ids) {
  const rows = ids.filter((id) => state.items[id]).map((id) => ({
    user_id: userId, event_id: id, record: state.items[id], updated_at: new Date(state.items[id].u || Date.now()).toISOString(),
  }))
  for (let i = 0; i < rows.length; i += BATCH) ok(await supabase.from(TABLE).upsert(rows.slice(i, i + BATCH), { onConflict: 'user_id,event_id' }))
}

// merge the account's copy into this browser's, and return the ids this browser has newer than the account
function merge(userId, remote) {
  const base = own(userId)
  const items = { ...base.items }
  const toPush = new Set(Object.keys(items))
  for (const row of remote) {
    const r = { ...row.record, u: row.record?.u || stamp(row.updated_at) }
    const mine = items[row.event_id]
    if (!mine || (mine.u || 0) <= r.u) { items[row.event_id] = r; toPush.delete(row.event_id) }
  }
  commit({ ...base, items })
  return [...toPush]
}

function startSync(userId) {
  if (!supabase || !userId) { setStatus('local'); return () => {} }
  let stopped = false
  let ready = false
  let timer = null
  let lastPull = 0
  const pending = new Set()

  const flush = async () => {
    timer = null
    if (!ready || !pending.size) return
    const ids = [...pending]
    pending.clear()
    if (!stopped) setStatus('syncing')
    try {
      await push(userId, ids)
      if (!stopped) setStatus('synced')
    } catch (error) {
      for (const id of ids) pending.add(id) // tried again with the next change or the next visit
      if (!stopped) setStatus(isMissing(error) ? 'unavailable' : 'offline')
    }
  }
  const schedule = (delay = 800) => { clearTimeout(timer); timer = setTimeout(flush, delay) }
  const read = () => {
    lastPull = Date.now()
    setStatus('syncing')
    pull().then((rows) => {
      if (stopped) return
      for (const id of merge(userId, rows)) pending.add(id)
      ready = true
      if (pending.size) schedule(0)
      else setStatus('synced')
    }).catch((error) => { if (!stopped) setStatus(isMissing(error) ? 'unavailable' : 'offline') })
  }

  const onChange = (ids) => { for (const id of ids) pending.add(id); schedule() }
  changeListeners.add(onChange)
  const onOnline = () => { if (pending.size) schedule(0) }
  const onVisible = () => {
    if (document.visibilityState !== 'visible' || !ready || status === 'unavailable' || Date.now() - lastPull < 30000) return
    clearTimeout(timer)
    flush().then(read)
  }
  window.addEventListener('online', onOnline)
  document.addEventListener('visibilitychange', onVisible)
  read()

  return () => {
    stopped = true
    changeListeners.delete(onChange)
    window.removeEventListener('online', onOnline)
    document.removeEventListener('visibilitychange', onVisible)
    // leaving the timeline: save what is waiting now (anything that fails stays newer here and is saved next visit)
    clearTimeout(timer)
    flush()
    setStatus('local')
  }
}

// mounted by the timeline page while it is open
export function useUserEventsSync(userId) {
  useEffect(() => startSync(userId), [userId])
}
