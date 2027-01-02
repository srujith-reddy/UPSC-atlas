// A lesson left part of the way must come back with the same questions in the same order, so the mixing can be given a seed.
let random = Math.random
const seeded = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const shuffle = (values) => { const a = [...values]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

// What a lesson asks, in order: three places at a time are shown, then asked with the names hidden; all of them are put in
// order, named and found with the names hidden; then what is special about each, and clues. A wrong answer comes back.
const GROUPS = { recall: 'Remember', learn: 'Learn', order: 'Arrange', name: 'Names hidden', facts: 'Facts', group: 'Members' }
export const groupName = (g) => GROUPS[g]

const pickOthers = (p, pool, n = 3) => shuffle(pool.filter((o) => o !== p)).slice(0, n)
const naming = (p, pool, g) => ({ kind: 'name', g, p, options: shuffle([p, ...pickOthers(p, pool)]) })
// places that stand very close together are named, not tapped
const finding = (p, g, seen) => (p.tight && p.lesson.places.length > 2 ? naming(p, seen?.length > 2 ? seen : p.lesson.places, g) : { kind: 'find', g, p, seen })
const clue = (p) => ({ kind: 'clue', g: 'facts', p, text: p.lesson.built ? p.clue : p.facts[random() < 0.5 ? 0 : 1], options: shuffle([p, ...pickOthers(p, p.lesson.places)]) })
// no two questions in a row about the same place
const mixed = (places, last) => { const a = shuffle(places); if (a[0] === last && a.length > 1) a.push(a.shift()); return a }

const YES = { key: 'yes', label: 'Yes' }, NO = { key: 'no', label: 'No' }
const member = (p, yes) => ({ kind: 'member', g: 'facts', p, right: yes ? YES : NO, options: [YES, NO] })
const hasClue = (p) => !p.lesson.built || p.clue

// a grouping of countries: all members are shown, a small group is found again on the map, then who belongs and who does not
function groupSteps(l) {
  const [w, s, e, n] = l.view
  const beside = l.others.filter((p) => p.dot[0] > w && p.dot[0] < e && p.dot[1] > s && p.dot[1] < n).slice(0, 5)
  const few = l.places.length <= 12
  return [
    { kind: 'group', g: 'group', seen: l.places },
    ...(few ? [{ kind: 'members', g: 'name', seen: [...l.places, ...beside] }] : []),
    ...shuffle([...shuffle(l.places).slice(0, 5).map((p) => member(p, true)), ...shuffle(l.others.slice(0, 8)).slice(0, 5).map((p) => member(p, false))]),
  ]
}

export function lessonSteps(lesson, before) {
  if (lesson.kind === 'group') return groupSteps(lesson)
  const all = lesson.places
  const steps = before ? shuffle(before.places).slice(0, 3).map((p, i) => (i % 2 ? finding(p, 'recall', before.places) : naming(p, before.places, 'recall'))) : []
  const size = all.length === 4 ? 2 : 3
  for (let i = 0; i < all.length; i += size) {
    const part = all.slice(i, i + size), seen = all.slice(0, i + size)
    part.forEach((p) => steps.push({ kind: 'show', g: 'learn', p, seen: all.slice(0, all.indexOf(p) + 1) }))
    if (i + size < all.length || seen.length === all.length) for (const p of mixed(part, part.at(-1))) steps.push(finding(p, 'learn', seen))
  }
  const row = all.filter((p) => !p.skip)
  if (row.length > 2) steps.push({ kind: 'order', g: 'order', row, chips: shuffle(row) })
  for (const p of mixed(all)) steps.push(naming(p, all, 'name'))
  for (const p of all) if (p.facts.length) steps.push({ kind: 'fact', g: 'facts', p, seen: all })
  for (const p of mixed(all.filter(hasClue), all.at(-1))) steps.push(clue(p))
  return steps
}

/** The test of a whole module: twelve places from all of its lessons, names hidden. */
export function testSteps(module) {
  if (module.lessons[0].kind === 'group') return shuffle(module.lessons).slice(0, 12).map((l, i) => member(shuffle(i % 2 ? l.places : l.others.slice(0, 8))[0], !!(i % 2)))
  const main = module.lessons.filter((l) => !l.more)
  const perLesson = (main.length ? shuffle(main) : module.lessons).map((l) => shuffle(l.places))
  const picks = []
  const most = Math.max(...perLesson.map((a) => a.length))
  for (let i = 0; i < most; i++) for (const l of perLesson) if (l[i] && picks.length < 12) picks.push(l[i])
  return shuffle(picks).map((p, i) => [naming(p, p.lesson.places, 'name'), { ...finding(p, 'name') }, hasClue(p) ? { ...clue(p), g: 'name' } : naming(p, p.lesson.places, 'name')][i % 3])
}

/** A wrong answer: the same question once more, after the others of its part, at most twice. */
export function again(steps, i) {
  const s = steps[i]
  if ((s.tries || 0) >= 2) return steps
  let end = i + 1
  while (end < steps.length && steps[end].g === s.g && steps[end].kind === s.kind) end++
  return [...steps.slice(0, end), { ...s, tries: (s.tries || 0) + 1, options: s.options && shuffle(s.options) }, ...steps.slice(end)]
}
export const isQuestion = (s) => !['show', 'fact', 'group'].includes(s.kind)

/** The steps of a lesson, always the same for the same seed. */
export function seededSteps(lesson, before, seed) {
  random = seeded(seed)
  try { return lessonSteps(lesson, before) } finally { random = Math.random }
}
