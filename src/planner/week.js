import { CUSTOM, NODES, LEAVES, EXAM_DATE, addDays, daysBetween } from './engine.js'

// The plan that makes itself. From the student's hours, and how many times they want to revise everything, it works
// backwards from Prelims: one reading, the first revision a few days after it, then whole rounds of revision, each
// shorter than the one before. Nothing ahead is stored: every day is worked out again from what has really been
// finished, so a missed day, a change of hours or a change in the number of revisions moves everything by itself.
// A topic that is asked more is taken as bigger, and the student can change that (record z). One day a week is light.
// Only the settings, today's list and the topics moved by hand are kept (planner settings → auto).
//
// auto: { on, hw, he: hours on weekdays and at weekends, mins: minutes to read one topic, n: revisions wanted,
//         cs: 'easy' | 'normal' | 'hard', how CSAT is for them: fewer or more of its topics in full,
//         light: weekday of the light day (0 Sunday, -1 none), all: read every topic,
//         known: [subjects already finished], first: [subjects to read first], day: { d, items: [[topic, round]] }, pin: { topic: date }, pq: { topic: date },
//         late: [topics missed on their day: they go first] }
// round 0 is the reading, 1 the first revision, and so on. An item can have a third part, 'q': a quick look, a few minutes
// once, for the topics that do not fit in full, so that none stays untouched.

export const DEFAULTS = { on: false, hw: 4, he: 6, mins: 45, n: 3, cs: 'normal', light: 0, all: false, known: [], first: ['gs/polity', 'gs/geography'], day: null, pin: {}, pq: {} }
export const PYQ_SHARE = 0.2 // of every day is kept for questions
const SHRINK = [1, 0.5, 0.33, 0.22, 0.15, 0.1]
export const minutesFor = (mins, round) => Math.max(3, Math.round(mins * SHRINK[Math.min(round, SHRINK.length - 1)]))
const GAP = [0, 5, 25, 45, 45, 45] // days to wait before each revision; the last one is kept for the end

export const hoursOn = (a, d) => ([0, 6].includes(new Date(`${d}T00:00:00`).getDay()) ? a.he : a.hw)
const studyOn = (a, d) => hoursOn(a, d) * 60 * (1 - PYQ_SHARE)
export const isLight = (a, d) => new Date(`${d}T00:00:00`).getDay() === (a.light ?? 0) && hoursOn(a, d) > 0
const plannedOn = (a, d) => studyOn(a, d) * (isLight(a, d) ? 0.5 : 1)
export const pyqMinutes = (a, d) => Math.round((hoursOn(a, d) * 60 * PYQ_SHARE) / 5) * 5
// a topic the student added belongs to the subject they chose, or to none ('my')
export const subjectOf = (id) => (id.startsWith('my/') ? NODES.get(id)?.parent || 'my' : id.split('/').slice(0, 2).join('/'))
const isCsat = (id) => subjectOf(id).startsWith('csat/')
const topicsNow = () => [...LEAVES, ...CUSTOM]
/** The student's own priority: 'must' (goes first and always fits before the rest), 'normal' or 'skip' (left out).
 *  Kept on the topic's record as `p`. A topic they added themselves is a must until they say otherwise. */
export const priorityOf = (id, record) => record?.p || (id.startsWith('my/') ? 'must' : 'normal')

// how much a topic has been asked: its questions from 2011 to now, older papers do not count
const WEIGHT = new Map(LEAVES.map((l) => [l.id, l.q.filter(([, , y]) => y >= 2011).length]))
const ORDER = new Map(LEAVES.map((l, i) => [l.id, i]))
// its place among the topics of its own paper, 0 the most asked and 1 the least. CSAT has many questions in few topics,
// so counting the two papers together would fill a short plan with CSAT, which only has to be passed.
const PLACE = new Map()
for (const csat of [false, true]) LEAVES.filter((l) => isCsat(l.id) === csat).sort((x, y) => WEIGHT.get(y.id) - WEIGHT.get(x.id)).forEach((l, i, all) => PLACE.set(l.id, i / all.length))
const CSAT_PLACE = { easy: 3, normal: 1, hard: 0.55 } // CSAT topics move down or up the order
const placeOf = (a, id) => (PLACE.get(id) ?? 0.3) * (isCsat(id) ? CSAT_PLACE[a.cs] || 1 : 1) // 0.3: a topic of the student's own
// for someone good at CSAT one revision of a topic is enough, unless they have starred it
const mostFor = (a, t) => (a.cs === 'easy' && isCsat(t.id) && !t.must ? 1 : a.n)
/** Is every topic revised the same number of times? */
export const sameForAll = (a) => !a.all && (a.cs !== 'easy' || a.n === 1)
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
const QUICK_SHARE = 0.2 // at most this much of the time goes to quick looks
export const timeOf = (a, computed) => (id, round, quick) => quick ? quickMinutes(a) : sizeMinutes(a.mins, sizeOf(id, computed.leaf.get(id)?.record), round)

const revisionsOf = (st) => Math.max(0, st.record.rev?.length || 0, st.stage - 2)
/** The round a topic needs next: 0 to read it, 1 for its first revision… */
const looked = (st) => Boolean(st.record.q) && st.stage === 1 // seen once, not read in full
export const roundOf = (a, id, st) => ((st.stage >= 1 && !looked(st)) || a.known.includes(subjectOf(id)) ? revisionsOf(st) + 1 : 0)
export const isDone = ([id, round, quick], computed) => {
  const st = computed.leaf.get(id)
  return !st || (round ? revisionsOf(st) >= round : st.stage >= 1 && (Boolean(quick) || !looked(st)))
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
    .sort(([x], [y]) => place(x) - place(y) || begun.has(y) - begun.has(x) || (SUBJECT_WEIGHT.get(y) || 0) - (SUBJECT_WEIGHT.get(x) || 0)).map(([, list]) => list)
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
    state.set(id, { id, round: roundOf(a, id, st), goal: goals.get(id), last: st.lastRev, weak: st.weak || st.record.conf <= 2, must: priorityOf(id, st.record) === 'must' })
  }
  for (const id of quick) state.set(id, { id, round: 0, goal: 0, quick: true, last: null, weak: false, must: false })
  const unread = readingOrder(a, ids.filter((id) => state.get(id).round === 0), computed)
  const glances = readingOrder(a, quick, computed)
  let glancesLeft = glances.length
  const quickBy = readingEnd(now)
  let lookDays = 0 // full study days still to come for them
  for (let d = now; d <= quickBy; d = addDays(d, 1)) if (studyOn(a, d) && !isLight(a, d)) lookDays++
  const late = new Set(a.late || [])
  const end = addDays(EXAM_DATE, -1)
  // the last revision of every topic is kept for the end, as late as it still fits
  let lastStart = end
  for (let need = [...state.values()].reduce((n, t) => n + (t.goal && t.round <= t.goal ? time(t.id, t.goal) : 0), 0) * 1.08; lastStart > now; lastStart = addDays(lastStart, -1)) {
    need -= plannedOn(a, lastStart)
    if (need <= 0) break
  }
  const isLast = (t) => t.round === t.goal
  // how many days a topic has waited beyond its gap; weak topics come back in half the time
  const waited = (t, d) => (t.last ? daysBetween(t.last, d) - Math.round(GAP[Math.min(t.round, GAP.length - 1)] * (t.weak ? 0.5 : 1)) : 999)
  const rested = (t, d) => !t.last || daysBetween(t.last, d) >= 4 || (t.last !== d && daysBetween(d, end) < 6)
  const days = []
  const cost = (t) => time(t.id, t.round, t.quick)
  const take = (day, t) => { day.items.push(t.quick ? [t.id, 0, 'q'] : [t.id, t.round]); if (t.quick) glancesLeft--; t.round++; t.last = day.d }
  // minutes over or short, handed from day to day, so that topics longer than what is left of a day cost nothing
  let carry = a.day && (a.day.d === now || a.day.d === addDays(now, -1)) ? a.day.carry || 0 : 0
  for (let d = now; d <= end; d = addDays(d, 1)) {
    if (days.length) days.at(-1).carry = carry
    const day = { d, items: [], light: isLight(a, d) }
    days.push(day)
    if (d === now && todayItems) { // today is already decided; it is counted on to be finished
      for (const item of todayItems) {
        day.items.push(item)
        const t = state.get(item[0])
        if (t && t.round === item[1] && Boolean(t.quick) === Boolean(item[2])) { if (t.quick) glancesLeft--; t.round++; t.last = d }
      }
      continue
    }
    if (!studyOn(a, d)) continue
    if (!day.light) lookDays--
    // a light day holds half the work and no new topic. If something was missed in the week, it is used for that.
    const catchUp = day.light && d === now && [...unread, ...glances].some((id) => late.has(id) && state.get(id).round === 0)
    const study = catchUp ? studyOn(a, d) : plannedOn(a, d)
    let left = study + (day.light ? 0 : carry)
    const free = (t) => !a.pin[t.id] || a.pin[t.id] <= d
    for (const t of state.values()) if (a.pin[t.id] === d && t.round <= t.goal) { left -= cost(t); take(day, t) }
    const readingLeft = unread.some((id) => state.get(id).round === 0)
    // quick looks: the same few every day, so that they are spread over the whole plan
    if (glancesLeft && (!day.light || catchUp || d > quickBy)) {
      let n = Math.ceil(glancesLeft / Math.max(1, Math.floor(lookDays * 0.9)))
      for (const id of glances) {
        if (n <= 0) break
        const t = state.get(id)
        if (t.round !== 0 || !free(t) || (catchUp && !late.has(id))) continue
        if (left < cost(t) && day.items.length) break
        left -= cost(t); take(day, t); n--
      }
    }
    // revisions whose gap is over: the longest waiting first, at most half the day while there is reading left
    const room = readingLeft && !(day.light && !catchUp) ? study / 2 : left
    let used = 0
    const due = [...state.values()].filter((t) => t.round >= 1 && t.round <= t.goal && free(t) && rested(t, d) && (isLast(t) ? d >= lastStart : waited(t, d) >= 0))
      .sort((x, y) => isLast(x) - isLast(y) || waited(y, d) - waited(x, d))
    for (const t of due) {
      const c = time(t.id, t.round)
      if (used ? used + c > room : c > left + 1) break
      used += c; left -= c; take(day, t)
    }
    if (readingLeft) {
      if (day.light && !catchUp) continue
      for (const id of unread) {
        const t = state.get(id)
        if (t.round !== 0 || !free(t) || (catchUp && !late.has(id))) continue
        const c = time(id, 0)
        if (left < c && day.items.length) break
        left -= c; take(day, t)
        if (left <= 0) break
      }
      if (!day.light) carry = Math.max(-study, Math.min(left, a.mins * SIZE.big))
      continue
    }
    // everything read: the revisions still to come, before their gap is over, the lowest first
    const rest = [...state.values()].filter((t) => t.round >= 1 && t.round <= t.goal && free(t) && rested(t, d) && (!isLast(t) || d >= lastStart))
      .sort((x, y) => x.round - y.round || y.weak - x.weak || y.must - x.must || orderOf(x.id) - orderOf(y.id))
    let did = 0
    for (const t of rest) {
      const c = time(t.id, t.round)
      if (c > left) break
      left -= c; take(day, t); did++
    }
    carry = rest.length > did ? Math.max(-study, Math.min(left, a.mins)) : 0
  }
  const short = new Set([...state.values()].filter((t) => t.round <= t.goal).map((t) => t.id))
  return { days, short, unfinished: short.size }
}

// new reading has to end three weeks before Prelims, when there is that much time
const readingEnd = (now) => addDays(EXAM_DATE, daysBetween(now, EXAM_DATE) > 45 ? -21 : -1)
const minutesLeft = (a, now) => { let m = 0; for (let d = now; d < EXAM_DATE; d = addDays(d, 1)) m += plannedOn(a, d); return m }

/** The whole plan: which topics fit, how often each is revised, the days ahead and when each round begins and ends.
 *  When the hours are too few, the least asked topics get a quick look instead; with a.all every topic is read and the least
 *  asked ones are revised fewer times instead. */
export function makePlan(a, computed, now = computed.now, todayItems = null) {
  const have = minutesLeft(a, now)
  const time = timeOf(a, computed)
  const skipped = []
  const today = new Map((todayItems || []).map((x) => [x[0], x])) // what today already holds keeps its kind
  const topics = topicsNow().filter((l) => priorityOf(l.id, computed.leaf.get(l.id).record) !== 'skip' || (skipped.push(l.id), false))
    .map((l) => { const st = computed.leaf.get(l.id); const on = today.get(l.id); return { id: l.id, round: roundOf(a, l.id, st), must: priorityOf(l.id, st.record) === 'must', looked: looked(st), todayFull: Boolean(on && !on[2]), todayQuick: Boolean(on?.[2]) } })
  const costTo = (t, goal) => { let c = 0; for (let r = t.round; r <= goal; r++) c += time(t.id, r); return c }
  const need = topics.reduce((n, t) => n + costTo(t, mostFor(a, t)), 0)
  // the student's priorities come first, then what has been begun, then what is asked most
  const byAsked = (x, y) => placeOf(a, x.id) - placeOf(a, y.id) || orderOf(x.id) - orderOf(y.id)
  const begun = (t) => t.round > 0 || t.todayFull
  const last = (t) => !t.must && (t.looked || t.todayQuick) // seen already: read in full only when all the rest fits
  const ranked = [...topics].sort((x, y) => y.must - x.must || begun(y) - begun(x) || last(x) - last(y) || byAsked(x, y))
  const asked = [...topics].sort((x, y) => y.must - x.must || byAsked(x, y))
  const limit = readingEnd(now)
  const fits = (r) => !r.unfinished && !r.days.some((d) => d.d > limit && d.items.some(([, k, q]) => k === 0 && !q))
  // share: how much of the syllabus gets all its revisions; as much again gets two, the rest one
  const goalsFor = (share) => new Map(asked.map((t, i) => [t.id, Math.min(mostFor(a, t), t.must || i < asked.length * share ? a.n : i < asked.length * share * 2 ? Math.min(2, a.n) : 1)]))
  let result = null; let ids = []; let goals = null; let quick = []
  const perLook = quickMinutes(a)
  const attempt = (share, part) => {
    goals = goalsFor(share)
    // as many topics in full as fit beside a quick look at each of the others
    const unseen = ranked.map((t) => !t.looked && t.round === 0)
    let rest = unseen.filter(Boolean).length
    let sum = 0; let full = 0
    const most = Math.floor((have * QUICK_SHARE) / perLook)
    ranked.every((t, i) => {
      sum += costTo(t, goals.get(t.id)); if (unseen[i]) rest--
      if (sum > have * part) return false
      if (sum + Math.min(rest, most) * perLook <= have * part) full = i + 1
      return true
    })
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
    quick = ranked.filter((t) => !t.looked && t.round === 0).slice(0, Math.floor((have * QUICK_SHARE) / perLook)).map((t) => t.id)
    result = run(a, computed, ids, quick, goals, now, todayItems)
    quick = quick.filter((id) => !result.short.has(id))
    ids = ids.filter((id) => !result.short.has(id))
    done = true
  }
  if (!done && a.all) for (const share of [1, 0.5, 0.35, 0.25, 0.15]) { if (attempt(share, 1) && ids.length === topics.length) { done = true; break } }
  for (let part = 0.98; !done && part > 0.3; part -= 0.02) done = attempt(a.all ? 0.15 : 1, part) || !ids.length
  const seen = ranked.filter((t) => t.looked && !ids.includes(t.id)).map((t) => t.id)
  const kept = new Set([...ids, ...quick, ...seen])
  const out = ranked.filter((t) => !kept.has(t.id)).map((t) => t.id)
  const phases = []
  for (let r = 0; r <= a.n; r++) {
    const on = result.days.flatMap((x) => x.items.filter(([, k, q]) => k === r && !q).map(() => x.d))
    // a later round begins once a tenth of it is under way: a few topics always come round early
    if (on.length) phases.push({ round: r, from: on[r > 1 ? Math.floor(on.length / 10) : 0], to: on[on.length - 1], topics: on.length })
  }
  const times = Array.from({ length: a.n + 1 }, (_, n) => ids.filter((id) => goals.get(id) === n).length)
  return { days: result.days, phases, kept: ids.length, quick: [...quick, ...seen], seen: seen.length, out, skipped, goals, times, needHours: Math.round(need / 60), haveHours: Math.round(have / 60) }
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
  return st.stage >= 1 && Boolean(st.lastRev) && r < goal && daysBetween(st.lastRev, now) > GAP[Math.min(r, GAP.length - 1)] + 10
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
    if (!l.q.length || priorityOf(l.id, st.record) === 'skip') return 9
    if (st.weak) return 0
    if (st.stage >= 1 && !st.acc.total) return 1
    if (a.known.includes(subjectOf(l.id)) && !st.acc.total) return 2
    return st.stage >= 1 ? 3 : 9
  }
  const best = LEAVES.map((l) => ({ l, r: rank(l) })).filter((x) => x.r < 9)
    .sort((x, y) => x.r - y.r || (a.pq?.[x.l.id] || '').localeCompare(a.pq?.[y.l.id] || '') || WEIGHT.get(y.l.id) - WEIGHT.get(x.l.id))[0]
  return best ? { id: best.l.id, done: false } : null
}
