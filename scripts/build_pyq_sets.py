"""Build sub-topic practice sets for the PYQ page.

Every sub-topic (micro-topic in tags.json) gets one or more sets made from the questions of ALL exams in
that sub-topic (UPSC CSE, CDS, CAPF, NDA, UPPCS ...). Sub-topics with more than SET_MAX questions are
split into sets of about equal size. Questions are spread by a fixed hash of their id, so each set mixes
exams and years, and the sets never change between visits unless the question bank changes.

Usage: python scripts/build_pyq_sets.py
Writes public/data/pyq/sets.json:
  {"version": 1, "size": 25, "papers": {"gs": {"<microTopicId>": {"exams": [...], "sets": [[id, ...], ...]}}}}
"""
import hashlib, json, math, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PYQ = os.path.join(ROOT, "public", "data", "pyq")
SET_MAX = 25
EXAMS = ["cds", "capf", "nda", "cisf", "geoscientist", "cso", "cbi", "uppsc-pcs", "uppsc-pcs-mains", "up-ro-aro", "up-lower-subordinate"]
CSAT_EXAMS = {"cse", "capf", "cisf"}  # exams the CSAT page offers (Pyq.jsx availableExams)


def load(name):
    with open(os.path.join(PYQ, name), encoding="utf-8") as fh:
        return json.load(fh)


def main():
    tags = load("question-tags.json")["papers"]
    out = {}
    for paper in ("gs", "csat"):
        bank = [(q, "cse") for q in load(f"{paper}.json")["questions"]]
        if paper == "gs":
            bank += [(q, "cse") for q in load("cse-1995-2010.json")["questions"]]
        for exam in EXAMS:
            if paper == "csat" and exam not in CSAT_EXAMS:
                continue
            bank += [(q, q.get("exam") or exam) for q in load(f"{exam}.json")["papers"].get(paper, [])]
        by_micro = {}
        for q, exam in bank:
            if q.get("unscored"):
                continue
            t = tags[paper].get(q["id"])
            if not t or not t.get("microTopicId"):
                continue
            by_micro.setdefault(t["microTopicId"], []).append((q["id"], exam))
        sets = {}
        for micro, items in sorted(by_micro.items()):
            items.sort(key=lambda it: hashlib.sha1(it[0].encode()).hexdigest())
            n = math.ceil(len(items) / SET_MAX)
            size = math.ceil(len(items) / n)
            sets[micro] = {
                "exams": sorted({e for _, e in items}),
                "sets": [[qid for qid, _ in items[i:i + size]] for i in range(0, len(items), size)],
            }
        out[paper] = sets
        total = sum(len(s["sets"]) for s in sets.values())
        print(f"{paper}: {len(sets)} sub-topics, {total} sets, {sum(len(v) for v in by_micro.values())} questions")
    with open(os.path.join(PYQ, "sets.json"), "w", encoding="utf-8") as fh:
        json.dump({"version": 1, "size": SET_MAX, "papers": out}, fh, separators=(",", ":"))
    print("sets.json", os.path.getsize(os.path.join(PYQ, "sets.json")) // 1024, "KB")


if __name__ == "__main__":
    main()
