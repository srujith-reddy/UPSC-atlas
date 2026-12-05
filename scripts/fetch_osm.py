"""Fetch raw OpenStreetMap data for the India atlas via the Overpass API.

Writes Overpass JSON into data/raw/osm_*.json. Re-run safely: existing files are skipped
unless --force is given.
"""
import json, os, sys, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from curated import RIVERS, LAKES  # noqa: E402

ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
]
# South Asia bbox that covers all of India's claimed territory (S,W,N,E)
BBOX = "6.0,67.5,37.5,97.6"
# Wider bbox for rivers that start/end outside India (Tibet, Pakistan, Bangladesh)
RIVER_BBOX = "5.0,60.0,38.5,100.0"


def esc(s):
    return s.replace("\\", "\\\\").replace('"', '\\"')


def name_regex(names):
    return "^(" + "|".join(esc(n).replace("(", "\\\\(").replace(")", "\\\\)") for n in names) + ")$"


QUERIES = {
    "protected": f"""
[out:json][timeout:600][maxsize:1073741824];
(
  nwr["boundary"="national_park"]["name"]({BBOX});
  nwr["boundary"="protected_area"]["name"~"National Park|Tiger|Biosphere|Sanctuary|Wetland|Ramsar|Marine|Conservation Reserve|Community Reserve",i]({BBOX});
  nwr["leisure"="nature_reserve"]["name"~"National Park|Tiger|Biosphere|Sanctuary|Wetland|Ramsar|Marine",i]({BBOX});
);
out geom qt;
""",
    "passes": f"""
[out:json][timeout:300];
( node["mountain_pass"="yes"]["name"]({BBOX}); node["natural"="saddle"]["name"]({BBOX}); );
out qt;
""",
    "dams": f"""
[out:json][timeout:300];
( nwr["waterway"~"^(dam|weir)$"]["name"]({BBOX}); );
out center qt;
""",
    "peaks": f"""
[out:json][timeout:300];
( node["natural"~"^(peak|volcano)$"]["name"]({BBOX}); );
out qt;
""",
}


def lakes_query():
    names = sorted({n for l in LAKES for n in l["osm"]})
    rx = name_regex(names)
    return f"""
[out:json][timeout:600];
(
  nwr["natural"="water"]["name"~"{rx}"]({BBOX});
  nwr["natural"="wetland"]["name"~"{rx}"]({BBOX});
  nwr["water"]["name"~"{rx}"]({BBOX});
  relation["natural"="water"]["name:en"~"{rx}"]({BBOX});
);
out geom qt;
"""


def rivers_query():
    names = sorted({n for r in RIVERS for n in r["osm"]})
    rx = name_regex(names)
    return f"""
[out:json][timeout:900][maxsize:1073741824];
(
  relation["waterway"="river"]["name"~"{rx}"]({RIVER_BBOX});
  relation["waterway"="river"]["name:en"~"{rx}"]({RIVER_BBOX});
  relation["type"="waterway"]["name:en"~"{rx}"]({RIVER_BBOX});
  relation["type"="waterway"]["name"~"{rx}"]({RIVER_BBOX});
);
out geom qt;
"""


QUERIES["lakes"] = lakes_query()
QUERIES["rivers"] = rivers_query()


def run(name, q, force=False):
    out = os.path.join(RAW, f"osm_{name}.json")
    if os.path.exists(out) and not force:
        print(f"skip {name} (exists)")
        return
    data = urllib.parse.urlencode({"data": q}).encode()
    for attempt in range(40):
        ep = ENDPOINTS[(attempt + int(os.environ.get("EP_OFFSET", "0"))) % len(ENDPOINTS)]
        try:
            t = time.time()
            req = urllib.request.Request(ep, data=data, headers={"User-Agent": "upsc-atlas-build/0.1"})
            with urllib.request.urlopen(req, timeout=900) as r:
                body = r.read()
            js = json.loads(body)
            if js.get("remark") and "error" in js["remark"].lower():
                raise RuntimeError(js["remark"][:300])
            with open(out, "wb") as f:
                f.write(body)
            print(f"{name}: {len(js['elements'])} elements, {len(body)/1e6:.1f} MB, {time.time()-t:.0f}s via {ep}")
            return
        except Exception as e:  # noqa: BLE001
            print(f"{name}: attempt {attempt+1} failed on {ep}: {str(e)[:200]}")
            time.sleep(min(4 + 2 * attempt, 30))
    raise SystemExit(f"failed to fetch {name}")




# ----------------------------------------------------------------------------- chunked fetching
# The public Overpass servers time out on the big combined queries, so these split the work into
# many small queries and merge the results (deduplicated by element type + id).
def tiles(n_lat=3, n_lon=3):
    s, w, n, e = map(float, BBOX.split(","))
    for i in range(n_lat):
        for j in range(n_lon):
            yield (f"{s + (n - s) * i / n_lat:.3f},{w + (e - w) * j / n_lon:.3f},"
                   f"{s + (n - s) * (i + 1) / n_lat:.3f},{w + (e - w) * (j + 1) / n_lon:.3f}")


def chunked_queries(name):
    if name == "protected":
        for bb in tiles():
            yield f"""
[out:json][timeout:240];
(
  nwr["boundary"="national_park"]["name"]({bb});
  nwr["boundary"="protected_area"]["name"~"National Park|Tiger|Biosphere|Sanctuary|Wetland|Ramsar|Marine|Conservation Reserve|Community Reserve",i]({bb});
  nwr["leisure"="nature_reserve"]["name"~"National Park|Tiger|Biosphere|Sanctuary|Wetland|Ramsar|Marine",i]({bb});
);
out geom qt;
"""
    elif name == "rivers":
        for i in range(0, len(RIVERS), 3):
            rx = name_regex(sorted({n for r in RIVERS[i:i + 3] for n in r["osm"]}))
            yield f"""
[out:json][timeout:240];
(
  relation["waterway"="river"]["name"~"{rx}"]({RIVER_BBOX});
  relation["waterway"="river"]["name:en"~"{rx}"]({RIVER_BBOX});
);
out geom qt;
"""
    elif name == "lakes":
        for i in range(0, len(LAKES), 6):
            rx = name_regex(sorted({n for l in LAKES[i:i + 6] for n in l["osm"]}))
            yield f"""
[out:json][timeout:240];
(
  nwr["natural"~"^(water|wetland)$"]["name"~"{rx}"]({BBOX});
  nwr["water"]["name"~"{rx}"]({BBOX});
  nwr["natural"="water"]["name:en"~"{rx}"]({BBOX});
);
out geom qt;
"""


def run_chunked(name, force=False):
    out = os.path.join(RAW, f"osm_{name}.json")
    if os.path.exists(out) and not force:
        print(f"skip {name} (exists)")
        return
    seen, elements = set(), []
    qs = list(chunked_queries(name))
    for k, q in enumerate(qs):
        part = os.path.join(RAW, f"part_{name}_{k}.json")
        if not os.path.exists(part):
            run(f"__tmp", q, force=True)
            os.replace(os.path.join(RAW, "osm___tmp.json"), part)
        for e in load_json(part)["elements"]:
            key = (e["type"], e["id"])
            if key not in seen:
                seen.add(key)
                elements.append(e)
        print(f"  {name}: chunk {k + 1}/{len(qs)} done, {len(elements)} elements so far")
    with open(out, "w", encoding="utf8") as f:
        json.dump({"elements": elements}, f)
    print(f"{name}: {len(elements)} elements merged")


def load_json(p):
    with open(p, encoding="utf8") as f:
        return json.load(f)


if __name__ == "__main__":
    force = "--force" in sys.argv
    which = [a for a in sys.argv[1:] if not a.startswith("--")] or list(QUERIES)
    for k in which:
        if k in ("protected", "rivers", "lakes"):
            run_chunked(k, force)
        else:
            run(k, QUERIES[k], force)
