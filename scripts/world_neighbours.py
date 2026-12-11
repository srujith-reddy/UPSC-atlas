"""Add neighbours to the world map's countries and seas, worked out from the map's own shapes.

  countries: `neighbours` (countries sharing a land border) and `waters` (seas, gulfs, bays, straits and oceans on its coast)
  seas, gulfs, bays, straits, channels and oceans: `coast_countries` and `adjoining` (water bodies that meet it)

Run after scripts/build_data.py; it rewrites public/data/world/{countries,country_labels,marine,marine_polys}.geojson.
"""
import json
from pathlib import Path

from shapely.geometry import shape
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[1]
WORLD = ROOT / "public/data/world"
WATER_KINDS = {"sea", "gulf", "bay", "ocean", "strait", "channel", "sound", "lagoon"}
LAND_GAP = 0.03     # degrees: countries this close share a border (shapes are simplified)
COAST_GAP = 0.12    # degrees: a water body this close to a country is on its coast


def load(name):
    return json.loads((WORLD / name).read_text(encoding="utf-8"))


def save(name, data):
    (WORLD / name).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def nice(name):
    # Natural Earth spells the big oceans in capitals ("INDIAN OCEAN")
    return name.title() if name.isupper() else name


def main():
    countries = load("countries.geojson")
    marine = load("marine_polys.geojson")
    land = [(f["properties"]["name"], shape(f["geometry"]).buffer(0)) for f in countries["features"] if f.get("geometry")]
    water = [(nice(f["properties"]["name"]), f["properties"]["name"], shape(f["geometry"]).buffer(0))
             for f in marine["features"] if f.get("geometry") and f["properties"].get("kind") in WATER_KINDS]
    land_tree = STRtree([g for _, g in land])
    water_tree = STRtree([g for _, _, g in water])

    neighbours, waters, coasts, adjoining = {}, {}, {}, {}
    for name, geom in land:
        near = land_tree.query(geom.buffer(LAND_GAP))
        neighbours[name] = sorted({land[i][0] for i in near if land[i][0] != name and land[i][1].distance(geom) <= LAND_GAP})
        zone = geom.buffer(COAST_GAP)
        waters[name] = sorted({water[i][0] for i in water_tree.query(zone) if water[i][2].intersects(zone)})
    for label, raw, geom in water:
        zone = geom.buffer(COAST_GAP)
        coasts[raw] = sorted({land[i][0] for i in land_tree.query(zone) if land[i][1].intersects(zone)})
        touch = geom.buffer(0.05)
        adjoining[raw] = sorted({water[i][0] for i in water_tree.query(touch) if water[i][1] != raw and water[i][2].intersects(touch)})

    def tag_countries(fc):
        for f in fc["features"]:
            p = f["properties"]
            p.pop("neighbours", None), p.pop("waters", None)
            if neighbours.get(p["name"]):
                p["neighbours"] = ", ".join(neighbours[p["name"]])
            if waters.get(p["name"]):
                p["waters"] = ", ".join(waters[p["name"]])
        return fc

    def tag_water(fc):
        for f in fc["features"]:
            p = f["properties"]
            p.pop("coast_countries", None), p.pop("adjoining", None)
            if coasts.get(p.get("name")):
                p["coast_countries"] = ", ".join(coasts[p["name"]])
            if adjoining.get(p.get("name")):
                p["adjoining"] = ", ".join(adjoining[p["name"]])
        return fc

    save("countries.geojson", tag_countries(countries))
    save("country_labels.geojson", tag_countries(load("country_labels.geojson")))
    save("marine_polys.geojson", tag_water(marine))
    save("marine.geojson", tag_water(load("marine.geojson")))
    for name in ("India", "Türkiye", "Turkey", "Egypt"):
        if name in neighbours:
            print(name, "|", neighbours[name], "|", waters[name])
    for name in ("Arabian Sea", "Black Sea", "Red Sea", "Dardanelles Strait", "Bay of Bengal"):
        if name in coasts:
            print(name, "|", coasts[name], "|", adjoining[name])


if __name__ == "__main__":
    main()
