// Revise today: when a mistake comes back. It is asked again 1, 3, 7, 15 and 30 days after it was last answered right;
// five right answers in a row and it is learnt, one wrong answer and it starts again from tomorrow.
// On a mistake (notes/store.js): step = right answers in a row here, due = the day it comes back, rev = the day it was last
// revised. Days are day numbers in India (dayNo). Mistakes noted before this page existed have none of the three.
export const GAPS = [1, 3, 7, 15, 30]
export const ROUND = 15 // questions a day, so that an old pile does not come back all at once

export const dayNo = (ms = Date.now()) => Math.floor((ms + 5.5 * 36e5) / 864e5)
const stepOf = (m) => m.step ?? (m.fixed ? 1 : 0)
export const dueOf = (m) => m.due ?? dayNo(m.fixed || m.at) + GAPS[stepOf(m)]

/** What changes on a mistake after a right answer on `day`. */
export function afterRight(m, day = dayNo()) {
  const step = stepOf(m) + 1
  return step >= GAPS.length ? { step, due: undefined, rev: day, done: Date.now() } : { step, due: day + GAPS[step], rev: day }
}
export const afterWrong = (day = dayNo()) => ({ step: 0, due: day + GAPS[0], rev: day })

/** The state of the pile. items: [[key, mistake]] as liveMistakes gives them. */
export function pile(items, day = dayNo()) {
  const open = items.filter(([, m]) => !m.done)
  // the ones missed most often first, then those waiting longest
  const due = open.filter(([, m]) => dueOf(m) <= day).sort(([, a], [, b]) => b.n - a.n || dueOf(a) - dueOf(b) || a.at - b.at)
  const doneToday = items.filter(([, m]) => m.rev === day).length
  const later = open.map(([, m]) => dueOf(m)).filter((d) => d > day)
  const next = later.length ? Math.min(...later) : null
  return { due, doneToday, today: Math.min(due.length, Math.max(0, ROUND - doneToday)), next, nextCount: later.filter((d) => d === next).length }
}

const isCsat = (m) => /CSAT/.test(m.meta)
/** About how long these take, in minutes. */
export const minutes = (items) => Math.max(1, Math.round(items.reduce((n, [, m]) => n + (m.kind === 'recall' || m.kind === 'species' ? 0.3 : isCsat(m) ? 1.8 : 0.9), 0)))

/** "tomorrow", "on Sunday", "on 14 Jan" */
export function dayWord(d, day = dayNo()) {
  if (d - day <= 1) return 'tomorrow'
  const date = new Date(d * 864e5)
  return `on ${date.toLocaleDateString('en-IN', d - day < 7 ? { weekday: 'long', timeZone: 'UTC' } : { day: 'numeric', month: 'short', timeZone: 'UTC' })}`
}
