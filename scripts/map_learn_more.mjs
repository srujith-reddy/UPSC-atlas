// More facts for places about which the map files say little. One line a place: name | fact | fact. Shown under "More facts".
const read = (layer, text) => text.trim().split('\n').map((l) => l.split('|').map((s) => s.trim())).map(([n, ...f]) => [`${layer}|${n}`, f])
export const MORE = new Map([
  ...read('w-deltas', `
Mississippi River Delta | Its shape is called a bird's-foot delta, because long arms of mud reach into the sea. | New Orleans stands on it. | It is in the State of Louisiana, USA.
Pantanal | It is the world's largest tropical wetland. | Most of it is in Brazil; parts are in Bolivia and Paraguay. | The Paraguay river drains it.
Danube Delta | Most of it is in Romania, and a part is in Ukraine. | It is a World Heritage Site and a biosphere reserve. | Pelicans breed here in large numbers.
Volga Delta | It is the largest river delta of Europe. | The Russian city of Astrakhan stands on it. | It opens into an inland sea and not an ocean.
Nile Delta | It is an arc-shaped delta, the classic fan. | Its two main arms are the Rosetta and the Damietta. | Alexandria is at its western edge. | The Aswan High Dam holds back the silt that used to build it.
Zambezi Delta | It is in Mozambique. | Dams upstream, Kariba and Cahora Bassa, have cut its floods and its silt.
Indus River Delta | It is in Sindh, Pakistan. | Its mangroves are among the largest in a dry climate. | Less fresh water now reaches it, so the sea moves inland.
Ganges Delta | It is the largest delta of the world. | The Sundarbans, the largest single block of mangroves, lies along its edge. | It is shared by India and Bangladesh.
Mekong Delta | It is the rice bowl of Vietnam. | Ho Chi Minh City is near it. | The river splits here into many arms, called the Nine Dragons.
Lena Delta | It is one of the largest deltas of the Arctic. | The ground is frozen for most of the year: it lies on permafrost. | It is in Russia.
Irrawaddy Delta | It is the main rice land of Myanmar. | Yangon is at its eastern edge. | Cyclone Nargis struck it in May 2008.`),
  ...read('w-deserts', `
Sonoran Desert | It lies around the Gulf of California. | It has rain in both winter and summer, so it has more plants than most deserts.
Sahara | It is the largest hot desert of the world. | It stretches across North Africa from the Atlantic to the Red Sea. | The dry Harmattan blows out of it towards West Africa. | Its southern edge is the Sahel.
Chihuahuan Desert | It is the largest hot desert of North America. | The Rio Grande crosses it. | It lies in the rain shadow between two ranges of the Sierra Madre.
Ténéré | It is a part of the south-central Sahara. | Most of it is in Niger.
Libyan Desert | It is the north-eastern part of the Sahara. | It is shared by Libya, Egypt and Sudan. | The Qattara Depression lies in it, below the level of the sea.
Nubian Desert | It is the eastern end of the Sahara. | The Nile makes a great bend beside it.
Syrian Desert | It covers parts of Syria, Jordan, Iraq and Saudi Arabia. | The old caravan city of Palmyra is in it.
Arabian Desert | It covers most of the Arabian Peninsula. | The Rub' al Khali is its southern part. | Large oil fields lie below its eastern side.
Rub' al Khali | Its name means "Empty Quarter". | It is the largest continuous sand desert of the world. | It is shared by Saudi Arabia, Oman, Yemen and the UAE.
Negev Desert | It is in southern Israel. | It is known for farming with drip irrigation.
Dasht-e Lut | It is in south-eastern Iran. | Satellites have measured some of the hottest ground on the Earth here. | It is a World Heritage Site.
Kyzyl Kum | Its name means "red sand". | It has large deposits of gold; the Muruntau mine is here.
Thar Desert | It is also called the Great Indian Desert. | It is shared by India and Pakistan; most of it is in Rajasthan. | The Aravallis run parallel to the monsoon wind from the Arabian Sea, so they do not stop it. | The Indira Gandhi Canal brings water to it.
Taklamakan | It is a cold desert in Xinjiang, China. | Two branches of the Silk Road passed along its northern and southern edges. | It lies in the rain shadow of the Himalayas and the high ranges around it.
Gobi Desert | It is a cold desert of Mongolia and China. | Much of it is bare rock and gravel, not sand. | The first dinosaur eggs known to science were found here. | It is the home of the wild Bactrian camel.
Ordos Desert | It is inside the great northern bend of the Huang He. | It is in Inner Mongolia, China.
Karakum Desert | It covers most of Turkmenistan. | Its name means "black sand". | The Karakum Canal carries water of the Amu Darya across it. | The burning Darvaza gas crater is here.
Atacama Desert | It is the driest desert of the world that is not at the poles. | It has large deposits of nitrate, copper and lithium. | Clear skies make it a place for great telescopes, such as ALMA.
Namib | It lies along the Atlantic coast of Namibia. | The cold Benguela Current keeps it dry and brings fog. | It is one of the oldest deserts. | Its sand dunes are among the highest in the world.
Great Sandy Desert | It is in the north-west of Western Australia. | It is known for long parallel sand ridges.
Gibson Desert | It is in Western Australia, between the Great Sandy and the Great Victoria deserts.
Kalahari Desert | It covers most of Botswana, and parts of Namibia and South Africa. | It gets more rain than a true desert and has grass and trees. | The San people live here. | The Okavango Delta is at its northern edge.
Great Victoria Desert | It is the largest desert of Australia. | It is shared by Western Australia and South Australia. | The Nullarbor Plain is to its south.`),
  ...read('w-plains', `
Canadian Shield | It is made of Precambrian rocks, among the oldest on the Earth. | It is rich in nickel, gold, copper, iron and uranium. | Sudbury is known for nickel.
Llanos | It is a savanna: tall grass with few trees. | It is wet in summer and dry in winter.
Gran Chaco | Quebracho trees grow here; their bark gives tannin. | It is one of the hottest parts of South America.
Pampas | It is a mid-latitude grassland with very fertile soil. | Alfalfa, wheat, maize and beef cattle are raised here. | Buenos Aires is on it.
Great Plains | It is the land of the prairies. | It is a great wheat belt; the large farms are fully mechanised. | The warm Chinook wind melts the snow on its western side. | It suffered the Dust Bowl in the 1930s.
Caspian Depression | It is shared by Russia and Kazakhstan. | The Volga and the Ural cross it. | It has large fields of oil and gas.
North European Plain | It is one of the most densely settled plains of Europe. | The Rhine, Elbe, Oder and Vistula cross it. | Loess along its southern edge gives rich farmland.
Kazakh Steppe | It is one of the largest dry steppes of the world. | The Baikonur launch site is in its south.
West Siberian Plain | It is one of the largest flat plains of the world. | It has very large fields of oil and gas. | The rivers thaw first in the south, so the north floods in spring and swamps form.
Sahel | It runs from Senegal in the west to Sudan and Eritrea in the east. | It suffers from drought and from the spread of desert. | The Great Green Wall of trees is being planted along it.
Indo-Gangetic Plain | Its parts from north to south are bhabar, tarai, bhangar and khadar. | It is one of the most densely peopled plains of the world. | The wheat and rice of the Green Revolution grew here.
North China Plain | The Huang He built it with yellow silt. | Wheat, maize and cotton are its main crops. | Beijing and Tianjin are on it.
Nullabor Plain | Its name means "no trees". | It is one of the largest single blocks of limestone in the world. | The Trans-Australian Railway has one of the longest straight stretches of track here.`),
  ...read('w-plateaus', `
Columbia Plateau | It is a lava plateau between the Cascades and the Rockies. | The Columbia and the Snake rivers cross it.
Colorado Plateau | The Grand Canyon is cut into it. | It lies between the Rockies and the Great Basin. | It is an intermontane plateau with a dry climate.
Altiplano | It is the largest high plateau outside Tibet. | The Salar de Uyuni in Bolivia, the largest salt flat of the world, is on it. | It is part of the "lithium triangle" region.
Brazilian Highlands | They are made of old, hard rocks with much iron ore, as at Minas Gerais. | Coffee is grown on them. | The soil called terra rossa is good for coffee.
Guiana Highlands | They are part of a very old shield. | Mount Roraima, where Brazil, Guyana and Venezuela meet, is one of the flat-topped mountains. | They have bauxite, gold and diamonds.
Iberian Peninsula | Its centre is a high plateau called the Meseta. | Spain, Portugal, Andorra and Gibraltar are on it.
Katanga Plateau | It is rich in copper, cobalt and uranium. | The uranium for the first atom bombs came from the Shinkolobwe mine here.
Antarctic Plateau | The lowest air temperature measured on the ground, minus 89.2 °C, was at Vostok here in 1983. | It is a polar desert: very little snow falls. | It is more than 3,000 m high on average.
Ustyurt Plateau | The saiga antelope lives here.
Central Siberian Plateau | Its great lava flows came at the time of the largest mass extinction, about 252 million years ago. | It has coal, nickel and diamonds. | Norilsk is on its north-western edge.
Mongolian Plateau | It is high, dry and very cold in winter. | In winter the cold air over and near it makes the Siberian High.
Loess Plateau | Its dust was brought by the wind from the deserts of the north and west. | People have cut cave houses, called yaodong, into the soft soil. | It is one of the most eroded lands of the world.
Yunnan-Guizhou Plateau | It is part of the South China Karst World Heritage Site.
Western Plateau | The iron ore of Pilbara and the gold of Kalgoorlie are on it. | It covers more than half of Australia.
Deccan Plateau | It slopes to the east, so most of its big rivers flow to the Bay of Bengal. | Its lava came out of cracks about 66 million years ago. | Black cotton soil covers the lava area.
Tibetan Plateau | It is the highest and the largest plateau of the world. | It is called the "Roof of the World" and the "Third Pole". | In summer it heats the air above it, which helps to draw in the monsoon.`),
  ...read('w-peninsulas', `
Baja California Peninsula | It is in Mexico. | It lies between the Pacific and the Gulf of California. | The San Andreas system of faults is tearing it away from the mainland.
Isthmus of Tehuantepec | It is the narrowest part of Mexico. | A railway across it links the Gulf of Mexico with the Pacific.
Isthmus of Panama | It joins North and South America. | The Panama Canal, opened in 1914, cuts across it. | When it rose from the sea, it closed the gap between the two oceans.
Antarctic Peninsula | It is the part of Antarctica nearest to South America. | It has warmed fast, and ice shelves such as Larsen B have broken up.
Yucatan Peninsula | It is mostly in Mexico; Belize and a part of Guatemala are on it too. | It is limestone with sinkholes called cenotes. | The Chicxulub crater, linked with the end of the dinosaurs, is at its edge. | The Maya built Chichen Itza here.
Scandinavia | Norway and Sweden are on it. | Its western coast has deep fjords cut by ice. | The North Atlantic Drift keeps the Norwegian ports free of ice.
Crimean Peninsula | Sevastopol is its naval port. | Russia took it from Ukraine in 2014; most countries do not accept this. | The Kerch Strait is to its east.
Arabian Peninsula | It is the largest peninsula of the world. | It has no permanent river. | Saudi Arabia covers most of it.
horn of Africa | Somalia, Ethiopia, Djibouti and Eritrea are here. | Its tip is Cape Guardafui. | Many countries keep military bases in Djibouti.
Kra Isthmus | It joins the Malay Peninsula to the mainland. | It is in Thailand, and at its edge in Myanmar. | A canal across it has often been proposed, to avoid the Strait of Malacca.
Korean Peninsula | It is divided near the 38th parallel into North and South Korea. | The Demilitarised Zone dates from the truce of 1953.
Cape York Peninsula | It is the northernmost part of mainland Australia. | It is in Queensland. | Weipa on its western coast has large bauxite mines.
Kamchatka Peninsula | It is in the far east of Russia. | It is part of the Pacific Ring of Fire. | Klyuchevskaya Sopka is its highest volcano.
Malay Peninsula | Parts of Myanmar and Thailand, and the west of Malaysia, are on it; Singapore is at its tip. | It is known for tin and rubber.`),
  ...read('w-valleys', `
Central Valley | It is one of the richest farm areas of the USA: fruit, nuts and vegetables. | It has a Mediterranean climate and needs irrigation. | Ground water has been pumped so hard that the land has sunk.
Grand Canyon | It is in Arizona. | It is more than 1,600 m deep. | The rocks at its bottom are nearly two billion years old. | It is a World Heritage Site.
Chilean Central Valley | It lies between the Andes and the coastal range. | It has a Mediterranean climate, with vineyards and fruit. | Santiago is in it.
Amazon basin | It covers parts of nine countries and territories; the largest share is in Brazil. | Its rainforest is called selva. | It is the largest tropical rainforest of the world.
Great Basin | It is a region of inland drainage: its rivers do not reach the sea. | Most of it is in Nevada and Utah. | It has block mountains with basins between them.
Fergana Valley | It is shared by Uzbekistan, Kyrgyzstan and Tajikistan. | It is the most densely peopled part of Central Asia. | It grows cotton and silk.
Tarim Basin | It is the largest inland drainage basin of China. | The Taklamakan covers its centre. | It has oil and gas.
Qaidam Basin | It is in Qinghai, China. | It is rich in salts, lithium, oil and gas.
Sichuan Basin | Its red sandstone gives it the name "Red Basin". | It is one of the most densely peopled parts of China. | The Yangtze leaves it through the Three Gorges.
Three Gorges | They are Qutang, Wu and Xiling. | The Three Gorges Dam is the largest hydropower station of the world: 22,500 MW. | More than a million people were moved for the dam.
Yarlung Tsangpo Grand Canyon | It is one of the deepest canyons on the Earth. | The river turns here around Namcha Barwa before it enters Arunachal Pradesh. | China has begun to build a very large hydropower project on this stretch.
Congo basin | It has the second largest tropical rainforest. | It holds one of the largest tropical peatlands. | The bonobo and the okapi live here.
Great Rift Valley | It formed where the crust is being pulled apart. | It runs from the Red Sea region to Mozambique. | The deep lakes Tanganyika and Malawi lie in its western and southern parts. | Early human fossils were found here, as at Olduvai.
Great Artesian Basin | It is one of the largest stores of ground water in the world. | Water rises by its own pressure through wells. | It lies under Queensland and parts of New South Wales, South Australia and the Northern Territory.
Murray–Darling basin | It is the most important farm region of Australia. | It grows wheat, cotton, rice and fruit, much of it with irrigation.`),
  ...read('w-coasts', `
Patagonia | It is shared by Argentina and Chile. | The Argentine side is a cold desert in the rain shadow of the Andes. | Sheep are raised here.
Sudd | It is a great swamp of the White Nile. | It is in South Sudan. | Much of the water of the river is lost here by evaporation. | The Jonglei Canal was planned to go around it but was never finished.
Malabar Coast | It is known for backwaters called kayals. | It gets the south-west monsoon first. | It was famous for the pepper trade. | It is mostly the coast of Kerala.
Hexi Corridor | It is in Gansu, China. | The Silk Road passed through it between the mountains and the Gobi. | Dunhuang and its Mogao Caves are at its western end.
Coromandel Coast | It gets most of its rain from the north-east monsoon, in October to December. | It is an emergent coast with lagoons, such as Pulicat. | Chennai is on it.
Mesopotamia | Its name means "between rivers": the Tigris and the Euphrates. | It is mostly in Iraq. | Sumer, Babylon and Assyria grew here. | It is part of the Fertile Crescent.
Anatolia | It is the Asian part of Turkey. | The North Anatolian Fault runs along it, so strong earthquakes come. | It is a plateau between the Pontic and the Taurus mountains.`),
  ...read('w-islands', `
Aleutian Islands | Most of them belong to the USA. | They formed above a subduction zone, beside a deep trench.
Hawaiian Islands | They were built by a hotspot, in the middle of a plate. | Mauna Loa and Kilauea are active shield volcanoes. | Pearl Harbor is here. | They are a State of the USA.
Lesser Antilles | They are the eastern arc of the Caribbean islands. | Barbados, Saint Lucia, Grenada, and Trinidad and Tobago are among them. | Mount Pelée in Martinique erupted in 1902.
Falkland Islands | The United Kingdom rules them and Argentina claims them as the Malvinas. | The two fought over them in 1982. | They are in the South Atlantic. | Port Stanley is the capital.
Greater Antilles | They are Cuba, Hispaniola, Jamaica and Puerto Rico. | Haiti and the Dominican Republic share Hispaniola. | Cuba is the largest island.
Azores | The Eurasian, African and North American plates meet near them. | The high pressure of the North Atlantic is called the Azores High.
Canary Islands | They belong to Spain. | They are off the coast of Morocco and Western Sahara. | The cold current beside them has the same name.
British Isles | The two largest islands are Great Britain and Ireland. | They stand on the continental shelf; the North Sea is shallow. | They have a mild, wet, west-European climate.
Svalbard | It belongs to Norway. | The Global Seed Vault is here. | India's Arctic station Himadri is here, at Ny-Ålesund. | The Svalbard Treaty is of 1920.
Comoros | They are at the northern end of the Mozambique Channel. | Mayotte in the same group is ruled by France. | Moroni is the capital.
Mascarene Islands | They are Mauritius, Réunion and Rodrigues. | Réunion is ruled by France. | The dodo lived on Mauritius.
Seychelles | Victoria, on the island of Mahé, is the capital. | Aldabra, a World Heritage Site, has giant tortoises. | It is the smallest country of Africa.
Andaman Islands | The highest point is Saddle Peak. | Barren Island, an active volcano, is here. | Jarawa, Onge, Great Andamanese and Sentinelese people live here. | The Duncan Passage separates Great Andaman from Little Andaman.
Spratly Islands | They are in the South China Sea. | China, Taiwan, Vietnam, the Philippines, Malaysia and Brunei claim all or a part of them. | In 2016 a tribunal at The Hague ruled against China's wide claims.
Greater Sunda Islands | They are Sumatra, Java, Borneo and Sulawesi. | Borneo is shared by Indonesia, Malaysia and Brunei. | Java is the most peopled island of the world.
Lesser Sunda Islands | Bali, Lombok, Flores, Sumba and Timor are among them. | Wallace's Line passes between Bali and Lombok. | The Komodo dragon lives here.
Nicobar Islands | Nicobarese and Shompen people live here. | The Great Channel (Six Degree Channel) separates Great Nicobar from Sumatra. | Indira Point sank by several metres in the tsunami of 2004.
Philippines | It has more than 7,000 islands. | Luzon and Mindanao are the largest. | Mount Pinatubo erupted in 1991. | The very deep Philippine Trench is to the east.
Kuril Islands | They lie between Kamchatka and Hokkaido. | Russia holds them; Japan claims the four in the south. | They are part of the Ring of Fire.
Japan | Its four main islands are Hokkaido, Honshu, Shikoku and Kyushu. | Four plates meet around it. | Mount Fuji is its highest peak. | The warm Kuroshio passes its eastern side.
Ryukyu Islands | They belong to Japan; Okinawa is the largest. | They lie between Kyushu and Taiwan. | The USA has large bases on Okinawa.
New Zealand | The North Island has volcanoes and geysers; the South Island has the Southern Alps. | The Cook Strait separates the two. | It is on the border of the Pacific and the Australian plates. | Wellington is the capital.`),
  ...read('w-other-water', `
Columbia River | Grand Coulee Dam is on it. | It is known for its salmon.
Lago de Maracaibo | It is in Venezuela. | The Catatumbo lightning is seen where a river enters it, on a very large number of nights each year.
Amazon River | Its tidal bore is called the pororoca. | It has no large delta of its own like the Nile, because the sea carries away much of its silt.
Kangertittivaq | It is also called Scoresby Sund. | It is in eastern Greenland. | It is one of the largest systems of fjords in the world.
Yangtze River | Shanghai is near its mouth. | It is the longest river of Asia. | The Yangtze finless porpoise lives in it.
Great Barrier Reef | It is the largest coral reef system of the world. | It is off Queensland in the Coral Sea. | Warm water has bleached its corals several times since 1998. | It is a World Heritage Site.
Skagerrak | It is between Norway, Sweden and Denmark. | With the Kattegat it joins the North Sea to the Baltic.`),
  ...read('w-ranges', `
Alaska Range | Denali was called Mount McKinley for many years, and the US government uses that name again since 2025.
Cascade Range | It was formed by the subduction of the small Juan de Fuca plate. | Mount St. Helens erupted in 1980. | It runs from British Columbia to northern California.
Rocky Mountains | They are young fold mountains. | Mount Elbert is the highest peak. | Yellowstone, the first national park of the world (1872), is in them.
Sierra Madre Oriental | Its name means "eastern mother range". | It is on the eastern side of the Mexican Plateau.
Appalachian Mountains | They are old fold mountains, worn down by erosion. | Their coal built the steel industry of Pittsburgh. | Mount Mitchell is the highest peak.
Sierra Madre Occidental | It is on the western side of the Mexican Plateau. | It is rich in silver.
Andes | It is the longest mountain range on land. | It crosses seven countries, from Venezuela to Chile and Argentina. | Chile and Peru are great producers of copper. | Ojos del Salado is the highest volcano of the world.
High Atlas | Toubkal is 4,167 m high.
Atlas Mountains | They are young fold mountains, formed where Africa and Europe press together. | Morocco has very large reserves of phosphate to the north and west of them.
Pyrenees | They are fold mountains. | Aneto is the highest peak.
Scandinavian Mountains | They are old mountains, of the Caledonian age. | Galdhøpiggen is the highest peak. | They cause heavy rain on the Norwegian side and a dry side in Sweden.
Dinaric Alps | The word "karst" comes from a limestone area at their northern end. | The cold Bora wind blows down from them to the Adriatic.
Carpathian Mountains | They are the source of the Vistula and the Dniester. | Brown bears, wolves and lynx live here. | Gerlach Peak in Slovakia is the highest.
Alps | They formed when the African plate pressed against Europe and closed the Tethys Sea. | Mont Blanc is the highest peak. | The warm Foehn wind blows down their northern side.
Balkan Mountains | They give the Balkan Peninsula its name. | Botev is the highest peak.
Ural Mountains | They are old fold mountains. | They are rich in iron, copper, platinum and gems. | Narodnaya is the highest peak.
Caucasus Mountains | Georgia and Russia share the main range. | They are young fold mountains.
Elburz Mountains | Mount Damavand is the highest peak of Iran and a volcano. | The northern side is wet and green; the southern side is dry. | Tehran is at their southern foot.
Ethiopian Highlands | They are called the "Roof of Africa". | Ras Dashen is the highest peak. | Coffee comes from this region. | The gelada and the Ethiopian wolf live here.
Lesser Caucasus | Mount Aragats in Armenia is the highest peak. | Nagorno-Karabakh is in it.
Zagros Mountains | They are young fold mountains, formed where the Arabian plate pushes against the Eurasian plate. | Large oil fields lie at their foot.
Hindu Kush | Tirich Mir is the highest peak. | The Khyber Pass is near it. | The Panjshir valley of Afghanistan is in it.
Tian Shan | Its name means "Heavenly Mountains". | Jengish Chokusu (Victory Peak) is the highest. | The Ili and the Syr Darya get water from it.
Kunlun Mountains | They run along the southern side of the Taklamakan. | They are among the longest ranges of Asia.
Altai Mountains | The Ob and the Irtysh begin here. | Snow leopards live here. | The Golden Mountains of Altai are a World Heritage Site.
Qinling | The Wei river is to the north and the Han river to the south. | Wheat grows to the north and rice to the south. | Giant pandas and golden monkeys live here.
Pamir mountains | They are called the "Roof of the World". | The Panj, which becomes the Amu Darya, flows along them. | The Wakhan Corridor is on their southern side.
Karakoram | Outside the polar regions it has the greatest share of land under glaciers. | Many of its glaciers have stayed stable, which is called the Karakoram anomaly.
Himalayas | They are still rising. | From north to south they have the Himadri, the Himachal and the Shiwaliks. | They keep the cold winds of Central Asia out of India.
Drakensberg | Its name means "dragon mountains". | Thabana Ntlenyana in Lesotho is the highest peak. | The Orange river begins in this highland.
Great Dividing Range | It runs along the whole eastern side of Australia. | It is an old range and not very high. | Coal is found along it, as in the Hunter Valley and the Bowen Basin.
Transantarctic Mountains | They are one of the longest ranges of the world. | Mount Kirkpatrick is the highest peak. | The McMurdo Dry Valleys, almost without snow, are here.
Annamite Range | The saola, a rare animal found only in 1992, lives here.
Arakan Mountains | They are a southern continuation of the folds of the eastern Himalayas. | They reach the sea at Cape Negrais, and the same line comes up again in the Andamans.
Southern Alps/Kā Tiritiri o te Moana | They rise along the Alpine Fault, where two plates meet. | The Canterbury Plains are on the dry eastern side. | The dry wind on the eastern side is the nor'wester.`),
  ...read('w-lakes', `
Great Bear Lake | The Arctic Circle crosses it. | It is the largest lake that is wholly in Canada.
Great Slave Lake | It is the deepest lake of North America. | Yellowknife is on its shore.
Lake Winnipeg | It is what remains of the old glacial Lake Agassiz.
Great Salt Lake | It has no outlet, so the salt stays. | It has shrunk a good deal in recent years. | Salt Lake City is beside it.
Lake Superior | It has the largest surface of any freshwater lake of the world. | Iron ore is mined near it, as in the Mesabi Range.
Lake Michigan | Chicago and Milwaukee are on it.
Lake Huron | Manitoulin, the largest island in any freshwater lake, is in it.
Lake Erie | It is the shallowest of the five. | Detroit, Cleveland and Buffalo are on or near it. | The Welland Canal lets ships go around Niagara Falls.
Lake Ontario | Toronto is on it.
Lago Titicaca | It is at about 3,800 m, and large boats sail on it. | It is the largest lake of South America by volume of water. | The Uros people live on floating islands of reed.
Lake Ladoga | It was the "Road of Life" to Leningrad when the city was besieged in the Second World War.
Dead Sea | Its shore is the lowest land on the Earth. | It is so salty that people float in it. | Its water level falls every year.
Sea of Galilee | It is the lowest freshwater lake of the world.
Lake Van | It is the largest lake of Turkey.
Lake Urmia | It is a Ramsar site and a biosphere reserve.
Caspian Sea | Its surface is about 28 m below the level of the sea. | The sturgeon here gives caviar. | The five countries signed a convention on it at Aktau in 2018. | Baku is on its shore.
South Aral Sea | It was once the fourth largest lake of the world. | Its dry bed is now a desert, the Aralkum. | The water was taken for cotton.
Lake Volta | It is one of the largest man-made lakes of the world by surface.
Lake Chad | It has lost about nine-tenths of its surface since the 1960s. | The Chari river brings most of its water. | It has no outlet to the sea.
Lake Nasser | The temples of Abu Simbel were moved to save them from it.
Lake Turkana | It is the largest permanent desert lake of the world. | It is also called the Jade Sea. | Very old human fossils were found beside it.
Lake Victoria | It is the largest lake of Africa. | The Equator crosses it. | It is not in the rift itself but between its two arms. | The Nile perch, put into it, killed many native fish.
Lake Tanganyika | It is the longest freshwater lake of the world. | It is the second deepest lake of the world.
Lake Malawi | It has more kinds of fish than any other lake.
Lake Kariba | It is the largest man-made lake of the world by volume.
Lake Kivu | Methane is taken out of its water to make electricity. | The volcano Nyiragongo is to its north.
Lake Balkhash | Its western half is nearly fresh and its eastern half is salty.
Issyk-Kul | Its name means "warm lake": it does not freeze in winter. | It is the second largest salt lake of the world after the Caspian.
Langa Co | In Indian tradition it is the lake of the demon king, Ravana. | The Sutlej is linked with it.
Mapam Yumco | It is holy to Hindus, Buddhists, Jains and Bon followers. | The Kailash–Manasarovar Yatra goes to it through Lipulekh and Nathu La.
Lake Baikal | It holds about one-fifth of the fresh water on the surface of the Earth that is not frozen. | It is the oldest lake, about 25 million years. | The Baikal seal lives only here.
Qinghai Hu | It is the largest lake of China.
Poyang Hu | It is the largest freshwater lake of China. | Siberian cranes spend the winter here.
Tonlé Sap | It is the largest freshwater lake of South-East Asia. | Angkor stands near its northern shore.
Danau Toba | It is the largest volcanic lake of the world. | The eruption that made it was about 74,000 years ago.
Lake Eyre North | It is the lowest point of Australia, about 15 m below the level of the sea.
Lake Taupo | It is the largest lake of New Zealand.
Lago de Nicaragua | Bull sharks swim up into it from the sea. | A canal through it between the two oceans was planned more than once.
Lake Geneva | The city of Geneva is at the end where the Rhône leaves it.
Lake Tana | Old island monasteries stand in it.
Lake Albert | Oil has been found under and beside it.`),
  ...read('w-rivers', `
Mackenzie | It is the longest river system of Canada.
Colorado | Hoover Dam on it holds Lake Mead. | In most years its water no longer reaches the sea.
Rio Grande | In Mexico it is called the Río Bravo.
Mississippi | It begins at Lake Itasca in Minnesota. | New Orleans, Memphis and St Louis are on it.
Missouri | It is the longest river of North America. | It is nicknamed "Big Muddy".
St. Lawrence | The St Lawrence Seaway (1959) lets ocean ships reach the Great Lakes. | Montreal and Quebec are on it.
Ohio | It was the highway of the coal and steel region.
Orinoco | Angel Falls, the highest waterfall of the world, is in its basin. | The Casiquiare channel links it with the Amazon system.
Amazon | It is the second longest river of the world. | It crosses Peru, Colombia and Brazil. | Manaus and Iquitos are on it. | There is hardly a bridge across the main river.
Paraná | The Itaipu Dam of Brazil and Paraguay is on it. | Iguazu Falls is close to it.
São Francisco | It is the longest river that is wholly in Brazil.
Seine | Rouen and the port of Le Havre are on it.
Rhône | Lyon and Avignon are on it. | The cold Mistral blows down its valley.
Ebro | It gave the name Iberia to the peninsula. | Zaragoza is on it.
Tagus | Toledo is on it.
Rhine | It is the busiest waterway of Europe. | It flows in a rift valley between the Vosges and the Black Forest. | Rotterdam is at its mouth; Cologne and Basel are on it. | The Ruhr joins it.
Po | Turin is on it, and Milan is in its basin. | It is the longest river of Italy.
Elbe | Dresden is on it, and the port of Hamburg is near its mouth.
Oder | With the Neisse it has been the German–Polish border since 1945.
Danube | It passes four capitals: Vienna, Bratislava, Budapest and Belgrade. | It is the second longest river of Europe. | The Iron Gates gorge is on the border of Serbia and Romania.
Vistula | Warsaw and Kraków are on it, and Gdańsk is near its mouth.
Dniester | The region of Transnistria lies along it.
Dnieper | Kyiv is on it. | The Kakhovka Dam on it was destroyed in June 2023. | Chernobyl is in its basin.
Don | Rostov is near its mouth.
Ural | It is often taken as part of the line between Europe and Asia.
Volga | It is the longest river of Europe. | Kazan, Samara and Volgograd are on it. | It does not reach an ocean.
Tigris | Baghdad and Mosul are on it. | The Ilisu Dam of Turkey is on it.
Euphrates | It is the longest river of West Asia. | The Atatürk Dam of Turkey and the Tabqa Dam of Syria are on it. | Babylon stood on it.
Jordan | It is the border between Jordan and the West Bank for part of its way. | It flows in a rift valley.
Shatt al-Arab | Basra is on it. | It was one cause of the Iran–Iraq war of 1980 to 1988. | It is called Arvand Rud in Iran.
Volta | It is formed by the Black Volta and the White Volta.
Nile | It is usually called the longest river of the world. | It flows from south to north. | The White Nile comes from the region of Lake Victoria. | Most of its flood water and silt come from Ethiopia. | It crosses the Tropic of Cancer and the Sahara.
Niger | Timbuktu is near its great bend and Bamako is on it. | Its delta in Nigeria has large oil fields. | It rises near the Atlantic but flows a long way inland first.
Blue Nile | The Grand Ethiopian Renaissance Dam is on it. | It is called the Abay in Ethiopia.
Okavango | Its inland delta is a World Heritage Site and a Ramsar site.
Orange | Alluvial diamonds are found near its mouth. | The Vaal is its main tributary.
Congo | It is the deepest river of the world. | It is the second largest in discharge. | Kinshasa and Brazzaville face each other across it. | Boyoma Falls (Stanley Falls) is on it. | Inga is its great hydropower site.
Limpopo | It is the border of South Africa with Botswana and Zimbabwe. | It crosses the Tropic of Capricorn twice.
Zambezi | It is the largest African river that flows into the Indian Ocean. | The Kariba and the Cahora Bassa dams are on it.
Ob | It begins in the Altai. | Novosibirsk is on it. | The Gulf of Ob is one of the longest estuaries of the world.
Irtysh | Omsk is on it. | It begins in the Altai on the Chinese side.
Syr Darya | It is formed by the Naryn and the Kara Darya. | The Greeks called it the Jaxartes.
Amu Darya | The Greeks called it the Oxus. | It is part of the border of Afghanistan with Tajikistan and Uzbekistan.
Helmand | Iran and Afghanistan signed a treaty on its water in 1973.
Yenisey | It is the largest river that flows into the Arctic Ocean. | Krasnoyarsk is on it. | It begins in and near Mongolia.
Angara | Irkutsk is on it. | The Bratsk Dam is on it.
Lena | It begins in the mountains west of Baikal. | Yakutsk, a very cold city built on permafrost, is on it.
Amur | In China it is called Heilong Jiang, the "Black Dragon River". | It is formed by the Shilka and the Argun. | The Ussuri joins it at Khabarovsk.
Irrawaddy | Mandalay is on it. | It is formed by the Mali and the N'mai. | The Chindwin is its largest tributary.
Salween | It is one of the longest free-flowing rivers of South-East Asia. | It is one of the "Three Parallel Rivers" of Yunnan.
Mekong | It passes China, Myanmar, Laos, Thailand, Cambodia and Vietnam. | Vientiane and Phnom Penh are on it. | In China it is called the Lancang. | The Mekong–Ganga Cooperation (2000) links India with five of these countries.
Huang He (Yellow River) | It is called the "Sorrow of China" because of its floods. | It is the second longest river of China. | Its bed stands higher than the land beside it in its lower part. | The early Chinese civilisation grew here.
Yangtze (Chang Jiang) | It is the longest river of Asia and the third longest of the world. | Wuhan, Nanjing and Chongqing are on it. | China sends its water to the dry north by canals.
Xi Jiang (Pearl) | Guangzhou, Shenzhen, Hong Kong and Macao are around its delta.
Murray | It is the longest river of Australia. | The Snowy Mountains scheme sends water to it.
Darling | In dry years it can stop flowing.
Brahmaputra (Yarlung Tsangpo) | In Bangladesh it is called the Jamuna. | It begins near the Chemayungdung glacier in Tibet. | Majuli, a great river island, is in it.`),
  ...read('w-peaks', `
Mont Blanc | It is on the border of France and Italy. | It is the highest peak of the Alps.
Mount Kilimanjaro | It is the highest peak of Africa. | It is in Tanzania. | It is a volcano that stands alone, near the Equator, with a little ice on top. | Kibo is the highest of its three cones.
Gora Elbrus | It is usually taken as the highest peak of Europe. | It is a dormant volcano in Russia.
Cerro Aconcagua | It is the highest peak outside Asia. | It is in Argentina.
Vinson Massif | It is the highest point of Antarctica.
Mount Kosciuszko | It is the highest peak of the Australian mainland. | It is in New South Wales.
Mount Everest | It is the highest peak of the world: 8,848.86 m, as announced by Nepal and China in 2020. | It is called Sagarmatha in Nepal and Chomolungma in Tibet. | Hillary and Tenzing Norgay climbed it first, on 29 May 1953.
K2 | It is the second highest peak of the world.
Death Valley | It is the lowest land of North America. | The highest air temperature on record, 56.7 °C, was measured here in 1913.
Turpan Depression | It is in Xinjiang, China. | It is known for grapes and for old underground canals called karez.
Kailash | It is holy to Hindus, Buddhists, Jains and Bon followers. | No one is known to have climbed it. | The Indus, Sutlej, Brahmaputra and Karnali begin near it.
Mount Whitney | It is the highest peak of the USA outside Alaska.
Denali | It is in the State of Alaska, USA.`),
  ...read('w-belts', `
Polar High – north | Cold, heavy air sinks here. | The polar easterlies blow out of it.
Subpolar Low – north | Warm westerlies and cold polar air meet here, which makes storms. | It is near 60° to 65°. | It is strongest over the oceans in winter.
Subtropical High (Horse latitudes) – north | Dry air sinks here, so the great hot deserts are below it. | It is near 30°. | The trade winds and the westerlies blow out of it.
Equatorial Low (Doldrums / ITCZ) | Strong heat makes the air rise here. | The trade winds of both sides meet in it. | It moves north and south with the Sun. | It brings rain almost every afternoon.
Subtropical High (Horse latitudes) – south | Dry air sinks here, as over the deserts of southern Africa and Australia. | It is near 30°.
Subpolar Low – south | It lies over open ocean, so it goes all round without a break. | It is near 60°.
Polar High – south | It is over Antarctica. | It is colder and steadier than the one in the north.`),
  ...read('coalfields', `
Jharia Coalfield | It gives coking coal, which steel plants need. | It is in Dhanbad district, in the Damodar valley. | Fires have burned under it for about a century.
Raniganj Coalfield | Coal mining in India began here in 1774. | It is in West Bengal, in the Damodar valley. | It is of Gondwana age.
Bokaro and Karanpura Coalfields | They are in Jharkhand, in the Damodar valley.
Korba Coalfield | Gevra, one of the largest opencast coal mines of the world, is here. | It is in the valley of the Hasdeo.
Talcher Coalfield | It is in Odisha, in the valley of the Brahmani. | It has one of the largest coal reserves of India.
Ib Valley Coalfield | It is in Odisha, near the Mahanadi.
Singrauli Coalfield | It is shared by Madhya Pradesh and Uttar Pradesh. | It feeds a group of large power stations around the Rihand reservoir. | Its seam at Jhingurda is one of the thickest of India.
Godavari Valley (Singareni) Coalfield | It is the main coalfield of South India. | It is in Telangana. | Singareni Collieries is owned by Telangana and the Union.
Wardha Valley Coalfield | It is in Maharashtra, near Chandrapur.
Neyveli Lignite Field | It is in Tamil Nadu. | Lignite is brown coal with low carbon and much water. | It is of Tertiary age.
Makum Coalfield | It is in Assam. | It is of Tertiary age, with a high share of sulphur.
Hasdeo-Arand Coalfield | It lies under a dense forest of Chhattisgarh, and mining here is opposed by people of the area.
Mand-Raigarh Coalfield | It is in Chhattisgarh. | It is of Gondwana age.
Barmer–Kapurdi Lignite | It is in the desert of western Rajasthan.`),
  ...read('ores', `
Khetri copper | It is in Rajasthan, in the Aravallis. | Hindustan Copper runs it.
Malanjkhand copper | It is in Balaghat district, Madhya Pradesh. | It has the largest copper deposit of India.
Singhbhum copper belt | It is in Jharkhand. | Mosabani and Rakha are its known mines.
Rampura Agucha zinc–lead | It is in Bhilwara district, Rajasthan. | It is one of the largest zinc mines of the world.
Zawar zinc–lead | It is near Udaipur. | Zinc was made here many centuries ago, among the earliest places in the world.
Bailadila iron ore | It is in Dantewada district, Chhattisgarh. | Its ore is high-grade haematite. | It goes by rail to Visakhapatnam.
Kudremukh iron ore | It is in Karnataka, in the Western Ghats. | Its ore is magnetite. | Mining stopped at the end of 2005 to save the forest.
Bellary–Hospet iron ore | It is in Karnataka. | It feeds the steel plant at Vijayanagar.
Noamundi–Kiriburu iron ore | It is in West Singhbhum, Jharkhand.
Joda–Barbil iron ore | It is in Kendujhar (Keonjhar), Odisha. | Odisha produces the most iron ore in India.
Goa iron ore | Its ore is of lower grade and was mostly exported. | It was sent by river barges to Mormugao.
Sukinda chromite | It is in Jajpur district, Odisha. | Odisha has nearly all the chromite of India.
Panchpatmali bauxite | It is in Koraput, Odisha. | NALCO mines it. | Odisha produces the most bauxite in India.
Niyamgiri bauxite | In 2013 the gram sabhas of the Dongria Kondh people said no to mining here. | It is in Odisha.
Balaghat manganese | It is in Madhya Pradesh. | The Balaghat mine is among the deepest manganese mines of Asia.
Kolar Gold Fields | They are in Karnataka. | They were closed in 2001. | They were among the deepest mines of the world. | Electricity from Shivanasamudra reached them in 1902.
Hutti gold mine | It is in Raichur district, Karnataka. | It is the main working gold mine of India.
Bastar tin | It is in Chhattisgarh, the only State that produces tin ore in India.
Degana tungsten | It is in Nagaur district, Rajasthan.
Lohardaga bauxite | It is in Jharkhand.
Amarkantak–Maikal bauxite | It is on the border of Madhya Pradesh and Chhattisgarh.`),
  ...read('oil-gas', `
Digboi oil field | It is in Assam. | It is the oldest oil field of India, found in 1889. | Its refinery of 1901 is the oldest in Asia that still works.
Naharkatiya–Moran oil fields | They are in upper Assam. | Oil goes from here by pipeline to Barauni.
Mumbai High (offshore) | It is the largest oil field of India, found in 1974. | It is in the Arabian Sea, about 160 km from Mumbai. | The ship Sagar Samrat drilled here.
Ankleshwar oil field | It is in Gujarat. | It was found in 1960.
Krishna–Godavari basin (KG-D6) | It is in the Bay of Bengal, off Andhra Pradesh. | It is known mostly for natural gas in deep water.
Barmer basin (Mangala) | It is in Rajasthan. | Its crude is waxy, so the pipeline is heated.
Cauvery basin | It is in Tamil Nadu. | Its known fields are around Nagapattinam.
Cambay (Khambhat) basin | It is in Gujarat.`),
  ...read('ports-major', `
Deendayal Port (Kandla) | It was named after Deendayal Upadhyaya in 2017.
Jawaharlal Nehru Port (Nhava Sheva) | It is the largest container port among the major ports. | It was built to ease the load on Mumbai. | It is in Navi Mumbai.
Mumbai Port | It has a natural harbour.
Mormugao Port | It has a natural harbour.
New Mangalore Port | It is in Karnataka. | It exported the iron ore of Kudremukh.
Cochin Port | It is a natural harbour beside the Vembanad backwater. | Willingdon Island was made with mud dug out for it. | Vallarpadam is its container terminal.
V. O. Chidambaranar Port (Tuticorin) | It is on the Gulf of Mannar. | It is named after the freedom fighter who ran a Swadeshi shipping company.
Chennai Port | It is an artificial harbour. | It is one of the oldest ports of the eastern coast.
Kamarajar Port (Ennore) | It was the first major port set up as a company. | It was built mainly for coal. | It is just north of Chennai.
Visakhapatnam Port | It is a deep, landlocked and protected harbour. | The hill called Dolphin's Nose shelters it.
Paradip Port | It is in Odisha, near the mouth of the Mahanadi. | It is one of the two busiest major ports by cargo.
Syama Prasad Mookerjee Port — Kolkata Dock System | It is the only major river port of India. | It is on the Hooghly. | Farakka Barrage was built to send water to it and wash out the silt.
Syama Prasad Mookerjee Port — Haldia Dock Complex | It is downstream of Kolkata, for larger ships.
Vadhavan Port | It is in Palghar district, Maharashtra. | The Union approved it in June 2024.`),
  ...read('ports-minor', `
Vizhinjam International Seaport | It is in Kerala, near Thiruvananthapuram. | It is a deep-water port for moving containers from ship to ship. | It lies close to the main East–West shipping route.
Galathea Bay transhipment port | It is on Great Nicobar. | Leatherback turtles nest on this bay.
Dhamra Port | It is in Odisha, near Bhitarkanika and the turtle beach of Gahirmatha.
Gangavaram Port | It is in Andhra Pradesh, near Visakhapatnam.
Krishnapatnam Port | It is in Andhra Pradesh, in Nellore district.
Karaikal Port | It is in Puducherry, on the coast of the Kaveri delta.
Kakinada Port | Hope Island shelters it. | It is near the Coringa mangroves.
Kattupalli Port | It is in Tamil Nadu, north of Chennai.`),
  ...read('h-ashoka', `
Girnar (Junagadh) | The same rock has inscriptions of Rudradaman and Skandagupta, about the Sudarshana lake.
Kandahar | It is in Greek and Aramaic.
Shahbazgarhi | It is in Pakistan. | It is written in Kharosthi, from right to left.
Mansehra | It is in Pakistan. | It is written in Kharosthi.
Kalsi | It is in Uttarakhand, near the meeting of the Yamuna and the Tons. | It names Greek kings of the time.
Dhauli | It is in Odisha, near Bhubaneswar. | It has the two separate Kalinga edicts. | The front part of an elephant is carved above it.
Jaugada | It is in Ganjam district, Odisha. | It has the two separate Kalinga edicts.
Sarnath | The national emblem comes from the lion capital of this pillar. | It warns monks and nuns against dividing the Sangha.
Sanchi | It also has an edict against dividing the Sangha.
Rummindei (Lumbini) | It is in Nepal. | It says that the Buddha was born here. | The village was freed from one tax and paid only one-eighth of the produce.
Nigali Sagar | It is in Nepal. | It tells of the stupa of an earlier Buddha, Kanakamuni.
Delhi–Topra | Firuz Shah Tughlaq brought it from Topra, in present Haryana. | It is the only pillar with all seven Pillar Edicts.
Delhi–Meerut | Firuz Shah Tughlaq brought it from Meerut.
Allahabad–Kosam | It also has the Prayag Prashasti of Samudragupta, written by Harishena. | It has the Queen's Edict. | Jahangir added an inscription too.
Maski | It is in Karnataka. | It has the name Ashoka, and not only the title Devanampiya. | It was found in 1915.
Gujarra | It is in Madhya Pradesh. | It has the name Ashoka.
Nittur | It is in Karnataka. | It has the name Ashoka.
Udegolam | It is in Karnataka. | It has the name Ashoka.
Bairat (Bhabru) | It is in Rajasthan. | It names the three jewels: the Buddha, the Dhamma and the Sangha.
Brahmagiri | It is in Karnataka.
Erragudi (Yerragudi) | It is in Andhra Pradesh. | It has both Major and Minor Rock Edicts.
Sannati | It is in Karnataka, on the Bhima. | A stone portrait with the words "Ranyo Ashoka" was found near it, at Kanaganahalli.
Sahasram | It is Sasaram in Bihar.
Lauriya–Nandangarh | It is in Bihar. | A single lion sits on top of the pillar.
Rampurva | It is in Bihar. | Its bull capital is now in Rashtrapati Bhavan.`),
  ...read('h-mahajanapadas', `
Magadha | It became the strongest of the sixteen. | Its kings were of the Haryanka, Shishunaga and Nanda lines before the Mauryas. | Iron, elephants and the Ganga helped it.
Vajji | It was a gana-sangha, ruled by an assembly and not by one king. | The Lichchhavis were its best-known clan. | Ajatashatru defeated it.
Malla | It was a gana-sangha. | The Buddha died in its town of Kushinagara.
Avanti | Its king Pradyota was a rival of Magadha. | Ujjain was on the trade route to the western coast.
Kosala | Prasenajit was its king in the time of the Buddha. | Shravasti was a great city of it.
Vatsa | Udayana was its famous king. | Kaushambi is near present Prayagraj.
Gandhara | Taxila was a famous centre of learning.
Ashmaka | It was the only one in the south, on the Godavari.
Kashi | It was known for cotton cloth. | Kosala took it over.
Anga | Bimbisara of Magadha conquered it. | Champa was a great port on the river.
Kuru | It was around present Delhi and Meerut.
Matsya | It was around present Jaipur and Alwar.
Shurasena | It was around present Mathura.
Chedi | It was in present Bundelkhand.
Panchala | It was in present Bareilly and Farrukhabad, in two parts, north and south of the Ganga.
Kamboja | It was known for its horses.`),
  ...read('lowlands', `
Konkan Coast | It is rocky and broken, with many creeks.
Kanara Coast | It is the coast of Karnataka. | Mangaluru and Karwar are on it.
Malabar Coast | Vembanad and Ashtamudi are its great backwaters. | The Nehru Trophy boat race is held here.
Coromandel Coast | It is mostly the coast of Tamil Nadu. | It gets most of its rain from the north-east monsoon.
Northern Circars | It is the coast of northern Andhra Pradesh and southern Odisha. | Kolleru and Chilika lie along it.
Thar Desert | Its sand hills are of many shapes: barchan, longitudinal and transverse. | The Luni is its main river. | Playa lakes such as Sambhar and Didwana give salt.
Indo-Gangetic Plain | Its parts from north to south are bhabar, tarai, bhangar and khadar. | It is one of the thickest layers of alluvium in the world.
Brahmaputra Valley | Majuli, the largest river island of India, is in it. | The Brahmaputra here is braided, with many shifting channels. | Floods come every year. | Tea grows on its higher edges.
Rann of Kachchh | It is divided into the Great Rann and the Little Rann. | Dholavira is on an island of the Great Rann.
Marwar Plain | It lies west of the Aravallis.`),
  ...read('plateaus', `
Chota Nagpur Plateau | It is the richest mineral region of India. | The Damodar flows through it in a rift valley. | It has round hills called monadnocks and steps called pats. | Ranchi and Hazaribagh are on it.
Malwa Plateau | The Aravallis are to its west and the Vindhyas to its south. | The Chambal has cut ravines into it.
Deccan Plateau | It slopes gently to the east. | The Satpuras are to its north, and the Western and Eastern Ghats at its two sides. | Its north-west is made of lava.
Meghalaya (Shillong) Plateau | It was once joined to the Chota Nagpur Plateau; the Malda gap now separates them. | It has the Garo, Khasi and Jaintia hills. | Coal, limestone and uranium are found in it.
Bundelkhand Upland | It is in Uttar Pradesh and Madhya Pradesh. | It is made of old granite and gneiss. | Droughts are common.
Baghelkhand Plateau | It is east of the Maikal range. | It is the divide between the Son and the Mahanadi.
Aksai Chin | It is a part of Ladakh that China holds. | It is a high, cold desert. | China built a road through it in the 1950s.
Karnataka Plateau | It is also called the Mysore plateau. | Its two parts are the hilly Malnad and the more level Maidan. | It meets the Nilgiris in the south.
Telangana Plateau | The Godavari and the Krishna cross it. | It is made of old rocks, mostly gneiss.
Dandakaranya | It is in Chhattisgarh, Odisha, Maharashtra, Telangana and Andhra Pradesh. | It has dense forest and the Gond people. | The Indravati flows through it.`),
  ...read('soils', `
Alluvial soil | It covers the largest area of any soil in India. | The old kind is bhangar and the new kind is khadar. | It is rich in potash but poor in phosphorus.
Black (regur) soil | It formed from lava. | It is rich in iron, lime, magnesia and potash, and poor in nitrogen and phosphorus. | It swells when wet and cracks when dry, so it "ploughs itself".
Red & yellow soil | Iron makes it red; it looks yellow when it holds water. | It formed from old crystalline rocks in places of low rain.
Laterite soil | Heavy rain with heat washes out its lime and silica. | Iron and aluminium stay behind. | It is good for cashew, and bricks are cut from it.
Arid (desert) soil | It is poor in nitrogen and humus.
Saline soil | It is also called usar, reh or kallar. | Gypsum is used to improve it. | Too much irrigation brings salt to the top.
Peaty & marshy soil | It has much humus and is dark and heavy. | It is found in parts of Bihar, Uttarakhand, and the coasts of West Bengal, Odisha and Tamil Nadu.
Mountain & forest soil | It is loamy in the valleys and coarse on the upper slopes.`),
  ...read('hills', `
Nilgiri Hills | The Western and the Eastern Ghats meet here. | Doddabetta is the highest peak. | The Toda people live here. | Udhagamandalam (Ooty) is here. | The mountain railway is a World Heritage Site.
Anaimalai Hills | Anamudi, the highest peak of South India, is here. | They are south of the Palghat Gap.
Palani Hills | They are an eastern arm of the Western Ghats. | Kodaikanal is on them.
Cardamom Hills | They are in Kerala and Tamil Nadu. | They are also called Yela Mala. | Periyar is among them.
Agasthyamalai (Pothigai) Hills | They are at the southern end of the Western Ghats. | They are a biosphere reserve in the UNESCO network. | The Tamirabarani begins here.
Garo Hills | Nokrek is the highest peak. | They are in western Meghalaya.
Khasi Hills | Shillong is on them. | Mawsynram and Cherrapunji, among the wettest places on the Earth, are on their southern side. | Living root bridges are made here.
Jaintia Hills | They are in eastern Meghalaya. | They are known for coal pits called rat-hole mines.
Mikir (Karbi) Hills | They are in Assam, south of Kaziranga. | They are cut off from the Meghalaya plateau.
Maikal Range | It joins the Vindhyas and the Satpuras. | Amarkantak is on it. | The Narmada begins here.
Mahadeo Hills | They are the central part of the Satpuras. | Dhupgarh and Pachmarhi are here.
Nallamala Hills | They are a part of the Eastern Ghats in Andhra Pradesh and Telangana. | The Chenchu people live here. | The largest tiger reserve of India is here. | The Krishna cuts through them.
Rajmahal Hills | They are in Jharkhand. | They are made of old lava. | The Ganga bends around them. | The Paharia and Santhal people live here.
Parasnath Hills | They are the highest hills of Jharkhand. | They are the holiest place of the Jains, called Sammed Shikharji.
Baba Budan Hills | Coffee was first grown in India here. | Mullayanagiri, the highest peak of Karnataka, is here.
Biligirirangana Hills | They join the Western and the Eastern Ghats. | The Soliga people live here.
Shevaroy (Servarayan) Hills | They are in Tamil Nadu. | Yercaud is on them. | They have bauxite.
Javadi Hills | They are in northern Tamil Nadu. | They are a part of the Eastern Ghats.
Ajanta Range | The rock-cut caves with murals are in it. | It is in Maharashtra.
Harishchandra Range | It is between the Godavari and the Bhima.
Niyamgiri Hills | They are in Odisha. | The Dongria Kondh people hold them holy.
Simlipal Massif | It is in Mayurbhanj, Odisha. | It is known for black (melanistic) tigers.
Garhjat Hills | They are in Odisha.
Abor Hills | They are in Arunachal Pradesh. | They are west of the Mishmi Hills.
Dafla Hills | They are in Arunachal Pradesh, and were named after the people now called Nyishi.
Dalma Hills | They are near Jamshedpur. | They are known for elephants.
Manipur Hills | They stand around a valley with Loktak Lake.
Papikonda Hills | The Godavari cuts a deep gorge through them.
Velikonda Range | It is in Andhra Pradesh, a part of the Eastern Ghats.
Palkonda Range | It is in Andhra Pradesh, a part of the Eastern Ghats.`),
  ...read('ranges', `
Aravalli Range | It is one of the oldest fold mountain ranges of the world. | It runs from near Delhi to Gujarat. | Guru Shikhar is the highest peak. | It is a divide between the rivers of the Ganga and those that flow to the Arabian Sea.
Western Ghats (Sahyadri) | They are higher than the Eastern Ghats and unbroken except at passes. | They run from the Tapi to Kanniyakumari. | They are a World Heritage Site and a biodiversity hotspot. | They cause heavy rain on the western side and a rain shadow on the east.
Eastern Ghats | They are broken and lower. | The Mahanadi, Godavari, Krishna and Kaveri cut through them. | They meet the Western Ghats at the Nilgiris.
Satpura Range | It is a block mountain between two rift valleys, of the Narmada and the Tapi. | Dhupgarh is the highest peak.
Vindhya Range | It divides the rivers of the Ganga from those of the south. | The Narmada is to its south.
Kaimur Range | It is the eastern part of the Vindhyas. | The Son flows along its southern side.
Pir Panjal Range | It is the longest range of the Lesser Himalaya. | It closes the Kashmir valley on the south. | Karewas, good for saffron, lie at its foot. | The Banihal and the Atal tunnels pass under it.
Dhauladhar Range | Dharamshala is on it. | It is in Himachal Pradesh. | It is a range of the Lesser Himalaya.
Zanskar Range | It is a part of the Trans-Himalaya. | It separates the Zanskar valley from the Indus valley.
Ladakh Range | It is a part of the Trans-Himalaya. | It lies between the Indus and the Shyok. | Leh is at its foot.
Karakoram Range | It is the northernmost range of India. | It is also called Krishnagiri. | K2 is its highest peak.
Patkai Hills | They are on the border of India and Myanmar. | The Stilwell Road crosses them.
Naga Hills | Saramati is the highest peak.
Mizo (Lushai) Hills | They are also called the "Molasses Basin", because of their soft rocks. | Phawngpui is the highest peak.
Barail Range | It separates the valley of the Brahmaputra from that of the Barak.
Mishmi Hills | They are in the north-east of Arunachal Pradesh. | The Himalayas turn to the south here.
Shiwalik Hills (western) | They are the outermost and youngest range of the Himalayas. | They are made of loose river deposits. | Duns, such as Dehra Dun, lie behind them.
Shiwalik Hills (Kumaon) | They are the outermost and youngest range of the Himalayas. | Flat valleys called duns lie behind them.
Shiwalik Hills (eastern) | They are almost missing in the Darjeeling and Sikkim Himalaya.
Great Himalaya (Himadri): Kashmir–Himachal | It is the highest and most continuous range. | Its core is granite. | Zoji La crosses it.
Great Himalaya (Himadri): Kumaon–Garhwal | The Gangotri and Yamunotri glaciers are in it. | Nanda Devi is in it.
Great Himalaya (Himadri): Eastern | It is higher and wetter than the west, and the peaks rise close to the plain.`),
  ...read('w-gulfs', `
Gulf of Mexico | Cuba, the USA and Mexico are around it. | It is rich in oil; the Deepwater Horizon spill was in 2010. | The Gulf Stream gathers its warm water here.
Gulf of Guinea | The Equator and the prime meridian meet in it, near 0° N, 0° E. | It is known for oil and for pirates. | The Niger and the Volta flow into it.
Persian Gulf | It is shallow. | Eight countries have a coast on it. | It holds a very large share of the oil of the world. | It opens only through the Strait of Hormuz.
Gulf of Aden | Yemen is to its north and Somalia to its south. | It is known for pirates; the Indian Navy patrols here. | It opens to the Red Sea through the Bab-el-Mandeb.
Gulf of Oman | Chabahar port of Iran is on it. | It joins the Persian Gulf to the Arabian Sea.
Gulf of Aqaba | Four countries touch it: Egypt, Israel, Jordan and Saudi Arabia. | Eilat and Aqaba are its ports.
Gulf of Suez | The Suez Canal begins at its head.
Gulf of Kutch | It is known for very high tides. | The first marine national park of India is here. | Kandla and Mundra are on it.
Gulf of Khambhät | It has some of the highest tides of India. | Narmada, Tapi, Mahi and Sabarmati flow into it. | Alang, the ship-breaking yard, is on it.
Gulf of Mannar | It was the first marine biosphere reserve of India. | The dugong lives here. | It is known for coral reefs and pearls.
Gulf of Finland | St Petersburg, Helsinki and Tallinn are on it.
Gulf of Bothnia | It is between Sweden and Finland. | It freezes in winter.
Gulf of Thailand | It is shallow. | Bangkok is near its head.
Golfo de California | It is also called the Sea of Cortez. | The vaquita, the rarest sea mammal, lives only here. | The Colorado river used to reach it.
Gulf of Carpentaria | It is a shallow sea in the north of Australia.
Gulf of Martaban | The Sittaung and the Salween reach the sea here.
Great Australian Bight | The dry Nullarbor Plain lies behind it.`),
  ...read('w-bays', `
Bay of Bengal | It is the largest bay of the world. | It has more cyclones than the Arabian Sea. | The Ganga, Brahmaputra, Mahanadi, Godavari, Krishna, Kaveri and Irrawaddy bring it fresh water.
Hudson Bay | It is shallow and freezes in winter. | Polar bears gather near Churchill. | Iron ore and old rocks of the Shield are around it.
Bay of Fundy | It has the highest tides of the world. | It is in Canada.
Baffin Bay | It is between Greenland and Baffin Island. | Icebergs drift from it into the North Atlantic.
Bay of Biscay | It is between France and Spain. | It is known for rough weather.
Chesapeake Bay | It is the largest estuary of the USA. | It is a drowned river valley.
Shark Bay | It is in Western Australia. | It has living stromatolites, and it is a World Heritage Site.
Prydz Bay | India's station Bharati is near it, in Antarctica.
Bight of Benin | It was once called the Slave Coast.
James Bay | It is the southern end of Hudson Bay.`),
  ...read('w-localwinds', `
Chinook | It is a foehn type of wind: air warms as it comes down the lee side.
Foehn | It helps grapes to ripen. | It melts the snow and can cause avalanches.
Mistral | It comes down the valley of the Rhône to the Mediterranean.
Sirocco | It carries red dust of the desert to southern Europe, where it can fall as "blood rain".
Harmattan | It is called "the doctor", because it is dry and cool after the damp heat of the Guinea coast.
Loo | It blows in the afternoon in May and June. | It can cause heat stroke. | It blows over north and north-west India.
Kalbaisakhi (Nor’westers) | The rain helps tea, jute and rice. | In Assam it is called Bardoli Chheerha.
Mango showers | They come before the monsoon in Kerala and Karnataka. | They help mangoes to ripen.
Blossom (cherry blossom) showers | They help coffee flowers to open in Kerala and Karnataka.
Santa Ana | It spreads forest fires in California.
Zonda | It is the foehn of Argentina, on the eastern side of the Andes.
Pampero | It is a cold wind of the Pampas.
Khamsin | It blows in Egypt, mostly in spring.
Shamal | It blows over Iraq and the Persian Gulf, mostly in summer, with dust.
Haboob | It is a wall of dust before a thunderstorm in Sudan.
Blizzard | The flat land of North America has no mountain from west to east, so it goes far south.
Purga (Buran) | It blows over Siberia and Central Asia with snow.
Brickfielder | It blows in south-eastern Australia in summer.
Berg wind | It blows from the plateau to the coast of South Africa.`),
  ...read('w-currents', `
Gulf Stream | It begins in the Gulf of Mexico region and passes Florida. | It meets the Labrador Current near Newfoundland, which makes fog and rich fishing grounds.
Labrador Current | It brings icebergs to the North Atlantic. | It meets the Gulf Stream near the Grand Banks.
North Atlantic Drift | It keeps the ports of Norway open in winter.
Kuroshio Current | It is also called the Black Current or Japan Current. | It is the Pacific twin of the Gulf Stream.
Oyashio Current | It meets the Kuroshio near Japan, which makes one of the richest fishing grounds of the world.
Humboldt (Peru) Current | It helps to make the Atacama dry. | Cold water rises here and feeds great shoals of anchovy. | In an El Niño year it weakens.
Benguela Current | It helps to make the Namib dry. | Cold water rises here and gives rich fishing.
California Current | It brings fog to San Francisco. | It is on the eastern side of the North Pacific.
Canary Current | It helps to keep the coast of the Sahara dry.
Agulhas Current | It is one of the strongest currents of the Southern Hemisphere.
Antarctic Circumpolar Current (West Wind Drift) | It is the largest current of the world and goes round the Earth without meeting land.
Falkland Current | It meets the Brazil Current off Argentina.
West Australian Current | It is the cold current on the eastern side of the Indian Ocean.
East Australian Current | It takes warm water of the Coral Sea towards Tasmania.`),
  ...read('minerals-other', `
Koderma mica belt | It is in Jharkhand. | Its ruby mica is of a high quality. | Mica does not pass electricity, so electrical goods use it.
Nellore mica belt | It is in Andhra Pradesh. | It is the main mica area of the south.
Jaduguda uranium mine | It is in East Singhbhum, Jharkhand. | It is the first uranium mine of India, working since 1967.
Tummalapalle uranium | It is in Andhra Pradesh, in the Cuddapah basin.
Domiasiat uranium | It is in Meghalaya. | The people of the area have opposed mining.
Majhgawan diamond mine | It is near Panna, Madhya Pradesh. | NMDC runs it. | It is the only mechanised diamond mine of India.
Makrana marble | It is in Rajasthan. | The Taj Mahal is built of it.
Jhamarkotra rock phosphate | It is near Udaipur. | Rock phosphate is used to make fertiliser.
Bikaner–Nagaur gypsum | It is in Rajasthan, which has most of the gypsum of India. | Gypsum is used in cement and plaster, and to improve salty soil.
Reasi lithium | It is in Jammu and Kashmir. | The Geological Survey of India announced it in February 2023. | Lithium is used in batteries.
Chavara mineral sands | It is in Kollam district, Kerala. | The sand has ilmenite, rutile, zircon and monazite.
Manavalakurichi mineral sands | It is in Kanniyakumari district, Tamil Nadu. | Monazite has thorium.
Chatrapur (OSCOM) mineral sands | It is in Ganjam district, Odisha. | IREL works it.`),
  ...read('spr', `
Padur SPR | It is in Karnataka, and is the largest of the three that work: 2.5 million tonnes. | The oil is kept in caves cut in rock.
Visakhapatnam SPR | It is in Andhra Pradesh: 1.33 million tonnes. | The oil is kept in caves cut in rock.
Mangaluru SPR | It is in Karnataka: 1.5 million tonnes. | A part of it was filled with oil of ADNOC of Abu Dhabi.
Chandikhol SPR (planned) | It is in Odisha.`),
  ...read('glaciers', `
Siachen Glacier | It is the longest glacier of India, about 76 km. | The Nubra river begins from it. | It is often called the highest battlefield of the world. | Operation Meghdoot was in 1984.
Gangotri Glacier | The Bhagirathi begins at its snout, Gaumukh. | It is in Uttarakhand.
Pindari Glacier | It is in Uttarakhand. | The Pindar joins the Alaknanda at Karnaprayag.
Milam Glacier | The Goriganga begins from it. | It is in Uttarakhand.
Zemu Glacier | It is the largest glacier of the eastern Himalaya. | The Teesta gets water from it. | It is in Sikkim.
South Lhonak Glacier | The lake at its end burst in October 2023 and broke the dam at Chungthang.
Chorabari Glacier | The Mandakini begins from it. | The lake above Kedarnath that burst in June 2013 was beside it.
Bara Shigri Glacier | It is the longest glacier of Himachal Pradesh. | The Chandra gets water from it.
Satopanth Glacier | The Alaknanda begins near it.
Kolahoi Glacier | The Lidder begins from it, a tributary of the Jhelum.
Baltoro Glacier | K2 stands near it.
Drang-Drung Glacier | It is in Ladakh, near Pensi La. | The Zanskar river system gets water from it.`),
  ...read('waterfalls', `
Jog Falls | They are on the Sharavathi in Karnataka. | The four parts are Raja, Rani, Roarer and Rocket.
Dudhsagar Falls | They are on the Mandovi, on the border of Goa and Karnataka.
Shivanasamudra Falls | They are on the Kaveri. | One of the first hydropower stations of India began here in 1902.
Hogenakkal Falls | They are on the Kaveri in Tamil Nadu.
Athirappilly Falls | They are on the Chalakudy river in Kerala.
Chitrakote Falls | They are on the Indravati in Chhattisgarh. | They are called the "Niagara of India", because they are wide.
Dhuandhar Falls | They are on the Narmada near Jabalpur, beside the Marble Rocks.
Nohkalikai Falls | They are in Meghalaya near Cherrapunji. | They drop about 340 m in one fall.
Hundru Falls | They are on the Subarnarekha near Ranchi.
Gokak Falls | They are on the Ghataprabha in Karnataka.
Barehipani Falls | They are in the Simlipal National Park, Odisha.
Courtallam Falls | They are on the Chittar river in Tamil Nadu.
Duduma Falls | They are on the Machkund river.`),
  ...read('solar', `
Bhadla Solar Park | It is in the desert of Jodhpur district, Rajasthan. | It is one of the largest solar parks of the world: 2,245 MW.
Pavagada Solar Park | It is in Tumakuru district, Karnataka. | The land was taken on lease from farmers.
Rewa Ultra Mega Solar | It is in Madhya Pradesh. | It sends power to the Delhi Metro. | It has 750 MW.
Omkareshwar Floating Solar Park | It floats on a reservoir of the Narmada.
Khavda Renewable Energy Park | It is in Kachchh, Gujarat. | It is planned for 30 GW of sun and wind, the largest of the world.
Modhera Sun Temple solar village | It was declared the first village of India that runs on solar power day and night, in October 2022.
Cochin International Airport solar plant | It was the first airport of the world to run fully on solar power, in 2015.
Kamuthi Solar Power Project | It is in Ramanathapuram district, Tamil Nadu.
Charanka Solar Park | It is in Patan district, Gujarat.`),
  ...read('wind', `
Muppandal Wind Farm | It is in Kanniyakumari district, Tamil Nadu. | The wind comes through the gaps of the Western Ghats.
Jaisalmer Wind Park | It is in Rajasthan.
Kutch wind belt | It is in Gujarat, one of the States with the most wind power.
Gulf of Mannar offshore wind zone | It is off Tamil Nadu. | Wind over the sea is stronger and steadier than over land.
Gulf of Khambhat offshore wind zone | It is off Gujarat.`),
])
