"""Second/third-chance positions for passes, peaks, dams and glaciers still marked 'approx' after OSM matching.

1. Glaciers: Nominatim search (natural=glacier) with polygon output -> data/raw/nominatim_glaciers.json
2. Everything: Wikipedia article coordinates via generator=search + prop=coordinates -> data/raw/wiki_coords.json
Polite: 1.1 s between Nominatim calls, 3 s between Wikipedia calls; results cached.
"""
import json, os, sys, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw")
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import curated as C  # noqa: E402

UA = {"User-Agent": "upsc-atlas-build/0.1 (educational map project)"}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return json.loads(r.read())


def approx_items():
    cov = json.load(open(os.path.join(ROOT, "data", "coverage.json"), encoding="utf8"))
    names = {k: {x[0] for x in cov.get(k, []) if x[1] == "approx"} for k in ("passes", "peaks", "dams", "glaciers")}
    items = []
    for name, region, osm, ll in C.PASSES:
        if name in names["passes"]:
            items.append(("passes", name, ll, f"{osm[0]} pass"))
    for name, rng, region, osm, ll in C.PEAKS:
        if name in names["peaks"]:
            items.append(("peaks", name, ll, f"{osm[0]} mountain"))
    for name, river, state, rx, ll in C.DAMS:
        if name in names["dams"]:
            items.append(("dams", name, ll, name))
    for name, region, osm, ll in C.GLACIERS:
        if name in names["glaciers"]:
            items.append(("glaciers", name, ll, name))
    return items


def main():
    items = approx_items()
    print(len(items), "approximate items")
    ng_path = os.path.join(RAW, "nominatim_glaciers.json")
    ng = json.load(open(ng_path, encoding="utf8")) if os.path.exists(ng_path) else {}
    for kind, name, ll, q in items:
        if kind != "glaciers" or name in ng:
            continue
        url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
            {"q": name, "format": "jsonv2", "limit": 5, "polygon_geojson": 1, "polygon_threshold": 0.0003,
             "countrycodes": "in"})
        ng[name] = get(url)
        print("nominatim", name, [(x.get("name"), x["category"], x["type"], x["geojson"]["type"]) for x in ng[name]][:3])
        time.sleep(1.1)
    json.dump(ng, open(ng_path, "w", encoding="utf8"), ensure_ascii=False)

    wc_path = os.path.join(RAW, "wiki_coords.json")
    wc = json.load(open(wc_path, encoding="utf8")) if os.path.exists(wc_path) else {}
    for kind, name, ll, q in items:
        if name in wc:
            continue
        url = "https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode(
            {"action": "query", "generator": "search", "gsrsearch": q, "gsrlimit": 5, "prop": "coordinates",
             "coprimary": "primary", "format": "json"})
        for attempt in range(4):
            try:
                d = get(url)
                break
            except Exception as e:  # noqa: BLE001
                print("retry", name, e)
                time.sleep(20 * (attempt + 1))
        else:
            continue
        pages = sorted(d.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 99))
        wc[name] = [{"title": p["title"], "lat": p["coordinates"][0]["lat"], "lon": p["coordinates"][0]["lon"]}
                    for p in pages if p.get("coordinates")]
        print("wiki", name, [(x["title"], round(x["lat"], 3), round(x["lon"], 3)) for x in wc[name]][:3], flush=True)
        json.dump(wc, open(wc_path, "w", encoding="utf8"), ensure_ascii=False)
        time.sleep(3)


if __name__ == "__main__":
    main()
