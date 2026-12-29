// Builds public/data/mains/mains.json for the Mains page from the archive in data/pyq/archived-exams/upsc-cse-mains:
// the year-wise papers (question text, order and numbers), year-wise/tags.json (the topic of every question, set by
// hand), year-wise/marks.json (marks and word limits) and syllabus-pointers.json (each GS syllabus pointer and its
// micro-themes), and hindi.json beside it from year-wise/hindi. Run: node scripts/mains.mjs
//
// It stops if a question has no entry in tags.json, or if a tag names something that does not exist, so a new paper
// cannot be published with questions missing from the topic views.
import fs from 'node:fs'
import path from 'node:path'

const SRC = 'data/pyq/archived-exams/upsc-cse-mains'
const OUT = 'public/data/mains'
const FIRST = 2011, LAST = 2026
const read = (f) => JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8'))

const PAPER = { 'GS I': 1, 'GS II': 2, 'GS III': 3, 'GS IV': 4 }
const themes = read('themes.json').themes.filter((t) => PAPER[t.paper])
const pointers = read('syllabus-pointers.json').pointers
const micro = pointers.flatMap((p) => p.themes.map((t) => ({ id: t.id, name: t.theme, pointer: p.id, theme: t.parentThemeId })))
const tags = read('year-wise/tags.json').questions
const marks = read('year-wise/marks.json').questions

const themeIds = new Set(themes.map((t) => t.id))
const pointerIds = new Set(pointers.map((p) => p.id))
const microById = Object.fromEntries(micro.map((m) => [m.id, m]))
const problems = []

function topicOf(id) {
  const tag = tags[id]
  if (!tag) { problems.push(`${id}: no entry in tags.json`); return {} }
  const mt = tag.micro || [], pt = tag.pointer || []
  for (const m of mt) if (!microById[m]) problems.push(`${id}: unknown micro-theme ${m}`)
  for (const p of pt) if (!pointerIds.has(p)) problems.push(`${id}: unknown pointer ${p}`)
  const t = tag.theme || microById[mt[0]]?.theme
  if ((mt.length || pt.length) && !themeIds.has(t)) problems.push(`${id}: no broad theme`)
  return { ...(t ? { t } : {}), ...(mt.length ? { mt } : {}), ...(pt.length ? { pt } : {}) }
}

const questions = []
const papers = []
for (let y = FIRST; y <= LAST; y++) {
  for (const p of read(`year-wise/${y}.json`).papers) {
    const old = Boolean(p.groups) // 2011–12: two GS papers of lettered questions under a shared instruction
    papers.push({
      year: y, paper: p.paper, count: p.questions.length, source: p.source,
      ...(old ? { old: true, groups: p.groups.map((g) => ({ n: g.number, text: g.instruction })) } : {}),
    })
    for (const q of p.questions) {
      const [m, w] = old ? [q.marks, q.words] : marks[q.id] || []
      if (!m) problems.push(`${q.id}: no marks`)
      questions.push({
        id: q.id, y, p: p.paper, n: q.number, ...(q.part ? { s: q.part } : {}), q: q.question.trim(),
        ...(m ? { m } : {}), ...(w ? { w } : {}), ...topicOf(q.id),
      })
    }
  }
}
const ids = new Set(questions.map((q) => q.id))
if (ids.size !== questions.length) problems.push('two questions share an id')
for (const id of [...Object.keys(tags), ...Object.keys(marks)]) if (!ids.has(id)) problems.push(`${id}: tagged or marked, but not in any paper`)
if (problems.length) {
  console.error(`mains: not built, ${problems.length} problems\n${problems.slice(0, 40).join('\n')}`)
  process.exit(1)
}

// scanned pages of the two-paper years (2011–12), linked beside the typed text
const scanDir = path.join(SRC, 'year-wise/scans')
const scans = fs.existsSync(scanDir) ? fs.readdirSync(scanDir).filter((f) => f.endsWith('.webp')).sort() : []
fs.mkdirSync(path.join(OUT, 'scans'), { recursive: true })
for (const f of scans) fs.copyFileSync(path.join(scanDir, f), path.join(OUT, 'scans', f))

const out = {
  generated: new Date().toISOString().slice(0, 10),
  note: 'Questions 2013–2026 from paper transcriptions; 2011–2012 typed from scans. Themes and micro-themes are study aids, not official.',
  themes: themes.map((t) => ({ id: t.id, name: t.name, paper: PAPER[t.paper], section: t.syllabusSection })),
  pointers: pointers.map((p) => ({ id: p.id, paper: PAPER[p.paper], text: p.syllabusPointer, micro: p.themes.map((t) => t.id) })),
  micro, papers, scans, questions,
}
fs.writeFileSync(path.join(OUT, 'mains.json'), JSON.stringify(out))

// Hindi text of the questions, as printed in the same papers: year-wise/hindi/<year>.json holds { questions: { id: text },
// groups: { "year-paper-number": instruction } }. It is a separate file, loaded only when a reader chooses Hindi.
const hindi = {}
const known = new Set([...ids, ...papers.flatMap((p) => (p.groups || []).map((g) => `${p.year}-${p.paper}-${g.n}`))])
for (const f of fs.readdirSync(path.join(SRC, 'year-wise/hindi')).filter((f) => /^\d{4}\.json$/.test(f)).sort()) {
  const d = read(`year-wise/hindi/${f}`)
  for (const [id, text] of Object.entries({ ...d.questions, ...d.groups })) {
    if (!known.has(id)) { console.error(`mains: ${f} has Hindi for ${id}, which is in no paper`); process.exit(1) }
    hindi[id] = text.trim()
  }
}
fs.writeFileSync(path.join(OUT, 'hindi.json'), JSON.stringify({ generated: out.generated, text: hindi }))
const kb = Math.round(fs.statSync(path.join(OUT, 'mains.json')).size / 1024)
const count = (f) => questions.filter(f).length
console.log(`mains: ${questions.length} questions, ${papers.length} papers; ${count((q) => q.mt)} with a micro-theme, ${count((q) => q.pt && !q.mt)} on a syllabus pointer only, ${count((q) => !q.t)} outside today's syllabus; ${kb} KB; ${scans.length} scans; Hindi for ${questions.filter((q) => hindi[q.id]).length} questions`)
