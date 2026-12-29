"""Answer and option-format patterns in CSE Prelims GS 2011-2026 (official keys; provisional for the latest year).
Which letter was right, which statement combination was right, how the 2022+ "how many" options went, and the
Statement-I / Statement-II format. Writes public/data/pyq/answer-patterns.json.  Run: python scripts/analyse_answers.py
"""
import collections
import json
import re
import sys

sys.path.insert(0, 'scripts')
from pyq_statements import load, classify, option_set, count_option, items, ANS, norm_si  # noqa: E402

qs = [q for q in load() if q.get('answer_src') in ('official', 'provisional') and q.get('answer') in ANS]
L = 'abcd'
years = sorted({q['year'] for q in qs})
pct = lambda a, b: round(100 * a / b, 1) if b else None  # noqa: E731


def fmt(q, r):
    if not r:
        return 'single'
    return {'statements': 'statements', 'pairs': 'pairs', 'pair-options': 'single', 'count': 'how-many',
            'pairs-count': 'how-many', 'assertion': 'statement-i-ii'}[r['kind']]


C = {q['id']: classify(q) for q in qs}
SI_RX = re.compile(r'statement[\s-]*i\b[\s\S]*statement[\s-]*ii\b', re.I)
F = {q['id']: 'statement-i-ii' if SI_RX.search(q['stem']) and re.search(r'statement', ' '.join(q['options']), re.I) else fmt(q, C[q['id']]) for q in qs}

# ------------------------------------------------------------------------- 1. letters
by_year = {y: collections.Counter(q['answer'] for q in qs if q['year'] == y) for y in years}
by_subject = collections.defaultdict(collections.Counter)
for q in qs:
    by_subject[q['subject']][q['answer']] += 1
by_format = collections.defaultdict(collections.Counter)
for q in qs:
    by_format[F[q['id']]][q['answer']] += 1
overall = collections.Counter(q['answer'] for q in qs)
# the same subject split, kept apart by format: statement questions (codes, pairs, how many, Statement I/II) and single-answer
# questions lean differently, and mixing them hides it (history statement questions lean hard to (b); single-answer ones don't)
HISTORY = {'Ancient History', 'Medieval History', 'Modern History', 'Art & Culture'}
by_subject_format = {'statements': collections.defaultdict(collections.Counter), 'single': collections.defaultdict(collections.Counter)}
for q in qs:
    k = 'single' if F[q['id']] == 'single' else 'statements'
    by_subject_format[k][q['subject']][q['answer']] += 1
    if q['subject'] in HISTORY:
        by_subject_format[k]['History (all four)'][q['answer']] += 1


def subject_rows(d, least=20):
    rows = [{'subject': s, 'n': [c[x] for x in L]} for s, c in d.items() if sum(c.values()) >= least and s != 'Misc']
    return sorted(rows, key=lambda r: (r['subject'] != 'History (all four)', -sum(r['n'])))

# runs: same letter as the question before
same_prev, pairs_n, longest = 0, 0, {}
for y in years:
    ys = sorted([q for q in qs if q['year'] == y], key=lambda q: q['num'])
    run, best, best_at = 1, 1, None
    for a, b in zip(ys, ys[1:]):
        if b['num'] != a['num'] + 1:
            run = 1
            continue
        pairs_n += 1
        if a['answer'] == b['answer']:
            same_prev += 1
            run += 1
            if run > best:
                best, best_at = run, (b['num'] - run + 1, b['answer'])
        else:
            run = 1
    longest[y] = {'run': best, 'from': best_at[0] if best_at else None, 'letter': best_at[1] if best_at else None}

# ------------------------------------------------------------------- 2. statement combinations


def label(st, n):
    if st == set():
        return 'None of them' if n > 2 else 'Neither 1 nor 2'
    if st == set(range(1, n + 1)):
        return 'All of them' if n > 2 else 'Both 1 and 2'
    s = sorted(st)
    body = s[0] if len(s) == 1 else ', '.join(map(str, s[:-1])) + f' and {s[-1]}'
    return f'{body} only'


combos = {}
for n in (2, 3, 4):
    offered, right = collections.Counter(), collections.Counter()
    ncorrect = collections.Counter()
    total = 0
    for q in qs:
        r = C[q['id']]
        if not r or r['kind'] not in ('statements', 'pairs') or r['n'] != n or r['neg']:
            continue
        sets = [option_set(o, n) for o in q['options']]
        total += 1
        for st in sets:
            offered[label(st, n)] += 1
        ans = sets[ANS[q['answer']]]
        right[label(ans, n)] += 1
        ncorrect[len(ans)] += 1
    rows = [{'option': k, 'offered': offered[k], 'right': right[k], 'rate': pct(right[k], offered[k])}
            for k in sorted(offered, key=lambda k: (-right[k], -offered[k]))]
    combos[n] = {'questions': total, 'rows': rows, 'correct_count': [[k, ncorrect[k]] for k in range(0, n + 1)]}

# three statements, one known to be wrong: is the option naming exactly the other two the answer?
ow = [0, 0, 0.0]
for q in qs:
    r = C[q['id']]
    if not r or r['kind'] not in ('statements', 'pairs') or r['n'] != 3 or r['neg']:
        continue
    sets, truth = [option_set(o, 3) for o in q['options']], [v for _, v in r['items']]
    for i in range(3):
        left = [k for k, st in enumerate(sets) if i + 1 not in st]
        two = [k for k in left if len(sets[k]) == 2]
        if not truth[i] and two and len(left) > 1:
            ow[0] += 1
            ow[1] += ANS[q['answer']] in two
            ow[2] += len(two) / len(left)
one_wrong = {'n': ow[0], 'right': ow[1], 'rate': pct(ow[1], ow[0]), 'chance': pct(ow[2], ow[0])}

# position of the "all correct" option and how it did there
allpos = collections.defaultdict(lambda: [0, 0])
for q in qs:
    r = C[q['id']]
    if not r or r['kind'] not in ('statements', 'pairs') or r['neg']:
        continue
    n = r['n']
    for k, o in enumerate(q['options']):
        if option_set(o, n) == set(range(1, n + 1)):
            allpos[L[k]][0] += 1
            allpos[L[k]][1] += q['answer'] == L[k]

# ------------------------------------------------------------------------ 3. how many (2022+)
HM = ['Only one', 'Only two', 'Only three', 'All', 'None']


def hm_label(o, n):
    c = count_option(o, n)
    if c is None:
        return None
    if c == 0:
        return 'None'
    if c == n:
        return 'All'
    return ['', 'Only one', 'Only two', 'Only three', 'Only four', 'Only five'][c]


howmany = {'by_year': {}, 'by_items': {}, 'questions': 0}
hm_all_off, hm_all_right = collections.Counter(), collections.Counter()
for q in qs:
    r = C[q['id']]
    if not r or r['kind'] not in ('count', 'pairs-count'):
        continue
    n = r['n']
    howmany['questions'] += 1
    labs = [hm_label(o, n) for o in q['options']]
    right = labs[ANS[q['answer']]]
    if r['neg']:
        right = hm_label({0: 'none'}.get(n - r['correct'], ''), n) if False else right  # the key already counts "not correct" items
    yb = howmany['by_year'].setdefault(q['year'], collections.Counter())
    yb[right] += 1
    ib = howmany['by_items'].setdefault(n, {'questions': 0, 'offered': collections.Counter(), 'right': collections.Counter(), 'kind': collections.Counter()})
    ib['questions'] += 1
    ib['kind']['pairs' if r['kind'] == 'pairs-count' else 'statements'] += 1
    for lab in labs:
        ib['offered'][lab] += 1
        hm_all_off[lab] += 1
    ib['right'][right] += 1
    hm_all_right[right] += 1
hm_order = lambda labs: sorted(labs, key=lambda x: (['None', 'Only one', 'Only two', 'Only three', 'Only four', 'Only five', 'All'].index(x)))  # noqa: E731
howmany_out = {
    'questions': howmany['questions'],
    'by_year': [{'year': y, 'total': sum(c.values()), 'right': [[k, c[k]] for k in hm_order(c)]} for y, c in sorted(howmany['by_year'].items())],
    'by_items': [{'items': n, 'questions': v['questions'], 'kind': dict(v['kind']),
                  'rows': [{'option': k, 'offered': v['offered'][k], 'right': v['right'][k], 'rate': pct(v['right'][k], v['offered'][k])}
                           for k in hm_order(v['offered'])]} for n, v in sorted(howmany['by_items'].items())],
    'overall': [{'option': k, 'offered': hm_all_off[k], 'right': hm_all_right[k], 'rate': pct(hm_all_right[k], hm_all_off[k])}
                for k in hm_order(hm_all_off)],
}

# --------------------------------------------------------------------- 4. Statement-I / II
SI = collections.Counter()
SI3 = collections.Counter()
SI_YEAR = collections.defaultdict(collections.Counter)   # two-statement form, year by year: the favourite answer changes
si_years = collections.Counter()
for q in qs:
    low = q['stem'].lower()
    if F[q['id']] != 'statement-i-ii':
        continue
    o = q['options'][ANS[q['answer']]].lower()
    if re.search(r'statement[\s-]*iii', low):
        if 'both of them explain' in o or 'both of them explain' in o.replace('  ', ' '):
            SI3['II and III correct, both explain I'] += 1
        elif 'only one of them explains' in o:
            SI3['II and III correct, only one explains I'] += 1
        elif 'only one of the statements ii and iii is correct' in o:
            SI3['Only one of II and III correct, and it explains I'] += 1
        elif 'neither' in o:
            SI3['Neither II nor III correct'] += 1
        else:
            SI3['Other'] += 1
        si_years[q['year']] += 1
        continue
    o = norm_si(q['options'][ANS[q['answer']]])
    if o.startswith('both statement i and statement ii are correct'):
        if re.search(r'does not explain|is not the correct explanation|not explain', o):
            SI['Both correct, II does not explain I'] += 1
            SI_YEAR[q['year']]['Both correct, II does not explain I'] += 1
        else:
            SI['Both correct, II explains I'] += 1
            SI_YEAR[q['year']]['Both correct, II explains I'] += 1
    elif 'statement i is correct but statement ii is incorrect' in o:
        SI['I correct, II incorrect'] += 1
        SI_YEAR[q['year']]['I correct, II incorrect'] += 1
    elif 'statement i is incorrect but statement ii is correct' in o:
        SI['I incorrect, II correct'] += 1
        SI_YEAR[q['year']]['I incorrect, II correct'] += 1
    else:
        SI['Other'] += 1
    si_years[q['year']] += 1

SI_ORDER = ['Both correct, II explains I', 'Both correct, II does not explain I', 'I correct, II incorrect', 'I incorrect, II correct']

# --------------------------------------------------------------------- 5. formats by year
fmt_year = {y: collections.Counter(F[q['id']] for q in qs if q['year'] == y) for y in years}

# ------------------------------------------------------------- 6. real examples for each rule (newest first)
def ex(q):
    lines = [l.strip() for l in q['stem'].split('\n') if l.strip()]
    head = lines[0] if lines else ''
    # "Consider the following statements :" says nothing: show the first statement instead
    if re.match(r'^(consider the following|with reference to)?\s*(statements|pairs)?\s*:?\s*$', head, re.I) or re.match(r'^consider the following (statements|pairs)\s*:?$', head, re.I):
        head = next((l for l in lines[1:] if not re.match(r'^(consider|which)', l, re.I)), head)
    for k, l in enumerate(lines):
        if re.match(r'^statement[\s-]*i\s*:?\s*$', l, re.I) and k + 1 < len(lines):
            head = 'Statement I: ' + lines[k + 1]
            break
        m = re.match(r'^statement[\s-]*i\s*:\s*(.+)$', l, re.I)
        if m:
            head = 'Statement I: ' + m.group(1)
            break
    return {'q': q['id'], 'year': q['year'], 'line': head[:180], 'answer': q['options'][ANS[q['answer']]]}


def find(pred, k=3):
    return [ex(q) for q in sorted(qs, key=lambda q: (-q['year'], q['num'])) if pred(q)][:k]


def stmt(q, n):
    r = C[q['id']]
    return r and r['kind'] in ('statements', 'pairs') and r['n'] == n and not r['neg']


def ncorrect(q):
    r = C[q['id']]
    return len(option_set(q['options'][ANS[q['answer']]], r['n']))


def hm_is(q, n, lab):
    r = C[q['id']]
    return r and r['kind'] in ('count', 'pairs-count') and r['n'] == n and hm_label(q['options'][ANS[q['answer']]], n) == lab


examples = {
    'three_two': find(lambda q: stmt(q, 3) and ncorrect(q) == 2),
    'four_mid': find(lambda q: stmt(q, 4) and ncorrect(q) in (2, 3)),
    'two_both': find(lambda q: stmt(q, 2) and ncorrect(q) == 2),
    'hm4_two': find(lambda q: hm_is(q, 4, 'Only two')),
    'si_explains': find(lambda q: F[q['id']] == 'statement-i-ii' and norm_si(q['options'][ANS[q['answer']]]).startswith('both statement i and statement ii are correct')
                        and 'not' not in norm_si(q['options'][ANS[q['answer']]])),
    'si_i_wrong': find(lambda q: F[q['id']] == 'statement-i-ii' and 'statement i is incorrect' in norm_si(q['options'][ANS[q['answer']]])),
}

out = {
    'examples': examples,
    'meta': {'questions': len(qs), 'years': [years[0], years[-1]]},
    'letters': {
        'overall': [overall[x] for x in L],
        'by_year': [{'year': y, 'n': [by_year[y][x] for x in L]} for y in years],
        'by_subject': sorted([{'subject': s, 'n': [c[x] for x in L]} for s, c in by_subject.items() if sum(c.values()) >= 30],
                             key=lambda r: -sum(r['n'])),
        'by_subject_format': {k: subject_rows(v) for k, v in by_subject_format.items()},
        'by_format': [{'format': f, 'n': [by_format[f][x] for x in L]} for f in ('single', 'statements', 'pairs', 'how-many', 'statement-i-ii') if by_format[f]],
        'same_as_previous': {'same': same_prev, 'pairs': pairs_n, 'rate': pct(same_prev, pairs_n)},
        'longest_run': [{'year': y, **longest[y]} for y in years],
    },
    'combos': combos,
    'one_wrong': one_wrong,
    'all_position': [{'letter': x, 'offered': allpos[x][0], 'right': allpos[x][1], 'rate': pct(allpos[x][1], allpos[x][0])} for x in L],
    'howmany': howmany_out,
    'statement_i_ii': {'two': [[k, v] for k, v in SI.most_common()], 'three': [[k, v] for k, v in SI3.most_common()],
                       'by_year': [[y, si_years[y]] for y in sorted(si_years)],
                       'two_by_year': [{'year': y, 'n': [SI_YEAR[y][k] for k in SI_ORDER]} for y in sorted(SI_YEAR)], 'two_order': SI_ORDER},
    'formats_by_year': [{'year': y, **{f: fmt_year[y][f] for f in ('single', 'statements', 'pairs', 'how-many', 'statement-i-ii')}} for y in years],
}
json.dump(out, open('public/data/pyq/answer-patterns.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('letters', out['letters']['overall'], 'same-as-prev', out['letters']['same_as_previous'])
for n in (2, 3, 4):
    print(n, combos[n]['questions'], combos[n]['rows'][:8], combos[n]['correct_count'])
print('all pos', out['all_position'])
print('howmany', json.dumps(howmany_out)[:1500])
print('SI', out['statement_i_ii'])
print('formats', out['formats_by_year'][-5:])
print('runs', [(r['year'], r['run']) for r in out['letters']['longest_run']])
