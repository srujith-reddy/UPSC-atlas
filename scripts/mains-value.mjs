// Checks the value addition points in public/data/mains/value/<year>.json and lists the questions that have them
// in src/mains/valueIds.json. Run after editing the points: node scripts/mains-value.mjs
// GS 4 has none, by choice.
// A point is { k: kind, h: heading, t: text, s: [[source name, https link], …], top?: 1 (use this one first) }.
// A way forward ('way') has no t. It says who acts, how, by when, and the working model or committee it follows: { who, how, by, model }.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

const DIR = 'public/data/mains/value'
const KINDS = ['committee', 'data', 'judgement', 'case', 'report', 'practice', 'scheme', 'way']
const known = new Map(JSON.parse(readFileSync('public/data/mains/mains.json', 'utf8')).questions.map((q) => [q.id, q.y]))
const ids = []
const wrong = []
for (const file of readdirSync(DIR).sort()) {
  for (const [id, points] of Object.entries(JSON.parse(readFileSync(`${DIR}/${file}`, 'utf8')))) {
    if (`${known.get(id)}.json` !== file) wrong.push(`${file}: ${id} is not a question of this year`)
    if (/-gs4-/.test(id) && +file.slice(0, 4) > 2012) wrong.push(`${id}: GS 4 has no value addition`)
    if (!points.length) wrong.push(`${id}: no points`)
    for (const p of points) {
      if (!KINDS.includes(p.k)) wrong.push(`${id}: unknown kind ${p.k}`)
      if (p.k === 'way') { if (!p.h || ['who', 'how', 'by', 'model'].some((f) => !p[f])) wrong.push(`${id}: way forward "${p.h}" must say who, how, by when and the model`) }
      else if (!p.h || !p.t) wrong.push(`${id}: a point has no heading or text`)
      if (!p.s?.length || p.s.some(([name, url]) => !name || !/^https:\/\//.test(url))) wrong.push(`${id}: "${p.h}" has no proper source`)
    }
    ids.push(id)
  }
}
if (wrong.length) { console.error(wrong.join('\n')); process.exit(1) }
writeFileSync('src/mains/valueIds.json', `${JSON.stringify(ids, null, 1)}\n`)
console.log(`${ids.length} questions have value addition`)
