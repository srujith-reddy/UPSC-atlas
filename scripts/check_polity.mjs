// Checks Polity: how it works (src/polity): shape, PYQ ids, quotes, balance of true and false, and the arithmetic of real votes.
// node scripts/check_polity.mjs
import fs from 'node:fs'
import { ACTORS, GROUPS, MAJORITY, PROCESSES, REMOVALS, USED_FOR, VOTES } from '../src/polity/data.js'

const bad = []
const bank = new Map(JSON.parse(fs.readFileSync('public/data/pyq/gs.json')).questions.map((q) => [q.id, q]))
const ids = new Set()
for (const p of PROCESSES) {
  if (ids.has(p.id)) bad.push(`${p.id} twice`); ids.add(p.id)
  if (!GROUPS.some(([g]) => g === p.group)) bad.push(`${p.id}: group`)
  for (const k of ['name', 'law', 'start', 'case', 'trap']) if (!p[k]) bad.push(`${p.id}: no ${k}`)
  if (p.steps.length < 5) bad.push(`${p.id}: only ${p.steps.length} steps`)
  for (const s of p.steps) {
    if (s.length !== 7 || !ACTORS[s[0]] || !s[1] || !s[2] || !s[4] || !s[5]) bad.push(`${p.id}: step ${s[1]}`)
    if (s[3] && !MAJORITY[s[3]]) bad.push(`${p.id}: majority ${s[3]}`)
  }
  if (new Set(p.steps.map((s) => s[1])).size !== p.steps.length) bad.push(`${p.id}: a step twice`)
  if (p.more.length < 3 || p.more.some((m) => m.length !== 2)) bad.push(`${p.id}: more`)
  if (p.check.length !== 4 || p.check.some((c) => c.length !== 3 || typeof c[1] !== 'boolean')) bad.push(`${p.id}: check`)
  const t = p.check.filter((c) => c[1]).length
  if (t < 1 || t > 3) bad.push(`${p.id}: ${t} of 4 true`)
  for (const id of p.pyq) if (!/polity/i.test(bank.get(id)?.subject || '')) bad.push(`${p.id}: question ${id}: ${bank.get(id)?.subject || 'missing'}`)
}
// the known result of each real vote, and textbook numbers
const passed = [false, true, false, false]
VOTES.forEach(([name, total, yes, no, rule], i) => { if ((yes >= MAJORITY[rule][2]({ total, now: total, yes, no })) !== passed[i]) bad.push(name) })
const need = (k, v) => MAJORITY[k][2](v)
const num = [need('special', { total: 543, yes: 298, no: 230 }), need('special', { total: 543, yes: 363, no: 166 }), need('special', { total: 245, yes: 177, no: 65 }), need('total', { total: 543 }), need('total', { total: 245 }), need('effective', { now: 539 })].join()
if (num !== '352,353,162,362,164,270') bad.push(`numbers ${num}`)
if (Object.keys(USED_FOR).join() !== Object.keys(MAJORITY).join() || REMOVALS.some((r) => r.length !== 7)) bad.push('tables')
const text = (x) => (typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(text) : [])
if (/["']/.test(text([PROCESSES, REMOVALS, VOTES, USED_FOR]).join(' '))) bad.push('straight quote')
const all = PROCESSES.flatMap((p) => p.check)
const share = all.filter((c) => c[1]).length / all.length
if (share < 0.4 || share > 0.6) bad.push(`true share ${share}`)
console.log(bad.length ? bad.join('\n') : `${PROCESSES.length} processes, ${PROCESSES.reduce((n, p) => n + p.steps.length, 0)} steps, ${all.length} statements (${all.filter((c) => c[1]).length} true), ${new Set(PROCESSES.flatMap((p) => p.pyq)).size} PYQs, all ok`)
process.exit(bad.length ? 1 : 0)
