import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from '../supabase.js'
import { applyRemote, getPlanner, mergeChecks, onPlannerChange } from './store.js'

// Keeps the planner in this browser and in the signed-in user's account (planner_nodes, planner_settings in
// supabase/schema.sql) in step. On sign-in both copies are merged: for each subtopic the record changed last wins,
// the settings changed last win, and timed-test answers are combined. After that, each edit is saved a moment later.
// Signed out, or if the tables are not set up yet, the planner simply stays in this browser.

const PAGE = 1000
const BATCH = 200
const MISSING = new Set(['42P01', 'PGRST205', 'PGRST202'])

let status = 'local' // local | syncing | synced | offline | unavailable
const statusListeners = new Set()
function setStatus(s) { if (s !== status) { status = s; for (const fn of statusListeners) fn() } }
export function usePlannerSyncStatus() {
  return useSyncExternalStore((fn) => { statusListeners.add(fn); return () => statusListeners.delete(fn) }, () => status, () => 'local')
}

const ok = ({ data, error }) => { if (error) throw error; return data }
const stamp = (iso) => new Date(iso).getTime() || 0

async function pull() {
  const nodes = []
  for (let from = 0; ; from += PAGE) {
    const rows = ok(await supabase.from('planner_nodes').select('node_id, record, updated_at').order('node_id').range(from, from + PAGE - 1))
    nodes.push(...rows)
    if (rows.length < PAGE) break
  }
  const settings = ok(await supabase.from('planner_settings').select('data, updated_at').maybeSingle())
  return { nodes, settings }
}

const settingsOf = (s) => ({ daily: s.daily, tests: s.tests, day: s.day, custom: s.custom || {}, auto: s.auto || null, ck: s.ck || [], su: s.su || 0 })

async function pushNodes(userId, ids) {
  const nodes = getPlanner().nodes
  const rows = ids.filter((id) => nodes[id]).map((id) => ({
    user_id: userId, node_id: id, record: nodes[id], updated_at: new Date(nodes[id].u || Date.now()).toISOString(),
  }))
  for (let i = 0; i < rows.length; i += BATCH) {
    ok(await supabase.from('planner_nodes').upsert(rows.slice(i, i + BATCH), { onConflict: 'user_id,node_id' }))
  }
}
async function pushSettings(userId) {
  const s = getPlanner()
  ok(await supabase.from('planner_settings').upsert({
    user_id: userId, data: settingsOf(s), updated_at: new Date(s.su || Date.now()).toISOString(),
  }, { onConflict: 'user_id' }))
}

// merge the account's copy into this browser's, and return what this browser has that the account lacks
function merge(userId, remote) {
  const local = getPlanner()
  // progress left here by a different account is not mixed into this one: the account's copy replaces it
  const foreign = Boolean(local.owner && local.owner !== userId)
  const nodes = foreign ? {} : { ...local.nodes }
  const push = new Set(foreign ? [] : Object.keys(local.nodes))
  for (const row of remote.nodes) {
    const r = { ...row.record, u: row.record?.u || stamp(row.updated_at) }
    const mine = nodes[row.node_id]
    if (!mine || (mine.u || 0) <= r.u) {
      nodes[row.node_id] = r
      push.delete(row.node_id)
    }
  }
  const rs = remote.settings?.data
  const remoteSu = rs ? rs.su || stamp(remote.settings.updated_at) : -1
  const localSu = foreign ? -2 : local.su || 0
  const useRemote = rs && remoteSu >= localSu
  // test answers from both, the later answer for a question kept
  const tests = { ...(foreign ? {} : local.tests) }
  for (const [qid, t] of Object.entries(rs?.tests || {})) if (!tests[qid] || tests[qid].d < t.d) tests[qid] = t
  const testsChanged = Object.keys(tests).length !== Object.keys(rs?.tests || {}).length
  // the student's own topics from both, the later edit of each kept (a removal is an edit too)
  const custom = { ...(foreign ? {} : local.custom) }
  for (const [id, c] of Object.entries(rs?.custom || {})) if (!custom[id] || (custom[id].u || 0) < (c.u || 0)) custom[id] = c
  const customChanged = Object.entries(custom).some(([id, c]) => rs?.custom?.[id]?.u !== c.u)
  // CSAT checks from both
  const ck = mergeChecks(rs?.ck, foreign ? [] : local.ck)
  const ckChanged = JSON.stringify(ck) !== JSON.stringify(rs?.ck || [])
  const next = {
    ...local, nodes, tests, custom, ck, owner: userId,
    daily: useRemote ? { ...local.daily, ...rs.daily } : local.daily,
    su: useRemote ? remoteSu : localSu < 0 ? 0 : localSu,
    day: useRemote ? rs.day ?? null : foreign ? null : local.day,
    // a copy saved by a page opened before the plan existed has no `auto` at all: it must not remove the plan
    auto: useRemote && 'auto' in rs ? rs.auto : foreign ? null : local.auto ?? null,
  }
  applyRemote(next)
  return { nodes: [...push], settings: !useRemote || testsChanged || customChanged || ckChanged }
}

function isMissing(error) { return MISSING.has(error?.code) || /planner_(nodes|settings)/.test(error?.message || '') && /not find|does not exist/.test(error?.message || '') }

// Run while a user is signed in; returns a function that stops it
export function startPlannerSync(userId) {
  if (!supabase || !userId) { setStatus('local'); return () => {} }
  let stopped = false
  let ready = false
  let timer = null
  const pending = { nodes: new Set(), settings: false }

  const flush = async () => {
    timer = null
    if (stopped || !ready) return
    const ids = [...pending.nodes]
    const settings = pending.settings
    pending.nodes.clear(); pending.settings = false
    if (!ids.length && !settings) return
    setStatus('syncing')
    try {
      if (ids.length) await pushNodes(userId, ids)
      if (settings) await pushSettings(userId)
      if (!stopped) setStatus('synced')
    } catch (error) {
      // keep the edits to try again with the next change or the next visit
      for (const id of ids) pending.nodes.add(id)
      pending.settings ||= settings
      if (!stopped) setStatus(isMissing(error) ? 'unavailable' : 'offline')
    }
  }
  const schedule = (delay = 1200) => { clearTimeout(timer); timer = setTimeout(flush, delay) }

  const off = onPlannerChange((changed) => {
    for (const id of changed.nodes || []) pending.nodes.add(id)
    if (changed.settings) pending.settings = true
    schedule()
  })
  const onOnline = () => { if (pending.nodes.size || pending.settings) schedule(0) }
  window.addEventListener('online', onOnline)

  setStatus('syncing')
  pull().then((remote) => {
    if (stopped) return
    const toPush = merge(userId, remote)
    for (const id of toPush.nodes) pending.nodes.add(id)
    if (toPush.settings) pending.settings = true
    ready = true
    if (pending.nodes.size || pending.settings) schedule(0)
    else setStatus('synced')
  }).catch((error) => { if (!stopped) setStatus(isMissing(error) ? 'unavailable' : 'offline') })

  return () => {
    stopped = true
    off()
    window.removeEventListener('online', onOnline)
    clearTimeout(timer) // edits not yet saved stay newer here and are saved at the next sign-in
    setStatus('local')
  }
}

// mounted once in the app, so test answers and edits sync from any page
export function usePlannerSync(userId) {
  useEffect(() => startPlannerSync(userId), [userId])
}
