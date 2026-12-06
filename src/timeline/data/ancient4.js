// Smaller dynasties that complete the parallel picture: Kalabhras, Kadambas, Western Gangas, Maitrakas,
// Maukharis, Pandyas, Chera Perumals.

export const ANCIENT_4 = [
  {
    id: 'kadamba', name: 'Kadambas of Banavasi', short: 'Kadambas', era: 'ancient', lane: 'deccan', start: 345, end: 540, color: '#14b8a6',
    capital: 'Banavasi', founder: 'Mayurasharma', ncert: [],
    summary: 'First native dynasty of Karnataka; a Brahmana who took up arms after an insult at the Pallava ghatika of Kanchi.',
    map: { extent: [[74, 15.8], [76, 15.8], [76.4, 13.5], [74.6, 13.2], [74, 15.8]], places: [['Banavasi', 75.02, 14.53, 'capital'], ['Talagunda', 75.18, 14.42, 'site'], ['Halmidi', 75.99, 13.07, 'site']] },
    dims: {
      political: { 'Rulers': ['Mayurasharma (c. 345–365): founded the kingdom after a quarrel with the Pallavas; performed 18 Ashvamedhas (claimed).', 'Kakusthavarma (c. 405–430): greatest; marriage alliances with the Guptas and Vakatakas (Talagunda inscription).', 'Absorbed by the Chalukyas of Badami (Pulakeshin II took Banavasi).'] },
      sources: { 'Inscriptions': ['Talagunda pillar inscription (Shantivarma; Sanskrit) tells the story of Mayurasharma.', 'Halmidi inscription (c. 450): earliest known inscription in Kannada.'] },
      art: { 'Architecture': ['Kadamba shikhara (stepped pyramidal tower with a kalasha) influenced later Karnataka temples; Madhukeshwara temple at Banavasi.'] },
      exam: { 'Pointers': ['Halmidi: first Kannada inscription. Kadambas: Banavasi.'] },
    },
  },
  {
    id: 'westganga', name: 'Western Gangas of Talakad', short: 'Western Gangas', era: 'ancient', lane: 'south', start: 350, end: 1000, color: '#0e7490',
    capital: 'Kolar, then Talakad', founder: 'Konganivarma', ncert: [],
    summary: 'Long-lived dynasty of southern Karnataka (Gangavadi), great patrons of Jainism; their minister built the Gommateshvara.',
    map: { extent: [[76, 13.6], [78.3, 13.4], [78.3, 11.8], [76.2, 11.8], [76, 13.6]], places: [['Talakad', 77.03, 12.19, 'capital'], ['Kolar', 78.13, 13.14, 'capital'], ['Shravanabelagola', 76.48, 12.86, 'temple']] },
    dims: {
      political: { 'Rulers': ['Durvinita (6th c.): scholar-king; translated Gunadhya’s Brihatkatha into Sanskrit (tradition); ally of the Chalukyas.', 'Shivamara, Sripurusha; later feudatories of the Rashtrakutas (marriage ties; Butuga II helped Krishnadeva III win Takkolam, 949).', 'Rachamalla IV: minister Chamundaraya built the Gommateshvara (Bahubali) at Shravanabelagola (c. 983); Chamundaraya Purana (Kannada prose). Conquered by the Cholas (Rajaraja I took Talakad, c. 1004).'] },
      religion: { 'Religion': ['Jainism the dominant faith of the court; basadis at Shravanabelagola (Chandragiri hill).'] },
    },
  },
  {
    id: 'maitraka', name: 'Maitrakas of Vallabhi', short: 'Maitrakas', era: 'ancient', lane: 'west', start: 475, end: 776, color: '#a855f7',
    capital: 'Vallabhi (Saurashtra)', founder: 'Bhatarka (Gupta general)', ncert: [],
    summary: 'Gupta feudatories who became independent in Saurashtra; Vallabhi was a great centre of learning and of the second Jain council.',
    map: { extent: [[69, 23.2], [72.5, 23.4], [72.8, 21.2], [70.5, 20.7], [69, 21.8], [69, 23.2]], places: [['Vallabhi', 71.88, 21.89, 'capital'], ['Girnar', 70.52, 21.52, 'site']] },
    dims: {
      political: { 'Rulers': ['Bhatarka (c. 475): Gupta senapati. Dhruvasena II married Harsha’s daughter and became his ally (Xuanzang saw him at the Prayag assembly).', 'Ended by Arab raids from Sindh (c. 776).'] },
      literature: { 'Learning': ['Vallabhi university (Hinayana): rival of Nalanda (I-tsing). Second Jain council at Vallabhi (512) under Devardhi Kshamasramana.'] },
    },
  },
  {
    id: 'maukhari', name: 'Maukharis of Kannauj', short: 'Maukharis', era: 'ancient', lane: 'north', start: 550, end: 606, color: '#f43f5e',
    capital: 'Kannauj', founder: 'Ishanavarman (first independent ruler)', ncert: [],
    summary: 'Post-Gupta rulers of Kannauj; the murder of Grahavarman led to Harsha’s accession and made Kannauj the political centre of the north.',
    map: { places: [['Kannauj', 79.92, 27.05, 'capital']] },
    dims: { political: { 'Rulers': ['Ishanavarman fought the Later Guptas and the Hunas (Haraha inscription, 554).', 'Grahavarman married Rajyashri (Harsha’s sister); killed by Devagupta of Malwa (606); Harsha inherited Kannauj.'] } },
  },
  {
    id: 'kalabhra', name: 'Kalabhra interregnum', short: 'Kalabhras', era: 'ancient', lane: 'south', start: 300, end: 575, color: '#78716c',
    capital: '—', founder: 'Unknown', ncert: [],
    summary: 'A “dark age” in Tamil history between the Sangam kingdoms and the Pallava–Pandya revival; the Kalabhras are said to have favoured Buddhism and Jainism and revoked Brahmadeya grants.',
    map: { places: [['Madurai', 78.12, 9.93, 'city']] },
    dims: { political: { 'Overview': ['Known mainly from the Velvikudi plates (Pandya) and literary references; ended by the Pandya Kadungon and the Pallava Simhavishnu.', 'Period of the Eighteen Minor Works (incl. Tirukkural, Naladiyar) and Jain–Buddhist literature.'] } },
  },
  {
    id: 'pandya', name: 'Pandyas of Madurai', short: 'Pandyas', era: 'early', lane: 'south', start: 590, end: 1323, color: '#e11d48',
    capital: 'Madurai', founder: 'Kadungon (first empire)', ncert: [],
    summary: 'Two phases of Pandya power: the First empire (6th–10th c.) rivalling the Pallavas, and the Second (13th c.) that replaced the Cholas, praised by Marco Polo, and ended by Malik Kafur and Khusrau Khan.',
    map: { extent: [[77.2, 10.6], [79.4, 10.6], [79.3, 9.2], [78.2, 8.1], [77.2, 8.1], [77.2, 10.6]], places: [['Madurai', 78.12, 9.93, 'capital'], ['Kayal (Marco Polo)', 78.13, 8.6, 'port'], ['Korkai', 78.07, 8.63, 'port'], ['Srirangam', 78.69, 10.86, 'temple']] },
    dims: {
      political: { 'First empire (c. 590–920)': ['Kadungon ended the Kalabhras. Arikesari Maravarman (Nedumaran) converted from Jainism to Shaivism under Sambandar. Varaguna II lost to the Pallava–Ganga coalition at Sripurambiyam (c. 885), which opened the way for the Cholas.'], 'Second empire (c. 1190–1323)': ['Jatavarman Sundara Pandya (1251–68): defeated the Cholas and Hoysalas; gilded the Srirangam temple (Ponmeinda Perumal).', 'Maravarman Kulasekhara I (1268–1310): Marco Polo (1293) visited the Pandya port of Kayal and praised its wealth and the pearl fishery; Wassaf mentions the horse trade.', 'Civil war between Sundara and Vira Pandya invited Malik Kafur (1311); Madurai became a Sultanate province (1323–1335/78).'] },
      exam: { 'Pointers': ['Marco Polo: Pandya kingdom (and Kakatiya Rudramadevi).', 'Velvikudi and Sinnamanur plates: Pandya sources.'] },
    },
  },
  {
    id: 'chera', name: 'Chera Perumals of Mahodayapuram', short: 'Chera Perumals', era: 'early', lane: 'south', start: 800, end: 1124, color: '#84cc16',
    capital: 'Mahodayapuram (Kodungallur)', founder: 'Kulasekhara (Kulasekhara Alvar, by tradition)', ncert: [],
    summary: 'Later Chera kingdom of Kerala; Malayalam emerges; Jewish and Syrian Christian trading communities receive copper-plate charters.',
    map: { places: [['Mahodayapuram (Kodungallur)', 76.21, 10.22, 'capital'], ['Quilon (Kollam)', 76.6, 8.89, 'port'], ['Kandalur Salai', 76.95, 8.48, 'battle']] },
    dims: {
      political: { 'Overview': ['Kulasekhara Alvar (Mukundamala, Perumal Tirumozhi). Sthanu Ravi: Tharisapalli copper plates (849) to Syrian Christians at Quilon.', 'Bhaskara Ravi: Jewish copper plates (c. 1000) to Joseph Rabban.', 'Wars with the Cholas (Rajaraja destroyed the fleet at Kandalur Salai). After the Perumals, Kerala split into Venad, Kolathunadu, Calicut (Zamorins), Cochin.'] },
      literature: { 'Language': ['Malayalam emerges from Tamil; Kulasekhara’s Sanskrit plays; Koodiyattam theatre (Tapatisamvarana).'] },
    },
  },
]
