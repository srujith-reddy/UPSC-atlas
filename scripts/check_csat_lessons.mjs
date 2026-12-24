// Checks every CSAT lesson in src/pages/csatLessons/: each solved PYQ exists, has an official (or latest provisional) key,
// and the answer the solution reaches matches it; every tool a question or cue points to exists; the index count is right.
// Run: node scripts/check_csat_lessons.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { CSAT_LESSONS } from '../src/nav.js'
import { checkPaper as check, reasons as why, tally } from './csat_sheet_checks.mjs'

const dir = new URL('../src/pages/csatLessons/', import.meta.url)
const bank = JSON.parse(readFileSync(new URL('../public/data/pyq/csat.json', import.meta.url), 'utf8'))
const byId = new Map(bank.questions.map((q) => [q.id, q]))
const indexSrc = readFileSync(new URL('index.js', dir), 'utf8')
const counts = Object.fromEntries([...indexSrc.matchAll(/^\s+'?([a-z-]+)'?: (\d+),$/gm)].map((m) => [m[1], Number(m[2])]))
let bad = 0
let detailed = 0
const bare = []
const fail = (id, msg) => { bad++; console.log(`  ✗ ${id}: ${msg}`) }
const checkPaper = (id, work, answer, q) => check(id, work, answer, q, fail, bank.passages)
const reasons = (id, work, notes) => why(id, work, notes, fail)
for (const f of readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'index.js').sort()) {
  const id = f.slice(0, -3)
  const l = (await import(new URL(f, dir).href)).default
  const tools = new Set(l.tools.map((t) => t.id))
  console.log(`${id}: ${l.basics.length} basics, ${l.spot.cues.length} cues, ${l.tools.length} tools, ${l.ladder.length} PYQs, ${l.traps.length} traps`)
  if (CSAT_LESSONS.find(([x]) => x === id)?.[1] !== l.title) fail(id, 'title differs from CSAT_LESSONS in nav.js')
  if (counts[id] !== l.ladder.length) fail(id, `index says ${counts[id]} PYQs, lesson has ${l.ladder.length}`)
  for (const [, , t] of l.spot.cues) if (!tools.has(t)) fail(id, `cue points to missing tool ${t}`)
  for (const b of l.basics) { if (b.paper) checkPaper(b.h, b.paper); if (b.check?.paper) checkPaper(b.h, b.check.paper) }
  for (const t of l.tools) if (!t.paper) bare.push(`${id} tool ${t.id}`)
  for (const t of l.tools) if (t.paper) checkPaper(t.id, t.paper)
  // fuller explanations: every tool and question covered, one note per step, and every sum in them true
  const extra = new URL(`detail/${id}.js`, dir)
  if (existsSync(extra)) {
    detailed++
    const d = (await import(extra.href)).default
    for (const k of Object.keys(d.tools)) if (!tools.has(k)) fail(id, `explains missing tool ${k}`)
    for (const k of Object.keys(d.why)) if (!l.ladder.some((x) => x.id === k)) fail(id, `explains missing question ${k}`)
    for (const x of l.ladder) if (!d.why[x.id]) fail(id, `${x.id} has no reasons`)
    for (const t of l.tools) {
      const e = d.tools[t.id]
      if (!e) { fail(id, `tool ${t.id} has no detail`); continue }
      if (e.steps.length !== t.steps.length) fail(id, `tool ${t.id}: ${t.steps.length} steps, ${e.steps.length} notes`)
      for (const w of [e.more.paper, e.try.paper]) { checkPaper(t.id, w); reasons(`${id} ${t.id}`, w, []) }
      if (t.paper) reasons(`${id} ${t.id}`, t.paper, e.words)
    }
    l.basics.forEach((b, i) => {
      if (b.paper) reasons(`${id} basics ${i + 1}`, b.paper, d.basics?.[`${i}p`] || [])
      if (b.check?.paper) reasons(`${id} basics ${i + 1} check`, b.check.paper, d.basics?.[`${i}c`] || [])
    })
    for (const k of Object.keys(d.basics || {})) { const b = l.basics[parseInt(k)]; if (!(k.endsWith('p') ? b?.paper : b?.check?.paper)) fail(id, `reasons for missing basics sheet ${k}`) }
    for (const x of l.ladder) if (d.why[x.id]) reasons(x.id, x.paper, d.why[x.id])
  }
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
    if (!x.paper) bare.push(x.id)
    if (x.paper) checkPaper(x.id, x.paper, x.answer, q)
  }
}
if (bare.length) console.log(`without a rough sheet (${bare.length}): ${bare.slice(0, 12).join(', ')}`)
console.log(`${detailed} lessons with fuller explanations, ${tally.explained} lines with a reason`)
console.log(`${tally.marked} sets of options or statements checked against the key`)
console.log(`${tally.sums} sums on rough sheets checked`)
console.log(bad ? `${bad} problem(s)` : 'all ok')
process.exit(bad ? 1 : 0)
