// Daily 10 on this device: today's answers so far, and each finished day's score.
import { dayNumber, today } from './day.js'

const KEY = 'upscatlas.daily.v1'
export function readDaily() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); return { days: s?.days || {}, now: s?.now || null } } catch { return { days: {}, now: null } }
}
export function writeDaily(change) {
  const s = { ...readDaily(), ...change }
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* private mode: kept for this visit only */ }
  return s
}
// days in a row up to today (or yesterday, while today's set is still open)
export function streakOf(days, date = today()) {
  const have = new Set(Object.keys(days).map(dayNumber))
  let n = dayNumber(date), run = 0
  if (!have.has(n)) n--
  while (have.has(n--)) run++
  return run
}
