// Checks the look-alikes: every set is complete, has a picture for each item, real question ids, and a fair quiz. Run: node scripts/check_lookalikes.mjs
import fs from 'node:fs'
import { SETS, SUBJECTS } from '../src/lookalikes/sets.js'

const bad = []
const need = (ok, why) => { if (!ok) bad.push(why) }
const ids = new Set(JSON.parse(fs.readFileSync(new URL('../public/data/pyq/gs.json', import.meta.url))).questions.map((q) => q.id))
const seen = new Set()
for (const p of SETS) {
  const at = `${p.id}:`
  need(!seen.has(p.id), `${at} same id twice`); seen.add(p.id)
  need(SUBJECTS.some(([s]) => s === p.subject), `${at} unknown subject ${p.subject}`)
  need(p.items.length >= 2 && p.items.length <= 6 && new Set(p.items).size === p.items.length && (p.items.length === 2 || p.name) && p.hook && p.trap, `${at} a part is missing`)
  need(p.rows.length >= 6 && p.rows.every((r) => (r.length === 2 || r.length === p.items.length + 1) && r.every(Boolean)), `${at} a row is incomplete`)
  for (const r of p.rows) need(r.length === 2 || new Set(r.slice(1)).size > 1, `${at} the same for all, write it once: ${r[0]}`)
  need(p.know?.length >= 2, `${at} nothing in “Also remember”`)
  need(p.pyq.length && p.pyq.every((q) => ids.has(q)), `${at} unknown question ${p.pyq.filter((q) => !ids.has(q))}`)
  for (const y of p.trap.matchAll(/UPSC (20\d\d)/g)) need(p.pyq.some((q) => q.startsWith(y[1])), `${at} the trap names ${y[1]}, but no question of that year is linked`)
  need(p.quiz.length >= 4 && p.items.every((_, i) => p.quiz.some((q) => q[1] === i)) && p.quiz.every((q) => q[0] && p.items[q[1]]), `${at} the quiz needs a line for every item`)
  for (const [t, s] of p.quiz) need(!t.toLowerCase().includes(p.items[s].toLowerCase()), `${at} the quiz line gives the answer away: ${t}`)
  need(!/['"]/.test([p.hook, p.trap, ...p.rows.flat(), ...(p.know || []), ...p.quiz.map((q) => q[0])].join('')), `${at} straight quotes`)
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
console.log(`${SETS.length} sets, ${SETS.flatMap((p) => p.items).length} items, ${SETS.flatMap((p) => p.rows).length} points, ${SETS.flatMap((p) => p.quiz).length} quiz lines, ${new Set(SETS.flatMap((p) => p.pyq)).size} questions: ok`)
