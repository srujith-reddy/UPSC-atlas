"""Tag every India map feature with the states/UTs it lies in.

Adds `st`, a string like "|Gujarat|Rajasthan|", to each feature in public/data/india/*.geojson so the map can show
only the features of the selected state(s) with ['in', '|Gujarat|', ['get', 'st']].

- points: the state containing it, else the nearest state within ~30 km (border passes, peaks on the frontier)
- lines (rivers): every state the line runs through for more than a sliver
- polygons (parks, lakes, ranges...): every state holding a real share of the area
- label / *_pts files take the tags of their parent shape (same id) when there is one

Run on its own (python scripts/tag_states.py) or from build_data.py after the India layers are written.
"""
import json
import os

from shapely.geometry import shape
from shapely.strtree import STRtree

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDIA = os.path.join(ROOT, "public", "data", "india")
SKIP = {"states.geojson", "state_labels.geojson", "outline.geojson", "ref_lines.geojson", "ref_lines_labels.geojson"}
# label/point files -> file holding the full shape with the same ids
PARENT = {"np_pts": "np", "tr_pts": "tr", "br_pts": "br", "ramsar_pts": "ramsar", "lakes_pts": "lakes",
          "glaciers_pts": "glaciers", "ranges_pts": "ranges", "river_labels": "rivers", "waterways_labels": "waterways"}
NEAR_DEG = 0.3  # how far outside every state a point may be and still count for the nearest one


def load(fn):
    with open(os.path.join(INDIA, fn), encoding="utf8") as fh:
        return json.load(fh)


def save(path, fc):
    """Write via a temp file and swap it in; retry while OneDrive / the dev server holds the file."""
    import time
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf8") as fh:
        json.dump(fc, fh, ensure_ascii=False, separators=(",", ":"))
    for i in range(10):
        try:
            os.replace(tmp, path)
            return
        except OSError:
            time.sleep(0.5 * (i + 1))
    raise OSError(f"could not replace {path}")


def states_of(geom, names, polys, tree):
    if geom.is_empty:
        return []
    gt = geom.geom_type
    if gt == "Point":
        hit = [names[i] for i in tree.query(geom, predicate="within")]
        if hit:
            return hit[:1]
        i = tree.query_nearest(geom, max_distance=NEAR_DEG)
        return [names[i[0]]] if len(i) else []
    out = []
    if gt in ("LineString", "MultiLineString"):
        total = geom.length or 1
        for i in tree.query(geom, predicate="intersects"):
            part = geom.intersection(polys[i]).length
            if part > 0.05 or part / total > 0.05:  # >~5 km, or 5% of the line
                out.append(names[i])
    else:
        g = geom if geom.is_valid else geom.buffer(0)
        total = g.area or 1
        for i in tree.query(g, predicate="intersects"):
            part = g.intersection(polys[i]).area
            if part / total > 0.03 or part > 0.01:  # 3% of the shape, or ~100 km²
                out.append(names[i])
        if not out:  # tiny shape on a border: use its centre
            return states_of(g.representative_point(), names, polys, tree)
    return out


def main():
    st = load("states.geojson")
    names = [f["properties"]["name"] for f in st["features"]]
    polys = [shape(f["geometry"]).buffer(0) for f in st["features"]]
    tree = STRtree(polys)
    files = sorted(f for f in os.listdir(INDIA) if f.endswith(".geojson") and f not in SKIP)
    # parents first so their tags can be copied to labels
    files.sort(key=lambda f: f[:-8] in PARENT)
    tags = {}
    for fn in files:
        base = fn[:-8]
        fc = load(fn)
        parent = tags.get(PARENT.get(base), {})
        own, missing = {}, 0
        for f in fc["features"]:
            p = f["properties"]
            got = parent.get(p.get("id")) if p.get("id") else None
            if got is None:
                got = states_of(shape(f["geometry"]), names, polys, tree) if f.get("geometry") else []
                if not got:  # off every outline (small islands, sea): trust the feature's own state field
                    got = [x.strip() for x in str(p.get("state") or "").split(",") if x.strip() in names]
            p["st"] = "|" + "|".join(got) + "|" if got else ""
            if p.get("id"):
                own[p["id"]] = got
            missing += not got
        tags[base] = own
        save(os.path.join(INDIA, fn), fc)
        print(f"  tagged {fn}: {len(fc['features'])} features, {missing} outside every state")


if __name__ == "__main__":
    main()
