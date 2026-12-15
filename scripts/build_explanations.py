# Writes public/data/pyq/explanations-YYYY.json for every year that has explanation modules:
# scripts/explanations_YYYY*.py, each defining E = {question number: [paragraphs]}.
import importlib, json, pathlib, sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))
gs = json.loads((HERE.parent / 'public/data/pyq/gs.json').read_text(encoding='utf-8'))['questions']
years = sorted({p.stem.split('_')[1] for p in HERE.glob('explanations_*.py') if p.stem.split('_')[1].isdigit()})
for year in years:
    E = {}
    for p in sorted(HERE.glob(f'explanations_{year}*.py')):
        E.update(importlib.import_module(p.stem).E)
    nums = {q['num'] for q in gs if q['year'] == int(year)}
    missing = sorted(nums - set(E))
    if missing:
        print(year, 'missing', missing)
    out = {f'{year}-A-{n:03d}': E[n] for n in sorted(E)}
    path = HERE.parent / 'public/data/pyq' / f'explanations-{year}.json'
    path.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(year, len(out), 'explanations,', path.stat().st_size, 'bytes')
