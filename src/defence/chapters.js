// Defence technology for UPSC Prelims: the handbook, chapter by chapter.
//
// Block types (rendered by DefencePage.jsx in a two-column grid):
//   lead      one-paragraph summary under the chapter title (full width)
//   table     { title, head, rows, note, wide }      wide = spans both columns (default when 4+ columns)
//   facts     { title, rows: [[term, text]], wide }   a compact key/value card
//   list      { title, items, wide }
//   specs     { title, items: [{ name, tag, rows, note }] }   spec sheets, always full width
//   trap      { items }                               "how UPSC twists it"
//   mnemonic  { text }
//   pyq       { ids }                                 shown as chips in the chapter header
//   widget    { name, wide }
// Text may use **bold** and *italic*. Figures are open-source and as reported up to mid-December 2026;
// missile ranges in particular differ between sources.

import { BASICS } from './basics.js'

const CHAPTERS = [
  /* ================================================================== */
  {
    id: 'overview', short: 'What UPSC asks', title: 'What UPSC asks',
    blocks: [
      { t: 'lead', text: 'Defence appears in Prelims as Science & Technology (missiles, radar, drones, explosives, navigation), as International Relations (arms-control regimes, exercises, agreements) and as current affairs (commissionings, tests, deals, appointments). **2024 had seven questions and 2026 six**; every paper since 2022 has had at least one.' },
      { t: 'widget', name: 'pyqchart', wide: true },
      { t: 'table', title: 'Where the questions come from', head: ['Area', 'What gets asked'], rows: [
        ['Missiles & strategic', 'Ballistic vs cruise, Agni/K-series specifics, hypersonic glide, FOBS, MIRV, BMD'],
        ['Aircraft, drones, stealth', 'Fighter generations, aircraft roles (Il-76, C-17, Dornier), UAV types, stealth physics'],
        ['Navy', 'Ship and submarine classes, who built what, special-purpose vessels'],
        ['Organisation & operations', 'CDS duties, rank equivalence, corps HQs, named operations'],
        ['Exercises', 'Partner country and service'],
        ['Radar, space, cyber, explosives', 'Radar uses, GNSS systems, CERT-In, RDX/HMX/CL-20, RTG'],
        ['Arms control', 'Which regimes India belongs to, and what each controls'],
      ] },
      { t: 'trap', items: [
        'Paired facts get swapped: ballistic ↔ cruise, Sri Lanka ↔ Bangladesh exercise names, Sukna ↔ Srinagar corps HQs.',
        '"All UAVs…", "only…", "always…" statements are almost always wrong (2025: "all UAVs can hover").',
        'Statements lifted from the official description of a new mission or scheme are usually right (2026: Mission Sudarshan Chakra, all three correct).',
        '"Made in India" questions hinge on licence production: Su-30MKI (HAL Nashik) is; Akula (leased Russian SSN) is not.',
      ] },
    ],
  },

  /* ================================================================== */
  {
    id: 'missiles', short: 'Missile technology', title: 'Missile technology: classes, propulsion, guidance, terms',
    blocks: [
      { t: 'lead', text: 'A **missile** is guided and self-propelled; a **rocket** is unguided once fired (guided Pinaka rockets blur the line). Every missile question reduces to four variables: **trajectory, propulsion, guidance and range class**.' },
      { t: 'table', title: 'Flight profiles', head: ['Type', 'Propulsion', 'Trajectory', 'Speed', 'Why it is hard to stop', 'Examples'], rows: [
        ['**Ballistic**', 'Rocket burns only in boost phase, then coasts', 'High parabolic arc; long-range ones leave the atmosphere', 'Re-entry at Mach 15–20+ (ICBM)', 'Speed in terminal phase; decoys, MIRV', 'Agni, Prithvi, K-4'],
        ['**Cruise**', 'Air-breathing engine for the whole flight', 'Flat, inside the atmosphere; sea-skimming or terrain-hugging', 'Subsonic (Nirbhay) or supersonic (BrahMos, Mach 2.8–3)', 'Flies below radar horizon; manoeuvres', 'BrahMos, Nirbhay, LRLACM'],
        ['**Quasi-ballistic**', 'Solid rocket', 'Low, flattened arc with terminal manoeuvres', 'High supersonic to hypersonic', 'Path is not predictable from launch', 'Pralay, Shaurya, Iskander'],
        ['**Hypersonic glide vehicle (HGV)**', 'Rocket boost, then unpowered glide', 'Skips through the upper atmosphere (40–100 km) and turns', 'Mach 5+', 'Below most BMD radar coverage, unpredictable', 'LR-AShM, Avangard, DF-17'],
        ['**Hypersonic cruise missile (HCM)**', 'Scramjet for the whole flight', 'Inside the atmosphere', 'Mach 5+', 'Speed plus low altitude', 'HSTDV (demonstrator), Zircon'],
        ['**FOBS**', 'Rocket to low orbit', 'Partial orbit, de-orbits before one revolution', 'Orbital', 'Unlimited range; arrives from any direction (e.g. over the South Pole)', 'Soviet R-36orb (1969–83); Chinese test 2021'],
      ] },
      { t: 'table', title: 'Range classes (US classification)', head: ['Class', 'Range', 'Indian examples'], rows: [
        ['Tactical / BRBM', 'under 300 km', 'Prithvi-I, Pralay (low end)'],
        ['SRBM', '300–1,000 km', 'Prithvi-II, Agni-I, Shaurya'],
        ['MRBM', '1,000–3,000 km', 'Agni-II, Agni-Prime'],
        ['IRBM', '3,000–5,500 km', 'Agni-III, Agni-IV, K-4'],
        ['ICBM', 'over 5,500 km', 'Agni-V (officially "5,000+ km")'],
      ], note: 'The **MTCR** threshold is a **500 kg payload to 300 km**.' },
      { t: 'table', title: 'Propulsion', head: ['Type', 'How it works', 'Indian use'], rows: [
        ['Solid', 'Fuel and oxidiser cast together; storable for years, fires in minutes', 'All Agni, K-series, Pralay, Akash booster'],
        ['Liquid', 'Separate tanks, pumped; throttleable but needs fuelling', 'Prithvi-I/II, Dhanush; BrahMos sustainer'],
        ['Turbojet / turbofan', 'Compressor-based jet; efficient at subsonic speed', 'Nirbhay, ITCM (**Manik** turbofan), LRLACM'],
        ['Ramjet', 'Air compressed by forward speed; works above ~Mach 2, needs a booster', 'BrahMos (liquid-fuel ramjet), Akash (integral rocket-ramjet)'],
        ['**SFDR**', 'Solid-fuel ducted ramjet: a gas generator feeds a ramjet; throttleable', 'Astra Mk-3 (Gandiva); tested 2018–24'],
        ['**Scramjet**', 'Supersonic-combustion ramjet; needed above ~Mach 5', '**HSTDV** (7 Sep 2020); DRDL ground tests of 120 s (Apr 2025) and over 12 min (Jan 2026)'],
      ] },
      { t: 'table', title: 'Guidance and seekers', head: ['Method', 'Principle', 'Example'], rows: [
        ['Inertial (INS)', 'Gyroscopes + accelerometers; unjammable but drifts. Ring-laser (RLG) and fibre-optic (FOG) gyros', 'Agni-IV onwards (RLG)'],
        ['Satellite', 'GPS / NavIC updates; NavIC\'s encrypted **Restricted Service** for the military', 'Most modern missiles'],
        ['TERCOM / DSMAC', 'Matches terrain height or scene images with stored maps', 'Cruise missiles'],
        ['Active radar homing', 'Missile carries its own radar; fire-and-forget', 'Astra, Meteor, BrahMos terminal'],
        ['Semi-active radar', 'Rides the launcher\'s illuminating radar', 'Older SAMs/AAMs'],
        ['Imaging infrared (IIR)', 'Locks on to a heat image; fire-and-forget', 'Nag, MPATGM, Spike'],
        ['Semi-active laser', 'Homes on a laser spot designated by someone else', 'Laser-guided bombs, Helina option'],
        ['Anti-radiation', 'Homes on enemy radar emissions', '**Rudram**, NGARM'],
        ['Command / wire / beam-riding', 'Steered from the launcher', 'Milan, Konkurs, Invar'],
      ] },
      { t: 'facts', title: 'Terms UPSC uses', rows: [
        ['MIRV', 'Multiple Independently-targetable Re-entry Vehicles: a post-boost "bus" releases several warheads on separate paths. India: **Agni-V, Mission Divyastra (11 Mar 2024)**'],
        ['MaRV', 'Manoeuvring re-entry vehicle: changes course during re-entry to beat interceptors'],
        ['CEP', 'Circular Error Probable: radius within which half the shots land; the standard accuracy measure'],
        ['Canisterisation', 'Missile sealed in a launch tube: longer shelf life, faster launch, mobile. Agni-P, Agni-V'],
        ['Cold launch', 'Gas pushes the missile out of the tube before the motor ignites (submarine and canister launches)'],
        ['TVC', 'Thrust vector control: steering by deflecting the exhaust'],
        ['Depressed trajectory', 'A flatter-than-optimal arc: less range, less warning time'],
        ['Hit-to-kill', 'Interceptor destroys the target by direct impact, no explosive (THAAD, PAD/AD-1)'],
        ['LOBL / LOAL', 'Lock-on before / after launch'],
        ['Top attack', 'Anti-tank missile dives onto the thin roof armour (Javelin, MPATGM)'],
        ['Tandem warhead', 'Two charges in sequence to defeat explosive reactive armour (ERA)'],
        ['Stand-off weapon', 'Launched from outside the reach of enemy air defence (SCALP, Rudram)'],
      ] },
      { t: 'trap', items: [
        '2023: ballistic = rocket boost then coast; cruise = jet power throughout. The options swapped them.',
        'BrahMos is cruise, not ballistic. Pralay is quasi-ballistic, not cruise.',
        '2014: Agni-IV is two-stage, **solid** fuel, about 4,000 km (options offered "liquid" and "7,500 km").',
        'FOBS gets around the Outer Space Treaty because the warhead never completes an orbit.',
      ] },
      { t: 'pyq', ids: ['2023-A-058', '2014-A-037', '2022-A-034'] },
    ],
  },

  /* ================================================================== */
  {
    id: 'india-missiles', short: "India's missiles", title: "India's missile inventory",
    blocks: [
      { t: 'lead', text: '**IGMDP** (1983–2008, Dr A P J Abdul Kalam) produced **P**rithvi, **A**gni, **T**rishul, **N**ag, **A**kash (Trishul was dropped). Tests fly from **Dr A P J Abdul Kalam Island** (ex-Wheeler Island) and **ITR Chandipur**, Odisha. **DRDL** and **ASL** (Hyderabad) design; **BDL** and **BEL** produce. The **Strategic Forces Command** operates the nuclear missiles.' },
      { t: 'widget', name: 'rangemap', wide: true },
      { t: 'table', title: 'Strategic and tactical ballistic', head: ['Missile', 'Range', 'Stages / fuel', 'Launch', 'Remember'], rows: [
        ['Prithvi-I / II', '150 / 350 km', '1, liquid', 'Road-mobile', 'First IGMDP missile (1988)'],
        ['Dhanush', '~350 km', '1, liquid', 'Ship', 'Naval Prithvi'],
        ['Agni-I', '700–900 km', '1, solid', 'Road / rail', 'SFC user trial 22 May 2026'],
        ['Agni-II', '2,000+ km', '2, solid', 'Road / rail', ''],
        ['Agni-III', '3,000+ km', '2, solid', 'Rail', ''],
        ['Agni-IV', '~4,000 km', '2, solid', 'Road', 'Composite motor, ring-laser gyro'],
        ['**Agni-V**', '5,000+ km', '3, solid, canister', 'Road', '**MIRV: Mission Divyastra, 11 Mar 2024**'],
        ['**Agni-Prime**', '1,000–2,000 km', '2, solid, canister', 'Road / **rail**', 'Rail-launcher test **24 Sep 2025**'],
        ['Agni-VI', 'reported 10,000+ km', '—', '—', 'DRDO says ready; awaits government approval'],
        ['Shaurya', '~750 km', '2, solid, canister', 'Land', 'Land version of K-15; quasi-ballistic'],
        ['K-15 Sagarika (B-05)', '~750 km', '2, solid', 'Submarine', 'First SLBM, INS Arihant'],
        ['**K-4**', '~3,500 km', '2, solid', 'Submarine', 'From INS Arighaat (Nov 2024, Dec 2025); Aridhaman carries 8'],
        ['K-5 / K-6', '5,000–6,000 km (reported)', 'Solid', 'Submarine', 'In development, for S5-class SSBNs'],
        ['**Pralay**', '150–500 km', '2, solid', 'Road', 'Conventional, quasi-ballistic; tested 5 Nov 2026'],
        ['Prahaar', '~150 km', 'Solid', 'Road', 'Tested 2011; folded into Pralay'],
      ] },
      { t: 'table', title: 'Cruise, anti-ship and hypersonic', head: ['Missile', 'Type', 'Range', 'Remember'], rows: [
        ['**BrahMos**', 'Supersonic cruise, Mach 2.8–3', '290 → 450–500 km (post-MTCR) → 800 km version', 'India–Russia JV (1998). Land, ship, submarine, Su-30MKI (BrahMos-A). Used in **Op Sindoor**. Exported to Philippines, Vietnam, Indonesia'],
        ['BrahMos-NG', 'Lighter supersonic cruise', '~290 km', 'For Tejas, MiG-29K, submarines'],
        ['Nirbhay', 'Subsonic cruise (turbofan)', '~1,000 km', 'First long-range LACM'],
        ['ITCM', 'Subsonic cruise', '~1,000 km', 'Indian **Manik** turbofan (Apr 2024)'],
        ['LRLACM', 'Subsonic land-attack cruise', '~1,000–1,500 km', 'Tested Nov 2024 and 15 Jun 2026'],
        ['**LR-AShM**', '**Hypersonic glide**, anti-ship', '~1,500 km', 'First test 16 Nov 2024; Republic Day 2026'],
        ['NASM-SR', 'Helicopter-launched anti-ship', '~55 km', 'First indigenous anti-ship missile (2022)'],
        ['NASM-MR', 'Anti-ship', '~350 km', 'In development'],
        ['SMART', 'Missile-assisted torpedo', '~600 km', 'Carries a lightweight torpedo (2024)'],
        ['Exocet SM39', 'Submarine-launched anti-ship', '~50 km', 'Kalvari class (France)'],
        ['Club-S / Klub-N', 'Anti-ship / land attack', '~220–300 km', 'Kilo-class submarines, Talwar frigates (Russia)'],
        ['Harpoon', 'Anti-ship', '~120 km', 'P-8I (USA)'],
      ] },
      { t: 'table', title: 'Surface-to-air', head: ['Missile', 'Range', 'Remember'], rows: [
        ['Akash / Akash Prime', '25–30 km', 'Integral rocket-ramjet; Rajendra radar; exported to Armenia'],
        ['Akash-NG', '~70–80 km', 'Smaller, canistered, AESA radar'],
        ['QRSAM', '~30 km', 'Search and fire on the move; IADWS layer'],
        ['MRSAM / Barak-8 (LRSAM at sea)', '70–100 km', 'With Israel\'s IAI; all three services'],
        ['VL-SRSAM', '~40–80 km', 'Navy vertical launch; replaces Barak-1'],
        ['VSHORADS', '~6 km', 'Man-portable, IR seeker; IADWS layer'],
        ['**Project Kusha (ERADS)**', '150 / 250 / 350–400 km', 'Indian long-range SAM, "desi S-400"; **maiden flight 23 Jul 2026**'],
        ['S-400 Triumf', 'up to 400 km', 'Russia; 5 squadrons (2018 deal); IAF calls it "Sudarshan Chakra"'],
        ['Spyder', '~15–35 km', 'Israel; IAF quick reaction'],
        ['Igla-S', '~6 km', 'Russian MANPADS'],
      ] },
      { t: 'table', title: 'Air-launched', head: ['Weapon', 'Type', 'Range', 'Remember'], rows: [
        ['Astra Mk-1 / Mk-2 / Mk-3', 'BVR air-to-air', '~110 / ~160 / ~340 km', 'Mk-3 **Gandiva** uses SFDR; on Su-30MKI, Tejas'],
        ['Meteor', 'BVR air-to-air (ramjet)', '~150+ km', 'Rafale (MBDA)'],
        ['MICA, R-73, R-77, Python-5, Derby, ASRAAM', 'Air-to-air', 'short / medium', 'ASRAAM being made at BDL'],
        ['**Rudram-I / II / III**', 'Anti-radiation / air-to-surface', '~150 / ~300 / ~550 km', 'Homes on radars (SEAD); Rudram-II tested 2024, 2026'],
        ['SCALP-EG', 'Stand-off cruise', '~250–300 km', 'Rafale; = Storm Shadow'],
        ['HAMMER', 'Precision-guided bomb kit', '~50–70 km', '**BEL–Safran 50:50 JV** (agreement Nov 2025, JV signed Feb 2026)'],
        ['SAAW', 'Smart anti-airfield glide bomb', '~100 km', 'DRDO'],
        ['Gaurav (LRGB)', '1,000 kg long-range glide bomb', '~100 km', 'Tested from Su-30MKI, Apr 2025'],
        ['SPICE-2000', 'Guided bomb kit', '~60 km', 'Israel; **Balakot 2019**'],
        ['ULPGM-V3', 'UAV-launched precision missile', '—', 'Tested Jul 2025, Kurnool'],
      ] },
      { t: 'table', title: 'Anti-tank', head: ['Missile', 'Range', 'Remember'], rows: [
        ['**Nag / NAMICA**', '~4 km', 'IIR, fire-and-forget; NAMICA = tracked carrier'],
        ['Helina / Dhruvastra', '~7 km', 'Helicopter-launched Nag (Army / IAF)'],
        ['SANT', '15–20 km', 'Stand-off air-launched'],
        ['MPATGM', '~2.5 km', 'Man-portable, top attack (Jan 2026 test)'],
        ['Amogha', '~2.8 km', 'BDL'],
        ['Invar / SAMHO', '~5 km', 'Gun-launched: T-90 / Arjun'],
        ['Milan 2T, Konkurs', '2–4 km', 'Licence-built at BDL'],
        ['Spike / Javelin', '~4 / ~2.5 km', 'Israel / USA (US cleared sale of 100 Javelins, Nov 2025)'],
      ] },
      { t: 'table', title: 'Underwater weapons', head: ['System', 'Remember'], rows: [
        ['**Varunastra**', 'Heavyweight, ship-launched anti-submarine torpedo; NSTL Visakhapatnam, built by BDL'],
        ['Shyena', 'Lightweight torpedo (NSTL); exported to Myanmar'],
        ['Mk-54', 'Lightweight torpedo for MH-60R (USA)'],
        ['**Maareech**', 'Anti-torpedo decoy system (NSTL, BEL)'],
        ['SMART', 'Supersonic missile-assisted release of torpedo'],
      ] },
      { t: 'mnemonic', text: '**PATNA**: Prithvi, Agni, Trishul, Nag, Akash. Akash = air, Astra = air-to-air, Nag = anti-tank (snake goes for the ground).' },
      { t: 'trap', items: [
        'BrahMos is with **Russia**; Barak-8/MRSAM is with **Israel**; HAMMER and SCALP are **French**.',
        'Trishul was dropped, not Akash.',
        'Astra is air-to-air; Akash is surface-to-air; Rudram is anti-radiation.',
      ] },
      { t: 'pyq', ids: ['2014-A-037', '2023-A-058'] },
    ],
  },

  /* ================================================================== */
  {
    id: 'airdefence', short: 'Air & missile defence', title: 'Air and missile defence',
    blocks: [
      { t: 'lead', text: 'Air defence is layered and networked: sensors feed the IAF\'s **IACCS** and the Army\'s **Akashteer**, which assign the right weapon to each threat. **Mission Sudarshan Chakra** (announced 15 Aug 2025) aims for a national shield by **2035**.' },
      { t: 'table', title: 'The layers', head: ['Layer', 'Reach', 'Indian systems', 'Threats'], wide: true, rows: [
        ['Ballistic missile defence', 'Exo- and endo-atmospheric', 'PAD/PDV, AAD, AD-1, AD-2', 'Ballistic missiles'],
        ['Long range', '150–400 km', 'S-400, **Project Kusha**', 'Aircraft, AWACS, cruise and some ballistic missiles'],
        ['Medium range', '25–100 km', 'MRSAM, Akash-NG, Akash', 'Aircraft, cruise missiles'],
        ['Short range', '6–30 km', 'QRSAM, Spyder, VL-SRSAM', 'Aircraft, helicopters, cruise missiles'],
        ['Very short range', 'up to ~6 km', 'VSHORADS, Igla-S, L-70 and ZU-23 guns', 'Helicopters, drones'],
        ['Counter-drone / directed energy', 'up to a few km', 'D4, Bhargavastra, 30 kW laser', 'Drones, swarms'],
      ] },
      { t: 'facts', title: 'Sudarshan Chakra and IADWS', rows: [
        ['Announced', '15 Aug 2025, Independence Day speech'],
        ['Goal', 'Protect strategic, civilian and public sites by 2035, with the ability to strike back'],
        ['IADWS', '**QRSAM + VSHORADS + high-power laser** under one command; first test **23 Aug 2025**, three drones downed at once'],
        ['Long-range layer', '**Project Kusha / ERADS**, first flight 23 Jul 2026'],
        ['Compared with', 'Israel\'s Iron Dome; US Golden Dome'],
      ] },
      { t: 'table', title: 'BMD programme', head: ['Phase', 'Interceptors', 'Covers'], rows: [
        ['Phase I', '**PAD/PDV** (exo-atmospheric, 50–80 km+) and **AAD** (endo, 15–30 km)', 'Missiles from ~2,000 km; Swordfish LRTR radar'],
        ['Phase II', '**AD-1, AD-2** (first AD-1 test Nov 2022; Phase-II test 24 Jul 2024)', 'Missiles from ~5,000 km'],
        ['Sea-based', 'Ship-launched endo-atmospheric interceptor (Apr 2023)', 'BMD at sea'],
      ] },
      { t: 'facts', title: 'Mission Shakti (ASAT)', rows: [
        ['Date', '27 Mar 2019'],
        ['What', 'Direct-ascent interceptor (**PDV Mk-II**) destroyed India\'s own **Microsat-R** at ~283 km'],
        ['Significance', 'Fourth country after the US, Russia, China; low altitude so debris decayed within months'],
      ] },
      { t: 'table', title: 'Foreign systems in the news', head: ['System', 'Country', 'Role'], wide: true, rows: [
        ['**THAAD**', 'USA', 'Terminal-phase hit-to-kill against ballistic missiles; South Korea deployment (2017) angered China'],
        ['Patriot PAC-3', 'USA', 'Lower-tier air and missile defence'],
        ['Aegis / SM-3', 'USA', 'Ship-based BMD'],
        ['**Iron Dome**', 'Israel', 'Rockets and shells, 4–70 km (Tamir interceptor). Above it: **David\'s Sling**, **Arrow-2/3**; laser layer **Iron Beam**'],
        ['**Golden Dome**', 'USA (2025)', 'National shield including space-based interceptors'],
        ['S-500', 'Russia', 'Successor to S-400; anti-satellite and anti-hypersonic role'],
        ['HQ-9', 'China', 'Long-range SAM; also with Pakistan'],
      ] },
      { t: 'pyq', ids: ['2026-A-060', '2018-A-043'] },
    ],
  },

  /* ================================================================== */
  {
    id: 'aircraft', short: 'Aircraft', title: 'Combat aircraft, force multipliers and helicopters',
    blocks: [
      { t: 'lead', text: 'The IAF has a sanctioned strength of **42 fighter squadrons** and about **29** after the **MiG-21 retired (26 Sep 2025)**. No Indian fighter in service is fifth generation.' },
      { t: 'table', title: 'Fighter generations', head: ['Gen', 'What is new', 'Examples'], wide: true, rows: [
        ['1st–2nd', 'Jet engines, then supersonic speed, radar, early AAMs', 'MiG-15, F-86; MiG-21, F-104'],
        ['3rd', 'Multirole, BVR missiles', 'F-4, MiG-23'],
        ['4th', 'Fly-by-wire, agility, look-down/shoot-down radar', 'F-16, MiG-29, Mirage 2000, Su-27, **Tejas Mk-1**'],
        ['4.5', 'AESA, reduced RCS, networking, sometimes supercruise', '**Rafale**, Eurofighter, **Su-30MKI**, Gripen E, **Tejas Mk-1A**'],
        ['**5th**', '**Stealth** (internal bays, shaping, RAM), **sensor fusion**, supercruise, LPI radar', 'F-22, F-35, Su-57, J-20, J-35; India\'s **AMCA**'],
        ['6th', 'Optionally manned, AI, **loyal wingmen**, DEW', 'US **F-47**, GCAP (UK–Japan–Italy), FCAS (France–Germany–Spain), China\'s J-36'],
      ] },
      { t: 'table', title: 'Fighters and programmes', head: ['Aircraft', 'Origin / maker', 'Gen', 'Remember'], wide: true, rows: [
        ['**Su-30MKI**', 'Russia; **licence-built by HAL Nashik** (engines at Koraput)', '4.5', 'Largest fleet (~260). BrahMos-A. 12 more ordered Dec 2024; "Super Sukhoi" upgrade'],
        ['**Rafale**', 'Dassault, France', '4.5', '36 (Ambala, Hasimara). **26 Rafale-M** for Navy (28 Apr 2025). **114 MRFA** approved by DAC 12 Feb 2026'],
        ['**Tejas Mk-1 / Mk-1A**', 'ADA design, HAL; GE F404 engine', '4 / 4.5', '40 Mk-1; 83 + **97 Mk-1A (Sep 2025)**; first Mk-1A squadron by ~Mar 2027'],
        ['Tejas Mk-2 (MWF)', 'ADA/HAL; GE **F414**', '4.5+', 'First flight targeted Mar–Jul 2027'],
        ['**AMCA**', 'ADA; industry partner by competition', '5', 'CCS approval Mar 2024; twin-engine stealth; 2025 "execution model" opened it to private firms'],
        ['TEDBF', 'ADA', '4.5+', 'Twin-engine deck-based fighter for carriers (planned)'],
        ['Mirage 2000', 'France', '4', 'Kargil 1999, Balakot 2019'],
        ['MiG-29 UPG / MiG-29K', 'Russia', '4', 'MiG-29K on INS Vikramaditya'],
        ['Jaguar', 'Anglo-French, HAL licence', '3/4', 'Deep strike; being phased out'],
        ['MiG-21', 'Russia, HAL licence', '2/3', '**Retired 26 Sep 2025**, Chandigarh, after 62 years'],
      ] },
      { t: 'table', title: 'Force multipliers', head: ['Aircraft', 'Role', 'Remember'], rows: [
        ['Phalcon A-50EI', 'AWACS', 'Israeli radar on an **Il-76**; 3 in service'],
        ['**Netra Mk-1** (AEW&C)', 'Airborne early warning', 'DRDO (**CABS**) radar on **Embraer ERJ-145**; Mk-1A and A321-based Mk-2 planned'],
        ['Il-78', 'Air-to-air refuelling', '6 tankers (Russia)'],
        ['**P-8I Poseidon**', 'Maritime patrol, ASW', 'Boeing; 12 with the Navy'],
        ['Dornier-228', 'Light transport, maritime patrol', 'HAL Kanpur; Navy, Coast Guard'],
        ['Ka-31', 'Airborne early warning helicopter', 'Navy (Russia)'],
      ] },
      { t: 'table', title: 'Transports and trainers', head: ['Aircraft', 'Role', 'Remember'], rows: [
        ['**C-17 Globemaster III**', 'Strategic heavy lift', 'Boeing; 11'],
        ['**Il-76**', 'Strategic transport (subsonic)', 'Also the Phalcon and Il-78 airframe; **not** a combat jet (2025 PYQ)'],
        ['C-130J Super Hercules', 'Tactical transport', 'Landed at Daulat Beg Oldi (2013)'],
        ['**C-295**', 'Medium transport', '56: 16 from Spain, **40 by Tata at Vadodara** (opened 28 Oct 2024), first private military aircraft line'],
        ['An-32', 'Medium transport', 'Ageing; C-295 successor planned'],
        ['Pilatus PC-7 Mk II / **HTT-40**', 'Basic trainer', 'HTT-40: HAL, 70 ordered 2023'],
        ['Kiran / HJT-36', 'Intermediate jet trainer', 'HJT-36 delayed'],
        ['Hawk Mk 132', 'Advanced jet trainer', 'BAE, licence-built by HAL'],
      ] },
      { t: 'table', title: 'Helicopters', head: ['Helicopter', 'Role', 'Remember'], wide: true, rows: [
        ['**Prachand (LCH)**', 'Light combat', 'HAL; only attack helicopter able to operate at ~5,000 m with weapons; **156 ordered 28 Mar 2025** (90 Army, 66 IAF)'],
        ['Dhruv (ALH) / Rudra', 'Utility / armed', 'HAL; **Shakti** engine (HAL–Safran); fleet grounded after Jan 2025 crash'],
        ['LUH', 'Light utility', 'HAL; replaces Cheetah/Chetak'],
        ['AH-64E Apache', 'Attack', 'USA; 22 IAF + 6 Army'],
        ['CH-47F Chinook', 'Heavy lift', 'USA; lifts M777 guns'],
        ['Mi-17V5', 'Medium lift', 'Russia'],
        ['MH-60R Seahawk', 'Naval anti-submarine', 'USA; 24'],
        ['IMRH', 'Medium (13 t) multirole', 'HAL, planned to replace Mi-17'],
      ] },
      { t: 'table', title: 'Engines', head: ['Engine', 'Powers', 'Remember'], rows: [
        ['Kaveri (GTRE)', 'Was meant for Tejas', 'Under-powered; **dry Kaveri** being developed for the Ghatak UCAV'],
        ['GE F404-IN20', 'Tejas Mk-1/1A', 'Late deliveries delayed Mk-1A'],
        ['**GE F414**', 'Tejas Mk-2, early AMCA', 'GE–HAL technical terms agreed **15 Apr 2026** for production in India'],
        ['Safran–GTRE ~120 kN', 'AMCA later batches', 'Co-development with France'],
        ['AL-31FP', 'Su-30MKI', 'Licence-built at HAL Koraput'],
        ['Shakti', 'ALH, LCH', 'HAL with Safran Helicopter Engines'],
      ] },
      { t: 'trap', items: [
        'Il-76 is a subsonic transport, not a supersonic fighter (2025).',
        'No fighter in Indian service is fifth generation (2024).',
        'Su-30MKI is made in India under licence; Rafale is imported.',
        'Netra is DRDO\'s AEW&C on an Embraer jet; Phalcon is Israeli radar on an Il-76.',
      ] },
      { t: 'pyq', ids: ['2024-A-035', '2025-A-084', '2026-A-068'] },
    ],
  },

  /* ================================================================== */
  {
    id: 'stealth', short: 'Radar, stealth, EW', title: 'Radar, stealth, sonar and electronic warfare',
    blocks: [
      { t: 'lead', text: '**RADAR** (RAdio Detection And Ranging) gets **range from echo delay** and **velocity from Doppler shift**. Stealth reduces the echo (radar cross-section, **RCS**); electronic warfare corrupts or exploits it.' },
      { t: 'table', title: 'Stealth techniques', head: ['Technique', 'How it works'], rows: [
        ['Shaping', 'Flat facets and aligned edges deflect energy away from the radar; internal weapon bays; S-shaped (serpentine) intakes hide engine fans'],
        ['Radar-absorbing material', 'Ferrite or carbon-loaded coatings convert radar energy to heat'],
        ['**Metamaterials**', 'Engineered structures that **absorb or bend** radar waves (not increase scattering)'],
        ['Infrared suppression', 'Cooled, shielded exhaust'],
        ['Emission control', 'LPI radar, passive sensors, data links instead of radio'],
        ['Submarine stealth', 'Acoustic quietness, anechoic tiles, raft-mounted machinery, AIP'],
      ] },
      { t: 'table', title: 'Counter-stealth', head: ['Method', 'Why it works'], rows: [
        ['VHF / UHF radar', 'Wavelength close to fin and wing size; shaping loses effect (detection, not fire-control quality)'],
        ['Multistatic / passive radar', 'Catches energy scattered away from the transmitter; uses FM, TV or 5G signals'],
        ['IRST', 'Infrared search and track sees heat, not radar echo'],
        ['Networks', 'Many sensors fuse partial tracks'],
      ] },
      { t: 'table', title: 'Radar bands', head: ['Band', 'Frequency', 'Use'], rows: [
        ['VHF / UHF', '30 MHz–1 GHz', 'Very long-range early warning, counter-stealth'],
        ['L', '1–2 GHz', 'Long-range surveillance; GPS/NavIC signals'],
        ['S', '2–4 GHz', 'Medium-range surveillance, weather, naval'],
        ['C', '4–8 GHz', 'Weather, some fire control'],
        ['X', '8–12 GHz', 'Fire control, seekers, fighter radars, SAR'],
        ['Ku / Ka', '12–40 GHz', 'High resolution, short range, satellite links'],
      ] },
      { t: 'table', title: 'Radar types', head: ['Type', 'What to know'], rows: [
        ['**AESA**', 'Hundreds of transmit/receive modules steer the beam electronically; many targets, hard to jam; gallium nitride (GaN) modules'],
        ['PESA', 'One transmitter, electronically steered phase shifters'],
        ['Pulse-Doppler', 'Separates moving targets from ground clutter: look-down/shoot-down'],
        ['**SAR / ISAR**', 'Uses platform motion to form images through cloud and darkness (RISAT, NISAR)'],
        ['Over-the-horizon', 'Sky-wave bounces off the ionosphere; thousands of km'],
        ['Doppler weather radar', 'Rain, storms; also tracks **birds and insects** (2024 PYQ)'],
        ['LIDAR', 'Laser instead of radio; mapping, wind, obstacle detection'],
      ] },
      { t: 'table', title: 'Indian radars', head: ['Radar', 'Type / role', 'Developer'], wide: true, rows: [
        ['**Uttam**', 'AESA fire-control radar for Tejas Mk-1A (later batches)', 'LRDE'],
        ['Virupaaksha', 'AESA for the Su-30MKI upgrade', 'LRDE'],
        ['**Swordfish (LRTR)**', 'Long-range tracking radar for BMD (from Israel\'s Green Pine)', 'LRDE'],
        ['Arudhra', '4D medium-power surveillance (IAF)', 'LRDE'],
        ['**Ashwini**', '4D AESA low-level transportable radar (IAF; BEL contract Mar 2025)', 'LRDE'],
        ['Rohini / Revathi', '3D surveillance (land / naval)', 'LRDE, BEL'],
        ['Rajendra', 'Akash fire-control (PESA)', 'LRDE'],
        ['Bharani / Aslesha', 'Lightweight low-level radars (2D / 3D) for mountains', 'LRDE'],
        ['**Swathi**', 'Weapon-locating radar: tracks shells back to the enemy gun; exported to Armenia', 'LRDE, BEL'],
        ['Atulya', 'Air-defence fire-control radar (Army)', 'DRDO'],
      ] },
      { t: 'table', title: 'Sonar and underwater sensing', head: ['System', 'What to know'], rows: [
        ['Active / passive sonar', 'Active pings (reveals itself); passive only listens'],
        ['HUMSA-NG', 'Hull-mounted sonar for warships (NPOL)'],
        ['USHUS', 'Submarine sonar suite (NPOL)'],
        ['Abhay', 'Compact hull sonar for shallow-water craft'],
        ['Nagan / towed arrays', 'Long passive arrays towed behind ships'],
        ['Sonobuoys, dipping sonar', 'Dropped from aircraft / lowered from helicopters'],
        ['MAD', 'Magnetic anomaly detector on P-8I'],
      ] },
      { t: 'table', title: 'Electronic warfare and optronics', head: ['Term', 'Meaning'], rows: [
        ['ECM / ECCM', 'Jamming and deception / counter-measures against them'],
        ['ESM, SIGINT, ELINT, COMINT', 'Listening to emissions: signals, radar, communications'],
        ['Chaff / flares', 'Radar-reflecting strips / heat decoys'],
        ['DIRCM', 'Laser jams an incoming IR missile\'s seeker'],
        ['Dharashakti, Himshakti', 'Army integrated EW systems (plains / mountains), BEL'],
        ['Night vision', 'Image intensifier amplifies light; thermal imager sees heat'],
      ] },
      { t: 'trap', items: [
        'Stealth is not invisibility: VHF radars still detect, but not accurately enough to guide a missile.',
        'Metamaterials absorb or bend radar waves; "increasing scattering" is the wrong option (2026).',
        'Radar tracks bird and insect migration (2024).',
      ] },
      { t: 'pyq', ids: ['2026-A-043', '2024-A-034', '2009-archive-008'] },
    ],
  },

  /* ================================================================== */
  {
    id: 'drones', short: 'Drones', title: 'Drones, loitering munitions and counter-drone systems',
    blocks: [
      { t: 'lead', text: 'Drones decided Ukraine (**Operation Spiderweb, 1 Jun 2025**) and featured in **Operation Sindoor (May 2025)**, where India used loitering munitions against Pakistani air defences. The Army has since raised drone platoons in every infantry battalion and new drone-centric units.' },
      { t: 'table', title: 'By how they fly', head: ['Type', 'Hover / VTOL?', 'Note'], rows: [
        ['Fixed-wing', '**No**', 'Long endurance; needs runway, catapult or net'],
        ['Multirotor', 'Yes', 'Battery, short endurance'],
        ['Single-rotor', 'Yes', 'Fuel or battery'],
        ['Hybrid VTOL', 'Yes', 'Takes off like a quadcopter, cruises like a plane'],
      ], note: 'So "all UAVs can hover" is false (2025). Power: batteries, petrol and heavy-fuel engines, fuel cells, solar.' },
      { t: 'table', title: 'By role', head: ['Class', 'Examples'], rows: [
        ['MALE (Medium Altitude Long Endurance)', 'Heron, MQ-9B, Tapas, Drishti-10'],
        ['HALE (High Altitude Long Endurance)', 'Global Hawk'],
        ['UCAV', 'Archer-NG, Ghatak'],
        ['Loyal wingman', 'CATS Warrior'],
        ['Loitering munition', 'Harop, Nagastra-1, SkyStriker'],
        ['FPV attack drones', 'Ukraine-style; Army drone platoons'],
        ['Target drones', 'Lakshya, Abhyas'],
      ] },
      { t: 'table', title: 'Indian service and programmes', head: ['Drone', 'Origin', 'Remember'], wide: true, rows: [
        ['**MQ-9B Sky/SeaGuardian**', 'USA (General Atomics)', '**31 ordered 15 Oct 2024** (15 Navy, 8 Army, 8 IAF); deliveries from ~2029'],
        ['Heron Mk-1 / Mk-2', 'Israel (IAI)', 'MALE; satellite-linked Mk-2'],
        ['Drishti-10 Starliner', 'Adani–Elbit, Hyderabad', 'Hermes 900 MALE made in India'],
        ['Tapas-BH (Rustom-II)', 'DRDO ADE', 'MALE; long-delayed'],
        ['Archer-NG', 'DRDO ADE', 'Armed MALE'],
        ['**Ghatak / SWiFT**', 'DRDO ADE', 'Stealth flying-wing UCAV; SWiFT demonstrator flew 2022'],
        ['CATS Warrior', 'HAL', 'Loyal wingman for fighters'],
        ['Harop / Harpy', 'Israel (IAI)', 'Anti-radar loitering munitions; Op Sindoor'],
        ['Nagastra-1', 'Solar Industries, Nagpur', 'Indian loitering munition'],
        ['SkyStriker', 'Alpha Design–Elbit, Bengaluru', 'Loitering munition'],
      ] },
      { t: 'table', title: 'Counter-drone', head: ['Approach', 'Indian systems'], rows: [
        ['Detect', 'RF sensors, radar, electro-optics'],
        ['Soft kill: jam / spoof GPS', 'DRDO **D4** (Detect, Deter, Destroy)'],
        ['Hard kill', 'Guns with air-burst rounds, missiles, nets, interceptor drones; **Bhargavastra** micro-rockets (May 2025)'],
        ['Directed energy', 'DRDO **30 kW laser Mk-II(A)** (13 Apr 2025, Kurnool); IADWS'],
      ] },
      { t: 'facts', title: 'Policy', rows: [
        ['Drone Rules 2021', 'Classes by weight: **Nano ≤250 g, Micro 250 g–2 kg, Small 2–25 kg, Medium 25–150 kg, Large >150 kg**'],
        ['Digital Sky', 'Online platform; **green / yellow / red** airspace zones'],
        ['Import ban (2022)', 'Foreign drones banned except for R&D, defence and security'],
        ['PLI scheme', 'Production-linked incentive for drones and components'],
        ['Swarms', 'Many drones share positions over a **mesh network**; the group survives losses. Army showed 75 drones on Army Day 2021'],
        ['New Army units', 'Drone platoons; **Divyastra** and **Shaktibaan** artillery drone units; **Bhairav** light commando battalions; **Rudra** all-arms brigades'],
      ] },
      { t: 'pyq', ids: ['2025-A-042', '2020-A-042', '2026-A-047'] },
    ],
  },

  /* ================================================================== */
  {
    id: 'navy', short: 'Navy', title: 'Warships, submarines and shipyards',
    blocks: [
      { t: 'lead', text: 'Almost every ship now under construction is Indian-built; **INS Tamal (1 Jul 2025)** was the last warship India plans to import. Learn the **project numbers**: UPSC and current affairs both use them.' },
      { t: 'table', title: 'Project numbers', head: ['Project', 'Class / type', 'Ships', 'Builder'], wide: true, rows: [
        ['P-15A', 'Kolkata-class destroyer', 'Kolkata, Kochi, Chennai', 'MDL'],
        ['**P-15B**', 'Visakhapatnam-class destroyer', 'Visakhapatnam, Mormugao, Imphal, **Surat (15 Jan 2025)**', 'MDL'],
        ['P-17', 'Shivalik-class stealth frigate', 'Shivalik, Satpura, Sahyadri', 'MDL'],
        ['**P-17A**', 'Nilgiri-class stealth frigate (7)', 'Nilgiri, Udaygiri, Taragiri, Mahendragiri (MDL); Himgiri, Dunagiri, Vindhyagiri (GRSE)', 'MDL, GRSE'],
        ['P-1135.6', 'Talwar-class frigate', '6 Russian-built + **Tushil (Dec 2024), Tamal (Jul 2025)**; Triput, Tavasya at GSL', 'Russia, GSL'],
        ['P-28', 'Kamorta-class ASW corvette', 'Kamorta, Kadmatt, Kiltan, Kavaratti', 'GRSE'],
        ['ASW-SWC', 'Anti-submarine shallow-water craft (16)', '**Arnala** class (GRSE), **Mahe** class (CSL)', 'GRSE, CSL'],
        ['IAC-1', 'Aircraft carrier', '**INS Vikrant** (2 Sep 2022)', 'Cochin Shipyard'],
        ['P-75', 'Kalvari-class (Scorpène) SSK', 'Kalvari, Khanderi, Karanj, Vela, Vagir, **Vagsheer (Jan 2025)**', 'MDL with Naval Group'],
        ['**P-75(I)**', '6 AIP submarines', 'Finance Ministry cleared May 2026; awaiting CCS', 'MDL with **TKMS** (Germany)'],
        ['ATV', 'Arihant-class SSBN', 'Arihant, Arighaat, **Aridhaman**, fourth boat', 'Ship Building Centre, Visakhapatnam'],
        ['P-75 Alpha', 'Nuclear attack submarine (SSN)', '2 cleared by CCS, Oct 2024', 'SBC Visakhapatnam'],
        ['P-17B / P-18', 'Next frigate / destroyer', 'Planned', '—'],
        ['SVL', 'Survey vessel (large)', 'Sandhayak, Nirdeshak, Ikshak, …', 'GRSE'],
      ] },
      { t: 'table', title: 'Carriers', head: ['', 'INS Vikramaditya', 'INS Vikrant'], rows: [
        ['Origin', 'Ex-Soviet *Admiral Gorshkov*', '**First Indian-built** (CSL)'],
        ['Commissioned', '2013', '2 Sep 2022'],
        ['Displacement', '~44,500 t', '~45,000 t'],
        ['Launch method', '**STOBAR** (ski-jump, arrested landing)', 'STOBAR'],
        ['Air wing', 'MiG-29K, helicopters', 'MiG-29K now; **Rafale-M** from ~2028'],
      ] },
      { t: 'table', title: 'Special-purpose ships', head: ['Ship', 'Role'], rows: [
        ['**INS Dhruv**', 'Missile and satellite tracking (with NTRO), 2021'],
        ['**INS Astradharini**', 'Torpedo launch and recovery (2015; catamaran, IIT Kharagpur + NSTL)'],
        ['**INS Nistar** / Nipun', 'Diving support, submarine rescue (2025 / 2026)'],
        ['Sandhayak class', 'Hydrographic survey'],
        ['DSRV (2)', 'Deep submergence rescue vehicles'],
        ['INSV Tarini / **INSV Kaundinya**', 'Sail training / ancient stitched-plank ship (2025)'],
      ] },
      { t: 'table', title: 'Shipyards', head: ['Yard', 'Builds'], rows: [
        ['Mazagon Dock (MDL), Mumbai', 'Destroyers, P-17A, Scorpène, P-75(I)'],
        ['GRSE, Kolkata', 'P-17A, Kamorta, Arnala ASW-SWC, survey vessels'],
        ['Cochin Shipyard (CSL)', 'INS Vikrant, Mahe ASW-SWC'],
        ['Goa Shipyard (GSL)', 'OPVs, Talwar follow-ons'],
        ['Hindustan Shipyard (HSL), Visakhapatnam', 'Fleet support ships, diving support vessels'],
        ['Ship Building Centre, Visakhapatnam', 'SSBNs and SSNs'],
        ['L&T Kattupalli (private)', 'Patrol vessels, auxiliaries'],
      ] },
      { t: 'table', title: 'Commissioned 2025–2026', head: ['Date', 'Ship', 'Note'], wide: true, rows: [
        ['15 Jan 2025', 'Surat, Nilgiri, Vagsheer', 'Destroyer, frigate and submarine on one day'],
        ['18 Jun 2025', 'Arnala', 'First ASW-SWC'],
        ['1 Jul 2025', 'Tamal', 'Last imported warship'],
        ['18 Jul 2025', 'Nistar', 'First Indian-built diving support vessel'],
        ['26 Aug 2025', 'Udaygiri, Himgiri', 'Two P-17A from two yards on one day'],
        ['24 Nov 2025', 'Mahe', 'First Mahe-class ASW-SWC'],
        ['3 Apr 2026', '**Aridhaman**, Taragiri', 'Third SSBN; fourth P-17A'],
        ['2026', 'Dunagiri, Mahendragiri, Anjadip, Agray, Amini, Mangrol, Nipun', 'More P-17A, ASW-SWC, DSV'],
      ] },
      { t: 'facts', title: 'Organisation and maritime policy', rows: [
        ['Commands', 'Western (Mumbai), Eastern (Visakhapatnam), Southern (Kochi, training)'],
        ['Navy Day', '4 Dec: Operation Trident, 1971 raid on Karachi'],
        ['IONS', 'Indian Ocean Naval Symposium, started by India in **2008**'],
        ['IFC-IOR', 'Information Fusion Centre–Indian Ocean Region, Gurugram (2018)'],
        ['MAHASAGAR', 'Successor vision to SAGAR, announced in Mauritius, Mar 2025'],
        ['Colombo Security Conclave', 'India, Sri Lanka, Maldives, Mauritius, Bangladesh'],
      ] },
      { t: 'trap', items: [
        'Akula is a leased Russian SSN, not Indian-made (2026). Full detail in the Submarines chapter.',
        'INS Astradharini is a torpedo launch and recovery vessel (2016).',
        'Vikrant was built at Cochin Shipyard, not Mazagon Dock.',
      ] },
      { t: 'pyq', ids: ['2016-A-046', '2004-archive-117', '2017-A-068', '2026-A-068'] },
    ],
  },

  /* ================================================================== */
  {
    id: 'submarines', short: 'Submarines', title: 'Submarines: how they work, India\'s fleet and the undersea race',
    blocks: [
      { t: 'lead', text: 'A submarine hides where radar cannot see: under water, where radio and light fade within metres and **only sound travels far**. That one fact explains how submarines are built, armed and hunted. India has about **16 conventional submarines** (6 Kalvari, 6 Kilo, 4 Type 209) and **3 nuclear-powered ballistic-missile submarines**, against a 1999 plan for 24 conventional boats by 2030.' },
      { t: 'facts', title: 'How a submarine dives and surfaces', rows: [
        ['Buoyancy', 'Archimedes\' principle: a body floats if it weighs less than the water it displaces. To dive, a submarine makes itself as heavy as that water'],
        ['Main ballast tanks', 'Between the inner and outer hull. Open the vents → sea water floods in → the boat sinks. **Compressed air** blows the water out → it rises'],
        ['Trim tanks', 'Small tanks; water is moved fore and aft to hold **neutral buoyancy** and keep the boat level'],
        ['Hydroplanes', 'Small "wings" at the bow or sail and the stern steer it up or down while moving'],
        ['Pressure hull', 'A thick high-strength steel cylinder that holds the crew (titanium in some Russian boats). Pressure rises by about **1 atmosphere every 10 m**'],
        ['Depths', '**Periscope depth** ~15–20 m; operating depth typically ~300–600 m; crush depth is deeper still'],
        ['Seeing out', 'A periscope, or an **optronic mast** (a camera that does not pierce the hull). Sonar is its main sense'],
      ] },
      { t: 'facts', title: 'Stealth and detection', rows: [
        ['Why sound', 'Radio and light die within metres of sea water; sound travels ~**1,500 m/s** (over 4 times faster than in air) and carries for tens of km'],
        ['Staying quiet', '**Anechoic tiles** (rubber coating that soaks up enemy sonar and muffles own noise), **raft-mounted** machinery, skewed propellers or **pump-jets** that avoid cavitation bubbles'],
        ['Magnetic signature', '**Degaussing** coils cancel the steel hull\'s magnetism, against magnetic detectors and mines'],
        ['Ocean layers', 'Sharp temperature changes (the **thermocline**) bend sound and create **shadow zones** where submarines hide'],
        ['Hunters', 'Hull and **towed-array** sonar on ships, helicopters with **dipping sonar** (MH-60R), aircraft dropping **sonobuoys** and carrying **MAD** (P-8I), other submarines, seabed sensor arrays'],
        ['Talking to a submerged boat', 'Only **VLF/ELF** radio penetrates sea water a little. India\'s VLF stations: **INS Kattabomman** (Tirunelveli, Tamil Nadu) and the new **Damagundam, Vikarabad (Telangana)**, foundation laid 15 Oct 2024'],
      ] },
      { t: 'table', title: 'Propulsion: the key difference', head: ['Type', 'How it works', 'Time submerged', 'Weakness', 'Examples'], rows: [
        ['**Diesel-electric**', 'Diesel generators charge **lead-acid batteries**; an electric motor turns the propeller. Diesels need air, so the boat **snorkels** just below the surface to recharge', 'A few days at slow speed', 'Snorkelling exposes the mast to radar (the "indiscretion rate")', 'Kalvari, Kilo, Type 209'],
        ['Lithium-ion batteries', 'As above, with denser and faster-charging batteries', 'Longer than lead-acid', 'Cost; fire risk', 'Japan\'s Taigei class'],
        ['**AIP**', 'Air-independent propulsion: makes electricity without outside air, for slow cruising', '**About 2–3 weeks**', 'Only a few knots; adds a hull section', 'See the AIP table'],
        ['**Nuclear**', 'A reactor (usually a **pressurised water reactor**) boils water; steam turns a turbine', '**Unlimited**: food and crew set the limit (~2–3 months)', 'Reactor pumps make noise; very costly; needs a nuclear industry', 'Arihant (83 MW, BARC), Akula, Virginia'],
      ], note: 'A diesel-electric boat running on batteries is **quieter than a nuclear one**, which makes it deadly near coasts and choke points. Nuclear boats win on speed (25–30+ knots submerged), range and endurance.' },
      { t: 'table', title: 'AIP types', head: ['Type', 'Principle', 'Used by'], rows: [
        ['Stirling engine', 'External-combustion engine burning diesel with stored liquid oxygen', 'Sweden (Gotland), Japan (early Sōryū)'],
        ['MESMA', 'Closed-cycle steam turbine burning ethanol with liquid oxygen', 'France; **Pakistan\'s Agosta-90B**'],
        ['PEM fuel cell', 'Stored hydrogen + oxygen → electricity and water; almost silent', 'Germany Type 212/214, basis of **P-75(I)**'],
        ['**DRDO fuel cell**', '**Phosphoric-acid fuel cell** that makes its hydrogen on board as needed', '**NMRL** design; to go into the Kalvari boats at refit (contract Dec 2024)'],
      ] },
      { t: 'table', title: 'Types and symbols', head: ['Symbol', 'Meaning', 'Role', 'India'], rows: [
        ['**SSK**', 'Conventional attack submarine ("hunter-killer")', 'Sea denial, coastal and choke-point patrol, hunting ships and submarines', 'Kalvari, Sindhughosh, Shishumar'],
        ['SSK with AIP', 'Conventional submarine with AIP (US symbol SSP)', 'Longer quiet patrols', 'P-75(I), Kalvari after refit'],
        ['**SSN**', 'Nuclear-powered attack submarine', 'Fast, long-range hunting, carrier escort, cruise-missile strike', 'INS Chakra (leased, 2012–21); P-75 Alpha'],
        ['**SSBN**', 'Nuclear-powered **ballistic-missile** submarine', '**Second strike**: hides and waits', 'Arihant, Arighaat, Aridhaman'],
        ['SSGN', 'Nuclear-powered **cruise-missile** submarine', 'Massed cruise-missile strikes', 'None (Russia\'s Yasen, US Ohio conversions)'],
      ] },
      { t: 'table', title: 'India\'s submarine fleet', head: ['Class', 'Type / origin', 'Boats', 'In service', 'Remember'], rows: [
        ['**Kalvari** (P-75)', 'Scorpène SSK; French design (Naval Group), built by **MDL** with transfer of technology', 'Kalvari (2017), Khanderi (2019), Karanj (2021), Vela (2021), Vagir (2023), **Vagsheer (15 Jan 2025)**', '6', '~1,775 t; Exocet SM39 anti-ship missiles; DRDO AIP to be fitted at refit'],
        ['**Sindhughosh**', 'Kilo-class SSK, Russia (Project 877EKM)', '10 bought 1986–2000', '6', '**Sindhurakshak** sank after an explosion in Mumbai (Aug 2013); **Sindhuvir** given to Myanmar (2020); Sindhudhvaj (2022) and **Sindhughosh (19 Dec 2025)** retired; Club-S missiles'],
        ['**Shishumar**', 'Type 209/1500 SSK, Germany (HDW)', 'Shishumar, Shankush (built in Germany); **Shalki (1992), Shankul (1994) built at MDL**', '4', '**First submarines built in India**'],
        ['**Arihant** (ATV project)', 'SSBN; Indian design, built at the **Ship Building Centre, Visakhapatnam**', 'Arihant (2016), Arighaat (29 Aug 2024), **Aridhaman (3 Apr 2026)**; fourth boat (S4*) launched Oct 2024', '3', 'Arihant ~6,000 t, 83 MW reactor, 4 tubes (12 K-15 or 4 K-4). Later boats larger, **8 K-4 tubes**; S4* ~75% indigenous'],
        ['INS Chakra', 'Leased Russian SSNs', 'Chakra I (Charlie class, 1988–91); Chakra II (**Akula**, 2012–21)', '0', 'A third Akula (Chakra III) is leased, due ~2028'],
      ] },
      { t: 'table', title: 'Plans and projects', head: ['Project', 'What', 'Status (Dec 2026)'], wide: true, rows: [
        ['30-year plan (1999)', '24 conventional submarines by ~2030: two lines with foreign partners (P-75, P-75(I)), then Indian designs', 'Far behind: only 6 new boats so far'],
        ['**P-75(I)**', '6 AIP submarines under the Strategic Partnership model; about ₹70,000 crore', '**MDL + TKMS** (Type 214-based) is the only bidder; Finance Ministry cleared it May 2026; awaiting **CCS** approval and contract. First boat ~7 years after signing'],
        ['P-76', 'Submarine designed in India', 'Design stage'],
        ['**P-75 Alpha**', '6 Indian SSNs; first 2 approved by the CCS in Oct 2024', 'Ship Building Centre, Visakhapatnam'],
        ['S5 class', 'Larger SSBNs for longer-range K-5/K-6 missiles', 'Planned'],
        ['Submarine rescue', '2 **DSRVs** (deep-submergence rescue vehicles), 2018–19, at Mumbai and Visakhapatnam', 'In service; **INS Nistar** and **Nipun** are diving support ships'],
      ] },
      { t: 'facts', title: 'Weapons', rows: [
        ['Heavyweight torpedoes', '533 mm, wire-guided; fired from torpedo tubes. SUT (German) on the Kalvari class'],
        ['Missiles from torpedo tubes', 'Anti-ship missiles in capsules: **Exocet SM39** (Kalvari), **Club-S** (Kilo)'],
        ['Vertical launch tubes', 'SLBMs: **K-15** (~750 km), **K-4** (~3,500 km); K-5/K-6 in development'],
        ['Mines', 'Laid through torpedo tubes'],
        ['Defence', 'Anti-torpedo decoys such as DRDO\'s **Maareech**'],
      ] },
      { t: 'facts', title: 'Why SSBNs matter: deterrence logic', rows: [
        ['Second strike', 'A missile submarine hidden at sea survives a first strike and can retaliate. That is what makes **no first use** credible'],
        ['Continuous patrol', 'Keeping one SSBN at sea at all times (**CASD**) needs **at least 3–4 boats**: one on patrol, one in transit or training, one in refit'],
        ['Range matters', 'K-15 (~750 km) forces the boat close to the target; K-4 (~3,500 km) can reach deep targets from the Bay of Bengal'],
        ['Milestone', 'INS Arihant\'s first deterrence patrol (**Nov 2018**) completed India\'s nuclear triad'],
        ['Firsts', 'First Indian submarine: **INS Kalvari** (Foxtrot class), commissioned **8 Dec 1967**, now marked as **Submarine Day**'],
      ] },
      { t: 'table', title: 'Neighbours and the world', head: ['Country', 'Submarines to know'], wide: true, rows: [
        ['China', 'The world\'s largest submarine fleet after the US by some counts: Type 094 Jin SSBN (JL-2/JL-3 missiles), Type 093 SSN, Type 039A/B Yuan AIP boats; its research and survey ships map the Indian Ocean'],
        ['Pakistan', 'Agosta-90B Khalid class (MESMA AIP); **Hangor class: 8 Chinese AIP boats** (first launched Apr 2024; 4 built in China, 4 at Karachi); **Babur-3** submarine-launched cruise missile'],
        ['USA', 'Ohio SSBNs (Columbia class next), Virginia SSNs'],
        ['Russia', 'Borei SSBNs (Bulava missile), Yasen SSGNs, improved Kilos; **Poseidon** nuclear-powered torpedo'],
        ['UK / France', 'Vanguard (Dreadnought next) and Triomphant SSBNs; Astute and Suffren SSNs'],
        ['**AUKUS** (Sep 2021)', 'The US and UK help Australia get **nuclear-powered, conventionally armed** submarines: Virginia class from the 2030s, then SSN-AUKUS'],
        ['Bangladesh / Myanmar', 'Bangladesh: 2 Chinese Ming-class boats (2016) and a Chinese-built submarine base at Pekua, Cox\'s Bazar (2023). Myanmar: ex-INS Sindhuvir and a Chinese Ming'],
      ] },
      { t: 'trap', items: [
        '**Nuclear-powered is not nuclear-armed.** An SSN carries conventional weapons; AUKUS boats will be nuclear-powered only.',
        'AIP submarines are **not** nuclear and cannot stay down indefinitely: about 2–3 weeks.',
        'The first submarines **built** in India were Shalki and Shankul (Type 209, MDL), not Kalvari. The first **designed** in India is Arihant.',
        'INS Chakra was **leased**: India has never owned an SSN.',
        'Scorpène (Kalvari) is French; Type 209 and Type 214 (P-75(I)) are German; Kilo and Akula are Russian.',
      ] },
      { t: 'pyq', ids: ['2026-A-068'] },
    ],
  },

  /* ================================================================== */
  {
    id: 'land', short: 'Land systems', title: 'Tanks, artillery and infantry weapons',
    blocks: [
      { t: 'lead', text: 'Artillery modernisation follows the **Field Artillery Rationalisation Plan (1999)**: standardise on **155 mm / 52-calibre** guns. After 2020, the focus shifted to light tanks, long-range rockets and drones for the mountains.' },
      { t: 'table', title: 'Armour', head: ['Vehicle', 'Type', 'Remember'], wide: true, rows: [
        ['**Arjun Mk-1A**', 'Main battle tank', 'CVRDE design, HVF Avadi; 118 ordered 2021; fires SAMHO'],
        ['T-90S **Bhishma**', 'Main battle tank', 'Russian, licence-built at HVF Avadi; most numerous'],
        ['T-72 Ajeya', 'Main battle tank', 'To be replaced by the **FRCV**'],
        ['**Zorawar**', 'Light tank (~25 t)', 'DRDO + L&T for Ladakh; fired **Nag Mk-2** (2025); induction ~2027'],
        ['BMP-2 Sarath', 'Infantry fighting vehicle', 'OFB Medak; FICV planned'],
        ['WhAP', 'Wheeled armoured platform', 'Tata + DRDO'],
        ['NAMICA', 'Missile carrier', 'Nag tracked launcher'],
      ] },
      { t: 'table', title: 'Artillery and rockets', head: ['System', 'Calibre / range', 'Remember'], wide: true, rows: [
        ['**ATAGS**', '155/52 towed, ~48 km', 'DRDO (ARDE) + Bharat Forge and Tata; **307 ordered 26 Mar 2025**'],
        ['Dhanush', '155/45 towed', 'Indian upgrade of Bofors'],
        ['**K9 Vajra-T**', '155/52 self-propelled', 'South Korean design, L&T Hazira; 100 more Dec 2024'],
        ['M777', '155/39 ultra-light', 'USA/UK; carried by Chinook; fires Excalibur'],
        ['Sharang', '130 mm up-gunned to 155', 'OFB'],
        ['**Pinaka**', '38 km Mk-I; 75–90 km guided; ~120 km LRGR', '12 rockets in ~44 s; LRGR first test 29 Dec 2025; Armenia buys'],
        ['Smerch', '300 mm, ~90 km', 'Russian MBRL'],
        ['**Pralay**', '150–500 km', 'Conventional ballistic for Army/IAF'],
      ] },
      { t: 'table', title: 'Infantry weapons', head: ['Weapon', 'Remember'], rows: [
        ['**AK-203 "Sher"**', 'Indo-Russian JV, **Korwa, Amethi**'],
        ['INSAS', 'Being replaced'],
        ['SIG716 / Negev', 'US rifle / Israeli LMG'],
        ['Ugram', 'DRDO (ARDE) assault rifle with private industry'],
        ['ASMI', 'DRDO machine pistol'],
        ['Prabal', 'Revolver (AWEIL)'],
      ] },
      { t: 'pyq', ids: [] },
    ],
  },

  /* ================================================================== */
  {
    id: 'space', short: 'Space, navigation, cyber', title: 'Military space, satellite navigation and cyber',
    blocks: [
      { t: 'table', title: 'GNSS and regional systems', head: ['System', 'Owner', 'Coverage', 'Remember'], wide: true, rows: [
        ['GPS', 'USA', 'Global', 'First; US Space Force'],
        ['GLONASS', 'Russia', 'Global', ''],
        ['**Galileo**', '**EU**', 'Global', 'Civilian-controlled (2007 PYQ)'],
        ['BeiDou', 'China', 'Global', 'Completed 2020'],
        ['**NavIC (IRNSS)**', '**India**', '**India + ~1,500 km**', '7 satellites: **3 GEO + 4 GSO (inclined)**; L5 and S band (NVS series adds L1); Standard Positioning + encrypted **Restricted Service**. NVS-02 (Jan 2025) failed to reach orbit'],
        ['**QZSS (Michibiki)**', '**Japan**', 'Asia-Oceania', 'Regional (2023 PYQ)'],
      ] },
      { t: 'facts', title: 'Augmentation', rows: [
        ['GAGAN', 'India (ISRO + Airports Authority); corrects GPS for aviation, also rail, roads, shipping'],
        ['Others', 'WAAS (USA), EGNOS (Europe), MSAS (Japan)'],
        ['Why GNSS matters beyond navigation', 'Timing for **mobile networks, banking and power grids**'],
      ] },
      { t: 'table', title: 'Military space', head: ['Asset', 'Remember'], rows: [
        ['Defence Space Agency (2019)', 'Bengaluru; research arm DSRO'],
        ['GSAT-7 "Rukmini"', 'Navy communication satellite, 2013'],
        ['GSAT-7A', 'IAF, 2018'],
        ['**GSAT-7R / CMS-03**', 'Navy, **2 Nov 2025**; ~4,400 kg, heaviest communication satellite launched from India'],
        ['RISAT, Cartosat', 'Radar and optical imaging'],
        ['EMISAT', 'Electronic intelligence (2019)'],
        ['**SBS-3**', 'Space-Based Surveillance Phase-3: **52 satellites** (21 ISRO, 31 private), approved Oct 2024'],
        ['Mission DefSpace', '75 defence space challenges for industry (2022)'],
        ['Mission Shakti', 'ASAT test, 27 Mar 2019'],
      ] },
      { t: 'table', title: 'Cyber', head: ['Body / term', 'What it is'], wide: true, rows: [
        ['**CERT-In**', 'National incident response (2004, MeitY, **IT Act s.70B**). **2022 directions:** service providers, intermediaries, data centres, body corporates and government bodies report incidents **within 6 hours**'],
        ['NCIIPC', 'Critical information infrastructure (s.70A), under NTRO'],
        ['Defence Cyber Agency', 'Tri-service, 2019'],
        ['I4C', 'Indian Cyber Crime Coordination Centre, MHA'],
        ['Ransomware', 'Encrypts data for ransom; **WannaCry, Petya (2017)** used the NSA-leaked **EternalBlue** SMB exploit'],
        ['Zero-day / APT / DDoS', 'Unpatched flaw / long state-backed intrusion / traffic flood from a botnet'],
        ['Spyware', 'Covert surveillance (Pegasus, 2021)'],
      ] },
      { t: 'pyq', ids: ['2018-A-061', '2023-A-057', '2025-A-094', '2018-A-055', '2007-archive-012', '2018-A-058', '2017-A-085'] },
    ],
  },

  /* ================================================================== */
  {
    id: 'emerging', short: 'Emerging tech & explosives', title: 'Emerging technologies, explosives and CBRN',
    blocks: [
      { t: 'table', title: 'Directed energy and hypersonics', head: ['Programme', 'Remember'], wide: true, rows: [
        ['**30 kW laser Mk-II(A)**', 'DRDO (CHESS); shot down drones 13 Apr 2025, Kurnool; part of IADWS'],
        ['DURGA-II', 'DRDO 100 kW-class laser programme'],
        ['**KALI**', 'Kilo Ampere Linear Injector, **BARC** (1985): relativistic electron-beam accelerator, studied as a microwave weapon'],
        ['High-power microwave', 'Fries electronics of drones and missiles'],
        ['**HSTDV**', 'Scramjet demonstrator, Mach 6, **7 Sep 2020**'],
        ['Scramjet ground tests', '120 s (Apr 2025); over 12 min (Jan 2026), DRDL'],
        ['LR-AShM', 'Hypersonic glide anti-ship, ~1,500 km'],
      ] },
      { t: 'table', title: 'Explosives', head: ['Name', 'Chemistry', 'Remember'], wide: true, rows: [
        ['TNT', 'Trinitrotoluene', 'Yardstick for explosive power'],
        ['**RDX**', '**Cyclonite / hexogen**', 'Main military high explosive; base of C-4, Semtex'],
        ['**HMX**', 'Octogen', 'More powerful than RDX; warheads, solid propellants'],
        ['**CL-20**', 'Hexanitrohexaazaisowurtzitane', 'Among the most powerful non-nuclear explosives'],
        ['**LLM-105**', 'Pyrazine-based', '**Insensitive** high explosive'],
        ['TATB', 'Triaminotrinitrobenzene', 'Very insensitive'],
        ['PETN', 'Pentaerythritol tetranitrate', 'Detonating cord, plastic explosives'],
        ['Nitroglycerine', 'Glyceryl trinitrate', 'Dynamite (Nobel, 1867); also a heart drug'],
        ['Lead azide, mercury fulminate', 'Primary explosives', 'Detonators'],
      ], note: 'DRDO\'s **HEMRL (Pune)** works on explosives and propellants. **IS 19445:2025**, a BIS standard prepared with **TBRL Chandigarh**, sets tests for bomb-disposal equipment.' },
      { t: 'facts', title: 'Other frontier tech', rows: [
        ['Quantum', 'QKD over 1 km+ free space (DRDO–IIT Delhi, 2025); **National Quantum Mission** (2023)'],
        ['AI', 'Target recognition, autonomy, maintenance; lethal autonomous weapons debated under the **CCW**'],
        ['**RTG**', 'Radioisotope thermoelectric generator: **Pu-238** decay heat → electricity via thermocouples; **not a reactor**; powers Voyager, Perseverance'],
        ['Thermobaric', 'Uses oxygen in the air for a long, high-temperature blast'],
      ] },
      { t: 'facts', title: 'CBRN', rows: [
        ['Chemical', 'Mustard, chlorine, phosgene; nerve agents sarin, VX, Novichok. Banned by **CWC** (1993/1997), enforced by **OPCW**, The Hague. India destroyed its stockpile by 2009'],
        ['Biological', '**BWC** (1972/1975), no verification body'],
        ['Agent Orange', 'Dioxin-contaminated herbicide (Vietnam war), not designed as a weapon'],
        ['Doctrine link', 'India may answer a major chemical or biological attack with nuclear weapons'],
      ] },
      { t: 'pyq', ids: ['2025-A-046', '2009-archive-012', '2007-archive-065', '2026-A-080', '2024-A-031', '1997-archive-027'] },
    ],
  },

  /* ================================================================== */
  {
    id: 'nuclear', short: 'Nuclear deterrence', title: "India's nuclear deterrent",
    blocks: [
      { t: 'table', title: 'Milestones', head: ['Event', 'Date', 'Remember'], rows: [
        ['Pokhran-I "Smiling Buddha"', '18 May 1974', '"Peaceful nuclear explosion"; led to the **NSG**'],
        ['Pokhran-II "Operation Shakti"', '11 & 13 May 1998', 'Five devices; **11 May = National Technology Day**'],
        ['Draft doctrine / doctrine', 'Aug 1999 / **Jan 2003**', ''],
        ['Strategic Forces Command', '2003', 'Operates nuclear forces'],
        ['India–US civil nuclear deal; NSG waiver', '2005–08', '123 Agreement; waiver Sep 2008'],
        ['Triad operational', 'Nov 2018', 'INS Arihant\'s first deterrence patrol'],
      ] },
      { t: 'facts', title: 'Doctrine (2003)', rows: [
        ['Posture', '**Credible minimum deterrence**'],
        ['No first use', 'Only in **retaliation** against a nuclear attack on Indian territory or forces anywhere'],
        ['Retaliation', '**Massive**, to inflict unacceptable damage'],
        ['Non-nuclear states', 'No use against them, **except** in response to a major biological or chemical attack'],
        ['Authority', '**Nuclear Command Authority**: Political Council (chair **PM**, sole authoriser) and Executive Council (chair **NSA**)'],
        ['Other', 'Testing moratorium; support for FMCT; strict export controls'],
      ] },
      { t: 'table', title: 'The triad', head: ['Leg', 'Delivery systems'], rows: [
        ['Land', 'Agni series, Prithvi-II'],
        ['Air', 'Mirage 2000, Jaguar; Rafale (reported) with gravity bombs / missiles'],
        ['Sea', '**Arihant-class SSBNs** with K-15 / K-4; Dhanush'],
      ] },
      { t: 'table', title: 'Warhead estimates (SIPRI Yearbook 2025)', head: ['Country', 'Warheads'], rows: [
        ['China', '~600 (fastest growing)'],
        ['India', '~180'],
        ['Pakistan', '~170'],
      ], note: 'Russia and the USA together hold about 90% of the world\'s warheads.' },
    ],
  },

  /* ================================================================== */
  {
    id: 'org', short: 'Organisation & ops', title: 'Higher defence organisation, forces and operations',
    blocks: [
      { t: 'lead', text: 'The **President is Supreme Commander** (Art. 53(2)). The **Ministry of Defence** has five departments: **Defence** (Defence Secretary), **Military Affairs** (headed by the **CDS**), **Defence Production**, **Defence R&D** (DRDO) and **Ex-Servicemen Welfare**.' },
      { t: 'facts', title: 'Chief of Defence Staff', rows: [
        ['Roles', '**Permanent Chairman, Chiefs of Staff Committee**; **Principal Military Adviser to the Raksha Mantri on tri-service matters**; Secretary, DMA; adviser to the Nuclear Command Authority; DAC member'],
        ['Not', 'Does **not command** the Service Chiefs or forces'],
        ['Origin', 'Kargil Review Committee (1999), GoM (2001); announced 15 Aug 2019'],
        ['Holders', 'Gen **Bipin Rawat** (1 Jan 2020), Gen **Anil Chauhan** (2022), Gen **N S Raja Subramani** (31 May 2026)'],
        ['Service chiefs (Dec 2026)', 'Army **Gen Dhiraj Seth** (30 Jun 2026); Navy **Adm Krishna Swaminathan** (2026); IAF **ACM Ashutosh Dixit** (31 Oct 2026)'],
      ] },
      { t: 'widget', name: 'ranks' },
      { t: 'table', title: 'Commands', head: ['Service', 'Commands (HQ)'], wide: true, rows: [
        ['Army (7)', 'Northern **Udhampur**, Western **Chandimandir**, South Western **Jaipur**, Southern **Pune**, Central **Lucknow**, Eastern **Kolkata**, ARTRAC **Shimla**'],
        ['Air Force (7)', 'Western New Delhi, South Western Gandhinagar, Central Prayagraj, Eastern Shillong, Southern Thiruvananthapuram, Training Bengaluru, Maintenance Nagpur'],
        ['Navy (3)', 'Western Mumbai, Eastern Visakhapatnam, Southern Kochi'],
        ['Tri-service', '**Andaman & Nicobar Command** (Port Blair, 2001, only theatre command), **Strategic Forces Command** (2003)'],
      ] },
      { t: 'table', title: 'Corps to know', head: ['Corps', 'Name', 'HQ', 'Faces'], rows: [
        ['3', 'Spear', '**Dimapur**', 'Nagaland, Manipur'],
        ['4', 'Gajraj', '**Tezpur**', 'Arunachal (west), Assam'],
        ['14', 'Fire and Fury', '**Leh**', 'Ladakh'],
        ['15', 'Chinar', '**Srinagar**', 'Kashmir LoC'],
        ['16', 'White Knight', 'Nagrota', 'Jammu'],
        ['**33**', 'Trishakti', '**Sukna**', 'Sikkim, Siliguri corridor'],
        ['17', 'Brahmastra', 'Panagarh', 'Mountain strike'],
      ] },
      { t: 'table', title: 'Tri-service and joint bodies', head: ['Body', 'Year', 'Role'], rows: [
        ['HQ Integrated Defence Staff', '2001', 'Joint planning; under CDS'],
        ['Defence Intelligence Agency', '2002', 'Military intelligence'],
        ['Defence Cyber Agency', '2019', 'Cyber operations'],
        ['Defence Space Agency', '2019', 'Space'],
        ['Armed Forces Special Operations Division', '2019', 'Special forces'],
        ['Defence Acquisition Council', '2001', 'Chaired by Raksha Mantri; AoN approvals'],
      ] },
      { t: 'table', title: 'Other forces', head: ['Force', 'Ministry', 'Role'], wide: true, rows: [
        ['BSF (1965)', 'MHA', 'Pakistan and Bangladesh borders'],
        ['ITBP (1962)', 'MHA', 'China border'],
        ['SSB (1963)', 'MHA', 'Nepal and Bhutan borders'],
        ['**Assam Rifles (1835)**', '**Dual control**: MHA administers, Army commands operations', 'Myanmar border; oldest paramilitary'],
        ['CRPF (1939)', 'MHA', 'Internal security; largest CAPF'],
        ['CISF (1969)', 'MHA', 'Industry, airports, metros'],
        ['NSG (1984)', 'MHA', 'Counter-terrorism'],
        ['Coast Guard (1978)', '**MoD**', 'Maritime law enforcement'],
        ['Territorial Army, NCC, BRO', '**MoD**', 'Reserve force / cadets / border roads'],
      ] },
      { t: 'facts', title: 'Reforms', rows: [
        ['Theatre commands', 'Reported plan: Northern (Lucknow, China), Western (Jaipur, Pakistan), Maritime (Thiruvananthapuram); still awaiting approval, Dec 2026'],
        ['ISO Act 2023', 'Inter-Services Organisations (Command, Control and Discipline) Act: joint commanders can discipline personnel of all services (rules 2025)'],
        ['**Agnipath** (14 Jun 2022)', '4-year tenure; up to **25%** retained; **Seva Nidhi** ~₹11.7 lakh; no pension; CAPF reservations'],
        ['2025', 'Declared the MoD\'s **"Year of Reforms"**'],
      ] },
      { t: 'table', title: 'Gallantry awards', head: ['Wartime', 'Peacetime'], rows: [
        ['**Param Vir Chakra**', '**Ashoka Chakra**'],
        ['Maha Vir Chakra', 'Kirti Chakra'],
        ['Vir Chakra', 'Shaurya Chakra'],
      ] },
      { t: 'table', title: 'Named operations', head: ['Operation', 'What'], wide: true, rows: [
        ['**Sindoor** (7–10 May 2025)', 'Strikes on 9 terror sites in Pakistan/PoK after **Pahalgam (22 Apr 2025)**, then air bases; ceasefire understanding 10 May'],
        ['Mahadev (Jul 2025)', 'Pahalgam attackers killed'],
        ['Sindhu (Jun 2025) / Ajay (2023) / Kaveri (2023) / Ganga (2022)', 'Evacuations: Iran–Israel / Israel / Sudan / Ukraine'],
        ['Brahma (Mar 2025) / Sagar Bandhu (Nov 2025) / Dost (2023)', 'Relief: Myanmar quake / Sri Lanka cyclone Ditwah / Turkey–Syria quake'],
        ['**Sadbhavana**', 'Army civic action in J&K, Ladakh, North-East'],
        ['Sankalp (2019)', 'Navy escorts in the Gulf of Oman'],
        ['Meghdoot (1984) / Vijay (1999) / Cactus (1988) / Pawan (1987)', 'Siachen / Kargil / Maldives coup / IPKF Sri Lanka'],
      ] },
      { t: 'pyq', ids: ['2024-A-077', '2024-A-069', '2026-A-073', '2024-A-078'] },
    ],
  },

  /* ================================================================== */
  {
    id: 'exercises', short: 'Exercises', title: 'Military exercises',
    blocks: [
      { t: 'widget', name: 'exercises', wide: true },
      { t: 'mnemonic', text: '**Mitra** (friend) Shakti → Sri Lanka · **Sampriti** (affection) → Bangladesh · **Surya** Kiran → Nepal (Surya = sun, and Nepal\'s flag carries a sun) · **Yudh** Abhyas → USA · **Shakti** → France · **Dharma** Guardian → Japan · **Ajeya** Warrior → UK.' },
      { t: 'pyq', ids: ['2024-A-082'] },
    ],
  },

  /* ================================================================== */
  {
    id: 'indigenisation', short: 'Make in India', title: 'Atmanirbharta: money, policy, DRDO and industry',
    blocks: [
      { t: 'widget', name: 'numbers', wide: true },
      { t: 'table', title: 'Acquisition', head: ['Instrument', 'What to know'], wide: true, rows: [
        ['**DAP 2020**', 'Preference order: **Buy (Indian-IDDM)** (≥50% indigenous content) → Buy (Indian) → Buy & Make (Indian) → Buy & Make → Buy (Global–Manufacture in India) → Buy (Global). Leasing allowed. **Make-I** (govt funds 70%), **Make-II** (industry funded), Make-III'],
        ['**Draft DAP 2026**', 'Feb 2026: categories 5 → 4; focus on **design ownership, IP and source code**; long-term bulk orders; fast track for low-cost buys'],
        ['DAC', 'Raksha Mantri chairs; **Acceptance of Necessity (AoN)**. Recent: ₹1.10 lakh cr (Sep 2026), **₹2.12 lakh cr (Oct 2026)**'],
        ['Strategic Partnership model (2017)', 'Indian private firm + foreign OEM for fighters, helicopters, submarines, armoured vehicles (P-75(I))'],
        ['**Positive Indigenisation Lists**', '5 lists for services (**509** items) + 5 for DPSUs (**5,012** items)'],
      ] },
      { t: 'table', title: 'Schemes and enablers', head: ['Scheme', 'Year', 'What'], rows: [
        ['**iDEX**', '2018', 'Innovation challenges for start-ups and MSMEs'],
        ['**ADITI**', '2024', 'Deep-tech grants up to ₹25 crore'],
        ['Technology Development Fund', '2016', 'DRDO funds industry R&D'],
        ['SRIJAN', '2020', 'Portal of imports for Indian firms to make'],
        ['DTIS', '2020', 'Defence Testing Infrastructure Scheme'],
        ['Defence corridors', '2018', '**UP** (Agra, Aligarh, Chitrakoot, Jhansi, Kanpur, Lucknow), **TN** (Chennai, Coimbatore, Hosur, Salem, Tiruchirappalli)'],
        ['FDI', '2020', '**74% automatic**; up to 100% with approval'],
      ] },
      { t: 'table', title: 'DRDO labs UPSC likes', head: ['Lab', 'City', 'Works on'], wide: true, rows: [
        ['DRDL / ASL / RCI', 'Hyderabad', 'Missiles / long-range Agni / avionics and seekers'],
        ['ARDE / HEMRL', 'Pune', 'Armaments (Pinaka, ATAGS) / explosives and propellants'],
        ['CVRDE', 'Avadi', 'Tanks (Arjun, Zorawar)'],
        ['ADA / ADE / GTRE / CABS / LRDE / CAIR', 'Bengaluru', 'Tejas, AMCA / UAVs / Kaveri engine / AEW&C / radars / AI and robotics'],
        ['NSTL', 'Visakhapatnam', 'Torpedoes, underwater weapons'],
        ['NPOL', 'Kochi', 'Sonars'],
        ['NMRL', 'Ambernath', 'Naval materials, **fuel-cell AIP**'],
        ['TBRL', 'Chandigarh', 'Terminal ballistics, explosives testing'],
        ['DRDE', 'Gwalior', 'Chemical and biological defence'],
        ['DIHAR', 'Leh', 'High-altitude agriculture and food'],
        ['DIPAS / INMAS', 'Delhi', 'High-altitude physiology / nuclear medicine'],
        ['DMRL / CHESS', 'Hyderabad', 'Metallurgy / lasers and directed energy'],
        ['ITR', 'Chandipur', 'Missile test range'],
      ] },
      { t: 'table', title: 'Defence PSUs', head: ['Company', 'Base', 'Makes'], wide: true, rows: [
        ['**HAL** (Maharatna 2024)', 'Bengaluru', 'Aircraft, helicopters, engines'],
        ['BEL (Navratna)', 'Bengaluru', 'Radars, electronics, Akash'],
        ['BDL', 'Hyderabad', 'Missiles, torpedoes'],
        ['BEML', 'Bengaluru', 'Vehicles, rail, mining'],
        ['MDL, GRSE, GSL, HSL', 'Mumbai, Kolkata, Goa, Visakhapatnam', 'Ships and submarines'],
        ['MIDHANI', 'Hyderabad', 'Special alloys'],
        ['**7 ex-OFB DPSUs** (1 Oct 2021)', 'Pune, Chennai, Kanpur, Nagpur, Dehradun', 'Munitions India, AVNL, AWEIL, Yantra India, India Optel, Gliders India, Troop Comforts'],
      ] },
      { t: 'facts', title: 'Private milestones', rows: [
        ['C-295', 'Tata–Airbus, Vadodara (2024)'],
        ['K9 Vajra', 'L&T, Hazira'],
        ['AK-203', 'Korwa, Amethi'],
        ['ATAGS', 'Bharat Forge, Tata'],
        ['BrahMos', 'Lucknow unit (May 2025)'],
        ['HAMMER', 'BEL–Safran JV (2025–26)'],
      ] },
    ],
  },

  /* ================================================================== */
  {
    id: 'partners', short: 'Partnerships', title: 'Defence partnerships and agreements',
    blocks: [
      { t: 'table', title: 'India–US foundational agreements', head: ['Agreement', 'Year', 'What'], rows: [
        ['**GSOMIA**', '2002', 'Protecting shared military information'],
        ['**LEMOA**', '2016', 'Logistics: fuel, repair, supplies at each other\'s bases'],
        ['**COMCASA**', '2018', 'Encrypted communications equipment'],
        ['**BECA**', '2020', 'Geospatial intelligence sharing'],
        ['SOSA + liaison officers MoU', 'Aug 2024', 'Security of supply'],
        ['10-year defence framework', '31 Oct 2025', 'Signed at Kuala Lumpur'],
      ], note: 'Also: Major Defence Partner (2016), STA-1 (2018), iCET (2023) → **TRUST** (2025), INDUS-X (2023).' },
      { t: 'table', title: 'Logistics agreements', head: ['Partner', 'Year'], rows: [
        ['USA (LEMOA)', '2016'],
        ['France', '2018'],
        ['Singapore (navy)', '2017–18'],
        ['South Korea (navy)', '2019'],
        ['Australia (MLSA)', '2020'],
        ['Japan (RPSS)', '2020'],
        ['**Russia (RELOS)**', 'Signed Feb 2025; ratified by Russia **Dec 2025**'],
      ] },
      { t: 'facts', title: '2+2 dialogues', rows: [
        ['With', '**USA** (2018), **Japan** (2019), **Australia** (2021), **Russia** (2021)'],
      ] },
      { t: 'table', title: 'Who supplies what', head: ['Partner', 'Key systems'], wide: true, rows: [
        ['Russia (~40% of imports 2021–25, down from ~70%)', 'S-400, Su-30MKI, T-90, AK-203, Talwar frigates, BrahMos JV, Akula lease'],
        ['France (~29%)', 'Rafale, Rafale-M, Scorpène, HAMMER, SCALP, Meteor, Safran engines'],
        ['Israel (~15%)', 'Barak-8/MRSAM, Heron, Harop, Phalcon, Spike, SPICE'],
        ['USA', 'C-17, C-130J, P-8I, Apache, Chinook, MH-60R, MQ-9B, GE engines, M777; Javelin and Excalibur cleared Nov 2025'],
        ['Germany', 'TKMS for P-75(I)'],
        ['South Korea', 'K9 Vajra design'],
      ], note: 'Shares from SIPRI. India stays among the world\'s largest arms importers.' },
      { t: 'facts', title: 'Exports', rows: [
        ['Record', '**₹38,424 crore in 2025-26**, to 80+ countries'],
        ['BrahMos', 'Philippines (2022), Vietnam, Indonesia (2026)'],
        ['Armenia', 'Pinaka, ATAGS, Akash, Swathi radar'],
        ['Top buyers', 'USA, France, Armenia'],
      ] },
    ],
  },

  /* ================================================================== */
  {
    id: 'arms', short: 'Arms control', title: 'Arms control and export-control regimes',
    blocks: [
      { t: 'widget', name: 'regimes', wide: true },
      { t: 'facts', title: '2025–26: arms control unravels', rows: [
        ['New START', '**Expired 5 Feb 2026**: first time since 1972 with no US–Russia limit (had capped 1,550 deployed warheads, 700 launchers)'],
        ['Earlier', 'INF ended 2019; Open Skies collapsed 2020–21'],
        ['Tests and new weapons', 'US talk of resuming nuclear tests (Oct 2025), Golden Dome; Russia\'s Burevestnik and Poseidon (Oct 2025), Oreshnik used in Ukraine (Nov 2024)'],
        ['Landmines', 'Poland, Baltic states, Finland began leaving the Ottawa treaty (2025); Lithuania left the cluster munitions convention'],
        ['NPT', '11th Review Conference, New York (2026)'],
      ] },
      { t: 'pyq', ids: ['2015-A-088', '2018-A-007', '2008-archive-129', '2018-A-033', '2020-A-055', '2022-A-066', '2011-A-049', '2016-A-020', '2017-A-028', '2011-A-019', '2020-A-010'] },
    ],
  },

  /* ================================================================== */
  {
    id: 'current', short: 'Current affairs', title: 'Current affairs, 2024 to December 2026',
    blocks: [
      { t: 'widget', name: 'timeline', wide: true },
      { t: 'facts', title: 'Around the world', wide: true, rows: [
        ['Israel–Iran (Jun 2025)', '"12-day war"; US B-2s dropped GBU-57 bunker-busters on Fordow (Operation Midnight Hammer)'],
        ['Ukraine', 'Drones cause most losses; Operation Spiderweb (1 Jun 2025) hit Russian bombers'],
        ['China', 'Third carrier **Fujian** with electromagnetic catapults (Nov 2025); sixth-generation prototypes (Dec 2024)'],
        ['Pakistan', 'Asim Munir Field Marshal (May 2025), then Chief of Defence Forces via 27th Amendment (Nov 2025); Army Rocket Force Command (Aug 2025)'],
        ['USA', 'F-47 sixth-generation fighter (Mar 2025); Golden Dome'],
      ] },
    ],
  },

  /* ================================================================== */
  {
    id: 'pyqs', short: 'All PYQs', title: 'Every defence and security PYQ, 1997–2026',
    blocks: [
      { t: 'widget', name: 'pyqlist', wide: true },
    ],
  },
]

// Each chapter opens with its lead, then the "Basics first" card, then the reference tables.
export const SECTIONS = CHAPTERS.map((s) => {
  const items = BASICS[s.id]
  if (!items) return s
  const at = s.blocks[0]?.t === 'lead' ? 1 : 0
  return { ...s, blocks: [...s.blocks.slice(0, at), { t: 'basics', items }, ...s.blocks.slice(at)] }
})
