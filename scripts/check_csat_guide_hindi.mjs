// Checks the Hindi of the CSAT guide against its English: node scripts/check_csat_guide_hindi.mjs
// Errors: English text without Hindi, Hindi whose English no longer exists, numbers or marks that are lost.
import { existsSync, readFileSync, readdirSync } from 'fs'
import { SECTIONS, METHODS } from '../src/pages/csatMethods.js'
import { FACTS } from '../src/pages/csatFacts.js'
import { hindiMarks, mapText } from '../src/pages/csatHindi/text.js'
import { markUp } from '../src/pages/paperMath.js'

const HINDI = new URL('../src/pages/csatHindi/', import.meta.url), LESSONS = '../src/pages/csatLessons/'
const READING = ['inference', 'assumption', 'main-idea', 'implication'] // the other lessons take their solved questions from csatSolved/hi
const read = (file) => JSON.parse(readFileSync(new URL(file, HINDI)))
const numbers = (s) => (s.replace(/चौथ/g, ' 4 ').replace(/पहल/g, ' 1 ').replace(/दूसर/g, ' 2 ').replace(/तीसर/g, ' 3 ').replace(/(\d),(?=\d)/g, '$1').match(/\d+(\.\d+)?/g) ?? []).sort()
const count = (s, part) => s.split(part).length
// the number is a word in the Hindi
const WORDED = new Set(['All 4 results of two coins.', 'In 3D (a corner of a room): distance² = x² + y² + z².'])
const errors = []
const SOLVED = new URL('../src/pages/csatSolved/hi/', import.meta.url), solved = {}
if (existsSync(SOLVED)) for (const f of readdirSync(SOLVED).filter((n) => /^20\d\d\.js$/.test(n))) Object.assign(solved, (await import(new URL(f, SOLVED))).default)
let total = 0
// a reading sheet shows its Hindi passage only when every underlined phrase ("mark:<English phrase>") is in it word for word
const PYQ = new URL('../public/data/pyq/', import.meta.url), BANK = new URL('hindi-csat.json', PYQ)
const hindi = existsSync(BANK) ? JSON.parse(readFileSync(BANK)) : { questions: {}, passages: {} } // the Hindi questions come from another branch
const passageId = new Map(JSON.parse(readFileSync(new URL('csat.json', PYQ))).questions.map((q) => [q.id, q.passage]))
let underlined = 0
function checkMarks(id, ladder, dict) {
  const used = new Set()
  for (const q of ladder) for (const b of q.paper ?? []) {
    if (!b.mark || b.text) continue
    for (const [phrase] of b.mark) used.add(`mark:${phrase}`)
    const passage = hindi.passages[passageId.get(q.id)]
    if (!passage || !hindi.questions[q.id]) continue
    const marks = hindiMarks(b.mark, dict, passage)
    if (marks && markUp(passage, marks)) underlined += marks.length
    else errors.push(`${id}: a phrase to underline is not in the Hindi passage of ${q.id}`)
  }
  for (const k of Object.keys(dict)) if (k.startsWith('mark:') && !used.has(k)) errors.push(`${id}: Hindi for a phrase that is gone: "${k}"`)
}

function check(name, dict, parts, { extra = false } = {}) {
  const seen = new Set()
  const look = (s) => {
    if (seen.has(s)) return s
    seen.add(s)
    if (!/[A-Za-z]{2,}/.test(s) && !Object.hasOwn(dict, s)) return s
    seen.add(s)
    total++
    const hindi = dict[s]
    // formulas and single words of the alphabet (DBU, abc × 99) are the same in both languages
    if (hindi === undefined) { if (/[a-z]{3,}/.test(s.replace(/\b(abc|cba|bca|cab|abab|aaaa|ababab|abba)\b/g, '').replace(/^[abxyz_/ ]+$/, ''))) errors.push(`${name}: no Hindi for "${s}"`); return s }
    const rest = numbers(hindi), missing = numbers(s).filter((n) => { const i = rest.indexOf(n); if (i >= 0) rest.splice(i, 1); return i < 0 })
    if (missing.length && !WORDED.has(s)) errors.push(`${name}: numbers differ (${missing}) in "${s}"`)
    for (const mark of ['((', '~~', '__', '{', '}']) if (count(s, mark) !== count(hindi, mark)) errors.push(`${name}: "${mark}" differs in "${s}"`)
    if (/[०-९]/.test(hindi)) errors.push(`${name}: Hindi digits in "${hindi}"`)
    return s
  }
  for (const part of parts) mapText(part, look)
  if (!extra) for (const s of Object.keys(dict)) if (!s.startsWith('mark:') && !seen.has(s)) errors.push(`${name}: Hindi for text that is gone: "${s}"`)
}

// guide.json also holds words that the pages look up themselves
check('guide', read('guide.json'), [SECTIONS, METHODS], { extra: true })
check('facts', read('facts.json'), [FACTS])
for (const id of readdirSync(new URL(LESSONS + 'detail/', import.meta.url)).map((f) => f.replace('.js', ''))) {
  const lesson = structuredClone((await import(`${LESSONS}${id}.js`)).default), detail = structuredClone((await import(`${LESSONS}detail/${id}.js`)).default)
  for (const q of lesson.ladder) delete q.steps
  const dict = read(`lessons/${id}.json`)
  checkMarks(id, lesson.ladder, dict)
  if (!READING.includes(id)) {
    // a Hindi sheet may leave out the check line; the page then shows the lesson's own
    lesson.ladder = lesson.ladder.filter((q) => Object.hasOwn(dict, q.check) || (solved[q.id.slice(5)] && !solved[q.id.slice(5)].check)).map((q) => q.check)
    delete detail.why
  }
  check(id, dict, [lesson, detail])
}

for (const e of errors) console.log(e)
console.log(`${total} English texts and ${underlined} underlined phrases checked, ${errors.length} to look at`)
process.exitCode = errors.length ? 1 : 0
