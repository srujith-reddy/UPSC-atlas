import { useSyncExternalStore } from 'react'

// The planner's user_progress store: one record per syllabus node the user has touched, plus the exam date,
// daily targets and answers from timed PYQ tests. It lives in this browser (localStorage), so it works signed out.
// This module is small and has no syllabus data, so other pages (the PYQ test) can feed it cheaply.
//
// node record: { s: stage 0–6, read: date, notes_at: date, rev: [dates], tested: date, conf: 1–5,
//                notes: text, links: [{ t, u }], ca: [{ t, u, d }], scores: [{ c, t, d, label }] }
// dates are 'YYYY-MM-DD' in the user's own time zone. `u` on a record (and `su` for the settings) is when it last
// changed, in ms: sync.js merges this browser's copy with the account's copy by it. `owner` is the account the
// local copy was last synced with.

const KEY = 'upscatlas.planner.v1'
const EMPTY = { v: 1, exam: '', daily: { fresh: 2, revise: 5, pyq: 10 }, nodes: {}, tests: {}, day: null }

export const STAGES = ['Not started', 'Read', 'Notes made', 'Revised ×1', 'Revised ×2', 'Revised ×3', 'Tested']
export const STAGE_SHORT = ['Start', 'Read', 'Notes', 'Rev 1', 'Rev 2', 'Rev 3', 'Tested']

export const today = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return z.toISOString().slice(0, 10)
}

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY))
    if (raw && raw.v === 1) return { ...EMPTY, ...raw, daily: { ...EMPTY.daily, ...raw.daily } }
  } catch { /* unreadable: start fresh */ }
  return EMPTY
}

let state = typeof window === 'undefined' ? EMPTY : load()
const listeners = new Set()

const changeListeners = new Set()
// changed: { nodes: [ids], settings: true } for edits the user made here; left out for copies taken from the account
function commit(next, changed) {
  state = next
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode: kept for this visit only */ }
  for (const fn of listeners) fn()
  if (changed) for (const fn of changeListeners) fn(changed)
}
// sync.js listens here to save the user's edits to their account
export const onPlannerChange = (fn) => { changeListeners.add(fn); return () => changeListeners.delete(fn) }
export const applyRemote = (next) => commit(next)
if (typeof window !== 'undefined') {
  // another tab changed the plan
  window.addEventListener('storage', (e) => { if (e.key === KEY) { state = load(); for (const fn of listeners) fn() } })
}

const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
export function usePlanner() { return useSyncExternalStore(subscribe, () => state, () => EMPTY) }
export const getPlanner = () => state

function setNode(id, change) {
  const current = state.nodes[id] || { s: 0 }
  const next = { ...(typeof change === 'function' ? change(current) : { ...current, ...change }), u: Date.now() }
  commit({ ...state, nodes: { ...state.nodes, [id]: next } }, { nodes: [id] })
}

// one tap: move to the next stage, dating it. After "Tested", a tap logs another revision.
export function advance(id) {
  const date = today()
  const before = state.nodes[id] || { s: 0 }
  setNode(id, (n) => {
    const s = n.s || 0
    if (s >= 6) return { ...n, rev: [...(n.rev || []), date] }
    const to = s + 1
    const out = { ...n, s: to }
    if (to === 1) out.read = n.read || date
    if (to === 2) out.notes_at = date
    if (to >= 3 && to <= 5) out.rev = [...(n.rev || []), date]
    if (to === 6) out.tested = date
    return out
  })
  return before
}

// set the stage directly (from the node page). Moving back removes the dates of the stages undone.
export function setStage(id, to) {
  const date = today()
  setNode(id, (n) => {
    const out = { ...n, s: to }
    if (to >= 1) out.read = n.read || date; else delete out.read
    if (to >= 2) out.notes_at = n.notes_at || date; else delete out.notes_at
    const revs = [...(n.rev || [])]
    const want = Math.max(0, Math.min(3, to - 2))
    while (revs.length < want) revs.push(date)
    out.rev = to >= 6 ? revs : revs.slice(0, want)
    if (to >= 6) out.tested = n.tested || date; else delete out.tested
    return out
  })
}

export function logRevision(id) {
  const date = today()
  setNode(id, (n) => {
    const s = n.s || 0
    const out = { ...n, rev: [...(n.rev || []), date], read: n.read || date }
    // a revision implies the earlier stages; the ladder moves up to the matching "Revised" step
    if (s < 6) out.s = Math.min(5, Math.max(3, s + 1))
    return out
  })
}

export const restoreNode = (id, record) => setNode(id, () => ({ ...record }))
// a cleared subtopic keeps an empty, dated record, so the clearing reaches the account too
export const resetNode = (id) => setNode(id, () => ({ s: 0 }))
export const updateNode = (id, change) => setNode(id, change)

export function addScore(id, correct, total, label) {
  if (!(total > 0) || correct < 0 || correct > total) return
  setNode(id, (n) => ({ ...n, scores: [...(n.scores || []), { c: correct, t: total, d: today(), label: label || '' }] }))
}

// Current-affairs items tagged to a node. Any page that saves a current-affairs item can attach it here.
export function addCurrentAffair(id, item) {
  const t = String(item?.t || '').trim().slice(0, 200)
  if (!t) return
  const u = /^https?:\/\//.test(item?.u || '') ? item.u.slice(0, 500) : ''
  setNode(id, (n) => ({ ...n, ca: [...(n.ca || []), { t, u, d: item?.d || today() }] }))
}

export const setExam = (exam) => commit({ ...state, exam: /^\d{4}-\d{2}-\d{2}$/.test(exam) ? exam : '', su: Date.now() }, { settings: true })
export const setDaily = (daily) => commit({ ...state, daily: { ...state.daily, ...daily }, su: Date.now() }, { settings: true })
export const setDay = (day) => commit({ ...state, day })

// Answers given in a timed PYQ test: question id → { a: letter chosen, d: date }. Called when a test ends.
export function recordTestAnswers(answers) {
  const date = today()
  const tests = { ...state.tests }
  let changed = false
  for (const [qid, letter] of Object.entries(answers || {})) {
    if (!letter) continue
    tests[qid] = { a: letter, d: date }
    changed = true
  }
  if (changed) commit({ ...state, tests }, { settings: true })
}

export function exportPlan() { return JSON.stringify(state, null, 1) }
export function importPlan(text) {
  const raw = JSON.parse(text)
  if (!raw || raw.v !== 1 || typeof raw.nodes !== 'object') throw new Error('This is not a planner backup.')
  const now = Date.now()
  const nodes = Object.fromEntries(Object.entries(raw.nodes).map(([id, r]) => [id, { ...r, u: now }]))
  commit({ ...EMPTY, ...raw, nodes, daily: { ...EMPTY.daily, ...raw.daily }, su: now, owner: state.owner },
    { nodes: Object.keys(nodes), settings: true })
}
