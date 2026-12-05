"""Extract protected areas, named lakes/wetlands and river lines from Geofabrik's India OSM extract.

Usage: python scripts/extract_pbf.py [path/to/india-latest.osm.pbf]
Default path: %LOCALAPPDATA%/upsc-atlas-cache/india-latest.osm.pbf (kept out of the synced project folder).
Writes data/raw/pbf_protected.geojson, pbf_lakes.geojson, pbf_rivers.geojson.
"""
import json, os, re, sys, time
import osmium
from shapely import wkb
from shapely.geometry import mapping

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from curated import LAKES, RIVERS  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw")
CACHE = os.path.join(os.environ.get("LOCALAPPDATA", ROOT), "upsc-atlas-cache")
PBF = sys.argv[1] if len(sys.argv) > 1 else os.path.join(CACHE, "india-latest.osm.pbf")

PA_NAME = re.compile(r"National ?Park|Tiger|Biosphere|Sanctuary|\bWLS\b|Wildlife|Bird|Wetland|Ramsar|Marine|"
                     r"Conservation Reserve|Community Reserve|Elephant Reserve|Lake|Sarovar|Beel|Jheel", re.I)
PA_SKIP = re.compile(r"Reserved? Forest|\bR\.?F\.?$|Protected Forest|\bPF\b|Village Forest|Unclassed", re.I)

EXTRA_LAKE_NAMES = ["Surinsar", "Mansar", "Hokersar", "Hokera", "Kanjli", "Ropar", "East Kolkata Wetlands",
                    "East Calcutta Wetlands", "Lower Lake", "Keoladeo", "Point Calimere", "Kodiakkarai"]
lake_names = {n.lower() for l in LAKES for n in l["osm"]} | {n.lower() for n in EXTRA_LAKE_NAMES}
river_names = {n.lower() for r in RIVERS for n in r["osm"]}

WATER_KEYS = (("natural", "water"), ("natural", "wetland"), ("water", None), ("landuse", "reservoir"))


def names(tags):
    return {tags.get(k, "").strip() for k in ("name", "name:en", "alt_name", "official_name") if tags.get(k)}


def main():
    if not os.path.exists(PBF):
        raise SystemExit(f"missing {PBF}")
    t0 = time.time()
    wkbf = osmium.geom.WKBFactory()
    os.makedirs(CACHE, exist_ok=True)
    idx = os.path.join(CACHE, "nodes.idx")
    if os.path.exists(idx):
        os.remove(idx)
    area_filter = osmium.filter.KeyFilter("boundary", "leisure", "natural", "water", "landuse")
    fp = (osmium.FileProcessor(PBF)
          .with_locations(osmium.index.create_map(f"sparse_file_array,{idx}"))
          .with_areas(area_filter)
          .with_filter(osmium.filter.KeyFilter("boundary", "leisure", "natural", "water", "landuse", "waterway")))
    prot, lakes, rivers = [], [], []
    n = 0
    for o in fp:
        n += 1
        if n % 2_000_000 == 0:
            print(f"  {n:,} objects, {time.time()-t0:.0f}s, pa={len(prot)} lakes={len(lakes)} rivers={len(rivers)}", flush=True)
        tags = dict(o.tags)
        if o.is_area():
            nm = names(tags)
            if not nm:
                continue
            is_pa = tags.get("boundary") in ("national_park", "protected_area") or tags.get("leisure") == "nature_reserve"
            is_water = any(tags.get(k) == v if v else k in tags for k, v in WATER_KEYS)
            keep_pa = is_pa and any(PA_NAME.search(x) for x in nm) and not any(PA_SKIP.search(x) for x in nm)
            keep_lake = is_water and any(x.lower() in lake_names for x in nm)
            if not (keep_pa or keep_lake):
                continue
            try:
                geom = wkb.loads(wkbf.create_multipolygon(o), hex=True)
            except Exception:  # noqa: BLE001  (broken multipolygons are skipped)
                continue
            props = {k: tags[k] for k in ("name", "name:en", "boundary", "leisure", "natural", "water", "protect_class",
                                           "protection_title", "designation", "operator") if k in tags}
            props["osm"] = f"{'w' if o.from_way() else 'r'}{o.orig_id()}"
            feat = {"type": "Feature", "properties": props, "geometry": mapping(geom)}
            if keep_pa:
                prot.append(feat)
            if keep_lake:
                lakes.append(feat)
        elif o.is_way() and tags.get("waterway") in ("river", "canal") and tags.get("waterway") == "river":
            nm = names(tags)
            if not any(x.lower() in river_names for x in nm):
                continue
            try:
                geom = wkb.loads(wkbf.create_linestring(o), hex=True)
            except Exception:  # noqa: BLE001
                continue
            rivers.append({"type": "Feature", "properties": {"name": tags.get("name", ""), "name:en": tags.get("name:en", ""),
                                                             "osm": f"w{o.id}"}, "geometry": mapping(geom)})
    for fn, feats in (("pbf_protected.geojson", prot), ("pbf_lakes.geojson", lakes), ("pbf_rivers.geojson", rivers)):
        with open(os.path.join(RAW, fn), "w", encoding="utf8") as f:
            json.dump({"type": "FeatureCollection", "features": feats}, f, ensure_ascii=False)
        print(f"{fn}: {len(feats)} features")
    del fp  # release the node-location index file before deleting it
    try:
        os.remove(idx)
    except OSError:
        pass
    print(f"done in {time.time()-t0:.0f}s")


if __name__ == "__main__":
    main()
