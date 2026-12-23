// Checks every CSAT lesson in src/pages/csatLessons/: each solved PYQ exists, has an official (or latest provisional) key,
// and the answer the solution reaches matches it; every tool a question or cue points to exists; the index count is right.
// Run: node scripts/check_csat_lessons.mjs
import { readFileSync, readdirSync } from 'node:fs'

const dir = new URL('../src/pages/csatLessons/', import.meta.url)
const bank = JSON.parse(readFileSync(new URL('../public/data/pyq/csat.json', import.meta.url), 'utf8'))
const byId = new Map(bank.questions.map((q) => [q.id, q]))
const indexSrc = readFileSync(new URL('index.js', dir), 'utf8')
const counts = Object.fromEntries([...indexSrc.matchAll(/^\s+'?([a-z-]+)'?: (\d+),$/gm)].map((m) => [m[1], Number(m[2])]))
let bad = 0
const fail = (id, msg) => { bad++; console.log(`  ✗ ${id}: ${msg}`) }
for (const f of readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'index.js').sort()) {
  const id = f.slice(0, -3)
  const l = (await import(new URL(f, dir).href)).default
  const tools = new Set(l.tools.map((t) => t.id))
  console.log(`${id}: ${l.basics.length} basics, ${l.spot.cues.length} cues, ${l.tools.length} tools, ${l.ladder.length} PYQs, ${l.traps.length} traps`)
  if (counts[id] !== l.ladder.length) fail(id, `index says ${counts[id]} PYQs, lesson has ${l.ladder.length}`)
  for (const [, , t] of l.spot.cues) if (!tools.has(t)) fail(id, `cue points to missing tool ${t}`)
  const seen = new Set()
  for (const x of l.ladder) {
    const q = byId.get(x.id)
    if (!q) { fail(id, `${x.id} not in csat.json`); continue }
    if (seen.has(x.id)) fail(id, `${x.id} used twice`)
    seen.add(x.id)
    if (!tools.has(x.tool)) fail(id, `${x.id} uses missing tool ${x.tool}`)
    if (!['official', 'provisional'].includes(q.answer_src)) fail(id, `${x.id} key is ${q.answer_src}`)
    if (x.answer !== q.answer) fail(id, `${x.id} solution reaches (${x.answer}), key says (${q.answer})`)
    if (q.img) fail(id, `${x.id} needs a figure`)
  }
}
console.log(bad ? `${bad} problem(s)` : 'all ok')
process.exit(bad ? 1 : 0)
