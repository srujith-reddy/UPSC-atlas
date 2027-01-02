import { hardOf } from '../pages/hard.js'
import { askedScore, isLate, makePlan, priorityOf } from './week.js'
import { EXAM_DATE, NODES, PAPERS, LEAVES, leavesUnder, addDays, daysBetween, WEAK, STRONG } from './engine.js'

// What the student's records say about their preparation. Every question of a GS paper belongs to one topic of the
// syllabus, so "topics you have read" can be counted in questions of the real papers. Only facts: no marks are predicted.

const YEARS = [2022, 2023, 2024, 2025, 2026]
const GS = LEAVES.filter((l) => l.id.startsWith('gs/'))
const LEAF_OF = new Map(LEAVES.flatMap((l) => l.q.map(([qid, key, year]) => [qid, { id: l.id, key, year }])))
const monday = (d) => addDays(d, -((new Date(`${d}T00:00:00`).getDay() + 6) % 7))
const revisions = (st) => Math.max(0, st.record.rev?.length || 0, st.stage - 2)

const ratio = (c, t) => (t ? c / t : null)
const middle = (list) => { const s = [...list].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0 }

// Right and wrong by the kind of question: needs the question texts (bank), so it is worked out apart.
export function byKind(answers, bank) {
  const groups = {
    how: [['direct', 'Direct questions'], ['stmt', 'Statements: which are right'], ['many', 'How many are right'], ['pair', 'Pairs'], ['reason', 'Assertion and reason']],
    long: [['short', 'Short: under 40 words'], ['mid', '40 to 80 words'], ['long', 'Long: over 80 words']],
    age: [['new', '2022 to 2026'], ['mid', '2011 to 2021'], ['old', 'Before 2011']],
  }
  const sums = Object.fromEntries(Object.entries(groups).map(([g, list]) => [g, new Map(list.map(([id, name]) => [id, { id, name, c: 0, t: 0 }]))]))
  for (const [qid, chosen] of Object.entries(answers)) {
    const at = LEAF_OF.get(qid); const q = bank.get(qid)
    if (!at?.key || !chosen || !q || !at.id.startsWith('gs/')) continue
    const h = hardOf(q)
    const words = `${q.stem} ${(q.options || []).join(' ')}`.split(/\s+/).length
    const many = /how many of the (above|following|statements|pairs)|how many .{0,40}(given above|are correct)/i.test(q.stem) || /^only one$/i.test(String(q.options?.[0] || '').trim())
    const put = (g, id) => { const r = sums[g].get(id); r.t++; if (chosen === at.key) r.c++ }
    put('how', h?.kind === 'reason' ? 'reason' : many ? 'many' : h?.kind === 'pair' ? 'pair' : h ? 'stmt' : 'direct')
    put('long', words < 40 ? 'short' : words <= 80 ? 'mid' : 'long')
    put('age', at.year >= 2022 ? 'new' : at.year >= 2011 ? 'mid' : 'old')
  }
  return Object.fromEntries(Object.entries(sums).map(([g, m]) => [g, [...m.values()].filter((r) => r.t >= 5)]))
}

export function analyse(plan, computed, practice = {}) {
  const { leaf, now } = computed
  // the last five papers: questions from topics read, and from topics revised
  const papers = YEARS.map((year) => {
    const p = { year, read: 0, revised: 0, total: 0 }
    for (const l of GS) for (const [, , y] of l.q) if (y === year) {
      const st = leaf.get(l.id)
      p.total++; if (st.stage >= 1) p.read++; if (revisions(st)) p.revised++
    }
    return p
  })
  // these are plain counts since 2011; what to read next goes by askedScore, like the plan and the High, Medium, Low labels
  const recent = (l) => l.q.filter(([, , y]) => y >= 2011).length
  const PAPER_COUNT = YEARS.at(-1) - 2011 + 1

  const subjects = PAPERS.find((p) => p.id === 'gs').kids.map((id) => {
    const s = { id, label: NODES.get(id).label, revised: 0, last: null, weakest: [], asked: 0, read: 0, correct: 0, total: 0, topics: 0, begun: 0 }
    for (const l of leavesUnder(id)) {
      const st = leaf.get(l.id); const n = recent(l)
      s.topics++; s.asked += n; s.correct += st.acc.correct; s.total += st.acc.total
      if (st.stage >= 1) { s.begun++; s.read += n; if (revisions(st)) s.revised++ }
      if (st.lastRev && (!s.last || st.lastRev > s.last)) s.last = st.lastRev
      if (st.acc.total >= 3 && st.acc.rate < 0.6) s.weakest.push({ id: l.id, label: l.label, c: st.acc.correct, t: st.acc.total })
    }
    s.weakest = s.weakest.sort((x, y) => x.c / x.t - y.c / y.t || y.t - x.t).slice(0, 3)
    s.away = s.last ? daysBetween(s.last, now) : null
    s.perPaper = s.asked / PAPER_COUNT
    s.open = (s.asked - s.read) / PAPER_COUNT // questions a paper from topics not read yet
    s.share = s.asked ? s.read / s.asked : 0
    s.rate = s.total ? s.correct / s.total : null
    s.state = s.total >= 10 && s.rate < WEAK ? 'weak' : !s.begun ? 'none' : s.total < 10 ? 'untested' : s.share >= 0.7 && s.rate >= STRONG ? 'strong' : 'going'
    return s
  }).sort((a, b) => b.open - a.open || b.perPaper - a.perPaper)

  const unread = GS.filter((l) => leaf.get(l.id).stage < 1 && priorityOf(l.id, leaf.get(l.id).record) !== 'skip').map((l) => ({ node: l, asked: recent(l), late: l.q.filter(([, , y]) => y >= 2020).length, score: askedScore(l) }))
    .filter((x) => x.asked).sort((a, b) => b.score - a.score).slice(0, 6)

  // how well it is being kept: topics by the number of revisions, and the ones slipping
  const begun = LEAVES.map((l) => ({ node: l, st: leaf.get(l.id) })).filter((x) => x.st.stage >= 1)
  const kept = [0, 0, 0, 0]
  for (const x of begun) kept[Math.min(3, revisions(x.st))]++
  const running = plan.auto?.on ? makePlan(plan.auto, computed, now, plan.auto.day?.d === now ? plan.auto.day.items : null) : null
  const slipping = begun.filter((x) => !revisions(x.st) && x.st.lastRev && (running ? isLate(plan.auto, running.goals.get(x.node.id) ?? 1, x.node.id, x.st, now) : daysBetween(x.st.lastRev, now) > 7))
    .map((x) => ({ ...x, days: daysBetween(x.st.lastRev, now) })).sort((a, b) => b.days - a.days)

  // the last eight weeks: days with any work, topics read, revisions, questions in timed tests
  const first = addDays(monday(now), -49)
  const weeks = Array.from({ length: 8 }, (_, i) => ({ from: addDays(first, i * 7), days: new Set(), read: 0, rev: 0, q: 0 }))
  const mark = (d, field) => {
    if (!d || d < first || d > now) return
    const w = weeks[Math.floor(daysBetween(first, d) / 7)]
    if (w) { w.days.add(d); w[field]++ }
  }
  for (const r of Object.values(plan.nodes)) { mark(r.read, 'read'); for (const d of r.rev || []) mark(d, 'rev') }
  // right and wrong in timed tests: the last four weeks against the time before
  const split = addDays(now, -28)
  const late = { c: 0, t: 0 }; const early = { c: 0, t: 0 }
  for (const [qid, t] of Object.entries(plan.tests)) {
    mark(t.d, 'q')
    const key = LEAF_OF.get(qid)?.key
    if (!key || !t.a || qid.includes('csat')) continue
    const side = t.d >= split ? late : early
    side.t++; if (t.a === key) side.c++
  }
  const csat = { correct: 0, total: 0 }
  for (const l of LEAVES) if (l.id.startsWith('csat/')) { const { acc } = leaf.get(l.id); csat.correct += acc.correct; csat.total += acc.total }

  // ——— five signs of a preparation, each a share of 100 ———
  const answers = { ...practice, ...Object.fromEntries(Object.entries(plan.tests).filter(([, t]) => t?.a).map(([q, t]) => [q, t.a])) }
  const readQs = GS.filter((l) => leaf.get(l.id).stage >= 1).flatMap((l) => l.q.filter(([, , y]) => y >= 2011))
  const fresh = begun.filter((x) => !(running ? isLate(plan.auto, running.goals.get(x.node.id) ?? 1, x.node.id, x.st, now) : x.st.due)).length
  const month = new Set()
  const perDay = new Map() // work of each kind on a date, over all time
  const add = (d) => { if (!d || d > now) return; perDay.set(d, (perDay.get(d) || 0) + 1); if (d > addDays(now, -28)) month.add(d) }
  for (const r of Object.values(plan.nodes)) { add(r.read); for (const d of r.rev || []) add(d) }
  for (const t of Object.values(plan.tests)) if (t?.d) add(t.d)
  const asked = papers.reduce((n, p) => n + p.total, 0)
  const signs = [
    ['covered', 'Covered', ratio(papers.reduce((n, p) => n + p.read, 0), asked), 'of the questions in the last five papers come from topics you have read', 'Read a few more of the most asked topics.'],
    ['fresh', 'Fresh in memory', ratio(fresh, begun.length), 'of the topics you have read are not late for revision', 'Do the revisions before reading anything new this week.'],
    ['tested', 'Tested', ratio(readQs.filter(([q]) => answers[q]).length, readQs.length), 'of the PYQs since 2011, on topics you have read, are answered', 'After each topic, do its PYQs the same day.'],
    ['right', 'Right', ratio(computed.all.correct, computed.all.attempted), 'of your answers are right', 'Slow down, and go through why each answer was wrong.'],
    ['steady', 'Steady', month.size / 28, 'of the last 28 days had some study in them', 'Even one small revision a day keeps the habit alive.'],
  ].map(([id, name, v, what, tip]) => ({ id, name, v, what, tip }))

  // ——— marks: what wrong answers cost (GS: 2 marks right, a third of it lost for a wrong one) ———
  const gs = { c: 0, t: 0 }
  for (const l of GS) { const { acc } = leaf.get(l.id); gs.c += acc.pyqCorrect; gs.t += acc.pyqAttempted }
  const marks = gs.t >= 20 ? { right: gs.c, total: gs.t, won: (gs.c / gs.t) * 200, lost: ((gs.t - gs.c) / gs.t) * (200 / 3) } : null

  // ——— real speed against the plan: topics read in the last four weeks ———
  const readLately = Object.values(plan.nodes).filter((r) => r.read && !r.q && r.read > addDays(now, -28) && r.read <= now).length
  // Only against a plan that has run for a week: without one there is no fair number of topics to compare with, and
  // the weeks before it began say nothing about how well it is being kept.
  const began = running ? plan.auto.since || addDays(now, -27) : null
  const span = began ? Math.min(28, daysBetween(began, now) + 1) : 0
  let pace = null
  if (running && span >= 7) {
    const from = addDays(now, 1 - span)
    const done = Object.values(plan.nodes).filter((r) => r.read && !r.q && r.read >= from && r.read <= now).length
    const week = (done / span) * 7
    const left = running.days.reduce((n, d) => n + d.items.filter(([id, r, q]) => r === 0 && !q && leaf.get(id)?.stage < 1).length, 0)
    const end = running.phases.find((x) => x.round === 0)?.to
    const need = end ? left / Math.max(1, (daysBetween(now, end) + 1) / 7) : 0
    pace = { week, need, left, finish: week > 0 ? addDays(now, Math.ceil((left / week) * 7)) : null }
  }

  // ——— habits ———
  const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const since = addDays(now, -55)
  const byDow = Array.from({ length: 7 }, () => 0)
  const lately = [...perDay].filter(([d]) => d >= since)
  for (const [d] of lately) byDow[new Date(`${d}T00:00:00`).getDay()]++
  let run = 0
  for (let d = perDay.has(now) ? now : addDays(now, -1); perDay.has(d); d = addDays(d, -1)) run++
  let rest = 0
  const dates = lately.map(([d]) => d).sort()
  dates.forEach((d, i) => { rest = Math.max(rest, daysBetween(d, dates[i + 1] || now) - 1) })
  const habits = lately.length >= 10 ? { days: DOW.map((name, i) => ({ name, n: byDow[i] })), run, rest, usual: middle(lately.map(([, n]) => n)) } : null

  // ——— does revision help? accuracy on topics only read against those revised ———
  const part = (test) => { const r = { c: 0, t: 0 }; for (const x of begun) if (test(revisions(x.st))) { r.c += x.st.acc.correct; r.t += x.st.acc.total } return r }
  const once = part((n) => n === 0); const many = part((n) => n >= 1)
  const helps = once.t >= 15 && many.t >= 15 ? [ratio(once.c, once.t), ratio(many.c, many.t)] : null

  return { signs, marks, pace, planned: Boolean(running), readLately, habits, helps, answers, papers, subjects, unread, begun: begun.length, kept, slipping, weeks: weeks.map((w) => ({ ...w, days: w.days.size })), late, early, csat,
    empty: !begun.length && !computed.all.attempted }
}
