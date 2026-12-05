"""Per-feature OSM fetch for lakes and rivers: one small query per item, cached.
Much lighter on the public Overpass servers than one big name-regex query."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fetch_osm as F  # noqa: E402
from fetch_osm2 import overpass, cached  # noqa: E402
from curated import LAKES, RIVERS  # noqa: E402
from build_data import RIVER_HINTS  # noqa: E402

RAW = F.RAW
EXTRA_LAKES = [  # Ramsar sites whose official polygon is missing; looked up as water bodies
    ("Surinsar", (32.70, 75.15)), ("Mansar", (32.70, 75.15)), ("Hokersar", (34.10, 74.70)), ("Hokera", (34.10, 74.70)),
    ("Kanjli", (31.42, 75.37)), ("Ropar", (30.98, 76.52)), ("East Kolkata Wetlands", (22.55, 88.45)),
    ("East Calcutta Wetlands", (22.55, 88.45)), ("Lower Lake", (23.25, 77.4)),
]


def bbox(ll, d):
    return f"{ll[0]-d:.3f},{ll[1]-d:.3f},{ll[0]+d:.3f},{ll[1]+d:.3f}"


def slug(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def fetch_lakes():
    items = [(n, l["ll"]) for l in LAKES for n in l["osm"]] + EXTRA_LAKES
    seen, merged = set(), []
    for i, (name, ll) in enumerate(items):
        rx = F.name_regex([name])
        els = cached(f"lake_{slug(name)}", lambda rx=rx, ll=ll: overpass(f"""
[out:json][timeout:60];
( nwr["natural"~"^(water|wetland)$"]["name"~"{rx}",i]({bbox(ll, 0.6)});
  nwr["water"]["name"~"{rx}",i]({bbox(ll, 0.6)});
  nwr["natural"]["name:en"~"{rx}",i]({bbox(ll, 0.6)}); );
out geom qt;""", "lake"))
        for e in els:
            if (e["type"], e["id"]) not in seen:
                seen.add((e["type"], e["id"]))
                merged.append(e)
        print(f"  lakes {i+1}/{len(items)} {name}: {len(els)}")
    json.dump({"elements": merged}, open(os.path.join(RAW, "osm_lakes.json"), "w", encoding="utf8"))
    print(f"lakes: wrote {len(merged)} elements")


def fetch_rivers():
    seen, merged = set(), []
    for i, r in enumerate(RIVERS):
        rx = F.name_regex(r["osm"])
        hint = RIVER_HINTS.get(r["name"])
        area = bbox(hint, 4.0) if hint else F.RIVER_BBOX
        els = cached(f"river_{slug(r['name'])}", lambda rx=rx, area=area: overpass(f"""
[out:json][timeout:120];
( relation["waterway"="river"]["name"~"{rx}"]({area});
  relation["waterway"="river"]["name:en"~"{rx}"]({area}); );
out geom qt;""", "river"))
        for e in els:
            if (e["type"], e["id"]) not in seen:
                seen.add((e["type"], e["id"]))
                merged.append(e)
        print(f"  rivers {i+1}/{len(RIVERS)} {r['name']}: {len(els)} relations")
    json.dump({"elements": merged}, open(os.path.join(RAW, "osm_rivers.json"), "w", encoding="utf8"))
    print(f"rivers: wrote {len(merged)} elements")


if __name__ == "__main__":
    which = sys.argv[1:] or ["lakes", "rivers"]
    if "lakes" in which:
        fetch_lakes()
    if "rivers" in which:
        fetch_rivers()
