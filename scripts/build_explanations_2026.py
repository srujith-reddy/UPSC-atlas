# Writes public/data/pyq/explanations-2026.json: question id -> list of paragraphs explaining the answer.
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from explanations_2026_a import E as A
from explanations_2026_b import E as B

E = {**A, **B}
assert sorted(E) == list(range(1, 101)), sorted(set(range(1, 101)) - set(E))
out = {f'2026-A-{n:03d}': E[n] for n in sorted(E)}
path = pathlib.Path(__file__).parent.parent / 'public' / 'data' / 'pyq' / 'explanations-2026.json'
path.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(len(out), 'explanations,', path.stat().st_size, 'bytes')
