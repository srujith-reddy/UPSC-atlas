"""Extract ISFR 2023 (FSI, Dec 2024) state tables from Volume I into data/isfr2023.csv.
Usage: python scripts/extract_isfr.py <isfr_book_eng-vol-1_2023.pdf>
Tables: 9.1 (geographical area, forest cover 2023), 9.7 (tree cover 2023), 3.3 (mangrove cover 2023)."""
import csv, os, re, sys
import fitz

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAMES = {  # ISFR spelling -> states_info.json key
    "A & N Islands": "Andaman & Nicobar", "Andaman & Nicobar Islands": "Andaman & Nicobar",
    "Dadra & Nagar Haveli and Daman & Diu": "Dadra and Nagar Haveli and Daman and Diu",
    "Dadra & Nagar Haveli, Daman & Diu": "Dadra and Nagar Haveli and Daman and Diu",
    "D & NH and Daman & Diu": "Dadra and Nagar Haveli and Daman and Diu",
}
NUM = r"-?[\d,]+\.\d+|-"


def cells(text):
    return [c.strip() for c in text.split("\n") if c.strip()]


def table(cs, start_marker, n_nums, numbered):
    """walk cells: [sl] name-parts..., then n_nums numbers"""
    i = next(k for k, c in enumerate(cs) if c.startswith(start_marker)) + 1
    rows, name = [], []
    while i < len(cs):
        c = cs[i]
        if re.fullmatch(NUM, c):
            nums = []
            while i < len(cs) and re.fullmatch(NUM, cs[i]) and len(nums) < n_nums:
                nums.append(cs[i]); i += 1
            nm = re.sub(r"[*#]+", "", " ".join(name)).replace("  ", " ").strip()
            if nm:
                rows.append((nm, nums))
            name = []
            if nm == "Total":
                break
            continue
        if numbered and re.fullmatch(r"\d{1,2}", c) and not name:
            i += 1; continue
        name.append(c); i += 1
    return rows


def f(v):
    return None if v in ("-", None) else float(v.replace(",", ""))


def main(pdf):
    d = fitz.open(pdf)
    out = {}
    # Table 9.1: GA, forest 2013, forest 2023, change, change%  (Ladakh has no GA: 4 numbers)
    t91 = cells(d[299].get_text())
    for nm, nums in table(t91, "w.r.t.2013", 5, False):
        nm = NAMES.get(nm, nm)
        if nm == "Ladakh":  # row reads: forest 2013, forest 2023, change, change%  (no geographical area)
            ga, fo = None, f(nums[1])
        else:
            ga, fo = f(nums[0]), f(nums[2])
        out[nm] = {"state": nm, "geo_area_km2": ga, "forest_km2": fo}
    # Table 9.7 (spans two pages): sl, name, GA, tree 2013, tree 2023, change, change%
    t97 = cells(d[305].get_text())[::]
    t97 = t97[next(k for k, c in enumerate(t97) if c.startswith("Table 9.7 Decadal")):]
    rows = table(t97, "Change (%)", 5, True)
    t97b = cells(d[306].get_text())
    t97b = t97b[next(k for k, c in enumerate(t97b) if c.startswith("Table 9.7 Decadal")):]
    rows += table(t97b, "Change (%)", 5, True)
    for nm, nums in rows:
        nm = NAMES.get(nm, nm)
        if nm == "Total" or nm not in out:
            if nm != "Total": print("tree: unmatched", nm)
            continue
        out[nm]["tree_km2"] = f(nums[1]) if nm == "Ladakh" else f(nums[2])
    # Table 3.3: 2021 (4 cols), 2023 VDM, MDM, OM, total, change
    t33 = cells(d[129].get_text())
    t33 = t33[: next(k for k, c in enumerate(t33) if c.startswith("Table 3.4"))]
    for nm, nums in table(t33, "2021", 9, True):
        nm = NAMES.get(nm, nm)
        if nm.endswith("Andhra Pradesh"):  # first row follows the multi-line table header
            nm = "Andhra Pradesh"
        if nm in out:
            out[nm]["mangrove_km2"] = f(nums[7])
        elif nm != "Total":
            print("mangrove: unmatched", repr(nm))
    dst = os.path.join(ROOT, "data", "isfr2023.csv")
    with open(dst, "w", newline="", encoding="utf8") as fh:
        w = csv.DictWriter(fh, ["state", "geo_area_km2", "forest_km2", "tree_km2", "mangrove_km2"])
        w.writeheader()
        total = out.pop("Total")
        # J&K / Ladakh: ISFR gives only the unified J&K area (2,22,236 km², Census 2011, incl. Ladakh) because SoI has not
        # notified areas for the two UTs; leave their area blank so no misleading % is computed.
        out["Jammu & Kashmir"]["geo_area_km2"] = None
        for k in ("forest_km2", "tree_km2", "mangrove_km2"):
            s_ = round(sum(r.get(k) or 0 for r in out.values()), 2)
            print(k, "sum", s_, "ISFR total", total.get(k))
        for r in out.values():
            w.writerow({k: ("" if r.get(k) is None else r.get(k)) for k in w.fieldnames})
    print(len(out), "rows ->", dst)


if __name__ == "__main__":
    main(sys.argv[1])
