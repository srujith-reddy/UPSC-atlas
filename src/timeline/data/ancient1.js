// Ancient India I: sources, prehistory, Harappan, Vedic, Mahajanapadas & Magadha, Jainism, Buddhism, Persian & Greek contact.

const SUBCONTINENT = [[61, 25], [67, 37], [75, 37], [81, 30.5], [89, 28], [97, 28], [97, 21], [92, 21], [86, 20], [80, 15], [78, 8], [76, 8.5], [73, 16], [72.5, 21], [68, 23], [61, 25]]

export const ANCIENT_1 = [
  // ------------------------------------------------------------------ SOURCES (theme)
  {
    id: 'sources', name: 'Sources of ancient Indian history', short: 'Sources', era: 'ancient', lane: 'theme', start: -3000, end: 1200, color: '#94a3b8',
    ncert: ['t1c2', 't1c4'],
    summary: 'How we know: archaeology, inscriptions, coins and texts, and the historians who pieced the past together.',
    map: { places: [['Pallavaram', 80.15, 12.97, 'site'], ['Sarnath', 83.02, 25.38, 'site'], ['Girnar', 70.52, 21.52, 'site'], ['Bhitari', 83.57, 25.56, 'site'], ['Aihole', 75.88, 16.02, 'site'], ['Arikamedu', 79.82, 11.9, 'port'], ['Brahmagiri', 76.83, 14.81, 'site']] },
    dims: {
      sources: {
        'Archaeological': ['Epigraphy: study of inscriptions. Palaeography: study of old writing. Numismatics: study of coins.', 'Earliest inscriptions: Harappan seals (undeciphered). Earliest deciphered: Ashoka’s edicts in Prakrit, Brahmi script (Kharosthi in the NW, Greek and Aramaic at Kandahar).', 'First Sanskrit inscription: Junagadh (Girnar) rock inscription of Rudradaman I, 150 CE.', 'Coins: punch-marked coins (silver, some copper) are the earliest, c. 6th–5th c. BCE. Indo-Greeks issued the first coins clearly attributable to kings; Kushanas the first large gold issue; Guptas the most gold coins.', 'Monuments and excavated sites: Arikamedu (Roman trade), Brahmagiri (megaliths; Mortimer Wheeler), Taxila, Sanchi, Bharhut.'],
        'Literary: religious': ['Vedas, Brahmanas, Aranyakas, Upanishads; Vedangas; Puranas (18 major; Vayu, Matsya, Vishnu, Bhagavata); epics (Ramayana, Mahabharata).', 'Buddhist: Tripitaka (Pali), Jatakas (previous births of Buddha), Ceylonese chronicles Dipavamsa and Mahavamsa, Divyavadana, Ashokavadana.', 'Jain: Agamas (12 Angas), Kalpasutra (Bhadrabahu), Parishishtaparvan (Hemachandra), Bhagavati Sutra (list of 16 Mahajanapadas).'],
        'Literary: secular': ['Arthashastra (Kautilya), Mudrarakshasa (Vishakhadatta), Harshacharita (Banabhatta), Rajatarangini (Kalhana, 1148: the first true history), Ashtadhyayi (Panini), Mahabhashya (Patanjali), Sangam texts.'],
        'Foreign accounts': ['Greek: Herodotus, Megasthenes (Indica), Periplus of the Erythraean Sea (1st c. CE, anonymous), Ptolemy’s Geography, Pliny’s Natural History.', 'Chinese: Fa-Hien (Chandragupta II), Xuanzang (Harsha; Si-yu-ki), I-tsing (Nalanda, 7th c.).', 'Arab: Al-Biruni (Kitab-ul-Hind), Sulaiman (9th c., on Palas and Rashtrakutas), Al-Masudi.'],
      },
      literature: {
        'Colonial-era scholars': ['Sir William Jones founded the Asiatic Society of Bengal (1784) with Warren Hastings’ support; translated Kalidasa’s Abhijnanashakuntalam (1789).', 'Charles Wilkins translated the Bhagavad Gita into English (1785).', 'Max Müller edited the Rig Veda and the “Sacred Books of the East”; translated the Hitopadesha into German.', 'James Prinsep deciphered Brahmi and Ashoka’s edicts (1837), reading “Devanampiya Piyadasi”.', 'Alexander Cunningham: first Director General of the ASI (1861), “father of Indian archaeology”.', 'Robert Bruce Foote found the first Palaeolithic tool in India: a handaxe at Pallavaram near Chennai (1863); “father of Indian prehistory”.', 'John Marshall, ASI Director General, announced the Indus civilisation in 1924. Mortimer Wheeler excavated Arikamedu and Brahmagiri.', 'F. O. Oertel unearthed the Ashokan lion capital at Sarnath (1905).'],
        'Nationalist and later historians': ['R. L. Mitra (Indo-Aryans), R. G. Bhandarkar (Deccan, Satavahanas, Vaishnavism; also a social reformer), V. K. Rajwade, P. V. Kane (History of Dharmashastra), H. C. Raychaudhuri (from the Mahabharata to the Guptas), R. C. Majumdar, K. A. Nilakanta Sastri (South India).', 'D. D. Kosambi brought a Marxist, materialist approach (“An Introduction to the Study of Indian History”).'],
      },
      exam: { 'Remember': ['Pallavaram handaxe, Robert Bruce Foote, 1863.', 'Prinsep 1837, Brahmi.', 'Rudradaman’s Junagadh inscription: first long Sanskrit inscription; mentions repair of Sudarshana lake built under Chandragupta Maurya by Pushyagupta.', 'Rajatarangini (Kalhana) is in Sanskrit verse; written in the reign of Jayasimha of Kashmir.'] },
      terms: { Epigraphy: 'Study of inscriptions', Numismatics: 'Study of coins', Palaeography: 'Study of ancient scripts and writing', Prashasti: 'Inscription in praise of a king (e.g. Allahabad pillar)', Itihasa: 'Literally “thus it was”: the epics as history' },
    },
  },

  // ------------------------------------------------------------------ STONE AGES
  {
    id: 'stone', name: 'Stone Age and Chalcolithic cultures', short: 'Stone Age', era: 'ancient', lane: 'culture', start: -10000, end: -1000, color: '#a16207',
    founder: 'Hunter-gatherers to first farmers', capital: '—', ncert: ['t1c1'],
    summary: 'From the Lower Palaeolithic handaxes (half a million years ago and more) through microliths and the first farmers at Mehrgarh, to the copper-using village cultures that coexisted with and followed the Harappans.',
    map: { extent: SUBCONTINENT, places: [['Bhimbetka', 77.61, 22.94, 'site'], ['Sohan valley', 72.9, 33.3, 'site'], ['Attirampakkam', 79.88, 13.23, 'site'], ['Hunsgi', 76.53, 16.48, 'site'], ['Mehrgarh', 67.62, 29.38, 'site'], ['Burzahom', 74.87, 34.17, 'site'], ['Chirand', 84.83, 25.7, 'site'], ['Bagor', 74.38, 25.36, 'site'], ['Adamgarh', 77.72, 22.75, 'site'], ['Inamgaon', 74.53, 18.6, 'site'], ['Navdatoli', 75.56, 22.17, 'site'], ['Ahar', 73.73, 24.59, 'site'], ['Brahmagiri', 76.83, 14.81, 'site'], ['Adichanallur', 77.87, 8.63, 'site']] },
    dims: {
      political: { 'Overview': ['No states: bands of hunter-gatherers, later village communities led by chiefs.', 'Phases: Palaeolithic (to c. 10,000 BCE), Mesolithic (c. 10,000–6000 BCE), Neolithic (from c. 7000 BCE at Mehrgarh; c. 6000–1000 BCE generally), Chalcolithic (c. 2000–700 BCE), Iron Age with Megaliths (from c. 1000 BCE).'] },
      exam: { 'Quick recall': ['Bhimbetka (MP): rock shelters with paintings from the Upper Palaeolithic to medieval times; UNESCO World Heritage Site; discovered by V. S. Wakankar (1957).', 'Earliest evidence of domestication of animals: Adamgarh (MP) and Bagor (Rajasthan), Mesolithic.', 'Earliest evidence of agriculture in the subcontinent: Mehrgarh (Balochistan), wheat and barley.', 'Burzahom (Kashmir): pit dwellings, dogs buried with masters. Chirand (Bihar): bone tools. Koldihwa (UP): earliest rice.', 'Inamgaon (Jorwe culture): largest Chalcolithic village, burials under house floors.', 'Megaliths: burials marked by large stones, black-and-red ware, iron (Brahmagiri, Maski, Adichanallur, Junapani).'] },
    },
    parts: [
      { id: 'palaeo', name: 'Palaeolithic', start: -10000, end: -10000, title: 'Old Stone Age (to c. 10,000 BCE)',
        summary: 'Hunter-gatherers using quartzite tools; divided into Lower, Middle and Upper by tool types.',
        dims: {
          economy: { 'Livelihood': ['Hunting and gathering; no agriculture, no pottery, no houses.'] },
          art: { 'Art': ['Upper Palaeolithic rock paintings at Bhimbetka; ostrich-egg shells at Patne (Maharashtra) with engravings.'] },
          sources: { 'Tool industries and sites': ['Lower: handaxes, cleavers, choppers. Two traditions: Sohan (chopper-chopping, Punjab, Pakistan) and Madrasian (handaxe, Attirampakkam near Chennai). Also Hunsgi, Didwana, Belan valley.', 'Middle: flakes (scrapers, borers, points); Nevasa (Pravara river) and Luni valley; Bhimbetka.', 'Upper: blades and burins; coincides with the appearance of Homo sapiens. Belan, Son and Narmada valleys, Bhimbetka.', 'Hathnora (Narmada valley, MP): the only hominin fossil found in India so far (Narmada skull).'] },
          terms: { Handaxe: 'Bifacially flaked core tool, Acheulian tradition', Quartzite: 'The main stone used for Palaeolithic tools, so Palaeolithic people are called “quartzite men”' },
        } },
      { id: 'meso', name: 'Mesolithic', start: -10000, end: -6000, title: 'Middle Stone Age (c. 10,000–6000 BCE)',
        summary: 'With the end of the Ice Age the climate warms; microliths and the first domestication of animals appear.',
        dims: {
          economy: { 'Livelihood': ['Hunting, fishing and food-gathering; at a late stage, domestication of animals (Adamgarh, Bagor).'] },
          art: { 'Art': ['Rock paintings of animals and hunting scenes at Bhimbetka, Adamgarh, Pratapgarh, Mirzapur.'] },
          sources: { 'Sites': ['Bagor (Rajasthan, largest Mesolithic site), Langhnaj (Gujarat), Adamgarh (MP), Birbhanpur (West Bengal), Sarai Nahar Rai, Mahadaha, Damdama (UP, burials).'] },
          terms: { Microliths: 'Tiny stone tools (1–5 cm) hafted on wood or bone to make arrows and sickles: the hallmark of the Mesolithic' },
        } },
      { id: 'neo', name: 'Neolithic', start: -7000, end: -1000, title: 'New Stone Age (Mehrgarh c. 7000 BCE; elsewhere c. 6000–1000 BCE)',
        summary: 'Gordon Childe’s “Neolithic Revolution”: man turns from food-gatherer to food-producer. Polished stone tools, pottery, settled village life.',
        dims: {
          economy: { 'Farming and herding': ['Cultivation of wheat, barley (Mehrgarh), rice (Koldihwa, Mahagara), ragi and horse gram (South).', 'Domesticated cattle, sheep, goats; Burzahom people hunted and fished as well.', 'Handmade then wheel-made pottery; polished stone axes (celts).'] },
          society: { 'Settlements': ['Mud-brick houses at Mehrgarh; pit dwellings at Burzahom and Gufkral (Kashmir); ash mounds at Piklihal, Utnur, Sanganakallu (Karnataka) from burnt cattle pens.'] },
          sources: { 'Regional groups': ['North-west: Mehrgarh, Kili Gul Muhammad.', 'Kashmir: Burzahom, Gufkral (“cave of the potter”).', 'Vindhyas / Belan: Koldihwa, Mahagara (rice, c. 6000 BCE?).', 'Bihar: Chirand (bone tools).', 'South: Maski, Brahmagiri, Hallur, Kodekal, Sanganakallu, Paiyampalli, Utnur.', 'North-east: Daojali Hading, Sarutaru (Assam): shouldered celts, cord-impressed pottery.'] },
          exam: { 'Pointers': ['Dog buried with master: Burzahom.', 'Mehrgarh: earliest evidence of cotton too (c. 5000 BCE).'] },
        } },
      { id: 'chalco', name: 'Chalcolithic', start: -2600, end: -700, title: 'Copper–Stone Age village cultures',
        summary: 'Rural cultures using copper alongside stone, mostly outside the Harappan area and often later than it.',
        dims: {
          economy: { 'Livelihood': ['Farming of wheat, barley, rice (Ahar), cotton, millets; cattle-keeping; painted black-on-red pottery.', 'Copper smelted locally (Ahar was called Tambavati, “place of copper”).'] },
          society: { 'Life': ['First large villages in peninsular India; social inequality visible in houses and burials (Inamgaon chief’s house).', 'Burials beneath house floors in Maharashtra; mother-goddess worship; bull as a cult symbol (Malwa, Inamgaon).'] },
          sources: { 'Cultures': ['Ahar–Banas (Rajasthan): Ahar, Gilund, Balathal.', 'Kayatha (MP), Malwa culture (Navdatoli, Eran, Nagda): finest Chalcolithic ceramics.', 'Savalda and Jorwe (Maharashtra): Daimabad, Inamgaon, Nevasa, Chandoli. Daimabad: bronze chariot hoard.', 'Rangpur and Prabhas (Gujarat), late Harappan affinity.', 'Ochre Coloured Pottery (OCP) and Copper Hoard culture in the Ganga–Yamuna doab.'] },
          terms: { 'Black-and-red ware': 'Pottery fired so that the inside and rim are black and the outside red' },
        } },
      { id: 'iron', name: 'Iron Age & Megaliths', start: -1200, end: -300, title: 'Iron Age and Megalithic burials',
        summary: 'Iron arrives in the north with the Painted Grey Ware culture and in the south with megalithic burials.',
        dims: {
          economy: { 'Iron': ['Painted Grey Ware (PGW, c. 1000–600 BCE) in the Ganga plains is associated with the Later Vedic people and iron.', 'Northern Black Polished Ware (NBPW, c. 700–100 BCE): deluxe pottery of the age of the Mahajanapadas and the second urbanisation.', 'Iron called syama ayas (“dark metal”) in the Later Vedic texts; Hallur (Karnataka) has early iron.'] },
          society: { 'Megalithic burials': ['Graves marked by large stones: cists, dolmens, cairn circles, menhirs, urn burials, topikal (hat-stones) and kudaikal (umbrella stones) in Kerala.', 'Grave goods: iron tools and weapons, black-and-red ware, horse equipment.', 'Sites: Brahmagiri, Maski, Hallur (Karnataka), Adichanallur (TN, urns), Junapani (Vidarbha), Nagarjunakonda, Burzahom (late phase).'] },
          terms: { Megalith: 'Literally “big stone”: a burial marked by large stones' },
        } },
    ],
  },

  // ------------------------------------------------------------------ HARAPPAN
  {
    id: 'harappan', name: 'Harappan (Indus–Saraswati) Civilisation', short: 'Harappan', era: 'ancient', lane: 'north', start: -2600, end: -1900, color: '#d97706',
    capital: 'Harappa, Mohenjodaro (no single capital known)', founder: 'Unknown: a Bronze Age urban culture', ncert: ['t1c1'],
    summary: 'The first urbanisation of the subcontinent: planned cities, a standard system of weights, seals and long-distance trade, with mature phase c. 2600–1900 BCE. Discovered at Harappa by Daya Ram Sahni (1921) and Mohenjodaro by R. D. Banerji (1922).',
    map: { rivers: ['Indus', 'Ravi', 'Sutlej', 'Ghaggar'],
      extent: [[61.5, 25.3], [64, 28.8], [69.5, 34], [74.5, 34.5], [77.7, 31.0], [78.4, 29.0], [77.0, 27.4], [74.5, 25.5], [73.5, 22.5], [74.9, 20.0], [72.5, 20.5], [70.0, 21.0], [68.5, 23.0], [65.0, 25.0], [61.5, 25.3]],
      places: [['Harappa', 72.86, 30.63, 'capital'], ['Mohenjodaro', 68.14, 27.33, 'capital'], ['Lothal', 72.25, 22.52, 'port'], ['Dholavira', 70.21, 23.89, 'site'], ['Kalibangan', 74.13, 29.47, 'site'], ['Rakhigarhi', 76.11, 29.29, 'site'], ['Banawali', 75.2, 29.6, 'site'], ['Chanhudaro', 68.32, 26.17, 'site'], ['Sutkagendor', 61.98, 25.5, 'port'], ['Ropar', 76.52, 30.97, 'site'], ['Alamgirpur', 77.48, 29.0, 'site'], ['Daimabad', 74.7, 19.52, 'site'], ['Shortughai', 69.5, 37.35, 'site'], ['Surkotada', 70.84, 23.62, 'site'], ['Kot Diji', 68.71, 27.34, 'site'], ['Rangpur', 71.92, 22.4, 'site'], ['Manda', 74.8, 32.93, 'site']],
    },
    dims: {
      political: {
        'Phases': ['Early Harappan (c. 3300–2600 BCE): Kot Diji, Amri, Kalibangan I; settled villages, rudimentary planning.', 'Mature Harappan (c. 2600–1900 BCE): full urban features, burnt bricks, seals, script.', 'Late Harappan (c. 1900–1300 BCE): gradual decline of urban traits; local cultures (Cemetery H, Jhukar, Rangpur).'],
        'Extent': ['Largest of the Bronze Age civilisations: about 1.3 million sq km, larger than Egypt and Mesopotamia combined.', 'Northernmost: Manda (Jammu, Chenab) and Shortughai (Afghanistan, a trading outpost). Southernmost: Daimabad (Maharashtra, Pravara). Westernmost: Sutkagendor (Makran coast). Easternmost: Alamgirpur (UP, Hindon).'],
        'Government': ['No temple, palace or royal tombs identified; some scholars infer a merchant or priestly class ruling through a central authority because of uniform bricks (1:2:4), weights and planning.'],
      },
      admin: { 'Civic organisation': ['Remarkable uniformity: standard brick ratio 1:2:4, weights in a binary-then-decimal system (1, 2, 4, 8, 16, 32... then 160, 320...), uniform town layout.', 'Covered drains, soak pits, house drains connecting to street drains: the most elaborate drainage of the ancient world, implying a municipal authority.'] },
      economy: {
        'Agriculture': ['Wheat and barley main crops; also rice (Lothal, Rangpur: husks), peas, sesame, mustard, millets (Gujarat), dates; earliest cotton cultivators (the Greeks later called cotton “sindon”).', 'Ploughed field at Kalibangan (criss-cross furrows); terracotta plough models at Banawali and Cholistan. No evidence of large canals; storage of grain in granaries.'],
        'Crafts and industry': ['Bead-making at Chanhudaro and Lothal (carnelian, steatite, faience); shell-working at Balakot and Nageshwar.', 'Bronze (copper + tin) casting; the lost-wax technique (Dancing Girl). Copper from Khetri (Rajasthan).', 'Pottery: red ware with black paint; spinning and weaving of cotton.'],
        'Trade': ['Internal trade by bullock carts and boats; external trade with Mesopotamia, which called the region Meluhha. Dilmun (Bahrain) and Magan (Oman/Makran) were intermediate stations.', 'Lothal dockyard (debated) and a bead factory; Persian Gulf seals found at Lothal.', 'Imports: tin (Afghanistan), lapis lazuli (Badakhshan, via Shortughai), turquoise (Iran), jade (Central Asia), copper (Khetri, Oman). Exports: carnelian beads, cotton, timber, ivory.', 'Barter; no coins.'],
      },
      society: {
        'Town planning': ['Grid plan: streets crossing at right angles, dividing the city into blocks.', 'City divided into a raised citadel (west) and a lower town (east) at Harappa, Mohenjodaro, Kalibangan. Dholavira has three parts (citadel, middle town, lower town). Chanhudaro has no citadel.', 'Houses of burnt brick (sun-dried at Kalibangan), with courtyards; doors opened onto side lanes, not main streets; no windows facing the street.'],
        'People': ['Mixed population: Proto-Australoid, Mediterranean, Alpine, Mongoloid skeletal types (Mohenjodaro).', 'Burials: extended burials north-south; pot burials; couple burials at Lothal; fractional burials. Rakhigarhi has the largest cemetery and ancient DNA study.', 'Ornaments of gold, silver, faience; cosmetics; dice, toy carts, whistles.'],
      },
      religion: {
        'Beliefs': ['Mother goddess figurines (fertility cult) in terracotta.', 'Pashupati seal (Mohenjodaro): a three-faced (horned) figure in yogic posture surrounded by elephant, tiger, rhino and buffalo, with two deer below; seen as proto-Shiva.', 'Worship of trees (pipal), animals (humped bull, unicorn), phallic (linga) and yoni stones.', 'Fire altars at Kalibangan and Lothal; the Great Bath at Mohenjodaro likely for ritual bathing.', 'Swastika and cross symbols on seals. Amulets: belief in ghosts and evil forces.'],
      },
      art: {
        'Buildings': ['Great Bath (Mohenjodaro): 11.88 × 7.01 × 2.43 m, made watertight with bitumen and gypsum mortar.', 'Granaries: Harappa (six in two rows), Mohenjodaro (largest building). Assembly hall at Mohenjodaro.', 'Dholavira: water reservoirs and cisterns, a stadium, a signboard of ten large Harappan signs; UNESCO WHS (2021).'],
        'Sculpture and crafts': ['Dancing Girl (bronze, lost-wax, Mohenjodaro).', 'Bearded Priest-King (steatite, Mohenjodaro), with trefoil-patterned shawl.', 'Red sandstone male torso (Harappa).', 'Seals: mostly square, of steatite; the unicorn is the most common motif; used in trade and as amulets. Pashupati seal.', 'Terracotta toys, mother-goddess figures, carts.'],
      },
      literature: { 'Script': ['Pictographic, 375–400 signs; boustrophedon style (right-to-left then left-to-right); still undeciphered.', 'Mainly on seals, sealings, copper tablets; the longest inscription has about 26 signs.'] },
      sources: { 'Discovery': ['Charles Masson first noted the Harappa mounds (1826); Cunningham visited in 1853 and 1873.', 'Daya Ram Sahni excavated Harappa (1921); R. D. Banerji Mohenjodaro (1922); John Marshall announced the discovery (1924).', 'Post-1947: Lothal (S. R. Rao), Kalibangan (A. Ghosh, B. B. Lal and B. K. Thapar), Dholavira (J. P. Joshi, R. S. Bisht), Rakhigarhi (largest Indian site).'] },
      terms: { Meluhha: 'Mesopotamian name for the Indus region', Citadel: 'The raised, fortified western part of a Harappan town', Faience: 'Glazed ceramic made of ground sand, used for beads and bangles', Steatite: 'Soapstone, used for most seals', Boustrophedon: 'Writing that alternates direction each line, like an ox ploughing' },
      exam: {
        'Site-wise facts': ['Harappa (Ravi, Punjab, Pakistan): granaries, workmen’s quarters, R-37 cemetery, Cemetery H.', 'Mohenjodaro (“mound of the dead”, Indus, Sindh): Great Bath, granary, assembly hall, Dancing Girl, Priest-King, Pashupati seal.', 'Lothal (Bhogavo, Gujarat): dockyard, rice husk, bead factory, double burials, fire altars, Persian Gulf seal.', 'Kalibangan (“black bangles”, Ghaggar, Rajasthan): ploughed field, fire altars, no drains in houses, mud bricks, earthquake evidence.', 'Dholavira (Rann of Kutch): water management, three-part city, signboard.', 'Banawali (Haryana): terracotta plough, radial streets, barley.', 'Chanhudaro: no citadel, bead-making, footprints of dog chasing cat, lipstick.', 'Rakhigarhi (Haryana): largest site; ancient DNA.', 'Surkotada (Gujarat): horse bones (debated). Ropar: dog buried with man.', 'Alamgirpur: easternmost; Daimabad: bronze chariot.'],
        'Decline theories': ['Aryan invasion (Mortimer Wheeler: “Indra stands accused”), now rejected.', 'Floods (Marshall, Mackay), drying of the Ghaggar–Hakra (Saraswati), tectonic shifts, climate change and decline of the monsoon, deforestation, end of Mesopotamian trade.'],
      },
    },
  },

  // ------------------------------------------------------------------ VEDIC
  {
    id: 'vedic', name: 'The Vedic Age', short: 'Vedic Age', era: 'ancient', lane: 'north', start: -1500, end: -600, color: '#ca8a04',
    capital: 'Tribal kingdoms (janas); later Kuru–Panchala', founder: 'Indo-Aryan speaking pastoral tribes', ncert: ['t1c2', 't1c3'],
    summary: 'The age of the Vedas: Early (Rig) Vedic pastoral tribes of the Sapta Sindhu (c. 1500–1000 BCE), then Later Vedic agrarian kingdoms of the Ganga–Yamuna doab (c. 1000–600 BCE) with iron, varna and ritual.',
    map: {
      extent: [[69.5, 34.5], [76, 34.5], [79.5, 29.5], [83, 26.5], [85, 25], [80, 24.5], [76.5, 25], [73, 27], [70, 30], [69.5, 34.5]],
      places: [['Sapta Sindhu (Punjab)', 73.5, 31.5, 'site'], ['Kurukshetra', 76.85, 29.97, 'battle'], ['Hastinapur', 78.0, 29.16, 'capital'], ['Ahichchhatra', 79.13, 28.36, 'city'], ['Kaushambi', 81.39, 25.34, 'city'], ['Videha (Mithila)', 85.9, 26.6, 'city'], ['Battle of Ten Kings (Parushni)', 73.5, 32.3, 'battle']],
    },
    dims: {
      political: {
        'Early Vedic': ['Tribal polity: the jana (tribe) headed by the rajan, whose power was checked by tribal assemblies.', 'Battle of Ten Kings (Dasharajna) on the Parushni (Ravi): Sudas of the Bharata tribe (advised by Vasishtha) defeats a confederacy of ten tribes (backed by Vishvamitra).', 'Wars mostly over cattle (gavishti, “search for cows”).'],
        'Later Vedic': ['Tribes merged into territorial kingdoms (janapada); Kurus and Panchalas dominant in the doab; Kosala, Kashi, Videha rise later.', 'The king’s power grows through rituals: Rajasuya (consecration), Ashvamedha (horse sacrifice, territorial claim), Vajapeya (chariot race).', 'Titles like samrat, ekarat and sarvabhauma appear.'],
      },
      admin: {
        'Assemblies': ['Sabha: council of elders; Samiti: the general assembly of the people (could elect the king); Vidatha: the oldest folk assembly (also for distribution of booty); Gana: a group.', 'Women attended the sabha and vidatha in the Rig Vedic period; excluded from the sabha in the Later Vedic period.'],
        'Officials': ['Rig Vedic: purohita (priest, the most important), senani (army chief), gramani (head of the village). No regular revenue; voluntary bali (offering).', 'Later Vedic: ratnins (12 “jewels” of the king: purohita, senani, mahishi, suta, gramani, sangrahitri the treasurer, bhagadugha the tax collector, akshavapa, etc.). Bali becomes a compulsory tax; the vaishyas pay tribute.'],
      },
      economy: {
        'Early Vedic': ['Pastoral; cattle as the measure of wealth (gopati, “lord of cattle” for king; gaveshana, “search for cows”, for war; goghna, “guest who is fed on cattle”).', 'Agriculture known but secondary; barley (yava) the main crop.', 'Barter; nishka was a gold ornament used as a unit of value. No towns.'],
        'Later Vedic': ['Agriculture becomes primary: iron axes help clear forests of the Ganga plains (Shatapatha Brahmana: Videgha Mathava carries fire east). Rice (vrihi), wheat (godhuma), pulses, sesame; ploughs pulled by 6, 8, 12 or even 24 oxen.', 'Specialised crafts; guilds (shreni) appear; the first coin-like units: nishka, satamana, krishnala.', 'PGW sites: Hastinapur, Ahichchhatra, Atranjikhera.'],
      },
      society: {
        'Early Vedic': ['Kinship-based: kula (family) → grama → vish → jana. Patriarchal, but women relatively respected; women seers (Lopamudra, Ghosha, Apala, Vishvavara).', 'No child marriage; widow remarriage (niyoga) and late marriage allowed. Varna based on occupation, still fluid; the term varna originally meant colour, distinguishing Aryans and Dasas.', 'Purusha Sukta (10th mandala, a later addition) first mentions the four varnas.'],
        'Later Vedic': ['Varna becomes rigid and hereditary; Brahmanas and Kshatriyas dominant, Shudras serve the three upper varnas.', 'Gotra (lineage) exogamy established.', 'Ashramas: Brahmacharya, Grihastha, Vanaprastha (Sanyasa added later; first named in the Jabala Upanishad).', 'Women’s status declines: barred from the sabha; Aitareya Brahmana calls a daughter a source of misery. Yet women philosophers Gargi and Maitreyi debated in Janaka’s court.', 'Eight forms of marriage later codified (Brahma, Daiva, Arsha, Prajapatya, Gandharva, Asura, Rakshasa, Paishacha).'],
      },
      religion: {
        'Early Vedic': ['Worship of natural forces personified. Indra (Purandara, “breaker of forts”; 250 hymns) is the most important; then Agni (intermediary between gods and men; 200 hymns), Varuna (upholder of cosmic order, rita), Soma (god of plants), Surya, Savitri (Gayatri mantra), Pushan, Ushas and Aditi (goddesses).', 'Sacrifices and prayers for material gain (cattle, sons); no temples, no idol worship.'],
        'Later Vedic': ['Indra and Agni decline; Prajapati (creator) rises to the top; Rudra (Pashupati) and Vishnu (protector) gain importance. Pushan becomes god of the Shudras.', 'Elaborate rituals controlled by priests; Upanishads react against ritualism and speak of atman and brahman, karma and moksha.', 'Six schools of philosophy took shape later: Samkhya (Kapila), Yoga (Patanjali), Nyaya (Gautama), Vaisheshika (Kanada), Mimamsa (Jaimini), Vedanta (Badarayana).'],
      },
      literature: {
        'The Vedas': ['Rig Veda: 1,028 hymns (suktas) in 10 mandalas; mandalas 2–7 are the oldest (family books); the 10th has the Purusha Sukta and Nasadiya Sukta (creation hymn). The Gayatri mantra (to Savitri) is in the 3rd mandala.', 'Sama Veda: melodies for chanting; the origin of Indian music.', 'Yajur Veda: ritual formulae in prose and verse; Shukla (white) and Krishna (black).', 'Atharva Veda: charms and spells, folk beliefs, medicine; calls the sabha and samiti “two daughters of Prajapati”.'],
        'Later texts': ['Brahmanas (ritual explanations): Aitareya, Shatapatha (the largest).', 'Aranyakas (forest texts), Upanishads (philosophy; 108; “Satyameva Jayate” from the Mundaka Upanishad).', 'Vedangas: Shiksha (phonetics), Kalpa (ritual), Vyakarana (grammar), Nirukta (etymology), Chhandas (metre), Jyotisha (astronomy).', 'Upavedas: Ayurveda, Dhanurveda, Gandharvaveda, Shilpaveda.'],
      },
      sources: { 'Evidence': ['Boghazkoi inscription (Turkey, c. 1400 BCE) names Indra, Varuna, Mitra and the Nasatyas: a treaty between Hittites and Mitanni.', 'Rig Vedic rivers: Sindhu (most mentioned), Saraswati (Naditama, “best of rivers”), Drishadvati, Vitasta (Jhelum), Asikni (Chenab), Parushni (Ravi), Vipas (Beas), Shutudri (Sutlej). The Ganga is mentioned once, the Yamuna three times.', 'Archaeology: PGW sites for the Later Vedic phase.'] },
      terms: { Rajan: 'Tribal chief', Jana: 'Tribe (mentioned 275 times in the Rig Veda; janapada not at all)', Vish: 'The people / clan; root of vaishya', Bali: 'Voluntary offering, later a tax', Gavishti: 'Search for cows: a war', Rita: 'Cosmic order, upheld by Varuna', Ayas: 'Copper/bronze; iron later called syama ayas or krishna ayas', Niyoga: 'Levirate: a childless widow could bear a son by her husband’s brother', Gotra: 'Literally “cow-pen”: lineage named after a common ancestor' },
      exam: { 'Pointers': ['The word for king in the Rig Veda that shows cattle wealth: gopati / gopa.', 'Rigvedic Aryans knew the horse, chariot and copper; not iron. Tiger and rice are absent in the Rig Veda.', 'First reference to the four varnas: Purusha Sukta.', '“Satyameva Jayate”: Mundaka Upanishad. “Asato ma sadgamaya”: Brihadaranyaka.', 'The Later Vedic Shatapatha Brahmana tells of the eastward spread with Videgha Mathava.'] },
    },
    parts: [
      { id: 'early-vedic', name: 'Early (Rig) Vedic', start: -1500, end: -1000, title: 'Rig Vedic period (c. 1500–1000 BCE)',
        summary: 'Pastoral, tribal, relatively egalitarian society of the Sapta Sindhu.',
        map: { extent: [[69.5, 34.5], [76, 34.5], [77.5, 30.5], [74, 28], [70.5, 29.5], [69.5, 34.5]], places: [['Parushni (Ravi)', 73.5, 32.3, 'battle'], ['Saraswati (Ghaggar)', 74.8, 29.5, 'site']] } },
      { id: 'later-vedic', name: 'Later Vedic', start: -1000, end: -600, title: 'Later Vedic period (c. 1000–600 BCE)',
        summary: 'Agrarian, territorial kingdoms of the doab; iron, varna rigidity and ritual dominance; the Upanishads.',
        map: { extent: [[74, 31], [79.5, 29.8], [84, 27], [86.5, 26], [85, 24.8], [81, 24.8], [77, 26.5], [74.5, 28.5], [74, 31]], places: [['Hastinapur (Kuru)', 78.0, 29.16, 'capital'], ['Ahichchhatra (Panchala)', 79.13, 28.36, 'capital'], ['Kaushambi', 81.39, 25.34, 'city'], ['Videha (Mithila)', 85.9, 26.6, 'capital'], ['Kashi', 83.0, 25.32, 'city']] } },
    ],
  },

  // ------------------------------------------------------------------ MAHAJANAPADAS & MAGADHA
  {
    id: 'magadha', name: 'Mahajanapadas and the rise of Magadha', short: 'Mahajanapadas', era: 'ancient', lane: 'north', start: -600, end: -321, color: '#e11d48',
    capital: 'Rajagriha (Girivraja), then Pataliputra', founder: 'Bimbisara (Haryanka) built Magadha’s power', ncert: ['t1c2'],
    summary: 'The 6th century BCE saw the second urbanisation, sixteen great states (Mahajanapadas) and the triumph of Magadha under the Haryankas, Shishunagas and Nandas.',
    map: {
      extent: [[83.5, 26.6], [86.6, 26.5], [88, 25.2], [87, 23.6], [85, 23.8], [83.5, 24.6], [83.5, 26.6]],
      places: [['Rajagriha', 85.42, 25.03, 'capital'], ['Pataliputra', 85.14, 25.6, 'capital'], ['Vaishali (Vajji)', 85.13, 25.99, 'city'], ['Shravasti (Kosala)', 82.05, 27.51, 'city'], ['Ayodhya', 82.2, 26.8, 'city'], ['Kashi', 83.0, 25.32, 'city'], ['Kaushambi (Vatsa)', 81.39, 25.34, 'city'], ['Ujjain (Avanti)', 75.78, 23.18, 'city'], ['Champa (Anga)', 86.93, 25.25, 'city'], ['Taxila (Gandhara)', 72.83, 33.75, 'city'], ['Mathura (Shurasena)', 77.67, 27.49, 'city'], ['Kapilavastu', 83.05, 27.55, 'city'], ['Kushinagar (Malla)', 83.88, 26.74, 'city'], ['Pratishthana (Assaka)', 75.38, 19.48, 'city'], ['Indraprastha (Kuru)', 77.24, 28.6, 'city']],
    },
    dims: {
      political: {
        'The sixteen Mahajanapadas (Anguttara Nikaya)': ['Anga (Champa), Magadha (Rajagriha, later Pataliputra), Kashi (Varanasi), Kosala (Shravasti/Ayodhya), Vajji (Vaishali; a confederacy of 8 clans incl. Licchavis, Videhas, Jnatrikas), Malla (Kushinagar, Pava), Chedi (Shuktimati), Vatsa (Kaushambi), Kuru (Indraprastha), Panchala (Ahichchhatra, Kampilya), Matsya (Viratanagara), Shurasena (Mathura), Assaka/Ashmaka (Pratishthana/Potana: the only one south of the Vindhyas, on the Godavari), Avanti (Ujjain and Mahishmati), Gandhara (Taxila), Kamboja (Rajapura).', 'The Jain Bhagavati Sutra gives a different list.', 'Four great powers emerged: Magadha, Kosala, Vatsa, Avanti. Magadha won.'],
        'Monarchies and gana-sanghas': ['Most were monarchies; some were republics (gana or sangha) ruled by assemblies of raja-clans: Vajjis (Licchavis), Mallas, Shakyas (of Kapilavastu), Koliyas.', 'Both Mahavira (Jnatrika clan) and Buddha (Shakya clan) came from gana-sanghas.'],
      },
      admin: { 'Kingship': ['Kings collected taxes (bali, bhaga: one-sixth of produce, shulka: tolls), kept standing armies, and appointed officials (gramabhojakas, village headmen).', 'The Nandas had a huge army (Greek accounts: 20,000 cavalry, 200,000 infantry, 2,000 chariots, 3,000–6,000 elephants).'] },
      economy: { 'Second urbanisation': ['Iron ploughshares and paddy transplantation raise surplus in the middle Ganga plains.', 'Punch-marked coins (karshapana) in silver and copper; NBPW pottery; growth of towns (Rajagriha, Shravasti, Kaushambi, Champa, Ujjain, Taxila).', 'Trade guilds (shreni) led by shresthis; trade routes (Uttarapatha, Dakshinapatha).'] },
      society: { 'Society': ['Rise of the gahapati (householder-landowner) and setthi (merchant); four varnas with Kshatriya and Brahmana rivalry; untouchability appears (chandalas).', 'Ferment of ideas: 62 sects according to Buddhist texts; Ajivikas (Makkhali Gosala: fatalism), Charvaka/Lokayata (Ajita Kesakambalin: materialism), Purana Kassapa (akriyavada), Pakudha Kaccayana.'] },
      exam: { 'Why Magadha won': ['Rich iron ore near Rajgir and Gaya; fertile alluvium with high rainfall.', 'Natural forts: Rajagriha ringed by five hills; Pataliputra at the confluence of the Ganga, Son and Gandak (a water fort, jaladurga).', 'Elephants from the eastern forests used in war for the first time on a large scale.', 'Control of the Ganga trade; unorthodox, less Brahmanised society; ambitious rulers.'] },
      terms: { Mahajanapada: 'Great realm: one of the 16 large states of the 6th c. BCE', 'Gana-sangha': 'Republic ruled by an assembly of clan heads', Karshapana: 'Punch-marked silver coin', Shreni: 'Guild of merchants or artisans', Gahapati: 'Wealthy householder / landowner' },
    },
    parts: [
      { id: 'haryanka', name: 'Haryanka', start: -544, end: -413, title: 'Haryanka dynasty (c. 544–413 BCE)',
        summary: 'Bimbisara and Ajatashatru make Magadha the leading power.',
        dims: {
          political: {
            'Bimbisara (c. 544–492 BCE)': ['Contemporary and follower of the Buddha; also respected Mahavira (Jains call him Shrenika).', 'Used matrimonial alliances: married Kosaladevi (sister of Prasenajit of Kosala; dowry: Kashi village), Chellana (Licchavi princess), Khema (Madra princess, Punjab).', 'Conquered Anga (Champa). Sent his physician Jivaka to treat Pradyota of Avanti.', 'Capital: Girivraja / Rajagriha. Had a standing army.'],
            'Ajatashatru (c. 492–460 BCE)': ['Killed his father; aggressive expansion. Fought Kosala (Prasenajit; ended with marriage to Vajira and Kashi ceded) and destroyed the Vajji confederacy after a 16-year war, using war engines mahashilakantaka (catapult) and rathamusala (chariot with a mace), and his minister Vassakara sowed dissension.', 'Built a fort at Pataligrama on the Ganga; fortified Rajagriha.', 'Convened the First Buddhist Council at Rajagriha (Saptaparni cave) soon after Buddha’s death.'],
            'Udayin (c. 460–444 BCE)': ['Founded Pataliputra at the confluence of the Ganga and Son and shifted the capital there.'],
            'End': ['Weak successors; people elect Shishunaga, a minister (amatya) of the last Haryanka king Nagadasaka.'],
          },
        } },
      { id: 'shishunaga', name: 'Shishunaga', start: -413, end: -345, title: 'Shishunaga dynasty (c. 413–345 BCE)',
        summary: 'Destroyed the power of Avanti; the Second Buddhist Council.',
        dims: {
          political: { 'Rulers': ['Shishunaga: annexed Avanti, ending the 100-year rivalry; capital briefly shifted to Vaishali.', 'Kalashoka (Kakavarna): shifted the capital back to Pataliputra; convened the Second Buddhist Council at Vaishali (383 BCE) where the Sangha split into Sthaviravadins and Mahasanghikas.'] },
        } },
      { id: 'nanda', name: 'Nanda', start: -345, end: -321, title: 'Nanda dynasty (c. 345–321 BCE)',
        summary: 'The first non-Kshatriya empire; the first “empire builders” of India.',
        dims: {
          political: { 'Rulers': ['Mahapadma Nanda: called “sarvakshatrantaka” (destroyer of all Kshatriyas) and “ekarat” (sole sovereign) in the Puranas; conquered Kalinga (Hathigumpha inscription mentions a Nanda canal there).', 'Dhana Nanda: last ruler, contemporary of Alexander; enormous wealth and army frightened Alexander’s soldiers. Unpopular for heavy taxation; overthrown by Chandragupta Maurya with Kautilya’s help (c. 321 BCE).'] },
          economy: { 'Revenue': ['Famed for their wealth and efficient tax collection; measures and weights standardised.'] },
          exam: { 'Pointers': ['Nandas were of low (Shudra) origin according to the Puranas; Greek writers call the king Agrammes / Xandrames.'] },
        } },
    ],
  },

  // ------------------------------------------------------------------ JAINISM
  {
    id: 'jainism', name: 'Jainism', short: 'Jainism', era: 'ancient', lane: 'culture', start: -599, end: -300, color: '#f97316',
    founder: 'Rishabhanatha (1st Tirthankara); Vardhamana Mahavira (24th)', capital: '—', ncert: ['t1c4'],
    summary: 'One of the heterodox (nastika) traditions of the 6th c. BCE. Mahavira, the 24th Tirthankara, systematised the teachings of Parshvanatha; non-violence taken to its farthest point.',
    map: { places: [['Kundagrama (birth)', 85.2, 25.95, 'site'], ['Jrimbhikagrama (kaivalya)', 86.2, 24.2, 'site'], ['Pavapuri (nirvana)', 85.54, 25.09, 'site'], ['Pataliputra (1st council)', 85.14, 25.6, 'site'], ['Vallabhi (2nd council)', 71.88, 21.89, 'site'], ['Shravanabelagola', 76.48, 12.86, 'temple'], ['Mount Abu (Dilwara)', 72.71, 24.6, 'temple'], ['Udayagiri–Khandagiri', 85.78, 20.26, 'site'], ['Palitana', 71.82, 21.52, 'temple']] },
    dims: {
      political: { 'Royal patrons': ['Chandragupta Maurya (went south with Bhadrabahu, died by sallekhana at Shravanabelagola), Kharavela of Kalinga, Bimbisara and Ajatashatru (claimed), Rashtrakuta Amoghavarsha, Ganga ministers (Chamundaraya), Chalukyas of Gujarat (Kumarapala, under Hemachandra), Western Gangas.'] },
      religion: {
        'Mahavira (c. 540–468 BCE, or 599–527 BCE in Jain tradition)': ['Born at Kundagrama near Vaishali; father Siddhartha (head of the Jnatrika clan), mother Trishala (Licchavi princess, sister of Chetaka). Wife Yashoda, daughter Anojja (Priyadarshana); son-in-law Jamali was his first disciple.', 'Renounced at 30; after 12 years of austerity attained kaivalya (omniscience) at 42 at Jrimbhikagrama on the Rijupalika river under a sal tree. Called Jina (conqueror), Nirgrantha (free from bonds), Mahavira.', 'Died at 72 at Pavapuri near Rajagriha.'],
        'Doctrines': ['Three jewels (Triratna): right faith (samyak darshan), right knowledge (samyak jnana), right conduct (samyak charitra).', 'Five vows (Pancha Mahavrata): ahimsa (non-violence), satya (truth), asteya (non-stealing), aparigraha (non-possession), brahmacharya (celibacy, added by Mahavira; the first four come from Parshvanatha).', 'Rejected the authority of the Vedas and the creator god; believed every object, even stones and water, has a soul (jiva).', 'Anekantavada (many-sidedness of truth) and Syadvada (“maybe” theory of seven-fold predication).', 'Karma binds the soul; liberation by severe penance and fasting; sallekhana (fasting unto death).'],
        'Sects': ['Famine in Magadha (c. 300 BCE): Bhadrabahu leads monks to Karnataka with Chandragupta; Sthulabhadra stays in Magadha.', 'Digambaras (“sky-clad”, naked; followers of Bhadrabahu; believe women cannot attain moksha without rebirth as men) and Shvetambaras (“white-clad”; followers of Sthulabhadra).', 'Later sub-sects: Sthanakvasis and Terapanthis (Shvetambara, reject idol worship).'],
        'Councils': ['First: Pataliputra, c. 300 BCE, under Sthulabhadra (Chandragupta Maurya’s time); compiled the 12 Angas.', 'Second: Vallabhi (Gujarat), 512 CE, under Devardhi Kshamasramana; final compilation of the 12 Angas and 12 Upangas.'],
      },
      art: { 'Monuments': ['Udayagiri–Khandagiri caves (Odisha, Kharavela); Hathigumpha inscription.', 'Gommateshvara (Bahubali) monolith, 57 ft, at Shravanabelagola, built by Chamundaraya, minister of the Ganga king Rachamalla (c. 983 CE); Mahamastakabhisheka every 12 years.', 'Dilwara temples at Mount Abu (Vimala Vasahi by Vimala Shah 1031; Luna Vasahi by Tejapala 1230), Ranakpur (Chaumukha, 15th c.), Palitana (Shatrunjaya), Girnar, Ellora caves 30–34, Sittanavasal paintings (TN).'] },
      literature: { 'Texts': ['Agamas in Ardhamagadhi Prakrit: 12 Angas (Acharanga Sutra: rules of conduct), Upangas, Prakirnas, Chedasutras, Mulasutras.', 'Kalpasutra (Bhadrabahu): lives of the Tirthankaras. Parishishtaparvan (Hemachandra). Tattvartha Sutra (Umasvati).', 'Jains wrote in Prakrit, Apabhramsha, Kannada (Pampa, Ponna, Ranna) and Tamil (Jivaka Chintamani, Silappadikaram by Ilango Adigal).'] },
      terms: { Tirthankara: 'Ford-maker: one who shows the way across the river of rebirth (24 in all; Rishabhanatha 1st, Parshvanatha 23rd, Mahavira 24th)', Kaivalya: 'Omniscience / supreme knowledge', Jina: 'Conqueror (of the senses)', Sallekhana: 'Ritual fasting to death', Anekantavada: 'Doctrine that truth has many aspects', Syadvada: 'Doctrine of “may be”', Basadi: 'Jain temple in Karnataka' },
      exam: { 'Pointers': ['Symbols: Rishabhanatha bull, Parshvanatha snake, Mahavira lion.', 'Jainism did not condemn the varna system outright, unlike Buddhism, and stressed asceticism more.', 'Jain merchants spread it in Gujarat and Rajasthan; agriculture was avoided because it harms life.'] },
    },
  },

  // ------------------------------------------------------------------ BUDDHISM
  {
    id: 'buddhism', name: 'Buddhism', short: 'Buddhism', era: 'ancient', lane: 'culture', start: -563, end: -100, color: '#facc15',
    founder: 'Gautama Buddha (Siddhartha), c. 563–483 BCE', capital: '—', ncert: ['t1c4'],
    summary: 'The Middle Path between indulgence and austerity; the Four Noble Truths and the Eightfold Path. Spread across Asia with royal patronage (Ashoka, Kanishka, Harsha, Palas).',
    map: { places: [['Lumbini (birth)', 83.28, 27.48, 'temple'], ['Bodh Gaya (enlightenment)', 84.99, 24.7, 'temple'], ['Sarnath (first sermon)', 83.02, 25.38, 'temple'], ['Kushinagar (mahaparinirvana)', 83.88, 26.74, 'temple'], ['Rajagriha (1st council)', 85.42, 25.03, 'site'], ['Vaishali (2nd council)', 85.13, 25.99, 'site'], ['Pataliputra (3rd council)', 85.14, 25.6, 'site'], ['Kundalvana, Kashmir (4th council)', 74.8, 34.1, 'site'], ['Shravasti', 82.05, 27.51, 'site'], ['Sanchi', 77.74, 23.48, 'temple'], ['Nalanda', 85.44, 25.14, 'site'], ['Amaravati', 80.36, 16.57, 'temple'], ['Ajanta', 75.7, 20.55, 'temple']] },
    dims: {
      religion: {
        'Life of the Buddha': ['Born at Lumbini (Nepal) in the Shakya clan of Kapilavastu; father Shuddhodana, mother Mahamaya (died 7 days later; raised by Prajapati Gautami). Wife Yashodhara, son Rahula.', 'Four sights (old man, sick man, corpse, ascetic); left home at 29: Mahabhinishkramana (great departure) on his horse Kanthaka with charioteer Channa.', 'Studied with Alara Kalama and Udraka Ramaputra; enlightenment (nirvana) at 35 under a pipal tree at Uruvela (Bodh Gaya) on the Niranjana river.', 'First sermon at the Deer Park, Sarnath (Rishipatana): Dharmachakra-pravartana, to five disciples.', 'Died at 80 at Kushinagar (capital of the Mallas): Mahaparinirvana.'],
        'Symbols of events': ['Birth: lotus and bull; Great departure: horse; Enlightenment: Bodhi tree; First sermon: wheel (dharmachakra); Death: stupa. Conception: elephant (Mahamaya’s dream).'],
        'Teachings': ['Four Noble Truths (Arya Satya): the world is full of suffering (dukkha); desire is its cause (samudaya); suffering can end (nirodha); the way is the Eightfold Path (magga).', 'Eightfold Path (Ashtangika Marga): right view, right intention, right speech, right action, right livelihood, right effort, right mindfulness, right concentration. Grouped into prajna (wisdom), shila (conduct), samadhi (meditation).', 'Madhyama marga (Middle Path) between luxury and severe asceticism.', 'Rejected the Vedas, ritual sacrifice, the caste system and the idea of an eternal soul (anatta); believed in karma and rebirth; stayed silent on God.', 'Pratityasamutpada: dependent origination. Kshanikavada: everything is momentary.'],
        'Three Jewels (Triratna)': ['Buddha, Dhamma (teaching), Sangha (order of monks and nuns, open to all castes; women admitted at Ananda’s request; Prajapati Gautami the first nun).'],
        'Councils': ['First (c. 483 BCE), Rajagriha (Saptaparni cave), under Ajatashatru, presided by Mahakassapa: Sutta Pitaka (by Ananda) and Vinaya Pitaka (by Upali) compiled.', 'Second (383 BCE), Vaishali, under Kalashoka, presided by Sabakami: split into Sthaviravadins (elders) and Mahasanghikas.', 'Third (250 BCE), Pataliputra, under Ashoka, presided by Moggaliputta Tissa: Abhidhamma Pitaka compiled; missionaries sent abroad.', 'Fourth (c. 72 CE / 1st c. CE), Kundalvana, Kashmir, under Kanishka, presided by Vasumitra with Ashvaghosha as vice-president: division into Mahayana and Hinayana; texts in Sanskrit.'],
        'Schools': ['Hinayana (Theravada): the Buddha as a teacher, not a god; individual salvation (arhat); Pali; symbols, no idols. Spread to Sri Lanka, Myanmar, Thailand.', 'Mahayana (Great Vehicle): idol worship of the Buddha and Bodhisattvas; salvation for all; Sanskrit. Spread to China, Japan, Korea, Tibet. Thinkers: Nagarjuna (Madhyamika, shunyavada: “Einstein of India”), Asanga and Vasubandhu (Yogachara / Vijnanavada).', 'Vajrayana (Tantric, 8th c.): Bengal, Bihar, Tibet; magic rites; Tara as a goddess.'],
        'Bodhisattvas': ['Avalokiteshvara (Padmapani: compassion, holds a lotus; Ajanta painting), Vajrapani (protector, holds a thunderbolt), Manjushri (wisdom, holds a sword and book), Maitreya (the future Buddha), Kshitigarbha (guardian of purgatory), Amitabha (Buddha of heaven).'],
      },
      political: { 'Royal patrons and enemies': ['Patrons: Bimbisara, Ajatashatru, Prasenajit, Ashoka, Kanishka, Harsha, Pala kings (Dharmapala).', 'Persecutors in tradition: Pushyamitra Shunga, Huna Mihirakula, Shashanka of Gauda (cut down the Bodhi tree).'] },
      art: { 'Monuments': ['Stupas: Sanchi (Ashoka; toranas added by the Satavahanas), Bharhut, Amaravati, Nagarjunakonda, Sarnath (Dhamekh stupa, Gupta), Piprahwa (relic casket).', 'Chaityas (prayer halls) and viharas (monasteries): Karle, Bhaja, Ajanta, Ellora 1–12, Kanheri, Nasik.', 'Gandhara and Mathura schools give the first images of the Buddha (Kushana period).', 'UNESCO sites: Sanchi, Mahabodhi temple (Bodh Gaya), Ajanta, Nalanda Mahavihara.'] },
      literature: {
        'Tripitaka (Pali canon)': ['Sutta Pitaka: discourses (five Nikayas, incl. Khuddaka Nikaya with the Dhammapada and the Jatakas).', 'Vinaya Pitaka: rules for monks and nuns.', 'Abhidhamma Pitaka: philosophy.'],
        'Other texts': ['Milindapanho (questions of the Greek king Menander to the monk Nagasena).', 'Dipavamsa and Mahavamsa (Sri Lankan chronicles), Divyavadana, Ashokavadana, Lalitavistara, Buddhacharita and Saundarananda (Ashvaghosha).'],
        'Monastic universities': ['Nalanda (Kumaragupta I, Gupta; revived by Harsha; Xuanzang and I-tsing studied there; destroyed by Bakhtiyar Khalji c. 1200).', 'Vikramashila (Dharmapala, Pala; Atisha Dipankara taught there; Vajrayana centre).', 'Odantapuri (Gopala, Pala), Somapura Mahavihara (Paharpur, Bangladesh; Dharmapala), Jagaddala (Ramapala), Vallabhi (Gujarat, Maitrakas; Hinayana).', 'Taxila: older centre of learning (Kautilya, Charaka, Panini by tradition), not strictly a Buddhist university.'],
      },
      terms: { Nirvana: 'Extinguishing of desire; liberation', Bodhisattva: 'One who has attained enlightenment but delays nirvana to help others', Arhat: 'Hinayana ideal: one who attains personal liberation', Chaitya: 'Prayer hall with a stupa', Vihara: 'Monastery / residence of monks', Stupa: 'Hemispherical mound over relics', Uposatha: 'Fortnightly assembly of monks', Pabbajja: 'Ordination of a novice', Tathagata: 'Epithet of the Buddha: “thus gone”' },
      exam: { 'Pointers': ['Buddha gave his last sermon to Subhadda at Kushinagar; his relics were divided into eight parts.', 'Places visited by the Buddha: Shravasti (most rainy seasons, Jetavana gifted by Anathapindika), Rajagriha, Vaishali (courtesan Amrapali), Kaushambi, Sarnath, Kushinagar. He never visited Gandhara or Avanti.', 'Reasons for decline: Brahmanical revival, Sanskrit adoption, Vajrayana corruption, loss of patronage, Turkish invasions destroying monasteries.'] },
    },
  },

  // ------------------------------------------------------------------ PERSIAN & GREEK
  {
    id: 'persogreek', name: 'Persian and Greek invasions', short: 'Persian & Greek', era: 'ancient', lane: 'foreign', start: -518, end: -325, color: '#dc2626',
    capital: '—', founder: 'Darius I (Achaemenid); Alexander of Macedon', ncert: ['t1c2'], invasion: 'alexander',
    summary: 'The Achaemenids made Gandhara and the Indus their 20th satrapy; Alexander’s campaign (327–325 BCE) opened routes between India and the Hellenistic world.',
    map: { extent: [[64, 25], [64, 35.5], [72, 36], [75.3, 31.5], [72, 27], [68, 23.8], [64, 25]], places: [['Taxila', 72.83, 33.75, 'city'], ['Hydaspes (Jhelum)', 73.5, 32.95, 'battle'], ['Beas', 75.05, 31.55, 'site'], ['Patala', 68.4, 25.4, 'port']] },
    dims: {
      political: {
        'Persian (Achaemenid)': ['Cyrus (c. 558–530 BCE) reached the Kabul region. Darius I (c. 518 BCE) annexed Punjab west of the Indus and Sindh; Herodotus calls it the 20th and richest satrapy, paying 360 talents of gold dust.', 'Indian soldiers fought in Xerxes’ army against Greece.'],
        'Alexander (327–325 BCE)': ['Crossed the Hindu Kush; Ambhi of Taxila submitted; defeated Porus at the Hydaspes (326 BCE) and restored his kingdom; army refused to go beyond the Beas (Hyphasis).', 'Returned via the Indus; Nearchus led the fleet. Died at Babylon (323 BCE). His satraps were ousted by Chandragupta Maurya.', 'Seleucus Nicator, his successor in the east, lost Arachosia, Gedrosia, Paropamisadae and Aria to Chandragupta in 305–303 BCE; Megasthenes was sent as envoy.'],
      },
      economy: { 'Effects': ['Opened land and sea routes to the West; Greek settlements (Alexandria on the Indus, Bucephala on the Jhelum).', 'Persian silver coins (sigloi) circulated; probably influenced punch-marked coinage.'] },
      art: { 'Influence': ['Persian influence on Mauryan art: polished pillars, bell-shaped capitals, edicts on stone (inspired by Darius’ inscriptions).', 'Greek influence later produced the Gandhara school of art (Indo-Greek and Kushana periods).'] },
      literature: { 'Scripts': ['Kharosthi script (right to left), derived from Aramaic, the Persian administrative script, was used in the NW; Ashoka’s Shahbazgarhi and Mansehra edicts are in Kharosthi.'] },
      sources: { 'Accounts': ['Herodotus, Arrian (Anabasis), Plutarch, Quintus Curtius, Diodorus, Justin.'] },
      exam: { 'Pointers': ['Darius I was the first foreign ruler to annex Indian territory.', 'Alexander’s horse Bucephalus died after the Hydaspes; the town Bucephala was named after it.'] },
    },
  },
]
