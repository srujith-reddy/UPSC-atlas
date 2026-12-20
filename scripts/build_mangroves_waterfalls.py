"""Build the Mangroves, Waterfalls and Gorges point layers (India Atlas).

Positions: Wikidata coordinates (P625) of each site's article, or the matching Ramsar site / national park /
OSM protected-area point already in our data (noted per entry). Every point is checked to lie in its state.
Mangrove cover figures: India State of Forest Report 2021 (Forest Survey of India).

Usage: python scripts/build_mangroves_waterfalls.py
Writes public/data/india/mangroves.geojson, waterfalls.geojson and gorges.geojson.
"""
import json, os, re
from shapely.geometry import shape, Point

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDIA = os.path.join(ROOT, "public", "data", "india")

MANGROVES = [
    dict(name="Sundarbans", state="West Bengal", pt=(88.8697, 21.7422), at="Sundarbans National Park",
         kind="Delta mangrove forest", river="Ganga–Brahmaputra delta (Hooghly to the Raimangal)",
         desc="The largest mangrove forest in the world, in the delta of the Ganga, Brahmaputra and Meghna, shared with "
              "Bangladesh (which has the larger share). West Bengal holds about 42% of India's mangrove cover, almost all of it "
              "here. Named after the sundari tree (Heritiera fomes), it is the only mangrove forest with tigers, which swim "
              "between islands. Sundarbans National Park is a UNESCO World Heritage Site (1987), the biosphere reserve is in "
              "UNESCO's network (2001) and the Sundarban Wetland (2019) is India's largest Ramsar site."),
    dict(name="Bhitarkanika", state="Odisha", pt=(86.8622, 20.7196), at="Bhitarkanika National Park",
         kind="Delta mangrove forest", river="Brahmani–Baitarani delta",
         desc="India's second-largest mangrove ecosystem, in the delta of the Brahmani and Baitarani rivers in Kendrapara "
              "district. It has the largest population of saltwater (estuarine) crocodiles in India, and the Gahirmatha beach "
              "next to it is one of the world's biggest mass-nesting sites (arribada) of olive ridley turtles. Ramsar site since 2002."),
    dict(name="Coringa (Godavari mangroves)", state="Andhra Pradesh", pt=(82.3003, 16.8107), at="Coringa Wildlife Sanctuary (OSM)",
         kind="Estuarine mangrove forest", river="Godavari estuary",
         desc="Mangroves of the Godavari estuary near Kakinada, protected as Coringa Wildlife Sanctuary. Kakinada Bay, sheltered "
              "by the Hope Island sand spit, makes it one of the larger mangrove stretches on the east coast; it is a "
              "habitat of the fishing cat and many migratory birds. Andhra Pradesh has the most mangrove cover on the east coast "
              "after West Bengal (about 405 km²)."),
    dict(name="Krishna mangroves", state="Andhra Pradesh", pt=(80.9708, 15.8067), at="Krishna Wildlife Sanctuary (OSM)",
         kind="Estuarine mangrove forest", river="Krishna estuary",
         desc="Mangroves where the Krishna meets the Bay of Bengal, protected as Krishna Wildlife Sanctuary in Krishna and Guntur "
              "districts. Like Coringa, it is a stronghold of the fishing cat and of smooth-coated otters and estuarine birds."),
    dict(name="Pichavaram", state="Tamil Nadu", pt=(79.795, 11.4397), at="Pichavaram Mangrove (Ramsar point)",
         kind="Estuarine mangrove forest", river="Between the Vellar and Kollidam (Coleroon) estuaries",
         desc="A maze of channels and small islands between the Vellar and Kollidam (Coleroon) estuaries near Chidambaram. "
              "During the 2004 tsunami the mangroves reduced damage to the villages behind them, a widely cited example of "
              "mangroves as a natural sea wall. Ramsar site since 2022."),
    dict(name="Muthupet", state="Tamil Nadu", pt=(79.53, 10.33), at="Muthupet lagoon (approximate point)",
         kind="Lagoon mangrove forest", river="Southern end of the Cauvery delta, on the Palk Strait",
         desc="Tamil Nadu's largest mangrove forest, at the southern edge of the Cauvery delta where its distributaries reach the "
              "Palk Strait, next to Point Calimere. It is dominated by grey mangrove (Avicennia marina) and was badly damaged by "
              "Cyclone Gaja in 2018."),
    dict(name="Gulf of Kutch", state="Gujarat", pt=(69.9429, 22.5554), at="Marine National Park (Gulf of Kutch)",
         kind="Coastal and island mangroves", river="Gulf of Kutch",
         desc="Mangroves fringing the islands and creeks of the Gulf of Kutch, inside the Marine National Park and Sanctuary near "
              "Jamnagar, India's first marine national park (1982), which also protects coral reefs. Gujarat has India's "
              "second-largest mangrove cover (about 1,175 km²), most of it along the Kachchh coast; the hardy grey mangrove "
              "copes with the very salty water here."),
    dict(name="Kori Creek (Kachchh)", state="Gujarat", pt=(68.3667, 23.5833), at="Kori Creek (Wikidata)",
         kind="Creek mangroves", river="Kori Creek, an old mouth of the Indus",
         desc="Mangroves along Kori Creek and the other tidal creeks of western Kachchh, once a mouth of the Indus, near Sir Creek "
              "and the border with Pakistan. Kachchh district holds most of Gujarat's mangroves."),
    dict(name="Thane Creek", state="Maharashtra", pt=(72.9645, 19.1199), at="Thane Creek (Ramsar point)",
         kind="Urban creek mangroves", river="Thane Creek (Ulhas estuary)",
         desc="Mangroves lining Thane Creek between Mumbai and Navi Mumbai, protected as the Thane Creek Flamingo Sanctuary "
              "(2015) and a Ramsar site since 2022; tens of thousands of flamingos feed here in winter. Maharashtra has about "
              "324 km² of mangroves, and the Bombay High Court has ordered the state's mangroves to be protected as forests."),
    dict(name="Chorao Island (Mandovi)", state="Goa", pt=(73.8543, 15.5162), at="Salim Ali Bird Sanctuary (OSM)",
         kind="Estuarine mangroves", river="Mandovi estuary",
         desc="Mangroves of the Mandovi estuary on Chorao island near Panaji, protected as Dr Salim Ali Bird Sanctuary, Goa's "
              "only bird sanctuary. Goa's mangroves line the Mandovi, Zuari and Chapora estuaries."),
    dict(name="Kadalundi", state="Kerala", pt=(75.834, 11.1304), at="Kadalundi-Vallikkunnu Community Reserve (OSM)",
         kind="Estuarine mangroves", river="Kadalundi river estuary",
         desc="Mangroves at the mouth of the Kadalundi river, protected as the Kadalundi-Vallikkunnu Community Reserve, Kerala's "
              "first community reserve (2007). Kerala has only a small mangrove cover today, though its backwaters were once "
              "lined with mangroves."),
    dict(name="Andaman mangroves (Baratang)", state="Andaman & Nicobar", pt=(92.7375, 12.2723), at="Mangrove Island WLS, Baratang (OSM)",
         kind="Island creek mangroves", river="Creeks of North and Middle Andaman",
         desc="Dense mangrove creeks of North and Middle Andaman; the boat route to Baratang's limestone caves runs through a "
              "mangrove tunnel. The islands hold about 12% of India's mangrove cover (about 616 km²); the 2004 tsunami destroyed "
              "large areas of Nicobar's mangroves and raised or sank coastlines."),
]

WATERFALLS = [
    dict(name="Kunchikal Falls", state="Karnataka", pt=(75.0181, 13.6947), river="Varahi", height_m=455,
         desc="Often listed as India's highest waterfall (about 455 m in a series of cascades), on the Varahi river in the "
              "Western Ghats of Shivamogga district. Its flow is now much reduced by the Varahi hydro-electric project."),
    dict(name="Jog Falls", state="Karnataka", pt=(74.8128, 14.23), river="Sharavati", height_m=253,
         desc="A 253 m plunge of the Sharavati in four streams named Raja, Rani, Roarer and Rocket, on the Shivamogga–Uttara "
              "Kannada border. The Linganamakki dam upstream holds back water for power, so it is at its fullest in the monsoon."),
    dict(name="Dudhsagar Falls", state="Goa", pt=(74.3142, 15.3128), river="Mandovi (Mhadei)", height_m=310,
         desc="A four-tiered 310 m fall on the Mandovi (Mhadei) on the Goa–Karnataka border, inside Bhagwan Mahavir Wildlife "
              "Sanctuary. 'Dudhsagar' means 'sea of milk'; the Londa–Vasco railway passes right in front of it."),
    dict(name="Nohkalikai Falls", state="Meghalaya", pt=(91.6867, 25.2755), height_m=340,
         desc="India's tallest plunge waterfall (about 340 m), falling off the Sohra (Cherrapunji) plateau, one of the wettest "
              "places on Earth; it is fed by rain and shrinks in the dry season."),
    dict(name="Athirappilly Falls", state="Kerala", pt=(76.5686, 10.2847), river="Chalakudy",
         desc="Kerala's largest waterfall, on the Chalakudy river at the edge of the Sholayar forests, often called the "
              "'Niagara of India'. A proposed hydro-electric dam upstream has long been opposed because it would dry the falls "
              "and flood rare riverine forest."),
    dict(name="Chitrakote Falls", state="Chhattisgarh", pt=(81.7, 19.2065), river="Indravati",
         desc="India's widest waterfall, a horseshoe on the Indravati river near Jagdalpur in Bastar, called the 'Niagara of "
              "India'. It is widest in the monsoon."),
    dict(name="Hundru Falls", state="Jharkhand", pt=(85.65, 23.45), river="Subarnarekha", height_m=98,
         desc="A 98 m fall of the Subarnarekha as it drops off the Ranchi plateau, a classic example of the plateau's scarp "
              "waterfalls."),
    dict(name="Dassam Falls", state="Jharkhand", pt=(85.4664, 23.1434), river="Kanchi (tributary of the Subarnarekha)",
         desc="Falls of the Kanchi river, a tributary of the Subarnarekha, on the edge of the Ranchi plateau."),
    dict(name="Lodh Falls (Budha Ghagh)", state="Jharkhand", pt=(84.0194, 23.4806), river="Burha (tributary of the North Koel)", height_m=143,
         desc="Jharkhand's highest waterfall (about 143 m), on the Burha river in Latehar district near Betla and the "
              "Palamau Tiger Reserve."),
    dict(name="Duduma Falls", state="Odisha", pt=(82.4536, 18.5185), river="Machkund",
         desc="A high fall of the Machkund river on the Odisha–Andhra Pradesh border in Koraput district. Its water drives the "
              "Machkund hydro-electric project, shared by the two states."),
    dict(name="Barehipani Falls", state="Odisha", pt=(86.3803, 21.9336), river="Budhabalanga", height_m=399,
         desc="A two-tiered fall of about 399 m on the Budhabalanga river inside Similipal National Park, often listed as "
              "India's second-highest waterfall."),
    dict(name="Khandadhar Falls", state="Odisha", pt=(85.1172, 21.7613), height_m=244,
         desc="Odisha's highest single fall (about 244 m), on a stream in Sundargarh district. The Khandadhar hills around it "
              "hold iron ore, and mining leases here have been contested by local communities."),
    dict(name="Shivanasamudra Falls", state="Karnataka", pt=(77.168, 12.294), river="Kaveri", height_m=98,
         desc="The Kaveri splits around Shivanasamudra island into two falls, Gaganachukki and Bharachukki. Asia's first "
              "hydro-electric power station was built here in 1902 and supplied the Kolar gold fields."),
    dict(name="Hogenakkal Falls", state="Tamil Nadu", pt=(77.774, 12.1192), river="Kaveri",
         desc="Where the Kaveri enters Tamil Nadu, on the Karnataka border in Dharmapuri district, known for coracle rides; "
              "the rocks here are carbonatites, among the oldest in South Asia. Its drinking-water project has been part of the "
              "Kaveri dispute."),
    dict(name="Courtallam Falls", state="Tamil Nadu", pt=(77.2778, 8.9342), river="Chittar",
         desc="A group of falls on the Chittar river in Tenkasi district, called the 'Spa of South India'. They flow best from "
              "June to September, when south-west monsoon drizzle reaches through the Shencottah gap."),
    dict(name="Talakona Falls", state="Andhra Pradesh", pt=(79.2156, 13.8117),
         desc="The highest waterfall in Andhra Pradesh, in the Seshachalam hills of Sri Venkateswara National Park, a forest "
              "known for red sanders."),
    dict(name="Bogatha Falls", state="Telangana", pt=(80.5, 18.4761),
         desc="A broad fall in the forests of Mulugu district near the Godavari, often called the 'Niagara of Telangana'; at "
              "its best after the monsoon."),
    dict(name="Dhuandhar Falls", state="Madhya Pradesh", pt=(79.813, 23.125), river="Narmada",
         desc="The Narmada plunges here at Bhedaghat near Jabalpur, throwing up spray like smoke ('dhuandhar'), before entering "
              "the gorge of the Marble Rocks."),
    dict(name="Bahuti Falls", state="Madhya Pradesh", pt=(81.8289, 24.7609),
         desc="One of the highest waterfalls in Madhya Pradesh, where a stream drops off the edge of the Rewa plateau "
              "in the Mauganj–Rewa area."),
    dict(name="Rajat Prapat", state="Madhya Pradesh", pt=(78.445, 22.452),
         desc="A fall of about 107 m at Pachmarhi in the Satpura range, inside the Pachmarhi Biosphere Reserve; 'rajat' (silver) "
              "describes how it shines in sunlight."),
    dict(name="Gokak Falls", state="Karnataka", pt=(74.7765, 16.1917), river="Ghataprabha",
         desc="A horseshoe-shaped fall of the Ghataprabha (a Krishna tributary) in Belagavi district."),
    dict(name="Unchalli Falls", state="Karnataka", pt=(74.7475, 14.4094), river="Aghanashini", height_m=116,
         desc="A 116 m fall of the Aghanashini in Uttara Kannada, also called Lushington Falls after the British officer who "
              "described it in 1845. The Aghanashini is one of the few undammed rivers of the Western Ghats."),
    dict(name="Thoseghar Falls", state="Maharashtra", pt=(73.8458, 17.5966),
         desc="A series of falls in Satara district near the Kaas plateau (part of the Western Ghats World Heritage Site), "
              "at their fullest in the monsoon."),
    dict(name="Nuranang Falls", state="Arunachal Pradesh", pt=(91.9842, 27.5894), river="Nuranang",
         desc="Also called Jang or Bong Bong falls, about 100 m high, on the road to Tawang; a small hydro-electric plant uses its water."),
    dict(name="Vantawng Falls", state="Mizoram", pt=(92.7625, 23.2569), river="Vanva",
         desc="Mizoram's highest waterfall, a two-tier fall of the Vanva river in Serchhip district, set in bamboo forest."),
    dict(name="Vasudhara Falls", state="Uttarakhand", pt=(79.4526, 30.7886),
         desc="A high fall near Mana village above Badrinath, close to the China border, reached by a trek; its stream feeds "
              "the Alaknanda."),
]


# Gorges: deep, narrow valleys cut by a river. Points sit on the river at the gorge.
GORGES = [
    dict(name="Gandikota Gorge", state="Andhra Pradesh", pt=(78.2869, 14.8159), river="Penna (Pennar)",
         desc="Called the 'Grand Canyon of India': the Penna cuts a narrow red-sandstone gorge through the Erramala hills in "
              "Kadapa district, guarded by the medieval Gandikota fort on its rim."),
    dict(name="Marble Rocks, Bhedaghat", state="Madhya Pradesh", pt=(79.8017, 23.1306), river="Narmada",
         desc="The Narmada flows through a gorge of white marble cliffs about 3 km long near Jabalpur, just below the Dhuandhar "
              "falls. The Narmada runs west in a rift valley between the Vindhya and Satpura ranges."),
    dict(name="Raneh Falls canyon", state="Madhya Pradesh", pt=(80.044, 24.884), river="Ken",
         desc="A canyon about 5 km long cut in crystalline granite of many colours by the Ken river, near Khajuraho in Chhatarpur "
              "district. The Ken–Betwa river-linking project draws on the Ken upstream."),
    dict(name="Satkosia Gorge", state="Odisha", pt=(84.8199, 20.5622), river="Mahanadi",
         desc="The Mahanadi cuts through the Eastern Ghats in a gorge about 22 km long; 'Satkosia' refers to its length (seven "
              "kos). It lies in Satkosia Tiger Reserve, home to gharial and mugger crocodiles."),
    dict(name="Papikonda (Papi Hills) Gorge", state="Andhra Pradesh", pt=(81.48, 17.46), river="Godavari",
         desc="The Godavari narrows sharply as it cuts through the Papi Hills of the Eastern Ghats before reaching its delta, "
              "inside Papikonda National Park. The Polavaram dam is built just downstream."),
    dict(name="Mekedatu", state="Karnataka", pt=(77.448, 12.2685), river="Kaveri (Cauvery)",
         desc="'Goat's leap': the Kaveri squeezes through a deep, narrow rock gorge near the Karnataka–Tamil Nadu border. "
              "Karnataka's proposed Mekedatu reservoir here is disputed by Tamil Nadu."),
    dict(name="Bhakra Gorge", state="Himachal Pradesh", pt=(76.4337, 31.4107), river="Sutlej",
         desc="Where the Sutlej leaves the Shivalik hills, its narrow gorge was dammed to build the Bhakra dam, one of India's "
              "highest gravity dams; its reservoir is the Gobind Sagar."),
    dict(name="Chenab Gorge (Reasi)", state="Jammu & Kashmir", pt=(74.8828, 33.1508), river="Chenab",
         desc="The Chenab runs through a deep gorge in Reasi district, spanned by the Chenab rail bridge, the world's highest "
              "railway arch bridge (about 359 m above the river), on the Udhampur–Srinagar–Baramulla line."),
    dict(name="Zanskar Gorge", state="Ladakh", pt=(77.2, 34.05), river="Zanskar",
         desc="The Zanskar cuts a deep gorge through the Zanskar range on its way to join the Indus at Nimmu. In winter the "
              "frozen river becomes the Chadar trek route."),
    dict(name="Teesta Gorge", state="West Bengal", pt=(88.46, 26.98), river="Teesta",
         desc="Between Sikkim and the plains at Sevoke, the Teesta flows in a steep, narrow valley through the Darjeeling–Kalimpong "
              "hills; several hydro projects use the drop. The Teesta's waters are a long-running India–Bangladesh issue."),
    dict(name="Siang (Dihang) Gorge", state="Arunachal Pradesh", pt=(95.03, 28.63), river="Siang (Brahmaputra)",
         desc="After its great bend around Namcha Barwa in Tibet (the Yarlung Tsangpo Grand Canyon), the Brahmaputra enters "
              "India as the Siang (Dihang) and runs through deep gorges in the Himalaya before reaching the plains at Pasighat."),
]


def load(path):
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


def slug(s):
    return re.sub(r"[^a-z]", "", s.lower())


def main():
    states = {f["properties"]["name"]: shape(f["geometry"]).buffer(0.01) for f in load(os.path.join(INDIA, "states.geojson"))["features"]}
    for fn, items, prefix, typ in (("mangroves.geojson", MANGROVES, "mg-", "Mangrove forest"),
                                   ("waterfalls.geojson", WATERFALLS, "wf-", "Waterfall"),
                                   ("gorges.geojson", GORGES, "gg-", "Gorge")):
        feats = []
        for it in items:
            if it["state"] not in states:
                raise SystemExit(f"unknown state {it['state']}")
            # coastal sites sit on islands and creeks the simplified state outline can miss: allow ~5 km
            if states[it["state"]].distance(Point(it["pt"])) > {"mg-": 0.05, "gg-": 0.02}.get(prefix, 0):
                raise SystemExit(f"{it['name']}: point not in {it['state']}")
            p = {"id": prefix + slug(it["name"]), "name": it["name"], "state": it["state"], "st": f"|{it['state']}|", "desc": it["desc"]}
            if it.get("kind"):
                p["kind"] = it["kind"]
            if it.get("river"):
                p["river"] = it["river"]
            if it.get("height_m"):
                p["height_m"] = it["height_m"]
            feats.append({"type": "Feature", "properties": p, "geometry": {"type": "Point", "coordinates": list(it["pt"])}})
        with open(os.path.join(INDIA, fn), "w", encoding="utf-8") as fh:
            json.dump({"type": "FeatureCollection", "features": feats}, fh, ensure_ascii=False, separators=(",", ":"))
        print(fn, len(feats))


if __name__ == "__main__":
    main()
