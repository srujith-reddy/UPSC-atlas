// The CSAT check's questions (src/csatCheck/sets.js) against the question bank: right answers, recent years, nothing missing.
import fs from 'node:fs'
import { EACH, PARTS, SETS } from '../src/csatCheck/sets.js'
const read = (f) => JSON.parse(fs.readFileSync(new URL(`../public/data/pyq/${f}`, import.meta.url)))
const bank = read('csat.json'), hindi = read('hindi-csat.json'), why = {}, sheets = {}
for (const y of [2024, 2025, 2026]) { why[y] = read(`explanations-${y}.json`); sheets[y] = (await import(`../src/pages/csatSolved/en/${y}.js`)).default }
const Q = new Map(bank.questions.map((q) => [q.id, q])), seen = new Set(), bad = []
SETS.forEach((set, k) => PARTS.forEach(([part]) => {
  const list = Object.entries(set[part]); const say = (x, t) => bad.push(`check ${k + 1} ${part} ${x}: ${t}`)
  if (list.length !== EACH) say('', `${list.length} questions`)
  for (const [x, a] of list) {
    const q = Q.get(`csat-${x}`); if (!q) { say(x, 'not in the bank'); continue }
    if (seen.has(x)) say(x, 'twice'); seen.add(x)
    if (q.answer !== a) say(x, `key says ${q.answer}, worked out ${a}`)
    if (q.year < 2024) say(x, 'too old')
    if (part === 'read' ? q.answer_src !== 'official' : !['official', 'provisional'].includes(q.answer_src)) say(x, `key is ${q.answer_src}`)
    if ((part === 'read') !== Boolean(q.passage && bank.passages[q.passage])) say(x, 'passage')
    if (q.img || q.answer_note || q.options.length !== 4 || /\uFFFD/.test(q.stem + q.options + (bank.passages[q.passage] || ''))) say(x, 'text')
    if (!hindi.questions[q.id]) say(x, 'no Hindi')
    if (!(part === 'read' ? why[q.year][q.id] : sheets[q.year][x])) say(x, 'no explanation')
  }
}))
console.log(bad.length ? bad.join('\n') : `${seen.size} questions: all match the key`); process.exitCode = bad.length ? 1 : 0
