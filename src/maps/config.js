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

// Helpers: one toggle per feature type. `where` filters a shared data file down to one type.
const physio = (id, label, kinds, color, sign, on = false, minzoom = 3.6) => ({
  id, label, color, sign, label_only: 'india/physio.geojson', where: { key: 'kind', values: kinds }, labelStyle: 'region', on, minzoom,
})
// Seas, gulfs, straits...: boundary polygons (Natural Earth / OSM), strait axis lines (OSM) and label points.
const marine = (id, label, kinds, color, on = false, minzoom = 1, shapes = true) => ({
  id, label, color, where: { key: 'kind', values: kinds }, labelStyle: 'marine', on, minzoom,
  pts: 'world/marine.geojson', markerOnlyIfNoShape: true,
  ...(shapes ? { poly: 'world/marine_polys.geojson', line: 'world/marine_lines.geojson', waterPoly: true, noLineLabel: true } : {}),
})
const landform = (id, label, kinds, color, sign, on = false, minzoom = 1.5) => ({
  id, label, color, sign, poly: 'world/regions.geojson', pts: 'world/region_labels.geojson', where: { key: 'kind', values: kinds },
  labelStyle: 'region', regionPoly: true, on, minzoom,
})

export const INDIA_LAYERS = [
  {
    group: 'Protected areas',
    items: [
      { id: 'np', label: 'National Parks', color: '#34d399', poly: 'india/np.geojson', pts: 'india/np_pts.geojson', on: true, minzoom: 4.4 },
      { id: 'tr', label: 'Tiger Reserves', color: '#f59e0b', poly: 'india/tr.geojson', pts: 'india/tr_pts.geojson', on: false, dashed: true, minzoom: 4.2 },
      { id: 'br', label: 'Biosphere Reserves', color: '#c084fc', poly: 'india/br.geojson', pts: 'india/br_pts.geojson', on: false, dashed: true, minzoom: 4.2 },
      { id: 'er', label: 'Elephant Reserves', color: '#d4a373', icon: 'sign-elephant', pts: 'india/er_pts.geojson', core: 'india/er_core.geojson', on: false, minzoom: 4.2 },
      { id: 'ramsar', label: 'Ramsar Sites', color: '#22d3ee', poly: 'india/ramsar.geojson', pts: 'india/ramsar_pts.geojson', on: false, minzoom: 5.4 },
      { id: 'pa-new', label: 'Added since Dec 2024 (sanctuaries, tiger reserves, Ramsar)', color: '#22c55e', colorBy: 'col', icon: 'sign-bird', pts: 'india/new_protected.geojson', on: false, minzoom: 4 },
    ],
  },
  {
    group: 'Water',
    items: [
      { id: 'rivers', label: 'Rivers', color: '#60a5fa', line: 'india/rivers.geojson', labels: 'india/river_labels.geojson', on: false, minzoom: 3.3 },
      { id: 'lakes', label: 'Lakes', color: '#38bdf8', poly: 'india/lakes.geojson', pts: 'india/lakes_pts.geojson', on: false, waterFill: true, minzoom: 5 },
      { id: 'dams', label: 'Dams & barrages', color: '#fb923c', icon: 'square', pts: 'india/dams.geojson', on: false, minzoom: 5 },
      { id: 'waterfalls', label: 'Waterfalls', color: '#67e8f9', icon: 'sign-waterfall', pts: 'india/waterfalls.geojson', on: false, minzoom: 4.4 },
      { id: 'gorges', label: 'Gorges', color: '#fbbf24', icon: 'sign-gorge', pts: 'india/gorges.geojson', on: false, minzoom: 4.4 },
      { id: 'mangroves', label: 'Mangrove forests', color: '#4ade80', icon: 'sign-mangrove', pts: 'india/mangroves.geojson', on: false, minzoom: 4 },
      { id: 'confluences', label: 'Confluences (prayag / sangam)', color: '#7dd3fc', icon: 'ring', pts: 'india/confluences.geojson', on: false, minzoom: 4.6 },
    ],
  },
  {
    group: 'Relief',
    items: [
      { id: 'ranges', label: 'Mountain ranges', color: '#fb7185', sign: 'sign-range', poly: 'india/ranges.geojson', pts: 'india/ranges_pts.geojson',
        where: { key: 'tier', values: ['major'] }, labelStyle: 'region', rangePoly: true, on: false, minzoom: 3.6 },
      { id: 'hills', label: 'Hills & sub-ranges', color: '#fdba74', sign: 'sign-hills', poly: 'india/ranges.geojson', pts: 'india/ranges_pts.geojson',
        where: { key: 'tier', values: ['minor'] }, labelStyle: 'region', rangePoly: true, on: false, minzoom: 5.2 },
      physio('otherhills', 'Other hills (label only)', ['hills'], '#c08457', 'sign-hills', false, 4.2),
      physio('plateaus', 'Plateaus', ['plateau'], '#a78bfa', 'sign-plateau'),
      { id: 'peaks', label: 'Peaks', color: '#f5f5f4', icon: 'triangle', pts: 'india/peaks.geojson', on: false, minzoom: 4.5 },
      { id: 'passes', label: 'Mountain passes', color: '#f472b6', icon: 'sign-pass', pts: 'india/passes.geojson', on: false, minzoom: 4.8 },
      { id: 'glaciers', label: 'Glaciers', color: '#bae6fd', icon: 'sign-snow', poly: 'india/glaciers.geojson', pts: 'india/glaciers_pts.geojson', on: false, minzoom: 5 },
      { id: 'volcanoes', label: 'Volcanoes', color: '#ef4444', icon: 'sign-volcano', pts: 'india/volcanoes.geojson', on: false, minzoom: 3.5 },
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
    group: 'Protected flora & fauna',
    items: [
      { id: 'species', label: 'Protected species (at their reserve)', color: '#a3e635', icon: 'sign-paw', pts: 'india/species.geojson', on: false, minzoom: 4 },
    ],
  },
  {
    group: 'Energy',
    items: [
      { id: 'spr', label: 'Strategic Petroleum Reserves', color: '#f59e0b', icon: 'sign-storage', pts: 'india/spr.geojson', on: false, minzoom: 4 },
      { id: 'nuclear', label: 'Nuclear power plants', color: '#e879f9', icon: 'sign-dome', pts: 'india/nuclear.geojson', on: false, minzoom: 4 },
      { id: 'hydro', label: 'Hydroelectric power plants', color: '#38bdf8', icon: 'sign-hydro', pts: 'india/hydro.geojson', on: false, minzoom: 4 },
      { id: 'thermal', label: 'Thermal (coal) power plants', color: '#a8a29e', icon: 'sign-coal', pts: 'india/thermal.geojson', on: false, minzoom: 4.5 },
      { id: 'solar', label: 'Solar parks', color: '#fde047', icon: 'sign-solar-panel', pts: 'india/solar.geojson', on: false, minzoom: 4.5 },
      { id: 'wind', label: 'Wind farms', color: '#5eead4', icon: 'sign-wind', pts: 'india/wind.geojson', on: false, minzoom: 4.5 },
    ],
  },
  {
    group: 'Minerals & ores',
    items: [
      { id: 'crit-min', label: 'Critical minerals (lithium, graphite, rare earths…)', color: '#a3e635', colorBy: 'col', icon: 'sign-crystal', pts: 'india/critical_minerals.geojson', on: false, minzoom: 4 },
      { id: 'soils', label: 'Soil types', color: '#c2410c', colorBy: 'col', sign: 'sign-soil', poly: 'india/soils.geojson', pts: 'india/soils_pts.geojson',
        labelStyle: 'region', regionPoly: true, fillOpacity: 0.3, labelOverlap: true, on: false, minzoom: 3.5 },
      { id: 'coalfields', label: 'Coalfields & lignite', color: '#78716c', icon: 'sign-minecart', pts: 'india/coalfields.geojson', on: false, minzoom: 4 },
      { id: 'ores', label: 'Metallic ores (iron, bauxite, copper…)', color: '#fb923c', icon: 'sign-pickaxe', pts: 'india/ores.geojson', on: false, minzoom: 4 },
      { id: 'minerals-other', label: 'Non-metallic & atomic minerals', color: '#c084fc', icon: 'sign-gem', pts: 'india/minerals_other.geojson', on: false, minzoom: 4 },
      { id: 'oil-gas', label: 'Oil & gas fields', color: '#475569', icon: 'sign-oil', pts: 'india/oil_gas.geojson', on: false, minzoom: 4 },
    ],
  },
  {
    group: 'Agriculture',
    items: [
      { id: 'crops-food', label: 'Food crops (cereals, millets, pulses)', color: '#facc15', icon: 'sign-wheat', pts: 'india/crops_food.geojson', on: false, minzoom: 4 },
      { id: 'crops-cash', label: 'Cash crops (sugarcane, cotton, jute, oilseeds)', color: '#86efac', icon: 'sign-sprout', pts: 'india/crops_cash.geojson', on: false, minzoom: 4 },
      { id: 'crops-plantation', label: 'Plantation & horticulture', color: '#22c55e', icon: 'sign-leaf', pts: 'india/crops_plantation.geojson', on: false, minzoom: 4 },
    ],
  },
  {
    group: 'Transport',
    items: [
      { id: 'waterways', label: 'National Waterways', color: '#f0abfc', line: 'india/waterways.geojson', labels: 'india/waterways_labels.geojson', ends: 'india/waterways_ends.geojson', dashLine: true, on: false, minzoom: 3.5 },
      { id: 'ports-major', label: 'Major ports', color: '#93c5fd', icon: 'sign-anchor', pts: 'india/ports_major.geojson', on: false, minzoom: 4 },
      { id: 'ports-minor', label: 'Non-major ports', color: '#cbd5e1', icon: 'sign-anchor', pts: 'india/ports_minor.geojson', on: false, minzoom: 5 },
    ],
  },
  {
    group: 'Art & culture',
    items: [
      { id: 'whs', label: 'UNESCO World Heritage Sites (45)', color: '#fbbf24', icon: 'sign-temple', pts: 'india/whs_sites.geojson', on: false, minzoom: 4.5 },
      { id: 'whs-parts', label: 'Parts of serial World Heritage sites', color: '#fcd34d', icon: 'sign-cluster', pts: 'india/whs_parts.geojson', on: false, minzoom: 4.5 },
      { id: 'dance-classical', label: 'Classical dances', color: '#f472b6', icon: 'sign-dancer', pts: 'india/dance_classical.geojson', on: false, minzoom: 4 },
      { id: 'dance-folk', label: 'Folk dances', color: '#fda4af', icon: 'sign-dancer', pts: 'india/dance_folk.geojson', on: false, minzoom: 4.5 },
      { id: 'paintings', label: 'Painting traditions', color: '#818cf8', icon: 'sign-brush', pts: 'india/paintings.geojson', on: false, minzoom: 4.5 },
      { id: 'martial', label: 'Martial arts', color: '#fb923c', icon: 'sign-fight', pts: 'india/martial_arts.geojson', on: false, minzoom: 4.5 },
      { id: 'theatre', label: 'Theatre & puppetry', color: '#c4b5fd', icon: 'sign-mask', pts: 'india/theatre.geojson', on: false, minzoom: 4.5 },
    ],
  },
  {
    group: 'History',
    items: [
      { id: 'h-kingdoms', label: 'Kingdoms through time (year slider)', color: '#f59e0b', colorBy: 'col', sign: 'sign-crown',
        poly: 'india/kingdoms.geojson', pts: 'india/kingdoms_pts.geojson', labelStyle: 'region', regionPoly: true, fillOpacity: 0.26,
        timeSlider: true, labelOverlap: true, on: false, minzoom: 3 },
      { id: 'h-mahajanapadas', label: 'Sixteen Mahajanapadas (c. 600 BCE)', color: '#fb7185', icon: 'sign-flag',
        poly: 'india/mahajanapadas.geojson', pts: 'india/mahajanapadas_pts.geojson', fillOpacity: 0.16, on: false, minzoom: 3.5 },
      { id: 'h-ashoka', label: 'Ashoka’s edicts', color: '#f59e0b', colorBy: 'col', icon: 'sign-pillar', pts: 'india/ashoka.geojson', on: false, minzoom: 4.5 },
      { id: 'h-factories', label: 'European factories & settlements', color: '#60a5fa', colorBy: 'col', icon: 'sign-ship', pts: 'india/factories.geojson', on: false, minzoom: 4.5 },
    ],
  },
  {
    group: 'Reference lines',
    items: [
      { id: 'ref-tropic', label: 'Tropic of Cancer', color: '#fbbf24', line: 'india/ref_lines.geojson', labels: 'india/ref_lines_labels.geojson',
        where: { key: 'kind', values: ['tropic'] }, refLine: true, on: false, minzoom: 3 },
      { id: 'ref-meridian', label: 'Standard Meridian (82°30′ E)', color: '#f87171', line: 'india/ref_lines.geojson', labels: 'india/ref_lines_labels.geojson',
        where: { key: 'kind', values: ['meridian'] }, refLine: true, on: false, minzoom: 3 },
    ],
  },
  {
    group: 'Political',
    items: [
      { id: 'states', label: 'State / UT boundaries', color: '#94a3b8', on: true, base: true, poly: 'india/states.geojson' },
    ],
  },
]

export const WORLD_LAYERS = [
  {
    group: 'Political',
    items: [
      { id: 'countries', label: 'Countries', color: '#94a3b8', on: true, base: true, poly: 'world/countries.geojson' },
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
      marine('w-oceans', 'Oceans', ['ocean'], '#7dd3fc', false, 1, false),
      marine('w-seas', 'Seas', ['sea'], '#38bdf8'),
      marine('w-gulfs', 'Gulfs', ['gulf'], '#22d3ee', false),
      marine('w-bays', 'Bays', ['bay'], '#5eead4', false),
      marine('w-straits', 'Straits', ['strait'], '#f472b6', false, 1.2),
      marine('w-channels', 'Channels & sounds', ['channel', 'sound'], '#c084fc', false, 1.2),
      marine('w-other-water', 'Fjords, lagoons & reefs', ['fjord', 'lagoon', 'reef', 'river'], '#7dd3fc', false),
      { id: 'w-currents', label: 'Ocean currents (warm & cold)', color: '#f87171', colorBy: 'col', sign: 'sign-wave', line: 'world/currents.geojson', labels: 'world/currents_labels.geojson', flow: true, on: false, minzoom: 1 },
    ],
  },
  {
    group: 'Inland water',
    items: [
      { id: 'w-rivers', label: 'Major rivers', color: '#60a5fa', line: 'world/rivers.geojson', labels: 'world/river_labels.geojson', on: true, minzoom: 2.6 },
      { id: 'w-lakes', label: 'Major lakes', color: '#38bdf8', poly: 'world/lakes.geojson', on: false, waterFill: true },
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
  {
    group: 'Climate: pressure & winds',
    items: [
      { id: 'w-belts', label: 'Pressure belts', color: '#3b82f6', colorBy: 'col', sign: 'sign-isobar', poly: 'world/pressure_belts.geojson',
        label_only: 'world/pressure_belts_pts.geojson', labelStyle: 'region', labelOverlap: true, regionPoly: true, fillOpacity: 0.13, on: false, minzoom: 1 },
      { id: 'w-cells', label: 'Pressure centres (Azores High, Mascarene High…)', color: '#60a5fa', colorBy: 'col', icon: 'sign-cyclone', pts: 'world/pressure_cells.geojson', on: false, minzoom: 1.5 },
      { id: 'w-winds', label: 'Planetary winds (trades, westerlies, easterlies)', color: '#fbbf24', colorBy: 'col', sign: 'sign-arrow', line: 'world/winds.geojson', labels: 'world/winds_labels.geojson', flow: 'wide', on: false, minzoom: 1 },
      { id: 'w-monsoon', label: 'Monsoon winds (south-west & north-east)', color: '#fb923c', colorBy: 'col', sign: 'sign-rain', line: 'world/monsoon.geojson', labels: 'world/monsoon_labels.geojson', flow: 'wide', on: false, minzoom: 1 },
      { id: 'w-localwinds', label: 'Local winds (Loo, Chinook, Mistral…)', color: '#f97316', colorBy: 'col', icon: 'sign-gust', pts: 'world/local_winds.geojson', line: 'world/local_winds_lines.geojson', flow: true, noLineText: true, on: false, minzoom: 1.5 },
    ],
  },
  {
    group: 'Wildlife',
    items: [
      { id: 'w-flyways', label: 'Migratory bird flyways', color: '#22c55e', colorBy: 'col', sign: 'sign-bird', line: 'world/flyways.geojson', labels: 'world/flyways_labels.geojson', flow: true, on: false, minzoom: 1 },
    ],
  },
  {
    group: 'International relations',
    items: [
      { id: 'w-groups', label: 'Groupings (pick one: G20, BRICS, SCO, Quad…)', color: '#f59e0b', sign: 'sign-handshake', poly: 'world/countries.geojson',
        picker: 'groups', fillOpacity: 0.3, on: false },
      { id: 'w-hqs', label: 'HQs of international bodies', color: '#60a5fa', colorBy: 'col', icon: 'sign-hq', pts: 'world/hqs.geojson', spreadLabels: true, on: false, minzoom: 1 },
      { id: 'w-defence', label: 'Defence suppliers to India (ranked)', color: '#ef4444', colorBy: 'col', icon: 'sign-tank', pts: 'world/defence.geojson', on: false, minzoom: 1.5 },
    ],
  },
  {
    group: 'Corridors & pipelines',
    items: [
      { id: 'w-corridors', label: 'Trade corridors (INSTC, IMEC, Chabahar…)', color: '#f59e0b', colorBy: 'col', sign: 'sign-route', line: 'world/corridors.geojson', labels: 'world/corridors_labels.geojson', flow: true, on: false, minzoom: 1 },
      { id: 'w-pipelines', label: 'Oil & gas pipelines (TAPI, IPI…)', color: '#38bdf8', colorBy: 'col', sign: 'sign-pipe', line: 'world/pipelines.geojson', labels: 'world/pipelines_labels.geojson', flow: true, on: false, minzoom: 1 },
    ],
  },
  {
    group: 'Energy & resources',
    items: [
      { id: 'w-crude', label: 'Crude oil suppliers to India (ranked)', color: '#f59e0b', colorBy: 'col', icon: 'sign-barrel', pts: 'world/crude_suppliers.geojson', on: false, minzoom: 1.5 },
      { id: 'w-lng', label: 'LNG suppliers to India (ranked)', color: '#38bdf8', colorBy: 'col', icon: 'sign-flame', pts: 'world/lng_suppliers.geojson', on: false, minzoom: 1.5 },
      { id: 'w-lpg', label: 'LPG suppliers to India (ranked)', color: '#fb923c', colorBy: 'col', icon: 'sign-cylinder', pts: 'world/lpg_suppliers.geojson', on: false, minzoom: 1.5 },
      { id: 'w-reserves', label: 'Largest proven oil reserves', color: '#a3a3a3', colorBy: 'col', icon: 'sign-derrick', pts: 'world/oil_reserves.geojson', on: false, minzoom: 1.5 },
      { id: 'w-minerals', label: 'Critical mineral hubs (lithium, cobalt, REE…)', color: '#a3e635', colorBy: 'col', icon: 'sign-crystal', pts: 'world/critical_minerals.geojson', on: false, minzoom: 1.5 },
      { id: 'w-rare-earths', label: 'Rare earth mines & deposits', color: '#e879f9', colorBy: 'col', icon: 'sign-magnet', pts: 'world/rare_earths.geojson', on: false, minzoom: 1.5 },
    ],
  },
]

export const VIEWS = {
  india: { center: [80.5, 22.5], zoom: 3.9, bounds: [[60, 2], [102, 40]], minZoom: 3 },
  world: { center: [40, 20], zoom: 1.3, minZoom: 0.6 },
}
