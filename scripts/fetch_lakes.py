"""Fetch outlines of curated lakes not found in the PBF extract (natural=water / wetland, landuse=reservoir).
Output: data/raw/osm_lakes_more.json (Overpass JSON) -> converted to .geojson by build_data.py."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fetch_osm as F  # noqa: E402
from fetch_osm2 import overpass  # noqa: E402
from curated import LAKES  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw")
have = set()
pbf = os.path.join(RAW, "pbf_lakes.geojson")
if os.path.exists(pbf):
    for f in json.load(open(pbf, encoding="utf8"))["features"]:
        have |= {(f["properties"].get(k) or "").lower() for k in ("name", "name:en")}
names = sorted({n for l in LAKES if not any(x.lower() in have for x in l["osm"]) for n in l["osm"]})
print(len(names), "names to fetch")
rx = F.name_regex(names)
BB = "6.5,68.0,37.2,97.5"
q = f"""
[out:json][timeout:600][maxsize:1073741824];
( way["natural"~"^(water|wetland)$"]["name"~"{rx}",i]({BB});
  relation["natural"~"^(water|wetland)$"]["name"~"{rx}",i]({BB});
  way["landuse"="reservoir"]["name"~"{rx}",i]({BB});
  relation["landuse"="reservoir"]["name"~"{rx}",i]({BB});
  way["natural"~"^(water|wetland)$"]["name:en"~"{rx}",i]({BB});
  relation["natural"~"^(water|wetland)$"]["name:en"~"{rx}",i]({BB}); );
out geom qt;"""
els = overpass(q, "lakes")
json.dump({"elements": els}, open(os.path.join(RAW, "osm_lakes_more.json"), "w", encoding="utf8"))
print("lakes:", len(els), sorted({e.get("tags", {}).get("name") for e in els if e.get("tags")})[:200])
