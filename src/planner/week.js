import { CUSTOM, NODES, LEAVES, EXAM_DATE, addDays, daysBetween } from './engine.js'

// The plan that makes itself. From the student's hours, and how many times they want to revise everything, it works
// backwards from Prelims: one reading, the first revision a few days after it, then whole rounds of revision, each
// shorter than the one before. Nothing ahead is stored: every day is worked out again from what has really been
// finished, so a missed day, a change of hours or a change in the number of revisions moves everything by itself.
// A topic that is asked more is taken as bigger, and the student can change that (record z). One day a week is light.
// Only the settings, today's list and the topics moved by hand are kept (planner settings → auto).
//
// auto: { on, hw, he: hours on weekdays and at weekends, mins: minutes to read one topic, n: revisions wanted,
//         ca: minutes a day for the newspaper, nw: the day it was last read, off: [[from, to]] days away, tests: days of full tests done,
//         papers: 'both' | 'gs' | 'csat', what the plan is for,
//         cw: { read, maths, reason }, how each part of CSAT is for them: 'easy' | 'normal' | 'hard', so fewer or more of
//         its topics in full (cs is the older setting, one level for all of CSAT),
//         light: weekday of the light day (0 Sunday, -1 none), all: read every topic,
//         known: [subjects already finished], first: [subjects to read first], day: { d, items: [[topic, round]] }, pin: { topic: date }, pq: { topic: date },
//         late: [topics missed on their day: they go first] }
// round 0 is the reading, 1 the first revision, and so on. An item can have a third part, 'q': a quick look, a few minutes
// once, for the topics that do not fit in full, so that none stays untouched.

export const DEFAULTS = { on: false, hw: 4, he: 6, mins: 45, n: 3, ca: 30, off: [], papers: 'both', cs: 'normal', light: 0, all: false, known: [], first: ['gs/polity', 'gs/geography'], day: null, pin: {}, pq: {} }
export const PYQ_SHARE = 0.2 // of every day is kept for questions
const SHRINK = [1, 0.5, 0.33, 0.22, 0.15, 0.1]
export const minutesFor = (mins, round) => Math.max(3, Math.round(mins * SHRINK[Math.min(round, SHRINK.length - 1)]))
const AGAIN = 25 // days after which a topic may come round once more, when there is time to spare
const GAP = [0, 5, 25, 45, 45, 45] // days to wait before each revision; the last one is kept for the end

// The last week is its own kind of time: nothing new, one full test at most and early, then a last short look at what is
// asked most, the student's own stars and weak topics. The day before Prelims is light.
export const LAST_WEEK = addDays(EXAM_DATE, -7)
const EVE = addDays(EXAM_DATE, -1)
export const inLastWeek = (d) => d >= LAST_WEEK && d < EXAM_DATE
export const isEve = (d) => d === EVE

const WEEKDAY = new Map() // asked for thousands of times while a plan is made
const weekday = (d) => { let n = WEEKDAY.get(d); if (n === undefined) WEEKDAY.set(d, n = new Date(`${d}T00:00:00`).getDay()); return n }
export const isOff = (a, d) => (a.off || []).some(([from, to]) => d >= from && d <= to)
export const hoursOn = (a, d) => isOff(a, d) ? 0 : ([0, 6].includes(weekday(d)) ? a.he : a.hw)
// the newspaper takes a quarter of a day at most; CSAT alone needs none. The rest is for topics and questions.
export const newsMinutes = (a, d) => (a.papers === 'csat' || inLastWeek(d) ? 0 : Math.min(a.ca || 0, hoursOn(a, d) * 15))
const openMinutes = (a, d) => hoursOn(a, d) * 60 - newsMinutes(a, d)
const studyOn = (a, d) => openMinutes(a, d) * (1 - PYQ_SHARE)
export const isLight = (a, d) => weekday(d) === (a.light ?? 0) && hoursOn(a, d) > 0 && d < addDays(EXAM_DATE, -4)
const plannedOn = (a, d) => studyOn(a, d) * (isLight(a, d) || isEve(d) ? 0.5 : 1)
/** In the last two months the light day is for a full test: its free half is long enough for a paper. */
export const isTest = (a, d) => isLight(a, d) && hoursOn(a, d) >= 4 && daysBetween(d, EXAM_DATE) <= 60 && daysBetween(d, EXAM_DATE) >= 5
/** Which paper a full-test day is for: with both papers, every third one is CSAT, or every second when a part of CSAT is hard. The last one is always GS. */
export const testPaper = (a, d) => (a.papers === 'csat' || (a.papers !== 'gs' && Math.floor(daysBetween(d, EXAM_DATE) / 7) % (hasLevel(a, 'hard') ? 2 : 3) === (hasLevel(a, 'hard') ? 0 : 2)) ? 'CSAT' : 'GS')
export const TEST_MINUTES = 120
const NEW_A_DAY = 6 // nobody takes in more new topics than this in a day, however many hours there are
export const pyqMinutes = (a, d) => isEve(d) ? 0 : Math.round((openMinutes(a, d) * PYQ_SHARE) / 5) * 5
// a topic the student added belongs to the subject they chose, or to none ('my')
export const subjectOf = (id) => (id.startsWith('my/') ? NODES.get(id)?.parent || 'my' : id.split('/').slice(0, 2).join('/'))
const isCsat = (id) => subjectOf(id).startsWith('csat/')
/** Is a topic in the papers this plan is for? A topic of the student's own without a subject always is. */
export const inPapers = (a, id) => !a.papers || a.papers === 'both' || subjectOf(id) === 'my' || isCsat(id) === (a.papers === 'csat')
/** The three parts of CSAT. Someone may be weak in one and strong in another, so each has a level of its own. */
export const CSAT_PARTS = [['read', 'Comprehension', ['comprehension']],
  ['maths', 'Maths', ['basic-numeracy', 'arithmetic', 'time-and-distance-time-and-work', 'geometry-mensuration', 'permutation-combination-probability', 'data-interpretation']],
  ['reason', 'Reasoning', ['logical-reasoning-and-analytical-ability', 'general-mental-ability', 'decision-making-and-problem-solving']]]
const PART = new Map(CSAT_PARTS.flatMap(([part, , subjects]) => subjects.map((x) => [`csat/${x}`, part])))
export const csatLevel = (a, part) => a.cw?.[part] || (a.papers === 'csat' ? 'normal' : a.cs || 'normal')
const levelOf = (a, id) => csatLevel(a, PART.get(subjectOf(id)))
const hasLevel = (a, level) => a.papers !== 'gs' && CSAT_PARTS.some(([part]) => csatLevel(a, part) === level)
const easyOne = (a, id) => isCsat(id) && levelOf(a, id) === 'easy'
const BY_LEVEL = { hard: 0, normal: 1, easy: 2 }
const topicsNow = (a) => [...LEAVES, ...CUSTOM].filter((l) => inPapers(a, l.id))
/** The student's own priority: 'must' (goes first and always fits before the rest), 'normal' or 'skip' (left out).
 *  Kept on the topic's record as `p`. A topic they added themselves is a must until they say otherwise. */
export const priorityOf = (id, record) => record?.p || (id.startsWith('my/') ? 'must' : 'normal')

// how much a topic has been asked: a question since 2020 counts three times, one from 2011 to 2019 once, older ones not at
// all (the same rule gives the High, Medium and Low labels in scripts/build-planner-tree.mjs)
export const askedScore = (l) => l.q.reduce((n, [, , y]) => n + (y >= 2020 ? 3 : y >= 2011 ? 1 : 0), 0)
const WEIGHT = new Map(LEAVES.map((l) => [l.id, askedScore(l)]))
const AROUND = new Map() // of two topics asked alike, the one from the chapter asked more goes first
for (const l of LEAVES) AROUND.set(l.parent, (AROUND.get(l.parent) || 0) + WEIGHT.get(l.id))
const ORDER = new Map(LEAVES.map((l, i) => [l.id, i]))
// its place among the topics of its own paper, 0 the most asked and 1 the least. CSAT has many questions in few topics,
// so counting the two papers together would fill a short plan with CSAT, which only has to be passed.
const PLACE = new Map()
for (const csat of [false, true]) LEAVES.filter((l) => isCsat(l.id) === csat).sort((x, y) => WEIGHT.get(y.id) - WEIGHT.get(x.id) || AROUND.get(y.parent) - AROUND.get(x.parent)).forEach((l, i, all) => PLACE.set(l.id, i / all.length))
const CSAT_PLACE = { easy: 3, normal: 1, hard: 0.55 } // CSAT topics move down or up the order
const placeOf = (a, id) => (PLACE.get(id) ?? 0.3) * (isCsat(id) ? CSAT_PLACE[levelOf(a, id)] || 1 : 1) // 0.3: a topic of the student's own
// in a part of CSAT they are good at, one revision of a topic is enough, unless they have starred it
const mostFor = (a, t) => (easyOne(a, t.id) && !t.must ? 1 : a.n)
/** Is every topic revised the same number of times? */
export const sameForAll = (a) => !a.all && a.n > 1 && !hasLevel(a, 'easy')
/** Topics that have to be in the last week: the most asked ones, the starred ones and the weak ones. */
const HIGH = new Set(LEAVES.filter((l) => l.pr === 'high').map((l) => l.id))
const isSure = (a, id, must, weak) => must || ((HIGH.has(id) || weak) && !easyOne(a, id))
// its order in that week: CSAT and the subjects to understand first, the ones full of facts nearest the exam
const LAST_ORDER = ['economics', 'agriculture', 'geography', 'modern-history', 'ancient-history', 'medieval-history', 'my', 'polity', 'governance', 'international-relations', 'art-culture', 'science-tech', 'misc', 'environment']
const lastPlace = (id) => (isCsat(id) ? -1 : LAST_ORDER.indexOf(subjectOf(id).replace('gs/', '')))
const orderOf = (id) => ORDER.get(id) ?? 1e6
const SUBJECT_WEIGHT = new Map()
for (const l of LEAVES) SUBJECT_WEIGHT.set(subjectOf(l.id), (SUBJECT_WEIGHT.get(subjectOf(l.id)) || 0) + WEIGHT.get(l.id))

// how big a topic is, guessed from the questions since 2011 unless the student has said so
const SIZE = { small: 0.67, normal: 1, big: 1.33 }
const GUESS = new Map(LEAVES.map((l) => { const n = l.q.filter(([, , y]) => y >= 2011).length; return [l.id, n <= 1 ? 'small' : n >= 8 ? 'big' : 'normal'] }))
export const sizeOf = (id, record) => record?.z || GUESS.get(id) || 'normal'
export const sizeMinutes = (mins, size, round = 0) => { const m = minutesFor(mins * SIZE[size], round); return round || m < 15 ? m : Math.round(m / 5) * 5 }
/** Minutes for a topic in a round: (id, round) → minutes */
export const quickMinutes = (a) => Math.min(15, Math.max(5, Math.round(a.mins / 15) * 5))
export const lookMinutes = (a) => Math.max(5, minutesFor(a.mins, 4)) // a last look: short notes and own mistakes, the same for every topic
const QUICK_SHARE = 0.2 // at most this much of the time goes to quick looks
export const timeOf = (a, computed) => (id, round, kind) => kind === 'q' ? quickMinutes(a) : kind === 'l' ? Math.min(lookMinutes(a), sizeMinutes(a.mins, sizeOf(id, computed.leaf.get(id)?.record), round)) : sizeMinutes(a.mins, sizeOf(id, computed.leaf.get(id)?.record), round)

const revisionsOf = (st) => Math.max(0, st.record.rev?.length || 0, st.stage - 2)
/** The round a topic needs next: 0 to read it, 1 for its first revision… */
const looked = (st) => Boolean(st.record.q) && st.stage === 1 // seen once, not read in full
export const roundOf = (a, id, st) => ((st.stage >= 1 && !looked(st)) || a.known.includes(subjectOf(id)) ? revisionsOf(st) + 1 : 0)
export const isDone = ([id, round, quick], computed) => {
  const st = computed.leaf.get(id)
  return !st || (round > 0 ? revisionsOf(st) >= round : st.stage >= 1 && (Boolean(quick) || !looked(st)))
}

// new topics in the order to read them: two GS subjects side by side, with CSAT spread evenly between them
function readingOrder(a, ids, computed) {
  const groups = new Map()
  for (const id of [...ids].sort((x, y) => orderOf(x) - orderOf(y))) {
    const s = subjectOf(id)
    if (!groups.has(s)) groups.set(s, [])
    groups.get(s).push(id)
  }
  const begun = new Set(LEAVES.filter((l) => computed.leaf.get(l.id).stage >= 1).map((l) => subjectOf(l.id)))
  const place = (s) => { const i = (a.first || []).indexOf(s); return i < 0 ? 99 : i }
  const line = (csat) => [...groups].filter(([s]) => isCsat(s) === csat)
    .sort(([x], [y]) => place(x) - place(y) || (csat ? BY_LEVEL[levelOf(a, x)] - BY_LEVEL[levelOf(a, y)] : 0) || begun.has(y) - begun.has(x) || (SUBJECT_WEIGHT.get(y) || 0) - (SUBJECT_WEIGHT.get(x) || 0)).map(([, list]) => list)
  const gs = line(false); const csat = line(true).flat()
  const share = csat.length / Math.max(1, ids.length); let fromCsat = 0
  const tracks = [gs.shift(), gs.shift()]
  const out = []
  let turn = 0
  const nextGs = () => {
    for (let i = 0; i < 2; i++) {
      const t = (turn + i) % 2
      if (!tracks[t]?.length) tracks[t] = gs.shift()
      if (tracks[t]?.length) { turn = t + 1; return tracks[t].shift() }
    }
    return null
  }
  while (out.length < ids.length) {
    const due = csat.length && fromCsat + 1 <= (out.length + 1) * share + 1e-9
    if (due) fromCsat++
    const id = (due ? csat.shift() : nextGs()) ?? csat.shift()
    if (!id) break
    out.push(id)
  }
  // missed topics first, then the student's own priorities, then the rest
  const late = new Set(a.late || [])
  const rank = (id) => (late.has(id) ? 0 : priorityOf(id, computed.leaf.get(id).record) === 'must' ? 1 : 2)
  return out.map((id, i) => [rank(id), i, id]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map((x) => x[2])
}

// one run from today to the day before Prelims with the topics given; goals: how many revisions each is to get
function run(a, computed, ids, quick, goals, now, todayItems) {
  const time = timeOf(a, computed)
  const state = new Map()
  for (const id of ids) {
    const st = computed.leaf.get(id)
    state.set(id, { id, n: 0, mins: [], round: roundOf(a, id, st), goal: goals.get(id), last: st.lastRev, weak: st.weak || st.record.conf <= 2, must: priorityOf(id, st.record) === 'must' })
  }
  const finalStart = LAST_WEEK > now ? LAST_WEEK : now
  for (const id of quick) state.set(id, { id, n: 0, mins: [], round: 0, goal: 0, quick: true, last: null, weak: false, must: false })
  // A topic that has had all its revisions long before Prelims gets one more at the end, if there is time (spare): it
  // never pushes anything else out.
  const costOf = (t, r) => (t.mins[r] ??= time(t.id, r)) // worked out once
  const lookOf = (t) => (t.look ??= time(t.id, Math.max(1, t.goal), 'l'))
  // the topics sure to be in the last week: as many as fit in it, the starred first, then the most asked of each paper
  let week = 0
  for (let d = finalStart; d < EXAM_DATE; d = addDays(d, 1)) week += d === now && todayItems ? 0 : plannedOn(a, d)
  let looks = 0
  for (const t of [...state.values()].filter((t) => !t.quick && isSure(a, t.id, t.must, t.weak)).sort((x, y) => y.must - x.must || placeOf(a, x.id) - placeOf(a, y.id))) {
    if (t.last >= LAST_WEEK) { t.sure = true; continue } // looked at already
    if (todayItems?.some(([id]) => id === t.id) && now >= LAST_WEEK) { t.sure = true; continue } // on today's list
    if (looks + lookOf(t) > week * 0.97) break
    looks += lookOf(t); t.sure = true
    if (t.round > t.goal && !(t.last >= LAST_WEEK)) t.goal = t.round // all revisions done already: one more look
  }
  for (const t of state.values()) if (t.last) t.n = daysBetween(now, t.last) // dates as numbers: they are compared very often
  let today = 0
  const closing = addDays(EXAM_DATE, -21)
  for (const t of state.values()) if (t.goal && !t.sure && t.round > t.goal && t.last && t.last < closing) { t.goal = t.round; t.spare = true }
  const unread = readingOrder(a, ids.filter((id) => state.get(id).round === 0), computed)
  const glances = readingOrder(a, quick, computed)
  let glancesLeft = glances.length
  const quickBy = readingEnd(now)
  let lookDays = 0 // full study days still to come for them
  for (let d = now; d <= quickBy; d = addDays(d, 1)) if (studyOn(a, d) && !isLight(a, d)) lookDays++
  let studyDays = lookDays
  // in the last five weeks of reading the most asked topics go first, so that a bad week never costs one of them
  const hurry = addDays(quickBy, -35)
  const highFirst = [...unread.filter((id) => state.get(id).must || HIGH.has(id)), ...unread.filter((id) => !(state.get(id).must || HIGH.has(id)))]
  const late = new Set(a.late || [])
  const end = addDays(EXAM_DATE, -1)
  // the last revision of every topic is kept for the end, as late as it still fits
  let lastStart = end
  for (let need = [...state.values()].reduce((n, t) => n + (t.goal && t.round <= t.goal ? (t.sure ? lookOf(t) : time(t.id, t.goal)) : 0), 0) * 1.08; lastStart > now; lastStart = addDays(lastStart, -1)) {
    need -= plannedOn(a, lastStart)
    if (need <= 0) break
  }
  const isLast = (t) => t.round === t.goal
  const lastOpen = (t, d) => (t.sure ? d >= finalStart : d >= lastStart)
  const extraUntil = addDays(lastStart, -10)
  // how many days a topic has waited beyond its gap; weak topics come back in half the time
  const waited = (t) => (t.last ? today - t.n - Math.round(GAP[Math.min(t.round, GAP.length - 1)] * (t.weak ? 0.5 : 1)) : 999)
  const endAt = daysBetween(now, end)
  const rested = (t) => !t.last || today - t.n >= 4 || (t.n !== today && endAt - today < 6)
  const days = []
  const cost = (t, d) => (t.quick ? time(t.id, 0, 'q') : t.round && d >= LAST_WEEK ? lookOf(t) : costOf(t, t.round))
  const take = (day, t) => { day.items.push(t.quick ? [t.id, 0, 'q'] : t.round && day.d >= LAST_WEEK ? [t.id, t.round, 'l'] : [t.id, t.round]); if (t.quick) glancesLeft--; t.round++; t.last = day.d; t.n = today }
  // a day that is still empty, or nearly: the topics waiting longest come round once more, for up to half the day
  const fill = (day, study) => {
    const has = day.items.reduce((n, x) => n + time(...x), 0)
    if (has > study / 3 || day.test || isEve(day.d)) return
    let left = study / 2 - has
    const wait = has ? 7 : 2
    const again = [...state.values()].filter((t) => t.round >= 1 && !t.quick && t.last && today - t.n >= wait && (!a.pin[t.id] || a.pin[t.id] <= day.d)).sort((x, y) => x.round - y.round || x.n - y.n)
    for (const t of again) {
      const c = cost(t, day.d)
      if (c > left && day.items.length) break
      left -= c; t.goal = Math.max(t.goal, t.round + 1); t.spare = true; take(day, t)
      if (left <= 0) break
    }
  }
  // minutes over or short, handed from day to day, so that topics longer than what is left of a day cost nothing
  let carry = a.day && (a.day.d === now || a.day.d === addDays(now, -1)) ? a.day.carry || 0 : 0
  for (let d = now; d <= end; d = addDays(d, 1)) {
    today = days.length
    if (days.length) days.at(-1).carry = carry
    const day = { d, items: [], light: isLight(a, d), test: isTest(a, d) }
    days.push(day)
    if (d === now && todayItems) { // today is already decided; it is counted on to be finished
      for (const item of todayItems) {
        day.items.push(item)
        const t = state.get(item[0])
        if (t && t.round === item[1] && Boolean(t.quick) === (item[2] === 'q')) { if (t.quick) glancesLeft--; t.round++; t.last = d; t.n = 0 }
      }
      continue
    }
    if (!studyOn(a, d)) continue
    if (!day.light) { lookDays--; studyDays-- }
    // a light day holds half the work and no new topic. If something was missed in the week, it is used for that.
    const catchUp = day.light && !day.test && d === now && [...unread, ...glances].some((id) => late.has(id) && state.get(id).round === 0)
    const study = catchUp ? studyOn(a, d) : plannedOn(a, d)
    let left = study + (day.light ? 0 : carry)
    const free = (t) => !a.pin[t.id] || a.pin[t.id] <= d
    for (const t of state.values()) if (a.pin[t.id] === d && t.round <= t.goal) { left -= cost(t, d); take(day, t) }
    // the last week: an even share every day, subject by subject
    if (d >= LAST_WEEK) {
      const due = [...state.values()].filter((t) => t.sure && t.round >= 1 && t.round <= t.goal && free(t) && !t.seenLast)
        .sort((x, y) => lastPlace(x.id) - lastPlace(y.id) || orderOf(x.id) - orderOf(y.id))
      let rest = 0
      for (let x = d; x < EXAM_DATE; x = addDays(x, 1)) rest += plannedOn(a, x)
      let share = due.reduce((n, t) => n + lookOf(t), 0) * 1.04 * (study / Math.max(1, rest))
      for (const t of due) {
        const c = lookOf(t)
        if (share <= 0 || (c > left + 2 && day.items.length)) break
        while (t.round < t.goal) t.goal-- // what was not reached before is let go
        share -= c; left -= c; t.seenLast = true; take(day, t)
      }
    }
    const readingLeft = unread.some((id) => state.get(id).round === 0)
    // quick looks: the same few every day, so that they are spread over the whole plan
    if (glancesLeft && (!day.test || d > quickBy)) {
      let n = day.light && !catchUp ? 2 : Math.ceil(glancesLeft / Math.max(1, Math.floor(lookDays * 0.9)))
      for (const id of glances) {
        if (n <= 0) break
        const t = state.get(id)
        if (t.round !== 0 || !free(t) || (catchUp && !late.has(id))) continue
        if (left < cost(t, d) && day.items.length) break
        left -= cost(t, d); take(day, t); n--
      }
    }
    // revisions whose gap is over: the longest waiting first, at most half the day while there is reading left
    const room = readingLeft && !(day.light && !catchUp) ? study / 2 : left
    let used = 0
    const due = [...state.values()].filter((t) => t.round >= 1 && t.round <= t.goal && free(t) && rested(t) && (isLast(t) ? lastOpen(t, d) && !(t.sure && d >= LAST_WEEK) : waited(t) >= 0))
      .sort((x, y) => Boolean(x.spare) - Boolean(y.spare) || isLast(x) - isLast(y) || waited(y) - waited(x))
    for (const t of due) {
      const c = cost(t, d)
      if (used ? used + c > room : c > left + 1) break
      used += c; left -= c; take(day, t)
    }
    if (readingLeft) {
      // a light day without enough to revise gets a topic or two as well: no day stays empty
      const lightRoom = day.light && !catchUp && !day.test
      if (day.light && !catchUp && (day.test || left < study / 2)) { fill(day, study); continue }
      // more than six only when the reading could not end in time otherwise
      const toRead = unread.reduce((n, id) => n + (state.get(id).round === 0), 0)
      const newADay = lightRoom ? 2 : Math.max(NEW_A_DAY, Math.ceil((toRead * 1.1) / Math.max(1, studyDays)))
      let fresh = 0
      for (const id of d >= hurry ? highFirst : unread) {
        const t = state.get(id)
        if (t.round !== 0 || !free(t) || (catchUp && !late.has(id))) continue
        const c = costOf(t, 0)
        if (fresh >= newADay) break
        if (left < c && day.items.length) break
        left -= c; take(day, t); fresh++
        if (left <= 0) break
      }
      if (!day.light) carry = Math.max(-study, Math.min(left, a.mins * SIZE.big))
      fill(day, study)
      continue
    }
    // everything read: the revisions still to come, before their gap is over, the lowest first
    const rest = [...state.values()].filter((t) => t.round >= 1 && t.round <= t.goal && free(t) && rested(t) && (!isLast(t) || (lastOpen(t, d) && !(t.sure && d >= LAST_WEEK))))
      .sort((x, y) => Boolean(x.spare) - Boolean(y.spare) || x.round - y.round || y.weak - x.weak || y.must - x.must || orderOf(x.id) - orderOf(y.id))
    // ahead of their gap only as fast as it takes to be ready for the last revision, so that the weeks are alike
    let ahead = 0
    for (const t of state.values()) if (t.round >= 1 && !t.spare) for (let r = t.round; r < t.goal; r++) ahead += costOf(t, r)
    let pace = d >= lastStart ? Infinity : (ahead * 1.3) / Math.max(1, daysBetween(d, lastStart))
    let did = 0
    for (const t of rest) {
      const c = cost(t, d)
      if (c > left || (pace <= 0 && !isLast(t))) break
      pace -= c
      left -= c; take(day, t); did++
    }
    // time to spare in the last week: another short look, never on the day before Prelims
    if (d >= LAST_WEEK && !isEve(d)) {
      const again = [...state.values()].filter((t) => t.round > t.goal && !t.quick && free(t) && today - t.n >= 3)
        .sort((x, y) => Boolean(y.sure) - Boolean(x.sure) || x.n - y.n || placeOf(a, x.id) - placeOf(a, y.id))
      for (const t of again) {
        const c = lookOf(t)
        if (c > left || day.items.length >= 30) break
        left -= c; t.goal++; t.spare = true; take(day, t)
      }
    }
    // time to spare in the days before the last week: the topics that are waiting for it come round, those it has last latest
    if (d > extraUntil && d < LAST_WEEK) {
      const near = d >= addDays(LAST_WEEK, -4)
      const again = [...state.values()].filter((t) => t.round >= 1 && t.round >= t.goal && !t.quick && (t.sure || t.round > t.goal) && free(t) && t.last && today - t.n >= 8 && (!near || lastPlace(t.id) >= 7))
        .sort((x, y) => y.weak - x.weak || x.n - y.n)
      for (const t of again) {
        const c = costOf(t, t.round)
        if (c > left) break
        left -= c; t.goal = t.round + 1; t.spare = true; take(day, t)
      }
    }
    // time left over before the last revision: topics not seen for a while come round once more, so no month is empty
    if (d <= extraUntil) {
      const again = [...state.values()].filter((t) => t.round >= 1 && isLast(t) && free(t) && t.last && today - t.n >= AGAIN)
        .sort((x, y) => y.weak - x.weak || x.n - y.n)
      let few = Math.ceil((ids.length / AGAIN) * 1.2) // an equal share of the topics every day
      for (const t of again) {
        const c = cost(t, d)
        if (c > left || few-- <= 0) break
        left -= c; t.goal++; t.spare = true; take(day, t)
      }
    }
    fill(day, study)
    carry = rest.length > did ? Math.max(-study, Math.min(left, a.mins)) : 0
  }
  const short = new Set([...state.values()].filter((t) => t.round <= t.goal && !t.spare).map((t) => t.id))
  return { days, short, unfinished: short.size }
}

// new reading has to end three weeks before Prelims, when there is that much time
const readingEnd = (now) => addDays(EXAM_DATE, daysBetween(now, EXAM_DATE) > 45 ? -21 : now < LAST_WEEK ? -8 : -1)
const minutesLeft = (a, now) => { let m = 0; for (let d = now; d < EXAM_DATE; d = addDays(d, 1)) m += plannedOn(a, d); return m }

/** The whole plan: which topics fit, how often each is revised, the days ahead and when each round begins and ends.
 *  When the hours are too few, the least asked topics get a quick look instead; with a.all every topic is read and the least
 *  asked ones are revised fewer times instead. */
export function makePlan(a, computed, now = computed.now, todayItems = null) {
  const have = minutesLeft(a, now)
  const time = timeOf(a, computed)
  const skipped = []
  const today = new Map((todayItems || []).map((x) => [x[0], x])) // what today already holds keeps its kind
  const topics = topicsNow(a).filter((l) => priorityOf(l.id, computed.leaf.get(l.id).record) !== 'skip' || (skipped.push(l.id), false))
    .map((l) => { const st = computed.leaf.get(l.id); const on = today.get(l.id); return { id: l.id, round: roundOf(a, l.id, st), must: priorityOf(l.id, st.record) === 'must', looked: looked(st), sure: isSure(a, l.id, priorityOf(l.id, st.record) === 'must', st.weak || st.record.conf <= 2), todayFull: Boolean(on && on[2] !== 'q'), todayQuick: on?.[2] === 'q' } })
  const costTo = (t, goal) => { let c = 0; for (let r = t.round; r <= goal; r++) c += time(t.id, r); return c }
  const need = topics.reduce((n, t) => n + costTo(t, mostFor(a, t)), 0)
  // the student's priorities come first, then what has been begun, then what is asked most
  const byAsked = (x, y) => placeOf(a, x.id) - placeOf(a, y.id) || orderOf(x.id) - orderOf(y.id)
  const begun = (t) => t.round > 0 || t.todayFull
  const last = (t) => !t.must && (t.looked || t.todayQuick) // seen already: read in full only when all the rest fits
  const ranked = [...topics].sort((x, y) => y.must - x.must || y.sure - x.sure || begun(y) - begun(x) || last(x) - last(y) || y.sure - x.sure || byAsked(x, y))
  const asked = [...topics].sort((x, y) => y.must - x.must || byAsked(x, y))
  const limit = readingEnd(now)
  const fits = (r) => !r.unfinished && !r.days.some((d) => d.d > limit && d.items.some(([, k, q]) => k === 0 && q !== 'q'))
  // share: how much of the syllabus gets all its revisions; as much again gets two, the rest one
  const goalsFor = (share) => new Map(asked.map((t, i) => [t.id, t.sure && mostFor(a, t) === 1 ? 2 : Math.min(mostFor(a, t), t.must || i < asked.length * share ? a.n : i < asked.length * share * 2 ? Math.min(2, a.n) : 1)]))
  let result = null; let ids = []; let goals = null; let quick = []
  const perLook = quickMinutes(a)
  // the share for quick looks is of the whole plan, with what is done already, so that it does not grow day by day
  const before = topics.reduce((n, t) => { if (t.looked) return n + perLook; let c = 0; for (let r = 0; r < t.round; r++) c += time(t.id, r); return n + c }, 0)
  const mostLooks = (share = QUICK_SHARE) => Math.max(0, Math.floor(((have + before) * share) / perLook) - topics.filter((t) => t.looked).length)
  const attempt = (share, part) => {
    goals = goalsFor(share)
    // as many topics in full as fit beside a quick look at each of the others
    const unseen = ranked.map((t) => !t.looked && t.round === 0)
    const sure = ranked.filter((t) => t.sure).length
    let most = 0; let full = 0
    // more time for quick looks only when every one of the most asked topics is read in full beside them
    for (const wide of [0.28, QUICK_SHARE]) {
      most = mostLooks(wide); full = 0
      let rest = unseen.filter(Boolean).length
      let sum = 0
      ranked.every((t, i) => {
        sum += costTo(t, goals.get(t.id)); if (unseen[i]) rest--
        if (sum > have * part) return false
        if (sum + Math.min(rest, most) * perLook <= have * part) full = i + 1
        return true
      })
      if (full >= sure) break
    }
    ids = ranked.slice(0, full).map((t) => t.id)
    quick = ranked.slice(full).filter((t) => !t.looked && t.round === 0).slice(0, Math.min(most, Math.floor((have * part - ranked.slice(0, full).reduce((n, t) => n + costTo(t, goals.get(t.id)), 0)) / perLook))).map((t) => t.id)
    result = run(a, computed, ids, quick, goals, now, todayItems)
    return fits(result)
  }
  let done = false
  // the last three weeks, with topics already read: all of them stay, and as many are revised as the hours allow
  if (daysBetween(now, EXAM_DATE) <= 24 && topics.some((t) => t.round > 0)) {
    goals = goalsFor(a.all ? 0.15 : 1)
    ids = ranked.filter((t) => t.round > 0).map((t) => t.id)
    quick = ranked.filter((t) => !t.looked && t.round === 0).slice(0, mostLooks()).map((t) => t.id)
    result = run(a, computed, ids, quick, goals, now, todayItems)
    quick = quick.filter((id) => !result.short.has(id))
    ids = ids.filter((id) => !result.short.has(id))
    done = true
  }
  if (!done && a.all) for (const share of [1, 0.5, 0.35, 0.25, 0.15]) { if (attempt(share, 1) && ids.length === topics.length) { done = true; break } }
  // how much of the time can be filled so that everything still fits: in big steps first, then back up in small ones
  if (!done) {
    const share = a.all ? 0.15 : 1
    let part = 0.98
    while (!(attempt(share, part) || !ids.length) && part > 0.38) part -= 0.08
    if (part < 0.98) { let up = part + 0.06; while (up > part + 0.01 && !attempt(share, up)) up -= 0.02; if (up <= part + 0.01) attempt(share, part) }
  }
  const seen = ranked.filter((t) => t.looked && !ids.includes(t.id)).map((t) => t.id)
  const kept = new Set([...ids, ...quick, ...seen])
  const out = ranked.filter((t) => !kept.has(t.id)).map((t) => t.id)
  const phases = []
  const top = Math.max(0, ...result.days.flatMap((x) => x.items.map(([, r]) => r)))
  for (let r = 0; r <= top; r++) {
    const on = result.days.flatMap((x) => x.items.filter(([, k, kind]) => k === r && !kind).map(() => x.d))
    // a later round begins once a tenth of it is under way: a few topics always come round early
    // a few topics that come round early or once more are not a round of their own
    if (on.length && r <= a.n && (r === 0 || on.length >= Math.max(2, ids.length / 20))) phases.push({ round: r, from: on[r > 1 ? Math.floor(on.length / 10) : 0], to: on[on.length - 1], topics: on.length })
  }
  const closing = result.days.filter((x) => inLastWeek(x.d) && x.items.some((y) => y[2] === 'l'))
  const times = Array.from({ length: Math.max(a.n, 2) + 1 }, (_, n) => ids.filter((id) => goals.get(id) === n).length)
  return { days: result.days, phases, kept: ids.length, quick: [...quick, ...seen], seen: seen.length, extra: result.days.reduce((n, x) => n + x.items.filter(([id, r]) => r > (goals.get(id) ?? a.n)).length, 0) > ids.length / 4, out, skipped, goals, times, last: closing.length ? { from: closing[0].d, to: closing.at(-1).d, topics: new Set(closing.flatMap((x) => x.items.filter((y) => y[2] === 'l').map(([id]) => id))).size } : null, needHours: Math.round(need / 60), haveHours: Math.round(have / 60) }
}

/** An ordinary study day while there is reading left: [topics to read, revisions, quick looks], on average. */
export function usualDay(a, plan) {
  const end = plan.phases.find((p) => p.round === 0)?.to
  const days = plan.days.filter((d) => end && d.d <= end && !d.light && hoursOn(a, d.d) > 0)
  const mean = (test) => days.reduce((n, d) => n + d.items.filter(test).length, 0) / Math.max(1, days.length)
  return [mean(([, r, q]) => !r && !q), mean(([, r]) => r > 0), mean((x) => x[2] === 'q')]
}

/** Hours of a plan that go to CSAT, and all its hours. */
export function csatHours(a, plan, computed) {
  const time = timeOf(a, computed); let csat = 0; let all = 0
  for (const d of plan.days) for (const x of d.items) { const m = time(...x); all += m; if (isCsat(x[0])) csat += m }
  return [Math.round(csat / 60), Math.round(all / 60)]
}

/** The day each topic comes back, from the plan itself. This is the only revision date shown while a plan runs. */
export function nextDates(plan) {
  const next = new Map()
  for (const d of plan.days) for (const [id, r] of d.items) if (r && !next.has(id)) next.set(id, d.d)
  return next
}
/** Has a topic waited much longer than its gap? The last revision is kept for the end, so it is never late. */
export const isLate = (a, goal, id, st, now) => {
  const r = roundOf(a, id, st)
  return st.stage >= 1 && !looked(st) && inPapers(a, id) && Boolean(st.lastRev) && r < goal && daysBetween(st.lastRev, now) > GAP[Math.min(r, GAP.length - 1)] + 10
}

/** Today's list. It is made once a day, so it does not shuffle while the student works through it. */
export function freshDay(a, computed, now = computed.now) {
  const first = makePlan(a, computed, now).days[0]
  return { d: now, items: first?.items || [], carry: Math.round(first?.carry || 0) }
}

/** A new day: today's list, and what was left from the last one. null when nothing has to change. */
export function rollOver(a, computed, now = computed.now) {
  if (!a?.on || a.day?.d === now) return null
  const missed = (a.day?.items || []).filter((item) => !isDone(item, computed))
  const pin = Object.fromEntries(Object.entries(a.pin || {}).filter(([, d]) => d >= now))
  const late = [...new Set([...(a.late || []), ...missed.map(([id]) => id)])].filter((id) => computed.leaf.get(id) && roundOf(a, id, computed.leaf.get(id)) === 0 && !(computed.leaf.get(id).record.q))
  const next = { ...a, pin, late }
  next.day = { ...freshDay(next, computed, now), missed: missed.map(([id]) => id), away: a.day ? daysBetween(a.day.d, now) : 0 }
  return next
}

/** After the settings change: what is done today stays, the rest is worked out again. */
export function remake(a, computed, now = computed.now, picked = []) {
  const time = timeOf(a, computed)
  const done = a.day?.d === now ? a.day.items.filter((item) => isDone(item, computed)) : []
  const next = { ...a, pin: {}, since: a.since || now } // the day the plan began
  const had = new Set(done.map(([id]) => id))
  const spent = done.reduce((n, [id, r]) => n + time(id, r), 0)
  let room = Math.max(0, plannedOn(next, now) - spent)
  const more = []
  const fresh = freshDay({ ...next, day: null }, computed, now)
  for (const item of fresh.items) {
    const c = time(...item)
    if (had.has(item[0]) || (spent && c > room)) continue
    room -= c; more.push(item)
  }
  // topics picked by hand for today, before there was a plan, stay in today's list
  const listed = new Set([...done, ...more].map(([id]) => id))
  const own = picked.filter((id) => !listed.has(id) && computed.leaf.has(id)).map((id) => [id, roundOf(next, id, computed.leaf.get(id))])
  next.day = { d: now, items: [...done, ...own, ...more], carry: fresh.carry }
  return next
}

/** A shorter day: revisions first, as they are quick and easily forgotten, up to `minutes`. */
export function shorter(a, computed, minutes = 45) {
  let sum = 0
  const keep = a.day.items.filter((item) => isDone(item, computed))
  for (const item of a.day.items.filter((x) => !keep.includes(x)).sort((x, y) => y[1] - x[1])) {
    const c = timeOf(a, computed)(...item)
    if (sum && sum + c > minutes) continue
    sum += c; keep.push(item)
  }
  return { ...a, day: { ...a.day, items: a.day.items.filter((x) => keep.includes(x)), missed: [] } }
}

// The topic to do questions on today: poor marks first, then something read but never tested, then finished
// subjects not yet tested. The one done longest ago goes first, so it changes every day.
export function pyqTopic(a, computed, now = computed.now) {
  const done = Object.entries(a.pq || {}).find(([id, d]) => d === now && NODES.has(id))
  if (done) return { id: done[0], done: true }
  const rank = (l) => {
    const st = computed.leaf.get(l.id)
    if (!l.q.length || !inPapers(a, l.id) || priorityOf(l.id, st.record) === 'skip') return 9
    if (st.weak) return 0
    if (st.stage >= 1 && !st.acc.total) return 1
    if (a.known.includes(subjectOf(l.id)) && !st.acc.total) return 2
    return st.stage >= 1 ? 3 : 9
  }
  // every second day goes to a part of CSAT they are weak in. Passages need practice more than reading, so
  // comprehension does not wait until its topics are read.
  const days = Math.abs(daysBetween(now, EXAM_DATE))
  const weak = a.papers === 'gs' ? [] : CSAT_PARTS.map(([part]) => part).filter((part) => csatLevel(a, part) === 'hard')
  const part = weak.length && days % 2 === 0 ? weak[(days / 2) % weak.length] : null
  const own = part && LEAVES.filter((l) => PART.get(subjectOf(l.id)) === part && l.q.length && priorityOf(l.id, computed.leaf.get(l.id).record) !== 'skip' && (part === 'read' || rank(l) < 9))
    .sort((x, y) => (a.pq?.[x.id] || '').localeCompare(a.pq?.[y.id] || '') || WEIGHT.get(y.id) - WEIGHT.get(x.id))[0]
  if (own) return { id: own.id, done: false }
  const best = LEAVES.map((l) => ({ l, r: rank(l) })).filter((x) => x.r < 9)
    .sort((x, y) => x.r - y.r || (a.pq?.[x.l.id] || '').localeCompare(a.pq?.[y.l.id] || '') || WEIGHT.get(y.l.id) - WEIGHT.get(x.l.id))[0]
  return best ? { id: best.l.id, done: false } : null
}
