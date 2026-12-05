"""Second-chance lake outlines from Nominatim (polygon output) for lakes still 'approx' in data/coverage.json.
Output: data/raw/nominatim_lakes.json. Polite: 1.1 s between calls, results cached."""
import json, os, sys, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw")
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import curated as C  # noqa: E402

UA = {"User-Agent": "upsc-atlas-build/0.1 (educational map project)"}
cov = json.load(open(os.path.join(ROOT, "data", "coverage.json"), encoding="utf8"))
approx = {x[0] for x in cov["lakes"] if x[1] == "approx"}
path = os.path.join(RAW, "nominatim_lakes.json")
out = json.load(open(path, encoding="utf8")) if os.path.exists(path) else {}
for l in C.LAKES:
    if l["name"] not in approx or l["name"] in out:
        continue
    res = []
    for q in l["osm"][:3]:
        url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
            {"q": q, "format": "jsonv2", "limit": 5, "polygon_geojson": 1, "polygon_threshold": 0.0002, "countrycodes": "in"})
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
            res += json.loads(r.read())
        time.sleep(1.1)
        if any(x["geojson"]["type"] in ("Polygon", "MultiPolygon") for x in res):
            break
    out[l["name"]] = res
    print(l["name"], [(x.get("name"), x["category"], x["type"], x["geojson"]["type"]) for x in res][:3], flush=True)
    json.dump(out, open(path, "w", encoding="utf8"), ensure_ascii=False)
