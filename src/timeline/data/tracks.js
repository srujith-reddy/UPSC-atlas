// How entries become rows on the parallel timeline: which regional lane each dynasty runs in, the
// kings shown inside each bar, and containers (tripartite struggle, regional kingdoms...) split into
// one row per dynasty. Dates for kings are regnal years, approximate where historians differ.

// lane per entry (entries not listed keep their own `lane`)
export const LANE_OF = {
  harappan: 'nw', persogreek: 'nw', hunas: 'nw', arabs: 'nw', ghaznavid: 'nw', ghurid: 'nw', mongolthreat: 'nw',
  timur: 'nw', nadirshah: 'nw', abdaliinv: 'nw', europeans: 'abroad',
  vedic: 'north', magadha: 'north', maurya: 'north', shunga: 'north', kanva: 'north', gupta: 'north', harsha: 'north', sultanate: 'north', mughal: 'north',
  kalinga: 'east',
  satavahana: 'deccan', vakataka: 'deccan', chalukya: 'deccan', maratha: 'deccan',
  sangam: 'south', pallava: 'south', chola: 'south', vijayanagara: 'south',
}

export const START_OF = { maratha: 1646 }

// kings drawn inside a dynasty's bar: [name, from, to]
export const KINGS = {
  magadha: [['Bimbisara', -544, -492], ['Ajatashatru', -492, -460], ['Udayin', -460, -444], ['Later Haryankas', -444, -413], ['Shishunaga', -413, -395], ['Kalashoka', -395, -367], ['Shishunaga line', -367, -345], ['Mahapadma Nanda', -345, -329], ['Dhana Nanda', -329, -321]],
  maurya: [['Chandragupta', -321, -297], ['Bindusara', -297, -273], ['(interregnum)', -273, -268], ['Ashoka', -268, -232], ['Dasharatha', -232, -224], ['Samprati', -224, -215], ['Later Mauryas', -215, -187], ['Brihadratha', -187, -185]],
  shunga: [['Pushyamitra', -185, -149], ['Agnimitra', -149, -141], ['Vasujyeshtha · Vasumitra', -141, -124], ['Bhagabhadra', -110, -83], ['Devabhuti', -83, -73]],
  kanva: [['Vasudeva', -73, -64], ['Bhumimitra', -64, -50], ['Narayana', -50, -38], ['Susharman', -38, -28]],
  satavahana: [['Simuka', -60, -37], ['Satakarni I', -37, -10], ['Hala', 20, 25], ['Gautamiputra Satakarni', 106, 130], ['Vasishthiputra Pulumayi', 130, 158], ['Yajna Sri Satakarni', 165, 194], ['Later Satavahanas', 194, 225]],
  kalinga: [['Kharavela', -50, 10]],
  gupta: [['Sri Gupta · Ghatotkacha', 275, 319], ['Chandragupta I', 319, 335], ['Samudragupta', 335, 375], ['Ramagupta', 375, 376], ['Chandragupta II', 376, 415], ['Kumaragupta I', 415, 455], ['Skandagupta', 455, 467], ['Purugupta · Budhagupta', 467, 500], ['Narasimhagupta · Bhanugupta', 500, 540], ['Vishnugupta', 540, 550]],
  vakataka: [['Vindhyashakti', 250, 270], ['Pravarasena I', 270, 330], ['Rudrasena I · Prithvisena I', 330, 380], ['Rudrasena II', 380, 385], ['Prabhavati Gupta (regent)', 385, 405], ['Pravarasena II', 419, 455], ['Harishena (Vatsagulma)', 475, 500]],
  harsha: [['Prabhakaravardhana', 580, 605], ['Rajyavardhana', 605, 606], ['Harshavardhana', 606, 647]],
  pallava: [['Shivaskandavarman (early)', 275, 350], ['Vishnugopa', 350, 375], ['Simhavishnu', 575, 600], ['Mahendravarman I', 600, 630], ['Narasimhavarman I', 630, 668], ['Mahendravarman II', 668, 670], ['Parameshvaravarman I', 670, 695], ['Narasimhavarman II (Rajasimha)', 695, 722], ['Parameshvaravarman II', 722, 731], ['Nandivarman II', 731, 795], ['Dantivarman', 795, 846], ['Nandivarman III', 846, 869], ['Nripatunga', 869, 880], ['Aparajita', 880, 897]],
  chalukya: [['Pulakeshin I', 543, 566], ['Kirtivarman I', 566, 597], ['Mangalesha', 597, 609], ['Pulakeshin II', 610, 642], ['(Pallava occupation)', 642, 655], ['Vikramaditya I', 655, 680], ['Vinayaditya', 680, 696], ['Vijayaditya', 696, 733], ['Vikramaditya II', 733, 744], ['Kirtivarman II', 744, 753]],
  chola: [['Vijayalaya', 850, 871], ['Aditya I', 871, 907], ['Parantaka I', 907, 955], ['Gandaraditya · Sundara', 955, 970], ['Uttama', 970, 985], ['Rajaraja I', 985, 1014], ['Rajendra I', 1014, 1044], ['Rajadhiraja I', 1044, 1054], ['Rajendra II', 1054, 1063], ['Virarajendra', 1063, 1070], ['Kulottunga I', 1070, 1122], ['Vikrama Chola', 1122, 1135], ['Kulottunga II', 1135, 1150], ['Rajaraja II', 1150, 1173], ['Rajadhiraja II', 1173, 1178], ['Kulottunga III', 1178, 1218], ['Rajaraja III', 1218, 1256], ['Rajendra III', 1256, 1279]],
  sultanate: [['Aibak', 1206, 1210], ['Aram Shah', 1210, 1211], ['Iltutmish', 1211, 1236], ['Ruknuddin', 1236, 1236.6], ['Razia', 1236.6, 1240], ['Bahram', 1240, 1242], ['Masud', 1242, 1246], ['Nasiruddin Mahmud', 1246, 1266], ['Balban', 1266, 1287], ['Kaiqubad', 1287, 1290], ['Jalaluddin Khalji', 1290, 1296], ['Alauddin Khalji', 1296, 1316], ['Mubarak Khalji', 1316, 1320], ['Ghiyasuddin Tughlaq', 1320, 1325], ['Muhammad bin Tughlaq', 1325, 1351], ['Firoz Shah Tughlaq', 1351, 1388], ['Later Tughlaqs', 1388, 1414], ['Khizr Khan', 1414, 1421], ['Mubarak Shah', 1421, 1434], ['Muhammad Shah', 1434, 1445], ['Alam Shah', 1445, 1451], ['Bahlol Lodi', 1451, 1489], ['Sikandar Lodi', 1489, 1517], ['Ibrahim Lodi', 1517, 1526]],
  mughal: [['Babur', 1526, 1530], ['Humayun', 1530, 1540], ['Sher Shah Suri', 1540, 1545], ['Islam Shah Suri', 1545, 1553], ['Later Surs', 1553, 1555], ['Humayun', 1555, 1556], ['Akbar', 1556, 1605], ['Jahangir', 1605, 1627], ['Shah Jahan', 1628, 1658], ['Aurangzeb', 1658, 1707], ['Bahadur Shah I', 1707, 1712], ['Jahandar Shah', 1712, 1713], ['Farrukhsiyar', 1713, 1719], ['Muhammad Shah', 1719, 1748], ['Ahmad Shah', 1748, 1754], ['Alamgir II', 1754, 1759], ['Shah Alam II', 1759, 1806], ['Akbar II', 1806, 1837], ['Bahadur Shah Zafar', 1837, 1857]],
  vijayanagara: [['Harihara I', 1336, 1356], ['Bukka I', 1356, 1377], ['Harihara II', 1377, 1404], ['Deva Raya I', 1406, 1422], ['Deva Raya II', 1424, 1446], ['Mallikarjuna', 1446, 1465], ['Virupaksha II', 1465, 1485], ['Saluva Narasimha', 1485, 1491], ['Immadi Narasimha', 1491, 1505], ['Vira Narasimha', 1505, 1509], ['Krishnadeva Raya', 1509, 1529], ['Achyuta Raya', 1529, 1542], ['Sadashiva (Rama Raya)', 1542, 1570], ['Tirumala', 1570, 1572], ['Sriranga I', 1572, 1586], ['Venkata II', 1586, 1614], ['Later Aravidus', 1614, 1642], ['Sriranga III', 1642, 1646]],
  maratha: [['Shivaji', 1646, 1680], ['Shambhaji', 1680, 1689], ['Rajaram', 1689, 1700], ['Tarabai (regent)', 1700, 1707], ['Shahu · Balaji Vishwanath', 1707, 1720], ['Bajirao I', 1720, 1740], ['Balaji Bajirao', 1740, 1761], ['Madhavrao I', 1761, 1772], ['Narayanrao', 1772, 1773], ['Sawai Madhavrao (Nana Phadnavis)', 1774, 1795], ['Bajirao II', 1796, 1818]],
  kadamba: [['Mayurasharma', 345, 365], ['Kangavarma · Bhagiratha', 365, 405], ['Kakusthavarma', 405, 430], ['Shantivarma', 430, 455], ['Later Kadambas', 455, 540]],
  westganga: [['Konganivarma', 350, 400], ['Durvinita', 529, 579], ['Shivamara I · Sripurusha', 679, 788], ['Butuga II', 938, 961], ['Rachamalla IV (Chamundaraya)', 975, 986]],
  maitraka: [['Bhatarka', 475, 493], ['Dhruvasena II', 627, 643], ['Later Maitrakas', 643, 776]],
  maukhari: [['Ishanavarman', 550, 576], ['Sarvavarman', 576, 585], ['Grahavarman', 600, 606]],
  pandya: [['Kadungon', 590, 620], ['Arikesari Maravarman', 670, 700], ['Jatila Parantaka', 765, 815], ['Varaguna II', 862, 885], ['Jatavarman Sundara Pandya', 1251, 1268], ['Maravarman Kulasekhara I', 1268, 1310], ['Civil war · Malik Kafur', 1310, 1323]],
  chera: [['Kulasekhara', 800, 820], ['Sthanu Ravi', 844, 883], ['Bhaskara Ravi', 962, 1019], ['Rama Kulasekhara', 1089, 1124]],
  vedic: [['Early (Rig) Vedic', -1500, -1000], ['Later Vedic', -1000, -600]],
  stone: [['Mesolithic', -10000, -6000], ['Neolithic', -6000, -2600], ['Chalcolithic', -2600, -1000]],
  harappan: [['Mature Harappan', -2600, -1900]],
}

// Containers split into one row per dynasty. part: the part opened when the row is clicked.
export const SUBTRACKS = {
  // Sangam-age kings: dates are rough (from synchronisms such as Gajabahu I of Sri Lanka), not regnal years.
  sangam: [
    { id: 'sangam-chera', name: 'Cheras (Sangam age)', lane: 'south', start: -300, end: 300, kings: [['Udiyanjeral', 100, 125], ['Nedunjeral Adan (Imayavaramban)', 125, 155], ['Senguttuvan (Red Chera)', 155, 195], ['Kanaikkal Irumporai', 220, 240]] },
    { id: 'sangam-chola', name: 'Cholas (Sangam age)', lane: 'south', start: -300, end: 300, kings: [['Elara (in Anuradhapura)', -205, -161], ['Ilanjetcenni', 120, 150], ['Karikala', 150, 200], ['Nalankilli · Nedunkilli', 200, 225], ['Kochenganan', 225, 250]] },
    { id: 'sangam-pandya', name: 'Pandyas (Sangam age)', lane: 'south', start: -300, end: 300, kings: [['First & Second Sangam (legend)', -300, -100], ['Third Sangam, Madurai', -100, 50], ['Mudukudumi Peruvaludi', 50, 100], ['Nedunjeliyan I', 160, 185], ['Nedunjeliyan (Talaiyalanganam)', 200, 230]] },
  ],
  nwforeign: [
    { id: 'indogreek', part: 'indogreek', name: 'Indo-Greeks', lane: 'nw', start: -200, end: -10, kings: [['Demetrius', -200, -180], ['Eucratides', -171, -145], ['Menander', -165, -130], ['Antialcidas', -115, -95]] },
    { id: 'shaka', part: 'shaka', name: 'Shakas (W. Kshatrapas)', lane: 'west', start: -90, end: 395, kings: [['Maues (Taxila)', -90, -60], ['Nahapana', 50, 78], ['Chashtana', 78, 130], ['Rudradaman I', 130, 150], ['Later Kshatrapas', 150, 388], ['Rudrasimha III', 388, 395]] },
    { id: 'parthian', part: 'parthian', name: 'Indo-Parthians', lane: 'nw', start: 20, end: 60, kings: [['Gondophernes', 20, 46]] },
    { id: 'kushana', part: 'kushana', name: 'Kushanas', lane: 'nw', start: 30, end: 375, kings: [['Kujula Kadphises', 30, 78], ['Kanishka', 78, 101], ['Vasishka', 101, 106], ['Huvishka', 106, 138], ['Vasudeva I', 138, 176], ['Later Kushanas', 176, 375]] },
  ],
  tripartite: [
    { id: 'pala', part: 'pala', name: 'Palas', lane: 'east', start: 750, end: 1161, kings: [['Gopala', 750, 770], ['Dharmapala', 770, 810], ['Devapala', 810, 850], ['Narayanapala', 854, 908], ['Mahipala I', 988, 1038], ['Ramapala', 1077, 1130], ['Madanapala', 1144, 1161]] },
    { id: 'sena', part: 'pala', name: 'Senas', lane: 'east', start: 1095, end: 1230, kings: [['Vijayasena', 1095, 1158], ['Ballalasena', 1158, 1179], ['Lakshmanasena', 1179, 1206], ['East Bengal Senas', 1206, 1230]] },
    { id: 'pratihara', part: 'pratihara', name: 'Gurjara-Pratiharas', lane: 'north', start: 730, end: 1036, kings: [['Nagabhata I', 730, 760], ['Vatsaraja', 780, 800], ['Nagabhata II', 800, 833], ['Mihira Bhoja', 836, 885], ['Mahendrapala I', 885, 910], ['Mahipala I', 912, 944], ['Later Pratiharas', 944, 1018], ['Rajyapala', 1018, 1019], ['Yashpala', 1024, 1036]] },
    { id: 'rashtrakuta', part: 'rashtrakuta', name: 'Rashtrakutas', lane: 'deccan', start: 753, end: 982, kings: [['Dantidurga', 753, 756], ['Krishna I', 756, 774], ['Govinda II', 774, 780], ['Dhruva', 780, 793], ['Govinda III', 793, 814], ['Amoghavarsha I', 814, 878], ['Krishna II', 878, 914], ['Indra III', 914, 929], ['Krishna III', 939, 967], ['Last Rashtrakutas', 967, 982]] },
  ],
  rajput: [
    { id: 'tomara', name: 'Tomaras of Delhi', lane: 'north', start: 736, end: 1152, kings: [['Anangpal I', 736, 754], ['Anangpal II (Lal Kot)', 1051, 1081]] },
    { id: 'chauhan', name: 'Chahamanas (Chauhans)', lane: 'west', start: 1000, end: 1301, kings: [['Ajayaraja (Ajmer)', 1110, 1135], ['Vigraharaja IV', 1150, 1164], ['Prithviraj III', 1178, 1192], ['Hammira (Ranthambhor)', 1283, 1301]] },
    { id: 'gahadavala', name: 'Gahadavalas', lane: 'north', start: 1089, end: 1194, kings: [['Chandradeva', 1089, 1103], ['Govindachandra', 1114, 1155], ['Vijayachandra', 1155, 1170], ['Jaichand', 1170, 1194]] },
    { id: 'chandela', name: 'Chandelas', lane: 'north', start: 925, end: 1203, kings: [['Yashovarman', 925, 950], ['Dhanga', 950, 1003], ['Vidyadhara', 1003, 1035], ['Kirtivarman', 1060, 1100], ['Paramardi', 1165, 1203]] },
    { id: 'paramara', name: 'Paramaras of Malwa', lane: 'west', start: 972, end: 1305, kings: [['Munja', 972, 990], ['Sindhuraja', 990, 1010], ['Bhoja', 1010, 1055], ['Later Paramaras', 1055, 1305]] },
    { id: 'chaulukya', name: 'Chaulukyas (Solankis)', lane: 'west', start: 940, end: 1304, kings: [['Mularaja I', 940, 995], ['Bhima I', 1022, 1064], ['Karna', 1064, 1092], ['Jayasimha Siddharaja', 1092, 1142], ['Kumarapala', 1143, 1172], ['Mularaja II', 1175, 1178], ['Bhima II', 1178, 1240], ['Vaghelas', 1244, 1296], ['Karna Vaghela', 1296, 1304]] },
  ],
  'regional-early': [
    { id: 'kalyani', part: 'kalyani', name: 'Chalukyas of Kalyani', lane: 'deccan', start: 973, end: 1189, kings: [['Tailapa II', 973, 997], ['Satyashraya', 997, 1008], ['Jayasimha II', 1015, 1042], ['Someshvara I', 1042, 1068], ['Someshvara II', 1068, 1076], ['Vikramaditya VI', 1076, 1126], ['Someshvara III', 1126, 1138], ['Kalachuri Bijjala', 1162, 1167], ['Last Chalukyas', 1167, 1189]] },
    { id: 'hoysala', part: 'hoysala', name: 'Hoysalas', lane: 'south', start: 1026, end: 1343, kings: [['Early Hoysalas', 1026, 1108], ['Vishnuvardhana', 1108, 1152], ['Narasimha I', 1152, 1173], ['Veera Ballala II', 1173, 1220], ['Narasimha II', 1220, 1235], ['Someshvara', 1235, 1263], ['Narasimha III', 1263, 1292], ['Veera Ballala III', 1292, 1343]] },
    { id: 'kakatiya', part: 'kakatiya', name: 'Kakatiyas', lane: 'deccan', start: 1083, end: 1323, kings: [['Beta II', 1083, 1116], ['Prola II', 1116, 1157], ['Rudradeva', 1158, 1195], ['Mahadeva', 1195, 1199], ['Ganapatideva', 1199, 1262], ['Rudramadevi', 1262, 1289], ['Prataparudra II', 1289, 1323]] },
    { id: 'yadava', part: 'yadava', name: 'Yadavas of Devagiri', lane: 'deccan', start: 1187, end: 1317, kings: [['Bhillama V', 1187, 1191], ['Jaitugi', 1191, 1210], ['Singhana II', 1210, 1246], ['Krishna · Mahadeva', 1246, 1271], ['Ramachandra', 1271, 1311], ['Shankaradeva · Harapala', 1311, 1317]] },
    { id: 'eastganga', part: 'eastganga', name: 'Eastern Gangas', lane: 'east', start: 1078, end: 1434, kings: [['Anantavarman Chodaganga', 1078, 1147], ['Anangabhima III', 1211, 1238], ['Narasimhadeva I', 1238, 1264], ['Later Gangas', 1264, 1434]] },
    { id: 'kashmir', part: 'kashmir', name: 'Kashmir (Hindu dynasties)', lane: 'nw', start: 625, end: 1339, kings: [['Durlabhavardhana', 625, 661], ['Lalitaditya', 724, 760], ['Later Karkotas', 760, 855], ['Avantivarman', 855, 883], ['Shankaravarman', 883, 902], ['Didda', 980, 1003], ['Harsha', 1089, 1101], ['Jayasimha', 1128, 1155], ['Later rulers', 1155, 1339]] },
  ],
  'regional-medieval': [
    { id: 'bengal', name: 'Bengal Sultanate', lane: 'east', start: 1342, end: 1576, kings: [['Ilyas Shah', 1342, 1358], ['Sikandar Shah', 1358, 1390], ['Ghiyasuddin Azam', 1390, 1411], ['Raja Ganesha', 1414, 1415], ['Jalaluddin', 1415, 1433], ['Later Ilyas Shahis', 1433, 1487], ['Alauddin Hussain Shah', 1494, 1519], ['Nusrat Shah', 1519, 1533], ['Surs · Karranis', 1538, 1576]] },
    { id: 'gajapati', name: 'Gajapatis of Odisha', lane: 'east', start: 1434, end: 1568, kings: [['Kapilendra', 1434, 1467], ['Purushottama', 1467, 1497], ['Prataparudra', 1497, 1540], ['Bhoi dynasty', 1541, 1568]] },
    { id: 'ahom', name: 'Ahoms of Assam', lane: 'east', start: 1228, end: 1826, kings: [['Sukaphaa', 1228, 1268], ['Suhungmung', 1497, 1539], ['Pratap Singha', 1603, 1641], ['Chakradhvaj · Udayaditya (Saraighat)', 1663, 1672], ['Gadadhar Singha', 1681, 1696], ['Rudra Singha', 1696, 1714], ['Later Ahoms', 1714, 1826]] },
    { id: 'jaunpur', name: 'Sharqis of Jaunpur', lane: 'north', start: 1394, end: 1479, kings: [['Malik Sarwar', 1394, 1399], ['Mubarak Shah', 1399, 1402], ['Ibrahim Shah', 1402, 1440], ['Mahmud Shah', 1440, 1457], ['Hussain Shah', 1458, 1479]] },
    { id: 'gujarat', name: 'Gujarat Sultanate', lane: 'west', start: 1407, end: 1573, kings: [['Muzaffar Shah', 1407, 1411], ['Ahmad Shah I', 1411, 1442], ['Mahmud Begarha', 1458, 1511], ['Muzaffar II', 1511, 1526], ['Bahadur Shah', 1526, 1537], ['Last sultans', 1537, 1573]] },
    { id: 'malwa', name: 'Malwa Sultanate', lane: 'west', start: 1401, end: 1562, kings: [['Dilawar Khan', 1401, 1406], ['Hoshang Shah', 1406, 1435], ['Mahmud Khalji', 1436, 1469], ['Ghiyas Shah', 1469, 1500], ['Later Khaljis', 1500, 1531], ['Baz Bahadur', 1555, 1562]] },
    { id: 'mewar', name: 'Mewar (Guhilas, Sisodias)', lane: 'west', start: 1302, end: 1615, kings: [['Ratan Singh (Guhila)', 1302, 1303], ['Hammir', 1326, 1364], ['Lakha', 1382, 1421], ['Mokal', 1421, 1433], ['Kumbha', 1433, 1468], ['Raimal', 1473, 1508], ['Sanga', 1508, 1528], ['Udai Singh II', 1540, 1572], ['Maharana Pratap', 1572, 1597], ['Amar Singh I', 1597, 1615]] },
    { id: 'kashmirsultan', name: 'Kashmir Sultanate', lane: 'nw', start: 1339, end: 1586, kings: [['Shah Mir', 1339, 1342], ['Sikandar', 1389, 1413], ['Zain-ul-Abidin', 1420, 1470], ['Chaks', 1561, 1586]] },
  ],
  bahmani: [
    { id: 'bahmani-k', name: 'Bahmani Sultanate', lane: 'deccan', start: 1347, end: 1527, kings: [['Bahman Shah', 1347, 1358], ['Muhammad Shah I', 1358, 1375], ['Later', 1375, 1397], ['Firoz Shah', 1397, 1422], ['Ahmad Shah I (Bidar)', 1422, 1436], ['Alauddin II', 1436, 1458], ['Humayun · Nizam', 1458, 1463], ['Muhammad III (Mahmud Gawan)', 1463, 1482], ['Decline', 1482, 1527]] },
    { id: 'bijapur', name: 'Bijapur (Adil Shahi)', lane: 'deccan', start: 1490, end: 1686, kings: [['Yusuf Adil Shah', 1490, 1510], ['Ismail', 1510, 1534], ['Ali I', 1558, 1580], ['Ibrahim II', 1580, 1627], ['Muhammad (Gol Gumbaz)', 1627, 1656], ['Ali II · Sikandar', 1656, 1686]] },
    { id: 'ahmadnagar', name: 'Ahmadnagar (Nizam Shahi)', lane: 'deccan', start: 1490, end: 1636, kings: [['Malik Ahmad', 1490, 1510], ['Burhan I', 1510, 1553], ['Hussain I', 1553, 1565], ['Chand Bibi (defence)', 1595, 1600], ['Malik Ambar (regent)', 1600, 1626], ['End', 1626, 1636]] },
    { id: 'golconda', name: 'Golconda (Qutb Shahi)', lane: 'deccan', start: 1518, end: 1687, kings: [['Quli Qutb Shah', 1518, 1543], ['Ibrahim', 1550, 1580], ['Muhammad Quli (Hyderabad)', 1580, 1612], ['Abdullah', 1626, 1672], ['Abul Hasan Tana Shah', 1672, 1687]] },
    { id: 'berar', name: 'Berar (Imad Shahi)', lane: 'deccan', start: 1490, end: 1574, kings: [['Fathullah Imad-ul-Mulk', 1490, 1504]] },
    { id: 'bidar', name: 'Bidar (Barid Shahi)', lane: 'deccan', start: 1528, end: 1619, kings: [['Amir Ali Barid', 1528, 1542]] },
  ],
}
