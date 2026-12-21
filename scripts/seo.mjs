// Runs after `vite build`. Gives every public page its own HTML file with a real
// title, description, canonical link and social-preview tags, and writes
// sitemap.xml and robots.txt. Titles come from public/page-titles.js, the same
// script that sets them in the browser, so the two can never disagree.
//
//   node scripts/seo.mjs            (npm run build runs it for you)

import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { gsQuestionPath, gsQuestionTitle, gsYearTitle, GS_PAGE_YEARS } from '../src/pyqLinks.js'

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
  ['/prelims/tricks', 'Which UPSC Prelims guessing tricks actually work? 49 popular elimination tricks checked against every answer key from 2011 to 2026, with PYQs to practise.', 0.9],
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

// ---- one page per GS question (2011 onwards) and one per year's paper ----
// The page's own HTML carries the question, options, answer and explanation, so search engines can read it
// without running the app; the app then loads over it and shows the same question.
const PYQ_DIR = path.resolve('public/data/pyq')
const gsAll = (() => { const j = JSON.parse(fs.readFileSync(path.join(PYQ_DIR, 'gs.json'), 'utf8')); return Array.isArray(j) ? j : j.questions })()
const gs = gsAll.filter((q) => gsQuestionPath(q.id)).sort((a, b) => b.year - a.year || a.num - b.num)
const explain = {}
for (let y = GS_PAGE_YEARS[0]; y <= GS_PAGE_YEARS[1]; y++) {
  const f = path.join(PYQ_DIR, `explanations-${y}.json`)
  if (fs.existsSync(f)) Object.assign(explain, JSON.parse(fs.readFileSync(f, 'utf8')))
}
const KEY_LABEL = { official: 'official UPSC answer key', provisional: 'provisional UPSC answer key', editorial: 'answer worked out by UPSCAtlas (no official key)' }
const LETTERS = ['a', 'b', 'c', 'd', 'e']
const flat = (t) => String(t).replace(/\s+/g, ' ').trim()
const cut = (t, n) => (t.length > n ? `${t.slice(0, t.lastIndexOf(' ', n - 1) > n * 0.6 ? t.lastIndexOf(' ', n - 1) : n - 1)}…` : t)
const paras = (t) => String(t).split(/\r?\n/).map((x) => x.trim()).filter(Boolean)
const SSR_CSS = '<style>.ssr{max-width:760px;margin:0 auto;padding:24px 18px;font:16px/1.6 system-ui,sans-serif}.ssr nav{font-size:14px;margin-bottom:12px}.ssr h1{font-size:24px;line-height:1.3}.ssr ol{padding-left:24px}.ssr li{margin:4px 0}.ssr .ssr-ans{font-weight:600}</style>'

function shellWith({ title, description, url, body, jsonld, noindex = false }) {
  const tags = [
    `<meta name="description" content="${esc(description)}" />`,
    noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:site_name" content="UPSCAtlas" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    SSR_CSS,
  ]
  if (jsonld) tags.push(`<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>`)
  return shell
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace('<!--seo-->', tags.join('\n    '))
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
}

const crumbs = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, route], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + route })),
})
const crumbHtml = (items) => `<nav aria-label="Breadcrumb">${items.map(([name, route]) => `<a href="${route}">${esc(name)}</a>`).join(' › ')}</nav>`

const byYear = {}
for (const q of gs) (byYear[q.year] ??= []).push(q)
const questionRoutes = []
for (const [year, list] of Object.entries(byYear)) {
  list.sort((a, b) => a.num - b.num)
  list.forEach((q, i) => {
    const route = gsQuestionPath(q.id)
    const url = SITE + route
    const ans = LETTERS.indexOf(q.answer)
    const ex = explain[q.id]
    const exParas = ex ? (Array.isArray(ex) ? ex : [ex]).flatMap(paras) : []
    const trail = [['UPSCAtlas', '/'], ['Prelims PYQs', '/prelims/pyq'], [`${year} paper`, `/prelims/pyq/${year}`], [`Question ${q.num}`, route]]
    const prev = list[i - 1], next = list[i + 1]
    const body = `<article class="ssr">${crumbHtml(trail.slice(0, 3))}
<h1>UPSC Prelims ${year}, GS Paper I, Question ${q.num}</h1>
<p>${esc([q.subject, q.topic].filter(Boolean).join(' · '))}</p>
${paras(q.stem).map((x) => `<p>${esc(x)}</p>`).join('\n')}
<ol type="a">${q.options.map((o) => `<li>${esc(flat(o))}</li>`).join('')}</ol>
${ans >= 0 ? `<p class="ssr-ans">Answer: (${q.answer}) ${esc(flat(q.options[ans]))}</p><p><small>Source: ${KEY_LABEL[q.answer_src] || 'answer key'}.</small></p>` : '<p>The answer key for this question is not available.</p>'}
${exParas.length ? `<h2>Explanation</h2>\n${exParas.map((x) => `<p>${esc(x)}</p>`).join('\n')}` : ''}
<p>${prev ? `<a href="${gsQuestionPath(prev.id)}">← Question ${prev.num}</a> · ` : ''}<a href="/prelims/pyq/${year}">All ${year} questions</a>${next ? ` · <a href="${gsQuestionPath(next.id)}">Question ${next.num} →</a>` : ''}</p>
</article>`
    const description = `${cut(flat(q.stem), 150)} Answer and explanation for UPSC Prelims ${year} Q${q.num}.`
    write(route, shellWith({ title: gsQuestionTitle(q), description, url, body, jsonld: crumbs(trail), noindex: ans < 0 }))
    if (ans >= 0) questionRoutes.push(route)
  })
  const route = `/prelims/pyq/${year}`
  const others = Object.keys(byYear).sort((a, b) => b - a)
  const body = `<article class="ssr">${crumbHtml([['UPSCAtlas', '/'], ['Prelims PYQs', '/prelims/pyq']])}
<h1>UPSC Prelims ${year} Question Paper: GS Paper I</h1>
<p>All ${list.length} questions from the ${year} UPSC Civil Services Prelims General Studies Paper I, each with the answer and an explanation.</p>
<ol>${list.map((q) => `<li value="${q.num}"><a href="${gsQuestionPath(q.id)}">${esc(cut(flat(q.stem), 110))}</a> <small>${esc(q.subject || '')}</small></li>`).join('\n')}</ol>
<p>Other years: ${others.filter((y) => y !== year).map((y) => `<a href="/prelims/pyq/${y}">${y}</a>`).join(' · ')}</p>
</article>`
  write(route, shellWith({
    title: gsYearTitle(year), url: SITE + route, body,
    description: `All ${list.length} questions from the UPSC Prelims ${year} GS Paper I, with answers and explanations, topic by topic. Free.`,
    jsonld: crumbs([['UPSCAtlas', '/'], ['Prelims PYQs', '/prelims/pyq'], [`${year} paper`, route]]),
  }))
}
const yearRoutes = Object.keys(byYear).map((y) => `/prelims/pyq/${y}`)

// ---- sitemaps: an index pointing to one file for the main pages and one for the GS question pages ----
const today = new Date().toISOString().slice(0, 10)
const urlset = (rows) => '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  rows.map(([route, priority]) => `  <url><loc>${SITE}${route}</loc><lastmod>${today}</lastmod><priority>${priority.toFixed(1)}</priority></url>`).join('\n') + '\n</urlset>\n'
fs.writeFileSync(path.join(DIST, 'sitemap-pages.xml'), urlset([...PAGES.map(([route, , priority]) => [route, priority]), ...yearRoutes.map((r) => [r, 0.7])]))
fs.writeFileSync(path.join(DIST, 'sitemap-gs-questions.xml'), urlset(questionRoutes.map((r) => [r, 0.5])))
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ['sitemap-pages.xml', 'sitemap-gs-questions.xml'].map((f) => `  <sitemap><loc>${SITE}/${f}</loc><lastmod>${today}</lastmod></sitemap>`).join('\n') +
  '\n</sitemapindex>\n')

fs.writeFileSync(path.join(DIST, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)

console.log(`seo: ${PAGES.length} pages, ${NOINDEX.length} noindex pages, ${yearRoutes.length} year papers, ${questionRoutes.length} question pages, sitemaps, robots.txt`)
