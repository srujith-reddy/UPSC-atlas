"""Second-chance lookup for curated points that had no Overpass name match.
Queries OSM Nominatim (1 request/second, per its usage policy) and caches raw results."""
import json, os, sys, time, urllib.parse, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "raw", "nominatim.json")

cache = json.load(open(OUT, encoding="utf8")) if os.path.exists(OUT) else {}
cov = json.load(open(os.path.join(ROOT, "data", "coverage.json"), encoding="utf8"))
names = [x[0] for k in ("passes", "dams", "peaks") for x in cov[k] if x[1] == "approx"]
extra = {"Phawngpui (Blue Mountain)": "Phawngpui", "Dzükou / Japfü": "Japfu", "Nagarjuna Sagar Dam": "Nagarjuna Sagar Dam"}
for n in names:
    q = extra.get(n, n)
    if q in cache:
        continue
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
        {"q": q, "format": "jsonv2", "limit": 5, "countrycodes": "in,cn,pk,np"})
    req = urllib.request.Request(url, headers={"User-Agent": "upsc-atlas-build/0.1"})
    with urllib.request.urlopen(req, timeout=30) as r:
        cache[q] = json.loads(r.read())
    print(q, [(x["name"], x["category"], x["type"], x["lat"], x["lon"]) for x in cache[q]][:3])
    time.sleep(1.1)
json.dump(cache, open(OUT, "w", encoding="utf8"), ensure_ascii=False)
