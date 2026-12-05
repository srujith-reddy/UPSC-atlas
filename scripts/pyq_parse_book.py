"""Parse the topic-wise Prelims GS PYQ book (text PDF) into structured questions.

Usage: python scripts/pyq_parse_book.py "<path to Prelims-GS-PYQs-English.pdf>"
Output: data/pyq/book_gs.json  (questions + answer letters; the publisher's explanations are NOT imported)

Book layout:
  pages 3-15   full UPSC CSE 2023 GS-I paper (no answers in the book)
  pages 17+    sections A-H by subject; each chapter = numbered questions with a "(YYYY)" tag,
               then "Answer Key" (n. (x) pairs), then "Explanation" (skipped).
"""
import json, os, re, sys
import fitz

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "pyq")

# (first pdf page, subject) from the book's index (printed page + 2)
SECTIONS = [(19, "Ancient & Medieval History"), (41, "Modern History"), (81, "Art & Culture"), (109, "Polity"),
            (165, "Economy"), (227, "Environment & Ecology"), (301, "Geography"), (353, "Science & Technology")]

Q_RE = re.compile(r"^\t ?(\d{1,3})\. ?\t\s*(.*)")      # question number lines start with a tab
OPT_RE = re.compile(r"^\(([a-d])\)\s*(.*)")
YEAR_RE = re.compile(r"[\(\[]\s*((?:19[89]\d|20[0-2]\d)(?:\s*[,&]\s*(?:19[89]\d|20[0-2]\d))*)\s*[\)\]]")
KEY_RE = re.compile(r"(\d{1,3})\.\s*\(([a-d])\)")
NOISE = re.compile(r"^(UPSC Prelims PYQs|UPSC CSE 2023 Question Paper|\d{1,3}|v v v|Scan The QR Code.*|"
                   r"Ancient and Medieval History|Modern History|Art and Culture|Polity|Indian Economy|Economy|"
                   r"Environment and Ecology|Geography|Science and Technology)$")


def subject_for(page_no):
    s = None
    for p, name in SECTIONS:
        if page_no >= p:
            s = name
    return s


def clean(s):
    s = s.replace(" ", " ").replace("\t", " ")
    s = re.sub(r"[ ]{2,}", " ", s)
    s = re.sub(r"\s+\n", "\n", s)
    return s.strip()


def finish(q):
    """Split collected lines into stem + 4 options."""
    stem_lines, opts, cur = [], {}, None
    # split lines that carry two options, e.g. "(a) 1st Amendment (b) 42nd Amendment"
    expanded = []
    for ln in q["lines"]:
        parts = re.split(r"\s(?=\([b-d]\)\s)", ln.strip()) if OPT_RE.match(ln.strip()) else [ln]
        expanded.extend(parts)
    for ln in expanded:
        m = OPT_RE.match(ln.strip())
        if m:
            cur = m.group(1)
            opts[cur] = m.group(2)
        elif cur:
            opts[cur] += " " + ln.strip()
        else:
            stem_lines.append(ln)
    stem = "\n".join(l.strip() for l in stem_lines if l.strip())
    year, years = None, []
    m = YEAR_RE.search(stem)
    if m:
        years = [int(y) for y in re.findall(r"\d{4}", m.group(1))]
        year = years[0]
        stem = YEAR_RE.sub("", stem, count=1)
    stem = stem.replace("", "")
    q["years"] = years
    q.update(stem=clean(stem), options=[clean(opts.get(k, "")) for k in "abcd"], year=year or q.get("year"))
    q["ok"] = all(q["options"]) and len(opts) == 4 and bool(q["stem"])
    del q["lines"]
    return q


def main(path):
    d = fitz.open(path)
    questions, chapter, topic = [], 0, None
    mode = "paper2023"  # paper2023 -> questions -> key -> explanation -> questions ...
    cur, key_buf = None, ""
    chapter_qs = []

    def close_q():
        nonlocal cur
        if cur:
            chapter_qs.append(finish(cur))
            cur = None

    def apply_key():
        nonlocal key_buf, chapter_qs
        answers = {int(n): a for n, a in KEY_RE.findall(key_buf)}
        for q in chapter_qs:
            q["answer"] = answers.get(q["num"])
        questions.extend(chapter_qs)
        chapter_qs, key_buf = [], ""

    for pi in range(2, len(d)):
        page_no = pi + 1
        if mode == "paper2023" and page_no >= 17:
            close_q()
            for q in chapter_qs:
                q["answer"] = None
            questions.extend(chapter_qs)
            chapter_qs = []
            mode = "questions"
        lines = d[pi].get_text().split("\n")
        for raw in lines:
            line = raw.rstrip()
            s = line.strip()
            if not s:
                continue
            if s == "Answer Key" and mode == "questions":
                close_q()
                mode = "key"
                continue
            if mode == "key":
                if s.startswith("Explanation"):
                    apply_key()
                    mode = "explanation"
                else:
                    key_buf += " " + s
                continue
            m = Q_RE.match(line)
            if m and re.match(r"\([a-d]\)", m.group(2).strip()):
                m = None  # "42. (d) Sub-Theme ..." is an explanation entry, not a question
            if m and mode == "explanation" and int(m.group(1)) == 1:
                mode = "questions"
                chapter += 1
            if mode == "explanation":
                # a capitalised topic heading may precede the next chapter's first question
                if re.fullmatch(r"[A-Z][A-Z ,&\-()']{5,}", s):
                    topic = s.title()
                continue
            if m:
                num = int(m.group(1))
                close_q()
                cur = {"num": num, "chapter": chapter if mode == "questions" else 0,
                       "subject": subject_for(page_no) if mode == "questions" else None,
                       "topic": topic if mode == "questions" else None, "page": page_no,
                       "year": 2023 if mode == "paper2023" else None, "lines": [m.group(2)]}
                continue
            if NOISE.match(s) or s.startswith("PREVIOUS YEARS QUESTIONS"):
                continue
            if re.fullmatch(r"[A-Z][A-Z ,&\-()']{5,}", s) and mode == "questions":
                topic = s.title()
                close_q() if cur and len(cur["lines"]) > 3 and any(OPT_RE.match(x.strip()) for x in cur["lines"]) else None
                continue
            if cur:
                cur["lines"].append(line)
    close_q()
    if chapter_qs:
        if mode == "paper2023":
            questions.extend(chapter_qs)
        else:
            apply_key()

    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "book_gs.json"), "w", encoding="utf8") as f:
        json.dump(questions, f, ensure_ascii=False, indent=1)
    from collections import Counter
    print("questions:", len(questions), "parsed cleanly:", sum(q["ok"] for q in questions))
    print("with answer:", sum(1 for q in questions if q.get("answer")))
    print("by year:", sorted(Counter(q["year"] for q in questions).items(), key=lambda x: (x[0] is None, x[0])))
    print("by subject:", Counter(q["subject"] for q in questions))


if __name__ == "__main__":
    main(sys.argv[1])
