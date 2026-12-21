// Addresses and titles for single GS questions (/prelims/pyq/2024/q49) and year papers (/prelims/pyq/2024).
// Shared by the app and by scripts/seo.mjs, which writes a real HTML page for each one, so the two always agree.

export const GS_PAGE_YEARS = [2011, 2026]

// '/prelims/pyq/2024/q49' for a GS 2011+ question id like '2024-A-049'; null for anything else
export function gsQuestionPath(id) {
  const m = /^(\d{4})-A-(\d{3})$/.exec(id || '')
  if (!m || Number(m[1]) < GS_PAGE_YEARS[0] || Number(m[1]) > GS_PAGE_YEARS[1]) return null
  return `/prelims/pyq/${m[1]}/q${Number(m[2])}`
}

// the link to open one question: its own page where there is one, else the questions view
export function pyqQuestionLink(id, paper = 'gs') {
  return (paper === 'gs' && gsQuestionPath(id)) || `/prelims/pyq/questions?paper=${paper}&id=${encodeURIComponent(id)}`
}

export function gsQuestionTitle(q) {
  const about = [q.subject, q.topic].filter(Boolean).join(', ')
  return `UPSC Prelims ${q.year} Q${q.num}${about ? `: ${about}` : ''} · UPSCAtlas`
}

export function gsYearTitle(year) {
  return `UPSC Prelims ${year} Question Paper (GS Paper I) with Answers · UPSCAtlas`
}
