// The site's pages: the top menu, the phone menu and the search all read this list.
export const NAV = [
  { to: '/prelims', label: 'Prelims', hint: 'PYQs, tests, practice games, tricks, planner', items: [
    ['/prelims/pyq', 'Previous year questions', 'GS + CSAT, tests and sub-topic sets'],
    ['/prelims/daily', 'Daily 10', 'Ten questions a day. Then it roasts your score'],
    ['/prelims/revise', 'Revise today', 'Your mistakes come back until you know them'],
    ['/prelims/practice', 'Practice games', 'Maps, Polity and Economy'],
    ['/prelims/open-mocks', 'Open mocks', 'Institutes’ mocks near you: dates, timings, cities'],
    ['/prelims/active-recall', 'Active Recall', 'Chapter-wise self-test'],
    ['/prelims/tricks', 'Elimination tricks', '48 tricks tested on PYQs'],
    ['/prelims/analysis', 'PYQ trend analysis', 'Weightage, static vs current, micro-topics'],
    ['/prelims/csat', 'CSAT guide', '24 lessons, reading tricks, how the paper changed'],
    ['/prelims/planner', 'Syllabus tracker & planner', 'Status, revisions, daily plan'],
    ['/prelims/syllabus', 'Syllabus', 'Prelims and Mains, paper by paper'],
  ] },
  { to: '/mains', label: 'Mains', hint: 'GS PYQs 2011–2026 by syllabus, year, theme and subject', items: [
    ['/mains', 'Syllabus tree', 'Pointer → micro-theme → questions'],
    ['/mains?view=year', 'Year-wise', 'Each year in paper order'],
    ['/mains?view=theme', 'Theme-wise', 'Questions grouped by theme'],
    ['/mains?view=subject', 'Subject-wise', 'History, polity, economy and more'],
    ['/prelims/syllabus?stage=mains', 'Mains syllabus', 'GS I–IV, Essay and Optional'],
  ] },
  { to: '/essentials', label: 'Essentials', hint: 'Maps, timelines, defence', items: [
    ['/geography', 'Geography in 3D', 'Plates, volcanoes, earthquakes, latitude'],
    ['/essentials/maps/learn', 'Learn the map', 'A few places at a time, then tested'],
    ['/essentials/maps/india', 'India Atlas', 'States, rivers, parks, passes'],
    ['/essentials/maps/world', 'World Atlas', 'Countries, straits, seas, places in news'],
    ['/essentials/timeline', 'Ancient & Medieval timeline', 'Kingdoms with maps'],
    ['/essentials/modern-history', 'Modern India timeline', '1498 to 1950, year by year'],
    ['/essentials/environment', 'Environment conventions', 'Summits, treaties and COPs'],
    ['/essentials/defence', 'Defence technology', 'Missiles, aircraft, navy, space'],
    ['/essentials/economy', 'Economy: what leads to what', 'Repo, CRR, rupee, inflation, step by step'],
    ['/essentials/museum', 'Art & Culture museum', 'Walk through 19 halls in 3D'],
    ['/essentials/polity', 'Polity: how it works', 'Bills, elections, emergencies, step by step'],
    ['/essentials/look-alikes', 'Look-alikes', 'What UPSC swaps, compared in pictures'],
    ['/essentials/species', 'Species Atlas', 'Animals and plants: photo, status, where they live'],
  ] },
  { to: '/notes', label: 'Notes', hint: 'Your notes and mistakes notebook' },
  { to: '/groups', label: 'Groups', hint: 'Private study groups: progress and resources' },
  { to: '/about', label: 'About', hint: 'About UPSCAtlas' },
]

// CSAT lessons in the order of the lesson list: maths, reasoning, reading (titles as in csatLessons/<id>.js; checked by scripts/check_csat_lessons.mjs)
export const CSAT_LESSONS = [
  ['digits', 'Digits and forming numbers'], ['number-system', 'Number system and properties'],
  ['divisibility', 'Divisibility, remainders, HCF and LCM'], ['unit-digits', 'Unit digits and powers'],
  ['counting', 'Counting, arrangements and probability'], ['equations', 'Equations and simplification'],
  ['percentages', 'Percentages, profit and interest'], ['ratio-average', 'Ratios, averages, ages and mixtures'],
  ['speed', 'Speed, time and distance'], ['work', 'Time and work, pipes and tanks'],
  ['geometry', 'Geometry, area and units'], ['data', 'Charts and tables'],
  ['data-sufficiency', 'Data sufficiency'], ['statements', 'Statements, conclusions, syllogisms and inequalities'],
  ['puzzles', 'Puzzles, ranking and arrangements'], ['coding', 'Coding and decoding'],
  ['series', 'Number and letter series'], ['relations-directions', 'Blood relations and directions'],
  ['clocks-calendars', 'Clocks and calendars'], ['non-verbal', 'Cubes, cuts and figures'],
  ['inference', 'Inference'], ['assumption', 'Assumption'],
  ['main-idea', 'Main idea, message and tone'], ['implication', 'Implication and practical suggestion'],
]

// other words people type for a page
const WORDS = {
  '/prelims/pyq': 'pyq pyqs previous year papers test mock quiz question bank gs csat',
  '/prelims/daily': 'daily quiz today ten questions challenge streak leaderboard',
  '/prelims/revise': 'revision revise mistakes wrong answers spaced repetition today review again',
  '/prelims/practice': 'game games map polity quiz play',
  '/prelims/open-mocks': 'open mock mocks test offline online institute coaching centre city all india simulator omr prelims',
  '/prelims/active-recall': 'recall revision flashcards questions chapter polity geography history environment',
  '/prelims/tricks': 'elimination guess guessing tricks logic',
  '/prelims/analysis': 'trend analysis weightage pattern cutoff',
  '/prelims/csat': 'csat aptitude maths reasoning comprehension paper 2',
  '/prelims/planner': 'planner tracker plan timetable revision today schedule progress',
  '/prelims/syllabus': 'syllabus optional topics',
  '/mains': 'mains answer writing gs1 gs2 gs3 gs4 ethics',
  '/essentials/maps/learn': 'map maps mapping lessons learn seas straits countries rivers passes step by step',
  '/essentials/maps/india': 'map maps atlas rivers national parks states passes ramsar tiger reserves dams',
  '/essentials/maps/world': 'map maps atlas countries straits seas places in news',
  '/essentials/timeline': 'history timeline dynasties kings kingdoms mughal gupta maurya',
  '/essentials/modern-history': 'history timeline freedom struggle british governor general acts congress',
  '/essentials/environment': 'climate cop unfccc cbd conventions treaties summit',
  '/essentials/economy': 'economy economics rbi repo crr slr inflation rupee bond yield deficit monetary fiscal policy',
  '/essentials/polity': 'polity how it works process bill money bill joint sitting amendment ordinance budget president election impeachment speaker no confidence defection judge collegium emergency president rule finance commission gst council governor majority removal mercy',
  '/essentials/species': 'species atlas vulture cites animals birds plants wildlife iucn red list endangered vulnerable schedule wildlife protection act gharial bustard tiger dugong photo quiz in news environment',
  '/essentials/look-alikes': 'look alikes lookalikes difference between compare confusing pairs versus vs money bill ngt cpcb fdi fpi writs temples hydrogen lpg lng cng png aqi naqi aqli safar naaqs mfn gsp pta fta ceca cepa customs union trade deal',
  '/geography': 'geography 3d physical earth',
  '/essentials/defence': 'defence defense missiles drdo aircraft submarine navy army space',
  '/notes': 'notes bookmarks mistakes notebook',
  '/groups': 'friends group study together',
}

export const SITE_PAGES = [
  { to: '/', title: 'Home', note: '' },
  ...NAV.flatMap((n) => [
    ...(n.items ? [{ to: n.to, title: n.label, note: n.hint }] : [{ to: n.to, title: n.label, note: n.hint, words: WORDS[n.to] }]),
    ...(n.items || []).map(([to, title, note]) => ({
      to, title: n.to === '/mains' && title !== 'Mains syllabus' ? `Mains PYQs: ${title.toLowerCase()}` : title, note, words: WORDS[to],
    })),
  ]),
  { to: '/prelims/practice/polity', title: 'Polity Recall', note: 'Articles, Amendments, Parts, Schedules', words: 'constitution article amendment schedule part game' },
  { to: '/prelims/practice/which-box', title: 'Which box?', note: 'Economy card game', words: 'economy game budget revenue capital receipt expenditure current account capital account balance of payments gdp bank asset liability direct indirect tax sort' },
  { to: '/essentials/maps/india/practice', title: 'Map practice: India', note: 'Timed map game', words: 'game quiz locate' },
  { to: '/essentials/maps/world/practice', title: 'Map practice: World', note: 'Timed map game', words: 'game quiz locate' },
  { to: '/geography/earth-and-sun', title: 'The Earth and the Sun', note: 'Geography in 3D', words: 'solar system planets rotation revolution tilt axis seasons orbit perihelion aphelion leap year day night' },
  { to: '/geography/latitude-longitude', title: 'Latitude, longitude and time', note: 'Geography in 3D', words: 'globe equator tropic cancer capricorn meridian greenwich ist time zone date line solstice equinox seasons' },
  { to: '/geography/inside-the-earth', title: 'Inside the Earth', note: 'Geography in 3D', words: 'interior layers crust mantle core lithosphere asthenosphere moho gutenberg lehmann earthquake seismic waves shadow zone richter mercalli focus epicentre magnetic field' },
  { to: '/geography/plates', title: 'Moving continents and plates', note: 'Geography in 3D', words: 'plate tectonics continental drift wegener pangaea sea floor spreading convection divergent convergent transform boundary subduction trench rift valley graben fault fold block dome mountains himalayas island arc hotspot hawaii mesosaurus' },
  { to: '/geography/minerals', title: 'Minerals: why are they all different?', note: 'Geography in 3D', words: 'rocks minerals quartz feldspar mica calcite talc diamond graphite mohs scale hardness streak cleavage fracture lustre crystal silicate ore bauxite hematite magnetite monazite hydrothermal vein' },
  { to: '/geography/igneous', title: 'Igneous rocks: born of fire', note: 'Geography in 3D', words: 'rocks igneous intrusive extrusive plutonic volcanic magma lava granite basalt gabbro rhyolite pegmatite obsidian pumice tuff porphyry silica acidic basic deccan trap black soil regur' },
  { to: '/geography/sedimentary', title: 'Sedimentary rocks: made in layers', note: 'Geography in 3D', words: 'rocks sedimentary weathering lithification compaction cementation sandstone shale conglomerate breccia limestone chalk loess coal peat lignite bituminous anthracite gondwana rock salt halite fossil petroleum shale gas porosity permeability aquifer' },
  { to: '/geography/metamorphic', title: 'Metamorphic rocks: changed, not melted', note: 'Geography in 3D', words: 'rocks metamorphic metamorphism contact regional dynamic thermal foliation lineation banding recrystallisation marble quartzite slate phyllite schist gneiss graphite' },
  { to: '/geography/rock-cycle', title: 'The rock cycle', note: 'Geography in 3D', words: 'rocks rock cycle igneous sedimentary metamorphic subduction melting weathering hutton phosphorus' },
  { to: '/geography/volcano', title: 'How a volcano works', note: 'Geography in 3D', words: 'volcanoes magma lava eruption ring of fire barren island ash crater' },
  { to: '/geography/volcano-types', title: 'Kinds of volcano', note: 'Geography in 3D', words: 'types volcanoes shield composite cinder cone lava dome caldera fissure deccan traps basalt' },
  { to: '/geography/magma-bodies', title: 'Magma below the ground', note: 'Geography in 3D', words: 'intrusive landforms batholith dyke sill laccolith lopolith phacolith granite igneous' },
  { to: '/account', title: 'My progress', note: 'Tests, accuracy, streaks, leaderboards', words: 'account sign in login profile streak leaderboard rank' },
  { to: '/prelims/csat/check', title: 'CSAT check', note: '15 questions, a level for each part', words: 'csat test level weak strong maths reasoning comprehension diagnostic' },
  { to: '/prelims/csat/facts', title: 'CSAT facts to know by heart', note: 'Primes, squares, digit counts, clocks, cubes', words: 'csat formula formulas shortcuts maths tables fractions percentages prime numbers calendar' },
  ...CSAT_LESSONS.map(([id, title]) => ({ to: `/prelims/csat/learn/${id}`, title, note: 'CSAT lesson', words: 'csat lesson' })),
]

// pages that match what was typed: every word must start a word of the title, note or the extra words; titles first
export function searchPages(query, limit = 7) {
  const q = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  if (!q.length) return []
  const has = (text, w) => ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, ' ')}`.includes(` ${w}`)
  return SITE_PAGES.map((p, i) => {
    let score = 0
    for (const w of q) {
      if (has(p.title, w)) score += 3
      else if (p.words && has(p.words, w)) score += 2
      else if (has(p.note, w)) score += 1
      else return null
    }
    return { p, score: score / q.length, i }
  }).filter(Boolean).sort((a, b) => b.score - a.score || a.i - b.i).slice(0, limit).map((x) => x.p)
}
