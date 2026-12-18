"""Build the web-ready GeoJSON layers in public/data from the raw sources in data/raw.

Every output feature carries `src`, which the UI shows as a provenance badge:
  official        – boundary published by the governing body (Ramsar RSIS) / Survey-of-India based
  osm             – boundary mapped in OpenStreetMap
  osm-core        – reserve boundary missing; showing its core National Park / Sanctuary from OSM
  osm-point       – position taken from an OpenStreetMap node
  official-point  – official centroid published by the governing body (Ramsar RSIS)
  approx          – curated approximate position (no open geometry found)
  label           – cartographic label position for an extensive region (range, plateau, coast)
  ne              – Natural Earth (World layers)
A coverage report is written to data/coverage.json.
"""
import json, math, os, re, subprocess, sys
from shapely.geometry import shape, mapping, Point, MultiPolygon
from shapely.ops import unary_union
from shapely import make_valid
from shapely.strtree import STRtree

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw")
OUT = os.path.join(ROOT, "public", "data")
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import curated as C  # noqa: E402
from map_study_data import apply_world_study_data, enrich_passes  # noqa: E402

NODE = r"C:\Program Files\nodejs\node.exe"
MAPSHAPER = os.path.join(ROOT, "node_modules", "mapshaper", "bin", "mapshaper")
report = {}
EJ = []


# ----------------------------------------------------------------------------- helpers
def safe_union(geoms):
    """union that first repairs invalid rings (common in hand-digitised boundaries)"""
    return unary_union([make_valid(g) for g in geoms])


def load(path):
    with open(path, encoding="utf8") as f:
        return json.load(f)


def rnd(obj, nd=4):
    if isinstance(obj, float):
        return round(obj, nd)
    if isinstance(obj, (list, tuple)):
        return [rnd(x, nd) for x in obj]
    return obj


def write(rel, features, nd=4):
    path = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    fc = {"type": "FeatureCollection", "features": []}
    for f in features:
        g = f["geometry"]
        fc["features"].append({"type": "Feature", "properties": f["properties"],
                               "geometry": {"type": g["type"], "coordinates": rnd(g["coordinates"], nd)}})
    with open(path, "w", encoding="utf8") as fh:
        json.dump(fc, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"  wrote {rel}: {len(features)} features, {os.path.getsize(path)/1e6:.2f} MB")


def km(a, b):
    """haversine distance in km between (lat,lon) tuples"""
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(h))


def geom_km(geom, ll):
    """approx distance (km) from a geometry to a (lat,lon) point; 0 if inside"""
    p = Point(ll[1], ll[0])
    if geom.contains(p):
        return 0.0
    from shapely.ops import nearest_points
    q = nearest_points(geom, p)[0]
    return km((q.y, q.x), ll)


def area_km2(geom):
    lat = geom.centroid.y
    return geom.area * (111.32 ** 2) * math.cos(math.radians(lat))


def clean_poly(geom, tol=0.0004):
    g = make_valid(geom)
    if g.geom_type == "GeometryCollection":
        g = safe_union([x for x in g.geoms if x.geom_type in ("Polygon", "MultiPolygon")])
    g = g.simplify(tol, preserve_topology=True)
    return g


def pt_feature(lon, lat, props):
    return {"type": "Feature", "properties": props, "geometry": {"type": "Point", "coordinates": [lon, lat]}}


def mapshaper(*args):
    cmd = [NODE, MAPSHAPER, *args]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(r.stderr)


def name_of(p):
    return (p.get("name:en") or p.get("name") or "").strip()


# ----------------------------------------------------------------------------- India base
def build_india_base():
    print("India base")
    os.makedirs(os.path.join(OUT, "india"), exist_ok=True)
    states_out = os.path.join(OUT, "india", "states.geojson")
    mapshaper(os.path.join(RAW, "Admin2.shp"), "-proj", "wgs84", "-rename-fields", "name=ST_NM",
              "-simplify", "dp", "interval=250", "keep-shapes", "-clean",
              "-o", "format=geojson", "precision=0.0001", states_out)
    lab_out = os.path.join(OUT, "india", "state_labels.geojson")
    mapshaper(states_out, "-points", "inner", "-o", "format=geojson", "precision=0.0001", lab_out)
    outline_out = os.path.join(OUT, "india", "outline.geojson")
    mapshaper(os.path.join(RAW, "india-soi.geojson"), "-simplify", "dp", "interval=200", "keep-shapes",
              "-o", "format=geojson", "precision=0.0001", outline_out)
    states = [(f["properties"]["name"], make_valid(shape(f["geometry"]))) for f in load(states_out)["features"]]
    india = safe_union([g for _, g in states]).buffer(0.02)
    print(f"  states: {len(states)}")
    return states, india


def state_of(states, geom):
    p = geom.representative_point() if geom.geom_type != "Point" else geom
    hits = [n for n, g in states if g.contains(p)]
    if hits:
        return hits[0]
    # coastal / marine features: nearest state
    best = min(states, key=lambda s: s[1].distance(p))
    return best[0]


def states_overlapping(states, geom):
    if geom.geom_type == "Point":
        return state_of(states, geom)
    names = [n for n, g in states if g.intersects(geom) and g.intersection(geom).area > geom.area * 0.03]
    return ", ".join(names) if names else state_of(states, geom)


# ----------------------------------------------------------------------------- protected areas
EXCLUDE = re.compile(r"\bESZ\b|Eco[- ]?Sensitive|Proposed|Buffer|Fringe|Corridor|Reserve Forest|Range Office", re.I)


def osm_polys(fname):
    path = os.path.join(RAW, fname)
    if not os.path.exists(path):
        return []
    out = []
    for f in load(path)["features"]:
        g = f["geometry"]
        if not g or g["type"] not in ("Polygon", "MultiPolygon"):
            continue
        p = f["properties"]
        nm = name_of(p)
        if not nm:
            continue
        try:
            geom = make_valid(shape(g))
        except Exception:  # noqa: BLE001
            continue
        if geom.is_empty:
            continue
        out.append({"name": nm, "raw": p.get("name", ""), "tags": p, "geom": geom, "id": p.get("id") or f.get("id")})
    return out


NAME_FIXES = {"Hemis Naional Park": "Hemis National Park", "Mukundra Hills NP": "Mukundra Hills National Park",
              "Kanha Nationalpark": "Kanha National Park", "Valmiki National park": "Valmiki National Park",
              "Marine National Park": "Marine (Gulf of Kachchh) National Park"}
# WII/EJAtlas "notified" figures that conflict with other official sources; not displayed
NOTIFIED_DOUBTFUL = {"Indravati National Park", "Sanjay National Park", "Gulf of Mannar Marine National Park"}
# Parks outside India that sit on the border and survive the point-in-country test (generalised borders)
NOT_INDIA = {"Altadighi National Park",  # Bangladesh
             "Deva Vatala National Park"}  # declared by Pakistan in PoK (Bhimber); not on India's NP list
# OSM maps some adjoining parks in two states as one polygon; split them along the state line
NP_SPLIT = {"Pench National Park"}
# Parks wholly in one state whose OSM outline spills over the state line (Papikonda: its Khammam part
# moved to Andhra Pradesh with the Polavaram mandals in 2014; OSM's outline crosses into Telangana by ~30 km2)
NP_CLIP_STATE = {"Papikonda National Park"}
# Reserves whose OSM boundary must be split between states (Amrabad = Telangana part of the old NSTR)
TR_CLIP = {"Nagarjunsagar-Srisailam": "Andhra Pradesh", "Amrabad": "Telangana",
           "Pench (MP)": "Madhya Pradesh", "Pench (Maharashtra)": "Maharashtra"}


def pa_key(name):
    n = name.lower()
    n = re.sub(r"\(.*?\)|national ?park|wildlife sanctuary|wls|np|sanctuary|tiger reserve|/.*$|&.*$", "", n)
    return re.sub(r"[^a-z]", "", n)


def ejatlas():
    """EJAtlas GeoNode layer 'Protected Area in India' (NPs + WLS) with WII notified areas."""
    path = os.path.join(RAW, "ejatlas_pa.json")
    if not os.path.exists(path):
        return []
    out = []
    for f in load(path)["features"]:
        p = f["properties"]
        if not f.get("geometry"):
            continue
        out.append({"key": pa_key(p["name"]), "name": p["name"], "type": p.get("Type"), "state": p.get("State"),
                    "area": float(p["Area"]) if str(p.get("Area") or "").replace(".", "", 1).isdigit() else None,
                    "geom": make_valid(shape(f["geometry"]))})
    return out


def trim_at_rivers(geom, rivers):
    """Cut a park outline along boundary rivers and keep the main (largest) part."""
    path = os.path.join(OUT, "india", "rivers.geojson")
    if not os.path.exists(path):
        return geom
    rv = {f["properties"]["name"]: shape(f["geometry"]) for f in load(path)["features"]}
    for name in rivers:
        r = rv.get(name)
        if r is None or not r.intersects(geom):
            continue
        parts = geom.difference(r.buffer(0.0015))
        parts = sorted([p for p in getattr(parts, "geoms", [parts]) if p.geom_type == "Polygon"], key=lambda p: -p.area)
        if len(parts) > 1 and sum(p.area for p in parts[1:]) < 0.25 * geom.area:
            geom = parts[0]
    return geom


def outline_spacing_km(geom):
    """Average distance between outline vertices; large values mean a coarsely drawn boundary."""
    rings = [p.exterior for p in getattr(geom, "geoms", [geom])]
    n = sum(len(r.coords) for r in rings)
    return sum(line_km(r) for r in rings) / max(n, 1)


def neighbours():
    fc = load(os.path.join(OUT, "world", "countries.geojson"))
    return [make_valid(shape(f["geometry"])) for f in fc["features"] if f["properties"].get("code") != "IND" and f["geometry"]]


def build_protected(states, india):
    print("Protected areas")
    # Prefer the full Geofabrik extract (scripts/extract_pbf.py); fall back to the Overpass download
    polys = osm_polys("pbf_protected.geojson") + osm_polys("osm_protected.geojson")  # extract + Overpass backup
    for x in polys:
        x["name"] = NAME_FIXES.get(x["name"], x["name"])
    # inside India's (claimed) territory and not inside a neighbouring country
    others = neighbours()
    tree = STRtree(others)

    def in_neighbour(pt):
        return any(others[i].contains(pt) for i in tree.query(pt))
    near_india = india.buffer(0.3)  # marine parks and small islands fall outside the generalised land outline
    in_india = [x for x in polys if x["name"] not in NOT_INDIA and near_india.contains(x["geom"].representative_point())
                and not in_neighbour(x["geom"].representative_point())]
    print(f"  OSM protected polygons: {len(polys)} (in India: {len(in_india)})")
    state_geom = dict(states)
    global EJ
    EJ = ejatlas()

    # ---------------- National Parks: driven by the official list (curated.NP_OFFICIAL, 110 parks)
    np_feats, np_pts, np_rep = [], [], []
    is_np = lambda x: x["tags"].get("boundary") == "national_park" or re.search(r"National ?Park|N\.?P\.?$", x["name"], re.I)  # noqa: E731
    for name, state, rx, ll, note in C.NP_OFFICIAL:
        r = re.compile(rx, re.I)
        sg = state_geom.get(state)
        zone = sg.buffer(0.15) if sg is not None else None
        cands = [x for x in polys if r.search(x["name"]) and not EXCLUDE.search(x["name"])
                 and (zone is None or zone.intersects(x["geom"]))]
        named_np = [x for x in cands if is_np(x)]
        others = [x for x in cands if not re.search(r"Tiger|Biosphere|Wildlife|WLS|Sanctuary", x["name"], re.I)]
        core = [x for x in cands if re.search(r"Wildlife|WLS|Sanctuary", x["name"], re.I)]
        cands = named_np or others
        props = {"id": "np-" + re.sub(r"[^a-z]", "", name.lower()), "name": name, "type": "National Park", "state": state}
        if note:
            props["note"] = note
        geom, src, basis = None, None, None
        if cands:
            geom, src = safe_union([x["geom"] for x in cands]), "osm"
            basis = ", ".join(sorted({x["name"] for x in cands}))
        else:
            ej = [e for e in EJ if e["type"] == "National Park" and r.search(e["name"]) and (zone is None or zone.intersects(e["geom"]))]
            if ej:
                geom, src, basis = ej[0]["geom"], "ejatlas", ej[0]["name"]
            elif core:  # park newly upgraded from a sanctuary that is mapped: show that core boundary
                geom, src = safe_union([x["geom"] for x in core]), "osm-core"
                basis = ", ".join(sorted({x["name"] for x in core}))
        if geom is not None and name.startswith("Pench National Park") and sg is not None:
            geom = geom.intersection(sg)  # OSM maps the two Pench parks as one polygon
        if geom is not None and name in NP_CLIP_STATE and sg is not None:
            geom = geom.intersection(sg)
        if geom is not None and not geom.is_empty and name in C.BOUNDARY_RIVERS:
            geom = trim_at_rivers(geom, C.BOUNDARY_RIVERS[name])
            props["trimmed_at"] = ", ".join(C.BOUNDARY_RIVERS[name])
        if geom is not None and not geom.is_empty:
            geom = clean_poly(geom)
            props.update(src=src, area_km2=round(area_km2(geom), 1))
            if src in ("osm", "osm-core") and outline_spacing_km(geom) > 2.0:
                props["coarse"] = True
            if basis and basis != name:
                props["basis"] = basis[:200]
            ej = [e for e in EJ if e["type"] == "National Park" and e["area"] and e["geom"].intersects(geom)
                  and (r.search(e["name"]) or e["key"] == pa_key(name))]
            if ej and not name.startswith("Pench") and name not in NOTIFIED_DOUBTFUL:
                notified = ej[0]["area"]
                props["notified_km2"] = notified
                ratio = props["area_km2"] / notified
                ej_area = area_km2(ej[0]["geom"])
                if not 0.67 <= ratio <= 1.5 and abs(ej_area / notified - 1) <= 0.15:
                    geom = clean_poly(ej[0]["geom"])  # EJAtlas boundary agrees with the notified area: use it
                    props.update(src="ejatlas", area_km2=round(area_km2(geom), 1), basis=ej[0]["name"])
                elif ratio > 1.5:
                    props["src"] = "osm-wider"
                elif ratio < 0.5:
                    props["src"] = "osm-partial"
            np_feats.append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
            rp = geom.representative_point()
            np_pts.append(pt_feature(rp.x, rp.y, props))
        else:
            if ll is None:
                print(f"  !! no geometry and no fallback position for {name}")
                np_rep.append((name, "MISSING"))
                continue
            props["src"] = "approx"
            np_pts.append(pt_feature(ll[1], ll[0], props))
        np_rep.append((name, props["src"]))
    write("india/np.geojson", np_feats)
    write("india/np_pts.geojson", np_pts)
    report["national_parks"] = {"official": len(C.NP_OFFICIAL), "on_map": len(np_pts), "with_boundary": len(np_feats),
                                "items": np_rep}

    # ---------------- Tiger Reserves
    tr_feats, tr_pts, tr_rep = [], [], []
    for name, state, match, core, ll in C.TIGER_RESERVES:
        st_geom = state_geom.get(state)
        st_zone = st_geom.buffer(0.05) if st_geom is not None else None

        def ok(x):
            return geom_km(x["geom"], ll) < 90 and (st_zone is None or st_zone.intersects(x["geom"]))
        rx, rc = re.compile(match, re.I), re.compile(core, re.I)
        tr_c = [x for x in polys if rx.search(x["name"]) and not re.search(r"ESZ|Eco[- ]?Sensitive|Proposed", x["name"], re.I) and ok(x)]
        core_c = [x for x in polys if rc.search(x["name"]) and not EXCLUDE.search(x["name"])
                  and not re.search(r"Biosphere", x["name"], re.I) and ok(x)]
        # full reserve boundary only when OSM itself names the polygon a Tiger Reserve
        has_tr = any(re.search(r"Tiger", x["name"], re.I) for x in tr_c)
        src = "osm" if has_tr else "osm-core"
        cands = list({id(x): x for x in tr_c + core_c}.values()) if has_tr else (tr_c or core_c)
        if not has_tr and name in C.TR_CONSTITUENTS:  # add the reserve's other member parks / sanctuaries
            for pat in C.TR_CONSTITUENTS[name]:
                r2 = re.compile(pat, re.I)
                cands += [x for x in polys if r2.search(x["name"]) and not EXCLUDE.search(x["name"]) and ok(x) and x not in cands]
        props = {"id": "tr-" + re.sub(r"[^a-z]", "", name.lower()), "name": f"{name} Tiger Reserve", "type": "Tiger Reserve",
                 "state": state}
        if cands:
            geom = safe_union([x["geom"] for x in cands])
            basis = ", ".join(sorted({x["name"] for x in cands}))
            if name in TR_CLIP:
                geom = geom.intersection(state_geom[TR_CLIP[name]])
                basis += f" ({TR_CLIP[name]} part)"
            geom = clean_poly(geom)
            props.update(src=src, area_km2=round(area_km2(geom), 1), basis=basis[:200])
            tr_feats.append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
            rp = geom.representative_point()
            tr_pts.append(pt_feature(rp.x, rp.y, props))
        else:
            props.update(src="approx")
            tr_pts.append(pt_feature(ll[1], ll[0], props))
        tr_rep.append((name, props["src"], props.get("basis", ""), props.get("area_km2")))
    write("india/tr.geojson", tr_feats)
    write("india/tr_pts.geojson", tr_pts)
    report["tiger_reserves"] = tr_rep

    # ---------------- Biosphere Reserves
    br_feats, br_pts, br_rep = [], [], []
    for name, st, match, mab, ll in C.BIOSPHERE_RESERVES:
        rx = re.compile(match, re.I)
        cands = [x for x in polys if rx.search(x["name"]) and "Biosphere" in x["name"] and geom_km(x["geom"], ll) < 150]
        props = {"id": "br-" + re.sub(r"[^a-z]", "", name.lower()), "name": f"{name} Biosphere Reserve",
                 "type": "Biosphere Reserve", "state": st, "mab": mab}
        src, basis = "osm", None
        if not cands and name in C.BR_CORE:  # no open BR boundary: show its core zone (constituent PAs)
            for pat in C.BR_CORE[name]:
                r2 = re.compile(pat, re.I)
                cands += [x for x in polys if r2.search(x["name"]) and not EXCLUDE.search(x["name"])
                          and geom_km(x["geom"], ll) < 200 and x not in cands]
            src, basis = "osm-core", "Core zone: " + ", ".join(sorted({x["name"] for x in cands}))
        if cands:
            geom = clean_poly(safe_union([x["geom"] for x in cands]))
            props.update(src=src, area_km2=round(area_km2(geom), 1))
            if basis:
                props["basis"] = basis[:220]
            br_feats.append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
            rp = geom.representative_point()
            br_pts.append(pt_feature(rp.x, rp.y, props))
        else:
            props.update(src="approx")
            br_pts.append(pt_feature(ll[1], ll[0], props))
        br_rep.append((name, props["src"], props.get("basis", "")))
    write("india/br.geojson", br_feats)
    write("india/br_pts.geojson", br_pts)
    report["biosphere_reserves"] = br_rep
    return polys


RAMSAR_FALLBACK = {
    # RSIS official name -> regex for OSM polygons (protected areas or water bodies)
    "Surinsar-Mansar Lakes": r"^(Surinsar|Mansar)( Lake)?$",
    "Rudrasagar Lake": r"Rudrasagar",
    "Renuka Wetland": r"Renuka",
    "Hokera Wetland": r"Hokera|Hokersar",
    "Chandertal Wetland": r"Chandra ?ta[a]?l|Chandertal",
    "Vembanad-Kol Wetland": r"Vembanad",
    "Tsomoriri": r"Tso ?Moriri|Tsomoriri",
    "Sasthamkotta Lake": r"Sastham ?[ck]otta",
    "Pong Dam Lake": r"Pong Dam|Maharana Pratap Sagar|Pong Reservoir|Pong Lake",
    "Point Calimere Wildlife and Bird Sanctuary": r"Point Calimere|Kodiakkarai|Kodiyakarai",
    "East Calcutta Wetlands": r"East (Calcutta|Kolkata) Wetland",
    "Deepor Beel": r"Deepor|Dipor",
    "Bhoj Wetland": r"^(Upper Lake|Bhojtal|Bhoj Wetland|Bada Talab|Lower Lake)$",
    "Bhitarkanika Mangroves": r"Bhitarkanika",
    "Ashtamudi Wetland": r"Ashtamudi",
    "Kolleru Lake": r"Kolleru",
    "Ropar": r"Ropar|Rupnagar",
    "Kanjli": r"Kanjli",
    "Sambhar Lake": r"Sambhar",
    "Loktak Lake": r"Loktak|Keibul Lamjao",
    "Harike Lake": r"Harike",
    "Wular Lake": r"Wular",
    "Keoladeo National Park": r"Keoladeo",
    "Chilika Lake": r"Chilika|Chilka",
    "Upper Ganga River": r"^$",  # 85 km river stretch Brijghat–Narora: no polygon in open data
    "Nalsarovar": r"Nal ?Sarovar",
}


def build_ramsar(states, protected_polys):
    print("Ramsar sites")
    poly = load(os.path.join(RAW, "ramsar_poly.json"))["features"]
    pts = load(os.path.join(RAW, "ramsar_pts.json"))["features"]
    lakes = osm_polys("pbf_lakes.geojson") or osm_polys("osm_lakes.geojson")
    src = os.path.join(RAW, "osm_lakes_more.json")  # scripts/fetch_lakes.py
    dst = os.path.join(RAW, "osm_lakes_more.geojson")
    if os.path.exists(src) and (not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src)):
        subprocess.run([NODE, os.path.join(ROOT, "scripts", "osm2geojson.mjs"), src, dst], check=True)
    lakes += osm_polys("osm_lakes_more.geojson")
    src = os.path.join(RAW, "osm_reservoirs.json")  # scripts/fetch_reservoirs.py (per-lake Overpass results)
    dst = os.path.join(RAW, "osm_reservoirs.geojson")
    if os.path.exists(src) and (not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src)):
        tmp = os.path.join(RAW, "osm_reservoirs_flat.json")
        with open(tmp, "w", encoding="utf8") as fh:
            json.dump({"elements": [e for els in load(src).values() for e in els]}, fh)
        subprocess.run([NODE, os.path.join(ROOT, "scripts", "osm2geojson.mjs"), tmp, dst], check=True)
    lakes += osm_polys("osm_reservoirs.geojson")
    by_id = {}
    for f in poly:
        by_id.setdefault(f["properties"]["ramsarid"], []).append(shape(f["geometry"]))
    feats, outpts, rep = [], [], []
    for f in pts:
        p = f["properties"]
        rid, nm = p["ramsarid"], p["officialname"].strip()
        lon, lat = f["geometry"]["coordinates"]
        props = {"id": f"ramsar-{rid}", "name": nm, "type": "Ramsar Site", "ramsar_id": rid,
                 "area_km2": round((p.get("area_off") or 0) / 100, 2),
                 "url": f"https://rsis.ramsar.org/ris/{rid}"}
        geom, src = None, None
        if rid in by_id:
            geom, src = clean_poly(safe_union(by_id[rid]), 0.0002), "official"
        elif nm in RAMSAR_FALLBACK and RAMSAR_FALLBACK[nm] != r"^$":
            rx = re.compile(RAMSAR_FALLBACK[nm], re.I)
            c = [x for x in protected_polys + lakes if rx.search(x["name"]) and geom_km(x["geom"], (lat, lon)) < 40]
            if c:
                geom, src = clean_poly(safe_union([x["geom"] for x in c]), 0.0002), "osm"
        props["state"] = states_overlapping(states, geom) if geom is not None else state_of(states, Point(lon, lat))
        if geom is not None:
            props["src"] = src
            feats.append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
            rp = geom.representative_point()
            outpts.append(pt_feature(rp.x, rp.y, props))
        else:
            props["src"] = "official-point"
            outpts.append(pt_feature(lon, lat, props))
        rep.append((nm, props["src"]))
    write("india/ramsar.geojson", feats, 5)
    write("india/ramsar_pts.geojson", outpts)
    report["ramsar"] = {"total_listed": len(pts), "by_source": {s: sum(1 for _, x in rep if x == s) for s in {x for _, x in rep}},
                        "point_only": [n for n, s in rep if s == "official-point"]}


# ----------------------------------------------------------------------------- physical
RAMSAR_FOR_LAKE = {"Bakhira Lake": "Bakhira", "Chandratal": "Chandertal", "Pong Reservoir": "Pong Dam", "Kolleru Lake": "Kolleru",
                   "Nal Sarovar": "Nalsarovar", "Harike Wetland": "Harike", "Renuka Lake": "Renuka"}


def nominatim_lake(l):
    """Lake outline from cached Nominatim results (scripts/fetch_lakes_nominatim.py): a water/wetland/reservoir
    polygon within 8 km of the lake's known position."""
    path = os.path.join(RAW, "nominatim_lakes.json")
    if not os.path.exists(path):
        return None
    for r in load(path).get(l["name"], []):
        water = r["category"] in ("natural", "water", "landuse", "leisure", "tourism") and r["type"] in (
            "water", "lake", "wetland", "reservoir", "basin", "pond", "attraction", "park")
        if water and r["geojson"]["type"] in ("Polygon", "MultiPolygon"):
            g = make_valid(shape(r["geojson"]))
            if geom_km(g, l["ll"]) < 8 and area_km2(g) < 2000:
                return g
    return None


def ramsar_lake(l):
    """Official Ramsar boundary for a lake that is itself a Ramsar site (when OSM has no water polygon)."""
    key = RAMSAR_FOR_LAKE.get(l["name"])
    if not key:
        return None
    path = os.path.join(OUT, "india", "ramsar.geojson")
    for f in load(path)["features"]:
        if key.lower() in f["properties"]["name"].lower() and f["properties"].get("src") in ("official", "osm"):
            g = shape(f["geometry"])
            if geom_km(g, l["ll"]) < 40:
                return g, f["properties"]["src"]
    return None


def build_lakes(states):
    print("Lakes")
    lakes = osm_polys("pbf_lakes.geojson") or osm_polys("osm_lakes.geojson")
    src = os.path.join(RAW, "osm_lakes_more.json")  # scripts/fetch_lakes.py
    dst = os.path.join(RAW, "osm_lakes_more.geojson")
    if os.path.exists(src) and (not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src)):
        subprocess.run([NODE, os.path.join(ROOT, "scripts", "osm2geojson.mjs"), src, dst], check=True)
    lakes += osm_polys("osm_lakes_more.geojson")
    src = os.path.join(RAW, "osm_reservoirs.json")  # scripts/fetch_reservoirs.py (per-lake Overpass results)
    dst = os.path.join(RAW, "osm_reservoirs.geojson")
    if os.path.exists(src) and (not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src)):
        tmp = os.path.join(RAW, "osm_reservoirs_flat.json")
        with open(tmp, "w", encoding="utf8") as fh:
            json.dump({"elements": [e for els in load(src).values() for e in els]}, fh)
        subprocess.run([NODE, os.path.join(ROOT, "scripts", "osm2geojson.mjs"), tmp, dst], check=True)
    lakes += osm_polys("osm_reservoirs.geojson")
    src, dst = os.path.join(RAW, "osm_lakes_ids.json"), os.path.join(RAW, "osm_lakes_ids.geojson")
    if os.path.exists(src) and (not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src)):
        subprocess.run([NODE, os.path.join(ROOT, "scripts", "osm2geojson.mjs"), src, dst], check=True)
    by_id = {f["properties"].get("id"): make_valid(shape(f["geometry"])) for f in load(dst)["features"]
             if f["geometry"] and f["geometry"]["type"] in ("Polygon", "MultiPolygon")} if os.path.exists(dst) else {}
    feats, pts, rep = [], [], []
    for l in C.LAKES:
        names = {n.lower() for n in l["osm"]}
        c = [x for x in lakes if (x["name"].lower() in names or x["raw"].lower() in names) and geom_km(x["geom"], l["ll"]) < 50]
        props = {"id": "lake-" + re.sub(r"[^a-z]", "", l["name"].lower()), "name": l["name"], "type": "Lake",
                 "kind": l["kind"], "state": l["state"]}
        ids = C.LAKE_OSM_IDS.get(l["name"], ([], ""))
        if ids[0] and all(i in by_id for i in ids[0]):
            geom = clean_poly(safe_union([by_id[i] for i in ids[0]]), 0.0002)
            props.update(src="osm", basis=ids[1], area_km2=round(area_km2(geom), 1))
            feats.append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
            rp = geom.representative_point()
            pts.append(pt_feature(rp.x, rp.y, props))
        elif c:
            geom = clean_poly(safe_union([x["geom"] for x in c]), 0.0002)
            props.update(src="osm", area_km2=round(area_km2(geom), 1))
            feats.append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
            rp = geom.representative_point()
            pts.append(pt_feature(rp.x, rp.y, props))
        elif (nl := nominatim_lake(l)) is not None:
            geom = clean_poly(nl, 0.0002)
            props.update(src="osm", area_km2=round(area_km2(geom), 1))
            feats.append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
            rp = geom.representative_point()
            pts.append(pt_feature(rp.x, rp.y, props))
        elif (rm := ramsar_lake(l)):
            geom, rsrc = rm
            props.update(src=rsrc, area_km2=round(area_km2(geom), 1),
                         basis="Ramsar site boundary" + (" (RSIS)" if rsrc == "official" else " (from OpenStreetMap)"))
            feats.append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
            rp = geom.representative_point()
            pts.append(pt_feature(rp.x, rp.y, props))
        elif (w := wiki_hit(l["name"], l["ll"], 20)):
            props.update(src="wiki-point", wiki=w["title"])
            pts.append(pt_feature(w["lon"], w["lat"], props))
        else:
            props["src"] = "approx"
            pts.append(pt_feature(l["ll"][1], l["ll"][0], props))
        rep.append((l["name"], props["src"]))
    write("india/lakes.geojson", feats, 5)
    write("india/lakes_pts.geojson", pts)
    report["lakes"] = rep


RIVER_HINTS = {
    "Kali (Karnataka)": (14.95, 74.4), "Ken": (25.0, 80.0), "Son": (24.5, 82.5), "Sindh": (25.8, 78.5),
    "Banas": (25.8, 75.5), "Mahi": (23.0, 73.6), "Manas": (26.5, 90.9), "Bhima": (17.5, 76.0), "Musi": (17.3, 78.7),
    "Tons": (30.8, 77.85), "Sabari": (18.0, 81.6), "Periyar": (10.1, 76.5), "Bhavani": (11.4, 77.3),
    "Pamba": (9.35, 76.6), "Luni": (25.8, 72.5), "Ghaggar": (29.5, 75.5), "Gomti": (26.8, 81.0),
    "Damodar": (23.5, 86.8), "Indravati": (19.2, 81.0), "Wardha": (20.5, 78.8), "Krishna": (16.5, 77.5),
    "Lohit": (27.9, 96.0), "Dibang": (28.3, 95.7), "Mandovi": (15.5, 74.0), "Zuari": (15.35, 74.0),
    "Hemavati": (12.9, 76.0), "Kabini": (11.9, 76.3), "Koyna": (17.3, 73.8), "Ramganga": (28.5, 79.2),
    "Sharda": (28.6, 80.2), "Shyok": (34.8, 77.8), "Nubra": (34.7, 77.6), "Zanskar": (33.5, 77.0),
    "Kameng": (27.0, 92.6), "Barak": (24.8, 93.0), "Brahmani": (21.0, 85.5), "Baitarani": (21.3, 86.0),
    "Pennar": (14.5, 79.0), "Musi ": (17.3, 78.7), "Ghataprabha": (16.2, 75.0), "Malaprabha": (15.9, 75.2),
    "Manjira": (18.0, 77.8), "Pranhita": (19.0, 79.9), "Wainganga": (21.0, 80.0), "Mahananda": (25.8, 88.0),
    "Hooghly": (22.5, 88.3), "Gandak": (26.5, 84.8), "Teesta": (26.6, 88.7), "Subansiri": (27.2, 94.0),
    "Chambal": (25.5, 76.5), "Betwa": (24.8, 78.5), "Ganga": (25.5, 83.0), "Yamuna": (27.0, 78.5),
    "Godavari": (18.5, 80.0), "Kaveri": (11.8, 78.0), "Narmada": (22.5, 76.5), "Tapi": (21.3, 75.0),
    "Mahanadi": (21.0, 84.0), "Brahmaputra": (26.5, 92.5), "Indus": (34.2, 77.5),
    "Kishanganga": (34.6, 74.8), "Tawi": (32.75, 74.9), "Suru": (34.3, 76.0), "Dras": (34.45, 75.75),
    "Lidder": (34.0, 75.3), "Spiti": (32.2, 78.0), "Parbati (Himachal)": (31.95, 77.3), "Mandakini": (30.4, 79.0),
    "Pindar": (30.1, 79.4), "Dhauliganga": (30.6, 79.7), "Bhilangna": (30.4, 78.7), "Hindon": (28.8, 77.6),
    "Kali Sindh": (24.5, 76.3), "Parbati (MP)": (24.5, 77.3), "Kshipra": (23.2, 75.8), "Rapti": (26.9, 83.0),
    "Bagmati": (26.3, 85.8), "Burhi Gandak": (26.0, 85.9), "Punpun": (25.3, 84.9), "Falgu": (24.8, 85.0),
    "Ajay": (23.6, 87.5), "Mayurakshi": (24.0, 87.8), "Rupnarayan": (22.4, 87.8), "Kangsabati": (22.6, 87.2),
    "Dwarakeswar": (23.0, 87.3), "Rihand": (24.0, 83.0), "Sankosh": (26.5, 89.9), "Torsa": (26.6, 89.4),
    "Jaldhaka": (26.6, 88.9), "Raidak": (26.6, 89.7), "Dhansiri": (26.3, 93.8), "Kopili": (26.0, 92.5),
    "Burhi Dihing": (27.3, 95.3), "Doyang": (26.2, 94.2), "Imphal": (24.6, 93.9), "Gumti (Tripura)": (23.5, 91.4),
    "Kaladan": (22.5, 92.8), "Tawa": (22.5, 77.9), "Hasdeo": (22.6, 82.5), "Ib": (21.9, 83.8), "Tel": (20.4, 83.3),
    "Sileru": (18.0, 82.0), "Penganga": (19.8, 78.0), "Purna": (21.0, 76.6), "Kanhan": (21.4, 79.2),
    "Girna": (20.6, 75.0), "Vamsadhara": (18.6, 84.0), "Nagavali": (18.5, 83.5), "Palar": (12.6, 79.5),
    "Ponnaiyar": (12.0, 79.2), "Arkavathi": (12.6, 77.4), "Shimsha": (12.4, 77.0), "Noyyal": (11.0, 77.3),
    "Amaravati (TN)": (10.7, 77.6), "Kollidam": (11.2, 79.4), "Chaliyar": (11.2, 76.0), "Kallada": (9.0, 76.8),
    "Gangavalli": (14.8, 74.7), "Ulhas": (19.2, 73.2), "Vashishti": (17.5, 73.4), "Shetrunji": (21.5, 71.7),
    "Bhadar": (21.6, 70.5), "Kosi": (26.0, 86.8),
    "Sai": (26.3, 81.7), "Kali Nadi (East)": (27.9, 79.0), "Tamsa (Tons)": (25.2, 82.0), "Varuna": (25.4, 82.6), "Sengar": (26.6, 79.3), "Belan": (24.9, 81.9), "Paisuni": (25.2, 80.9), "Kunwari": (26.3, 78.7), "Dhasan": (25.0, 79.0), "Johilla": (23.4, 81.3), "Pahuj": (25.7, 78.6), "Hiran": (23.3, 79.8), "Banganga": (27.0, 77.0), "Gambhir": (26.9, 77.5), "Jawai": (25.2, 73.2), "Tlawng (Dhaleswari)": (23.6, 92.6), "Tuivai": (24.0, 93.3), "Tuirial": (24.0, 92.9), "Tuichawng": (22.7, 92.7), "Iril": (24.9, 94.1), "Jiri": (24.7, 93.2), "Tizu": (25.8, 94.7), "Disang": (27.0, 95.0), "Dikrong": (27.2, 93.8), "Tirap": (27.2, 95.8), "Umiam": (25.4, 91.8), "Feni": (23.1, 91.6), "Shilabati": (22.8, 87.4), "Ichamati": (22.9, 88.8), "Jalangi": (23.6, 88.4), "Matla": (22.1, 88.6), "Tunga": (13.8, 75.4), "Bhadra": (13.5, 75.6), "Varada": (14.6, 75.3), "Vedavati (Hagari)": (14.6, 76.6), "Markandeya": (16.1, 74.7), "Lakshmanatirtha": (12.2, 76.2), "Mula": (18.6, 73.6), "Mutha": (18.45, 73.7), "Pravara": (19.5, 74.4), "Panchganga": (16.7, 74.3), "Indrayani": (18.7, 73.8), "Rushikulya": (19.7, 84.6), "Salandi": (21.1, 86.5), "Budhabalanga": (21.7, 86.8), "Suvarnamukhi": (13.7, 79.6), "Giri": (30.8, 77.3), "Baspa": (31.35, 78.2), "Pabbar": (31.1, 77.8), "Kosi (Kumaon)": (29.6, 79.4), "Galwan": (34.75, 78.4), "Markanda": (30.3, 77.0), "Chapora": (15.65, 73.8), "Chalakudy": (10.3, 76.4), "Konar": (23.9, 85.6), "Kamla": (26.3, 86.2), "Barakar": (24.0, 86.3), "North Koel": (23.9, 84.1),
    "South Koel": (22.6, 85.2), "Sankh": (22.7, 84.6), "Nandakini": (30.3, 79.45),  # not the Kosi of Kumaon (Uttarakhand)
    "Jhelum": (34.0, 74.8), "Chenab": (33.0, 75.8), "Ravi": (32.4, 75.7), "Beas": (31.8, 76.5), "Sutlej": (31.3, 77.5),
    "Bhagirathi": (30.6, 78.6), "Alaknanda": (30.5, 79.3), "Ghaghara": (27.0, 82.5), "Subarnarekha": (22.6, 86.5),
    "Tungabhadra": (15.6, 76.8), "Vaigai": (9.9, 78.1), "Sabarmati": (23.2, 72.6), "Sharavathi": (14.2, 74.6),
    "Netravati": (12.85, 75.1), "Bharathapuzha": (10.8, 76.3), "Tamirabarani": (8.7, 77.7), "Kali (Karnataka)": (14.95, 74.4),
}


def river_label_points(features, every_km=380, min_km=60):
    """Point labels spread along each river, rotated to follow its local direction (for Inter glyphs)."""
    from shapely.geometry import LineString
    out = []
    for f in features:
        g = shape(f["geometry"])
        parts = list(getattr(g, "geoms", [g]))
        if not parts:
            continue
        main = max(parts, key=lambda x: x.length)
        L = line_km(main)
        if L < min_km:
            continue
        n = max(1, min(6, int(L // every_km)))
        for i in range(n):
            frac = (i + 0.5) / n
            p = main.interpolate(frac, normalized=True)
            a = main.interpolate(max(0, frac - 0.02), normalized=True)
            b = main.interpolate(min(1, frac + 0.02), normalized=True)
            dx = (b.x - a.x) * math.cos(math.radians(p.y))
            dy = b.y - a.y
            ang = math.degrees(math.atan2(dy, dx))
            rot = -ang
            if rot > 90:
                rot -= 180
            if rot < -90:
                rot += 180
            props = {k: v for k, v in f["properties"].items() if k in ("id", "name", "system", "scalerank", "type", "lk")}
            props["rot"] = round(rot, 1)
            out.append(pt_feature(round(p.x, 4), round(p.y, 4), props))
    return out


def full_course(name):
    """All member ways of the OSM river relations fetched for a cross-border river, as one MultiLineString."""
    from shapely.geometry import LineString, MultiLineString
    path = os.path.join(RAW, "rivers_full", re.sub(r"[^A-Za-z]", "", name) + ".json")
    if not os.path.exists(path):
        return None
    lines = [LineString([(p["lon"], p["lat"]) for p in e["geometry"]])
             for e in load(path)["elements"] if e["type"] == "way" and len(e.get("geometry", [])) > 1]
    return MultiLineString(lines) if lines else None


def line_km(line):
    """geodesic-ish length of a LineString in km"""
    c = list(line.coords)
    return sum(km((c[i][1], c[i][0]), (c[i + 1][1], c[i + 1][0])) for i in range(len(c) - 1))


def river_components(geoms, gap=0.02):
    """Group river segments into connected chains (segments touching or within `gap` degrees ~2 km)."""
    tree = STRtree(geoms)
    parent = list(range(len(geoms)))

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i
    for i, g in enumerate(geoms):
        for j in tree.query(g.buffer(gap)):
            if j != i and geoms[j].distance(g) <= gap:
                parent[find(i)] = find(int(j))
    comps = {}
    for i in range(len(geoms)):
        comps.setdefault(find(i), []).append(geoms[i])
    return list(comps.values())


def build_rivers(states, india):
    print("Rivers")
    from shapely.ops import linemerge
    pbf = os.path.join(RAW, "pbf_rivers.geojson")
    if not os.path.exists(pbf):
        print("  (no river data yet)")
        write("india/rivers.geojson", [])
        return
    lines = []
    for f in load(pbf)["features"]:
        p = f["properties"]
        nm = {(p.get("name") or "").strip().lower(), (p.get("name:en") or "").strip().lower()} - {""}
        lines.append((nm, shape(f["geometry"])))
    extra = os.path.join(RAW, "rivers_extra.geojson")  # scripts/fetch_rivers_extra.py
    if os.path.exists(extra):
        for f in load(extra)["features"]:
            lines.append(({f["properties"]["name"].lower()}, shape(f["geometry"])))
    # complete main-stem courses from OSM river relations (scripts/extract_river_relations.py)
    rel_path = os.path.join(RAW, "pbf_river_relations.geojson")
    rels = []
    if os.path.exists(rel_path):
        for f in load(rel_path)["features"]:
            p = f["properties"]
            nm = {(p.get("name") or "").strip().lower(), (p.get("name:en") or "").strip().lower()} - {""}
            rels.append((nm, shape(f["geometry"])))
    out, rep = [], []
    for r in C.RIVERS:
        want = {n.lower() for n in r["osm"]} | {r["name"].lower()}
        segs = [g for nm, g in lines if nm & want]
        hint = RIVER_HINTS.get(r["name"])
        rel_c = [g for nm, g in rels if nm & want and g.intersects(india)]
        if hint:
            rel_c = [g for g in rel_c if geom_km(g, hint) < 60]  # never a same-named river elsewhere (two Tons)
        rel_geom = None
        if rel_c:
            rel_geom = max(rel_c, key=lambda g: g.length)
            for g in rel_c:  # some rivers are split into several relations (e.g. by state or name change)
                if g is not rel_geom and g.distance(rel_geom) < 0.05:
                    rel_geom = safe_union([rel_geom, g])
            # use the relation as the backbone; named ways only add what the relation lacks nearby
            segs = [g for g in segs if g.distance(rel_geom) < 0.05] + [rel_geom]
        if not segs:
            rep.append((r["name"], "missing", 0))
            continue
        comps = river_components(segs)
        length = lambda c: sum(g.length for g in c)  # noqa: E731
        if rel_geom is not None:
            near = [c for c in comps if any(g is rel_geom for g in c)]
        elif hint:
            near = [c for c in comps if min(geom_km(g, hint) for g in c) < 60]
        else:
            near = []
        if hint and not near:  # nothing of this name near where the river is: do not draw a namesake
            rep.append((r["name"], "missing", 0))
            continue
        comps_sorted = sorted(near or comps, key=length, reverse=True)
        comps_sorted += [c for c in comps if c not in comps_sorted]
        best = list(comps_sorted[0])
        rest = [c for c in comps_sorted[1:]]
        grew = True
        while grew:  # pull in pieces of the same river separated by short unnamed gaps (<= ~15 km)
            grew = False
            u = safe_union(best)
            for c in list(rest):
                if min(g.distance(u) for g in c) <= 0.14:
                    best += c
                    rest.remove(c)
                    grew = True
        u = safe_union(best)
        beyond = full_course(r["name"])  # course beyond India's border / LoC (scripts/fetch_rivers_full.py)
        if beyond is not None:
            u = safe_union([u, beyond])
        geom = (linemerge(u) if u.geom_type == "MultiLineString" else u).simplify(0.001, preserve_topology=False)
        km_len = sum(line_km(g) for g in (getattr(u, "geoms", None) or [u]))  # merged course, for the report
        props = {"id": "river-" + re.sub(r"[^a-z]", "", r["name"].lower()), "name": r["name"], "type": "River",
                 "system": r["sys"], "src": "osm", "lk": round(km_len)}
        out.append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
        rep.append((r["name"], "osm", round(km_len), len(best), len(comps), "relation" if rel_geom is not None else "ways"))
    write("india/rivers.geojson", out)
    write("india/river_labels.geojson", river_label_points(out))
    report["rivers"] = rep


NOMI_ALIAS = {"Phawngpui (Blue Mountain)": "Phawngpui", "Dzükou / Japfü": "Japfu"}
NOMI_TYPES = {"pass": {("mountain_pass", "yes")}, "peak": {("natural", "peak"), ("natural", "volcano")},
              "dam": {("waterway", "dam"), ("waterway", "weir")}}


def nominatim_hit(name, ll, kind, max_km=15):
    """Second-chance position from cached Nominatim results (see scripts/fetch_nominatim.py)."""
    path = os.path.join(RAW, "nominatim.json")
    if not os.path.exists(path):
        return None
    res = load(path).get(NOMI_ALIAS.get(name, name), [])
    ok = [r for r in res if (r["category"], r["type"]) in NOMI_TYPES[kind]
          and km((float(r["lat"]), float(r["lon"])), ll) < max_km]
    return min(ok, key=lambda r: km((float(r["lat"]), float(r["lon"])), ll)) if ok else None


GENERIC = {"pass", "ghat", "gap", "dam", "barrage", "peak", "mount", "mountain", "glacier", "the", "of", "la", "hill", "hills",
           "volcano", "island", "lake", "river"}


KIND_WORDS = {"pass": r"pass|la|ghat|gap|khal|dhura|mettu|jot",
              "peak": r"peak|mount|\(mountain\)|kangri|parbat|parvat|hill|i|volcano|massif",
              "dam": r"dam|barrage|reservoir|sagar|project",
              "glacier": r"glacier|bamak"}


def wiki_hit(name, ll, max_km=60, kind=None):
    """Position from Wikipedia article coordinates (scripts/fetch_wiki_coords.py), if the article is the right one."""
    path = os.path.join(RAW, "wiki_coords.json")
    if not os.path.exists(path):
        return None
    words = {w for w in re.findall(r"[a-z]{4,}", name.lower()) if w not in GENERIC}
    for r in load(path).get(name, []):
        title = r["title"].lower()
        if r.get("exact"):  # article hand-checked to be this feature under another name (e.g. Palakkad Gap)
            if km((r["lat"], r["lon"]), ll) <= max_km:
                return r
            continue
        import difflib
        similar = difflib.SequenceMatcher(None, norm(name), norm(r["title"])).ratio() >= 0.8  # Parvati / Parbati
        if words and not all(w in title for w in words) and not similar:  # "Chhota Shigri" must not take "Bara Shigri"
            continue
        if kind and not re.search(KIND_WORDS[kind], title) and norm(r["title"]) != norm(name):
            continue  # the article must be about the right kind of feature (not the town or river of that name)
        if km((r["lat"], r["lon"]), ll) <= max_km:
            return r
    return None


def norm(s):
    return re.sub(r"\s+", " ", re.sub(r"[-_/]", " ", s.strip().lower()))


def _nodes(fname):
    path = os.path.join(RAW, fname)
    els = load(path)["elements"]
    out = []
    for e in els:
        t = e.get("tags", {})
        if "lat" in e:
            lat, lon = e["lat"], e["lon"]
        elif "center" in e:
            lat, lon = e["center"]["lat"], e["center"]["lon"]
        else:
            continue
        out.append({"names": {norm(t.get(k, "")) for k in ("name", "name:en", "alt_name", "old_name") if t.get(k)},
                    "name": t.get("name:en") or t.get("name"), "lat": lat, "lon": lon, "tags": t})
    return out


def nominatim_glacier(name, ll, variants=()):
    """Glacier outline from a Nominatim result (natural=glacier polygon near the expected position)."""
    path = os.path.join(RAW, "nominatim_glaciers.json")
    if not os.path.exists(path):
        return None
    for r in load(path).get(name, []):
        if (r["category"] == "natural" and r["type"] == "glacier" and r["geojson"]["type"] in ("Polygon", "MultiPolygon")
                and norm(r.get("name") or "") in {norm(name), *map(norm, variants)}):  # exact name: "East Rathong" is not "Rathong"
            g = make_valid(shape(r["geojson"]))
            if geom_km(g, ll) < 40:
                return g
    return None


def build_ranges(states):
    """Mountain ranges and hill ranges as areas from the GMBA Mountain Inventory v2 (CC BY 4.0)."""
    print("Mountain ranges (GMBA)")
    path = os.path.join(RAW, "gmba_india_full.geojson")
    if not os.path.exists(path):
        print("  (GMBA data missing)")
        return
    feats, pts = [], []
    found = set()
    cpath = os.path.join(RAW, "central_ranges.geojson")  # scripts/build_central_ranges.py
    central = ({f["properties"]["name"]: make_valid(shape(f["geometry"])) for f in load(cpath)["features"]}
               if os.path.exists(cpath) else {})
    for f in load(path)["features"]:
        p = f["properties"]
        name = p.get("MapName")
        tier = "major" if name in C.RANGES_MAJOR else "minor" if name in C.RANGES_MINOR else None
        if not tier or not f.get("geometry"):
            continue
        found.add(name)
        disp = (C.RANGES_MAJOR if tier == "major" else C.RANGES_MINOR)[name]
        raw = make_valid(shape(f["geometry"]))
        # GMBA outlines only the rugged terrain, so a range comes out as scattered patches. Close gaps of up to
        # ~6 km (buffer out, then back in) so each range reads as one continuous, clickable area.
        geom = clean_poly(raw.buffer(0.06, 8).buffer(-0.055, 8), 0.003)
        props = {"id": "range-" + re.sub(r"[^a-z]", "", disp.lower()), "name": disp, "type": "Mountain range" if tier == "major" else "Hills / sub-range",
                 "tier": tier, "area_km2": round(float(p.get("Area") or 0)), "parent": " › ".join(p.get("Path", "").split(" > ")[-3:-1]),
                 "src": "gmba", "basis": "GMBA Mountain Inventory v2, gaps under ~6 km closed"}
        if name in central:  # GMBA keeps only the most rugged patches of these: use the elevation-derived outline
            geom = clean_poly(safe_union([central[name], geom]), 0.003)
            props.update(src="dem", area_km2=round(area_km2(geom)),
                         basis="Hilly terrain (relief ≥110 m within ~2.5 km, Mapzen terrain tiles) in the range's corridor "
                               + ("north of the Narmada, Jobat to Katni" if name == "Vindhya Range"
                                  else "between the Narmada and the Tapi–Purna / Nagpur plains, Rajpipla to Amarkantak"))
        if p.get("Elev_High"):
            props["ele_high_m"] = int(p["Elev_High"])
        props["state"] = states_overlapping(states, geom)
        feats.append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
        rp = geom.representative_point()
        pts.append(pt_feature(rp.x, rp.y, props))
    if "Amarkantak Plateau" in central:  # traced from elevation (scripts/build_central_ranges.py)
        geom = clean_poly(central["Amarkantak Plateau"], 0.002)
        props = {"id": "range-amarkantakplateau", "name": "Amarkantak Plateau", "type": "Hills / sub-range", "tier": "minor",
                 "area_km2": round(area_km2(geom)), "parent": "Satpura Range › Maikal Range", "ele_high_m": 1065, "src": "dem",
                 "basis": "Land above 950 m around Amarkantak (Mapzen terrain tiles); source of the Narmada, Son and Johilla",
                 "state": states_overlapping(states, geom),
                 "note": "Amarkantak town and the Narmada's source are in Anuppur district, Madhya Pradesh; the plateau's "
                         "southern edge extends into Chhattisgarh (Gaurela-Pendra-Marwahi)."}
        feats.append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
        rp = geom.representative_point()
        pts.append(pt_feature(rp.x, rp.y, props))
    missing = sorted((set(C.RANGES_MAJOR) | set(C.RANGES_MINOR)) - found)
    write("india/ranges.geojson", feats, 3)
    write("india/ranges_pts.geojson", pts, 3)
    report["ranges"] = {"drawn": len(feats), "missing": missing}
    print("  ranges drawn:", len(feats), "missing:", missing)


def build_glaciers(states):
    print("Glaciers")
    src = os.path.join(RAW, "osm_glaciers.json")
    dst = os.path.join(RAW, "osm_glaciers.geojson")
    if os.path.exists(src) and (not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src)):
        subprocess.run([NODE, os.path.join(ROOT, "scripts", "osm2geojson.mjs"), src, dst], check=True)
    polys = osm_polys("osm_glaciers.geojson")
    src, dst = os.path.join(RAW, "osm_glaciers_ids.json"), os.path.join(RAW, "osm_glaciers_ids.geojson")
    if os.path.exists(src) and (not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src)):
        subprocess.run([NODE, os.path.join(ROOT, "scripts", "osm2geojson.mjs"), src, dst], check=True)
    by_id = {f["properties"].get("id"): make_valid(shape(f["geometry"])) for f in load(dst)["features"]} if os.path.exists(dst) else {}
    gp = os.path.join(RAW, "glims_glaciers.geojson")
    glims = {f["properties"]["name"]: make_valid(shape(f["geometry"])) for f in load(gp)["features"]} if os.path.exists(gp) else {}
    feats, pts = [], []
    for name, region, osm, ll in C.GLACIERS:
        want = {norm(n) for n in osm}
        c = [x for x in polys if (norm(x["name"]) in want or norm(x["raw"]) in want) and geom_km(x["geom"], ll) < 40]
        props = {"id": "glacier-" + re.sub(r"[^a-z]", "", name.lower()), "name": name, "type": "Glacier", "state": region}
        fixed = None
        if name in C.GLACIER_OSM_IDS and all(i in by_id for i in C.GLACIER_OSM_IDS[name][0]):
            fixed = (safe_union([by_id[i] for i in C.GLACIER_OSM_IDS[name][0]]), "osm", C.GLACIER_OSM_IDS[name][1])
        elif name in C.GLACIER_GLIMS and name in glims:
            fixed = (glims[name], "glims", C.GLACIER_GLIMS[name])
        if fixed:
            geom = clean_poly(fixed[0], 0.0003)
            props.update(src=fixed[1], basis=fixed[2], area_km2=round(area_km2(geom), 1))
            feats.append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
            rp = geom.representative_point()
            pts.append(pt_feature(rp.x, rp.y, props))
        elif name in C.GLACIER_POINTS:
            (la, lo), basis = C.GLACIER_POINTS[name]
            props.update(src="osm-point", basis=basis)
            pts.append(pt_feature(lo, la, props))
        elif c:
            geom = clean_poly(safe_union([x["geom"] for x in c]), 0.0003)
            props.update(src="osm", area_km2=round(area_km2(geom), 1))
            feats.append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
            rp = geom.representative_point()
            pts.append(pt_feature(rp.x, rp.y, props))
        elif (ng := nominatim_glacier(name, ll, osm)) is not None:
            geom = clean_poly(ng, 0.0003)
            props.update(src="osm", area_km2=round(area_km2(geom), 1))
            feats.append({"type": "Feature", "properties": props, "geometry": mapping(geom)})
            rp = geom.representative_point()
            pts.append(pt_feature(rp.x, rp.y, props))
        elif (w := wiki_hit(name, ll, kind="glacier")):
            props.update(src="wiki-point", wiki=w["title"])
            pts.append(pt_feature(w["lon"], w["lat"], props))
        else:
            props["src"] = "approx"
            pts.append(pt_feature(ll[1], ll[0], props))
    write("india/glaciers.geojson", feats)
    write("india/glaciers_pts.geojson", pts)
    report["glaciers"] = [(f["properties"]["name"], f["properties"]["src"]) for f in pts]


def build_points(states):
    print("Passes / dams / peaks / physiography")
    # passes
    nodes = _nodes("osm_passes.json")
    feats, rep = [], []
    for name, region, osm, ll in C.PASSES:
        want = {norm(n) for n in osm}
        c = sorted([n for n in nodes if n["names"] & want and km((n["lat"], n["lon"]), ll) < 15],
                   key=lambda n: km((n["lat"], n["lon"]), ll))
        props = {"id": "pass-" + re.sub(r"[^a-z]", "", name.lower()), "name": name, "type": "Pass", "region": region}
        if name in C.PASS_POINTS:
            (la, lo), basis = C.PASS_POINTS[name]
            props.update(src="osm-point", basis=basis)
            feats.append(pt_feature(lo, la, props))
        elif c:
            n = c[0]
            if n["tags"].get("ele"):
                props["ele_m"] = n["tags"]["ele"]
            props["src"] = "osm-point"
            feats.append(pt_feature(n["lon"], n["lat"], props))
        elif (h := nominatim_hit(name, ll, "pass")):
            props["src"] = "osm-point"
            feats.append(pt_feature(float(h["lon"]), float(h["lat"]), props))
        elif (w := wiki_hit(name, ll, kind="pass")):
            props.update(src="wiki-point", wiki=w["title"])
            feats.append(pt_feature(w["lon"], w["lat"], props))
        else:
            props["src"] = "approx"
            feats.append(pt_feature(ll[1], ll[0], props))
        rep.append((name, props["src"], round(km((feats[-1]["geometry"]["coordinates"][1], feats[-1]["geometry"]["coordinates"][0]), ll), 1)))
    enrich_passes(feats)
    write("india/passes.geojson", feats, 5)
    report["passes"] = rep

    # dams
    nodes = _nodes("osm_dams.json")
    feats, rep = [], []
    for name, river, state, rx, ll in C.DAMS:
        r = re.compile(rx, re.I)
        c = sorted([n for n in nodes if any(r.search(x) for x in n["names"]) and km((n["lat"], n["lon"]), ll) < 8],
                   key=lambda n: km((n["lat"], n["lon"]), ll))
        props = {"id": "dam-" + re.sub(r"[^a-z]", "", name.lower()), "name": name, "type": "Dam", "river": river, "state": state}
        if c:
            props["src"] = "osm-point"
            feats.append(pt_feature(c[0]["lon"], c[0]["lat"], props))
        elif (h := nominatim_hit(name, ll, "dam", 8)):
            props["src"] = "osm-point"
            feats.append(pt_feature(float(h["lon"]), float(h["lat"]), props))
        elif (w := wiki_hit(name, ll, 30, kind="dam")):
            props.update(src="wiki-point", wiki=w["title"])
            feats.append(pt_feature(w["lon"], w["lat"], props))
        else:
            props["src"] = "approx"
            feats.append(pt_feature(ll[1], ll[0], props))
        rep.append((name, props["src"], round(km((feats[-1]["geometry"]["coordinates"][1], feats[-1]["geometry"]["coordinates"][0]), ll), 1)))
    write("india/dams.geojson", feats, 5)
    report["dams"] = rep

    # peaks
    nodes = _nodes("osm_peaks.json")
    feats, rep = [], []
    for name, rng, region, osm, ll in C.PEAKS:
        want = {norm(n) for n in osm}
        c = sorted([n for n in nodes if n["names"] & want and km((n["lat"], n["lon"]), ll) < 20],
                   key=lambda n: km((n["lat"], n["lon"]), ll))
        props = {"id": "peak-" + re.sub(r"[^a-z]", "", name.lower()), "name": name, "type": "Peak", "range": rng, "region": region}
        if name in C.PEAK_DEM:
            props.update(src="dem", ele_m=str(C.PEAK_DEM[name][0]), basis=C.PEAK_DEM[name][1])
            feats.append(pt_feature(ll[1], ll[0], props))
        elif c:
            n = c[0]
            if n["tags"].get("ele"):
                props["ele_m"] = re.sub(r"[^0-9.]", "", n["tags"]["ele"]) or None
            props["src"] = "osm-point"
            feats.append(pt_feature(n["lon"], n["lat"], props))
        elif (h := nominatim_hit(name, ll, "peak")):
            props["src"] = "osm-point"
            feats.append(pt_feature(float(h["lon"]), float(h["lat"]), props))
        elif (w := wiki_hit(name, ll, kind="peak")):
            props.update(src="wiki-point", wiki=w["title"])
            feats.append(pt_feature(w["lon"], w["lat"], props))
        else:
            props["src"] = "approx"
            feats.append(pt_feature(ll[1], ll[0], props))
        rep.append((name, props["src"], round(km((feats[-1]["geometry"]["coordinates"][1], feats[-1]["geometry"]["coordinates"][0]), ll), 1), props.get("ele_m")))
    write("india/peaks.geojson", feats, 5)
    report["peaks"] = rep

    # physiographic labels
    feats = [pt_feature(ll[1], ll[0], {"id": "phys-" + re.sub(r"[^a-z]", "", n.lower()), "name": n, "type": kind.title(),
                                       "kind": kind, "rot": rot, "src": "label"})
             for n, kind, ll, rot in C.PHYSIO]
    write("india/physio.geojson", feats)


def build_confluences(states):
    """Prayags / sangams: the point where the two mapped river courses meet (india/rivers.geojson)."""
    print("Confluences")
    from shapely.geometry import Point
    from shapely.ops import nearest_points
    rv = {}
    for f in load(os.path.join(OUT, "india", "rivers.geojson"))["features"]:
        rv.setdefault(f["properties"]["name"], []).append(shape(f["geometry"]))
    rv = {k: unary_union(v) for k, v in rv.items()}
    feats, rep = [], []
    for name, (main, trib), state, hint, note in C.CONFLUENCES:
        props = {"id": "conf-" + re.sub(r"[^a-z]", "", name.lower()), "name": name, "type": "Confluence",
                 "rivers": " + ".join(x for x in (main, trib) if x and x != "start"), "state": state, "note": note}
        h = Point(hint[1], hint[0])
        pt, how = None, ""
        if main in rv and trib in rv:
            zone = h.buffer(0.3)
            a, b = rv[main].intersection(zone), rv[trib].intersection(zone)
            if not a.is_empty and not b.is_empty:
                pa, pb = nearest_points(a, b)
                if pa.distance(pb) * 111 < 1.5:
                    pt, how = pb, "where the mapped courses of the two rivers meet"
        elif main in rv and trib == "start":
            ends = [Point(ls.coords[0]) for ls in getattr(rv[main], "geoms", [rv[main]])] + \
                   [Point(ls.coords[-1]) for ls in getattr(rv[main], "geoms", [rv[main]])]
            e = min(ends, key=lambda p: p.distance(h))
            if e.distance(h) * 111 < 15:
                pt, how = e, f"head of the mapped {main}"
        elif main in rv and trib is None:
            pt = nearest_points(rv[main], h)[0]
            if pt.distance(h) * 111 < 3:
                how = f"on the mapped {main} at the town"
            else:
                pt = None
        if pt is None:
            props["src"] = "approx"
            pt = h
        else:
            props.update(src="river-junction", basis="Point computed " + how)
        feats.append(pt_feature(round(pt.x, 5), round(pt.y, 5), props))
        rep.append((name, props["src"], round(pt.distance(h) * 111, 1)))
    write("india/confluences.geojson", feats, 5)
    report["confluences"] = rep
    print("  approx:", [r[0] for r in rep if r[1] == "approx"])


# ----------------------------------------------------------------------------- per-state geography
def build_states_geo(states):
    """For each state/UT: neighbours (states, countries) and every mapped feature inside it -> india/states_geo.json"""
    print("States: geography")
    from shapely.geometry import Point
    sg = dict(states)
    names = list(sg)
    out = {n: {"neighbours": [], "countries": []} for n in names}
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            if sg[a].buffer(0.01).intersects(sg[b]):
                out[a]["neighbours"].append(b)
                out[b]["neighbours"].append(a)
    others = [(f["properties"]["name"], make_valid(shape(f["geometry"])))
              for f in load(os.path.join(OUT, "world", "countries.geojson"))["features"]
              if f["properties"].get("code") != "IND" and f["geometry"]]
    for n in names:
        zone = sg[n].buffer(0.03)
        out[n]["countries"] = sorted({c for c, g in others if zone.intersects(g)})
        out[n]["area_km2_map"] = round(area_km2(sg[n]))

    def add(layer, key, feats, use_state_field=False):
        for f in feats:
            p = f["properties"]
            g = shape(f["geometry"])
            hits = [n for n in names if (p.get("state") and n in p["state"]) ] if use_state_field else []
            if layer == "physio" and p["name"] in C.PHYSIO_STATES:
                hits = [n for n in C.PHYSIO_STATES[p["name"]] if n in sg]
            if not hits:
                if g.geom_type == "Point":
                    hits = [n for n in names if sg[n].buffer(0.02).contains(g)][:1]
                else:
                    hits = [n for n in names if sg[n].intersects(g) and sg[n].intersection(g).area > 0.05 * max(g.area, 1e-12)]
            for n in hits:
                item = {"name": p["name"], "src": p.get("src")}
                for k in ("area_km2", "ele_m", "river", "rivers", "kind", "system"):
                    if p.get(k) not in (None, ""):
                        item[k] = p[k]
                out[n].setdefault(key, []).append(item)
    L = lambda f: load(os.path.join(OUT, "india", f))["features"]  # noqa: E731
    add("np", "national_parks", L("np_pts.geojson"), True)
    add("tr", "tiger_reserves", L("tr_pts.geojson"), True)
    add("br", "biosphere_reserves", L("br_pts.geojson"), True)
    add("ramsar", "ramsar_sites", L("ramsar_pts.geojson"), True)
    add("lakes", "lakes", L("lakes_pts.geojson"), True)
    add("passes", "passes", L("passes.geojson"))
    add("peaks", "peaks", L("peaks.geojson"))
    add("dams", "dams", L("dams.geojson"))
    if os.path.exists(os.path.join(OUT, "india", "glaciers_pts.geojson")):
        add("glaciers", "glaciers", L("glaciers_pts.geojson"))
    if os.path.exists(os.path.join(OUT, "india", "confluences.geojson")):
        add("confluences", "confluences", L("confluences.geojson"))
    add("physio", "relief", L("physio.geojson"))
    if os.path.exists(os.path.join(OUT, "india", "ranges.geojson")):
        for f in L("ranges.geojson"):
            g = make_valid(shape(f["geometry"]))
            for n in names:
                if sg[n].intersects(g) and sg[n].intersection(g).area > 0.02 * min(g.area, sg[n].area):
                    p = f["properties"]
                    out[n].setdefault("ranges" if p["tier"] == "major" else "hills", []).append(
                        {"name": p["name"], "src": "gmba", "ele_m": p.get("ele_high_m")})
    # rivers: those with at least ~15 km inside the state, longest stretch first
    for f in L("rivers.geojson"):
        g = shape(f["geometry"])
        for n in names:
            if not sg[n].intersects(g):
                continue
            inside = sg[n].intersection(g)
            km_in = sum(line_km(x) for x in getattr(inside, "geoms", [inside]) if x.geom_type == "LineString")
            if km_in >= 15:
                out[n].setdefault("rivers", []).append({"name": f["properties"]["name"], "km_in_state": round(km_in),
                                                        "system": f["properties"].get("system")})
    for n in names:
        if out[n].get("rivers"):
            out[n]["rivers"].sort(key=lambda r: -r["km_in_state"])
        for k in ("national_parks", "tiger_reserves", "lakes", "peaks"):
            if out[n].get(k):
                out[n][k].sort(key=lambda x: -(float(x.get("area_km2") or x.get("ele_m") or 0)))
        out[n]["neighbours"].sort()
    with open(os.path.join(OUT, "india", "states_geo.json"), "w", encoding="utf8") as fh:
        json.dump(out, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"  wrote india/states_geo.json ({len(out)} states/UTs)")
    # tag every India feature with its states (`st`) so the map can show only the selected states' features
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import tag_states
    tag_states.main()


# ----------------------------------------------------------------------------- world


def build_straits(w):
    """Major straits/channels missing from Natural Earth, from OSM via Nominatim (scripts/fetch_straits.py)."""
    import importlib.util
    path = os.path.join(RAW, "straits_nominatim.json")
    if not os.path.exists(path):
        return
    spec = importlib.util.spec_from_file_location("fs", os.path.join(ROOT, "scripts", "fetch_straits.py"))
    fs = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(fs)
    cache = load(path)
    polys = load(os.path.join(w, "marine_polys.geojson"))
    pts = load(os.path.join(w, "marine.geojson"))
    lines, rep = [], []
    rank = {"Polygon": 0, "MultiPolygon": 0, "LineString": 1, "MultiLineString": 1, "Point": 2}
    for name, kind, ll, terms in fs.STRAITS:
        cands = []
        for t in terms:
            for r in cache.get(t, []):
                if r["category"] not in ("natural", "place") or r["type"] not in ("strait", "water", "locality", "bay", "sea"):
                    continue
                if km((float(r["lat"]), float(r["lon"])), ll) > 300:
                    continue
                cands.append(r)
        props = {"name": name, "kind": kind, "rank": 4}
        if not cands:
            props["src"] = "approx"
            pts["features"].append(pt_feature(ll[1], ll[0], props))
            rep.append((name, "approx"))
            continue
        best = min(cands, key=lambda r: (rank.get(r["geojson"]["type"], 3), r["type"] != "strait"))
        g = shape(best["geojson"])
        gt = g.geom_type
        if gt in ("Polygon", "MultiPolygon"):
            props["src"] = "osm"
            x0, y0, x1, y1 = g.bounds  # big seas get coarser outlines than narrow straits
            tol = max(0.01, max(x1 - x0, y1 - y0) / 250)
            if gt == "MultiPolygon":  # drop specks (ice-front islets) under 2% of the largest part
                biggest = max(p.area for p in g.geoms)
                g = MultiPolygon([p for p in g.geoms if p.area >= biggest * 0.02])
            from shapely import set_precision
            g = make_valid(g.simplify(tol))
            try:
                g = set_precision(g, 0.01)
            except Exception:  # GEOS can refuse an awkward outline: keep it unrounded
                pass
            polys["features"].append({"type": "Feature", "properties": props, "geometry": mapping(g)})
            lp = g.representative_point()
        elif gt in ("LineString", "MultiLineString"):
            props["src"] = "osm-line"
            lines.append({"type": "Feature", "properties": props, "geometry": mapping(g.simplify(0.005))})
            lp = g.interpolate(0.5, normalized=True) if gt == "LineString" else g.centroid
        else:
            props["src"] = "osm-point"
            lp = g
        pts["features"].append(pt_feature(round(lp.x, 3), round(lp.y, 3), props))
        rep.append((name, props["src"]))
    for fn, fc in (("marine_polys.geojson", polys), ("marine.geojson", pts)):
        json.dump(fc, open(os.path.join(w, fn), "w", encoding="utf8"), ensure_ascii=False)
    write("world/marine_lines.geojson", lines, 3)
    report["straits"] = rep
    print("  straits from OSM:", rep)


def build_world_rivers():
    """Curated major rivers, each stitched from every Natural Earth stretch that belongs to it (all ranks, incl. reaches
    through lakes and reservoirs), so courses are complete. Far-away namesakes are dropped."""
    import sys as _s
    _s.path.insert(0, os.path.join(ROOT, "scripts"))
    from world_rivers import WORLD_RIVERS
    from shapely.ops import unary_union, linemerge
    ne = load(os.path.join(RAW, "ne_10m_rivers_lake_centerlines.geojson"))["features"]
    feats, rep = [], []
    for name, aliases in WORLD_RIVERS.items():
        segs = [(shape(f["geometry"]), f["properties"].get("scalerank") or 9) for f in ne
                if f.get("geometry") and f["properties"].get("name") in aliases]
        if not segs:
            rep.append((name, "missing")); continue
        # connected pieces (0.3 deg snap); keep the main course and pieces within 1 deg of it
        blobs = unary_union([g.buffer(0.03) for g, _ in segs])
        blobs = sorted(getattr(blobs, "geoms", [blobs]), key=lambda b: -b.area)
        main = blobs[0]
        keep = [b for b in blobs if main.distance(b) < 1.0]
        lines = [g for g, _ in segs if any(b.intersects(g) for b in keep)]
        rank = min(r for g, r in segs if any(b.intersects(g) for b in keep))
        geom = unary_union(lines)
        if geom.geom_type == "MultiLineString":
            geom = linemerge(geom)
        geom = geom.simplify(0.01)
        feats.append({"type": "Feature", "properties": {"name": name, "id": "wr-" + re.sub(r"[^a-z]", "", name.lower()),
                      "scalerank": rank, "type": "River", "src": "ne"}, "geometry": mapping(geom)})
        rep.append((name, len(lines)))
    write("world/rivers.geojson", feats, 3)
    report["world_rivers"] = rep
    print("  world rivers:", len(feats))


def build_world():
    print("World")
    w = os.path.join(OUT, "world")
    os.makedirs(w, exist_ok=True)
    mapshaper(os.path.join(RAW, "ne_10m_admin_0_countries_ind.geojson"),
              "-filter-fields", "NAME,NAME_EN,ADM0_A3,CONTINENT,MAPCOLOR7,SUBREGION",
              "-rename-fields", "name=NAME_EN,code=ADM0_A3,continent=CONTINENT,color=MAPCOLOR7,subregion=SUBREGION",
              "-simplify", "dp", "interval=3000", "keep-shapes", "-clean",
              "-o", "format=geojson", "precision=0.001", os.path.join(w, "countries.geojson"))
    mapshaper(os.path.join(w, "countries.geojson"), "-points", "inner",
              "-o", "format=geojson", "precision=0.01", os.path.join(w, "country_labels.geojson"))
    # rivers & lakes
    build_world_rivers()
    mapshaper(os.path.join(RAW, "ne_10m_lakes.geojson"),
              "-filter", "scalerank <= 5", "-filter-fields", "name,scalerank",
              "-simplify", "dp", "interval=2000", "keep-shapes", "-o", "format=geojson", "precision=0.001", os.path.join(w, "lakes.geojson"))
    # physical regions (ranges, deserts, plateaus ...) polygons + label points
    mapshaper(os.path.join(RAW, "ne_10m_geography_regions_polys.geojson"),
              "-filter", "SCALERANK <= 4 && ['Range/mtn','Desert','Plateau','Basin','Plain','Lowland','Peninsula','Tundra','Wetlands','Delta','Valley','Depression','Gorge','Coast','Pen/cape','Island group','Isthmus','Geoarea'].indexOf(FEATURECLA) > -1",
              "-each", "name=NAME_EN || NAME, kind=FEATURECLA, rank=SCALERANK",
              "-filter-fields", "name,kind,rank",
              "-simplify", "dp", "interval=5000", "keep-shapes", "-o", "format=geojson", "precision=0.01", os.path.join(w, "regions.geojson"))
    # Natural Earth classification errors: Punjab is a plain (tagged Desert), Caatinga is semi-arid scrubland,
    # the Tassili are plateaus in the Sahara.
    regs = load(os.path.join(w, "regions.geojson"))
    fixed = []
    for f in regs["features"]:
        n = f["properties"].get("name")
        if n in ("Punjab", "Caatinga"):
            continue
        if n in ("Tassili n'Ajjer", "Tassili oua-n-Ahaggar"):
            f["properties"]["kind"] = "Plateau"
        fixed.append(f)
    regs["features"] = fixed
    json.dump(regs, open(os.path.join(w, "regions.geojson"), "w", encoding="utf8"), ensure_ascii=False)
    mapshaper(os.path.join(w, "regions.geojson"), "-points", "inner", "-o", "format=geojson", "precision=0.01",
              os.path.join(w, "region_labels.geojson"))
    # seas, gulfs, bays, straits, channels: boundaries + label points (straits/channels kept at every rank)
    mapshaper(os.path.join(RAW, "ne_10m_geography_marine_polys.geojson"),
              "-filter", "!!name && featurecla != 'generic' && (scalerank <= 6 || featurecla == 'strait' || featurecla == 'channel' || featurecla == 'gulf')",
              "-each", "kind=name == 'Dardanelles' ? 'strait' : featurecla, rank=name == 'Dardanelles' ? 5 : scalerank, src='ne', name = name == 'Bab el Mandeb' ? 'Bab-el-Mandeb Strait' : name == 'Bosporus' ? 'Bosporus Strait' : name == 'Dardanelles' ? 'Dardanelles Strait' : name == 'Estrecho de Magellanes' ? 'Strait of Magellan' : name",
              "-filter-fields", "name,kind,rank,src", "-simplify", "dp", "interval=2500", "keep-shapes",
              "-o", "format=geojson", "precision=0.01", os.path.join(w, "marine_polys.geojson"))
    mapshaper(os.path.join(w, "marine_polys.geojson"), "-points", "inner",
              "-o", "format=geojson", "precision=0.01", os.path.join(w, "marine.geojson"))
    build_straits(w)
    from world_straits_info import STRAIT_INFO
    for fn in ("marine.geojson", "marine_polys.geojson", "marine_lines.geojson"):
        fp = os.path.join(w, fn)
        if not os.path.exists(fp):
            continue
        fc = load(fp)
        for f in fc["features"]:
            info = STRAIT_INFO.get(f["properties"].get("name"))
            if info:
                if info[0]: f["properties"]["connects"] = info[0]
                if info[1]: f["properties"]["separates"] = info[1]
        json.dump(fc, open(fp, "w", encoding="utf8"), ensure_ascii=False)
    # peaks
    mapshaper(os.path.join(RAW, "ne_10m_geography_regions_elevation_points.geojson"),
              "-filter", "scalerank <= 3 && !!name", "-each", "kind=featurecla, ele=elevation, rank=scalerank",
              "-filter-fields", "name,kind,ele,rank",
              "-o", "format=geojson", "precision=0.001", os.path.join(w, "peaks.geojson"))
    rv = [f for f in load(os.path.join(w, "rivers.geojson"))["features"] if f.get("geometry") and f["properties"].get("name")]
    write("world/river_labels.geojson", river_label_points(rv, every_km=900, min_km=300), 3)
    apply_world_study_data(w)
    for fn in sorted(os.listdir(w)):  # drop features whose geometry vanished during simplification
        d = load(os.path.join(w, fn))
        d["features"] = [f for f in d["features"] if f.get("geometry")]
        with open(os.path.join(w, fn), "w", encoding="utf8") as fh:
            json.dump(d, fh, ensure_ascii=False, separators=(",", ":"))
    for fn in sorted(os.listdir(w)):
        print(f"  world/{fn}: {os.path.getsize(os.path.join(w, fn))/1e6:.2f} MB")


if __name__ == "__main__":
    which = sys.argv[1:] or ["india", "world"]
    if "ranges" in which:  # quick rebuild: mountain ranges + per-state lists only
        states, india = build_india_base()
        build_ranges(states)
        build_states_geo(states)
        sys.exit(0)
    if "rivers" in which:  # quick rebuild: rivers, confluences + per-state lists
        states, india = build_india_base()
        build_rivers(states, india)
        build_confluences(states)
        build_states_geo(states)
        cov_path = os.path.join(ROOT, "data", "coverage.json")
        cov = load(cov_path) if os.path.exists(cov_path) else {}
        cov.update(report)
        with open(cov_path, "w", encoding="utf8") as fh:
            json.dump(cov, fh, ensure_ascii=False, indent=1)
        sys.exit(0)
    if "points" in which:  # quick rebuild: lakes, passes/dams/peaks, glaciers, ranges + per-state lists
        states, india = build_india_base()
        build_lakes(states)
        build_points(states)
        build_glaciers(states)
        build_confluences(states)
        build_ranges(states)
        build_states_geo(states)
        cov_path = os.path.join(ROOT, "data", "coverage.json")
        cov = load(cov_path) if os.path.exists(cov_path) else {}
        cov.update(report)
        with open(cov_path, "w", encoding="utf8") as fh:
            json.dump(cov, fh, ensure_ascii=False, indent=1)
        sys.exit(0)
    if "world" in which:
        build_world()
    if "india" in which:
        for f in ("osm_protected", "osm_lakes", "osm_rivers"):
            src, dst = os.path.join(RAW, f + ".json"), os.path.join(RAW, f + ".geojson")
            if os.path.exists(src) and (not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src)):
                subprocess.run([NODE, "--max-old-space-size=8192", os.path.join(ROOT, "scripts", "osm2geojson.mjs"), src, dst], check=True)
        states, india = build_india_base()
        build_rivers(states, india)          # first: park outlines are trimmed against boundary rivers
        prot = build_protected(states, india)
        build_ramsar(states, prot)
        build_lakes(states)
        build_points(states)
        build_glaciers(states)
        build_confluences(states)
        build_ranges(states)
        build_states_geo(states)
        with open(os.path.join(ROOT, "data", "coverage.json"), "w", encoding="utf8") as fh:
            json.dump(report, fh, ensure_ascii=False, indent=1)
        print("coverage report -> data/coverage.json")
