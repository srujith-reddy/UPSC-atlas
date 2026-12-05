"""Fetch named glacier outlines (natural=glacier) for the curated glacier list. Output: data/raw/osm_glaciers.json"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fetch_osm as F  # noqa: E402
from fetch_osm2 import overpass  # noqa: E402
from curated import GLACIERS  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rx = F.name_regex(sorted({n for g in GLACIERS for n in g[2]}))
q = f"""
[out:json][timeout:240];
( way["natural"="glacier"]["name"~"{rx}",i](26.5,72.5,37.2,97.5);
  relation["natural"="glacier"]["name"~"{rx}",i](26.5,72.5,37.2,97.5);
  way["natural"="glacier"]["name:en"~"{rx}",i](26.5,72.5,37.2,97.5);
  relation["natural"="glacier"]["name:en"~"{rx}",i](26.5,72.5,37.2,97.5); );
out geom qt;"""
els = overpass(q, "glaciers")
json.dump({"elements": els}, open(os.path.join(ROOT, "data", "raw", "osm_glaciers.json"), "w", encoding="utf8"))
print("glaciers:", len(els), sorted({e.get("tags", {}).get("name:en") or e.get("tags", {}).get("name") or "" for e in els}))
