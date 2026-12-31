import { supabase } from './supabase.js'

// When the review card appears. Only time with the tab in view counts, added up across pages and visits:
//  - after 15 minutes; if put off, once more after another hour; then never again
//  - never after a review was sent, during a timed test, in focus mode, over a map or timeline, or on top of another card
//  - upscatlas.in/?review opens it straight away (a link to share)
const MIN = 60_000
export const FIRST_MS = 15 * MIN
const AGAIN_MS = 60 * MIN
const KEY = 'upscatlas.review'

let spare = null // private mode can refuse storage: the count then lasts until the page is closed
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || spare || { ms: 0 } } catch { return spare || { ms: 0 } } }
const write = (v) => { spare = v; try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* kept in spare */ } }

/** Adds visible time; true when it is time to ask. */
export function spend(ms) {
  const v = read()
  if (v.done) return false
  v.ms += ms
  write(v)
  return v.ms >= (v.next || FIRST_MS)
}
export function putOff() { const v = read(); write(v.next ? { ...v, done: 'no' } : { ...v, next: v.ms + AGAIN_MS }) }
export const finish = () => write({ ...read(), done: 'sent' })

// [the name saved in the database, the name on the card]
export const PARTS = [
  ['Prelims', [['pyq', 'Previous year questions'], ['daily', 'Daily 10'], ['games', 'Practice games'], ['recall', 'Active Recall'], ['tricks', 'Tricks and PYQ analysis'], ['csat', 'CSAT guide'], ['planner', 'Syllabus and planner']]],
  ['Mains and Essentials', [['mains', 'Mains questions'], ['maps', 'India and World maps'], ['timelines', 'History timelines'], ['museum', 'Art & Culture museum'], ['economy', 'Economy'], ['essentials', 'Polity, Environment, Defence'], ['notes', 'Notes'], ['groups', 'Study groups']]],
]

export const OVERALL = 'overall' // the stars for the whole site

// the email column comes from supabase/review-email.sql; without it the review still goes, only without the email
export async function sendReview({ ratings, favourite, weak, suggestion, email = '' }) {
  if (!supabase) return false
  const row = { ratings, favourite: favourite || null, weak: weak.trim() || null, suggestion: suggestion.trim() || null }
  const add = (r) => supabase.from('reviews').insert(r)
  try {
    let { error } = await add(email.trim() ? { ...row, email: email.trim().toLowerCase() } : row)
    if (error?.code === 'PGRST204') ({ error } = await add(row))
    return !error
  } catch { return false }
}
