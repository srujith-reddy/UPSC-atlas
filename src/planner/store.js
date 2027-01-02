import { useSyncExternalStore } from 'react'

// The planner's user_progress store: one record per syllabus node the user has touched, plus the exam date,
// daily targets and answers from timed PYQ tests. It lives in this browser (localStorage), so it works signed out.
// This module is small and has no syllabus data, so other pages (the PYQ test) can feed it cheaply.
//
// node record: { s: step 0–5 (Not started … Revised ×3), tested: date marked tested, read: date, notes_at: date, rev: [dates], tested: date, conf: 1–5,
//                notes: text, links: [{ t, u }], ca: [{ t, u, d }], scores: [{ c, t, d, label }] }
// dates are 'YYYY-MM-DD' in the user's own time zone. `u` on a record (and `su` for the settings) is when it last
// changed, in ms: sync.js merges this browser's copy with the account's copy by it. `owner` is the account the
// local copy was last synced with.

const KEY = 'upscatlas.planner.v1'
const EMPTY = { v: 1, exam: '', daily: { fresh: 2, revise: 5, pyq: 10 }, nodes: {}, tests: {}, day: null, custom: {}, auto: null, ck: [] }

export const STAGES = ['Not started', 'Read', 'Notes made', 'Revised ×1', 'Revised ×2', 'Revised ×3']
export const STAGE_SHORT = ['', 'Read', 'Notes', 'Rev 1', 'Rev 2', 'Rev 3']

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

// Five steps, each its own button: Read, Notes made, Revised ×1, ×2, ×3. Tapping a step sets the subtopic to it;
// tapping the step it is already on takes it back one. Moving back removes the dates of the steps undone.
// "Tested" is separate: it comes from PYQ answers and test scores, or the user marks it on the subtopic page.
export function setStage(id, to) {
  const date = today()
  const before = state.nodes[id] || { s: 0 }
  setNode(id, (n) => {
    const out = { ...n, s: to }
    delete out.q
    if (to >= 1) out.read = n.read || date; else delete out.read
    if (to >= 2) out.notes_at = n.notes_at || date; else delete out.notes_at
    const revs = [...(n.rev || [])]
    const want = Math.max(0, to - 2)
    while (revs.length < want) revs.push(date)
    // records from before the five-step change kept "Tested" as step 6
    if (n.s === 6 && !n.tested) out.tested = date
    out.rev = to === 5 ? revs : revs.slice(0, want) // at Revised ×3, later revisions stay
    return out
  })
  return before
}
/** A quick look (week.js): seen once in a few minutes, which is less than reading it. Marked q on the record. */
export function quickLook(id) { setNode(id, (n) => ({ ...n, s: Math.max(1, n.s || 0), read: n.read || today(), q: true })) }
export const tapStage = (id, step) => setStage(id, Math.min(5, (state.nodes[id]?.s || 0)) === step ? step - 1 : step)

export function setTested(id, on) {
  setNode(id, (n) => {
    const out = { ...n, tested: on ? n.tested || today() : undefined }
    if (n.s === 6) out.s = 5
    if (!on) delete out.tested
    return out
  })
}

// a revision moves the subtopic up to the matching "Revised" step; after the third, more revisions are just dated
export function logRevision(id) {
  const date = today()
  setNode(id, (n) => {
    const s = Math.min(5, n.s || 0)
    const out = { ...n, rev: [...(n.rev || []), date], read: n.read || date, s: Math.min(5, Math.max(3, s + 1)) }
    delete out.q
    if (n.s === 6) { out.s = 5; out.tested = n.tested || date }
    return out
  })
}

// the student's own priority for a topic: 'must', 'normal' or 'skip' (week.js). One left out also leaves today's list.
/** How big a topic is for this student: 'small', 'normal' or 'big'. */
export const setSize = (id, z) => setNode(id, { z })
export function setPriority(id, p) {
  setNode(id, { p })
  const day = planDay()
  if (p === 'skip' && day?.items.some(([x]) => x === id)) setAuto(withToday(day.items.filter(([x]) => x !== id)))
}

export const restoreNode = (id, record) => setNode(id, () => ({ ...record }))
// a cleared subtopic keeps an empty, dated record, so the clearing reaches the account too
export const resetNode = (id) => setNode(id, (n) => ({ s: 0, ...(n.p ? { p: n.p } : {}), ...(n.z ? { z: n.z } : {}) }))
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

export const setDaily = (daily) => commit({ ...state, daily: { ...state.daily, ...daily }, su: Date.now() }, { settings: true })
// the subtopics the student chose to study today (their choice; the planner never picks them)
// With a plan running (auto), "today" is the plan's own list, so a topic added by hand joins it there.
const roundNext = (r) => ((r?.s || 0) >= 1 ? Math.max(r.rev?.length || 0, r.s - 2, 0) + 1 : 0)
const planDay = () => (state.auto?.on && state.auto.day?.d === today() ? state.auto.day : null)
const withToday = (items) => ({ ...state.auto, day: { ...state.auto.day, items } })
export function togglePick(id) {
  const date = today()
  const day = planDay()
  if (day) {
    const has = day.items.some(([x]) => x === id)
    setAuto(withToday(has ? day.items.filter(([x]) => x !== id) : [...day.items, [id, roundNext(state.nodes[id])]]))
    return
  }
  const picks = state.day?.date === date ? state.day.picks || [] : []
  const next = picks.includes(id) ? picks.filter((p) => p !== id) : [...picks, id]
  commit({ ...state, day: { date, picks: next }, su: Date.now() }, { settings: true })
}
// Topics the student adds because the syllabus list does not have them: id → { sub: subject id, topic, label, u }.
// A removed one keeps { del: true, u } so the removal reaches the account too. Its progress record lives in nodes.
export function addCustom({ sub, topic, label }) {
  const name = String(label || '').trim().slice(0, 120)
  if (!name) return null
  const id = `my/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
  const date = today()
  const picks = state.day?.date === date ? state.day.picks || [] : []
  const def = { sub: sub || '', topic: String(topic || '').trim().slice(0, 120), label: name, u: Date.now() }
  const day = planDay()
  commit({ ...state, custom: { ...state.custom, [id]: def }, ...(day ? { auto: withToday([...day.items, [id, 0]]) } : { day: { date, picks: [...picks, id] } }), su: Date.now() }, { settings: true })
  return id
}
export function removeCustom(id) {
  const date = today()
  const picks = (state.day?.date === date ? state.day.picks || [] : []).filter((p) => p !== id)
  commit({ ...state, custom: { ...state.custom, [id]: { del: true, u: Date.now() } }, day: { date, picks }, auto: planDay() ? withToday(planDay().items.filter(([x]) => x !== id)) : state.auto, su: Date.now() }, { settings: true })
}

// The plan that makes itself (week.js). `quiet` is for the list of a new day: each device works it out the same way
// from the same records, so it is not an edit and must not win over a newer copy in the account.
export const setAuto = (auto, { quiet = false } = {}) =>
  commit({ ...state, auto, su: quiet ? state.su : Date.now() }, quiet ? undefined : { settings: true })

export const todaysPicks = () => (state.day?.date === today() ? state.day.picks || [] : [])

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

// Finished CSAT checks (csatCheck/CsatCheck.jsx), oldest first: { at, d, k: which one, r: { part: marks }, lv?: levels chosen after it }.
// They are kept apart from the plan, so that a check taken signed out never replaces a plan waiting in the account.
export const mergeChecks = (...lists) => [...new Map(lists.flat().filter(Boolean).sort((x, y) => (x.lv ? 1 : 0) - (y.lv ? 1 : 0)).map((x) => [x.at, x])).values()].sort((x, y) => x.at - y.at).slice(-12)
export const saveCheck = (check) => commit({ ...state, ck: mergeChecks(state.ck, [check]) }, { settings: true })

export function exportPlan() { return JSON.stringify(state, null, 1) }
export function importPlan(text) {
  const raw = JSON.parse(text)
  if (!raw || raw.v !== 1 || typeof raw.nodes !== 'object') throw new Error('This is not a planner backup.')
  const now = Date.now()
  const nodes = Object.fromEntries(Object.entries(raw.nodes).map(([id, r]) => [id, { ...r, u: now }]))
  commit({ ...EMPTY, ...raw, nodes, daily: { ...EMPTY.daily, ...raw.daily }, su: now, owner: state.owner },
    { nodes: Object.keys(nodes), settings: true })
}
