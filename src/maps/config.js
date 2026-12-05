// Layer catalogue for the Atlas. Each entry describes the data files and how it is drawn.

export const FONT = {
  regular: ['Inter Regular'],
  medium: ['Inter Medium'],
  semibold: ['Inter SemiBold'],
  italic: ['Inter Italic'],
  mediumItalic: ['Inter Medium Italic'],
}
// Inter glyphs are generated locally (scripts/build-glyphs.mjs); no public glyph server hosts Inter.
export const GLYPHS = '/fonts/{fontstack}/{range}.pbf'
export const DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'

export const SRC_BADGE = {
  official: { label: 'Official boundary', tone: 'good', hint: 'Boundary published by the Ramsar Convention Secretariat (RSIS).' },
  'official-state': { label: 'Survey of India based', tone: 'good', hint: 'State boundaries from DataMeet, derived from Survey of India maps.' },
  osm: { label: 'OSM boundary', tone: 'ok', hint: 'Boundary as mapped in OpenStreetMap. Generally accurate; may differ slightly from the gazette notification.' },
  ejatlas: { label: 'EJAtlas / WII boundary', tone: 'ok', hint: 'Boundary from the EJAtlas "Protected Area in India" layer (attributes from the Wildlife Institute of India). Not in OpenStreetMap.' },
  'osm-wider': { label: 'Boundary larger than notified park', tone: 'warn', hint: 'OpenStreetMap draws this park together with adjoining reserve or sanctuary areas, so the outline is larger than the notified National Park. Compare the notified area.' },
  'osm-partial': { label: 'Partial boundary', tone: 'warn', hint: 'The OpenStreetMap outline covers only part of the notified National Park.' },
  'osm-core': { label: 'Core area only', tone: 'warn', hint: 'No open boundary exists for the full reserve. Showing the National Park / Sanctuary boundaries that form its core, from OpenStreetMap.' },
  'osm-point': { label: 'OSM-verified location', tone: 'ok', hint: 'Position taken from the OpenStreetMap node for this feature.' },
  'official-point': { label: 'Official centroid', tone: 'warn', hint: 'No open boundary for this site. Point is the official centroid published by the Ramsar Secretariat.' },
  approx: { label: 'Approximate location', tone: 'warn', hint: 'No boundary is published in open data for this feature. The point marks its general location only.' },
  label: { label: 'Region label', tone: 'neutral', hint: 'Extensive region. The label marks its general position, not a boundary.' },
  ne: { label: 'Natural Earth', tone: 'neutral', hint: 'Natural Earth 1:10m dataset (Indian point-of-view edition for borders).' },
  'wiki-point': { label: 'Position from Wikipedia', tone: 'ok', hint: 'Not mapped in OpenStreetMap; position taken from the coordinates published on its Wikipedia article.' },
  gmba: { label: 'GMBA mountain inventory', tone: 'good', hint: 'Range outline from the GMBA Mountain Inventory v2 (Global Mountain Biodiversity Assessment), a scientific delineation of named mountain ranges.' },
  dem: { label: 'Elevation-derived', tone: 'good', hint: 'Range outline traced from elevation data: the hilly terrain inside the corridor that defines this range in Indian geography (GMBA keeps only its most rugged patches).' },
  glims: { label: 'GLIMS glacier inventory', tone: 'good', hint: 'Glacier outline from GLIMS (Global Land Ice Measurements from Space), the international glacier inventory.' },
  'osm-line': { label: 'OSM strait axis', tone: 'ok', hint: 'OpenStreetMap maps this strait or channel as a line along its course rather than as an area.' },
  'river-junction': { label: 'Computed from river courses', tone: 'good', hint: 'Confluence point computed where the two rivers meet on this map (river courses from OpenStreetMap).' },
}

// Helpers: one toggle per feature type. `where` filters a shared data file down to one type.
const physio = (id, label, kinds, color, sign, on = true, minzoom = 3.6) => ({
  id, label, color, sign, label_only: 'india/physio.geojson', where: { key: 'kind', values: kinds }, labelStyle: 'region', on, minzoom,
})
// Seas, gulfs, straits...: boundary polygons (Natural Earth / OSM), strait axis lines (OSM) and label points.
const marine = (id, label, kinds, color, on = true, minzoom = 1, shapes = true) => ({
  id, label, color, where: { key: 'kind', values: kinds }, labelStyle: 'marine', on, minzoom,
  pts: 'world/marine.geojson', markerOnlyIfNoShape: true,
  ...(shapes ? { poly: 'world/marine_polys.geojson', line: 'world/marine_lines.geojson', waterPoly: true, noLineLabel: true } : {}),
})
const landform = (id, label, kinds, color, sign, on = true, minzoom = 1.5) => ({
  id, label, color, sign, poly: 'world/regions.geojson', pts: 'world/region_labels.geojson', where: { key: 'kind', values: kinds },
  labelStyle: 'region', regionPoly: true, on, minzoom,
})

export const INDIA_LAYERS = [
  {
    group: 'Protected areas',
    items: [
      { id: 'np', label: 'National Parks', color: '#34d399', poly: 'india/np.geojson', pts: 'india/np_pts.geojson', on: true, minzoom: 4.4 },
      { id: 'tr', label: 'Tiger Reserves', color: '#f59e0b', poly: 'india/tr.geojson', pts: 'india/tr_pts.geojson', on: true, dashed: true, minzoom: 4.2 },
      { id: 'br', label: 'Biosphere Reserves', color: '#c084fc', poly: 'india/br.geojson', pts: 'india/br_pts.geojson', on: false, dashed: true, minzoom: 4.2 },
      { id: 'ramsar', label: 'Ramsar Sites', color: '#22d3ee', poly: 'india/ramsar.geojson', pts: 'india/ramsar_pts.geojson', on: false, minzoom: 5.4 },
    ],
  },
  {
    group: 'Water',
    items: [
      { id: 'rivers', label: 'Rivers', color: '#60a5fa', line: 'india/rivers.geojson', labels: 'india/river_labels.geojson', on: true, minzoom: 3.3 },
      { id: 'lakes', label: 'Lakes', color: '#38bdf8', poly: 'india/lakes.geojson', pts: 'india/lakes_pts.geojson', on: true, waterFill: true, minzoom: 5 },
      { id: 'dams', label: 'Dams & barrages', color: '#fb923c', icon: 'square', pts: 'india/dams.geojson', on: false, minzoom: 5 },
      { id: 'confluences', label: 'Confluences (prayag / sangam)', color: '#7dd3fc', icon: 'ring', pts: 'india/confluences.geojson', on: false, minzoom: 4.6 },
    ],
  },
  {
    group: 'Relief',
    items: [
      { id: 'ranges', label: 'Mountain ranges', color: '#fb7185', sign: 'sign-range', poly: 'india/ranges.geojson', pts: 'india/ranges_pts.geojson',
        where: { key: 'tier', values: ['major'] }, labelStyle: 'region', rangePoly: true, on: true, minzoom: 3.6 },
      { id: 'hills', label: 'Hills & sub-ranges', color: '#fdba74', sign: 'sign-hills', poly: 'india/ranges.geojson', pts: 'india/ranges_pts.geojson',
        where: { key: 'tier', values: ['minor'] }, labelStyle: 'region', rangePoly: true, on: true, minzoom: 5.2 },
      physio('otherhills', 'Other hills (label only)', ['hills'], '#c08457', 'sign-hills', false, 4.2),
      physio('plateaus', 'Plateaus', ['plateau'], '#a78bfa', 'sign-plateau'),
      { id: 'peaks', label: 'Peaks', color: '#f5f5f4', icon: 'triangle', pts: 'india/peaks.geojson', on: false, minzoom: 4.5 },
      { id: 'passes', label: 'Mountain passes', color: '#f472b6', icon: 'sign-pass', pts: 'india/passes.geojson', on: false, minzoom: 4.8 },
      { id: 'glaciers', label: 'Glaciers', color: '#bae6fd', icon: 'sign-snow', poly: 'india/glaciers.geojson', pts: 'india/glaciers_pts.geojson', on: false, minzoom: 5 },
    ],
  },
  {
    group: 'Lowlands & coasts',
    items: [
      physio('plains', 'Plains & valleys', ['plain'], '#84cc16', 'sign-plain'),
      physio('deserts', 'Deserts', ['desert'], '#facc15', 'sign-desert'),
      physio('coasts', 'Coasts', ['coast'], '#2dd4bf', 'sign-coast', false),
    ],
  },
  {
    group: 'Reference lines',
    items: [
      { id: 'ref-tropic', label: 'Tropic of Cancer', color: '#fbbf24', line: 'india/ref_lines.geojson', labels: 'india/ref_lines_labels.geojson',
        where: { key: 'kind', values: ['tropic'] }, refLine: true, on: true, minzoom: 3 },
      { id: 'ref-meridian', label: 'Standard Meridian (82°30′ E)', color: '#f87171', line: 'india/ref_lines.geojson', labels: 'india/ref_lines_labels.geojson',
        where: { key: 'kind', values: ['meridian'] }, refLine: true, on: false, minzoom: 3 },
    ],
  },
  {
    group: 'Political',
    items: [
      { id: 'states', label: 'State / UT boundaries', color: '#94a3b8', on: true, base: true },
    ],
  },
]

export const WORLD_LAYERS = [
  {
    group: 'Political',
    items: [
      { id: 'countries', label: 'Countries', color: '#94a3b8', on: true, base: true },
    ],
  },
  {
    group: 'Reference lines',
    items: [
      { id: 'wref-equator', label: 'Equator', color: '#fbbf24', line: 'world/ref_lines.geojson', labels: 'world/ref_lines_labels.geojson',
        where: { key: 'kind', values: ['equator'] }, refLine: true, on: false, minzoom: 0 },
      { id: 'wref-tropics', label: 'Tropics of Cancer & Capricorn', color: '#fb923c', line: 'world/ref_lines.geojson', labels: 'world/ref_lines_labels.geojson',
        where: { key: 'kind', values: ['tropic'] }, refLine: true, on: false, minzoom: 0 },
      { id: 'wref-polar', label: 'Arctic & Antarctic Circles', color: '#93c5fd', line: 'world/ref_lines.geojson', labels: 'world/ref_lines_labels.geojson',
        where: { key: 'kind', values: ['polar'] }, refLine: true, on: false, minzoom: 0 },
      { id: 'wref-meridians', label: 'Prime Meridian & 180° (Date Line)', color: '#f87171', line: 'world/ref_lines.geojson', labels: 'world/ref_lines_labels.geojson',
        where: { key: 'kind', values: ['meridian', 'idl'] }, refLine: true, on: false, minzoom: 0 },
    ],
  },
  {
    group: 'Oceans & seas',
    items: [
      marine('w-oceans', 'Oceans', ['ocean'], '#7dd3fc', true, 1, false),
      marine('w-seas', 'Seas', ['sea'], '#38bdf8'),
      marine('w-gulfs', 'Gulfs', ['gulf'], '#22d3ee', true),
      marine('w-bays', 'Bays', ['bay'], '#5eead4', false),
      marine('w-straits', 'Straits', ['strait'], '#f472b6', true, 1.2),
      marine('w-channels', 'Channels & sounds', ['channel', 'sound'], '#c084fc', false, 1.2),
      marine('w-other-water', 'Fjords, lagoons & reefs', ['fjord', 'lagoon', 'reef', 'river'], '#7dd3fc', false),
    ],
  },
  {
    group: 'Inland water',
    items: [
      { id: 'w-rivers', label: 'Major rivers', color: '#60a5fa', line: 'world/rivers.geojson', labels: 'world/river_labels.geojson', on: true, minzoom: 2.6 },
      { id: 'w-lakes', label: 'Major lakes', color: '#38bdf8', poly: 'world/lakes.geojson', on: true, waterFill: true },
    ],
  },
  {
    group: 'Landforms',
    items: [
      landform('w-ranges', 'Mountain ranges', ['Range/mtn'], '#fb7185', 'sign-range'),
      landform('w-plateaus', 'Plateaus', ['Plateau'], '#a78bfa', 'sign-plateau', false),
      landform('w-deserts', 'Deserts', ['Desert'], '#facc15', 'sign-desert'),
      landform('w-plains', 'Plains, lowlands & tundra', ['Plain', 'Lowland', 'Tundra'], '#84cc16', 'sign-plain', false),
      landform('w-basins', 'Basins', ['Basin'], '#d4a373', 'sign-basin', false),
      landform('w-valleys', 'Valleys & gorges', ['Valley', 'Gorge'], '#fb923c', 'sign-valley', false),
      landform('w-deltas', 'Deltas & wetlands', ['Delta', 'Wetlands'], '#4ade80', 'sign-delta', false),
      landform('w-peninsulas', 'Peninsulas, capes & isthmuses', ['Pen/cape', 'Peninsula', 'Isthmus'], '#e879f9', 'sign-cape', false),
      landform('w-islands', 'Island groups', ['Island group'], '#67e8f9', 'sign-island', false),
      landform('w-coasts', 'Coasts', ['Coast'], '#2dd4bf', 'sign-coast', false),
      landform('w-geoareas', 'Geographic regions', ['Geoarea'], '#cbd5e1', 'sign-region', false),
      { id: 'w-peaks', label: 'Peaks', color: '#f5f5f4', icon: 'triangle', pts: 'world/peaks.geojson',
        where: { key: 'kind', values: ['mountain'] }, on: false, minzoom: 3 },
      { id: 'w-depressions', label: 'Depressions', color: '#94a3b8', icon: 'tri-down', pts: 'world/peaks.geojson',
        where: { key: 'kind', values: ['depression'] }, on: false, minzoom: 2 },
    ],
  },
]

export const VIEWS = {
  india: { center: [80.5, 22.5], zoom: 3.9, bounds: [[60, 2], [102, 40]], minZoom: 3 },
  world: { center: [40, 20], zoom: 1.3, minZoom: 0.6 },
}
