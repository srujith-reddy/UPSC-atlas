// CSAT lessons: one question type taught from zero, level by level, one file per type (loaded only when opened).
//   basics  Level 0  the basics, assuming nothing: [{ h, text[], table?, check?{q, a} }]
//   spot    Level 1  which clue points to which tool: { routine[], cues[[clue, tool name, tool id]] }
//   tools   Level 2  each tool step by step: [{ id, name, when, steps[], eg }]
//   ladder  Level 3  real PYQs easy to hard, solved from the first thought: [{ id, level, tool, notice, steps[], check }]
//   traps   Level 4  [[trap, fix]], plus speed (a sentence on timing)
// detail/<id>.js adds fuller explanations, joined on by loadLesson:
//   tools   { tool id: { why, steps[] (one per step), words[], more: { q, paper }, slip, try: { q, a, paper } } }
//   why     { question id: [] }
//   basics  { '0p' or '0c': [] } reasons for the sheet (p) or the check-yourself sheet (c) of a Level 0 idea, by its number
// words and why hold one reason per line of the sheet they explain, in order: a sentence, or a list of sentences and
// [part of the working, sentence]. In more and try the reason sits in the paper: [line, reason], or `why` on a figure.
// Question text, options and keys come from public/data/pyq/csat.json; every ladder answer is checked against the key
// by scripts/check_csat_lessons.mjs.

// id -> number of solved PYQs (shown on the CSAT guide cards without loading the lesson)
export const LESSONS = {
  divisibility: 10,
  digits: 10,
  'number-system': 10,
  'unit-digits': 8,
  counting: 12,
  equations: 12,
  percentages: 12,
  'ratio-average': 12,
  speed: 11,
  work: 10,
  geometry: 12,
  data: 10,
  'data-sufficiency': 10,
  statements: 10,
  puzzles: 11,
  coding: 10,
  series: 10,
  'relations-directions': 11,
  'clocks-calendars': 10,
  'non-verbal': 9,
  inference: 12,
  assumption: 11,
  'main-idea': 12,
  implication: 12,
}

const files = import.meta.glob('./*.js', { import: 'default' })
const details = import.meta.glob('./detail/*.js', { import: 'default' })
export async function loadLesson(id) {
  if (!LESSONS[id] || !files[`./${id}.js`]) return null
  const [lesson, detail] = await Promise.all([files[`./${id}.js`](), details[`./detail/${id}.js`]?.()])
  return { ...lesson, detail }
}
