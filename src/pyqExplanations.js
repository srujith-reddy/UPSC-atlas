// Keep banks separate: different exams can share a year and question number.
export function explanationFile(q) {
  if (q.exam === 'capf' && [2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2026].includes(q.year)) return `/data/pyq/explanations-capf-${q.year}.json`
  if (q.exam === 'cisf' && q.year === 2026) return `/data/pyq/explanations-cisf-${q.year}.json`
  if (q.exam === 'geoscientist' && q.year >= 2020 && q.year <= 2026) return `/data/pyq/explanations-geoscientist-${q.year}.json`
  if (q.exam === 'cds' && q.year >= 2011 && q.year <= 2026) return `/data/pyq/explanations-cds-${q.year}.json`
  if ((!q.exam || q.exam === 'cse') && q.year >= 1991 && q.year <= 2026) {
    return `/data/pyq/explanations-${q.year}.json`
  }
  return null
}
