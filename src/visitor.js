import { supabase } from './supabase.js'

// Counting visitors for the owner's page. A visitor is a random number kept in this browser;
// for someone who is signed in, the database adds their account by itself.
const ID = 'upscatlas.visitor', OWNER = 'upscatlas.owner'
const spare = {}
const read = (k) => { try { return localStorage.getItem(k) ?? spare[k] ?? null } catch { return spare[k] ?? null } }
const write = (k, v) => { spare[k] = v; try { localStorage.setItem(k, v) } catch { /* kept in spare until the page is closed */ } }

export function visitorId() {
  let id = read(ID)
  if (!id) write(ID, id = crypto.randomUUID())
  return id
}
// search engines and AI crawlers open pages like a browser does, mostly from the United States (Cubot is a phone, not a robot)
export const isRobot = (ua = navigator.userAgent) => /bot|crawl|spider|slurp|headless|lighthouse|facebookexternalhit|https?:\/\//i.test(ua.replace(/cubot/gi, ''))
/** Only people on the live site are counted, and never the owner's own browser. */
export const counted = () => /(^|\.)upscatlas\.in$/.test(window.location.hostname) && !navigator.webdriver && !isRobot() && !read(OWNER)
export const markOwner = () => write(OWNER, '1')

// [address, id in the database, name on the owner's page]
export const SECTIONS = [
  [/^\/$/, 'home', 'Home'], [/^\/(prelims|essentials)\/?$/, 'menus', 'Prelims and Essentials menus'],
  [/^\/prelims\/pyq/, 'pyq', 'Previous year questions'], [/^\/prelims\/daily/, 'daily', 'Daily 10'], [/^\/prelims\/revise/, 'revise', 'Revise today'],
  [/^\/(prelims|essentials)\/practice|^\/essentials\/maps\/[^/]+\/practice/, 'games', 'Practice games'], [/^\/prelims\/active-recall/, 'recall', 'Active Recall'],
  [/^\/prelims\/open-mocks/, 'open-mocks', 'Open mocks'], [/^\/prelims\/tricks/, 'tricks', 'Elimination tricks'], [/^\/prelims\/analysis/, 'analysis', 'PYQ trend analysis'], [/^\/prelims\/csat/, 'csat', 'CSAT guide'],
  [/^\/prelims\/(planner|syllabus)/, 'planner', 'Syllabus and planner'], [/^\/mains/, 'mains', 'Mains questions'],
  [/^\/essentials\/maps/, 'maps', 'India and World maps'], [/^\/essentials\/(timeline|modern-history)/, 'timelines', 'History timelines'],
  [/^\/essentials\/environment/, 'environment', 'Environment conventions'], [/^\/essentials\/defence/, 'defence', 'Defence technology'],
  [/^\/essentials\/economy/, 'economy', 'Economy'], [/^\/essentials\/museum/, 'museum', 'Art & Culture museum'],
  [/^\/essentials\/polity/, 'polity', 'Polity: how it works'], [/^\/essentials\/look-alikes/, 'look-alikes', 'Look-alikes'], [/^\/essentials\/species/, 'species', 'Species Atlas'],
  [/^\/geography/, 'geography', 'Geography in 3D'], [/^\/notes/, 'notes', 'Notes'], [/^\/groups/, 'groups', 'Study groups'],
  [/^\/account/, 'account', 'My progress and sign-in'], [/^\/about/, 'about', 'About'], [/^\/privacy/, 'privacy', 'Privacy'], [/^\/support/, 'support', 'Support page'],
]

// iPads call themselves Macs, but no Mac has a touch screen; Android tablets leave out the word "Mobile"
export function deviceKind(ua = navigator.userAgent, touch = navigator.maxTouchPoints) {
  if (/iPad|Tablet|Silk/i.test(ua) || (/Macintosh/.test(ua) && touch > 1) || (/Android/.test(ua) && !/Mobile/.test(ua))) return 'tablet'
  return /Mobi|iPhone|iPod|Android/.test(ua) ? 'mobile' : 'laptop'
}

/** The page without what is private or too fine: no note or group ids, a year instead of a single question, a chapter instead of its parts. */
export function pageOf(path) {
  const p = (path.toLowerCase().replace(/\/+$/, '') || '/')
    .replace(/^\/(notes|groups)\/.*/, '/$1')
    .replace(/^(\/prelims\/pyq\/(?:csat\/)?\d{4})\/.*/, '$1')
    .replace(/^(\/prelims\/active-recall\/[^/]+\/[^/]+)\/.*/, '$1')
  return /^\/[a-z0-9/_-]{0,118}$/.test(p) ? p : null
}

// the state the visitor is in, as the server sees it (api/where.js); asked once a visit
let place
const where = () => (place ??= fetch('/api/where').then((r) => (r.ok ? r.json() : {})).then((d) => d.region || null).catch(() => null))

// An open page reports itself after 3 seconds, then about once a minute while it is in view and in use, and once more when it
// is left: the page, seconds and clicks since the last report. supabase/admin.sql has the other side (visit_ping).
const SETTLE = 3000, EVERY = 60, IDLE = 3 * 60_000, TICK = 5
let at = null, settled = false, seconds = 0, clicks = 0, answers = {}, used = 0, timer, watching = false

/** What a guest answered: a kind the owner's page knows (pyq, test, daily, game, recall), how many questions, how many right. It goes with the next report. */
export function guestDid(kind, answered, right = 0) {
  if (!answered || !counted()) return
  const a = (answers[kind] ??= [0, 0])
  a[0] += answered; a[1] += right
}

function report() {
  const { page, section } = at, s = Math.round(seconds), c = clicks, done = Object.keys(answers).length ? answers : null
  seconds = 0; clicks = 0; answers = {}
  where().then((region) => supabase.rpc('visit_ping', { p_visitor: visitorId(), p_section: section, p_page: page, p_device: deviceKind(), p_region: region, p_seconds: s, p_clicks: c, p_answers: done }))
    .then(() => {}, () => {}) // counting must never get in the way
}
const leave = () => { if (at && ((settled && seconds >= 1) || clicks || Object.keys(answers).length)) report() }
const inView = () => document.visibilityState === 'visible'

function watch() {
  if (watching) return
  watching = true
  const use = () => { used = Date.now() }
  for (const e of ['pointerdown', 'pointermove', 'keydown', 'scroll']) window.addEventListener(e, use, { passive: true, capture: true })
  document.addEventListener('click', () => { clicks++ }, true)
  document.addEventListener('visibilitychange', () => { if (!inView()) leave(); else { use(); if (at && settled) report() } })
  setInterval(() => {
    if (!at || !settled || !inView() || Date.now() - used > IDLE || !counted()) return
    seconds += TICK
    if (seconds >= EVERY) report()
  }, TICK * 1000)
}

export function countVisit(path) {
  const section = SECTIONS.find(([re]) => re.test(path))?.[1], page = pageOf(path)
  if (at && at.page === page) return
  clearTimeout(timer)
  if (supabase && counted()) leave()
  at = null; settled = false; seconds = 0; clicks = 0
  if (!section || !page || !supabase || !counted()) return
  watch()
  at = { page, section }; used = Date.now()
  timer = setTimeout(() => { settled = true; if (inView()) report() }, SETTLE)
}
