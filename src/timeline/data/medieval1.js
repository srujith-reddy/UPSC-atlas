// Medieval India I: Arabs, Ghaznavids, Ghurids, the Delhi Sultanate (five dynasties and its institutions),
// the Mongols and Timur.

const SULTANATE_PEAK = [[70, 30.5], [73, 33.5], [76, 32.5], [79, 30], [84, 27.6], [88.5, 26.6], [91, 24.5], [89, 22], [86.8, 21.4], [84, 20], [82, 17], [80.3, 13.5], [79.8, 10.5], [78.2, 8.5], [77, 9], [76, 11.5], [74.6, 14], [73, 17.5], [72.6, 21], [69, 22.5], [68.5, 24], [70, 26], [70, 30.5]]
const SULTANATE_CORE = [[71, 31.5], [74.5, 32], [78, 30.5], [81.5, 28.5], [84.5, 27.2], [88.5, 26], [88, 23.5], [85, 24.2], [82, 25], [79, 24.5], [76.5, 25.5], [73.5, 26.5], [71, 29], [71, 31.5]]

export const MEDIEVAL_1 = [
  // ------------------------------------------------------------------ ARABS
  {
    id: 'arabs', name: 'Arab conquest of Sindh', short: 'Arabs in Sindh', era: 'early', lane: 'foreign', start: 711, end: 750, color: '#16a34a',
    capital: 'Aror, Multan', founder: 'Muhammad bin Qasim (sent by Hajjaj bin Yusuf)', ncert: [], invasion: 'qasim',
    summary: 'The first Muslim conquest in India (712): Sindh and Multan under the Umayyads. Politically limited, but a channel for Indian science to reach the Arab world.',
    map: { extent: [[66.5, 24.3], [67.5, 27.5], [69.5, 29.5], [71.8, 30.8], [72.4, 29.6], [70.5, 27.3], [69.5, 24.2], [66.5, 24.3]], places: [['Debal', 67.4, 24.75, 'port'], ['Raor', 68.6, 25.9, 'battle'], ['Brahmanabad', 68.75, 26.1, 'city'], ['Aror', 68.98, 27.68, 'capital'], ['Multan', 71.47, 30.2, 'city']] },
    dims: {
      political: { 'Conquest': ['Pretext: Arab ships from Sri Lanka seized by pirates near Debal; Raja Dahir refused responsibility.', 'Muhammad bin Qasim (aged 17) took Debal, defeated and killed Dahir at Raor (712), took Brahmanabad, Aror and Multan.', 'Qasim recalled and executed by Caliph Sulaiman (714). Pratiharas (Nagabhata I) and Chalukyas (Pulakeshiraja of Gujarat, Avanijanashraya) halted further advance.'] },
      admin: { 'Administration': ['Jizya imposed on non-Muslims (first time in India); non-Muslims treated as zimmis (protected people). Local Brahmanas retained in administration.'] },
      literature: { 'Cultural exchange': ['Indian works on astronomy (Brahmasphuta Siddhanta as Sindhind), mathematics (numerals, “Hindsa”), medicine (Charaka, Sushruta) and the Panchatantra (Kalila wa Dimna) translated into Arabic at Baghdad (Abbasid caliph al-Mansur, Harun al-Rashid).'] },
      sources: { 'Sources': ['Chachnama (Persian, 13th c., translated by Ali Kufi from an Arabic original): history of the Arab conquest of Sindh.'] },
      exam: { 'Pointers': ['Chachnama: Arab conquest of Sindh. Jizya first imposed by Qasim.'] },
    },
  },

  // ------------------------------------------------------------------ GHAZNAVIDS
  {
    id: 'ghaznavid', name: 'Mahmud of Ghazni', short: 'Ghaznavids', era: 'early', lane: 'foreign', start: 998, end: 1186, color: '#ea580c',
    capital: 'Ghazni; Lahore (later Ghaznavids)', founder: 'Alptigin; Sabuktigin (father of Mahmud)', ncert: ['t2c5'], invasion: 'ghazni',
    summary: 'Mahmud raided India 17 times (1000–1027) to plunder temple wealth for his Central Asian wars. Punjab became a Ghaznavid province; Al-Biruni came with him.',
    map: { extent: [[62, 31], [64, 36], [70, 36], [72.5, 34.5], [75.5, 32], [74.2, 30], [72, 29.6], [69.8, 31], [66, 30], [62, 31]], places: [['Ghazni', 68.42, 33.55, 'capital'], ['Lahore', 74.35, 31.55, 'city'], ['Peshawar', 71.57, 34.01, 'battle'], ['Waihind', 72.4, 34.0, 'battle'], ['Nagarkot', 76.27, 32.1, 'temple'], ['Thanesar', 76.83, 29.97, 'temple'], ['Mathura', 77.67, 27.49, 'temple'], ['Kannauj', 79.92, 27.05, 'city'], ['Somnath', 70.4, 20.89, 'temple']] },
    dims: {
      political: { 'Raids': ['Sabuktigin defeated the Hindu Shahi Jayapala (986–991).', 'Mahmud (998–1030): defeated Jayapala at Peshawar (1001); Anandapala at Waihind (1008–09); plundered Nagarkot (1009), Thanesar (1014), Mathura and Kannauj (1018), Kalinjar (Chandela Vidyadhara, 1019, 1022), Somnath (1025).', 'Took the titles Yamin-ud-daula and Amin-ul-Millat from the Abbasid caliph; first to be called Sultan.', 'Annexed Punjab and Multan; Lahore became the capital of later Ghaznavids until Ghori took it (1186).', 'Why he succeeded: political disunity, outdated tactics (elephants vs mounted archers), weak frontier defence, social divisions.'] },
      literature: { 'Court culture': ['Firdausi (Shahnama), Al-Biruni, Utbi (Tarikh-i-Yamini, his historian), Baihaqi (Tarikh-i-Baihaqi; called the Pepys of the East).'] },
      sources: {
        'Al-Biruni (973–1048)': ['Born in Khwarizm (Uzbekistan); brought to Ghazni as a hostage; learned Sanskrit; translated Euclid into Sanskrit and Sanskrit works into Arabic.', 'Kitab-ul-Hind (Tahqiq-i-Hind) in Arabic: 80 chapters on religion, philosophy, festivals, astronomy, alchemy, manners, social life, weights and measures, iconography, laws, metrology.', 'Each chapter starts with a question, then a description based on Sanskrit traditions, then a comparison with other cultures.', 'Barriers he noted: language (Sanskrit very different from Arabic and Persian), different religious beliefs and practices, the self-absorption and insularity of local people.', 'On caste: compared the four varnas with the four classes of ancient Persia; criticised the notion of pollution as against the laws of nature; mentioned antyaja (outcastes) below the four varnas. He relied mainly on Brahmanical texts.'],
      },
      terms: { Antyaja: 'Born outside the varna system (Al-Biruni)', 'Kitab-ul-Hind': 'Al-Biruni’s book on India, in Arabic' },
      exam: { 'Pointers': ['Al-Biruni accompanied Mahmud; Kitab-ul-Hind in Arabic.', 'Somnath raid 1025; Bhima I of Gujarat fled.', 'Mahmud was the first Turkish raider; Ghori the founder of Turkish rule.'] },
    },
  },

  // ------------------------------------------------------------------ GHURIDS
  {
    id: 'ghurid', name: 'Muhammad Ghori', short: 'Ghurids', era: 'early', lane: 'foreign', start: 1175, end: 1206, color: '#c2410c',
    capital: 'Ghazni (Ghor)', founder: 'Shihabuddin (Muizzuddin) Muhammad of Ghor', ncert: [], invasion: 'ghori',
    summary: 'Unlike Mahmud, Ghori came to stay: Tarain (1192) and Chandawar (1194) laid the foundation of Turkish rule. His generals, Aibak in Delhi and Bakhtiyar Khalji in Bihar–Bengal, completed the conquest.',
    map: { extent: [[64, 33], [69, 35.5], [74.5, 32.6], [78, 30.5], [84, 27.6], [88.5, 26.2], [88.6, 24], [84, 24.5], [79, 25.5], [76, 26], [72, 27], [69, 29], [64, 33]], places: [['Ghazni', 68.42, 33.55, 'capital'], ['Multan', 71.47, 30.2, 'city'], ['Kayadara', 72.6, 24.6, 'battle'], ['Lahore', 74.35, 31.55, 'city'], ['Tarain', 76.85, 29.8, 'battle'], ['Chandawar', 78.47, 27.15, 'battle'], ['Delhi', 77.21, 28.65, 'capital'], ['Nadia (Lakhnauti)', 88.37, 23.4, 'city'], ['Nalanda', 85.44, 25.14, 'site']] },
    dims: {
      political: { 'Campaigns': ['Multan (1175); defeated at Kayadara by the Chaulukyas (1178); Peshawar, Sialkot, Lahore (1186).', 'First Battle of Tarain (1191): defeated by Prithviraj Chauhan. Second (1192): victory; Prithviraj killed.', 'Battle of Chandawar (1194): Jaichand of Kannauj killed.', 'Ghori was killed by Khokhars in the Punjab (1206). His slave Qutbuddin Aibak became ruler in India.', 'Bakhtiyar Khalji overran Bihar (destroyed Nalanda and Vikramashila, c. 1200) and took Nadia from Lakshmanasena (c. 1204); died after a failed Tibet expedition.'] },
      exam: { 'Pointers': ['Ghori’s coins bore the image of goddess Lakshmi (with his name).', 'Ghori’s Indian conquests were made by his generals Aibak and Bakhtiyar Khalji.'] },
    },
  },

  // ------------------------------------------------------------------ DELHI SULTANATE
  {
    id: 'sultanate', name: 'Delhi Sultanate', short: 'Delhi Sultanate', era: 'medieval', lane: 'north', start: 1206, end: 1526, color: '#0ea5e9',
    capital: 'Delhi (Lahore briefly; Daulatabad 1327; Agra under Sikandar Lodi)', founder: 'Qutbuddin Aibak', ncert: ['t2c5', 't2c6', 't2c9'],
    summary: 'Five dynasties over 320 years: Mamluk (Slave), Khalji, Tughlaq, Sayyid and Lodi. A Turko-Afghan state built on the iqta, a standing army and a new Indo-Islamic culture.',
    map: { extent: SULTANATE_PEAK, places: [['Delhi', 77.21, 28.65, 'capital'], ['Lahore', 74.35, 31.55, 'city'], ['Daulatabad (Devagiri)', 75.21, 19.94, 'capital'], ['Agra', 78.01, 27.18, 'city'], ['Warangal', 79.59, 17.97, 'city'], ['Madurai', 78.12, 9.93, 'city'], ['Lakhnauti', 88.13, 24.87, 'city'], ['Multan', 71.47, 30.2, 'city'], ['Chittor', 74.65, 24.88, 'city'], ['Ranthambhor', 76.46, 26.02, 'city'], ['Jaunpur', 82.68, 25.75, 'city'], ['Panipat', 76.97, 29.39, 'battle']] },
    dims: {
      admin: {
        'Theory of kingship': ['Sultans sought legitimacy from the Abbasid caliph (Iltutmish got an investiture, 1229; Alauddin did not seek it; Mubarak Khalji declared himself caliph; Muhammad bin Tughlaq and Firoz sought it from the Egyptian Abbasids).', 'Balban’s theory of kingship: Zill-i-Ilahi (shadow of God), Niyabat-i-Khudai (vicegerent of God); sijda and paibos at court; Persian Nauroz festival.'],
        'Central government': ['Wazir (prime minister; Diwan-i-Wizarat: finance). Mustaufi-i-Mamalik (auditor general), Mushrif-i-Mamalik (accountant general).', 'Diwan-i-Arz (military; Ariz-i-Mumalik; founded by Balban), Diwan-i-Insha (royal correspondence), Diwan-i-Risalat (religious affairs; also foreign relations per some; Sadr-us-sudur), Diwan-i-Qaza (justice; Qazi-ul-quzat).', 'Barid-i-Mumalik (chief of intelligence and posts; barids: spies).', 'Departments created later: Diwan-i-Riyasat (markets; Alauddin), Diwan-i-Mustakhraj (arrears; Alauddin), Diwan-i-Amir-Kohi (agriculture; Muhammad bin Tughlaq), Diwan-i-Khairat (charity; Firoz), Diwan-i-Bandagan (slaves; Firoz), Diwan-i-Istihqaq (pensions; Firoz).', 'Wakil-i-dar (royal household), Amir-i-Hajib (court ceremony), Sar-i-jandar (royal bodyguard), Amir-i-Akhur (stables), Shahna-i-pil (elephants).'],
        'Provinces and iqta': ['Iqta: assignment of land revenue to an officer (iqtadar / muqti / wali) in lieu of salary, for maintaining troops and order; transferable, not hereditary at first. Introduced by Iltutmish on a large scale.', 'Khalisa: crown land whose revenue went directly to the treasury.', 'Province (iqta / wilayat) → shiq (under shiqdar) → pargana (under amil) → village (khut, muqaddam, chaudhari, patwari).'],
        'Army': ['Standing army (hashm-i-qalb, the royal troops); cavalry the backbone; Turkish and Mongol horses; Alauddin introduced the dagh (branding of horses) and huliya / chehra (descriptive roll of soldiers) and paid soldiers in cash.'],
      },
      economy: {
        'Revenue': ['Five main taxes (Islamic): kharaj (land tax on non-Muslims, a third to a half), jizya (poll tax on non-Muslims; Brahmanas exempt until Firoz Tughlaq), zakat (2.5% on Muslims, religious), khams (one-fifth of war booty to the state; Alauddin and MBT took four-fifths), and ushr (land tax on Muslims, 5–10%).', 'Firoz Tughlaq added haqq-i-shirb (irrigation cess, 10%).'],
        'Trade and towns': ['Growth of towns (Delhi, Multan, Lahore, Daulatabad); Ibn Battuta calls Delhi the largest city of the Muslim east. Banjaras carried goods; Multanis and Marwaris as traders and bankers (sarrafs).', 'Coinage: Iltutmish introduced the silver tanka (175 grains) and copper jital; MBT’s token currency (1329–30) of brass/copper failed because the state could not prevent forgery.', 'Persian wheel (saqiya), spinning wheel (charkha) and paper spread.'],
      },
      society: { 'Society': ['Ruling class of Turks, Persians, Afghans and later Indian Muslims; ulema (scholars), sufis; Hindu chiefs (rais, ranas, rawats) and village headmen (khuts, muqaddams).', 'Slavery common (Firoz had 1,80,000 slaves).', 'Purdah spread among upper classes; sati in Rajput families; Razia the only woman ruler.'] },
      religion: { 'Religion': ['Sunni Islam the state religion; ulema influential (but Alauddin ignored them in statecraft).', 'Sufi orders (Chishti, Suhrawardi) and the Bhakti saints flourished; see the Bhakti and Sufi entries.'] },
      art: {
        'Indo-Islamic architecture': ['Features: true arch and dome (with keystone and squinches), lime mortar, minarets, calligraphy (Kufi, Naskh), arabesque, geometric designs, jali screens, pietra dura later; no human or animal figures in religious buildings.', 'Mamluk: Quwwat-ul-Islam mosque (Aibak; from temple material), Qutub Minar (begun by Aibak for Khwaja Qutbuddin Bakhtiyar Kaki, completed by Iltutmish; repaired by Firoz Tughlaq), Adhai Din ka Jhonpra (Ajmer), Iltutmish’s tomb, Sultan Ghari (first Islamic tomb in India; Iltutmish for his son Nasiruddin Mahmud), Balban’s tomb (first true arch).', 'Khalji: Alai Darwaza (1311; first true dome, red sandstone with white marble; “jewel of Islamic architecture”), Siri fort, Hauz-i-Alai (Hauz Khas), Alai Minar (unfinished), Jamaat Khana mosque.', 'Tughlaq: sloping (battered) walls, austerity, lantern–arch; Tughlaqabad fort; Ghiyasuddin’s tomb (first with sloping walls); Adilabad; Jahanpanah (MBT); Kotla Firoz Shah, Hauz Khas madrasa, Firozabad; Khirki and Kalan mosques; Firoz brought two Ashokan pillars to Delhi.', 'Lodi: octagonal tombs with verandas (Sikandar Lodi’s tomb), double domes, the Bara Gumbad, Moth ki Masjid; Lodi Garden.'],
        'Music': ['Amir Khusrau: khayal, qawwali, tarana; Persian–Indian ragas (ghora, sanam); credited with the sitar. Ghunyat-ul-Munya (1374–75): early Persian work on Indian music. Raja Man Singh Tomar: dhrupad; Man Kautuhal.'],
      },
      literature: {
        'Persian historians': ['Minhaj-us-Siraj: Tabaqat-i-Nasiri (to 1260; dedicated to Nasiruddin Mahmud).', 'Ziauddin Barani: Tarikh-i-Firoz Shahi and Fatawa-i-Jahandari (political theory).', 'Amir Khusrau (“Tuti-i-Hind”, parrot of India): Khazain-ul-Futuh (Alauddin’s conquests), Qiran-us-Sadain, Miftah-ul-Futuh (Jalaluddin), Ashiqa (Deval Rani–Khizr Khan), Nuh Sipihr (praise of India; Mubarak Khalji), Tughlaq Nama. Disciple of Nizamuddin Auliya. Served seven sultans.', 'Shams-i-Siraj Afif: Tarikh-i-Firoz Shahi. Isami: Futuh-us-Salatin (in the Bahmani court). Yahya bin Ahmad Sirhindi: Tarikh-i-Mubarak Shahi (Sayyids). Firoz Tughlaq: Futuhat-i-Firoz Shahi (autobiography).', 'Translations: Zia Nakhshabi’s Tuti Nama (Sanskrit tales into Persian); Firoz had Sanskrit works translated (Dalail-i-Firoz Shahi).'],
        'Regional and Hindavi': ['Rise of regional languages; Amir Khusrau wrote in Hindavi; Malik Muhammad Jayasi (Padmavat, 1540) and Kabir later.'],
      },
      sources: { 'Travellers': ['Ibn Battuta (Morocco): reached Delhi in 1333; Muhammad bin Tughlaq made him qazi of Delhi; sent as envoy to China (1342). Rihla in Arabic: describes the postal system (ulug: horse post; dawa: foot post every third of a mile), the coconut and paan, Delhi and Daulatabad, slaves, sati, and cities crowded with people. See the Travellers theme.', 'Marco Polo (Venetian) visited the Kakatiya and Pandya ports (1290s).'] },
      terms: { Iqta: 'Land-revenue assignment in lieu of salary', Muqti: 'Holder of an iqta (also iqtadar)', Khalisa: 'Crown land; revenue directly to the treasury', Kharaj: 'Land tax', Jizya: 'Poll tax on non-Muslims', Zakat: 'Religious tax on Muslims (2.5%)', Khams: 'Share of war booty', Ushr: 'Land tax on Muslims', Shiqdar: 'Officer in charge of a shiq (district)', Amil: 'Revenue officer of a pargana', Muqaddam: 'Village headman', Khut: 'Small landholder / village chief', Chaudhari: 'Head of a pargana’s headmen', Patwari: 'Village accountant', Tanka: 'Silver coin (Iltutmish)', Jital: 'Copper coin', Dagh: 'Branding of horses', Huliya: 'Descriptive roll of soldiers', 'Turkan-i-Chahalgani': 'The Forty: Iltutmish’s nobility of Turkish slaves', Barid: 'News-writer / spy' },
      exam: { 'Pointers': ['Order: Mamluk (1206–90), Khalji (1290–1320), Tughlaq (1320–1414), Sayyid (1414–51), Lodi (1451–1526).', 'Iqta, tanka and jital: Iltutmish.', 'Diwan-i-Arz: Balban. Dagh and huliya: Alauddin. Diwan-i-Amir-Kohi: MBT. Diwan-i-Khairat: Firoz.', 'First true arch: Balban’s tomb. First true dome: Alai Darwaza.'] },
    },
    parts: [
      { id: 'aibak', name: 'Qutbuddin Aibak', start: 1206, end: 1210, title: 'Qutbuddin Aibak (1206–1210): Mamluk dynasty',
        summary: 'Founder of the Delhi Sultanate; “Lakh Baksh” (giver of lakhs).',
        dims: {
          political: { 'Reign': ['A Turkish slave of Ghori; never took the title Sultan (styled Malik and Sipahsalar); ruled from Lahore.', 'Used marriage alliances: married Yildiz’s daughter, gave his sister to Qubacha and his daughter to Iltutmish.', 'Died falling from his horse while playing chaugan (polo) at Lahore (1210).'] },
          art: { 'Buildings': ['Quwwat-ul-Islam mosque, Delhi; began the Qutub Minar; Adhai Din ka Jhonpra (Ajmer).'] },
          literature: { 'Patronage': ['Hasan Nizami (Taj-ul-Maasir) and Fakhr-i-Mudabbir were at his court.'] },
        } },
      { id: 'iltutmish', name: 'Iltutmish', start: 1211, end: 1236, title: 'Shamsuddin Iltutmish (1211–1236)',
        summary: 'The real consolidator of the Sultanate.',
        dims: {
          political: { 'Reign': ['Ilbari Turk; Aibak’s son-in-law; displaced Aram Shah; capital shifted from Lahore to Delhi.', 'Defeated rivals Yildiz (Battle of Tarain, 1215) and Qubacha; refused asylum to Jalaluddin Mangabarni, saving Delhi from Chengiz Khan (1221).', 'Reconquered Bengal, Ranthambhor, Mandor, Gwalior, Malwa (sacked Ujjain).', 'Investiture from the Abbasid caliph al-Mustansir (1229): legal sovereign. Nominated his daughter Razia as successor.'] },
          admin: { 'Institutions': ['Iqta system organised; Turkan-i-Chahalgani (the Forty); silver tanka and copper jital; Arabic inscriptions on coins.'] },
          art: { 'Buildings': ['Completed the Qutub Minar; Sultan Ghari; his own tomb; Hauz-i-Shamsi (Mehrauli).'] },
        } },
      { id: 'razia', name: 'Razia Sultan', start: 1236, end: 1240, title: 'Raziya (1236–1240)',
        summary: 'The only woman to sit on the Delhi throne.',
        dims: {
          political: { 'Reign': ['Raised by the people of Delhi after Ruknuddin Firoz’s misrule; discarded purdah, rode elephants, held open court.', 'Promoted the Abyssinian Jamaluddin Yaqut to Amir-i-Akhur, angering the Forty. Revolt of Altunia (governor of Bhatinda); she married him but both were killed near Kaithal (1240).'] },
          sources: { 'Minhaj': ['Minhaj-us-Siraj: “she was the most able … but was a woman”.'] },
        } },
      { id: 'balban', name: 'Balban', start: 1266, end: 1287, title: 'Ghiyasuddin Balban (1266–1287)',
        summary: 'Blood and iron: restored the prestige of the Crown and broke the Forty.',
        dims: {
          political: { 'Reign': ['Naib (regent) of Nasiruddin Mahmud (1246–66), with the title Ulugh Khan.', 'Broke the power of the Forty; built forts and checked the Mongols in the NW; suppressed the Mewatis near Delhi and Tughril Khan’s revolt in Bengal; his eldest son Prince Muhammad died fighting the Mongols (1285).', 'Policy of “blood and iron” (Barani).'] },
          admin: { 'Kingship and reforms': ['Theory of divine kingship: Zill-i-Ilahi, Niyabat-i-Khudai; sijda and paibos; Persian festival Nauroz; claimed descent from the Persian hero Afrasiyab.', 'Established Diwan-i-Arz (military department); efficient spy system (barids).'] },
          art: { 'Buildings': ['Tomb of Balban in Mehrauli: earliest true arch in India.'] },
        } },
      { id: 'jalaluddin', name: 'Jalaluddin Khalji', start: 1290, end: 1296, title: 'Jalaluddin Firoz Khalji (1290–1296): Khalji dynasty',
        summary: 'The “Khalji revolution”: power passes from the Turkish elite to a broader group.',
        dims: {
          political: { 'Reign': ['Overthrew Kaiqubad / Kayumars (last Mamluks); mild ruler; defeated the Mongols under Abdullah (1292); many Mongols (Ulghu) settled near Delhi as “New Muslims”.', 'Killed by his nephew and son-in-law Alauddin at Kara (1296) after Alauddin’s raid on Devagiri.'] },
        } },
      { id: 'alauddin', name: 'Alauddin Khalji', start: 1296, end: 1316, title: 'Alauddin Khalji (1296–1316)',
        summary: 'The Sultanate at its height: conquest of Gujarat, Rajasthan and the Deccan; market control; a huge standing army.',
        invasion: 'mongols',
        map: { extent: SULTANATE_PEAK, places: [['Delhi (Siri)', 77.22, 28.55, 'capital'], ['Devagiri', 75.21, 19.94, 'city'], ['Warangal', 79.59, 17.97, 'city'], ['Dwarasamudra', 75.99, 13.21, 'city'], ['Madurai', 78.12, 9.93, 'city'], ['Chittor', 74.65, 24.88, 'battle'], ['Ranthambhor', 76.46, 26.02, 'battle'], ['Somnath', 70.4, 20.89, 'temple'], ['Kili', 77.17, 28.75, 'battle'], ['Amroha', 78.47, 28.9, 'battle']] },
        dims: {
          political: { 'Conquests': ['Gujarat (1299): Ulugh Khan and Nusrat Khan defeated Karna Vaghela; Malik Kafur (a eunuch slave, “Hazar Dinari”) acquired.', 'Ranthambhor (1301, Hammiradeva), Chittor (1303, Rana Ratan Singh; Padmini legend from Jayasi’s Padmavat, 1540; renamed Khizrabad), Malwa (1305), Siwana, Jalor.', 'Deccan by Malik Kafur: Devagiri (Ramachandra, 1307), Warangal (Prataparudra, 1310), Dwarasamudra (Ballala III, 1311), Madurai (Pandyas, 1311; Rameshwaram reached). Policy: tribute, not annexation (except Devagiri later).', 'Mongols repelled: Jaran-Manjur (1298), Kili (1299), siege of Siri (1303), Amroha (1305), Ravi (1306).'] },
          admin: { 'Reforms': ['Took the title Sikandar-i-Sani (second Alexander); did not seek caliph’s approval; kept the ulema out of statecraft; said to have dreamed of a new religion (dissuaded by Alaul-mulk, kotwal of Delhi).', 'Four ordinances against rebellion: confiscated religious grants and inams; spy network; banned liquor and drugs; nobles could not meet or marry without permission.', 'Large standing army paid in cash: dagh and huliya; 4,75,000 cavalry (Ferishta).'] },
          economy: {
            'Market reforms (Barani)': ['Price control of grains, cloth, horses, cattle and slaves in Delhi to maintain a large army at low pay.', 'Three markets: Mandi (grain), Sarai-i-Adl (cloth, sugar, dry fruits, oil: imports), and a market for horses, slaves and cattle.', 'Shahna-i-Mandi (market superintendent), Diwan-i-Riyasat (controller, under Malik Yaqub), barids and munhiyan (secret informers) to report prices; heavy punishment for short weight.', 'Grain stored in royal granaries; revenue collected in kind in the doab; merchants registered.'],
            'Agrarian reforms': ['First Sultan to measure land (masahat) and fix revenue on the basis of the biswa (unit of area); revenue at half the produce (kharaj) in the doab.', 'Abolished privileges of the khuts, muqaddams and chaudharis (no exemption from tax; they had to pay ghari (house tax) and chari (grazing tax)).', 'Diwan-i-Mustakhraj for collecting arrears.'],
          },
          art: { 'Buildings': ['Siri fort (city), Alai Darwaza, Hauz-i-Alai, Jamaat Khana mosque, Alai Minar (unfinished); Hazar Sutun palace.'] },
          literature: { 'Court': ['Amir Khusrau (Khazain-ul-Futuh) and Amir Hasan Dehlavi.'] },
          exam: { 'Pointers': ['Market control: Alauddin; source: Barani.', 'First to have a permanent standing army paid in cash; dagh and huliya.', 'Malik Kafur led the southern campaigns.'] },
        } },
      { id: 'later-khalji', name: 'Later Khaljis', start: 1316, end: 1320, title: 'Mubarak Shah and Khusrau Khan (1316–1320)',
        summary: 'Collapse after Alauddin.',
        dims: { political: { 'Events': ['Malik Kafur briefly in power; Qutbuddin Mubarak Shah declared himself caliph; murdered by his favourite Khusrau Khan (a Baradu convert), who was overthrown by Ghazi Malik (Ghiyasuddin Tughlaq).'] } } },
      { id: 'ghiyasuddin', name: 'Ghiyasuddin Tughlaq', start: 1320, end: 1325, title: 'Ghiyasuddin Tughlaq (1320–1325): Tughlaq dynasty',
        summary: 'Moderate policies, roads and canals; Warangal annexed.',
        dims: {
          political: { 'Reign': ['Ghazi Malik, the frontier warden who fought the Mongols 29 times. Sent his son Ulugh Khan to annex Warangal (1323) and Madurai; reconquered Bengal.', 'Died when a pavilion at Afghanpur collapsed (1325); Nizamuddin Auliya is said to have remarked “Hanuz Dilli dur ast” (Delhi is yet far away).'] },
          admin: { 'Policies': ['“Rasm-i-miyana” (middle path): moderate revenue (one-tenth to one-eleventh increase a year at most), restored privileges of the khuts and muqaddams; first Sultan to dig canals for irrigation; good postal system.'] },
          art: { 'Buildings': ['Tughlaqabad fort; his tomb (sloping walls, on an artificial lake).'] },
        } },
      { id: 'mbt', name: 'Muhammad bin Tughlaq', start: 1325, end: 1351, title: 'Muhammad bin Tughlaq (1325–1351)',
        summary: 'Brilliant but ill-fated experiments; the Sultanate reaches its greatest extent and begins to break up.',
        map: { extent: SULTANATE_PEAK, places: [['Delhi (Jahanpanah)', 77.2, 28.53, 'capital'], ['Daulatabad', 75.21, 19.94, 'capital'], ['Madurai', 78.12, 9.93, 'city'], ['Vijayanagara (1336)', 76.46, 15.33, 'city'], ['Bahmani (1347)', 76.83, 17.33, 'city'], ['Thatta (died 1351)', 67.92, 24.75, 'site'], ['Kangra / Qarachil', 76.27, 32.1, 'battle']] },
        dims: {
          political: { 'Experiments': ['Taxation in the doab (1326–27): raised taxes during a famine; peasants fled; relief (takkavi loans) came too late.', 'Transfer of capital to Devagiri (renamed Daulatabad), 1327: to control the south; the population moved forcibly, then allowed back. Spread Muslim culture in the Deccan.', 'Token currency (1329–30): brass/copper coins at par with silver tanka (inspired by Kublai Khan’s paper money and Ghazan Khan of Persia); forgery made it fail; the state redeemed the coins.', 'Proposed Khurasan expedition (army raised and disbanded); Qarachil (Kumaon–Garhwal Himalaya) expedition ended in disaster.', 'Diwan-i-Amir-Kohi: department of agriculture to extend cultivation by state farms with takkavi loans; failed.'] },
          admin: { 'Rule': ['Promoted officers on merit, including foreigners and low-born (Aziz Khammar, Najib, Ratan); gave Hindus high posts; Ibn Battuta made qazi of Delhi.', 'Rebellions: Madurai (Jalaluddin Ahsan Shah, 1335), Vijayanagara (1336), Bengal (1338), Bahmani (1347). Died chasing the rebel Taghi near Thatta (1351): “the king was freed from his people and they from their king” (Badauni).'] },
          literature: { 'Scholar-king': ['Knew philosophy, mathematics, medicine, Persian poetry; Jain scholar Jinaprabha Suri honoured. Barani and Ibn Battuta wrote about him; called a “mixture of opposites”.'] },
          art: { 'Buildings': ['Jahanpanah city (connecting Old Delhi and Siri), Adilabad fort, Bijai Mandal.'] },
          exam: { 'Pointers': ['Token currency, transfer of capital, Diwan-i-Amir-Kohi, Qarachil expedition: MBT.', 'Ibn Battuta came in his reign (1333).'] },
        } },
      { id: 'firoz', name: 'Firoz Shah Tughlaq', start: 1351, end: 1388, title: 'Firoz Shah Tughlaq (1351–1388)',
        summary: 'Welfare and building, but hereditary iqtas and the ulema’s influence weakened the state.',
        dims: {
          political: { 'Reign': ['Failed to recover Bengal (two campaigns); sacked Jajnagar (Odisha, Puri temple) and Nagarkot (took Sanskrit manuscripts, translated into Persian as Dalail-i-Firoz Shahi); expedition to Thatta.'] },
          admin: { 'Policies': ['Made iqtas and offices hereditary; ulema’s advice followed; jizya imposed on Brahmanas for the first time.', 'Took 24 taxes off, kept only four Islamic taxes (kharaj, jizya, zakat, khams) plus haqq-i-shirb (water tax).', 'Departments: Diwan-i-Khairat (charity: helped marry poor Muslim girls), Diwan-i-Bandagan (1,80,000 slaves), Diwan-i-Istihqaq (pensions); Dar-ul-Shifa (hospital); employment bureau.'] },
          economy: { 'Public works': ['Dug canals: the longest from the Yamuna to Hisar (Western Yamuna canal; later repaired by Mughals); Sutlej–Ghaggar canal. Founded towns: Firozabad (Delhi), Fatehabad, Hisar, Jaunpur (after MBT, “Jauna”), Firozpur. 1,200 gardens around Delhi.', 'Coins: shashgani (6 jitals), adha, bikh.'] },
          art: { 'Buildings': ['Kotla Firoz Shah (Firozabad), Hauz Khas madrasa, repairs to the Qutub Minar (two top storeys); brought Ashokan pillars from Topra and Meerut to Delhi.'] },
          literature: { 'Writing': ['Futuhat-i-Firoz Shahi (autobiography); patronised Barani and Afif.'] },
        } },
      { id: 'later-tughlaq', name: 'Later Tughlaqs & Timur', start: 1388, end: 1414, title: 'Later Tughlaqs and Timur’s invasion (1388–1414)',
        summary: 'Weak sultans; Timur sacks Delhi (1398); provinces break away.',
        invasion: 'timur',
        dims: { political: { 'Events': ['Nasiruddin Mahmud Tughlaq: rival sultans in Delhi and Firozabad. Timur sacked Delhi in 1398.', 'Independent states: Jaunpur (Sharqis), Gujarat, Malwa, Khandesh, Bengal, Kashmir.'] } } },
      { id: 'sayyid', name: 'Sayyids', start: 1414, end: 1451, title: 'Sayyid dynasty (1414–1451)',
        summary: 'Timur’s nominee rules a shrunken Delhi.',
        dims: { political: { 'Rulers': ['Khizr Khan (Timur’s governor of Multan): ruled as Rayat-i-Ala, sending tribute to Timur’s son Shah Rukh.', 'Mubarak Shah (Yahya Sirhindi’s Tarikh-i-Mubarak Shahi), Muhammad Shah, Alauddin Alam Shah (left Delhi for Badaun; handed over to Bahlol Lodi).'] } } },
      { id: 'lodi', name: 'Lodis', start: 1451, end: 1526, title: 'Lodi dynasty (1451–1526): the first Afghan dynasty',
        summary: 'Afghan tribal monarchy: Bahlol, Sikandar and Ibrahim.',
        invasion: 'babur',
        map: { extent: SULTANATE_CORE, places: [['Delhi', 77.21, 28.65, 'capital'], ['Agra', 78.01, 27.18, 'capital'], ['Jaunpur', 82.68, 25.75, 'city'], ['Panipat', 76.97, 29.39, 'battle'], ['Lahore', 74.35, 31.55, 'city']] },
        dims: {
          political: { 'Rulers': ['Bahlol Lodi (1451–1489): treated Afghan nobles as equals (sat with them on a carpet); conquered Jaunpur from the Sharqis; issued the bahloli coin.', 'Sikandar Lodi (1489–1517): founded Agra (1504) and made it the capital; introduced the gaz-i-Sikandari (measuring yard, 39 inches) for land; abolished corn duty; wrote Persian verse under the pen name Gulrukhi; orthodox (destroyed temples); a Sanskrit medical work translated (Tibb-i-Sikandari / Ma’dan-ush-Shifa).', 'Ibrahim Lodi (1517–1526): tried to curb Afghan nobles; lost to Rana Sanga at Khatoli (1518); Daulat Khan Lodi (Punjab) and Alam Khan invited Babur; killed at Panipat (1526).'] },
          art: { 'Buildings': ['Tombs in the Lodi Garden: octagonal tombs (Sikandar Lodi) and square ones; double domes (Sikandar Lodi’s tomb is the first in India with a double dome); Moth ki Masjid.'] },
        } },
    ],
  },

  // ------------------------------------------------------------------ MONGOLS (foreign lane)
  {
    id: 'mongolthreat', name: 'Mongol raids', short: 'Mongols', era: 'medieval', lane: 'foreign', start: 1221, end: 1328, color: '#7c2d12',
    capital: '—', founder: 'Chengiz Khan', ncert: [], invasion: 'mongols',
    summary: 'For a century the Mongols threatened Delhi. Fear of them shaped the Sultanate: Iltutmish’s diplomacy, Balban’s frontier forts and Alauddin’s standing army and market control.',
    map: { extent: [[64, 31], [67, 37], [72, 37], [75, 33], [74.4, 30.5], [71, 30], [67, 29], [64, 31]], places: [['Indus (1221)', 71.6, 32.95, 'battle'], ['Lahore (1241)', 74.35, 31.55, 'city'], ['Kili (1299)', 77.17, 28.75, 'battle'], ['Amroha (1305)', 78.47, 28.9, 'battle']] },
    dims: {
      political: { 'Phases': ['1221: Chengiz Khan at the Indus chasing Jalaluddin Mangabarni; Iltutmish refuses him asylum.', '1241: Lahore sacked; 1246 Multan. Balban strengthens the frontier (forts at Bhatinda, Sunam, Samana); his son Prince Muhammad dies fighting (1285).', 'Under Alauddin: Jaran-Manjur (1298, Ulugh Khan won), Kili (1299, Qutlugh Khwaja; Zafar Khan killed), Targhi besieges Delhi (1303: Alauddin shelters in Siri), Amroha (1305), Ravi (1306).', '1327–28: Tarmashirin’s raid under Muhammad bin Tughlaq; afterwards the Chagatai khanate weakened.'] },
      exam: { 'Pointers': ['The Mongol threat is a key reason given for Alauddin’s market reforms and large standing army.'] },
    },
  },
]
