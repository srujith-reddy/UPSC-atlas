"""Extract complete river courses from OSM waterway relations in the India extract.

A river relation lists every way of the river's main stem, including stretches that are unnamed or carry a local
name, so it closes the gaps left by matching individual ways by name.
Output: data/raw/pbf_river_relations.geojson (one MultiLineString per relation; side streams excluded)
"""
import json, os, sys, time
import osmium
from shapely import wkb
from shapely.geometry import MultiLineString, mapping

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from curated import RIVERS  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(os.environ.get("LOCALAPPDATA", ROOT), "upsc-atlas-cache")
PBF = sys.argv[1] if len(sys.argv) > 1 else os.path.join(CACHE, "india-latest.osm.pbf")
WANT = {n.lower() for r in RIVERS for n in r["osm"]}
SKIP_ROLES = {"side_stream", "tributary", "spring", "mouth", "source"}


def main():
    t0 = time.time()
    rels = {}
    for r in osmium.FileProcessor(PBF, osmium.osm.RELATION):
        t = dict(r.tags)
        if t.get("waterway") != "river" and not (t.get("type") == "waterway" and t.get("waterway") in (None, "river")):
            continue
        names = {t.get(k, "").strip() for k in ("name", "name:en", "alt_name") if t.get(k)}
        if not any(n.lower() in WANT for n in names):
            continue
        ways = [m.ref for m in r.members if m.type == "w" and m.role not in SKIP_ROLES]
        rels[r.id] = {"name": t.get("name", ""), "name:en": t.get("name:en", ""), "ways": ways}
    wanted = {w for r in rels.values() for w in r["ways"]}
    print(f"pass 1: {len(rels)} river relations, {len(wanted):,} member ways, {time.time()-t0:.0f}s", flush=True)

    # Pass 2: river ways (node references only). Pass 3: only the nodes those ways use, filtered in C++.
    # (A node-location index is avoided: on Windows the file-based index drops nodes with ids above 2^32.)
    way_refs, named_meta = {}, {}
    for w in osmium.FileProcessor(PBF, osmium.osm.WAY).with_filter(osmium.filter.KeyFilter("waterway")):
        in_rel = w.id in wanted
        nm = {w.tags.get(k, "").strip() for k in ("name", "name:en", "alt_name") if w.tags.get(k)}
        by_name = w.tags.get("waterway") == "river" and any(n.lower() in WANT for n in nm)
        if in_rel or by_name:
            way_refs[w.id] = [n.ref for n in w.nodes]
            if by_name:
                named_meta[w.id] = (w.tags.get("name", ""), w.tags.get("name:en", ""))
    needed = {n for refs in way_refs.values() for n in refs}
    print(f"pass 2: {len(way_refs):,} ways, {len(needed):,} nodes needed, {time.time()-t0:.0f}s", flush=True)
    coords = {}
    for n in osmium.FileProcessor(PBF, osmium.osm.NODE).with_filter(osmium.filter.IdFilter(needed)):
        coords[n.id] = (n.location.lon, n.location.lat)
    print(f"pass 3: {len(coords):,} node positions, {time.time()-t0:.0f}s", flush=True)
    from shapely.geometry import LineString
    lines, named, missing = {}, [], 0
    for wid, refs in way_refs.items():
        pts = [coords[r] for r in refs if r in coords]
        if len(pts) < 2:
            missing += 1
            continue
        g = LineString(pts)
        if wid in wanted:
            lines[wid] = g
        if wid in named_meta:
            nm, en = named_meta[wid]
            named.append({"type": "Feature", "properties": {"name": nm, "name:en": en, "osm": f"w{wid}"}, "geometry": mapping(g)})
    print(f"built {len(lines):,} relation ways + {len(named):,} named ways ({missing} without nodes)", flush=True)

    feats = []
    for rid, r in rels.items():
        geoms = [lines[w] for w in r["ways"] if w in lines]
        if not geoms:
            continue
        feats.append({"type": "Feature", "properties": {"name": r["name"], "name:en": r["name:en"], "osm": f"r{rid}",
                                                        "ways": len(r["ways"]), "found": len(geoms)},
                      "geometry": mapping(MultiLineString(geoms))})
    json.dump({"type": "FeatureCollection", "features": named},
              open(os.path.join(ROOT, "data", "raw", "pbf_rivers.geojson"), "w", encoding="utf8"), ensure_ascii=False)
    print(f"named river ways: {len(named):,}")
    out = os.path.join(ROOT, "data", "raw", "pbf_river_relations.geojson")
    json.dump({"type": "FeatureCollection", "features": feats}, open(out, "w", encoding="utf8"), ensure_ascii=False)
    print(f"wrote {len(feats)} relations -> {out} in {time.time()-t0:.0f}s")


if __name__ == "__main__":
    main()
