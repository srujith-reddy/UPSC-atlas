"""Satpura and Vindhya outlines from elevation data.

GMBA (used for the other ranges) only outlines the most rugged patches of these two, so the Vindhya came out as a
sliver. Here each range is the hilly terrain (local relief >= RELIEF_M within ~3 km) inside the corridor that defines
it in standard Indian geography:
  * Vindhya: the escarpment north of the Narmada, from the Gujarat border (Jobat) to Katni, where the Kaimur begins.
  * Satpura: the uplands between the Narmada and the Tapi-Purna / Nagpur plains, from Rajpipla to Amarkantak.
Elevation: Mapzen Terrain Tiles (terrarium, AWS Open Data), the same tiles the map's hillshade uses. Cached in
%LOCALAPPDATA%/upsc-atlas-cache/dem. Output: data/raw/central_ranges.geojson
"""
import io, json, math, os, sys, urllib.request
import numpy as np
from PIL import Image
from shapely.geometry import LineString, Polygon, box, mapping, shape
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(os.environ.get("LOCALAPPDATA", ROOT), "upsc-atlas-cache", "dem")
OUT = os.path.join(ROOT, "data", "raw", "central_ranges.geojson")
Z = 9
URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
BBOX = (72.8, 20.6, 82.6, 24.8)  # W S E N
RELIEF_M = 110
RADIUS_PX = 8  # ~2.4 km at z9 (~290 m / px at 22°N)


def tile_xy(lon, lat):
    n = 2 ** Z
    x = (lon + 180) / 360 * n
    y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    return x, y


def px_to_ll(px, py):
    n = 256 * 2 ** Z
    lon = px / n * 360 - 180
    lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * py / n))))
    return lon, lat


def get_tile(x, y):
    os.makedirs(CACHE, exist_ok=True)
    p = os.path.join(CACHE, f"{Z}_{x}_{y}.png")
    if not os.path.exists(p):
        req = urllib.request.Request(URL.format(z=Z, x=x, y=y), headers={"User-Agent": "upsc-atlas-build/0.1"})
        with urllib.request.urlopen(req, timeout=60) as r:
            open(p, "wb").write(r.read())
    a = np.asarray(Image.open(p).convert("RGB"), dtype=np.float32)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768


def mosaic():
    x0, y0 = tile_xy(BBOX[0], BBOX[3])
    x1, y1 = tile_xy(BBOX[2], BBOX[1])
    tx = range(int(x0), int(x1) + 1)
    ty = range(int(y0), int(y1) + 1)
    rows = [np.hstack([get_tile(x, y) for x in tx]) for y in ty]
    print(f"  {len(tx) * len(ty)} tiles", flush=True)
    return np.vstack(rows), tx.start * 256, ty.start * 256


def local_relief(e, r):
    hi = e.copy()
    lo = e.copy()
    pad = np.pad(e, r, mode="edge")
    h, w = e.shape
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx * dx + dy * dy > r * r:
                continue
            s = pad[r + dy:r + dy + h, r + dx:r + dx + w]
            np.maximum(hi, s, out=hi)
            np.minimum(lo, s, out=lo)
    return hi - lo


def mask_to_poly(mask, ox, oy):
    boxes = []
    for i, row in enumerate(mask):
        if not row.any():
            continue
        d = np.diff(np.concatenate([[0], row.astype(np.int8), [0]]))
        starts, ends = np.where(d == 1)[0], np.where(d == -1)[0]
        for s, t in zip(starts, ends):
            lon0, lat0 = px_to_ll(ox + s, oy + i)
            lon1, lat1 = px_to_ll(ox + t, oy + i + 1)
            boxes.append(box(lon0, lat1, lon1, lat0))
    return unary_union(boxes)


def river(name):
    fc = json.load(open(os.path.join(ROOT, "public", "data", "india", "rivers.geojson"), encoding="utf8"))
    g = unary_union([shape(f["geometry"]) for f in fc["features"] if f["properties"]["name"] == name])
    return g


def band(line, lon_from, lon_to, north_deg, south_deg):
    """Polygon between a river course shifted north and shifted south, between two longitudes."""
    pts = sorted({(round(x, 3), round(y, 3)) for ls in getattr(line, "geoms", [line]) for x, y in ls.coords
                  if lon_from <= x <= lon_to})
    # thin to one point per 0.05 deg of longitude (median latitude) so the band edge is smooth
    bins = {}
    for x, y in pts:
        bins.setdefault(round(x / 0.05), []).append(y)
    xs = sorted(bins)
    course = [(k * 0.05, float(np.median(bins[k]))) for k in xs]
    top = [(x, y + north_deg) for x, y in course]
    bot = [(x, y - south_deg) for x, y in course]
    return Polygon(top + bot[::-1]).buffer(0)


def main():
    elev, ox, oy = mosaic()
    rel = local_relief(elev, RADIUS_PX)
    hilly = rel >= RELIEF_M
    print("  hilly px:", int(hilly.sum()), flush=True)
    narmada, tapi = river("Narmada"), river("Tapi")
    # Vindhya: north side of the Narmada, Jobat (74.1E) to Katni (80.4E)
    vindhya_zone = band(narmada, 74.0, 80.45, 0.85, 0.0)
    # Satpura: between the Narmada and the Tapi (west), then down to the Purna/Wardha/Wainganga plains (east)
    nar_pts = sorted((x, y) for ls in getattr(narmada, "geoms", [narmada]) for x, y in ls.coords if 73.4 <= x <= 81.75)
    tap_pts = sorted((x, y) for ls in getattr(tapi, "geoms", [tapi]) for x, y in ls.coords if 73.4 <= x <= 78.2)
    thin = lambda p: [p[i] for i in range(0, len(p), max(1, len(p) // 150))]  # noqa: E731
    south_east = [(78.4, 21.35), (79.2, 21.45), (79.9, 21.55), (80.5, 21.65), (80.9, 21.45), (81.4, 21.55),
                  (81.9, 22.2), (82.15, 22.75)]
    satpura_zone = Polygon(thin(nar_pts) + [(82.15, 22.75)] + south_east[::-1] + thin(tap_pts)[::-1]).buffer(0)
    satpura_zone = satpura_zone.difference(narmada.buffer(0.03))  # the river itself is the northern edge
    hills = mask_to_poly(hilly, ox, oy)
    feats = []
    for name, zone in (("Vindhya Range", vindhya_zone), ("Satpura Range", satpura_zone)):
        g = hills.intersection(zone)
        g = g.buffer(0.045, 8).buffer(-0.04, 8).intersection(zone)  # join pieces of one range, keep it in its zone
        g = unary_union([p for p in getattr(g, "geoms", [g]) if p.area > 0.004])  # drop isolated hillocks
        g = g.simplify(0.004)
        feats.append({"type": "Feature", "properties": {"name": name}, "geometry": mapping(g)})
        print(f"  {name}: {g.area:.2f} sq deg, bounds {tuple(round(v, 2) for v in g.bounds)}", flush=True)
    # Amarkantak plateau (source of the Narmada and Son): the high ground above 950 m around Amarkantak town.
    # GMBA's "Amarkantak Range" polygon lies 20-80 km further east in Chhattisgarh, so it is not used.
    from shapely.geometry import Point
    town = Point(81.759, 22.673)
    x, y = tile_xy(town.x, town.y)
    px, py = int(x * 256 - ox), int(y * 256 - oy)
    hi = np.zeros_like(hilly)
    hi[py - 150:py + 150, px - 150:px + 150] = elev[py - 150:py + 150, px - 150:px + 150] >= 950
    g = mask_to_poly(hi, ox, oy)
    g = [p for p in getattr(g, "geoms", [g]) if p.buffer(0.01).contains(town)][0]
    g = g.buffer(0.01, 8).buffer(-0.01, 8).simplify(0.003)
    feats.append({"type": "Feature", "properties": {"name": "Amarkantak Plateau"}, "geometry": mapping(g)})
    print(f"  Amarkantak Plateau: bounds {tuple(round(v, 2) for v in g.bounds)}", flush=True)
    json.dump({"type": "FeatureCollection", "features": feats}, open(OUT, "w", encoding="utf8"))
    print("wrote", OUT)


if __name__ == "__main__":
    main()
