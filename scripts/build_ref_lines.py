"""Reference lines: Tropic of Cancer and the Indian Standard Meridian (India map); Equator, Tropics, polar circles,
Prime Meridian and the 180th meridian (World map). States crossed are computed from the state boundaries."""
import json, os
from shapely.geometry import shape, LineString

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "data")
TROPIC = 23.4359      # 23°26′09″ N, Earth's axial tilt for 2026 (drifts ~0.47″/yr)
POLAR = 90 - TROPIC   # 66.5641


def fc(features):
    return {"type": "FeatureCollection", "features": features}


def feat(props, coords, kind="LineString"):
    return {"type": "Feature", "properties": props, "geometry": {"type": kind, "coordinates": coords}}


states = json.load(open(os.path.join(OUT, "india", "states.geojson"), encoding="utf8"))["features"]


def crossed(line, along):
    hits = []
    for s in states:
        g = shape(s["geometry"])
        inter = g.intersection(line)
        if not inter.is_empty:
            b = inter.bounds
            hits.append((b[0] if along == "x" else -b[3], s["properties"]["name"]))
    return [n for _, n in sorted(hits)]


tc = LineString([(66, TROPIC), (98, TROPIC)])
sm = LineString([(82.5, 5), (82.5, 38)])
tc_states = crossed(tc, "x")
sm_states = crossed(sm, "y")
print("Tropic of Cancer:", tc_states)
print("82°30′E:", sm_states)
india = [
    feat({"id": "ref-tropic", "name": "Tropic of Cancer", "kind": "tropic", "type": "Line of latitude",
          "lat": "23°26′ N (23.436°)", "crosses": ", ".join(tc_states),
          "note": f"Passes through {len(tc_states)} states, west to east. The Tropic's latitude is Earth's axial tilt, which slowly decreases (about 15 m a year)."},
         [[x, TROPIC] for x in range(60, 105, 5)]),
    feat({"id": "ref-meridian", "name": "Standard Meridian (82°30′ E)", "kind": "meridian", "type": "Line of longitude",
          "crosses": ", ".join(sm_states),
          "note": "Indian Standard Time (UTC+5:30) is the mean time of this meridian, which passes near Mirzapur (Uttar Pradesh). "
                  "The International Date Line (about 180°) runs through the Pacific Ocean, not India: see the World map."},
         [[82.5, y] for y in range(0, 41, 4)]),
]
lbl = [
    feat({"name": "Tropic of Cancer", "rot": 0, "lk": 1000, "kind": "tropic"}, [71.0, TROPIC + 0.35], "Point"),
    feat({"name": "Tropic of Cancer", "rot": 0, "lk": 1000, "kind": "tropic"}, [89.6, TROPIC + 0.35], "Point"),
    feat({"name": "82°30′ E  Standard Meridian", "rot": -90, "lk": 1000, "kind": "meridian"}, [82.15, 13.0], "Point"),
    feat({"name": "82°30′ E  Standard Meridian", "rot": -90, "lk": 1000, "kind": "meridian"}, [82.15, 29.5], "Point"),
]
json.dump(fc(india), open(os.path.join(OUT, "india", "ref_lines.geojson"), "w", encoding="utf8"), ensure_ascii=False)
json.dump(fc(lbl), open(os.path.join(OUT, "india", "ref_lines_labels.geojson"), "w", encoding="utf8"), ensure_ascii=False)


def parallel(lat):
    return [[x, lat] for x in range(-180, 181, 10)]


def meridian(lon):
    return [[lon, y] for y in range(-85, 86, 5)]


world = [
    ("equator", "Equator", "lat", parallel(0), "0°", "Divides the Northern and Southern Hemispheres."),
    ("tropic", "Tropic of Cancer", "lat", parallel(TROPIC), "23°26′ N", "Northernmost latitude where the Sun is overhead (June solstice)."),
    ("tropic", "Tropic of Capricorn", "lat", parallel(-TROPIC), "23°26′ S", "Southernmost latitude where the Sun is overhead (December solstice)."),
    ("polar", "Arctic Circle", "lat", parallel(POLAR), "66°34′ N", "North of it the Sun stays up for 24 hours at least once a year."),
    ("polar", "Antarctic Circle", "lat", parallel(-POLAR), "66°34′ S", "South of it the Sun stays up for 24 hours at least once a year."),
    ("meridian", "Prime Meridian (0°)", "lon", meridian(0), "0° (Greenwich)", "Reference for longitude and GMT/UTC; passes through Greenwich, London."),
    ("idl", "180° meridian", "lon", meridian(180), "180°",
     "The International Date Line broadly follows the 180° meridian but zig-zags to keep countries on one date: east around "
     "Chukotka (through the Bering Strait), west around the Aleutians, and far east around Kiribati, Samoa and Tonga. "
     "It is not fixed by any treaty."),
]
wf, wl = [], []
for kind, name, ax, coords, val, note in world:
    wf.append(feat({"id": "ref-" + name.lower().replace(" ", "-"), "name": name, "kind": kind,
                    "type": "Line of latitude" if ax == "lat" else "Line of longitude", "lat" if ax == "lat" else "lon": val, "note": note}, coords))
    if ax == "lat":
        for x in (-150, -30, 60, 150):
            wl.append(feat({"name": name, "rot": 0, "lk": 1000, "kind": kind}, [x, coords[0][1] + (1.2 if coords[0][1] >= 0 else -1.2)], "Point"))
    else:
        for y in (-40, 30):
            wl.append(feat({"name": name, "rot": -90, "lk": 1000, "kind": kind}, [coords[0][0] - 1.5 if coords[0][0] else 1.5, y], "Point"))
json.dump(fc(wf), open(os.path.join(OUT, "world", "ref_lines.geojson"), "w", encoding="utf8"), ensure_ascii=False)
json.dump(fc(wl), open(os.path.join(OUT, "world", "ref_lines_labels.geojson"), "w", encoding="utf8"), ensure_ascii=False)
