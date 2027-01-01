// Checks the full English sheets in src/pages/csatSolved/en/: the question exists, the sheet ends at the key, every line has an
// explanation, every sum is true, and there are at least as many steps as on the Hindi sheet. Lists how many are still to be written.
// Run: node scripts/check_csat_full.mjs
import { readFileSync, readdirSync } from 'node:fs'
import { checkPaper, reasons, tally } from './csat_sheet_checks.mjs'

const bank = JSON.parse(readFileSync(new URL('../public/data/pyq/csat.json', import.meta.url), 'utf8'))
const byId = new Map(bank.questions.map((q) => [q.id, q]))
let bad = 0, done = 0, all = 0
const fail = (id, msg) => { bad++; console.log(`  ✗ ${id}: ${msg}`) }
const dir = '../src/pages/csatSolved/'
const have = readdirSync(new URL(`${dir}en/`, import.meta.url))
for (const f of readdirSync(new URL(`${dir}hi/`, import.meta.url))) {
  const hi = (await import(`${dir}hi/${f}`)).default, en = have.includes(f) ? (await import(`${dir}en/${f}`)).default : {}
  all += Object.keys(hi).length
  for (const [key, s] of Object.entries(en)) {
    const q = byId.get(`csat-${key}`)
    if (!q || !hi[key]) { fail(key, 'no such question'); continue }
    done++
    if (!s.see) fail(key, 'nothing to think of first')
    checkPaper(key, s.paper, q.answer, q, fail)
    reasons(key, s.paper, [], fail)
    if (s.paper.length < hi[key].paper.length) fail(key, `${s.paper.length} steps, ${hi[key].paper.length} on the Hindi sheet`)
    if (/[\u0900-\u097f]/.test(JSON.stringify(s))) fail(key, 'Hindi text')
  }
  if (Object.keys(en).length) console.log(`${f}: ${Object.keys(en).length} of ${Object.keys(hi).length}`)
}
console.log(`${done} of ${all} full English sheets, ${tally.sums} sums checked`)
console.log(bad ? `${bad} problem(s)` : 'all ok')
process.exit(bad ? 1 : 0)
