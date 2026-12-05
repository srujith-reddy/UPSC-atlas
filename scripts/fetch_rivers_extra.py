"""River ways for curated rivers missing from the PBF extract (added after it was made, or named differently).
Output: data/raw/rivers_extra.geojson (LineStrings with name), read by build_data.build_rivers."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fetch_osm2 import overpass  # noqa: E402
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# curated name -> (OSM name regex, bbox S,W,N,E)
EXTRA = {
    "Nandakini": ("^Nandakini", "30.0,79.2,30.5,79.8"),
    "Kali (Karnataka)": ("^(Kali|Kali River|Kalinadi|Kali Nadi)$", "14.6,74.0,15.6,74.9"),
    "Tamsa (Tons)": ("^(Tamsa|Tamsa River|Tons|Tons River)$", "24.6,80.8,25.6,82.2"),
}
feats = []
for name, (rx, bb) in EXTRA.items():
    els = overpass(f'[out:json][timeout:180];(way["waterway"="river"]["name"~"{rx}",i]({bb});'
                   f'way["waterway"="river"]["name:en"~"{rx}",i]({bb}););out geom qt;', name)
    for e in els:
        if len(e.get("geometry", [])) < 2:
            continue
        feats.append({"type": "Feature", "properties": {"name": name, "name:en": name, "osm": f"w{e['id']}",
                                                        "osm_name": e.get("tags", {}).get("name", "")},
                      "geometry": {"type": "LineString", "coordinates": [[g["lon"], g["lat"]] for g in e["geometry"]]}})
    print(name, len(els), "ways", flush=True)
json.dump({"type": "FeatureCollection", "features": feats},
          open(os.path.join(ROOT, "data", "raw", "rivers_extra.geojson"), "w", encoding="utf8"), ensure_ascii=False)
