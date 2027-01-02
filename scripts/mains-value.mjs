// Checks the value addition points in public/data/mains/value/<year>.json and lists the questions that have them
// in src/mains/valueIds.json. Run after editing the points: node scripts/mains-value.mjs
// GS 4 has none, by choice.
// A point is { k: kind, or a heading written for the question, h: heading, t: text, s: [[source name, https link], …], top?: 1 (use this one first) }.
// A way forward ('way') is a side heading and one brief line, at most 160 characters.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

const DIR = 'public/data/mains/value'
const KINDS = ['committee', 'data', 'judgement', 'case', 'report', 'practice', 'scheme', 'way']
// Coaching sites are never a source: points come from official papers, data, judgments and scholars' own work.
const COACHING = /drishti|vajiram|anantam|gktoday|testbook|insightsonindia|byjus|visionias|iasexamportal|clearias|forumias|nextias|shankarias|unacademy|iasgyan|iasscore|civilsdaily|pwonly|adda247|studyiq|mrunal|sleepyclasses|khanglobal|jagranjosh|legacyias|affairscloud|lotusarise|kpiasacademy|rayacademy|battleias|upsc(?!\.gov)/i
let coached = 0
const known = new Map(JSON.parse(readFileSync('public/data/mains/mains.json', 'utf8')).questions.map((q) => [q.id, q.y]))
const ids = []
const wrong = []
for (const file of readdirSync(DIR).sort()) {
  for (const [id, points] of Object.entries(JSON.parse(readFileSync(`${DIR}/${file}`, 'utf8')))) {
    if (`${known.get(id)}.json` !== file) wrong.push(`${file}: ${id} is not a question of this year`)
    if (/-gs4-/.test(id) && +file.slice(0, 4) > 2012) wrong.push(`${id}: GS 4 has no value addition`)
    if (!points.length) wrong.push(`${id}: no points`)
    for (const p of points) {
      if (!KINDS.includes(p.k) && !/^[A-Z“‘]/.test(p.k || '')) wrong.push(`${id}: unknown kind ${p.k}`)
      if (p.s?.some(([, url]) => COACHING.test(url))) coached++
      if (p.k === 'way' && p.t?.length > 160) wrong.push(`${id}: way forward "${p.h}" is too long`)
      if (!p.h || !p.t) wrong.push(`${id}: a point has no heading or text`)
      if (!p.s?.length || p.s.some(([name, url]) => !name || !/^https:\/\//.test(url))) wrong.push(`${id}: "${p.h}" has no proper source`)
    }
    ids.push(id)
  }
}
if (wrong.length) { console.error(wrong.join('\n')); process.exit(1) }
writeFileSync('src/mains/valueIds.json', `${JSON.stringify(ids, null, 1)}\n`)
console.log(`${ids.length} questions have value addition, ${coached} points still use a coaching site`)
