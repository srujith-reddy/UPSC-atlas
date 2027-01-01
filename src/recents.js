// The last few study pages opened on this device, so Home and the search can take the reader straight back.
// Kept only in this browser (localStorage); one entry per tool, with the exact address (filters, chapter, lesson).
const STORE = 'upscatlas.recent.v1'
const KEEP = 6
const HUBS = new Set(['/', '/prelims', '/essentials', '/geography', '/account', '/about', '/groups', '/prelims/practice', '/essentials/maps'])

const TOOLS = [
  [/^\/prelims\/pyq\/test/, null], // a finished or half-done test is not a page to go back to
  [/^\/prelims\/pyq/, 'questions'], [/^\/prelims\/active-recall/, 'recall'], [/^\/prelims\/tricks/, 'target'],
  [/^\/prelims\/analysis/, 'questions'], [/^\/prelims\/csat/, 'questions'], [/^\/prelims\/planner/, 'target'],
  [/^\/prelims\/syllabus/, 'book'], [/^\/prelims\/practice\/polity/, 'play'], [/^\/mains/, 'pen'],
  [/^\/essentials\/maps\/[^/]+\/practice/, 'play'], [/^\/essentials\/maps\/india/, 'map'], [/^\/essentials\/maps\/world/, 'globe'],
  [/^\/essentials\/timeline/, 'timeline'], [/^\/essentials\/modern-history/, 'timeline'],
  [/^\/essentials\/environment/, 'timeline'], [/^\/essentials\/defence/, 'layers'], [/^\/notes/, 'pen'],
  [/^\/essentials\/economy/, 'layers'], [/^\/essentials\/polity/, 'layers'], [/^\/essentials\/look-alikes/, 'layers'],
  [/^\/essentials\/museum/, 'book'], [/^\/geography\//, 'globe'],
]

export function readRecents() {
  try {
    const list = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(list) ? list.filter((x) => x && typeof x.to === 'string' && x.to.startsWith('/') && typeof x.title === 'string') : []
  } catch { return [] }
}

// what was chosen on the PYQ page: "2024, 2023 · Polity"
function detail(pathname, search) {
  if (!pathname.startsWith('/prelims/pyq')) return ''
  const p = new URLSearchParams(search)
  const years = p.getAll('year'), subjects = p.getAll('subject')
  return [p.get('paper') === 'csat' && 'CSAT', years.length > 2 ? `${years.length} years` : years.join(', '),
    subjects.length > 2 ? `${subjects.length} subjects` : subjects.join(', '), p.get('q') && `“${p.get('q')}”`].filter(Boolean).join(' · ')
}

export function recordPage({ pathname, search }) {
  if (HUBS.has(pathname.replace(/(.)\/+$/, '$1'))) return
  const tool = TOOLS.find(([at]) => at.test(pathname))
  if (!tool?.[1]) return
  const title = (window.__pageTitleFor?.(pathname) || '').replace(/ · UPSCAtlas$/, '')
  if (!title || title === 'UPSCAtlas') return
  const key = String(tool[0])
  const entry = { key, to: pathname + search, title, note: detail(pathname, search), icon: tool[1] }
  try { localStorage.setItem(STORE, JSON.stringify([entry, ...readRecents().filter((x) => x.key !== key)].slice(0, KEEP))) } catch { /* private mode */ }
}
