"""OCR scanned UPSC question papers, column by column, into per-page text (cached, resumable).

Usage: python scripts/pyq_ocr.py <doc_id> <pdf_path> [first_page] [last_page]
Output: data/pyq/ocr/<doc_id>/p0001.txt ... (English pages only; Hindi pages are skipped)
"""
import os, re, sys, time
import fitz
import numpy as np
import wordninja
from rapidocr_onnxruntime import RapidOCR

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ocr = RapidOCR(intra_op_num_threads=int(os.environ.get("OCR_THREADS", "4")), inter_op_num_threads=1)
WORDS = wordninja.DEFAULT_LANGUAGE_MODEL._wordcost  # known-word dictionary


def render(page, dpi):
    pix = page.get_pixmap(dpi=dpi, colorspace=fitz.csGRAY)
    return np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.h, pix.w).copy()


def is_english(page):
    """Cheap language test on the top of the page."""
    img = render(page, 110)
    h = img.shape[0]
    res, _ = ocr(np.stack([img[: h // 3]] * 3, axis=-1))
    txt = "".join(r[1] for r in (res or []))
    letters = [c for c in txt if c.isalpha()]
    return bool(letters) and sum(c.isascii() for c in letters) / len(letters) > 0.75


def gutter(img):
    """x position of the blank vertical gap between the two text columns (None if single column)."""
    h, w = img.shape
    ink = (img[int(h * 0.08): int(h * 0.92)] < 128).sum(axis=0).astype(float)
    lo, hi = int(w * 0.38), int(w * 0.62)
    band = np.convolve(ink[lo:hi], np.ones(15) / 15, mode="same")
    x = lo + int(np.argmin(band))
    return x if band.min() < max(2.0, ink.mean() * 0.05) else None


def fix_spacing(text):
    def split_tok(m):
        tok = m.group(0)
        if len(tok) < 9 or tok.lower() in WORDS:
            return tok
        parts = wordninja.split(tok)
        if len(parts) > 1 and all(len(p) > 1 or p.lower() in ("a", "i") for p in parts):
            # keep the capitalisation of the first letter
            return " ".join(parts) if tok[0].islower() else " ".join([parts[0][:1].upper() + parts[0][1:]] + parts[1:])
        return tok
    return re.sub(r"[A-Za-z]{9,}", split_tok, text)


def ocr_lines(img):
    res, _ = ocr(np.stack([img] * 3, axis=-1), use_cls=False)
    boxes = []
    for box, text, conf in res or []:
        ys = [p[1] for p in box]
        xs = [p[0] for p in box]
        boxes.append((min(ys), max(ys), min(xs), text))
    boxes.sort(key=lambda b: (b[0] + b[1]) / 2)
    lines, cur, cur_y = [], [], None
    for y0, y1, x0, t in boxes:  # group boxes on the same text line
        yc = (y0 + y1) / 2
        if cur and abs(yc - cur_y) > (y1 - y0) * 0.6:
            lines.append(" ".join(t for _, t in sorted(cur)))
            cur = []
        cur.append((x0, t))
        cur_y = yc
    if cur:
        lines.append(" ".join(t for _, t in sorted(cur)))
    return lines


def main(doc_id, path, first=1, last=None):
    out = os.path.join(ROOT, "data", "pyq", "ocr", doc_id)
    os.makedirs(out, exist_ok=True)
    d = fitz.open(path)
    last = min(last or len(d), len(d))
    t0 = time.time()
    for pno in range(first, last + 1):
        fn = os.path.join(out, f"p{pno:04d}.txt")
        if os.path.exists(fn):
            continue
        page = d[pno - 1]
        if os.environ.get("ALL_ENGLISH") != "1" and not is_english(page):
            open(fn, "w", encoding="utf8").write("#SKIP non-English page\n")
            continue
        img = render(page, int(os.environ.get("OCR_DPI", "160")))
        g = gutter(img)
        cols = [img[:, : g], img[:, g:]] if g else [img]
        text = []
        for c in cols:
            text.extend(ocr_lines(c))
            text.append("#COLUMN-BREAK")
        body = fix_spacing("\n".join(text))
        open(fn, "w", encoding="utf8").write(body)
        print(f"{doc_id} p{pno}/{last} {'2col' if g else '1col'} {time.time()-t0:.0f}s", flush=True)
    print(f"{doc_id}: done")


if __name__ == "__main__":
    a = sys.argv
    main(a[1], a[2], int(a[3]) if len(a) > 3 else 1, int(a[4]) if len(a) > 4 else None)
