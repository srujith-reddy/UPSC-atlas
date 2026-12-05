"""Download the Wikipedia pages whose tables feed the state information panel (politely: one request / 8 s).
Output: data/raw/wiki/<Title>.html (Parsoid HTML from the Wikipedia REST API)."""
import os, time, urllib.parse, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "raw", "wiki")
PAGES = [
    "States_and_union_territories_of_India", "List_of_Indian_state_animals", "List_of_Indian_state_birds",
    "List_of_Indian_state_trees", "List_of_Indian_state_flowers", "List_of_Indian_state_songs", "Lok_Sabha", "Rajya_Sabha",
    "State_Legislative_Assemblies_of_India", "High_courts_of_India", "List_of_Indian_states_and_union_territories_by_elevation",
    "List_of_districts_in_India", "List_of_World_Heritage_Sites_in_India", "Literacy_in_India",
    "List_of_Indian_states_and_union_territories_by_GDP", "List_of_ports_in_India", "List_of_wildlife_sanctuaries_of_India",
    "Forest_cover_by_state_in_India", "List_of_states_and_union_territories_of_India_by_sex_ratio",
]
os.makedirs(OUT, exist_ok=True)
for t in PAGES:
    fn = os.path.join(OUT, t + ".html")
    if os.path.exists(fn) and os.path.getsize(fn) > 2000:
        continue
    for attempt in range(6):
        try:
            req = urllib.request.Request("https://en.wikipedia.org/api/rest_v1/page/html/" + urllib.parse.quote(t),
                                         headers={"User-Agent": "upsc-atlas-build/0.1 (educational map project)"})
            with urllib.request.urlopen(req, timeout=60) as r:
                open(fn, "wb").write(r.read())
            print("ok", t, os.path.getsize(fn), flush=True)
            break
        except Exception as e:  # noqa: BLE001
            print("retry", t, e, flush=True)
            if "404" in str(e):
                break
            time.sleep(30 * (attempt + 1))
    time.sleep(8)
