// The CSAT check (CsatCheck.jsx): four checks of 15 real questions, five from each part, from 2024 to 2026 only.
// The letter beside each question is the answer worked out again by hand, apart from the answer key. scripts/check_csat_check.mjs
// stops if one differs from the key. Passages come from 2024 and 2025, whose key is final; from 2026 (key still
// provisional) only maths and reasoning, where the working itself proves the answer.
export const SETS = [
  { read: { '2024-A-061': 'a', '2025-A-041': 'b', '2025-A-014': 'a', '2024-A-041': 'c', '2025-A-072': 'd' },
    maths: { '2026-A-043': 'b', '2026-A-065': 'a', '2026-A-042': 'c', '2025-A-039': 'c', '2024-A-029': 'a' },
    reason: { '2025-A-066': 'b', '2026-A-056': 'd', '2024-A-040': 'c', '2026-A-044': 'd', '2026-A-036': 'a' } },
  { read: { '2024-A-062': 'd', '2025-A-071': 'b', '2024-A-043': 'a', '2024-A-003': 'c', '2025-A-034': 'b' },
    maths: { '2026-A-058': 'b', '2025-A-047': 'c', '2024-A-047': 'd', '2026-A-038': 'b', '2025-A-059': 'b' },
    reason: { '2025-A-060': 'c', '2026-A-067': 'b', '2024-A-057': 'd', '2024-A-038': 'c', '2026-A-033': 'd' } },
  { read: { '2024-A-051': 'b', '2025-A-011': 'd', '2024-A-034': 'a', '2024-A-063': 'c', '2025-A-044': 'b' },
    maths: { '2026-A-029': 'c', '2024-A-026': 'b', '2026-A-020': 'c', '2025-A-018': 'c', '2024-A-025': 'a' },
    reason: { '2025-A-056': 'a', '2024-A-079': 'b', '2025-A-065': 'c', '2026-A-008': 'b', '2025-A-019': 'd' } },
  { read: { '2024-A-033': 'c', '2025-A-053': 'd', '2024-A-001': 'b', '2024-A-072': 'd', '2025-A-032': 'a' },
    maths: { '2024-A-019': 'b', '2026-A-025': 'b', '2026-A-078': 'a', '2026-A-066': 'b', '2025-A-045': 'd' },
    reason: { '2026-A-057': 'd', '2024-A-077': 'a', '2026-A-048': 'd', '2024-A-056': 'c', '2025-A-015': 'c' } },
]
export const PARTS = [['read', 'Comprehension'], ['maths', 'Maths'], ['reason', 'Reasoning']]
export const EACH = 5
export const PART_SECONDS = EACH * 90 // the pace of the real paper: 80 questions in 120 minutes
export const AGAIN_DAYS = 30
export const idsOf = (k, part) => Object.keys(SETS[k][part]).map((x) => `csat-${x}`)

/** Right answers that were known, not guessed: 5 is Strong, 3 or 4 Okay, fewer Weak. Strong asks for all five, because
 *  the plan then gives that part less time. */
export const levelFor = (known) => (known >= EACH ? 'easy' : known >= 3 ? 'normal' : 'hard')
/** One part of a finished check: { right, guessed, blank, known } */
export function markPart(k, part, answers, guess) {
  const out = { right: 0, guessed: 0, blank: 0, known: 0 }
  for (const [x, key] of Object.entries(SETS[k][part])) {
    const id = `csat-${x}`
    if (!answers[id]) out.blank++
    else if (answers[id] === key) { out.right++; if (guess[id]) out.guessed++; else out.known++ }
  }
  return out
}
/** The next check: one not taken yet, the one with the fewest questions they have met before; once all are taken, the oldest. */
export function nextSet(done = [], met = {}) {
  const last = SETS.map((_, k) => done.findLastIndex((x) => x.k === k))
  const seen = (k) => PARTS.reduce((n, [p]) => n + idsOf(k, p).filter((id) => met[id]).length, 0)
  return SETS.map((_, k) => k).sort((x, y) => last[x] - last[y] || (last[x] < 0 ? seen(x) - seen(y) : 0) || x - y)[0]
}
/** The level of each part after a check: what the student settled on, or what the marks say. */
export const levelsOf = (check) => check.lv || Object.fromEntries(PARTS.map(([p]) => [p, levelFor(check.r[p].known)]))
/** Is it time for another? */
export const checkDue = (check, now = Date.now()) => !check || now - check.at >= AGAIN_DAYS * 864e5
