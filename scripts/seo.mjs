// Runs after `vite build`. Gives every public page its own HTML file with a real
// title, description, canonical link and social-preview tags, and writes
// sitemap.xml and robots.txt. Titles come from public/page-titles.js, the same
// script that sets them in the browser, so the two can never disagree.
//
//   node scripts/seo.mjs            (npm run build runs it for you)

import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { subjectName, paperName, questionPath, questionTitle, yearPath, yearTitle, PAGE_YEARS } from '../src/pyqLinks.js'

const SITE = 'https://upscatlas.in'
const DIST = path.resolve('dist')
const OG_IMAGE = `${SITE}/og.png`

// Public pages, with the description search engines and link previews show.
// Keep descriptions under about 160 characters.
const PAGES = [
  ['/', 'Free UPSC Prelims preparation: every PYQ since 1990 with explanations and timed tests, tested guessing tricks, India and World maps, timelines and recall.', 1.0],
  ['/prelims', 'Everything for UPSC Prelims in one place: PYQs, elimination tricks, active recall, the syllabus and a syllabus tracker. Free, no sign-up to start.', 0.8],
  ['/prelims/pyq', 'UPSC Prelims previous year questions from 1990 to 2026 with answers and explanations. Filter by subject, topic and year, or take a timed test. Free.', 0.9],
  ['/prelims/pyq/questions', 'Browse UPSC Prelims PYQs from 1990 to 2026 by subject, topic and year, with the official answer and an explanation for each question.', 0.7],
  ['/prelims/pyq/test', 'Take a timed UPSC Prelims mock test built from real previous year questions, then review every answer with explanations and a topic-wise report card.', 0.7],
  ['/prelims/tricks', 'Which UPSC Prelims guessing tricks actually work? 48 popular elimination tricks checked against every answer key from 2011 to 2026, with PYQs to practise.', 0.9],
  ['/prelims/analysis', 'UPSC Prelims PYQ analysis 2011–2026: subject weightage by year, static vs current affairs, micro-topic trends, question formats and where the paper is heading.', 0.9],
  ['/prelims/csat', 'UPSC CSAT 2011–2026: how the paper has changed, which question types to practise first, and a method for each type worked on a real PYQ.', 0.9],
  ['/prelims/csat/check', 'A free CSAT check: 15 UPSC questions from 2024 to 2026, five each of comprehension, maths and reasoning at the pace of the real paper, with a level for each part.', 0.7],
  ['/prelims/csat/facts', 'CSAT facts and formulas to know by heart: primes up to 100, factors of 1001, digit counts, squares and cubes, clock angles, painted cubes and more. Free.', 0.8],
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
  ['/essentials/maps/learn', 'Map lessons for UPSC: learn a few seas, straits, countries, rivers or passes at a time, put them in order, name them with the names hidden. Free.', 0.8],
  ['/essentials/maps/india/3d', 'Fly over India in 3D: real heights and satellite colour with states, rivers, mountain ranges, peaks and passes, for UPSC geography. Free.', 0.8],
  ['/essentials/maps/world', 'Interactive world map for UPSC: countries, straits, seas, rivers, lakes and places in the news.', 0.8],
  ['/essentials/maps/india/practice', 'Timed India map practice for UPSC Prelims: find states, rivers, passes and parks on the map, then review what you missed.', 0.6],
  ['/essentials/maps/world/practice', 'Timed world map practice for UPSC Prelims: find countries, straits, seas and rivers on the map, then review what you missed.', 0.6],
  ['/essentials/timeline', 'Ancient and medieval Indian history timeline for UPSC: kingdoms, rulers and events with maps and study notes.', 0.8],
  ['/essentials/modern-history', 'Modern Indian history timeline for UPSC, 1498 to 1950, year by year: Governors-General, wars, Acts, reformers, Congress sessions and the freedom struggle.', 0.8],
  ['/essentials/environment', 'Environment and climate conventions for UPSC, from 1945 to COP31: every summit, treaty and COP on a timeline, with a flowchart and a comparison table.', 0.8],
  ['/essentials/museum', 'Walk through 19 halls of Indian art and culture in 3D: Harappan art, stupas, Buddhism, Jainism, temples, murals, bronzes, miniatures, music and dance, with labels on the photos and past UPSC questions.', 0.9],
  ['/essentials/economy', 'Economy for UPSC Prelims, step by step: what happens when the repo rate, CRR, oil price, rupee or US rates change, with the reason for each step and PYQs.', 0.9],
  ['/essentials/polity', 'Polity for UPSC Prelims, step by step: how a Bill, an amendment, an election, a removal or an emergency works, with Articles, majorities, real cases and PYQs.', 0.9],
  ['/essentials/species', 'Species Atlas for UPSC Prelims with photos: IUCN status, Wildlife Act schedule, CITES Appendix, where each one lives in India, look-alikes, species in the news and a photo quiz.', 0.9],
  ['/essentials/look-alikes', 'Terms that UPSC Prelims swaps, compared in pictures: bills, writs, FDI and FPI, LPG and LNG, temple styles, hydrogen colours. With PYQs and a quick game.', 0.9],
  ['/geography', 'Geography for UPSC Prelims in 3D, step by step in simple English: the Earth and the Sun, latitude and longitude, inside the Earth, plates, minerals, rocks, volcanoes and magma bodies, with NCERT points and PYQs. Free.', 0.9],
  ['/geography/earth-and-sun', 'The Earth and the Sun in 3D for UPSC: the solar system, the 23½° tilt, rotation, revolution and why seasons come, step by step in simple English.', 0.9],
  ['/geography/latitude-longitude', 'Latitude, longitude and time on a 3D globe for UPSC: time sums, IST, the date line, solstices and equinoxes, step by step, with PYQs.', 0.9],
  ['/geography/inside-the-earth', 'Inside the Earth in 3D for UPSC: crust, mantle, core, lithosphere, earthquakes, P and S waves and shadow zones, step by step in simple English.', 0.9],
  ['/geography/minerals', 'Minerals in 3D for UPSC: atoms and crystals, diamond and graphite, Mohs scale, streak, cleavage, rock-forming minerals, and how ores form in India. Simple English.', 0.9],
  ['/geography/igneous', 'Igneous rocks in 3D for UPSC: intrusive and extrusive, big and tiny grains, granite and basalt, obsidian and pumice, the Deccan Trap and black soil. Simple English.', 0.9],
  ['/geography/sedimentary', 'Sedimentary rocks in 3D for UPSC: weathering, layers, lithification, sandstone, limestone, fossils, coal, rock salt, porosity and permeability, oil, gas and shale gas.', 0.9],
  ['/geography/metamorphic', 'Metamorphic rocks in 3D for UPSC: contact, regional and dynamic metamorphism, foliation and banding, marble, quartzite, slate, schist and gneiss. Simple English.', 0.9],
  ['/geography/rock-cycle', 'The rock cycle in 3D for UPSC: how igneous, sedimentary and metamorphic rocks change into each other, step by step, with NCERT points and PYQs.', 0.9],
  ['/geography/plates', 'Plate tectonics in 3D for UPSC: continental drift, sea floor spreading, plate borders, rift valleys, fold and block mountains, hotspots. Simple English.', 0.9],
  ['/geography/volcano', 'How a volcano works, in 3D: how magma forms, rises and erupts, volcanoes in India and the world, traps and UPSC PYQs. Simple English.', 0.9],
  ['/geography/volcano-types', 'Shield, composite, cinder cone, lava dome, caldera and fissure volcanoes in 3D for UPSC: how lava flows, what each one builds and examples.', 0.9],
  ['/geography/magma-bodies', 'Batholith, dyke, sill, laccolith, lopolith and phacolith in 3D for UPSC: how each one forms and how it reaches the surface, with examples.', 0.9],
  ['/essentials/defence', 'Defence technology for UPSC Prelims: missiles, aircraft, drones, stealth, warships, exercises and arms control, with every PYQ and 2024–26 current affairs.', 0.9],
  ['/prelims/daily', 'Daily 10 for UPSC Prelims: ten questions a day, the same for everyone. Seven past Prelims questions, two on the Constitution and one on the map, with explanations and a leaderboard.', 0.8],
  ['/prelims/revise', 'Revise today for UPSC Prelims: the past questions and recall cards you got wrong come back after 1, 3, 7, 15 and 30 days, until you know them.', 0.7],
  ['/prelims/open-mocks', 'Open mock tests for UPSC Prelims held by institutes across India: dates, GS and CSAT timings, online or offline, and the cities with a centre.', 0.8],
  ['/prelims/practice', 'Short, timed practice rounds for UPSC: map games for India and the World and Polity Recall for Articles, Amendments, Parts and Schedules.', 0.7],
  ['/prelims/practice/polity', 'Polity Recall for UPSC: a game covering every Article, all 107 Amendments, the Parts, the Schedules and the Preamble.', 0.7],
  ['/prelims/practice/which-box', 'Which box? An economy card game for UPSC Prelims: revenue or capital, current or capital account, counted in GDP or not, asset or liability, direct or indirect tax, with a full explanation for every card.', 0.7],
  ['/mains', 'UPSC Mains GS PYQs 2011–2026: every question by syllabus pointer, micro-theme, year, theme and subject.', 0.8],
  ['/about', 'About UPSCAtlas, a free and focused workspace for UPSC Civil Services aspirants.', 0.4],
  ['/privacy', 'What UPSCAtlas keeps about you, why, and how to have it deleted.', 0.2],
  ['/support', 'Support UPSCAtlas with any UPI app, from ₹29, and help keep it free for every UPSC aspirant.', 0.3],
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

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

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

// ---- one page per question (GS and CSAT, 2011 onwards) and one per year's paper ----
// The page's own HTML carries the question, options, answer and explanation, so search engines can read it
// without running the app; the app then loads over it and shows the same question.
const PYQ_DIR = path.resolve('public/data/pyq')
const readPaper = (file) => { const j = JSON.parse(fs.readFileSync(path.join(PYQ_DIR, file), 'utf8')); return Array.isArray(j) ? { questions: j } : j }
const explain = {}
for (let y = PAGE_YEARS.gs[0]; y <= PAGE_YEARS.gs[1]; y++) {
  const f = path.join(PYQ_DIR, `explanations-${y}.json`)
  if (fs.existsSync(f)) Object.assign(explain, JSON.parse(fs.readFileSync(f, 'utf8')))
}
const KEY_LABEL = {
  official: 'official UPSC answer key', provisional: 'provisional UPSC answer key', editorial: 'answer worked out by UPSCAtlas (no official key)',
  archive: 'unofficial answer key (no official UPSC key available)', reviewed: 'answer reviewed by UPSCAtlas (no official key)',
}
// subject and topic names as the app shows them, for questions whose data carries only a tag id
const TAGS = (() => {
  const catalog = JSON.parse(fs.readFileSync(path.join(PYQ_DIR, 'tags.json'), 'utf8'))
  const index = JSON.parse(fs.readFileSync(path.join(PYQ_DIR, 'question-tags.json'), 'utf8'))
  const labels = new Map()
  for (const subjects of Object.values(catalog.papers)) for (const subject of subjects) {
    labels.set(subject.id, subject.label)
    for (const topic of subject.topics) { labels.set(topic.id, topic.label); for (const micro of topic.microTopics) labels.set(micro.id, micro.label) }
  }
  return { labels, assignments: index.papers }
})()
const LETTERS = ['a', 'b', 'c', 'd', 'e']
const flat = (t) => String(t).replace(/\s+/g, ' ').trim()
const cut = (t, n) => (t.length > n ? `${t.slice(0, t.lastIndexOf(' ', n - 1) > n * 0.6 ? t.lastIndexOf(' ', n - 1) : n - 1)}…` : t)
const paras = (t) => String(t).split(/\r?\n/).map((x) => x.trim()).filter(Boolean)
const SSR_CSS = '<style>.ssr{max-width:760px;margin:0 auto;padding:24px 18px;font:16px/1.6 system-ui,sans-serif}.ssr nav{font-size:14px;margin-bottom:12px}.ssr h1{font-size:24px;line-height:1.3}.ssr ol{padding-left:24px}.ssr li{margin:4px 0}.ssr .ssr-ans{font-weight:600}.ssr img{max-width:100%;height:auto}.ssr table{border-collapse:collapse}.ssr td,.ssr th{border:1px solid #999;padding:4px 8px}.ssr blockquote{margin:12px 0;padding-left:14px;border-left:3px solid #999}</style>'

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
const tableHtml = (t) => `<table><thead><tr>${t.columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`

// writes every question page and year page of one paper; returns [question routes to index, year routes]
function writePaper(paper, files, otherYears = new Set()) {
  const parts = files.map(readPaper)
  const data = { questions: parts.flatMap((p) => p.questions) }
  const passages = Object.assign({}, ...parts.map((p) => p.passages || {}))
  // the same subject and topic the app shows: its tag file first, the question's own fields after
  for (const q of data.questions) {
    const tag = TAGS.assignments[paper]?.[q.id]
    q.subject = TAGS.labels.get(tag?.subjectId) || q.subject || ''
    q.topic = TAGS.labels.get(tag?.microTopicId || q.microTopicId) || q.topic || ''
  }
  const csat = paper === 'csat'
  const label = csat ? ' CSAT' : ''
  const byYear = {}
  for (const q of data.questions) if (questionPath(q.id)) (byYear[q.year] ??= []).push(q)
  const years = Object.keys(byYear).sort((a, b) => b - a)
  const questionRoutes = []
  const yearRoutes = []
  const paperCrumb = csat ? ['CSAT PYQs', '/prelims/pyq?paper=csat'] : ['Prelims PYQs', '/prelims/pyq']
  for (const year of years) {
    const list = byYear[year].sort((a, b) => (a.num ?? 1e9) - (b.num ?? 1e9))  // unnumbered ones keep their order
    const yearRoute = yearPath(year, paper)
    list.forEach((q, i) => {
      const route = questionPath(q.id)
      const ans = LETTERS.indexOf(q.answer)
      const ex = explain[q.id]
      const exParas = ex ? (Array.isArray(ex) ? ex : [ex]).flatMap(paras) : []
      const passage = q.passage && passages[q.passage]
      const qName = (x) => (x.num != null ? `Question ${x.num}` : 'question')
      const trail = [['UPSCAtlas', '/'], paperCrumb, [`${year}${label} paper`, yearRoute], [q.num != null ? `Question ${q.num}` : 'Question', route]]
      const prev = list[i - 1], next = list[i + 1]
      const source = q.answer_note || `Source: ${KEY_LABEL[q.answer_src] || 'answer key'}.`
      const body = `<article class="ssr">${crumbHtml(trail.slice(0, 3))}
<h1>UPSC Prelims ${year}, ${paperName(paper, year)}${q.num != null ? `, Question ${q.num}` : ''}</h1>
<p>${esc([subjectName(q.subject), q.topic].filter(Boolean).join(' · '))}</p>
${passage ? `<h2>Passage</h2>\n<blockquote>${paras(passage).map((x) => `<p>${esc(x)}</p>`).join('\n')}</blockquote>\n` : ''}${paras(q.stem).map((x) => `<p>${esc(x)}</p>`).join('\n')}
${q.table ? tableHtml(q.table) : ''}${q.img ? `<p><img src="/data/pyq/${esc(q.img)}" alt="Figure for UPSC Prelims ${year}${label} question ${q.num}" loading="lazy" /></p>` : ''}
<ol type="a">${q.options.map((o) => `<li>${esc(flat(o))}</li>`).join('')}</ol>
${ans >= 0 ? `<p class="ssr-ans">Answer: (${q.answer}) ${esc(flat(q.options[ans]))}</p><p><small>${esc(source)}</small></p>` : `<p>${esc(q.answer_note || 'The answer key for this question is not available.')}</p>`}
${exParas.length ? `<h2>Explanation</h2>\n${exParas.map((x) => `<p>${esc(x)}</p>`).join('\n')}` : ''}
<p>${prev ? `<a href="${questionPath(prev.id)}">← Previous ${qName(prev)}</a> · ` : ''}<a href="${yearRoute}">All ${year}${label} questions</a>${next ? ` · <a href="${questionPath(next.id)}">Next ${qName(next)} →</a>` : ''}</p>
</article>`
      // a comprehension question's own words are generic ("Which of the following is the most logical inference…"): add the passage's start
      const lead = flat(q.stem).length < 90 && passage ? `${flat(q.stem)} Passage: ${cut(flat(passage), 100)}` : cut(flat(q.stem), 150)
      const description = `${lead} Answer and explanation for UPSC Prelims ${year}${label}${q.num != null ? ` Q${q.num}` : ''}.`
      write(route, shellWith({ title: questionTitle(q), description, url: SITE + route, body, jsonld: crumbs(trail), noindex: ans < 0 }))
      if (ans >= 0) questionRoutes.push(route)
    })
    // 1993 and 1994 survive only in part; a year with only a handful of questions is too thin to put forward to Google
    const partial = paper === 'gs' && ['1993', '1994'].includes(String(year))
    // 1990-1992 leave out the questions held in data/pyq/held-1990-1992.json, so they are not "all" of the paper
    const all = csat || Number(year) > 1994 ? `All ${list.length} questions` : `${list.length} questions`
    const whole = csat ? 'Civil Services Aptitude Test (CSAT, GS Paper II)' : Number(year) < 2011 ? 'General Studies paper' : 'General Studies Paper I'
    const body = `<article class="ssr">${crumbHtml([['UPSCAtlas', '/'], paperCrumb])}
<h1>UPSC Prelims ${year}${label} Question Paper: ${paperName(paper, year)}</h1>
<p>${partial ? `The ${list.length} questions we have from the ${year} UPSC Civil Services Prelims ${whole} (the archive for 1993 and 1994 is incomplete)` : `${all} from the ${year} UPSC Civil Services Prelims ${whole}`}, each with the answer and an explanation where one is known.</p>
<ol>${list.map((q) => `<li${q.num != null ? ` value="${q.num}"` : ''}><a href="${questionPath(q.id)}">${esc(cut(flat(q.stem), 110))}</a> <small>${esc([subjectName(q.subject), csat ? q.topic : ''].filter(Boolean).join(', '))}</small></li>`).join('\n')}</ol>
<p>Other years: ${years.filter((y) => y !== year).map((y) => `<a href="${yearPath(y, paper)}">${y}</a>`).join(' · ')}</p>
${otherYears.has(year) ? `<p><a href="${yearPath(year, csat ? 'gs' : 'csat')}">${year} ${csat ? 'GS Paper I' : 'CSAT'} questions</a></p>` : ''}
</article>`
    const thin = list.length < 20
    write(yearRoute, shellWith({
      title: yearTitle(year, paper), url: SITE + yearRoute, body, noindex: thin,
      description: `${partial ? `${list.length} questions` : all} from the UPSC Prelims ${year} ${csat ? 'CSAT (GS Paper II)' : paperName(paper, year)}, with answers and explanations, topic by topic. Free.`,
      jsonld: crumbs([['UPSCAtlas', '/'], paperCrumb, [`${year}${label} paper`, yearRoute]]),
    }))
    if (!thin) yearRoutes.push(yearRoute)
  }
  return [questionRoutes, yearRoutes]
}
const yearsOf = (file) => new Set(readPaper(file).questions.map((q) => String(q.year)))
const [gsRoutes, gsYears] = writePaper('gs', ['gs.json', 'cse-1995-2010.json'], yearsOf('csat.json'))
const [csatRoutes, csatYears] = writePaper('csat', ['csat.json'], yearsOf('gs.json'))
const before2011 = (r) => Number(r.split('/')[3]) < 2011

// ---- sitemaps: an index pointing to one file for the main pages and one per paper's question pages ----
const today = new Date().toISOString().slice(0, 10)
const urlset = (rows) => '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  rows.map(([route, priority]) => `  <url><loc>${SITE}${route}</loc><lastmod>${today}</lastmod><priority>${priority.toFixed(1)}</priority></url>`).join('\n') + '\n</urlset>\n'
const MAPS = {
  'sitemap-pages.xml': [...PAGES.map(([route, , priority]) => [route, priority]), ...[...gsYears, ...csatYears].map((r) => [r, 0.7])],
  'sitemap-gs-questions.xml': gsRoutes.filter((r) => !before2011(r)).map((r) => [r, 0.5]),
  'sitemap-gs-1991-2010-questions.xml': gsRoutes.filter(before2011).map((r) => [r, 0.4]),
  'sitemap-csat-questions.xml': csatRoutes.map((r) => [r, 0.5]),
}
for (const [f, rows] of Object.entries(MAPS)) fs.writeFileSync(path.join(DIST, f), urlset(rows))
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  Object.keys(MAPS).map((f) => `  <sitemap><loc>${SITE}/${f}</loc><lastmod>${today}</lastmod></sitemap>`).join('\n') +
  '\n</sitemapindex>\n')

fs.writeFileSync(path.join(DIST, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)

console.log(`seo: ${PAGES.length} pages, ${NOINDEX.length} noindex pages, ${gsYears.length}+${csatYears.length} year papers, ${gsRoutes.filter((r) => !before2011(r)).length} GS 2011+ + ${gsRoutes.filter(before2011).length} GS 1990-2010 + ${csatRoutes.length} CSAT question pages to index, sitemaps, robots.txt`)
