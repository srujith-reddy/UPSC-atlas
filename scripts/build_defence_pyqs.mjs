// Builds public/data/pyq/defence.json: every CSE Prelims question on defence technology, security and
// arms control, with its theme, the section of the Defence page that teaches it, a one-line lesson,
// and the full explanation where one exists (2020 onwards).
// Run: node scripts/build_defence_pyqs.mjs
import fs from 'node:fs'

const ROOT = new URL('../public/data/pyq/', import.meta.url)
const read = (f) => JSON.parse(fs.readFileSync(new URL(f, ROOT), 'utf8'))
const list = (d) => (Array.isArray(d) ? d : d.questions || Object.values(d).flat())

// [id, theme, page section, lesson]
const PICKS = [
  // Missiles and strategic weapons
  ['2026-A-060', 'missiles', 'airdefence', 'Mission Sudarshan Chakra (15 Aug 2025): a nationwide shield by 2035 that can both defend and strike back. All three statements were taken from the official description.'],
  ['2023-A-058', 'missiles', 'missiles', 'Both statements are swapped. Ballistic missiles are rocket-powered only at launch, while cruise missiles are jet-powered all the way. Agni-V is a long-range ballistic missile, and BrahMos is a supersonic cruise missile.'],
  ['2022-A-034', 'missiles', 'missiles', 'FOBS puts a warhead into a low orbit and brings it down before one full orbit is complete. That gives it unlimited range and lets it attack from unexpected directions.'],
  ['2018-A-043', 'missiles', 'airdefence', 'THAAD is a US Army system that hits incoming ballistic missiles in their terminal phase, destroying them by direct impact (hit-to-kill).'],
  ['2014-A-037', 'missiles', 'missiles', 'Agni-IV is a two-stage solid-fuel surface-to-surface missile with a range of about 4,000 km. The "liquid only" and "7,500 km" statements are traps.'],
  // Aircraft, drones and stealth
  ['2026-A-043', 'air', 'stealth', 'Stealth means a small radar cross-section plus radar-absorbing coatings, and long-wavelength (low-frequency) radars can still see it. Metamaterials are used to absorb or bend waves, not to scatter more of them.'],
  ['2026-A-047', 'air', 'drones', 'Drones in a swarm talk to each other, and GPS spoofing or jamming is a standard counter. Swarms do not use the terahertz band to reach the command centre.'],
  ['2025-A-042', 'air', 'drones', 'Fixed-wing UAVs cannot hover or land vertically, and many run on fuel engines, so no statement that says "all UAVs" holds.'],
  ['2025-A-084', 'air', 'aircraft', 'Dornier-228 is used for maritime patrol and C-17 for heavy transport. The Il-76 is a subsonic transport aircraft, not a supersonic combat jet.'],
  ['2024-A-035', 'air', 'aircraft', 'Rafale is 4.5 generation, and MiG-29 and Tejas Mk1 are fourth generation (Tejas is often called 4.5). India has no fifth-generation fighter yet; AMCA will be its first.'],
  ['2020-A-042', 'air', 'drones', 'All three were already being done with drones: crop spraying, mapping volcano craters and collecting whale-breath samples ("SnotBot").'],
  // Navy
  ['2016-A-046', 'navy', 'navy', 'INS Astradharini is a catamaran that launches and recovers torpedoes during trials. It was designed with IIT Kharagpur and the Naval Science and Technological Laboratory (NSTL).'],
  ['2026-A-068', 'navy', 'navy', 'HAL builds the Su-30MKI at Nashik and the Heavy Vehicles Factory builds the T-90 at Avadi. Akula-class nuclear submarines are Russian, and India has only leased them.'],
  ['2017-A-068', 'navy', 'navy', 'IONS was started by India in 2008, not 2015. It is a voluntary forum for the navies of Indian Ocean littoral states.'],
  ['2004-archive-117', 'navy', 'navy', 'INS Trishul is a Talwar-class stealth frigate built in Russia. The class is a modified Krivak III.'],
  // Organisation and operations
  ['2024-A-077', 'org', 'org', 'The CDS chairs the Chiefs of Staff Committee permanently and is the principal military adviser to the Defence Minister. The CDS has no command over the three Service Chiefs.'],
  ['2024-A-069', 'org', 'org', 'Learn the rank table by heart: Brigadier = Commodore = Air Commodore, Major General = Rear Admiral, Lt Colonel = Commander = Wing Commander.'],
  ['2026-A-073', 'org', 'org', '33 Corps is at Sukna, near Siliguri. 15 Corps (Chinar) is the one in Srinagar.'],
  ['2024-A-078', 'org', 'org', 'Operation Sadbhavana is the Army\'s civic-action programme for people in remote areas of J&K, Ladakh and the North-East.'],
  // Exercises
  ['2024-A-082', 'exercises', 'exercises', 'Mitra Shakti is India–Sri Lanka, not Bangladesh. The 2023 edition was held at Aundh (Pune), focused on counter-terrorism, and included the Indian Air Force.'],
  // Explosives, standards, CBRN
  ['2025-A-046', 'tech', 'emerging', 'CL-20, HMX and LLM-105 are high explosives. CL-20 is among the most powerful non-nuclear explosives, and LLM-105 is valued because it is insensitive (hard to set off by accident).'],
  ['2026-A-080', 'tech', 'emerging', 'IS 19445:2025 is a BIS standard for bomb disposal systems, made with DRDO\'s TBRL (Chandigarh) so that agencies use comparable, interoperable equipment. Russia had no role.'],
  ['2009-archive-012', 'tech', 'emerging', 'Nitroglycerine is the explosive in dynamite (Alfred Nobel, 1867).'],
  ['2007-archive-065', 'tech', 'emerging', 'RDX is also called cyclonite or hexogen.'],
  ['1997-archive-027', 'tech', 'arms', 'Mustard gas was the notorious chemical weapon of the First World War. Chemical weapons are now banned under the CWC.'],
  // Navigation, radar, cyber, space, nuclear tech
  ['2018-A-061', 'tech', 'space', 'IRNSS (NavIC) has 3 geostationary and 4 geosynchronous satellites and covers India plus about 1,500 km beyond its borders. It is a regional system, not a global one.'],
  ['2023-A-057', 'tech', 'space', 'Japan has its own regional satellite navigation system, QZSS (Michibiki). Australia, Canada and Israel do not.'],
  ['2025-A-094', 'tech', 'space', 'GAGAN (ISRO with the Airports Authority of India) makes GPS more accurate and reliable. It was built for aviation, but rail, road and shipping benefit too.'],
  ['2018-A-055', 'tech', 'space', 'GPS also supplies precise time, which mobile networks, bank transactions and power grids all rely on.'],
  ['2007-archive-012', 'tech', 'space', 'Galileo is the European Union\'s global navigation satellite system.'],
  ['2024-A-034', 'tech', 'radar', 'Radar is used to monitor rain (Doppler weather radar) and track migrating birds and insects. Narcotics on passengers are found with scanners and sniffers.'],
  ['2009-archive-008', 'tech', 'radar', 'Night-vision devices work with infrared: they either amplify faint light or image the heat that objects give off.'],
  ['2018-A-058', 'tech', 'space', 'WannaCry and Petya were ransomware attacks in 2017. EternalBlue was the Windows (SMB) exploit, leaked from the NSA, that they used to spread.'],
  ['2017-A-085', 'tech', 'space', 'Under CERT-In rules, service providers, data centres and body corporates must all report cyber incidents. The 2022 directions require reporting within 6 hours.'],
  ['2024-A-031', 'tech', 'emerging', 'An RTG turns the heat from Pu-238 decay into electricity with thermocouples. It is not a fission reactor, and it powers deep-space probes.'],
  // Arms control and non-proliferation
  ['2011-A-019', 'arms', 'arms', 'New START (2010) was the US–Russia treaty limiting strategic nuclear arms. It expired on 5 Feb 2026 and nothing replaced it.'],
  ['2011-A-049', 'arms', 'arms', 'Both statements are wrong. The Wassenaar Arrangement is not under the OECD and covers conventional arms and dual-use goods, while the Australia Group covers chemical and biological weapons. India has been in both since 2017–18.'],
  ['2015-A-088', 'arms', 'arms', 'The NPT recognises only the five states that tested before 1 January 1967 as nuclear-weapon states: the US, Russia, UK, France and China. India, Israel and Pakistan are outside the treaty.'],
  ['2016-A-020', 'arms', 'arms', 'The OPCW (The Hague) is the independent body that implements the Chemical Weapons Convention. It is not an EU organisation. It won the Nobel Peace Prize in 2013.'],
  ['2017-A-028', 'arms', 'arms', 'Nuclear Security Summits (2010–16) were a US initiative outside the UN. The IPFM is an independent group of experts, not an IAEA body.'],
  ['2018-A-007', 'arms', 'arms', 'NSG membership gives access to nuclear trade and technology but does not make a country an NPT member. India has had an NSG waiver since 2008 but is not a member.'],
  ['2008-archive-129', 'arms', 'arms', 'The NSG now has 48 members. India is not one of them.'],
  ['2018-A-033', 'arms', 'arms', 'India\'s Additional Protocol (ratified 2014) applies only to civilian reactors under IAEA safeguards. Military facilities stay outside.'],
  ['2020-A-055', 'arms', 'arms', 'Reactors that run on imported uranium are under IAEA safeguards, which was a condition of the 2008 waiver. Reactors on domestic uranium can stay outside.'],
  ['2022-A-066', 'arms', 'arms', 'India is a member of the AIIB, of the MTCR (since 2016) and of the SCO (since 2017).'],
  ['2020-A-010', 'arms', 'arms', 'The 1954 Hague Convention protects cultural property in war. Chemical and biological weapons are covered by the CWC and BWC (and the 1925 Geneva Protocol).'],
]

const all = new Map()
for (const f of ['gs.json', 'cse-1995-2010.json']) for (const q of list(read(f))) all.set(q.id, q)

const explanations = {}
const explainFor = (id) => {
  const y = Number(id.slice(0, 4))
  if (y < 2020) return null
  if (!(y in explanations)) {
    try { explanations[y] = read(`explanations-${y}.json`) } catch { explanations[y] = {} }
  }
  return explanations[y][id] || null
}

const out = PICKS.map(([id, theme, section, lesson]) => {
  const q = all.get(id)
  if (!q) throw new Error(`missing ${id}`)
  const year = Number(id.slice(0, 4))
  const ex = explainFor(id)
  return {
    id, year, theme, section, lesson,
    stem: q.stem,
    options: (q.options || []).map((o) => (typeof o === 'string' ? o : o.text)),
    answer: q.answer,
    ...(ex ? { explanation: ex } : {}),
  }
}).sort((a, b) => b.year - a.year || a.id.localeCompare(b.id))

fs.writeFileSync(new URL('defence.json', ROOT), JSON.stringify(out))
console.log(`wrote ${out.length} questions; ${out.filter((q) => q.explanation).length} with full explanations`)
