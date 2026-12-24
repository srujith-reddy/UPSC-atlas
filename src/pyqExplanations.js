// Keep banks separate: different exams can share a year and question number.
export function explanationFile(q) {
  if (q.exam === 'cds' && [2024, 2025, 2026].includes(q.year)) return `/data/pyq/explanations-cds-${q.year}.json`
  if ((!q.exam || q.exam === 'cse') && q.year >= 1991 && q.year <= 2026) {
    return `/data/pyq/explanations-${q.year}.json`
  }
  return null
}
