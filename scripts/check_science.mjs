// Checks Science: how it works (src/science): shape, PYQ ids, quotes, balance of true and false, and that every step changes the picture.
// node scripts/check_science.mjs
import fs from 'node:fs'
import { GROUPS, PROJECTS, TOPICS } from '../src/science/data.js'

const bad = []
const bank = new Map(JSON.parse(fs.readFileSync('public/data/pyq/gs.json')).questions.map((q) => [q.id, q]))
const icons = new Set([...fs.readFileSync('src/science/Art.jsx', 'utf8').matchAll(/^ {2}(\w+): 'M/gm)].map((m) => m[1]))
const ids = new Set()
const SIZE = { b: [5, 6], c: [4, 5], t: [3, 4], a: [1, 2], l: [1, 2], f: [2, 3], p: [2, 2], d: [3, 3], i: [4, 5] }
for (const t of TOPICS) {
  if (ids.has(t.id)) bad.push(`${t.id} twice`); ids.add(t.id)
  if (!GROUPS.some(([g]) => g === t.group)) bad.push(`${t.id}: group`)
  for (const k of ['name', 'start', 'trap']) if (!t[k]) bad.push(`${t.id}: no ${k}`)
  if (t.steps.length < 5 || t.steps.some((s) => s.length !== 2)) bad.push(`${t.id}: steps`)
  if (t.can.length < 2 || t.cant.length < 2 || !t.india.length || t.words.length < 3) bad.push(`${t.id}: a list is short`)
  if ([...t.india, ...t.words].some((x) => x.length !== 2)) bad.push(`${t.id}: a pair`)
  if (t.check.length !== 4 || t.check.some((c) => c.length !== 3 || typeof c[1] !== 'boolean')) bad.push(`${t.id}: check`)
  const yes = t.check.filter((c) => c[1]).length
  if (yes < 1 || yes > 3) bad.push(`${t.id}: ${yes} of 4 true`)
  for (const [s, kind, ...v] of t.art) {
    const last = Array.isArray(s) ? s[1] : s
    if (!SIZE[kind] || v.length < SIZE[kind][0] || v.length > SIZE[kind][1]) bad.push(`${t.id}: part ${kind} ${v}`)
    if ((Array.isArray(s) ? s[0] : last) > t.steps.length) bad.push(`${t.id}: part after the last step`)
    if (kind === 'i' && !icons.has(v[0])) bad.push(`${t.id}: icon ${v[0]}`)
  }
  t.steps.forEach((_, i) => { if (!t.art.some(([s]) => (Array.isArray(s) ? s[0] : s) === i + 1)) bad.push(`${t.id}: step ${i + 1} adds nothing to the picture`) })
  for (const id of t.pyq) if (bank.get(id)?.subject !== 'Science & Tech') bad.push(`${t.id}: question ${id}: ${bank.get(id)?.subject || 'missing'}`)
}
for (const p of PROJECTS) if (p.length !== 5 || !ids.has(p[4])) bad.push(`project ${p[0]}`)
const text = (x) => (typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(text) : [])
if (/["']/.test(text([TOPICS, PROJECTS]).join(' '))) bad.push('straight quote')
const all = TOPICS.flatMap((t) => t.check)
const share = all.filter((c) => c[1]).length / all.length
if (share < 0.4 || share > 0.6) bad.push(`true share ${share}`)
console.log(bad.length ? bad.join('\n') : `${TOPICS.length} topics, ${TOPICS.reduce((n, t) => n + t.steps.length, 0)} steps, ${all.length} statements (${all.filter((c) => c[1]).length} true), ${new Set(TOPICS.flatMap((t) => t.pyq)).size} PYQs, ${PROJECTS.length} projects, all ok`)
process.exit(bad.length ? 1 : 0)
