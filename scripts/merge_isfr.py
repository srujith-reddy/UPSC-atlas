"""Add India State of Forest Report 2023 figures (FSI, Dec 2024) to states_info.json.
Input: data/isfr2023.csv with columns state, geo_area_km2, forest_km2, tree_km2, mangrove_km2 (km², from ISFR 2023 tables).
Percentages are of each state's/UT's geographical area as given by ISFR; ranks: cover by %, mangroves by area."""
import csv, json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INFO = os.path.join(ROOT, "public", "data", "india", "states_info.json")
CSV = os.path.join(ROOT, "data", "isfr2023.csv")


def f(v):
    v = (v or "").replace(",", "").strip()
    return float(v) if v else None


def main():
    info = json.load(open(INFO, encoding="utf8"))
    for st in info.values():
        st.pop("iso", None); st.pop("vehicle_code", None)
    if os.path.exists(CSV):
        rows = {r["state"].strip(): r for r in csv.DictReader(open(CSV, encoding="utf8"))}
        missing = [s for s in info if s not in rows]
        if missing:
            print("no ISFR row for:", missing)
        for name, r in rows.items():
            if name not in info:
                print("unknown state in CSV:", name); continue
            ga, fo, tr, mg = f(r["geo_area_km2"]), f(r["forest_km2"]), f(r["tree_km2"]), f(r.get("mangrove_km2"))
            d = {"geo_area_km2": ga, "forest_km2": fo, "tree_km2": tr}
            if fo is not None and tr is not None:
                d["total_km2"] = round(fo + tr, 2)
            for k in ("forest", "tree", "total"):
                if d.get(k + "_km2") is not None and ga:
                    d[k + "_pct"] = round(100 * d[k + "_km2"] / ga, 2)
            if mg:
                d["mangrove_km2"] = mg
            info[name]["isfr"] = d

        def rank(field, out):
            vals = sorted([(v["isfr"][field], s) for s, v in info.items() if v.get("isfr", {}).get(field) is not None], reverse=True)
            for i, (_, s) in enumerate(vals, 1):
                info[s]["isfr"][out] = f"{i} of {len(vals)}"
        for k in ("forest", "tree", "total"):
            rank(k + "_pct", k + "_rank")
        rank("mangrove_km2", "mangrove_rank")
    json.dump(info, open(INFO, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    print("states with ISFR 2023:", sum(1 for v in info.values() if "isfr" in v))


if __name__ == "__main__":
    main()
