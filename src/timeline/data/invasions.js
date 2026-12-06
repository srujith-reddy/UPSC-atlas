// Invasion theatre scenes. route = [lon, lat] path the army marches; stops are matched to the nearest
// point of the route. battle.result: 'won' (the invader wins), 'lost' (the invader is beaten).
const RAJPUT = '#2563eb', MARATHA = '#f59e0b', DELHI = '#0ea5e9', INDIC = '#3b82f6'

export const INVASIONS = {
  alexander: {
    id: 'alexander', name: 'Alexander in the North-West', year: -326,
    intro: 'Alexander of Macedon, having overthrown the Achaemenid empire, crosses the Hindu Kush into the Indus country in 327–326 BCE.',
    invader: { name: 'Macedonian army', color: '#dc2626', opts: { helmet: 'crest' }, units: [['leader', 1], ['pike', 9], ['cav', 5], ['archer', 3]] },
    route: [[67.0, 36.7], [68.9, 35.1], [69.2, 34.5], [71.5, 34.0], [72.3, 33.92], [72.8, 33.75], [73.5, 32.95], [74.3, 32.4], [75.05, 31.55], [74.0, 31.0], [72.4, 30.9], [71.5, 30.2], [69.5, 27.5], [68.4, 25.4], [66.6, 25.6], [64.5, 25.9]],
    stops: [
      { at: [69.2, 34.5], year: -327, name: 'Crossing the Hindu Kush', text: 'After Bactria, the army crosses the Hindu Kush and splits: Hephaestion goes down the Kabul valley, Alexander subdues the hill tribes (Aspasioi, Assakenoi; siege of Aornos).' },
      { at: [72.3, 33.92], year: -326, name: 'Ohind on the Indus', text: 'A bridge of boats at Udabhandapura (Ohind). The Indus is crossed in spring 326 BCE.' },
      { at: [72.8, 33.75], year: -326, name: 'Taxila', text: 'Ambhi (Omphis), king of Taxila, submits and joins Alexander against his rival Porus.' },
      { at: [73.5, 32.95], year: -326, name: 'Hydaspes (Jhelum)', text: 'Battle of the Hydaspes: Alexander crosses the swollen river at night upstream and defeats Porus, whose war elephants panic. Impressed, Alexander restores Porus to his kingdom.',
        battle: { name: 'Porus (Paurava kingdom)', label: 'Battle of the Hydaspes', color: INDIC, opts: { helmet: 'turban' }, units: [['eleph', 4], ['archer', 5], ['inf', 6]], result: 'won' } },
      { at: [75.05, 31.55], year: -326, name: 'Beas (Hyphasis): the army refuses', text: 'Tired after years of war and hearing of the might of the Nandas beyond, the soldiers mutiny at the Beas. Alexander erects twelve altars and turns back.' },
      { at: [71.5, 30.2], year: -325, name: 'The Malloi (Multan)', text: 'Campaign against the Malloi (Malavas) and Kshudrakas; Alexander is badly wounded by an arrow storming their town.',
        battle: { name: 'Malavas & Kshudrakas', label: 'Siege of the Malloi town', color: '#0284c7', opts: { helmet: 'turban' }, units: [['archer', 5], ['inf', 6]], result: 'won' } },
      { at: [68.4, 25.4], year: -325, name: 'Patala', text: 'The fleet under Nearchus sails from the Indus delta along the coast; Alexander marches west through Gedrosia (Makran).' },
      { at: [64.5, 25.9], year: -325, name: 'Gedrosian desert', text: 'Heavy losses in the desert. Alexander dies at Babylon in 323 BCE; within a few years Chandragupta Maurya clears the Greek garrisons from the Indus.' },
    ],
  },

  huns: {
    id: 'huns', name: 'The Hunas (White Huns)', year: 458,
    intro: 'The Hunas (Hephthalites) press into India from Central Asia in the 5th–6th centuries, hastening the decline of the Guptas.',
    invader: { name: 'Huna horsemen', color: '#b91c1c', opts: { helmet: 'fur' }, units: [['leader', 1], ['horsearcher', 9], ['cav', 5]] },
    route: [[67.0, 36.7], [69.2, 34.5], [71.5, 34.0], [72.8, 33.4], [74.53, 32.49], [76.0, 29.5], [77.5, 26.5], [78.2, 24.09], [76.6, 24.0], [75.07, 24.07]],
    stops: [
      { at: [71.5, 34.0], year: 460, name: 'Gandhara', text: 'Hunas take Gandhara; Buddhist monasteries suffer (Xuanzang later describes the ruin).' },
      { at: [72.8, 33.4], year: 458, name: 'Repulsed by Skandagupta', text: 'Skandagupta beats back the first Huna attack (c. 455–460); the Bhitari pillar inscription records it. The struggle drains the Gupta treasury.',
        battle: { name: 'Gupta army', label: 'Skandagupta’s victory', color: '#2563eb', opts: { helmet: 'turban' }, units: [['eleph', 2], ['cav', 4], ['archer', 5]], result: 'lost' } },
      { at: [74.53, 32.49], year: 515, name: 'Sakala (Sialkot)', text: 'Toramana and then his son Mihirakula rule from Sakala. Mihirakula is remembered as a persecutor of Buddhists.' },
      { at: [78.2, 24.09], year: 510, name: 'Eran', text: 'Toramana’s boar inscription at Eran (Malwa). The Eran inscription of Bhanugupta (510) is the first evidence of sati.' },
      { at: [75.07, 24.07], year: 528, name: 'Mandsaur: Yashodharman', text: 'Yashodharman of Malwa defeats Mihirakula (Mandsaur pillar, c. 528); Narasimhagupta Baladitya also humbles him. Huna power breaks.',
        battle: { name: 'Yashodharman of Malwa', label: 'Huna defeat', color: '#0891b2', opts: { helmet: 'turban' }, units: [['eleph', 2], ['cav', 4], ['inf', 6]], result: 'lost' } },
    ],
  },

  qasim: {
    id: 'qasim', name: 'Arab conquest of Sindh', year: 712,
    intro: 'Muhammad bin Qasim, sent by Hajjaj (Umayyad governor of Iraq), invades Sindh in 711–712 after pirates near Debal seize Arab ships.',
    invader: { name: 'Umayyad Arab army', color: '#16a34a', opts: { helmet: 'turban' }, units: [['leader', 1], ['cav', 6], ['inf', 6], ['archer', 3]] },
    route: [[61.0, 25.3], [64.5, 25.3], [67.4, 24.75], [68.4, 25.4], [68.6, 25.9], [68.75, 26.1], [68.98, 27.68], [71.47, 30.2]],
    stops: [
      { at: [67.4, 24.75], year: 711, name: 'Debal', text: 'The port of Debal is stormed with mangonels (manjaniq); its great temple-stupa is struck down.' },
      { at: [68.6, 25.9], year: 712, name: 'Raor: death of Dahir', text: 'Raja Dahir, the Brahmin king of Sindh, is killed fighting on his elephant at Raor near the Indus.',
        battle: { name: 'Raja Dahir of Sindh', label: 'Battle of Raor', color: INDIC, opts: { helmet: 'turban' }, units: [['eleph', 3], ['cav', 3], ['inf', 6]], result: 'won' } },
      { at: [68.75, 26.1], year: 712, name: 'Brahmanabad', text: 'Brahmanabad falls. Non-Muslims are given the status of zimmis and pay jizya: the first time in India.' },
      { at: [68.98, 27.68], year: 713, name: 'Aror (Alor)', text: 'Dahir’s capital Aror surrenders.' },
      { at: [71.47, 30.2], year: 713, name: 'Multan', text: 'Multan, “the city of gold”, is taken. Qasim is recalled and executed (714) after a change in the Caliphate. Arab rule stays confined to Sindh and Multan.' },
    ],
  },

  ghazni: {
    id: 'ghazni', name: 'Raids of Mahmud of Ghazni', year: 1025,
    intro: 'Mahmud of Ghazni (998–1030) leads some 17 raids into India between 1000 and 1027, mainly to plunder its temple cities.',
    invader: { name: 'Ghaznavid army', color: '#ea580c', opts: { helmet: 'cone' }, units: [['leader', 1], ['horsearcher', 7], ['cav', 5], ['inf', 3]] },
    route: [[68.42, 33.55], [69.2, 34.1], [71.57, 34.01], [72.4, 34.0], [74.3, 31.7], [76.27, 32.1], [76.83, 29.97], [77.67, 27.49], [79.92, 27.05], [77.0, 29.0], [71.47, 30.2], [72.1, 23.85], [70.4, 20.89]],
    stops: [
      { at: [71.57, 34.01], year: 1001, name: 'Peshawar', text: 'Jayapala, Hindu Shahi king, is defeated and captured; in shame he immolates himself.',
        battle: { name: 'Hindu Shahis', label: 'Battle of Peshawar', color: INDIC, opts: { helmet: 'turban' }, units: [['eleph', 3], ['cav', 3], ['inf', 5]], result: 'won' } },
      { at: [72.4, 34.0], year: 1008, name: 'Waihind', text: 'Anandapala and a confederacy of Rajput chiefs are routed when his elephant takes fright.',
        battle: { name: 'Anandapala’s confederacy', label: 'Battle of Waihind', color: RAJPUT, opts: { helmet: 'turban' }, units: [['eleph', 3], ['cav', 4], ['inf', 4]], result: 'won' } },
      { at: [76.27, 32.1], year: 1009, name: 'Nagarkot (Kangra)', text: 'The temple treasures of Nagarkot are carried off.' },
      { at: [76.83, 29.97], year: 1014, name: 'Thanesar', text: 'The Chakraswamin temple at Thanesar is plundered.' },
      { at: [77.67, 27.49], year: 1018, name: 'Mathura', text: 'Mathura’s temples are sacked.' },
      { at: [79.92, 27.05], year: 1018, name: 'Kannauj', text: 'The Pratihara king Rajyapala flees Kannauj, which is sacked.' },
      { at: [72.1, 23.85], year: 1025, name: 'Anhilwara', text: 'The Chaulukya (Solanki) king Bhima I abandons his capital Anhilwara.' },
      { at: [70.4, 20.89], year: 1025, name: 'Somnath', text: 'The Somnath temple is plundered (1025–26), his most famous raid. Al-Biruni and Firdausi were at his court.',
        battle: { name: 'Defenders of Somnath', label: 'Sack of Somnath', color: '#1d4ed8', opts: { helmet: 'turban' }, units: [['inf', 7], ['archer', 3]], result: 'won' } },
    ],
  },

  ghori: {
    id: 'ghori', name: 'Muhammad Ghori and the Rajputs', year: 1192,
    intro: 'Shihabuddin Muhammad of Ghor (Muizzuddin) enters India through the Gomal pass in 1175 aiming not at plunder but at conquest.',
    invader: { name: 'Ghurid army', color: '#c2410c', opts: { helmet: 'cone' }, units: [['leader', 1], ['horsearcher', 8], ['cav', 6], ['inf', 3]] },
    route: [[68.42, 33.55], [69.8, 31.9], [71.47, 30.2], [72.4, 26.5], [72.6, 24.6], [72.0, 27.0], [74.35, 31.55], [74.95, 30.2], [76.85, 29.8], [75.5, 30.5], [74.35, 31.55], [75.2, 30.4], [76.85, 29.8], [77.8, 28.0], [78.47, 27.15]],
    stops: [
      { at: [71.47, 30.2], year: 1175, name: 'Multan', text: 'Multan is taken from the Ismailis.' },
      { at: [72.6, 24.6], year: 1178, name: 'Kayadara (Mt Abu)', text: 'Ghori’s first defeat in India: routed by the Chaulukya army of Mularaja II under queen-mother Naikidevi.',
        battle: { name: 'Chaulukyas of Gujarat', label: 'Battle of Kayadara', color: '#1d4ed8', opts: { helmet: 'turban' }, units: [['eleph', 2], ['cav', 4], ['inf', 6]], result: 'lost' } },
      { at: [74.35, 31.55], year: 1186, name: 'Lahore', text: 'Ghori ends the last Ghaznavid ruler, Khusrau Malik, and takes Lahore.' },
      { at: [74.95, 30.2], year: 1190, name: 'Tabarhind (Bathinda)', text: 'The fort of Tabarhind is seized, provoking Prithviraj III Chauhan.' },
      { at: [76.85, 29.8], year: 1191, name: 'First Battle of Tarain', text: 'Prithviraj Chauhan defeats Ghori, who is wounded and carried off the field.',
        battle: { name: 'Prithviraj Chauhan', label: 'First Battle of Tarain', color: RAJPUT, opts: { helmet: 'turban' }, units: [['eleph', 3], ['cav', 5], ['inf', 6]], result: 'lost' } },
      { at: [74.35, 31.55], year: 1191, name: 'Ghori regroups', text: 'Ghori withdraws, punishes the commanders who fled and returns the next year with a larger army built around mounted archers.' },
      { at: [76.85, 29.8], year: 1192, name: 'Second Battle of Tarain', text: 'Ghori returns with mounted archers and feigned retreats; Prithviraj is defeated and killed. The foundation of Turkish rule in North India.',
        battle: { name: 'Prithviraj’s confederacy', label: 'Second Battle of Tarain', color: '#1e40af', opts: { helmet: 'turban' }, units: [['eleph', 3], ['cav', 5], ['inf', 6]], result: 'won' } },
      { at: [78.47, 27.15], year: 1194, name: 'Chandawar', text: 'Jaichand of the Gahadavalas (Kannauj) is defeated and killed near Etawah. Ghori dies in 1206; his slave Qutbuddin Aibak founds the Delhi Sultanate.',
        battle: { name: 'Gahadavalas of Kannauj', label: 'Battle of Chandawar', color: '#4338ca', opts: { helmet: 'turban' }, units: [['eleph', 2], ['cav', 4], ['inf', 5]], result: 'won' } },
    ],
  },

  mongols: {
    id: 'mongols', name: 'The Mongol threat', year: 1221,
    intro: 'Chengiz Khan reaches the Indus in 1221 chasing Jalaluddin Mangabarni of Khwarizm. Iltutmish wisely refuses Jalaluddin asylum; Mongol raids continue for a century.',
    invader: { name: 'Mongol tumens', color: '#7c2d12', opts: { helmet: 'fur' }, units: [['leader', 1], ['horsearcher', 11], ['cav', 4]] },
    route: [[67.83, 34.82], [69.2, 35.0], [68.42, 33.55], [70.5, 33.2], [71.6, 32.95], [74.35, 31.55], [76.0, 29.9], [77.17, 28.75], [78.47, 28.9]],
    stops: [
      { at: [71.6, 32.95], year: 1221, name: 'Battle of the Indus', text: 'Chengiz Khan crushes Jalaluddin Mangabarni, who leaps on horseback into the Indus and escapes to Punjab. Iltutmish refuses him shelter, sparing Delhi.',
        battle: { name: 'Jalaluddin Mangabarni', label: 'Battle of the Indus', color: '#0f766e', opts: { helmet: 'cone' }, units: [['cav', 5], ['inf', 5]], result: 'won' } },
      { at: [74.35, 31.55], year: 1241, name: 'Lahore sacked', text: 'Mongols sack Lahore during the reign of Bahram Shah. Balban later fortifies the frontier and strengthens the army against them.' },
      { at: [77.17, 28.75], year: 1299, name: 'Kili', text: 'Qutlugh Khwaja reaches Kili near Delhi; Alauddin Khalji’s general Zafar Khan dies but the Mongols withdraw. Alauddin builds Siri fort and a large standing army.',
        battle: { name: 'Alauddin Khalji', label: 'Battle of Kili', color: DELHI, opts: { helmet: 'cone' }, units: [['eleph', 3], ['cav', 5], ['inf', 5]], result: 'lost' } },
      { at: [78.47, 28.9], year: 1305, name: 'Amroha', text: 'Malik Kafur and Ghazi Malik (later Ghiyasuddin Tughlaq) destroy a Mongol army at Amroha. Mongol invasions effectively end with Muhammad bin Tughlaq’s reign.',
        battle: { name: 'Khalji army', label: 'Battle of Amroha', color: DELHI, opts: { helmet: 'cone' }, units: [['cav', 6], ['inf', 5]], result: 'lost' } },
    ],
  },

  timur: {
    id: 'timur', name: 'Timur’s invasion', year: 1398,
    intro: 'Timur (Tamerlane) of Samarkand invades in 1398 during the weak reign of Nasiruddin Mahmud Tughlaq, drawn by the wealth of Delhi.',
    invader: { name: 'Timurid army', color: '#9f1239', opts: { helmet: 'cone' }, units: [['leader', 1], ['horsearcher', 8], ['cav', 6], ['inf', 3]] },
    route: [[69.2, 34.5], [71.57, 34.01], [72.24, 33.9], [71.47, 30.2], [74.28, 29.58], [75.03, 29.53], [76.97, 29.39], [77.2, 28.62], [77.7, 29.0], [78.16, 29.95], [76.5, 31.5], [74.86, 32.73], [72.24, 33.9]],
    stops: [
      { at: [72.24, 33.9], year: 1398, name: 'Indus crossing', text: 'Timur crosses the Indus in September 1398.' },
      { at: [74.28, 29.58], year: 1398, name: 'Bhatnair', text: 'The fort of Bhatnair is sacked.' },
      { at: [77.2, 28.62], year: 1398, name: 'Delhi', text: 'Sultan Nasiruddin Mahmud and Mallu Iqbal are routed outside Delhi (Dec 1398). The city is sacked for days; artisans are carried off to Samarkand.',
        battle: { name: 'Tughlaq army', label: 'Battle of Delhi', color: DELHI, opts: { helmet: 'turban' }, units: [['eleph', 4], ['cav', 4], ['inf', 5]], result: 'won' } },
      { at: [77.7, 29.0], year: 1399, name: 'Meerut', text: 'Meerut is stormed on the way north.' },
      { at: [78.16, 29.95], year: 1399, name: 'Haridwar', text: 'Pilgrims at Haridwar are attacked.' },
      { at: [74.86, 32.73], year: 1399, name: 'Jammu', text: 'Timur returns home via Jammu, leaving Khizr Khan in charge of Multan. Khizr Khan later founds the Sayyid dynasty (1414). Timur’s descendant Babur will claim India by this right.' },
    ],
  },

  babur: {
    id: 'babur', name: 'Babur and the Mughal conquest', year: 1526,
    intro: 'Babur, ruler of Kabul and descendant of Timur and Chengiz, is invited by Daulat Khan Lodi and Rana Sanga. He brings matchlocks, field artillery and the Tulughma tactic.',
    invader: { name: 'Babur’s army', color: '#15803d', opts: { helmet: 'cone' }, units: [['leader', 1], ['cannon', 3], ['cav', 6], ['inf', 6]] },
    route: [[69.2, 34.5], [71.57, 34.01], [72.9, 32.48], [74.35, 31.55], [75.6, 30.6], [76.97, 29.39], [77.2, 28.62], [78.01, 27.18], [77.53, 27.03], [78.0, 26.0], [78.14, 24.72], [80.5, 25.4], [84.0, 25.75]],
    stops: [
      { at: [72.9, 32.48], year: 1519, name: 'Bhera', text: 'First of five expeditions: Babur captures Bhera.' },
      { at: [74.35, 31.55], year: 1524, name: 'Lahore', text: 'Babur takes Lahore after the Lodi governor Daulat Khan turns against Ibrahim Lodi.' },
      { at: [76.97, 29.39], year: 1526, name: 'First Battle of Panipat', text: 'With ~12,000 men, cannon (gunners Ustad Ali and Mustafa) and the Tulughma flanking tactic behind an Araba (cart) line, Babur defeats and kills Ibrahim Lodi (21 April 1526).',
        battle: { name: 'Ibrahim Lodi', label: 'First Battle of Panipat', color: '#0369a1', opts: { helmet: 'turban' }, units: [['eleph', 4], ['cav', 5], ['inf', 6]], result: 'won' } },
      { at: [78.01, 27.18], year: 1526, name: 'Agra', text: 'Humayun seizes Agra; the Koh-i-noor is presented to him by the family of the Raja of Gwalior.' },
      { at: [77.53, 27.03], year: 1527, name: 'Battle of Khanwa', text: 'Babur declares jihad, renounces liquor, takes the title Ghazi, and defeats Rana Sanga of Mewar and his Rajput confederacy.',
        battle: { name: 'Rana Sanga’s confederacy', label: 'Battle of Khanwa', color: RAJPUT, opts: { helmet: 'turban' }, units: [['eleph', 3], ['cav', 6], ['inf', 5]], result: 'won' } },
      { at: [78.14, 24.72], year: 1528, name: 'Chanderi', text: 'Medini Rai’s fort of Chanderi falls; the Rajput women perform jauhar.',
        battle: { name: 'Medini Rai', label: 'Battle of Chanderi', color: '#1d4ed8', opts: { helmet: 'turban' }, units: [['inf', 6], ['archer', 4]], result: 'won' } },
      { at: [84.0, 25.75], year: 1529, name: 'Battle of Ghaghra', text: 'Babur defeats the Afghans under Mahmud Lodi and the Sultan of Bengal: his last battle. He dies in 1530 and is buried in Kabul.',
        battle: { name: 'Afghan chiefs & Bengal', label: 'Battle of Ghaghra', color: '#0e7490', opts: { helmet: 'turban' }, units: [['cav', 5], ['inf', 5]], result: 'won' } },
    ],
  },

  nadir: {
    id: 'nadir', name: 'Nadir Shah’s invasion', year: 1739,
    intro: 'Nadir Shah of Persia, angered that the Mughals sheltered Afghan fugitives, invades during Muhammad Shah “Rangila”’s reign.',
    invader: { name: 'Afsharid Persian army', color: '#be123c', opts: { helmet: 'fur' }, units: [['leader', 1], ['cav', 6], ['inf', 6], ['cannon', 2]] },
    route: [[65.7, 31.6], [68.42, 33.55], [69.2, 34.5], [71.57, 34.01], [74.35, 31.55], [76.98, 29.69], [77.2, 28.62]],
    stops: [
      { at: [69.2, 34.5], year: 1738, name: 'Kabul', text: 'Kabul and Ghazni fall to Nadir Shah.' },
      { at: [74.35, 31.55], year: 1739, name: 'Lahore', text: 'The governor of Lahore submits.' },
      { at: [76.98, 29.69], year: 1739, name: 'Battle of Karnal', text: 'Muhammad Shah’s large but disorganised army, divided by court factions (Saadat Khan, Nizam-ul-Mulk, Khan-i-Dauran), is beaten in three hours (Feb 1739).',
        battle: { name: 'Mughal army (Muhammad Shah)', label: 'Battle of Karnal', color: '#0369a1', opts: { helmet: 'turban' }, units: [['eleph', 4], ['cav', 5], ['inf', 6]], result: 'won' } },
      { at: [77.2, 28.62], year: 1739, name: 'Delhi plundered', text: 'A massacre in Delhi; Nadir carries off the Peacock Throne and the Koh-i-noor and takes the lands west of the Indus. Mughal prestige collapses.' },
    ],
  },

  abdali: {
    id: 'abdali', name: 'Ahmad Shah Abdali and Third Panipat', year: 1761,
    intro: 'Ahmad Shah Abdali (Durrani), Nadir Shah’s general, invades India several times between 1748 and 1767. His clash with the expanding Marathas comes to a head in 1761.',
    invader: { name: 'Durrani army', color: '#047857', opts: { helmet: 'turban' }, units: [['leader', 1], ['horsearcher', 5], ['cav', 5], ['cannon', 2], ['inf', 3]] },
    route: [[65.7, 31.6], [71.57, 34.01], [74.35, 31.55], [76.0, 30.5], [77.55, 29.97], [78.27, 28.36], [77.3, 29.0], [76.97, 29.39]],
    stops: [
      { at: [74.35, 31.55], year: 1759, name: 'Punjab', text: 'Raghunath Rao’s Marathas had pushed up to Attock in 1758 and driven out Abdali’s son Timur Shah; Abdali returns in force.' },
      { at: [78.27, 28.36], year: 1760, name: 'Anupshahr', text: 'Abdali camps in the Doab and wins Najib-ud-daula (Rohilla) and Shuja-ud-daula of Awadh to his side. The Marathas, under Sadashivrao Bhau, have no allies.' },
      { at: [76.97, 29.39], year: 1761, name: 'Third Battle of Panipat', text: 'On 14 January 1761 the Marathas, cut off from supplies, are crushed. Vishwasrao and Bhau die; Peshwa Balaji Bajirao dies soon after. The British are left a freer field.',
        battle: { name: 'Marathas (Sadashivrao Bhau)', label: 'Third Battle of Panipat', color: MARATHA, opts: { helmet: 'turban' }, units: [['cannon', 2], ['cav', 6], ['inf', 6]], result: 'won' } },
    ],
  },
}
