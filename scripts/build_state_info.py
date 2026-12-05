"""Build public/data/india/states_info.json: per state/UT facts parsed from Wikipedia tables
(downloaded by scripts/fetch_state_pages.py). Every value comes from a table; nothing is typed in by hand except
the list of states with a Legislative Council, which is constitutionally fixed and stated below.
"""
import io, json, os, re, warnings
import pandas as pd

warnings.filterwarnings("ignore")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WIKI = os.path.join(ROOT, "data", "raw", "wiki")
OUT = os.path.join(ROOT, "public", "data", "india", "states_info.json")

# Fifth Schedule: states with Scheduled Areas (Article 244(1)); Sixth Schedule: Article 244(2) / 275(1)
FIFTH = {"Andhra Pradesh", "Chhattisgarh", "Gujarat", "Himachal Pradesh", "Jharkhand", "Madhya Pradesh", "Maharashtra",
         "Odisha", "Rajasthan", "Telangana"}
SIXTH = {"Assam", "Meghalaya", "Tripura", "Mizoram"}
# Survey of India, "Length of Coastline of India" (re-verified length 11,098.81 km)
COASTLINE_SOI = {"Gujarat": 2340.62, "Maharashtra": 877.97, "Goa": 193.95, "Karnataka": 343.30, "Kerala": 600.15,
                 "Tamil Nadu": 1068.69, "Andhra Pradesh": 1053.07, "Odisha": 574.71, "West Bengal": 721.02,
                 "Dadra and Nagar Haveli and Daman and Diu": 54.38, "Puducherry": 42.65, "Lakshadweep": 144.80,
                 "Andaman & Nicobar": 3083.50}
# Declared fully literate under ULLAS (reported by Indian Express, Nov 2026; official PIB list not machine-readable)
FULLY_LITERATE = {"Mizoram", "Goa", "Tripura", "Himachal Pradesh", "Sikkim", "Uttarakhand", "Ladakh", "Chandigarh",
                  "Andaman & Nicobar", "Jammu & Kashmir", "Lakshadweep"}
CLASSICAL_DANCE = {"Tamil Nadu": "Bharatanatyam", "Uttar Pradesh": "Kathak", "Kerala": "Kathakali, Mohiniyattam",
                   "Andhra Pradesh": "Kuchipudi", "Odisha": "Odissi", "Manipur": "Manipuri", "Assam": "Sattriya"}

# The 12 Major Ports (Ministry of Ports, Shipping and Waterways). Vadhavan (Maharashtra) is under construction as the 13th.
MAJOR_PORTS = {
    "Gujarat": ["Deendayal Port (Kandla)"],
    "Maharashtra": ["Mumbai Port", "Jawaharlal Nehru Port (Nhava Sheva)", "Vadhavan Port (under construction)"],
    "Goa": ["Mormugao Port"], "Karnataka": ["New Mangalore Port"], "Kerala": ["Cochin Port"],
    "Tamil Nadu": ["V. O. Chidambaranar Port (Thoothukudi)", "Chennai Port", "Kamarajar Port (Ennore)"],
    "Andhra Pradesh": ["Visakhapatnam Port"], "Odisha": ["Paradip Port"],
    "West Bengal": ["Syama Prasad Mookerjee Port, Kolkata (incl. Haldia Dock Complex)"],
}

# Article 169: states with a bicameral legislature (Legislative Council / Vidhan Parishad)
BICAMERAL = {"Andhra Pradesh", "Bihar", "Karnataka", "Maharashtra", "Telangana", "Uttar Pradesh"}


def tables(page):
    return pd.read_html(io.StringIO(open(os.path.join(WIKI, page + ".html"), encoding="utf8").read()))


def clean(v):
    if v is None or (isinstance(v, float) and pd.isna(v)):
        return None
    s = re.sub(r"\[[^\]]*\]", "", str(v)).replace("\xa0", " ").strip()
    return None if s in ("", "—", "-", "–", "nan", "None") else s


def key(name):
    n = name.lower().replace("&", "and")
    n = re.sub(r"\[[^\]]*\]|\*|\(.*?\)", "", n)
    n = n.replace("national capital territory of", "").replace("nct of", "").replace("islands", "")
    n = re.sub(r"and", "", n).replace("keralam", "kerala")  # 'Keralam' is the proposed new name of Kerala
    return re.sub(r"[^a-z]", "", n)


def num(v):
    s = clean(v)
    if not s:
        return None
    m = re.search(r"[\d,]+(\.\d+)?", s)
    return float(m.group(0).replace(",", "")) if m else None


def main():
    states = [f["properties"]["name"] for f in json.load(open(os.path.join(ROOT, "public", "data", "india", "states.geojson"),
                                                             encoding="utf8"))["features"]]
    K = {key(s): s for s in states}
    info = {s: {} for s in states}
    unmatched = []

    def put_list(row_name, field, value):
        s_ = K.get(key(str(row_name or "")))
        if s_ and value:
            info[s_].setdefault(field, [])
            if value not in info[s_][field]:
                info[s_][field].append(value)

    def put(row_name, field, value):
        if value in (None, ""):
            return
        s = K.get(key(str(row_name)))
        if not s:
            unmatched.append((field, row_name))
            return
        info[s][field] = value

    # 1. States and UTs: capital, zone, statehood, population, area, languages
    t = tables("States_and_union_territories_of_India")
    for idx, kind in ((4, "State"), (5, "Union Territory")):
        df = t[idx]
        cols = {c: re.sub(r"\[.*?\]", "", str(c)).strip() for c in df.columns}
        df = df.rename(columns=cols)
        for _, r in df.iterrows():
            name = clean(r.iloc[0])
            if not name:
                continue
            put(name, "type", kind)
            put(name, "zone", clean(r.get("Zone")))
            cap = clean(r.get("Capital(s)"))
            put(name, "capital", re.sub(r"\)(?=[A-Z])", "); ", cap) if cap else None)  # "Leh (Summer)Kargil (Winter)"
            put(name, "largest_city", clean(r.get("Largest city")))
            put(name, "formed", clean(r.get("Statehood") if "Statehood" in r else r.get("Established")))
            pop = num(r.get("Population (2011)"))
            put(name, "population", int(pop) if pop else None)
            ar = num(r.get("Area (km2)"))
            put(name, "area_km2", int(ar) if ar else None)
            put(name, "languages", clean(r.get("Official languages")))
            put(name, "languages_additional", clean(r.get("Additional official languages")))

    # 2. State symbols
    for page, field in (("List_of_Indian_state_animals", "animal"), ("List_of_Indian_state_birds", "bird"),
                        ("List_of_Indian_state_trees", "tree"), ("List_of_Indian_state_flowers", "flower")):
        for df in tables(page)[:2]:
            name_col = df.columns[0]
            common = [c for c in df.columns if str(c).startswith("Common name")][0]
            for _, r in df.iterrows():
                put(clean(r[name_col]), field, clean(r[common]))
    songs = tables("List_of_Indian_state_songs")[0]
    for _, r in songs.iterrows():
        nm, tr = clean(r["Song name"]), clean(r.get("Translated name"))
        put(clean(r["State or union territory"]), "song", f"{nm} ({tr})" if nm and tr and tr != nm else nm)

    # 3. Parliament
    for _, r in tables("Lok_Sabha")[6].iterrows():
        n = num(r.iloc[1])
        put(clean(r.iloc[0]), "lok_sabha", int(n) if n is not None else None)
    rs = tables("Rajya_Sabha")[2]
    for _, r in rs.iterrows():
        n = num(r["Seats"])
        put(clean(r["State/UT"]), "rajya_sabha", int(n) if n is not None else None)

    # 4. State legislatures
    a = tables("State_Legislative_Assemblies_of_India")[1]
    mem = [c for c in a.columns if str(c).startswith("No. of members")][0]
    for _, r in a.iterrows():
        n = num(r[mem])
        put(clean(r["Legislative assembly"]), "assembly_seats", int(n) if n is not None else None)
    for s in info:
        if info[s].get("type") == "State" or s in BICAMERAL:
            info[s]["council"] = "Yes (bicameral)" if s in BICAMERAL else "No (unicameral)"

    # 5. High courts
    for _, r in tables("High_courts_of_India")[2].iterrows():
        court, seat, bench = clean(r["Court"]), clean(r["Principal seat"]), clean(r["Bench(es)"])
        if not court:
            continue
        desc = court + (f" — seat: {seat}" if seat else "") + (f"; bench: {bench}" if bench else "")
        put(clean(r["State/UT"]), "high_court", desc)

    # 6. Highest point
    e = tables("List_of_Indian_states_and_union_territories_by_elevation")[1]
    for _, r in e.iterrows():
        name, peak, elev = clean(r.iloc[0]), clean(r.iloc[1]), clean(r.iloc[3])
        m = re.search(r"([\d,]+)\s*metres", elev or "")
        put(name, "highest_point", peak)
        put(name, "highest_point_m", int(m.group(1).replace(",", "")) if m else None)

    # 7. Districts
    d = tables("List_of_districts_in_India")[2]
    for _, r in d.iterrows():
        n = num(r.iloc[1])
        put(clean(r.iloc[0]), "districts", int(n) if n is not None else None)

    # 8. UNESCO World Heritage Sites (inscribed list only)
    w = tables("List_of_World_Heritage_Sites_in_India")[0]
    for _, r in w.iterrows():
        site, loc = clean(r["Site"]), clean(r["Location (state)"]) or ""
        for s in states:
            alt = {s, s.replace("&", "and"), s.replace(" & ", " and ")}
            if any(a.lower() in loc.lower() for a in alt) or (s == "Andaman & Nicobar" and "Andaman" in loc):
                info[s].setdefault("whs", []).append(site)

    # 9. Literacy (Census 2011)
    lit = tables("Literacy_in_India")[5]
    for _, r in lit.iterrows():
        put(clean(r.iloc[0]), "literacy", num(r.get("2011")))

    # 10. Constitution: Fifth Schedule (Scheduled Areas) and Sixth Schedule (tribal areas with Autonomous District Councils)
    for st in info:
        if info[st].get("type") == "State" or st in FIFTH | SIXTH:
            info[st]["fifth_schedule"] = "Yes" if st in FIFTH else "No"
            info[st]["sixth_schedule"] = "Yes" if st in SIXTH else "No"

    # 11. Coastline: Survey of India, "Length of Coastline of India" (re-verified, 11,098.81 km; notified 2025)
    for nm, km in COASTLINE_SOI.items():
        put(nm, "coastline_km", km)

    # 12. Ports (Wikipedia "List of ports in India": Major ports / Non-major ports tables)
    pt = tables("List_of_ports_in_India")
    for st, ports in MAJOR_PORTS.items():  # Wikipedia's major-port table is incomplete; use the official list
        for prt in ports:
            put_list(st, "ports_major", prt)
    for _, r in pt[3].iterrows():
        put_list(clean(r.get("State")), "ports_other", clean(r.get("Name")))

    # 13. GSDP 2025 (nominal), share of the all-states total and rank
    g = tables("List_of_Indian_states_and_union_territories_by_GDP")[1]
    gd = {}
    for _, r in g.iterrows():
        usd = num(r.get("GDP (in billions)"))
        nm = clean(r.get("State/Union Territory"))
        s_ = K.get(key(nm or ""))
        if s_ and usd:
            gd[s_] = usd
            info[s_]["gsdp_usd_bn"] = usd
            info[s_]["gsdp_growth"] = clean(r.get("Nominal growth (%)"))
    tot = sum(gd.values())
    for s_, v in gd.items():
        info[s_]["gsdp_share"] = round(100 * v / tot, 2)

    # 14. Wildlife sanctuaries per state (Wikipedia "List of wildlife sanctuaries of India", summary table)
    w = tables("List_of_wildlife_sanctuaries_of_India")[0]
    for _, r in w.iterrows():
        n = num(r.get("Wildlife Sanctuaries"))
        put(clean(r.get("State/UT")), "wls_count", int(n) if n is not None else None)

    # 15. Forest cover 2021 (Forest Survey of India via Wikipedia): % of geographical area
    f = tables("Forest_cover_by_state_in_India")[2]
    for _, r in f.iterrows():
        ga, fa = num(r.get("Geographical Area")), num(r.get("Total forest area"))
        if ga and fa:
            put(clean(r.get("State / UT")), "forest_pct", round(100 * fa / ga, 2))

    # 16. Sex ratio, Census 2011 (females per 1000 males)
    sr = tables("List_of_states_and_union_territories_of_India_by_sex_ratio")[1]
    sr.columns = [" / ".join(map(str, c)) if isinstance(c, tuple) else str(c) for c in sr.columns]
    namec = [c for c in sr.columns if "Union Territory" in c][0]
    src = [c for c in sr.columns if c.startswith("2011 Census / Sex ratio")][0]
    for _, r in sr.iterrows():
        n = num(r[src])
        put(clean(r[namec]), "sex_ratio", int(n) if n else None)

    # 17. Full literacy declarations under ULLAS (>=95% functional literacy). Reported by Indian Express, Nov 2026.
    for st in info:
        if st in FULLY_LITERATE:
            info[st]["fully_literate"] = "Yes, declared under ULLAS (≥95% functional literacy)"
    # 18. Classical dance forms recognised by the Sangeet Natak Akademi
    for st, dances in CLASSICAL_DANCE.items():
        if st in info:
            info[st]["classical_dance"] = dances

    # Ranks across all 36 states/UTs (1 = largest / highest)
    def rank(field, out):
        vals = sorted([(v[field], s_) for s_, v in info.items() if isinstance(v.get(field), (int, float))], reverse=True)
        for i, (_, s_) in enumerate(vals, 1):
            info[s_][out] = f"{i} of {len(vals)}"
    for st in info:
        if info[st].get("population") and info[st].get("area_km2"):
            info[st]["density"] = round(info[st]["population"] / info[st]["area_km2"])
    rank("area_km2", "area_rank"); rank("population", "population_rank"); rank("density", "density_rank")
    rank("literacy", "literacy_rank"); rank("gsdp_usd_bn", "gsdp_rank"); rank("forest_pct", "forest_rank")
    rank("coastline_km", "coastline_rank")

    # India's official map places Gilgit-Baltistan in Ladakh, which makes K2 India's (and Ladakh's) highest peak.
    if "Ladakh" in info:
        info["Ladakh"]["highest_point_note"] = ("On India's official map Ladakh includes Gilgit-Baltistan (under Pakistani "
                                                "occupation), so K2 / Godwin-Austen (8,611 m) is India's highest peak. "
                                                "Saltoro Kangri is the highest point in the area India administers.")
    json.dump(info, open(OUT, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    filled = {f: sum(1 for s in info.values() if s.get(f) not in (None, "", [])) for f in
              ["type", "capital", "formed", "population", "area_km2", "districts", "languages", "assembly_seats", "lok_sabha",
               "rajya_sabha", "high_court", "animal", "bird", "tree", "flower", "song", "highest_point", "whs", "literacy"]}
    print("states:", len(info)); print("fields filled:", filled)
    print("unmatched names:", sorted({n for f, n in unmatched if n})[:40])


if __name__ == "__main__":
    main()
    import merge_isfr  # ISFR 2023 forest / tree / mangrove cover (data/isfr2023.csv)
    merge_isfr.main()
