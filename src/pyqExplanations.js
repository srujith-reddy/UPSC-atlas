// Keep banks separate: different exams can share a year and question number.
export function explanationFile(q) {
  if (q.exam === 'capf' && q.year === 2026) return '/data/pyq/explanations-capf-2026.json'
  if (q.exam === 'cds' && q.year >= 2011 && q.year <= 2026) return `/data/pyq/explanations-cds-${q.year}.json`
  if ((!q.exam || q.exam === 'cse') && q.year >= 1991 && q.year <= 2026) {
    return `/data/pyq/explanations-${q.year}.json`
  }
  return null
}
