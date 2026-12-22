// Builds public/data/pyq/prelims-analysis.json, the data behind /prelims/analysis.
// Inputs: the GS papers (gs.json 2011+, cse-1995-2010.json), the topic tags, the CSAT paper,
// and question-nature.json (per-question labels: static/dynamic/current, news hook, skill, depth, scope, theme).
// Run: node scripts/build-prelims-analysis.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const dir = new URL('../public/data/pyq/', import.meta.url)
const read = (name) => JSON.parse(readFileSync(new URL(name, dir), 'utf8'))

const gs = [...read('gs.json').questions, ...read('cse-1995-2010.json').questions]
const csat = read('csat.json').questions
const tags = read('question-tags.json').papers.gs
const nature = JSON.parse(readFileSync(new URL('./data/question-nature.json', import.meta.url), 'utf8')).labels
const catalog = read('tags.json').papers.gs

const labels = new Map()
const microParent = new Map()
for (const subject of catalog) {
  labels.set(subject.id, subject.label)
  for (const topic of subject.topics) {
    labels.set(topic.id, topic.label)
    for (const micro of topic.microTopics) {
      labels.set(micro.id, micro.label)
      microParent.set(micro.id, { subject: subject.id, topic: topic.id })
    }
  }
}

const YEARS = Array.from({ length: 16 }, (_, i) => 2011 + i)
const PERIODS = [
  { id: 'p1', label: '2011–15', from: 2011, to: 2015 },
  { id: 'p2', label: '2016–20', from: 2016, to: 2020 },
  { id: 'p3', label: '2021–26', from: 2021, to: 2026 },
]
const periodOf = (year) => PERIODS.find((p) => year >= p.from && year <= p.to)?.id

function format(q) {
  const s = q.stem
  const o = (q.options || []).join(' | ')
  if (/Statement[- ]?I\b[\s\S]*Statement[- ]?II/i.test(s)) return 'statement12'
  if (/Assertion|\(A\)[\s\S]*\(R\)/.test(s)) return 'assertion'
  if (/how many (of the|pairs|of these|statements|among)/i.test(s) || (/how many/i.test(s) && /(only one|only two|all three|all four|none)/i.test(o))) return 'howmany'
  if (/\bpairs?\b/i.test(s) && /(matched|following pairs)/i.test(s)) return 'pairs'
  if (/\bmatch\b|List[- ]?I\b/i.test(s) || /A\s*B\s*C\s*D|A\s*-\s*\d/.test(o)) return 'match'
  if (/consider the following|statements? given above|\n\s*(1|I)[.)]/i.test(s)) return 'multi'
  return 'direct'
}

const inc = (obj, key, by = 1) => { obj[key] = (obj[key] ?? 0) + by }

// one record per question
const rows = gs.map((q) => {
  const tag = tags[q.id] ?? {}
  const lab = nature[q.id] ?? {}
  return {
    id: q.id, year: q.year, num: q.num,
    subject: tag.subjectId ?? 'gs/misc', topic: tag.topicId, micro: tag.microTopicId,
    format: format(q),
    n: lab.n ?? null, hook: lab.hook ?? 'none', k: lab.k ?? null, d: lab.d ?? null, sc: lab.sc ?? null, t: lab.t ?? null,
    stem: q.stem,
  }
})
const recent = rows.filter((r) => r.year >= 2011)
const older = rows.filter((r) => r.year >= 1995 && r.year <= 2010)

function summary(list) {
  const s = { total: list.length, n: {}, hook: {}, k: {}, d: {}, sc: {}, format: {} }
  for (const r of list) {
    if (r.n) inc(s.n, r.n)
    if (r.n && r.n !== 'S') inc(s.hook, r.hook)
    if (r.k) inc(s.k, r.k)
    if (r.d) inc(s.d, String(r.d))
    if (r.sc) inc(s.sc, r.sc)
    inc(s.format, r.format)
  }
  return s
}

// year by year
const years = YEARS.map((year) => {
  const list = recent.filter((r) => r.year === year)
  const bySubject = {}
  for (const r of list) inc(bySubject, r.subject)
  return { year, ...summary(list), bySubject }
})

// subjects, topics, micro-topics
const subjectIds = [...new Set(recent.map((r) => r.subject))]
const subjects = subjectIds.map((id) => {
  const list = recent.filter((r) => r.subject === id)
  const byYear = Object.fromEntries(YEARS.map((y) => [y, list.filter((r) => r.year === y).length]))
  const byPeriod = Object.fromEntries(PERIODS.map((p) => [p.id, list.filter((r) => periodOf(r.year) === p.id).length]))
  const topicIds = [...new Set(list.map((r) => r.topic).filter(Boolean))]
  const topics = topicIds.map((tid) => {
    const tl = list.filter((r) => r.topic === tid)
    const microIds = [...new Set(tl.map((r) => r.micro).filter(Boolean))]
    const micro = microIds.map((mid) => {
      const ml = tl.filter((r) => r.micro === mid)
      const yearsAsked = [...new Set(ml.map((r) => r.year))].sort()
      return {
        id: mid, label: labels.get(mid) ?? mid, total: ml.length,
        byYear: Object.fromEntries(YEARS.map((y) => [y, ml.filter((r) => r.year === y).length]).filter(([, c]) => c)),
        yearsAsked: yearsAsked.length, last: yearsAsked.at(-1),
        recent5: ml.filter((r) => r.year >= 2022).length,
        nShare: summary(ml).n,
        older: older.filter((r) => r.micro === mid).length,
      }
    }).sort((a, b) => b.total - a.total)
    return {
      id: tid, label: labels.get(tid) ?? tid, total: tl.length,
      byPeriod: Object.fromEntries(PERIODS.map((p) => [p.id, tl.filter((r) => periodOf(r.year) === p.id).length])),
      micro,
    }
  }).sort((a, b) => b.total - a.total)
  return {
    id, label: labels.get(id) ?? id, total: list.length, byYear, byPeriod,
    older: older.filter((r) => r.subject === id).length,
    ...summary(list), topics,
    nByPeriod: Object.fromEntries(PERIODS.map((p) => [p.id, summary(list.filter((r) => periodOf(r.year) === p.id)).n])),
  }
}).sort((a, b) => b.total - a.total)

// sample current-affairs hooks per year, so the page can show what "current" looked like
const hookExamples = {}
for (const r of recent) {
  if (r.n !== 'C' && r.n !== 'D') continue
  const first = r.stem.split('\n')[0].replace(/\s+/g, ' ').trim()
  ;(hookExamples[r.hook] ??= []).push({ id: r.id, year: r.year, num: r.num, n: r.n, text: first.length > 150 ? first.slice(0, 147) + '…' : first })
}
// newest first, at most two from any one paper, so the list shows how the hook was used over the years
for (const key of Object.keys(hookExamples)) {
  const perYear = {}
  hookExamples[key] = hookExamples[key].sort((a, b) => b.year - a.year || a.num - b.num).filter((q) => (perYear[q.year] = (perYear[q.year] ?? 0) + 1) <= 2).slice(0, 12)
}

// micro-topics UPSC asked often before 2011 but rarely since
const dormant = [...microParent.keys()].map((mid) => ({
  id: mid, label: labels.get(mid), subject: microParent.get(mid).subject,
  older: older.filter((r) => r.micro === mid).length,
  recent: recent.filter((r) => r.micro === mid).length,
  last: recent.filter((r) => r.micro === mid).map((r) => r.year).sort().at(-1) ?? null,
})).filter((m) => m.subject !== 'gs/before-csat' && m.older >= 4 && m.recent <= 2).sort((a, b) => b.older - a.older).slice(0, 24)

// long view: subject shares 1995–2010 vs 2011–26
const longView = subjectIds.concat(['gs/before-csat']).map((id) => ({
  id, label: id === 'gs/before-csat' ? 'Mental ability (pre-CSAT)' : labels.get(id) ?? id,
  older: older.filter((r) => r.subject === id).length,
  recent: recent.filter((r) => r.subject === id).length,
}))

// CSAT
const csatYears = YEARS.map((year) => {
  const list = csat.filter((q) => q.year === year)
  const bySubject = {}
  for (const q of list) inc(bySubject, q.subject)
  return { year, total: list.length, bySubject }
})
const csatTopics = {}
for (const q of csat) inc(csatTopics, `${q.subject} › ${q.topic}`)

const out = {
  generated: new Date().toISOString().slice(0, 10),
  years: YEARS,
  periods: PERIODS,
  totals: { recent: recent.length, older: older.length, labelled: recent.filter((r) => r.n).length },
  overall: summary(recent),
  olderOverall: summary(older),
  byPeriod: Object.fromEntries(PERIODS.map((p) => [p.id, summary(recent.filter((r) => periodOf(r.year) === p.id))])),
  yearly: years,
  subjects,
  hookExamples,
  dormant,
  longView,
  csat: {
    years: csatYears,
    topics: Object.entries(csatTopics).sort((a, b) => b[1] - a[1]).map(([t, c]) => ({ t, c })),
  },
  cutoffs: [
    { year: 2015, general: 107.34 }, { year: 2016, general: 116 }, { year: 2017, general: 105.34 },
    { year: 2018, general: 98 }, { year: 2019, general: 98 }, { year: 2020, general: 92.51 },
    { year: 2021, general: 87.54 }, { year: 2022, general: 88.22 }, { year: 2023, general: 75.41 },
    { year: 2024, general: 87.98 }, { year: 2025, general: 92.66 },
  ],
}

writeFileSync(new URL('prelims-analysis.json', dir), JSON.stringify(out))
console.log(`prelims-analysis.json: ${recent.length} questions 2011–26 (${out.totals.labelled} labelled), ${older.length} from 1995–2010`)
