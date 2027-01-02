// Facts for the map lessons where the map files have none. One line a place: name | fact | fact.
// A fact does not name its place, so it can also be its clue.
const read = (layer, text) => text.trim().split('\n').map((l) => l.split('|').map((s) => s.trim())).map(([n, ...f]) => [`${layer}|${n}`, f])
export const FACTS = new Map([
  ...read('glaciers', `
Siachen Glacier | At about 76 km it is the longest glacier of the Karakoram and the second longest outside the polar regions. | It feeds the Nubra river.
Baltoro Glacier | It is in the Karakoram; K2 stands near its upper end. | Its water goes through the Shigar to the Indus.
Biafo Glacier | It meets the Hispar Glacier at a high pass, which makes one long road of ice across the Karakoram.
Hispar Glacier | It meets the Biafo Glacier at a high pass in the Karakoram. | Its water goes to the Hunza river.
Batura Glacier | It is in the upper Hunza valley, in the west of the Karakoram.
Chogo Lungma Glacier | It is in the Karakoram; its water reaches the Indus through the Shigar.
Bilafond Glacier | It lies just west of the Saltoro Ridge.
Teram Shehr Glacier | It is a side glacier that joins the Siachen.
Rimo Glacier | The Shyok river begins from it.
Chong Kumdan Glacier | Its ice has blocked the Shyok river; the lake behind the ice burst in 1929.
Kichik Kumdan Glacier | It comes down to the upper Shyok river, where ice has blocked the river in the past.
Kolahoi Glacier | It feeds the Lidder, a tributary of the Jhelum.
Thajiwas Glacier | It is near Sonamarg, in the valley of the Sind river.
Machoi Glacier | It is near Zoji La; the Sind and the Dras both get water from it.
Parkachik Glacier | It comes down from the Nun Kun peaks to the Suru river.
Pensilungpa Glacier | It is in the upper Suru valley, near Pensi La.
Shafat Glacier | It is on the side of the Nun Kun peaks, above the Suru valley.
Drang-Drung Glacier | It can be seen from Pensi La, on the road between Kargil and Padum in Zanskar. | It feeds the Stod (Doda) river.
Miyar Glacier | Its stream joins the Chandrabhaga (Chenab) in Lahaul.
Beas Kund Glacier | It is above Manali, where the Beas gets its first water.
Gepang Gath Glacier | It is in Lahaul and has a large, growing lake at its end.
Samudra Tapu Glacier | It is near Chandratal and feeds the Chandra river.
Chhota Shigri Glacier | It feeds the Chandra river and is one of the most studied glaciers of the Indian Himalaya. Its name means "small".
Bara Shigri Glacier | It is the largest glacier of Himachal Pradesh. | It feeds the Chandra river.
Hamtah Glacier | It feeds the Chandra river and lies close to a trekking pass from Kullu to Lahaul.
Parbati Glacier | It feeds a river that joins the Beas near Bhuntar.
Dokriani Glacier | It is in the basin of the Bhagirathi; its stream is the Din Gad.
Chorabari Glacier | The Mandakini begins from it. | The lake beside it burst in the Kedarnath flood of June 2013.
Khatling Glacier | The Bhilangna river begins from it.
Gangotri Glacier | The Bhagirathi comes out of it at Gaumukh. | At about 30 km it is the longest glacier of Uttarakhand.
Chaturangi Glacier | It is a side glacier on the east of the Gangotri. Its name means "four colours".
Raktavarn Glacier | It is a side glacier of the Gangotri. Its name means "red-coloured".
Satopanth Glacier | The Alaknanda begins from it and from its neighbour, Bhagirathi Kharak.
Bhagirathi Kharak Glacier | It lies beside the Satopanth Glacier; the Alaknanda gets its first water from the two.
Tipra Bamak | It is above the valley of Hemkund and the Valley of Flowers.
Pindari Glacier | It feeds a river that joins the Alaknanda at Karnaprayag.
Sunderdhunga Glacier | It is in Bageshwar district, next to the valley of the Pindar.
Kafni Glacier | Its stream joins the Pindar; it is a neighbour of the Pindari Glacier.
Milam Glacier | It is the largest glacier of Kumaon. | The Goriganga begins from it.
Namik Glacier | The eastern Ramganga begins from it.
Ralam Glacier | It is in the basin of the Goriganga, north of Munsiari.
Panchachuli Glacier | It is below a group of five peaks, above the Darma valley.
Zemu Glacier | It is the largest glacier of the eastern Himalaya. | It lies at the foot of Kanchenjunga and feeds the Teesta.
South Lhonak Glacier | The lake at its end burst in October 2023, and the flood destroyed the Chungthang dam on the Teesta.
Teesta Khangse Glacier | It is in the far north of Sikkim, where the main river of the State begins.
Rathong Glacier | Its stream flows to the Rangit in west Sikkim.
Talung Glacier | It is on the south-east side of Kanchenjunga.`),
  ...read('plains', `
Indo-Gangetic Plain | It was built by the silt of the Indus, the Ganga, the Brahmaputra and their tributaries. | Older alluvium is called bhangar and newer alluvium khadar.
Brahmaputra Valley | It is a flat valley between the Himalaya and the Meghalaya plateau. | Majuli, a very large river island, is in it.
Marwar Plain | It lies west of the Aravallis; the Luni flows through it.
Rann of Kachchh | It is a great salt marsh that is flooded in the monsoon and dry for the rest of the year. | The wild ass lives here.`),
  ...read('deserts', `
Thar Desert | It is west of the Aravallis and is called Marusthali. | It gets less than 25 cm of rain a year in most parts; moving dunes called barchans are common.
Rann of Kachchh | It is a great salt marsh that is flooded in the monsoon and dry for the rest of the year. | The wild ass lives here.`),
  ...read('coasts', `
Konkan Coast | It runs from north of Mumbai to Goa: a narrow plain below the Western Ghats.
Kanara Coast | It is the coast of Karnataka. | New Mangalore port is on it.
Malabar Coast | It is known for its backwaters, called kayals. | The south-west monsoon reaches the mainland here first.
Coromandel Coast | It gets much of its rain in October to December, from the north-east monsoon. | Chennai is on it.
Northern Circars | It is the northern part of the east coast, with the deltas of the Godavari and the Krishna.`),
  ...read('plateaus', `
Malwa Plateau | It lies north of the Vindhyas and is covered by lava, which gives it black soil. | The Chambal, Betwa and Kali Sindh begin here and flow north.
Aksai Chin | It is a high, cold and almost empty plateau in the north-east of Ladakh, with salt lakes. | China holds it; India claims it as a part of Ladakh.
Baghelkhand Plateau | It lies east of the Maikal range. | It divides the water of the Son from that of the Mahanadi.
Meghalaya (Shillong) Plateau | It is a part of the old peninsular block, cut off by the Malda gap. | The Garo, Khasi and Jaintia hills make it up.
Bundelkhand Upland | It is an old, eroded land of granite and gneiss south of the Yamuna. | The Betwa and the Ken cross it.
Karnataka Plateau | Its western hilly part is the Malnad and its eastern, more level part the Maidan.
Deccan Plateau | It is a triangle south of the Satpuras, higher in the west, so most of its rivers flow east. | Its north-west is made of lava.
Telangana Plateau | It is made of very old gneiss; the Godavari crosses its north and the Krishna borders its south.
Dandakaranya | It is a forested upland around Bastar; the Indravati flows through it.
Chota Nagpur Plateau | It is the richest part of India in minerals, with coal, iron ore and mica. | The Damodar flows through a rift valley in it.`),
  ...read('lakes', `
Wular Lake | The Jhelum flows through it. | It is one of the largest freshwater lakes of India and was formed by movements of the crust.
Pong Reservoir | It is on the Beas and is also called Maharana Pratap Sagar.
Harike Wetland | It is where the Beas meets the Sutlej. | The Indira Gandhi Canal begins here.
Didwana Lake | It is a salt lake in Nagaur region, known for sodium sulphate.
Dal Lake | It is in Srinagar and is known for houseboats and floating gardens.
Sambhar Lake | It is the largest inland salt lake of India. | Flamingos come to it in winter.
Gobind Sagar | It is the reservoir of the Bhakra Dam on the Sutlej.
Sukhna Lake | It was made in 1958 at the foot of the Shiwaliks, by damming a seasonal stream.
Renuka Lake | It is in Sirmaur district and is the largest natural lake of Himachal Pradesh.
Tso Kar | It is a salt lake in the Changthang; black-necked cranes breed near it.
Tso Moriri | It is a high lake in the Changthang, south of the Indus. | Bar-headed geese breed here.
Chandratal | It is a crescent-shaped lake near Kunzum La, in Lahaul and Spiti.
Pangong Tso | It is long and narrow, and the Line of Actual Control crosses it. | Its water is salty.
Nainital | It is a natural lake in the hills of Kumaon, with a town of the same name around it.
Gurudongmar Lake | It is one of the highest lakes of India, at more than 5,000 m, in north Sikkim.
Tsomgo Lake | It is on the road from Gangtok to Nathu La.
Bhimtal | It is a lake in Kumaon with a small island in the middle.
Pushkar Lake | It is near Ajmer. | A well-known camel fair is held beside it.
Nakki Lake | It is at Mount Abu, in the Aravallis.
Nal Sarovar | It is a shallow lake south-west of Ahmedabad and a bird sanctuary.
Lonar Lake | It is in a crater made by a meteorite in the basalt of the Deccan. | Its water is salty and alkaline.
Vembanad Lake | It is the longest lake of India. | Kuttanad, where rice is grown below the level of the sea, is beside it.
Pichola Lake | It is an artificial lake in Udaipur, with the Lake Palace in it.
Upper Lake (Bhojtal) | It is an old man-made lake in Bhopal, credited to Raja Bhoja.
Chilika Lake | It is the largest brackish water lagoon of India. | Irrawaddy dolphins live in it.
Rudrasagar Lake | The water palace Neermahal stands in it.
Loktak Lake | It has floating mats of plants called phumdis. | Keibul Lamjao National Park, the home of the sangai, is on it.
Deepor Beel | It is an old channel of the Brahmaputra on the edge of Guwahati.
Umiam Lake | It is a reservoir north of Shillong, also called Barapani.
Ashtamudi Lake | It is at Kollam, and its name means "eight-crowned", for its many arms.
Hussain Sagar | It lies between Hyderabad and Secunderabad and has a statue of the Buddha in it.
Pulicat Lake | It is the second largest brackish lagoon of India. | Sriharikota island separates it from the Bay of Bengal.
Kolleru Lake | It is a large freshwater lake between the deltas of the Krishna and the Godavari.
Sasthamkotta Lake | It is the largest freshwater lake of Kerala.`),
  ...read('dams', `
Baglihar Dam | Pakistan objected to its design; a neutral expert under the Indus Waters Treaty decided the case in 2007.
Salal Dam | It is in Reasi district, on the same river as Baglihar but lower down.
Ranjit Sagar Dam (Thein) | It is on the border of Punjab and Jammu & Kashmir.
Kishanganga Dam (Gurez) | It sends water through a tunnel to a power house near the Wular lake.
Pong Dam | Its reservoir is called Maharana Pratap Sagar.
Pandoh Dam | It sends water of the Beas through tunnels to the Sutlej.
Bhakra Dam | It is one of the highest gravity dams of India, about 226 m high. | Its reservoir is Gobind Sagar.
Nangal Dam | It is a short way below the Bhakra Dam, and canals start from it.
Tehri Dam | It is the highest dam of India, about 260 m. | The Bhagirathi and the Bhilangna meet in its reservoir.
Rihand Dam | Its reservoir, Govind Ballabh Pant Sagar, is one of the largest man-made lakes of India.
Gandhi Sagar Dam | It is the first and the highest up of the dams on the Chambal.
Rana Pratap Sagar Dam | It is at Rawatbhata, where there is also a nuclear power station.
Kota Barrage | It is the last of the four Chambal works and sends water into canals.
Maithon Dam | It is on the Barakar and is a part of the Damodar Valley project.
Panchet Dam | It is on the Damodar itself, close to where the Barakar joins it.
Tilaiya Dam | It was the first dam of the Damodar Valley project (1953).
Konar Dam | It is a part of the Damodar Valley project, on a tributary in Hazaribagh region.
Farakka Barrage | It sends Ganga water into the Bhagirathi–Hooghly to help Kolkata port. | India and Bangladesh share the water under a treaty of 1996.
Sardar Sarovar Dam | It is the last large dam on the Narmada, near Kevadia. | The Statue of Unity stands near it.
Indira Sagar Dam | It makes one of the largest reservoirs of India, in Khandwa district.
Omkareshwar Dam | It is on the Narmada, below Indira Sagar. | A large floating solar plant is on its reservoir.
Bargi Dam | It was one of the first large dams on the Narmada, near Jabalpur.
Ukai Dam | It is the largest reservoir of Gujarat after Sardar Sarovar, on the Tapi.
Jayakwadi Dam | It is at Paithan; its reservoir is called Nath Sagar.
Hirakud Dam | It is one of the longest dams in the world, near Sambalpur.
Koyna Dam | It is in Satara district. An earthquake struck the area in 1967.
Linganamakki Dam | It is above Jog Falls and feeds its power houses.
Almatti Dam | It is on the Krishna; its height was argued over by the States below it.
Tungabhadra Dam | It is near Hosapete, not far from Hampi.
Srisailam Dam | It is in a deep gorge in the Nallamala hills.
Nagarjuna Sagar Dam | It is a very large stone masonry dam on the Krishna, named after a Buddhist teacher.
Polavaram Dam | It is a national project on the Godavari, which also links that river to the Krishna.
Mettur Dam | Its reservoir, Stanley Reservoir, waters the delta of the Kaveri.
Krishna Raja Sagara | It is near Mysuru, and Brindavan Gardens are below it.
Idukki Dam | It is an arch dam between two hills on the Periyar.
Mullaperiyar Dam | It stands in Kerala but is run by Tamil Nadu, which gets its water through a tunnel.
Kallanai (Grand Anicut) | It was built by the Chola king Karikala and is still in use.
Medigadda Barrage (Kaleshwaram) | It is a part of a very large lift irrigation project; some of its piers sank in 2023.
Subansiri Lower Dam | It is on the border of Assam and Arunachal Pradesh, on a tributary of the Brahmaputra.`),
])
