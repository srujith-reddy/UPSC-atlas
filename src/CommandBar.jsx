import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { INDIA_LAYERS, WORLD_LAYERS } from './maps/config.js'
import { SITE_PAGES, searchPages } from './nav.js'
import { readRecents } from './recents.js'

// Search and command bar (Ctrl+Space, or the search button in the top bar)
//   Plain words find pages, lessons, states and PYQs. A “/” at the start gives a command:
//   Pages:     /prelims /mains /essentials /pyq /india /world /timeline /home
//   Layers:    /river-tr   /rivers+tr+br-ramsar   /np tr lakes   /national parks - ramsar sites
//              /onlyriver  /only water   /all  /fill (every layer, boundaries and relief too)  /none  /reset
//   Features:  /show Kaziranga   /hide ganga, yamuna
//   Timer:     /timer (scroll the wheels to set the time, then Start)   /timer 25   /timer 1:30:00   /timer 10 start
// Layer names are built from the map's layer list (config.js), so every layer and section works, including new ones.

const NAV = {
  home: ['/', 'Home'], prelims: ['/prelims', 'Prelims'], mains: ['/mains', 'Mains'], essentials: ['/essentials', 'Essentials'],
  pyq: ['/prelims/pyq', 'Prelims PYQs'], india: ['/essentials/maps/india', 'India map'], world: ['/essentials/maps/world', 'World map'],
  timeline: ['/essentials/timeline', 'History timeline (ancient & medieval)'],
  modern: ['/essentials/modern-history', 'Modern Indian history timeline'], 'modern-history': ['/essentials/modern-history', 'Modern Indian history timeline'], freedom: ['/essentials/modern-history', 'Modern Indian history timeline'],
  climate: ['/essentials/environment', 'Environment & climate conventions'], environment: ['/essentials/environment', 'Environment & climate conventions'], conventions: ['/essentials/environment?view=list', 'All environment conventions'],
  map: ['/essentials/maps/india', 'India map'], maps: ['/essentials/maps/india', 'India map'], indiamap: ['/essentials/maps/india', 'India map'],
  worldmap: ['/essentials/maps/world', 'World map'],
  practice: ['/prelims/practice', 'Practice: map and polity rounds'], polity: ['/prelims/practice/polity', 'Polity Recall'],
  mappractice: ['/essentials/maps/india/practice', 'Map practice · India'], indiapractice: ['/essentials/maps/india/practice', 'Map practice · India'],
  worldpractice: ['/essentials/maps/world/practice', 'Map practice · World'],
  recall: ['/prelims/active-recall', 'Active Recall'], activerecall: ['/prelims/active-recall', 'Active Recall'],
  syllabus: ['/prelims/syllabus', 'Prelims syllabus'],
  planner: ['/prelims/planner', 'Syllabus tracker & planner'], tracker: ['/prelims/planner', 'Syllabus tracker & planner'],
  revision: ['/prelims/planner', 'Syllabus tracker & planner'], today: ['/prelims/planner', 'Planner · Today'],
}

const key = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '')
const GROUPS = [...INDIA_LAYERS, ...WORLD_LAYERS]
const ITEMS = GROUPS.flatMap((g) => g.items)
// which map (India or World) has each layer: some layers exist on only one of them
const MAP_IDS = {
  india: new Set(INDIA_LAYERS.flatMap((g) => g.items.map((i) => i.id))),
  world: new Set(WORLD_LAYERS.flatMap((g) => g.items.map((i) => i.id))),
}
const MAP_NAMES = { india: 'India', world: 'World' }
const mapsOf = (ids) => Object.keys(MAP_IDS).filter((m) => ids.some((id) => MAP_IDS[m].has(id) || id.startsWith('__')))

// name -> { ids, label }. Hand-picked short names first; the rest come from layer ids, labels and section names.
function buildNames() {
  const T = new Map()
  const add = (k, ids, label, short = false) => {
    k = key(k)
    if (!k || !ids.length) return
    const cur = T.get(k)
    if (cur && cur.fixed) return
    if (cur) { cur.ids = [...new Set([...cur.ids, ...ids])]; return }
    T.set(k, { ids: [...new Set(ids)], label, fixed: short, short })
  }
  const S = (k, ids, label) => add(k, ids, label, true)
  S('np', ['np'], 'National Parks'); S('tr', ['tr'], 'Tiger Reserves'); S('br', ['br'], 'Biosphere Reserves')
  S('ramsar', ['ramsar'], 'Ramsar Sites'); S('wetland', ['ramsar'], 'Ramsar Sites (wetlands)')
  S('river', ['rivers', 'w-rivers'], 'Rivers'); S('lake', ['lakes', 'w-lakes'], 'Lakes'); S('dam', ['dams'], 'Dams & barrages')
  S('confluence', ['confluences'], 'Confluences'); S('prayag', ['confluences'], 'Confluences'); S('sangam', ['confluences'], 'Confluences')
  S('range', ['ranges', 'w-ranges'], 'Mountain ranges'); S('mountain', ['ranges', 'w-ranges'], 'Mountain ranges')
  S('hill', ['hills', 'otherhills'], 'Hills'); S('peak', ['peaks', 'w-peaks'], 'Peaks'); S('pass', ['passes'], 'Mountain passes')
  S('glacier', ['glaciers'], 'Glaciers'); S('plateau', ['plateaus', 'w-plateaus'], 'Plateaus'); S('plain', ['plains', 'w-plains'], 'Plains')
  S('desert', ['deserts', 'w-deserts'], 'Deserts'); S('coast', ['coasts', 'w-coasts'], 'Coasts')
  S('tropic', ['ref-tropic', 'wref-tropics'], 'Tropic lines'); S('meridian', ['ref-meridian', 'wref-meridians'], 'Meridians')
  S('equator', ['wref-equator'], 'Equator'); S('idl', ['wref-meridians'], '180° meridian / Date Line'); S('dateline', ['wref-meridians'], '180° meridian / Date Line')
  S('state', ['states'], 'State / UT boundaries'); S('border', ['states', 'countries'], 'Boundaries'); S('country', ['countries'], 'Countries')
  S('port', ['ports-major', 'ports-minor'], 'Ports (major + non-major)'); S('harbour', ['ports-major', 'ports-minor'], 'Ports')
  S('waterway', ['waterways'], 'National Waterways'); S('nw', ['waterways'], 'National Waterways'); S('volcano', ['volcanoes'], 'Volcanoes')
  S('species', ['species'], 'Protected species'); S('fauna', ['species'], 'Protected species'); S('flora', ['species'], 'Protected species')
  S('wildlife', ['species'], 'Protected species'); S('whs', ['whs'], 'UNESCO World Heritage Sites'); S('heritage', ['whs'], 'UNESCO World Heritage Sites')
  S('unesco', ['whs'], 'UNESCO World Heritage Sites'); S('dance', ['dance-classical', 'dance-folk'], 'Dances (classical + folk)')
  S('painting', ['paintings'], 'Painting traditions'); S('art', ['paintings'], 'Painting traditions'); S('martial', ['martial'], 'Martial arts')
  S('theatre', ['theatre'], 'Theatre & puppetry'); S('puppet', ['theatre'], 'Theatre & puppetry'); S('coal', ['thermal'], 'Thermal (coal) power plants')
  S('mineral', ['coalfields', 'ores', 'minerals-other', 'oil-gas'], 'Minerals & ores (all)'); S('ore', ['ores'], 'Metallic ores')
  S('coalfield', ['coalfields'], 'Coalfields & lignite'); S('oil', ['oil-gas'], 'Oil & gas fields'); S('gas', ['oil-gas'], 'Oil & gas fields')
  S('crop', ['crops-food', 'crops-cash', 'crops-plantation'], 'Crops (all)'); S('agri', ['crops-food', 'crops-cash', 'crops-plantation'], 'Crops (all)')
  S('plantation', ['crops-plantation'], 'Plantation & horticulture')
  S('power', ['nuclear', 'hydro', 'thermal', 'solar', 'wind'], 'Power plants (all)'); S('hydel', ['hydro'], 'Hydroelectric power plants'); S('flyway', ['w-flyways'], 'Migratory bird flyways'); S('current', ['w-currents'], 'Ocean currents (warm & cold)'); S('culture', ['whs', 'dance-classical', 'dance-folk', 'paintings', 'martial', 'theatre'], 'Art & culture (all)')
  S('hillshade', ['__hillshade'], 'Relief shading'); S('shading', ['__hillshade'], 'Relief shading'); S('terrain', ['__hillshade'], 'Relief shading')
  // every layer: its id ("w-straits" -> straits) and its full label ("Tiger Reserves", "Dams & barrages")
  for (const it of ITEMS) {
    add(it.id.replace(/^(w|wref|ref)-/, ''), [it.id], it.label)
    add(it.label.replace(/\(.*?\)/g, ''), [it.id], it.label)
  }
  // every section: "protected areas", "water", "relief", "oceans & seas" ...
  for (const g of GROUPS) add(g.group, g.items.filter((i) => !i.base).map((i) => i.id), `${g.group} (all)`)
  // single words of labels that point to one kind of layer ("straits", "biosphere", "sanctuaries" is not a layer)
  const words = new Map()
  for (const it of ITEMS) {
    for (const w of it.label.toLowerCase().split(/[^a-z]+/)) {
      if (w.length < 4 || ['only', 'other', 'major', 'label', 'with', 'from'].includes(w)) continue
      ;(words.get(w) || words.set(w, new Set()).get(w)).add(it.label)
    }
  }
  for (const [w, labels] of words) {
    if (labels.size !== 1) continue
    const label = [...labels][0]
    add(w, ITEMS.filter((i) => i.label === label).map((i) => i.id), label)
  }
  return T
}
const NAMES = buildNames()

function resolve(word) {
  const k = key(word)
  if (!k) return null
  const forms = [k, k.replace(/ies$/, 'y'), k.replace(/es$/, ''), k.replace(/s$/, ''), k + 's']
  // hand-picked short names win over words taken from layer labels ("wetlands" -> Ramsar sites)
  for (const pass of [true, false]) {
    for (const c of forms) if (NAMES.has(c) && NAMES.get(c).fixed === pass) return { name: c, ...NAMES.get(c) }
  }
  return null
}

// "/river-tr", "/np tr, lakes", "/national parks + tiger reserves - ramsar sites"
function parseLayerList(text, mode) {
  const on = [], off = [], labels = { on: [], off: [] }, shown = []
  const chunks = [...text.matchAll(/([+\-,]?)\s*([^+\-,]*)/g)].filter((m) => m[0].trim())
  if (!chunks.length) return { error: 'Name a layer, e.g. /river, /np-tr, /only water' }
  for (const [, op, raw] of chunks) {
    const t = raw.trim()
    if (!t) return { error: `Missing a layer name after “${op}”` }
    // the whole chunk ("tiger reserves") or, failing that, each word ("river tr")
    let found = resolve(t) ? [resolve(t)] : null
    if (!found && /\s/.test(t)) {
      found = t.split(/\s+/).map(resolve)
      const bad = t.split(/\s+/).find((w, i) => !found[i])
      if (bad) return { error: `Unknown layer “${bad}”`, unknown: bad }
    }
    if (!found) return { error: `Unknown layer “${t}”`, unknown: t }
    const neg = op === '-'
    if (neg && mode === 'only') return { error: '“-” cannot be used with /only (it already hides everything else)' }
    for (const f of found) {
      if (!neg) shown.push(f)
      ;(neg ? off : on).push(...f.ids)
      labels[neg ? 'off' : 'on'].push(f.label)
    }
  }
  // layers that live on different maps cannot be shown together: say so instead of opening a map that lacks some
  let maps = Object.keys(MAP_IDS)
  for (const f of shown) maps = maps.filter((m) => mapsOf(f.ids).includes(m))
  if (!maps.length) {
    const byMap = Object.keys(MAP_IDS).map((m) => [m, [...new Set(shown.filter((f) => mapsOf(f.ids).length === 1 && mapsOf(f.ids)[0] === m).map((f) => f.label))]])
      .filter(([, ls]) => ls.length)
    return {
      error: `Can't show these together: ${byMap.map(([m, ls]) => `${ls.join(', ')} ${ls.length > 1 ? 'are' : 'is'} only on the ${MAP_NAMES[m]} map`).join(', while ')}. Run them as separate commands.`,
      conflict: true,
    }
  }
  const u = (xs) => [...new Set(xs)].join(', ')
  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1)
  const text2 = mode === 'only' ? `Show only ${u(labels.on)}`
    : [labels.on.length && `Show ${u(labels.on)}`, labels.off.length && `hide ${u(labels.off)}`].filter(Boolean).join('; ')
  const map = maps.length === 1 ? maps[0] : null
  return { layers: { mode, on: [...new Set(on)], off: [...new Set(off)] }, map, text: cap(text2) + (map ? ` (${MAP_NAMES[map]} map)` : '') }
}

// States / UTs (names as in india/states.geojson) and common short forms. Codes that clash with layer names
// (TR = Tiger Reserves, BR = Biosphere Reserves) are left out.
const STATES = ['Andaman & Nicobar', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand',
  'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland',
  'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal']
const STATE_ALIASES = {
  up: 'Uttar Pradesh', mp: 'Madhya Pradesh', ap: 'Andhra Pradesh', hp: 'Himachal Pradesh', wb: 'West Bengal', tn: 'Tamil Nadu',
  jk: 'Jammu & Kashmir', jandk: 'Jammu & Kashmir', jammu: 'Jammu & Kashmir', kashmir: 'Jammu & Kashmir', uk: 'Uttarakhand',
  uttaranchal: 'Uttarakhand', orissa: 'Odisha', pondicherry: 'Puducherry', bengal: 'West Bengal', andaman: 'Andaman & Nicobar',
  nicobar: 'Andaman & Nicobar', andamanandnicobarislands: 'Andaman & Nicobar', an: 'Andaman & Nicobar', newdelhi: 'Delhi', nct: 'Delhi',
  dnhdd: 'Dadra and Nagar Haveli and Daman and Diu', daman: 'Dadra and Nagar Haveli and Daman and Diu', diu: 'Dadra and Nagar Haveli and Daman and Diu',
  dadra: 'Dadra and Nagar Haveli and Daman and Diu', arunachal: 'Arunachal Pradesh', himachal: 'Himachal Pradesh', chattisgarh: 'Chhattisgarh',
  chhatisgarh: 'Chhattisgarh', maharastra: 'Maharashtra', tamilnadu: 'Tamil Nadu',
}
const STATE_KEYS = new Map(STATES.map((n) => [key(n), n]))
function resolveState(word) {
  const k = key(word)
  return STATE_KEYS.get(k) || STATE_ALIASES[k] || null
}
// "/gujarat", "/up", "/gujarat + rajasthan", "/kerala, tn"; "-name" deselects: "/-gujarat", "/+kerala-tn"
function parseStates(text) {
  const parts = (text.match(/[+-]?[^+\-,]+/g) || []).map((x) => x.trim()).filter((x) => x.replace(/^[+-]/, '').trim())
  if (!parts.length) return null
  const add = [], remove = []
  for (const part of parts) {
    const n = resolveState(part.replace(/^[+-]/, ''))
    if (!n) return null
    const list = part.startsWith('-') ? remove : add
    if (!list.includes(n)) list.push(n)
  }
  const bits = []
  if (add.length) bits.push(`Open state profile${add.length > 1 ? 's' : ''}: ${add.join(', ')}`)
  if (remove.length) bits.push(`Deselect: ${remove.join(', ')}`)
  return { states: { add, remove }, text: bits.join(' · ') }
}

// Words that only say what kind of feature it is: "kaziranga" finds "Kaziranga National Park" / "... Tiger Reserve"
const KIND_WORDS = /\b(national park|tiger reserve|biosphere reserve|wildlife sanctuary|ramsar site|lake|river|glacier|pass|peak|dam|barrage|reservoir|hills?|range|plateau|ghats?|la)\b/g
const plain = (s) => s.toLowerCase().replace(KIND_WORDS, ' ').replace(/[^a-z0-9]+/g, ' ').trim()

// Best matches for a typed name: exact name > name without its kind words > starts with > word starts with > contains
export function matchFeatures(index, q) {
  const t = q.trim().toLowerCase()
  if (t.length < 2) return []
  const n = (r) => r.props.name.toLowerCase()
  const pq = plain(t)
  const tiers = [
    (r) => n(r) === t,
    (r) => pq && plain(r.props.name) === pq,
    (r) => n(r).startsWith(t),
    (r) => ` ${n(r)}`.includes(` ${t}`),
    (r) => n(r).includes(t),
  ]
  for (const tier of tiers) {
    const hits = index.filter(tier)
    if (hits.length) return hits
  }
  return index.filter((r) => fuzzyName(r.props.name, t))
}

// Edit distance, capped: stops early once every path is over `max`.
function editDist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      best = Math.min(best, cur[j])
    }
    if (best > max) return max + 1
    prev = cur
  }
  return prev[b.length]
}

// Typo-tolerant match ("thullier" → Mount Thuillier): the query, word by word, is within a small edit distance of
// consecutive words of the name. One slip allowed per 5 letters (so short queries must be nearly exact).
export function fuzzyName(name, q) {
  const words = (x) => x.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').split(/[^a-z0-9]+/).filter(Boolean)
  const qw = words(q)
  const nw = words(name)
  const qs = qw.join(' ')
  if (qs.length < 4 || !nw.length) return false
  const max = Math.max(1, Math.floor(qs.length / 5))
  for (let i = 0; i + qw.length <= nw.length; i++) {
    const seg = nw.slice(i, i + qw.length).join(' ')
    // compare whole words, and also just the start of the last word (typing in progress)
    if (editDist(seg, qs, max) <= max || editDist(seg.slice(0, qs.length), qs, max) <= max) return true
  }
  return false
}

// returns { nav, text } | { layers, text } | { features, text } | { error }
export function parseCommand(raw) {
  const s = raw.trim()
  if (!s.startsWith('/')) return { error: 'Commands start with “/”, e.g. /prelims or /river-tr' }
  const body = s.slice(1).trim()
  if (!body) return { error: 'Type a command after “/”' }
  const lower = body.toLowerCase()
  // "/timer", "/timer 25" (minutes), "/timer 1:30" (m:ss), "/timer 1:30:00" (h:mm:ss), "/timer 25 start"
  const tm = lower.match(/^timer\b\s*(.*)$/)
  if (tm) {
    const parts = tm[1].split(/\s+/).filter(Boolean)
    const go = parts.includes('start') || parts.includes('go')
    const t = parts.find((p) => /^\d+(?::\d{1,2}){0,2}$/.test(p))
    if (parts.some((p) => p !== t && !['start', 'go'].includes(p))) return { error: 'Timer: /timer, /timer 25 (minutes), /timer 1:30:00, or /timer 25 start' }
    if (!t) return { timer: {}, text: 'Timer: scroll to set the time, then Start' }
    const n = t.split(':').map(Number)
    const seconds = n.length === 1 ? n[0] * 60 : n.length === 2 ? n[0] * 60 + n[1] : n[0] * 3600 + n[1] * 60 + n[2]
    if (!seconds || seconds > 86399) return { error: 'Timer: choose between 1 second and 23:59:59' }
    return { timer: { seconds, start: go }, text: `Timer ${t}${n.length === 1 ? ' min' : ''}${go ? ' started' : ''}` }
  }
  // "/deselect gujarat", "/deselectgujarat", "/deselect up, tn", "/deselect" (all)
  const dm = lower.match(/^deselect\s*(.*)$/)
  if (dm) {
    const rest = dm[1].trim()
    if (!rest || ['all', 'allstates'].includes(key(rest))) return { states: { add: [], remove: [...STATES] }, text: 'Deselect every state' }
    const st = parseStates(rest.split(/[+,-]/).map((x) => x.trim()).filter(Boolean).map((x) => `-${x}`).join(''))
    if (st) return st
    return { error: `“${rest}” is not a state or UT name, e.g. /deselect gujarat or /deselect up, tn`, unknown: [rest] }
  }
  const fm = body.match(/^(show|hide)\b\s*(.*)$/i)
  if (fm) {
    const action = fm[1].toLowerCase()
    const names = fm[2].split(',').map((x) => x.trim()).filter(Boolean)
    if (!names.length) return { error: `Type what to ${action}, e.g. /${action} Kaziranga or /${action} ganga, yamuna` }
    if (action === 'show') { const st = parseStates(fm[2]); if (st) return st }  // "/show gujarat"
    // "/show rivers", "/hide np, tr": whole layers
    if (names.every((x) => resolve(x))) {
      const r = parseLayerList(names.map((x) => `${action === 'hide' ? '-' : '+'}${x}`).join(''), 'set')
      if (!r.error) return r
    }
    return { features: { action, names }, text: `${action === 'show' ? 'Show' : 'Hide'} ${names.join(', ')}` }
  }
  if (NAV[key(lower)]) return { nav: NAV[key(lower)][0], text: `Go to ${NAV[key(lower)][1]}` }
  if (['all', 'fill', 'none', 'reset', 'clean'].includes(key(lower))) {
    const m = key(lower)
    return { layers: { mode: m, on: [], off: [] },
      text: { all: 'Show every layer', fill: 'Fill the map: every layer on, with boundaries, relief and hidden features', none: 'Hide every layer', reset: 'Default layers', clean: 'Clean map: every layer off (/reset brings them back)' }[m] }
  }
  const st = parseStates(lower)
  if (st) return st
  const only = lower.match(/^only\s*[:+]?\s*(.*)$/)
  return only ? parseLayerList(only[1], 'only') : parseLayerList(lower, 'set')
}

const HINTS = [
  ['/prelims', 'Go to Prelims'], ['/mains', 'Go to Mains'], ['/essentials', 'Go to Essentials'],
  ['/map', 'India map'], ['/world', 'World map'], ['/practice', 'Practice rounds'], ['/recall', 'Active Recall'], ['/timeline', 'History timeline (ancient & medieval)'], ['/fill', 'Map: switch on every layer'], ['/timer', 'Timer: scroll to set the time, then start (/timer 25 for 25 min)'],
  ['/river-tr', 'Show rivers, hide tiger reserves'], ['/rivers+tr+br-ramsar', '+ shows a layer, - hides it'],
  ['/onlyriver', 'Show only rivers'], ['/only water', 'Show only one section'],
  ['/show ', 'Show a feature and zoom to it: /show Kaziranga'], ['/hide ', 'Hide features: /hide ganga, yamuna'],
  ['/gujarat', 'Any state or UT name opens its profile (/up, /tn, /kerala+tn); /-gujarat deselects'], ['/deselect gujarat', 'Deselect a state (/deselect alone clears every state)'], ['/clean', 'Clean map: switch off every layer'], ['/all', 'Show every layer'], ['/none', 'Hide every layer'], ['/reset', 'Default layers'], ['/pyq', 'Prelims PYQs'],
]
// The guide shown on an empty bar (and for /help): every kind of command, grouped, with an example each
const GUIDE = [
  ['Map: layers', [
    ['/show rivers', 'Switch a layer on (any layer name: rivers, np, tr, ramsar, passes…)'],
    ['/hide tr', 'Switch a layer off'],
    ['/river-tr', 'Mix in one go: + shows a layer, - hides it (/np+tr-ramsar)'],
    ['/only water', 'Show only one section or layer, hide the rest (/onlyriver)'],
    ['/fill', 'Fill the map: every layer, boundaries and relief on'],
    ['/clean', 'Clean map: every layer off'],
    ['/reset', 'Back to the default layers'],
    ['/all', 'Show every layer'],
    ['/none', 'Hide every layer'],
  ]],
  ['Map: places', [
    ['/show Kaziranga', 'Find a place on the map and zoom to it'],
    ['/hide ganga, yamuna', 'Hide particular places or rivers'],
    ['/gujarat', 'Open a state or UT profile (/up, /tn, /kerala+tn)'],
    ['/deselect gujarat', 'Deselect a state (/deselect alone clears all)'],
  ]],
  ['Go to', [
    ['/pyq', 'Prelims previous year questions'],
    ['/map', 'India map (/india)'], ['/world', 'World map'],
    ['/timeline', 'History timeline (ancient & medieval)'],
    ['/modern', 'Modern Indian history timeline, 1498–1950'],
    ['/climate', 'Environment & climate conventions (/conventions for the list)'],
    ['/syllabus', 'Prelims syllabus'],
    ['/prelims', 'Prelims'], ['/mains', 'Mains'], ['/essentials', 'Essentials'], ['/home', 'Home'],
  ]],
  ['Practice', [
    ['/practice', 'All practice rounds'],
    ['/mappractice', 'Map practice · India (/worldpractice for the world)'],
    ['/polity', 'Polity Recall: Articles, Amendments, Parts, Schedules'],
    ['/recall', 'Active Recall: chapter-wise questions'],
  ]],
  ['Tools', [
    ['/timer', 'Study timer: scroll to set the time, then start'],
    ['/timer 25', 'Start a 25-minute timer (/timer 1:30 for 1 h 30 min)'],
  ]],
]
// commands a typo should be matched against ("/resert" -> "/reset")
const VERBS = [...new Set(GUIDE.flatMap(([, items]) => items.map(([c]) => c.split(/[\s+\-,]/)[0]))
  .concat(['/show', '/hide', '/only', '/deselect', '/help']))]
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}
function didYouMean(q) {
  const word = q.split(/[\s+,]/)[0]
  if (word.length < 4) return []
  return VERBS.map((v) => [v, distance(word, v)]).filter(([v, d]) => d > 0 && d <= (v.length > 6 ? 2 : 1))
    .sort((a, b) => a[1] - b[1]).slice(0, 2)
    .map(([v]) => {
      const hit = GUIDE.flatMap(([, it]) => it).find(([c]) => c === v || c.startsWith(v + ' '))
      return [v + (['/show', '/hide', '/only', '/deselect'].includes(v) ? ' ' : ''), `Did you mean ${v}? ${hit ? hit[1] : ''}`.trim()]
    })
}
// examples right after "/show " or "/hide "
const SHOW_HIDE = {
  show: [['/show rivers', 'A whole layer'], ['/show Kaziranga', 'A place: zooms to it'], ['/show gujarat', 'A state profile'], ['/show np, tr', 'Several at once, separated by commas']],
  hide: [['/hide tr', 'A whole layer'], ['/hide ganga, yamuna', 'Particular places or rivers'], ['/hide np, tr', 'Several layers at once']],
}

const PAGES = Object.entries(NAV).map(([k, [, label]]) => [`/${k}`, label])
const COMMON = ['np', 'tr', 'br', 'ramsar', 'river', 'lake', 'dam', 'confluence', 'range', 'hill', 'peak', 'pass', 'glacier', 'plateau',
  'plain', 'desert', 'coast', 'tropic', 'meridian']

// Suggestions that finish the word being typed: "/river-t" -> "/river-tr", "/river-tropic" ...
function completions(value) {
  const m = value.match(/^(\/\s*(?:only\s*)?(?:.*[+\-,\s])?)([a-z&]*)$/i)
  if (!m) return []
  const [, head, part] = m
  const p = key(part)
  if (!p && !/[+\-,\s]$/.test(head)) return []
  const out = [], seen = new Set()
  const push = (name, info) => {
    const sig = info.ids.join()
    if (seen.has(sig)) return
    seen.add(sig)
    out.push([`${head}${name}`, info.label])
  }
  for (const n of COMMON) if (n.startsWith(p) && NAMES.has(n)) push(n, NAMES.get(n))
  for (const [n, info] of NAMES) if (n.startsWith(p) && n !== p) push(n, info)
  return out.slice(0, 7)
}

// Plain words: pages and lessons, state profiles, places on the open map, then the words in Prelims questions.
// Rows are [text, note, group, address, command]; with neither an address nor a command, the text itself is the command.
const STARTERS = ['/prelims/pyq', '/prelims/csat', '/mains', '/prelims/active-recall', '/essentials/maps/india', '/prelims/planner', '/notes']
function searchSite(value) {
  const q = value.trim()
  if (!q) {
    const last = readRecents().slice(0, 4).map((r, i) => [r.title, r.note, i === 0 ? 'Recent' : null, r.to])
    const seen = new Set(last.map((r) => r[3]))
    const pages = STARTERS.filter((to) => !seen.has(to)).map((to) => SITE_PAGES.find((p) => p.to === to)).map((p, i) => [p.title, p.note, i === 0 ? 'Go to' : null, p.to])
    return [...last, ...pages, ['/help', 'Every map and timer command', 'Commands']]
  }
  const pages = searchPages(q).map((p) => [p.title, p.note, null, p.to])
  const k = key(q)
  const states = k.length >= 2 ? STATES.filter((n) => key(n).startsWith(k) || STATE_ALIASES[k] === n).slice(0, 3).map((n) => [n, 'State profile on the map', null, null, `/${n.toLowerCase()}`]) : []
  const places = []
  if (window.__atlasIndex) {
    for (const r of matchFeatures(window.__atlasIndex, q)) {
      if (places.length >= 4) break
      if (!places.some(([c]) => c === r.props.name)) places.push([r.props.name, `${r.layerLabel} · on the map`, null, null, `/show ${r.props.name}`])
    }
  }
  const find = (paper) => `/prelims/pyq/questions?${new URLSearchParams({ paper, q })}`
  const pyqs = q.length < 3 ? [] : [[`Prelims GS questions with “${q}”`, 'PYQs', null, find('gs')], [`CSAT questions with “${q}”`, 'PYQs', null, find('csat')]]
  return [...pages, ...states, ...places, ...pyqs].slice(0, 12)
}

export default function CommandBar() {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(() => {
    try {
      const p = JSON.parse(localStorage.getItem(POS_KEY))
      if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) return clampPos(p)
    } catch { /* first visit */ }
    return clampPos({ x: window.innerWidth - CUBE - 22, y: window.innerHeight - CUBE - 150 })
  })

  const [cube, setCube] = useState(() => { try { return localStorage.getItem(HIDE_KEY) !== '1' } catch { return true } }) // the floating button, unless they hid it
  const [beside, setBeside] = useState(pos) // where the cube was when it opened the bar
  const [value, setValue] = useState('')
  const [docked, setDocked] = useState(true) // true: at the top of the screen; false: beside the cube
  const [pick, setPick] = useState(-1)   // -1: nothing highlighted, Enter runs exactly what was typed
  const [msg, setMsg] = useState(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey && (e.code === 'Space' || e.key === ' ' )) {
        e.preventDefault()
        setValue(''); setPick(-1); setDocked(true)
        setOpen((o) => !o)
      } else if (e.key === 'Escape') setOpen(false)
    }
    const onOpen = () => { setValue(''); setPick(-1); setDocked(true); setOpen(true) }
    const onMsg = (e) => setMsg(e.detail)   // results reported back by the map
    window.addEventListener('keydown', onKey)
    window.addEventListener('commandbar:open', onOpen)
    window.addEventListener('commandbar:msg', onMsg)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('commandbar:open', onOpen)
      window.removeEventListener('commandbar:msg', onMsg)
    }
  }, [])
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(null), msg.long ? 5000 : 2800)
    return () => clearTimeout(t)
  }, [msg])

  const parsed = useMemo(() => (value.trim().startsWith('/') && value.trim().length > 1 && !['/help', '/?'].includes(value.trim().toLowerCase()) ? parseCommand(value) : null), [value])
  const words = !value.trim().startsWith('/')
  const sugg = useMemo(() => {
    if (!value.trim().startsWith('/')) return open ? searchSite(value) : []
    const fm = value.match(/^\/\s*(show|hide)\s+(.*)$/i)
    if (fm) {
      if (!fm[2].trim()) return SHOW_HIDE[fm[1].toLowerCase()]
      const parts = fm[2].split(',')
      const last = parts.pop()
      const head = parts.length ? parts.map((x) => x.trim()).join(', ') + ', ' : ''
      const out = []
      // layer names first ("/hide np"), then features on the open map
      for (const [c, d] of completions(`/${last.trim()}`).slice(0, 3)) out.push([`/${fm[1].toLowerCase()} ${head}${c.slice(1)}`, `${d} (whole layer)`])
      if (window.__atlasIndex) {
        const seen = new Set()
        for (const r of matchFeatures(window.__atlasIndex, last)) {
          if (seen.has(r.props.name)) continue
          seen.add(r.props.name)
          out.push([`/${fm[1].toLowerCase()} ${head}${r.props.name}`, r.layerLabel + (r.props.state ? ` · ${r.props.state}` : '')])
          if (out.length >= 8) break
        }
      }
      return out
    }
    const q = value.trim().toLowerCase()
    if (q === '/' || q === '/help' || q === '/?') {
      const onMap = pathname.startsWith('/essentials/maps')
      const groups = onMap ? GUIDE : [GUIDE[2], GUIDE[0], GUIDE[1], GUIDE[3]]
      return groups.flatMap(([title, items]) => items.map(([c, d], i) => [c, d, i === 0 ? title : null]))
    }
    const pages = PAGES.filter(([c]) => c.startsWith(q) && c !== q)
    const dsel = q.match(/^\/deselect\s*/)
    const tail = dsel ? q.slice(dsel[0].length) : q
    const sq = key(tail.split(/[+,-]/).pop())
    const cut0 = Math.max(tail.lastIndexOf('+'), tail.lastIndexOf(','), tail.lastIndexOf('-'))
    const cut = dsel ? (cut0 >= 0 ? cut0 + dsel[0].length : -1) : cut0
    const head = cut >= 0 ? q.slice(0, cut + 1) + (dsel && q[cut] === ',' ? ' ' : '') : dsel ? '/deselect ' : '/'
    const drop = !!dsel || (cut >= 0 && q[cut] === '-')
    const states = sq.length >= 2
      ? STATES.filter((n) => key(n).startsWith(sq) && key(n) !== sq).map((n) => [`${head}${n.toLowerCase()}`, `${n} · ${drop ? 'deselect' : 'state profile'}`]) : []
    const hints = HINTS.filter(([c]) => c.startsWith(q) && c !== q && !pages.some(([p]) => p === c))
    const found = [...pages, ...states, ...completions(value), ...hints].slice(0, 8)
    return found.length ? found : didYouMean(q)
  }, [value, pathname, open])

  function choose([text, , , to, cmd]) {
    const c = cmd || text
    if (to) { setOpen(false); setValue(''); navigate(to) }
    else if (c.endsWith(' ') || c === '/help') { setValue(c); setPick(-1) }
    else run(c)
  }

  function run(cmdText) {
    const r = parseCommand(cmdText)
    if (r.error) { setMsg({ tone: 'err', text: r.error }); return }
    setOpen(false)
    setValue('')
    if (r.nav) { navigate(r.nav); setMsg({ tone: 'ok', text: r.text }); return }
    if (r.timer) { window.dispatchEvent(new CustomEvent('atlas:timer', { detail: r.timer })); setMsg({ tone: 'ok', text: r.text }); return }
    if (r.states) {
      if (pathname === '/essentials/maps/india' || pathname === '/essentials/maps') {
        window.dispatchEvent(new CustomEvent('atlas:states', { detail: r.states }))
      } else if (r.states.add.length) {
        window.__atlasPendingStates = r.states
        navigate('/essentials/maps/india')
      } else {
        setMsg({ tone: 'err', text: 'No state is selected here: open the India map first' })
        return
      }
      setMsg({ tone: 'ok', text: r.text })
      return
    }
    // map commands act on the open map; otherwise open the India map first
    const kind = r.features ? 'features' : 'layers'
    const onMap = /^\/essentials\/maps(\/(india|world))?\/?$/.test(pathname)
    const current = pathname.includes('/world') ? 'world' : 'india'
    if (onMap && (!r.map || r.map === current)) {
      window.dispatchEvent(new CustomEvent(`atlas:${kind}`, { detail: r[kind] }))
    } else {
      // layers found on only one map open that map; everything else opens the India map
      window[kind === 'features' ? '__atlasPendingFeatures' : '__atlasPendingLayers'] = r[kind]
      navigate(`/essentials/maps/${r.map ?? (onMap ? current : 'india')}`)
    }
    if (!r.features) setMsg({ tone: 'ok', text: r.text })  // feature results come back from the map
  }

  function switchCube() {
    const on = !cube
    setCube(on); setOpen(false)
    try { if (on) localStorage.removeItem(HIDE_KEY); else localStorage.setItem(HIDE_KEY, '1') } catch { /* kept until the page is closed */ }
    setMsg({ tone: 'ok', text: on ? 'The cube button is back' : 'Cube hidden. Use the search icon at the top to bring it back', long: !on })
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setPick((p) => Math.min(p + 1, sugg.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setPick((p) => Math.max(p - 1, -1)) }
    else if (e.key === 'Tab') {
      e.preventDefault()
      const s = sugg[pick >= 0 ? pick : 0]
      if (s && !s[3] && !s[4]) { setValue(s[0]); setPick(-1) }
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (pick >= 0 && sugg[pick]) { choose(sugg[pick]); return }  // a suggestion picked with the arrows
      if (words) { if (value.trim() && sugg[0]) choose(sugg[0]); return }  // plain words: the best match
      if (['/', '/help', '/?'].includes(value.trim().toLowerCase())) return
      run(value)                                                       // otherwise exactly what was typed
    }
  }

  return (
    <>
      {open && (
        <div className="cmdk" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false) }}>
          <div className="cmdk__box" role="dialog" aria-label="Search and commands" style={docked ? undefined : barPlacement(beside)}>
            <div className="cmdk__field">
              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden><path fill="currentColor" d="M8.5 3a5.5 5.5 0 1 0 3.4 9.83l3.63 3.64 1.06-1.06-3.63-3.64A5.5 5.5 0 0 0 8.5 3Zm0 1.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z" /></svg>
              <input autoFocus value={value} onChange={(e) => { setValue(e.target.value); setPick(-1) }} onKeyDown={onKeyDown}
                spellCheck={false} autoComplete="off" autoCapitalize="off" enterKeyHint="go" className={words ? '' : 'is-cmd'} aria-label="Search" placeholder="Search pages, lessons, states, PYQs…" />
              <button type="button" className="cmdk__x" onClick={() => setOpen(false)} aria-label="Close search">Esc</button>
            </div>
            {parsed && (
              /^\/\s*(show|hide)\s*$/i.test(value)
                ? <div className="cmdk__preview is-wait">Type a layer, place or state, or pick an example</div>
                : (parsed.unknown && sugg.length)
                ? <div className="cmdk__preview is-wait">Keep typing, or press Tab for {sugg[0][0]}</div>
                : <div className={`cmdk__preview ${parsed.error ? 'is-err' : ''}`}>{parsed.error || `↵  ${parsed.text}`}</div>
            )}
            {sugg.length > 0 && (
              <ul className="cmdk__list">
                {sugg.map(([c, d, group, to, cmd], i) => [
                  group && <li key={'g' + group} className="cmdk__group" aria-hidden>{group}</li>,
                  <li key={c + i}>
                    <button className={i === pick || (words && value.trim() && pick < 0 && i === 0) ? 'is-on' : ''} onMouseEnter={() => setPick(i)} onMouseLeave={() => setPick(-1)}
                      onClick={() => choose([c, d, group, to, cmd])}>
                      {to || cmd ? <b>{c}</b> : <code>{c}</code>}<span>{d}</span>
                    </button>
                  </li>,
                ])}
              </ul>
            )}
            {words && value.trim() && sugg.length === 0 && <p className="cmdk__none">Nothing found for “{value.trim()}”. Try a shorter word, or type / for commands.</p>}
            <div className="cmdk__foot">
              <span><kbd>↑</kbd><kbd>↓</kbd> pick</span>{!words && <span><kbd>Tab</kbd> complete</span>}<span><kbd>↵</kbd> {words ? 'open' : 'run'}</span>
              {words ? <span>Type <code>/</code> for map and timer commands</span> : <span><code>/help</code> all commands · <code>+</code> show · <code>-</code> hide</span>}
              <button type="button" className="cmdk__cube" onClick={switchCube}>{cube ? 'Hide the cube button' : 'Show the cube button'}</button>
            </div>
          </div>
        </div>
      )}
      {msg && <div className={`cmdk-toast cmdk-toast--${msg.tone}`}>{msg.text}</div>}
      {cube && <Cube pos={pos} setPos={setPos} open={open} onOpen={(at) => { setBeside(at); setValue(''); setPick(-1); setDocked(false); setOpen(true) }} />}
    </>
  )
}

// Place the bar beside the cube: below it when the cube is in the top half of the screen, above it otherwise;
// lined up with the cube's left edge (or right edge when the cube is on the right), kept on screen.
function barPlacement(cube) {
  const W = Math.min(720, window.innerWidth - 24)
  const gap = 10
  const vw = window.innerWidth, vh = window.innerHeight
  const onRight = cube.x + CUBE / 2 > vw / 2
  const left = Math.min(Math.max(onRight ? cube.x + CUBE - W : cube.x, 12), vw - W - 12)
  const below = cube.y + CUBE / 2 < vh / 2
  return below
    ? { position: 'absolute', width: W, left, top: cube.y + CUBE + gap, maxHeight: vh - (cube.y + CUBE + gap) - 12 }
    : { position: 'absolute', width: W, left, bottom: vh - cube.y + gap, maxHeight: cube.y - gap - 12, flexDirection: 'column-reverse' }
}

// Floating cube that opens the command bar. Drag it anywhere; the spot is remembered.
const CUBE = 44
const POS_KEY = 'prepverse.cmdCube'
const HIDE_KEY = 'upscatlas.hideCube'
function clampPos(p) {
  return { x: Math.min(Math.max(p.x, 6), window.innerWidth - CUBE - 6), y: Math.min(Math.max(p.y, 6), window.innerHeight - CUBE - 6) }
}
function Cube({ open, onOpen, pos, setPos }) {
  const drag = useRef(null)
  const [parked, setParked] = useState(() => !localStorage.getItem(POS_KEY)) // never moved yet: a page may choose where it waits (the 3D map does)
  const spot = (el) => (parked ? clampPos({ x: el.offsetLeft, y: el.offsetTop }) : pos)
  useEffect(() => {
    const onResize = () => setPos((p) => clampPos(p))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const onPointerDown = (e) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const at = spot(e.currentTarget)
    drag.current = { sx: e.clientX, sy: e.clientY, ox: at.x, oy: at.y, moved: false, was: { pos, parked } }
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy
    if (!d.moved && Math.hypot(dx, dy) < 4) return   // small wobble still counts as a click
    d.moved = true
    setParked(false)
    setPos(clampPos({ x: d.ox + dx, y: d.oy + dy }))
  }
  const onPointerUp = (e) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    const el = e.currentTarget
    if (!d.moved) { onOpen(spot(el)); return } // the bar opens beside the cube
    if (Math.abs(el.offsetLeft - pos.x) > 1 || Math.abs(el.offsetTop - pos.y) > 1) { setPos(d.was.pos); setParked(d.was.parked); return } // the page holds the cube in place for now, so its own spot is kept
    localStorage.setItem(POS_KEY, JSON.stringify(pos))
  }
  const onKeyDown = (e) => {
    // arrow keys move the cube too (accessibility); Enter / Space open the bar
    const step = e.shiftKey ? 40 : 10
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key]
    if (mv) {
      e.preventDefault()
      const at = spot(e.currentTarget)
      setParked(false)
      setPos((p) => { const o = parked ? at : p, n = clampPos({ x: o.x + mv[0], y: o.y + mv[1] }); localStorage.setItem(POS_KEY, JSON.stringify(n)); return n })
    }
  }

  return (
    <button className={`cmd-cube${open ? ' is-open' : ''}${drag.current?.moved ? ' is-dragging' : ''}${parked ? ' is-parked' : ''}`} style={{ left: pos.x, top: pos.y }}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={() => { drag.current = null }}
      onKeyDown={onKeyDown} onClick={(e) => { if (e.detail === 0) onOpen(spot(e.currentTarget)) }}
      onTouchEnd={(e) => e.preventDefault()} /* no mouse press follows a tap: it would land beside the bar and close it */
      aria-label="Search and commands (Ctrl+Space). Drag to move." title="Search and commands · Ctrl+Space · drag to move">
      <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden>
        <path d="M16 3 L28 9.5 L16 16 L4 9.5 Z" fill="#6ee7b7" />
        <path d="M4 9.5 L16 16 L16 29 L4 22.5 Z" fill="#10b981" />
        <path d="M28 9.5 L16 16 L16 29 L28 22.5 Z" fill="#047857" />
        <path d="M16 3 L28 9.5 L28 22.5 L16 29 L4 22.5 L4 9.5 Z M4 9.5 L16 16 L28 9.5 M16 16 L16 29" fill="none" stroke="#ecfdf5" strokeOpacity="0.35" strokeWidth="1" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
