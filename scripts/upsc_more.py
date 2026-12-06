"""Curated UPSC layers: energy, transport, volcanoes, flagship species, art & culture, World Heritage.

Every entry: name, state(s), (lat, lon), short description written for this atlas, extra fields.
- `wiki`: an English Wikipedia article whose coordinates refine the point (build_more.py checks the article
  point lies within ~60 km of ours and in the same state; otherwise ours is kept).
- Positions without `wiki` are town-level: the place a form/species is associated with (badge "Place of origin" etc.).
Facts were checked against Wikipedia lists (power stations, solar & wind, ports, waterways, volcanoes,
World Heritage Sites) in Dec 2026; descriptions are our own words.
"""


def P(name, state, ll, desc, **kw):
    return dict(name=name, state=state, ll=ll, desc=desc, **kw)


# ----------------------------------------------------------------------------- energy
NUCLEAR = [
    P("Tarapur Atomic Power Station", "Maharashtra", (19.831, 72.658), "India's first nuclear power station (1969). Its two boiling-water reactors, built by GE of the USA, are among the oldest operating in the world.", capacity_mw=1400, units="2×160 + 2×540", operator="NPCIL", status="Operating", year=1969, wiki="Tarapur Atomic Power Station"),
    P("Rajasthan Atomic Power Station", "Rajasthan", (24.872, 75.614), "At Rawatbhata on the Chambal, beside the Rana Pratap Sagar dam. Pressurised heavy-water reactors (PHWR); the first unit was built with Canadian help. New 700 MW indigenous units added.", capacity_mw=1780, units="1×200 + 4×220 + 1×700 (one more 700 MW being built)", operator="NPCIL", status="Operating", year=1973, wiki="Rajasthan Atomic Power Station"),
    P("Madras Atomic Power Station", "Tamil Nadu", (12.558, 80.175), "At Kalpakkam, the first fully indigenous nuclear station. Kalpakkam also hosts the 500 MW Prototype Fast Breeder Reactor, stage 2 of India's three-stage programme (thorium path).", capacity_mw=440, units="2×220 (+ 500 MW PFBR)", operator="NPCIL / BHAVINI", status="Operating", year=1984, wiki="Madras Atomic Power Station"),
    P("Narora Atomic Power Station", "Uttar Pradesh", (28.157, 78.409), "On the Ganga in Bulandshahr district; the station built in a seismically active (zone IV) area with special design features.", capacity_mw=440, units="2×220", operator="NPCIL", status="Operating", year=1991, wiki="Narora Atomic Power Station"),
    P("Kakrapar Atomic Power Station", "Gujarat", (21.236, 73.351), "Near Surat on the Tapi. Unit 3 (2020) was India's first indigenous 700 MW PHWR.", capacity_mw=1840, units="2×220 + 2×700", operator="NPCIL", status="Operating", year=1993, wiki="Kakrapar Atomic Power Station"),
    P("Kaiga Generating Station", "Karnataka", (14.865, 74.439), "In Uttara Kannada on the Kali river, inside the Western Ghats forests. Unit 1 set a world record for continuous operation (962 days, 2018).", capacity_mw=880, units="4×220 (2×700 being built)", operator="NPCIL", status="Operating", year=2000, wiki="Kaiga Nuclear Power Plant"),
    P("Kudankulam Nuclear Power Plant", "Tamil Nadu", (8.168, 77.713), "India's largest nuclear station, in Tirunelveli district. Russian-designed VVER light-water reactors built under an India–Russia agreement; four more 1,000 MW units under construction.", capacity_mw=2000, units="2×1000 (4×1000 being built)", operator="NPCIL", status="Operating", year=2013, wiki="Kudankulam Nuclear Power Plant"),
    P("Gorakhpur Haryana Anu Vidyut Pariyojana", "Haryana", (29.45, 75.68), "Near Fatehabad, Haryana: the first nuclear plant in north India away from a big river or the sea, cooled by Bhakra canal water.", capacity_mw=0, units="2×700 being built (2 more planned)", operator="NPCIL", status="Under construction", wiki="Gorakhpur Nuclear Power Plant"),
    P("Mahi Banswara Rajasthan Atomic Power Project", "Rajasthan", (23.60, 74.55), "Planned fleet of four indigenous 700 MW PHWRs in Choti Sarwan tehsil of Banswara district, near the Mahi Bajaj Sagar reservoir (foundation laid 2024). Exact site not published in open data; position approximate.", capacity_mw=0, units="4×700 planned", operator="NPCIL (with NTPC: ASHVINI)", status="Under construction", wiki="Mahi Banswara Nuclear Power Plant"),
    P("Jaitapur Nuclear Power Project", "Maharashtra", (16.58, 73.34), "Proposed in Ratnagiri district with French EPR reactors; at 9,900 MW it would be the largest nuclear site in the world. Faced local protests over the Konkan coast's ecology.", capacity_mw=0, units="6×1650 proposed", operator="NPCIL / EDF", status="Proposed", wiki="Jaitapur Nuclear Power Project"),
    P("Kovvada Nuclear Power Project", "Andhra Pradesh", (18.112, 83.718), "Proposed in Srikakulam district with US (Westinghouse AP1000) reactors; shifted here from Mithi Virdi in Gujarat.", capacity_mw=0, units="6×1208 proposed", operator="NPCIL", status="Proposed", wiki="Kovvada Nuclear Power Project"),
    P("Chutka Nuclear Power Project", "Madhya Pradesh", (22.78, 80.38), "Proposed in Mandla district on the Narmada (Bargi reservoir); opposed by Gond villages displaced earlier by the Bargi dam.", capacity_mw=0, units="2×700 proposed", operator="NPCIL", status="Proposed", wiki="Chutka Nuclear Power Plant"),
]

THERMAL = [  # coal; capacities from the Wikipedia list of power stations in India
    P("Vindhyachal Super Thermal Power Station", "Madhya Pradesh", (24.098, 82.672), "India's largest power station, in the Singrauli coalfield ('energy capital of India').", capacity_mw=4760, operator="NTPC", wiki="Vindhyachal Super Thermal Power Station"),
    P("Mundra Thermal Power Station", "Gujarat", (22.823, 69.553), "Coastal plant on the Gulf of Kutch running largely on imported coal; one of the largest private coal plants.", capacity_mw=4620, operator="Adani Power", wiki="Mundra Thermal Power Station"),
    P("Mundra Ultra Mega Power Project", "Gujarat", (22.80, 69.53), "First Ultra Mega Power Project (UMPP) to be commissioned; supercritical 800 MW units on imported coal.", capacity_mw=4000, operator="Tata Power", wiki="Mundra Ultra Mega Power Project"),
    P("Sasan Ultra Mega Power Project", "Madhya Pradesh", (23.98, 82.62), "Pit-head UMPP fed by its own captive coal mines in Singrauli.", capacity_mw=3960, operator="Reliance Power", wiki="Sasan Ultra Mega Power Project"),
    P("Tirora Thermal Power Station", "Maharashtra", (21.416, 79.968), "Large private plant in Gondia district, Vidarbha.", capacity_mw=3300, operator="Adani Power", wiki="Tirora Thermal Power Station"),
    P("Chandrapur Super Thermal Power Station", "Maharashtra", (20.007, 79.289), "Maharashtra's largest state-owned plant, in the Wardha valley coalfield.", capacity_mw=3340, operator="MAHAGENCO", wiki="Chandrapur Super Thermal Power Station"),
    P("Koradi Thermal Power Station", "Maharashtra", (21.248, 79.098), "Near Nagpur; one of the oldest large state plants in Maharashtra.", capacity_mw=2400, operator="MAHAGENCO", wiki="Koradi Thermal Power Station"),
    P("Sipat Thermal Power Plant", "Chhattisgarh", (22.133, 82.29), "NTPC's first plant with 660 MW supercritical units, near Bilaspur.", capacity_mw=2980, operator="NTPC", wiki="Sipat Thermal Power Plant"),
    P("Korba Super Thermal Power Station", "Chhattisgarh", (22.386, 82.683), "Pit-head plant in the Korba coalfield on the Hasdeo river, 'power capital of India'.", capacity_mw=2600, operator="NTPC", wiki="Korba Super Thermal Power Plant"),
    P("Jindal Tamnar Thermal Power Plant", "Chhattisgarh", (22.104, 83.451), "Private plant in Raigarh district (Mand-Raigarh coalfield).", capacity_mw=3400, operator="JSPL", wiki="Jindal Tamnar Thermal Power Plant"),
    P("Rihand Thermal Power Station", "Uttar Pradesh", (24.028, 82.791), "On the Rihand (Govind Ballabh Pant Sagar) reservoir, Sonbhadra district.", capacity_mw=3000, operator="NTPC", wiki="Rihand Thermal Power Station"),
    P("Singrauli Super Thermal Power Station", "Uttar Pradesh", (24.104, 82.708), "NTPC's first super thermal station (1982), in the Singrauli coalfield.", capacity_mw=2000, operator="NTPC", wiki="Singrauli Super Thermal Power Station"),
    P("Anpara Thermal Power Station", "Uttar Pradesh", (24.203, 82.788), "State-owned plant in Sonbhadra, part of the Singrauli power cluster.", capacity_mw=2630, operator="UPRVUNL", wiki="Anpara Thermal Power Station"),
    P("Barh Super Thermal Power Station", "Bihar", (25.48, 85.75), "On the Ganga in Patna district.", capacity_mw=3300, operator="NTPC", wiki="Barh Super Thermal Power Station"),
    P("Kahalgaon Super Thermal Power Station", "Bihar", (25.243, 87.263), "On the Ganga in Bhagalpur district, fed by the Rajmahal coalfield.", capacity_mw=2340, operator="NTPC", wiki="Kahalgaon Super Thermal Power Station"),
    P("Talcher Super Thermal Power Station", "Odisha", (21.097, 85.075), "Pit-head plant in the Talcher coalfield (Brahmani valley); sends power to the south.", capacity_mw=3000, operator="NTPC", wiki="Talcher Super Thermal Power Station"),
    P("Farakka Super Thermal Power Station", "West Bengal", (24.773, 87.895), "Beside the Farakka Barrage on the Ganga.", capacity_mw=2100, operator="NTPC", wiki="Farakka Super Thermal Power Station"),
    P("Mejia Thermal Power Station", "West Bengal", (23.463, 87.131), "Damodar Valley Corporation's largest plant, Bankura district.", capacity_mw=2340, operator="DVC", wiki="Mejia Thermal Power Station"),
    P("NTPC Ramagundam", "Telangana", (18.759, 79.455), "On the Godavari near the Singareni coalfields; south India's largest NTPC plant.", capacity_mw=2600, operator="NTPC", wiki="NTPC Ramagundam"),
    P("Simhadri Super Thermal Power Plant", "Andhra Pradesh", (17.594, 83.09), "Coastal plant near Visakhapatnam using seawater cooling.", capacity_mw=2000, operator="NTPC", wiki="Simhadri Super Thermal Power Plant"),
    P("Dr Narla Tatarao Thermal Power Station", "Andhra Pradesh", (16.599, 80.537), "State plant at Ibrahimpatnam near Vijayawada on the Krishna.", capacity_mw=2560, operator="APGENCO", wiki="Dr Narla Tatarao Thermal Power Station"),
    P("Neyveli Thermal Power Station", "Tamil Nadu", (11.56, 79.48), "India's main lignite-based power complex, beside the Neyveli lignite mines in Cuddalore district.", capacity_mw=0, operator="NLC India", wiki="Neyveli Thermal Power Station"),
]

SOLAR = [  # DC MW from the Wikipedia list of major photovoltaic power stations in India
    P("Khavda Renewable Energy Park", "Gujarat", (24.17, 69.57), "Solar–wind hybrid park on wasteland in the Rann of Kutch near the Pakistan border; planned at 30 GW, it is set to be the world's largest renewable energy plant.", capacity_mw=2250, status="Operating, expanding to 30 GW", operator="Adani Green and others", wiki="Khavda Renewable Energy Park"),
    P("Bhadla Solar Park", "Rajasthan", (27.54, 71.915), "In Jodhpur district of the Thar desert; among the largest solar parks in the world.", capacity_mw=2245, year=2020, wiki="Bhadla Solar Park"),
    P("Pavagada Solar Park", "Karnataka", (14.252, 77.448), "Shakti Sthala in Tumakuru district; land is leased from farmers rather than bought.", capacity_mw=2050, year=2019, wiki="Pavagada Solar Park"),
    P("Kurnool Ultra Mega Solar Park", "Andhra Pradesh", (15.682, 78.284), "Solar park at Panyam, Kurnool district.", capacity_mw=1000, year=2017, wiki="Kurnool Ultra Mega Solar Park"),
    P("NP Kunta Ultra Mega Solar Park", "Andhra Pradesh", (14.017, 78.433), "At Nambulapulakunta, Sri Sathya Sai (Anantapur) district; planned at 1,500 MW.", capacity_mw=978, year=2021, wiki="NP Kunta Ultra Mega Solar Power Project"),
    P("Rewa Ultra Mega Solar", "Madhya Pradesh", (24.48, 81.58), "Supplies the Delhi Metro; its 2017 auction first broke grid parity for solar tariffs in India.", capacity_mw=750, year=2018, wiki="Rewa Ultra Mega Solar"),
    P("Charanka Solar Park", "Gujarat", (23.90, 71.20), "Gujarat Solar Park-1 in Patan district, one of Asia's early large solar parks (2012).", capacity_mw=690, year=2012, wiki="Charanka Solar Park"),
    P("Kamuthi Solar Power Project", "Tamil Nadu", (9.348, 78.392), "648 MW at a single site in Ramanathapuram district, built in about eight months.", capacity_mw=648, year=2016, wiki="Kamuthi Solar Power Project"),
    P("Omkareshwar Floating Solar Park", "Madhya Pradesh", (22.17, 76.15), "Floating solar on the Omkareshwar reservoir of the Narmada; among the largest floating solar plants.", capacity_mw=600, status="Operating (first phase 2024)", wiki="Omkareshwar Floating Solar Park"),
    P("Ramagundam Floating Solar", "Telangana", (18.76, 79.44), "100 MW floating solar on NTPC Ramagundam's reservoir (2022).", capacity_mw=100, year=2022),
    P("Cochin International Airport solar plant", "Kerala", (10.152, 76.392), "Made Kochi the world's first airport run fully on solar power (2015).", capacity_mw=40, year=2015, wiki="Cochin International Airport"),
    P("Modhera Sun Temple solar village", "Gujarat", (23.583, 72.133), "Modhera, home of the Sun Temple, was declared India's first round-the-clock solar-powered village (2022).", capacity_mw=0, year=2022, wiki="Modhera"),
]

WIND = [  # MW from the Wikipedia 'Wind power in India' projects table
    P("Muppandal Wind Farm", "Tamil Nadu", (8.26, 77.55), "In the Aralvaimozhi pass near Kanyakumari, where the monsoon wind funnels through a gap in the Western Ghats; among India's largest onshore wind clusters.", capacity_mw=1500, wiki="Muppandal Wind Farm"),
    P("Jaisalmer Wind Park", "Rajasthan", (26.85, 70.70), "India's second-largest wind farm, in the Thar desert.", capacity_mw=1064, operator="Suzlon", wiki="Jaisalmer Wind Park"),
    P("Brahmanvel Wind Farm", "Maharashtra", (21.03, 74.32), "In Dhule district on the edge of the Satpura hills.", capacity_mw=528),
    P("Kayathar Wind Farm", "Tamil Nadu", (8.95, 77.77), "Wind cluster in Thoothukudi district, south Tamil Nadu.", capacity_mw=300),
    P("Dhalgaon Wind Farm", "Maharashtra", (17.12, 74.95), "In Sangli district, Maharashtra.", capacity_mw=278),
    P("Vankusawade Wind Park", "Maharashtra", (17.42, 73.84), "On the Western Ghats plateau above the Koyna reservoir, Satara district.", capacity_mw=259, operator="Suzlon"),
    P("Kutch wind belt", "Gujarat", (23.10, 69.60), "Gujarat leads India in installed wind capacity; most turbines stand along the Kutch and Saurashtra coasts.", capacity_mw=0),
    P("Gulf of Mannar offshore wind zone", "Tamil Nadu", (8.80, 78.40), "Identified zone for India's first offshore wind farms (with the Gulf of Khambhat); first tenders issued in 2024.", capacity_mw=0, status="Planned"),
    P("Gulf of Khambhat offshore wind zone", "Gujarat", (21.0, 72.0), "Shallow gulf off Gujarat identified for offshore wind; a lidar measuring station was set up here in 2017.", capacity_mw=0, status="Planned"),
    P("Damanjodi Wind Power Plant", "Odisha", (18.76, 82.93), "Odisha's main wind plant, on the Eastern Ghats in Koraput district.", capacity_mw=99),
]

# ----------------------------------------------------------------------------- transport
PORTS_MAJOR = [  # the 12 major ports under the Ministry of Ports, Shipping & Waterways (+ Vadhavan, being built)
    P("Deendayal Port (Kandla)", "Gujarat", (23.01, 70.22), "Tidal port on the Gulf of Kutch, built after Partition to replace Karachi; one of the two busiest major ports by cargo, with India's first export processing zone (1965).", year=1955, wiki="Deendayal Port"),
    P("Mumbai Port", "Maharashtra", (18.94, 72.85), "Natural deep-water harbour; India's oldest modern port and historic gateway.", year=1873, wiki="Mumbai Port Trust"),
    P("Jawaharlal Nehru Port (Nhava Sheva)", "Maharashtra", (18.95, 72.95), "India's largest container port, across the harbour from Mumbai.", year=1989, wiki="Jawaharlal Nehru Port"),
    P("Vadhavan Port", "Maharashtra", (19.92, 72.67), "Deep-draft all-weather port being built in Palghar district (approved 2024); planned among the world's top ten container ports.", status="Under construction", wiki="Vadhavan Port"),
    P("Mormugao Port", "Goa", (15.41, 73.80), "At the mouth of the Zuari; long India's main iron-ore export port.", year=1885, wiki="Mormugao Port"),
    P("New Mangalore Port", "Karnataka", (12.93, 74.82), "Handles crude and LPG for the Mangaluru refinery, coffee and cashew; once the outlet for Kudremukh iron ore.", year=1974, wiki="New Mangalore Port"),
    P("Cochin Port", "Kerala", (9.97, 76.26), "On Willingdon Island; with the Vallarpadam International Container Transhipment Terminal (ICTT).", year=1928, wiki="Cochin Port"),
    P("V. O. Chidambaranar Port (Tuticorin)", "Tamil Nadu", (8.76, 78.20), "Southern-most major port, on the Gulf of Mannar; named after the freedom fighter who ran the Swadeshi Steam Navigation Company.", year=1974, wiki="V. O. Chidambaranar Port Authority"),
    P("Chennai Port", "Tamil Nadu", (13.10, 80.30), "Artificial harbour; one of India's oldest, handling containers and cars for the Chennai auto belt.", year=1881, wiki="Chennai Port"),
    P("Kamarajar Port (Ennore)", "Tamil Nadu", (13.27, 80.33), "India's first corporatised major port (a company, not a trust).", year=2001, wiki="Kamarajar Port"),
    P("Visakhapatnam Port", "Andhra Pradesh", (17.69, 83.29), "Deep natural harbour shielded by the Dolphin's Nose headland; exports iron ore, serves the steel plant.", year=1933, wiki="Visakhapatnam Port"),
    P("Paradip Port", "Odisha", (20.26, 86.67), "At the Mahanadi mouth; India's busiest major port by cargo in recent years (coal, iron ore, crude).", year=1966, wiki="Paradip Port"),
    P("Syama Prasad Mookerjee Port — Kolkata Dock System", "West Bengal", (22.54, 88.31), "India's only major river port, about 200 km up the Hooghly; needs constant dredging.", year=1870, wiki="Kolkata Port"),
    P("Syama Prasad Mookerjee Port — Haldia Dock Complex", "West Bengal", (22.03, 88.08), "Downstream dock of the Kolkata port for larger ships.", year=1977, wiki="Haldia Port"),
]

PORTS_MINOR = [  # 'non-major' ports run by states / private operators
    P("Mundra Port", "Gujarat", (22.74, 69.70), "India's largest commercial (private) port, on the Gulf of Kutch.", operator="Adani Ports", year=1998, wiki="Mundra Port"),
    P("Pipavav Port", "Gujarat", (20.91, 71.51), "India's first private-sector port (1996), in Amreli district.", operator="APM Terminals", wiki="Port Pipavav"),
    P("Hazira Port", "Gujarat", (21.09, 72.64), "Deep-water port near Surat with LNG terminal.", wiki="Hazira Port"),
    P("Dahej Port", "Gujarat", (21.68, 72.53), "Chemical and LNG port (Petronet LNG) on the Gulf of Khambhat.", wiki="Dahej"),
    P("Dighi Port", "Maharashtra", (18.27, 72.99), "Private port on the Rajpuri creek, Raigad district.", wiki="Dighi Port"),
    P("Jaigad Port", "Maharashtra", (17.30, 73.21), "All-weather port in Ratnagiri district (JSW).", wiki="Jaigad"),
    P("Vizhinjam International Seaport", "Kerala", (8.37, 76.99), "India's first deep-water container transhipment port, near Thiruvananthapuram; close to the main east–west shipping lane, with ~20 m natural depth (opened 2024–25).", year=2024, wiki="Vizhinjam International Seaport"),
    P("Karaikal Port", "Puducherry", (10.83, 79.85), "Private all-weather port in the Karaikal enclave of Puducherry.", wiki="Karaikal Port"),
    P("Kattupalli Port", "Tamil Nadu", (13.30, 80.34), "Private port and shipyard north of Chennai.", wiki="Kattupalli Port"),
    P("Krishnapatnam Port", "Andhra Pradesh", (14.25, 80.12), "Deep-water private port in Nellore district.", wiki="Krishnapatnam Port"),
    P("Gangavaram Port", "Andhra Pradesh", (17.62, 83.23), "Deepest port in India when built (~21 m), next to Visakhapatnam.", wiki="Gangavaram Port"),
    P("Kakinada Port", "Andhra Pradesh", (16.95, 82.28), "Anchorage and deep-water port near the Krishna–Godavari gas fields.", wiki="Kakinada Port"),
    P("Gopalpur Port", "Odisha", (19.26, 84.91), "All-weather port in Ganjam district.", wiki="Gopalpur Port"),
    P("Dhamra Port", "Odisha", (20.82, 86.97), "Deep-draft port near the Bhitarkanika mangroves; drew concern over olive ridley turtle nesting at Gahirmatha.", wiki="Dhamra Port"),
    P("Port Blair (Haddo)", "Andaman & Nicobar", (11.67, 92.74), "Main harbour of the Andaman & Nicobar Islands.", wiki="Port Blair"),
    P("Galathea Bay transhipment port", "Andaman & Nicobar", (6.82, 93.86), "Proposed international container transhipment port in Great Nicobar, part of the Great Nicobar Island project.", status="Proposed", wiki="Galathea Bay"),
]

# National Waterways. `route`: river clips (river id in india/rivers.geojson, start ll, end ll) and/or way-points
# for canals and creeks (drawn through the points, marked approximate).
WATERWAYS = [
    dict(name="NW-1: Ganga–Bhagirathi–Hooghly", nw=1, length_km=1620, states="Uttar Pradesh, Bihar, Jharkhand, West Bengal",
         route_desc="Prayagraj to Haldia", status="Operational",
         desc="India's longest national waterway (1986). The Jal Marg Vikas Project (World Bank) built multimodal terminals at Varanasi, Sahibganj and Haldia and a navigation lock at Farakka.",
         parts=[("river", "river-ganga", (25.43, 81.88), (24.80, 87.92)), ("way", [(24.80, 87.92), (24.62, 88.00), (24.47, 88.07)]),  # Farakka feeder canal
                ("river", "river-hooghly", (24.47, 88.07), (22.03, 88.07))]),
    dict(name="NW-2: Brahmaputra", nw=2, length_km=891, states="Assam", route_desc="Dhubri to Sadiya", status="Operational",
         desc="Declared 1988. Links to Bangladesh through the Indo-Bangladesh Protocol route; ro-ro and cruise services run between Guwahati, Neamati (Majuli) and Dhubri.",
         parts=[("river", "river-brahmaputra", (26.02, 89.98), (27.83, 95.67))]),
    dict(name="NW-3: West Coast Canal", nw=3, length_km=205, states="Kerala", route_desc="Kollam to Kottapuram, with the Champakara and Udyogamandal canals", status="Operational",
         desc="Declared 1993; runs through the Kerala backwaters (Ashtamudi, Vembanad). The 2016 Act extended it north to Kozhikode.",
         parts=[("way", [(8.89, 76.58), (9.00, 76.53), (9.17, 76.47), (9.30, 76.40), (9.49, 76.33), (9.62, 76.38), (9.80, 76.33), (9.97, 76.27), (10.10, 76.22), (10.20, 76.19)])]),
    dict(name="NW-4: Kakinada–Puducherry canals with the Godavari and Krishna", nw=4, length_km=1095, states="Andhra Pradesh, Telangana, Tamil Nadu, Puducherry",
         route_desc="Kakinada–Eluru–Commamur–Buckingham canals to Puducherry, with stretches of the Godavari and Krishna", status="Partly operational",
         desc="Declared 2008. The Buckingham Canal (dug in the 19th century) runs parallel to the Coromandel coast through Pulicat Lake to Chennai. The 2016 Act extended it further up the Godavari and Krishna.",
         parts=[("way", [(16.95, 82.24), (16.85, 81.95), (16.71, 81.10), (16.51, 80.62)]),
                ("way", [(16.51, 80.62), (16.20, 80.45), (15.90, 80.32), (15.65, 80.25), (15.35, 80.10), (14.90, 80.08), (14.45, 80.13), (13.90, 80.20), (13.45, 80.30), (13.08, 80.28), (12.62, 80.20), (12.20, 79.95), (11.93, 79.83)]),
                ("river", "river-godavari", (17.67, 80.89), (17.00, 81.78)), ("river", "river-krishna", (16.70, 79.67), (16.51, 80.62))]),
    dict(name="NW-5: East Coast Canal, Brahmani and Mahanadi delta", nw=5, length_km=623, states="Odisha, West Bengal",
         route_desc="Talcher–Dhamra on the Brahmani–Kharsua–Dhamra; Geonkhali–Charbatia on the East Coast Canal; Mahanadi delta rivers", status="Partly operational",
         desc="Declared 2008 to move coal from Talcher and iron ore to Paradip and Dhamra by water.",
         parts=[("river", "river-brahmani", (20.95, 85.22), (20.70, 86.75)), ("way", [(20.70, 86.75), (20.79, 86.96)]),
                ("way", [(22.06, 88.02), (21.85, 87.80), (21.63, 87.53), (21.50, 87.20), (21.40, 87.00), (21.20, 86.90), (21.00, 86.95)])]),
    dict(name="NW-16: Barak", nw=16, length_km=121, states="Assam", route_desc="Lakhipur to Bhanga", status="Operational",
         desc="Links Silchar and Karimganj to the Indo-Bangladesh Protocol route, giving the north-east a water route to Kolkata and Haldia.",
         parts=[("river", "river-barak", (24.79, 93.02), (24.87, 92.35))]),
    dict(name="NW-97: Sundarbans waterways", nw=97, length_km=654, states="West Bengal", route_desc="Namkhana to Atharabanki Khal (Bangladesh border)", status="Operational",
         desc="Creek routes through the Sundarbans that form part of the Indo-Bangladesh Protocol route.",
         parts=[("way", [(21.77, 88.23), (21.85, 88.45), (21.95, 88.70), (22.05, 88.85), (22.25, 88.95), (22.33, 89.05)])]),
    dict(name="NW-68: Mandovi", nw=68, length_km=41, states="Goa", route_desc="Usgaon bridge to the Arabian Sea", status="Operational",
         desc="Carries Goa's iron-ore barges and river cruises; one of the few new NWs already in use.",
         parts=[("river", "river-mandovi", (15.43, 74.10), (15.50, 73.80))]),
    dict(name="NW-111: Zuari", nw=111, length_km=50, states="Goa", route_desc="Sanvordem bridge to Mormugao port", status="Operational",
         desc="Ore barge route to Mormugao port.", parts=[("river", "river-zuari", (15.27, 74.12), (15.40, 73.85))]),
    dict(name="NW-73: Narmada", nw=73, length_km=227, states="Gujarat, Maharashtra", route_desc="Lower Narmada to the Gulf of Khambhat", status="Operational",
         desc="Tidal lower stretch of the Narmada, from near Garudeshwar down to the Gulf of Khambhat.",
         parts=[("river", "river-narmada", (21.88, 73.65), (21.63, 72.65))]),
]

# ----------------------------------------------------------------------------- volcanoes (Wikipedia list; Loktak 'caldera' left out as unconfirmed)
VOLCANOES = [
    P("Barren Island", "Andaman & Nicobar", (12.278, 93.858), "India's only confirmed active volcano and the only one in South Asia. It erupted in 1787 and, after a long quiet spell, again in 1991; eruptions have recurred on and off since.", kind="Stratovolcano", activity="Active", ele_m=354, wiki="Barren Island (Andaman Islands)"),
    P("Narcondam Island", "Andaman & Nicobar", (13.43, 94.28), "Dormant volcano with no recorded eruption in historic times; home of the endemic Narcondam hornbill.", kind="Stratovolcano", activity="Dormant", ele_m=710, wiki="Narcondam Island"),
    P("Baratang mud volcanoes", "Andaman & Nicobar", (12.07, 92.75), "Mud volcanoes on Baratang island that bubble mud and methane; active flare-ups were seen after the 2004 earthquake.", kind="Mud volcano", activity="Active", wiki="Baratang Island"),
    P("Dhinodhar Hill", "Gujarat", (23.45, 69.34), "Eroded volcanic plug in Kutch, the highest point of the area.", kind="Volcanic plug", activity="Extinct", ele_m=386, wiki="Dhinodhar"),
    P("Dhosi Hill", "Haryana", (28.06, 76.03), "Extinct volcano at the northern end of the Aravallis; also the site of Chyavana rishi's ashram.", kind="Extinct volcano", activity="Extinct", ele_m=740, wiki="Dhosi Hill"),
    P("Tosham Hills", "Haryana", (28.88, 75.92), "Rhyolite hills of the Malani igneous suite (~730 million years old), with old rock inscriptions.", kind="Volcanic hills", activity="Extinct", ele_m=207, wiki="Tosham"),
    P("Deccan Traps (Western Ghats escarpment)", "Maharashtra", (18.51, 73.43), "Stack of basalt lava flows ~66 million years old, erupted from fissures as India drifted over the Réunion hotspot; weathers to black (regur) cotton soil.", kind="Flood basalt", activity="Extinct", wiki="Deccan Traps"),
]

# ----------------------------------------------------------------------------- protected flora & fauna
# Threatened (IUCN) and/or legally protected species, placed at the protected area where they are best conserved.
SPECIES = [
    P("Asiatic lion", "Gujarat", (21.13, 70.80), "The only wild Asiatic lions on Earth live in and around the Gir forest.", kind="Fauna", sci="Panthera leo persica", iucn="Endangered", habitat="Gir National Park", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Gir National Park"),
    P("One-horned rhinoceros", "Assam", (26.65, 93.35), "About two-thirds of the world's greater one-horned rhinos live in Kaziranga.", kind="Fauna", sci="Rhinoceros unicornis", iucn="Vulnerable", habitat="Kaziranga, Pobitora, Orang, Manas", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Kaziranga National Park"),
    P("Sangai (brow-antlered deer)", "Manipur", (24.50, 93.80), "Found only on the floating phumdis of Loktak Lake — Keibul Lamjao, the world's only floating national park.", kind="Fauna", sci="Rucervus eldii eldii", iucn="Endangered", habitat="Keibul Lamjao National Park", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Keibul Lamjao National Park"),
    P("Nilgiri tahr", "Kerala", (10.20, 77.08), "Mountain goat endemic to the Western Ghats; largest population in Eravikulam.", kind="Fauna", sci="Nilgiritragus hylocrius", iucn="Endangered", habitat="Eravikulam National Park", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Eravikulam National Park"),
    P("Lion-tailed macaque", "Kerala", (11.08, 76.45), "Rainforest primate of the Western Ghats; the Silent Valley movement (1970s–80s) saved its habitat from a dam.", kind="Fauna", sci="Macaca silenus", iucn="Endangered", habitat="Silent Valley National Park", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Silent Valley National Park"),
    P("Red panda", "Sikkim", (27.40, 88.30), "Temperate-forest mammal of the eastern Himalaya; Sikkim's state animal.", kind="Fauna", sci="Ailurus fulgens", iucn="Endangered", habitat="Khangchendzonga NP, Singalila NP", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Khangchendzonga National Park"),
    P("Snow leopard", "Ladakh", (33.90, 77.40), "Hemis is one of the best places in the world to see snow leopards.", kind="Fauna", sci="Panthera uncia", iucn="Vulnerable", habitat="Hemis National Park", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Hemis National Park"),
    P("Hangul (Kashmir stag)", "Jammu & Kashmir", (34.13, 75.00), "India's only red deer subspecies, now almost confined to Dachigam.", kind="Fauna", sci="Cervus hanglu hanglu", iucn="Critically Endangered (subspecies)", habitat="Dachigam National Park", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Dachigam National Park"),
    P("Great Indian bustard", "Rajasthan", (26.60, 70.60), "Heavy grassland bird with only about 150 left; power lines are a major killer.", kind="Fauna", sci="Ardeotis nigriceps", iucn="Critically Endangered", habitat="Desert National Park", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Desert National Park"),
    P("Gharial", "Madhya Pradesh", (26.65, 78.35), "Fish-eating crocodilian; the Chambal holds most of the wild population.", kind="Fauna", sci="Gavialis gangeticus", iucn="Critically Endangered", habitat="National Chambal Sanctuary (MP, Rajasthan, UP)", protection="Schedule I, Wildlife (Protection) Act 1972", wiki="National Chambal Sanctuary"),
    P("Ganges river dolphin", "Bihar", (25.27, 87.00), "India's national aquatic animal; nearly blind, it finds prey by echolocation.", kind="Fauna", sci="Platanista gangetica", iucn="Endangered", habitat="Vikramshila Gangetic Dolphin Sanctuary", protection="Schedule I, Wildlife (Protection) Act 1972", wiki="Vikramshila Gangetic Dolphin Sanctuary"),
    P("Olive ridley turtle", "Odisha", (20.72, 86.98), "Mass nesting (arribada) on Gahirmatha, Rushikulya and Devi beaches.", kind="Fauna", sci="Lepidochelys olivacea", iucn="Vulnerable", habitat="Gahirmatha Marine Sanctuary", protection="Schedule I, Wildlife (Protection) Act 1972", wiki="Gahirmatha Marine Wildlife Sanctuary"),
    P("Saltwater crocodile", "Odisha", (20.70, 86.88), "Largest living reptile; once nearly wiped out in India, revived by a breeding programme begun in 1975. Bhitarkanika's mangroves hold the biggest population.", kind="Fauna", sci="Crocodylus porosus", iucn="Least Concern", habitat="Bhitarkanika National Park", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Bhitarkanika National Park"),
    P("Pygmy hog", "Assam", (26.72, 90.95), "World's smallest wild pig, saved by a captive-breeding programme.", kind="Fauna", sci="Porcula salvania", iucn="Endangered", habitat="Manas National Park", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Manas National Park"),
    P("Hoolock gibbon", "Assam", (26.68, 94.35), "India's only ape.", kind="Fauna", sci="Hoolock hoolock", iucn="Endangered", habitat="Hollongapar Gibbon Sanctuary", protection="Schedule I, Wildlife (Protection) Act 1972", wiki="Hollongapar Gibbon Sanctuary"),
    P("Golden langur", "Assam", (26.25, 90.40), "Found only between the Manas, Sankosh and Brahmaputra rivers (and Bhutan).", kind="Fauna", sci="Trachypithecus geei", iucn="Endangered", habitat="Chakrashila Wildlife Sanctuary", protection="Schedule I, Wildlife (Protection) Act 1972", wiki="Chakrashila Wildlife Sanctuary"),
    P("Wild water buffalo", "Chhattisgarh", (20.20, 82.20), "Chhattisgarh's state animal; a tiny pure population survives in Udanti.", kind="Fauna", sci="Bubalus arnee", iucn="Endangered", habitat="Udanti-Sitanadi Tiger Reserve", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Udanti-Sitanadi Tiger Reserve"),
    P("Barasingha (hard-ground swamp deer)", "Madhya Pradesh", (22.30, 80.60), "Brought back from about 66 animals in Kanha; MP's state animal.", kind="Fauna", sci="Rucervus duvaucelii branderi", iucn="Vulnerable", habitat="Kanha National Park", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Kanha National Park"),
    P("Indian wild ass (khur)", "Gujarat", (23.30, 71.40), "Survives only in the Little Rann of Kutch.", kind="Fauna", sci="Equus hemionus khur", iucn="Near Threatened", habitat="Wild Ass Sanctuary, Little Rann of Kutch", protection="Schedule I, Wildlife (Protection) Act 1972", wiki="Indian Wild Ass Sanctuary"),
    P("Blackbuck", "Gujarat", (22.03, 72.03), "Open-grassland antelope; not globally threatened but given the highest legal protection in India. Velavadar protects a large herd.", kind="Fauna", sci="Antilope cervicapra", iucn="Least Concern", habitat="Velavadar (Blackbuck) National Park", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Blackbuck National Park (Velavadar)"),
    P("Dugong", "Tamil Nadu", (9.15, 79.10), "Sea grass-eating marine mammal; India's first Dugong Conservation Reserve was notified in Palk Bay (2022).", kind="Fauna", sci="Dugong dugon", iucn="Vulnerable", habitat="Palk Bay, Gulf of Mannar, Andamans", protection="Schedule I, Wildlife (Protection) Act 1972"),
    P("Bengal tiger in mangroves", "West Bengal", (21.90, 88.90), "The only tigers adapted to a mangrove forest, swimming between islands.", kind="Fauna", sci="Panthera tigris tigris", iucn="Endangered", habitat="Sundarbans Tiger Reserve", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Sundarbans National Park"),
    P("Cheetah (reintroduced)", "Madhya Pradesh", (25.55, 77.32), "Declared extinct in India in 1952; brought back from Namibia and South Africa in 2022 under Project Cheetah.", kind="Fauna", sci="Acinonyx jubatus", iucn="Vulnerable", habitat="Kuno National Park, Gandhi Sagar WLS", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Kuno National Park"),
    P("Nicobar megapode", "Andaman & Nicobar", (7.00, 93.85), "Mound-building bird found only in the Nicobars.", kind="Fauna", sci="Megapodius nicobariensis", iucn="Vulnerable", habitat="Great Nicobar", pa="Great Nicobar Biosphere Reserve"),
    P("Narcondam hornbill", "Andaman & Nicobar", (13.43, 94.27), "Lives only on the tiny volcanic Narcondam Island.", kind="Fauna", sci="Rhyticeros narcondami", iucn="Vulnerable", habitat="Narcondam Island", wiki="Narcondam Island"),
    P("Grizzled giant squirrel", "Tamil Nadu", (9.55, 77.55), "Endemic to south India and Sri Lanka.", kind="Fauna", sci="Ratufa macroura", iucn="Near Threatened", habitat="Srivilliputhur Grizzled Squirrel WLS", wiki="Grizzled Squirrel Wildlife Sanctuary"),
    P("Jerdon's courser", "Andhra Pradesh", (14.60, 78.95), "Nocturnal bird thought extinct until rediscovered in 1986.", kind="Fauna", sci="Rhinoptilus bitorquatus", iucn="Critically Endangered", habitat="Sri Lankamalleswara Wildlife Sanctuary", wiki="Sri Lankamalleswara Wildlife Sanctuary"),
    P("Great hornbill", "Arunachal Pradesh", (27.05, 92.90), "Hornbills are protected here with the help of the Nyishi community.", kind="Fauna", sci="Buceros bicornis", iucn="Vulnerable", habitat="Pakke Tiger Reserve", pa="Pakke Tiger Reserve"),
    P("Mishmi takin", "Arunachal Pradesh", (28.70, 95.70), "Large goat-antelope of the eastern Himalaya.", kind="Fauna", sci="Budorcas taxicolor taxicolor", iucn="Vulnerable", habitat="Dibang Wildlife Sanctuary", wiki="Dibang Wildlife Sanctuary"),
    P("Black-necked crane", "Ladakh", (32.80, 79.00), "Only crane that breeds at high altitude; also winters in Sangti and Zemithang (Arunachal).", kind="Fauna", sci="Grus nigricollis", iucn="Near Threatened", habitat="Changthang Cold Desert Sanctuary", wiki="Changthang Wildlife Sanctuary"),
    P("Clouded leopard", "Meghalaya", (25.68, 90.30), "Meghalaya's state animal.", kind="Fauna", sci="Neofelis nebulosa", iucn="Vulnerable", habitat="Nokrek National Park", protection="Schedule I, Wildlife (Protection) Act 1972", pa="Nokrek National Park"),
    P("Phayre's langur", "Tripura", (23.66, 91.31), "Spectacled leaf monkey; Tripura's state animal.", kind="Fauna", sci="Trachypithecus phayrei", iucn="Endangered", habitat="Sepahijala Wildlife Sanctuary", wiki="Sepahijala Wildlife Sanctuary"),
    P("Neelakurinji", "Kerala", (10.10, 77.06), "Shrub that blooms once every 12 years, turning the Munnar hills blue (last in 2018).", kind="Flora", sci="Strobilanthes kunthiana", habitat="Eravikulam / Munnar, Nilgiris", protection="Schedule III (protected plants), Wildlife (Protection) Act, since 2023", pa="Eravikulam National Park"),
    P("Pitcher plant", "Meghalaya", (25.22, 90.65), "Insect-eating plant endemic to Meghalaya.", kind="Flora", sci="Nepenthes khasiana", iucn="Endangered", habitat="Baghmara Pitcher Plant Sanctuary", protection="Schedule III (protected plants), Wildlife (Protection) Act; CITES Appendix I"),
    P("Siroi lily", "Manipur", (25.05, 94.45), "Grows wild only on the Siroi hills of Ukhrul; Manipur's state flower.", kind="Flora", sci="Lilium mackliniae", iucn="Endangered", habitat="Siroi National Park"),
    P("Sundari tree", "West Bengal", (21.95, 88.75), "Mangrove tree that gives the Sundarbans its name.", kind="Flora", sci="Heritiera fomes", iucn="Endangered", habitat="Sundarbans", pa="Sundarbans National Park"),
    P("Red sanders", "Andhra Pradesh", (13.70, 79.30), "Endemic timber tree of the Seshachalam hills, heavily smuggled.", kind="Flora", sci="Pterocarpus santalinus", iucn="Endangered", habitat="Seshachalam Biosphere Reserve", pa="Sri Venkateswara National Park"),
    P("Sandalwood", "Kerala", (10.27, 77.16), "Marayoor has the only natural sandalwood forest in Kerala; Karnataka's state tree.", kind="Flora", sci="Santalum album", iucn="Vulnerable", habitat="Marayoor", wiki="Marayoor"),
]

# ----------------------------------------------------------------------------- art & culture
CLASSICAL_DANCE = [  # the 8 forms recognised by the Sangeet Natak Akademi
    P("Bharatanatyam", "Tamil Nadu", (10.79, 79.14), "Oldest of the classical dances, from the temple devadasi tradition; codified by the Thanjavur Quartet. Follows the Natya Shastra; performed solo.", origin="Thanjavur"),
    P("Kathak", "Uttar Pradesh", (26.85, 80.95), "Dance of storytellers (kathakars), shaped in Hindu temples and Mughal courts; spins (chakkars) and footwork. Gharanas: Lucknow, Jaipur, Banaras, Raigarh.", origin="Lucknow"),
    P("Kathakali", "Kerala", (10.73, 76.27), "Dance-drama with elaborate make-up and costumes, telling stories from the epics; danced by men. Kerala Kalamandalam keeps the tradition.", origin="Kerala Kalamandalam, Cheruthuruthy"),
    P("Mohiniyattam", "Kerala", (10.53, 76.21), "Graceful solo dance of the enchantress Mohini, performed by women, in white and gold costume.", origin="Thrissur"),
    P("Kuchipudi", "Andhra Pradesh", (16.25, 80.90), "Named after its village; dance-drama that includes the tarangam (dancing on the rim of a brass plate).", origin="Kuchipudi village, Krishna district"),
    P("Odissi", "Odisha", (20.30, 85.82), "Seen in the sculptures of Udayagiri and Konark; the tribhanga (three-bend) posture; revived from the mahari and gotipua traditions.", origin="Puri / Bhubaneswar"),
    P("Manipuri", "Manipur", (24.81, 93.94), "Soft, flowing dance centred on Radha–Krishna Raas Leela, with no ankle bells; rooted in the Lai Haraoba festival.", origin="Imphal"),
    P("Sattriya", "Assam", (26.95, 94.17), "Created by the saint Srimanta Sankardev (15th–16th c.) in the sattras (monasteries) of Majuli; recognised as classical in 2000.", origin="Majuli"),
]

FOLK_DANCE = [
    P("Bihu", "Assam", (26.30, 92.70), "Danced in Rongali (Bohag) Bihu at the Assamese new year in April, with dhol and pepa (buffalo-horn pipe).", origin="Upper Assam"),
    P("Bagurumba", "Assam", (26.40, 90.27), "'Butterfly dance' of the Bodo people, performed during Bwisagu.", origin="Kokrajhar (Bodoland)"),
    P("Garba", "Gujarat", (23.02, 72.57), "Circular dance around a lamp (garbo) during Navratri; inscribed on UNESCO's intangible heritage list in 2023.", origin="Gujarat", unesco="Intangible Cultural Heritage (2023)"),
    P("Ghoomar", "Rajasthan", (24.58, 73.71), "Twirling dance of Bhil origin adopted by Rajput women, in flowing ghagras.", origin="Mewar / Marwar"),
    P("Kalbelia", "Rajasthan", (26.30, 73.02), "Snake-like dance of the Kalbelia (snake-charmer) community, with the been; UNESCO intangible heritage (2010).", origin="Jodhpur / Pali", unesco="Intangible Cultural Heritage (2010)"),
    P("Bhangra and Giddha", "Punjab", (31.63, 74.87), "Harvest dances of Punjab at Baisakhi: Bhangra by men to the dhol, Giddha by women with boliyan (verses).", origin="Majha / Malwa"),
    P("Lavani", "Maharashtra", (18.52, 73.86), "Fast dance to the dholki, part of Tamasha theatre; women in nine-yard saris.", origin="Pune / western Maharashtra"),
    P("Koli dance", "Maharashtra", (19.00, 72.83), "Dance of the Koli fisherfolk, with rowing movements.", origin="Konkan coast"),
    P("Dollu Kunitha", "Karnataka", (14.23, 76.40), "Vigorous drum dance of the Kuruba shepherds in praise of Beereshwara.", origin="Chitradurga"),
    P("Theyyam", "Kerala", (11.87, 75.37), "Ritual dance of north Malabar in which the performer becomes the deity, with towering headgear and face painting.", origin="Kannur / Kasaragod"),
    P("Oppana", "Kerala", (11.05, 76.07), "Clapping dance of Muslim women of Malabar at weddings.", origin="Malappuram"),
    P("Karagattam", "Tamil Nadu", (9.93, 78.12), "Dance balancing a decorated pot (karagam) on the head, in honour of the rain goddess Mariamman.", origin="Madurai / Thanjavur"),
    P("Dhimsa", "Andhra Pradesh", (18.33, 82.87), "Group dance of the tribes of the Araku valley (also in Odisha).", origin="Araku valley"),
    P("Perini Shivatandavam", "Telangana", (17.98, 79.60), "Warriors' dance of the Kakatiya era, revived from Ramappa temple sculptures.", origin="Warangal"),
    P("Gotipua", "Odisha", (19.90, 85.88), "Acrobatic dance by boys dressed as girls; the forerunner of Odissi.", origin="Raghurajpur"),
    P("Sambalpuri", "Odisha", (21.47, 83.97), "Folk dances of western Odisha (Dalkhai and others) to the dhol and nisan.", origin="Sambalpur"),
    P("Chhau", "Jharkhand", (22.70, 85.93), "Masked martial dance in three styles: Seraikela (Jharkhand), Purulia (West Bengal) and Mayurbhanj (Odisha, no masks). UNESCO intangible heritage (2010).", origin="Seraikela, Purulia, Mayurbhanj", unesco="Intangible Cultural Heritage (2010)"),
    P("Jhumair", "Jharkhand", (23.35, 85.33), "Harvest dance of the Sadan and tribal people of Chotanagpur.", origin="Ranchi"),
    P("Gambhira", "West Bengal", (25.00, 88.14), "Festive dance-song of Malda in honour of Shiva, with satirical masks.", origin="Malda"),
    P("Jat-Jatin", "Bihar", (26.15, 85.90), "Mithila dance-drama of a husband and wife, danced in the monsoon.", origin="Mithila"),
    P("Charkula", "Uttar Pradesh", (27.49, 77.67), "Braj dance with a tower of oil lamps balanced on the head.", origin="Mathura (Braj)"),
    P("Chholiya", "Uttarakhand", (29.60, 79.66), "Sword dance of Kumaon wedding processions.", origin="Kumaon"),
    P("Nati", "Himachal Pradesh", (31.96, 77.11), "Kullu Nati holds the Guinness record as the largest folk dance.", origin="Kullu"),
    P("Rouf", "Jammu & Kashmir", (34.08, 74.80), "Women's dance in facing rows at Eid and Ramzan.", origin="Kashmir valley"),
    P("Dhamal", "Haryana", (28.90, 76.60), "Phalgun dance of Haryana's farmers.", origin="Haryana"),
    P("Matki", "Madhya Pradesh", (23.18, 75.78), "Malwa women's dance with earthen pots (matki).", origin="Malwa"),
    P("Panthi", "Chhattisgarh", (22.08, 82.15), "Devotional dance of the Satnami community, praising Guru Ghasidas.", origin="Bilaspur"),
    P("Gaur Maria", "Chhattisgarh", (19.08, 82.03), "Bison-horn dance of the Muria Gond of Bastar.", origin="Bastar"),
    P("Fugdi and Dekhni", "Goa", (15.40, 74.00), "Fugdi: Konkani women's circle dance; Dekhni: Indian-Portuguese fusion dance.", origin="Goa"),
    P("Singhi Chham", "Sikkim", (27.33, 88.61), "Snow-lion mask dance honouring Khangchendzonga.", origin="Gangtok"),
    P("Bardo Chham", "Arunachal Pradesh", (27.30, 92.40), "Mask dance of the Sherdukpen showing the victory of good over evil.", origin="West Kameng"),
    P("Ponung", "Arunachal Pradesh", (28.07, 95.33), "Harvest dance of Adi women during Solung.", origin="Pasighat"),
    P("Chang Lo (Sua Lua)", "Nagaland", (26.27, 94.83), "Victory dance of the Chang Naga.", origin="Tuensang"),
    P("Cheraw (bamboo dance)", "Mizoram", (23.73, 92.72), "Dancers step in and out of clapping bamboo poles.", origin="Mizoram"),
    P("Wangala", "Meghalaya", (25.51, 90.22), "Garo harvest festival dance thanking the sun god Saljong.", origin="Garo Hills"),
    P("Nongkrem", "Meghalaya", (25.47, 91.97), "Khasi thanksgiving dance held at Smit.", origin="Smit, East Khasi Hills"),
    P("Hojagiri", "Tripura", (23.84, 91.90), "Reang (Bru) dance balancing pots and lamps.", origin="Tripura"),
    P("Garadi", "Puducherry", (11.93, 79.83), "Dance celebrating Rama's victory over Ravana, with bells on legs.", origin="Puducherry"),
    P("Lava dance", "Lakshadweep", (8.285, 73.048), "Drum dance of Minicoy island.", origin="Minicoy"),
    P("Jabro", "Ladakh", (32.80, 78.60), "Nomadic Changpa dance at Losar (new year).", origin="Changthang"),
]

PAINTINGS = [
    P("Madhubani (Mithila)", "Bihar", (26.35, 86.07), "Painted by women on walls and paper with natural colours and no empty space; GI-tagged.", origin="Madhubani, Mithila", gi=True),
    P("Manjusha", "Bihar", (25.25, 86.98), "Scroll art of the Bihula–Vishahari tale; GI-tagged.", origin="Bhagalpur (Anga)", gi=True),
    P("Warli", "Maharashtra", (19.98, 72.80), "Tribal art of circles, triangles and squares in white rice paste on mud walls.", origin="Palghar (Dahanu)", gi=True),
    P("Pattachitra (Odisha)", "Odisha", (19.90, 85.88), "Cloth scroll painting of Jagannath and Krishna themes; Raghurajpur is a heritage crafts village.", origin="Raghurajpur, Puri", gi=True),
    P("Patachitra (Bengal)", "West Bengal", (22.25, 87.60), "Scrolls sung by the Patua storytellers of Pingla.", origin="Pingla, Paschim Medinipur", gi=True),
    P("Kalighat", "West Bengal", (22.52, 88.34), "19th-century bazaar painting near the Kalighat temple: bold lines, social satire.", origin="Kolkata"),
    P("Kalamkari", "Andhra Pradesh", (13.75, 79.70), "'Pen-work' on cloth with vegetable dyes: Srikalahasti style is drawn freehand; Machilipatnam (Pedana) style is block-printed.", origin="Srikalahasti, Machilipatnam", gi=True),
    P("Cheriyal scrolls", "Telangana", (17.93, 78.97), "Long narrative scrolls of the Nakashi artists; GI-tagged.", origin="Cheriyal, Siddipet", gi=True),
    P("Tanjore (Thanjavur)", "Tamil Nadu", (10.79, 79.14), "Gold-foil devotional paintings on wood; flourished under the Thanjavur Marathas.", origin="Thanjavur", gi=True),
    P("Mysore", "Karnataka", (12.30, 76.65), "Fine gesso work with thin gold leaf; patronised by the Wodeyars.", origin="Mysuru", gi=True),
    P("Kerala murals", "Kerala", (9.96, 76.26), "Temple and palace wall paintings (Mattancherry Palace, Guruvayur) in five colours.", origin="Mattancherry / Guruvayur"),
    P("Gond", "Madhya Pradesh", (22.94, 81.08), "Dot-and-line art of the Pardhan Gond, made famous by Jangarh Singh Shyam.", origin="Patangarh, Dindori", gi=True),
    P("Bhil", "Madhya Pradesh", (22.77, 74.59), "Dotted paintings of the Bhil, popularised by Bhuri Bai.", origin="Jhabua"),
    P("Pithora", "Gujarat", (22.31, 74.01), "Ritual wall paintings of the Rathwa and Bhil with horses.", origin="Chhota Udaipur"),
    P("Mata ni Pachedi", "Gujarat", (23.02, 72.57), "Temple cloth of the mother goddess made by the Vaghri community; GI-tagged.", origin="Ahmedabad", gi=True),
    P("Rogan art", "Gujarat", (23.48, 69.40), "Painting with castor-oil paint on cloth, kept alive by one family in Nirona.", origin="Nirona, Kutch"),
    P("Phad", "Rajasthan", (25.35, 74.63), "Long scrolls of Pabuji and Devnarayan, sung by the Bhopa priests.", origin="Bhilwara (Shahpura)"),
    P("Pichwai", "Rajasthan", (24.93, 73.82), "Cloth paintings hung behind Shrinathji at Nathdwara.", origin="Nathdwara"),
    P("Kishangarh miniature", "Rajasthan", (26.59, 74.86), "Rajput school known for 'Bani Thani', the elongated-eyed beauty.", origin="Kishangarh"),
    P("Pahari (Kangra / Basohli)", "Himachal Pradesh", (32.10, 76.27), "Hill miniatures: lyrical Kangra style; bold earlier Basohli style (in J&K).", origin="Kangra, Guler, Basohli"),
    P("Thangka", "Ladakh", (34.16, 77.58), "Buddhist scroll paintings on cotton or silk (also Sikkim, Himachal).", origin="Ladakh, Sikkim"),
    P("Aipan", "Uttarakhand", (29.60, 79.66), "Kumaoni floor and wall art in white rice paste on red ochre; GI-tagged.", origin="Almora", gi=True),
    P("Sohrai and Khovar", "Jharkhand", (23.99, 85.36), "Mural art of Hazaribagh women for harvest (Sohrai) and weddings (Khovar); GI-tagged.", origin="Hazaribagh", gi=True),
    P("Saura (idital)", "Odisha", (19.08, 83.81), "Ritual wall art of the Lanjia Saura tribe.", origin="Rayagada / Gajapati"),
    P("Paitkar", "Jharkhand", (22.60, 86.47), "Scroll paintings of Amadubi village, among India's oldest tribal painting traditions.", origin="Amadubi, East Singhbhum"),
    P("Chitrakathi", "Maharashtra", (16.00, 73.70), "Painted story pictures of the Thakar community of Pinguli.", origin="Pinguli, Sindhudurg"),
]

MARTIAL_ARTS = [
    P("Kalaripayattu", "Kerala", (11.25, 75.78), "Among the oldest martial arts in the world, taught in a kalari; northern and southern styles. Uses strikes, weapons and marma (pressure points).", origin="North Malabar"),
    P("Silambam", "Tamil Nadu", (9.93, 78.12), "Bamboo-staff fighting mentioned in Sangam literature.", origin="Madurai / Pandya country"),
    P("Adimurai and Varma Kalai", "Tamil Nadu", (8.08, 77.55), "Southern Tamil striking art and the study of vital points.", origin="Kanyakumari"),
    P("Gatka", "Punjab", (31.63, 74.87), "Sikh art of stick and sword fighting, shown at Hola Mohalla.", origin="Amritsar / Anandpur Sahib"),
    P("Thang-ta (Huyen Langlon)", "Manipur", (24.81, 93.94), "Manipuri art of the sword (thang) and spear (ta), with unarmed sarit-sarak.", origin="Imphal"),
    P("Mukna", "Manipur", (24.70, 93.90), "Manipuri folk wrestling.", origin="Manipur"),
    P("Mardani Khel", "Maharashtra", (16.70, 74.24), "Maratha weapons art (patta sword, vita), linked with Shivaji's armies.", origin="Kolhapur"),
    P("Paika Akhada", "Odisha", (20.18, 85.62), "Training of the Paika peasant militia; the Paika rebellion of 1817 began in Khurda.", origin="Khurda"),
    P("Thoda", "Himachal Pradesh", (31.10, 77.17), "Archery game-dance played at Baisakhi between two teams.", origin="Shimla / Kullu hills"),
    P("Lathi Khela", "West Bengal", (23.23, 87.86), "Stick fighting of rural Bengal.", origin="Bardhaman"),
    P("Pari-khanda", "Bihar", (25.60, 85.10), "Sword-and-shield art of Rajputs of Bihar; its steps are used in Chhau.", origin="Bihar"),
    P("Musti Yuddha", "Uttar Pradesh", (25.32, 83.00), "Ancient unarmed boxing of Varanasi.", origin="Varanasi"),
    P("Inbuan", "Mizoram", (23.73, 92.72), "Mizo wrestling inside a circle; stepping out or bending the knee loses.", origin="Mizoram"),
    P("Sqay", "Jammu & Kashmir", (34.08, 74.80), "Kashmiri sword-fighting art.", origin="Kashmir"),
    P("Kathi Samu", "Andhra Pradesh", (16.50, 80.60), "Telugu stick-fighting art, practised under the Vijayanagara and Kakatiya armies.", origin="Andhra Pradesh"),
    P("Mallakhamb", "Madhya Pradesh", (23.18, 75.78), "Yoga and wrestling on a wooden pole or rope; MP's state sport.", origin="Ujjain / Maharashtra"),
    P("Khomlainai", "Assam", (26.40, 90.27), "Bodo wrestling.", origin="Bodoland"),
]

THEATRE = [  # folk theatre + puppetry; form = 'Theatre' / 'String puppet' / 'Shadow puppet' / 'Rod puppet' / 'Glove puppet'
    P("Koodiyattam", "Kerala", (10.53, 76.21), "Sanskrit theatre of the Chakyars in temple theatres (koothambalam); first Indian item on UNESCO's intangible heritage list (2008).", form="Theatre", unesco="Intangible Cultural Heritage (2008)"),
    P("Mudiyettu", "Kerala", (10.10, 76.40), "Ritual drama of goddess Kali's fight with Darika; UNESCO intangible heritage (2010).", form="Theatre", unesco="Intangible Cultural Heritage (2010)"),
    P("Yakshagana", "Karnataka", (13.34, 74.75), "Night-long dance-drama of coastal Karnataka with chende drums and the bhagavata singer.", form="Theatre"),
    P("Jatra", "West Bengal", (22.57, 88.36), "Travelling open-air theatre of Bengal and Odisha, rooted in Chaitanya's Bhakti movement.", form="Theatre"),
    P("Tamasha", "Maharashtra", (18.52, 73.86), "Marathi folk theatre with Lavani dance and songs.", form="Theatre"),
    P("Nautanki", "Uttar Pradesh", (26.45, 80.33), "Operatic folk theatre of north India; Kanpur and Hathras styles.", form="Theatre"),
    P("Bhavai", "Gujarat", (23.60, 72.38), "Gujarati folk theatre said to have been created by Asait Thakar (14th c.).", form="Theatre"),
    P("Swang (Saang)", "Haryana", (28.90, 76.60), "Song-based folk theatre of Haryana.", form="Theatre"),
    P("Ramlila of Ramnagar", "Uttar Pradesh", (25.27, 83.02), "Month-long staging of the Ramayana across the town; UNESCO intangible heritage (2008).", form="Theatre", unesco="Intangible Cultural Heritage (2008)"),
    P("Ramman", "Uttarakhand", (30.40, 79.32), "Religious festival-theatre of Saloor-Dungra villages; UNESCO intangible heritage (2009).", form="Theatre", unesco="Intangible Cultural Heritage (2009)"),
    P("Ankiya Naat (Bhaona)", "Assam", (26.95, 94.17), "One-act plays created by Sankardev, staged in the sattras.", form="Theatre"),
    P("Bhand Pather", "Jammu & Kashmir", (33.73, 75.15), "Satirical folk theatre of Kashmir.", form="Theatre"),
    P("Therukoothu", "Tamil Nadu", (12.83, 79.70), "Street theatre from the Mahabharata, at village festivals.", form="Theatre"),
    P("Bidesia", "Bihar", (25.56, 84.66), "Bhojpuri theatre of migrant workers' lives, created by Bhikhari Thakur.", form="Theatre"),
    P("Dashavatar", "Maharashtra", (16.00, 73.70), "Konkan temple theatre of Vishnu's ten avatars.", form="Theatre"),
    P("Kathputli", "Rajasthan", (26.92, 75.82), "String puppets of the Bhat community, telling Rajput legends.", form="String puppet"),
    P("Bommalattam", "Tamil Nadu", (10.96, 79.38), "Large string-and-rod puppets of Tamil Nadu.", form="String puppet"),
    P("Gombeyata", "Karnataka", (13.34, 74.75), "Karnataka string puppets styled on Yakshagana characters.", form="String puppet"),
    P("Kundhei", "Odisha", (19.39, 85.05), "Light wooden string puppets of Odisha.", form="String puppet"),
    P("Putul Nach", "West Bengal", (23.40, 88.50), "Rod puppets of Bengal, close to Jatra theatre.", form="Rod puppet"),
    P("Yampuri", "Bihar", (25.60, 85.10), "Rod puppets of Bihar, carved from a single piece of wood.", form="Rod puppet"),
    P("Tholu Bommalata", "Andhra Pradesh", (14.15, 77.75), "Large coloured leather shadow puppets of Nimmalakunta.", form="Shadow puppet"),
    P("Togalu Gombeyata", "Karnataka", (14.00, 76.50), "Shadow puppets of Karnataka.", form="Shadow puppet"),
    P("Ravanachhaya", "Odisha", (20.84, 85.10), "Odisha shadow puppets of deer-skin, without jointed limbs.", form="Shadow puppet"),
    P("Tholpavakoothu", "Kerala", (10.77, 76.65), "Shadow puppetry of the Kamba Ramayana in Bhagavathy temples.", form="Shadow puppet"),
    P("Pavakathakali", "Kerala", (10.75, 76.55), "Glove puppets dressed as Kathakali characters.", form="Glove puppet"),
]

# UNESCO World Heritage Sites in India (list current to the 2026 session). Serial sites get one point per component.
# (name, states, year, type, desc, [(component, ll, wiki), ...])
WHS = [
    ("Ajanta Caves", "Maharashtra", 1983, "Cultural", "Buddhist rock-cut caves (2nd c. BCE–6th c. CE) with world-famous murals.", [("Ajanta Caves", (20.552, 75.703), "Ajanta Caves")]),
    ("Ellora Caves", "Maharashtra", 1983, "Cultural", "34 Buddhist, Hindu and Jain caves; the Kailasa temple was carved from a single rock under the Rashtrakutas.", [("Ellora Caves", (20.026, 75.179), "Ellora Caves")]),
    ("Agra Fort", "Uttar Pradesh", 1983, "Cultural", "Red sandstone Mughal fort rebuilt by Akbar.", [("Agra Fort", (27.180, 78.021), "Agra Fort")]),
    ("Taj Mahal", "Uttar Pradesh", 1983, "Cultural", "White-marble mausoleum built by Shah Jahan for Mumtaz Mahal on the Yamuna.", [("Taj Mahal", (27.175, 78.042), "Taj Mahal")]),
    ("Sun Temple, Konark", "Odisha", 1984, "Cultural", "13th-century chariot-shaped temple of Surya built by Narasimhadeva I (Eastern Ganga dynasty).", [("Konark Sun Temple", (19.888, 86.095), "Konark Sun Temple")]),
    ("Group of Monuments at Mahabalipuram", "Tamil Nadu", 1984, "Cultural", "Pallava rathas, cave temples, the Shore Temple and the 'Arjuna's Penance' relief.", [("Mahabalipuram", (12.617, 80.199), "Group of Monuments at Mahabalipuram")]),
    ("Kaziranga National Park", "Assam", 1985, "Natural", "Floodplain grasslands of the Brahmaputra; home of the one-horned rhino.", [("Kaziranga", (26.65, 93.35), "Kaziranga National Park")]),
    ("Manas Wildlife Sanctuary", "Assam", 1985, "Natural", "Foothill forests on the Bhutan border; tigers, pygmy hog, golden langur.", [("Manas", (26.72, 90.95), "Manas National Park")]),
    ("Keoladeo National Park", "Rajasthan", 1985, "Natural", "Bharatpur's man-made wetland famous for wintering birds.", [("Keoladeo", (27.17, 77.52), "Keoladeo National Park")]),
    ("Churches and Convents of Goa", "Goa", 1986, "Cultural", "Portuguese churches of Old Goa, including the Basilica of Bom Jesus.", [("Old Goa", (15.501, 73.912), "Churches and convents of Goa")]),
    ("Khajuraho Group of Monuments", "Madhya Pradesh", 1986, "Cultural", "Chandela temples (950–1050 CE) in the Nagara style.", [("Khajuraho", (24.852, 79.934), "Khajuraho Group of Monuments")]),
    ("Group of Monuments at Hampi", "Karnataka", 1986, "Cultural", "Ruins of Vijayanagara, capital of the Vijayanagara empire, on the Tungabhadra.", [("Hampi", (15.335, 76.46), "Hampi")]),
    ("Fatehpur Sikri", "Uttar Pradesh", 1986, "Cultural", "Akbar's short-lived capital with the Buland Darwaza.", [("Fatehpur Sikri", (27.094, 77.661), "Fatehpur Sikri")]),
    ("Group of Monuments at Pattadakal", "Karnataka", 1987, "Cultural", "Chalukya temples blending Nagara and Dravida styles; coronation site.", [("Pattadakal", (15.948, 75.816), "Pattadakal")]),
    ("Elephanta Caves", "Maharashtra", 1987, "Cultural", "Rock-cut Shiva cave temples on Gharapuri island, with the Trimurti.", [("Elephanta", (18.963, 72.931), "Elephanta Caves")]),
    ("Great Living Chola Temples", "Tamil Nadu", 1987, "Cultural", "Three Chola temples still in worship.", [("Brihadeeswara, Thanjavur", (10.783, 79.132), "Brihadisvara Temple, Thanjavur"), ("Gangaikonda Cholapuram", (11.206, 79.448), "Gangaikonda Cholapuram"), ("Airavatesvara, Darasuram", (10.948, 79.357), "Airavatesvara Temple")]),
    ("Sundarbans National Park", "West Bengal", 1987, "Natural", "World's largest mangrove delta, home of swimming tigers.", [("Sundarbans", (21.95, 88.90), "Sundarbans National Park")]),
    ("Nanda Devi and Valley of Flowers National Parks", "Uttarakhand", 1988, "Natural", "High Himalayan wilderness and alpine flower meadows.", [("Nanda Devi NP", (30.42, 79.85), "Nanda Devi National Park"), ("Valley of Flowers", (30.73, 79.60), "Valley of Flowers National Park")]),
    ("Buddhist Monuments at Sanchi", "Madhya Pradesh", 1989, "Cultural", "Great Stupa begun by Ashoka; carved toranas from the Satavahana period.", [("Sanchi", (23.479, 77.739), "Sanchi")]),
    ("Humayun's Tomb", "Delhi", 1993, "Cultural", "First garden-tomb in India (1570), forerunner of the Taj Mahal.", [("Humayun's Tomb", (28.593, 77.251), "Humayun's Tomb")]),
    ("Qutb Minar and its Monuments", "Delhi", 1993, "Cultural", "Victory tower begun by Qutb-ud-din Aibak; the iron pillar stands nearby.", [("Qutb Minar", (28.524, 77.185), "Qutb Minar complex")]),
    ("Mountain Railways of India", "West Bengal, Tamil Nadu, Himachal Pradesh", 1999, "Cultural", "Three hill railways: Darjeeling Himalayan (1881), Nilgiri Mountain (rack railway) and Kalka–Shimla.", [("Darjeeling Himalayan Railway", (27.04, 88.26), "Darjeeling Himalayan Railway"), ("Nilgiri Mountain Railway", (11.41, 76.70), "Nilgiri Mountain Railway"), ("Kalka–Shimla Railway", (31.10, 77.17), "Kalka–Shimla Railway")]),
    ("Mahabodhi Temple Complex at Bodh Gaya", "Bihar", 2002, "Cultural", "Where the Buddha attained enlightenment; brick temple of the Gupta period.", [("Bodh Gaya", (24.696, 84.991), "Mahabodhi Temple")]),
    ("Rock Shelters of Bhimbetka", "Madhya Pradesh", 2003, "Cultural", "Rock shelters with paintings from the Mesolithic onwards.", [("Bhimbetka", (22.938, 77.613), "Bhimbetka rock shelters")]),
    ("Champaner-Pavagadh Archaeological Park", "Gujarat", 2004, "Cultural", "Pre-Mughal Islamic city and the Kalika Mata hill shrine.", [("Champaner", (22.486, 73.537), "Champaner-Pavagadh Archaeological Park")]),
    ("Chhatrapati Shivaji Maharaj Terminus", "Maharashtra", 2004, "Cultural", "Victorian Gothic railway station (1888).", [("CSMT", (18.94, 72.835), "Chhatrapati Shivaji Terminus")]),
    ("Red Fort Complex", "Delhi", 2007, "Cultural", "Shah Jahan's palace fort of Shahjahanabad.", [("Red Fort", (28.656, 77.241), "Red Fort")]),
    ("The Jantar Mantar, Jaipur", "Rajasthan", 2010, "Cultural", "Sawai Jai Singh II's stone astronomical instruments, including the largest sundial.", [("Jantar Mantar, Jaipur", (26.925, 75.824), "Jantar Mantar, Jaipur")]),
    ("Western Ghats", "Maharashtra, Karnataka, Kerala, Tamil Nadu", 2012, "Natural", "Biodiversity hotspot older than the Himalaya; 39 component sites in seven clusters.", [("Agasthyamalai", (8.60, 77.25), None), ("Periyar", (9.50, 77.20), None), ("Anamalai", (10.40, 76.90), None), ("Nilgiri", (11.40, 76.50), None), ("Talacauvery", (12.40, 75.50), None), ("Kudremukh", (13.20, 75.20), None), ("Sahyadri (Kas)", (17.70, 73.80), None)]),
    ("Hill Forts of Rajasthan", "Rajasthan", 2013, "Cultural", "Six Rajput forts on hills.", [("Chittorgarh", (24.887, 74.645), "Chittor Fort"), ("Kumbhalgarh", (25.149, 73.587), "Kumbhalgarh"), ("Ranthambore", (26.019, 76.456), "Ranthambore Fort"), ("Gagron", (24.629, 76.191), "Gagron Fort"), ("Amber", (26.985, 75.851), "Amer Fort"), ("Jaisalmer", (26.912, 70.913), "Jaisalmer Fort")]),
    ("Rani-ki-Vav", "Gujarat", 2014, "Cultural", "Ornate stepwell at Patan built by Queen Udayamati (Solanki dynasty); on the ₹100 note.", [("Rani ki vav, Patan", (23.859, 72.102), "Rani ki vav")]),
    ("Great Himalayan National Park Conservation Area", "Himachal Pradesh", 2014, "Natural", "Western Himalayan forests and meadows in Kullu.", [("GHNP", (31.80, 77.55), "Great Himalayan National Park")]),
    ("Archaeological Site of Nalanda Mahavihara", "Bihar", 2016, "Cultural", "Ancient monastic university (5th–12th c. CE).", [("Nalanda", (25.136, 85.443), "Nalanda mahavihara")]),
    ("Khangchendzonga National Park", "Sikkim", 2016, "Mixed", "India's first 'mixed' site: Himalayan wilderness sacred to Sikkimese Buddhists.", [("Khangchendzonga NP", (27.70, 88.30), "Khangchendzonga National Park")]),
    ("Architectural Work of Le Corbusier (Capitol Complex)", "Chandigarh", 2016, "Cultural", "Part of a transnational listing across seven countries.", [("Capitol Complex, Chandigarh", (30.759, 76.807), "Chandigarh Capitol Complex")]),
    ("Historic City of Ahmadabad", "Gujarat", 2017, "Cultural", "India's first World Heritage City: pols, mosques and Indo-Islamic monuments.", [("Ahmedabad", (23.023, 72.587), "Ahmedabad")]),
    ("Victorian Gothic and Art Deco Ensembles of Mumbai", "Maharashtra", 2018, "Cultural", "Buildings around the Oval Maidan.", [("Oval Maidan", (18.929, 72.828), "Victorian and Art Deco Ensemble of Mumbai")]),
    ("Jaipur City", "Rajasthan", 2019, "Cultural", "Planned walled city of Sawai Jai Singh II (1727) on a grid.", [("Jaipur", (26.924, 75.823), "Jaipur")]),
    ("Kakatiya Rudreshwara (Ramappa) Temple", "Telangana", 2021, "Cultural", "13th-century Kakatiya temple with 'floating' bricks; named after its sculptor.", [("Ramappa Temple", (18.259, 79.943), "Ramappa Temple")]),
    ("Dholavira: a Harappan City", "Gujarat", 2021, "Cultural", "Harappan city on Khadir Bet in the Rann of Kutch, with water reservoirs.", [("Dholavira", (23.887, 70.214), "Dholavira")]),
    ("Santiniketan", "West Bengal", 2023, "Cultural", "Rabindranath Tagore's university town.", [("Santiniketan", (23.678, 87.685), "Santiniketan")]),
    ("Sacred Ensembles of the Hoysalas", "Karnataka", 2023, "Cultural", "Three Hoysala temples on star-shaped platforms.", [("Belur", (13.162, 75.861), "Chennakeshava Temple, Belur"), ("Halebidu", (13.213, 75.994), "Hoysaleswara Temple"), ("Somanathapura", (12.276, 76.881), "Chennakesava Temple, Somanathapura")]),
    ("Moidams – the Mound-Burial System of the Ahom Dynasty", "Assam", 2024, "Cultural", "Royal burial mounds of the Ahoms at Charaideo; first cultural WHS of the north-east.", [("Charaideo", (26.94, 94.79), "Charaideo Maidams")]),
    ("Maratha Military Landscapes of India", "Maharashtra, Tamil Nadu", 2025, "Cultural", "Twelve forts of the Maratha military system (17th–19th c.).", [("Salher", (20.72, 73.94), "Salher"), ("Shivneri", (19.20, 73.86), "Shivneri"), ("Lohagad", (18.71, 73.48), "Lohagad"), ("Khanderi", (18.70, 72.82), "Khanderi"), ("Raigad", (18.23, 73.44), "Raigad Fort"), ("Rajgad", (18.25, 73.68), "Rajgad Fort"), ("Pratapgad", (17.94, 73.58), "Pratapgad"), ("Suvarnadurg", (17.82, 73.09), "Suvarnadurg"), ("Panhala", (16.81, 74.11), "Panhala Fort"), ("Vijaydurg", (16.56, 73.33), "Vijaydurg Fort"), ("Sindhudurg", (16.04, 73.46), "Sindhudurg Fort"), ("Gingee", (12.25, 79.40), "Gingee Fort")]),
    ("Sarnath", "Uttar Pradesh", 2026, "Cultural", "Deer Park where the Buddha gave his first sermon; Ashoka's lion capital (India's national emblem) was found here.", [("Sarnath", (25.381, 83.024), "Sarnath")]),
]

# ----------------------------------------------------------------------------- minerals
COALFIELDS = [  # Gondwana coal (Damodar, Son, Mahanadi, Godavari valleys) + Tertiary coal / lignite
    P("Jharia Coalfield", "Jharkhand", (23.75, 86.42), "India's main source of prime coking coal for steel; known for underground mine fires burning for a century.", mineral="Coking coal (Gondwana)", wiki="Jharia coalfield"),
    P("Raniganj Coalfield", "West Bengal", (23.62, 87.13), "India's first coalfield, mined since 1774; Damodar valley.", mineral="Coal (Gondwana)", wiki="Raniganj Coalfield"),
    P("Bokaro and Karanpura Coalfields", "Jharkhand", (23.78, 85.55), "Damodar valley fields supplying the Bokaro steel plant and DVC power stations.", mineral="Coal (Gondwana)", wiki="North Karanpura Coalfield"),
    P("Talcher Coalfield", "Odisha", (20.95, 85.20), "Among India's largest coal reserves (Brahmani valley); feeds Talcher power and fertiliser plants.", mineral="Coal (Gondwana)", wiki="Talcher Coalfield"),
    P("Ib Valley Coalfield", "Odisha", (21.80, 83.95), "Mahanadi basin field near Jharsuguda.", mineral="Coal (Gondwana)", wiki="Ib Valley Coalfield"),
    P("Korba Coalfield", "Chhattisgarh", (22.35, 82.68), "Home of Gevra, one of the largest opencast coal mines in Asia.", mineral="Coal (Gondwana)", wiki="Korba Coalfield"),
    P("Hasdeo-Arand Coalfield", "Chhattisgarh", (22.75, 82.50), "Coal under one of central India's largest intact forests; mining here has drawn tribal protests.", mineral="Coal (Gondwana)", wiki="Hasdeo Arand"),
    P("Mand-Raigarh Coalfield", "Chhattisgarh", (22.05, 83.35), "Coalfield in Raigarh district.", mineral="Coal (Gondwana)", wiki="Mand Raigarh Coalfield"),
    P("Singrauli Coalfield", "Madhya Pradesh", (24.15, 82.65), "Feeds the Singrauli power cluster on the MP–UP border.", mineral="Coal (Gondwana)", wiki="Singrauli Coalfield"),
    P("Wardha Valley Coalfield", "Maharashtra", (19.95, 79.30), "Maharashtra's main coal belt around Chandrapur.", mineral="Coal (Gondwana)", wiki="Wardha Valley Coalfield"),
    P("Godavari Valley (Singareni) Coalfield", "Telangana", (18.60, 79.50), "South India's only big coal belt, mined by Singareni Collieries since 1889.", mineral="Coal (Gondwana)", wiki="Singareni Collieries Company"),
    P("Neyveli Lignite Field", "Tamil Nadu", (11.55, 79.48), "India's largest lignite (brown coal) deposit, mined for power.", mineral="Lignite (Tertiary)", wiki="Neyveli"),
    P("Barmer–Kapurdi Lignite", "Rajasthan", (25.95, 71.35), "Lignite mined for the Barmer power plant.", mineral="Lignite (Tertiary)"),
    P("Makum Coalfield", "Assam", (27.30, 95.75), "Tertiary coal (low ash, high sulphur) around Margherita–Ledo.", mineral="Coal (Tertiary)", wiki="Makum Coalfield"),
]

ORES = [  # metallic minerals
    P("Bailadila iron ore", "Chhattisgarh", (18.65, 81.22), "High-grade haematite ridge in Dantewada ('hump of the ox'); exported via Visakhapatnam.", mineral="Iron ore (haematite)", wiki="Bailadila Range"),
    P("Noamundi–Kiriburu iron ore", "Jharkhand", (22.15, 85.50), "Singhbhum–Keonjhar iron belt that feeds the Jamshedpur and Bokaro steel plants.", mineral="Iron ore (haematite)", wiki="Noamundi"),
    P("Joda–Barbil iron ore", "Odisha", (22.03, 85.40), "Keonjhar's mines; Odisha is India's largest iron ore producer.", mineral="Iron ore (haematite)", wiki="Barbil"),
    P("Bellary–Hospet iron ore", "Karnataka", (15.15, 76.75), "Large haematite deposits around Sandur; scene of the illegal-mining scandal of the 2000s.", mineral="Iron ore", wiki="Sandur"),
    P("Kudremukh iron ore", "Karnataka", (13.22, 75.25), "Magnetite mine closed in 2006 by the Supreme Court to protect the Kudremukh National Park.", mineral="Iron ore (magnetite)", status="Closed 2006", wiki="Kudremukh"),
    P("Goa iron ore", "Goa", (15.55, 74.00), "Lower-grade ore from North Goa, exported through Mormugao; mining was halted 2012–2023 by court orders.", mineral="Iron ore", wiki="Bicholim"),
    P("Balaghat manganese", "Madhya Pradesh", (21.80, 80.18), "Rich manganese belt (with Nagpur–Bhandara); MOIL's main mines.", mineral="Manganese", wiki="Balaghat"),
    P("Nagpur–Bhandara manganese", "Maharashtra", (21.30, 79.40), "Part of the central India manganese belt.", mineral="Manganese", wiki="Bhandara"),
    P("Sandur manganese", "Karnataka", (15.08, 76.55), "Manganese with iron ore in the Sandur hills.", mineral="Manganese", wiki="Sandur"),
    P("Panchpatmali bauxite", "Odisha", (18.80, 82.95), "One of Asia's largest bauxite mines (NALCO), on the Eastern Ghats of Koraput.", mineral="Bauxite (aluminium ore)", wiki="Panchpatmali"),
    P("Niyamgiri bauxite", "Odisha", (19.62, 83.40), "Bauxite hill sacred to the Dongria Kondh; their gram sabhas rejected mining in 2013.", mineral="Bauxite", status="Mining rejected", wiki="Niyamgiri"),
    P("Amarkantak–Maikal bauxite", "Madhya Pradesh", (22.68, 81.75), "Bauxite on the Maikal hills (MP–Chhattisgarh).", mineral="Bauxite", wiki="Amarkantak"),
    P("Lohardaga bauxite", "Jharkhand", (23.43, 84.68), "Chotanagpur plateau bauxite.", mineral="Bauxite", wiki="Lohardaga"),
    P("Malanjkhand copper", "Madhya Pradesh", (22.02, 80.70), "India's largest copper mine (Hindustan Copper), in Balaghat.", mineral="Copper", wiki="Malanjkhand Copper Project"),
    P("Khetri copper", "Rajasthan", (28.00, 75.80), "Khetri–Singhana copper belt in Jhunjhunu.", mineral="Copper", wiki="Khetri Copper Complex"),
    P("Singhbhum copper belt", "Jharkhand", (22.58, 86.45), "Copper around Ghatsila and Mosabani.", mineral="Copper", wiki="Ghatsila"),
    P("Rampura Agucha zinc–lead", "Rajasthan", (25.83, 74.73), "One of the world's largest zinc mines (Hindustan Zinc), Bhilwara district.", mineral="Zinc, lead", wiki="Rampura Agucha mine"),
    P("Zawar zinc–lead", "Rajasthan", (24.35, 73.70), "Zinc mined here since ancient times; Zawar was among the first places to smelt zinc.", mineral="Zinc, lead", wiki="Zawar mines"),
    P("Sindesar Khurd zinc–lead", "Rajasthan", (25.20, 74.10), "Large underground zinc-lead-silver mine in Rajsamand.", mineral="Zinc, lead, silver", wiki="Sindesar Khurd mine"),
    P("Hutti gold mine", "Karnataka", (16.20, 76.66), "India's main working gold mine (Raichur district).", mineral="Gold", wiki="Hutti Gold Mines"),
    P("Kolar Gold Fields", "Karnataka", (12.95, 78.27), "Among the deepest gold mines in the world; closed in 2001.", mineral="Gold", status="Closed 2001", wiki="Kolar Gold Fields"),
    P("Sukinda chromite", "Odisha", (21.00, 85.80), "Holds nearly all of India's chromite; badly polluted by hexavalent chromium.", mineral="Chromite", wiki="Sukinda"),
    P("Degana tungsten", "Rajasthan", (26.90, 74.32), "India's only notable tungsten (wolframite) deposit, Nagaur district.", mineral="Tungsten", wiki="Degana"),
    P("Bastar tin", "Chhattisgarh", (18.90, 81.35), "Chhattisgarh is India's only tin-producing state (Dantewada–Sukma).", mineral="Tin (cassiterite)", wiki="Dantewada district"),
]

OTHER_MINERALS = [  # non-metallic and atomic minerals
    P("Koderma mica belt", "Jharkhand", (24.47, 85.60), "Historic mica belt (with Giridih), once the world's mica capital; mica-mining child labour is a known concern.", mineral="Mica", wiki="Koderma"),
    P("Nellore mica belt", "Andhra Pradesh", (14.15, 79.85), "Mica around Gudur, Nellore district.", mineral="Mica", wiki="Gudur"),
    P("Jaduguda uranium mine", "Jharkhand", (22.65, 86.35), "India's first uranium mine (1967), run by UCIL.", mineral="Uranium", wiki="Jaduguda Uranium Mine"),
    P("Tummalapalle uranium", "Andhra Pradesh", (14.33, 78.27), "Among the largest uranium reserves found in India (low grade), Kadapa district.", mineral="Uranium", wiki="Tummalapalle Uranium Mine"),
    P("Domiasiat uranium", "Meghalaya", (25.35, 91.25), "High-grade sandstone uranium; mining opposed by local Khasi groups.", mineral="Uranium", status="Not mined", wiki="Domiasiat"),
    P("Chavara mineral sands", "Kerala", (8.99, 76.53), "Beach sands with monazite (thorium), ilmenite and rutile; Indian Rare Earths plant.", mineral="Monazite (thorium), ilmenite", wiki="Chavara"),
    P("Manavalakurichi mineral sands", "Tamil Nadu", (8.155, 77.31), "Monazite-rich beach sands near Kanyakumari.", mineral="Monazite (thorium), garnet"),
    P("Chatrapur (OSCOM) mineral sands", "Odisha", (19.35, 85.00), "Beach-sand rare-earth complex in Ganjam.", mineral="Monazite, ilmenite", wiki="Chatrapur"),
    P("Majhgawan diamond mine", "Madhya Pradesh", (24.70, 80.05), "India's only working diamond mine (NMDC), near Panna.", mineral="Diamond", wiki="Majhgawan mine"),
    P("Reasi lithium", "Jammu & Kashmir", (33.08, 74.83), "5.9 million tonnes of inferred lithium ore reported at Salal-Haimana in 2023; not yet mined.", mineral="Lithium", status="Exploration", wiki="Reasi district"),
    P("Jhamarkotra rock phosphate", "Rajasthan", (24.48, 73.85), "India's main rock phosphate mine (fertiliser raw material), near Udaipur.", mineral="Rock phosphate", wiki="Jhamarkotra"),
    P("Bikaner–Nagaur gypsum", "Rajasthan", (27.60, 73.50), "Rajasthan supplies most of India's gypsum.", mineral="Gypsum", wiki="Bikaner"),
    P("Makrana marble", "Rajasthan", (27.04, 74.72), "White marble used in the Taj Mahal and the Victoria Memorial.", mineral="Marble", wiki="Makrana"),
]

OIL_GAS = [
    P("Digboi oil field", "Assam", (27.39, 95.62), "Oil struck in 1889; Asia's oldest working refinery (1901) is here.", mineral="Crude oil", wiki="Digboi"),
    P("Naharkatiya–Moran oil fields", "Assam", (27.29, 95.33), "Upper Assam fields linked by pipeline to the Barauni refinery.", mineral="Crude oil, gas", wiki="Naharkatia"),
    P("Ankleshwar oil field", "Gujarat", (21.63, 73.00), "First major oil find of independent India (1958–60).", mineral="Crude oil", wiki="Ankleshwar"),
    P("Cambay (Khambhat) basin", "Gujarat", (22.30, 72.62), "Onshore oil and gas around Kalol and Mehsana.", mineral="Crude oil, gas", wiki="Kalol, Gandhinagar"),
    P("Barmer basin (Mangala)", "Rajasthan", (25.75, 71.40), "Mangala field (2004) was India's largest onshore oil find in two decades.", mineral="Crude oil", wiki="Mangala Area"),
    P("Mumbai High (offshore)", "Maharashtra", (19.40, 71.30), "India's largest oil field, 160 km off Mumbai, found in 1974.", mineral="Crude oil, gas", wiki="Mumbai High Field"),
    P("Krishna–Godavari basin (KG-D6)", "Andhra Pradesh", (16.30, 82.40), "Deep-water gas field in the Bay of Bengal off the Godavari delta.", mineral="Natural gas"),
    P("Cauvery basin", "Tamil Nadu", (10.85, 79.70), "Onshore and shallow offshore oil and gas around Narimanam and Kuthalam.", mineral="Crude oil, gas"),
]

# ----------------------------------------------------------------------------- crops
# One point per main growing region. `states`: main producing states (not ranked: the order changes from year to
# year in the Ministry of Agriculture estimates). `grows`: growing conditions, as taught in NCERT geography.
def C(crop, season, grows, states, desc, regions):
    return [P(f"{crop} — {reg}", st, ll, desc, crop=crop, season=season, grows=grows, major_states=states, region=reg) for reg, st, ll in regions]


FOOD_CROPS = (
    C("Rice", "Kharif (also rabi in the south and east)", "Above 25 °C; over 100 cm rain, or irrigation; clayey alluvial soil",
      "West Bengal, Uttar Pradesh, Punjab, Andhra Pradesh, Telangana, Odisha, Chhattisgarh, Tamil Nadu",
      "India's main staple; India is the world's largest rice exporter.",
      [("Ganga delta (Bardhaman)", "West Bengal", (23.24, 87.86)), ("Punjab plains (irrigated)", "Punjab", (30.90, 75.85)),
       ("Krishna–Godavari delta", "Andhra Pradesh", (16.70, 81.40)), ("Kaveri delta, 'rice bowl of Tamil Nadu'", "Tamil Nadu", (10.79, 79.30)),
       ("Chhattisgarh plain, 'rice bowl of India'", "Chhattisgarh", (21.25, 81.63)), ("Kuttanad (farming below sea level)", "Kerala", (9.40, 76.42))])
    + C("Wheat", "Rabi", "Cool growing season (10–15 °C) and warm, dry ripening; 50–75 cm rain or irrigation; loamy soil",
        "Uttar Pradesh, Madhya Pradesh, Punjab, Haryana, Rajasthan", "Second staple; heart of the Green Revolution.",
        [("Punjab–Haryana plains", "Punjab", (30.25, 75.84)), ("Western Uttar Pradesh", "Uttar Pradesh", (28.98, 77.70)),
         ("Malwa plateau (Sharbati wheat)", "Madhya Pradesh", (23.20, 77.08)), ("Ganganagar (canal-irrigated)", "Rajasthan", (29.90, 73.88))])
    + C("Maize", "Kharif (rabi in Bihar)", "21–27 °C; 50–100 cm rain; well-drained alluvial or red soil",
        "Karnataka, Madhya Pradesh, Maharashtra, Bihar, Telangana", "Food and fodder crop, now also for ethanol.",
        [("Davanagere", "Karnataka", (14.46, 75.92)), ("Chhindwara", "Madhya Pradesh", (22.06, 78.94)), ("Purnia (rabi maize)", "Bihar", (25.78, 87.47))])
    + C("Jowar (sorghum)", "Kharif and rabi", "Dry; 30–100 cm rain; black and loamy soil", "Maharashtra, Karnataka, Telangana",
        "Millet ('Shree Anna'); 2023 was the International Year of Millets, proposed by India.", [("Solapur", "Maharashtra", (17.66, 75.90))])
    + C("Bajra (pearl millet)", "Kharif", "Hot, dry; 40–50 cm rain; sandy and shallow black soil", "Rajasthan, Uttar Pradesh, Haryana, Gujarat",
        "Hardiest millet; India is the world's largest producer.", [("Western Rajasthan", "Rajasthan", (26.30, 73.00))])
    + C("Ragi (finger millet)", "Kharif", "Dry; red, black and sandy soil", "Karnataka, Tamil Nadu, Uttarakhand",
        "Millet rich in calcium and iron.", [("Southern Karnataka", "Karnataka", (13.13, 77.80))])
    + C("Gram (chickpea)", "Rabi", "Cool, dry; 40–45 cm rain; loamy soil", "Madhya Pradesh, Maharashtra, Rajasthan",
        "India's largest pulse crop; pulses fix nitrogen and restore soil fertility.", [("Vidisha", "Madhya Pradesh", (23.52, 77.81))])
    + C("Tur (arhar, pigeon pea)", "Kharif", "Warm; 60–65 cm rain; grown on black soil, often intercropped", "Maharashtra, Karnataka",
        "Main kharif pulse.", [("Kalaburagi, the 'tur bowl'", "Karnataka", (17.33, 76.83)), ("Latur", "Maharashtra", (18.40, 76.57))])
)

CASH_CROPS = (
    C("Sugarcane", "Planted Jan–Mar (also Oct); a year-long crop", "21–27 °C, hot humid; 75–100 cm rain; deep loamy soil",
      "Uttar Pradesh, Maharashtra, Karnataka", "India is the world's second largest producer; also feeds the ethanol-blending programme.",
      [("Western Uttar Pradesh", "Uttar Pradesh", (29.47, 77.70)), ("Kolhapur–Pune belt", "Maharashtra", (16.70, 74.24)), ("Belagavi", "Karnataka", (15.85, 74.50))])
    + C("Cotton", "Kharif", "21–30 °C; 210 frost-free days; 50–100 cm rain; black (regur) soil", "Gujarat, Maharashtra, Telangana",
        "India is among the top two producers; Bt cotton is India's only approved GM crop.",
        [("Vidarbha", "Maharashtra", (20.39, 78.13)), ("Saurashtra", "Gujarat", (22.30, 70.80)), ("Adilabad", "Telangana", (19.67, 78.53)), ("Malwa cotton belt", "Punjab", (30.21, 74.95))])
    + C("Jute", "Kharif", "Hot, humid; over 150 cm rain; flood-renewed alluvium of deltas", "West Bengal, Bihar, Assam",
        "'Golden fibre'; India is the world's largest producer.",
        [("Hooghly basin (Nadia–Murshidabad)", "West Bengal", (23.40, 88.50)), ("Purnia", "Bihar", (25.80, 87.55)), ("Nagaon", "Assam", (26.35, 92.68))])
    + C("Groundnut", "Kharif (rabi in the south)", "Warm; 50–75 cm rain; sandy loam", "Gujarat, Rajasthan, Andhra Pradesh, Tamil Nadu",
        "Main oilseed of India.", [("Junagadh (Saurashtra)", "Gujarat", (21.52, 70.46)), ("Anantapur", "Andhra Pradesh", (14.68, 77.60))])
    + C("Rapeseed and mustard", "Rabi", "Cool, dry; light irrigation; loamy soil", "Rajasthan, Madhya Pradesh, Haryana, Uttar Pradesh",
        "Second oilseed; Rajasthan leads production.", [("Bharatpur", "Rajasthan", (27.20, 77.50))])
    + C("Soybean", "Kharif", "Warm, moist; 60–65 cm rain; black soil", "Madhya Pradesh, Maharashtra, Rajasthan",
        "MP is called the 'soya state'.", [("Malwa (Indore–Ujjain)", "Madhya Pradesh", (22.72, 75.86))])
    + C("Tobacco", "Rabi", "Warm; 50–100 cm rain; light sandy soil", "Andhra Pradesh, Gujarat, Karnataka",
        "Virginia (FCV) tobacco from Andhra; bidi tobacco from Gujarat.", [("Prakasam–Guntur", "Andhra Pradesh", (15.90, 80.00)), ("Kheda–Anand", "Gujarat", (22.56, 72.95))])
)

PLANTATION_CROPS = (
    C("Tea", "Plantation (perennial)", "Warm, moist, frost-free; 150–300 cm rain; well-drained hill slopes with acidic soil",
      "Assam, West Bengal, Tamil Nadu, Kerala", "Introduced by the British (1830s–40s); India is the world's second largest producer.",
      [("Upper Assam (Dibrugarh)", "Assam", (27.47, 94.90)), ("Darjeeling (GI)", "West Bengal", (27.04, 88.26)), ("Nilgiris", "Tamil Nadu", (11.40, 76.70)),
       ("Munnar", "Kerala", (10.09, 77.06)), ("Kangra valley", "Himachal Pradesh", (32.10, 76.40))])
    + C("Coffee", "Plantation (perennial)", "15–28 °C, shade-grown on hill slopes; 150–250 cm rain; no frost", "Karnataka, Kerala, Tamil Nadu",
        "Karnataka grows about 70% of India's coffee; Arabica and Robusta.",
        [("Chikkamagaluru (Baba Budan hills, first coffee)", "Karnataka", (13.32, 75.77)), ("Kodagu", "Karnataka", (12.42, 75.74)),
         ("Wayanad", "Kerala", (11.60, 76.08)), ("Araku valley (tribal, organic)", "Andhra Pradesh", (18.33, 82.87))])
    + C("Rubber", "Plantation (perennial)", "Hot, humid equatorial; over 200 cm rain; laterite soil", "Kerala, Tripura, Karnataka",
        "Kerala produces most of India's natural rubber; Tripura is second.", [("Kottayam", "Kerala", (9.59, 76.52)), ("West Tripura", "Tripura", (23.84, 91.40))])
    + C("Coconut", "Plantation (perennial)", "Hot, humid coastal; sandy loam", "Kerala, Karnataka, Tamil Nadu, Andhra Pradesh",
        "Kerala means 'land of coconuts'.", [("Kerala coast", "Kerala", (10.50, 76.15)), ("Pollachi", "Tamil Nadu", (10.66, 77.01)), ("Tiptur (Tumakuru)", "Karnataka", (13.26, 76.48))])
    + C("Black pepper", "Plantation (perennial vine)", "Hot, humid, shaded hills; over 200 cm rain", "Karnataka, Kerala",
        "'Black gold' that drew traders to the Malabar coast.", [("Idukki and Wayanad", "Kerala", (9.85, 76.97)), ("Kodagu–Hassan", "Karnataka", (12.80, 75.80))])
    + C("Cardamom", "Plantation (perennial)", "Cool, shaded, humid hills", "Kerala (small cardamom), Sikkim (large cardamom)",
        "'Queen of spices'.", [("Cardamom Hills, Idukki", "Kerala", (9.75, 77.15)), ("Sikkim (large cardamom)", "Sikkim", (27.33, 88.60))])
    + C("Saffron", "Planted Jul–Aug, flowers Oct–Nov", "Cold, dry winters; karewa soils", "Jammu & Kashmir",
        "Kashmir saffron is GI-tagged; Pampore is India's saffron town.", [("Pampore", "Jammu & Kashmir", (34.02, 74.93))])
    + C("Apple", "Temperate fruit", "Cold winters with chilling hours; hill slopes", "Jammu & Kashmir, Himachal Pradesh",
        "Apples were brought to Himachal by Samuel Stokes in 1916; J&K produces most of India's apples.",
        [("Sopore–Baramulla", "Jammu & Kashmir", (34.30, 74.47)), ("Shimla–Kinnaur", "Himachal Pradesh", (31.25, 77.60))])
    + C("Mango", "Summer fruit", "Tropical; dry spell before flowering", "Uttar Pradesh, Andhra Pradesh, Karnataka, Bihar",
        "India grows about 40% of the world's mangoes.", [("Malihabad (Dasheri)", "Uttar Pradesh", (26.92, 80.72)), ("Ratnagiri (Alphonso, GI)", "Maharashtra", (16.99, 73.30))])
    + C("Orange", "Winter fruit", "Subtropical; black soil with irrigation", "Maharashtra, Madhya Pradesh", "Nagpur oranges are GI-tagged.", [("Nagpur", "Maharashtra", (21.15, 79.09))])
    + C("Banana", "Year-round", "Hot, humid; irrigated", "Andhra Pradesh, Gujarat, Maharashtra, Tamil Nadu", "India is the world's largest banana producer.", [("Jalgaon, 'banana city'", "Maharashtra", (21.00, 75.56))])
)
