// Builds public/data/mains/mains.json for the Mains page from the archive in data/pyq/archived-exams/upsc-cse-mains:
// the year-wise papers (question order and numbers), the topic archive (broad theme and marks per question) and
// syllabus-pointers.json (each GS syllabus pointer and its micro-themes). Run: node scripts/mains.mjs
//
// Year-wise questions get their broad theme from the topic archive (same year, same or nearly the same wording).
// Micro-themes are matched by keywords, choosing only among the micro-themes of the question's broad theme;
// a question with no clear keyword match keeps its broad theme and no micro-theme rather than a guess.
import fs from 'node:fs'
import path from 'node:path'

const SRC = 'data/pyq/archived-exams/upsc-cse-mains'
const OUT = 'public/data/mains'
const read = (f) => JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8'))

const pointers = read('syllabus-pointers.json').pointers
const themes = read('themes.json').themes
const themeById = Object.fromEntries(themes.map((t) => [t.id, t]))
const PAPER = { 'GS I': 1, 'GS II': 2, 'GS III': 3, 'GS IV': 4 }
const CASE = 'mains-ethical-decision-making-in-case-studies'

// extra keywords per micro-theme (on top of the words in its name)
const KW = {
  'Temple architecture': 'temple nagara dravida vesara shikhara gopuram', 'Rock-cut architecture': 'rock cave ajanta ellora chaitya vihara',
  'Indo-Islamic architecture': 'mughal sultanate dome minaret islamic', 'Sculpture and iconography': 'sculpture gandhara mathura bronze chola iconograph',
  'Painting traditions': 'painting miniature mural', 'Performing arts': 'dance music theatre classical folk',
  'Bhakti and Sufi traditions': 'bhakti sufi saint kabir', 'Buddhist and Jain art': 'buddhis jain stupa', 'Indian literary traditions': 'literature sanskrit tamil sangam poet',
  'Ancient civilisations': 'harappa indus vedic civilisation civilization', 'Sources of Indian history': 'inscription source archaeolog coin',
  'Expansion of British rule': 'east india company british expansion subsidiary', 'Colonial administration': 'colonial administration civil service governor',
  'Economic impact of colonialism': 'drain deindustrial handicraft famine colonial economy', 'Social and religious reform': 'reform brahmo samaj arya reformer',
  'Education and the Indian renaissance': 'education renaissance press', 'Revolt of 1857': '1857 revolt mutiny', 'Peasant and tribal resistance': 'peasant tribal revolt uprising',
  'Early nationalism and Swadeshi': 'moderate extremist swadeshi congress partition bengal', 'Gandhian mass movements': 'gandhi non cooperation civil disobedience quit india satyagraha',
  'Revolutionary nationalism': 'revolutionar bhagat ghadar', 'Women in the national movement': 'women national movement freedom', 'Partition and independence': 'partition independence cabinet mission mountbatten',
  'Integration of princely states': 'princely states integration patel', 'Linguistic reorganisation': 'linguistic reorganisation states', 'Nation building after independence': 'nation building consolidation',
  'Industrial Revolution': 'industrial revolution', 'Political revolutions': 'french revolution american revolution russian', 'Political ideologies': 'socialism communism capitalism fascism nazism ideolog',
  'Imperialism and colonial expansion': 'imperialism colonial africa scramble', 'World wars and boundary changes': 'world war treaty versailles boundar', 'Decolonisation': 'decoloni independence movement africa asia',
  'Unity and diversity': 'diversity unity pluralism', 'Caste and social mobility': 'caste mobility sanskriti', 'Family, marriage and kinship': 'family marriage kinship joint',
  "Women's movements": 'women feminis', 'Gender and unpaid work': 'gender unpaid care work', 'Population growth and fertility': 'population fertility', 'Ageing and demographic dividend': 'ageing aged elderly demographic dividend',
  'Poverty and social exclusion': 'poverty exclusion', 'Migration': 'migration migrant', 'Urbanisation and slums': 'urbanisation urbanization slum cities', 'Urban infrastructure and planning': 'smart cities urban planning',
  'Globalisation and family life': 'globalisation family', 'Cultural change and local identity': 'culture identity', 'Globalisation and work': 'globalisation work employment',
  'Dalit empowerment': 'dalit scheduled caste', 'Tribal identity and integration': 'tribal tribe adivasi', 'Communalism': 'communal', 'Regionalism': 'regionalism regional', 'Indian secularism': 'secular',
  'Geomorphology': 'landform geomorpholog plate', 'Atmospheric circulation': 'jet stream wind pressure circulation', 'Indian monsoon': 'monsoon', 'Climate variability': 'el nino la nina climate variability',
  'Ocean currents and tides': 'ocean current tide salinity', 'Marine ecosystems': 'coral marine', 'Water resources': 'water groundwater river aquifer', 'Mineral distribution': 'mineral mining',
  'Energy resources': 'coal petroleum energy oil gas', 'Agricultural location factors': 'agricultur crop', 'Industrial location and regional shifts': 'industr location', 'Geography of services': 'services',
  'Earthquakes and tectonics': 'earthquake tectonic', 'Volcanism': 'volcan', 'Tsunamis': 'tsunami', 'Tropical cyclones': 'cyclone', 'Landslides and erosion': 'landslide erosion',
  'Glaciers and river systems': 'glacier himalayan river', 'Desertification': 'desert', 'Changing vegetation and wildlife distribution': 'vegetation wildlife flora fauna',
  'Constituent Assembly and constitutional evolution': 'constituent assembly', 'Preamble and constitutional values': 'preamble', 'Fundamental rights': 'fundamental right article 14 article 19 article 21 privacy',
  'Directive principles and duties': 'directive principle fundamental duties', 'Amendment process and basic structure': 'amendment basic structure',
  'Legislative and administrative relations': 'centre state relation', 'Fiscal federalism': 'fiscal federalism gst finance commission', 'Cooperative and competitive federalism': 'cooperative federalism competitive',
  'Emergency provisions and federal balance': 'emergency article 356 president rule', 'Panchayati Raj': 'panchayat gram sabha', 'Urban local bodies': 'municipal urban local bodies', 'Local finances and devolution': 'devolution local',
  'Judicial review and activism': 'judicial review activism', 'Institutional checks and balances': 'separation powers checks balances', 'Alternative dispute resolution': 'arbitration mediation lok adalat dispute',
  'Comparative rights and constitutional safeguards': 'compare constitution usa uk', 'Parliamentary and presidential systems': 'parliamentary presidential westminster',
  'Parliamentary committees': 'committee', 'Presiding officers': 'speaker chairman', 'Legislative privileges': 'privilege', 'Anti-defection law': 'defection tenth schedule', 'Bicameralism': 'rajya sabha council bicameral',
  'Legislative oversight and debate': 'parliament debate question hour oversight', 'President and Governor': 'president governor', 'Prime Minister and Council of Ministers': 'prime minister cabinet council ministers',
  'Judicial appointments and independence': 'collegium appointment judges', 'Judicial reforms and access to justice': 'pendency justice courts reform', 'Pressure groups and political influence': 'pressure group lobby',
  'Electoral disqualifications': 'disqualif criminal', 'Campaign finance': 'electoral bond funding finance', 'Electoral offences and reforms': 'election electoral reform simultaneous',
  'Election Commission': 'election commission', 'Finance Commission': 'finance commission', 'CAG and public audit': 'cag comptroller audit', 'Public Service Commissions': 'public service commission upsc',
  'Statutory commissions': 'commission human rights nhrc women', 'Sectoral regulators': 'regulator regulatory', 'Tribunals and quasi-judicial bodies': 'tribunal quasi',
  'Policy design and targeting': 'targeting scheme design', 'Implementation challenges': 'implementation', 'Monitoring and evaluation': 'monitoring evaluation',
  'NGOs and civil society': 'ngo civil society', 'Self-help groups': 'self help group shg', 'Community participation': 'community participation', 'Development finance and donors': 'donor foreign contribution',
  'Women and child protection': 'women child', 'Disability rights': 'disab', 'Welfare of senior citizens': 'senior elderly', 'SC and ST safeguards': 'scheduled castes scheduled tribes', 'Minority welfare': 'minorit',
  'Primary healthcare': 'health primary', 'Health financing and access': 'health insurance ayushman', 'School education': 'school education', 'Higher education': 'higher education university', 'Skill development': 'skill',
  'Poverty measurement': 'poverty line estimate', 'Poverty alleviation': 'poverty alleviation', 'Hunger and malnutrition': 'hunger malnutrition nutrition stunting',
  'E-governance': 'e-governance digital governance', 'Digital exclusion': 'digital divide', 'Citizen charters': 'citizen charter', 'Right to information': 'rti right to information', 'Social audits': 'social audit',
  'Political neutrality': 'neutral', 'Civil service reforms': 'civil service reform lateral', 'Bureaucratic accountability': 'bureaucra accountab',
  'India–Pakistan': 'pakistan', 'India–China': 'china chinese', 'India–Bangladesh': 'bangladesh', 'Himalayan neighbours': 'nepal bhutan', 'Indian Ocean neighbours': 'sri lanka maldives indian ocean', 'India–Myanmar': 'myanmar',
  'India–US relations': 'usa united states america', 'India–Russia relations': 'russia', 'India and West Asia': 'west asia gulf israel iran saudi', 'India and Africa': 'africa',
  'Indo-Pacific partnerships': 'indo-pacific quad japan australia asean', 'South Asian regionalism': 'saarc bimstec south asia', 'Multilateral groupings': 'brics sco g20 g-20',
  'Great power rivalry': 'rivalry power', 'Geopolitical conflicts and Indian interests': 'conflict war ukraine', 'Trade and sanctions': 'sanction tariff', 'Indian diaspora': 'diaspora', 'Overseas worker protection': 'overseas worker',
  'UN system and reforms': 'united nations security council un', 'International financial institutions': 'imf world bank', 'WTO and global trade rules': 'wto trade', 'Global health institutions': 'who health',
  'Economic planning': 'planning niti five year', 'Growth measurement': 'gdp growth', 'Employment and jobless growth': 'jobless employment', 'Savings and capital formation': 'savings investment capital formation',
  'Banking and credit': 'bank credit npa', 'Inflation and monetary policy': 'inflation monetary rbi', 'Financial inclusion': 'financial inclusion', 'Income inequality': 'inequality', 'Informal employment': 'informal unorganised',
  'Women in the workforce': 'women labour force female', 'Tax reforms': 'tax gst', 'Government expenditure': 'expenditure spending subsid', 'Fiscal deficit and public debt': 'fiscal deficit debt frbm', 'Budgeting methods': 'budget',
  'Cropping patterns': 'cropping pattern', 'Crop diversification': 'diversification', 'Irrigation systems': 'irrigation', 'Farm water efficiency': 'drip micro irrigation water', 'Agricultural marketing': 'apmc market e-nam',
  'Storage and logistics': 'storage warehouse logistic', 'Digital agriculture': 'digital technology agriculture', 'Farm subsidies': 'subsid fertiliser fertilizer', 'MSP and procurement': 'msp minimum support procurement',
  'Public distribution system': 'pds public distribution ration', 'Buffer stocks': 'buffer', 'Food security': 'food security', 'Agricultural technology missions': 'mission technology', 'Dairy and livestock economics': 'dairy livestock animal fisher',
  'Food processing clusters': 'food processing', 'Cold chains': 'cold chain', 'Value addition and supply chains': 'supply chain value',
  'Tenancy reforms': 'tenancy tenant', 'Land redistribution': 'land reform redistribution ceiling', 'Fragmentation and consolidation': 'fragment consolidation holdings',
  'Liberalisation and trade': 'liberalis liberaliz reform 1991 trade', 'Manufacturing policy': 'manufactur make in india', 'MSME competitiveness': 'msme small', 'Foreign investment': 'fdi foreign investment',
  'Power sector': 'power electricity discom', 'Renewable energy infrastructure': 'solar wind renewable', 'Road and rail connectivity': 'road rail railway highway', 'Ports and inland waterways': 'port waterway shipping', 'Civil aviation': 'aviation airport',
  'Public–private partnerships': 'ppp public private', 'Infrastructure financing': 'infrastructure financ', 'Project risk management': 'project',
  'Medical technologies': 'medical vaccine drug', 'Nuclear technology': 'nuclear', 'Clean energy technologies': 'hydrogen battery clean energy', 'Automation and employment': 'automation',
  'Indigenous defence technology': 'defence indigenous', 'Research and innovation ecosystem': 'research innovation r&d', 'Technology transfer': 'technology transfer',
  'Space exploration': 'space isro mission moon mars', 'Satellite applications': 'satellite', 'Artificial intelligence': 'artificial intelligence ai', 'Robotics': 'robot', 'Quantum computing': 'quantum', 'Nanotechnology': 'nano',
  'Biotechnology and genetic engineering': 'biotech genetic gene genome', 'Intellectual property rights': 'patent intellectual property ipr',
  'Biodiversity conservation': 'biodiversity conservation', 'Forest and wildlife management': 'forest wildlife', 'Wetlands and coastal ecosystems': 'wetland mangrove coastal', 'Air pollution': 'air pollution', 'Water pollution': 'water pollution ganga',
  'Waste management': 'waste plastic', 'Environmental impact assessment': 'impact assessment eia', 'Climate mitigation': 'emission carbon mitigation net zero', 'Climate adaptation': 'adaptation resilien',
  'Flood management': 'flood', 'Drought management': 'drought', 'Cyclone preparedness': 'cyclone', 'Earthquake resilience': 'earthquake', 'Landslide risk reduction': 'landslide', 'Early warning systems': 'early warning',
  'Community-based disaster management': 'community', 'Rehabilitation and reconstruction': 'rehabilit reconstruct',
  'Left-wing extremism': 'left wing naxal maoist', 'Development and displacement': 'displacement development', 'Counter-insurgency and rehabilitation': 'insurgen north east',
  'Cross-border terrorism': 'terror cross border', 'Radicalisation': 'radical', 'State-sponsored security threats': 'state actors non-state', 'Cybersecurity': 'cyber', 'Social media and internal security': 'social media',
  'Critical information infrastructure': 'critical infrastructure', 'Money laundering': 'money laundering', 'Land border management': 'border', 'Coastal security': 'coastal maritime', 'Drug trafficking': 'drug narco',
  'Terror financing and organised crime': 'organised crime organized financing', 'Central armed police forces': 'armed police capf', 'Intelligence coordination': 'intelligence', 'Investigative agencies': 'cbi nia investigat',
  'Determinants of ethical conduct': 'determinant ethics', 'Means and ends': 'means ends', 'Private and public morality': 'private public morality', 'Lessons from leaders and reformers': 'leader reformer lives',
  'Family and value formation': 'family values', 'Education and moral development': 'education moral', 'Attitude formation': 'attitude', 'Attitude and behaviour': 'behaviour behavior', 'Moral and political attitudes': 'political attitude',
  'Social influence and persuasion': 'persuasion influence', 'Integrity': 'integrity', 'Impartiality and non-partisanship': 'impartial partisan', 'Objectivity': 'objectiv', 'Dedication to public service': 'dedication',
  'Empathy and compassion': 'empathy compassion', 'Tolerance': 'tolerance', 'Components of emotional intelligence': 'emotional intelligence', 'Emotional regulation': 'emotion', 'Emotional intelligence in administration': 'emotional intelligence administ',
  'Indian moral thinkers': 'gandhi buddha kautilya tagore vivekananda', 'Western moral philosophers': 'plato aristotle kant socrates', 'Interpretation of ethical quotations': 'quote quotation means to you',
  'Conflict of interest': 'conflict of interest', 'Conscience and rule of law': 'conscience', 'Administrative accountability': 'accountab', 'Ethical leadership': 'leadership', 'Ethics in international relations': 'international',
  'Ethics of funding': 'funding', 'Corporate governance': 'corporate', 'Public service and trusteeship': 'trustee', 'Transparency and RTI': 'transparen rti', 'Codes of conduct and ethics': 'code of conduct code of ethics',
  'Work culture': 'work culture', 'Service delivery ethics': 'service delivery', 'Use of public funds': 'public funds', 'Corruption and whistleblowing': 'corruption whistle',
  'Political interference': 'political pressure', 'Professional misconduct': 'misconduct', 'Workplace discrimination': 'discriminat harass', 'Whistleblower dilemmas': 'whistle', 'Development versus environment': 'environment development',
  'Crisis leadership': 'crisis disaster', 'Business ethics': 'business company', 'Technology and privacy': 'privacy technology', 'Allocation of scarce resources': 'scarce allocation',
}
const STOP = new Set('and the of in for with to a an on by from its their india indian after versus between'.split(' '))
const words = (s) => s.toLowerCase().replace(/[‘’'“”"]/g, '').split(/[^a-z0-9&-]+/).filter((w) => w && !STOP.has(w))
const stem = (w) => (w.length > 4 ? w.replace(/(ies|es|s|ing|ed|al)$/, '') : w)

const micro = []
for (const p of pointers) for (const t of p.themes) {
  const kws = [...new Set([...words(t.theme), ...words(KW[t.theme] || '')].map(stem))].filter((k) => k.length >= 3)
  micro.push({ id: t.id, name: t.theme, pointer: p.id, paper: PAPER[p.paper], theme: t.parentThemeId, kws })
}
const missingKw = micro.filter((m) => !KW[m.name]).map((m) => m.name)

function scoreMicro(text, m) {
  const ws = words(text).map(stem)
  const joined = ` ${ws.join(' ')} `
  let s = 0
  for (const k of m.kws) {
    if (k.includes(' ') ? joined.includes(` ${k} `) : ws.some((w) => w.startsWith(k))) s += 1
  }
  return s
}

// broad theme from the topic archive
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const tok = (s) => new Set(norm(s).split(' ').filter((w) => w.length > 3))
const archive = {}
for (let y = 2011; y <= 2026; y++) {
  archive[y] = read(`${y}.json`).questions.map((q) => ({ n: norm(q.question), t: tok(q.question), themeId: q.themeId, marks: q.sources?.find((x) => x.marks)?.marks ?? null }))
}
function findArchive(y, text) {
  const n = norm(text)
  const list = archive[y] || []
  let hit = list.find((a) => a.n === n) || list.find((a) => a.n.length > 40 && n.length > 40 && (n.includes(a.n.slice(0, 80)) || a.n.includes(n.slice(0, 80))))
  if (hit) return hit
  const t = tok(text)
  let best = null, bs = 0
  for (const a of list) {
    let inter = 0
    for (const w of t) if (a.t.has(w)) inter++
    const j = inter / (t.size + a.t.size - inter || 1)
    if (j > bs) { bs = j; best = a }
  }
  return bs >= 0.45 ? best : null
}

// marks from the paper pattern (the source's own marks are unreliable): GS I–III since 2018 have 10 questions of
// 10 marks then 10 of 15; 2015–2017 had 20 questions of 12.5. Other papers and years are left blank.
function marksFor(y, paper, n, count) {
  if (paper > 3 || count !== 20) return null
  if (y >= 2018) return n <= 10 ? 10 : 15
  if (y >= 2015) return 12.5
  return null
}
const questions = []
const papers = []
let byArchive = 0, byKeyword = 0, withMicro = 0, cases = 0
for (let y = 2011; y <= 2026; y++) {
  const f = read(`year-wise/${y}.json`)
  for (const p of f.papers) {
    const scan = p.format !== 'transcription'
    papers.push({ year: y, paper: p.paper, scan, count: p.questions.length, source: p.source })
    for (const q of p.questions) {
      const a = scan ? null : findArchive(y, q.question)
      let themeId = a?.themeId || null
      if (themeId && !themeById[themeId]) themeId = null
      // GS IV: the last six questions of every paper are the case studies (Section B)
      const caseStudy = !scan && p.paper === 4 && q.number > p.questions.length - 6
      if (caseStudy) themeId = CASE
      // the paper a question belongs to now (2011–12 had two GS papers in an older pattern)
      const paperNow = scan ? null : p.paper
      let micros = []
      const pool = themeId ? micro.filter((m) => m.theme === themeId) : micro.filter((m) => m.paper === paperNow)
      if (pool.length && !scan) {
        const scored = pool.map((m) => [m, scoreMicro(q.question, m)]).filter(([, s]) => s > 0).sort((x, z) => z[1] - x[1])
        if (scored.length) {
          const top = scored[0][1]
          micros = scored.filter(([, s]) => s === top).slice(0, 2).map(([m]) => m.id)
          if (!themeId) {
            // no archive match: a theme from the keywords only when one clearly wins
            const themesHit = new Set(micros.map((id) => micro.find((m) => m.id === id).theme))
            if (top >= 2 && themesHit.size === 1) { themeId = [...themesHit][0]; byKeyword++ } else micros = []
          }
        }
      }
      if (a?.themeId && themeId && !caseStudy) byArchive++
      if (caseStudy) cases++
      if (micros.length) withMicro++
      questions.push({
        id: q.id, y, p: p.paper, n: q.number, q: q.question.trim(),
        ...(marksFor(y, p.paper, q.number, p.questions.length) ? { m: marksFor(y, p.paper, q.number, p.questions.length) } : {}),
        ...(themeId ? { t: themeId } : {}),
        ...(micros.length ? { mt: micros } : {}),
        ...(scan ? { scan: true } : {}),
      })
    }
  }
}

// scans for the two-paper years (2011–12): shown beside the unverified OCR text
const scanDir = path.join(SRC, 'year-wise/scans')
const scans = fs.existsSync(scanDir) ? fs.readdirSync(scanDir).filter((f) => f.endsWith('.webp')).sort() : []
fs.mkdirSync(path.join(OUT, 'scans'), { recursive: true })
for (const f of scans) fs.copyFileSync(path.join(scanDir, f), path.join(OUT, 'scans', f))

const out = {
  generated: new Date().toISOString().slice(0, 10),
  note: 'Questions 2013–2026 from paper transcriptions; 2011–2012 from scans (OCR unverified). Themes and micro-themes are study aids, not official.',
  themes: themes.map((t) => ({ id: t.id, name: t.name, paper: PAPER[t.paper] || 0, section: t.syllabusSection })),
  pointers: pointers.map((p) => ({ id: p.id, paper: PAPER[p.paper], text: p.syllabusPointer, micro: p.themes.map((t) => t.id) })),
  micro: micro.map(({ id, name, pointer, theme }) => ({ id, name, pointer, theme })),
  papers, scans, questions,
}
fs.mkdirSync(OUT, { recursive: true })
fs.writeFileSync(path.join(OUT, 'mains.json'), JSON.stringify(out))
const kb = Math.round(fs.statSync(path.join(OUT, 'mains.json')).size / 1024)
console.log(`mains: ${questions.length} questions, ${papers.length} papers; theme from archive ${byArchive}, from keywords ${byKeyword}; GS IV case studies ${cases}; with micro-theme ${withMicro}; ${kb} KB; ${scans.length} scans`)
if (missingKw.length) console.log(`micro-themes without extra keywords: ${missingKw.length}`)
