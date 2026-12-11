import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from '../supabase.js'
import { applyRemote, getNotes, onNotesChange } from './store.js'

// Keeps notes and bookmarks in this browser and in the signed-in user's account (notes_pages and bookmarks in
// supabase/schema.sql) in step, the same way the planner syncs: on sign-in both copies are merged record by record,
// the copy changed last winning (a deletion is a change too), and after that each edit is saved a moment later.
// The account's copy is read again when the tab comes back into view, so notes written on another device show up.
// Signed out, or while the tables are not set up yet, notes and bookmarks simply stay in this browser.

const PAGE = 1000
const BATCH = 100
const MISSING = new Set(['42P01', 'PGRST205', 'PGRST202'])
const TABLES = { pages: ['notes_pages', 'page_id'], bookmarks: ['bookmarks', 'item_id'] }

let status = 'local' // local | syncing | synced | offline | unavailable
const statusListeners = new Set()
function setStatus(s) { if (s !== status) { status = s; for (const fn of statusListeners) fn() } }
export function useNotesSyncStatus() {
  return useSyncExternalStore((fn) => { statusListeners.add(fn); return () => statusListeners.delete(fn) }, () => status, () => 'local')
}

const ok = ({ data, error }) => { if (error) throw error; return data }
const stamp = (iso) => new Date(iso).getTime() || 0

async function pullTable(kind) {
  const [table, col] = TABLES[kind]
  const rows = []
  for (let from = 0; ; from += PAGE) {
    const got = ok(await supabase.from(table).select(`${col}, record, updated_at`).order(col).range(from, from + PAGE - 1))
    rows.push(...got.map((r) => ({ id: r[col], record: r.record, updated_at: r.updated_at })))
    if (got.length < PAGE) break
  }
  return rows
}

async function push(userId, kind, ids) {
  const [table, col] = TABLES[kind]
  const items = getNotes()[kind]
  const rows = ids.filter((id) => items[id]).map((id) => ({
    user_id: userId, [col]: id, record: items[id], updated_at: new Date(items[id].u || Date.now()).toISOString(),
  }))
  for (let i = 0; i < rows.length; i += BATCH) ok(await supabase.from(table).upsert(rows.slice(i, i + BATCH), { onConflict: `user_id,${col}` }))
}

// merge the account's copy into this browser's, and return what this browser has newer than the account
function merge(userId, remote) {
  const local = getNotes()
  // notes left here by a different account are not mixed into this one: the account's copy replaces them
  const foreign = Boolean(local.owner && local.owner !== userId)
  const next = { ...local, owner: userId }
  const out = {}
  for (const kind of ['pages', 'bookmarks']) {
    const items = foreign ? {} : { ...local[kind] }
    const toPush = new Set(Object.keys(items))
    for (const row of remote[kind]) {
      const r = { ...row.record, u: row.record?.u || stamp(row.updated_at) }
      const mine = items[row.id]
      if (!mine || (mine.u || 0) <= r.u) {
        items[row.id] = r
        toPush.delete(row.id)
      } else if ((mine.u || 0) > r.u) toPush.add(row.id)
    }
    next[kind] = items
    out[kind] = [...toPush]
  }
  applyRemote(next)
  return out
}

function isMissing(error) {
  return MISSING.has(error?.code) || (/notes_pages|bookmarks/.test(error?.message || '') && /not find|does not exist/.test(error?.message || ''))
}

export function startNotesSync(userId) {
  if (!supabase || !userId) { setStatus('local'); return () => {} }
  let stopped = false
  let ready = false
  let timer = null
  let lastPull = 0
  const pending = { pages: new Set(), bookmarks: new Set() }

  const flush = async () => {
    timer = null
    if (stopped || !ready) return
    const batch = { pages: [...pending.pages], bookmarks: [...pending.bookmarks] }
    pending.pages.clear(); pending.bookmarks.clear()
    if (!batch.pages.length && !batch.bookmarks.length) return
    setStatus('syncing')
    try {
      if (batch.pages.length) await push(userId, 'pages', batch.pages)
      if (batch.bookmarks.length) await push(userId, 'bookmarks', batch.bookmarks)
      if (!stopped) setStatus('synced')
    } catch (error) {
      // kept to try again with the next change or the next visit
      for (const id of batch.pages) pending.pages.add(id)
      for (const id of batch.bookmarks) pending.bookmarks.add(id)
      if (!stopped) setStatus(isMissing(error) ? 'unavailable' : 'offline')
    }
  }
  const schedule = (delay = 1500) => { clearTimeout(timer); timer = setTimeout(flush, delay) }
  const hasPending = () => pending.pages.size || pending.bookmarks.size

  const pull = () => {
    lastPull = Date.now()
    setStatus('syncing')
    Promise.all([pullTable('pages'), pullTable('bookmarks')]).then(([pages, bookmarks]) => {
      if (stopped) return
      const toPush = merge(userId, { pages, bookmarks })
      for (const id of toPush.pages) pending.pages.add(id)
      for (const id of toPush.bookmarks) pending.bookmarks.add(id)
      ready = true
      if (hasPending()) schedule(0)
      else setStatus('synced')
    }).catch((error) => { if (!stopped) setStatus(isMissing(error) ? 'unavailable' : 'offline') })
  }

  const off = onNotesChange((changed) => {
    for (const id of changed.pages || []) pending.pages.add(id)
    for (const id of changed.bookmarks || []) pending.bookmarks.add(id)
    schedule()
  })
  const onOnline = () => { if (hasPending()) schedule(0) }
  const onVisible = () => {
    if (document.visibilityState !== 'visible' || !ready || status === 'unavailable' || Date.now() - lastPull < 30000) return
    // save what is waiting first, so the account copy read back is not older than this browser's
    clearTimeout(timer)
    flush().then(pull)
  }
  window.addEventListener('online', onOnline)
  document.addEventListener('visibilitychange', onVisible)
  pull()

  return () => {
    stopped = true
    off()
    window.removeEventListener('online', onOnline)
    document.removeEventListener('visibilitychange', onVisible)
    clearTimeout(timer) // edits not yet saved stay newer here and are saved at the next sign-in
    setStatus('local')
  }
}

// mounted once in the app, so a bookmark made on any page syncs
export function useNotesSync(userId) {
  useEffect(() => startNotesSync(userId), [userId])
}
