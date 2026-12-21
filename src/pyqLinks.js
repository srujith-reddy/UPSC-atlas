// Addresses and titles for single questions (/prelims/pyq/2024/q49, /prelims/pyq/csat/2024/q49)
// and year papers (/prelims/pyq/2024, /prelims/pyq/csat/2024).
// Shared by the app and by scripts/seo.mjs, which writes a real HTML page for each one, so the two always agree.

export const GS_PAGE_YEARS = [2011, 2026]
export const PAPER_NAME = { gs: 'GS Paper I', csat: 'CSAT (GS Paper II)' }

const base = (paper) => (paper === 'csat' ? '/prelims/pyq/csat' : '/prelims/pyq')
const inRange = (y) => Number(y) >= GS_PAGE_YEARS[0] && Number(y) <= GS_PAGE_YEARS[1]

// the question's own page for a GS id like '2024-A-049' or a CSAT id like 'csat-2024-A-049'; null for anything else
export function questionPath(id) {
  const m = /^(csat-)?(\d{4})-A-(\d{3})$/.exec(id || '')
  if (!m || !inRange(m[2])) return null
  return `${base(m[1] ? 'csat' : 'gs')}/${m[2]}/q${Number(m[3])}`
}

export const yearPath = (year, paper = 'gs') => `${base(paper)}/${year}`
export const questionId = (year, num, paper = 'gs') => `${paper === 'csat' ? 'csat-' : ''}${year}-A-${String(num).padStart(3, '0')}`

// the link to open one question: its own page where there is one, else the questions view
export function pyqQuestionLink(id, paper = 'gs') {
  return questionPath(id) || `/prelims/pyq/questions?paper=${paper}&id=${encodeURIComponent(id)}`
}

export function questionTitle(q) {
  const csat = /^csat-/.test(q.id)
  const about = [q.subject, q.topic].filter(Boolean).join(', ')
  return `UPSC Prelims ${q.year}${csat ? ' CSAT' : ''} Q${q.num}${about ? `: ${about}` : ''} · UPSCAtlas`
}

export function yearTitle(year, paper = 'gs') {
  return paper === 'csat'
    ? `UPSC Prelims ${year} CSAT Question Paper (GS Paper II) with Answers · UPSCAtlas`
    : `UPSC Prelims ${year} Question Paper (GS Paper I) with Answers · UPSCAtlas`
}
