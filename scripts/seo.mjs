// Runs after `vite build`. Gives every public page its own HTML file with a real
// title, description, canonical link and social-preview tags, and writes
// sitemap.xml and robots.txt. Titles come from public/page-titles.js, the same
// script that sets them in the browser, so the two can never disagree.
//
//   node scripts/seo.mjs            (npm run build runs it for you)

import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'

const SITE = 'https://upscatlas.in'
const DIST = path.resolve('dist')
const OG_IMAGE = `${SITE}/og.png`

// Public pages, with the description search engines and link previews show.
// Keep descriptions under about 160 characters.
const PAGES = [
  ['/', 'Free UPSC Prelims preparation: every PYQ since 1991 with explanations and timed tests, tested guessing tricks, India and World maps, timelines and recall.', 1.0],
  ['/prelims', 'Everything for UPSC Prelims in one place: PYQs, elimination tricks, active recall, the syllabus and a syllabus tracker. Free, no sign-up needed.', 0.8],
  ['/prelims/pyq', 'UPSC Prelims previous year questions from 1991 to 2026 with answers and explanations. Filter by subject, topic and year, or take a timed test. Free.', 0.9],
  ['/prelims/pyq/questions', 'Browse UPSC Prelims PYQs from 1991 to 2026 by subject, topic and year, with the official answer and an explanation for each question.', 0.7],
  ['/prelims/pyq/test', 'Take a timed UPSC Prelims mock test built from real previous year questions, then review every answer with explanations and a topic-wise report card.', 0.7],
  ['/prelims/tricks', 'Which UPSC Prelims guessing tricks actually work? 48 popular elimination tricks checked against every answer key from 2011 to 2026, with PYQs to practise.', 0.9],
  ['/prelims/syllabus', 'The full UPSC CSE syllabus for Prelims (GS Paper I and CSAT) and Mains, laid out topic by topic so you can see what to study.', 0.7],
  ['/prelims/planner', 'Track your UPSC Prelims syllabus: tick off all 460 subtopics, see your progress by subject and count down the days to the exam.', 0.6],
  ['/prelims/active-recall', 'Active recall for UPSC Prelims: read a question, answer it in your head, then check. Polity, Geography, Ancient History and Environment, topic by topic.', 0.7],
  ['/prelims/active-recall/polity', 'Active recall questions for UPSC Polity: Constitution, Parliament, judiciary, federalism and governance, topic by topic.', 0.5],
  ['/prelims/active-recall/geography', 'Active recall questions for UPSC Geography: physical, Indian and world geography, topic by topic.', 0.5],
  ['/prelims/active-recall/ancient-history', 'Active recall questions for UPSC Ancient History, from the Stone Age to the early medieval kingdoms, topic by topic.', 0.5],
  ['/prelims/active-recall/modern-history', 'Practise UPSC Modern History with chapter-wise questions on colonial rule, social reform, the freedom struggle and independence.', 0.5],
  ['/prelims/active-recall/environment', 'Active recall questions for UPSC Environment and Ecology, topic by topic.', 0.5],
  ['/essentials', 'Interactive India and World maps, history and environment timelines, defence technology and map games for UPSC preparation. Free.', 0.8],
  ['/essentials/maps/india', 'Interactive map of India for UPSC: states, rivers, mountain passes, national parks and more, with a profile for every state.', 0.8],
  ['/essentials/maps/world', 'Interactive world map for UPSC: countries, straits, seas, rivers, lakes and places in the news.', 0.8],
  ['/essentials/maps/india/practice', 'Timed India map practice for UPSC Prelims: find states, rivers, passes and parks on the map, then review what you missed.', 0.6],
  ['/essentials/maps/world/practice', 'Timed world map practice for UPSC Prelims: find countries, straits, seas and rivers on the map, then review what you missed.', 0.6],
  ['/essentials/timeline', 'Ancient and medieval Indian history timeline for UPSC: kingdoms, rulers and events with maps and study notes.', 0.8],
  ['/essentials/modern-history', 'Modern Indian history timeline for UPSC, 1498 to 1950, year by year: Governors-General, wars, Acts, reformers, Congress sessions and the freedom struggle.', 0.8],
  ['/essentials/environment', 'Environment and climate conventions for UPSC, from 1945 to COP31: every summit, treaty and COP on a timeline, with a flowchart and a comparison table.', 0.8],
  ['/essentials/defence', 'Defence technology for UPSC Prelims: missiles, aircraft, drones, stealth, warships, exercises and arms control, with every PYQ and 2024–26 current affairs.', 0.9],
  ['/prelims/practice', 'Short, timed practice rounds for UPSC: map games for India and the World and Polity Recall for Articles, Amendments, Parts and Schedules.', 0.7],
  ['/prelims/practice/polity', 'Polity Recall for UPSC: a game covering every Article, all 106 Amendments, the Parts, the Schedules and the Preamble.', 0.7],
  ['/mains', 'UPSC Mains GS PYQs 2011–2026: every question by syllabus pointer, micro-theme, year, theme and subject.', 0.8],
  ['/about', 'About UPSCAtlas, a free and focused workspace for UPSC Civil Services aspirants.', 0.4],
]

// Personal pages: kept out of search results with a noindex tag (not robots.txt,
// which would stop Google from seeing the tag).
const NOINDEX = [
  ['/account', 'Your UPSCAtlas account and progress.'],
  ['/notes', 'Your UPSCAtlas notes.'],
  ['/groups', 'Private UPSC study groups on UPSCAtlas.'],
]

// ---- titles from the browser script ----
const ctx = { window: {}, location: { href: SITE + '/' }, document: { title: '' }, history: { pushState() {}, replaceState() {} }, URL }
ctx.window = ctx
ctx.addEventListener = () => {}
ctx.window.addEventListener = () => {}
vm.runInNewContext(fs.readFileSync('public/page-titles.js', 'utf8'), ctx)
const titleFor = ctx.__pageTitleFor

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const shell = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
if (!shell.includes('<!--seo-->')) throw new Error('dist/index.html has no <!--seo--> marker: run vite build first (npm run build does both)')

const HOME_JSONLD = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'UPSCAtlas', description: PAGES[0][1], inLanguage: 'en-IN' },
    { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'UPSCAtlas', url: `${SITE}/`, logo: `${SITE}/og.png` },
  ],
})

function page(route, description, { noindex = false } = {}) {
  const title = titleFor(route)
  const url = SITE + (route === '/' ? '/' : route)
  const tags = [
    `<meta name="description" content="${esc(description)}" />`,
    noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="UPSCAtlas" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
  ]
  if (route === '/') tags.push(`<script type="application/ld+json">${HOME_JSONLD}</script>`)
  return shell
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace('<!--seo-->', tags.join('\n    '))
}

function write(route, html) {
  const file = route === '/' ? path.join(DIST, 'index.html') : path.join(DIST, route, 'index.html')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
}

// The fallback for every other address (e.g. a single note, a deep Active Recall
// chapter): generic description, no canonical, so it never claims to be the home page.
fs.writeFileSync(path.join(DIST, 'app.html'), shell
  .replace('<!--seo-->', `<meta name="description" content="${esc(PAGES[0][1])}" />\n    <meta property="og:image" content="${OG_IMAGE}" />`))

for (const [route, description] of PAGES) write(route, page(route, description))
for (const [route, description] of NOINDEX) write(route, page(route, description, { noindex: true }))

const today = new Date().toISOString().slice(0, 10)
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  PAGES.map(([route, , priority]) => `  <url><loc>${SITE}${route}</loc><lastmod>${today}</lastmod><priority>${priority.toFixed(1)}</priority></url>`).join('\n') +
  '\n</urlset>\n')

fs.writeFileSync(path.join(DIST, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)

console.log(`seo: ${PAGES.length} pages, ${NOINDEX.length} noindex pages, sitemap.xml, robots.txt`)
