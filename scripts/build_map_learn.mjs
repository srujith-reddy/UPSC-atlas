// Builds the map lessons of every layer of both maps from the map files: public/data/map-learn/.
// Places near each other make a lesson; kingdoms go by time, ranked lists by rank. Run it again after the map data changes:
// it fails if a clue names its place, if two places of a lesson share a clue, or if a layer is left without lessons.
import fs from 'node:fs'
import { INDIA_LAYERS, WORLD_LAYERS } from '../src/maps/config.js'
import { LESSONS, MODULES } from '../src/mapLearn/course.js'
import { labelPoint, loadPlaces } from '../src/mapLearn/places.js'
import { FACTS } from './map_learn_facts.mjs'
import { MORE } from './map_learn_more.mjs'
import { distanceToFeature, focusBox, loadFeatures } from '../src/maps/mapGameData.js'

const PUB = new URL('../public/data/', import.meta.url)
const json = (f) => JSON.parse(fs.readFileSync(new URL(f, PUB), 'utf8'))
globalThis.fetch = async (u) => ({ ok: true, json: async () => json(u.replace('/data/', '')) })
const OUT = new URL('map-learn/', PUB)

// ------------------------------------------------------------ what belongs together, and what comes first
// sets made of several small layers; every other layer is a set of its own
const JOIN = {
  india: [['lowlands', 'Plains, deserts and coasts', ['plains', 'deserts', 'coasts']], ['hills', 'Hills & sub-ranges', ['hills', 'otherhills']], ['lines', 'Tropic of Cancer and Standard Meridian', ['ref-tropic', 'ref-meridian']]],
  world: [['w-lines', 'Equator, tropics, circles and meridians', ['wref-equator', 'wref-tropics', 'wref-polar', 'wref-meridians']], ['w-peaks', 'Peaks and depressions', ['w-peaks', 'w-depressions']],
    ['w-coasts', 'Coasts and geographic regions', ['w-coasts', 'w-geoareas']], ['w-valleys', 'Basins, valleys and gorges', ['w-basins', 'w-valleys']]],
}
const upTo = (name) => ({ upTo: name })                 // the map files list the main places first
const only = (s) => ({ only: new Set(s.split(', ')) })
const MAIN = {
  rivers: upTo('Kali (Karnataka)'), lakes: { mine: 1 }, peaks: upTo('Shillong Peak'), passes: upTo('Bhor Ghat'),
  'w-seas': only('Black Sea, Philippine Sea, Tasman Sea, South China Sea, Arabian Sea, Beaufort Sea, Caribbean Sea, Labrador Sea, Caspian Sea, Red Sea, Sea of Okhotsk, Weddell Sea, Celebes Sea, Sulu Sea, Norwegian Sea, Greenland Sea, Banda Sea, Baltic Sea, Barents Sea, North Sea, Irish Sea, Java Sea, Andaman Sea, Yellow Sea, East China Sea, Chukchi Sea, Arafura Sea, Timor Sea, Laccadive Sea, Kara Sea, Laptev Sea, Tyrrhenian Sea, White Sea, Sea of Azov, Adriatic Sea, Ionian Sea, Aegean Sea, Bering Sea, East Siberian Sea, Sea of Marmara, Sargasso Sea, Mediterranean Sea, Ross Sea, Coral Sea, Sea of Japan'),
  'w-gulfs': only("Gulf of Mexico, Gulf of Alaska, Persian Gulf, Gulf of Guinea, Gulf of Thailand, Gulf of Aden, Gulf of Oman, Gulf of Carpentaria, Golfo de California, Gulf of Finland, Gulf of Bothnia, Gulf of Saint Lawrence, Gulf of Tonkin, Gulf of Mannar, Gulf of Kutch, Gulf of Khambhät, Gulf of Riga, Gulf of Sidra, Gulf of Martaban, Gulf of Suez, Gulf of Aqaba, Great Australian Bight, Gulf of Honduras"),
  'w-bays': only('Bay of Bengal, Hudson Bay, Baffin Bay, Bay of Biscay, James Bay, Bay of Fundy, Chesapeake Bay, Bight of Benin, Bight of Biafra, Prydz Bay, Shark Bay, Bay of Plenty'),
  'w-straits': only("Davis Strait, Hudson Strait, Straits of Florida, Strait of Malacca, Strait of Singapore, Makassar Strait, Taiwan Strait, Strait of Gibraltar, Bass Strait, Palk Strait, Tsugaru Strait, Tatar Strait, La Pérouse Strait, Cook Strait, Torres Strait, Strait of Magellan, Bosporus Strait, Bab-el-Mandeb Strait, Dardanelles Strait, Denmark Strait, Korea Strait, Strait of Hormuz, Bering Strait, Sunda Strait, Strait of Messina, Strait of Otranto, Strait of Bonifacio, Drake Passage, Strait of Sicily, Strait of Dover, Lombok Strait, Kerch Strait, Øresund, Tsushima Strait, Karimata Strait, Strait of Tiran"),
}
const NOT_COUNTRIES = new Set("Dhekelia Cantonment, Saint Martin, Sint Maarten, Guantanamo Bay Naval Base, Brazilian Island, Gibraltar, Hong Kong, Akrotiri Sovereign Base Area, Bir Tawil, Antarctica, Greenland, New Caledonia, Curaçao, Aruba, Turks and Caicos Islands, Saint Pierre and Miquelon, Pitcairn Islands, French Polynesia, French Southern and Antarctic Lands, United States Minor Outlying Islands, Montserrat, United States Virgin Islands, Saint Barthélemy, Puerto Rico, Anguilla, British Virgin Islands, Cayman Islands, Bermuda, Heard Island and McDonald Islands, Saint Helena, Jersey, Guernsey, Isle of Man, Åland, Faroe Islands, Australian Indian Ocean Territories, British Indian Ocean Territory, Norfolk Island, Cook Islands, Wallis and Futuna, South Georgia and the South Sandwich Islands, Falkland Islands, Niue, American Samoa, Guam, Northern Mariana Islands, Coral Sea Islands, Wake Island, Clipperton Island, Macau, Ashmore and Cartier Islands, Scarborough Shoal".split(', '))
const NO_CAPITAL = new Set(['Israel', 'Palestine', 'Nauru', 'Equatorial Guinea', 'Burundi'])
const RANKED = { 'w-defence': 'supplier', 'w-crude': 'supplier', 'w-lng': 'supplier', 'w-lpg': 'supplier', 'w-reserves': 'reserves' }
// places that are always learnt together
const OWN = { confluences: [['The five prayags of the Alaknanda', ['Vishnuprayag', 'Nandprayag', 'Karnaprayag', 'Rudraprayag', 'Devprayag']]] }
const MORE_TITLE = { countries: 'Territories and islands' }

// the topics of the lesson page, in the order to learn them
const TOPICS = {
  india: [['States and lines', 'states lines'], ['Mountains and plains', 'ranges hills plateaus lowlands passes peaks glaciers volcanoes'], ['Rivers, lakes and dams', 'rivers lakes dams waterfalls gorges mangroves confluences'],
    ['Parks and wildlife', 'np tr br er ramsar pa-new species'], ['Soils and crops', 'soils crops-food crops-cash crops-plantation'], ['Minerals', 'coalfields ores minerals-other oil-gas crit-min'],
    ['Energy', 'thermal hydro nuclear solar wind spr'], ['Ports and waterways', 'ports-major ports-minor waterways'], ['History', 'h-mahajanapadas h-ashoka h-kingdoms h-factories'], ['Art and culture', 'whs whs-parts dance-classical dance-folk paintings martial theatre']],
  world: [['Countries and lines', 'countries w-lines'], ['Oceans and seas', 'w-oceans w-seas w-gulfs w-bays w-straits w-channels w-other-water w-currents'], ['Mountains and land', 'w-ranges w-plateaus w-deserts w-plains w-valleys w-peninsulas w-islands w-coasts w-peaks'],
    ['Rivers and lakes', 'w-rivers w-lakes w-deltas'], ['Winds and climate', 'w-belts w-cells w-winds w-monsoon w-localwinds w-flyways'], ['World affairs', 'w-groups w-hqs w-defence'],
    ['Trade routes and energy', 'w-corridors w-pipelines w-crude w-lng w-lpg w-reserves'], ['Minerals', 'w-minerals w-rare-earths']],
}
// ------------------------------------------------------------ geometry
const problems = []
const unwrap = (x) => (x < -170 ? x + 360 : x)
const inside = (item, c) => distanceToFeature(item.feature, c) === 0
const geoms = (item) => item.feature.features.map((f) => f.geometry)
function dotOf(item) {
  if (/^arctic ocean$/i.test(item.name)) return [-140, 78] // its middle is the pole, which this map cannot show
  if (item.pts.length) { const c = item.pts[0]; if (item.isPoint || distanceToFeature(item.feature, c) < 25) return c }
  const gs = geoms(item)
  if (gs.some((g) => /Polygon/.test(g.type))) {
    const b = focusBox(item), mid = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]
    let best = null
    for (let n = 7; n <= 29 && !best; n += 11) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const c = [b[0] + ((i + 0.5) / n) * (b[2] - b[0]), b[1] + ((j + 0.5) / n) * (b[3] - b[1])]
      const d = ((c[0] - mid[0]) / (b[2] - b[0])) ** 2 + ((c[1] - mid[1]) / (b[3] - b[1])) ** 2
      if ((!best || d < best.d) && inside(item, c)) best = { c, d }
    }
    if (best) return best.c
    // small islands far apart: on the largest of them
    const rings = gs.flatMap((g) => (g.type === 'Polygon' ? [g.coordinates[0]] : g.type === 'MultiPolygon' ? g.coordinates.map((p) => p[0]) : []))
    const size = (q) => { const x = q.map((c) => c[0]), y = q.map((c) => c[1]); return (Math.max(...x) - Math.min(...x)) * (Math.max(...y) - Math.min(...y)) }
    const big = rings.reduce((a, b) => (size(b) > size(a) ? b : a)), sum = (i) => big.reduce((n, c) => n + c[i], 0) / big.length
    return [sum(0), sum(1)]
  }
  const spot = gs.find((g) => g.type === 'Point'); if (spot && !gs.some((g) => /Line/.test(g.type))) return spot.coordinates
  const lines = gs.filter((g) => /Line/.test(g.type)).flatMap((g) => (g.type === 'LineString' ? [g.coordinates] : g.coordinates))
  const main = lines.reduce((a, b) => (b.length > a.length ? b : a))
  return main[Math.floor(main.length / 2)]
}

// ------------------------------------------------------------ words
const low = (s) => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
const PLAIN = new Set(low('national park tiger reserve biosphere elephant wildlife bird sanctuary lake tal tso river rivers dam dams barrage falls gorge forest forests pass gap ghat range ranges hills hill himalaya himal mountain mountains mount peak glacier plateau plain plains desert coast coasts coastal sea seas gulf bay strait straits channel sound ocean island islands isle peninsula cape isthmus delta basin basins valley great greater lesser little north northern south southern east eastern west western central upper lower new old the and for from with near of in on to de la el del der den san saint sri station stations power plant thermal super ultra mega hydro hydroelectric electric project complex atomic nuclear generating solar wind farm farms port ports coalfield coalfields iron ore belt field fields oil gas bauxite copper zinc lead gold mica sands mineral minerals beach lithium graphite block blocks state states republic people democratic federated united kingdom country city town temple temples cave caves fort forts monuments monument group site sites complex palace church churches rock edict edicts pillar major minor folk dance painting paintings drift current warm cold high low pressure wind winds trade monsoon branch flyway corridor route pipeline railway railways mining area region rice wheat tea coffee sugarcane cotton jute maize soil soils reservoir lagoon wetland wetlands beel highlands lowlands lowland upland steppe summer winter spring empire sultanate under rule dynasty vijay sagar nagar capital early later first second third deposit rare earth earths hydroelectric houses creek canal canals mandal india indian world ramsar complex marine district districts desert massif deep middle alps black red white blue yellow green dark').split(' '))
const words = (name) => low(name).split(/[^a-z0-9]+/).filter((t) => t.length >= 3 && !PLAIN.has(t))
function namesIt(text, item) {
  const t = low(text), full = low(item.label)
  if (t.includes(full)) return true
  return words(item.name).some((w) => new RegExp(`\\b${w.slice(0, Math.max(3, w.length > 5 ? w.length - 1 : w.length))}`).test(t))
}
const DULL = new Set('also they their from that this these river lies between flows feeds meet here found what begins capital capacity scientific name status iucn highest ground about part'.split(' '))
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** The same sentence with the place's own name blanked out. */
function hide(text, item) {
  let t = text.replace(new RegExp(esc(item.label), 'gi'), '____')
  for (const w of words(item.name)) t = t.split(/([\p{L}\p{M}]+)/u).map((x) => (low(x).startsWith(w.slice(0, Math.max(3, w.length > 5 ? w.length - 1 : w.length))) ? '____' : x)).join('')
  return t.replace(/____(?:[\s–-]+____)+/g, '____')
}
const sentences = (s) => String(s || '').replace(/\s+/g, ' ').trim().replace(/\b(St|Mt|c|Dr|No|vs)\. /g, '$1.\u00a0').split(/(?<=[a-z0-9)”’'%][.!?])\s+(?=[A-Z“‘'"0-9])/).map((x) => x.replace(/\u00a0/g, ' ').trim()).filter(Boolean)
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`)
const num = (n) => Number(n).toLocaleString('en-IN')
const the = (c) => (/^(United|Netherlands|Philippines|Maldives|Democratic|Republic|Central African|Dominican Rep|Solomon|Marshall|Federated|Czech|Seychelles|Comoros|People's)/.test(c) ? `the ${c}` : c)
const clean = (s) => String(s).split(/[;(]/)[0].trim()
const shortWorld = (c) => ({ "People's Republic of China": 'China', 'United States of America': 'USA', 'United Arab Emirates': 'UAE', 'Democratic Republic of the Congo': 'DR Congo', 'Republic of the Congo': 'Congo Republic', 'Federated States of Micronesia': 'Micronesia', 'Bosnia and Herzegovina': 'Bosnia & Herzegovina', 'Central African Republic': 'Central African Rep.', 'Dadra and Nagar Haveli and Daman and Diu': 'Dadra & Nagar Haveli, Daman & Diu' }[c] || c)
function labelOf(layer, name) {
  let n = name.replace(/\s{2,}/g, ' ')
  if (layer === 'np') n = n.replace(/ National Park$/, '')
  if (layer === 'tr') n = n.replace(/ Tiger Reserve$/, '')
  if (layer === 'br') n = n.replace(/ Biosphere Reserve$/, '')
  if (layer === 'er') n = n.replace(/ Elephant Reserve$/, '')
  if (RANKED[layer]) n = n.replace(/^\d+\.\s*/, '')
  if (layer === 'w-hqs') n = n.replace(/ \(\d+\)$/, '')
  if (/^crops/.test(layer)) n = n.replace(' — ', ': ')
  if (layer === 'w-oceans') n = n.replace(/\b([A-Z])([A-Z]+)/g, (_, a, b) => a + b.toLowerCase())
  return shortWorld(n)
}

const used = new Set()
const info = json('india/states_info.json')
const borders = json('india/states_geo.json')
const UT = new Set(['Chandigarh', 'Delhi', 'Ladakh', 'Jammu & Kashmir', 'Puducherry', 'Lakshadweep', 'Andaman & Nicobar', 'Dadra and Nagar Haveli and Daman and Diu'])
function bordersOf(name) {
  const g = borders[name], near = g.neighbours.map((n) => (n.startsWith('Dadra') ? 'Dadra & Nagar Haveli and Daman & Diu' : n)), far = g.countries.map((c) => c.replace("People's Republic of China", 'China')).sort()
  const states = near.filter((n) => !UT.has(n) && !n.startsWith('Dadra')), uts = near.filter((n) => !states.includes(n))
  const join = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`)
  return [
    near.length === 1 ? `It borders only one State, ${near[0]}.` : states.length ? `It borders ${states.length > 1 ? `${states.length} States` : 'one State'}: ${join(states)}.` : 'It does not border any State.',
    uts.length ? `It also borders ${uts.length > 1 ? 'the Union Territories' : 'the Union Territory of'} ${join(uts)}.` : '',
    far.length ? `It has an international border with ${join(far)}.` : '',
  ].filter(Boolean)
}
const CAP = { 'Andaman & Nicobar': 'Port Blair (now Sri Vijaya Puram)', Karnataka: 'Bengaluru' }
/** What the map already says about a place, as short plain sentences: the special ones first. */
function factsOf(layer, p, name) {
  const f = [...(FACTS.get(`${layer}|${name}`) || [])]
  if (f.length) used.add(`${layer}|${name}`)
  const add = (v, s) => { if (v !== undefined && v !== null && v !== '' && v !== '—') f.push(s) }
  if (layer === 'states') {
    const i = info[name]
    f.push(...bordersOf(name))
    add(i?.capital, `Its capital is ${CAP[name] || String(i?.capital).split(';').map((x) => x.replace(/\((.*)\)/, (_, a) => `(${a.toLowerCase()})`).trim()).join(' and ')}.`)
    add(i?.highest_point, `Its highest point is ${/^unnamed/i.test(i?.highest_point) ? 'an unnamed peak' : i?.highest_point}${i?.highest_point_m ? `, ${num(i.highest_point_m)} m` : ''}.`)
    add(i?.animal, `Its state animal is the ${low(String(i?.animal)).replace(/^the /, '').replace(/\b(indian|nilgiri|asian|himalayan|kashmir|malabar|bengal)\b/g, (x) => x[0].toUpperCase() + x.slice(1))}.`)
    return f
  }
  if (layer === 'countries') {
    if (p.capital && !NO_CAPITAL.has(name) && !NOT_COUNTRIES.has(name)) f.push(`Its capital is ${clean(p.capital)}.`)
    const near = String(p.neighbours || '').split(', ').filter((n) => n && !NOT_COUNTRIES.has(n))
    if (near.length) f.push(near.length > 6 ? `It has land borders with ${near.length} countries, among them ${list(near.slice(0, 3).map(the))}.` : `It has ${near.length > 1 ? 'land borders' : 'a land border'} with ${list(near.map(the))}.`)
    const seas = String(p.waters || '').split(', ').filter(Boolean)
    if (seas.length && seas.length <= 4) f.push(`It has a coast on the ${list(seas.map((s) => labelOf('w-oceans', s)))}.`)
    return f
  }
  if (layer === 'passes') add(p.connects, `It joins ${String(p.connects).replace(/\s*↔\s*/, ' to ')}.`)
  if (layer === 'confluences') add(p.rivers, `The ${String(p.rivers).split(/\s*\+\s*/).join(' and the ')} meet here.`)
  if (layer === 'w-hqs') for (const line of String(p.bodies || '').split('\n').slice(0, 4)) { const [b, ...r] = line.split(' — '); f.push(`${b.trim()} has its headquarters here${r.length ? `. ${r.join(' — ').trim()}` : '.'}`) }
  for (const s of sentences(p.desc)) f.push(s)
  if (layer !== 'confluences' && layer !== 'w-hqs') for (const s of sentences(p.note)) f.push(s)
  if (/straits|channels/.test(layer)) { add(p.connects, `It joins the ${String(p.connects).replace(/\s*↔\s*/, ' to the ')}.`); add(p.separates, `It separates ${p.separates}.`) }
  if (layer === 'rivers') { add(p.rises, `It begins here: ${p.rises}.`); add(p.mouth, `Its end: ${String(p.mouth).replace(/^Joins/, 'it joins').replace(/^Flows/, 'it flows')}.`) }
  if (layer === 'dams') add(p.river, `It is on this river: ${p.river}.`)
  if (/waterfalls|gorges/.test(layer)) add(p.river, `It is on this river: ${p.river}.`)
  if (layer === 'lakes') add(p.kind, `The kind of lake: ${low(String(p.kind))}.`)
  if (/ranges|hills/.test(layer) && p.type !== 'Hills') { add(p.ele_high_m, `Its highest ground is at about ${num(p.ele_high_m)} m.`); add(p.parent, `It is part of ${String(p.parent).split(' › ').at(-1)}.`) }
  if (/peaks|depressions/.test(layer)) { const e = p.ele_m ?? p.ele; add(e, `It is ${num(Math.abs(e))} m ${e < 0 ? 'below the level of the sea' : 'high'}.`); add(p.range, `It is in this range: ${p.range}.`) }
  if (layer === 'species') { add(p.sci, `Its scientific name is ${p.sci}.`); add(p.iucn, `IUCN status: ${p.iucn}.`) }
  if (layer === 'h-kingdoms') { add(p.capital, `Its capital: ${p.capital}.`); add(p.years, `Its time: ${p.years}.`) }
  if (layer === 'h-mahajanapadas') add(p.capital, `Its capital: ${p.capital}.`)
  if (layer === 'h-factories') add(p.company, `It was ${/^[AEIOU]/.test(p.company) ? 'an' : 'a'} ${p.company} settlement${p.year ? `, from ${p.year}` : ''}.`)
  if (/^whs/.test(layer)) { if (p.site && p.site !== name) f.push(`It is part of this World Heritage Site: ${p.site}.`); add(p.year, `It joined the World Heritage List in ${p.year}.`) }
  if (/nuclear|hydro|thermal|solar|wind$/.test(layer)) { if (layer === 'hydro') add(p.river, `It is on this river: ${p.river}.`); add(p.capacity_mw, `Its capacity is ${num(p.capacity_mw)} MW.`) }
  if (/ores|coalfields|minerals|oil-gas|crit-min/.test(layer)) add(p.mineral, `What is found here: ${p.mineral}.`)
  if (/^crops/.test(layer)) { add(p.crop, `The crop: ${p.crop}.`); add(p.grows, `What it needs: ${p.grows}.`) }
  if (layer === 'waterways') { add(p.route, `Its route: ${p.route}.`); add(p.length_km, `It is ${num(p.length_km)} km long.`) }
  if (/w-corridors|w-pipelines|w-flyways/.test(layer)) add(p.route, `Its route: ${p.route}.`)
  if (/^w-(crude|lng|lpg|defence)$/.test(layer)) add(p.status, `${p.status}.`)
  if (/^(wref|ref)/.test(layer)) add(p.crosses, `It crosses ${p.crosses}.`)
  if (layer === 'glaciers') add(!FACTS.has(`${layer}|${name}`) && p.area_km2, `It covers about ${num(Math.round(p.area_km2) || p.area_km2)} sq km.`)
  return f.filter((s) => !/^Turn on|^The map shows|see the World map/.test(s)).map((s) => (/[.!?)”]$/.test(s) ? s : `${s}.`)).map((s) => s[0].toUpperCase() + s.slice(1))
}

// ------------------------------------------------------------ places
const allOf = async (region) => (region === 'india' ? INDIA_LAYERS : WORLD_LAYERS).flatMap((g) => g.items.map((l) => ({ ...l, group: g.group })))
const countries = (await loadFeatures(WORLD_LAYERS[0].items[0], undefined, true)).map((c) => ({ ...c, pts: [], isPoint: false }))
const states = await loadFeatures(INDIA_LAYERS.flatMap((g) => g.items).find((l) => l.id === 'states'), undefined, true)
const propsOf = new Map(json('world/countries.geojson').features.map((f) => [f.properties.name, f.properties]))
const inBox = (b, c) => c[0] >= b[0] && c[0] <= b[2] && c[1] >= b[1] && c[1] <= b[3]
const holder = (pool, c) => pool.find((x) => inBox(x.box, c) && inside(x, c))?.name
const nearestCountry = (c) => countries.filter((x) => (x.name === 'Antarctica' || !NOT_COUNTRIES.has(x.name)) && c[0] > x.box[0] - 25 && c[0] < x.box[2] + 25 && c[1] > x.box[1] - 20 && c[1] < x.box[3] + 20)
  .map((x) => [x.name, distanceToFeature(x.feature, c)]).sort((a, b) => a[1] - b[1])[0]?.[0]

// what a place has to be seen with: a confluence with its rivers, a pass with its range, a strait with the seas it joins.
// named: the text of the place names it and it is near enough (km); inside: the place lies in it
const NEAR = {
  india: {
    confluences: [['rivers', 12]], dams: [['rivers', 12]], waterfalls: [['rivers', 15]], gorges: [['rivers', 15]], hydro: [['rivers', 15]], thermal: [['rivers', 40]], nuclear: [['rivers', 40]],
    lakes: [['rivers', 40]], glaciers: [['rivers', 45]], mangroves: [['rivers', 60]], np: [['rivers', 40]], tr: [['rivers', 40]], br: [['rivers', 60]], ramsar: [['rivers', 30]], coalfields: [['rivers', 60]], 'oil-gas': [['rivers', 120]], plateaus: [['rivers', 350]], plains: [['rivers', 500]], deserts: [['rivers', 300]],
    'h-mahajanapadas': [['rivers', 120]], 'h-ashoka': [['rivers', 40]], 'ports-major': [['rivers', 60]], waterways: [['rivers', 200]],
    passes: [['ranges', 'inside']], peaks: [['ranges', 'inside']], species: [['np', 120], ['tr', 120]],
  },
  world: {
    'w-straits': [['w-seas', 900], ['w-gulfs', 700], ['w-bays', 900]], 'w-channels': [['w-seas', 900], ['w-gulfs', 700], ['w-bays', 700]], 'w-gulfs': [['w-seas', 900]], 'w-bays': [['w-seas', 900]],
    'w-deltas': [['w-rivers', 250], ['w-seas', 600]], 'w-lakes': [['w-rivers', 250]], 'w-valleys': [['w-rivers', 900]], 'w-basins': [['w-rivers', 900]], 'w-plains': [['w-rivers', 900], ['w-ranges', 900]], 'w-plateaus': [['w-rivers', 700], ['w-ranges', 900]],
    'w-rivers': [['w-lakes', 900], ['w-seas', 2500], ['w-gulfs', 2500]], 'w-peaks': [['w-ranges', 500]], 'w-localwinds': [['w-ranges', 700], ['w-seas', 900]], 'w-peninsulas': [['w-seas', 900], ['w-gulfs', 900]], 'w-deserts': [['w-ranges', 1200], ['w-rivers', 700]], 'w-geoareas': [['w-rivers', 700], ['w-ranges', 700]],
    'w-pipelines': [['w-seas', 1800], ['w-straits', 2500]], 'w-corridors': [['w-seas', 3000], ['w-straits', 3000]],
  },
}
const SPELT = { satluj: 'sutlej', sharavati: 'sharavathi', cauvery: 'kaveri', barakar: 'barakar' }
// where position or text alone would mislead: EXACT replaces what was found, ALSO adds to it
const ranges = (o) => Object.fromEntries(Object.entries(o).flatMap(([to, names]) => names.map((n) => [n, to ? to.split('+').map((x) => `ranges|${x}`) : []])))
const EXACT = {
  passes: ranges({ 'Pir Panjal Range': ['Rohtang Pass', 'Hamta Pass'], 'Karakoram Range': ['Karakoram Pass'], 'Western Ghats (Sahyadri)': ['Thal Ghat', 'Palghat Gap'], 'Aravalli Range': ['Haldighati'],
    '': ['Kunzum Pass', 'Baralacha La', 'Lachulung La', 'Lanak La', 'Marsimik La', 'Shipki La', 'Rupin Pass', 'Jalori Pass', 'Debsa Pass'] }),
  peaks: ranges({ 'Pir Panjal Range': ['Deo Tibba', 'Indrasan'], 'Aravalli Range': ['Guru Shikhar'] }),
}
const ALSO = {
  'w-straits': { 'Bering Strait': ['w-seas|Bering Sea'], 'Dardanelles Strait': ['w-seas|Aegean Sea', 'w-seas|Sea of Marmara'], 'Bosporus Strait': ['w-seas|Sea of Marmara'], 'Øresund': ['w-seas|Baltic Sea'], 'Kerch Strait': ['w-seas|Sea of Azov'], 'Strait of Tiran': ['w-gulfs|Gulf of Aqaba'],
    'Strait of Hormuz': ['w-gulfs|Gulf of Oman'], 'Korea Strait': ['w-seas|Sea of Japan'], 'Makassar Strait': ['w-seas|Java Sea'], 'Drake Passage': ['w-seas|Scotia Sea'] },
  'w-peaks': { 'Mount Washington': ['w-ranges|Appalachian Mountains'], K2: ['w-ranges|Karakoram'], 'Mount Everest': ['w-ranges|Himalayas'], Dhaulagiri: ['w-ranges|Himalayas'], Belukha: ['w-ranges|Altai Mountains'], 'Mount Kosciuszko': ['w-ranges|Great Dividing Range'] },
  'w-deserts': { 'Atacama Desert': ['w-ranges|Andes'] },
  'w-localwinds': { Chinook: ['w-ranges|Rocky Mountains'], Bora: ['w-seas|Adriatic Sea'], Sirocco: ['w-seas|Mediterranean Sea'], Shamal: ['w-gulfs|Persian Gulf'] },
}
// a peak lies in the range its own text names, or none is drawn
const AGREES = [[/karakoram/i, /^Karakoram/], [/zanskar range/i, /^Zanskar/], [/great himalaya|(garhwal|kumaon|kishtwar|eastern) himalaya/i, /^Great Himalaya/], [/pir panjal/i, /^Pir Panjal/], [/western ghats|nilgiri|palani/i, /^Western Ghats/], [/satpura|maikal/i, /^Satpura/], [/eastern ghats/i, /^Eastern Ghats/], [/lesser himalaya/i, /^Lesser/], [/lushai/i, /^Mizo/], [/naga hills/i, /^Naga/]]
const supports = new Map()
async function supportsOf(region, id) {
  if (!supports.has(id)) {
    const l = (region === 'india' ? INDIA_LAYERS : WORLD_LAYERS).flatMap((g) => g.items).find((x) => x.id === id)
    supports.set(id, (await loadFeatures(l.poly && l.label_only ? { ...l, label_only: undefined } : l, undefined, true)).filter((x) => !x.isPoint).map((x) => {
      const plain = low(x.name).replace(/ \(.*/, '').replace(/ (range|mountains|national park|tiger reserve)$/, '')
      return { ...x, plain, re: new RegExp(`(^|[^a-z])${plain.replace(/[^a-z0-9 ]/g, '.')}($|[^a-z])`) }
    }))
  }
  return supports.get(id)
}
async function nearOf(region, layer, p, name, c, facts) {
  const out = []
  let text = low([name, ...facts, p.desc, p.note, p.rivers, p.river, p.connects, p.separates, p.range, p.region, p.route, p.adjoining && /straits|channels/.test(layer) ? p.adjoining : '', p.protected_area, p.habitat].filter(Boolean).join(' . '))
  for (const [a, b] of Object.entries(SPELT)) text = text.replaceAll(a, b)
  for (const [id, how] of NEAR[region][layer] || []) {
    const all = (await supportsOf(region, id)).filter((x) => x.name !== name && !(x.name === 'Jordan' && layer === 'w-deserts') && (how === 'inside' ? inBox(x.box, c) && inside(x, c) : x.re.test(text)))
    const got = all.map((x) => [x, how === 'inside' ? (x.box[2] - x.box[0]) * (x.box[3] - x.box[1]) : distanceToFeature(x.feature, c)]).filter(([, d]) => how === 'inside' || d <= how).sort((a, b) => a[1] - b[1])
    const seen = new Set() // two rivers of one name: the nearer one
    for (const [x] of got) if (!seen.has(x.plain) && !out.some((o) => o.endsWith(`|${x.name}`)) && seen.size < (how === 'inside' ? 1 : 3)) { seen.add(x.plain); out.push(`${id}|${x.name}`) }
  }
  const plain = name.replace(/^(.+) \(.*$/, '$1')
  let done = layer === 'peaks' ? out.filter((k) => AGREES.some(([a, b]) => a.test(p.range || '') && b.test(k.split('|')[1]))) : out
  done = EXACT[layer]?.[name] || EXACT[layer]?.[plain] || [...new Set([...done, ...(ALSO[layer]?.[name] || ALSO[layer]?.[plain] || [])])]
  return (await Promise.all(done.map(async (k) => { const [id, n] = k.split('|'); if ((await supportsOf(region, id)).some((x) => x.name === n)) return k; problems.push(`${name}: no ${k}; have ${(await supportsOf(region, id)).map((x) => x.name).filter((x) => x.includes(n.split(' ').pop())).slice(0, 12).join(', ')}`); return null }))).filter(Boolean)
}
async function placesOf(region, layer) {
  // one record per name: its shapes and points, and everything the files say about it
  const props = new Map()
  for (const key of ['poly', 'line', 'pts', 'label_only', 'labels', 'ends']) {
    if (!layer[key] || (key === 'label_only' && layer.poly)) continue
    for (const { properties: p } of json(layer[key]).features) {
      if (!p.name || (layer.where && !layer.where.values.includes(p[layer.where.key]))) continue
      const o = props.get(p.name.trim()) || {}
      for (const [k, v] of Object.entries(p)) if (v !== '' && v != null && o[k] == null) o[k] = v
      props.set(p.name.trim(), o)
    }
  }
  const from = layer.poly && layer.label_only ? { ...layer, label_only: undefined } : layer
  const items = await loadFeatures(from, undefined, true)
  const out = []
  for (const it of items) {
    const p = props.get(it.name) || {}
    const pts = (layer.pts ? json(layer.pts).features : []).filter((f) => f.properties.name?.trim() === it.name && f.geometry.type === 'Point').map((f) => f.geometry.coordinates)
    const item = { ...it, pts, p, layer: layer.id, label: labelOf(layer.id, it.name), order: out.length }
    const raw = dotOf(item)
    item.dot = [+unwrap(raw[0]).toFixed(3), +raw[1].toFixed(3)]
    item.box = focusBox(it).map((v, i) => (i % 2 ? v : v)); if (item.box[2] < -170 || (item.box[0] < -170 && item.dot[0] > 0)) { item.box[0] += 360; item.box[2] += 360 }
    // where it is: the States of the file, or the country under its dot
    const st = [...new Set(String(p.st || '').split('|').filter(Boolean).concat(p.st ? [] : String(p.state || '').split(/,|\s\/\s/).map((s) => s.trim()).filter((s) => info[s])))]
    if (region === 'india') {
      const s = st.length ? st : [holder(states, raw)].filter(Boolean)
      item.area = s.length ? s : layer.id === 'states' ? [] : [holder(countries.filter((c) => c.name !== 'India'), raw)].filter(Boolean)
      item.area = [...new Set(item.area.map((x) => x.replace('Jammu and Kashmir', 'Jammu & Kashmir')))]; const show = item.area.map(shortWorld)
      // a wide shape is not "in" the State under its dot
      item.where = layer.id === 'states' || (!st.length && !it.isPoint) || /^(h-kingdoms|plateaus|plains|deserts|coasts|soils|ref-)/.test(layer.id) ? '' : show.length > 4 ? `In ${show.slice(0, 3).join(', ')} and other States.` : show.length ? `In ${list(show)}.` : ''
      if (layer.id === 'states') item.area = [info[it.name].zone]
    } else {
      const coast = String(p.coast_countries || '').split(', ').filter((c) => propsOf.has(c) && !NOT_COUNTRIES.has(c))
      const c = layer.id === 'countries' ? it.name : p.country && propsOf.has(p.country) ? p.country : holder(countries, raw)
      const near = coast[0] || c || nearestCountry(raw)
      item.area = [near === 'Russia' && (raw[0] > 60 || raw[0] < 0) ? 'Siberia' : near ? propsOf.get(near).subregion || propsOf.get(near).continent : ''].filter(Boolean)
      item.where = layer.id === 'countries' ? `${/(America|Africa|Asia|Europe)$/.test(p.subregion || '') || p.subregion === 'Caribbean' ? `In ${p.subregion === 'Caribbean' ? 'the Caribbean' : p.subregion}` : `In ${p.continent === 'Seven seas (open ocean)' ? 'the open ocean' : p.continent}`}.`
        : layer.where && layer.pts === 'world/marine.geojson' ? (coast.length ? `Beside ${list(coast.slice(0, 4).map((x) => the(shortWorld(x))))}${coast.length > 4 ? ' and others' : ''}.` : near ? `Nearest country: ${the(shortWorld(near))}.` : '')
          : p.region && /wind|current/i.test(layer.label) ? `${p.region}.` : c && it.isPoint && !RANKED[layer.id] && !/w-(peaks|depressions|belts|winds|monsoon|flyways|corridors|pipelines)|wref/.test(layer.id) ? `In ${the(shortWorld(c))}.` : p.type && !RANKED[layer.id] ? `${p.type}.` : ''
      if (layer.id === 'w-rivers') item.where = ''
    }
    if (RANKED[layer.id]) item.where = `Number ${parseInt(it.name)} on this list.`
    item.facts = [...new Set(factsOf(layer.id, p, it.name))].filter((s) => s.split(' ').length >= 3)
    item.near = await nearOf(region, layer.id, p, it.name, raw, item.facts)
    if (layer.id === 'confluences' && it.name !== 'Tandi' && item.near.length < 2) problems.push(`${it.name}: its two rivers are not drawn`)
    out.push(item)
  }
  addMore(region, layer, out)
  return out
}

// ------------------------------------------------------------ more facts
// Everything else the map files know about a place, put together across layers. Shown after its key facts.
const P = (f) => json(`india/${f}.geojson`).features.map((x) => x.properties)
const short = (n) => String(n).replace(/ (National Park( & Tiger Reserve)?|Tiger Reserve|Biosphere Reserve|Elephant Reserve|Wildlife Sanctuary|Bird Sanctuary|Hydroelectric Projects?)$/, '')
const sky = (v) => (v >= 100 ? num(Math.round(v)) : String(+(+v).toFixed(1)))
const some = (a, n = 12) => (a.length > n ? `${a.slice(0, n).join(', ')} and ${a.length - n} more` : list(a))
const river = (v) => { const t = low(String(v || '')).replace(/\(.*?\)/g, ''); return (n) => new RegExp(`(^|[^a-z])${low(n).replace(/ \(.*/, '')}($|[^a-z])`).test(t) }
const INDIAN = { rivers: P('rivers'), dams: P('dams'), hydro: P('hydro'), np: P('np_pts'), tr: P('tr_pts'), br: P('br_pts'), ramsar: P('ramsar_pts'), er: P('er_pts'), species: P('species'), falls: P('waterfalls'), gorges: P('gorges'), meets: P('confluences'), lakes: P('lakes_pts'), passes: P('passes'), peaks: P('peaks'), ranges: P('ranges'), ports: [...P('ports_major'), ...P('ports_minor')], whs: P('whs_sites') }
const ART = [['classical dance', P('dance_classical')], ['folk dances', P('dance_folk')], ['theatre and puppetry', P('theatre')], ['paintings', P('paintings')], ['martial arts', P('martial_arts')]]
const PARKS = { np: 'National Park', tr: 'Tiger Reserve', br: 'Biosphere Reserve', ramsar: 'Ramsar site', er: 'Elephant Reserve' }
const marine = json('world/marine.geojson').features.map((f) => f.properties)
const groupings = json('world/groupings.json').groups
const capitals = new Map()
for (const c of countries) capitals.set(c.name, propsOf.get(c.name)?.capital)
const inState = (p, n) => String(p.st || p.state || '').replace('Jammu and Kashmir', 'Jammu & Kashmir').split(/[|,]|\s\/\s/).map((x) => x.trim()).includes(n)
const perState = new Map(), usedMore = new Set()

function moreOf(region, layer, p, name, item) {
  const m = [], say = (k, v) => { if (v !== undefined && v !== null && v !== '' && v !== '—' && String(v) !== '0') m.push(`${k}: ${v}`) }
  const area = () => { const n = p.notified_km2 || p.area_km2; if (n) say('Area', `${sky(n)} sq km`) }
  if (region === 'india') {
    if (layer === 'states') {
      const i = info[name], g = borders[name], n = (a) => some((a || []).map((x) => short(x.name)), 40), rank = (v) => String(v || '').replace(' of ', ' of the ').replace(/^(\d+) of the (\d+)$/, (_, a, b) => `number ${a} of ${b}`)
      say('Formed on', i.formed); say('Area', `${num(i.area_km2)} sq km, ${rank(i.area_rank)} by size`); say('Population in 2011', `${num(i.population)}, ${rank(i.population_rank)}`)
      say('Official languages', i.languages); say('Largest city', i.largest_city !== i.capital ? i.largest_city : '')
      say('Seats', [i.lok_sabha && `${i.lok_sabha} in the Lok Sabha`, i.rajya_sabha && `${i.rajya_sabha} in the Rajya Sabha`, i.assembly_seats && `${i.assembly_seats} in the Assembly`].filter(Boolean).join(', '))
      if (/^Yes/.test(i.council)) m.push('It has a Legislative Council, so its legislature has two Houses.')
      if (/^Yes/.test(i.fifth_schedule)) m.push('It has Scheduled Areas under the Fifth Schedule.')
      if (/^Yes/.test(i.sixth_schedule)) m.push('It has tribal areas under the Sixth Schedule.')
      say('High Court', String(i.high_court || '').replace(' — seat: ', ', at ').replace('; bench: ', ', bench at '))
      say('State bird', i.bird); say('State tree', i.tree); say('State flower', i.flower)
      say('Classical dance', i.classical_dance); say('Coastline', i.coastline_km ? `${num(Math.round(i.coastline_km))} km` : '')
      say('Major ports', list(i.ports_major || [])); say('World Heritage Sites', list(i.whs || []))
      say('National Parks', n(g.national_parks)); say('Tiger Reserves', n(g.tiger_reserves)); say('Biosphere Reserves', n(g.biosphere_reserves)); say('Ramsar sites', n(g.ramsar_sites))
      say('Main rivers', some((g.rivers || []).map((x) => x.name.replace(/ \(.*/, '')), 12)); say('Passes', some((g.passes || []).map((x) => x.name), 12)); say('Ranges and hills', some([...(g.ranges || []), ...(g.hills || [])].map((x) => x.name.replace(/ ?(\(|:).*/, '')).filter((x, k, a) => a.indexOf(x) === k), 12))
      say('Lakes', some((g.lakes || []).map((x) => x.name.replace(/ \(.*/, '')), 10)); say('Dams', some((g.dams || []).map((x) => x.name.replace(/ \(.*/, '')), 10))
      return m
    }
    if (PARKS[layer]) {
      area(); if (p.size_rank) say('Size', `${p.size_rank} of India`.replace(' of India of', ' of').replace(/^(\d+\w\w) largest of (\d+) (.*) of India$/, '$1 largest of the $2 $3 of India').replace(/^1st largest of the/, 'largest of the'))
      if (layer === 'er') { say('Notified in', p.notified); say('Protected areas in it', p.pas); say('Districts', p.districts); say('Next to it', p.adjacent) }
      if (layer === 'br' && p.mab) m.push('It is in the UNESCO World Network of Biosphere Reserves (Man and the Biosphere).')
      const also = Object.keys(PARKS).filter((k) => k !== layer && INDIAN[k].some((x) => low(short(x.name)) === low(short(name))))
      if (also.length) m.push(`It is also ${list(also.map((k) => `${k === 'er' ? 'an' : 'a'} ${PARKS[k]}`))}.`)
      const animals = INDIAN.species.filter((x) => String(x.protected_area || '').split(/,|;/).some((q) => low(q).includes(low(short(name))))).map((x) => x.name.replace(/ \(.*/, '')); if (layer !== 'ramsar' && animals.length) say('Known for', list(animals))
    }
    if (layer === 'rivers') {
      say('Length', p.length_km ? `about ${num(p.length_km)} km` : ''); say('River system', p.system); say('Flows through', p.flows_through)
      const t = INDIAN.rivers.filter((x) => String(x.tributary_of || '').split(/,|\//).map((q) => q.trim()).includes(name)).sort((a, b) => b.length_km - a.length_km).map((x) => x.name.replace(/ \(.*/, '')); say(t.length > 1 ? 'Tributaries on this map' : 'Tributary on this map', some(t, 14))
      const on = (k) => INDIAN[k].filter((x) => river(x.river || x.rivers)(name) && !/\(/.test(name)).map((x) => x.name.replace(/ \(.*/, ''))
      say('Dams on it', some(on('dams'), 10)); say('Waterfalls and gorges on it', some([...on('falls'), ...on('gorges')], 8)); say('Confluences on it', some(on('meets'), 10))
    }
    if (layer === 'dams') {
      const first = INDIAN.rivers.filter((x) => low(x.name) === low(String(p.river).replace(/ \(.*/, '')))[0]
      if (first) { say(`The ${first.name} begins`, first.rises); say(`The ${first.name} ends`, String(first.mouth).replace(/^Joins/, 'it joins').replace(/^Flows/, 'it flows')); const o = INDIAN.dams.filter((x) => x.name !== name && low(String(x.river).replace(/ \(.*/, '')) === low(first.name)).map((x) => x.name); say(`Other dams on the ${first.name}`, some(o, 8)) }
      const w = low(name.replace(/ (Dam|Barrage).*| \(.*/g, '')), h = INDIAN.hydro.find((x) => low(x.name).startsWith(w)); if (h) say('Its power station', `${h.short || h.name}, ${num(h.capacity_mw)} MW`)
    }
    if (layer === 'confluences') for (const n of String(p.rivers).split(/\s*\+\s*/)) { const x = INDIAN.rivers.filter((q) => q.name.replace(/ \(.*/, '') === n); if (x.length === 1) say(`The ${n} begins`, x[0].rises) }
    if (layer === 'confluences') for (const q of sentences(p.note)) m.push(q.replace(/ \+ /g, ' and '))
    if (layer === 'passes') { say('Height', p.ele_m ? `${num(p.ele_m)} m` : ''); say('Where', p.region) }
    if (layer === 'peaks') { const same = INDIAN.peaks.filter((x) => x.ele_m && p.range && x.range === p.range).sort((a, b) => b.ele_m - a.ele_m); if (same.length > 2 && p.ele_m) say(`Peaks of ${p.range} on this map, highest first`, some(same.slice(0, 6).map((x) => x.name), 6)) }
    if (/^(ranges|hills)$/.test(layer)) {
      const key = low(name.replace(/ (Range|Hills|Mountains).*| \(.*/g, '')), tops = (/^(lesser|great|shiwalik)/.test(key) ? [] : INDIAN.peaks).filter((x) => low(x.range).includes(key)).sort((a, b) => (b.ele_m || 0) - (a.ele_m || 0)); say('Peaks', some(tops.slice(0, 6).map((x) => `${x.name}${x.ele_m ? ` (${num(x.ele_m)} m)` : ''}`), 6))
      const parts = INDIAN.ranges.filter((x) => x.name !== name && String(x.parent || '').split(' › ').includes(name.replace(/ \(.*/, ''))).map((x) => x.name.replace(/ \(.*/, '')); say('Its parts on this map', some(parts, 10))
      const from = INDIAN.rivers.filter((x) => !/^(lesser|great|shiwalik)/.test(key) && low(x.rises).includes(key)).map((x) => x.name.replace(/ \(.*/, '')); say('Rivers that begin here', some(from, 10))
    }
    if (layer === 'lakes') { if (p.area_km2) say('Area', `about ${sky(p.area_km2)} sq km`); const base = low(name.replace(/ (Lake|Tso|Tal|Beel).*| \(.*/g, '')), q = INDIAN.ramsar.find((x) => base.length > 3 && low(x.name).split(/[^a-z]+/).includes(base) && inState(x, item.area[0])); if (q) { say('Ramsar site', `${q.name}, ${sky(q.notified_km2)} sq km`); for (const f of sentences(q.desc)) m.push(f) } }
    if (layer === 'species') { say('Lives in', p.habitat); say('Protection', p.protection); say('Protected area', p.protected_area); say('Group', { Fauna: 'animal', Flora: 'plant' }[p.kind] || p.kind) }
    if (/nuclear|hydro|thermal|solar|^wind$/.test(layer)) { say('Run by', p.operator); say('Units', p.units); say('Status', p.status); say('Started in', p.year) }
    if (/^crops/.test(layer)) { say('Season', p.season); say('Main States for it', p.major_states); say('Region', p.region) }
    if (/^ports/.test(layer)) { say('Year', p.year); say('Status', p.status); say('Run by', p.operator); const s = item.area[0]; const o = INDIAN.ports.filter((x) => x.name !== name && inState(x, s)).map((x) => x.name); if (s) say(`Other ports of ${s}`, some(o, 8)) }
    if (/^whs/.test(layer)) say('Kind', p.category ? `${low(p.category)} site` : '')
    if (/^(dance|theatre|paintings|martial)/.test(layer)) { say('Comes from', p.origin && !inState({ st: p.origin }, item.area[0]) ? p.origin : ''); say('Form', p.form); say('UNESCO', p.unesco); if (p.gi) m.push('It has a Geographical Indication (GI) tag.'); const s = item.area[0]; if (item.area.length === 1) for (const [k, all] of ART) { const o = all.filter((x) => x.name !== name && inState(x, s)).map((x) => x.name.replace(/ \(.*/, '')); say(`Other art of ${s}, ${k}`, some(o, 8)) } }
    if (/ores|coalfields|minerals|oil-gas|crit-min/.test(layer)) say('Status', p.status)
    if (/waterfalls/.test(layer)) say('Height', p.height_m ? `about ${p.height_m} m` : '')
    if (/mangroves|volcanoes/.test(layer)) { say('Kind', p.kind && low(p.kind)); say('River', p.river); say('State of activity', p.activity && low(p.activity)); say('Height', p.ele_m ? `${num(p.ele_m)} m` : '') }
    if (layer === 'h-ashoka' && !/aramaic|greek/i.test(p.desc)) say('Kind of edict', String(p.edict || '').replace(/ \(\d+\)/, ''))
    if (layer === 'h-factories') say('Company', p.site)
    if (layer === 'waterways') { say('States', p.states); say('Status', p.status) }
    if (layer === 'pa-new') { say('Kind', p.category); say('Declared in', p.year) }
    // the others of the same kind in the same State
    if (item.area.length === 1 && !/^(states|h-|dance|theatre|paintings|martial|ports|crops|soils|lines|ref|rivers|plateaus|plains|deserts|coasts|lowlands)/.test(layer)) { const o = perState.get(`${layer}|${item.area[0]}`).filter((x) => x !== name).map((x) => short(x).replace(/ \(.*/, '')); if (o.length) say(`Also in ${item.area[0]}`, some([...new Set(o)], 10)) }
    return m
  }
  if (layer === 'countries') {
    const near = String(p.neighbours || '').split(', ').filter((n) => n && !NOT_COUNTRIES.has(n)).map(shortWorld); if (near.length > 6) say('Its neighbours', list(near))
    if (!near.length && !NOT_COUNTRIES.has(name)) m.push('It has no land border with another country.')
    const w = String(p.waters || '').split(', ').filter(Boolean).map((x) => labelOf('w-oceans', x)); if (w.length > 4) say('Waters around it', list(w)); if (!w.length && near.length) m.push('It has no coast on the open sea: it is landlocked.')
    const st = marine.filter((x) => x.kind === 'strait' && String(x.coast_countries || '').split(', ').includes(name)).map((x) => x.name); say('Straits on its coast', some(st, 10))
    const gr = groupings.filter((g) => g.members?.includes(p.code)).map((g) => g.name); say('Member of', some(gr, 30))
    return m
  }
  const sea = marine.find((x) => x.name === name && /^(w-(seas|gulfs|bays|straits|channels|oceans|other-water))$/.test(layer))
  if (sea) {
    const c = String(sea.coast_countries || '').split(', ').filter(Boolean).map(shortWorld); if (c.length > 4) say('Countries on it', some(c, 30)); else if (c.length) say(c.length > 1 ? 'Countries on it' : 'Country on it', list(c))
    const a = String(sea.adjoining || '').split(', ').filter(Boolean); say('Next to it', some(a, 14))
    const joins = marine.filter((x) => x.name !== name && x.connects && low(x.connects).includes(low(name))).map((x) => x.name); say('Straits and channels that lead to it', some(joins, 12))
    if (/straits|channels/.test(layer) && !/straits/.test(layer)) say('Joins', sea.connects)
  }
  if (layer === 'w-lakes' || layer === 'w-rivers') { const rest = (layer === 'w-lakes' ? json('world/rivers.geojson') : json('world/lakes.geojson')).features.map((f) => f.properties).filter((x) => new RegExp(`(^|[^a-z])${low(name).replace(/[^a-z ]/g, '.')}($|[^a-z])`).test(low(x.desc))).map((x) => x.name); say(layer === 'w-lakes' ? 'Rivers linked with it' : 'Lakes linked with it', some(rest, 6)) }
  if (/^w-/.test(layer)) { say('Kind', /rare|current|wind|cell|mineral|pipeline|corridor/.test(layer) && p.type ? low(p.type).replace(' · ', ', ') : ''); say('Status', p.status); say('Season', p.season); if (p.mineral) say('Mineral', p.mineral) }
  const land = p.country && propsOf.has(p.country) ? p.country : item.isPoint && !/wind|belt|cell|monsoon|flyway/.test(layer) ? holder(countries, item.dot) : null
  if (land && !NOT_COUNTRIES.has(land)) { say('Country', `${shortWorld(land)}${capitals.get(land) ? `, capital ${clean(capitals.get(land))}` : ''}`) }
  return m
}
/** More facts as plain sentences or "Label: value." lines, without what the key facts already say. */
function addMore(region, layer, items) {
  for (const i of items) for (const a of i.area) { const k = `${layer.id}|${a}`; perState.set(k, [...(perState.get(k) || []), i.name]) }
  for (const i of items) {
    const setId = JOIN[region].find((x) => x[2].includes(layer.id))?.[0] || layer.id
    const extra = MORE.get(`${setId}|${i.name}`) || []; if (extra.length) usedMore.add(`${setId}|${i.name}`)
    const said = [] // a sentence that says again what is already there is left out
    const big = (x) => low(x).replace(/[^\p{L}\p{N} ]/gu, ' ').split(' ').filter((w) => w.length > 3 && !/^(with|from|that|this|into|near|lies|it)$/.test(w)).map((w) => w.replace(/(ies|es|s)$/, '').slice(0, 7))
    const again = (x) => { const w = big(x), have = new Set(said.flatMap(big)); return w.length > 0 && w.filter((v) => have.has(v)).length >= w.length * 0.7 }
    const key = i.facts.slice(0, 3), all = [...i.facts.slice(3), ...extra, ...moreOf(region, layer.id, i.p, i.name, i)].map((x) => x.trim()).map((x) => (/[.!?”]$/.test(x) ? x : `${x}.`))
    said.push(...key)
    i.more = [...new Set(all)].filter((x) => { if (/^[^:.]{3,60}: /.test(x)) return true; if (again(x)) return false; said.push(x); return true }).filter((x) => !key.includes(x) && !(/^[^:]{3,60}: /.test(x) && key.some((k) => low(k).includes(low(x.split(': ').slice(1).join(': ').replace(/\.$/, '')))))).map((x) => x[0].toUpperCase() + x.slice(1))
  }
}

// ------------------------------------------------------------ lessons
const MAXN = 7
function nearby(items) { // cut where the widest empty space is, not far from the middle, until each part is one lesson
  const n = items.length
  if (n <= MAXN) return [items]
  const k = Math.cos((items.reduce((a, i) => a + i.dot[1], 0) / n) * (Math.PI / 180))
  let best = null
  for (const axis of [0, 1]) {
    const s = [...items].sort((a, b) => (axis ? b.dot[1] - a.dot[1] : a.dot[0] - b.dot[0]))
    const long = Math.abs(s[0].dot[axis] - s[n - 1].dot[axis]) * (axis ? 1 : k)
    for (let c = 3; c <= n - 3; c++) {
      if (n > 9 && (c < 4 || n - c < 4)) continue
      const gap = Math.abs(s[c].dot[axis] - s[c - 1].dot[axis]) * (axis ? 1 : k)
      const score = (gap + long * 0.06) * (1 - 1.2 * Math.abs(c / n - 0.5))
      if (!best || score > best.score) best = { score, s, c }
    }
  }
  return [...nearby(best.s.slice(0, best.c)), ...nearby(best.s.slice(best.c))]
}
const chunk = (a) => { const n = Math.ceil(a.length / 6); return Array.from({ length: n }, (_, i) => a.slice(Math.round((i * a.length) / n), Math.round(((i + 1) * a.length) / n))) }

function viewOf(items, region) {
  const least = region === 'india' ? 2.4 : 10
  let [w, s, e, n] = [Math.min(...items.map((i) => i.dot[0])), Math.min(...items.map((i) => i.dot[1])), Math.max(...items.map((i) => i.dot[0])), Math.max(...items.map((i) => i.dot[1]))]
  const span = Math.max(e - w, n - s, least)
  for (const { box: b, isPoint } of items) { // room for the shapes too, but not for all of a very large one
    if (isPoint) continue
    w = Math.min(w, Math.max(b[0], w - span * 0.35)); e = Math.max(e, Math.min(b[2], e + span * 0.35)); s = Math.min(s, Math.max(b[1], s - span * 0.35)); n = Math.max(n, Math.min(b[3], n + span * 0.35))
  }
  const pad = (a, b) => { const d = Math.max((b - a) * 0.14, (least - (b - a)) / 2); return [a - d, b + d] }
  ;[w, e] = pad(w, e); [s, n] = pad(s, n)
  s = Math.max(s, -85.5); n = Math.min(n, 85); if (e - w > 358) { w = -170; e = 190 }
  return [w, s, e, n].map((v) => +v.toFixed(2))
}
const merc = (d) => (Math.log(Math.tan(Math.PI / 4 + (Math.max(-84, Math.min(84, d)) * Math.PI) / 360)) * 180) / Math.PI
/** Dots on a phone-size map (360 x 330) at the lesson's view. */
function screen(items, v) {
  const k = Math.min(348 / (v[2] - v[0]), 318 / (merc(v[3]) - merc(v[1])))
  return items.map((i) => [i.dot[0] * k, -merc(i.dot[1]) * k])
}

let count = 0, clues = 0
function lessonOf(items, region, id, by) {
  const view = viewOf(items, region), at = screen(items, view)
  const tight = items.map((_, i) => at.some((b, j) => j !== i && Math.hypot(b[0] - at[i][0], b[1] - at[i][1]) < 15))
  // the order: along the axis on which more places stand clearly apart
  const row = (axis) => {
    const order = items.map((_, i) => i).sort((a, b) => at[a][axis] - at[b][axis]), keep = []
    for (const i of order) if (!keep.length || at[i][axis] - at[keep.at(-1)][axis] >= 16) keep.push(i)
    return keep
  }
  let axis, keep
  if (by === 'time') { axis = ['from the earliest to the latest', 'that is earlier']; keep = items.map((_, i) => i).filter((i, k) => !k || items[i].p.from > items[k - 1].p.from) }
  else if (by) { axis = [`from the largest ${by}`, 'with a higher rank']; keep = items.map((_, i) => i) }
  else { const [a, b] = [row(0), row(1)]; axis = a.length >= b.length ? 'we' : 'ns'; keep = a.length >= b.length ? a : b }
  const sorted = [...keep, ...items.map((_, i) => i).filter((i) => !keep.includes(i))].map((i) => ({ i, it: items[i] }))
  // a clue: up to two facts that do not give the name away and that no other place here shares
  const shared = (s) => items.filter((x) => x.facts.includes(s)).length > 1
  // only what can be seen in this lesson, and is not itself one of its places
  const near = (it) => (it.near || []).filter((k) => { const [id, n] = k.split('|'); return !items.some((x) => x.layer === id && x.name === n) && labelPoint(supports.get(id).find((x) => x.name === n).feature, view, []) })
  const places = sorted.map(({ i, it }) => {
    const mine = it.facts.filter((s) => !shared(s) && s.length <= 260)
    let ok = mine.filter((s) => !namesIt(s, it))
    if (!ok.length) ok = mine.map((s) => hide(s, it)).filter((s, k) => !namesIt(s, it) && low(s).split(/[^a-z0-9]+/).filter((t) => t.length > 3 && !PLAIN.has(t) && !DULL.has(t)).length >= 3 && s !== mine[k])
    let clue = ok[0] || ''
    if (ok[1] && clue.length + ok[1].length < 200) clue += ` ${ok[1]}`
    const facts = [...new Set(it.facts)].reduce((a, s) => (a.length < 3 && a.join('').length + s.length < 420 ? [...a, s] : a), [])
    const more = [...it.facts.slice(0, 3).filter((x) => !facts.includes(x)), ...(it.more || [])]
    return { layer: it.layer, name: it.name, ...(it.label !== it.name && { label: it.label }), ...(it.where && { where: it.where }), facts, ...(more.length && { more }), ...(clue && { clue }), ...(near(it).length && { near: near(it) }), dot: it.dot, ...(!keep.includes(i) && { skip: 1 }), ...(tight[i] && { tight: 1 }) }
  })
  for (const c of places.filter((p) => p.clue)) { clues++; if (places.some((o) => o !== c && o.clue === c.clue)) problems.push(`${id}: two places share a clue: ${c.name}`) }
  count += places.length
  const also = [...new Set(places.flatMap((p) => p.near || []))].map((k) => k.split('|'))
  return { id, title: '', axis, view, ...(also.length && { also }), places }
}
const ZONE = Object.fromEntries(Object.entries({
  'Kashmir and Ladakh': ['Jammu & Kashmir', 'Ladakh'], 'Himachal and Uttarakhand': ['Himachal Pradesh', 'Uttarakhand'], 'Punjab, Haryana and Delhi': ['Punjab', 'Haryana', 'Delhi', 'Chandigarh'],
  'Ganga plain': ['Uttar Pradesh', 'Bihar'], Rajasthan: ['Rajasthan'], Gujarat: ['Gujarat', 'Dadra and Nagar Haveli and Daman and Diu'], 'Central India': ['Madhya Pradesh', 'Chhattisgarh'],
  'East India': ['Jharkhand', 'West Bengal', 'Odisha'], 'the North-East': ['Assam', 'Arunachal Pradesh', 'Nagaland', 'Manipur', 'Mizoram', 'Tripura', 'Meghalaya', 'Sikkim'], 'Maharashtra and Goa': ['Maharashtra', 'Goa'],
  Karnataka: ['Karnataka'], 'Andhra and Telangana': ['Andhra Pradesh', 'Telangana'], 'Tamil Nadu and Kerala': ['Tamil Nadu', 'Kerala', 'Puducherry', 'Lakshadweep'], 'the Andamans': ['Andaman & Nicobar'],
}).flatMap(([z, a]) => a.map((x) => [x, z])))
const REGION = { 'Northern America': 'North America', 'Australia and New Zealand': 'Australia', 'Western Asia': 'West Asia', 'Eastern Asia': 'East Asia', 'Southern Asia': 'South Asia', 'South-Eastern Asia': 'South-East Asia', 'Northern Africa': 'North Africa', 'Western Africa': 'West Africa',
  'Eastern Africa': 'East Africa', 'Middle Africa': 'Central Africa', 'Eastern Europe': 'East Europe', 'Western Europe': 'West Europe', 'Northern Europe': 'North Europe', 'Southern Europe': 'South Europe', Caribbean: 'the Caribbean', Micronesia: 'Pacific islands', Melanesia: 'Pacific islands', Polynesia: 'Pacific islands',
  Northern: 'North India', Central: 'Central India', 'North-Eastern': 'North-East India', Western: 'West India', Southern: 'South India', Eastern: 'East India', 'Seven seas (open ocean)': 'the open ocean' }
function titleOf(items, by, layer) {
  const xs = items.map((i) => i.dot[0])
  if (!by && Math.max(...xs) - Math.min(...xs) > 190) return 'Across the world'
  if (/^(w-belts|wref|w-winds)/.test(items[0].layer)) return 'The whole world'
  if (/^ref-/.test(items[0].layer)) return 'Across India'
  if (by === 'time') { const y = (v) => (v < 0 ? `${-v} BCE` : `${v} CE`); return `${y(items[0].p.from)} to ${y(Math.max(...items.map((i) => i.p.to ?? i.p.from)))}` }
  if (by) return layer.label.replace(/ \(ranked\)/, '')
  const n = {}
  for (const i of items) for (const a of new Set(i.area.map((x) => ZONE[x] || REGION[x] || x))) n[a] = (n[a] || 0) + 1
  const top = Object.entries(n).sort((a, b) => b[1] - a[1]), all = top.reduce((t, x) => t + x[1], 0)
  return top.length ? (top[0][1] >= all * 0.7 ? top.slice(0, 1) : top.slice(0, 2)).map(([a]) => a[0].toUpperCase() + a.slice(1)).join(' · ') : 'All of them'
}

const index = { india: [], world: [] }
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT)
for (const region of ['india', 'world']) {
  const layers = await allOf(region), joined = new Map(JOIN[region].flatMap(([id, label, ids]) => ids.map((x) => [x, [id, label, ids]])))
  const done = new Set()
  for (const layer of layers) {
    if (done.has(layer.id)) continue
    const j = joined.get(layer.id), parts = j ? layers.filter((l) => j[2].includes(l.id)) : [layer]
    parts.forEach((l) => done.add(l.id))
    const setId = j ? j[0] : layer.id, label = j ? j[1] : layer.label.replace(/ \((pick one|ranked|year slider|label only).*\)$/, '')
    let lessons = []
    if (layer.picker) lessons = groupLessons()
    else {
      const items = (await Promise.all(parts.map((l) => placesOf(region, l)))).flat().map((x, order) => ({ ...x, order }))
      const m = MAIN[setId], last = m?.upTo && items.findIndex((i) => i.name === m.upTo)
      if (last === -1) problems.push(`${setId}: no place called ${m.upTo}`)
      if (m?.only) for (const n of m.only) if (!items.some((i) => i.name === n)) problems.push(`${setId}: no place called ${n}`)
      const main = items.filter((i) => (setId === 'countries' ? !NOT_COUNTRIES.has(i.name) : m?.mine ? FACTS.has(`${i.layer}|${i.name}`) : m?.upTo ? i.order <= last : m?.only ? m.only.has(i.name) : true))
      const more = items.filter((i) => !main.includes(i))
      const by = setId === 'h-kingdoms' ? 'time' : RANKED[setId]
      const cut = (a) => (!a.length ? [] : by === 'time' ? chunk([...a].sort((x, y) => x.p.from - y.p.from)) : by ? [[...a].sort((x, y) => parseInt(x.name) - parseInt(y.name))] : nearby(a))
      const seen = {}
      const own = (OWN[setId] || []).map(([t, names]) => Object.assign(items.filter((i) => names.includes(i.name)), { title: t }))
      const rest = (a) => a.filter((i) => !own.some((o) => o.includes(i)))
      for (const [tier, isMore] of [[main, 0], [more, 1]]) for (const g of [...(isMore ? [] : own), ...cut(rest(tier))]) {
        const l = lessonOf(g, region, `${region}.${setId}.${lessons.length + 1}`, by)
        const t = g.title || titleOf(g, by, layer); seen[t] = (seen[t] || 0) + 1
        l.title = (seen[t] > 1 ? `${t} (${seen[t]})` : t)
        if (isMore) l.more = 1
        lessons.push(l)
      }
    }
    if (!lessons.length) { problems.push(`${setId}: no lessons`); continue }
    fs.writeFileSync(new URL(`${region}.${setId}.json`, OUT), JSON.stringify({ id: `${region}.${setId}`, region, title: label, moreTitle: MORE_TITLE[setId], ...((/^(states|countries|w-groups)$/.test(setId) || RANKED[setId]) && { hideNames: 1 }), lessons }))
    let g = index[region].find((x) => x.group === layer.group)
    if (!g) index[region].push(g = { group: layer.group, sets: [] })
    g.sets.push({ id: `${region}.${setId}`, title: label, color: layer.color, places: layer.picker ? 0 : lessons.reduce((n, l) => n + l.places.length, 0), lessons: lessons.length, main: lessons.filter((l) => !l.more).length })
  }
}
// Groupings: the members are shown together; then, which one is a member and which is not
function groupLessons() {
  const byCode = new Map([...propsOf.values()].map((p) => [p.code, p.name]))
  const dots = new Map(countries.map((c) => [c.name, dotOf(c).map((v, i) => +(i ? v : unwrap(v)).toFixed(3))]))
  return json('world/groupings.json').groups.map((g, i) => {
    const members = g.members.map((c) => byCode.get(c)).filter(Boolean)
    if (members.length !== g.members.length) problems.push(`${g.name}: a member is not on the map`)
    const set = new Set(members)
    // the outsiders asked about: countries next to members, which are the ones people mix up
    const beside = new Map()
    for (const m of members) for (const n of String(propsOf.get(m).neighbours || '').split(', ')) if (propsOf.has(n) && !NOT_COUNTRIES.has(n) && !set.has(n)) beside.set(n, (beside.get(n) || 0) + 1)
    const out = [...beside].sort((a, b) => b[1] - a[1]).map(([n]) => n)
    for (const n of ['India', 'Pakistan', "People's Republic of China", 'Japan', 'Australia', 'Brazil', 'South Africa', 'Turkey', 'Iran', 'Sri Lanka']) if (!set.has(n) && !out.includes(n)) out.push(n)
    const place = (name) => ({ layer: 'countries', name, ...(shortWorld(name) !== name && { label: shortWorld(name) }), facts: [], dot: dots.get(name) })
    return { id: `world.w-groups.${i + 1}`, title: g.name, kind: 'group', full: g.full !== g.name ? g.full : '', facts: [g.hq && `Headquarters: ${g.hq}.`, g.india && `India: ${g.india}.`, ...sentences(g.desc).slice(0, 2)].filter(Boolean).map((s) => s.replace(/\.\.$/, '.')),
      axis: 'we', view: viewOf(members.map((m) => ({ dot: dots.get(m), isPoint: true })), 'world'), places: members.map(place), others: out.slice(0, 12).map(place) }
  })
}
const sets = Object.values(index).flatMap((r) => r.flatMap((g) => g.sets))
for (const region of ['india', 'world']) {
  const all = new Map(index[region].flatMap((g) => g.sets).map((s) => [s.id.split('.')[1], s]))
  index[region] = TOPICS[region].map(([topic, ids]) => ({ topic, sets: ids.split(' ').map((id) => { const s = all.get(id); if (!s) problems.push(`topic ${topic}: no set ${id}`); all.delete(id); return s }) }))
  for (const id of all.keys()) problems.push(`${region}: ${id} is in no topic`)
}
// the small maps of the page: a plain outline, x = longitude, y = Mercator
const flat = ([x, y]) => [+(x > 180 ? x - 360 : x).toFixed(1), +(-merc(y)).toFixed(1)]
function simple(ring, t) { // Douglas-Peucker
  if (ring.length < 3) return ring
  const [a, b] = [ring[0], ring.at(-1)], L = Math.hypot(b[0] - a[0], b[1] - a[1])
  let far = 0, at = 0
  for (let i = 1; i < ring.length - 1; i++) { const p = ring[i], d = L ? Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / L : Math.hypot(p[0] - a[0], p[1] - a[1]); if (d > far) { far = d; at = i } }
  return far < t ? [a, b] : [...simple(ring.slice(0, at + 1), t).slice(0, -1), ...simple(ring.slice(at), t)]
}
function outline(file, t, least, keep) {
  const rings = json(file).features.filter((f) => keep(f.properties)).flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates[0]] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates.map((p) => p[0]) : []))
  return rings.map((r) => r.map(([x, y]) => [x, -merc(y)])).filter((r) => { const x = r.map((c) => c[0]), y = r.map((c) => c[1]); return (Math.max(...x) - Math.min(...x)) * (Math.max(...y) - Math.min(...y)) > least })
    .map((r) => simple(r, t)).filter((r) => r.length > 3).map((r) => `M${r.map((c) => `${+c[0].toFixed(1)} ${+c[1].toFixed(1)}`).join('L')}Z`).join('')
}
const MAPS = {
  india: { box: [66, -40.5, 33.5, 35], land: outline('india/states.geojson', 0.12, 0.04, () => true), t: 0.12, small: 1.3 },
  world: { box: [-170, -118, 355, 178], land: outline('world/countries.geojson', 0.8, 6, (p) => p.name !== 'Antarctica'), t: 0.45, small: 9 },
}
const pathOf = (lines, t, close) => lines.map((l) => simple(l.map(([x, y]) => [x, -merc(y)]), t)).filter((l) => l.length > (close ? 3 : 1)).map((l) => `M${l.map((c) => `${+c[0].toFixed(1)} ${+c[1].toFixed(1)}`).join('L')}${close ? 'Z' : ''}`).join('')
// what a card shows of a layer: the real shapes and lines, and dots for places too small to see
const pictures = { india: {}, world: {} }
async function picture(region, places) {
  const m = MAPS[region], dots = [], area = [], line = []
  for (const p of places) {
    const l = (region === 'india' ? INDIA_LAYERS : WORLD_LAYERS).flatMap((g) => g.items).find((x) => x.id === p.layer)
    const it = (await loadFeatures(l, undefined, true)).find((x) => x.name === p.name), gs = it.feature.features.map((f) => f.geometry)
    const lines = gs.flatMap((g) => (g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : []))
    const big = gs.flatMap((g) => (g.type === 'Polygon' ? [g.coordinates[0]] : g.type === 'MultiPolygon' ? g.coordinates.map((q) => q[0]) : [])).filter((q) => { const x = q.map((c) => c[0]), y = q.map((c) => c[1]); return Math.max(Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)) > m.small })
    if (lines.length) line.push(pathOf(lines.filter((q) => lines.length < 4 || q.length > 4), m.t, false))
    else if (big.length) area.push(pathOf(big, m.t, true))
    else dots.push(flat(p.dot))
  }
  const step = Math.max(1, dots.length / 40)
  return { ...(area.length && { area: area.join('') }), ...(line.length && { line: line.join('') }), ...(dots.length && { dots: Array.from({ length: Math.min(40, dots.length) }, (_, i) => dots[Math.floor(i * step)]) }) }
}
for (const s of sets) {
  const region = s.id.split('.')[0], ls = json(`map-learn/${s.id}.json`).lessons
  const of = ls[0].kind === 'group' ? ls.slice(0, 1) : s.id === 'india.h-kingdoms' ? ls.slice(2, 3) : ls.filter((l) => !l.more)
  pictures[region][s.id] = await picture(region, of.flatMap((l) => l.places))
  s.title = s.title.replace(/ \([^)]*\)$/, '').replace('State / UT boundaries', 'States and Union Territories')
}
// the dots of the hand-written first lessons
const at = await loadPlaces(LESSONS)
index.first = Object.fromEntries(LESSONS.map((l) => [l.path, l.places.map((p) => flat(at.get(p.key).dot))]))
for (const m of MODULES) pictures[m.region][m.id] = await picture(m.region, m.lessons.flatMap((l) => l.places.map((p) => ({ ...p, dot: at.get(p.key).dot }))))
for (const region of ['india', 'world']) { const { box, land } = MAPS[region]; fs.writeFileSync(new URL(`pictures-${region}.json`, OUT), JSON.stringify({ box, land, sets: pictures[region] })) }
// the hand-written first lessons show what the map knows as well
const known = new Map()
for (const x of sets) for (const l of json(`map-learn/${x.id}.json`).lessons) for (const q of l.places) known.set(`${x.id.split('.')[0]}|${q.layer}|${q.name}`, [...q.facts, ...(q.more || [])])
fs.writeFileSync(new URL('first-more.json', OUT), JSON.stringify(Object.fromEntries(MODULES.flatMap((m) => m.lessons.flatMap((l) => l.places.map((q) => [q.key, known.get(`${m.region}|${q.layer}|${q.name}`)]))).filter(([, v]) => v))))
fs.writeFileSync(new URL('index.json', OUT), JSON.stringify(index))
for (const k of MORE.keys()) if (!usedMore.has(k)) problems.push(`map_learn_more.mjs: no place called ${k}`)
console.log(`${sets.length} sets, ${sets.reduce((n, s) => n + s.lessons, 0)} lessons, ${count} places, ${clues} with a clue`)
for (const k of FACTS.keys()) if (!used.has(k) && !/^(deserts|plains)\|Rann/.test(k)) problems.push(`facts for a place that is not on the map: ${k}`)
if (problems.length) { console.log(problems.join('\n')); process.exit(1) }
