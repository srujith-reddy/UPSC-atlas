// Early medieval India (c. 650–1300): tripartite struggle, Cholas, Rajput and regional kingdoms,
// and the art & culture themes (temple architecture; painting, music and dance).

export const ANCIENT_3 = [
  // ------------------------------------------------------------------ TRIPARTITE STRUGGLE
  {
    id: 'tripartite', name: 'Tripartite struggle: Palas, Pratiharas, Rashtrakutas', short: 'Tripartite struggle', era: 'early', lane: 'north', start: 750, end: 1000, color: '#7c3aed',
    capital: 'Kannauj was the prize', founder: 'Gopala (Pala), Nagabhata I (Pratihara), Dantidurga (Rashtrakuta)', ncert: [],
    summary: 'For about 200 years three powers fought for Kannauj, the symbol of supremacy in North India: the Palas of Bengal, the Gurjara-Pratiharas of western India and the Rashtrakutas of the Deccan. All three were weakened, opening the way for regional kingdoms and Turkish raids.',
    map: { extent: [[70, 27.5], [77, 30.5], [83, 27.8], [89, 26.6], [91.5, 24.5], [88, 21.8], [84.5, 20], [81, 18], [80.5, 14], [76.5, 12.5], [74, 15], [72.8, 19.5], [72, 21.5], [69, 23], [70, 27.5]],
      places: [['Kannauj', 79.92, 27.05, 'capital'], ['Monghyr / Pataliputra (Pala)', 86.47, 25.38, 'capital'], ['Bhinmal / Ujjain (Pratihara)', 72.27, 25.0, 'capital'], ['Manyakheta (Rashtrakuta)', 77.15, 17.2, 'capital'], ['Ellora (Kailasa)', 75.18, 20.03, 'temple'], ['Vikramashila', 87.28, 25.32, 'site'], ['Somapura (Paharpur)', 88.98, 25.03, 'site'], ['Osian', 72.91, 26.72, 'temple']] },
    dims: {
      political: { 'The contest': ['Phase 1: Dhruva (Rashtrakuta) defeated both Vatsaraja (Pratihara) and Dharmapala (Pala) in the doab (c. 786–790).', 'Phase 2: Dharmapala installed Chakrayudha at Kannauj; Nagabhata II (Pratihara) took Kannauj, but Govinda III (Rashtrakuta) defeated him (c. 800).', 'Phase 3: Mihira Bhoja (Pratihara) held Kannauj securely; Devapala (Pala) and the Rashtrakutas kept fighting. Indra III (Rashtrakuta) sacked Kannauj (916).', 'Outcome: Pratiharas held Kannauj longest; all three exhausted by the 10th c. Mahmud of Ghazni sacked Kannauj (1018).'] },
      exam: { 'Pointers': ['Arab merchant Sulaiman (851) calls the Pala king “Ruhmi”, praises the Rashtrakuta king (Balhara: Vallabharaja) as one of the four great kings of the world, and calls the Pratiharas enemies of the Arabs with the best cavalry.'] },
    },
    parts: [
      { id: 'pala', name: 'Palas of Bengal', start: 750, end: 1161, title: 'Palas (c. 750–1161)',
        summary: 'Elected king Gopala ended “matsyanyaya” (anarchy); Buddhist patrons of Nalanda and Vikramashila, with ties to Tibet and South-East Asia.',
        map: { extent: [[83.5, 27], [88.5, 26.8], [91.5, 24.5], [90, 22], [87.5, 21.6], [85.5, 23.5], [83.5, 24.5], [83.5, 27]], places: [['Pataliputra / Monghyr', 86.47, 25.38, 'capital'], ['Vikramashila', 87.28, 25.32, 'site'], ['Nalanda', 85.44, 25.14, 'site'], ['Somapura (Paharpur)', 88.98, 25.03, 'site'], ['Odantapuri', 85.52, 25.2, 'site'], ['Kannauj', 79.92, 27.05, 'city']] },
        dims: {
          political: { 'Rulers': ['Gopala (c. 750): elected by chiefs to end matsyanyaya (Khalimpur plate); built Odantapuri.', 'Dharmapala (c. 770–810): installed Chakrayudha at Kannauj; held an imperial durbar there; founded Vikramashila and Somapura Mahavihara; title Paramasaugata.', 'Devapala (c. 810–850): largest extent; expedition to Kamarupa and Utkala; the Shailendra king Balaputradeva of Java/Sumatra asked him for five villages to support a monastery at Nalanda (Nalanda copper plate).', 'Mahipala I (c. 988–1038): revived the empire; Rajendra Chola’s northern expedition defeated him.', 'Ramapala: Kaivarta (fishermen) revolt under Divya; Ramacharita by Sandhyakara Nandi tells of it. Succeeded by the Senas (Vijayasena, Ballalasena, Lakshmanasena) who were ousted by Bakhtiyar Khalji (c. 1204).'] },
          religion: { 'Religion': ['Mahayana and Vajrayana Buddhism; Atisha Dipankara of Vikramashila went to Tibet (11th c.). Also patronised Brahmanical cults.'] },
          art: { 'Art': ['Pala school of sculpture: black basalt and bronze (Nalanda, Kurkihar bronzes).', 'Pala miniature paintings on palm leaf: the earliest Indian miniatures (Ashtasahasrika Prajnaparamita); artists Dhiman and Bitpalo (Taranatha).'] },
          exam: { 'Pointers': ['Vikramashila was founded by Dharmapala; destroyed by Bakhtiyar Khalji.', 'Kaivarta revolt: first recorded peasant revolt (Ramacharita).'] },
        } },
      { id: 'pratihara', name: 'Gurjara-Pratiharas', start: 730, end: 1036, title: 'Gurjara-Pratiharas (c. 730–1036)',
        summary: 'Shield of India against the Arabs; at their height under Mihira Bhoja and Mahendrapala.',
        dims: {
          political: { 'Rulers': ['Nagabhata I (c. 730–760): checked the Arabs advancing from Sindh (Gwalior inscription).', 'Vatsaraja: defeated Dharmapala but lost to Dhruva.', 'Nagabhata II: took Kannauj (c. 816) but lost to Govinda III.', 'Mihira Bhoja (c. 836–885): capital Kannauj; title Adivaraha (Varaha coins); Vaishnava. Sulaiman praises his army and security.', 'Mahendrapala I: his teacher was the poet Rajashekhara (Karpuramanjari, Kavyamimamsa, Balaramayana).', 'Mahipala I: Indra III sacked Kannauj (916). Rajyapala fled before Mahmud (1018). Successor states: Chandelas, Chahamanas, Paramaras, Chaulukyas.'] },
          art: { 'Art': ['Early Nagara temples at Osian (Rajasthan) and Gwalior (Teli-ka-Mandir).'] },
          literature: { 'Literature': ['Rajashekhara at Kannauj.'] },
        } },
      { id: 'rashtrakuta', name: 'Rashtrakutas', start: 753, end: 982, title: 'Rashtrakutas of Manyakheta (753–982)',
        summary: 'Deccan power that raided north and south; patrons of the Kailasa temple at Ellora and of Kannada literature.',
        map: { extent: [[72.8, 22.2], [79, 22.5], [81.5, 18.5], [80.5, 14.5], [77, 12.5], [74.5, 14.5], [73, 17], [72.8, 22.2]], places: [['Manyakheta (Malkhed)', 77.15, 17.2, 'capital'], ['Ellora', 75.18, 20.03, 'temple'], ['Elephanta', 72.93, 18.96, 'temple'], ['Takkolam', 79.73, 13.02, 'battle'], ['Kannauj', 79.92, 27.05, 'city']] },
        dims: {
          political: { 'Rulers': ['Dantidurga (753): overthrew the Chalukya Kirtivarman II; performed hiranyagarbha (golden womb) ritual at Ujjain.', 'Krishna I: built the Kailasa (Kailasanatha) temple at Ellora.', 'Dhruva (Dharavarsha): first to intervene in the north, defeated Vatsaraja and Dharmapala.', 'Govinda III: defeated Nagabhata II; Ganga-Yamuna emblem added; raided as far as the Himalaya and Kanchi.', 'Amoghavarsha I (814–878): ruled 64 years; Jain (disciple of Jinasena); founded Manyakheta; wrote Kavirajamarga (earliest Kannada work on poetics) and Prashnottara Ratnamalika (Sanskrit); Sulaiman ranks him among the four great kings of the world.', 'Indra III: sacked Kannauj (916).', 'Krishna III: defeated the Cholas at Takkolam (949) and set up a victory pillar at Rameshvaram. Successors overthrown by Tailapa II (Later Chalukyas of Kalyani, 973).'] },
          art: { 'Art': ['Kailasa temple (Ellora cave 16): the largest monolithic rock-cut structure, carved top-down from a single rock; Dravida style.', 'Ellora: 34 caves (Buddhist 1–12, Hindu 13–29, Jain 30–34; Indra Sabha). Elephanta caves (Maheshmurti / Trimurti) are attributed to the Rashtrakuta period by many (some say Kalachuri).'] },
          literature: { 'Literature': ['Kannada: Kavirajamarga (Amoghavarsha), Adikavi Pampa (Vikramarjuna Vijaya, Adipurana), Sri Ponna (Shantipurana). The “three gems” of Kannada: Pampa, Ponna, Ranna.', 'Sanskrit: Jinasena (Adipurana), Gunabhadra, Trivikrama (Nalachampu). Mahaviracharya (Ganitasarasangraha, mathematics).'] },
          exam: { 'Pointers': ['Kailasa temple at Ellora: Krishna I (Rashtrakuta).', 'Kavirajamarga: Amoghavarsha I.', 'Arab traders were welcomed; Rashtrakutas allowed mosques.'] },
        } },
    ],
  },

  // ------------------------------------------------------------------ CHOLAS
  {
    id: 'chola', name: 'Imperial Cholas', short: 'Cholas', era: 'early', lane: 'south', start: 850, end: 1279, color: '#dc2626',
    capital: 'Thanjavur; Gangaikondacholapuram (Rajendra I)', founder: 'Vijayalaya (c. 850)', ncert: [],
    summary: 'The great Tamil empire: a navy that reached Sri Lanka, the Maldives and South-East Asia; famous village self-government (Uttaramerur), Dravidian temples (Brihadeshvara) and bronze sculpture (Nataraja).',
    map: {
      extent: [[75.5, 15.5], [80.3, 16.2], [82.5, 17.5], [84.5, 19], [81.5, 15.5], [80.3, 13.5], [79.9, 10.3], [78.2, 8.1], [77.2, 8.1], [76.2, 10.3], [75.3, 12], [74.8, 14], [75.5, 15.5]],
      places: [['Thanjavur', 79.14, 10.79, 'capital'], ['Gangaikondacholapuram', 79.45, 11.21, 'capital'], ['Darasuram', 79.36, 10.95, 'temple'], ['Uttaramerur', 79.75, 12.62, 'site'], ['Takkolam', 79.73, 13.02, 'battle'], ['Kanchipuram', 79.7, 12.83, 'city'], ['Nagapattinam', 79.84, 10.77, 'port'], ['Anuradhapura / Polonnaruwa', 81.0, 7.94, 'city'], ['Kadaram (Kedah)', 100.4, 6.1, 'port'], ['Vengi', 81.12, 16.71, 'city'], ['Madurai', 78.12, 9.93, 'city']],
    },
    dims: {
      political: { 'Overview': ['Feudatories of the Pallavas who rose after Vijayalaya captured Thanjavur from the Muttaraiyars (c. 850). Rival powers: Pandyas, Rashtrakutas, Later Chalukyas of Kalyani (fought over Vengi and the Raichur doab), Sri Lanka.'] },
      admin: {
        'Structure': ['King (with titles like Chakravartigal); council of officers: perundaram (higher) and sirudaram (lower).', 'Empire divided into mandalams (provinces, under viceroys, often princes) → valanadus → nadus → kurrams / kottams → villages. Taniyur: large village forming its own unit.', 'Standing army: elephants, cavalry, infantry, and a strong navy. Velaikkarar: regiments bound to the king; kaikkolar (royal troops).'],
        'Local self-government': ['Ur: assembly of ordinary villages (all tax-paying landowners).', 'Sabha (mahasabha): assembly of Brahmana villages (brahmadeya / agrahara), working through committees (variyams): samvatsara variyam (annual committee), eri variyam (tanks), totta variyam (gardens), pon variyam (gold), panchavara variyam.', 'Nagaram: assembly of merchants in trading towns.', 'Uttaramerur inscriptions (Parantaka I, 919 and 921 CE) give the rules: members chosen by lot (kudavolai: palm-leaf tickets drawn from a pot); qualifications: own land, own a house, age 35–70, knowledge of the Vedas; disqualified if they had served in the last three years, had not submitted accounts, or had committed sins.', 'Nadu: assembly of the nadu (nattar) handled revenue matters.'],
      },
      economy: {
        'Land and revenue': ['Land types: vellanvagai (non-Brahmana peasant land), brahmadeya (Brahmana land), shalabhoga (for schools), devadana / tirunamattukkani (temples), pallichchhandam (Jain institutions).', 'Land revenue (kadamai, about one-third) and many other dues; Rajaraja I and Kulottunga I carried out detailed land surveys. Kulottunga I abolished tolls: “Sungam tavirtta Cholan”.', 'Irrigation: tanks (eri), wells, canals; Rajendra I’s great tank (Cholagangam) at Gangaikondacholapuram.'],
        'Trade': ['Merchant guilds: Ainnurruvar (the “500” of Aihole), Manigramam, Nanadesis traded across South-East Asia and China; embassies to the Song court.', 'Ports: Nagapattinam (Shailendra king Mara Vijayottungavarman built the Chudamani Vihara there with Rajaraja’s grant), Mahabalipuram, Kaveripattinam.'],
      },
      society: { 'Society': ['Right-hand (valangai) and left-hand (idangai) caste groups. Temples as centres of social and economic life, employing priests, dancers (devadasis), musicians, accountants; landlords and banks.'] },
      religion: { 'Religion': ['Shaiva kings (Rajaraja: Shivapadasekhara) but tolerant; Vaishnava Alvars and Shaiva Nayanars’ hymns compiled. Nambi Andar Nambi compiled the Shaiva canon Tirumurai (under Rajaraja). Kulottunga II is said to have persecuted Ramanuja (tradition).'] },
      art: {
        'Temples': ['Early: Vijayalaya Cholishvaram (Narttamalai), Koranganatha (Srinivasanallur).', 'Brihadeshvara (Rajarajeshvara) temple, Thanjavur (1010, Rajaraja I): vimana about 66 m, one of the tallest; Nandi monolith; frescoes of the Chola period.', 'Gangaikondacholishvaram (Rajendra I) and Airavateshvara temple at Darasuram (Rajaraja II). The three form the UNESCO “Great Living Chola Temples”.', 'Features: tall vimanas; gopurams (gateways) grow larger in later centuries; dvarapalas; mandapas.'],
        'Bronzes': ['Lost-wax (cire perdue) bronzes: Nataraja (Shiva as cosmic dancer, ananda tandava, within a ring of fire, standing on Apasmara the dwarf of ignorance), Somaskanda, Ardhanarishvara, Shiva Tripurantaka, saints.'],
      },
      literature: { 'Literature': ['Kamban (Ramavataram, the Tamil Ramayana; under Kulottunga III), Sekkilar (Periyapuranam: lives of 63 Nayanars; under Kulottunga II), Jayamkondar (Kalingattuparani on Kulottunga I’s Kalinga war), Ottakuttan, Pugalendi (Nalavenba).', 'Kalingattuparani; Nambi Andar Nambi (Tirumurai).'] },
      terms: { Ur: 'General assembly of a non-Brahmana village', Sabha: 'Assembly of a Brahmana village', Nagaram: 'Assembly of merchants', Variyam: 'Committee of the sabha', Kudavolai: 'Election by lot using palm leaves in a pot', Vellanvagai: 'Land of non-Brahmana peasant proprietors', Brahmadeya: 'Land gifted to Brahmanas', Shalabhoga: 'Land for maintaining a school', Devadana: 'Land gifted to temples', Pallichchhandam: 'Land donated to Jain institutions', Kadamai: 'Land revenue', Valanadu: 'Division of a mandalam' },
      exam: { 'Pointers': ['Uttaramerur inscriptions: Parantaka I; election by lot; qualifications of members.', 'Gangaikondachola: title of Rajendra I after the Ganga expedition (defeated Mahipala I of the Palas).', 'Brihadeshvara: Rajaraja I; Darasuram: Rajaraja II.'] },
    },
    parts: [
      { id: 'vijayalaya', name: 'Vijayalaya to Parantaka', start: 850, end: 955, title: 'Rise: Vijayalaya, Aditya I, Parantaka I (c. 850–955)',
        summary: 'Thanjavur taken; Pallavas ended; defeat at Takkolam.',
        dims: { political: { 'Rulers': ['Vijayalaya: captured Thanjavur (c. 850).', 'Aditya I: defeated the Pallava Aparajita (c. 897) and annexed Tondaimandalam.', 'Parantaka I (907–955): took Madurai (Maduraikonda); Uttaramerur inscriptions; defeated by the Rashtrakuta Krishna III at Takkolam (949).'] } } },
      { id: 'rajaraja', name: 'Rajaraja I', start: 985, end: 1014, title: 'Rajaraja I (985–1014)',
        summary: 'Built the empire and its navy; Brihadeshvara temple.',
        dims: { political: { 'Reign': ['Destroyed the Chera navy at Kandalur Salai (Trivandrum); defeated the Pandyas and Cheras.', 'Invaded Sri Lanka, destroyed Anuradhapura and annexed the north (Mummudi-cholamandalam, capital Polonnaruwa).', 'Conquered the Maldives; took Vengi and installed his son-in-law; fought the Later Chalukya Satyashraya.', 'Land survey (1001); Shaiva; allowed the Shailendra Chudamani Vihara at Nagapattinam.'] } } },
      { id: 'rajendra', name: 'Rajendra I', start: 1014, end: 1044, title: 'Rajendra I (1014–1044)',
        summary: 'The peak: Ganga expedition and the naval raid on Srivijaya.',
        map: { places: [['Gangaikondacholapuram', 79.45, 11.21, 'capital'], ['Kadaram (Kedah)', 100.4, 6.1, 'port'], ['Srivijaya (Palembang)', 104.75, -2.98, 'port'], ['Ganga (Pala Mahipala)', 87.0, 24.5, 'battle'], ['Polonnaruwa', 81.0, 7.94, 'city']] },
        dims: { political: { 'Reign': ['Completed the conquest of Sri Lanka (captured king Mahinda V).', 'Northern expedition to the Ganga (c. 1022), defeating Mahipala I of Bengal; founded Gangaikondacholapuram and the Cholagangam tank; title Gangaikondachola.', 'Naval expedition against the Srivijaya empire (Sailendras) of Sumatra–Malaya (c. 1025): Kadaram (Kedah) taken; titles Kadaramkonda.', 'Founded a Vedic college at Ennayiram.'] } } },
      { id: 'later-chola', name: 'Kulottunga and later Cholas', start: 1044, end: 1279, title: 'Later Cholas (1044–1279)',
        summary: 'Union with the Eastern Chalukyas under Kulottunga I; decline before the Pandyas and Hoysalas.',
        dims: { political: { 'Rulers': ['Rajadhiraja I: killed at the Battle of Koppam (1054) against the Later Chalukyas.', 'Virarajendra; Adhirajendra.', 'Kulottunga I (1070–1120): Eastern Chalukya prince of Vengi; united Vengi and the Chola kingdom; abolished tolls; sent an embassy of 72 merchants to China (1077); Kalinga war (Kalingattuparani).', 'Kulottunga II (Sekkilar), Rajaraja II (Darasuram), Kulottunga III (Kamban).', 'Rajendra III: the last; the Pandyas (Jatavarman Sundara Pandya, Maravarman Kulasekhara) took over by 1279.'] } } },
    ],
  },

  // ------------------------------------------------------------------ RAJPUTS
  {
    id: 'rajput', name: 'Rajput kingdoms', short: 'Rajput kingdoms', era: 'early', lane: 'north', start: 800, end: 1200, color: '#2563eb',
    capital: 'Many: Ajmer, Delhi, Kannauj, Dhara, Khajuraho, Anhilwara', founder: 'Successor states of the Pratiharas', ncert: [],
    summary: 'After the Pratiharas, North India split among Rajput clans: Chahamanas (Chauhans), Gahadavalas, Paramaras, Chandelas, Chaulukyas (Solankis), Kalachuris. Brave but divided, they could not stop Ghori.',
    invasion: 'ghori',
    map: { extent: [[69.5, 23], [72.5, 28.5], [75, 30.8], [78.3, 30.0], [84, 27.0], [84.5, 24.5], [81, 22.5], [76, 21.8], [72.8, 21.0], [69.5, 23]],
      places: [['Ajmer (Chauhan)', 74.64, 26.45, 'capital'], ['Delhi (Dhillika)', 77.21, 28.65, 'capital'], ['Kannauj (Gahadavala)', 79.92, 27.05, 'capital'], ['Dhara (Paramara)', 75.3, 22.6, 'capital'], ['Khajuraho (Chandela)', 79.93, 24.85, 'temple'], ['Anhilwara (Chaulukya)', 72.1, 23.85, 'capital'], ['Tripuri (Kalachuri)', 79.9, 23.12, 'capital'], ['Tarain', 76.85, 29.8, 'battle'], ['Chandawar', 78.47, 27.15, 'battle'], ['Mount Abu', 72.71, 24.6, 'temple'], ['Modhera', 72.13, 23.58, 'temple'], ['Kalinjar', 80.48, 25.0, 'site']] },
    dims: {
      political: {
        'Origin': ['Agnikula legend (Prithviraj Raso by Chand Bardai): Pratiharas, Paramaras, Chauhans and Chaulukyas born from a sacrificial fire at Mount Abu. Historians see them as a mix of local, tribal and Central Asian (Gurjara, Huna) groups raised to Kshatriya status.'],
        'Major clans': ['Chahamanas / Chauhans (Ajmer, Shakambhari): Vigraharaja IV (Visaladeva) captured Delhi from the Tomars (Delhi Shivalik pillar inscription; wrote the play Harakeli Nataka); Prithviraj III (1178–1192): won the First Battle of Tarain (1191), lost and was killed in the Second (1192).', 'Tomaras founded Dhillika (Delhi) in the 8th c.; Anangpal II built Lal Kot.', 'Gahadavalas (Kannauj, Varanasi): Govindachandra (minister Lakshmidhara wrote Kritya-kalpataru); Jayachandra (Jaichand) killed at Chandawar (1194).', 'Paramaras (Malwa, Dhara): Munja (Vakpati), Raja Bhoja (1010–1055): founded Bhojpur and its lake, Bhoja Shala (Sanskrit college) at Dhara; wrote Samarangana Sutradhara (architecture) and Yuktikalpataru.', 'Chandelas (Jejakabhukti/Bundelkhand; Khajuraho, Mahoba, Kalinjar): Yashovarman (Lakshmana temple), Dhanga (Vishvanatha temple), Vidyadhara (Kandariya Mahadeva; resisted Mahmud); Paramardi defeated by Prithviraj.', 'Chaulukyas / Solankis (Gujarat; Anhilwara): Bhima I (Modhera Sun temple 1026, after Mahmud’s raid); Jayasimha Siddharaja; Kumarapala (Jain under Hemachandra); Mularaja II and Naikidevi defeated Ghori (1178). Vaghelas later; Karna lost to Alauddin (1299).', 'Kalachuris of Tripuri (Chedi): Gangeyadeva, Lakshmikarna.', 'Guhilas / Sisodias of Mewar (Chittor), Kachhwahas (Amber), Rathors (Marwar) rise later.'],
      },
      admin: { 'Feudal polity': ['Kingdoms divided among clan members and samantas; land grants; military obligations; frequent wars over prestige.'] },
      society: { 'Society': ['Warrior code of honour; jauhar and saka; sati spread among the nobility. Rigid caste; growth of Kayasthas.'] },
      art: { 'Temples': ['Khajuraho group (Chandela, c. 950–1050; UNESCO WHS): Nagara style; Kandariya Mahadeva (largest), Lakshmana, Vishvanatha, Chaunsath Yogini (granite); Jain Parshvanatha temple.', 'Solanki style: Modhera Sun temple (stepped tank, Surya kund), Rani ki Vav (Patan; stepwell built by Udayamati, queen of Bhima I; UNESCO WHS), Dilwara (Vimala Vasahi, Mount Abu).', 'Bhojeshvara temple at Bhojpur (unfinished, Paramara).'] },
      literature: { 'Literature': ['Prithviraj Raso (Chand Bardai, Hindi/Apabhramsha), Prithvirajavijaya (Jayanaka), Gita Govinda (Jayadeva, at Lakshmanasena’s court in Bengal), Hemachandra (Kumarapalacharita, Desinamamala), Rajatarangini (Kalhana, Kashmir).'] },
      exam: { 'Pointers': ['First Battle of Tarain 1191: Prithviraj won. Second 1192: Ghori won.', 'Rani ki Vav and Modhera Sun temple: Solanki period.', 'Raja Bhoja: Paramara, Dhara, Bhojpur lake.'] },
    },
  },

  // ------------------------------------------------------------------ REGIONAL KINGDOMS (DECCAN, EAST, KASHMIR)
  {
    id: 'regional-early', name: 'Regional kingdoms of the Deccan, east and Kashmir', short: 'Regional kingdoms', era: 'early', lane: 'south', start: 973, end: 1343, color: '#0284c7',
    capital: 'Kalyani, Halebidu (Dwarasamudra), Warangal, Devagiri, Puri/Cuttack, Srinagar', founder: 'Several dynasties', ncert: [],
    summary: 'Later Chalukyas of Kalyani, Hoysalas, Kakatiyas, Yadavas of Devagiri, Eastern Gangas of Odisha, and the kingdoms of Kashmir: patrons of distinctive temple styles; most were swept away by Alauddin Khalji’s and Muhammad bin Tughlaq’s armies.',
    map: { places: [['Kalyani', 76.95, 17.88, 'capital'], ['Halebidu (Dwarasamudra)', 75.99, 13.21, 'capital'], ['Belur', 75.86, 13.16, 'temple'], ['Somanathapura', 76.88, 12.28, 'temple'], ['Warangal', 79.59, 17.97, 'capital'], ['Ramappa', 79.94, 18.26, 'temple'], ['Devagiri', 75.21, 19.94, 'capital'], ['Konark', 86.09, 19.89, 'temple'], ['Puri (Jagannath)', 85.82, 19.8, 'temple'], ['Bhubaneswar (Lingaraja)', 85.83, 20.24, 'temple'], ['Srinagar', 74.8, 34.08, 'capital'], ['Martand', 75.21, 33.75, 'temple'], ['Lakkundi', 75.72, 15.39, 'temple']] },
    dims: {
      exam: { 'Pointers': ['Ramappa temple (Kakatiya, Palampet) became a UNESCO WHS in 2021; the Hoysala temples of Belur, Halebidu and Somanathapura in 2023.', 'Konark Sun temple (Narasimhadeva I, Eastern Ganga): chariot of 24 wheels drawn by 7 horses; “Black Pagoda”.', 'Mitakshara (Vijnaneshvara, court of Vikramaditya VI) vs Dayabhaga (Jimutavahana, Bengal): two schools of Hindu inheritance law.'] },
    },
    parts: [
      { id: 'kalyani', name: 'Later Chalukyas of Kalyani', start: 973, end: 1189, title: 'Western (Later) Chalukyas of Kalyani (973–1189)',
        summary: 'Tailapa II overthrew the Rashtrakutas; long wars with the Cholas.',
        dims: {
          political: { 'Rulers': ['Tailapa II (973): defeated the Rashtrakutas and the Paramara Munja.', 'Someshvara I: founded Kalyani; fought the Cholas (Koppam 1054).', 'Vikramaditya VI (1076–1126): the greatest; started the Chalukya-Vikrama era (1076); court: Bilhana (Vikramankadevacharita) and Vijnaneshvara (Mitakshara commentary on the Yajnavalkya Smriti).', 'Decline: Kalachuris of Kalyani (Bijjala, whose minister was Basavanna), then partition among the Hoysalas, Yadavas and Kakatiyas.'] },
          religion: { 'Lingayat (Virashaiva) movement': ['Basavanna (12th c.), minister of the Kalachuri Bijjala at Kalyani; with Allama Prabhu and Akka Mahadevi; vachanas in Kannada; rejected caste, idol worship and Vedic ritual; Anubhava Mantapa (hall of spiritual experience).'] },
          art: { 'Temples': ['Lakkundi, Ittagi (Mahadeva temple), Kuruvatti: refined Vesara style with ornate pillars; soapstone.'] },
        } },
      { id: 'hoysala', name: 'Hoysalas', start: 1026, end: 1343, title: 'Hoysalas of Dwarasamudra (c. 1026–1343)',
        summary: 'Soapstone temples on star-shaped platforms; ended by the Delhi Sultanate.',
        dims: {
          political: { 'Rulers': ['Founder Sala (legend: killed a tiger: the emblem). Vishnuvardhana (Bittiga, 1108–1152): converted from Jainism to Vaishnavism under Ramanuja; built the Chennakeshava temple at Belur (1117) to mark his victory over the Cholas at Talakad.', 'Veera Ballala II; Veera Ballala III: defeated by Malik Kafur (1311); died fighting the Madurai Sultanate (1343). Vijayanagara arose in their space.'] },
          art: { 'Hoysala style': ['Stellate (star-shaped) plans on a raised platform (jagati); chloritic schist (soapstone) allowing fine carving; lathe-turned pillars; madanikas (bracket figures).', 'Chennakeshava (Belur), Hoysaleshvara (Halebidu, twin shrines), Keshava (Somanathapura, built by Somanatha under Narasimha III).'] },
        } },
      { id: 'kakatiya', name: 'Kakatiyas', start: 1083, end: 1323, title: 'Kakatiyas of Warangal (c. 1083–1323)',
        summary: 'Telugu kingdom with great tanks and the Ramappa temple; Rudramadevi’s rule.',
        dims: {
          political: { 'Rulers': ['Prola II, Rudradeva (Thousand Pillar temple, Hanamkonda), Ganapatideva (moved capital to Warangal; Ramappa temple built by his general Recharla Rudra in 1213).', 'Rudramadevi (1262–1289): one of the few women rulers; Marco Polo praised her rule (visited Motupalli port).', 'Prataparudra II: surrendered to Malik Kafur (1310); conquered by Ulugh Khan (Muhammad bin Tughlaq) in 1323.'] },
          economy: { 'Economy': ['Tank irrigation (Ramappa, Pakhal, Laknavaram lakes); Motupalli port; Kakatiya Kala Thoranam (gateway of Warangal fort) is the Telangana emblem.'] },
          art: { 'Temples': ['Ramappa (Rudreshwara) temple: floating bricks in the shikhara, sandstone with dolerite brackets.'] },
        } },
      { id: 'yadava', name: 'Yadavas of Devagiri', start: 1187, end: 1317, title: 'Seunas / Yadavas of Devagiri (1187–1317)',
        summary: 'First southern kingdom attacked by the Delhi Sultanate (1296).',
        dims: {
          political: { 'Rulers': ['Bhillama V founded Devagiri (c. 1187). Singhana II: the greatest. Court of Simhana: Sarangadeva wrote Sangita Ratnakara (music).', 'Ramachandradeva paid tribute to Alauddin Khalji after his raid on Devagiri (1296), the first Turkish raid on the Deccan; finally annexed (1317) by Mubarak Shah. Devagiri became Daulatabad under Muhammad bin Tughlaq.'] },
          literature: { 'Literature': ['Hemadri (Hemadpant), minister: Chaturvarga Chintamani; Hemadpanti temple style. Dnyaneshwar wrote the Dnyaneshwari (Marathi commentary on the Gita, 1290) in this period.'] },
        } },
      { id: 'eastganga', name: 'Eastern Gangas of Odisha', start: 1078, end: 1434, title: 'Eastern Gangas (11th–15th c.)',
        summary: 'Builders of the Jagannath temple at Puri and the Konark Sun temple.',
        dims: {
          political: { 'Rulers': ['Anantavarman Chodaganga (1078–1147): began the Jagannath temple at Puri; ruled from the Ganga to the Godavari.', 'Narasimhadeva I (1238–1264): built the Konark Sun temple; fought the Bengal sultans.', 'Succeeded by the Gajapatis (Suryavamshis: Kapilendra, 1434).'] },
          art: { 'Kalinga style (Odishan Nagara)': ['Deul (sanctum with curvilinear tower: rekha deul), jagamohana (assembly hall: pidha deul), nata mandira, bhoga mandapa.', 'Lingaraja (Bhubaneswar, 11th c., Somavamshi), Mukteshvara (“gem of Odishan architecture”), Rajarani, Jagannath (Puri), Konark (UNESCO WHS).'] },
        } },
      { id: 'kashmir', name: 'Kashmir', start: 625, end: 1339, title: 'Karkotas, Utpalas and Loharas of Kashmir',
        summary: 'Known from Kalhana’s Rajatarangini (1148).',
        dims: {
          political: { 'Dynasties': ['Karkota: Durlabhavardhana (Xuanzang visited); Lalitaditya Muktapida (c. 724–760): conquered widely; built the Martand Sun temple.', 'Utpala: Avantivarman (855–883): founded Avantipur; his engineer Suyya drained and irrigated the valley.', 'Queen Didda (980–1003) ruled with an iron hand.', 'Lohara dynasty: Harsha of Kashmir (1089–1101) plundered temples (“Turushka”); Kalhana wrote under Jayasimha.', 'Shah Mir founded the Muslim Shah Miri dynasty (1339); Zain-ul-Abidin (Budshah) was famously tolerant.'] },
          literature: { 'Literature': ['Rajatarangini (Kalhana, Sanskrit verse, 8 tarangas, 1148). Kashmir Shaivism (Trika): Vasugupta (Shiva Sutras), Abhinavagupta (Tantraloka; Abhinavabharati on the Natyashastra). Kshemendra, Somadeva (Kathasaritsagara).'] },
        } },
    ],
  },

  // ------------------------------------------------------------------ ART & CULTURE: TEMPLES (theme)
  {
    id: 'temples', name: 'Temple architecture of India', short: 'Temple architecture', era: 'ancient', lane: 'theme', start: 400, end: 1700, color: '#f59e0b',
    ncert: ['t1c4'],
    summary: 'From the flat-roofed Gupta shrine to the great Nagara, Dravida and Vesara temples, with regional sub-styles. (Art & Culture)',
    map: { places: [['Deogarh', 78.24, 24.53, 'temple'], ['Khajuraho', 79.93, 24.85, 'temple'], ['Konark', 86.09, 19.89, 'temple'], ['Modhera', 72.13, 23.58, 'temple'], ['Thanjavur', 79.14, 10.79, 'temple'], ['Mamallapuram', 80.19, 12.62, 'temple'], ['Madurai', 78.12, 9.93, 'temple'], ['Pattadakal', 75.82, 15.95, 'temple'], ['Belur', 75.86, 13.16, 'temple'], ['Ellora', 75.18, 20.03, 'temple'], ['Bishnupur', 87.32, 23.07, 'temple'], ['Martand', 75.21, 33.75, 'temple']] },
    dims: {
      art: {
        'Parts of a Hindu temple': ['Garbhagriha (sanctum, with the main deity); mandapa (hall); shikhara / vimana (tower: shikhara in the north, vimana in the south); amalaka (ribbed stone disc on a Nagara shikhara) and kalasha; vahana (mount of the deity) facing the sanctum; antarala (vestibule); jagati (raised platform); pradakshina patha (circumambulation path); gopuram (gateway, south); torana.', 'Seven stages of evolution (from Gupta flat-roofed shrines to large complexes).'],
        'Nagara (North)': ['Built on a raised plinth, usually without boundary walls or water tanks; curvilinear shikhara.', 'Shikhara types: rekha-prasada / latina (simple curvilinear), phamsana (broader, sloping straight lines: used for mandapas), valabhi (barrel-vaulted roof).', 'Schools: Odishan (Kalinga: deul, jagamohana; Lingaraja, Konark, Jagannath), Khajuraho (Chandela: many mini-shikharas, urushringas), Solanki (Modhera, with stepped tanks), Rajasthan (Osian), Kashmir (Martand).'],
        'Dravida (South)': ['Within a compound wall, entrance through a gopuram; pyramidal vimana rising in storeys; a water tank often in the compound; dvarapalas (door guardians).', 'Pallava → Chola (Brihadeshvara) → Pandya and Vijayanagara (gopurams dominate; raya-gopurams; kalyana mandapa) → Nayaka (Madurai Meenakshi; long corridors).', 'Shapes: kuta / chaturasra (square), shala / ayatasra (rectangular), gaja-prishta (elephant-back, apsidal), vritta (circular), ashtasra (octagonal).'],
        'Vesara (Deccan)': ['Mixture of Nagara and Dravida: Later Chalukyas (Lakkundi, Ittagi) and Hoysalas (star plan on a jagati, soapstone).'],
        'Other regional styles': ['Bengal: terracotta temples with curved bangla roofs (Bishnupur: Malla kings; jor-bangla, char-chala).', 'Hill architecture (Kashmir, Himachal: timber roofs; Masrur rock-cut temples).', 'Buddhist and Jain temples follow the same styles (Dilwara, Ranakpur, Palitana; Mahabodhi with a brick shikhara).'],
      },
      terms: { Garbhagriha: 'Sanctum sanctorum', Shikhara: 'Curvilinear tower (north)', Vimana: 'Pyramidal tower over the sanctum (south)', Gopuram: 'Monumental gateway (south)', Amalaka: 'Ribbed disc atop a Nagara shikhara', Mandapa: 'Pillared hall', Antarala: 'Vestibule between hall and sanctum', Jagati: 'Raised platform', Urushringa: 'Subsidiary shikharas clustering on the main one (Khajuraho)', Panchayatana: 'Main shrine with four subsidiary shrines at the corners' },
      exam: { 'Pointers': ['Panchayatana plan: Dashavatara temple, Deogarh (earliest example).', 'Kandariya Mahadeva: largest at Khajuraho. Lingaraja: Bhubaneswar. Konark: Narasimhadeva I.', 'Vesara is also called the Chalukyan style.'] },
    },
  },

  // ------------------------------------------------------------------ ART & CULTURE: PAINTING, MUSIC, DANCE (theme)
  {
    id: 'performing', name: 'Painting, music, dance and theatre', short: 'Painting, music & dance', era: 'ancient', lane: 'theme', start: -200, end: 1800, color: '#ec4899',
    ncert: [],
    summary: 'Prelims-oriented summary of Indian painting traditions, music, classical dances and theatre. (Art & Culture)',
    map: { places: [['Ajanta', 75.7, 20.55, 'site'], ['Bagh', 74.79, 22.36, 'site'], ['Sittanavasal', 78.72, 10.45, 'site'], ['Lepakshi', 77.61, 13.8, 'temple'], ['Kishangarh', 74.87, 26.58, 'city'], ['Basohli', 75.82, 32.5, 'city'], ['Kangra', 76.27, 32.1, 'city'], ['Kalamandalam (Kerala)', 76.26, 10.73, 'site']] },
    dims: {
      art: {
        'Murals': ['Ajanta (2nd c. BCE – 5th c. CE): fresco-secco (tempera) on lime plaster; Jataka themes; Padmapani; caves 1, 2, 16, 17 for paintings. Bagh (MP), Badami, Ellora (Kailasa, Jain caves), Sittanavasal (Jain, Pandya/Pallava, TN), Brihadeshvara (Chola), Lepakshi (Vijayanagara, Andhra), Kerala murals (Mattancherry palace).'],
        'Miniatures': ['Pala (palm-leaf manuscripts, 8th–12th c.) and Western Indian / Apabhramsha (Jain Kalpasutra, Gujarat).', 'Sultanate: Nimatnama (Malwa, Ghiyas Shah), Persian influence. Deccani: Bijapur, Golconda, Ahmadnagar (Tarif-i-Hussain Shahi).', 'Mughal: Humayun brought Mir Sayyid Ali and Abdus Samad; Akbar’s karkhana (Hamzanama, Razmnama, Akbarnama; Daswanth, Basawan); Jahangir’s naturalism (Ustad Mansur: birds, “Nadir-ul-asr”; Abul Hasan “Nadir-uz-zaman”; Bishandas portraits); decline under Aurangzeb.', 'Rajasthani: Mewar (Sahibdin), Bundi, Kota (hunting scenes), Kishangarh (Bani Thani by Nihal Chand, “Indian Mona Lisa”, under Sawant Singh), Marwar, Jaipur.', 'Pahari: Basohli (bold colours, beetle-wing), Guler, Kangra (Raja Sansar Chand; Gita Govinda, Bhagavata themes; Nainsukh).'],
        'Folk painting': ['Madhubani / Mithila (Bihar), Warli (Maharashtra, tribal), Pattachitra (Odisha, Bengal), Kalamkari (Andhra: Srikalahasti hand-painted, Machilipatnam block), Phad (Rajasthan, scroll of Pabuji), Pithora (Gujarat, Rathwa Bhils), Kalighat (Bengal), Cheriyal scrolls (Telangana), Gond (MP), Thangka (Sikkim, Buddhist), Manjusha (Bihar, Angika).'],
      },
      literature: {
        'Music': ['Sama Veda: origin. Bharata’s Natyashastra (c. 200 BCE–200 CE): drama, dance, music; nine rasas (Abhinavagupta added shanta). Matanga’s Brihaddeshi first uses “raga”. Sarangadeva’s Sangita Ratnakara (13th c., Yadava court).', 'Hindustani: dhrupad (Raja Man Singh Tomar of Gwalior; Tansen; Dagar family), khayal (Sultan Hussain Sharqi / Amir Khusrau by tradition; Sadarang and Adarang), thumri, tappa, dadra; gharanas (Gwalior, Agra, Kirana, Jaipur, Patiala).', 'Carnatic: Purandara Dasa (“father of Carnatic music”), the Trinity: Tyagaraja, Muthuswami Dikshitar, Syama Sastri; Venkatamakhin’s 72 melakarta system (Chaturdandi Prakashika).', 'Amir Khusrau: said to have invented the sitar, tabla (traditional) and qawwali, and the tarana.'],
      },
      society: {
        'Classical dances (Sangeet Natak Akademi recognises 8; Ministry of Culture adds Chhau)': ['Bharatanatyam (Tamil Nadu): from sadir of the devadasis; revived by Rukmini Devi Arundale and E. Krishna Iyer; ekaharya (one dancer plays many roles).', 'Kathakali (Kerala): dance-drama, elaborate make-up (pacha, kathi, thadi, kari, minukku), only men traditionally; Vallathol founded Kerala Kalamandalam (1930).', 'Mohiniyattam (Kerala): lasya, solo female, Vishnu as Mohini.', 'Kuchipudi (Andhra Pradesh): from the village Kuchipudi; Siddhendra Yogi; dancing on the rim of a brass plate (tarangam).', 'Odissi (Odisha): maharis and gotipuas; tribhanga posture; Kelucharan Mohapatra.', 'Kathak (North): kathakars (storytellers); Mughal court influence; gharanas of Lucknow, Jaipur, Banaras; chakkars and footwork (tatkar).', 'Manipuri (Manipur): Ras Lila; jagoi; no ghungroos; Rabindranath Tagore popularised it at Shantiniketan.', 'Sattriya (Assam): created by Srimanta Sankaradeva in the sattras (15th c.); recognised in 2000.'],
        'Folk theatre': ['Yakshagana (Karnataka), Bhavai (Gujarat), Jatra (Bengal), Nautanki (UP), Tamasha (Maharashtra; lavani), Koodiyattam (Kerala: oldest surviving Sanskrit theatre; UNESCO intangible heritage), Ankia Naat (Assam, Sankaradeva), Therukoothu (TN), Swang (Haryana), Ramlila (UNESCO), Mudiyettu (Kerala, UNESCO).'],
      },
      terms: { Rasa: 'Aesthetic flavour/emotion evoked by art (Natyashastra)', Tandava: 'Vigorous masculine aspect of dance', Lasya: 'Graceful feminine aspect of dance', Mudra: 'Symbolic hand gesture', Abhinaya: 'Expression: angika (body), vachika (speech), aharya (costume), sattvika (emotion)', Raga: 'Melodic framework', Tala: 'Rhythmic cycle', Gharana: 'Lineage-based school of music or dance' },
      exam: { 'Pointers': ['Bani Thani: Kishangarh school.', 'Sattriya: Sankaradeva; Ankia Naat: also Sankaradeva.', 'UNESCO intangible heritage from India includes Koodiyattam, Ramlila, Vedic chanting, Ramman (Garhwal), Mudiyettu, Kalbelia, Chhau, Buddhist chanting of Ladakh, Sankirtana of Manipur, Kumbh Mela, Navroz, Yoga, Durga Puja in Kolkata, Garba of Gujarat.'] },
    },
  },
]
