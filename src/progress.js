import { supabase } from './supabase.js'
import { timeZone } from './studyTime.js'
import { guestDid } from './visitor.js'

// Practice activity outside the PYQ bank: Practice rounds (map games, Polity Recall) and Active Recall questions viewed.
// Kept in this browser for everyone; for a signed-in user it is also saved to their account, which feeds the leaderboards.

const KEY = 'upscatlas.activity.v1'

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} }
}
function write(v) {
  try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* private mode */ }
}

export function localActivity() {
  const a = read()
  return { recallSeen: Object.keys(a.recallSeen || {}).length, rounds: a.rounds || 0, correct: a.correct || 0, answered: a.answered || 0, points: a.points || 0 }
}

async function signedIn() {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session?.user?.id ?? null
}

// a finished Practice round: `game` is the set it came from (map:india:…, polity:…)
export function recordRound(game, correct, total, points) {
  if (!total) return
  const a = read()
  a.rounds = (a.rounds || 0) + 1
  a.correct = (a.correct || 0) + correct
  a.answered = (a.answered || 0) + total
  a.points = (a.points || 0) + Math.max(0, points)
  write(a)
  sendRound(game, correct, total, points)
  signedIn().then((uid) => { if (!uid) guestDid(String(game).startsWith('daily:') ? 'daily' : 'game', total, correct) }).catch(() => {})
}

// the same round to the signed-in user's account only; true once it is saved there
export function sendRound(game, correct, total, points) {
  return signedIn().then(async (uid) => {
    if (!uid) return false
    const { error } = await supabase.from('practice_rounds').insert({
      game: String(game || 'practice').slice(0, 120), correct, total, points: Math.min(total * 100, Math.max(0, Math.round(points))),
    })
    return !error
  }).catch(() => false) // kept locally
}

// one day's Daily 10 scores: everyone, or the members of a study group
export async function loadDailyBoard(day, group) {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('daily_board', { p_day: day, gid: group })
  if (error) throw error
  return data
}

// the signed-in user's own Daily 10 scores by date; the first finished set of a day counts, as on the board
export async function loadMyDaily() {
  if (!supabase) return {}
  const { data, error } = await supabase.from('practice_rounds').select('game, correct').like('game', 'daily:%').eq('total', 10)
    .order('completed_at', { ascending: false }).order('id', { ascending: false }).limit(500)
  if (error) throw error
  return Object.fromEntries(data.map((r) => [r.game.slice(6), r.correct]))   // newest first, so the day's first set is written last
}

export function isRecallSeen(id) { return Boolean(read().recallSeen?.[id]) }

// an Active Recall question shown to the user (counted once per question)
const pending = new Set()
let flushTimer = null
export function recordRecallSeen(id) {
  if (!id) return
  const a = read()
  a.recallSeen ||= {}
  if (a.recallSeen[id]) return
  a.recallSeen[id] = 1
  write(a)
  pending.add(String(id).slice(0, 160))
  clearTimeout(flushTimer)
  flushTimer = setTimeout(flushRecall, 1500)
}
async function flushRecall() {
  const ids = [...pending]
  pending.clear()
  if (!ids.length) return
  try {
    const uid = await signedIn()
    if (!uid) { guestDid('recall', ids.length); return }
    await supabase.from('recall_seen').upsert(ids.map((question_id) => ({ question_id })), { onConflict: 'user_id,question_id', ignoreDuplicates: true })
  } catch { /* kept locally */ }
}

// after sign-in: Active Recall questions seen as a guest in this browser go to the account
export async function syncLocalRecall() {
  if (!supabase) return
  const ids = Object.keys(read().recallSeen || {}).map((id) => String(id).slice(0, 160))
  for (let i = 0; i < ids.length; i += 500) {
    const { error } = await supabase.from('recall_seen').upsert(ids.slice(i, i + 500).map((question_id) => ({ question_id })),
      { onConflict: 'user_id,question_id', ignoreDuplicates: true })
    if (error) throw error
  }
}

// leaderboards: top users for 'pyq' (questions answered), 'recall' (questions viewed), 'practice' (points)
export async function loadLeaderboard(board) {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('leaderboard', { board })
  if (error) throw error
  return data
}

// the signed-in user's own totals as the server counts them
export async function loadMyActivity() {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('my_activity')
  if (error) throw error
  return Array.isArray(data) ? data[0] : data
}

// the signed-in user's activity per day (the calendar on My progress)
export async function loadMyCalendar(days = 371) {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('my_calendar', { p_days: days, p_tz: timeZone() })
  if (error) throw error
  return data
}
