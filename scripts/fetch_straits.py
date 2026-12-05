"""Look up major straits/channels that Natural Earth lacks, via OSM Nominatim (cached, 1 request/s).
Output: data/raw/straits_nominatim.json"""
import json, os, time, urllib.parse, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "raw", "straits_nominatim.json")

# name, kind, approx (lat, lon) used only to accept the right OSM match, extra search terms
STRAITS = [
    ("Strait of Hormuz", "strait", (26.57, 56.25), ["Strait of Hormuz"]),
    ("Strait of Dover", "strait", (51.0, 1.45), ["Strait of Dover", "Pas de Calais"]),
    ("Bering Strait", "strait", (65.75, -168.75), ["Bering Strait"]),
    ("Sunda Strait", "strait", (-6.0, 105.85), ["Sunda Strait", "Selat Sunda"]),
    ("Lombok Strait", "strait", (-8.75, 115.75), ["Lombok Strait", "Selat Lombok"]),
    ("Ten Degree Channel", "channel", (10.0, 92.6), ["Ten Degree Channel"]),
    ("Nine Degree Channel", "channel", (9.0, 73.0), ["Nine Degree Channel"]),
    ("Eight Degree Channel", "channel", (7.8, 73.0), ["Eight Degree Channel"]),
    ("Duncan Passage", "channel", (11.0, 92.6), ["Duncan Passage"]),
    ("Coco Channel", "channel", (13.8, 93.1), ["Coco Channel"]),
    ("Strait of Messina", "strait", (38.2, 15.6), ["Strait of Messina", "Stretto di Messina"]),
    ("Strait of Otranto", "strait", (40.2, 19.0), ["Strait of Otranto"]),
    ("Strait of Bonifacio", "strait", (41.35, 9.25), ["Strait of Bonifacio", "Bouches de Bonifacio"]),
    ("Kerch Strait", "strait", (45.3, 36.6), ["Kerch Strait"]),
    ("Strait of Tiran", "strait", (27.97, 34.45), ["Strait of Tiran", "Straits of Tiran"]),
    ("Luzon Strait", "strait", (20.5, 121.0), ["Luzon Strait"]),  # Natural Earth's polygon for it is a broken sliver
]

if __name__ == "__main__":
    cache = json.load(open(OUT, encoding="utf8")) if os.path.exists(OUT) else {}
    for name, kind, ll, terms in STRAITS:
        for t in terms:
            if t in cache:
                continue
            url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
                {"q": t, "format": "jsonv2", "limit": 6, "polygon_geojson": 1, "polygon_threshold": 0.005})
            req = urllib.request.Request(url, headers={"User-Agent": "upsc-atlas-build/0.1"})
            with urllib.request.urlopen(req, timeout=60) as r:
                cache[t] = json.loads(r.read())
            print(t, [(x.get("name"), x["category"], x["type"], x["geojson"]["type"]) for x in cache[t]][:3])
            time.sleep(1.1)
    json.dump(cache, open(OUT, "w", encoding="utf8"), ensure_ascii=False)
