"""Two-phase OSM fetch that the busy public Overpass servers can cope with.

Phase 1: cheap tag-only queries list candidate elements (no geometry).
Phase 2: geometry is downloaded in small batches of element ids and merged.
Output: data/raw/osm_{protected,lakes,rivers}.json (Overpass JSON with geometry).
"""
import json, os, re, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fetch_osm as F  # noqa: E402
from curated import RIVERS, LAKES, TIGER_RESERVES, BIOSPHERE_RESERVES  # noqa: E402

RAW = F.RAW


def overpass(q, label):
    F.run("__tmp", q, force=True)
    p = os.path.join(RAW, "osm___tmp.json")
    with open(p, encoding="utf8") as f:
        js = json.load(f)
    os.remove(p)
    return js["elements"]


def cached(name, fn):
    p = os.path.join(RAW, f"stage_{name}.json")
    if os.path.exists(p):
        with open(p, encoding="utf8") as f:
            return json.load(f)
    els = fn()
    with open(p, "w", encoding="utf8") as f:
        json.dump(els, f)
    return els


def tags_protected():
    # Tag list already fetched for India (national_park / protected_area / nature_reserve, out tags)
    pre = os.path.join(RAW, "ov_tags.json")
    if os.path.exists(pre):
        with open(pre, encoding="utf8") as f:
            return json.load(f)["elements"]
    out = []
    for k, bb in enumerate(F.tiles(2, 2)):
        out += cached(f"ptags_{k}", lambda bb=bb: overpass(f"""
[out:json][timeout:180];
( nwr["boundary"="national_park"]["name"]({bb});
  nwr["boundary"="protected_area"]["name"]({bb});
  nwr["leisure"="nature_reserve"]["name"]({bb}); );
out tags qt;""", "ptags"))
    return out


WANT_PROTECTED = re.compile("|".join([
    r"National Park", r"Tiger", r"Biosphere", r"Ramsar", r"Wetland", r"Bird Sanctuary", r"Lake",
    r"Keoladeo", r"Bhitarkanika", r"Point Calimere|Kodiak?karai", r"Harike", r"Sultanpur", r"Kanjli", r"Ropar",
    r"Nal ?Sarovar", r"Chilika", r"Loktak", r"Keibul",
] + [t[2] for t in TIGER_RESERVES] + [t[3] for t in TIGER_RESERVES] + [b[2] for b in BIOSPHERE_RESERVES]), re.I)
SKIP = re.compile(r"\bESZ\b|Eco[- ]?Sensitive|Reserved? Forest|\bRF\b|\bPF\b|Protected Forest", re.I)


def geometry(name, els, batch):
    ids = {"node": [], "way": [], "relation": []}
    for e in els:
        ids[e["type"]].append(e["id"])
    seen, merged = set(), []
    jobs = [(t, ids[t][i:i + batch]) for t in ("relation", "way", "node") for i in range(0, len(ids[t]), batch)]
    for k, (t, chunk) in enumerate(jobs):
        part = cached(f"{name}_geom_{t}_{k}", lambda t=t, chunk=chunk: overpass(
            f"[out:json][timeout:180];{t}(id:{','.join(map(str, chunk))});out geom qt;", name))
        for e in part:
            key = (e["type"], e["id"])
            if key not in seen:
                seen.add(key)
                merged.append(e)
        print(f"  {name}: geometry batch {k + 1}/{len(jobs)} ({len(merged)} elements)")
    with open(os.path.join(RAW, f"osm_{name}.json"), "w", encoding="utf8") as f:
        json.dump({"elements": merged}, f)
    print(f"{name}: wrote {len(merged)} elements")


def main(which):
    if "protected" in which:
        tags = tags_protected()
        pick, seen = [], set()
        for e in tags:
            nm = e.get("tags", {}).get("name", "") + " " + e.get("tags", {}).get("name:en", "")
            if (e["type"], e["id"]) in seen or e["type"] == "node":
                continue
            if WANT_PROTECTED.search(nm) and not SKIP.search(nm):
                seen.add((e["type"], e["id"]))
                pick.append(e)
        print(f"protected: {len(tags)} tagged elements, {len(pick)} candidates")
        geometry("protected", pick, 40)
    if "lakes" in which:
        names = sorted({n for l in LAKES for n in l["osm"]} | {
            "Surinsar Lake", "Mansar Lake", "Hokersar", "Hokera Wetland", "Kanjli Wetland", "Ropar Wetland",
            "East Kolkata Wetlands", "East Calcutta Wetlands", "Lower Lake"})
        rx = F.name_regex(names)
        tags = cached("ltags", lambda: overpass(f"""
[out:json][timeout:180];
( nwr["natural"~"^(water|wetland)$"]["name"~"{rx}",i]({F.BBOX});
  nwr["water"]["name"~"{rx}",i]({F.BBOX});
  nwr["natural"="water"]["name:en"~"{rx}",i]({F.BBOX}); );
out tags qt;""", "ltags"))
        tags = [e for e in tags if e["type"] != "node"]
        print(f"lakes: {len(tags)} candidates")
        geometry("lakes", tags, 40)
    if "rivers" in which:
        rx = F.name_regex(sorted({n for r in RIVERS for n in r["osm"]}))
        tags = cached("rtags", lambda: overpass(f"""
[out:json][timeout:180];
( relation["waterway"="river"]["name"~"{rx}"]({F.RIVER_BBOX});
  relation["waterway"="river"]["name:en"~"{rx}"]({F.RIVER_BBOX}); );
out tags qt;""", "rtags"))
        print(f"rivers: {len(tags)} candidate relations")
        geometry("rivers", tags, 4)


if __name__ == "__main__":
    main(sys.argv[1:] or ["protected", "lakes", "rivers"])
