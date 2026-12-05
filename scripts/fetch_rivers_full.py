"""Complete the courses of rivers that cross India's borders (the India OSM extract cuts them at the border/LoC).

For each river: every OSM river relation with one of its names (Indian and foreign) inside a box around its basin,
with all member-way geometry. Cached per river in data/raw/rivers_full/<name>.json (Overpass JSON).
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fetch_osm as F  # noqa: E402
from fetch_osm2 import overpass  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "raw", "rivers_full")

# river -> (names of its course beyond India incl. the Indian name, bbox S,W,N,E covering the whole course)
TRANSBOUNDARY = {
    "Indus": (["Indus", "Indus River", "Sindhu", "Senge Zangbo", "Sênggê Zangbo", "Shiquan River"], "23.5,66.5,36.5,81.5"),
    "Jhelum": (["Jhelum", "Jhelum River", "Vitasta"], "29.0,71.0,35.0,76.0"),
    "Chenab": (["Chenab", "Chenab River", "Chandrabhaga"], "28.5,70.5,33.8,77.8"),
    "Ravi": (["Ravi", "Ravi River"], "29.5,71.0,33.0,77.2"),
    "Sutlej": (["Sutlej", "Satluj", "Sutlej River", "Satluj River", "Langqen Zangbo", "Xiangquan River"], "28.5,70.0,32.5,82.0"),
    "Shyok": (["Shyok", "Shyok River"], "34.5,75.0,36.0,78.5"),
    "Kishanganga": (["Kishanganga", "Kishan Ganga", "Neelum", "Neelum River", "Kishanganga River"], "34.0,73.0,35.2,75.5"),
    "Tawi": (["Tawi", "Tawi River"], "32.3,74.0,33.3,75.6"),
    "Ghaggar": (["Ghaggar", "Ghaggar River", "Ghaggar-Hakra", "Hakra"], "28.0,70.0,31.0,77.5"),
    "Ganga": (["Ganga", "Ganges", "Padma", "Padma River", "Meghna", "Meghna River"], "21.5,77.5,31.5,91.5"),
    "Brahmaputra": (["Brahmaputra", "Brahmaputra River", "Yarlung Tsangpo", "Yarlung Zangbo", "Yarlung Zangbo River",
                     "Siang", "Jamuna", "Jamuna River", "Meghna", "Meghna River", "Padma"], "21.5,81.5,31.5,97.5"),
    "Ghaghara": (["Ghaghara", "Karnali", "Karnali River", "Ghaghara River", "Sarayu"], "25.5,80.5,30.8,84.8"),
    "Gandak": (["Gandak", "Gandaki", "Narayani", "Gandaki River", "Kali Gandaki", "Gandak River"], "25.5,82.5,29.5,86.0"),
    "Kosi": (["Kosi", "Koshi", "Sapta Koshi", "Kosi River", "Koshi River", "Arun", "Arun River"], "25.2,85.5,29.0,88.5"),
    "Sharda": (["Sharda", "Sarda", "Mahakali", "Kali", "Mahakali River", "Sharda River"], "27.5,79.5,30.8,81.2"),
    "Rapti": (["Rapti", "Rapti River", "West Rapti"], "26.0,81.5,28.8,84.0"),
    "Bagmati": (["Bagmati", "Bagmati River"], "25.3,84.8,27.9,86.3"),
    "Mahananda": (["Mahananda", "Mahananda River"], "24.3,87.5,27.2,88.8"),
    "Teesta": (["Teesta", "Tista", "Teesta River"], "25.2,88.0,28.2,90.0"),
    "Subansiri": (["Subansiri", "Subansiri River"], "26.8,92.0,29.0,95.0"),
    "Lohit": (["Lohit", "Lohit River", "Zayul Chu", "Zayü River"], "27.5,95.0,29.8,98.5"),
    "Manas": (["Manas", "Manas River", "Drangme Chhu"], "26.0,90.0,28.3,92.0"),
    "Sankosh": (["Sankosh", "Sankosh River", "Puna Tsang Chhu", "Gongkosh"], "26.0,89.5,28.3,90.4"),
    "Torsa": (["Torsa", "Torsa River", "Amo Chu", "Amo Chhu"], "26.0,88.6,27.8,89.6"),
    "Raidak": (["Raidak", "Raidak River", "Wang Chu", "Wang Chhu"], "26.0,89.2,27.9,89.9"),
    "Jaldhaka": (["Jaldhaka", "Jaldhaka River", "Di Chu", "Dharla"], "25.5,88.6,27.4,89.8"),
    "Barak": (["Barak", "Barak River", "Surma", "Surma River", "Kushiyara", "Kushiyara River", "Meghna", "Meghna River"],
              "22.3,89.8,25.8,94.6"),
    "Gumti (Tripura)": (["Gumti", "Gomati River", "Gumti River"], "23.2,90.5,24.0,92.0"),
    "Kaladan": (["Kaladan", "Kaladan River", "Chhimtuipui", "Kissapnadi"], "20.0,92.2,23.5,93.6"),
    "Imphal": (["Imphal River", "Imphal Turel", "Manipur River"], "21.5,93.0,25.2,94.6"),
}


def main(which):
    os.makedirs(OUT, exist_ok=True)
    for name, (names, bbox) in TRANSBOUNDARY.items():
        if which and name not in which:
            continue
        path = os.path.join(OUT, re.sub(r"[^A-Za-z]", "", name) + ".json")
        if os.path.exists(path):
            continue
        rx = F.name_regex(names)
        q = f"""
[out:json][timeout:240];
( relation["waterway"="river"]["name"~"{rx}"]({bbox});
  relation["waterway"="river"]["name:en"~"{rx}"]({bbox});
  relation["type"="waterway"]["name:en"~"{rx}"]({bbox}); )->.r;
way(r.r)->.w;
( .r; .w; );
out geom qt;"""
        els = overpass(q, name)
        if not any(e["type"] == "relation" for e in els):
            # no river relation: fall back to the individually named river ways
            q2 = f"""
[out:json][timeout:240];
( way["waterway"="river"]["name"~"{rx}"]({bbox});
  way["waterway"="river"]["name:en"~"{rx}"]({bbox}); );
out geom qt;"""
            els = overpass(q2, name)
        json.dump({"elements": els}, open(path, "w", encoding="utf8"))
        print(f"{name}: {sum(1 for e in els if e['type']=='relation')} relations, {sum(1 for e in els if e['type']=='way')} ways", flush=True)


if __name__ == "__main__":
    main(sys.argv[1:])
