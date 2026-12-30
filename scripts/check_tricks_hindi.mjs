// Checks the Hindi of the elimination tricks page: node scripts/check_tricks_hindi.mjs
// Errors: a trick without Hindi, a field or step that is missing or gone, numbers that no longer match the English, an example without Hindi.
import { readFileSync } from 'fs'
import { TRICKS } from '../src/pages/tricksHindi/tricks.js'

const read = (f) => JSON.parse(readFileSync(new URL(`../public/data/pyq/${f}`, import.meta.url)))
const { tricks } = read('tricks.json'), hindi = read('tricks-hindi.json')
const numbers = (s) => (s.replace(/50:50/g, '').replace(/(\d),(?=\d)/g, '$1').match(/\d+(\.\d+)?/g) ?? []).sort().join(' ')
const errors = []
for (const t of tricks) {
  const h = TRICKS[t.id]
  if (!h) { errors.push(`${t.id}: no Hindi`); continue }
  if (!h.why) errors.push(`${t.id}: no reason (why)`)
  for (const k of ['title', 'claim', 'verdict_note', 'note', 'extra_line']) {
    if (Boolean(t[k]) !== Boolean(h[k])) errors.push(`${t.id}: ${k} is only in ${t[k] ? 'English' : 'Hindi'}`)
    else if (t[k] && numbers(t[k]) !== numbers(h[k])) errors.push(`${t.id}: numbers of ${k} differ: ${numbers(t[k])} | ${numbers(h[k])}`)
  }
  if (t.how.length !== h.how.length) errors.push(`${t.id}: ${t.how.length} steps in English, ${h.how.length} in Hindi`)
  else t.how.forEach((x, k) => { if (numbers(x) !== numbers(h.how[k])) errors.push(`${t.id}: numbers of step ${k + 1} differ`) })
  for (const e of [...(t.examples_held ?? []), ...(t.examples_failed ?? [])]) if (!hindi.text[e.q]?.[e.text]) errors.push(`${t.id}: example ${e.q} has no Hindi`)
}
for (const id of Object.keys(TRICKS)) if (!tricks.some((t) => t.id === id)) errors.push(`${id}: Hindi for a trick that is gone`)
for (const e of errors) console.log(e)
console.log(`${tricks.length} tricks checked, ${errors.length} to look at`)
process.exitCode = errors.length ? 1 : 0
