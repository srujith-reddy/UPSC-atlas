"""Large reservoirs/wetlands that OSM names differently from the usual name: the water polygon(s) at the known
position (Overpass is_in-style 'around' query). Output: data/raw/osm_reservoirs.json"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fetch_osm2 import overpass  # noqa: E402
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# lake name -> (lat, lon) of a point on open water
SPOTS = {"Krishna Raja Sagara": (12.43, 76.55), "Bargi Reservoir": (22.88, 80.05),
         "Shivsagar Lake (Koyna)": (17.55, 73.73), "Kanwar Lake (Kabartal)": (25.62, 86.13)}
out = {}
for name, (la, lo) in SPOTS.items():
    q = f"""[out:json][timeout:180];
( way["natural"~"^(water|wetland)$"](around:2500,{la},{lo}); relation["natural"~"^(water|wetland)$"](around:2500,{la},{lo});
  way["landuse"="reservoir"](around:2500,{la},{lo}); relation["landuse"="reservoir"](around:2500,{la},{lo}); );
out geom qt;"""
    out[name] = overpass(q, name)
    print(name, len(out[name]), [e.get("tags", {}).get("name") for e in out[name]][:8], flush=True)
json.dump(out, open(os.path.join(ROOT, "data", "raw", "osm_reservoirs.json"), "w", encoding="utf8"))
