// Links planner subtopics (src/data/syllabus-tree.json) to Active Recall chapters and sections
// (public/data/recall/<subject>.json), so the planner can suggest recall questions for what a student studies.
// Matching is by shared keywords, weighted by how rare a word is within the subject; weak matches are dropped.
// Output: src/data/planner-recall.json  { leafId: [[subject, chapterId, sectionId|null, title, count], ...] }
// Run: node scripts/build-planner-recall.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const tree = JSON.parse(readFileSync('src/data/syllabus-tree.json', 'utf8'))
const N = new Map(tree.nodes.map((n) => [n.id, n]))
const SUBJECTS = { 'gs/polity': 'polity', 'gs/geography': 'geography', 'gs/ancient-history': 'ancient-history', 'gs/environment': 'environment' }
const STOP = new Set('the of and in on to a an for its their with by from as at or is are india indian other others its into under related general basic types type role'.split(' '))
const stem = (w) => w.replace(/(ies)$/, 'y').replace(/(es|s)$/, '').slice(0, 7)
const words = (t) => [...new Set(String(t || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)).map(stem))]
// Hand-checked fixes: a subtopic either gets these sections (chapter title, words in the section title) or, with [], none.
const FIX = {
  'gs/polity/political-concepts': [], 'gs/polity/criminal-justice': [], 'gs/polity/statutory-bodies': [],
  'gs/polity/president': [['President', 'powers'], ['President', 'Assent and veto'], ['President', 'Ordinance']],
  'gs/polity/houses-of-parliament': [['Parliament', 'Composition'], ['Parliament', 'MPs'], ['Parliament', 'Powers of Parliament']],
  'gs/polity/presiding-officers': [['Parliament', 'Presiding officers']],
  'gs/polity/election-commission': [['Election Commission', 'mandate'], ['Election Commission', 'Appointment'], ['Election Commission', 'administration']],
  'gs/polity/amendment-acts': [['Amendment of the Constitution', 'majority with State'], ['Amendment of the Constitution', 'majority without State']],
  'gs/geography/solar-system-and-planets': [['Earth, Coordinates, Time and Maps', 'Origin and early evolution']],
  'gs/geography/census-and-population': [], 'gs/geography/coal-oil-gas': [], 'gs/geography/agricultural-geography': [],
  'gs/geography/economic-geography-general': [], 'gs/geography/states-and-boundaries': [], 'gs/geography/power-plants': [],
  'gs/geography/world-lakes-and-rivers': [], 'gs/geography/places-in-the-world-general': [], 'gs/geography/passes': [],
  'gs/geography/world-rivers': [], 'gs/geography/oceans-general': [],
  'gs/geography/islands': [['India — Location', 'Coast, islands']],
  'gs/ancient-history/buddhist-councils-and-places': [['Buddhism', 'Councils'], ['Buddhism', 'Schools'], ['Buddhism', 'Origins, life and sacred geography']],
  'gs/ancient-history/buddhism': [['Buddhism', 'Doctrines'], ['Buddhism', 'Texts']],
  'gs/ancient-history/mauryan-administration': [['Mauryan Empire', 'Government, revenue']],
  'gs/ancient-history/harappan-economy-crafts': [['Indus Valley Civilisation', 'Trade, industry']],
  'gs/environment/biogeochemical-cycles': [['Ecosystem processes', 'Water, carbon'], ['Ecosystem processes', 'Nitrogen']],
  'gs/environment/forest-types': [], 'gs/environment/biofertilisers': [],
}

const subjectOf = (id) => Object.keys(SUBJECTS).find((s) => id.startsWith(`${s}/`))

for (const id of Object.keys(FIX)) if (!N.has(id)) throw new Error(`fix for unknown subtopic ${id}`)

const out = {}
const report = []
for (const [subj, file] of Object.entries(SUBJECTS)) {
  const data = JSON.parse(readFileSync(`public/data/recall/${file}.json`, 'utf8'))
  // documents: each section, carrying its chapter title
  const docs = data.chapters.flatMap((c) => c.sections.map((s) => ({
    c, s, title: new Set(words(`${c.title} ${s.title}`)), body: new Set(words(s.cards.map((k) => k.question).join(' '))),
  })))
  const df = new Map()
  for (const d of docs) for (const w of new Set([...d.title, ...d.body])) df.set(w, (df.get(w) || 0) + 1)
  const idf = (w) => Math.log(1 + docs.length / (df.get(w) || docs.length))
  const leaves = tree.nodes.filter((n) => !n.kids && subjectOf(n.id) === subj)
  for (const leaf of leaves) {
    const fix = FIX[leaf.id]
    if (fix) {
      const hits = fix.map(([ct, st]) => docs.find((d) => d.c.title === ct && d.s.title.toLowerCase().includes(st.toLowerCase()))).filter(Boolean)
      if (hits.length !== fix.length) throw new Error(`fix for ${leaf.id} does not match a section`)
      if (hits.length) out[leaf.id] = hits.map((d) => [file, d.c.id, d.s.id, `${d.c.title}: ${d.s.title}`, d.s.cards.length])
      report.push(`FIX ${leaf.label} => ${hits.map((d) => `${d.c.title} / ${d.s.title}`).join('  |  ') || 'none'}`)
      continue
    }
    const own = words(`${leaf.label} ${leaf.alias || ''}`)
    const topic = words(N.get(leaf.parent)?.label)
    const scored = docs.map((d) => {
      let sc = 0
      for (const w of own) sc += d.title.has(w) ? 3 * idf(w) : d.body.has(w) ? 0.6 * idf(w) : 0
      for (const w of topic) sc += d.title.has(w) ? 0.8 * idf(w) : 0
      return { d, sc }
    }).sort((a, b) => b.sc - a.sc)
    const best = scored[0]
    if (!best || best.sc < 5) { report.push(`--  ${leaf.id}  (${best?.sc.toFixed(1)}) ${best?.d.c.title} / ${best?.d.s.title}`); continue }
    // further sections only from the best match's chapter, so one subtopic never points at unrelated chapters
    const keep = scored.filter((x) => x.d.c === best.d.c && x.sc >= Math.max(5, best.sc * 0.7)).slice(0, 3)
    out[leaf.id] = keep.map(({ d }) => [file, d.c.id, d.s.id, `${d.c.title}: ${d.s.title}`, d.s.cards.length])
    report.push(`OK  ${leaf.label}  =>  ${keep.map(({ d, sc }) => `${d.c.title} / ${d.s.title} (${sc.toFixed(1)})`).join('  |  ')}`)
  }
}
writeFileSync('src/data/planner-recall.json', JSON.stringify(out))
if (process.argv.includes('--report')) console.log(report.join('\n'))
console.log(`${Object.keys(out).length} subtopics linked to Active Recall`)
