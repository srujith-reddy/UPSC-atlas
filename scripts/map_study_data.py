"""Apply the UPSC study catalog to the generated map geometries."""

import csv
import json
from copy import deepcopy
from pathlib import Path

CATALOG = Path(__file__).resolve().parents[1] / "data" / "maps"


def catalog(filename):
    with (CATALOG / filename).open(encoding="utf8", newline="") as file:
        return {row.pop("name"): row for row in csv.DictReader(file, delimiter="\t")}


def read(path):
    return json.loads(path.read_text(encoding="utf8"))


def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf8")


def enrich_passes(collection):
    details = catalog("india-passes.tsv")
    for feature in collection:
        props = feature["properties"]
        props.update(details[props["name"]])


# Study outlines are approximate. Keep the label positions independent of the outline
# so the name stays readable alongside the nested Rub' al Khali label.
DESERTS = {
    "Arabian Desert": (
        [[35.8, 29.5], [37.2, 31.0], [39.1, 31.7], [42.4, 30.9], [44.7, 30.8],
         [47.8, 28.8], [49.4, 27.2], [50.6, 25.0], [53.7, 24.7], [55.3, 24.1],
         [56.9, 21.9], [57.3, 20.1], [56.1, 18.1], [53.5, 17.6], [49.7, 17.8],
         [46.2, 17.4], [43.9, 17.7], [43.0, 20.2], [41.4, 22.4], [39.7, 24.5],
         [37.9, 27.1], [35.8, 29.5]],
        [44.7, 25.6],
        2,
    ),
    "Negev Desert": (
        [[34.38, 31.31], [34.62, 31.46], [35.00, 31.44], [35.44, 31.13],
         [35.33, 30.78], [35.18, 30.34], [35.05, 30.01], [34.95, 29.56],
         [34.78, 29.81], [34.58, 30.37], [34.38, 30.85], [34.38, 31.31]],
        [34.84, 30.77],
        4,
    ),
}


def desert_feature(name, points, center, rank, labels):
    return {
        "type": "Feature",
        "geometry": (
            {"type": "Point", "coordinates": center}
            if labels else {"type": "Polygon", "coordinates": [points]}
        ),
        "properties": {"name": name, "kind": "Desert", "rank": rank, "src": "approx"},
    }


def apply_world_study_data(folder):
    folder = Path(folder)
    landforms = catalog("world-landforms.tsv")
    lakes = catalog("world-lakes.tsv")
    peaks = catalog("world-peaks.tsv")
    rivers = catalog("world-rivers.tsv")

    for filename in ("regions.geojson", "region_labels.geojson"):
        path = folder / filename
        data = read(path)
        rows = [f for f in data["features"] if f["properties"]["name"] not in DESERTS]
        rows.extend(
            desert_feature(name, *spec, filename == "region_labels.geojson")
            for name, spec in DESERTS.items()
        )
        # Put the broad Arabian Desert outline before nested desert polygons
        # so a click in a nested desert still reaches that named feature.
        rows.sort(key=lambda feature: feature["properties"]["name"] != "Arabian Desert")
        data["features"] = attach(rows, landforms)
        write(path, data)

    lake_path = folder / "lakes.geojson"
    lake_data = read(lake_path)
    natural_earth_water = read(folder / "marine_polys.geojson")["features"]
    aliases = {"Caspian Sea": "Caspian Sea", "Lago de Maracaibo": "Lake Maracaibo"}
    names = {f["properties"]["name"] for f in lake_data["features"]}
    for feature in natural_earth_water:
        display = aliases.get(feature["properties"]["name"])
        if display and display not in names:
            copy = deepcopy(feature)
            copy["properties"].update(name=display, kind="lake")
            lake_data["features"].append(copy)
            names.add(display)
    lake_data["features"] = attach(lake_data["features"], lakes)
    write(lake_path, lake_data)

    for filename, details in (
        ("peaks.geojson", peaks),
        ("rivers.geojson", rivers),
        ("river_labels.geojson", rivers),
    ):
        path = folder / filename
        data = read(path)
        data["features"] = attach(data["features"], details)
        write(path, data)

    for filename in ("marine.geojson", "marine_polys.geojson"):
        path = folder / filename
        data = read(path)
        for feature in data["features"]:
            display = aliases.get(feature["properties"]["name"])
            if display:
                feature["properties"].update(lakes[display])
        write(path, data)


def attach(features, details):
    result = []
    for feature in features:
        props = feature["properties"]
        if props["name"] in details:
            props.update(details[props["name"]])
            result.append(feature)
    return result
