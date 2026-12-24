// Checks the solved CSAT PYQs in src/pages/csatSolved/: every maths and reasoning question of the solved years has a sheet
// (its own or a lesson's), the sheet ends at the key, every line has a reason, and every sum on it is true.
// Run: node scripts/check_csat_solved.mjs
import { readFileSync, readdirSync } from 'node:fs'
import { checkPaper, reasons, tally } from './csat_sheet_checks.mjs'
import { IN_LESSON } from '../src/pages/csatSolved/inLesson.js'
import { SOLVED_YEARS } from '../src/pages/csatSolved/years.js'

const bank = JSON.parse(readFileSync(new URL('../public/data/pyq/csat.json', import.meta.url), 'utf8'))
const byId = new Map(bank.questions.map((q) => [q.id, q]))
let bad = 0
const fail = (id, msg) => { bad++; console.log(`  ✗ ${id}: ${msg}`) }
const have = new Set()
const add = (key) => { if (have.has(key)) fail(key, 'solved twice'); have.add(key) }
for (const [lesson, ids] of Object.entries(IN_LESSON)) {
  const l = (await import(`../src/pages/csatLessons/${lesson}.js`)).default
  for (const key of ids) { add(key); if (!l.ladder.some((x) => x.id === `csat-${key}` && x.paper)) fail(key, `not in lesson ${lesson}`) }
}
for (const f of readdirSync(new URL('../src/pages/csatSolved/', import.meta.url)).filter((f) => /^\d{4}\.js$/.test(f))) {
  const all = (await import(`../src/pages/csatSolved/${f}`)).default
  console.log(`${f}: ${Object.keys(all).length} questions`)
  for (const [key, s] of Object.entries(all)) {
    add(key)
    const q = byId.get(`csat-${key}`)
    if (!q || `${q.year}.js` !== f) { fail(key, 'no such question in this year'); continue }
    if (!s.see) fail(key, 'nothing to notice first')
    checkPaper(key, s.paper, q.answer, q, fail)
    reasons(key, s.paper, [], fail)
  }
}
// decision making questions need a choice, not working, so they have no sheet
const left = bank.questions.filter((q) => SOLVED_YEARS.includes(q.year) && !q.passage && !/Decision/i.test(`${q.subject} ${q.parentTopic} ${q.topic}`) && !have.has(q.id.replace('csat-', '')))
for (const q of left) fail(q.id, `not solved (${q.topic})`)
console.log(`${have.size} questions with a sheet, ${tally.explained} lines with a reason, ${tally.sums} sums checked`)
console.log(bad ? `${bad} problem(s)` : 'all ok')
process.exit(bad ? 1 : 0)
