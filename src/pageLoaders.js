import { lazy } from 'react'
import { getData } from './getData.js'

// Every page that is not in the first download, and the data it needs. A page's code and data start loading when a
// link to it is pointed at, touched or focused (watchLinks), so the click itself feels instant.
const D = '/data/pyq'
const PAGES = [
  // [address, name, code, data files]
  [/^\/prelims\/pyq/, 'Pyq', () => import('./pages/Pyq.jsx'), [`${D}/tags.json`, `${D}/question-tags.json`]],
  [/^\/prelims\/active-recall/, 'ActiveRecall', () => import('./pages/ActiveRecall.jsx')],
  [/^\/prelims\/tricks/, 'Tricks', () => import('./pages/Tricks.jsx'), [`${D}/tricks.json`]],
  [/^\/prelims\/analysis/, 'PrelimsAnalysis', () => import('./pages/PrelimsAnalysis.jsx'), [`${D}/prelims-analysis.json`]],
  [/^\/prelims\/csat$/, 'CsatGuide', () => import('./pages/CsatGuide.jsx'), [`${D}/csat-guide.json`]],
  [/^\/prelims\/csat\/learn/, 'CsatLesson', () => import('./pages/CsatLesson.jsx'), [`${D}/csat.json`, `${D}/csat-guide.json`]],
  [/^\/prelims\/csat\/check/, 'CsatCheck', () => import('./csatCheck/CsatCheck.jsx'), [`${D}/csat.json`]],
  [/^\/prelims\/csat\/facts/, 'CsatFacts', () => import('./pages/CsatFacts.jsx')],
  [/^\/prelims\/planner/, 'Planner', () => import('./planner/Planner.jsx')],
  [/^\/prelims\/syllabus/, 'Syllabus', () => import('./pages/Syllabus.jsx')],
  [/^\/prelims\/daily/, 'DailyPage', () => import('./daily/DailyPage.jsx'), [`${D}/gs.json`, '/data/daily/map.json']],
  [/^\/prelims\/revise/, 'RevisePage', () => import('./revise/RevisePage.jsx')],
  [/^\/prelims\/practice$/, 'PracticeHub', () => import('./practice/PracticeHub.jsx')],
  [/^\/prelims\/practice\/polity/, 'PolityPractice', () => import('./practice/PolityPractice.jsx')],
  [/^\/prelims\/practice\/which-box/, 'BoxGame', () => import('./practice/BoxGame.jsx')],
  [/^\/prelims\/open-mocks/, 'OpenMocksPage', () => import('./openMocks/OpenMocksPage.jsx')],
  [/^\/mains/, 'MainsPage', () => import('./mains/MainsPage.jsx'), ['/data/mains/mains.json']],
  [/^\/essentials\/maps\/learn$/, 'MapLearn', () => import('./mapLearn/MapLearn.jsx')],
  [/^\/essentials\/maps\/learn\/./, 'MapLesson', () => import('./mapLearn/MapLearn.jsx').then((m) => ({ default: m.MapLesson }))],
  [/^\/essentials\/maps\/[^/]+\/practice/, 'MapPractice', () => import('./practice/MapPractice.jsx')],
  [/^\/essentials\/maps\/india\/3d/, 'TerrainPage', () => import('./terrain/TerrainPage.jsx')],
  [/^\/essentials\/maps(\/[^/]+)?$/, 'MapsPage', () => import('./maps/MapsPage.jsx')],
  [/^\/essentials\/timeline/, 'TimelinePage', () => import('./timeline/TimelinePage.jsx')],
  [/^\/essentials\/environment/, 'EnvTimeline', () => import('./climate/EnvTimeline.jsx')],
  [/^\/essentials\/modern-history/, 'ModernTimeline', () => import('./history/ModernTimeline.jsx')],
  [/^\/essentials\/economy/, 'EconomyPage', () => import('./economy/EconomyPage.jsx')],
  [/^\/essentials\/museum/, 'MuseumPage', () => import('./museum/room/MuseumPage.jsx')],
  [/^\/geography$/, 'GeoHome', () => import('./geo/GeoHome.jsx')],
  [/^\/geography\//, 'GeoWorld', () => import('./geo/WorldPage.jsx')],
  [/^\/essentials\/polity/, 'PolityPage', () => import('./polity/PolityPage.jsx')],
  [/^\/essentials\/species/, 'SpeciesPage', () => import('./species/SpeciesPage.jsx')],
  [/^\/essentials\/look-alikes/, 'LookalikesPage', () => import('./lookalikes/LookalikesPage.jsx')],
  [/^\/essentials\/defence/, 'DefencePage', () => import('./defence/DefencePage.jsx')],
  [/^\/notes/, 'NotesPage', () => import('./notes/NotesPage.jsx')],
  [/^\/groups/, 'GroupsPage', () => import('./groups/GroupsPage.jsx')],
  [/^\/account/, 'Account', () => import('./pages/Account.jsx')],
  [/^\/about/, 'About', () => import('./pages/About.jsx')],
  [/^\/privacy/, 'Privacy', () => import('./pages/Privacy.jsx')],
  [/^\/support/, 'SupportPage', () => import('./supportPage/SupportPage.jsx')],
]

export const Page = Object.fromEntries(PAGES.map(([, name, load]) => [name, lazy(load)]))

// Loading ahead must never disturb the page being read: main.jsx reloads a tab whose files are gone after a deploy,
// but not while only a load-ahead is running.
let ahead = 0
export const isLoadingAhead = () => ahead > 0

export function preload(path, withData = true) {
  const p = path.replace(/[?#].*$/, '').replace(/\/+$/, '') || '/'
  const page = PAGES.find(([at]) => at.test(p))
  if (!page) return Promise.resolve()
  ahead++
  if (withData) for (const url of page[3] || []) getData(url, { fresh: true }).catch(() => {})
  return page[2]().catch(() => {}).finally(() => { ahead-- })
}

const saveData = () => {
  const c = navigator.connection
  return !!c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))
}

export function watchLinks() {
  const done = new Set()
  let timer
  const go = (event) => {
    const a = event.target.closest?.('a[href]')
    clearTimeout(timer)
    if (!a || a.origin !== window.location.origin || done.has(a.pathname) || saveData()) return
    // a pointer only passing over a link does not count
    timer = setTimeout(() => { done.add(a.pathname); preload(a.pathname) }, event.type === 'pointerover' ? 70 : 0)
  }
  for (const type of ['pointerover', 'pointerdown', 'focusin']) document.addEventListener(type, go, { passive: true })

  // once the first page is idle: the code of the pages people open most, then the map (the largest)
  const warm = async () => {
    if (saveData()) return
    for (const path of ['/prelims/pyq', '/prelims/csat', '/prelims/active-recall', '/mains', '/prelims/tricks', '/notes', '/account', '/essentials/maps']) {
      await preload(path, false)
    }
  }
  if ('requestIdleCallback' in window) window.requestIdleCallback(() => setTimeout(warm, 1500), { timeout: 6000 })
  else setTimeout(warm, 4000)
}
