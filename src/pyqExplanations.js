// Keep banks separate: different exams can share a year and question number.
const UPPSC_PCS_YEARS = [1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025]
const UPPSC_PCS_MAINS_YEARS = [1991, 1993, 1994, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017]
const UP_RO_ARO_YEARS = [2006, 2010, 2013, 2014, 2016, 2017, 2018, 2021, 2023]
const UP_LOWER_SUBORDINATE_YEARS = [1997, 1998, 1999, 2002, 2003, 2004, 2007, 2008, 2009, 2010, 2013, 2015, 2016]

export function explanationFile(q) {
  if (q.exam === 'capf' && q.year >= 2011 && q.year <= 2026 && q.year !== 2025) return `/data/pyq/explanations-capf-${q.year}.json`
  if (q.exam === 'cisf' && q.year === 2026) return `/data/pyq/explanations-cisf-${q.year}.json`
  if (q.exam === 'geoscientist' && q.year >= 2020 && q.year <= 2026) return `/data/pyq/explanations-geoscientist-${q.year}.json`
  if (q.exam === 'cds' && q.year >= 2011 && q.year <= 2026) return `/data/pyq/explanations-cds-${q.year}.json`
  if (q.exam === 'nda' && q.year >= 2017 && q.year <= 2026) return `/data/pyq/explanations-nda-${q.year}.json`
  if (q.exam === 'cso' && [2017, 2018, 2024, 2025].includes(q.year)) return `/data/pyq/explanations-cso-${q.year}.json`
  if (q.exam === 'cbi' && q.year === 2023) return `/data/pyq/explanations-cbi-${q.year}.json`
  if (q.exam === 'uppsc-pcs' && UPPSC_PCS_YEARS.includes(q.year)) return `/data/pyq/explanations-uppsc-pcs-${q.year}.json`
  if (q.exam === 'uppsc-pcs-mains' && UPPSC_PCS_MAINS_YEARS.includes(q.year)) return `/data/pyq/explanations-uppsc-pcs-mains-${q.year}.json`
  if (q.exam === 'up-ro-aro' && UP_RO_ARO_YEARS.includes(q.year)) return `/data/pyq/explanations-up-ro-aro-${q.year}.json`
  if (q.exam === 'up-lower-subordinate' && UP_LOWER_SUBORDINATE_YEARS.includes(q.year)) return `/data/pyq/explanations-up-lower-subordinate-${q.year}.json`
  if ((!q.exam || q.exam === 'cse') && q.year >= 1990 && q.year <= 2026) {
    return `/data/pyq/explanations-${q.year}.json`
  }
  return null
}

// Hindi solutions of the Civil Services GS paper, by year; a question without one shows its English solution
const HINDI_YEARS = [1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]
export function hindiExplanationFile(q) {
  if (q.id.startsWith('csat-')) return `/data/pyq/explanations-csat-${q.year}-hindi.json` // reading and decision questions; the rest have rough sheets
  return (!q.exam || q.exam === 'cse') && HINDI_YEARS.includes(q.year) ? `/data/pyq/explanations-${q.year}-hindi.json` : null
}
