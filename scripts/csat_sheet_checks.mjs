// Checks shared by check_csat_lessons.mjs and check_csat_solved.mjs: is the working on a rough sheet right?
import { markUp, statementsIn, walk } from '../src/pages/paperMath.js'

export const tally = { sums: 0, marked: 0, explained: 0 }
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
function checkReading(id, b, q, fail, passages) {
  if (b.mark && !markUp(b.text || passages[q?.passage] || '', b.mark)) fail(id, `a marked phrase is not in the passage: ${b.mark.map((m) => m[0]).join(' / ')}`)
  if (!b.judge) return
  tally.marked++
  const keys = Object.keys(b.judge)
  for (const k of keys) if (!/^[✓✗] /.test(b.judge[k])) fail(id, `no tick or cross on ${k}`)
  const ticks = keys.filter((k) => b.judge[k][0] === '✓')
  if (b.items) { if (Object.keys(b.items).join() !== keys.join()) fail(id, 'judged items differ from the items shown'); return }
  if (keys[0] === 'a') { if (keys.join('') !== 'abcd' || ticks.join() !== q.answer) fail(id, `ticks ${ticks}, key ${q.answer}`); return }
  if (keys.join() !== Object.keys(statementsIn(q.stem)).join()) fail(id, `statements in the stem: ${Object.keys(statementsIn(q.stem))}, judged: ${keys}`)
  if (ticks.join() !== numerals(q.options['abcd'.indexOf(q.answer)]).join()) fail(id, `ticks ${ticks} do not give (${q.answer}) ${q.options['abcd'.indexOf(q.answer)]}`)
}
export function checkPaper(id, work, answer, q, fail, passages = {}) {
  for (const b of work) {
    if (b.row) { for (const w of b.row) checkPaper(id, w, null, q, fail, passages); continue }
    if (!Array.isArray(b) && typeof b === 'object' && !Object.keys(b).some((k) => KINDS.includes(k))) fail(id, `unknown working: ${Object.keys(b)}`)
    if (b.mark || b.judge) { checkReading(id, b, q, fail, passages); continue }
    const t = Array.isArray(b) ? b[0] : typeof b === 'string' ? b : b.ans
    if (b.path && /^\d/.test(b.join || '') && Math.abs(walk(b.path).dist - parseFloat(b.join)) > 0.01) fail(id, `sketch says ${b.join}, moves give ${walk(b.path).dist}`)
    if (!t) continue
    const line = t.replace(/~~|__|\(\(|\)\)/g, '').replace(/^[^:=]*:\s*/, '').replace(/^.*→/, '').replace(/[✓✗].*$/, '').replace(/\{([^{}/]+)\/([^{}/]+)\}/g, '(($1)/($2))')
    const sides = line.split('=').map(value)
    for (let i = 1; i < sides.length; i++) if (sides[i] !== null && sides[i - 1] !== null) { tally.sums++; if (Math.abs(sides[i] - sides[i - 1]) > 1e-6) fail(id, `wrong sum on the sheet: ${t}`) }
  }
  if (answer && !work.some((b) => b.ans?.startsWith(`(${answer})`))) fail(id, `the sheet does not end at (${answer})`)
}
// every line of an explained sheet has its reason beside it, and the sums inside the reasons are true too
export function reasons(id, work, why, fail) {
  const lines = work.filter((b) => !b.ans)
  if (why.length > work.length) fail(id, `${why.length} reasons for ${lines.length} lines`)
  lines.forEach((b, i) => {
    const w = why[i] || b.why || (Array.isArray(b) && b[1])
    if (w) { tally.explained++; if (Array.isArray(w)) checkPaper(id, w.filter(Array.isArray), null, null, fail) }
    else fail(id, `no reason for line ${i + 1}: ${typeof b === 'string' ? b : Array.isArray(b) ? b[0] : Object.keys(b)[0]}`)
  })
}
