// Keep banks separate: different exams can share a year and question number.
export function explanationFile(q) {
  if (q.exam === 'capf' && q.year >= 2011 && q.year <= 2026 && q.year !== 2025) return `/data/pyq/explanations-capf-${q.year}.json`
  if (q.exam === 'cisf' && q.year === 2026) return `/data/pyq/explanations-cisf-${q.year}.json`
  if (q.exam === 'geoscientist' && q.year >= 2020 && q.year <= 2026) return `/data/pyq/explanations-geoscientist-${q.year}.json`
  if (q.exam === 'cds' && q.year >= 2011 && q.year <= 2026) return `/data/pyq/explanations-cds-${q.year}.json`
  if (q.exam === 'nda' && q.year >= 2017 && q.year <= 2026) return `/data/pyq/explanations-nda-${q.year}.json`
  if (q.exam === 'cso' && [2017, 2018, 2024, 2025].includes(q.year)) return `/data/pyq/explanations-cso-${q.year}.json`
  if (q.exam === 'cbi' && q.year === 2023) return `/data/pyq/explanations-cbi-${q.year}.json`
  if ((!q.exam || q.exam === 'cse') && q.year >= 1991 && q.year <= 2026) {
    return `/data/pyq/explanations-${q.year}.json`
  }
  return null
}
