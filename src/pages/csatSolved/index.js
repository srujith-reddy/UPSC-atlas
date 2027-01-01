// CSAT maths and reasoning PYQs solved on a rough sheet, with a reason beside every line (all years, 2011 onwards).
// One file per year holds the questions that are not in a lesson, loaded when first needed:
//   { '2024-A-008': { see: 'what to notice first', paper: [ ['line', 'reason'], { a figure, why: 'reason' }, { ans: '(c) …' } ] } }
// Keys are question ids without 'csat-'; the kinds of figures are listed in ../Paper.jsx.
// A question solved in a lesson (inLesson.js) uses the lesson's own sheet. Checked by scripts/check_csat_solved.mjs.
import { loadLesson } from '../csatLessons/index.js'
import { IN_LESSON } from './inLesson.js'

export { SOLVED_YEARS } from './years.js'
const years = import.meta.glob('./20*.js', { import: 'default' })
// the Hindi sheets, written out more fully than the English: hi/<year>.js, { see, paper, tip? } by the same keys
const hindiYears = import.meta.glob('./hi/20*.js', { import: 'default' })
// the English sheets written out in full: en/<year>.js, { see, paper, tip? }. They come before the shorter ones
const fullYears = import.meta.glob('./en/20*.js', { import: 'default' })
const lessonOf = new Map(Object.entries(IN_LESSON).flatMap(([lesson, ids]) => ids.map((id) => [id, lesson])))

// -> { see, paper, why?, lesson? } or null when the question has no rough sheet
export async function loadSolution(q) {
  const key = q.id.replace('csat-', '')
  const lesson = lessonOf.get(key)
  const full = (await fullYears[`./en/${q.year}.js`]?.())?.[key]
  if (full && !lesson) return full
  if (lesson) {
    const l = await loadLesson(lesson)
    const k = l.ladder.findIndex((x) => x.id === q.id)
    if (full) return { ...full, lesson: { id: lesson, title: l.title, n: k + 1 } }
    const x = l.ladder[k]
    return { see: x.notice, paper: x.paper, why: l.detail?.why[q.id] || [], check: x.check, lesson: { id: lesson, title: l.title, n: k + 1 } }
  }
  return (await years[`./${q.year}.js`]?.())?.[key] || null
}

export const loadHindiSolution = async (q) => (await hindiYears[`./hi/${q.year}.js`]?.())?.[q.id.replace('csat-', '')] || null
