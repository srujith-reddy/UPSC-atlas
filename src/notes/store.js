import { useSyncExternalStore } from 'react'
import { afterRight, afterWrong, dayNo, dueOf } from '../revise/schedule.js'

// Notes and bookmarks, kept in this browser (localStorage) so they work signed out; sync.js copies them to the
// signed-in user's account. This module has no editor code, so the PYQ and Active Recall pages can import it cheaply
// for their bookmark toggles.
//
// page: { title, parent: page id | null, order: number among its siblings, blocks: [block], u, del? }
// block: { id, t: 'p'|'h1'|'h2'|'h3'|'ul'|'ol'|'todo'|'quote'|'hr'|'code', html, checked?, indent? }
// bookmark (key 'pyq:<question id>' or 'recall:<subject>/<chapter>/<section>/<card id>'):
//   { kind: 'pyq'|'recall', text, meta, to, at: when it was added, u, del? }
// `u` is when a record last changed, in ms: sync.js keeps the later copy of each record. A deleted page or removed
// bookmark keeps { del: true, u } so the deletion reaches the account too. `owner` is the account last synced with.

const KEY = 'upscatlas.notes.v1'
const EMPTY = { v: 1, pages: {}, bookmarks: {} }
export const BOOKMARKS_PAGE = 'bookmarks'
// The mistakes notebook is one hidden record among the pages ({ hidden: true, items }), so it syncs with the pages
// (notes_pages, page_id 'mistakes') and needs no table of its own. It never shows in the page tree.
export const MISTAKES_PAGE = 'mistakes'

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY))
    if (raw && raw.v === 1) return { ...EMPTY, ...raw, pages: raw.pages || {}, bookmarks: raw.bookmarks || {} }
  } catch { /* unreadable: start fresh */ }
  return EMPTY
}

let state = typeof window === 'undefined' ? EMPTY : load()
const listeners = new Set()
const changeListeners = new Set()
let writeTimer = null

function persist() {
  writeTimer = null
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode or full: kept for this visit */ }
}
// changed: { pages: [ids], bookmarks: [keys] } for edits made here; left out for copies taken from the account
function commit(next, changed, { soon = false } = {}) {
  state = next
  // typing saves many times a second: the write to localStorage waits for a pause
  clearTimeout(writeTimer)
  if (soon) writeTimer = setTimeout(persist, 300)
  else persist()
  for (const fn of listeners) fn()
  if (changed) for (const fn of changeListeners) fn(changed)
}
export const flushNotes = () => { if (writeTimer) { clearTimeout(writeTimer); persist() } }
export const onNotesChange = (fn) => { changeListeners.add(fn); return () => changeListeners.delete(fn) }
export const applyRemote = (next) => commit(next)
export const getNotes = () => state
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushNotes)
  // another tab changed the notes
  window.addEventListener('storage', (e) => { if (e.key === KEY) { state = load(); for (const fn of listeners) fn() } })
}

const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
export function useNotes() { return useSyncExternalStore(subscribe, () => state, () => EMPTY) }

const newId = (prefix = '') => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
export const blockId = () => newId('b')

// ------------------------------------------------------------------ pages

export const livePages = (s = state) => Object.entries(s.pages).filter(([, p]) => !p.del && !p.hidden)
export const childrenOf = (parent, s = state) => livePages(s)
  .filter(([, p]) => (p.parent || null) === parent && (!p.parent || (s.pages[p.parent] && !s.pages[p.parent].del)))
  .sort(([a, x], [b, y]) => (x.order - y.order) || (a < b ? -1 : 1))
// pages whose parent was deleted on another device show at the top level instead of disappearing
export const rootPages = (s = state) => livePages(s)
  .filter(([, p]) => !p.parent || !s.pages[p.parent] || s.pages[p.parent].del)
  .sort(([a, x], [b, y]) => (x.order - y.order) || (a < b ? -1 : 1))
const siblingsOf = (parent, s = state) => (parent ? childrenOf(parent, s) : rootPages(s))

export function createPage({ parent = null, title = '' } = {}) {
  const id = newId('n')
  const sibs = siblingsOf(parent)
  const order = sibs.length ? sibs[sibs.length - 1][1].order + 1 : 0
  const page = { title, parent, order, blocks: [{ id: blockId(), t: 'p', html: '' }], u: Date.now() }
  commit({ ...state, pages: { ...state.pages, [id]: page } }, { pages: [id] })
  return id
}

export function updatePage(id, change, opts) {
  const current = state.pages[id]
  if (!current || current.del) return
  const next = { ...current, ...change, u: Date.now() }
  commit({ ...state, pages: { ...state.pages, [id]: next } }, { pages: [id] }, opts)
}

const isInside = (id, ancestor) => {
  for (let p = state.pages[id]; p; p = state.pages[p.parent]) if (p.parent === ancestor) return true
  return false
}

// Put a page under `parent` (null: top level) at position `index` among its new siblings. Only the moved page's
// order changes (it takes a value between its new neighbours), so a move is one record to sync.
export function movePage(id, parent, index) {
  if (!state.pages[id] || id === parent || (parent && isInside(parent, id))) return
  const sibs = siblingsOf(parent).filter(([sid]) => sid !== id)
  const i = Math.max(0, Math.min(index, sibs.length))
  const before = sibs[i - 1]?.[1].order
  const after = sibs[i]?.[1].order
  const order = before == null && after == null ? 0 : before == null ? after - 1 : after == null ? before + 1 : (before + after) / 2
  updatePage(id, { parent, order })
}
export const pagePosition = (id) => {
  const p = state.pages[id]
  const parent = p?.parent && state.pages[p.parent] && !state.pages[p.parent].del ? p.parent : null
  return { parent, index: siblingsOf(parent).findIndex(([sid]) => sid === id), siblings: siblingsOf(parent) }
}

// deletes the page and every page inside it
export function deletePage(id) {
  const gone = [id]
  for (let i = 0; i < gone.length; i++) for (const [cid] of childrenOf(gone[i])) gone.push(cid)
  const now = Date.now()
  const pages = { ...state.pages }
  for (const gid of gone) if (pages[gid]) pages[gid] = { del: true, u: now }
  commit({ ...state, pages }, { pages: gone })
  return gone
}

// A hidden record kept among the pages for another part of the site (the user's own map places, src/maps/mine.js), so that
// it is saved and synced like a page but never shows in the page tree. record null: removed
export function putHidden(id, record) {
  const u = Date.now()
  commit({ ...state, pages: { ...state.pages, [id]: record ? { ...record, hidden: true, u } : { del: true, u } } }, { pages: [id] })
}

// undoes a deletion: the records taken before deletePage are put back, dated now so the account takes them too
export function restorePages(records) {
  const now = Date.now()
  const pages = { ...state.pages }
  for (const [id, p] of Object.entries(records)) pages[id] = { ...p, u: now }
  commit({ ...state, pages }, { pages: Object.keys(records) })
}

export const pagePath = (id, s = state) => {
  const out = []
  for (let p = s.pages[id], pid = id; p && !p.del && out.length < 20; pid = p.parent, p = s.pages[p.parent]) out.unshift([pid, p])
  return out
}

// ------------------------------------------------------------------ bookmarks

export const pyqBookmarkKey = (questionId) => `pyq:${questionId}`
export const recallBookmarkKey = (subject, chapter, section, card) => `recall:${subject}/${chapter}/${section}/${card}`

export function setBookmark(key, record) {
  const now = Date.now()
  const next = record
    ? { kind: record.kind, text: String(record.text || '').slice(0, 600), meta: String(record.meta || '').slice(0, 200), to: record.to || '', at: now, u: now }
    : { del: true, u: now }
  commit({ ...state, bookmarks: { ...state.bookmarks, [key]: next } }, { bookmarks: [key] })
}
export const toggleBookmark = (key, record) => setBookmark(key, state.bookmarks[key] && !state.bookmarks[key].del ? null : record)
export const removeBookmark = (key) => setBookmark(key, null)
export function useBookmarked(key) {
  return useSyncExternalStore(subscribe, () => Boolean(state.bookmarks[key] && !state.bookmarks[key].del), () => false)
}
export const liveBookmarks = (s = state) => Object.entries(s.bookmarks).filter(([, b]) => !b.del)

// ------------------------------------------------------------------ mistakes notebook
// item (same keys as bookmarks): { kind, text, meta, to, yours?, right?, n: times got wrong, at: last time wrong,
//   fixed?: when answered right after that, why?: the student's note, done?: marked as learnt, last?: what recorded it,
//   reasons?: why it was wrong (pages/WhyWrong.jsx), lucky?: right, but on a 50-50 or a guess,
//   step?, due?, rev?: when it comes back in Revise today (revise/schedule.js) }

const mistakesOf = (s = state) => { const m = s.pages[MISTAKES_PAGE]; return m && !m.del ? m.items || {} : {} }
export const liveMistakes = (s = state) => Object.entries(mistakesOf(s))
function writeMistakes(items) {
  const u = Date.now()
  commit({ ...state, pages: { ...state.pages, [MISTAKES_PAGE]: { hidden: true, title: 'Mistakes', items, u } } }, { pages: [MISTAKES_PAGE] })
}
const MAX_MISTAKES = 400 // keeps the synced record well under its size limit; the oldest learnt ones go first

// a wrong answer: `source` names what recorded it (a test attempt, a practice answer), so the same one is not counted twice
export function recordMistake(key, item, source = '') {
  const items = { ...mistakesOf() }
  const cur = items[key]
  if (cur && source && cur.last === source) return
  const now = Date.now()
  items[key] = {
    ...(cur || {}), kind: item.kind, text: String(item.text || '').slice(0, 400), meta: String(item.meta || '').slice(0, 200), to: item.to || '',
    ...(item.yours ? { yours: item.yours, right: item.right } : {}),
    n: (cur?.n || 0) + 1, at: now, fixed: undefined, done: undefined, lucky: undefined, reasons: undefined, last: source || undefined, step: 0, due: dayNo(now) + 1,
  }
  writeMistakes(trim(items))
}
function trim(items) {
  const keys = Object.keys(items)
  if (keys.length > MAX_MISTAKES) {
    const drop = keys.sort((a, b) => (items[b].done ? 1 : 0) - (items[a].done ? 1 : 0) || items[a].at - items[b].at).slice(0, keys.length - MAX_MISTAKES)
    for (const k of drop) delete items[k]
  }
  return items
}
// right in a test, but on a 50-50 or a guess: it comes back tomorrow like a mistake, and is not counted as one (n stays)
export function recordLucky(key, item, source = '') {
  const cur = mistakesOf()[key]
  if (cur && (cur.last === source || (cur.at > 0 && !cur.done && cur.step === 0 && cur.due === dayNo() + 1))) return
  writeMistakes(trim({ ...mistakesOf(), [key]: {
    ...(cur || {}), kind: item.kind, text: String(item.text || '').slice(0, 400), meta: String(item.meta || '').slice(0, 200), to: item.to || '',
    yours: item.yours, right: item.right, n: cur?.n || 0, at: cur?.n ? cur.at : Date.now(), fixed: undefined, done: undefined, lucky: true, last: source || undefined, step: 0, due: dayNo() + 1,
  } }))
}
// answered right later: the notebook shows it as fixed (it stays until the student removes it)
export function markRight(key) {
  const cur = mistakesOf()[key]
  // a mistake that was due counts as revised, wherever it was answered
  const due = cur && !cur.done && dueOf(cur) <= dayNo()
  if (!cur || (cur.fixed && !due)) return
  writeMistakes({ ...mistakesOf(), [key]: { ...cur, ...(due ? afterRight(cur) : {}), fixed: Date.now() } })
}
// answered in Revise today
export function reviseMistake(key, ok, letter) {
  const cur = mistakesOf()[key]
  if (!cur) return
  const now = Date.now()
  writeMistakes({ ...mistakesOf(), [key]: ok ? { ...cur, ...afterRight(cur), fixed: now }
    : { ...cur, ...afterWrong(), n: cur.n + 1, at: now, fixed: undefined, lucky: undefined, last: `r:${now}`, ...(letter ? { yours: letter } : {}) } })
}
// its question is no longer on the site: kept in the notebook, not asked again
export const dismissMistake = (key) => updateMistake(key, { done: Date.now() })
export function updateMistake(key, change) {
  const cur = mistakesOf()[key]
  if (!cur) return
  writeMistakes({ ...mistakesOf(), [key]: { ...cur, ...change } })
}
export function removeMistake(key) {
  const items = { ...mistakesOf() }
  const old = items[key]
  delete items[key]
  writeMistakes(items)
  return old
}
export const restoreMistake = (key, record) => writeMistakes({ ...mistakesOf(), [key]: record })
