// The map course: modules, their lessons, and the places of each lesson.
// A place: [map layer, name, where it is, [two facts that fit only this place of the lesson], options]
// Facts never contain the place's own name: they are also the clues of the last step.
// Options: side = which side of its name the dot is on, where names would meet,
//   at = where its dot goes (lines snap to it), skip = not in the "put in order" step, as = a shorter name.
// Places are written in the order of the "put in order" step: axis says which (we, ns, or words of its own).
// scripts/check_map_learn.mjs checks names, dots, order and clues against the map files.
const S = 'w-seas', G = 'w-gulfs', T = 'w-straits', C = 'countries', R = 'rivers', P = 'passes'

export const AXES = { we: ['from left to right', 'west', 'east'], ns: ['from top to bottom', 'north', 'south'] }

export const MODULES = [
  { id: 'seas', region: 'world', title: 'Seas and straits', lessons: [
    { id: 'arabia', title: 'Around Arabia', axis: 'we', view: [31, 6, 72, 32], places: [
      [S, 'Red Sea', 'The long, narrow sea between Africa and Arabia.', ['The Suez Canal links it to the Mediterranean Sea.', 'It is a young sea that is opening as Africa and Arabia move apart.']],
      [G, 'Gulf of Aden', 'Below Arabia, between Yemen and Somalia.', ['It lies between Yemen and Somalia.', 'Ships going from the Suez Canal to India enter it just after Bab-el-Mandeb.'], { at: [47.5, 12.3] }],
      [G, 'Persian Gulf', 'Between Iran and the Arabian Peninsula.', ['Iran, Iraq, Kuwait, Saudi Arabia, Bahrain, Qatar, the UAE and Oman have a coast on it.', 'The Tigris and the Euphrates reach it through the Shatt al-Arab.'], { at: [51.3, 27.3] }],
      [G, 'Gulf of Oman', 'Just outside the Persian Gulf, between Iran and Oman.', ['Chabahar Port in Iran stands on its coast.', 'It joins the Strait of Hormuz to the Arabian Sea.']],
      [S, 'Arabian Sea', 'The wide sea between Arabia and India.', ['The Indus, the Narmada and the Tapi drain towards it.', 'Lakshadweep and the coast of Gujarat are on its Indian side.'], { at: [64, 16] }],
    ] },
    { id: 'gates', title: 'The gates of Arabia', axis: 'we', view: [30, 10, 60, 32], places: [
      [G, 'Gulf of Suez', 'The left arm at the top of the Red Sea.', ['The canal to the Mediterranean opens into its northern end.', 'It lies between mainland Egypt and the Sinai Peninsula.'], { at: [33.2, 28.7] }],
      [G, 'Gulf of Aqaba', 'The right arm at the top of the Red Sea.', ['Egypt, Israel, Jordan and Saudi Arabia all have a coast on it.', 'Ships enter it through the Strait of Tiran.']],
      [T, 'Bab-el-Mandeb Strait', 'The southern gate of the Red Sea.', ['It joins the Red Sea to the Gulf of Aden.', 'Yemen is on one side of it, and Djibouti and Eritrea are on the other.'], { at: [43.3, 12.6], as: 'Bab-el-Mandeb' }],
      [T, 'Strait of Hormuz', 'The only way out of the Persian Gulf by sea.', ['It joins the Persian Gulf to the Gulf of Oman.', 'Iran is to its north and the Musandam Peninsula is to its south.']],
    ] },
    { id: 'blacksea', title: 'The way to the Black Sea', axis: ['as a ship would meet them on the way from Greece', 'nearer Greece', 'further'], view: [22.5, 36, 42, 47.6], places: [
      [S, 'Aegean Sea', 'Between Greece and Turkey.', ['It lies between Greece and Turkey.', 'The island of Crete closes it on the south.']],
      [T, 'Dardanelles Strait', 'The first narrow passage after the Aegean.', ['It joins the Aegean Sea to the Sea of Marmara.', 'The Gallipoli Peninsula is on its northern side.'], { as: 'Dardanelles' }],
      [S, 'Sea of Marmara', 'The small sea between the two straits of Turkey.', ['It lies entirely inside Turkey.', 'It is the small sea between the Dardanelles and the Bosporus.']],
      [T, 'Bosporus Strait', 'The second narrow passage, at Istanbul.', ['Istanbul stands on both sides of it.', 'It joins the Sea of Marmara to the Black Sea.'], { as: 'Bosporus', side: 'left' }],
      [S, 'Black Sea', 'The large sea north of Turkey.', ['Turkey, Bulgaria, Romania, Ukraine, Russia and Georgia have a coast on it.', 'The Danube and the Dnieper flow into it.'], { at: [33.5, 43.2] }],
      [T, 'Kerch Strait', 'The narrow passage beside Crimea.', ['It separates Crimea from the Taman Peninsula of Russia.', 'It joins the Black Sea to the Sea of Azov.']],
      [S, 'Sea of Azov', 'The small sea north-east of Crimea.', ['It is the shallowest sea in the world.', 'The river Don flows into it.']],
    ] },
    { id: 'europe', title: 'Northern Europe', axis: 'we', view: [-8, 47.5, 32, 66.5], places: [
      ['w-channels', 'English Channel', 'Between England and France.', ['It separates southern England from northern France.', 'The Strait of Dover is its narrowest part.']],
      [S, 'North Sea', 'Between Britain and Norway.', ['The Rhine, the Elbe and the Thames flow into it.', 'Britain is to its west, and Norway and Denmark are to its east.']],
      [S, 'Baltic Sea', 'Between Sweden and Poland, Lithuania and Latvia.', ['Poland, Lithuania and Latvia have a coast on it.', 'The Danish straits join it to the North Sea.'], { at: [18.8, 56.2] }],
      [G, 'Gulf of Finland', 'The right arm of the Baltic Sea.', ['Saint Petersburg stands at its eastern end.', 'Helsinki and Tallinn face each other across it.']],
      [G, 'Gulf of Bothnia', 'The top arm of the Baltic Sea.', ['It lies between Sweden and Finland.', 'It is the northernmost arm of the Baltic Sea.'], { at: [20, 62.3], skip: 1 }],
    ] },
    { id: 'eastasia', title: 'Down the coast of East Asia', axis: 'ns', view: [98, -2, 196, 65], places: [
      [S, 'Bering Sea', 'Between Russia and Alaska.', ['It lies between the far east of Russia and Alaska.', 'The strait to its north opens into the Arctic Ocean.'], { at: [-181, 58.5] }],
      [S, 'Sea of Okhotsk', 'Inside the Kamchatka Peninsula.', ['The Kamchatka Peninsula and the Kuril Islands close it off from the Pacific.', 'Sakhalin Island is on its western side.'], { at: [149, 53.5] }],
      [S, 'Sea of Japan', 'Between Korea and Japan.', ['The Korean Peninsula is on its west and the island of Honshu is on its east.', 'Koreans call it the East Sea.'], { at: [134.5, 40.5] }],
      [S, 'Yellow Sea', 'Between China and Korea.', ['It lies between China and the Korean Peninsula.', 'The silt that colours its water gives it its name.']],
      [S, 'East China Sea', 'Between China and the Ryukyu Islands of Japan.', ['The Senkaku (Diaoyu) Islands are in it.', 'The Yangtze flows into it.']],
      [S, 'South China Sea', 'Between Vietnam and the Philippines.', ['The Paracel and the Spratly Islands are in it.', 'The Mekong flows into it.'], { at: [114, 14] }],
    ] },
    { id: 'seasia', title: 'The straits of Indonesia', axis: 'we', view: [94, -11, 124, 9], places: [
      [T, 'Strait of Malacca', 'Between Malaysia and Sumatra.', ['It lies between the Malay Peninsula and Sumatra.', 'It joins the Andaman Sea to the South China Sea.'], { at: [100.3, 3.6] }],
      [T, 'Sunda Strait', 'Between Sumatra and Java.', ['It lies between Sumatra and Java.', 'The Krakatoa volcano stands in it.']],
      [T, 'Karimata Strait', 'To the left of Borneo.', ['It joins the South China Sea to the Java Sea.', 'It is the strait on the western side of Borneo.']],
      [T, 'Lombok Strait', 'Just after Bali.', ['Bali is on its western side.', 'The island on its eastern side has the Rinjani volcano.']],
      [T, 'Makassar Strait', 'Between Borneo and Sulawesi.', ['It lies between Borneo and Sulawesi.', 'It joins the Celebes Sea to the Java Sea.'], { at: [118, -2] }],
    ] },
  ] },
  { id: 'countries', region: 'world', title: 'Countries in the news', lessons: [
    { id: 'gulf', title: 'The Gulf countries', axis: 'ns', view: [41, 11.5, 61, 31], places: [
      [C, 'Kuwait', 'At the top corner of the Persian Gulf.', ['It has land borders only with Iraq and Saudi Arabia.', 'It is at the north-western corner of the Persian Gulf.']],
      [C, 'Bahrain', 'A small island country beside Saudi Arabia.', ['Its capital is Manama.', 'It is an island country, joined to Saudi Arabia by a causeway.'], { at: [50.55, 26.1], side: 'right' }],
      [C, 'Qatar', 'A thumb of land in the Persian Gulf.', ['Its capital is Doha.', 'It is a peninsula, and its only land border is with Saudi Arabia.'], { side: 'left' }],
      [C, 'United Arab Emirates', 'Between Qatar and Oman.', ['Its capital is Abu Dhabi.', 'It is made up of seven emirates.'], { at: [54.3, 23.8], as: 'UAE' }],
      [C, 'Oman', 'The right corner of Arabia.', ['Its capital is Muscat.', 'The Musandam Peninsula, beside the Strait of Hormuz, belongs to it.'], { at: [56.3, 21] }],
      [C, 'Yemen', 'The bottom corner of Arabia.', ['Its capital is Sanaa.', 'The island of Socotra belongs to it.']],
    ] },
    { id: 'levant', title: 'The eastern Mediterranean', axis: 'ns', view: [24, 21.5, 46, 42.5], places: [
      [C, 'Turkey', 'North of Syria, between two seas.', ['Its capital is Ankara.', 'It has land in both Europe and Asia.']],
      [C, 'Syria', 'South of Turkey.', ['Its capital is Damascus.', 'Latakia and Tartus are its ports on the Mediterranean.'], { at: [38.5, 35.2] }],
      [C, 'Lebanon', 'The small country beside Syria.', ['Its capital is Beirut.', 'It has land borders only with Syria and Israel.']],
      [C, 'Israel', 'South of Lebanon, on the Mediterranean.', ['Eilat is its port on the Gulf of Aqaba.', 'Haifa is its port on the Mediterranean.'], { at: [34.85, 31.1] }],
      [C, 'Egypt', 'The corner where Africa meets Asia.', ['Its capital is Cairo.', 'The Sinai Peninsula belongs to it.']],
      [C, 'Jordan', 'To the right of Israel.', ['Its capital is Amman.', 'It has only one seaport, on the Gulf of Aqaba.'], { at: [37, 31.1], skip: 1 }],
    ] },
    { id: 'centralasia', title: 'Central Asia', axis: 'we', view: [45, 34, 89, 56], places: [
      [C, 'Turkmenistan', 'Beside the Caspian Sea, above Iran.', ['Its capital is Ashgabat.', 'The Karakum Desert covers most of it.']],
      [C, 'Uzbekistan', 'In the middle: it touches the other four.', ['Its capital is Tashkent.', 'It is doubly landlocked: all its neighbours are landlocked too.'], { at: [63.5, 41.6] }],
      [C, 'Tajikistan', 'Above Afghanistan, in the mountains.', ['Its capital is Dushanbe.', 'Most of the Pamir Mountains are in it.']],
      [C, 'Kyrgyzstan', 'Between Tajikistan and Kazakhstan, beside China.', ['Its capital is Bishkek.', 'Lake Issyk-Kul is in it.']],
      [C, 'Kazakhstan', 'The huge country at the top.', ['Its capital is Astana.', 'It is the largest landlocked country in the world.'], { skip: 1 }],
    ] },
    { id: 'horn', title: 'The Horn of Africa', axis: 'ns', view: [21, -6, 52, 23], places: [
      [C, 'Eritrea', 'The strip along the Red Sea.', ['Its capital is Asmara.', 'It became independent from Ethiopia in 1993.'], { at: [38.5, 15.6] }],
      [C, 'Djibouti', 'The tiny country beside Bab-el-Mandeb.', ['The USA, China, France and Japan have military bases in it.', 'It is the smallest country of this group.']],
      [C, 'Ethiopia', 'In the middle, with no sea coast.', ['Its capital is Addis Ababa.', 'It is landlocked, and the Blue Nile begins in it.']],
      [C, 'Somalia', 'The horn itself.', ['Its capital is Mogadishu.', 'It has the longest coastline on the mainland of Africa.'], { at: [45.2, 4.2] }],
      [C, 'Kenya', 'Below Ethiopia.', ['Its capital is Nairobi.', 'Mombasa is its main port.']],
      [C, 'Sudan', 'The large country below Egypt.', ['Its capital is Khartoum.', 'The Blue Nile and the White Nile meet in it.'], { skip: 1 }],
    ] },
  ] },
  { id: 'rivers', region: 'india', title: 'Rivers of India', lessons: [
    { id: 'indus', title: 'The Indus and its five', axis: 'ns', view: [72.3, 30, 80, 35.8], places: [
      [R, 'Indus', 'The top river. It flows past Leh.', ['It rises in Tibet and flows past Leh.', 'It is the main river: the water of the other five ends up in it.'], { at: [76.3, 34.7] }],
      [R, 'Jhelum', 'The river of the Kashmir Valley.', ['It rises at Verinag and passes through Wular Lake.', 'Srinagar stands on it.'], { at: [74.8, 34.1] }],
      [R, 'Chenab', 'South of the Kashmir Valley, through Kishtwar.', ['The Chandra and the Bhaga join to form it.', 'The Salal and the Baglihar projects are on it.'], { at: [75.75, 33.3] }],
      [R, 'Ravi', 'Through Chamba.', ['It flows past Chamba, and later past Lahore.', 'The Ranjit Sagar (Thein) Dam is on it.'], { at: [76.1, 32.55] }],
      [R, 'Beas', 'Through Kullu and Mandi.', ['It is the only one of these six that stays inside India.', 'It joins the Sutlej at Harike.'], { at: [76.5, 31.85] }],
      [R, 'Sutlej', 'The bottom one. It crosses Punjab.', ['It enters India near Shipki La.', 'The Bhakra Dam is on it.'], { at: [75.5, 31] }],
    ] },
    { id: 'ganga-north', title: 'Rivers that join the Ganga from the north', axis: 'we', also: ['Ganga'], view: [77.5, 24, 88.8, 31], places: [
      [R, 'Ramganga', 'The first one, in western Uttar Pradesh.', ['It flows through Corbett National Park.', 'The Kalagarh Dam is on it.'], { at: [79.5, 28] }],
      [R, 'Gomti', 'Through Lucknow.', ['Lucknow stands on it.', 'It rises in the plains, near Pilibhit, and not in the mountains.'], { at: [82, 26.3] }],
      [R, 'Ghaghara', 'The big one from Nepal.', ['It is called the Karnali in Nepal.', 'The Sharda and the Rapti join it.'], { at: [83.5, 26.3] }],
      [R, 'Gandak', 'On the border of Uttar Pradesh and Bihar.', ['It is called the Narayani in Nepal.', 'The Valmiki Tiger Reserve is beside it.'], { at: [84.7, 26.5] }],
      [R, 'Kosi', 'In eastern Bihar.', ['It is called the Sorrow of Bihar.', 'Seven streams of the Himalayas form it.'], { at: [86.9, 26.3] }],
    ] },
    { id: 'ganga-south', title: 'Rivers that come from the south', axis: 'we', also: ['Ganga', 'Yamuna'], view: [74.8, 22, 86, 28.3], places: [
      [R, 'Chambal', 'The first one. It touches Rajasthan.', ['It is known for its deep ravines.', 'The Gandhi Sagar, Rana Pratap Sagar and Jawahar Sagar dams are on it.'], { at: [77, 26.2] }],
      [R, 'Sindh', 'Just after the Chambal.', ['It meets the Yamuna between the Chambal and the Betwa.', 'Its name is the same as that of a province of Pakistan, but it flows in Madhya Pradesh.'], { at: [78.2, 25.9] }],
      [R, 'Betwa', 'Past Orchha.', ['Orchha stands on it.', 'The Rajghat and the Matatila dams are on it.'], { at: [78.8, 25.4] }],
      [R, 'Ken', 'Through Panna.', ['It flows through the Panna Tiger Reserve.', 'A river-linking project will take its water to the Betwa.'], { at: [80.2, 25] }],
      [R, 'Son', 'The last one. It meets the Ganga itself.', ['It rises near Amarkantak.', 'It joins the Ganga directly, and not through the Yamuna.'], { at: [83.2, 24.5] }],
    ] },
    { id: 'east', title: 'Rivers to the Bay of Bengal', axis: 'ns', view: [73, 9.5, 88.8, 24.3], places: [
      [R, 'Subarnarekha', 'The small one at the top.', ['It rises near Ranchi.', 'It flows through Jharkhand, West Bengal and Odisha.'], { at: [86.5, 22.5] }],
      [R, 'Mahanadi', 'Through Chhattisgarh and Odisha.', ['The Hirakud Dam is on it.', 'It rises in Chhattisgarh and meets the sea in Odisha.'], { at: [84.5, 20.8] }],
      [R, 'Godavari', 'The longest, across the middle.', ['It is the longest river of the Peninsula.', 'It rises at Trimbakeshwar, near Nashik.'], { at: [79, 18.8] }],
      [R, 'Krishna', 'Below the Godavari.', ['It rises near Mahabaleshwar.', 'The Srisailam and the Nagarjuna Sagar dams are on it.'], { at: [78.5, 16.1] }],
      [R, 'Pennar', 'The short one in southern Andhra Pradesh.', ['It rises near the Nandi Hills of Karnataka.', 'It meets the sea near Nellore.'], { at: [78.8, 14.7] }],
      [R, 'Kaveri', 'The bottom one, through Tamil Nadu.', ['It rises in Kodagu.', 'The Mettur Dam and the Hogenakkal Falls are on it.'], { at: [78, 11.1] }],
    ] },
    { id: 'west', title: 'Rivers to the west', axis: 'ns', view: [70, 20, 82.5, 27.3], places: [
      [R, 'Luni', 'In the desert of Rajasthan.', ['It ends in the Rann of Kutch and does not reach the sea.', 'It rises near Ajmer.'], { at: [72.9, 25.9] }],
      [R, 'Sabarmati', 'Through Ahmedabad.', ['Ahmedabad and Gandhinagar stand on it.', 'It rises in the Aravallis, in Udaipur district.'], { at: [72.8, 23.5] }],
      [R, 'Mahi', 'Between the Sabarmati and the Narmada.', ['It crosses the Tropic of Cancer twice.', 'The Kadana Dam is on it.'], { at: [73.5, 22.9] }],
      [R, 'Narmada', 'The long one through Madhya Pradesh.', ['It flows in a rift valley between the Vindhya and the Satpura.', 'It rises at Amarkantak.'], { at: [76.5, 22.25] }],
      [R, 'Tapi', 'Just below the Satpura Range.', ['Surat stands on it.', 'It rises near Multai, in Betul district.'], { at: [75.7, 21.15] }],
    ] },
    { id: 'brahmaputra', title: 'Rivers that join the Brahmaputra', axis: 'we', also: ['Brahmaputra'], view: [87.5, 24.5, 98, 30], places: [
      [R, 'Teesta', 'Through Sikkim.', ['It flows down the length of Sikkim.', 'A glacial lake flood broke the Chungthang dam on it in October 2023.'], { at: [88.55, 26.9] }],
      [R, 'Manas', 'From Bhutan into Assam.', ['It comes from Bhutan and enters Assam.', 'A tiger reserve on it, in Assam, is a World Heritage Site.'], { at: [90.95, 26.7] }],
      [R, 'Kameng', 'In western Arunachal Pradesh.', ['It is called the Jia Bharali in Assam.', 'Of the four here that come from Arunachal Pradesh, it is the westernmost.'], { at: [92.8, 27.2] }],
      [R, 'Subansiri', 'In the middle of Arunachal Pradesh.', ['It is the largest tributary of the Brahmaputra.', 'A 2,000 MW hydro project stands on it where Arunachal Pradesh meets Assam.'], { at: [94.2, 27.5] }],
      [R, 'Dibang', 'In eastern Arunachal Pradesh.', ['It flows through the land of the Idu Mishmi.', 'It lies between the Subansiri and the Lohit.'], { at: [95.7, 28.5] }],
      [R, 'Lohit', 'The last one, in the corner.', ['It enters India near Kibithu, in the far east.', 'The Dhola–Sadiya (Bhupen Hazarika) Bridge crosses it.'], { at: [96.6, 28.1] }],
    ] },
  ] },
  { id: 'passes', region: 'india', title: 'Mountain passes', lessons: [
    { id: 'kashmir', title: 'Kashmir and Ladakh', axis: 'we', also: [['ranges', 'Karakoram Range'], ['ranges', 'Ladakh Range'], ['ranges', 'Pir Panjal Range']], view: [73, 32, 80.5, 36.8], places: [
      [P, 'Pir Panjal Pass', 'The left side of the Kashmir Valley.', ['The Mughal Road crosses the mountains here.', 'It joins Rajouri and Poonch to the Kashmir Valley.']],
      [P, 'Banihal Pass', 'The bottom of the Kashmir Valley.', ['The Jawahar Tunnel passes below it.', 'It joins Jammu to the Kashmir Valley.']],
      [P, 'Zoji La', 'The right side of the Kashmir Valley.', ['It joins Srinagar to Dras, Kargil and Leh.', 'A long tunnel is being built here to keep the road to Ladakh open in winter.']],
      [P, 'Karakoram Pass', 'The top of Ladakh.', ['Daulat Beg Oldi is just south of it.', 'The old trade route from Leh to Yarkand crossed it.']],
      [P, 'Lanak La', 'The right edge of Ladakh.', ['It is at the south-eastern edge of Aksai Chin.', 'It is the easternmost pass of this group.']],
    ] },
    { id: 'leh', title: 'The road from Manali to Leh', axis: 'ns', also: [['ranges', 'Pir Panjal Range'], ['ranges', 'Zanskar Range'], ['ranges', 'Ladakh Range']], view: [75.2, 31.7, 80, 34.9], places: [
      [P, 'Khardung La', 'Just above Leh.', ['It joins Leh to the Nubra Valley.', 'It crosses the Ladakh Range.']],
      [P, 'Taglang La', 'The last pass before Leh.', ['It is the highest pass on the road from Manali to Leh.', 'It is the last high pass before Leh when you come from Manali.']],
      [P, 'Lachulung La', 'The middle of the road.', ['It is between Sarchu and Pang.', 'On this road it comes after Baralacha La and before Taglang La.']],
      [P, 'Baralacha La', 'Where Lahaul ends.', ['Suraj Tal, a high lake, is just below it.', 'The Chandra and the Bhaga rise near it.']],
      [P, 'Rohtang Pass', 'Just above Manali.', ['It joins the Kullu Valley to Lahaul.', 'The Atal Tunnel was built so that the road need not cross it.']],
    ] },
    { id: 'middle', title: 'Himachal and Uttarakhand, to Tibet', axis: 'we', view: [77, 29, 82.3, 32.8], places: [
      [P, 'Shipki La', 'In Kinnaur, Himachal Pradesh.', ['The Sutlej enters India near it.', 'It is the only one of these four in Himachal Pradesh.']],
      [P, 'Mana Pass', 'Beyond Badrinath.', ['It is beyond Badrinath.', 'Deotal, a high lake, is just below it.']],
      [P, 'Niti Pass', 'Beside Mana, above Joshimath.', ['The Dhauliganga rises near it.', 'The road to it leaves Joshimath and passes Malari.']],
      [P, 'Lipulekh Pass', 'The corner where Nepal begins.', ['Pilgrims to Kailash Mansarovar cross it.', 'It is close to where India, Nepal and China meet.']],
    ] },
    { id: 'northeast', title: 'Sikkim and Arunachal Pradesh', axis: 'we', view: [87.5, 24.5, 98.3, 30], places: [
      [P, 'Nathu La', 'In Sikkim.', ['It opened again for trade with China in 2006.', 'It joins Gangtok to the Chumbi Valley of Tibet.']],
      [P, 'Sela Pass', 'On the road to Tawang.', ['The road from Tezpur to Tawang crosses the mountains here.', 'A tunnel opened near it in March 2024.']],
      [P, 'Pangsau Pass', 'On the border with Myanmar.', ['The Stilwell (Ledo) Road crosses it into Myanmar.', 'It is in the Patkai Hills.']],
      [P, 'Diphu Pass', 'The far right corner of India.', ['It is close to where India, China and Myanmar meet.', 'It is the easternmost pass of this group.']],
    ] },
    { id: 'ghats', title: 'Gaps in the Western Ghats', axis: 'ns', also: [['ranges', 'Western Ghats (Sahyadri)']], view: [71, 7.5, 80.5, 21], places: [
      [P, 'Thal Ghat', 'Mumbai to Nashik.', ['The road and the railway from Mumbai to Nashik pass through it.', 'It is also called Kasara Ghat.']],
      [P, 'Bhor Ghat', 'Mumbai to Pune.', ['The road and the railway from Mumbai to Pune pass through it.', 'Khandala is at its top.']],
      [P, 'Palghat Gap', 'Between the Nilgiri and the Anaimalai Hills.', ['It is between the Nilgiri Hills and the Anaimalai Hills.', 'It joins Coimbatore to Palakkad.']],
      [P, 'Shencottah Gap', 'The bottom one.', ['It joins Kollam in Kerala to Tenkasi in Tamil Nadu.', 'It is the southernmost of these four.']],
    ] },
  ] },
]

for (const m of MODULES) for (const l of m.lessons) {
  l.module = m
  l.path = `${m.id}-${l.id}`
  l.places = l.places.map(([layer, name, where, facts, o = {}], i) => ({ key: `${l.path}:${i}`, layer, name, label: o.as || name, where, facts, at: o.at, side: o.side, skip: !!o.skip, lesson: l }))
}
export const LESSONS = MODULES.flatMap((m) => m.lessons)
export const axisOf = (l) => AXES[l.axis] || l.axis
