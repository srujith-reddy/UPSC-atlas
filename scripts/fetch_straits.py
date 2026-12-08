"""Look up major straits/channels that Natural Earth lacks, via OSM Nominatim (cached, 1 request/s).
Output: data/raw/straits_nominatim.json"""
import json, os, time, urllib.parse, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "raw", "straits_nominatim.json")

# name, kind, approx (lat, lon) used only to accept the right OSM match, extra search terms
STRAITS = [
    ("Strait of Hormuz", "strait", (26.57, 56.25), ["Strait of Hormuz"]),
    ("Strait of Dover", "strait", (51.0, 1.45), ["Strait of Dover", "Pas de Calais"]),
    ("Bering Strait", "strait", (65.75, -168.75), ["Bering Strait"]),
    ("Sunda Strait", "strait", (-6.0, 105.85), ["Sunda Strait", "Selat Sunda"]),
    ("Lombok Strait", "strait", (-8.75, 115.75), ["Lombok Strait", "Selat Lombok"]),
    ("Ten Degree Channel", "channel", (10.0, 92.6), ["Ten Degree Channel"]),
    ("Nine Degree Channel", "channel", (9.0, 73.0), ["Nine Degree Channel"]),
    ("Eight Degree Channel", "channel", (7.8, 73.0), ["Eight Degree Channel"]),
    ("Duncan Passage", "channel", (11.0, 92.6), ["Duncan Passage"]),
    ("Coco Channel", "channel", (13.8, 93.1), ["Coco Channel"]),
    ("Strait of Messina", "strait", (38.2, 15.6), ["Strait of Messina", "Stretto di Messina"]),
    ("Strait of Otranto", "strait", (40.2, 19.0), ["Strait of Otranto"]),
    ("Strait of Bonifacio", "strait", (41.35, 9.25), ["Strait of Bonifacio", "Bouches de Bonifacio"]),
    ("Kerch Strait", "strait", (45.3, 36.6), ["Kerch Strait"]),
    ("Strait of Tiran", "strait", (27.97, 34.45), ["Strait of Tiran", "Straits of Tiran"]),
    ("Luzon Strait", "strait", (20.5, 121.0), ["Luzon Strait"]),  # Natural Earth's polygon for it is a broken sliver
    # --- added: more straits, channels and passages
    ("Drake Passage", "strait", (-58.5, -64.0), ["Drake Passage"]),
    ("Six Degree Channel", "channel", (6.3, 94.2), ["Six Degree Channel", "Great Channel"]),
    ("Sombrero Channel", "channel", (7.6, 93.6), ["Sombrero Channel"]),
    ("Preparis Channel", "channel", (14.9, 93.6), ["Preparis Channel"]),
    ("Strait of Sicily", "strait", (37.2, 11.3), ["Strait of Sicily", "Sicilian Channel", "Canale di Sicilia"]),
    ("Øresund", "strait", (55.9, 12.7), ["Øresund", "Öresund"]),
    ("Great Belt", "strait", (55.4, 11.0), ["Great Belt", "Storebælt"]),
    ("North Channel", "channel", (55.2, -5.6), ["North Channel Irish Sea", "North Channel"]),
    ("St George's Channel", "channel", (52.0, -5.9), ["St George's Channel", "Saint George's Channel"]),
    ("Strait of Juan de Fuca", "strait", (48.3, -124.0), ["Strait of Juan de Fuca"]),
    ("Strait of Georgia", "strait", (49.3, -123.8), ["Strait of Georgia"]),
    ("Cabot Strait", "strait", (47.4, -59.8), ["Cabot Strait"]),
    ("Windward Passage", "channel", (20.0, -73.8), ["Windward Passage"]),
    ("Mona Passage", "channel", (18.2, -67.6), ["Mona Passage"]),
    ("Strait of Le Maire", "strait", (-54.8, -65.0), ["Strait of Le Maire", "Estrecho de le Maire"]),
    ("Beagle Channel", "channel", (-54.9, -68.3), ["Beagle Channel", "Canal Beagle"]),
    ("Foveaux Strait", "strait", (-46.6, 168.1), ["Foveaux Strait"]),
    ("Tsushima Strait", "strait", (34.0, 129.8), ["Tsushima Strait"]),
    ("Karimata Strait", "strait", (-2.0, 108.7), ["Karimata Strait", "Selat Karimata"]),
    ("Balabac Strait", "strait", (7.6, 117.0), ["Balabac Strait"]),
    ("San Bernardino Strait", "strait", (12.55, 124.25), ["San Bernardino Strait"]),
    ("Mindoro Strait", "strait", (12.3, 120.6), ["Mindoro Strait"]),
    ("Bashi Channel", "channel", (21.3, 121.0), ["Bashi Channel"]),
    ("Ombai Strait", "strait", (-8.4, 125.0), ["Ombai Strait", "Selat Ombai"]),
    ("Alas Strait", "strait", (-8.6, 116.6), ["Alas Strait", "Selat Alas"]),
    ("Nares Strait", "strait", (80.0, -70.0), ["Nares Strait"]),
    ("Lancaster Sound", "sound", (74.2, -84.0), ["Lancaster Sound"]),
    ("Barrow Strait", "strait", (74.4, -94.0), ["Barrow Strait"]),
    ("De Long Strait", "strait", (70.5, -178.0), ["De Long Strait", "Long Strait"]),
    ("Sannikov Strait", "strait", (74.6, 140.0), ["Sannikov Strait"]),
    ("Strait of Gubal", "strait", (27.7, 33.8), ["Strait of Gubal", "Strait of Jubal"]),
    # --- added: more seas
    ("Alboran Sea", "sea", (36.0, -3.5), ["Alboran Sea"]),
    ("Levantine Sea", "sea", (34.0, 32.5), ["Levantine Sea"]),
    ("Libyan Sea", "sea", (34.2, 24.5), ["Libyan Sea"]),
    ("Thracian Sea", "sea", (40.5, 24.5), ["Thracian Sea"]),
    ("Celtic Sea", "sea", (50.5, -8.0), ["Celtic Sea"]),
    ("Wadden Sea", "sea", (53.5, 6.5), ["Wadden Sea"]),
    ("Sea of the Hebrides", "sea", (57.0, -7.0), ["Sea of the Hebrides"]),
    ("Bothnian Sea", "sea", (61.5, 19.5), ["Bothnian Sea"]),
    ("Irminger Sea", "sea", (62.0, -35.0), ["Irminger Sea"]),
    ("Pechora Sea", "sea", (69.5, 56.0), ["Pechora Sea"]),
    ("Wandel Sea", "sea", (82.5, -15.0), ["Wandel Sea"]),
    ("Argentine Sea", "sea", (-45.0, -62.0), ["Argentine Sea", "Mar Argentino"]),
    ("Flores Sea", "sea", (-7.5, 121.0), ["Flores Sea", "Laut Flores"]),
    ("Savu Sea", "sea", (-9.5, 122.5), ["Savu Sea", "Laut Sawu"]),
    ("Bali Sea", "sea", (-7.5, 115.5), ["Bali Sea", "Laut Bali"]),
    ("Halmahera Sea", "sea", (-0.5, 129.0), ["Halmahera Sea", "Laut Halmahera"]),
    ("Sibuyan Sea", "sea", (12.8, 122.5), ["Sibuyan Sea"]),
    ("Visayan Sea", "sea", (11.5, 123.5), ["Visayan Sea"]),
    ("Bohol Sea", "sea", (9.2, 124.5), ["Bohol Sea", "Mindanao Sea"]),
    ("Koro Sea", "sea", (-17.5, 179.5), ["Koro Sea"]),
    ("Riiser-Larsen Sea", "sea", (-68.0, 22.0), ["Riiser-Larsen Sea"]),
    ("Cosmonauts Sea", "sea", (-66.0, 45.0), ["Cosmonauts Sea"]),
    ("Cooperation Sea", "sea", (-66.0, 75.0), ["Cooperation Sea"]),
    ("Mawson Sea", "sea", (-65.5, 98.0), ["Mawson Sea"]),
    ("D'Urville Sea", "sea", (-65.0, 140.0), ["D'Urville Sea", "Dumont d'Urville Sea"]),
    ("Somov Sea", "sea", (-64.0, 162.0), ["Somov Sea"]),
]

if __name__ == "__main__":
    cache = json.load(open(OUT, encoding="utf8")) if os.path.exists(OUT) else {}
    for name, kind, ll, terms in STRAITS:
        for t in terms:
            if t in cache:
                continue
            url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
                {"q": t, "format": "jsonv2", "limit": 6, "polygon_geojson": 1, "polygon_threshold": 0.005})
            req = urllib.request.Request(url, headers={"User-Agent": "upsc-atlas-build/0.1"})
            for attempt in range(4):  # the public server times out now and then: wait and retry
                try:
                    with urllib.request.urlopen(req, timeout=60) as r:
                        cache[t] = json.loads(r.read())
                    break
                except Exception as error:
                    print("  retry", t, error)
                    time.sleep(5 * (attempt + 1))
            if t in cache:
                print(t, [(x.get("name"), x["category"], x["type"], x["geojson"]["type"]) for x in cache[t]][:3])
                json.dump(cache, open(OUT, "w", encoding="utf8"), ensure_ascii=False)  # keep what we have so far
            time.sleep(1.1)
    json.dump(cache, open(OUT, "w", encoding="utf8"), ensure_ascii=False)
