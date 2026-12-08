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

    # oceans, seas, gulfs, bays, straits and channels: study notes from world-marine.tsv.
    # Unlike attach(), a water body without a note stays on the map.
    marine = catalog("world-marine.tsv")
    for filename in ("marine.geojson", "marine_polys.geojson", "marine_lines.geojson"):
        path = folder / filename
        if not path.exists():
            continue
        data = read(path)
        for feature in data["features"]:
            note = marine.get(feature["properties"]["name"])
            if note:
                feature["properties"].update({k: v for k, v in note.items() if v})
        write(path, data)

    # countries: the capital, shown on the country's info card.
    capitals_path, countries_path = folder / "capitals.geojson", folder / "countries.geojson"
    if capitals_path.exists() and countries_path.exists():
        capitals = {}
        for feature in read(capitals_path)["features"]:
            props = feature["properties"]
            country = CAPITAL_COUNTRY_ALIASES.get(props["country"], props["country"])
            capitals.setdefault(country, " ".join(props["name"].split()))
        data = read(countries_path)
        for feature in data["features"]:
            name = feature["properties"]["name"]
            capital = CAPITALS.get(name) or capitals.get(name)
            capital = CAPITAL_RENAMES.get(capital, capital)
            if capital:
                feature["properties"]["capital"] = capital
        write(countries_path, data)


# Natural Earth's capitals list names some countries differently from the country outlines.
CAPITAL_COUNTRY_ALIASES = {
    "China": "People's Republic of China", "Czechia": "Czech Republic", "eSwatini": "Eswatini",
    "Congo (Brazzaville)": "Republic of the Congo", "Congo (Kinshasa)": "Democratic Republic of the Congo",
    "Guinea Bissau": "Guinea-Bissau", "Vatican": "Vatican City", "Sao Tome and Principe": "São Tomé and Príncipe",
}

# Out-of-date or local-language names in Natural Earth.
CAPITAL_RENAMES = {
    "Nur-Sultan": "Astana", "København": "Copenhagen", "Bogota": "Bogotá", "Melekeok": "Ngerulmud",
    "Tarawa": "South Tarawa", "Andorra": "Andorra la Vella",
}

# Countries with more than one capital, or where the capital needs a word of context.
CAPITALS = {
    "South Africa": "Pretoria (executive), Cape Town (legislative), Bloemfontein (judicial)",
    "Netherlands": "Amsterdam (constitutional capital); The Hague is the seat of government",
    "Sri Lanka": "Sri Jayawardenepura Kotte (legislative capital); Colombo is the commercial capital",
    "Bolivia": "Sucre (constitutional capital); La Paz is the seat of government",
    "Malaysia": "Kuala Lumpur (official capital); Putrajaya is the administrative centre",
    "Benin": "Porto-Novo (official capital); Cotonou is the seat of government",
    "Ivory Coast": "Yamoussoukro (official capital); Abidjan is the economic capital",
    "Tanzania": "Dodoma (official capital); Dar es Salaam is the largest city and former capital",
    "Eswatini": "Mbabane (administrative), Lobamba (royal and legislative)",
    "Chile": "Santiago; the National Congress sits in Valparaíso",
    "Nigeria": "Abuja (since 1991, replacing Lagos)",
    "Myanmar": "Naypyidaw (since 2006, replacing Yangon)",
    "Kazakhstan": "Astana (moved from Almaty in 1997)",
    "Brazil": "Brasília (built as the capital in 1960, replacing Rio de Janeiro)",
    "Pakistan": "Islamabad (replaced Karachi in the 1960s)",
    "Indonesia": "Jakarta; a new capital, Nusantara, is being built in East Kalimantan (Borneo)",
    "Israel": "Jerusalem, as proclaimed by Israel; its status is disputed, and most embassies are in Tel Aviv",
    "Palestine": "East Jerusalem (claimed); the administrative centre is Ramallah",
    "Japan": "Tokyo", "Philippines": "Manila", "Morocco": "Rabat",
    "Yemen": "Sanaa; the internationally recognised government works from Aden",
    "Switzerland": "Bern (the 'federal city'; Switzerland has no capital in law)",
    "Hong Kong": "Special Administrative Region of China", "Macau": "Special Administrative Region of China",
    "Nauru": "None in law; government offices are in Yaren District",
    "Greenland": "Nuuk (autonomous territory of Denmark)", "Antarctica": "None: governed by the Antarctic Treaty (1959)",
}


def attach(features, details):
    result = []
    for feature in features:
        props = feature["properties"]
        if props["name"] in details:
            props.update(details[props["name"]])
            result.append(feature)
    return result
