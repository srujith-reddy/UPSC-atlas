import { DEM, FONT, GLYPHS } from './config.js'
import { SIGN_PATHS } from './signPaths.js'
import { getTheme } from '../theme.js'

const DATA = '/data/'
// Base-map colours for each site theme; read when a map style or layer is built
const PALETTES = {
  dark: {
    ocean: '#070b12', land: '#121821', neighbour: '#0d1219', neighbourBorder: '#252d39',
    shade: '#000000', shadeHi: '#3b4656', shadeAccent: '#0b0f15', shadeHiWorld: '#414d5e',
    statesLine: '#3a4658', outline: '#7c8aa0', neighbourLabel: '#4b5563', stateLabel: '#5b6678',
    countries: ['#141b26', '#17202b', '#121925', '#18212d', '#131b24', '#161e28', '#121822'],
    countriesLine: '#303b4b', indiaWorld: '#66758b', countryLabel: '#7d8796', countryHalo: '#0d1219',
    hl: '#ffffff', halo: '#05070a', badge: '#0b0f15', riverLabel: '#93c5fd',
  },
  light: {
    ocean: '#dce8f2', land: '#fbfaf7', neighbour: '#eceae5', neighbourBorder: '#c9c6bf',
    shade: '#8b8f96', shadeHi: '#ffffff', shadeAccent: '#b9bcc2', shadeHiWorld: '#ffffff',
    statesLine: '#a3abb7', outline: '#4b5565', neighbourLabel: '#8b93a0', stateLabel: '#6b7280',
    countries: ['#f6f4ef', '#f1efe9', '#f8f6f1', '#efede6', '#f4f2ec', '#f2f0ea', '#f7f5f0'],
    countriesLine: '#b8b4ac', indiaWorld: '#4b5565', countryLabel: '#6b7280', countryHalo: '#f6f4ef',
    hl: '#0f172a', halo: '#ffffff', badge: '#ffffff', riverLabel: '#1d4ed8',
  },
}
let P = PALETTES.dark
const usePalette = () => { P = PALETTES[getTheme()] }

// Points with no boundary should always be visible; points standing in for a polygon fade out
// once the polygon is large enough to see.
const POINT_ONLY = ['in', ['get', 'src'], ['literal', ['approx', 'official-point']]]

// Names appear this many zoom steps before each layer's own minzoom, so most places are named at the
// first India / world view or after one zoom step (collision detection still keeps names from overlapping)
const EARLY = 1.2
const labelZoom = (z) => Math.max(0, z - EARLY)

// Zoomed out, long official suffixes are shortened ("Mudumalai National Park" -> "Mudumalai NP"): a one-line name
// takes a third of the space, so neighbouring parks (Bandipur / Mudumalai) both get named. Full names from zoom 10
const SHORT = [[' National Park', ' NP'], [' Tiger Reserve', ' TR'], [' Wildlife Sanctuary', ' WLS'],
  [' Biosphere Reserve', ' BR'], [' Elephant Reserve', ' ER'], [' Bird Sanctuary', ' BS']]
const shortName = SHORT.reduceRight((rest, [suf, ab]) => ['let', 'i', ['index-of', suf, ['get', 'name']],
  ['case', ['>=', ['var', 'i'], 0], ['concat', ['slice', ['get', 'name'], 0, ['var', 'i']], ab], rest]], ['get', 'name'])
const SHORT_NAME_FIELD = ['step', ['zoom'], ['coalesce', ['get', 'short'], shortName], 10, ['get', 'name']]

export function baseStyle(region) {
  usePalette()
  const sources = {
    countries: { type: 'geojson', data: DATA + 'world/countries.geojson' },
    countryLabels: { type: 'geojson', data: DATA + 'world/country_labels.geojson' },
    dem: { type: 'raster-dem', tiles: [DEM], tileSize: 256, encoding: 'terrarium', maxzoom: 12 },
  }
  const layers = [{ id: 'bg', type: 'background', paint: { 'background-color': P.ocean } }]

  if (region === 'india') {
    sources.states = { type: 'geojson', data: DATA + 'india/states.geojson', promoteId: 'name' }
    sources.stateLabels = { type: 'geojson', data: DATA + 'india/state_labels.geojson' }
    sources.outline = { type: 'geojson', data: DATA + 'india/outline.geojson' }
    layers.push(
      { id: 'neighbours', type: 'fill', source: 'countries', filter: ['!=', ['get', 'code'], 'IND'],
        paint: { 'fill-color': P.neighbour } },
      { id: 'neighbour-borders', type: 'line', source: 'countries', filter: ['!=', ['get', 'code'], 'IND'],
        paint: { 'line-color': P.neighbourBorder, 'line-width': 0.6 } },
      { id: 'india-land', type: 'fill', source: 'states', paint: { 'fill-color': P.land } },
      { id: 'hillshade', type: 'hillshade', source: 'dem',
        paint: { 'hillshade-shadow-color': P.shade, 'hillshade-highlight-color': P.shadeHi,
          'hillshade-accent-color': P.shadeAccent, 'hillshade-exaggeration': 0.45 } },
      { id: 'states-line', type: 'line', source: 'states',
        paint: { 'line-color': P.statesLine, 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.5, 8, 1.4],
          'line-dasharray': [3, 2] } },
      { id: 'india-outline', type: 'line', source: 'outline',
        paint: { 'line-color': P.outline, 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.9, 8, 2] } },
      { id: 'neighbour-labels', type: 'symbol', source: 'countryLabels', filter: ['!=', ['get', 'code'], 'IND'],
        layout: { 'text-field': ['get', 'name'], 'text-font': FONT.medium, 'text-size': 11,
          'text-transform': 'uppercase', 'text-letter-spacing': 0.15 },
        paint: { 'text-color': P.neighbourLabel, 'text-halo-color': P.ocean, 'text-halo-width': 1 } },
    )
  } else {
    layers.push(
      { id: 'countries-fill', type: 'fill', source: 'countries',
        paint: { 'fill-color': ['match', ['get', 'color'],
          1, P.countries[0], 2, P.countries[1], 3, P.countries[2], 4, P.countries[3], 5, P.countries[4], 6, P.countries[5], 7, P.countries[6], P.countries[0]] } },
      { id: 'hillshade', type: 'hillshade', source: 'dem',
        paint: { 'hillshade-shadow-color': P.shade, 'hillshade-highlight-color': P.shadeHiWorld,
          'hillshade-accent-color': P.shadeAccent, 'hillshade-exaggeration': 0.43 } },
      { id: 'countries-line', type: 'line', source: 'countries',
        paint: { 'line-color': P.countriesLine, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.4, 6, 1.2] } },
      { id: 'india-world-outline', type: 'line', source: 'countries', filter: ['==', ['get', 'code'], 'IND'],
        paint: { 'line-color': P.indiaWorld, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.8, 6, 1.8] } },
    )
  }
  return {
    version: 8,
    glyphs: GLYPHS,
    sources,
    layers,
  }
}

// Labels for the base map that should sit above every thematic layer
export function addTopLabels(map, region) {
  usePalette()
  if (region === 'india') {
    // phones: small states and union territories (under 10,000 km²: Delhi, Goa, Sikkim...) are named from
    // zoom 4.5, so the whole-India view names the big states instead
    const stName = phone() ? ['step', ['zoom'], ['case', ['>=', ['coalesce', ['get', 'area_km2'], 0], 10000], ['get', 'name'], ''], 4.5, ['get', 'name']]
      : ['get', 'name']
    map.addLayer({ id: 'state-labels', type: 'symbol', source: 'stateLabels',
      layout: { 'text-field': stName, 'text-font': FONT.medium,
        'text-size': ['interpolate', ['linear'], ['zoom'], 3.5, 10, 7, 13.5],
        'text-transform': 'uppercase', 'text-letter-spacing': 0.12, 'text-max-width': 8, 'text-padding': 4,
        // larger states are named first when space is short
        'symbol-sort-key': ['-', 0, ['coalesce', ['get', 'area_km2'], 0]] },
      paint: { 'text-color': P.stateLabel, 'text-halo-color': P.land, 'text-halo-width': 1.2 } })
  } else {
    // phones: places smaller than 10,000 km² (small islands, enclaves) are named from zoom 3, so the few
    // names that fit on a small screen are the countries people look for
    const name = phone() ? ['step', ['zoom'], ['case', ['>=', ['coalesce', ['get', 'area_km2'], 0], 10000], ['get', 'name'], ''], 3, ['get', 'name']]
      : ['get', 'name']
    map.addLayer({ id: 'country-labels', type: 'symbol', source: 'countryLabels',
      layout: { 'text-field': name, 'text-font': FONT.medium,
        'text-size': ['interpolate', ['linear'], ['zoom'], 1, 9, 5, 13], 'text-max-width': 7,
        'text-transform': 'uppercase', 'text-letter-spacing': 0.08, 'text-padding': 3,
        // larger countries are named first when space is short (phones, the whole-world view)
        'symbol-sort-key': ['-', 0, ['coalesce', ['get', 'area_km2'], 0]] },
      paint: { 'text-color': P.countryLabel, 'text-halo-color': P.countryHalo, 'text-halo-width': 1.2 } })
  }
}

// ------------------------------------------------------------------- icons (SDF, recoloured per layer)
export function addIcons(map) {
  const make = (name, draw) => {
    if (map.hasImage(name)) return
    const s = 32
    const c = document.createElement('canvas')
    c.width = c.height = s
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    if (draw(ctx, s) !== 'stroke') ctx.fill()
    else ctx.stroke()
    map.addImage(name, ctx.getImageData(0, 0, s, s), { sdf: true, pixelRatio: 2 })
  }
  make('triangle', (x, s) => { x.moveTo(s / 2, 4); x.lineTo(s - 4, s - 6); x.lineTo(4, s - 6); x.closePath() })
  make('tri-down', (x, s) => { x.moveTo(4, 6); x.lineTo(s - 4, 6); x.lineTo(s / 2, s - 4); x.closePath() })
  make('diamond', (x, s) => { x.moveTo(s / 2, 3); x.lineTo(s - 3, s / 2); x.lineTo(s / 2, s - 3); x.lineTo(3, s / 2); x.closePath() })
  make('square', (x, s) => { x.rect(7, 7, s - 14, s - 14) })
  make('ring', (x, s) => { x.arc(s / 2, s / 2, s / 2 - 5, 0, Math.PI * 2); x.moveTo(s / 2 + s / 2 - 11, s / 2); x.arc(s / 2, s / 2, s / 2 - 11, 0, Math.PI * 2, true) })
  // relief signs (drawn above region labels)
  make('sign-range', (x) => { x.moveTo(2, 26); x.lineTo(10, 10); x.lineTo(15, 18); x.lineTo(21, 6); x.lineTo(30, 26); x.closePath() })
  make('sign-hills', (x) => { x.moveTo(2, 26); x.quadraticCurveTo(9, 6, 16, 26); x.moveTo(13, 26); x.quadraticCurveTo(21, 10, 30, 26); x.closePath() })
  make('sign-plateau', (x) => { x.moveTo(2, 26); x.lineTo(9, 11); x.lineTo(23, 11); x.lineTo(30, 26); x.closePath() })
  make('sign-desert', (x) => { x.moveTo(2, 22); x.quadraticCurveTo(9, 12, 16, 22); x.quadraticCurveTo(23, 12, 30, 22); x.moveTo(6, 29); x.quadraticCurveTo(12, 22, 18, 29); return 'stroke' })
  make('sign-plain', (x) => { x.moveTo(3, 10); x.lineTo(29, 10); x.moveTo(3, 17); x.lineTo(29, 17); x.moveTo(3, 24); x.lineTo(29, 24); return 'stroke' })
  make('sign-coast', (x) => { x.moveTo(2, 14); x.quadraticCurveTo(9, 6, 16, 14); x.quadraticCurveTo(23, 22, 30, 14); x.moveTo(2, 23); x.quadraticCurveTo(9, 15, 16, 23); x.quadraticCurveTo(23, 31, 30, 23); return 'stroke' })
  make('sign-snow', (x) => { for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; x.moveTo(16 + 13 * Math.cos(a), 16 + 13 * Math.sin(a)); x.lineTo(16 - 13 * Math.cos(a), 16 - 13 * Math.sin(a)) } return 'stroke' })
  make('sign-pass', (x) => { x.moveTo(8, 4); x.quadraticCurveTo(15, 16, 8, 28); x.moveTo(24, 4); x.quadraticCurveTo(17, 16, 24, 28); return 'stroke' })
  make('sign-basin', (x) => { x.moveTo(3, 9); x.quadraticCurveTo(16, 36, 29, 9); return 'stroke' })
  make('sign-valley', (x) => { x.moveTo(3, 6); x.lineTo(16, 26); x.lineTo(29, 6); return 'stroke' })
  make('sign-delta', (x) => { x.moveTo(16, 3); x.lineTo(16, 14); x.lineTo(5, 29); x.moveTo(16, 14); x.lineTo(16, 29); x.moveTo(16, 14); x.lineTo(27, 29); return 'stroke' })
  make('sign-cape', (x) => { x.moveTo(3, 6); x.lineTo(13, 6); x.quadraticCurveTo(29, 16, 13, 26); x.lineTo(3, 26); x.closePath() })
  make('sign-island', (x) => { x.arc(10, 12, 6, 0, Math.PI * 2); x.moveTo(29, 20); x.arc(23, 20, 6, 0, Math.PI * 2); x.moveTo(14, 27); x.arc(10, 27, 3.5, 0, Math.PI * 2) })
  make('sign-region', (x) => { x.rect(5, 5, 22, 22); return 'stroke' })
  // picture symbols defined as SVG paths (shared with the layer list)
  for (const [name, { mode, d, w }] of Object.entries(SIGN_PATHS)) {
    if (map.hasImage(name)) continue
    const c = document.createElement('canvas')
    c.width = c.height = 32
    const ctx = c.getContext('2d')
    ctx.fillStyle = ctx.strokeStyle = '#fff'
    ctx.lineWidth = w || 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    const path = new Path2D(d)
    if (mode === 'stroke') ctx.stroke(path); else ctx.fill(path)
    map.addImage(name, ctx.getImageData(0, 0, 32, 32), { sdf: true, pixelRatio: 2 })
  }
  // UPSC layers: energy, ports, volcanoes, species, art & culture, heritage
  make('sign-nuclear', (x) => {  // trefoil
    x.arc(16, 16, 3, 0, Math.PI * 2)
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3
      x.moveTo(16 + 6 * Math.cos(a - 0.5), 16 + 6 * Math.sin(a - 0.5))
      x.arc(16, 16, 14, a - 0.5, a + 0.5); x.arc(16, 16, 6, a + 0.5, a - 0.5, true); x.closePath()
    }
  })
  make('sign-factory', (x) => { x.moveTo(3, 29); x.lineTo(3, 15); x.lineTo(11, 20); x.lineTo(11, 15); x.lineTo(19, 20); x.lineTo(19, 4); x.lineTo(25, 4); x.lineTo(25, 29); x.closePath() })
  make('sign-sun', (x) => {
    x.arc(16, 16, 6, 0, Math.PI * 2)
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; x.moveTo(16 + 10 * Math.cos(a), 16 + 10 * Math.sin(a)); x.lineTo(16 + 14 * Math.cos(a), 16 + 14 * Math.sin(a)) }
    return 'stroke'
  })
  make('sign-wind', (x) => {
    x.moveTo(16, 16); x.lineTo(16, 30)
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3; x.moveTo(16, 16); x.lineTo(16 + 13 * Math.cos(a), 16 + 13 * Math.sin(a)) }
    return 'stroke'
  })
  make('sign-anchor', (x) => {
    x.moveTo(19, 6); x.arc(16, 6, 3, 0, Math.PI * 2); x.moveTo(16, 9); x.lineTo(16, 28)
    x.moveTo(10, 14); x.lineTo(22, 14); x.moveTo(5, 19); x.quadraticCurveTo(7, 28, 16, 28); x.quadraticCurveTo(25, 28, 27, 19)
    return 'stroke'
  })
  make('sign-volcano', (x) => { x.moveTo(2, 29); x.lineTo(12, 12); x.lineTo(20, 12); x.lineTo(30, 29); x.closePath(); x.moveTo(13, 9); x.arc(13, 6, 3, 0, Math.PI * 2); x.moveTo(22, 7); x.arc(19, 6, 3, 0, Math.PI * 2) })
  make('sign-paw', (x) => {
    x.ellipse(16, 21, 7, 6, 0, 0, Math.PI * 2)
    for (const [cx, cy] of [[7, 12], [13, 7], [19, 7], [25, 12]]) { x.moveTo(cx + 3, cy); x.arc(cx, cy, 3, 0, Math.PI * 2) }
  })
  make('star', (x) => {
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 14, a = -Math.PI / 2 + (i * Math.PI) / 5; const px = 16 + r * Math.cos(a), py = 17 + r * Math.sin(a); i ? x.lineTo(px, py) : x.moveTo(px, py) }
    x.closePath()
  })
  make('star4', (x) => { x.moveTo(16, 2); x.lineTo(20, 12); x.lineTo(30, 16); x.lineTo(20, 20); x.lineTo(16, 30); x.lineTo(12, 20); x.lineTo(2, 16); x.lineTo(12, 12); x.closePath() })
  make('sign-frame', (x) => { x.rect(4, 4, 24, 24); x.moveTo(9, 23); x.lineTo(14, 15); x.lineTo(18, 20); x.lineTo(21, 16); x.lineTo(24, 23); return 'stroke' })
  make('sign-swords', (x) => { x.moveTo(5, 5); x.lineTo(27, 27); x.moveTo(27, 5); x.lineTo(5, 27); x.moveTo(3, 21); x.lineTo(11, 29); x.moveTo(29, 21); x.lineTo(21, 29); return 'stroke' })
  make('sign-mask', (x) => {
    x.moveTo(4, 6); x.quadraticCurveTo(16, 2, 28, 6); x.quadraticCurveTo(29, 26, 16, 30); x.quadraticCurveTo(3, 26, 4, 6); x.closePath()
  })
  make('sign-temple', (x) => { x.moveTo(16, 3); x.lineTo(29, 11); x.lineTo(3, 11); x.closePath(); x.rect(5, 13, 4, 12); x.rect(14, 13, 4, 12); x.rect(23, 13, 4, 12); x.rect(3, 26, 26, 3) })
}

// ------------------------------------------------------------------- thematic layers
// picture-symbol layers (energy, minerals, crops, ports, culture...) sit on a dark disc with a coloured ring:
// big enough to click, and the disc is centred exactly on the point at every zoom
export const isBadge = (item) => !!(item.pts && item.icon && item.icon.startsWith('sign-'))
// phones: markers are smaller at the country / world view so they do not pile on top of each other;
// from zoom 8 they are the same size as on a computer
const phone = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 820px)').matches
const zoomStops = (desk, mob) => ['interpolate', ['linear'], ['zoom'], ...(phone() ? mob : desk)]
const badgeR = () => zoomStops([3, 8, 5, 10, 8, 13, 12, 15], [3, 6, 5, 8, 8, 12, 12, 15])

// an invisible copy of each marker sits above every label, so names find space around icons instead of
// covering them. Only badges and plain dots (dots that turn into shapes when zoomed in are left out)
const blocks = (item) => !!item.pts && (isBadge(item) || (!item.icon && !item.poly))

export function layerIds(item) {
  const ids = []
  if (blocks(item)) ids.push(`${item.id}-block`)
  if (isBadge(item)) ids.push(`${item.id}-bg`)
  if (item.line && item.noLineLabel) ids.push(`${item.id}-axis`)
  if (item.poly) ids.push(`${item.id}-fill`, `${item.id}-case`, `${item.id}-line`, `${item.id}-hl`)
  if (item.line && !item.noLineLabel) ids.push(`${item.id}-line`, `${item.id}-line-hit`, `${item.id}-hl`, `${item.id}-label`, `${item.id}-label2`)
  if (item.line && item.flow) ids.push(`${item.id}-arrow`)
  if (item.ends) ids.push(`${item.id}-end`, `${item.id}-endlbl`)
  if (item.core) ids.push(`${item.id}-core-fill`, `${item.id}-core-line`, `${item.id}-core-label`)
  if (item.pts) ids.push(`${item.id}-pt`, `${item.id}-label`)
  if (item.pts && (item.id === 'w-straits' || item.id === 'w-channels')) ids.push(`${item.id}-hit`)
  if (item.label_only) ids.push(`${item.id}-label`)
  return [...new Set(ids)]
}

export function interactiveIds(item) {
  const ids = []
  if (isBadge(item)) ids.push(`${item.id}-bg`)
  if (item.poly) ids.push(`${item.id}-fill`)
  if (item.line && !item.noLineLabel) ids.push(`${item.id}-line-hit`)
  if (item.line && item.noLineLabel) ids.push(`${item.id}-axis`)
  if (item.ends) ids.push(`${item.id}-end`)
  if (item.pts) ids.push(`${item.id}-pt`)
  if (item.pts && (item.id === 'w-straits' || item.id === 'w-channels')) ids.push(`${item.id}-hit`)
  if (item.label_only || item.labelStyle === 'marine') ids.push(`${item.id}-label`)
  return ids
}

export function addThematic(map, item, data, beforeId) {
  usePalette()
  const c = item.color
  // colorBy: each feature carries its own colour (a kingdom, a company, a kind of edict); item.color is the fallback
  const cc = item.colorBy ? ['coalesce', ['get', item.colorBy], c] : c
  const vis = item.on ? 'visible' : 'none'
  const add = (l) => map.addLayer({ ...l, layout: { visibility: vis, ...(l.layout || {}) } }, beforeId)
  const noMatch = ['==', ['get', 'id'], '__none__']

  if (item.poly) {
    map.addSource(`${item.id}-poly`, { type: 'geojson', data: data.poly })
    // small areas (parks, reserves, wetlands, lakes): a dark casing and a thick outline, so the real shape of a
    // park a few km across shows at the national view instead of a speck
    const small = !item.waterPoly && !item.regionPoly && !item.rangePoly
    add({ id: `${item.id}-fill`, type: 'fill', source: `${item.id}-poly`,
      paint: { 'fill-color': cc, 'fill-opacity': item.fillOpacity ?? (item.rangePoly ? (item.id === 'hills' ? 0.16 : 0.12) : item.waterPoly ? 0 : item.regionPoly ? 0.11
        : item.waterFill ? 0.6 : 0.3) } })
    if (small) add({ id: `${item.id}-case`, type: 'line', source: `${item.id}-poly`,
      layout: { 'line-join': 'round' },
      paint: { 'line-color': P.halo, 'line-opacity': 0.7, 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 3.6, 6, 3.4, 9, 3.6] } })
    add({ id: `${item.id}-line`, type: 'line', source: `${item.id}-poly`,
      ...(small ? { layout: { 'line-join': 'round' } } : {}),
      paint: { 'line-color': cc, 'line-opacity': item.regionPoly ? 0.4 : item.waterPoly ? 0.45 : 0.95,
        'line-width': small ? ['interpolate', ['linear'], ['zoom'], 3, 1.8, 6, 1.6, 9, 2]
          : ['interpolate', ['linear'], ['zoom'], 1, item.waterPoly ? 0.6 : 0.9, 4, item.waterPoly ? 0.9 : 1.3, 9, 2],
        ...(item.dashed || item.waterPoly ? { 'line-dasharray': [2, 1.5] } : {}) } })
    add({ id: `${item.id}-hl`, type: 'line', source: `${item.id}-poly`, filter: noMatch,
      paint: { 'line-color': P.hl, 'line-width': 2.5 } })
  }
  if (item.line && item.noLineLabel) {
    // strait / channel axes drawn as lines (OSM maps some straits that way)
    map.addSource(`${item.id}-axis`, { type: 'geojson', data: data.line })
    add({ id: `${item.id}-axis`, type: 'line', source: `${item.id}-axis`,
      layout: { 'line-cap': 'round' },
      paint: { 'line-color': c, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 2, 8, 5], 'line-opacity': 0.75,
        'line-dasharray': [1, 1] } })
  } else if (item.line) {
    map.addSource(`${item.id}-src`, { type: 'geojson', data: data.line })
    const major = item.id === 'w-rivers'
      ? ['interpolate', ['linear'], ['zoom'], 1, ['case', ['<=', ['get', 'scalerank'], 3], 0.9, 0.35], 6, 1.8]
      : ['interpolate', ['linear'], ['zoom'], 3, 0.8, 6, 1.6, 10, 3]
    add({ id: `${item.id}-line`, type: 'line', source: `${item.id}-src`,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: item.flow
        ? { 'line-color': cc, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, item.flow === 'wide' ? 2.2 : 1.6, 6, item.flow === 'wide' ? 5 : 3.2],
          // proposed / stalled routes are drawn fainter
          'line-opacity': ['case', ['in', ['get', 'status'], ['literal', ['Proposed', 'Stalled']]], 0.4, 0.85],
          ...(item.blur ? { 'line-blur': 1.5 } : {}) }
        : item.refLine
        ? { 'line-color': c, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1, 8, 1.8], 'line-opacity': 0.85, 'line-dasharray': [5, 3] }
        : item.dashLine
          ? { 'line-color': c, 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 1.6, 6, 2.6, 10, 4], 'line-opacity': 0.95, 'line-dasharray': [2, 1.2] }
          : { 'line-color': c, 'line-width': major, 'line-opacity': 0.9 } })
    add({ id: `${item.id}-line-hit`, type: 'line', source: `${item.id}-src`,
      paint: { 'line-color': '#000', 'line-opacity': 0, 'line-width': 10 } })
    // flows (winds, corridors, pipelines): arrowheads along the line show the direction
    if (item.flow) add({ id: `${item.id}-arrow`, type: 'symbol', source: `${item.id}-src`,
      layout: { 'symbol-placement': 'line', 'symbol-spacing': item.flow === 'wide' ? 120 : 150, 'icon-image': 'sign-arrow',
        'icon-size': ['interpolate', ['linear'], ['zoom'], 1, item.flow === 'wide' ? 1.05 : 0.85, 6, item.flow === 'wide' ? 1.6 : 1.3], 'icon-allow-overlap': true,
        'icon-rotation-alignment': 'map', 'icon-keep-upright': false },
      paint: { 'icon-color': cc, 'icon-halo-color': P.halo, 'icon-halo-width': 1 } })
    add({ id: `${item.id}-hl`, type: 'line', source: `${item.id}-src`, filter: noMatch,
      layout: { 'line-cap': 'round' }, paint: { 'line-color': P.hl, 'line-width': 3 } })
    // River names are point labels rotated along the river (built in scripts/build_data.py), because
    // line-placed labels do not render with the locally generated Inter glyphs.
    if (data.labels) map.addSource(`${item.id}-lbls`, { type: 'geojson', data: data.labels })
    const riverLabel = (id, minzoom, filter) => add({ id, type: 'symbol', source: data.labels ? `${item.id}-lbls` : `${item.id}-src`,
      minzoom, ...(filter ? { filter } : {}),
      layout: data.labels
        ? { 'text-field': ['get', 'name'], 'text-font': FONT.mediumItalic, 'text-size': ['interpolate', ['linear'], ['zoom'], 3, 11.5, 7, 13], 'text-letter-spacing': 0.04,
          'text-rotate': ['get', 'rot'], 'text-rotation-alignment': 'map', 'text-padding': 4,
          'symbol-sort-key': ['-', 0, ['coalesce', ['get', 'lk'], 0]] }  // longer rivers win collisions
        : { 'symbol-placement': 'line', 'text-field': ['get', 'name'], 'text-font': FONT.italic, 'text-size': 11 },
      paint: { 'text-color': item.flow ? cc : item.refLine || item.dashLine ? lighten(c) : P.riverLabel, 'text-halo-color': item.flow ? P.halo : P.ocean, 'text-halo-width': 1.6 } })
    if (item.noLineText) {
      // named by its own points instead
    } else if (item.id === 'w-rivers') {
      riverLabel(`${item.id}-label`, labelZoom(item.minzoom ?? 2.6), ['<=', ['coalesce', ['get', 'scalerank'], 9], 5])
    } else if (item.refLine) {
      riverLabel(`${item.id}-label`, item.minzoom ?? 0)
    } else {
      // tier 1: long rivers named from the national view; tier 2: the rest once zoomed in
      riverLabel(`${item.id}-label`, labelZoom(item.minzoom ?? 3.3), ['>=', ['coalesce', ['get', 'lk'], 0], 500])
      riverLabel(`${item.id}-label2`, labelZoom(5), ['<', ['coalesce', ['get', 'lk'], 0], 500])
    }
  }
  if (item.ends && data.ends) {
    // start (filled) and end (ringed) of each route, named
    map.addSource(`${item.id}-ends`, { type: 'geojson', data: data.ends })
    const isStart = ['==', ['get', 'role'], 'start']
    add({ id: `${item.id}-end`, type: 'circle', source: `${item.id}-ends`,
      paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 3, 4, 6, 6, 10, 8],
        'circle-color': ['case', isStart, c, P.badge], 'circle-stroke-color': ['case', isStart, P.halo, c],
        'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 3, 1.5, 8, 2.5] } })
    add({ id: `${item.id}-endlbl`, type: 'symbol', source: `${item.id}-ends`, minzoom: labelZoom(4.2),
      layout: { 'text-field': ['concat', ['get', 'name'], ['case', isStart, ' (start)', ' (end)']], 'text-font': FONT.medium, 'text-size': 11,
        'text-anchor': 'top', 'text-offset': [0, 0.9], 'text-max-width': 9, 'text-padding': 2 },
      paint: { 'text-color': lighten(c), 'text-halo-color': P.halo, 'text-halo-width': 1.3 } })
  }
  // core: protected areas inside each marker's place (elephant reserves), outlined only when that marker is selected.
  // Each feature lists its markers' ids in `ers` ("|er-a|er-b|").
  if (item.core && data.core) {
    map.addSource(`${item.id}-core`, { type: 'geojson', data: data.core })
    const none = ['==', ['get', 'ers'], '__none__']
    add({ id: `${item.id}-core-fill`, type: 'fill', source: `${item.id}-core`, filter: none,
      paint: { 'fill-color': c, 'fill-opacity': 0.22 } })
    add({ id: `${item.id}-core-line`, type: 'line', source: `${item.id}-core`, filter: none,
      paint: { 'line-color': c, 'line-width': ['interpolate', ['linear'], ['zoom'], 4, 1.2, 9, 2.4] } })
    add({ id: `${item.id}-core-label`, type: 'symbol', source: `${item.id}-core`, filter: none,
      layout: { 'text-field': ['get', 'name'], 'text-font': FONT.mediumItalic, 'text-size': 11, 'text-max-width': 9, 'text-padding': 2 },
      paint: { 'text-color': lighten(c), 'text-halo-color': P.halo, 'text-halo-width': 1.3 } })
  }
  if (item.pts) {
    map.addSource(`${item.id}-pts`, { type: 'geojson', data: data.pts })
    if (isBadge(item)) {
      add({ id: `${item.id}-bg`, type: 'circle', source: `${item.id}-pts`,
        paint: { 'circle-radius': badgeR(), 'circle-color': P.badge, 'circle-opacity': 0.94,
          'circle-stroke-color': cc, 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 3, 1.2, 8, 1.8], 'circle-pitch-alignment': 'map' } })
      add({ id: `${item.id}-pt`, type: 'symbol', source: `${item.id}-pts`,
        layout: { 'icon-image': item.icon, 'icon-size': zoomStops([3, 0.68, 5, 0.85, 8, 1.1, 12, 1.25], [3, 0.5, 5, 0.68, 8, 1.0, 12, 1.25]),
          'icon-anchor': 'center', 'icon-allow-overlap': true, 'icon-ignore-placement': true },
        paint: { 'icon-color': cc } })
    } else if (item.icon) {
      add({ id: `${item.id}-pt`, type: 'symbol', source: `${item.id}-pts`,
        layout: { 'icon-image': item.icon, 'icon-size': ['interpolate', ['linear'], ['zoom'], 3, 0.7, 8, 0.95],
          'icon-allow-overlap': true },
        paint: { 'icon-color': c, 'icon-halo-color': P.halo, 'icon-halo-width': 1.5 } })
    } else {
      const hasPoly = !!item.poly
      // zoom must be the top-level input, so the per-feature test goes inside each stop
      const always = item.id === 'w-straits' || item.id === 'w-channels'
      const fadeOut = item.rangePoly ? 0 : always ? 1 : item.markerOnlyIfNoShape
        ? ['case', ['in', ['get', 'src'], ['literal', ['osm-point', 'approx']]], 1, 0]
        : item.regionPoly ? 0 : ['interpolate', ['linear'], ['zoom'], 5.5, 1, 7.5, ['case', POINT_ONLY, 1, 0]]
      add({ id: `${item.id}-pt`, type: 'circle', source: `${item.id}-pts`,
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, always ? 3.5 : 3, 8, always ? 6.5 : 5.5],
          // a place that has a shape is shown by its outline alone; only places with no shape keep a marker
          'circle-color': hasPoly ? ['case', POINT_ONLY, P.badge, 'rgba(0,0,0,0)'] : c,
          'circle-stroke-color': c,
          'circle-stroke-width': hasPoly ? ['case', POINT_ONLY, 1.8, 0] : 0.8,
          'circle-opacity': hasPoly ? fadeOut : 1,
          'circle-stroke-opacity': hasPoly ? fadeOut : 1,
        } })
    }
  }
  if (blocks(item)) {
    if (!map.hasImage('blocker')) map.addImage('blocker', { width: 32, height: 32, data: new Uint8Array(32 * 32 * 4) }, { pixelRatio: 2 })
    // sized a little inside the marker (badge diameter 2R, dot diameter 6-11 px); the image is 16 css px at size 1
    const size = isBadge(item) ? zoomStops([3, 0.6, 5, 0.8, 8, 1.1, 12, 1.3], [3, 0.45, 5, 0.62, 8, 1.0, 12, 1.3])
      : ['interpolate', ['linear'], ['zoom'], 1, 0.375, 8, 0.69]
    add({ id: `${item.id}-block`, type: 'symbol', source: `${item.id}-pts`,
      layout: { 'icon-image': 'blocker', 'icon-size': size, 'icon-allow-overlap': true, 'icon-padding': 0 },
      paint: { 'icon-opacity': 0 } })
  }
  if (item.pts && (item.id === 'w-straits' || item.id === 'w-channels')) {
    add({ id: `${item.id}-hit`, type: 'circle', source: `${item.id}-pts`,
      paint: { 'circle-radius': 14, 'circle-color': '#000', 'circle-opacity': 0.001 } })
  }
  const labelSrc = item.pts ? `${item.id}-pts` : item.label_only ? `${item.id}-lbl` : null
  if (item.label_only) map.addSource(`${item.id}-lbl`, { type: 'geojson', data: data.label_only })
  if (labelSrc) {
    const isRegion = !!item.labelStyle
    const minzoom = labelZoom(item.minzoom ?? 4)
    const textColor = item.colorBy ? (isRegion ? cc : P.hl) : isRegion ? c : lighten(c)
    add({ id: `${item.id}-label`, type: 'symbol', source: labelSrc, minzoom,
      layout: {
        ...(isRegion ? { 'symbol-sort-key': ['coalesce', ['get', 'rank'], 5] } : {}),
        ...(item.sign && isRegion ? { 'icon-image': item.sign, 'icon-size': ['interpolate', ['linear'], ['zoom'], 2, 0.45, 7, 0.7],
          'icon-anchor': 'bottom', 'icon-offset': [0, -2], 'text-anchor': 'top', 'icon-allow-overlap': true } : {}),
        'text-field': isRegion ? ['get', 'name'] : SHORT_NAME_FIELD,
        'text-font': isRegion ? FONT.mediumItalic : FONT.medium,
        'text-size': isRegion ? ['interpolate', ['linear'], ['zoom'], 3, 11, 7, 14.5] : ['interpolate', ['linear'], ['zoom'], 3, 11.5, 7, 13],
        'text-max-width': isRegion ? 9 : 10,
        'text-letter-spacing': isRegion ? 0.12 : 0.02,
        ...(isRegion ? { 'text-transform': 'uppercase', 'text-rotate': ['coalesce', ['get', 'rot'], 0] } : {}),
        // few, large areas on the world map (pressure belts): always name them. On the India map every label
        // takes part in collisions, so no two names ever overlap; MapsPage decides which one wins
        ...(item.labelOverlap && item.id.startsWith('w-') ? { 'text-allow-overlap': true } : {}),
        // narrow straits sit between land labels: let their names move to free space around the point
        ...(item.id === 'w-straits' || item.id === 'w-channels'
          ? { 'text-variable-anchor': ['center', 'left', 'right', 'top', 'bottom'], 'text-radial-offset': 0.7, 'text-size': 10.5 } : {}),
        // badge labels sit at a fixed place under the disc, so they never hop around as the zoom changes
        // spreadLabels: crowded points (HQ cities in Europe) try each side of their badge and never overlap;
        // places with more bodies win, the rest appear as you zoom in
        ...(item.spreadLabels ? { 'text-variable-anchor': ['right', 'left', 'top', 'bottom', 'top-right', 'bottom-right', 'top-left', 'bottom-left'],
          'text-radial-offset': ['interpolate', ['linear'], ['zoom'], 1, 0.9, 6, 1.3], 'text-justify': 'auto', 'text-size': 11.5,
          'symbol-sort-key': ['-', 0, ['coalesce', ['get', 'n'], 1]] }
        : isBadge(item) ? { 'text-anchor': 'top', 'text-offset': ['interpolate', ['linear'], ['zoom'], 3, ['literal', [0, 0.85]], 5, ['literal', [0, 1.0]],
          8, ['literal', [0, 1.3]], 12, ['literal', [0, 1.5]]] }
          // a name always sits in the same place under its place (no hopping to another side as you zoom);
          // when it has no room it waits for the next zoom step instead of moving
          : item.pts && !isRegion ? { 'text-anchor': 'top', 'text-offset': [0, 0.7], 'text-optional': true } : {}),
        'text-padding': 2,
        ...(!isRegion && item.poly ? { 'symbol-sort-key': ['-', 0, ['coalesce', ['get', 'area_km2'], 0]] } : {}),
      },
      paint: { 'text-color': textColor, 'text-halo-color': P.halo, 'text-halo-width': 1.6,
        ...(item.sign && isRegion ? { 'icon-color': cc, 'icon-halo-color': P.halo, 'icon-halo-width': 1, 'icon-opacity': 0.9 } : {}) } })
  }
}

// label colour for a layer: lighter than the layer on the dark map, darker on the light map
function lighten(hex) {
  const n = parseInt(hex.slice(1), 16)
  const mix = P === PALETTES.light ? (v) => Math.round(v * 0.62) : (v) => Math.round(v + (255 - v) * 0.35)
  const r = mix(n >> 16), g = mix((n >> 8) & 255), b = mix(n & 255)
  return `rgb(${r},${g},${b})`
}

export function highlight(map, items, sel) {
  for (const it of items) {
    if (!map.getLayer(`${it.id}-hl`)) continue
    const match = sel && sel.layer === it.id ? ['==', ['get', sel.key], sel.value] : ['==', ['get', 'id'], '__none__']
    map.setFilter(`${it.id}-hl`, match)
  }
  for (const it of items) {
    if (!it.core || !map.getLayer(`${it.id}-core-fill`)) continue
    const f = sel && sel.layer === it.id ? ['in', `|${sel.value}|`, ['get', 'ers']] : ['==', ['get', 'ers'], '__none__']
    for (const part of ['fill', 'line', 'label']) map.setFilter(`${it.id}-core-${part}`, f)
  }
}
