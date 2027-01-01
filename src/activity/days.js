import { localDay } from '../studyTime.js'

// Active days, streaks and time, from `days`: 'YYYY-MM-DD' → { actions, seconds }.
export const isActive = (d) => Boolean(d) && (d.actions > 0 || d.seconds >= 300)

export function toDays(rows) {
  const out = {}
  for (const r of rows || []) out[String(r.day).slice(0, 10)] = { actions: Number(r.actions) || 0, seconds: Number(r.seconds) || 0 }
  return out
}

export const back = (n) => localDay(new Date(Date.now() - n * 86400e3))

// streaks, consistency and time over the calendar
export function summarise(days, span = 365) {
  const today = localDay()
  let current = 0
  // today still counts if it is not over yet: a streak stays alive until a whole day is missed
  for (let i = isActive(days[today]) ? 0 : 1; i < span; i++) { if (isActive(days[back(i)])) current++; else break }
  let longest = 0, run = 0, activeDays = 0, total = 0, actions = 0
  for (let i = span - 1; i >= 0; i--) {
    const d = days[back(i)]
    if (isActive(d)) { run++; activeDays++; longest = Math.max(longest, run) } else run = 0
    if (d) { total += d.seconds; actions += d.actions }
  }
  let last30 = 0, week = 0
  for (let i = 0; i < 30; i++) { if (isActive(days[back(i)])) last30++; if (i < 7) week += days[back(i)]?.seconds || 0 }
  return { current, longest, activeDays, total, actions, week, today: days[today]?.seconds || 0, consistency: Math.round((last30 / 30) * 100), last30 }
}
