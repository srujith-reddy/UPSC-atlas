// Ancient India II: Mauryas, post-Mauryan kingdoms, foreign rulers of the north-west, Satavahanas,
// Kalinga, Sangam age, Guptas, Vakatakas, Hunas, Harsha, Pallavas, Chalukyas of Badami, and the
// Kinship–Caste–Class theme.

const MAURYA_EXT = [[62, 30], [64, 35.5], [70, 36.2], [74.5, 35], [77.5, 32.2], [80.5, 30.2], [84, 27.6], [88.2, 26.6], [90, 25.5], [88.8, 22], [86.8, 21.2], [84.6, 19.2], [81.8, 16.6], [80, 14.5], [77.5, 13.2], [75.3, 14], [73.6, 16.7], [72.8, 19.5], [72.5, 21.5], [69, 22.4], [67.3, 24], [64, 25.2], [61.5, 26.5], [62, 30]]
const GUPTA_EXT = [[71.8, 30.5], [75.8, 31.8], [78.5, 30.4], [81.5, 28.8], [85.2, 27.5], [88.5, 26.6], [90.5, 25.8], [89.5, 22.6], [86.8, 21.8], [84, 22.4], [81.5, 22.8], [78.5, 22.5], [75.5, 21.8], [72.8, 21.8], [70, 22.5], [69.5, 23.6], [72.4, 26], [71.8, 30.5]]

export const ANCIENT_2 = [
  // ------------------------------------------------------------------ MAURYAS
  {
    id: 'maurya', name: 'Mauryan Empire', short: 'Mauryas', era: 'ancient', lane: 'north', start: -321, end: -185, color: '#be185d',
    capital: 'Pataliputra', founder: 'Chandragupta Maurya, with Kautilya (Chanakya)', ncert: ['t1c2', 't1c4'],
    summary: 'The first empire to unite most of the subcontinent: a centralised state described in the Arthashastra and by Megasthenes, and Ashoka’s policy of Dhamma carved on rocks and pillars.',
    map: {
      extent: MAURYA_EXT,
      places: [['Pataliputra', 85.14, 25.6, 'capital'], ['Taxila', 72.83, 33.75, 'city'], ['Ujjayini', 75.78, 23.18, 'city'], ['Tosali (Dhauli)', 85.84, 20.19, 'city'], ['Suvarnagiri', 76.4, 15.35, 'city'], ['Kalinga war', 85.8, 20.2, 'battle'], ['Girnar', 70.52, 21.52, 'site'], ['Kandahar', 65.7, 31.6, 'site'], ['Shahbazgarhi', 72.18, 34.22, 'site'], ['Kalsi', 77.85, 30.52, 'site'], ['Sarnath', 83.02, 25.38, 'site'], ['Sanchi', 77.74, 23.48, 'temple'], ['Lauriya Nandangarh', 84.4, 27.0, 'site'], ['Rummindei (Lumbini)', 83.28, 27.48, 'site'], ['Maski', 76.66, 15.96, 'site'], ['Jaugada', 84.82, 19.52, 'site'], ['Sopara', 72.82, 19.42, 'port'], ['Barabar caves', 85.06, 25.01, 'site'], ['Shravanabelagola', 76.48, 12.86, 'temple']],
    },
    dims: {
      admin: {
        'Central government': ['King at the apex, assisted by a council of ministers (mantriparishad) and the inner council (mantrins). Arthashastra lists 18 tirthas (high officers) and 27 adhyakshas (superintendents).', 'Officers: samaharta (chief collector of revenue), sannidhata (treasurer / chief custodian of stores), senapati, purohita, yuvaraja, pradeshta, dauvarika (chief of palace guards), antarvamshika.', 'Adhyakshas: sitadhyaksha (crown lands), panyadhyaksha (commerce), sunadhyaksha (slaughterhouses), lavanadhyaksha (salt), akaradhyaksha (mines), lohadhyaksha (iron), pautavadhyaksha (weights and measures), navadhyaksha (shipping), ganikadhyaksha (courtesans), sulkadhyaksha (tolls), suradhyaksha (excise).'],
        'Provinces': ['Four (later five) provinces under princes (kumaras / aryaputras): Uttarapatha (Taxila), Avantiraṭṭha (Ujjayini), Dakshinapatha (Suvarnagiri), Kalinga (Tosali); Magadha (Pataliputra) directly under the king.', 'Districts under pradeshika, rajuka (land measurement and justice; given wide powers by Ashoka) and yukta (accounts). Village under gramika.', 'Ashoka created Dhamma-mahamattas (13th year) to spread Dhamma and look after the welfare of all sects, women and prisoners.'],
        'City administration (Megasthenes)': ['Pataliputra run by 30 officers in six boards of five: industry and crafts; foreigners; registration of births and deaths; trade and commerce; supervision of manufactured goods; collection of a tax of one-tenth on sales.', 'Nagaraka (city superintendent). Pataliputra had a wooden wall with 64 gates and 570 towers.'],
        'Army, espionage and justice': ['Army run by a board of 30 in six committees (infantry, cavalry, chariots, elephants, navy, transport); Pliny gives 600,000 infantry, 30,000 cavalry, 9,000 elephants.', 'Spies (gudhapurushas): samstha (stationary) and sanchara (wandering).', 'Courts: dharmasthiya (civil) and kantakashodhana (criminal). Severe punishments.'],
      },
      economy: {
        'Agriculture and revenue': ['Land revenue (bhaga) one-fourth to one-sixth; sita land (crown land) under the sitadhyaksha worked by slaves and labourers.', 'Other taxes: bali, kara, pindakara (assessed on villages), hiranya (in cash), udakabhaga (water tax), senabhakta (army provisions).', 'Irrigation works: Sudarshana lake (Girnar) built by Pushyagupta, governor of Chandragupta; repaired under Ashoka by Tushaspha.'],
        'Trade and crafts': ['State monopoly over mines, forests, salt, liquor, weapons. Punch-marked silver coins (pana) and copper masaka.', 'Trade with the Hellenistic west and Sri Lanka; Uttarapatha (royal road) from Taxila to Pataliputra and Tamralipti.', 'Guilds (shreni) of artisans; NBPW pottery.'],
      },
      society: { 'Society': ['Megasthenes lists seven “castes”: philosophers, farmers, soldiers, herdsmen, artisans, magistrates, councillors; and says there was no slavery in India (incorrect: Arthashastra lists slaves, dasas).', 'Shudras employed in agriculture; women under supervision of the ganikadhyaksha; some women as royal bodyguards.'] },
      religion: { 'Religion': ['Chandragupta: Jain (sallekhana at Shravanabelagola). Bindusara: Ajivika. Ashoka: Buddhist, but promoted tolerance; gave Barabar caves to Ajivikas.'] },
      art: {
        'Court art': ['Pillars: monolithic, of Chunar sandstone, highly polished (Mauryan polish), with bell-shaped (lotus) capitals and animal abaci. Lion capital of Sarnath (four lions, wheel, horse, bull, elephant, lion on the abacus): the national emblem; single-lion capitals at Lauriya Nandangarh and Rampurva; bull capital at Rampurva; elephant at Sankisa.', 'Stupas: Ashoka is said to have built 84,000; Sanchi and Bharhut cores are Mauryan.', 'Rock-cut caves: Barabar (Lomas Rishi with an ornamented gateway, Sudama) and Nagarjuni hills for the Ajivikas.', 'Palace at Pataliputra (Kumrahar): 80-pillared hall; Fa-Hien thought it was built by spirits.'],
        'Popular art': ['Yaksha and yakshi figures: Didarganj Yakshi (chauri bearer, polished, Patna), Parkham Yaksha (Mathura), Besnagar Yakshi. Dhauli rock-cut elephant.'],
      },
      literature: { 'Texts': ['Arthashastra (Kautilya; 15 books, 180 sections; rediscovered by R. Shamasastry 1905/1909): statecraft, saptanga theory of the state (swami, amatya, janapada, durga, kosha, danda, mitra), mandala theory of foreign policy.', 'Indica (Megasthenes; survives in quotes by Strabo, Arrian, Diodorus).', 'Mudrarakshasa (Vishakhadatta, Gupta period) on Chandragupta’s rise; Kalpasutra; Parishishtaparvan; Ashokavadana; Divyavadana; Dipavamsa; Mahavamsa.'] },
      sources: { 'Evidence': ['Ashokan inscriptions (Prinsep, 1837). The name “Ashoka” appears in the Maski, Brahmagiri (Karnataka), Gujarra (MP), Nittur and Udegolam (Karnataka) minor rock edicts; elsewhere he is “Devanampiya Piyadasi”.', 'Junagadh inscription of Rudradaman mentions Chandragupta and Ashoka’s governors.'] },
      terms: { Samaharta: 'Chief collector of revenue', Sannidhata: 'Treasurer, keeper of stores', Rajuka: 'District officer for land survey and justice', Yukta: 'Subordinate officer for accounts', Pradeshika: 'Head of a district / division', Sita: 'Crown land', Pindakara: 'Tax assessed on a whole village', 'Dhamma-mahamatta': 'Officers appointed by Ashoka to spread Dhamma', Gudhapurusha: 'Spy', Pana: 'Silver coin of the Arthashastra' },
      exam: { 'Pointers': ['Saptanga theory (seven limbs of the state) is from the Arthashastra.', 'The Mauryas’ provincial capitals: Taxila, Ujjayini, Tosali, Suvarnagiri.', 'Megasthenes: India had no slavery and no famines (both incorrect), and seven castes.', 'Reasons for decline (debated): Brahmanical reaction (H. P. Shastri), financial crisis, oppressive provincial rule, weak successors, neglect of the north-west frontier, Ashoka’s pacifism (Raychaudhuri), vast size.'] },
    },
    parts: [
      { id: 'chandragupta', name: 'Chandragupta Maurya', start: -321, end: -297, title: 'Chandragupta Maurya (c. 321–297 BCE)',
        summary: 'Overthrew Dhana Nanda with Kautilya’s guidance and built the empire from Afghanistan to Bengal and the Deccan.',
        dims: {
          political: { 'Reign': ['Origin debated: Moriya clan (Buddhist texts), Shudra (Mudrarakshasa calls him “vrishala”). Greek: Sandrocottus / Androcottus (identified by William Jones).', 'Ousted Greek satraps in Punjab and Sindh, then overthrew the Nandas (c. 321 BCE).', 'Defeated Seleucus Nicator (305 BCE); by treaty (303 BCE) gained Arachosia (Kandahar), Gedrosia (Makran), Paropamisadae (Kabul), Aria (Herat); gave 500 elephants; a marriage alliance; Megasthenes came as ambassador.', 'Conquered the Deccan up to Karnataka; Saurashtra under governor Pushyagupta (Sudarshana lake).', 'Abdicated, became a Jain, went south with Bhadrabahu and died by sallekhana at Shravanabelagola (Chandragiri hill).'] },
        } },
      { id: 'bindusara', name: 'Bindusara', start: -297, end: -273, title: 'Bindusara (c. 297–273 BCE)',
        summary: '“Amitraghata” (slayer of foes); extended the empire in the Deccan.',
        dims: {
          political: { 'Reign': ['Greek name Amitrochates. Taranatha credits him with conquering “16 states” between the two seas.', 'Antiochus I sent the ambassador Deimachus. Bindusara asked Antiochus for sweet wine, dried figs and a philosopher (the Greeks would not sell a philosopher).', 'Revolt at Taxila suppressed by Ashoka (then governor of Ujjain).', 'Followed the Ajivika sect.'] },
        } },
      { id: 'ashoka', name: 'Ashoka', start: -268, end: -232, title: 'Ashoka (c. 268–232 BCE)',
        summary: 'After the Kalinga war (c. 261 BCE) turned from bherighosha (war drum) to dhammaghosha (call of Dhamma). His edicts are the first royal messages to the people.',
        map: { extent: MAURYA_EXT, places: [['Pataliputra', 85.14, 25.6, 'capital'], ['Dhauli', 85.84, 20.19, 'site'], ['Jaugada', 84.82, 19.52, 'site'], ['Girnar', 70.52, 21.52, 'site'], ['Kalsi', 77.85, 30.52, 'site'], ['Shahbazgarhi', 72.18, 34.22, 'site'], ['Mansehra', 73.2, 34.33, 'site'], ['Sopara', 72.82, 19.42, 'site'], ['Yerragudi', 77.6, 15.17, 'site'], ['Kandahar', 65.7, 31.6, 'site'], ['Maski', 76.66, 15.96, 'site'], ['Brahmagiri', 76.83, 14.81, 'site'], ['Sanchi', 77.74, 23.48, 'temple'], ['Sarnath', 83.02, 25.38, 'temple'], ['Rummindei', 83.28, 27.48, 'site'], ['Delhi–Topra', 77.24, 28.63, 'site'], ['Allahabad–Kaushambi', 81.88, 25.43, 'site'], ['Kalinga war', 85.8, 20.2, 'battle']] },
        dims: {
          political: { 'Reign': ['Governor of Ujjain and Taxila under his father. Buddhist texts say he killed 99 brothers (unreliable). Coronation four years after accession.', 'Kalinga war in his 8th regnal year (13th Rock Edict): 1,50,000 deported, 1,00,000 killed; deep remorse. Kalinga added; the only conquest.', 'Turned to Buddhism under Upagupta (or Nigrodha); visited Buddhist sites (dhamma-yatras), e.g. Lumbini (Rummindei pillar: reduced the land tax there to one-eighth and exempted bali).', 'Sent missions: his son Mahendra and daughter Sanghamitra to Sri Lanka (king Devanampiya Tissa); Rock Edict 13 names five Greek kings: Antiochus II (Syria), Ptolemy II (Egypt), Antigonas (Macedonia), Magas (Cyrene), Alexander (Epirus); and southern neighbours Cholas, Pandyas, Satiyaputras, Keralaputras, Tamraparni (Sri Lanka).', 'Third Buddhist Council at Pataliputra (250 BCE).'] },
          religion: { 'Dhamma': ['Not Buddhism as such but a moral code: respect for elders, kindness to slaves and servants, generosity to Brahmanas and shramanas, tolerance of all sects (12th Rock Edict), non-violence to animals, few sins and many good deeds.', 'Banned animal sacrifices and festive gatherings (samajas); the royal kitchen cut meat to two peacocks and one deer a day.', 'Dhamma-mahamattas appointed; welfare works: wells, rest houses, shade trees, hospitals for men and animals, medicinal herbs.'] },
          sources: {
            'Edicts': ['14 Major Rock Edicts at: Kalsi, Mansehra, Shahbazgarhi, Girnar, Sopara, Yerragudi, Dhauli, Jaugada, Sannati, Kandahar. At Dhauli and Jaugada, edicts 11–13 are replaced by the two Separate Kalinga Edicts (“all men are my children”).', 'Minor Rock Edicts: Rupnath, Sasaram, Bairat (Bhabru edict: his faith in the Buddha), Maski, Brahmagiri, Gujarra, Siddapur, Yerragudi, Ahraura and others.', '7 Pillar Edicts: Delhi–Topra (all seven; moved by Firoz Shah Tughlaq), Delhi–Meerut, Allahabad–Kaushambi (also the Queen’s edict about Karuvaki and the Schism edict; later Samudragupta’s prashasti and Jahangir’s inscription), Lauriya Araraj, Lauriya Nandangarh, Rampurva.', 'Scripts: Brahmi in most of India; Kharosthi at Shahbazgarhi and Mansehra; Greek and Aramaic at Kandahar (Shar-i-Kuna bilingual) and Laghman.'],
            'Key edicts': ['RE 1: ban on animal sacrifice. RE 2: social welfare, names the southern kingdoms. RE 5: Dhamma-mahamattas. RE 12: religious tolerance. RE 13: Kalinga war and Dhamma-vijaya over Greek kings.', 'Bhabru edict: profession of faith in Buddhism. Rummindei: Lumbini tax concession. Schism (Sanchi, Sarnath, Allahabad) edict: warning against splitting the Sangha.'],
          },
          exam: { 'Pointers': ['Name “Ashoka” in Maski (first found, 1915), Brahmagiri, Gujarra, Nittur, Udegolam.', 'The Ashokan lion capital (Sarnath) became the State Emblem on 26 January 1950; the wheel on the flag is from its abacus.', 'Ashoka is called “Devanampiya Piyadasi” (beloved of the gods, of gracious look).'] },
        } },
      { id: 'later-maurya', name: 'Later Mauryas', start: -232, end: -185, title: 'Later Mauryas (232–185 BCE)',
        summary: 'Division and decline; Brihadratha is killed by his general Pushyamitra Shunga.',
        dims: {
          political: { 'Successors': ['Kunala (blinded, per legend), Dasharatha (gave Nagarjuni caves to the Ajivikas), Samprati (Jain patron), Shalishuka, Devavarman, Shatadhanvan, Brihadratha.', 'Kashmir under Jalauka became independent; the Andhras and Kalinga broke away; Indo-Greeks entered the NW.', 'Brihadratha was assassinated during an army parade by his commander-in-chief Pushyamitra Shunga (c. 185 BCE).'] },
        } },
    ],
  },

  // ------------------------------------------------------------------ SHUNGA & KANVA
  {
    id: 'shunga', name: 'Shungas', short: 'Shungas', era: 'ancient', lane: 'north', start: -185, end: -73, color: '#9333ea',
    capital: 'Pataliputra; Vidisha', founder: 'Pushyamitra Shunga', ncert: ['t1c2', 't1c4'],
    summary: 'Brahmin dynasty founded by Pushyamitra in the Magadha heartland after the Mauryas: a revival of Vedic sacrifice and Sanskrit, and the great Buddhist art of Bharhut and Sanchi.',
    map: { extent: [[76.5, 30.0], [80, 28.5], [85.5, 27], [87.5, 25.4], [85, 24.0], [80, 23.2], [77, 22.8], [76, 25], [76.5, 30.0]], places: [['Pataliputra', 85.14, 25.6, 'capital'], ['Vidisha', 77.81, 23.52, 'capital'], ['Besnagar (Heliodorus pillar)', 77.79, 23.54, 'site'], ['Bharhut', 80.82, 24.45, 'temple'], ['Sanchi', 77.74, 23.48, 'temple'], ['Ayodhya', 82.2, 26.8, 'site']] },
    dims: {
      political: { 'Shungas (c. 185–73 BCE)': ['Pushyamitra Shunga: performed two Ashvamedhas (Ayodhya inscription of Dhanadeva); fought the Indo-Greeks (Menander?) and Kharavela; Buddhist texts call him a persecutor (Divyavadana).', 'Agnimitra: hero of Kalidasa’s Malavikagnimitram; viceroy at Vidisha.', 'Bhagabhadra (Kashiputra Bhagabhadra): the Greek ambassador Heliodorus, sent by Antialcidas of Taxila, erected the Garuda pillar at Besnagar in honour of Vasudeva: the earliest evidence of a Greek converting to Bhagavatism.', 'Devabhuti, the last, was killed by his minister Vasudeva Kanva.'] },
      religion: { 'Brahmanical revival': ['Revival of Vedic sacrifice; rise of Bhagavatism (Vasudeva-Krishna worship).', 'Patanjali, author of the Mahabhashya on Panini’s grammar, was a priest of Pushyamitra.', 'Manusmriti probably compiled in this period (c. 200 BCE–200 CE).'] },
      art: { 'Art': ['Bharhut stupa railings and gateways (carved with Jataka stories and inscribed labels; yakshas and yakshis like Chulakoka Devata). Now largely in the Indian Museum, Kolkata.', 'Enlargement of Sanchi Stupa 1 with stone casing and railings (gateways later by the Satavahanas).', 'Heliodorus pillar at Besnagar.'] },
      literature: { 'Literature': ['Patanjali’s Mahabhashya; Manusmriti; parts of the epics.'] },
      exam: { 'Pointers': ['Heliodorus pillar (Besnagar, near Vidisha): Greek convert, Garuda, Vasudeva.', 'Malavikagnimitram is about the Shunga Agnimitra.'] },
    },
  },  {
    id: 'kanva', name: 'Kanvas', short: 'Kanvas', era: 'ancient', lane: 'north', start: -73, end: -28, color: '#7c3aed',
    capital: 'Pataliputra', founder: 'Vasudeva Kanva', ncert: ['t1c2'],
    summary: 'A short-lived Brahmin dynasty: Vasudeva Kanva, minister of the last Shunga king Devabhuti, killed his master and seized the throne of Magadha. Four kings ruled for about 45 years before the Satavahanas ended the line.',
    map: { extent: [[80.5, 27.6], [85.5, 27], [87.5, 25.4], [85, 24.0], [82, 24.2], [80.5, 25.5], [80.5, 27.6]], places: [['Pataliputra', 85.14, 25.6, 'capital']] },
    dims: {
      political: { 'Kanvas (c. 73–28 BCE)': ['Vasudeva Kanva, minister of Devabhuti, killed the last Shunga king and founded the dynasty (Harshacharita and the Puranas).', 'Four rulers: Vasudeva, Bhumimitra, Narayana, Susharman.', 'Their power shrank to Magadha alone while the Shungas may have lingered at Vidisha.', 'Overthrown by the Satavahanas.'] },
      sources: { 'Sources': ['The Puranas give the Kanvas four kings and 45 years.', 'Coins bearing the name Bhumimitra are found in Panchala (Uttar Pradesh).'] },
      exam: { 'Pointers': ['Sequence in Magadha: Mauryas → Shungas → Kanvas → (Satavahanas end the Kanvas).'] },
    },
  },

  // ------------------------------------------------------------------ FOREIGN RULERS NW
  {
    id: 'nwforeign', name: 'Indo-Greeks, Shakas, Parthians and Kushanas', short: 'Indo-Greeks · Shakas · Kushanas', era: 'ancient', lane: 'foreign', start: -200, end: 375, color: '#0d9488',
    capital: 'Sakala; Taxila; Purushapura (Peshawar) and Mathura', founder: 'Demetrius (Indo-Greek); Maues (Shaka); Gondophernes (Parthian); Kujula Kadphises (Kushana)', ncert: ['t1c2', 't1c4'],
    summary: 'Central Asian peoples who ruled the north-west and north after the Mauryas: they brought gold coinage, cavalry, new art forms (Gandhara) and linked India to the Silk Route.',
    map: { extent: [[62, 33], [66, 38], [72, 38.5], [76, 35.5], [79, 30.5], [83.5, 26.5], [82, 25], [77.5, 25.5], [74, 22.5], [70, 21.5], [68, 23.5], [65, 26], [62, 30], [62, 33]], places: [['Sakala (Sialkot)', 74.53, 32.49, 'capital'], ['Taxila', 72.83, 33.75, 'capital'], ['Purushapura (Peshawar)', 71.57, 34.01, 'capital'], ['Mathura', 77.67, 27.49, 'capital'], ['Begram (Kapisa)', 69.3, 35.0, 'city'], ['Rabatak', 68.75, 36.32, 'site'], ['Junagadh', 70.46, 21.52, 'site'], ['Ujjain', 75.78, 23.18, 'city'], ['Nasik', 73.79, 19.99, 'site'], ['Kundalvana (Kashmir)', 74.8, 34.1, 'site'], ['Sarnath', 83.02, 25.38, 'site']] },
    dims: {
      political: { 'Overview': ['Pressure from the Scythians and Chinese on Central Asia pushed these groups south into India one after another: Indo-Greeks → Shakas → Parthians → Kushanas.'] },
      economy: { 'Contributions': ['Indo-Greeks issued the first coins that can be firmly attributed to kings, with portraits and legends.', 'Kushanas issued the largest number of gold coins (purer than the Guptas’) and copper coins; controlled the Silk Route from China to Rome.', 'Roman gold flowed into India (Pliny complains of the drain).'] },
      society: { 'Assimilation': ['Foreigners were absorbed as “fallen Kshatriyas” (vratya kshatriyas) per Manu; many took Indian names and religions.', 'New elements: cavalry, reins and saddles, long coats, trousers, turbans, boots (Kanishka’s headless statue at Mathura shows the dress).'] },
      art: { 'Schools of sculpture (Kushana period)': ['Gandhara: Greco-Roman style; grey/bluish schist and stucco; Buddha with wavy hair, moustache, muscular body and heavy drapery; patronised by Kushanas; Taxila, Peshawar, Begram, Bamiyan.', 'Mathura: indigenous; spotted red sandstone; Buddha with shaven head, smiling face, thin drapery; also Jain and Brahmanical images; patronised by the Kushanas.', 'Amaravati: Satavahana patronage; white marble; narrative panels (dealt under Satavahanas).'] },
      literature: { 'Learning at Kanishka’s court': ['Ashvaghosha (Buddhacharita, Saundarananda, Sutralankara), Vasumitra (Mahavibhasha), Nagarjuna (Madhyamika; called the Einstein of India), Charaka (Charaka Samhita, medicine; court physician), Parshva, Mathara, Agesilaus (Greek engineer who built Kanishka’s stupa at Peshawar).', 'Sushruta (surgery) is placed around this period.'] },
      exam: { 'Pointers': ['Saka era (78 CE) was started by Kanishka; the national calendar of India uses the Saka era (adopted 1957).', 'Vikrama era (57 BCE) is linked by tradition to a king of Ujjain who expelled the Shakas.', 'Kushana titles: Devaputra (son of god, Chinese), Maharaja (Indian), Shaonanoshao (king of kings, Persian), Kaisara (Caesar, Roman).', 'Kanishka’s Rabatak inscription (Afghanistan, Bactrian language) lists his ancestors and cities he controlled.'] },
      terms: { Satrap: 'Provincial governor (Kshatrapa); Mahakshatrapa: great satrap', Vratya: 'One outside the Vedic fold, here foreigners admitted as fallen Kshatriyas', Gandhara: 'Region of Peshawar–Taxila; also the Greco-Buddhist art school' },
    },
    parts: [
      { id: 'indogreek', name: 'Indo-Greeks', start: -200, end: -10, title: 'Indo-Greeks (Bactrian Greeks), c. 200 BCE – 10 CE',
        summary: 'Greek kings of Bactria crossed the Hindu Kush; Menander (Milinda) is the most famous.',
        dims: {
          political: { 'Kings': ['Demetrius (c. 190 BCE) invaded first. Two houses ruled: Euthydemus’ line at Sakala and Eucratides’ line at Taxila.', 'Menander (Milinda, c. 165–145 BCE): capital Sakala; converted to Buddhism through Nagasena (Milindapanho); his coins found from Kabul to Mathura.', 'Antialcidas sent Heliodorus to the Shunga court.'] },
          art: { 'Legacy': ['Bilingual coins (Greek and Kharosthi), the first with kings’ portraits; Greek astronomy (Romaka and Paulisha Siddhantas); Hellenistic art (later Gandhara).', 'Indian word for Greeks: Yavanas; Greek theatre curtain = yavanika.'] },
        } },
      { id: 'shaka', name: 'Shakas', start: -90, end: 395, title: 'Shakas (Scythians), c. 90 BCE – 395 CE',
        summary: 'Five branches; the Western Kshatrapas of Ujjain ruled longest, till Chandragupta II ended them.',
        dims: {
          political: { 'Branches and kings': ['Branches: Afghanistan, Taxila (Maues / Moga), Mathura, Western India (Kshaharatas: Nahapana at Nasik), Ujjain (Kardamakas: Chashtana, Rudradaman).', 'Nahapana (Kshaharata) was defeated by the Satavahana Gautamiputra Satakarni, who restruck his coins (Jogalthembi hoard).', 'Rudradaman I (c. 130–150 CE): greatest Shaka; Junagadh inscription (150 CE, first long Sanskrit inscription) records repairs of the Sudarshana lake, his victory twice over Satakarni “lord of Dakshinapatha” (spared because of kinship), and his patronage of Sanskrit.', 'The last Shaka, Rudrasimha III, was killed by Chandragupta II Vikramaditya (c. 395 CE).'] },
        } },
      { id: 'parthian', name: 'Parthians (Pahlavas)', start: 20, end: 60, title: 'Indo-Parthians (Pahlavas), 1st c. CE',
        summary: 'Gondophernes ruled from Taxila; associated in tradition with St Thomas.',
        dims: {
          political: { 'Kings': ['Gondophernes (c. 20–46 CE): Takht-i-Bahi inscription (Peshawar); by Christian tradition St Thomas visited his court to preach Christianity.'] },
        } },
      { id: 'kushana', name: 'Kushanas', start: 30, end: 375, title: 'Kushanas (Yuezhi), c. 30–375 CE',
        summary: 'A branch of the Yuezhi from Chinese Central Asia; Kanishka’s empire ran from Central Asia to the Ganga valley.',
        map: { extent: [[62, 33], [66, 38.5], [74, 39], [76, 35.5], [79, 30.5], [84, 26.5], [82, 25], [77.5, 25.2], [72, 24.5], [68, 24.5], [64, 27], [62, 33]], places: [['Purushapura', 71.57, 34.01, 'capital'], ['Mathura', 77.67, 27.49, 'capital'], ['Begram', 69.3, 35.0, 'city'], ['Rabatak', 68.75, 36.32, 'site'], ['Sarnath', 83.02, 25.38, 'site'], ['Kundalvana', 74.8, 34.1, 'site'], ['Kashgar', 75.99, 39.47, 'city']] },
        dims: {
          political: { 'Kings': ['Kujula Kadphises (Kadphises I): founder; copper coins in imitation of Roman ones.', 'Vima Takto and Vima Kadphises (Kadphises II): large gold coins; devotee of Shiva (Maheshvara on coins).', 'Kanishka (c. 78–101 CE; accession = Saka era 78 CE): capitals Purushapura and Mathura; conquered Kashmir, Kashgar, Yarkand, Khotan (lost first to the Chinese general Pan Chao, then won); Fourth Buddhist Council in Kashmir; patron of Mahayana; built a great stupa at Peshawar.', 'Huvishka (Mathura), Vasudeva I (Indian name; worshipper of Shiva): the last great Kushana. Kushana power declined in the 3rd c. under Sasanian pressure.'] },
          religion: { 'Religion': ['Kanishka’s coins show Greek, Persian, Hindu and Buddhist deities (Buddha, Shiva, Mithra, Helios): eclecticism.'] },
        } },
    ],
  },

  // ------------------------------------------------------------------ SATAVAHANAS
  {
    id: 'satavahana', name: 'Satavahanas', short: 'Satavahanas', era: 'ancient', lane: 'south', start: -60, end: 225, color: '#16a34a',
    capital: 'Pratishthana (Paithan); Amaravati / Dhanyakataka', founder: 'Simuka', ncert: ['t1c2', 't1c4'],
    summary: 'The first great Deccan empire (called Andhras in the Puranas): land grants to Brahmanas and Buddhists, matronymics, Prakrit inscriptions, a flourishing Roman trade, and the art of Amaravati.',
    map: { extent: [[72.6, 21.5], [76.5, 22.5], [80.5, 20.5], [83.5, 18.2], [81.2, 15.5], [79, 14.5], [76.5, 15.0], [74, 15.6], [73, 17.5], [72.6, 21.5]], places: [['Pratishthana (Paithan)', 75.38, 19.48, 'capital'], ['Amaravati (Dhanyakataka)', 80.36, 16.57, 'capital'], ['Nasik', 73.79, 19.99, 'site'], ['Naneghat', 73.68, 19.29, 'site'], ['Karle', 73.47, 18.78, 'temple'], ['Kanheri', 72.91, 19.21, 'temple'], ['Nagarjunakonda', 79.3, 16.52, 'site'], ['Kalyan', 73.13, 19.24, 'port'], ['Sopara', 72.82, 19.42, 'port'], ['Bharuch', 72.97, 21.7, 'port'], ['Ter', 76.0, 18.32, 'city']] },
    dims: {
      political: {
        'Rulers': ['Simuka (founder; overthrew the Kanvas).', 'Satakarni I: performed Ashvamedha and Rajasuya; queen Naganika’s Naneghat inscription records his deeds.', 'Hala (17th king): compiled the Gathasaptashati (Prakrit love poems).', 'Gautamiputra Satakarni (c. 106–130 CE): the greatest. Destroyed the Shakas, Yavanas and Pahlavas; defeated Nahapana of the Kshaharatas and restruck his coins. His mother Gautami Balashri’s Nasik inscription calls him “ekabrahmana” (unique Brahmana), destroyer of the Kshatriyas, and says “his horses drank the water of the three seas”.', 'Vashishthiputra Pulumayi: shifted focus to Andhra; Amaravati.', 'Yajna Sri Satakarni (c. 165–194): last great king; coins with a ship motif show sea trade. Succeeded by the Ikshvakus (Nagarjunakonda) and others.'],
      },
      admin: { 'Administration': ['Districts called aharas under amatyas; military camps (kataka, skandhavara). Feudatories: maharathis and mahabhojas, mahasenapatis.', 'Village under gaulmika (head of a military regiment of 9 chariots, 9 elephants, 25 horses, 45 foot soldiers).', 'First to give tax-free land grants (brahmadeya) to Brahmanas and Buddhist monks: beginnings of feudal tendencies.'] },
      economy: { 'Economy': ['Coins of lead (largest number), potin, copper, bronze and silver.', 'Brisk trade with Rome through Bharuch (Barygaza), Sopara, Kalyan; guilds (shrenis) gave donations and acted as banks.', 'Craftsmen and merchants donated to monasteries.'] },
      society: { 'Society': ['Matronymics: kings named after their mothers (Gautamiputra, Vashishthiputra), yet succession was patrilineal and the family patriarchal.', 'Kings claimed Brahmana status and upheld the varna order; inter-marriage with Shakas (a Brahmanised society absorbing foreigners).', 'Women held property and made religious donations.'] },
      religion: { 'Religion': ['Vedic sacrifices by the kings; Vaishnava (Krishna, Vasudeva) and Shaiva worship; generous support of Buddhism (Mahasanghika).'] },
      art: { 'Architecture': ['Rock-cut chaityas and viharas in the Western Ghats: Karle (largest chaitya), Bhaja, Kondane, Nasik, Kanheri, Junnar, Pitalkhora, Ajanta (early caves 9, 10).', 'Amaravati stupa (white marble, narrative reliefs: Amaravati school) and Nagarjunakonda (Ikshvakus).', 'Gateways (toranas) of the Sanchi stupa: an inscription credits the ivory carvers of Vidisha under Satakarni.'] },
      literature: { 'Language': ['Official language Prakrit, script Brahmi. Gathasaptashati (Hala); Gunadhya’s Brihatkatha in Paishachi Prakrit; Sarvavarman’s Katantra grammar.'] },
      sources: { 'Inscriptions': ['Naneghat (Naganika), Nasik (Gautami Balashri), Karle, Amaravati inscriptions; Puranas list 30 rulers.'] },
      terms: { Brahmadeya: 'Land granted tax-free to Brahmanas', Gaulmika: 'Village head of a military unit', Ahara: 'District', Amatya: 'Minister / district officer', Ekabrahmana: 'Title of Gautamiputra Satakarni' },
      exam: { 'Pointers': ['First Indian rulers to make land grants to Brahmanas and Buddhists (with administrative rights).', 'Coins with ships: Yajna Sri Satakarni.', 'Nasik prashasti of Gautami Balashri for Gautamiputra Satakarni.'] },
    },
  },

  // ------------------------------------------------------------------ KHARAVELA
  {
    id: 'early-kalinga', name: 'Kalinga in the Nanda and Mauryan period', short: 'Early Kalinga',
    era: 'ancient', lane: 'east', start: -345, end: -261, color: '#1585a6',
    summary: 'This timeline span marks the Nanda and Mauryan encounters with Kalinga.',
    dims: {
      political: {
        'Nanda and Mauryan encounters': [
          'The later Hathigumpha inscription records a canal associated with a Nanda ruler.',
          'Ashoka’s Major Rock Edict XIII records his conquest of Kalinga in his eighth regnal year and his remorse over its human cost.',
        ],
      },
    },
  },
  {
    id: 'kalinga', name: 'Kalinga under the Chedis (Mahameghavahanas)', short: 'Kharavela', era: 'ancient', lane: 'south', start: -50, end: 10, color: '#0891b2',
    capital: 'Kalinganagari (near Bhubaneswar, Sisupalgarh)', founder: 'Mahameghavahana', ncert: ['t1c2'],
    summary: 'Kharavela’s Hathigumpha inscription is the main source: a Jain king who fought the Satavahanas, Magadha and the Tamil kingdoms.',
    map: { extent: [[83, 22.3], [87.4, 21.8], [86.2, 19.7], [84.8, 19.0], [82.6, 18.3], [82, 20.5], [83, 22.3]], places: [['Udayagiri–Khandagiri (Hathigumpha)', 85.78, 20.26, 'site'], ['Sisupalgarh', 85.86, 20.22, 'capital'], ['Dhauli', 85.84, 20.19, 'site']] },
    dims: {
      political: { 'Kharavela': ['Third ruler of the Chedi (Mahameghavahana) dynasty, 1st c. BCE.', 'Hathigumpha inscription (Udayagiri caves, Prakrit, Brahmi) gives year-by-year deeds: fought Satakarni of the Satavahanas, invaded Magadha (brought back the Kalinga Jina image taken by the Nandas), defeated a confederacy of Tamil states, and repaired a canal first dug by a Nanda king.'] },
      religion: { 'Religion': ['Jain; excavated the Udayagiri–Khandagiri caves for Jain monks (Rani Gumpha, Hathi Gumpha). Tolerant of all sects.'] },
      exam: { 'Pointers': ['Hathigumpha inscription mentions the Nandas: earliest epigraphic reference to them.'] },
    },
  },

  // ------------------------------------------------------------------ SANGAM AGE
  {
    id: 'sangam', name: 'Sangam Age: Cheras, Cholas and Pandyas', short: 'Sangam Age', era: 'ancient', lane: 'south', start: -300, end: 300, color: '#059669',
    capital: 'Vanji/Karur (Chera), Uraiyur & Puhar (Chola), Madurai (Pandya)', founder: 'Tamil chiefdoms (muvendar: three crowned kings)', ncert: ['t1c2', 't1c3'],
    summary: 'The age of the Tamil literary academies (Sangams) at Madurai under Pandya patronage. Three crowned kingdoms, chieftains (velir), a heroic poetry and a booming Roman trade.',
    map: { extent: [[74.8, 12.8], [80.3, 13.5], [79.9, 10.3], [78.2, 8.1], [77.2, 8.1], [76.2, 10.3], [75.3, 11.9], [74.8, 12.8]], places: [['Madurai (Pandya)', 78.12, 9.93, 'capital'], ['Korkai', 78.07, 8.63, 'port'], ['Uraiyur (Chola)', 78.68, 10.82, 'capital'], ['Puhar (Kaveripattinam)', 79.85, 11.14, 'port'], ['Vanji / Karur (Chera)', 78.08, 10.96, 'capital'], ['Muziris (Muchiri)', 76.21, 10.15, 'port'], ['Tondi', 79.02, 9.74, 'port'], ['Arikamedu', 79.82, 11.9, 'port'], ['Kodumanal', 77.51, 11.11, 'site'], ['Keeladi', 78.18, 9.86, 'site']] },
    dims: {
      political: {
        'Three kingdoms': ['Cheras (Kerala): emblem bow; capital Vanji (Karur); ports Muziris (Muchiri) and Tondi. Kings (sung in Padirruppattu): Udiyanjeral (Perunchoru Udiyan, famed for feasts; legend says he fed both armies at Kurukshetra); his son Nedunjeral Adan, “Imayavaramban” (whose border is the Himalaya); Senguttuvan, the Red Chera, who started the Pattini (Kannagi) cult and marched north according to Silappadikaram, with Gajabahu I of Sri Lanka at the consecration; Perumcheral Adan, wounded at Venni, starved himself to death; Kanaikkal Irumporai, captured by Kochenganan.', 'Cholas: emblem tiger; capital Uraiyur (famous for cotton), port Puhar (Kaveripattinam). Elara (Ellalan) ruled Anuradhapura in Sri Lanka (c. 205–161 BCE) until killed by Dutthagamani. Karikala (c. 2nd c. CE), son of Ilanjetcenni: Battle of Venni against the Chera and Pandya kings and eleven Velir chiefs; built the Kallanai (Grand Anicut) on the Kaveri; Pattinappalai describes Puhar. Civil war of Nalankilli and Nedunkilli; Kochenganan won the Battle of Kalumalam (Kalavali by Poygaiyar) and became a Shaiva saint.', 'Pandyas: emblem fish (carp); capital Madurai, pearl fishery at Korkai (Megasthenes mentions Pandya pearls); patrons of the Sangams. Mudukudumi Peruvaludi performed Vedic sacrifices (Velvikudi plates). Nedunjeliyan I (Aryappadai Kadanta) executed Kovalan in Silappadikaram. Nedunjeliyan won the Battle of Talaiyalanganam against the Chera and Chola kings and five Velir chiefs; praised in Maduraikanchi (Mangudi Marudanar) and Nedunalvadai (Nakkirar).'],
        'Chieftains': ['Velir: hill chiefs (seven patrons, kadai ezhu vallal), e.g. Pari, Kari, Ori.'],
      },
      admin: { 'Polity': ['Hereditary monarchy; king (ko, mannan, vendan) assisted by a council of five (aimperunguzhu: ministers, priests, generals, envoys, spies) and eight groups (enperayam).', 'Land tax karai; tribute irai; customs ulgu; war booty a major source.', 'Kingdom → mandalam → nadu → ur (village); pattinam (coastal town), puhar (harbour).'] },
      economy: { 'Economy': ['Agriculture: rice, sugarcane, cotton, pepper, ginger, turmeric, cinnamon; Kaveri delta rich.', 'Roman trade at its height: pepper (“yavanapriya”), pearls, ivory, muslin, precious stones exported; gold and silver coins, wine and pottery imported. Roman coins found in hoards; Arikamedu was an Indo-Roman trading station; a Roman temple of Augustus at Muziris (Peutinger Table).', 'Weaving at Uraiyur; Periplus describes the ports.'] },
      society: {
        'Tinai (five landscapes)': ['Kurinji (hills: hunting), Mullai (pastoral forest: cattle), Marutam (agricultural plains), Neytal (coast: fishing, salt), Palai (arid: robbery). Each has its own deity and mood of poetry.'],
        'Social classes': ['Arasar (rulers), Vellalar (rich peasants: landowners), Uzhavar (ploughmen), Kadaisiyar (agricultural labourers), Panar and Viraliyar (bards and dancers), Pulaiyar (rope-makers, lowly).', 'Hero stones (nadukal) for warriors who died in battle.', 'Women poets (Avvaiyar, Nachchellai, Kakkaipadiniyar); sati existed; courtesans.'],
      },
      religion: { 'Religion': ['Murugan (Seyon) the chief deity; Mayon (Vishnu), Vendan (Indra), Varunan, Korravai (war goddess); worship of heroes; Vedic rites in some courts.'] },
      literature: {
        'The three Sangams': ['First Sangam: at Then Madurai under Agastya (no works survive). Second: at Kapadapuram, under Tolkappiyar (Tolkappiyam survives). Third: at Madurai, under Nakkirar (most surviving works).'],
        'Works': ['Tolkappiyam (Tolkappiyar): grammar and poetics.', 'Ettutogai (Eight Anthologies: Ainkurunuru, Kuruntogai, Narrinai, Akananuru, Purananuru, Kalittogai, Paripadal, Padirruppattu) and Pattuppattu (Ten Idylls: includes Maduraikanchi, Pattinappalai on Puhar).', 'Akam (love) and Puram (war, heroism) poems.', 'Pathinenkilkanakku (18 minor works): Tirukkural by Tiruvalluvar (ethics; the “Tamil Veda”), Naladiyar.', 'Epics (post-Sangam): Silappadikaram (Ilango Adigal; Kannagi and Kovalan), Manimekalai (Sittalai Sattanar; Buddhist; sequel), Jivaka Chintamani (Tiruttakkadevar; Jain), Valayapathi, Kundalakesi.'],
      },
      terms: { Muvendar: 'The three crowned kings: Chera, Chola, Pandya', Velir: 'Chieftains', Tinai: 'Landscape / eco-zone of Sangam poetry', Nadukal: 'Hero stone', Akam: 'Inner: love poetry', Puram: 'Outer: heroic poetry', Ur: 'Village', Pattinam: 'Coastal town' },
      exam: { 'Pointers': ['Grand Anicut (Kallanai) on the Kaveri: Karikala Chola.', 'Venni: Karikala Chola. Talaiyalanganam: Pandya Nedunjeliyan. Imayavaramban: Chera Nedunjeral Adan. Pattini cult: Senguttuvan.', 'Elara, a Chola, ruled Anuradhapura until killed by Dutthagamani (Mahavamsa).', 'Muziris: Chera port; pepper trade with Rome.', 'Tirukkural belongs to the Eighteen Minor Works.', 'Ashoka’s RE 2 and 13 and Kharavela’s inscription mention the Tamil kingdoms.'] },
    },
  },

  // ------------------------------------------------------------------ GUPTAS
  {
    id: 'gupta', name: 'Gupta Empire', short: 'Guptas', era: 'ancient', lane: 'north', start: 319, end: 550, color: '#ea580c',
    capital: 'Pataliputra; Ujjayini (second capital under Chandragupta II)', founder: 'Sri Gupta; empire by Chandragupta I', ncert: ['t1c2', 't1c4'],
    summary: 'Often called the classical age: a strong north Indian empire, abundant gold coinage, the Nagara temple’s beginnings, Ajanta, Kalidasa, Aryabhata and the Puranic religion.',
    map: {
      extent: GUPTA_EXT,
      places: [['Pataliputra', 85.14, 25.6, 'capital'], ['Ujjayini', 75.78, 23.18, 'capital'], ['Prayag (Allahabad pillar)', 81.88, 25.43, 'site'], ['Mehrauli iron pillar', 77.18, 28.52, 'site'], ['Udayagiri caves', 77.77, 23.54, 'temple'], ['Deogarh', 78.24, 24.53, 'temple'], ['Bhitargaon', 80.27, 26.24, 'temple'], ['Sanchi temple 17', 77.74, 23.48, 'temple'], ['Nalanda', 85.44, 25.14, 'site'], ['Eran', 78.2, 24.09, 'site'], ['Bhitari', 83.57, 25.56, 'site'], ['Junagadh', 70.46, 21.52, 'site'], ['Sarnath', 83.02, 25.38, 'temple'], ['Tamralipti', 87.92, 22.3, 'port']],
    },
    dims: {
      admin: {
        'Structure': ['Kings took grand titles: maharajadhiraja, parameshvara, parama-bhattaraka; divinity claimed (compared with gods). Hereditary but not strictly by primogeniture.', 'Council of ministers (mantri-parishad); offices often hereditary: kumaramatya (key officers), sandhivigrahika (minister of peace and war; Harishena under Samudragupta), mahadandanayaka (chief justice/general), mahabaladhikrita (commander-in-chief), mahapratihara (chief of the palace guard).', 'Provinces (bhukti) under uparika; districts (vishaya) under vishayapati; village under gramika / gramadhyaksha. Town councils with a nagarashreshthi (guild head), sarthavaha (caravan leader), prathama-kulika (chief artisan) and prathama-kayastha (chief scribe) at Kotivarsha (Bengal).', 'Large areas held by feudatories (samantas); land grants to Brahmanas with administrative and fiscal rights (agrahara): decentralisation.'],
        'Military and law': ['Smaller standing army than the Mauryas; feudatories supplied troops. Cavalry and archers important.', 'Law books: Yajnavalkya, Narada, Brihaspati, Katyayana smritis; civil and criminal law clearly separated for the first time. Lighter punishments (Fa-Hien: mostly fines; no death penalty).'],
        'Military officers (Gupta)': ['Mahabaladhikrita (commander-in-chief), Pilupati (head of elephants), Ashvapati (head of cavalry), Narapati (head of infantry), Ranabhandagarika (in charge of military stores).'],
      },
      economy: {
        'Agriculture and land': ['Land revenue one-fourth to one-sixth; taxes: bhaga, bhoga, kara, hiranya, uparikara (extra tax), udranga. Vishti (forced labour) appears.', 'Land types (Amarakosha): kshetra (cultivable), khila (uncultivated), aprahata (forest), vastu (habitable), gopata sarah (pasture). Officers: pustapala (record keeper).', 'Land measures: nivartana, kulyavapa and dronavapa.'],
        'Coins and trade': ['Gupta gold coins called dinara (from Roman denarius): most numerous in Indian history, though less pure than Kushana. Archer type, battle-axe type, tiger-slayer, lion-slayer, lyrist type (Samudragupta playing the veena), Ashvamedha type, king-and-queen type (Chandragupta I and Kumaradevi). Silver coins after conquering the Shakas (Chandragupta II).', 'Long-distance trade declined after the 3rd c. CE (fall of Rome); trade with South-East Asia and China rose; Tamralipti main eastern port.', 'Guilds powerful; seals at Vaishali and Bhita.'],
      },
      society: { 'Society': ['Proliferation of castes (absorption of foreigners and tribes); Brahmana supremacy; land grants created a landed class.', 'Untouchability intensified: Fa-Hien says Chandalas lived outside villages and struck a piece of wood to announce themselves.', 'Women’s position declined: child marriage, Swayamvara faded; first evidence of sati at Eran (510 CE, Bhanugupta’s general Goparaja’s wife). Women could own stridhana. Prabhavati Gupta ruled as regent of the Vakatakas.', 'Kayasthas (scribes) emerge as a group.'] },
      religion: { 'Religion': ['Brahmanical (Puranic) Hinduism: Bhagavatism (Vishnu and avatars; Garuda emblem of the Guptas), Shaivism; image worship and temples; bhakti.', 'Puranas reached their present form; Mahabharata and Ramayana finalised.', 'Buddhism still patronised: Nalanda founded by Kumaragupta I; Sarnath school of art. Jain council at Vallabhi (512).'] },
      art: {
        'Temples': ['Beginning of structural temples: flat-roofed square shrines with a porch (Sanchi temple 17, Tigawa Kankali Devi).', 'Dashavatara temple at Deogarh (UP): earliest Nagara temple with a shikhara; panels of Sheshashayi Vishnu, Gajendramoksha, Nara-Narayana.', 'Bhitargaon (Kanpur): brick temple with terracotta panels. Parvati temple (Nachna-Kuthara).'],
        'Caves and sculpture': ['Udayagiri caves (Vidisha): Varaha (boar) panel lifting the earth goddess; Chandragupta II’s inscription.', 'Sarnath school: transparent drapery, serene seated Buddha in dharmachakra mudra (cream sandstone). Sultanganj copper Buddha (Bihar).', 'Ajanta caves 16, 17, 19 and paintings (Vakataka patronage; Padmapani Bodhisattva, Dying Princess); Bagh caves (MP) paintings.', 'Mehrauli iron pillar (Delhi): of King Chandra (Chandragupta II), rust-free metallurgy.'],
      },
      literature: {
        'Literature': ['Kalidasa (court of Chandragupta II): Abhijnanashakuntalam, Malavikagnimitram, Vikramorvashiyam (plays); Raghuvamsha, Kumarasambhava (epics); Meghaduta, Ritusamhara (lyrics). In his plays upper-caste characters speak Sanskrit and women and commoners Prakrit.', 'Vishakhadatta: Mudrarakshasa, Devichandraguptam. Shudraka: Mrichchhakatikam (The Little Clay Cart; romance of Charudatta and Vasantasena). Bhasa: Svapnavasavadattam (13 plays found 1912). Vishnu Sharma: Panchatantra. Amarasimha: Amarakosha (lexicon). Harishena: Allahabad prashasti.', 'Dandin (Kavyadarsha, Dashakumaracharita) and Bharavi (Kiratarjuniya) follow slightly later.'],
        'Science': ['Aryabhata (Aryabhatiya, 499 CE): earth rotates on its axis; eclipses explained; value of pi (3.1416); place-value notation.', 'Varahamihira: Pancha-siddhantika, Brihat Samhita (encyclopaedia), Brihat Jataka.', 'Brahmagupta (Brahmasphuta Siddhanta, 628): rules for zero; gravity idea.', 'Medicine: Vagbhata (Ashtanga Hridaya); Palakapya (Hastyayurveda: elephants); Dhanvantari.'],
        'Navaratnas (tradition) of Vikramaditya': ['Kalidasa, Amarasimha, Varahamihira, Dhanvantari, Kshapanaka, Shanku, Vetala Bhatta, Ghatakarpara, Vararuchi.'],
      },
      sources: { 'Sources': ['Allahabad pillar inscription (Harishena), Mehrauli iron pillar, Udayagiri, Mathura, Sanchi inscriptions of Chandragupta II, Bhitari and Junagadh inscriptions of Skandagupta, Eran inscription.', 'Fa-Hien (399–414 CE) visited during Chandragupta II’s reign: describes a peaceful, prosperous Magadha, few punishments, free hospitals, Chandalas, and that people did not kill animals or drink wine; he never names the king.', 'Coins, seals, Puranas, Kalidasa.'] },
      terms: { Dinara: 'Gupta gold coin', Agrahara: 'Tax-free land granted to Brahmanas', Bhukti: 'Province', Vishaya: 'District', Vishti: 'Forced labour', Uparikara: 'Additional tax on temporary tenants', Sandhivigrahika: 'Minister of peace and war', Kumaramatya: 'High officer cadre', Samanta: 'Feudatory chief', Prashasti: 'Panegyric inscription' },
      exam: { 'Pointers': ['Most gold coins: Guptas; purest gold coins: Kushanas.', 'Earliest evidence of sati: Eran inscription (510).', 'Deogarh Dashavatara temple: earliest Nagara shikhara.', 'Was it a “golden age”? Prosperity for elites, but decline of towns and trade, rise of feudalism and untouchability (R. S. Sharma).'] },
    },
    parts: [
      { id: 'cg1', name: 'Chandragupta I', start: 319, end: 335, title: 'Chandragupta I (c. 319–335)',
        summary: 'First “maharajadhiraja”; Gupta era begins 319–20 CE.',
        dims: { political: { 'Reign': ['Married Kumaradevi, a Licchavi princess: the marriage raised Gupta prestige (king-and-queen gold coins; Samudragupta calls himself “Licchavi-dauhitra”).', 'Started the Gupta era (319–320 CE). Ruled Magadha, Saketa and Prayag.'] } } },
      { id: 'samudragupta', name: 'Samudragupta', start: 335, end: 375, title: 'Samudragupta (c. 335–375)',
        summary: 'The great conqueror: “Napoleon of India” (V. A. Smith). His campaigns are recorded in the Allahabad prashasti by Harishena.',
        map: { extent: GUPTA_EXT, places: [['Pataliputra', 85.14, 25.6, 'capital'], ['Prayag pillar', 81.88, 25.43, 'site'], ['Eran', 78.2, 24.09, 'site'], ['Kanchi (Vishnugopa)', 79.7, 12.83, 'city'], ['Pishtapura', 82.25, 17.11, 'city'], ['Devarashtra', 83.3, 17.9, 'city']] },
        dims: {
          political: { 'Campaigns (Allahabad prashasti)': ['Aryavarta (north): uprooted 9 kings (incl. Achyuta, Nagasena, Ganapatinaga) and annexed their land: prasabhoddharana policy.', 'Dakshinapatha (south): defeated 12 kings (incl. Mahendra of Kosala, Vyaghraraja of Mahakantara, Vishnugopa of Kanchi, Hastivarman of Vengi) and reinstated them: grahana-moksha-anugraha (capture, release, favour).', 'Forest kings (atavika rajyas) made servants.', 'Frontier kingdoms (Samatata, Davaka, Kamarupa, Nepal, Kartripura) and nine republics (Malavas, Arjunayanas, Yaudheyas, Madrakas, Abhiras, etc.) paid tribute.', 'Foreign: Daivaputra Shahi Shahanushahi (Kushanas), Shakas and Simhala (Sri Lanka) sent gifts; King Meghavarna of Sri Lanka asked permission to build a monastery at Bodh Gaya.', 'Performed the Ashvamedha (Ashvamedha-type coins).'] },
          art: { 'Personality': ['Called “Kaviraja” (king of poets); lyrist-type coins show him playing the veena. Patron of Vasubandhu (Buddhist scholar).'] },
          sources: { 'Allahabad pillar': ['Composed by Harishena (sandhivigrahika) in Sanskrit, engraved on Ashoka’s pillar at Kaushambi (later moved to Allahabad).'] },
        } },
      { id: 'cg2', name: 'Chandragupta II', start: 375, end: 415, title: 'Chandragupta II Vikramaditya (c. 375–415)',
        summary: 'Conquered the Western Kshatrapas, opening the western sea trade; Ujjayini as a second capital; Fa-Hien’s visit; Kalidasa at court.',
        dims: {
          political: { 'Reign': ['Ramagupta (elder brother) is said to have surrendered his queen Dhruvadevi to a Shaka king; Chandragupta killed the Shaka and married her (Devichandraguptam).', 'Defeated Rudrasimha III, ending Shaka rule in western India (c. 395–409); Ujjayini made a second capital; took the title “Shakari” and “Vikramaditya”; issued silver coins in the Shaka style.', 'Matrimonial alliances: married Kuberanaga (Naga princess); his daughter Prabhavati Gupta married the Vakataka Rudrasena II and ruled as regent.', 'Mehrauli iron pillar (King Chandra) records victories in Vanga and beyond the Indus (Vahlikas).'] },
          sources: { 'Fa-Hien': ['Came by land and returned by sea via Sri Lanka; studied at Pataliputra; wrote Fo-kwo-ki (Record of Buddhist Kingdoms).'] },
        } },
      { id: 'kumaragupta', name: 'Kumaragupta I', start: 415, end: 455, title: 'Kumaragupta I (c. 415–455)',
        summary: 'Long, peaceful reign; founded Nalanda; first Huna pressure and the Pushyamitras.',
        dims: { political: { 'Reign': ['Titles Mahendraditya; performed an Ashvamedha. Peacock-type coins (Kartikeya).', 'Founded Nalanda Mahavihara.', 'Late in his reign the Pushyamitras attacked; Skandagupta defended the empire.'] } } },
      { id: 'skandagupta', name: 'Skandagupta', start: 455, end: 467, title: 'Skandagupta (c. 455–467)',
        summary: 'Repelled the Hunas; the last great Gupta.',
        invasion: 'huns',
        dims: {
          political: { 'Reign': ['Beat back the Hunas (Bhitari pillar inscription); took the title Vikramaditya.', 'His governor Parnadatta and Chakrapalita repaired the Sudarshana lake again (Junagadh inscription, 455–58).', 'Debasement of gold coins began: financial strain.'] },
        } },
      { id: 'later-gupta', name: 'Decline', start: 467, end: 550, title: 'Later Guptas and decline (467–550)',
        summary: 'Huna invasions, feudatories breaking away and loss of revenue end the empire.',
        dims: {
          political: { 'Decline': ['Budhagupta, Narasimhagupta Baladitya (humbled Mihirakula by tradition), Bhanugupta (Eran 510), Vishnugupta (last, c. 550).', 'Rise of independent feudatories: Maukharis (Kannauj), Maitrakas (Vallabhi), Later Guptas (Magadha), Pushyabhutis (Thanesar), Yashodharman (Malwa), Gaudas (Bengal).', 'Causes: Huna invasions, weak successors, land grants weakening central control, decline in trade (fall of Rome) and debased coinage, Buddhist leanings of some kings (debated).'] },
        } },
    ],
  },

  // ------------------------------------------------------------------ VAKATAKAS
  {
    id: 'vakataka', name: 'Vakatakas', short: 'Vakatakas', era: 'ancient', lane: 'south', start: 250, end: 500, color: '#65a30d',
    capital: 'Nandivardhana (Nagpur), Pravarapura; Vatsagulma (Basim branch)', founder: 'Vindhyashakti', ncert: ['t1c4'],
    summary: 'Brahmana dynasty of the Deccan, close allies of the Guptas; the Vatsagulma branch patronised the later Ajanta caves.',
    map: { extent: [[74.5, 22.3], [80.5, 22.2], [81.5, 19.5], [78.5, 18.3], [75, 19], [74.5, 22.3]], places: [['Nandivardhana', 79.33, 21.4, 'capital'], ['Vatsagulma (Washim)', 77.13, 20.11, 'capital'], ['Ajanta', 75.7, 20.55, 'temple'], ['Ramtek', 79.33, 21.4, 'temple']] },
    dims: {
      political: { 'Rulers': ['Vindhyashakti (founder), Pravarasena I (the only Vakataka to take the title samrat; four Ashvamedhas).', 'Rudrasena II married Prabhavati Gupta, daughter of Chandragupta II; after his death she ruled as regent: strong Gupta influence.', 'Pravarasena II: founded Pravarapura; wrote Setubandha (Prakrit poem on Rama).', 'Harishena (Vatsagulma branch, c. 475–500): his minister Varahadeva excavated Ajanta cave 16; caves 16, 17, 19 and many others built under him.'] },
      art: { 'Ajanta': ['Second phase of Ajanta (5th c.): chaitya 19 and 26, viharas 1, 2, 16, 17. Paintings in fresco-secco (tempera): Padmapani Bodhisattva, Mahajanaka Jataka, Dying Princess (cave 16).'] },
      literature: { 'Literature': ['Setubandha / Ravanavaho by Pravarasena II. Kalidasa is said to have spent time at the Vakataka court (Vidarbha in Meghaduta).'] },
      exam: { 'Pointers': ['Ajanta’s later caves: Vakataka king Harishena’s reign. Ajanta discovered by John Smith (1819).'] },
    },
  },

  // ------------------------------------------------------------------ HUNAS
  {
    id: 'hunas', name: 'Huna invasions', short: 'Hunas', era: 'ancient', lane: 'foreign', start: 455, end: 530, color: '#b91c1c',
    capital: 'Sakala (Sialkot)', founder: 'Toramana, Mihirakula', ncert: [], invasion: 'huns',
    summary: 'The Hephthalites (White Huns) from Central Asia invaded Gupta India; Skandagupta stopped them, but by 500 they held the NW and Malwa until Yashodharman broke them.',
    map: { extent: [[64, 33], [67, 37], [73, 36.5], [76, 33], [75.5, 30], [77, 26], [78.6, 24], [75, 23.5], [72, 27], [68, 28], [64, 33]], places: [['Sakala', 74.53, 32.49, 'capital'], ['Gandhara', 71.5, 34.0, 'city'], ['Eran', 78.2, 24.09, 'site'], ['Mandsaur', 75.07, 24.07, 'battle'], ['Gwalior', 78.17, 26.22, 'site']] },
    dims: {
      political: { 'Rulers': ['Toramana (c. 500): conquered Punjab, Rajasthan and Malwa (Eran boar inscription).', 'Mihirakula (c. 515–540): capital Sakala; Gwalior inscription; Kalhana and Xuanzang describe his cruelty and persecution of Buddhists; defeated by Yashodharman (Mandsaur, c. 528) and by Narasimhagupta.'] },
      society: { 'Effects': ['Destroyed Taxila and many Buddhist monasteries; weakened the Guptas; Huna groups absorbed into society, possibly ancestors of some Rajput clans.'] },
    },
  },

  // ------------------------------------------------------------------ HARSHA
  {
    id: 'harsha', name: 'Pushyabhutis and Harshavardhana', short: 'Harsha', era: 'ancient', lane: 'north', start: 550, end: 647, color: '#db2777',
    capital: 'Thanesar, then Kannauj', founder: 'Pushyabhuti; Prabhakaravardhana raised its power', ncert: ['t1c4'],
    summary: 'Harsha (606–647) reunited much of North India; known from Banabhatta’s Harshacharita and Xuanzang’s travel record.',
    map: { extent: [[74, 31.8], [78.5, 31], [83, 28], [88.5, 26.5], [88, 23.5], [85, 22.5], [81.5, 23.2], [78, 23.5], [75.5, 25.5], [74, 31.8]], places: [['Thanesar', 76.83, 29.97, 'capital'], ['Kannauj', 79.92, 27.05, 'capital'], ['Prayag (Kumbh assembly)', 81.88, 25.43, 'site'], ['Narmada (defeat by Pulakeshin II)', 76.0, 22.2, 'battle'], ['Nalanda', 85.44, 25.14, 'site'], ['Karnasuvarna (Shashanka)', 88.2, 24.1, 'city'], ['Kamarupa', 91.7, 26.15, 'city'], ['Vallabhi', 71.88, 21.89, 'city'], ['Banskhera', 79.5, 28.0, 'site'], ['Madhuban', 83.55, 26.15, 'site']] },
    dims: {
      political: { 'Reign': ['Prabhakaravardhana fought the Hunas; his daughter Rajyashri married the Maukhari Grahavarman of Kannauj.', 'Devagupta of Malwa killed Grahavarman; Rajyavardhana (Harsha’s brother) was treacherously killed by Shashanka of Gauda; Harsha became king at 16 (606 CE: start of the Harsha era), rescued Rajyashri and made Kannauj his capital.', 'Allied with Bhaskaravarman of Kamarupa against Shashanka; took Bengal after Shashanka’s death.', 'Defeated on the Narmada by Pulakeshin II of the Chalukyas (c. 618–619; Aihole inscription by Ravikirti): the Narmada became the southern boundary.', 'Called “Sakalottarapathanatha” (lord of all the north). Died 647 without heir; the empire broke up.'] },
      admin: { 'Administration': ['Similar to the Guptas but more feudal: officials paid by land grants; samantas and mahasamantas.', 'Land revenue one-sixth. Banskhera and Madhuban copper plates.', 'Xuanzang notes roads were unsafe (he was robbed) and that punishments were severe (mutilation).'] },
      economy: { 'Economy': ['Decline of trade and towns; fewer coins; self-sufficient village economy; feudal land grants.'] },
      religion: { 'Religion': ['Early a Shaiva (sun and Shiva worship), later inclined to Mahayana Buddhism under Xuanzang’s influence.', 'Kannauj assembly (643) in Xuanzang’s honour, attended by 20 kings.', 'Prayag assembly (every five years, Mahamoksha-parishad): he gave away all his wealth; the origin of the Kumbh tradition is linked by some to this.', 'Generous to Nalanda (revenues of 100 villages, later 200).'] },
      literature: { 'Literature': ['Harsha wrote three Sanskrit plays: Ratnavali, Priyadarshika, Nagananda (Buddhist theme).', 'Banabhatta (court poet): Harshacharita (biography) and Kadambari. Also Mayura (Suryashataka) and Matanga Divakara.'] },
      sources: { 'Xuanzang (Hiuen Tsang)': ['Visited 630–645; the “Prince of Pilgrims”; studied at Nalanda under Shilabhadra; wrote Si-yu-ki (Records of the Western World). Describes Indian society, cities, Buddhism and Harsha’s court; Kannauj and Prayag assemblies.', 'I-tsing (671–695) also visited Nalanda after Harsha.'] },
      exam: { 'Pointers': ['Harsha was defeated by Pulakeshin II (Aihole inscription).', 'Harshacharita: Banabhatta. Harsha era: 606 CE.', 'Harsha’s plays: Ratnavali, Priyadarshika, Nagananda.'] },
    },
  },

  // ------------------------------------------------------------------ PALLAVAS
  {
    id: 'pallava', name: 'Pallavas of Kanchi', short: 'Pallavas', era: 'ancient', lane: 'south', start: 275, end: 897, color: '#0f766e',
    capital: 'Kanchipuram', founder: 'Simhavishnu (imperial Pallavas, c. 575)', ncert: ['t1c4'],
    summary: 'Rulers of Tondaimandalam who fought the Chalukyas for two centuries and created Dravidian architecture: from rock-cut mandapas and rathas at Mamallapuram to the structural Shore and Kailasanatha temples.',
    map: { extent: [[78.6, 14.3], [80.2, 14.5], [80.3, 12.6], [79.8, 11.2], [78.6, 11.6], [78.3, 13], [78.6, 14.3]], places: [['Kanchipuram', 79.7, 12.83, 'capital'], ['Mamallapuram', 80.19, 12.62, 'port'], ['Vatapi (taken 642)', 75.68, 15.92, 'battle'], ['Manimangalam', 80.03, 12.92, 'battle'], ['Mandagapattu', 79.37, 12.18, 'temple'], ['Panamalai', 79.38, 12.13, 'temple']] },
    dims: {
      political: {
        'Early Pallavas': ['Prakrit and Sanskrit copper plates (Shivaskandavarman); Vishnugopa of Kanchi defeated by Samudragupta.'],
        'Imperial Pallavas': ['Simhavishnu (c. 575–600): defeated the Kalabhras; took the title Avanisimha.', 'Mahendravarman I (600–630): Jain turned Shaiva under Appar; titles Vichitrachitta, Chitrakarapuli, Mattavilasa; wrote Mattavilasa Prahasana; rock-cut temples (Mandagapattu: “without brick, timber, metal or mortar”); defeated by Pulakeshin II at Pullalur.', 'Narasimhavarman I Mamalla (630–668): defeated Pulakeshin II at Manimangalam, captured Vatapi (642) and took the title Vatapikonda; naval expedition to Sri Lanka for Manavarman; Xuanzang visited Kanchi (c. 640). Built the Mamallapuram rathas.', 'Mahendravarman II, Parameshvaravarman I (fought Vikramaditya I).', 'Narasimhavarman II Rajasimha (695–722): Shore temple and Kailasanatha temple at Kanchi; sent embassies to China.', 'Nandivarman II (731–795): Vaikuntha Perumal temple; lost Kanchi briefly to Vikramaditya II.', 'Aparajita: defeated by Aditya I Chola (c. 897): end of Pallava power.'],
      },
      admin: { 'Administration': ['Divided into rashtras (mandalam), vishayas (kottam), nadus and villages. Brahmadeya and devadana grants; village assemblies (sabha in Brahmana villages, ur elsewhere) foreshadow Chola local self-government.'] },
      religion: { 'Religion': ['Bhakti movement of the Nayanars (Shaiva: Appar, Sambandar, Sundarar) and Alvars (Vaishnava) under the Pallavas; decline of Jainism and Buddhism in Tamil land.'] },
      art: {
        'Stages of Pallava architecture': ['Mahendra style (rock-cut mandapas): Mandagapattu, Pallavaram, Mamandur.', 'Mamalla style: monolithic rathas (Pancha Pandava rathas: Dharmaraja, Bhima, Arjuna, Draupadi, Nakula–Sahadeva) and mandapas at Mamallapuram; the open-air relief “Descent of the Ganga” / “Arjuna’s Penance”.', 'Rajasimha style (structural): Shore temple (Mamallapuram), Kailasanatha temple (Kanchi), Iravatesvara.', 'Nandivarman style: Vaikuntha Perumal (Kanchi), Mukteshvara and Matangeshvara.', 'Mamallapuram group is a UNESCO World Heritage Site.'],
      },
      literature: { 'Learning': ['Kanchi a great centre of learning (ghatika). Bharavi (Kiratarjuniya) and Dandin (Dashakumaracharita, Kavyadarsha) linked to the Pallava court.', 'Mattavilasa Prahasana (Mahendravarman I): a farce satirising Kapalikas and Buddhists.'] },
      terms: { Ratha: 'Monolithic temple carved like a chariot', Mandapa: 'Pillared hall', Ghatika: 'Centre of Brahmanical learning attached to temples', Vatapikonda: 'Conqueror of Vatapi: title of Narasimhavarman I' },
      exam: { 'Pointers': ['Shore temple and Kailasanatha: Narasimhavarman II (Rajasimha).', 'Mattavilasa Prahasana: Mahendravarman I.', 'Pallava–Chalukya conflict over the Raichur doab and Vengi.'] },
    },
  },

  // ------------------------------------------------------------------ CHALUKYAS OF BADAMI
  {
    id: 'chalukya', name: 'Chalukyas of Badami (Vatapi)', short: 'Chalukyas', era: 'ancient', lane: 'south', start: 543, end: 753, color: '#2563eb',
    capital: 'Vatapi (Badami)', founder: 'Pulakeshin I', ncert: ['t1c4'],
    summary: 'Masters of the western Deccan; Pulakeshin II stopped Harsha. Aihole, Badami and Pattadakal are the laboratory of temple architecture (Vesara: Nagara and Dravida side by side).',
    map: { extent: [[72.8, 21.3], [77.5, 21.5], [80, 17.5], [81.5, 16.5], [79, 14.8], [76.5, 14.0], [74, 14.4], [73, 17], [72.8, 21.3]], places: [['Vatapi (Badami)', 75.68, 15.92, 'capital'], ['Aihole', 75.88, 16.02, 'temple'], ['Pattadakal', 75.82, 15.95, 'temple'], ['Mahakuta', 75.73, 15.93, 'temple'], ['Vengi', 81.12, 16.71, 'city'], ['Narmada (Harsha defeated)', 76.0, 22.2, 'battle'], ['Kanchi', 79.7, 12.83, 'city']] },
    dims: {
      political: {
        'Rulers': ['Pulakeshin I (c. 543–566): founded the dynasty, fortified Vatapi, performed an Ashvamedha.', 'Kirtivarman I and Mangalesha (Badami cave temples; Mangalesha’s cave 3 inscription, 578).', 'Pulakeshin II (610–642): the greatest. Aihole inscription (634, Jain poet Ravikirti, Sanskrit) records his defeat of Harsha on the Narmada, conquest of the Kadambas (Banavasi), Gangas, Mauryas of Konkan, Latas, Malavas, Gurjaras; defeated Mahendravarman I. Received a Persian embassy (Khusrau II) depicted at Ajanta (debated). Xuanzang visited his kingdom (Mo-ho-la-cha). Killed when Narasimhavarman I took Vatapi (642).', 'His brother Kubja Vishnuvardhana founded the Eastern Chalukyas of Vengi (624).', 'Vikramaditya I recovered Vatapi; Vikramaditya II (733–744) captured Kanchi thrice and spared it; his queens Lokamahadevi and Trailokyamahadevi built the Virupaksha and Mallikarjuna temples at Pattadakal.', 'Kirtivarman II overthrown by the Rashtrakuta Dantidurga (753).'],
      },
      religion: { 'Religion': ['Vedic and Puranic Hinduism (Vaishnava and Shaiva); Jainism respected (Ravikirti’s Meguti temple at Aihole); Buddhism declining.'] },
      art: {
        'Temples': ['Aihole (“cradle of Indian temple architecture”: some 70 temples): Lad Khan (early, flat roof, Surya/Shiva), Durga temple (apsidal, like a Buddhist chaitya), Huchimalligudi, Meguti Jain temple (Ravikirti inscription).', 'Badami caves (four rock-cut caves: three Brahmanical, one Jain).', 'Pattadakal (UNESCO WHS; coronation site): Nagara temples (Papanatha, Galaganatha, Kashivishvanatha) and Dravida temples (Virupaksha modelled on Kanchi’s Kailasanatha, Mallikarjuna, Sangameshvara) side by side.', 'Vesara style: the blend that later matured under the later Chalukyas and Hoysalas.'],
        'Painting': ['Badami cave 3 has some of the earliest Brahmanical paintings.'],
      },
      exam: { 'Pointers': ['Aihole inscription: Ravikirti; Pulakeshin II vs Harsha; Sanskrit; Jain poet; mentions Kalidasa and Bharavi.', 'Virupaksha temple, Pattadakal, by Lokamahadevi to celebrate Vikramaditya II’s victory over the Pallavas.'] },
      terms: { Vesara: 'Hybrid temple style of the Deccan, mixing Nagara and Dravida', Prashasti: 'Praise inscription (Aihole)' },
    },
  },

  // ------------------------------------------------------------------ KINSHIP THEME
  {
    id: 'kinship', name: 'Kinship, caste and class in early societies', short: 'Kinship, caste & class', era: 'ancient', lane: 'theme', start: -600, end: 600, color: '#a78bfa',
    ncert: ['t1c3'],
    summary: 'How the Mahabharata and the Dharmasutras/Dharmashastras reveal rules of family, marriage, gotra, varna and property, and how far practice followed the norms (c. 600 BCE – 600 CE).',
    map: { places: [['Hastinapur', 78.0, 29.16, 'capital'], ['Kurukshetra', 76.85, 29.97, 'battle'], ['Indraprastha', 77.24, 28.6, 'city']] },
    dims: {
      society: {
        'Family and kinship': ['Families part of larger kin networks (kula: family; jnati: kin). Patriliny (descent from father to son) was the ideal: the Mahabharata is a story of a feud over land and power between cousins, the Kauravas and Pandavas, which upheld patriliny.', 'Exceptions: matriliny at times; Satavahana kings used metronymics (Gautamiputra) but succession stayed patrilineal.'],
        'Marriage': ['Exogamy (outside the gotra) for Brahmanas; endogamy within caste. Eight forms of marriage in the Dharmasutras, of which the first four were “good” and the last (Paishacha, Rakshasa) condemned.', 'Gotra: from about 1000 BCE Brahmanas classified people into gotras named after Vedic seers; women took the husband’s gotra on marriage. Satavahana queens kept their father’s gotra (Gotami, Vasithi): evidence of variation.', 'Draupadi’s polyandry; Hidimba (a rakshasa woman) marrying Bhima; Kunti’s sons born of gods: the epic shows diverse practice.'],
        'Varna and jati': ['Ideal: four varnas with assigned duties (Brahmana: study, teach, sacrifice; Kshatriya: war, protection; Vaishya: agriculture, trade, pastoralism; Shudra: service). Purusha Sukta legitimised it as divine.', 'In practice non-Kshatriyas became kings (Mauryas, Shungas, Kanvas; Shakas and the Brahmana Satavahanas). Jatis multiplied with occupational guilds (e.g. the silk weavers of Mandasor: they migrated from Lata and built a sun temple, 5th c. inscription).', 'Ekalavya (tribal archer) and the Brahmana Drona: limits set by caste. Chandalas, untouchables, lived outside the village, wore clothes of the dead (Manusmriti); Fa-Hien and Xuanzang note this.', 'Vajrasuchi (by a Buddhist) and Buddhist texts criticised caste.'],
        'Property and gender': ['Manusmriti: paternal estate divided equally among sons after the parents’ death (eldest a special share); women had no share in ancestral property but kept stridhana (gifts at marriage).', 'Prabhavati Gupta owned land and made grants: exceptions among elites. Gandhari counselling Duryodhana shows the mother’s voice.', 'Class: wealth was also a basis of status; Buddhist texts recognise a hierarchy based on wealth and not birth alone.'],
      },
      literature: { 'The Mahabharata': ['Composed over about 1000 years (c. 500 BCE onwards); about 1,00,000 verses: the longest epic in the world. Attributed to Vyasa (dictated to Ganesha). Two parts: narrative and didactic (incl. the Bhagavad Gita).', 'Critical Edition: begun in 1919 under V. S. Sukthankar at the Bhandarkar Oriental Research Institute, Pune; completed in 47 years (1966). Showed common elements and regional variations across manuscripts.', 'Excavations at Hastinapur (B. B. Lal, 1951–52) found PGW-period houses; not proof of the epic but of settlement.'], 'Dharma texts': ['Dharmasutras (c. 500–200 BCE) and Dharmashastras: Manusmriti (c. 200 BCE–200 CE) codified norms.'] },
      terms: { Kula: 'Family', Jnati: 'Larger network of kinfolk', Vamsha: 'Lineage', Gotra: 'Exogamous group named after a seer', Stridhana: 'A woman’s own wealth from gifts at marriage', Jati: 'Birth-based occupational group (caste)', Exogamy: 'Marriage outside a unit', Endogamy: 'Marriage within a unit', Polyandry: 'One woman with several husbands', Polygyny: 'One man with several wives' },
    },
  },
]
