"""Add curated knowledge to the Atlas data and strip source/boundary notes from the info cards.

- National Parks, Tiger Reserves, Biosphere Reserves, Ramsar sites: notified (designated) area, its size rank
  within the layer, and a short description (scripts/info_pa.py, scripts/info_ramsar.py).
- Rivers: where it rises, where it ends (sea or parent river), tributary of, states it flows through, length and a
  description (scripts/info_rivers.py).
- National Waterways: start and end points (public/data/india/waterways_ends.geojson).
- State profiles (states_geo.json): protected areas listed by notified area; no mapped areas.

Run: python scripts/enrich_info.py   (idempotent: re-running gives the same output)
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from info_pa import BR, NP, TR  # noqa: E402
from info_ramsar import RAMSAR  # noqa: E402
from info_rivers import RIVERS, SYSTEM_FIX  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IND = os.path.join(ROOT, "public", "data", "india")

# properties that only described where a boundary or position came from
DROP = ("basis", "coarse", "trimmed_at", "url", "wiki")


def load(fn):
    with open(os.path.join(IND, fn), encoding="utf-8") as fh:
        return json.load(fh)


def save(fn, data):
    with open(os.path.join(IND, fn), "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, separators=(",", ":"))


def ordinal(n):
    suf = "th" if 10 <= n % 100 <= 20 else {1: "st", 2: "nd", 3: "rd"}.get(n % 10, "th")
    return f"{n}{suf}"


def clean(p):
    for k in DROP:
        p.pop(k, None)
    if p.get("note", "").startswith("Named 'Sirohi' in OpenStreetMap"):
        p.pop("note")


def protected(prefix, table, label, key_of=lambda p: p["id"]):
    """Fill notified area + description on the point and polygon files, then rank by notified area."""
    files = [f"{prefix}_pts.geojson", f"{prefix}.geojson"]
    pts = load(files[0])
    info = {}
    for f in pts["features"]:
        p = f["properties"]
        k = key_of(p)
        area, desc = table.get(k, (None, None)) if isinstance(table.get(k), tuple) else (None, table.get(k))
        if area is not None:
            p["notified_km2"] = area
        elif prefix == "ramsar":
            p["notified_km2"] = p.get("area_km2")  # the Ramsar list's designated area
        if desc:
            p["desc"] = desc
        info[p["id"]] = p
    missing_area = [p["name"] for p in info.values() if not p.get("notified_km2")]
    missing_desc = [p["name"] for p in info.values() if not p.get("desc")]
    if missing_area or missing_desc:
        print(f"{label}: no area for {missing_area}; no description for {missing_desc}")
    ranked = sorted(info.values(), key=lambda p: -float(p.get("notified_km2") or 0))
    total = len(ranked)
    for i, p in enumerate(ranked, 1):
        if p.get("notified_km2"):
            p["size_rank"] = f"{ordinal(i)} largest of {total} {label}"
    for p in info.values():
        clean(p)
    save(files[0], pts)
    poly = load(files[1])
    for f in poly["features"]:
        p = f["properties"]
        src = info.get(p.get("id"))
        if src:
            for k in ("notified_km2", "desc", "size_rank", "note"):
                if src.get(k) is not None:
                    p[k] = src[k]
        clean(p)
    save(files[1], poly)
    return {p["name"]: p.get("notified_km2") for p in info.values()}


def rivers():
    fc = load("rivers.geojson")
    missing = []
    for f in fc["features"]:
        p = f["properties"]
        r = RIVERS.get(p["id"])
        if not r:
            missing.append(p["id"])
            continue
        rises, ends, trib, desc, *rest = r
        p["rises"] = rises
        p["mouth"] = ends
        if trib:
            p["tributary_of"] = trib
        else:
            p.pop("tributary_of", None)
        p["desc"] = desc
        if rest:
            p["length_km"] = rest[0]
        sts = [s for s in (p.get("st") or "").split("|") if s]
        if p["id"] == "river-brahmaputra":
            sts = ["Arunachal Pradesh", "Assam"]
        if sts:
            p["flows_through"] = ", ".join(sts)
        if p["id"] in SYSTEM_FIX:
            p["system"] = SYSTEM_FIX[p["id"]]
        clean(p)
    if missing:
        print("rivers without info:", missing)
    save("rivers.geojson", fc)


# National Waterway end points: (place, lon, lat) for the start and the end of each route
NW_ENDS = {
    "nw-1": (("Prayagraj", 81.885, 25.435), ("Haldia", 88.065, 22.03)),
    "nw-2": (("Dhubri", 89.985, 26.02), ("Sadiya", 95.41, 27.886)),
    "nw-3": (("Kollam", 76.58, 8.89), ("Kottapuram", 76.19, 10.2)),
    "nw-4": (("Kakinada", 82.24, 16.95), ("Puducherry", 79.83, 11.93)),
    "nw-5": (("Talcher", 85.238, 20.961), ("Geonkhali", 88.04, 22.08)),
    "nw-16": (("Lakhipur", 93.018, 24.789), ("Bhanga", 92.354, 24.88)),
    "nw-97": (("Namkhana", 88.23, 21.77), ("Atharabanki Khal (Bangladesh border)", 89.05, 22.33)),
    "nw-68": (("Usgaon bridge", 74.078, 15.462), ("Mandovi mouth, Arabian Sea", 73.807, 15.487)),
    "nw-111": (("Sanvordem bridge", 74.12, 15.271), ("Mormugao port", 73.80, 15.41)),
    "nw-73": (("Upper end, lower Narmada", 73.657, 21.884), ("Gulf of Khambhat", 72.661, 21.639)),
}


def km(a, b):
    lat = math.radians((a[1] + b[1]) / 2)
    return math.hypot((a[0] - b[0]) * 111.32 * math.cos(lat), (a[1] - b[1]) * 110.57)


def waterways():
    fc = load("waterways.geojson")
    out = []
    for f in fc["features"]:
        p = f["properties"]
        clean(p)
        ends = NW_ENDS.get(p["id"])
        if not ends:
            print("waterway without end points:", p["id"])
            continue
        g = f["geometry"]
        verts = [c for part in (g["coordinates"] if g["type"] == "MultiLineString" else [g["coordinates"]]) for c in part]
        for role, (place, lon, lat) in zip(("Start", "End"), ends):
            # sit on the drawn route when it passes within 15 km of the place
            near = min(verts, key=lambda c: km(c, (lon, lat)))
            pos = near if km(near, (lon, lat)) <= 15 else [lon, lat]
            out.append({"type": "Feature", "properties": {
                "id": p["id"], "name": place, "type": f"{role} of {p['name'].split(':')[0]}", "role": role.lower(),
                "waterway": p["name"], "route": p.get("route"), "length_km": p.get("length_km"), "states": p.get("states"),
                "st": p.get("st"),
            }, "geometry": {"type": "Point", "coordinates": [round(pos[0], 4), round(pos[1], 4)]}})
    save("waterways.geojson", fc)
    save("waterways_ends.geojson", {"type": "FeatureCollection", "features": out})


def state_profiles(areas):
    sg = load("states_geo.json")
    for st in sg.values():
        for key, table in (("national_parks", areas["np"]), ("tiger_reserves", areas["tr"]),
                           ("biosphere_reserves", areas["br"]), ("ramsar_sites", areas["ramsar"])):
            for it in st.get(key) or []:
                it.pop("src", None)
                a = table.get(it["name"])
                if a:
                    it["area_km2"] = a
                else:
                    it.pop("area_km2", None)
            if st.get(key):
                st[key].sort(key=lambda x: -float(x.get("area_km2") or 0))
        for key in ("lakes", "glaciers", "ranges", "hills"):
            for it in st.get(key) or []:
                it.pop("area_km2", None)
                it.pop("src", None)
        st.pop("area_km2_map", None)
    save("states_geo.json", sg)


def main():
    areas = {
        "np": protected("np", NP, "National Parks"),
        "tr": protected("tr", TR, "Tiger Reserves"),
        "br": protected("br", BR, "Biosphere Reserves"),
        "ramsar": protected("ramsar", RAMSAR, "Ramsar sites", key_of=lambda p: p["ramsar_id"]),
    }
    rivers()
    waterways()
    state_profiles(areas)
    # other point layers: drop source-only properties
    for fn in os.listdir(IND):
        if not fn.endswith(".geojson") or fn in ("states.geojson", "outline.geojson"):
            continue
        fc = load(fn)
        changed = False
        for f in fc["features"]:
            p = f.get("properties") or {}
            if any(k in p for k in DROP):
                clean(p)
                changed = True
        if changed:
            save(fn, fc)
    print("done")


if __name__ == "__main__":
    main()
