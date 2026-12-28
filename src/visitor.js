import { supabase } from './supabase.js'

// Counting visitors for the owner's page. A visitor is a random number kept in this browser: people can be counted, not named.
const ID = 'upscatlas.visitor', OWNER = 'upscatlas.owner', TODAY = 'upscatlas.visits'
const spare = {}
const read = (k) => { try { return localStorage.getItem(k) ?? spare[k] ?? null } catch { return spare[k] ?? null } }
const write = (k, v) => { spare[k] = v; try { localStorage.setItem(k, v) } catch { /* kept in spare until the page is closed */ } }

export function visitorId() {
  let id = read(ID)
  if (!id) write(ID, id = crypto.randomUUID())
  return id
}
/** Only the live site is counted, and never the owner's own browser. */
export const counted = () => /(^|\.)upscatlas\.in$/.test(window.location.hostname) && !read(OWNER)
export const markOwner = () => write(OWNER, '1')

// [address, id in the database, name on the owner's page]
export const SECTIONS = [
  [/^\/$/, 'home', 'Home'],
  [/^\/prelims\/pyq/, 'pyq', 'Previous year questions'], [/^\/prelims\/daily/, 'daily', 'Daily 10'],
  [/^\/(prelims|essentials)\/practice|^\/essentials\/maps\/[^/]+\/practice/, 'games', 'Practice games'], [/^\/prelims\/active-recall/, 'recall', 'Active Recall'],
  [/^\/prelims\/tricks/, 'tricks', 'Elimination tricks'], [/^\/prelims\/analysis/, 'analysis', 'PYQ trend analysis'], [/^\/prelims\/csat/, 'csat', 'CSAT guide'],
  [/^\/prelims\/(planner|syllabus)/, 'planner', 'Syllabus and planner'], [/^\/mains/, 'mains', 'Mains questions'],
  [/^\/essentials\/maps/, 'maps', 'India and World maps'], [/^\/essentials\/(timeline|modern-history)/, 'timelines', 'History timelines'],
  [/^\/essentials\/environment/, 'environment', 'Environment conventions'], [/^\/essentials\/defence/, 'defence', 'Defence technology'],
  [/^\/essentials\/economy/, 'economy', 'Economy'], [/^\/essentials\/museum/, 'museum', 'Art & Culture museum'],
  [/^\/essentials\/polity/, 'polity', 'Polity: how it works'], [/^\/essentials\/look-alikes/, 'look-alikes', 'Look-alikes'],
  [/^\/geography/, 'geography', 'Geography in 3D'], [/^\/notes/, 'notes', 'Notes'], [/^\/groups/, 'groups', 'Study groups'],
  [/^\/account/, 'account', 'My progress and sign-in'], [/^\/about/, 'about', 'About'],
]

// One row for each browser, section and day; a page left within 3 seconds, or never in view, does not count.
let timer
export function countVisit(path) {
  clearTimeout(timer)
  const section = SECTIONS.find(([re]) => re.test(path))?.[1]
  if (!section || !supabase || !counted()) return
  timer = setTimeout(() => {
    if (document.visibilityState !== 'visible') return
    const day = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10) // the day in India
    let seen; try { seen = JSON.parse(read(TODAY)) } catch { /* start again */ }
    if (seen?.day !== day) seen = { day, list: [] }
    if (seen.list.includes(section)) return
    supabase.rpc('record_visit', { p_visitor: visitorId(), p_section: section, p_phone: window.matchMedia('(max-width: 768px)').matches })
      .then(({ error }) => { if (!error) write(TODAY, JSON.stringify({ day, list: [...seen.list, section] })) }, () => {})
  }, 3000)
}
