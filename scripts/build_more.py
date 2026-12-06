"""Build the extra UPSC layers from scripts/upsc_more.py -> public/data/india/*.geojson

  python scripts/build_more.py          (needs internet once, for Wikipedia article coordinates; cached after)

- Points with a `wiki` article take the article's coordinates when they lie within MAX_KM of the curated
  position and in the same state (src 'wiki-point'); otherwise the curated position is kept (src 'place').
- Waterways: river stretches are cut from india/rivers.geojson; canal / creek stretches are drawn through
  way-points (src 'approx-route' when any part is drawn that way).
Finally tag_states.py adds the `st` state tags used to filter by selected states.
"""
import json, math, os, re, sys, time, urllib.parse, urllib.request

from shapely.geometry import LineString, MultiLineString, Point, shape, mapping
from shapely.ops import linemerge, substring

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import upsc_more as M  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDIA = os.path.join(ROOT, "public", "data", "india")
CACHE = os.path.join(ROOT, "data", "raw", "wiki_more_coords.json")
UA = {"User-Agent": "upsc-atlas-build/0.1 (educational map project)"}
MAX_KM = 60


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:60]


def km(a, b):  # (lat, lon)
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(h))


# ----------------------------------------------------------------------------- Wikipedia coordinates (batched, cached)
def wiki_coords(titles):
    cache = json.load(open(CACHE, encoding="utf8")) if os.path.exists(CACHE) else {}
    todo = sorted({t for t in titles if t and t not in cache})
    for i in range(0, len(todo), 50):
        batch = todo[i:i + 50]
        url = "https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode({
            "action": "query", "prop": "coordinates", "titles": "|".join(batch), "redirects": 1,
            "format": "json", "formatversion": 2, "colimit": "max"})
        for attempt in range(4):
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                    d = json.loads(r.read())
                break
            except Exception as e:  # rate limit: wait and retry
                print("  wiki retry", e); time.sleep(20)
        else:
            continue
        q = d.get("query", {})
        alias = {x["from"]: x["to"] for x in q.get("normalized", []) + q.get("redirects", [])}
        pages = {p["title"]: p for p in q.get("pages", [])}
        for t in batch:
            tt = t
            for _ in range(3):
                tt = alias.get(tt, tt)
            p = pages.get(tt, {})
            c = (p.get("coordinates") or [None])[0]
            cache[t] = [c["lat"], c["lon"]] if c else None
        time.sleep(3)
    os.makedirs(os.path.dirname(CACHE), exist_ok=True)
    json.dump(cache, open(CACHE, "w", encoding="utf8"), ensure_ascii=False, indent=0)
    return cache


# ----------------------------------------------------------------------------- states (to check a moved point stays in its state)
STATES = None


def state_at(lat, lon):
    global STATES
    if STATES is None:
        fc = json.load(open(os.path.join(INDIA, "states.geojson"), encoding="utf8"))
        STATES = [(f["properties"]["name"], shape(f["geometry"]).buffer(0)) for f in fc["features"]]
    p = Point(lon, lat)
    for n, g in STATES:
        if g.contains(p):
            return n
    best = min(STATES, key=lambda x: x[1].distance(p))
    return best[0] if best[1].distance(p) < 0.3 else None


def place(item, wc, stats):
    ll = item["ll"]
    w = item.get("wiki")
    c = wc.get(w) if w else None
    states = [s.strip() for s in item["state"].split(",")]
    if c and km(ll, c) <= MAX_KM and state_at(*c) in states:
        stats["wiki"] += 1
        return (round(c[0], 4), round(c[1], 4)), "wiki-point"
    if c:
        stats["rejected"].append((item["name"], w, round(km(ll, c)), state_at(*c)))
    return ll, "place"


PAS = None


def pa_shape(name):
    """Outline of a protected area already on the map (NP, TR, Ramsar, BR files), by exact name."""
    global PAS
    if PAS is None:
        PAS = {}
        for fn in ("np", "tr", "ramsar", "br"):
            for f in json.load(open(os.path.join(INDIA, f"{fn}.geojson"), encoding="utf8"))["features"]:
                PAS.setdefault(f["properties"]["name"], shape(f["geometry"]).buffer(0))
    return PAS.get(name)


def inside_pa(lat, lon, pa):
    """Keep the point if it is inside the protected area; else move it to the nearest spot ~1 km inside."""
    from shapely.ops import nearest_points
    g = pa_shape(pa)
    if g is None:
        print(f"  ! no outline for protected area '{pa}'")
        return (lat, lon), None
    pt = Point(lon, lat)
    if g.contains(pt):
        return (lat, lon), "pa-inside"
    inner = g.buffer(-0.01)
    target = inner if not inner.is_empty else g
    q = nearest_points(target, pt)[0] if not target.is_empty else g.representative_point()
    if not g.contains(q):
        q = g.representative_point()
    return (round(q.y, 4), round(q.x, 4)), "pa-inside"


LAND = None


def on_land(lat, lon):
    global LAND
    if LAND is None:
        from shapely.ops import unary_union
        state_at(20, 78)  # loads STATES
        LAND = unary_union([g for _, g in STATES])
    return LAND.contains(Point(lon, lat))


def point_fc(items, type_, wc, stats, id_prefix, land_only=False):
    feats, seen = [], set()
    for it in items:
        (lat, lon), src = place(it, wc, stats)
        if it.get("pa"):
            (lat, lon), s2 = inside_pa(lat, lon, it["pa"])
            src = s2 or src
        if land_only and it["state"] not in ("Lakshadweep", "Andaman & Nicobar") and not on_land(lat, lon):
            print(f"  ! {it['name']} is off the land outline ({lat}, {lon}): check its position")
        props = {"id": f"{id_prefix}-{slug(it['name'])}", "name": it["name"], "type": type_, "state": it["state"]}
        for k, v in it.items():
            if k in ("name", "state", "ll", "wiki", "pa"):
                continue
            if v in (None, "", 0) and k == "capacity_mw":
                continue
            props[k] = v
        if it.get("wiki"):
            props["wiki"] = it["wiki"]
        if it.get("pa"):
            props["protected_area"] = it["pa"]
        props["src"] = src
        assert props["id"] not in seen, props["id"]
        seen.add(props["id"])
        feats.append({"type": "Feature", "properties": props, "geometry": {"type": "Point", "coordinates": [lon, lat]}})
    return {"type": "FeatureCollection", "features": feats}


# ----------------------------------------------------------------------------- waterways
def river_clip(rivers, rid, a, b, tol=0.02):
    """Path along a (braided, fragmented) river between two points: Dijkstra over every vertex of the river's
    lines, with fragment ends closer than `tol` degrees joined. Returns (LineString, how far the ends are off)."""
    import heapq
    g = rivers[rid]
    lines = list(getattr(g, "geoms", [g]))
    key = lambda c: (round(c[0], 5), round(c[1], 5))
    adj = {}

    def link(u, v):
        d = math.hypot(u[0] - v[0], u[1] - v[1])
        adj.setdefault(u, []).append((v, d)); adj.setdefault(v, []).append((u, d))
    ends = []
    for L in lines:
        cs = [key(c) for c in L.coords]
        for u, v in zip(cs, cs[1:]):
            link(u, v)
        ends += [cs[0], cs[-1]]
    for i in range(len(ends)):  # bridge small gaps between fragments
        for j in range(i + 1, len(ends)):
            u, v = ends[i], ends[j]
            if u != v and abs(u[0] - v[0]) < tol and abs(u[1] - v[1]) < tol:
                link(u, v)
    nodes = list(adj)
    near = lambda ll: min(nodes, key=lambda n: (n[0] - ll[1]) ** 2 + (n[1] - ll[0]) ** 2)
    s0, t0 = near(a), near(b)
    off = max(math.hypot(s0[0] - a[1], s0[1] - a[0]), math.hypot(t0[0] - b[1], t0[1] - b[0]))
    dist, prev, pq = {s0: 0}, {}, [(0, s0)]
    while pq:
        d, u = heapq.heappop(pq)
        if u == t0:
            break
        if d > dist.get(u, 1e9):
            continue
        for v, w in adj[u]:
            nd = d + w
            if nd < dist.get(v, 1e9):
                dist[v], prev[v] = nd, u
                heapq.heappush(pq, (nd, v))
    if t0 not in dist:
        print(f"  ! {rid}: no connected path; using a straight line")
        return LineString([s0, t0]), off
    path = [t0]
    while path[-1] != s0:
        path.append(prev[path[-1]])
    return LineString(path[::-1]), off


def label_points(feat_geom, props, every_deg=3.0):
    parts = list(getattr(feat_geom, "geoms", [feat_geom]))
    main = max(parts, key=lambda x: x.length)
    n = max(1, min(4, int(main.length // every_deg)))
    out = []
    for i in range(n):
        f = (i + 0.5) / n
        p = main.interpolate(f, normalized=True)
        a = main.interpolate(max(0, f - 0.03), normalized=True)
        b = main.interpolate(min(1, f + 0.03), normalized=True)
        ang = math.degrees(math.atan2(b.y - a.y, (b.x - a.x) * math.cos(math.radians(p.y))))
        rot = -ang
        rot = rot - 180 if rot > 90 else rot + 180 if rot < -90 else rot
        out.append({"type": "Feature", "properties": {"id": props["id"], "name": props["name"], "lk": props["length_km"], "rot": round(rot, 1)},
                    "geometry": {"type": "Point", "coordinates": [round(p.x, 4), round(p.y, 4)]}})
    return out


def build_waterways():
    rv = json.load(open(os.path.join(INDIA, "rivers.geojson"), encoding="utf8"))
    rivers = {f["properties"]["id"]: shape(f["geometry"]) for f in rv["features"]}
    feats, labels = [], []
    for w in M.WATERWAYS:
        lines, approx = [], False
        for part in w["parts"]:
            if part[0] == "river":
                seg, off = river_clip(rivers, part[1], part[2], part[3])
                if off > 0.15:
                    print(f"  ! {w['name']}: end points {off:.2f}° off the {part[1]} line")
                lines.append(seg)
            else:
                lines.append(LineString([(lon, lat) for lat, lon in part[1]]))
                approx = True
        g = MultiLineString([L for L in lines if L.length > 0])
        props = {"id": f"nw-{w['nw']}", "name": w["name"], "type": "National Waterway", "states": w["states"],
                 "route": w["route_desc"], "length_km": w["length_km"], "status": w["status"], "desc": w["desc"],
                 "src": "approx-route" if approx else "river-route"}
        feats.append({"type": "Feature", "properties": props, "geometry": json.loads(json.dumps(mapping(g.simplify(0.003))))})
        labels += label_points(g, props)
    return {"type": "FeatureCollection", "features": feats}, {"type": "FeatureCollection", "features": labels}


# ----------------------------------------------------------------------------- World Heritage
def whs_fc(wc, stats):
    feats = []
    for name, states, year, cat, desc, comps in M.WHS:
        for comp, ll, wiki in comps:
            st = state_at(*ll) or states.split(",")[0]
            it = {"name": comp, "state": st, "ll": ll, "wiki": wiki}
            (lat, lon), src = place(it, wc, stats)
            for pa in (comp, f"{comp} National Park", name):
                if cat != "Cultural" and pa_shape(pa) is not None:
                    (lat, lon), src = inside_pa(lat, lon, pa)
                    break
            props = {"id": f"whs-{slug(comp)}", "name": comp if len(comps) > 1 else name, "type": "World Heritage Site",
                     "site": name if len(comps) > 1 else None, "state": st, "category": cat, "year": year, "desc": desc, "src": src}
            if wiki:
                props["wiki"] = wiki
            feats.append({"type": "Feature", "properties": {k: v for k, v in props.items() if v is not None},
                          "geometry": {"type": "Point", "coordinates": [lon, lat]}})
    return {"type": "FeatureCollection", "features": feats}


def write(name, fc):
    import tag_states
    tag_states.save(os.path.join(INDIA, name), fc)
    print(f"  wrote india/{name}: {len(fc['features'])} features")


def main():
    pts = {"nuclear": M.NUCLEAR, "thermal": M.THERMAL, "solar": M.SOLAR, "wind": M.WIND, "ports_major": M.PORTS_MAJOR,
           "ports_minor": M.PORTS_MINOR, "volcanoes": M.VOLCANOES, "species": M.SPECIES, "dance_classical": M.CLASSICAL_DANCE,
           "dance_folk": M.FOLK_DANCE, "paintings": M.PAINTINGS, "martial_arts": M.MARTIAL_ARTS, "theatre": M.THEATRE,
           "coalfields": M.COALFIELDS, "ores": M.ORES, "minerals_other": M.OTHER_MINERALS, "oil_gas": M.OIL_GAS,
           "crops_food": M.FOOD_CROPS, "crops_cash": M.CASH_CROPS, "crops_plantation": M.PLANTATION_CROPS}
    types = {"nuclear": "Nuclear power plant", "thermal": "Thermal (coal) power plant", "solar": "Solar power plant",
             "wind": "Wind power", "ports_major": "Major port", "ports_minor": "Non-major port", "volcanoes": "Volcano",
             "species": "Protected species", "dance_classical": "Classical dance", "dance_folk": "Folk dance",
             "paintings": "Painting tradition", "martial_arts": "Martial art", "theatre": "Theatre / puppetry",
             "coalfields": "Coalfield", "ores": "Metallic mineral", "minerals_other": "Non-metallic / atomic mineral",
             "oil_gas": "Oil and gas field", "crops_food": "Food crop region", "crops_cash": "Cash crop region",
             "crops_plantation": "Plantation / horticulture region"}
    titles = [it.get("wiki") for v in pts.values() for it in v] + [c[2] for s in M.WHS for c in s[5]]
    wc = wiki_coords(titles)
    stats = {"wiki": 0, "rejected": []}
    sea_ok = {"ports_major", "ports_minor", "volcanoes", "species", "wind", "oil_gas"}  # islands, offshore zones, marine species, docks
    for fn, items in pts.items():
        write(f"{fn}.geojson", point_fc(items, types[fn], wc, stats, fn.replace("_", "-"), land_only=fn not in sea_ok))
    write("whs.geojson", whs_fc(wc, stats))
    ww, wl = build_waterways()
    write("waterways.geojson", ww)
    write("waterways_labels.geojson", wl)
    print(f"  {stats['wiki']} points moved to Wikipedia coordinates; kept curated for {len(stats['rejected'])}:")
    for r in stats["rejected"]:
        print("   ", r)
    import tag_states
    tag_states.main()


if __name__ == "__main__":
    main()
