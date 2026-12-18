"""Build the Elephant Reserves layer: one marker per reserve, plus the outlines of the national parks,
sanctuaries and tiger reserves inside it (shown when a reserve is tapped).

Why no reserve boundary: elephant reserves are management units (parks + reserve forests), and their
boundaries are published only as map images, not as open data. We show what we can show accurately.

Source of the facts: Wildlife Institute of India & Project Elephant Division, MoEF&CC (2023),
"Elephant Reserves of India: An Atlas" (version 2), with the atlas's clear copy errors corrected
(noted beside each entry).

Usage: python scripts/build_elephant_reserves.py
Reads public/data/india/{np,tr,states}.geojson and data/raw/pbf_protected.geojson (OSM).
Writes public/data/india/er_pts.geojson and public/data/india/er_core.geojson.
"""
import json, os
from shapely.geometry import shape, mapping, Point
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDIA = os.path.join(ROOT, "public", "data", "india")
RAW = os.path.join(ROOT, "data", "raw")
SOURCE = "Elephant Reserves of India: An Atlas (WII & Project Elephant, MoEF&CC, 2023)"

# core: (file, exact feature name) — np = national parks, tr = tiger reserves (our map), osm = OSM sanctuaries
# pt: (lon, lat) only where no protected area lies inside the reserve
ERS = [
    dict(name="Rayala", state="Andhra Pradesh", km2=766, year=2003, notified="9 February 2003",
         districts="Chittoor", pas="Koundinya Wildlife Sanctuary", adjacent="None",
         core=[("osm", "Koundinya WLS")],
         desc="Andhra Pradesh's only elephant reserve, in the Eastern Ghats of Chittoor district where the state meets "
              "Tamil Nadu and Karnataka. It is built around Koundinya Wildlife Sanctuary, one of the few sanctuaries set up "
              "specifically for elephants, which move in from the Hosur–Krishnagiri forests. The habitat is dry: thorn forest, "
              "dry deciduous scrub and plantations."),
    dict(name="Kameng", state="Arunachal Pradesh", km2=1892, year=2002, districts="West Kameng, East Kameng",
         pas="Pakke (Pakhui) Wildlife Sanctuary & Tiger Reserve, Eaglenest Wildlife Sanctuary, Sessa Orchid Sanctuary",
         adjacent="Sonitpur (Assam)",
         core=[("tr", "Pakke Tiger Reserve"), ("osm", "Eagle Nest WLS"), ("osm", "Sessa Orchid WLS")],
         desc="In the Kameng foothills north of the Brahmaputra, continuous with the Sonitpur reserve across the Assam border, "
              "so herds move between the plains and the hills. Pakke Tiger Reserve is known for its hornbill nest-adoption "
              "programme run with the local Nyishi community; Eaglenest is where the Bugun liocichla, a bird new to science, "
              "was described in 2006."),
    dict(name="South Arunachal", state="Arunachal Pradesh", km2=1957.5, year=2008, districts="Tirap, Changlang, Lohit",
         pas="Namdapha National Park & Tiger Reserve, Kamlang Wildlife Sanctuary & Tiger Reserve",
         adjacent="Dihing-Patkai (Assam)",
         core=[("tr", "Namdapha Tiger Reserve"), ("tr", "Kamlang Tiger Reserve")],
         note="The atlas also lists Sessa Orchid Sanctuary here; Sessa is in West Kameng (Kameng reserve), so it is left out.",
         desc="India's north-eastern corner, in the Patkai hills along the Myanmar border, linked to the Dihing-Patkai reserve in Assam. "
              "Namdapha is often called the only park with four big cats (tiger, leopard, clouded leopard and snow leopard); "
              "Kamlang became a tiger reserve in 2016."),
    dict(name="Chirang-Ripu", state="Assam", km2=2600, year=2003,
         districts="Kokrajhar, Chirang, Baksa and neighbouring districts (Bodoland, along the Bhutan border)",
         pas="Manas National Park & Tiger Reserve, Raimona National Park", adjacent="Eastern Dooars (West Bengal); Bhutan's Royal Manas",
         core=[("tr", "Manas Tiger Reserve"), ("np", "Raimona National Park")],
         desc="A transboundary landscape along the Bhutan border: it joins the Eastern Dooars reserve in West Bengal to the west "
              "and Royal Manas National Park in Bhutan to the north. Manas is a UNESCO World Heritage Site and a biosphere reserve; "
              "Raimona National Park (2021) was carved out of the Ripu reserve forest. The area is named after the Chirang and "
              "Ripu reserve forests."),
    dict(name="Sonitpur", state="Assam", km2=1420, year=2003, districts="Sonitpur, Biswanath, Darrang",
         pas="Nameri National Park & Tiger Reserve, Sonai Rupai Wildlife Sanctuary", adjacent="Kameng (Arunachal Pradesh)",
         core=[("tr", "Nameri Tiger Reserve"), ("osm", "Sonai Rupai Wildlife Sanctuary (WLS)")],
         desc="On the north bank of the Brahmaputra below the Arunachal foothills, continuous with the Kameng reserve. "
              "Heavy forest loss in Sonitpur from the 1990s pushed elephants into villages and tea gardens, making it one of "
              "Assam's worst hotspots of human–elephant conflict. Nameri lies on the Jia Bhoroli river and shelters the "
              "endangered white-winged wood duck."),
    dict(name="Dhansiri-Lungding", state="Assam", km2=2740, year=2003, districts="Karbi Anglong, Nagaon, Dima Hasao",
         pas="Marat Longri Wildlife Sanctuary", adjacent="Intanki (Nagaland), Kaziranga-Karbi Anglong",
         core=[("osm", "Marat Longri WLS")],
         desc="South of the Brahmaputra in the Karbi and Dima Hasao hills, named after the Dhansiri river and the Lungding "
              "reserve forest. It links the Kaziranga–Karbi Anglong reserve with Intanki in Nagaland, forming one hill "
              "landscape for elephants."),
    dict(name="Dihing-Patkai", state="Assam", km2=937, year=2003, districts="Dibrugarh, Tinsukia, Sivasagar",
         pas="Dihing Patkai National Park (upgraded from a sanctuary in 2021)", adjacent="South Arunachal (Arunachal Pradesh), Singphan (Nagaland)",
         core=[("np", "Dihing Patkai National Park")],
         desc="Assam's largest stretch of lowland tropical rainforest, often called the 'Amazon of the East', at the foot of "
              "the Patkai hills. Coal mining near Saleki inside the landscape drew national attention in 2020, and the "
              "sanctuary was upgraded to a national park in 2021. It links with Singphan in Nagaland and South Arunachal."),
    dict(name="Kaziranga-Karbi Anglong", state="Assam", km2=3270, year=2003, districts="Golaghat, Nagaon, Karbi Anglong, Biswanath",
         pas="Kaziranga National Park & Tiger Reserve, East Karbi Anglong Wildlife Sanctuary", adjacent="Dhansiri-Lungding",
         core=[("tr", "Kaziranga Tiger Reserve"), ("osm", "East Karbi Anglong WLS")],
         desc="Joins the Brahmaputra floodplain of Kaziranga to the Karbi Anglong hills to its south. During floods, elephants, "
              "rhinos and deer cross the highway (NH-715) through corridors such as Panbari, Haldhibari and Kanchanjuri to "
              "reach high ground. Kaziranga is a UNESCO World Heritage Site and home to most of the world's one-horned rhinos."),
    dict(name="Garo Hills", state="Meghalaya", km2=3500, year=2001, districts="West, East and South Garo Hills",
         pas="Balpakram National Park, Nokrek National Park, Siju Wildlife Sanctuary", adjacent="None",
         core=[("np", "Balpakram National Park"), ("np", "Nokrek National Park"), ("osm", "Siju Wildlife Sanctuary")],
         desc="Meghalaya's only elephant reserve, in the western Garo Hills. Nokrek is the core of the Nokrek Biosphere Reserve "
              "(in UNESCO's network since 2009) and a gene sanctuary for wild citrus (Citrus indica); Siju is known for its "
              "limestone caves; Balpakram is a plateau of canyons. Community-led corridors such as Siju–Rewak link the parks."),
    dict(name="Intanki", state="Nagaland", km2=202, year=2005, districts="Peren",
         pas="Intanki (Ntangki) National Park", adjacent="Dhansiri-Lungding (Assam)",
         core=[("np", "Ntangki National Park")],
         desc="Nagaland's first elephant reserve, the same area as Intanki (Ntangki) National Park in Peren district near "
              "Dimapur. It adjoins the Dhansiri-Lungding reserve in Assam. The park also shelters the hoolock gibbon, India's only ape."),
    dict(name="Singphan", state="Nagaland", km2=23.5, year=2018, districts="Mon",
         pas="Singphan Wildlife Sanctuary", adjacent="Dihing-Patkai (Assam)",
         core=[("osm", "Singphan WLS")],
         note="The atlas's detail page gives 2005; its summary table gives 2018, the year it was notified.",
         desc="India's smallest elephant reserve (about 23.5 km²), notified in 2018 as Nagaland's second. It covers Singphan "
              "Wildlife Sanctuary in Mon district and adjoins the Dihing-Patkai forests of Assam, so herds cross the state border."),
    dict(name="Sarguja-Jashpur", state="Chhattisgarh", km2=1143.34, year=2011, districts="Surguja, Jashpur (and districts carved from them)",
         pas="Tamor Pingla, Semarsot and Badalkhol Wildlife Sanctuaries", adjacent="None",
         core=[("osm", "Tamor Pingla WLS")],
         desc="Northern Chhattisgarh, where elephant herds moving in from Jharkhand and Odisha have settled since the 1990s. "
              "Tamor Pingla is now part of the Guru Ghasidas–Tamor Pingla Tiger Reserve (2024). Semarsot and Badalkhol "
              "sanctuaries also lie inside (their boundaries are not in our data)."),
    dict(name="Lemru", state="Chhattisgarh", km2=1995.48, year=2021, districts="Korba, Surguja, Raigarh",
         pas="None (reserve forests)", adjacent="None", pt=(82.62, 22.62),
         note="Notified year from the atlas's summary table; its detail page repeats 2011 from the previous entry.",
         desc="In the Hasdeo Arand forests of Korba district, one of central India's largest unbroken dense forests and also a "
              "coal-bearing area. How much of Hasdeo Arand the reserve should cover was debated because coal blocks lie "
              "inside; it was notified at about 1,995 km². No national park or sanctuary lies inside, so it has no outline here."),
    dict(name="Singhbhum", state="Jharkhand", km2=13440, year=2001, districts="West Singhbhum, Seraikela-Kharsawan, East Singhbhum",
         pas="Dalma Wildlife Sanctuary", adjacent="Mayurbhanj (Odisha), Mayurjharna (West Bengal)",
         core=[("osm", "Dalma WLS")],
         note="The atlas's summary table prints 1344 km²; its detail page and other official lists give 13,440 km².",
         desc="India's first elephant reserve (2001) and its largest. It includes the Saranda forest, one of Asia's largest sal "
              "forests and also an iron-ore mining belt, and Dalma Wildlife Sanctuary near Jamshedpur. Herds move on from here "
              "into Odisha's Mayurbhanj and West Bengal's Mayurjharna reserves."),
    dict(name="Mayurbhanj", state="Odisha", km2=3213.8, year=2001, districts="Mayurbhanj, Balasore, Bhadrak, Keonjhar",
         pas="Similipal National Park & Tiger Reserve", adjacent="Singhbhum (Jharkhand)",
         core=[("tr", "Similipal Tiger Reserve")],
         desc="Built around Similipal, a hill massif of sal forest and waterfalls in northern Odisha. Similipal is a tiger "
              "reserve, a biosphere reserve in UNESCO's network (2009) and the only wild home of melanistic (black) tigers. "
              "The landscape continues into Jharkhand's Singhbhum reserve."),
    dict(name="Mahanadi", state="Odisha", km2=1038.3, year=2002, districts="Angul, Boudh, Cuttack, Nayagarh",
         pas="Satkosia Gorge and Baisipalli Wildlife Sanctuaries (Satkosia Tiger Reserve)", adjacent="None",
         core=[("tr", "Satkosia Tiger Reserve")],
         desc="Along the Satkosia gorge, where the Mahanadi cuts through the Eastern Ghats. Satkosia is a tiger reserve and a "
              "habitat of the gharial and mugger crocodile; India's first inter-state tiger relocation (2018) was attempted here."),
    dict(name="Sambalpur", state="Odisha", km2=426.9, year=2002, districts="Sambalpur",
         pas="Badrama (Ushakothi) and Khalasuni Wildlife Sanctuaries", adjacent="None",
         core=[("osm", "Badrama WLS"), ("osm", "Khalasuni WLS")],
         desc="Western Odisha's dry deciduous forests near the Hirakud reservoir, built around Badrama (Ushakothi) and "
              "Khalasuni sanctuaries."),
    dict(name="Mayurjharna", state="West Bengal", km2=414, year=2002, districts="Jhargram (Paschim Medinipur), Bankura, Purulia",
         pas="None (reserve forests)", adjacent="Singhbhum (Jharkhand)", pt=(86.74, 22.62),
         desc="South-western Bengal's dry sal forests on the edge of the Chota Nagpur plateau. Herds from Jharkhand's Dalma hills "
              "visit seasonally, and crop raiding in the paddy fields of Jhargram and Bankura makes conflict common. No national "
              "park or sanctuary lies inside, so it has no outline here."),
    dict(name="Eastern Dooars", state="West Bengal", km2=977.51, year=2002, districts="Alipurduar, Jalpaiguri",
         pas="Buxa National Park & Tiger Reserve, Jaldapara National Park", adjacent="Chirang-Ripu (Assam); Bhutan",
         core=[("tr", "Buxa Tiger Reserve"), ("np", "Jaldapara National Park")],
         desc="The Dooars ('doors' to Bhutan) at the foot of the Himalaya, linking Assam's Chirang-Ripu reserve with Bhutan's "
              "Phibsoo forests. Tea gardens, highways and the railway line through the Dooars cut across elephant paths; trains "
              "on this line have killed many elephants. Jaldapara is also a stronghold of the one-horned rhino."),
    dict(name="Shivalik", state="Uttarakhand", km2=5405.07, year=2002,
         districts="Dehradun, Haridwar, Pauri Garhwal, Nainital, Almora, Udham Singh Nagar, Tehri, Champawat",
         pas="Rajaji and Corbett National Parks & Tiger Reserves, Sonanadi and Nandhaur Wildlife Sanctuaries", adjacent="Uttar Pradesh reserve",
         core=[("tr", "Rajaji Tiger Reserve"), ("tr", "Corbett Tiger Reserve"), ("osm", "Sonanadi WLS")],
         desc="The north-western limit of the Asian elephant's range, along the Shivalik hills from the Yamuna to the Sharda. "
              "The Ganga at Haridwar splits Rajaji's eastern and western parts, and the Chilla–Motichur corridor is the herds' "
              "crossing. In 2020 the state wildlife board's move to de-notify the reserve was put on hold after protests."),
    dict(name="Uttar Pradesh", state="Uttar Pradesh", km2=744.1, year=2009, districts="Saharanpur, Bijnor",
         pas="Amangarh (part of Corbett's tiger landscape) and the Shivalik forests of Saharanpur", adjacent="Shivalik (Uttarakhand)",
         pt=(78.45, 29.42),
         desc="Two patches in western Uttar Pradesh that continue the Shivalik landscape: the Shivalik forest division of "
              "Saharanpur next to Rajaji, and Amangarh in Bijnor next to Corbett. Elephants from Uttarakhand use both. "
              "The marker is at Amangarh."),
    dict(name="Terai", state="Uttar Pradesh", km2=3072.3, year=2022, notified="22 October 2022",
         districts="Lakhimpur Kheri, Pilibhit, Bahraich", pas="Dudhwa National Park & Tiger Reserve, Pilibhit Tiger Reserve",
         adjacent="Nepal's Shuklaphanta and Bardia", core=[("tr", "Dudhwa Tiger Reserve"), ("tr", "Pilibhit Tiger Reserve")],
         note="The atlas's detail page repeats the coordinates and districts of the Uttar Pradesh reserve; districts here are from Dudhwa and Pilibhit.",
         desc="India's 33rd and newest elephant reserve (2022), in the Terai grasslands and sal forests of the Dudhwa–Pilibhit "
              "landscape. Elephants cross between India and Nepal here, using Nepal's Shuklaphanta and Bardia parks across the border."),
    dict(name="Dandeli", state="Karnataka", km2=2321.1, year=2015, districts="Uttara Kannada, Belagavi, Dharwad, Haveri",
         pas="Kali Tiger Reserve (Dandeli Wildlife Sanctuary and Anshi National Park)", adjacent="None",
         core=[("tr", "Kali (Dandeli-Anshi) Tiger Reserve")],
         desc="The northernmost elephant habitat in the Western Ghats, along the Kali river. It is built around the Kali "
              "(Dandeli–Anshi) Tiger Reserve and is also home to all four hornbill species found in the Western Ghats."),
    dict(name="Mysuru", state="Karnataka", km2=8055.94, year=2002,
         districts="Mysuru, Chamarajanagar, Kodagu, Hassan, Mandya, Bengaluru Urban and Rural",
         pas="Bandipur, Nagarahole and Bannerghatta National Parks; BRT, Bhadra, Cauvery, Brahmagiri, Nugu, Talakaveri and Pushpagiri Wildlife Sanctuaries",
         adjacent="Wayanad (Kerala), Nilgiri (Tamil Nadu)",
         core=[("tr", "Bandipur Tiger Reserve"), ("tr", "Nagarahole Tiger Reserve"), ("tr", "Biligiri Ranganatha Temple Tiger Reserve"),
               ("tr", "Bhadra Tiger Reserve"), ("np", "Bannerghatta National Park"), ("osm", "Cauvery WLS"), ("osm", "Brahmagiri Wildlife Sanctuary"),
               ("osm", "Nugu WLS"), ("osm", "Talakaveri Wildlife Sanctuary"), ("osm", "Pushpagiri Wildlife Sanctuary")],
         desc="India's second-largest elephant reserve and the heart of the Nilgiri–Eastern Ghats landscape, which holds the "
              "largest Asian elephant population in the world. Karnataka has the most elephants of any state. Bandipur and "
              "Nagarahole adjoin Mudumalai (Tamil Nadu) and Wayanad (Kerala), forming one continuous forest."),
    dict(name="Wayanad", state="Kerala", km2=1200, year=2002, districts="Wayanad, Kannur, Kozhikode",
         pas="Wayanad, Aralam, Kottiyoor and Malabar Wildlife Sanctuaries", adjacent="Mysuru (Karnataka), Nilgiri (Tamil Nadu), Nilambur",
         core=[("osm", "Wayanad Wildlife Sanctuary"), ("osm", "Aralam Wildlife Sanctuary"), ("osm", "Kottiyoor WLS"), ("osm", "Malabar WLS")],
         note="The atlas lists Talakaveri Sanctuary here; Talakaveri is in Karnataka, so Wayanad Sanctuary is shown instead.",
         desc="At the tri-junction of Kerala, Karnataka and Tamil Nadu, where Wayanad Sanctuary meets Nagarahole, Bandipur and "
              "Mudumalai. It is part of the Nilgiri Biosphere Reserve, and herds move freely across the three states."),
    dict(name="Nilambur", state="Kerala", km2=1419, year=2002, districts="Malappuram, Kozhikode, Palakkad",
         pas="Silent Valley National Park", adjacent="Wayanad, Nilgiri and Coimbatore",
         core=[("np", "Silent Valley National Park")],
         desc="The forests of the Nilambur valley and Silent Valley. Nilambur has Conolly's Plot, the world's oldest teak "
              "plantation (1840s); Silent Valley, saved from a hydro-electric dam by the 'Save Silent Valley' movement of the "
              "1970s–80s, is a stronghold of the lion-tailed macaque."),
    dict(name="Anamudi", state="Kerala", km2=3728, year=2002, districts="Thrissur, Palakkad, Ernakulam, Idukki",
         pas="Eravikulam National Park; Parambikulam Tiger Reserve; Chinnar, Peechi-Vazhani, Chimmony, Thattekkad and Idukki Wildlife Sanctuaries",
         adjacent="Anamalai (Tamil Nadu)",
         core=[("np", "Eravikulam National Park"), ("tr", "Parambikulam Tiger Reserve"), ("osm", "Chinnar Wildlife Sanctuary"),
               ("osm", "Peechi-Vazhani Wildlife Sanctuary"), ("osm", "Chimmony WLS"), ("osm", "Thattekad Bird Sanctuary"),
               ("osm", "Idukki Wildlife Sanctuary")],
         desc="Named after Anamudi (2,695 m), the highest peak in India south of the Himalaya, inside Eravikulam National Park, "
              "the main home of the Nilgiri tahr. It joins Tamil Nadu's Anamalai reserve across the Anamalai hills, and "
              "Parambikulam Tiger Reserve lies at its centre."),
    dict(name="Periyar", state="Kerala", km2=3742, year=2002, districts="Idukki, Kollam, Pathanamthitta, Thiruvananthapuram",
         pas="Periyar Tiger Reserve; Neyyar, Peppara and Shendurney Wildlife Sanctuaries", adjacent="Anamudi; Srivilliputhur (Tamil Nadu)",
         core=[("tr", "Periyar Tiger Reserve"), ("osm", "Neyyar Wildlife Sanctuary"), ("osm", "Peppara Wildlife Sanctuary"),
               ("osm", "Shendurney Wildlife Sanctuary")],
         desc="Kerala's largest elephant reserve, around the Periyar Tiger Reserve and its lake, formed by the Mullaperiyar dam. "
              "It stretches south through Shendurney, Peppara and Neyyar to the Agasthyamalai hills, and east into Tamil Nadu's "
              "Srivilliputhur reserve."),
    dict(name="Anamalai", state="Tamil Nadu", km2=1457.2, year=2003, districts="Coimbatore, Tiruppur, Dindigul",
         pas="Anamalai Tiger Reserve (Indira Gandhi Wildlife Sanctuary & National Park)", adjacent="Anamudi (Kerala)",
         core=[("tr", "Anamalai Tiger Reserve")],
         desc="The Anamalai hills of the Western Ghats, joined to Kerala's Parambikulam and Eravikulam. Inside it, the tea "
              "estates of the Valparai plateau are a well-known case of people and elephants sharing space, helped by "
              "early-warning systems that alert residents when herds are near."),
    dict(name="Coimbatore", state="Tamil Nadu", km2=565.57, year=2003, districts="Coimbatore",
         pas="None (reserve forests of the Coimbatore division)", adjacent="Nilgiri; Nilambur (Kerala)", pt=(76.78, 11.02),
         note="The atlas lists Mukurthi National Park for both Coimbatore and Nilgiri; Mukurthi is in the Nilgiris, so it is shown under Nilgiri.",
         desc="The forested foothills of the Western Ghats west of Coimbatore city, around the Palghat Gap. Herds come down "
              "to farms and the city's edge, and the railway between Coimbatore and Palakkad crosses their path, making it a "
              "hotspot of human–elephant conflict. No national park lies inside, so it has no outline here."),
    dict(name="Nilgiri", state="Tamil Nadu", km2=4663, year=2003, districts="Nilgiris, Erode, Dharmapuri, Krishnagiri",
         pas="Mudumalai National Park & Tiger Reserve, Mukurthi National Park, Sathyamangalam Tiger Reserve",
         adjacent="Mysuru (Karnataka), Wayanad and Nilambur (Kerala), Coimbatore",
         core=[("tr", "Mudumalai Tiger Reserve"), ("np", "Mukurthi National Park"), ("tr", "Sathyamangalam Tiger Reserve")],
         note="The atlas lists only Mukurthi; Mudumalai (Nilgiris) and Sathyamangalam (Erode) lie in the reserve's districts and are added.",
         desc="Tamil Nadu's largest elephant reserve, in the Nilgiri Biosphere Reserve, India's first biosphere reserve (1986). "
              "The Sigur plateau corridor, which links the Western and Eastern Ghats, was upheld by the Supreme Court in 2020, "
              "which ordered resorts blocking it to be cleared."),
    dict(name="Srivilliputhur", state="Tamil Nadu", km2=1249.1, year=2003, districts="Theni, Virudhunagar, Madurai, Tirunelveli",
         pas="Srivilliputhur-Megamalai Tiger Reserve (Grizzled Giant Squirrel Wildlife Sanctuary and Megamalai Sanctuary)",
         adjacent="Periyar (Kerala)", core=[("tr", "Srivilliputhur-Megamalai Tiger Reserve")],
         note="Called Periyar–Srivilliputhur in the atlas. The atlas names Kalakad-Mundanthurai as its tiger reserve; that is in "
              "Agasthyamalai, so Srivilliputhur-Megamalai is shown.",
         desc="The eastern slopes of the Western Ghats facing Kerala's Periyar reserve. Its core, Srivilliputhur-Megamalai, "
              "became a tiger reserve in 2021 and is the main home of the grizzled giant squirrel."),
    dict(name="Agasthyamalai", state="Tamil Nadu", km2=1197.48, year=2022, notified="12 August 2022",
         districts="Tirunelveli, Kanniyakumari", pas="Kalakad-Mundanthurai Tiger Reserve, Kanniyakumari Wildlife Sanctuary",
         adjacent="Periyar (Kerala)", core=[("tr", "Kalakad-Mundanthurai Tiger Reserve"), ("osm", "Kanyakumari WLS")],
         desc="India's 32nd elephant reserve, announced on World Elephant Day 2022, at the southern tip of the Western Ghats. "
              "It is part of the Agasthyamalai Biosphere Reserve (in UNESCO's network since 2016); Kalakad-Mundanthurai, Tamil "
              "Nadu's first tiger reserve, is where the Thamirabarani river rises."),
]


def load(path):
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


def slug(s):
    return "".join(ch for ch in s.lower() if ch.isalnum())


def ordinal(n):
    return f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"


def main():
    pools = {
        "np": {f["properties"]["name"]: f for f in load(os.path.join(INDIA, "np.geojson"))["features"]},
        "tr": {f["properties"]["name"]: f for f in load(os.path.join(INDIA, "tr.geojson"))["features"]},
        "osm": {},
    }
    for f in load(os.path.join(RAW, "pbf_protected.geojson"))["features"]:
        n = f["properties"].get("name")
        if n and f.get("geometry") and n not in pools["osm"]:
            pools["osm"][n] = f
    states = {f["properties"]["name"]: shape(f["geometry"]) for f in load(os.path.join(INDIA, "states.geojson"))["features"]}

    assert len(ERS) == 33, len(ERS)
    by_size = sorted(ERS, key=lambda e: -e["km2"])
    core_feats, pts, missing = {}, [], []
    for er in ERS:
        eid = "er-" + slug(er["name"])
        geoms = []
        for src, name in er.get("core", []):
            f = pools[src].get(name)
            if not f:
                missing.append(f"{er['name']}: {src} {name}")
                continue
            g = shape(f["geometry"]).buffer(0)
            geoms.append(g)
            key = (src, name)
            if key not in core_feats:
                kind = "National Park" if src == "np" else "Tiger Reserve" if src == "tr" else (
                    "National Park" if "National Park" in name else "Wildlife Sanctuary")
                clean = name.replace(" WLS", " Wildlife Sanctuary").replace(" (WLS)", "")
                core_feats[key] = {"geom": g.simplify(0.002, preserve_topology=True), "name": clean, "type": kind, "ers": set()}
            core_feats[key]["ers"].add(eid)
        state = states[er["state"]]
        if "pt" in er:
            pt = Point(er["pt"])
        else:
            u = unary_union(geoms)
            pt = u.centroid
            if not state.contains(pt) or not u.buffer(0.35).contains(pt):
                pt = u.representative_point()
        if not state.contains(pt):
            raise SystemExit(f"{er['name']}: marker outside {er['state']}")
        rank = by_size.index(er) + 1
        props = {
            "id": eid, "name": f"{er['name']} Elephant Reserve", "state": er["state"], "st": f"|{er['state']}|",
            "desc": er["desc"], "notified": er.get("notified", str(er["year"])), "notified_km2": er["km2"],
            "size_rank": "Largest of 33 Elephant Reserves" if rank == 1 else f"{ordinal(rank)} largest of 33 Elephant Reserves",
            "pas": er["pas"], "districts": er["districts"], "adjacent": er["adjacent"],
            "marker": "Centre of its protected areas" if "pt" not in er else "Placed in its main forest (no park inside)",
            "source": SOURCE,
        }
        if er.get("note"):
            props["note"] = er["note"]
        pts.append({"type": "Feature", "properties": props,
                    "geometry": {"type": "Point", "coordinates": [round(pt.x, 4), round(pt.y, 4)]}})

    if missing:
        raise SystemExit("missing core areas:\n  " + "\n  ".join(missing))

    def rnd(o):
        if isinstance(o, float):
            return round(o, 4)
        if isinstance(o, (list, tuple)):
            return [rnd(x) for x in o]
        if isinstance(o, dict):
            return {k: rnd(v) for k, v in o.items()}
        return o

    core = [{"type": "Feature",
             "properties": {"id": "erc-" + slug(c["name"]), "name": c["name"], "type": c["type"],
                            "ers": "|" + "|".join(sorted(c["ers"])) + "|"},
             "geometry": rnd(mapping(c["geom"]))} for c in core_feats.values()]
    for rel, feats in (("er_pts.geojson", pts), ("er_core.geojson", core)):
        with open(os.path.join(INDIA, rel), "w", encoding="utf-8") as fh:
            json.dump({"type": "FeatureCollection", "features": feats}, fh, ensure_ascii=False, separators=(",", ":"))
    total = sum(e["km2"] for e in ERS)
    print(f"{len(pts)} reserves, {len(core)} core areas, total {total:,.1f} km2, "
          f"{len({e['state'] for e in ERS})} states, core size {os.path.getsize(os.path.join(INDIA, 'er_core.geojson')) // 1024} KB")


if __name__ == "__main__":
    main()
