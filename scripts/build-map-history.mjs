// History layers for the India Atlas:
//   india/kingdoms(.geojson|_pts)      every kingdom outline of the timeline maps, dated, for the year slider
//   india/mahajanapadas(.geojson|_pts) the sixteen Mahajanapadas (c. 600 BCE) with their capitals
//   india/ashoka.geojson               Ashoka's edicts by kind
//   india/factories.geojson            European factories and settlements, by company and year
// Kingdom outlines come from public/data/history/regions.geojson (npm run history-maps), so they match the timeline.
// Run with: node scripts/build-map-history.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = (name, features) => fs.writeFileSync(path.join(root, 'public/data/india', name), JSON.stringify({ type: 'FeatureCollection', features }))
const pt = (lon, lat, props) => ({ type: 'Feature', properties: props, geometry: { type: 'Point', coordinates: [lon, lat] } })
const yr = (y) => (y < 0 ? `${-y} BCE` : `${y} CE`)
const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// ------------------------------------------------------------------ kingdoms through time
const { BY_ID, TRACK_BY_ID } = await import(pathToFileURL(path.join(root, 'src/timeline/data/index.js')).href)
const get = (m, k) => (m.get ? m.get(k) : m[k])
const regions = JSON.parse(fs.readFileSync(path.join(root, 'public/data/history/regions.geojson'), 'utf8'))
const labels = JSON.parse(fs.readFileSync(path.join(root, 'public/data/history/region_labels.geojson'), 'utf8'))
const labelOf = new Map(labels.features.map((f) => [`${f.properties.k}-${f.properties.v}-${f.properties.s}`, f.geometry]))
const kPolys = []; const kPts = []
for (const f of regions.features) {
  const p = f.properties
  if (!f.geometry || p.tone === 'muted') continue // muted = neighbours drawn only for context on one page
  const track = get(TRACK_BY_ID, p.k)
  const entry = get(BY_ID, p.k) || (track && get(BY_ID, track.entry))
  const id = `kg-${p.k}-${p.v}-${p.s}`
  const props = {
    id, name: p.n, type: p.tone === 'sphere' ? 'Sphere of influence or tributary lands' : `${track?.name || entry?.name || p.k}`,
    years: `${yr(p.from)} – ${yr(p.to)}`, from: p.from, to: p.to, col: track?.color || entry?.color || '#94a3b8',
    ...(entry?.capital ? { capital: entry.capital } : {}),
    desc: entry ? (entry.id === p.k ? entry.summary : `${track?.name || p.k}: one of the kingdoms of “${entry.name}”.`) : '',
    src: 'approx',
  }
  kPolys.push({ ...f, properties: props })
  const g = labelOf.get(`${p.k}-${p.v}-${p.s}`)
  if (g) kPts.push({ type: 'Feature', properties: props, geometry: g })
}
out('kingdoms.geojson', kPolys)
out('kingdoms_pts.geojson', kPts)

// ------------------------------------------------------------------ the sixteen Mahajanapadas
const MJ = {
  Anga: ['Champa (near Bhagalpur)', 'East of Magadha on the Ganga; Champa was a great river port. Annexed by Bimbisara of Magadha.'],
  Magadha: ['Rajagriha (Girivraja); later Pataliputra', 'South Bihar. Iron ores, fertile land and the Ganga made it the strongest; it absorbed the others under the Haryankas, Shishunagas and Nandas.'],
  Kashi: ['Varanasi', 'On the Ganga; famous for textiles. Fought Kosala over it; it passed to Kosala and then to Magadha.'],
  Kosala: ['Shravasti (also Ayodhya, Saketa)', 'Eastern Uttar Pradesh. King Prasenajit was a contemporary and follower of the Buddha.'],
  Vajji: ['Vaishali', 'North Bihar: a confederacy (gana-sangha) of eight clans led by the Lichchhavis. Mahavira was born near Vaishali. Ajatashatru conquered it.'],
  Malla: ['Kushinara and Pava', 'A republic (gana-sangha) in eastern Uttar Pradesh. The Buddha died (mahaparinirvana) at Kushinara.'],
  Chedi: ['Shuktimati (Sotthivati)', 'Bundelkhand, on the Ken river. Later linked with Kharavela’s Kalinga dynasty (Chedi line).'],
  Vatsa: ['Kaushambi', 'Near Prayagraj on the Yamuna; King Udayana. Kaushambi was a major trade centre.'],
  Kuru: ['Indraprastha (also Hastinapura)', 'Around Delhi–Haryana; the Kurus of the later Vedic age and the Mahabharata.'],
  Panchala: ['Ahichchhatra (north) and Kampilya (south)', 'Rohilkhand and the upper Ganga–Yamuna doab. Changed from monarchy to republic.'],
  Matsya: ['Viratanagara (Bairat)', 'Jaipur–Alwar region of Rajasthan. Bairat later has an Ashokan edict.'],
  Shurasena: ['Mathura', 'Around Mathura on the Yamuna; King Avantiputra was a disciple of the Buddha.'],
  Ashmaka: ['Potali (Paudanya)', 'On the Godavari: the only Mahajanapada south of the Vindhyas.'],
  Avanti: ['Ujjayini (north) and Mahishmati (south)', 'Malwa. King Pradyota; Magadha’s great rival, annexed by the Shishunagas.'],
  Gandhara: ['Taxila (Takshashila)', 'North-west (Peshawar–Rawalpindi). Taxila was a famous centre of learning; Gandhara became a Persian (Achaemenid) satrapy.'],
  Kamboja: ['Rajapura', 'North-west beyond Gandhara (Hazara–eastern Afghanistan); known for horses; a republic in later times.'],
}
const MJ_CAP = { // capital points
  Anga: [87.0, 25.25], Magadha: [85.42, 25.03], Kashi: [83.0, 25.32], Kosala: [82.05, 27.51], Vajji: [85.13, 25.99], Malla: [83.89, 26.74],
  Chedi: [80.3, 25.0], Vatsa: [81.39, 25.34], Kuru: [77.24, 28.61], Panchala: [79.14, 28.37], Matsya: [76.2, 27.45], Shurasena: [77.67, 27.49],
  Ashmaka: [77.9, 18.7], Avanti: [75.78, 23.18], Gandhara: [72.83, 33.75], Kamboja: [70.5, 35.0],
}
const mjPolys = []; const mjPts = []
for (const f of regions.features) {
  const p = f.properties
  if (p.k !== 'magadha' || p.v !== 0 || !MJ[p.n]) continue
  const [capital, desc] = MJ[p.n]
  const props = { id: `mj-${slug(p.n)}`, name: p.n, type: 'Mahajanapada (c. 600 BCE)', capital, desc, src: 'approx' }
  mjPolys.push({ ...f, properties: props })
  mjPts.push(pt(...MJ_CAP[p.n], props))
}
if (mjPolys.length !== 16) throw new Error(`expected 16 Mahajanapadas, found ${mjPolys.length}`)
out('mahajanapadas.geojson', mjPolys)
out('mahajanapadas_pts.geojson', mjPts)

// ------------------------------------------------------------------ Ashoka's edicts
// [name, lon, lat, kind, note]
const EDICTS = [
  ['Shahbazgarhi', 72.17, 34.22, 'Major Rock Edict', 'Fourteen Major Rock Edicts in the Kharosthi script (Mardan, Pakistan).'],
  ['Mansehra', 73.2, 34.33, 'Major Rock Edict', 'Fourteen Major Rock Edicts in Kharosthi (Hazara, Pakistan).'],
  ['Kalsi', 77.85, 30.52, 'Major Rock Edict', 'Fourteen Major Rock Edicts near Dehradun; an elephant is carved on the rock.'],
  ['Girnar (Junagadh)', 70.49, 21.52, 'Major Rock Edict', 'Fourteen Major Rock Edicts. The same rock has Rudradaman’s Sanskrit inscription (150 CE) and Skandagupta’s record of repairs to the Sudarshana lake.'],
  ['Sopara', 72.8, 19.42, 'Major Rock Edict', 'Fragments of Rock Edicts VIII and IX near Mumbai: Ashoka’s rule reached the western coast.'],
  ['Erragudi (Yerragudi)', 77.63, 15.17, 'Major Rock Edict', 'Both the Major and the Minor Rock Edicts, in Kurnool district, Andhra Pradesh.'],
  ['Sannati', 77.08, 16.83, 'Major Rock Edict', 'Rock Edicts on a slab at a Buddhist site on the Bhima river, Kalaburagi (Karnataka).'],
  ['Dhauli', 85.84, 20.19, 'Major Rock Edict', 'Kalinga: Rock Edicts XI–XIII are left out and two Separate (Kalinga) Edicts added, on fair treatment of the conquered people. A rock-cut elephant tops the rock.'],
  ['Jaugada', 84.83, 19.47, 'Major Rock Edict', 'Kalinga (Ganjam, Odisha): like Dhauli, without XI–XIII and with the Separate Kalinga Edicts.'],
  ['Kandahar', 65.71, 31.61, 'Major Rock Edict', 'A Greek–Aramaic bilingual edict and Greek versions of Rock Edicts XII–XIII: Ashoka addressed his north-western subjects in their own languages.'],
  ['Laghman', 70.2, 34.65, 'Major Rock Edict', 'Aramaic inscriptions near Jalalabad, Afghanistan.'],
  ['Delhi–Topra', 77.24, 28.64, 'Pillar Edict', 'The only pillar with all seven Pillar Edicts. Firuz Shah Tughlaq brought it from Topra (Haryana) to Firozabad, Delhi.'],
  ['Delhi–Meerut', 77.21, 28.67, 'Pillar Edict', 'Moved from Meerut to Delhi (the Ridge) by Firuz Shah Tughlaq.'],
  ['Allahabad–Kosam', 81.88, 25.43, 'Pillar Edict', 'Has the Queen’s Edict (gifts of Queen Karuvaki) and the Schism Edict; Samudragupta’s Prayag Prashasti by Harishena is carved on the same pillar.'],
  ['Lauriya–Araraj', 84.62, 26.55, 'Pillar Edict', 'Six Pillar Edicts (East Champaran, Bihar).'],
  ['Lauriya–Nandangarh', 84.41, 27.1, 'Pillar Edict', 'Six Pillar Edicts; the pillar still has its lion capital (West Champaran, Bihar).'],
  ['Rampurva', 84.5, 27.27, 'Pillar Edict', 'Two pillars: one with a lion capital, one with the bull capital now in Rashtrapati Bhavan.'],
  ['Sarnath', 83.03, 25.38, 'Minor Pillar Edict', 'Schism Edict warning monks against splitting the Sangha. Its four-lion capital is India’s National Emblem.'],
  ['Sanchi', 77.74, 23.48, 'Minor Pillar Edict', 'Schism Edict near the Great Stupa (a World Heritage Site).'],
  ['Rummindei (Lumbini)', 83.28, 27.47, 'Minor Pillar Edict', 'Marks the Buddha’s birthplace; Ashoka cut the village’s land tax to one-eighth (atthabhagiya) after his visit. Nepal.'],
  ['Nigali Sagar', 83.15, 27.58, 'Minor Pillar Edict', 'Records the enlarging of the stupa of Buddha Konakamana. Nepal.'],
  ['Maski', 76.66, 15.96, 'Minor Rock Edict', 'Found in 1915: the first edict to name the king as “Devanampiya Asoka”, proving that “Piyadasi” was Ashoka (Raichur, Karnataka).'],
  ['Gujarra', 78.64, 25.47, 'Minor Rock Edict', 'Also names Ashoka directly (Datia, Madhya Pradesh).'],
  ['Udegolam', 76.82, 15.08, 'Minor Rock Edict', 'Names Ashoka (Ballari, Karnataka).'],
  ['Nittur', 76.82, 15.11, 'Minor Rock Edict', 'Names Ashoka (Ballari, Karnataka).'],
  ['Brahmagiri', 76.82, 14.81, 'Minor Rock Edict', 'In Chitradurga, Karnataka; Isila was the local seat of Mauryan administration.'],
  ['Siddapura', 76.83, 14.8, 'Minor Rock Edict', 'Close to Brahmagiri (Chitradurga, Karnataka).'],
  ['Jatinga-Rameshwara', 76.85, 14.83, 'Minor Rock Edict', 'Close to Brahmagiri (Chitradurga, Karnataka).'],
  ['Gavimath', 76.39, 15.47, 'Minor Rock Edict', 'Koppal, Karnataka.'],
  ['Palkigundu', 76.4, 15.45, 'Minor Rock Edict', 'Koppal, Karnataka.'],
  ['Rajula-Mandagiri', 77.28, 15.43, 'Minor Rock Edict', 'Kurnool, Andhra Pradesh.'],
  ['Rupnath', 80.08, 23.65, 'Minor Rock Edict', 'Katni, Madhya Pradesh.'],
  ['Sahasram', 84.02, 24.95, 'Minor Rock Edict', 'Rohtas, Bihar.'],
  ['Bairat (Bhabru)', 76.19, 27.45, 'Minor Rock Edict', 'The Bhabru (Calcutta–Bairat) edict names Buddhist texts monks should study: Ashoka’s own faith in the Buddha, Dhamma and Sangha.'],
  ['Ahraura', 83.03, 25.02, 'Minor Rock Edict', 'Mirzapur, Uttar Pradesh.'],
  ['Delhi (Bahapur)', 77.25, 28.55, 'Minor Rock Edict', 'Srinivaspuri, South Delhi: found in 1966.'],
  ['Panguraria', 77.7, 22.75, 'Minor Rock Edict', 'Sehore, Madhya Pradesh: addressed to Kumara Samva, a prince, at a Buddhist site.'],
]
out('ashoka.geojson', EDICTS.map(([name, lon, lat, kind, desc]) => pt(lon, lat, {
  id: `ashoka-${slug(name)}`, name, type: kind === 'Pillar Edict' ? 'Major Pillar Edict' : kind, desc, src: 'approx',
  col: { 'Major Rock Edict': '#f59e0b', 'Minor Rock Edict': '#fde047', 'Pillar Edict': '#a78bfa', 'Minor Pillar Edict': '#f0abfc' }[kind],
  edict: kind === 'Major Rock Edict' ? 'Major Rock Edicts (14)' : kind === 'Pillar Edict' ? 'Major Pillar Edicts (7)' : kind === 'Minor Pillar Edict' ? 'Minor Pillar Edicts' : 'Minor Rock Edicts',
})))

// ------------------------------------------------------------------ European factories and settlements
// [company, place, lon, lat, year, note]
const FACTORIES = [
  ['Portuguese', 'Calicut', 75.78, 11.25, 1500, 'Vasco da Gama landed nearby (Kappad) in 1498; Cabral set up a factory in 1500, but the Zamorin’s hostility pushed the Portuguese to Cochin.'],
  ['Portuguese', 'Cochin', 76.24, 9.97, 1503, 'First Portuguese fort in India (Fort Manuel, 1503); the first capital of Portuguese India before Goa.'],
  ['Portuguese', 'Cannanore', 75.37, 11.87, 1505, 'St Angelo Fort built by Almeida, the first Viceroy (1505).'],
  ['Portuguese', 'Goa', 73.91, 15.5, 1510, 'Taken from Bijapur by Albuquerque in 1510; capital of the Estado da India from 1530 until India freed it in 1961 (Operation Vijay).'],
  ['Portuguese', 'Chaul', 72.93, 18.55, 1521, 'Fortified trading post south of Mumbai.'],
  ['Portuguese', 'San Thome (Mylapore)', 80.28, 13.03, 1523, 'Settlement on the Coromandel coast at the traditional tomb of St Thomas.'],
  ['Portuguese', 'Bassein (Vasai)', 72.82, 19.33, 1534, 'Ceded by Bahadur Shah of Gujarat (Treaty of Bassein, 1534); taken by the Marathas under Chimaji Appa in 1739.'],
  ['Portuguese', 'Diu', 70.98, 20.71, 1535, 'Fort built after the 1535 treaty with Bahadur Shah; Portuguese until 1961.'],
  ['Portuguese', 'Nagapattinam', 79.84, 10.77, 1554, 'Portuguese trading town; taken by the Dutch in 1658.'],
  ['Portuguese', 'Daman', 72.83, 20.41, 1559, 'Portuguese until 1961; now part of the UT of Dadra and Nagar Haveli and Daman and Diu.'],
  ['Portuguese', 'Hooghly', 88.39, 22.9, 1579, 'Settlement allowed by Akbar; Shah Jahan’s forces sacked it in 1632.'],
  ['Dutch', 'Masulipatnam', 81.13, 16.17, 1605, 'First Dutch factory in India (Dutch East India Company, VOC, formed 1602).'],
  ['Dutch', 'Pulicat', 80.32, 13.42, 1610, 'Fort Geldria: Dutch headquarters on the Coromandel coast until 1690.'],
  ['Dutch', 'Surat', 72.83, 21.17, 1616, 'Dutch factory in the Mughal port.'],
  ['Dutch', 'Bimlipatam', 83.45, 17.89, 1641, 'Dutch factory on the Andhra coast.'],
  ['Dutch', 'Karaikal', 79.84, 10.92, 1645, 'Dutch factory (Karaikal later became French).'],
  ['Dutch', 'Chinsurah', 88.4, 22.89, 1653, 'Main Dutch settlement in Bengal; exchanged with the British for Bencoolen (Sumatra) in 1825. The Dutch lost Bengal power after the Battle of Bedara (Chinsurah), 1759.'],
  ['Dutch', 'Nagapattinam', 79.86, 10.78, 1658, 'Taken from the Portuguese; Dutch headquarters on the Coromandel coast from 1690.'],
  ['Dutch', 'Cochin', 76.25, 9.96, 1663, 'Taken from the Portuguese. Travancore’s Marthanda Varma defeated the Dutch at Colachel (1741).'],
  ['Dutch', 'Kasimbazar, Baranagar, Patna and Balasore', 86.93, 21.49, 1650, 'Dutch factories for Bengal and Bihar silk, saltpetre, opium and cotton cloth (point at Balasore).'],
  ['English', 'Masulipatnam', 81.12, 16.18, 1611, 'First English factory on the east coast.'],
  ['English', 'Surat', 72.82, 21.18, 1613, 'First permanent English factory, after a farman from Jahangir (1613); Thomas Roe’s embassy (1615–19) won more rights. HQ on the west coast until Bombay (1687).'],
  ['English', 'Balasore and Hariharpur', 86.92, 21.5, 1633, 'First English factories in the east, in Odisha.'],
  ['English', 'Madras (Fort St George)', 80.29, 13.08, 1639, 'Land granted by the local Nayaka; Fort St George was the first English fortified settlement in India.'],
  ['English', 'Hooghly', 88.38, 22.91, 1651, 'Factory allowed by Shah Shuja, subahdar of Bengal; Kasimbazar and Patna followed.'],
  ['English', 'Bombay', 72.84, 18.94, 1668, 'Part of Catherine of Braganza’s dowry to Charles II (1661), leased to the Company in 1668; HQ of the west from 1687.'],
  ['English', 'Calcutta (Fort William)', 88.34, 22.56, 1690, 'Job Charnock’s settlement at Sutanuti (1690); the zamindari of Sutanuti, Gobindapur and Kalikata bought in 1698; Fort William built from 1696.'],
  ['English', 'Fort St David (Cuddalore)', 79.77, 11.74, 1690, 'English fort south of Pondicherry; a base in the Carnatic Wars.'],
  ['English', 'Tellicherry and Anjengo', 75.49, 11.75, 1683, 'Pepper factories on the Malabar coast (Anjengo, 1694).'],
  ['French', 'Surat', 72.84, 21.16, 1668, 'First French factory, by François Caron (French East India Company, 1664, under Colbert).'],
  ['French', 'Masulipatnam', 81.14, 16.16, 1669, 'French factory under a grant from the Golconda Sultan.'],
  ['French', 'Pondicherry', 79.83, 11.93, 1674, 'Founded by François Martin; French headquarters in India. Dupleix governed from here (1742–54).'],
  ['French', 'Chandernagore', 88.37, 22.87, 1690, 'French base in Bengal, granted by the Mughal governor Shaista Khan.'],
  ['French', 'Mahe', 75.53, 11.7, 1725, 'Malabar coast; named after Mahé de La Bourdonnais.'],
  ['French', 'Yanam', 82.21, 16.73, 1731, 'On the Godavari delta, Andhra coast.'],
  ['French', 'Karaikal', 79.83, 10.93, 1739, 'Coromandel coast. Pondicherry, Karaikal, Mahe and Yanam joined India in 1954 (de jure 1962) as the UT of Puducherry.'],
  ['Danish', 'Tranquebar (Tharangambadi)', 79.86, 11.03, 1620, 'Fort Dansborg: the main Danish settlement; the first Protestant mission and printing press in India (1706).'],
  ['Danish', 'Serampore', 88.34, 22.75, 1755, 'Danish settlement in Bengal; Carey, Marshman and Ward ran the Serampore Mission and press. Sold to the British in 1845.'],
]
const FIRST = { Portuguese: 1498, Dutch: 1602, English: 1600, French: 1664, Danish: 1616 }
out('factories.geojson', FACTORIES.map(([co, place, lon, lat, year, desc]) => pt(lon, lat, {
  id: `fac-${slug(co)}-${slug(place)}`, name: `${place}`, type: `${co} settlement`, company: co, year, desc, src: 'approx',
  site: { Portuguese: 'Estado da India (Portuguese, from 1498)', Dutch: 'Dutch East India Company (VOC, 1602)', English: 'English East India Company (charter 31 Dec 1600)', French: 'French East India Company (1664)', Danish: 'Danish East India Company (1616)' }[co],
  first: FIRST[co],
  col: { Portuguese: '#4ade80', Dutch: '#fb923c', English: '#f87171', French: '#60a5fa', Danish: '#e879f9' }[co],
})))

console.log(`kingdoms ${kPolys.length} · Mahajanapadas ${mjPolys.length} · edicts ${EDICTS.length} · factories ${FACTORIES.length}`)
