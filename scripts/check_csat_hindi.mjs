// Checks the Hindi rough sheets in src/pages/csatSolved/hi/: the question exists, the sheet ends at the key, every line has
// a reason, every sum is true, and no English words or Hindi digits have slipped in. Lists how many are still to be written.
// Run: node scripts/check_csat_hindi.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { checkPaper, reasons, tally } from './csat_sheet_checks.mjs'
import { IN_LESSON } from '../src/pages/csatSolved/inLesson.js'

const bank = JSON.parse(readFileSync(new URL('../public/data/pyq/csat.json', import.meta.url), 'utf8'))
const byId = new Map(bank.questions.map((q) => [q.id, q]))
let bad = 0, done = 0, all = 0
const fail = (id, msg) => { bad++; console.log(`  ✗ ${id}: ${msg}`) }
const words = (x) => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(words) : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => (k === 'tree' ? [] : words(v))) : [])
for (const f of readdirSync(new URL('../src/pages/csatSolved/', import.meta.url)).filter((f) => /^\d{4}\.js$/.test(f))) {
  const english = (await import(`../src/pages/csatSolved/${f}`)).default
  const want = [...Object.keys(english), ...Object.values(IN_LESSON).flat().filter((k) => `${k.slice(0, 4)}.js` === f)]
  const hi = existsSync(new URL(`../src/pages/csatSolved/hi/${f}`, import.meta.url)) ? (await import(`../src/pages/csatSolved/hi/${f}`)).default : {}
  all += want.length
  for (const [key, s] of Object.entries(hi)) {
    if (!want.includes(key)) { fail(key, 'no English sheet for this question'); continue }
    done++
    const q = byId.get(`csat-${key}`)
    if (!s.see) fail(key, 'nothing to notice first')
    checkPaper(key, s.paper, q.answer, q, fail)
    reasons(key, s.paper, [], fail)
    // names and coded words come from the question itself; anything else in English is a slip
    const own = `${q.stem} ${q.options.join(' ')} ${JSON.stringify(q.table ?? '')}`.toLowerCase()
    for (const w of words([s.see, s.tip, s.check, s.paper]).join(' ').match(/[A-Za-z]{3,}/g) || []) if (!own.includes(w.toLowerCase()) && !(s.latin || '').includes(w)) fail(key, `English word: ${w}`)
    for (const m of JSON.stringify(s).match(/.{12}(?<!\d)1।/g) || []) fail(key, `“1।” reads as 11: ${m}`)
    if (/[०-९]/.test(JSON.stringify(s))) fail(key, 'Hindi digits')
    if (/[\u0900-\u097f]\.(?=[\s"]|$)/.test(JSON.stringify(s).replace(/[लम]\.स\.प\./g, ""))) fail(key, "a full stop in place of ।")
  }
  if (Object.keys(hi).length) console.log(`${f}: ${Object.keys(hi).length} of ${want.length}`)
}
console.log(`${done} of ${all} Hindi sheets, ${tally.sums} sums checked`)
console.log(bad ? `${bad} problem(s)` : 'all ok')
process.exit(bad ? 1 : 0)
