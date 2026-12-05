import { DEM, FONT, GLYPHS } from './config.js'

const DATA = '/data/'
const OCEAN = '#070b12'
const LAND = '#121821'
const LAND_NEIGHBOUR = '#0d1219'

// Points with no boundary should always be visible; points standing in for a polygon fade out
// once the polygon is large enough to see.
const POINT_ONLY = ['in', ['get', 'src'], ['literal', ['approx', 'official-point']]]

export function baseStyle(region) {
  const sources = {
    countries: { type: 'geojson', data: DATA + 'world/countries.geojson' },
    countryLabels: { type: 'geojson', data: DATA + 'world/country_labels.geojson' },
    dem: { type: 'raster-dem', tiles: [DEM], tileSize: 256, encoding: 'terrarium', maxzoom: 12,
      attribution: 'Terrain: Mapzen / AWS Terrain Tiles' },
  }
  const layers = [{ id: 'bg', type: 'background', paint: { 'background-color': OCEAN } }]

  if (region === 'india') {
    sources.states = { type: 'geojson', data: DATA + 'india/states.geojson', promoteId: 'name' }
    sources.stateLabels = { type: 'geojson', data: DATA + 'india/state_labels.geojson' }
    sources.outline = { type: 'geojson', data: DATA + 'india/outline.geojson' }
    layers.push(
      { id: 'neighbours', type: 'fill', source: 'countries', filter: ['!=', ['get', 'code'], 'IND'],
        paint: { 'fill-color': LAND_NEIGHBOUR } },
      { id: 'neighbour-borders', type: 'line', source: 'countries', filter: ['!=', ['get', 'code'], 'IND'],
        paint: { 'line-color': '#252d39', 'line-width': 0.6 } },
      { id: 'india-land', type: 'fill', source: 'states', paint: { 'fill-color': LAND } },
      { id: 'hillshade', type: 'hillshade', source: 'dem',
        paint: { 'hillshade-shadow-color': '#000000', 'hillshade-highlight-color': '#3b4656',
          'hillshade-accent-color': '#0b0f15', 'hillshade-exaggeration': 0.45 } },
      { id: 'states-line', type: 'line', source: 'states',
        paint: { 'line-color': '#3a4658', 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.5, 8, 1.4],
          'line-dasharray': [3, 2] } },
      { id: 'india-outline', type: 'line', source: 'outline',
        paint: { 'line-color': '#7c8aa0', 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.9, 8, 2] } },
      { id: 'neighbour-labels', type: 'symbol', source: 'countryLabels', filter: ['!=', ['get', 'code'], 'IND'],
        layout: { 'text-field': ['get', 'name'], 'text-font': FONT.medium, 'text-size': 11,
          'text-transform': 'uppercase', 'text-letter-spacing': 0.15 },
        paint: { 'text-color': '#4b5563', 'text-halo-color': OCEAN, 'text-halo-width': 1 } },
    )
  } else {
    layers.push(
      { id: 'countries-fill', type: 'fill', source: 'countries',
        paint: { 'fill-color': ['match', ['get', 'color'],
          1, '#141b26', 2, '#17202b', 3, '#121925', 4, '#18212d', 5, '#131b24', 6, '#161e28', 7, '#121822', '#141b26'] } },
      { id: 'hillshade', type: 'hillshade', source: 'dem',
        paint: { 'hillshade-shadow-color': '#000000', 'hillshade-highlight-color': '#364152',
          'hillshade-accent-color': '#0b0f15', 'hillshade-exaggeration': 0.4 } },
      { id: 'countries-line', type: 'line', source: 'countries',
        paint: { 'line-color': '#3a4658', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.4, 6, 1.2] } },
      { id: 'india-world-outline', type: 'line', source: 'countries', filter: ['==', ['get', 'code'], 'IND'],
        paint: { 'line-color': '#7c8aa0', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.8, 6, 1.8] } },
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
  if (region === 'india') {
    map.addLayer({ id: 'state-labels', type: 'symbol', source: 'stateLabels',
      layout: { 'text-field': ['get', 'name'], 'text-font': FONT.medium,
        'text-size': ['interpolate', ['linear'], ['zoom'], 3.5, 9, 7, 13],
        'text-transform': 'uppercase', 'text-letter-spacing': 0.12, 'text-max-width': 8, 'text-padding': 4 },
      paint: { 'text-color': '#5b6678', 'text-halo-color': LAND, 'text-halo-width': 1.2 } })
  } else {
    map.addLayer({ id: 'country-labels', type: 'symbol', source: 'countryLabels',
      layout: { 'text-field': ['get', 'name'], 'text-font': FONT.medium,
        'text-size': ['interpolate', ['linear'], ['zoom'], 1, 9, 5, 13], 'text-max-width': 7,
        'text-transform': 'uppercase', 'text-letter-spacing': 0.08, 'text-padding': 3 },
      paint: { 'text-color': '#7d8796', 'text-halo-color': '#0d1219', 'text-halo-width': 1.2 } })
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
}

// ------------------------------------------------------------------- thematic layers
export function layerIds(item) {
  const ids = []
  if (item.line && item.noLineLabel) ids.push(`${item.id}-axis`)
  if (item.poly) ids.push(`${item.id}-fill`, `${item.id}-line`, `${item.id}-hl`)
  if (item.line && !item.noLineLabel) ids.push(`${item.id}-line`, `${item.id}-line-hit`, `${item.id}-hl`, `${item.id}-label`, `${item.id}-label2`)
  if (item.pts) ids.push(`${item.id}-pt`, `${item.id}-label`)
  if (item.pts && (item.id === 'w-straits' || item.id === 'w-channels')) ids.push(`${item.id}-hit`)
  if (item.label_only) ids.push(`${item.id}-label`)
  return [...new Set(ids)]
}

export function interactiveIds(item) {
  const ids = []
  if (item.poly) ids.push(`${item.id}-fill`)
  if (item.line && !item.noLineLabel) ids.push(`${item.id}-line-hit`)
  if (item.line && item.noLineLabel) ids.push(`${item.id}-axis`)
  if (item.pts) ids.push(`${item.id}-pt`)
  if (item.pts && (item.id === 'w-straits' || item.id === 'w-channels')) ids.push(`${item.id}-hit`)
  if (item.label_only || item.labelStyle === 'marine') ids.push(`${item.id}-label`)
  return ids
}

export function addThematic(map, item, data, beforeId) {
  const c = item.color
  const vis = item.on ? 'visible' : 'none'
  const add = (l) => map.addLayer({ ...l, layout: { visibility: vis, ...(l.layout || {}) } }, beforeId)
  const noMatch = ['==', ['get', 'id'], '__none__']

  if (item.poly) {
    map.addSource(`${item.id}-poly`, { type: 'geojson', data: data.poly })
    add({ id: `${item.id}-fill`, type: 'fill', source: `${item.id}-poly`,
      paint: { 'fill-color': c, 'fill-opacity': item.rangePoly ? (item.id === 'hills' ? 0.16 : 0.12) : item.waterPoly ? 0 : item.regionPoly ? 0.07 : item.waterFill ? 0.55 : 0.2 } })
    add({ id: `${item.id}-line`, type: 'line', source: `${item.id}-poly`,
      paint: { 'line-color': c, 'line-opacity': item.regionPoly ? 0.3 : item.waterPoly ? 0.45 : 0.85,
        'line-width': ['interpolate', ['linear'], ['zoom'], 1, item.waterPoly ? 0.6 : 0.5, 9, 1.6],
        ...(item.dashed || item.waterPoly ? { 'line-dasharray': [2, 1.5] } : {}) } })
    add({ id: `${item.id}-hl`, type: 'line', source: `${item.id}-poly`, filter: noMatch,
      paint: { 'line-color': '#ffffff', 'line-width': 2.5 } })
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
      paint: item.refLine
        ? { 'line-color': c, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1, 8, 1.8], 'line-opacity': 0.85, 'line-dasharray': [5, 3] }
        : { 'line-color': c, 'line-width': major, 'line-opacity': 0.9 } })
    add({ id: `${item.id}-line-hit`, type: 'line', source: `${item.id}-src`,
      paint: { 'line-color': '#000', 'line-opacity': 0, 'line-width': 10 } })
    add({ id: `${item.id}-hl`, type: 'line', source: `${item.id}-src`, filter: noMatch,
      layout: { 'line-cap': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': 3 } })
    // River names are point labels rotated along the river (built in scripts/build_data.py), because
    // line-placed labels do not render with the locally generated Inter glyphs.
    if (data.labels) map.addSource(`${item.id}-lbls`, { type: 'geojson', data: data.labels })
    const riverLabel = (id, minzoom, filter) => add({ id, type: 'symbol', source: data.labels ? `${item.id}-lbls` : `${item.id}-src`,
      minzoom, ...(filter ? { filter } : {}),
      layout: data.labels
        ? { 'text-field': ['get', 'name'], 'text-font': FONT.mediumItalic, 'text-size': 11, 'text-letter-spacing': 0.04,
          'text-rotate': ['get', 'rot'], 'text-rotation-alignment': 'map', 'text-padding': 4,
          'symbol-sort-key': ['-', 0, ['coalesce', ['get', 'lk'], 0]] }  // longer rivers win collisions
        : { 'symbol-placement': 'line', 'text-field': ['get', 'name'], 'text-font': FONT.italic, 'text-size': 11 },
      paint: { 'text-color': item.refLine ? lighten(c) : '#93c5fd', 'text-halo-color': OCEAN, 'text-halo-width': 1.3 } })
    if (item.id === 'w-rivers') {
      riverLabel(`${item.id}-label`, item.minzoom ?? 2.6, ['<=', ['coalesce', ['get', 'scalerank'], 9], 5])
    } else if (item.refLine) {
      riverLabel(`${item.id}-label`, item.minzoom ?? 0)
    } else {
      // tier 1: long rivers named from the national view; tier 2: the rest once zoomed in
      riverLabel(`${item.id}-label`, item.minzoom ?? 3.3, ['>=', ['coalesce', ['get', 'lk'], 0], 500])
      riverLabel(`${item.id}-label2`, 5, ['<', ['coalesce', ['get', 'lk'], 0], 500])
    }
  }
  if (item.pts) {
    map.addSource(`${item.id}-pts`, { type: 'geojson', data: data.pts })
    if (item.icon) {
      add({ id: `${item.id}-pt`, type: 'symbol', source: `${item.id}-pts`,
        layout: { 'icon-image': item.icon, 'icon-size': ['interpolate', ['linear'], ['zoom'], 3, 0.55, 8, 0.85],
          'icon-allow-overlap': true },
        paint: { 'icon-color': c, 'icon-halo-color': '#05070a', 'icon-halo-width': 1.5 } })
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
          'circle-color': hasPoly ? ['case', POINT_ONLY, '#0b0f15', c] : c,
          'circle-stroke-color': c,
          'circle-stroke-width': hasPoly ? ['case', POINT_ONLY, 1.8, 0.8] : 0.8,
          'circle-opacity': hasPoly ? fadeOut : 1,
          'circle-stroke-opacity': hasPoly ? fadeOut : 1,
        } })
    }
  }
  if (item.pts && (item.id === 'w-straits' || item.id === 'w-channels')) {
    add({ id: `${item.id}-hit`, type: 'circle', source: `${item.id}-pts`,
      paint: { 'circle-radius': 14, 'circle-color': '#000', 'circle-opacity': 0.001 } })
  }
  const labelSrc = item.pts ? `${item.id}-pts` : item.label_only ? `${item.id}-lbl` : null
  if (item.label_only) map.addSource(`${item.id}-lbl`, { type: 'geojson', data: data.label_only })
  if (labelSrc) {
    const isRegion = !!item.labelStyle
    const minzoom = item.minzoom ?? 4
    const textColor = isRegion ? c : lighten(c)
    add({ id: `${item.id}-label`, type: 'symbol', source: labelSrc, minzoom,
      layout: {
        ...(isRegion ? { 'symbol-sort-key': ['coalesce', ['get', 'rank'], 5] } : {}),
        ...(item.sign && isRegion ? { 'icon-image': item.sign, 'icon-size': ['interpolate', ['linear'], ['zoom'], 2, 0.45, 7, 0.7],
          'icon-anchor': 'bottom', 'icon-offset': [0, -2], 'text-anchor': 'top', 'icon-allow-overlap': true,
          ...(item.labelStyle === 'region' && !item.id.startsWith('w-') ? { 'icon-ignore-placement': true } : {}) } : {}),
        'text-field': ['get', 'name'],
        'text-font': isRegion ? FONT.mediumItalic : FONT.medium,
        'text-size': isRegion ? ['interpolate', ['linear'], ['zoom'], 3, 10, 7, 14] : 11,
        'text-max-width': isRegion ? 9 : 10,
        'text-letter-spacing': isRegion ? 0.12 : 0.02,
        ...(isRegion ? { 'text-transform': 'uppercase', 'text-rotate': ['coalesce', ['get', 'rot'], 0] } : {}),
        // relief labels on the India map never block river / park names (they still hide if they would overlap them)
        ...(item.labelStyle === 'region' && !item.id.startsWith('w-') ? { 'text-ignore-placement': true } : {}),
        // narrow straits sit between land labels: let their names move to free space around the point
        ...(item.id === 'w-straits' || item.id === 'w-channels'
          ? { 'text-variable-anchor': ['center', 'left', 'right', 'top', 'bottom'], 'text-radial-offset': 0.7, 'text-size': 10.5 } : {}),
        ...(item.pts && !isRegion ? { 'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': 0.8,
          'text-optional': true } : {}),
        'text-padding': 2,
        ...(!isRegion && item.poly ? { 'symbol-sort-key': ['-', 0, ['coalesce', ['get', 'area_km2'], 0]] } : {}),
      },
      paint: { 'text-color': textColor, 'text-halo-color': '#05070a', 'text-halo-width': 1.3,
        ...(item.sign && isRegion ? { 'icon-color': c, 'icon-halo-color': '#05070a', 'icon-halo-width': 1, 'icon-opacity': 0.9 } : {}) } })
  }
}

function lighten(hex) {
  const n = parseInt(hex.slice(1), 16)
  const mix = (v) => Math.round(v + (255 - v) * 0.35)
  const r = mix(n >> 16), g = mix((n >> 8) & 255), b = mix(n & 255)
  return `rgb(${r},${g},${b})`
}

export function highlight(map, items, sel) {
  for (const it of items) {
    if (!map.getLayer(`${it.id}-hl`)) continue
    const match = sel && sel.layer === it.id ? ['==', ['get', sel.key], sel.value] : ['==', ['get', 'id'], '__none__']
    map.setFilter(`${it.id}-hl`, match)
  }
}
