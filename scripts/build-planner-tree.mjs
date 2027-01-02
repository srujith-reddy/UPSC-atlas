// Builds src/data/syllabus-tree.json for the Prelims planner (/prelims/planner).
//
// The tree is Paper → Subject → Topic → Subtopic. Subjects, topics and subtopics are the PYQ tag catalog
// (public/data/pyq/tags.json), which follows the official Prelims syllabus (GS Paper I and CSAT Paper II), so every
// UPSC CSE question already tagged to a subtopic links to it exactly. The pre-2011 aptitude questions of the GS paper
// ("BeforeCSAT") are left out: CSAT covers that syllabus.
//
// For each subtopic the file keeps its UPSC CSE questions as [id, answer key, year] (to show linked PYQs and work out
// accuracy without loading the question banks) and a priority derived from how often UPSC has asked about it.
//
// Run: node scripts/build-planner-tree.mjs   (after the PYQ data or tags change)

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'))

const catalog = json('public/data/pyq/tags.json')
const index = json('public/data/pyq/question-tags.json')
if (catalog.version !== index.version) throw new Error('PYQ tag versions do not match')

// UPSC CSE questions only: GS 2011–2026, GS 1995–2010 archive, CSAT
const banks = {
  gs: [...json('public/data/pyq/gs.json').questions, ...json('public/data/pyq/cse-1995-2010.json').questions],
  csat: json('public/data/pyq/csat.json').questions,
}

const GS_ORDER = [
  'gs/ancient-history', 'gs/medieval-history', 'gs/modern-history', 'gs/art-culture',
  'gs/geography', 'gs/polity', 'gs/governance', 'gs/economics', 'gs/agriculture',
  'gs/environment', 'gs/science-tech', 'gs/international-relations', 'gs/misc',
]
const PAPERS = [
  { id: 'gs', label: 'GS Paper I', full: 'General Studies Paper I', order: GS_ORDER },
  { id: 'csat', label: 'CSAT Paper II', full: 'CSAT (General Studies Paper II) · qualifying at 33%' },
]
// labels in the user's words where the catalog's are terse
const SUBJECT_LABELS = {
  'gs/economics': 'Economy', 'gs/science-tech': 'Science & Technology',
  'gs/misc': 'Current events & miscellaneous', 'gs/governance': 'Governance & schemes',
}

// Extra words people search for, beyond the labels (Article numbers are matched by range in the page itself)
const ALIASES = {
  'gs/polity/emergency': 'national emergency, President\'s Rule, state emergency, financial emergency, Article 352, Article 356, Article 360, failure of constitutional machinery',
  'gs/polity/centre-state': 'legislative relations, administrative relations, financial relations, Union List, State List, Concurrent List, Seventh Schedule, residuary powers, inter-state council, zonal councils, federalism',
  'gs/polity/finance-commission': 'Article 280, devolution, grants-in-aid, tax sharing, federalism',
  'gs/polity/writs': 'habeas corpus, mandamus, certiorari, prohibition, quo warranto, Article 32, Article 226',
  'gs/polity/anti-defection': 'Tenth Schedule, defection, 52nd Amendment, 91st Amendment',
  'gs/polity/amendment-procedure': 'Article 368, basic structure, Kesavananda Bharati',
  'gs/polity/money-bills-budget': 'Article 110, Article 112, Annual Financial Statement, appropriation bill, finance bill, Consolidated Fund, Contingency Fund',
  'gs/polity/panchayati-raj': '73rd Amendment, Gram Sabha, PESA, Part IX',
  'gs/polity/urban-local-bodies': '74th Amendment, municipality, Part IXA, Twelfth Schedule',
  'gs/polity/scheduled-areas': 'Fifth Schedule, Sixth Schedule, Article 370, Article 371, tribal areas, autonomous district councils',
  'gs/polity/dpsp': 'Part IV, directive principles, uniform civil code',
  'gs/polity/fundamental-duties': 'Article 51A, Part IVA, Swaran Singh Committee',
  'gs/polity/fundamental-rights': 'Part III, Article 12, Article 13, Article 32',
  'gs/polity/judicial-cases': 'Kesavananda Bharati, Minerva Mills, Maneka Gandhi, S R Bommai, judicial review, basic structure',
  'gs/polity/preamble': 'sovereign, socialist, secular, democratic, republic, 42nd Amendment',
  'gs/economics/monetary-policy': 'repo rate, reverse repo, CRR, SLR, MPC, open market operations, liquidity, policy rate, inflation targeting',
  'gs/economics/budget': 'fiscal policy, union budget, FRBM, capital expenditure, revenue expenditure',
  'gs/economics/deficits-and-debt': 'fiscal deficit, revenue deficit, primary deficit, public debt, FRBM',
  'gs/economics/inflation': 'CPI, WPI, GDP deflator, core inflation, stagflation',
  'gs/economics/national-income': 'GDP, GNP, NNP, GVA, national income',
  'gs/economics/balance-of-payments': 'current account, capital account, BoP, forex reserves',
  'gs/economics/gst': 'GST Council, IGST, CGST, SGST, 101st Amendment',

}

const priorityOf = (score, cuts) => (score >= cuts[0] ? 'high' : score >= cuts[1] ? 'medium' : 'low')
const quantile = (sorted, q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]

const nodes = []
const add = (node) => { nodes.push(node); return node }
const lastYear = Math.max(...banks.gs.map((q) => q.year))

for (const paper of PAPERS) {
  const answers = new Map(banks[paper.id].map((q) => [q.id, [q.answer || '', q.year]]))
  const byMicro = new Map()
  for (const [qid, tag] of Object.entries(index.papers[paper.id])) {
    const a = answers.get(qid)
    if (!a || !tag.microTopicId) continue
    if (!byMicro.has(tag.microTopicId)) byMicro.set(tag.microTopicId, [])
    byMicro.get(tag.microTopicId).push([qid, a[0], a[1]])
  }
  let subjects = catalog.papers[paper.id].filter((s) => s.id !== 'gs/before-csat')
  if (paper.order) subjects = paper.order.map((id) => subjects.find((s) => s.id === id)).filter(Boolean)

  // priority: a question since 2020 counts three times, one from 2011 to 2019 once; older papers do not count
  // (the same rule as askedScore in src/planner/week.js)
  const leaves = []
  const score = (qs) => qs.reduce((n, [, , y]) => n + (y >= 2020 ? 3 : y >= 2011 ? 1 : 0), 0)
  const p = add({ id: paper.id, label: paper.label, full: paper.full, parent: null, kids: [] })
  for (const s of subjects) {
    const sn = add({ id: s.id, label: SUBJECT_LABELS[s.id] || s.label, parent: p.id, kids: [] })
    p.kids.push(sn.id)
    for (const t of s.topics) {
      const tn = add({ id: t.id, label: t.label, parent: sn.id, kids: [] })
      sn.kids.push(tn.id)
      for (const m of t.microTopics) {
        const qs = (byMicro.get(m.id) || []).sort((a, b) => b[2] - a[2] || (a[0] < b[0] ? -1 : 1))
        const leaf = add({ id: m.id, label: m.label, parent: tn.id, q: qs, w: score(qs) })
        if (ALIASES[m.id]) leaf.alias = ALIASES[m.id]
        if (qs.length) leaf.last = qs[0][2]
        tn.kids.push(leaf.id)
        leaves.push(leaf)
      }
    }
  }
  // high: about the top 30% of subtopics of the paper by that score; low: the bottom third (including never asked)
  const sorted = leaves.map((l) => l.w).sort((a, b) => b - a)
  const cuts = [Math.max(1, quantile(sorted, 0.3)), Math.max(1, quantile(sorted, 0.62))]
  for (const l of leaves) { l.pr = priorityOf(l.w, cuts); delete l.w }
}

const leaves = nodes.filter((n) => !n.kids)
const out = {
  version: 1,
  note: 'Generated by scripts/build-planner-tree.mjs from the PYQ tag catalog. Do not edit by hand.',
  years: [Math.min(...banks.gs.map((q) => q.year)), lastYear],
  nodes,
}
writeFileSync(join(root, 'src/data/syllabus-tree.json'), JSON.stringify(out))
const count = (pr) => leaves.filter((l) => l.pr === pr).length
console.log(`${nodes.length} nodes, ${leaves.length} subtopics (high ${count('high')}, medium ${count('medium')}, low ${count('low')}), ${leaves.reduce((n, l) => n + l.q.length, 0)} linked PYQs`)
