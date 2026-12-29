// Checks the Hindi of the Ancient & Medieval timeline (src/timeline/hi). Run: node scripts/check_timeline_hindi.mjs
//   - every name, event, arrow and overview on the timeline has Hindi, and no Hindi is left over from old English text
//   - every heading, point, key term and introduction in the study notes has Hindi
//   - every place, kingdom and river name on the maps has Hindi
//   - every button and label passed to tr() has Hindi
//   - every number in the English is in the Hindi
//   - one spelling for each word (no ख़ ग़ क़, "।" at the end, no half-Latin words)
import fs from 'node:fs'
import { ENTRIES, TRACKS, EVENTS, EVENT_TYPES, LINKS, LINK_TYPES, LANES, DIMS, ERAS } from '../src/timeline/data/index.js'
import { CONTEXT } from '../src/timeline/data/context.js'
import { REGIONS } from '../src/timeline/data/regions.js'
import { RIVER_NAMES } from '../src/timeline/rivers.js'

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../src/timeline/hi/${f}.json`, import.meta.url), 'utf8'))
const text = read('text'), ui = read('ui'), places = read('places'), notes = read('notes')
const bad = []

const used = new Set()
const need = (s) => { if (s && /[A-Za-z]/.test(s)) used.add(s) }
for (const e of ENTRIES) for (const x of [e, ...(e.parts || [])]) [x.name, x.short, x.title, x.founder, x.capital, x.summary].forEach(need)
for (const t of TRACKS) { need(t.name); need(t.short); for (const [k] of t.kings || []) need(k) }
for (const ev of EVENTS) { need(ev.title); need(ev.text) }
for (const l of LINKS) need(l.label)
for (const s of used) if (!Object.hasOwn(text, s) && !Object.hasOwn(ui, s)) bad.push(`no Hindi: ${s}`)
for (const s of Object.keys(text)) if (!used.has(s)) bad.push(`English text no longer on the timeline: ${s}`)

const inNotes = new Set()
const needNote = (s) => { if (/[A-Za-z]/.test(s)) inNotes.add(s) }
for (const c of Object.values(CONTEXT)) Object.values(c).forEach(needNote)
for (const e of ENTRIES) for (const x of [e, ...(e.parts || [])]) for (const [dim, block] of Object.entries(x.dims || {})) {
  for (const [k, v] of Object.entries(block)) { needNote(k); if (dim === 'terms') needNote(v); else v.forEach(needNote) }
}
for (const s of inNotes) if (![notes, places, text, ui].some((d) => Object.hasOwn(d, s))) bad.push(`no Hindi in the notes: ${s}`)
for (const s of Object.keys(notes)) if (!inNotes.has(s)) bad.push(`English no longer in the notes: ${s}`)

const onMaps = new Set([...Object.keys(RIVER_NAMES),
  ...Object.values(REGIONS).flatMap((versions) => versions.flatMap((v) => v.shapes.map(([n]) => n))),
  ...ENTRIES.flatMap((e) => [e, ...(e.parts || [])]).flatMap((x) => (x.map?.places || []).map(([n]) => n))])
for (const s of onMaps) if (![places, text, ui].some((d) => Object.hasOwn(d, s))) bad.push(`no Hindi on the map: ${s}`)
for (const s of Object.keys(places)) if (!onMaps.has(s)) bad.push(`English name no longer on the maps: ${s}`)
for (const s of Object.keys(places)) for (const d of [text, ui]) if (Object.hasOwn(d, s) && d[s] !== places[s]) bad.push(`two Hindi names: ${s}: ${places[s]} / ${d[s]}`)

const labels = new Set([...EVENT_TYPES, ...LINK_TYPES, ...LANES, ...DIMS].flatMap((x) => [x.label, x.short]).concat(Object.values(ERAS)).filter(Boolean))
for (const f of ['timeline/TimelinePage.jsx', 'timeline/TimelineBar.jsx', 'timeline/TimelineFind.jsx', 'timeline/HistoryMap.jsx', 'timeline/quiz.js', 'timeline/search.js', 'quiz/Quiz.jsx']) {
  const code = fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8')
  for (const m of code.matchAll(/\b(?:tr|t)\((?:[^()'?]*\? ?\n? *)?'((?:[^'\\]|\\.)+)'(?:\s*: ?'((?:[^'\\]|\\.)+)')?/g)) for (const s of [m[1], m[2]]) if (s) labels.add(s)
}
for (const s of labels) if (!Object.hasOwn(ui, s) && !Object.hasOwn(text, s)) bad.push(`no Hindi label: ${s}`)

const LATIN_OK = /\b(OCP|PGW|NBPW|VOC|ASI|DNA|H|I|R|Epigraphy|Palaeography|Numismatics|Ctrl|ctrl|shift|Esc)\b|\{\w+\}/g
// Hindi may write 1 to 9 as an ordinal word ("3rd" -> "तीसरी")
const WORDS = [, /पहल|प्रथम/, /दूसर|द्वितीय/, /तीसर|तृतीय/, /चौथ|चतुर्थ/, /पाँचव/, /छठ/, /सातव/, /आठव/, /नौव/, /दसव/]
// the same number written another way
const NUMBERS_OK = ['13 लाख', 'शिलालेख 13'] // 1.3 million, Edict XIII
const digits = (s) => s.replace(/(\d),(?=\d)/g, '$1').match(/\d+/g) || []
function sameNumbers(en, hi) {
  const left = digits(hi)
  for (const d of digits(en)) {
    const at = left.indexOf(d)
    if (at >= 0) left.splice(at, 1)
    else if (!WORDS[d]?.test(hi)) return false
  }
  return !left.length
}
for (const [en, hi] of [notes, text, ui, places].flatMap((d) => Object.entries(d))) {
  if (en !== '.' && !hi) bad.push(`empty: ${en}`)
  if (/[कखग]\u093c/.test(hi.normalize('NFD'))) bad.push(`dotted क ख ग: ${hi}`)
  if (/[a-zA-Z]/.test(hi.replace(LATIN_OK, ''))) bad.push(`Latin letters: ${hi}`)
  if (/[०-९]/.test(hi)) bad.push(`Hindi digits: ${hi}`)
  if (/[^.]\.$/.test(en) && /[a-z]/.test(en) && hi && !/[।]$/.test(hi)) bad.push(`no । at the end: ${hi}`)
  if (/।\s*।|\s[।,;:]|  /.test(hi)) bad.push(`stray mark or space: ${hi}`)
  if (!sameNumbers(en, hi) && !(/1\.3 million|XIII/.test(en) && NUMBERS_OK.some((n) => hi.includes(n)))) bad.push(`numbers differ: ${en}\n    ${hi}`)
}
console.log(`${Object.keys(text).length} texts and ${Object.keys(ui).length} labels in Hindi, ${Object.keys(places).length} map names, ${Object.keys(notes).length} passages in the notes`)
if (bad.length) { console.log(bad.join('\n')); process.exitCode = 1 } else console.log('All checks passed.')
