// Builds the map lessons of every layer of both maps from the map files: public/data/map-learn/.
// Places near each other make a lesson; kingdoms go by time, ranked lists by rank. Run it again after the map data changes:
// it fails if a clue names its place, if two places of a lesson share a clue, or if a layer is left without lessons.
import fs from 'node:fs'
import { INDIA_LAYERS, WORLD_LAYERS } from '../src/maps/config.js'
import { LESSONS, MODULES } from '../src/mapLearn/course.js'
import { labelPoint, loadPlaces } from '../src/mapLearn/places.js'
import { FACTS } from './map_learn_facts.mjs'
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
const sentences = (s) => String(s || '').replace(/\s+/g, ' ').trim().split(/(?<=[a-z0-9)”’'%][.!?])\s+(?=[A-Z“‘'"0-9])/).map((x) => x.trim()).filter(Boolean)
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
const CAP = { 'Andaman & Nicobar': 'Port Blair (now Sri Vijaya Puram)', Karnataka: 'Bengaluru' }
/** What the map already says about a place, as short plain sentences: the special ones first. */
function factsOf(layer, p, name) {
  const f = [...(FACTS.get(`${layer}|${name}`) || [])]
  if (f.length) used.add(`${layer}|${name}`)
  const add = (v, s) => { if (v !== undefined && v !== null && v !== '' && v !== '—') f.push(s) }
  if (layer === 'states') {
    const i = info[name]
    add(i?.capital, `Its capital is ${CAP[name] || String(i?.capital).split(';').map((x) => x.replace(/\((.*)\)/, (_, a) => `(${a.toLowerCase()})`).trim()).join(' and ')}.`)
    add(i?.highest_point, `Its highest point is ${i?.highest_point}${i?.highest_point_m ? `, ${num(i.highest_point_m)} m` : ''}.`)
    add(i?.animal, `Its state animal is the ${low(String(i?.animal)).replace(/^the /, '')}.`)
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
  return out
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
    return { layer: it.layer, name: it.name, ...(it.label !== it.name && { label: it.label }), ...(it.where && { where: it.where }), facts, ...(clue && { clue }), ...(near(it).length && { near: near(it) }), dot: it.dot, ...(!keep.includes(i) && { skip: 1 }), ...(tight[i] && { tight: 1 }) }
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
fs.writeFileSync(new URL('index.json', OUT), JSON.stringify(index))
console.log(`${sets.length} sets, ${sets.reduce((n, s) => n + s.lessons, 0)} lessons, ${count} places, ${clues} with a clue`)
for (const k of FACTS.keys()) if (!used.has(k) && !/^(deserts|plains)\|Rann/.test(k)) problems.push(`facts for a place that is not on the map: ${k}`)
if (problems.length) { console.log(problems.join('\n')); process.exit(1) }
