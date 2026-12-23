"""CSAT (GS Paper II) 2011-2026: what UPSC asks and how it has shifted, for the CSAT guide page (/prelims/csat).
Counts come from the topic tags the PYQ page filters by (public/data/pyq/question-tags.json), so every number on the
guide links to the same questions on the PYQ page. Each method card names one real PYQ worked as its example; this
script copies that question (with its passage) into the output so the page needs no other file.
Writes public/data/pyq/csat-guide.json.  Run: python scripts/analyse_csat.py
"""
import collections
import json

BANK = json.load(open('public/data/pyq/csat.json', encoding='utf-8'))
TAGS = json.load(open('public/data/pyq/question-tags.json', encoding='utf-8'))['papers']['csat']
TREE = json.load(open('public/data/pyq/tags.json', encoding='utf-8'))['papers']['csat']
QS = BANK['questions']
YEARS = sorted({q['year'] for q in QS})
P = 'csat/'

# the same three sections the PYQ page's subject chips use
SECTION = {
    'Comprehension': 'reading',
    'Logical Reasoning and Analytical Ability': 'reasoning', 'General Mental Ability': 'reasoning',
    'Decision-Making and Problem-Solving': 'reasoning',
}
section = lambda q: SECTION.get(q['subject'], 'maths')  # noqa: E731

# method cards: which sub-topics each covers, and the PYQ worked as its example
CARDS = [
    # reading
    ('inference', 'reading', ['comprehension/inference'], 'csat-2023-A-023'),
    ('assumption', 'reading', ['comprehension/assumption'], 'csat-2025-A-014'),
    ('main-idea', 'reading', ['comprehension/central-theme', 'comprehension/key-message', 'comprehension/passage-summary', 'comprehension/author-s-view'], 'csat-2022-A-051'),
    ('implication', 'reading', ['comprehension/implication'], 'csat-2024-A-051'),
    # reasoning
    ('data-sufficiency', 'reasoning', ['logical-reasoning-and-analytical-ability/data-sufficiency'], 'csat-2025-A-074'),
    ('statements', 'reasoning', ['logical-reasoning-and-analytical-ability/statements-and-conclusions', 'logical-reasoning-and-analytical-ability/syllogism', 'logical-reasoning-and-analytical-ability/inequality-chains'], 'csat-2025-A-019'),
    ('puzzles', 'reasoning', ['logical-reasoning-and-analytical-ability/puzzles', 'logical-reasoning-and-analytical-ability/ranking-and-order', 'logical-reasoning-and-analytical-ability/seating-arrangement', 'logical-reasoning-and-analytical-ability/circular-seating-arrangement', 'logical-reasoning-and-analytical-ability/linear-arrangements', 'logical-reasoning-and-analytical-ability/grouping-and-distribution', 'logical-reasoning-and-analytical-ability/balance-weighing'], 'csat-2023-A-038'),
    ('coding', 'reasoning', ['logical-reasoning-and-analytical-ability/coding-decoding'], 'csat-2025-A-057'),
    ('series', 'reasoning', ['general-mental-ability/number-series', 'general-mental-ability/letter-series', 'general-mental-ability/month-sequences', 'general-mental-ability/nonstandard-arithmetic-operators'], 'csat-2025-A-060'),
    ('relations-directions', 'reasoning', ['logical-reasoning-and-analytical-ability/blood-relations', 'logical-reasoning-and-analytical-ability/direction-sense'], 'csat-2024-A-057'),
    ('clocks-calendars', 'reasoning', ['general-mental-ability/clocks-and-calendars', 'general-mental-ability/calendar-day-calculation', 'general-mental-ability/clock-angles-and-hand-positions'], 'csat-2024-A-040'),
    ('non-verbal', 'reasoning', ['general-mental-ability/counting-figures', 'general-mental-ability/cubes-and-dice', 'general-mental-ability/figure-patterns', 'general-mental-ability/painted-cube-cuts', 'general-mental-ability/cuts-and-pieces'], 'csat-2024-A-005'),
    # maths
    ('digits', 'maths', ['basic-numeracy/digits'], 'csat-2024-A-045'),
    ('number-system', 'maths', ['basic-numeracy/number-system'], 'csat-2025-A-079'),
    ('divisibility', 'maths', ['basic-numeracy/factors-and-divisors', 'basic-numeracy/prime-numbers', 'basic-numeracy/divisibility-and-remainders', 'basic-numeracy/hcf-and-lcm', 'basic-numeracy/counting-with-divisibility', 'basic-numeracy/simultaneous-remainder-conditions', 'basic-numeracy/lcm-in-periodic-events', 'basic-numeracy/integer-combinations'], 'csat-2025-A-047'),
    ('unit-digits', 'maths', ['basic-numeracy/powers-and-unit-digit', 'basic-numeracy/powers-and-digit-length'], 'csat-2023-A-008'),
    ('counting', 'maths', ['permutation-combination-probability/permutation-and-combination', 'permutation-combination-probability/probability', 'permutation-combination-probability/counting-under-constraints'], 'csat-2023-A-005'),
    ('equations', 'maths', ['basic-numeracy/simplification', 'basic-numeracy/equations', 'basic-numeracy/simultaneous-linear-equations', 'basic-numeracy/inequalities', 'basic-numeracy/minimum-maximum-expressions'], 'csat-2024-A-050'),
    ('percentages', 'maths', ['arithmetic/percentages', 'arithmetic/successive-percentage-changes', 'arithmetic/profit-and-loss', 'arithmetic/discount-and-marked-price', 'arithmetic/interest', 'arithmetic/simple-and-compound-interest'], 'csat-2024-A-026'),
    ('ratio-average', 'maths', ['arithmetic/ratio-and-proportion', 'arithmetic/direct-and-inverse-proportion', 'arithmetic/ages', 'arithmetic/partnership', 'arithmetic/averages', 'arithmetic/mixtures'], 'csat-2024-A-036'),
    ('speed', 'maths', ['time-and-distance-time-and-work/boats-and-streams', 'time-and-distance-time-and-work/speed-time-and-distance', 'time-and-distance-time-and-work/trains-and-crossing-times'], 'csat-2025-A-039'),
    ('work', 'maths', ['time-and-distance-time-and-work/pipes-and-cisterns', 'time-and-distance-time-and-work/time-and-work'], 'csat-2024-A-007'),
    ('geometry', 'maths', ['geometry-mensuration/geometry', 'geometry-mensuration/area-and-perimeter', 'geometry-mensuration/mensuration', 'geometry-mensuration/volume-and-surface-area'], 'csat-2022-A-059'),
    ('data', 'maths', ['data-interpretation/tables', 'data-interpretation/weighted-score-tables', 'data-interpretation/bar-chart-interpretation', 'data-interpretation/charts', 'data-interpretation/pie-chart-interpretation', 'data-interpretation/mixed-charts'], 'csat-2022-A-070'),
]

if __name__ == '__main__':
    micro_ids = {m['id'] for s in TREE for t in s['topics'] for m in t['microTopics']}
    topic_of = {m['id']: t['id'] for s in TREE for t in s['topics'] for m in t['microTopics']}
    label = {m['id']: m['label'] for s in TREE for t in s['topics'] for m in t['microTopics']}
    used = {P + m for c in CARDS for m in c[2]}
    missing = used - micro_ids
    assert not missing, missing
    byid = {q['id']: q for q in QS}
    year = {q['id']: q['year'] for q in QS}
    micro = {i: v['microTopicId'] for i, v in TAGS.items() if i in byid}
    assert len(micro) == len(QS), 'every CSAT question needs a topic tag'
    NEW = [y for y in YEARS if y >= 2021]
    OLD = [y for y in YEARS if y <= 2015]
    per_year = lambda ids, ys: round(sum(1 for i in ids if year[i] in ys) / len(ys), 1)  # noqa: E731

    cards = []
    for cid, sec, micros, example in CARDS:
        ms = [P + m for m in micros]
        ids = [i for i, m in micro.items() if m in ms]
        parts = sorted(({'label': label[m], 'topic': topic_of[m], 'micro': m, 'n': sum(1 for i in ids if micro[i] == m)} for m in ms),
                       key=lambda x: -x['n'])
        q = byid[example]
        assert micro[example] in ms, (cid, example)
        assert q['answer_src'] == 'official', example
        cards.append({
            'id': cid, 'section': sec, 'total': len(ids),
            'old': per_year(ids, OLD), 'new': per_year(ids, NEW),
            'by_year': [sum(1 for i in ids if year[i] == y) for y in YEARS],
            'parts': [x for x in parts if x['n']],
            'example': {k: q[k] for k in ('id', 'year', 'num', 'stem', 'options', 'answer')} | (
                {'passage': BANK['passages'][q['passage']]} if q.get('passage') else {}),
        })
    left = collections.Counter(micro[i] for i in micro if micro[i] not in {P + m for c in CARDS for m in c[2]})
    out = {
        'meta': {'questions': len(QS), 'years': [YEARS[0], YEARS[-1]], 'new_years': [NEW[0], NEW[-1]], 'old_years': [OLD[0], OLD[-1]],
                 'provisional_years': BANK['meta'].get('provisional_years', [])},
        'by_year': [{'year': y, **{s: sum(1 for q in QS if q['year'] == y and section(q) == s) for s in ('reading', 'reasoning', 'maths')}}
                    for y in YEARS],
        'cards': cards,
        # sub-topics with no card: decision-making (2011-2013, no negative marks then) and word meaning
        'not_carded': [{'label': label[m], 'n': n, 'years': sorted({year[i] for i in micro if micro[i] == m})} for m, n in left.most_common()],
    }
    json.dump(out, open('public/data/pyq/csat-guide.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(len(cards), 'cards;', sum(c['total'] for c in cards), 'of', len(QS), 'questions carded')
    for c in sorted(cards, key=lambda c: -c['new']):
        print(f"{c['id']:22} {c['old']:>4} -> {c['new']:>4}/yr  total {c['total']}")
    print('not carded', out['not_carded'])
