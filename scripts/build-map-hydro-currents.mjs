// Atlas layers: India's hydroelectric power plants; world ocean currents; world migratory bird flyways.
// Hand-curated (positions approximate, good at atlas scale). Run with: node scripts/build-map-hydro-currents.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const write = (rel, obj) => fs.writeFileSync(path.join(root, 'public/data', rel), JSON.stringify(obj))
const fc = (features) => ({ type: 'FeatureCollection', features })
const pt = (lon, lat, props) => ({ type: 'Feature', properties: props, geometry: { type: 'Point', coordinates: [lon, lat] } })
const line = (coords, props) => ({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: coords } })
const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50)
const r = (v) => Math.round(v * 1000) / 1000
const mercY = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180 / Math.PI
function smooth(pts, n = 3) {
  let p = pts
  for (let k = 0; k < n; k++) {
    const out = [p[0]]
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b] = [p[i], p[i + 1]]
      out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75])
    }
    out.push(p.at(-1))
    p = out
  }
  return p.map(([x, y]) => [r(x), r(y)])
}
function midLabel(coords, props, frac = 0.5) {
  const at = Math.min(Math.max(Math.floor((coords.length - 1) * frac), 0), coords.length - 2)
  const [a, b] = [coords[at], coords[at + 1]]
  let rot = -Math.atan2(mercY(b[1]) - mercY(a[1]), b[0] - a[0]) * 180 / Math.PI
  if (rot > 90) rot -= 180
  if (rot < -90) rot += 180
  const lon = (a[0] + b[0]) / 2
  return pt(r(lon > 180 ? lon - 360 : lon < -180 ? lon + 360 : lon), r((a[1] + b[1]) / 2), { ...props, rot: Math.round(rot), lk: 1000 })
}

// ------------------------------------------------------------------ India: hydroelectric power plants
// [name, state(s), river, lon, lat, capacity MW, status, operator, year, desc]
const HYDRO = [
  ['Koyna Hydroelectric Project', 'Maharashtra', 'Koyna (Krishna basin)', 73.75, 17.40, 1960, 'Operating', 'Maharashtra (MAHAGENCO)', 1962,
    'The largest completed hydroelectric power station in India. Water from the Koyna dam in the Western Ghats is tunnelled west and dropped down the steep scarp to powerhouses near the Konkan coast. The Koyna area is earthquake-prone (1967 Koynanagar earthquake, linked to the reservoir).'],
  ['Tehri Hydro Power Complex', 'Uttarakhand', 'Bhagirathi', 78.48, 30.38, 2400, 'Operating', 'THDC India', 2006,
    'Built around the Tehri dam, one of the tallest dams in India (about 260 m, earth-and-rockfill). The complex has the 1,000 MW Tehri power station, the 400 MW Koteshwar plant downstream and a 1,000 MW pumped-storage plant that pumps water back up when power is cheap. Opposed for decades over displacement and seismic risk in the Himalaya.'],
  ['Srisailam Hydroelectric Project', 'Andhra Pradesh, Telangana', 'Krishna', 78.90, 16.09, 1670, 'Operating', 'APGENCO (right bank), TGGENCO (left bank)', 1982,
    'Two powerhouses on the Krishna in the Nallamala hills, one on each bank. The left-bank plant is underground and can also pump water back up (pumped storage). The reservoir lies by the Nagarjunasagar–Srisailam Tiger Reserve.'],
  ['Nathpa Jhakri Hydro Power Station', 'Himachal Pradesh', 'Satluj', 77.98, 31.55, 1500, 'Operating', 'SJVN', 2004,
    'A run-of-the-river project: a dam at Nathpa diverts the Satluj into a 27 km tunnel to an underground powerhouse at Jhakri. Among the largest underground hydro plants in India.'],
  ['Sardar Sarovar Dam power houses', 'Gujarat', 'Narmada', 73.75, 21.83, 1450, 'Operating', 'Sardar Sarovar Narmada Nigam', 2006,
    'A riverbed powerhouse (1,200 MW) and a canal-head powerhouse (250 MW) at the Sardar Sarovar dam, a concrete gravity dam near Kevadia. Power is shared by Madhya Pradesh (57%), Maharashtra (27%) and Gujarat (16%). The Narmada Bachao Andolan opposed it over displacement. The Statue of Unity stands just downstream.'],
  ['Bhakra Dam power houses', 'Himachal Pradesh, Punjab', 'Satluj', 76.43, 31.41, 1379, 'Operating', 'Bhakra Beas Management Board', 1963,
    'Power houses on both sides of the Bhakra dam, a concrete gravity dam about 226 m high that holds back the Gobind Sagar reservoir. Nehru called such projects the "temples of modern India". Water and power go to Punjab, Haryana, Rajasthan, Himachal and Delhi.'],
  ['Indira Sagar Hydroelectric Project', 'Madhya Pradesh', 'Narmada', 76.47, 22.28, 1000, 'Operating', 'NHDC (NHPC and MP government)', 2005,
    'Its reservoir is the largest in India by storage capacity. The Omkareshwar dam lies just downstream.'],
  ['Omkareshwar Hydroelectric Project', 'Madhya Pradesh', 'Narmada', 76.15, 22.24, 520, 'Operating', 'NHDC', 2007,
    'Below Indira Sagar on the Narmada, near the Omkareshwar jyotirlinga. Its reservoir also carries one of the largest floating solar parks in India (600 MW planned).'],
  ['Idukki Hydroelectric Project', 'Kerala', 'Periyar', 76.97, 9.84, 780, 'Operating', 'Kerala State Electricity Board', 1976,
    'Built with Canadian help around the Idukki arch dam between the Kuravan and Kurathi hills. The underground powerhouse at Moolamattom is among the largest in Kerala, which depends heavily on hydropower.'],
  ['Sharavathi Generating Station', 'Karnataka', 'Sharavathi', 74.80, 14.23, 1035, 'Operating', 'Karnataka Power Corporation', 1964,
    'Fed by the Linganamakki reservoir, above Jog Falls. Water that once went over the falls now drives the turbines, which is why Jog Falls thins out outside the monsoon.'],
  ['Nagarjuna Sagar Hydroelectric Project', 'Telangana, Andhra Pradesh', 'Krishna', 79.31, 16.57, 816, 'Operating', 'TGGENCO and APGENCO', 1978,
    'At one of the largest masonry dams in the world, on the Krishna. The main powerhouse can also pump water back (pumped storage). The ancient Buddhist site of Nagarjunakonda was moved to an island in the reservoir.'],
  ['Salal Hydroelectric Project', 'Jammu and Kashmir', 'Chenab', 74.81, 33.14, 690, 'Operating', 'NHPC', 1987,
    'The first project India built on the Chenab under the Indus Waters Treaty (1960), which lets India use the western rivers for run-of-the-river power. Pakistan objected to its design and the dam was changed under a 1978 agreement.'],
  ['Baglihar Hydroelectric Project', 'Jammu and Kashmir', 'Chenab', 75.33, 33.19, 900, 'Operating', 'JKSPDC', 2008,
    'Run-of-the-river plant on the Chenab. Pakistan raised objections under the Indus Waters Treaty; in 2007 a Neutral Expert appointed by the World Bank largely upheld India\'s design.'],
  ['Dulhasti Hydroelectric Project', 'Jammu and Kashmir', 'Chenab', 75.82, 33.17, 390, 'Operating', 'NHPC', 2007,
    'Run-of-the-river plant on the Chenab in Kishtwar district, a project built under the Indus Waters Treaty.'],
  ['Pakal Dul Hydroelectric Project', 'Jammu and Kashmir', 'Marusudar (Chenab basin)', 75.80, 33.40, 1000, 'Under construction', 'Chenab Valley Power Projects (NHPC, JKSPDC)', null,
    'Will be the first storage project in J&K, on the Marusudar, a tributary of the Chenab. India has sped up Chenab projects since it put the Indus Waters Treaty in abeyance in April 2025.'],
  ['Ratle Hydroelectric Project', 'Jammu and Kashmir', 'Chenab', 75.67, 33.28, 850, 'Under construction', 'Ratle Hydroelectric Power Corporation (NHPC, JKSPDC)', null,
    'Run-of-the-river plant on the Chenab in Kishtwar. Pakistan disputed its design under the Indus Waters Treaty; the World Bank appointed both a Neutral Expert and a Court of Arbitration in 2022.'],
  ['Uri Hydroelectric Project', 'Jammu and Kashmir', 'Jhelum', 74.03, 34.08, 480, 'Operating', 'NHPC', 1997,
    'Run-of-the-river plant on the Jhelum near the Line of Control (Uri-I; Uri-II adds 240 MW).'],
  ['Kishanganga Hydroelectric Project', 'Jammu and Kashmir', 'Kishanganga (Neelum)', 74.79, 34.65, 330, 'Operating', 'NHPC', 2018,
    'Diverts water of the Kishanganga (called the Neelum in Pakistan) through a tunnel into the Jhelum basin. In 2013 the Court of Arbitration under the Indus Waters Treaty allowed the diversion but said India must leave a minimum flow in the river.'],
  ['Chamera Hydroelectric Projects', 'Himachal Pradesh', 'Ravi', 76.00, 32.58, 1071, 'Operating', 'NHPC', 1994,
    'Three run-of-the-river stations on the Ravi in Chamba district: Chamera I (540 MW), II (300 MW) and III (231 MW).'],
  ['Pong Dam power house', 'Himachal Pradesh', 'Beas', 75.95, 31.97, 396, 'Operating', 'Bhakra Beas Management Board', 1978,
    'At the Pong (Beas) dam. Its reservoir, Maharana Pratap Sagar, is a Ramsar site and a major wintering ground for migratory birds.'],
  ['Teesta III Hydroelectric Project', 'Sikkim', 'Teesta', 88.65, 27.60, 1200, 'Damaged (2023 flood), being rebuilt', 'Sikkim Urja', 2017,
    'The largest hydro plant in Sikkim. Its dam at Chungthang was washed away in October 2023, when the South Lhonak glacial lake burst (a glacial lake outburst flood, GLOF) and sent a flood down the Teesta.'],
  ['Subansiri Lower Hydroelectric Project', 'Arunachal Pradesh, Assam', 'Subansiri', 94.25, 27.50, 2000, 'Commissioning', 'NHPC', 2024,
    'When complete it will be the largest hydroelectric project in India by installed capacity. On the Subansiri, the largest tributary of the Brahmaputra, on the Arunachal–Assam border. Delayed for years by protests in Assam over dam safety and downstream floods; units have been coming online since 2024.'],
  ['Dibang Multipurpose Project', 'Arunachal Pradesh', 'Dibang', 95.78, 28.35, 2880, 'Under construction', 'NHPC', null,
    'Will have the tallest dam in India (about 278 m, concrete gravity) and, for flood control on the Brahmaputra, a large storage reservoir.'],
  ['Siang Upper Multipurpose Project', 'Arunachal Pradesh', 'Siang (Brahmaputra)', 95.05, 28.55, 11000, 'Proposed', 'NEEPCO', null,
    'Proposed storage dam of about 11,000 MW on the Siang, India\'s name for the Brahmaputra where it enters from Tibet. India sees it as a buffer against China\'s giant Medog (Motuo) project on the Yarlung Tsangpo upstream, begun in 2025. Local Adi communities have protested over displacement.'],
  ['Ranganadi Hydroelectric Project', 'Arunachal Pradesh', 'Ranganadi (Panyor)', 93.80, 27.40, 405, 'Operating', 'NEEPCO', 2002,
    'Run-of-the-river plant on the Ranganadi in Lower Subansiri district.'],
  ['Kameng Hydro Power Station', 'Arunachal Pradesh', 'Bichom and Tenga (Kameng basin)', 92.75, 27.10, 600, 'Operating', 'NEEPCO', 2020,
    'Uses water from the Bichom and Tenga rivers, tributaries of the Kameng, in West Kameng district.'],
  ['Loktak Hydroelectric Project', 'Manipur', 'Loktak lake (Manipur river)', 93.78, 24.55, 105, 'Operating', 'NHPC', 1983,
    'Draws water from Loktak lake, a Ramsar site known for its floating phumdis and Keibul Lamjao National Park. The Ithai barrage built for it keeps the lake level high, which is blamed for thickening phumdis.'],
  ['Rihand Dam power station', 'Uttar Pradesh', 'Rihand (Son basin)', 83.00, 24.20, 300, 'Operating', 'UP Jal Vidyut Nigam', 1962,
    'At the Rihand dam, whose reservoir Govind Ballabh Pant Sagar is one of the largest artificial lakes in India. Thermal plants of the Singrauli coal belt cluster around it.'],
  ['Hirakud Dam power houses', 'Odisha', 'Mahanadi', 83.87, 21.52, 347.5, 'Operating', 'Odisha Hydro Power Corporation', 1957,
    'At Hirakud, one of the longest earthen dams in the world (about 4.8 km of main dam, about 25 km with its dykes). A Ramsar site.'],
  ['Polavaram Project power house', 'Andhra Pradesh', 'Godavari', 81.65, 17.25, 960, 'Under construction', 'APGENCO', null,
    'A national project on the Godavari. Its reservoir will submerge land in Odisha, Chhattisgarh and Telangana as well, and it will send Godavari water to the Krishna.'],
  ['Purulia Pumped Storage Project', 'West Bengal', 'Kistobazar nala (Ajodhya hills)', 86.10, 23.20, 900, 'Operating', 'West Bengal State Electricity Distribution Company', 2007,
    'Pumped storage: two reservoirs at different heights. Water is pumped up when power is spare and let down through turbines at peak demand. Pumped storage stores power for grids with a lot of solar and wind.'],
  ['Shivanasamudra Hydroelectric Power Station', 'Karnataka', 'Kaveri', 77.17, 12.27, 42, 'Operating', 'Karnataka Power Corporation', 1902,
    'One of the first hydroelectric power stations in Asia (1902), at the Shivanasamudra falls of the Kaveri. Built to power the Kolar Gold Fields, and Bengaluru became one of the first Asian cities with electric street lights.'],
  ['Sidrapong Hydel Power Station', 'West Bengal', 'Sidrapong stream (near Darjeeling)', 88.23, 27.00, 0.13, 'Heritage', 'West Bengal State Electricity Distribution Company', 1897,
    'India\'s first hydroelectric power station (1897), built to light Darjeeling town. Only 130 kW.'],
]
// map label: the place alone ("Koyna"), the card keeps the full name
const shortOf = (n) => n.replace(' Pumped Storage Project', ' PSP')
  .replace(/ (Hydroelectric Projects?|Hydro Power Complex|Hydroelectric Power Station|Hydro Power Station|Hydel Power Station|Generating Station|Multipurpose Project|Project power house|Dam power houses?|Dam power station|power houses?)$/, '')
const hydro = HYDRO.map(([name, state, river, lon, lat, mw, status, operator, year, desc]) => pt(lon, lat, {
  id: `hydro-${slug(name)}`, name, short: shortOf(name), type: 'Hydroelectric power plant', state, river, capacity_mw: mw, status, operator,
  ...(year ? { year } : {}), desc, src: 'approx',
  st: `|${state.split(',').map((s) => s.trim()).join('|')}|`,
}))
write('india/hydro.geojson', fc(hydro))

// ------------------------------------------------------------------ world: ocean currents
// warm currents red, cold blue. Lines run the way the water flows (arrows follow them); longitudes may run past ±180
// so a current that crosses the date line stays one unbroken line
const WARM = '#f87171', COLD = '#60a5fa', MIXED = '#c084fc'
const CURRENTS = [
  // Atlantic
  ['Gulf Stream', 'warm', 'Atlantic', [[-80, 25], [-79.8, 28], [-79, 31], [-76, 34], [-72, 36.5], [-65, 38.5], [-55, 40], [-45, 42]],
    'Fast, warm current from the Gulf of Mexico (through the Florida Strait) up the US east coast, then out across the Atlantic. Where it meets the cold Labrador Current off Newfoundland, fogs form and plankton thrive: the Grand Banks, one of the richest fishing grounds in the world.'],
  ['North Atlantic Drift', 'warm', 'Atlantic', [[-45, 43], [-35, 47], [-25, 51], [-15, 55], [-8, 58], [0, 61]],
    'Carries on the Gulf Stream towards north-west Europe. It keeps the coasts of Britain and Norway mild and their ports ice-free in winter, far warmer than places at the same latitude in Canada.'],
  ['Norwegian Current', 'warm', 'Atlantic', [[2, 62], [7, 65], [11, 68], [18, 71.8]],
    'The northern end of the North Atlantic Drift. It keeps the Norwegian coast and the Russian port of Murmansk ice-free all year.'],
  ['Labrador Current', 'cold', 'Atlantic', [[-62, 66], [-59, 60], [-56, 55], [-52, 50], [-50, 45.5]],
    'Brings cold Arctic water and icebergs south past Labrador to Newfoundland, where it meets the Gulf Stream (the Titanic sank in this area in 1912).'],
  ['East Greenland Current', 'cold', 'Atlantic', [[-10, 79], [-17, 74], [-24, 69], [-33, 65], [-42, 61]],
    'Carries cold water and sea ice from the Arctic south along the east coast of Greenland.'],
  ['Canary Current', 'cold', 'Atlantic', [[-14, 41], [-13, 35], [-16, 28], [-18, 22], [-21, 16]],
    'Cold current down the coast of north-west Africa. Cold coastal water and offshore winds keep the air dry: one reason the Sahara reaches the Atlantic coast. Upwelling makes rich fisheries off Morocco and Mauritania.'],
  ['North Equatorial Current (Atlantic)', 'warm', 'Atlantic', [[-21, 14], [-30, 15], [-42, 15.5], [-55, 16], [-66, 17]],
    'Pushed west by the north-east trade winds, from Africa towards the Caribbean.'],
  ['Equatorial Counter Current (Atlantic) and Guinea Current', 'warm', 'Atlantic', [[-48, 6], [-35, 6.5], [-22, 6], [-10, 4.5], [3, 3.5], [8, 3.5]],
    'Flows east between the two westward equatorial currents and continues as the Guinea Current into the Gulf of Guinea.'],
  ['South Equatorial Current (Atlantic)', 'warm', 'Atlantic', [[8, -2], [-5, -3], [-20, -4.5], [-33, -6]],
    'Pushed west by the south-east trades. Off Brazil it splits, most of it turning south as the Brazil Current.'],
  ['Brazil Current', 'warm', 'Atlantic', [[-35, -9], [-38, -16], [-40, -22], [-46, -28], [-52, -36]],
    'Warm current down the coast of Brazil. It meets the cold Falkland Current off Uruguay and Argentina (the Brazil–Falklands confluence).'],
  ['Falkland Current', 'cold', 'Atlantic', [[-65, -55], [-61, -50], [-58, -45], [-55, -39]],
    'A branch of the Antarctic Circumpolar Current flowing north along Patagonia. Its cold water keeps the Patagonian coast dry.'],
  ['Benguela Current', 'cold', 'Atlantic', [[18, -35], [15, -29], [12.5, -22], [10.5, -15], [9.5, -10]],
    'Cold current up the coast of south-west Africa. Its cold water and upwelling help make the Namib, a coastal desert with frequent fog; the fog and fish both come from it.'],
  // Pacific
  ['Kuroshio Current', 'warm', 'Pacific', [[123, 20], [124, 25], [128, 29], [133, 32], [140, 35], [150, 37]],
    'Also called the Japan Current: warm water from the tropics up the east coast of Taiwan and Japan, the Pacific counterpart of the Gulf Stream. Off northern Japan it meets the cold Oyashio, making rich fishing grounds.'],
  ['Oyashio Current', 'cold', 'Pacific', [[162, 53], [155, 48], [148, 43.5], [144, 40]],
    'Also called the Kurile Current: cold, nutrient-rich water from the Bering Sea south past Kamchatka and the Kurils to northern Japan.'],
  ['North Pacific Drift', 'warm', 'Pacific', [[152, 40], [165, 42], [180, 44], [195, 45], [210, 47], [222, 48]],
    'Continues the Kuroshio eastward across the North Pacific towards North America, where it splits into the Alaska and California currents.'],
  ['Alaska Current', 'warm', 'Pacific', [[-135, 50], [-139, 55], [-146, 58.5], [-152, 57], [-156, 55.5]],
    'Turns north and west along the coast of British Columbia and Alaska, keeping the ports of southern Alaska ice-free.'],
  ['California Current', 'cold', 'Pacific', [[-129, 47], [-126, 40], [-122, 34], [-117, 28], [-113, 22]],
    'Cold current down the west coast of the USA and Baja California. With upwelling it brings the fog of San Francisco and helps make the deserts of Baja California and the Mediterranean climate of California.'],
  ['North Equatorial Current (Pacific)', 'warm', 'Pacific', [[-110, 14], [-130, 13.5], [-150, 13], [-170, 13], [-190, 13.5], [-215, 14], [-235, 15]],
    'Pushed west across the Pacific by the north-east trades, towards the Philippines, where it turns north as the Kuroshio.'],
  ['Equatorial Counter Current (Pacific)', 'warm', 'Pacific', [[130, 5.5], [150, 6.5], [170, 7], [190, 7], [215, 7], [240, 6.5], [265, 6]],
    'Flows east between the north and south equatorial currents. It strengthens in El Niño years, when warm water spreads east towards South America.'],
  ['South Equatorial Current (Pacific)', 'warm', 'Pacific', [[-84, -3], [-105, -3], [-130, -4], [-155, -6], [-180, -8], [-200, -10]],
    'Pushed west by the south-east trades, piling warm water up in the western Pacific. When the trades weaken (El Niño) the flow slows and the warm pool moves east.'],
  ['East Australian Current', 'warm', 'Pacific', [[155, -15], [154, -22], [154, -28], [152.5, -34], [151.5, -38]],
    'Warm current down the east coast of Australia (the current in "Finding Nemo"). It helps make Queensland\'s coastal climate wet and warm.'],
  ['Humboldt (Peru) Current', 'cold', 'Pacific', [[-77, -45], [-75, -35], [-72, -25], [-77, -15], [-82.5, -6]],
    'Cold current up the coast of Chile and Peru, with strong upwelling: one of the richest fisheries in the world (anchovy). Its cold water helps make the Atacama one of the driest deserts on Earth. In El Niño years warm water covers it and the fishery collapses.'],
  // Indian Ocean
  ['South Equatorial Current (Indian Ocean)', 'warm', 'Indian', [[110, -14], [95, -13], [80, -12], [65, -13], [52, -14]],
    'Flows west under the south-east trades towards Madagascar, where it splits into the Mozambique and Madagascar currents.'],
  ['Mozambique Current', 'warm', 'Indian', [[41, -12], [40.5, -17], [37.5, -22], [35, -26.5]],
    'Warm current down the Mozambique Channel between Africa and Madagascar; it feeds the Agulhas Current.'],
  ['Agulhas Current', 'warm', 'Indian', [[33, -28], [30, -32], [26, -34.5], [21, -37]],
    'One of the fastest ocean currents: warm water down the east coast of South Africa. Off the Cape it meets the cold Benguela, and part of it leaks into the Atlantic.'],
  ['West Australian Current', 'cold', 'Indian', [[113, -34], [112, -28], [110.5, -22], [107, -16]],
    'Cold current up the west coast of Australia; one reason the western interior of Australia is desert. (Near the coast the warm Leeuwin Current runs the other way, against it.)'],
  ['Somali Current', 'mixed', 'Indian', [[42.5, -2.5], [46.8, 2], [50.6, 6.5], [53, 10], [56, 12.5]],
    'Reverses with the monsoon. In the south-west monsoon (June–September) it runs north-east along Somalia, one of the fastest currents in the world, with strong upwelling of cold water off Somalia and Oman. In winter it runs south-west.'],
  ['South-west Monsoon Current', 'warm', 'Indian', [[52, 9], [62, 9.5], [72, 7.5], [80, 5], [88, 6], [95, 8]],
    'In summer (June–September) the monsoon winds drive the surface water of the north Indian Ocean east and south of India. In winter the North-east Monsoon Current runs the other way, west. The north Indian Ocean is the only ocean whose currents reverse with the seasons.'],
  // Southern Ocean
  ['Antarctic Circumpolar Current (West Wind Drift)', 'cold', 'Southern', [[-180, -57], [-150, -58], [-120, -58], [-90, -57], [-65, -59], [-40, -54], [-15, -50], [10, -48], [35, -47], [60, -48], [90, -49], [120, -50], [150, -53], [180, -56]],
    'The largest ocean current in the world, flowing east around Antarctica with no land to stop it, driven by the westerlies (Roaring Forties, Furious Fifties). It links the Atlantic, Indian and Pacific oceans and keeps Antarctica cold by cutting it off from warmer water.'],
]
const KIND = { warm: ['Warm ocean current', WARM], cold: ['Cold ocean current', COLD], mixed: ['Seasonal (reversing) current', MIXED] }
const curFeats = CURRENTS.map(([name, k, ocean, pts, desc]) => line(smooth(pts), { id: `cur-${slug(name)}`, name, type: KIND[k][0], region: `${ocean} Ocean`, desc, col: KIND[k][1] }))
write('world/currents.geojson', fc(curFeats))
write('world/currents_labels.geojson', fc(curFeats.map((f) => midLabel(f.geometry.coordinates, f.properties))))

// ------------------------------------------------------------------ world: migratory bird flyways
// one line per flyway from the northern breeding grounds to the wintering grounds (autumn direction); birds return in spring
const FLY = [
  ['Central Asian Flyway', '#22c55e', [[78, 74], [76, 64], [72, 52], [70, 42], [74, 33], [77, 25], [78, 16], [79, 8], [74, 2]],
    'Siberia and Central Asia → Indian subcontinent and Indian Ocean islands',
    'Covers 30 countries between the Arctic and the Indian Ocean; India lies at its heart and hosts most of its wintering birds (bar-headed geese crossing the Himalaya, demoiselle cranes at Khichan, flamingos at the Rann of Kutch). India launched a National Action Plan for its migratory birds in 2018 and hosted CMS COP13 at Gandhinagar (2020), whose mascot was the Great Indian Bustard. Unlike the East Asian–Australasian flyway it has no formal framework of its own yet; India has offered to host one.'],
  ['East Asian–Australasian Flyway', '#38bdf8', [[172, 68], [150, 62], [138, 52], [125, 40], [120, 30], [117, 20], [115, 8], [122, -5], [132, -15], [145, -30], [172, -42]],
    'Arctic Russia and Alaska → East and South-East Asia → Australia and New Zealand',
    'Used by about 50 million waterbirds, many of them shorebirds that refuel on the mudflats of the Yellow Sea, which are being lost to land reclamation. Has its own partnership (EAAFP). North-east India, the Andaman and Nicobar islands and the Sundarbans edge on to it.'],
  ['West Asian–East African Flyway', '#f59e0b', [[95, 72], [82, 62], [65, 50], [52, 40], [44, 28], [42, 15], [39, 2], [35, -12], [30, -25]],
    'Siberia and West Asia → Arabia → eastern and southern Africa',
    'Birds from western Siberia and Central Asia cross West Asia and Arabia to winter in East and southern Africa; the Rift Valley is a major route.'],
  ['Black Sea–Mediterranean Flyway', '#e879f9', [[42, 69], [35, 58], [30, 47], [29, 40], [32, 31], [32, 18], [30, 5], [28, -10], [25, -28]],
    'Eastern Europe and western Russia → Bosphorus and the Nile → Africa',
    'Soaring birds such as storks and eagles avoid crossing open sea and funnel over narrow land bridges like the Bosphorus and Israel, then follow the Nile into Africa.'],
  ['East Atlantic Flyway', '#fb7185', [[-40, 76], [-22, 66], [-8, 56], [-6, 46], [-12, 32], [-17, 18], [-14, 8], [4, -4], [12, -20], [18, -33]],
    'Arctic Canada, Greenland and Scandinavia → western Europe → West Africa',
    'Shorebirds and geese stop on the Wadden Sea (a UNESCO World Heritage site) before heading on to West Africa; the Banc d\'Arguin in Mauritania is a key wintering ground.'],
  ['Pacific Americas Flyway', '#a3e635', [[-165, 68], [-145, 60], [-128, 50], [-120, 36], [-108, 22], [-90, 10], [-80, -4], [-76, -25], [-73, -48]],
    'Alaska → Pacific coast of North and Central America → western South America',
    'Follows the Pacific coast of the Americas, from Alaska to Patagonia.'],
  ['Mississippi Americas Flyway', '#fbbf24', [[-100, 70], [-96, 58], [-93, 44], [-90, 30], [-88, 18], [-80, 8], [-70, -5], [-62, -25]],
    'Arctic Canada → Mississippi valley → Central and South America',
    'Follows the Mississippi valley, a broad lowland with no mountains to cross; the Gulf coast is a key stopover. Also called the Central Americas flyway.'],
  ['Atlantic Americas Flyway', '#2dd4bf', [[-76, 73], [-70, 60], [-66, 48], [-72, 38], [-75, 28], [-66, 17], [-55, 6], [-45, -12], [-55, -35]],
    'Arctic Canada and Greenland → Atlantic coast of North America → Caribbean and South America',
    'Follows the Atlantic coast; Delaware Bay is a famous stopover where red knots eat horseshoe crab eggs on their way north.'],
  ['West Pacific Flyway', '#c084fc', [[-162, 62], [-168, 45], [-160, 22], [-168, 2], [-180, -16], [-190, -38]],
    'Alaska → Pacific islands → New Zealand',
    'Crosses the open Pacific by way of island chains such as Hawaii; the bar-tailed godwit flies non-stop from Alaska to New Zealand, over 11,000 km.'],
]
const flyFeats = FLY.map(([name, col, pts, route, desc]) => line(smooth(pts), { id: `fly-${slug(name)}`, name, type: 'Migratory bird flyway', route, desc, col }))
write('world/flyways.geojson', fc(flyFeats))
write('world/flyways_labels.geojson', fc(flyFeats.map((f) => midLabel(f.geometry.coordinates, f.properties, 0.2))))

console.log('hydro', hydro.length, '· currents', curFeats.length, '· flyways', flyFeats.length)
