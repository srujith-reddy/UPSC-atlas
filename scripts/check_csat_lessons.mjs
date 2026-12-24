// Checks every CSAT lesson in src/pages/csatLessons/: each solved PYQ exists, has an official (or latest provisional) key,
// and the answer the solution reaches matches it; every tool a question or cue points to exists; the index count is right.
// Run: node scripts/check_csat_lessons.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { CSAT_LESSONS } from '../src/nav.js'
import { markUp, statementsIn, walk } from '../src/pages/paperMath.js'

const dir = new URL('../src/pages/csatLessons/', import.meta.url)
const bank = JSON.parse(readFileSync(new URL('../public/data/pyq/csat.json', import.meta.url), 'utf8'))
const byId = new Map(bank.questions.map((q) => [q.id, q]))
const indexSrc = readFileSync(new URL('index.js', dir), 'utf8')
const counts = Object.fromEntries([...indexSrc.matchAll(/^\s+'?([a-z-]+)'?: (\d+),$/gm)].map((m) => [m[1], Number(m[2])]))
let bad = 0
let sums = 0
let marked = 0
let detailed = 0
let explained = 0
const bare = []
// rough-sheet working: every numeric line must be true (51 × 27 = 1377), sketch distances must match the moves,
// and the ringed answer must be the lesson's answer
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const KINDS = ['ans', 'factor', 'lcm', 'hcf', 'div', 'path', 'tree', 'grid', 'col', 'slots', 'clock', 'venn', 'draw', 'mark', 'judge']
const value = (t) => {
  const e = t.replace(/₹\s?/g, '').replace(/(\d+(?:\.\d+)?)% of /g, '$1/100*').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `**${[...m].map((c) => SUP.indexOf(c)).join('')}`).replace(/√(\d+)/g, 'Math.sqrt($1)')
    .replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/,(?=\d)/g, '').trim()
  try {
    return /^[\d\s*/+().-]*(Math\.sqrt\(\d+\)[\d\s*/+().-]*)*$/.test(e) && /\d/.test(e) ? Function(`return (${e})`)() : null
  } catch { return null }
}
// reading sheets: marked phrases must be in the passage word for word, and the ticks must add up to the key
const numerals = (t) => (/^neither/i.test(t) ? [] : t.match(/\b(\d|I{1,3}|IV)\b/g) || [])
function checkReading(id, b, q) {
  if (b.mark && !markUp(b.text || bank.passages[q?.passage] || '', b.mark)) fail(id, `a marked phrase is not in the passage: ${b.mark.map((m) => m[0]).join(' / ')}`)
  if (!b.judge) return
  marked++
  const keys = Object.keys(b.judge)
  for (const k of keys) if (!/^[✓✗] /.test(b.judge[k])) fail(id, `no tick or cross on ${k}`)
  const ticks = keys.filter((k) => b.judge[k][0] === '✓')
  if (b.items) { if (Object.keys(b.items).join() !== keys.join()) fail(id, 'judged items differ from the items shown'); return }
  if (keys[0] === 'a') { if (keys.join('') !== 'abcd' || ticks.join() !== q.answer) fail(id, `ticks ${ticks}, key ${q.answer}`); return }
  if (keys.join() !== Object.keys(statementsIn(q.stem)).join()) fail(id, `statements in the stem: ${Object.keys(statementsIn(q.stem))}, judged: ${keys}`)
  if (ticks.join() !== numerals(q.options['abcd'.indexOf(q.answer)]).join()) fail(id, `ticks ${ticks} do not give (${q.answer}) ${q.options['abcd'.indexOf(q.answer)]}`)
}
function checkPaper(id, work, answer, q) {
  for (const b of work) {
    if (b.row) { for (const w of b.row) checkPaper(id, w); continue }
    if (!Array.isArray(b) && typeof b === 'object' && !Object.keys(b).some((k) => KINDS.includes(k))) fail(id, `unknown working: ${Object.keys(b)}`)
    if (b.mark || b.judge) { checkReading(id, b, q); continue }
    const t = Array.isArray(b) ? b[0] : typeof b === 'string' ? b : b.ans
    if (b.path && /^\d/.test(b.join || '') && Math.abs(walk(b.path).dist - parseFloat(b.join)) > 0.01) fail(id, `sketch says ${b.join}, moves give ${walk(b.path).dist}`)
    if (!t) continue
    const line = t.replace(/~~|__|\(\(|\)\)/g, '').replace(/^[^:=]*:\s*/, '').replace(/^.*→/, '').replace(/[✓✗].*$/, '').replace(/\{([^{}/]+)\/([^{}/]+)\}/g, '(($1)/($2))')
    const sides = line.split('=').map(value)
    for (let i = 1; i < sides.length; i++) if (sides[i] !== null && sides[i - 1] !== null) { sums++; if (Math.abs(sides[i] - sides[i - 1]) > 1e-6) fail(id, `wrong sum on the sheet: ${t}`) }
  }
  if (answer && !work.some((b) => b.ans?.startsWith(`(${answer})`))) fail(id, `the sheet does not end at (${answer})`)
}
// every line of an explained sheet has its reason beside it, and the sums inside the reasons are true too
function reasons(id, work, why) {
  const lines = work.filter((b) => !b.ans)
  if (why.length > work.length) fail(id, `${why.length} reasons for ${lines.length} lines`)
  lines.forEach((b, i) => {
    const w = why[i] || b.why || (Array.isArray(b) && b[1])
    if (w) { explained++; if (Array.isArray(w)) checkPaper(id, w.filter(Array.isArray)) }
    else fail(id, `no reason for line ${i + 1}: ${typeof b === 'string' ? b : Array.isArray(b) ? b[0] : Object.keys(b)[0]}`)
  })
}
const fail = (id, msg) => { bad++; console.log(`  ✗ ${id}: ${msg}`) }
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
console.log(`${detailed} lessons with fuller explanations, ${explained} lines with a reason`)
console.log(`${marked} sets of options or statements checked against the key`)
console.log(`${sums} sums on rough sheets checked`)
console.log(bad ? `${bad} problem(s)` : 'all ok')
process.exit(bad ? 1 : 0)
