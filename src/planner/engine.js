import tree from '../data/syllabus-tree.json'
import { today } from './store.js'

// Everything the planner shows is computed here from two things: the syllabus tree (topics, parent/child) and the
// user's progress records. Nothing derived is stored.

export const NODES = new Map(tree.nodes.map((n) => [n.id, n]))
export const PAPERS = tree.nodes.filter((n) => !n.parent)
export const LEAVES = tree.nodes.filter((n) => !n.kids)
export const PYQ_YEARS = tree.years
export const isLeaf = (n) => !n.kids

export const pathOf = (id) => {
  const out = []
  for (let n = NODES.get(id); n; n = NODES.get(n.parent)) out.unshift(n)
  return out
}
export const leavesUnder = (id) => {
  const n = NODES.get(id)
  if (!n) return []
  return n.kids ? n.kids.flatMap(leavesUnder) : [n]
}

const DAY = 86400000
const toTime = (d) => new Date(`${d}T00:00:00`).getTime()
export const daysBetween = (a, b) => Math.round((toTime(b) - toTime(a)) / DAY)
export const addDays = (d, n) => today(new Date(toTime(d) + n * DAY))

// Spaced repetition: the gap after the last read/revision grows with each revision, shrinks for low confidence
// and weak test accuracy, and stretches for high confidence.
const GAPS = [3, 7, 15, 30, 60]
const CONF_FACTOR = { 1: 0.5, 2: 0.7, 3: 1, 4: 1.3, 5: 1.6 }
export const WEAK = 0.5        // accuracy below this is weak (red), whatever the ticks say
export const STRONG = 0.7      // accuracy needed for green
export const NEGLECT_DAYS = 7  // a revision this many days overdue turns the node red
const MIN_ATTEMPTS = 3         // PYQ answers needed before accuracy alone colours a node

// accuracy on a subtopic's UPSC PYQs (practice answers, timed-test answers) plus scores the user entered
export function accuracyOf(leaf, record, pyqAnswers, tests) {
  let correct = 0; let attempted = 0
  const wrong = []
  for (const [qid, key] of leaf.q || []) {
    const chosen = tests[qid]?.a || pyqAnswers[qid]
    if (!chosen || !key) continue
    attempted++
    if (chosen === key) correct++
    else wrong.push(qid)
  }
  let mc = 0; let mt = 0
  for (const s of record?.scores || []) { mc += s.c; mt += s.t }
  const c = correct + mc; const t = attempted + mt
  return { pyqCorrect: correct, pyqAttempted: attempted, manualCorrect: mc, manualTotal: mt, correct: c, total: t,
    rate: t ? c / t : null, counts: attempted >= MIN_ATTEMPTS || mt > 0, wrong }
}

export function leafStatus(leaf, record, pyqAnswers, tests, now = today()) {
  const r = record || { s: 0 }
  const stage = r.s || 0
  const acc = accuracyOf(leaf, r, pyqAnswers, tests)
  const tested = stage >= 6 || acc.total > 0
  const revs = r.rev || []
  const lastRev = revs.length ? revs[revs.length - 1] : r.read || null
  let nextDue = null; let overdue = 0
  if (stage >= 1 && lastRev) {
    let gap = GAPS[Math.min(revs.length, GAPS.length - 1)] * (CONF_FACTOR[r.conf] || 1)
    if (acc.counts && acc.rate < WEAK) gap *= 0.5
    nextDue = addDays(lastRev, Math.max(1, Math.round(gap)))
    overdue = Math.max(0, daysBetween(nextDue, now))
  }
  const complete = stage >= 3 && tested
  const weak = acc.counts && acc.rate < WEAK
  const neglected = overdue > NEGLECT_DAYS
  const touched = stage > 0 || acc.total > 0 || Boolean(r.notes || r.links?.length || r.ca?.length)
  let color = 'none'
  if (weak || neglected || r.conf === 1) color = 'red'
  else if (complete && (!acc.counts || acc.rate >= STRONG) && (r.conf ?? 3) >= 3) color = 'green'
  else if (touched) color = 'yellow'
  const reasons = []
  if (weak) reasons.push(`${Math.round(acc.rate * 100)}% accuracy`)
  if (neglected) reasons.push(`revision ${overdue} days overdue`)
  if (r.conf === 1) reasons.push('confidence 1 of 5')
  return { stage, acc, tested, complete, lastRev, nextDue, overdue, due: nextDue !== null && nextDue <= now, weak, neglected, touched, color, reasons, record: r }
}

// status of every subtopic, and the roll-up for every topic, subject and paper
export function computeAll(plan, pyqAnswers) {
  const now = today()
  const leaf = new Map()
  for (const l of LEAVES) leaf.set(l.id, leafStatus(l, plan.nodes[l.id], pyqAnswers, plan.tests, now))
  const roll = new Map()
  const visit = (n) => {
    if (!n.kids) {
      const s = leaf.get(n.id)
      const r = { total: 1, complete: +s.complete, started: +s.touched, red: +(s.color === 'red'), green: +(s.color === 'green'), yellow: +(s.color === 'yellow'), due: +s.due, correct: s.acc.correct, attempted: s.acc.total }
      roll.set(n.id, r)
      return r
    }
    const r = { total: 0, complete: 0, started: 0, red: 0, green: 0, yellow: 0, due: 0, correct: 0, attempted: 0 }
    for (const k of n.kids) { const c = visit(NODES.get(k)); for (const f in r) r[f] += c[f] }
    roll.set(n.id, r)
    return r
  }
  for (const p of PAPERS) visit(p)
  const all = { total: 0, complete: 0, started: 0, red: 0, green: 0, yellow: 0, due: 0, correct: 0, attempted: 0 }
  for (const p of PAPERS) for (const f in all) all[f] += roll.get(p.id)[f]
  return { leaf, roll, all, now }
}

export const pct = (r) => (r.total ? Math.round((r.complete / r.total) * 100) : 0)

// colour of a topic or subject: red when a fifth or more of what was started is weak, green when most is complete
export function rollColor(r) {
  if (!r.started) return 'none'
  if (r.red && r.red / Math.max(1, r.started) >= 0.2) return 'red'
  if (r.complete / r.total >= 0.7 && !r.red) return 'green'
  return 'yellow'
}

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 }

// The day's plan: due revisions, weak spots, new subtopics (high priority first) and a PYQ set
export function planToday(plan, computed) {
  const { leaf, now } = computed
  const entries = LEAVES.map((l) => ({ node: l, st: leaf.get(l.id) }))
  const due = entries.filter((e) => e.st.due && e.st.stage >= 1)
    .sort((a, b) => b.st.overdue - a.st.overdue || (a.st.color === 'red' ? -1 : 0) - (b.st.color === 'red' ? -1 : 0))
  const weak = entries.filter((e) => e.st.color === 'red')
    .sort((a, b) => (a.st.acc.rate ?? 1) - (b.st.acc.rate ?? 1) || b.st.overdue - a.st.overdue)
  const untouched = entries.filter((e) => !e.st.touched)
    .sort((a, b) => PRIORITY_RANK[a.node.pr] - PRIORITY_RANK[b.node.pr])

  // pace: what must be covered each day to finish new subtopics a month before the exam, leaving that month for revision
  const daysLeft = plan.exam ? daysBetween(now, plan.exam) : null
  const studyDays = daysLeft === null ? null : Math.max(1, daysLeft - 30)
  const needed = studyDays ? Math.ceil(untouched.length / studyDays) : null
  const freshCount = Math.max(plan.daily.fresh, needed && daysLeft > 0 ? Math.min(needed, 12) : 0)

  // the new subtopics picked for a day stay the same all day, even after they are marked read
  let freshIds = plan.day?.date === now ? plan.day.fresh : null
  const pickedToday = Boolean(freshIds)
  if (!freshIds) freshIds = untouched.slice(0, freshCount).map((e) => e.node.id)
  const fresh = freshIds.map((id) => ({ node: NODES.get(id), st: leaf.get(id) })).filter((e) => e.node)

  // PYQ set: the weakest subtopic that has questions, else a studied one never tested, else today's first new topic
  const withQ = (e) => (e.node.q?.length || 0) >= 3
  const pyqPick = weak.find(withQ) ||
    entries.filter((e) => e.st.stage >= 1 && e.st.acc.total === 0 && withQ(e)).sort((a, b) => PRIORITY_RANK[a.node.pr] - PRIORITY_RANK[b.node.pr])[0] ||
    fresh.find(withQ) || null

  return {
    due, dueShown: due.slice(0, plan.daily.revise), weak, fresh, freshIds, pickedToday, untouched: untouched.length,
    daysLeft, needed, pyq: pyqPick ? { ...pyqPick, count: Math.min(plan.daily.pyq, pyqPick.node.q.length) } : null,
  }
}

// /prelims/pyq/questions link for a subtopic's questions
export function pyqLink(leafId) {
  const leaf = NODES.get(leafId)
  const paper = leafId.startsWith('csat/') ? 'csat' : 'gs'
  return `/prelims/pyq/questions?${new URLSearchParams({ paper, topic: leaf.parent, micro: leaf.id })}`
}

// Articles of the Constitution → subtopic, so a search for "Article 356" lands on Emergency provisions
const P = 'gs/polity/'
const ARTICLE_RANGES = [
  [1, 4, 'reorganisation'], [5, 11, 'citizenship'], [12, 13, 'fundamental-rights'], [14, 18, 'right-to-equality'],
  [19, 19, 'freedoms-religion-culture'], [20, 22, 'right-to-life'], [23, 24, 'fundamental-rights'],
  [25, 30, 'freedoms-religion-culture'], [31, 31, 'fundamental-rights'], [32, 32, 'writs'], [33, 35, 'fundamental-rights'],
  [36, 51, 'dpsp'], [52, 62, 'president'], [63, 71, 'vice-president'], [72, 73, 'president'], [74, 75, 'pm-council-of-ministers'],
  [76, 76, 'attorney-general'], [77, 78, 'pm-council-of-ministers'], [79, 84, 'houses-of-parliament'], [85, 88, 'devices-and-sessions'],
  [89, 98, 'presiding-officers'], [99, 106, 'houses-of-parliament'], [107, 108, 'legislative-procedure'], [109, 117, 'money-bills-budget'],
  [118, 122, 'legislative-procedure'], [123, 123, 'president'], [124, 147, 'supreme-court'], [148, 151, 'cag'],
  [152, 164, 'governor'], [165, 165, 'attorney-general'], [166, 167, 'governor'], [168, 212, 'state-legislature'], [213, 213, 'governor'],
  [214, 237, 'high-courts'], [239, 242, 'reorganisation'], [244, 244, 'scheduled-areas'], [245, 279, 'centre-state'],
  [280, 281, 'finance-commission'], [282, 300, 'centre-state'], [301, 307, 'centre-state'], [308, 323, 'upsc-psc'],
  [324, 329, 'election-commission'], [330, 342, 'commissions-for-sc-st'], [343, 351, 'constitution-features'],
  [352, 360, 'emergency'], [361, 361, 'president'], [362, 367, 'constitution-features'], [368, 368, 'amendment-procedure'],
  [369, 392, 'scheduled-areas'], [393, 395, 'constitution-features'],
]
export function articleNode(article) {
  const m = String(article).toUpperCase().match(/^(\d+)([A-Z]*)$/)
  if (!m) return null
  const n = Number(m[1]); const suffix = m[2]
  if (n === 51 && suffix === 'A') return P + 'fundamental-duties'
  if (n === 21 && suffix === 'A') return P + 'right-to-life'
  if (n === 300 && suffix === 'A') return P + 'fundamental-rights'
  if (n === 323) return P + 'tribunals-adr'
  if (n === 243) {
    if (!suffix || suffix <= 'O' && suffix.length === 1) return P + 'panchayati-raj'
    if (suffix.length === 1 || (suffix.startsWith('Z') && suffix <= 'ZG')) return P + 'urban-local-bodies'
    return P + 'schedules-and-parts' // Part IXB, co-operative societies
  }
  const hit = ARTICLE_RANGES.find(([a, b]) => n >= a && n <= b)
  return hit ? P + hit[2] : null
}
