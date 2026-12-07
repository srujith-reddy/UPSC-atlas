"""Build the site's PYQ files from upsckata.com's structured data, cross-checked against the user's compilation.

Inputs : data/raw/upsckata/prelims.json, csat.json   (https://upsckata.com/data/...)
         data/pyq/csat-2026.json (Set A transcription and provisional key supplement)
         data/pyq/book_gs.json                        (scripts/pyq_parse_book.py; used for verification only)
Outputs: public/data/pyq/gs.json, csat.json, img/*.webp, data/pyq/verification.json

Answers in upsckata follow UPSC's official final keys (verified 100/100 against the official 2020 GS key);
The 2026 papers use provisional answer keys.
"""
import collections, difflib, json, os, re, urllib.request

from pyq_tags import build_tags

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw", "upsckata")
OUT = os.path.join(ROOT, "public", "data", "pyq")
SOURCE = {"name": "upsckata.com", "url": "https://upsckata.com"}


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def apply_csat_2026(data):
    """Keep the Series A questions and provisional key paired on rebuild."""
    path = os.path.join(ROOT, "data", "pyq", "csat-2026.json")
    with open(path, encoding="utf8") as file:
        supplement = json.load(file)
    year = supplement["meta"]["year"]
    questions = supplement["questions"]
    if [q["num"] for q in questions] != list(range(1, 81)) or any(
        q["year"] != year or q["set"] != supplement["meta"]["set"] or q["answer"] not in {"a", "b", "c", "d"}
        or q["answer_src"] != "provisional"
        or not q["stem"].strip() or len(q["options"]) != 4 or not all(option.strip() for option in q["options"])
        for q in questions
    ):
        raise ValueError("Expected 80 Set A CSAT questions with provisional answers")
    data["questions"] = questions + [question for question in data["questions"] if question["year"] != year]
    data.setdefault("passages", {}).update(supplement["passages"])
    for field in ("years", "provisional_years"):
        data["meta"][field] = sorted({*data["meta"][field], year})
    data["meta"].setdefault("paper_sources", {})[str(year)] = supplement["meta"]


def build(kind):
    src = json.load(open(os.path.join(RAW, f"{kind}.json"), encoding="utf8"))
    provisional = {y["y"] for y in src["years"] if y.get("provisional")}
    per_year = collections.Counter(x["y"] for x in src["questions"])
    no_ans = collections.Counter(x["y"] for x in src["questions"] if x.get("a") is None)
    no_key_years = {y for y, n in no_ans.items() if n == per_year[y]}
    out = []
    for x in src["questions"]:
        a = x.get("a")
        q = {
            "id": x["id"], "year": x["y"], "num": x["n"], "set": x.get("set"),
            "subject": x.get("s"), "topic": x.get("m"),
            "stem": x["q"].strip(), "options": [o.strip() for o in x["o"]],
            "answer": "abcd"[a] if a is not None else None,
            "answer_src": ("provisional" if x["y"] in provisional else "official") if a is not None else None,
            "text_src": "typed",
        }
        if a is None:
            q["answer_note"] = ("No answer key available for this year" if x["y"] in no_key_years
                                else "No official answer (question dropped or not in the key)")
        if x.get("p"):
            q["passage"] = x["p"]
        if x.get("img"):
            q["img"] = "img/" + os.path.basename(x["img"])
            img_path = os.path.join(OUT, q["img"])
            if not os.path.exists(img_path):
                os.makedirs(os.path.dirname(img_path), exist_ok=True)
                req = urllib.request.Request(f"https://upsckata.com/data/{x['img']}", headers={"User-Agent": "upsc-atlas-build/0.1"})
                with urllib.request.urlopen(req, timeout=60) as r:
                    open(img_path, "wb").write(r.read())
        out.append(q)
    out.sort(key=lambda q: (-q["year"], q["num"]))
    data = {"meta": {"source": SOURCE, "years": sorted({q["year"] for q in out}), "provisional_years": sorted(provisional)},
            "questions": out}
    if src.get("passages"):
        data["passages"] = src["passages"]
    if kind == "csat":
        apply_csat_2026(data)
        out = data["questions"]
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, f"{'gs' if kind == 'prelims' else 'csat'}.json"), "w", encoding="utf8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{kind}: {len(out)} questions, years {data['meta']['years'][0]}-{data['meta']['years'][-1]}, "
          f"dropped {sum(1 for q in out if not q['answer'])}, figures {sum(1 for q in out if q.get('img'))}")
    return out


def verify(gs):
    """Compare answers with the user's compilation, by option text (option order can differ between sources)."""
    path = os.path.join(ROOT, "data", "pyq", "book_gs.json")
    if not os.path.exists(path):
        return
    book = json.load(open(path, encoding="utf8"))
    by_year = collections.defaultdict(list)
    for q in gs:
        by_year[q["year"]].append(q)
    rep = {"matched": 0, "agree": 0, "dropped_in_official": [], "disagree": []}
    for b in book:
        if not b.get("answer") or not b.get("year"):
            continue
        s = norm(b["stem"])[:200]
        best = max(by_year.get(b["year"], []), key=lambda q: difflib.SequenceMatcher(None, s, norm(q["stem"])[:200]).quick_ratio(), default=None)
        if not best or difflib.SequenceMatcher(None, s, norm(best["stem"])[:200]).ratio() < 0.6:
            continue
        rep["matched"] += 1
        if not best["answer"]:
            rep["dropped_in_official"].append(best["id"])
            continue
        book_txt = norm(b["options"]["abcd".index(b["answer"])])
        off_txt = norm(best["options"]["abcd".index(best["answer"])])
        if b["answer"] == best["answer"] or book_txt == off_txt or book_txt.startswith(off_txt) or off_txt.startswith(book_txt):
            rep["agree"] += 1
        else:
            rep["disagree"].append({"id": best["id"], "official": best["answer"], "compilation": b["answer"],
                                    "question": best["stem"][:120]})
    json.dump(rep, open(os.path.join(ROOT, "data", "pyq", "verification.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
    print(f"verification vs compilation: matched {rep['matched']}, agree {rep['agree']}, "
          f"dropped {len(rep['dropped_in_official'])}, disagree {len(rep['disagree'])}")


if __name__ == "__main__":
    gs = build("prelims")
    build("csat")
    verify(gs)
    build_tags()
