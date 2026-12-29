// Addresses and titles for single questions and year papers:
//   GS 2011+      /prelims/pyq/2024/q49        (id 2024-A-049)
//   GS 1990-1992, 1995-2010  /prelims/pyq/2005/q4  (id 2005-archive-004)
//   GS 1993-1994  /prelims/pyq/1993/id-<hash>  (id cse-1993-pyqp-<hash>; these have no question number; 1991 and 1992 have three more)
//   CSAT 2011+    /prelims/pyq/csat/2024/q1    (id csat-2024-A-001)
//   year papers   /prelims/pyq/2024, /prelims/pyq/csat/2024
// Shared by the app and by scripts/seo.mjs, which writes a real HTML page for each one, so the two always agree.

export const PAGE_YEARS = { gs: [1990, 2026], csat: [2011, 2026] }

const base = (paper) => (paper === 'csat' ? '/prelims/pyq/csat' : '/prelims/pyq')
const inRange = (y, paper) => Number(y) >= PAGE_YEARS[paper][0] && Number(y) <= PAGE_YEARS[paper][1]

// before 2011 Prelims had a single General Studies paper (and an optional subject); CSAT began in 2011
export const paperName = (paper, year) => (paper === 'csat' ? 'CSAT (GS Paper II)' : Number(year) < 2011 ? 'General Studies' : 'GS Paper I')

// the question's own page, or null when the id has none
export function questionPath(id) {
  let m
  if ((m = /^(csat-)?(\d{4})-A-(\d{3})$/.exec(id || ''))) {
    const paper = m[1] ? 'csat' : 'gs'
    return Number(m[2]) >= 2011 && inRange(m[2], paper) ? `${base(paper)}/${m[2]}/q${Number(m[3])}` : null
  }
  if ((m = /^(\d{4})-archive-(\d{3})$/.exec(id || ''))) return inRange(m[1], 'gs') ? `/prelims/pyq/${m[1]}/q${Number(m[2])}` : null
  if ((m = /^cse-(\d{4})-pyqp-([0-9a-f]{16})$/.exec(id || ''))) return inRange(m[1], 'gs') ? `/prelims/pyq/${m[1]}/id-${m[2]}` : null
  return null
}

export const yearPath = (year, paper = 'gs') => `${base(paper)}/${year}`

// the id named by an address's last part ('q49' or 'id-<hash>'), or '' when there is none
export function questionId(year, slug, paper = 'gs') {
  const y = Number(year)
  let m
  if (!inRange(y, paper)) return ''
  if ((m = /^q(\d{1,3})$/.exec(slug || ''))) {
    const n = Number(m[1])
    const pad = String(n).padStart(3, '0')
    if (paper === 'csat') return n >= 1 && n <= 80 ? `csat-${y}-A-${pad}` : ''
    if (y >= 2011) return n >= 1 && n <= 100 ? `${y}-A-${pad}` : ''
    return (y <= 1992 || y >= 1995) && n >= 1 && n <= 150 ? `${y}-archive-${pad}` : ''
  }
  if (paper === 'gs' && y < 1995 && (m = /^id-([0-9a-f]{16})$/.exec(slug || ''))) return `cse-${y}-pyqp-${m[1]}`
  return ''
}

// the link to open one question: its own page where there is one, else the questions view
export function pyqQuestionLink(id, paper = 'gs') {
  return questionPath(id) || `/prelims/pyq/questions?paper=${paper}&id=${encodeURIComponent(id)}`
}

// 'BeforeCSAT' is the app's tag for the mental-ability questions in the single pre-2011 GS paper
export const subjectName = (subject) => (subject === 'BeforeCSAT' ? 'General Mental Ability' : subject)

export function questionTitle(q) {
  const csat = /^csat-/.test(q.id)
  if (q.num == null) {
    // these 1991-1994 questions have no number, so the topic alone would repeat: add how the question begins
    const words = String(q.stem || '').split('\n')[0].replace(/\s+/g, ' ').trim()
    const start = words.length > 48 ? `${words.slice(0, words.lastIndexOf(' ', 47))}…` : words
    return `UPSC Prelims ${q.year}: ${[q.topic || subjectName(q.subject), start].filter(Boolean).join(' · ')} · UPSCAtlas`
  }
  const about = [subjectName(q.subject), q.topic].filter(Boolean).join(', ')
  return `UPSC Prelims ${q.year}${csat ? ' CSAT' : ''} Q${q.num}${about ? `: ${about}` : ''} · UPSCAtlas`
}

export function yearTitle(year, paper = 'gs') {
  if (paper === 'csat') return `UPSC Prelims ${year} CSAT Question Paper (GS Paper II) with Answers · UPSCAtlas`
  return Number(year) < 2011
    ? `UPSC Prelims ${year} General Studies Question Paper with Answers · UPSCAtlas`
    : `UPSC Prelims ${year} Question Paper (GS Paper I) with Answers · UPSCAtlas`
}
