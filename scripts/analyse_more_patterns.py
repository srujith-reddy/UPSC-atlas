"""Test more answer patterns in CSE Prelims GS PYQs: ones the Tricks and Answer Patterns pages do not cover yet.

Two data sets, kept apart:
  official  2011-2026 from public/data/pyq/gs.json (official keys; 2026 provisional)
  archive   1993-2010 from public/data/pyq/cse-1995-2010.json (keys from published archives, not UPSC's own)
Each test reports how often it applies, how often it is right, the chance baseline, a z-score, results by
period, and real examples. Writes a JSON summary to the path given as the first argument (default: stdout).
Run: python scripts/analyse_more_patterns.py [out.json]
"""
import collections
import itertools
import json
import math
import random
import re
import sys

sys.path.insert(0, 'scripts')
from pyq_statements import classify, option_set, ANS  # noqa: E402

L = 'abcd'
OFF = [q for q in json.load(open('public/data/pyq/gs.json', encoding='utf-8'))['questions']
       if q.get('answer_src') in ('official', 'provisional') and q.get('answer') in ANS and len(q['options']) == 4]
ARC = [q for q in json.load(open('public/data/pyq/cse-1995-2010.json', encoding='utf-8'))['questions']
       if q.get('answer_src') in ('archive', 'reviewed') and q.get('answer') in ANS and len(q.get('options') or []) == 4
       and 1993 <= q['year'] <= 2010]
PERIODS = {'official': [(2011, 2014), (2015, 2018), (2019, 2022), (2023, 2026)],
           'archive': [(1993, 1998), (1999, 2004), (2005, 2010)]}
OUT = {}


def pct(a, b):
    return round(100 * a / b, 1) if b else None


def z(k, n, p):
    return round((k - n * p) / math.sqrt(n * p * (1 - p)), 2) if n and 0 < p < 1 else 0


def by_period(name, rows):
    """rows: (year, hit)"""
    out = []
    for a, b in PERIODS[name]:
        got = [h for y, h in rows if a <= y <= b]
        out.append(f'{a}-{str(b)[2:]}: {sum(got)}/{len(got)}' + (f' ({pct(sum(got), len(got))}%)' if got else ''))
    return out


def first_line(q):
    return q['stem'].strip().split('\n')[0][:160]


def ex(q, k=None, extra=''):
    d = {'q': q['id'], 'year': q['year'], 'stem': first_line(q), 'answer': f"({q['answer']}) {q['options'][ANS[q['answer']]]}"}
    if k is not None:
        d['picked'] = f'({L[k]}) {q["options"][k]}'
        d['hit'] = ANS[q['answer']] == k
    if extra:
        d['note'] = extra
    return d


def pick_test(tid, title, sets, chooser, base=0.25, examples=3):
    """chooser(q) -> option index or None. Rate of choice == answer."""
    res = {}
    for name, qs in sets.items():
        tried = [(q, chooser(q)) for q in qs]
        tried = [(q, k) for q, k in tried if k is not None]
        hits = [(q, k) for q, k in tried if ANS[q['answer']] == k]
        res[name] = {'n': len(tried), 'hit': len(hits), 'rate': pct(len(hits), len(tried)), 'base': pct(base, 1),
                     'z': z(len(hits), len(tried), base), 'periods': by_period(name, [(q['year'], ANS[q['answer']] == k) for q, k in tried]),
                     'ex_hit': [ex(q, k) for q, k in sorted(hits, key=lambda x: -x[0]['year'])[:examples]],
                     'ex_miss': [ex(q, k) for q, k in sorted([t for t in tried if t not in hits], key=lambda x: -x[0]['year'])[:examples]]}
    OUT[tid] = {'title': title, **res}
    return res


SETS = {'official': OFF, 'archive': ARC}
CLS = {q['id']: classify(q) for q in OFF}
for q in ARC:
    try:
        CLS[q['id']] = classify({**q, 'answer_src': 'official'})
    except Exception:
        CLS[q['id']] = None


def single(q):
    """single-answer question: options are not statement codes"""
    r = CLS.get(q['id'])
    if r:
        return False
    return not any(re.fullmatch(r'(only )?[\d, and]+( only)?|both.*|neither.*|none.*|all .*', o.strip().lower().rstrip('.')) for o in q['options'])


# =============================================================== 1. letter runs
def papers(qs):
    by = collections.defaultdict(list)
    for q in qs:
        if q.get('num'):
            by[q['year']].append(q)
    return {y: sorted(v, key=lambda q: q['num']) for y, v in by.items()}


def runs(name, qs):
    P = papers(qs)
    after = collections.defaultdict(lambda: [0, 0])  # run length -> [n, same letter again]
    exp_same = 0
    ex_runs = []
    for y, ps in P.items():
        freq = collections.Counter(q['answer'] for q in ps)
        tot = sum(freq.values())
        p_same = sum((c / tot) ** 2 for c in freq.values())
        run = 1
        for i in range(1, len(ps)):
            a, b = ps[i - 1], ps[i]
            if b['num'] != a['num'] + 1:
                run = 1
                continue
            k = min(run, 3)
            after[k][0] += 1
            after[k][1] += a['answer'] == b['answer']
            exp_same += p_same if k == 1 else 0
            if a['answer'] == b['answer']:
                run += 1
            else:
                if run >= 3 and len(ex_runs) < 40:
                    ex_runs.append({'year': y, 'from': ps[i - run]['num'], 'len': run, 'letter': a['answer'], 'next': b['answer']})
                run = 1
    # simulation: shuffle answers within each paper, same measure
    rnd = random.Random(7)
    sim = collections.defaultdict(lambda: [0, 0])
    for _ in range(300):
        for y, ps in P.items():
            ans = [q['answer'] for q in ps]
            rnd.shuffle(ans)
            run = 1
            for i in range(1, len(ans)):
                k = min(run, 3)
                sim[k][0] += 1
                sim[k][1] += ans[i] == ans[i - 1]
                run = run + 1 if ans[i] == ans[i - 1] else 1
    longest = {}
    for y, ps in P.items():
        best = run = 1
        for i in range(1, len(ps)):
            run = run + 1 if ps[i]['answer'] == ps[i - 1]['answer'] and ps[i]['num'] == ps[i - 1]['num'] + 1 else 1
            best = max(best, run)
        longest[y] = best
    sim_long = []
    for _ in range(500):
        tot = 0
        for y, ps in P.items():
            ans = [q['answer'] for q in ps]
            rnd.shuffle(ans)
            best = run = 1
            for i in range(1, len(ans)):
                run = run + 1 if ans[i] == ans[i - 1] else 1
                best = max(best, run)
            tot += best
        sim_long.append(tot / len(P))
    sim_long.sort()
    return {'after_run': {k: {'n': v[0], 'same': v[1], 'rate': pct(v[1], v[0]),
                              'shuffled_rate': pct(sim[k][1], sim[k][0]), 'z': z(v[1], v[0], sim[k][1] / sim[k][0])} for k, v in sorted(after.items())},
            'longest_by_year': longest, 'mean_longest': round(sum(longest.values()) / len(longest), 2),
            'shuffled_mean_longest': round(sum(sim_long) / len(sim_long), 2),
            'shuffled_longest_95': [round(sim_long[12], 2), round(sim_long[-13], 2)],
            'runs_3plus': ex_runs[:12]}


OUT['runs'] = {'title': 'Letter after a run of the same letter', **{n: runs(n, qs) for n, qs in SETS.items()}}


# =============================================================== 2. letter balance within a paper
def balance(name, qs):
    P = papers(qs)
    chi = []
    rows = {}
    for y, ps in P.items():
        c = collections.Counter(q['answer'] for q in ps)
        n = len(ps)
        e = n / 4
        chi.append(sum((c[k] - e) ** 2 / e for k in L))
        rows[y] = {k: c[k] for k in L}
    # simulation: independent uniform letters, same paper sizes
    rnd = random.Random(3)
    sims = []
    for _ in range(2000):
        s = 0
        for y, ps in P.items():
            n = len(ps)
            c = collections.Counter(rnd.choice(L) for _ in range(n))
            s += sum((c[k] - n / 4) ** 2 / (n / 4) for k in L)
        sims.append(s / len(P))
    m = sum(chi) / len(chi)
    lower = sum(x <= m for x in sims) / len(sims)
    # "least used so far" guess, in the last quarter of each paper (pretending earlier answers are known)
    hit = tried = 0
    rows_p = []
    for y, ps in P.items():
        n = len(ps)
        for i, q in enumerate(ps):
            if i < 0.75 * n:
                continue
            c = collections.Counter(p['answer'] for p in ps[:i])
            lo = min(c[k] for k in L)
            least = [k for k in L if c[k] == lo]
            if len(least) == 1:
                tried += 1
                h = q['answer'] == least[0]
                hit += h
                rows_p.append((y, h))
    return {'by_year': rows, 'mean_chi2': round(m, 2), 'random_mean_chi2': round(sum(sims) / len(sims), 2),
            'share_of_random_papers_as_even_or_more': round(lower, 3),
            'least_used_guess_last_quarter': {'n': tried, 'hit': hit, 'rate': pct(hit, tried), 'base': 25.0, 'z': z(hit, tried, 0.25),
                                              'periods': by_period(name, rows_p)}}


OUT['balance'] = {'title': 'Letters balanced within one paper', **{n: balance(n, qs) for n, qs in SETS.items()}}


# =============================================================== 3. number options: middle or extreme
NUM = re.compile(r'^\s*(?:rs\.?\s*|₹\s*|about\s+|approximately\s+|nearly\s+)?([\d][\d,]*(?:\.\d+)?)\s*(%|per\s*cent|percent|km|kms|crore|lakh|million|billion|years?|days?|hours?|members?|times|m|°\s*[cf]?|degrees?)?\s*(?:ad|bc|bce|ce)?\.?\s*$', re.I)


def num_val(o):
    m = NUM.match(o.replace(' ', ''))
    if not m:
        return None
    try:
        return float(m.group(1).replace(',', ''))
    except ValueError:
        return None


def numeric(q):
    v = [num_val(o) for o in q['options']]
    if None in v or len(set(v)) < 4:
        return None
    return v


def num_rank(q):
    v = numeric(q)
    s = sorted(v)
    return [s.index(x) for x in v]


def middle_pick(q):
    return None  # handled below: we test "middle" as a set of two options


def num_tests():
    res = {}
    for name, qs in SETS.items():
        nq = [q for q in qs if numeric(q)]
        rank = collections.Counter()
        sorted_opts = 0
        rows = []
        exs = []
        for q in nq:
            r = num_rank(q)
            ar = r[ANS[q['answer']]]
            rank[ar] += 1
            sorted_opts += r in ([0, 1, 2, 3], [3, 2, 1, 0])
            rows.append((q['year'], ar in (1, 2)))
            if len(exs) < 6:
                exs.append(ex(q, extra=f'answer is {["smallest", "2nd smallest", "2nd largest", "largest"][ar]} of the four'))
        n = len(nq)
        mid = rank[1] + rank[2]
        res[name] = {'n': n, 'answer_rank': {['smallest', '2nd', '3rd', 'largest'][k]: rank[k] for k in range(4)},
                     'middle_two': mid, 'middle_rate': pct(mid, n), 'base': 50.0, 'z': z(mid, n, 0.5),
                     'options_in_order': sorted_opts, 'periods': by_period(name, rows),
                     'examples': sorted(exs, key=lambda e: -e['year'])}
    OUT['numbers'] = {'title': 'Number options: the middle two values', **res}


num_tests()


# =============================================================== 4. literal "all / none of the above" options in single-answer questions
AOTA = re.compile(r'^(all of (the )?(above|these|them)|all the above)\.?$', re.I)
NOTA = re.compile(r'^(none of (the )?(above|these|them)|none)\.?$', re.I)


def lit(rx):
    def f(q):
        if CLS.get(q['id']):
            return None
        hits = [k for k, o in enumerate(q['options']) if rx.match(o.strip())]
        return hits[0] if len(hits) == 1 else None
    return f


pick_test('aota', '"All of the above" as a literal option', SETS, lit(AOTA))
pick_test('nota', '"None of the above" as a literal option', SETS, lit(NOTA))


# =============================================================== 5. absolute / hedged words inside single-answer options
ABS = re.compile(r'\b(only|always|never|all|none|every|entirely|completely|solely|exclusively|must|cannot|no)\b', re.I)
HEDGE = re.compile(r'\b(may|can|could|might|generally|usually|often|some|mostly|largely|mainly|tends? to|likely|helps?|partly)\b', re.I)


def word_opts(rx, want_one=True):
    def f(q):
        if not single(q) or any(len(o.split()) < 4 for o in q['options']):
            return None
        hits = [k for k, o in enumerate(q['options']) if rx.search(o)]
        return hits[0] if len(hits) == 1 else None
    return f


pick_test('abs-option', 'Single-answer: the one option with an absolute word (only, always, never, all, must)', SETS, word_opts(ABS))
pick_test('hedge-option', 'Single-answer: the one option with a hedge word (may, can, usually, helps)', SETS, word_opts(HEDGE))


# =============================================================== 6. specificity: the only option with a number / date
HASNUM = re.compile(r'\d')


def only_num(q):
    if not single(q) or numeric(q):
        return None
    hits = [k for k, o in enumerate(q['options']) if HASNUM.search(o)]
    return hits[0] if len(hits) == 1 else None


def only_no_num(q):
    if not single(q) or numeric(q):
        return None
    hits = [k for k, o in enumerate(q['options']) if not HASNUM.search(o)]
    return hits[0] if len(hits) == 1 else None


pick_test('only-number', 'Single-answer: the only option that contains a number or date', SETS, only_num)
pick_test('only-no-number', 'Single-answer: the only option without a number', SETS, only_no_num)


# longest option across all single-answer questions (not just "best describes")
def longest(q):
    if not single(q):
        return None
    Ls = [len(o) for o in q['options']]
    m = max(Ls)
    return Ls.index(m) if Ls.count(m) == 1 and m > 1.15 * sorted(Ls)[-2] else None


pick_test('longest-any', 'Single-answer: the clearly longest option (any question type)', SETS, longest)


# =============================================================== 7. negatively worded questions
NEG_STEM = re.compile(r'\b(not|incorrect|wrong|false|except|cannot)\b', re.I)


def neg_tests():
    res = {}
    for name, qs in SETS.items():
        neg = [q for q in qs if NEG_STEM.search(q['stem'].strip().split('\n')[-1] if CLS.get(q['id']) else q['stem']) and re.search(r'\bnot\b[^.?]{0,30}(correct|true|match|among|one of|associated|related|feature|example|part)|incorrect|\bexcept\b|\bwrong\b|\bfalse\b', q['stem'], re.I)]
        pos = [q for q in qs if q not in neg]
        lc = collections.Counter(q['answer'] for q in neg)
        lp = collections.Counter(q['answer'] for q in pos)
        # statement-set NOT questions: is the answer a single statement?
        stn = [q for q in neg if CLS.get(q['id']) and CLS[q['id']]['kind'] in ('statements', 'pairs')]
        single_set = sum(len(option_set(q['options'][ANS[q['answer']]], CLS[q['id']]['n']) or []) == 1 for q in stn)
        stp = [q for q in pos if CLS.get(q['id']) and CLS[q['id']]['kind'] in ('statements', 'pairs')]
        single_set_p = sum(len(option_set(q['options'][ANS[q['answer']]], CLS[q['id']]['n']) or []) == 1 for q in stp)
        # options offering a single statement, share
        offered_single_n = sum(sum(len(option_set(o, CLS[q['id']]['n']) or []) == 1 for o in q['options']) for q in stn)
        sneg = [q for q in neg if single(q)]
        res[name] = {'n_neg': len(neg), 'share_of_paper': pct(len(neg), len(qs)),
                     'neg_by_period': by_period(name, [(q['year'], q in neg) for q in qs]),
                     'letters_neg': {k: lc[k] for k in L}, 'letters_pos': {k: lp[k] for k in L},
                     'stmt_neg_n': len(stn), 'stmt_neg_single_answer': single_set, 'stmt_neg_single_rate': pct(single_set, len(stn)),
                     'stmt_neg_single_offered_share': pct(offered_single_n, 4 * len(stn)) if stn else None,
                     'stmt_pos_n': len(stp), 'stmt_pos_single_rate': pct(single_set_p, len(stp)),
                     'single_neg_n': len(sneg),
                     'examples': [ex(q) for q in sorted(stn, key=lambda q: -q['year'])[:4]]}
    OUT['negative'] = {'title': 'Negatively worded questions (not correct, incorrect, except)', **res}


neg_tests()


# =============================================================== 8. statement sets: pick the option with the most statements
def biggest_set(q):
    r = CLS.get(q['id'])
    if not r or r['kind'] not in ('statements', 'pairs') or r['neg']:
        return None
    s = [len(option_set(o, r['n'])) for o in q['options']]
    m = max(s)
    return s.index(m) if s.count(m) == 1 else None


def smallest_set(q):
    r = CLS.get(q['id'])
    if not r or r['kind'] not in ('statements', 'pairs') or r['neg']:
        return None
    s = [len(option_set(o, r['n'])) for o in q['options']]
    m = min(s)
    return s.index(m) if s.count(m) == 1 else None


pick_test('biggest-set', 'Statement questions: the option naming the most statements', SETS, biggest_set)
pick_test('smallest-set', 'Statement questions: the option naming the fewest statements', SETS, smallest_set)


# =============================================================== 9. consensus option in sequence / matching-code questions
SEQ = re.compile(r'^[\s(]*[0-9IVXA-D]+\s*[-–—,]\s*[0-9IVXA-D]+(\s*[-–—,]\s*[0-9IVXA-D]+)+[\s)]*$', re.I)


def seq_tokens(o):
    t = re.findall(r'[0-9]+|IV|V?I{1,3}|V|[A-D]', o.strip())
    return t


def consensus(q):
    """sequence or code options (e.g. 2-1-4-3, or A-3 B-1 ...): the option whose positions agree most with the others"""
    opts = q['options']
    toks = [seq_tokens(o) for o in opts]
    if not all(SEQ.match(o.strip()) for o in opts) or len({len(t) for t in toks}) != 1 or len(toks[0]) < 3:
        return None
    sc = [sum(sum(a == b for a, b in zip(toks[i], toks[j])) for j in range(4) if j != i) for i in range(4)]
    m = max(sc)
    return sc.index(m) if sc.count(m) == 1 else None


def anti_consensus(q):
    opts = q['options']
    toks = [seq_tokens(o) for o in opts]
    if not all(SEQ.match(o.strip()) for o in opts) or len({len(t) for t in toks}) != 1 or len(toks[0]) < 3:
        return None
    sc = [sum(sum(a == b for a, b in zip(toks[i], toks[j])) for j in range(4) if j != i) for i in range(4)]
    m = min(sc)
    return sc.index(m) if sc.count(m) == 1 else None


# match-code questions in the archive have options like "A-1, B-2, C-3, D-4" or "1 2 3 4"; normalise those too
CODE = re.compile(r'^\s*(\d)\s+(\d)\s+(\d)\s+(\d)\s*$')


def code_tokens(o):
    m = CODE.match(o)
    if m:
        return list(m.groups())
    m = re.findall(r'[A-D]\s*[-–—:]\s*(\d)', o)
    if len(m) >= 3:
        return m
    t = seq_tokens(o)
    return t if SEQ.match(o.strip()) else None


def consensus2(q, best=True):
    toks = [code_tokens(o) for o in q['options']]
    if None in toks or len({len(t) for t in toks}) != 1 or len(toks[0]) < 3:
        return None
    sc = [sum(sum(a == b for a, b in zip(toks[i], toks[j])) for j in range(4) if j != i) for i in range(4)]
    m = max(sc) if best else min(sc)
    return sc.index(m) if sc.count(m) == 1 else None


pick_test('consensus-code', 'Sequence / match-code options: the one that agrees most with the others', SETS, consensus2)
pick_test('odd-code', 'Sequence / match-code options: the one that agrees least with the others', SETS, lambda q: consensus2(q, False))


# =============================================================== 10. repeated options across years
def norm(o):
    return re.sub(r'[^a-z0-9 ]', '', o.lower()).strip()


def repeat_tests():
    allq = sorted(ARC + OFF, key=lambda q: (q['year'], q.get('num') or 0))
    right_before = collections.defaultdict(list)   # option text -> [(year, qid)]
    wrong_before = collections.defaultdict(list)
    rows_r, rows_w = [], []
    ex_r, ex_w = [], []
    for q in allq:
        if not single(q):
            continue
        opts = [norm(o) for o in q['options']]
        if any(len(o) < 4 for o in opts) or any(re.fullmatch(r'[\d ]+', o) for o in opts):
            pass
        ans = ANS[q['answer']]
        if any(re.fullmatch(r'[a-d0-9 ]+', o) for o in opts):
            for k, o in enumerate(opts):
                pass
            continue
        prev_right = [k for k, o in enumerate(opts) if right_before.get(o) and all(y < q['year'] for y, _ in right_before[o]) and len(o) >= 4 and not re.fullmatch(r'[\d ]+', o)]
        prev_wrong = [k for k, o in enumerate(opts) if wrong_before.get(o) and not right_before.get(o) and len(o) >= 4 and not re.fullmatch(r'[\d ]+', o)]
        if len(prev_right) == 1:
            k = prev_right[0]
            rows_r.append((q['year'], k == ans))
            if len(ex_r) < 200:
                ex_r.append({**ex(q, k), 'before': right_before[opts[k]][-1][1]})
        for k in prev_wrong:
            rows_w.append((q['year'], k == ans))
            if len(ex_w) < 200 and k == ans:
                ex_w.append({**ex(q, k), 'before': wrong_before[opts[k]][-1][1]})
        for k, o in enumerate(opts):
            (right_before if k == ans else wrong_before)[o].append((q['year'], q['id']))
    res = {}
    for nm, rows, exs, base in (('was-right-before', rows_r, ex_r, 0.25), ('was-wrong-before', rows_w, ex_w, 0.25)):
        n, h = len(rows), sum(h for _, h in rows)
        per = []
        for a, b in [(1993, 2010), (2011, 2018), (2019, 2026), (2011, 2026)]:
            got = [x for y, x in rows if a <= y <= b]
            per.append(f'{a}-{str(b)[2:]}: {sum(got)}/{len(got)}' + (f' ({pct(sum(got), len(got))}%)' if got else ''))
        res[nm] = {'n': n, 'hit': h, 'rate': pct(h, n), 'base': 25.0, 'z': z(h, n, base), 'periods': per,
                   'examples': sorted(exs, key=lambda e: -e['year'])[:5]}
    OUT['repeat-options'] = {'title': 'An option that was the answer in an earlier year shows up again', **res}


repeat_tests()


# =============================================================== 11. letter by subject / question position (noise checks)
def chi_letters(groups):
    out = {}
    for g, qs in groups.items():
        c = collections.Counter(q['answer'] for q in qs)
        n = sum(c.values())
        if n < 40:
            continue
        chi = sum((c[k] - n / 4) ** 2 / (n / 4) for k in L)
        out[g] = {'n': n, **{k: pct(c[k], n) for k in L}, 'chi2': round(chi, 1), 'max_letter': max(L, key=lambda k: c[k])}
    return out


subj = collections.defaultdict(list)
for q in OFF:
    subj[q['subject']].append(q)
posg = collections.defaultdict(list)
for q in OFF:
    posg['Q1-10' if q['num'] <= 10 else 'Q91-100' if q['num'] >= 91 else 'Q11-90'].append(q)
OUT['letters-subject'] = {'title': 'Answer letter by subject (official years)', 'official': chi_letters(subj),
                          'note': 'chi-square with 3 degrees of freedom: above 7.8 would be unusual at the 5% level (but with ~15 subjects one or two will cross it by chance)'}
OUT['letters-position'] = {'title': 'Answer letter by place in the paper', 'official': chi_letters(posg)}
yr = collections.defaultdict(list)
for q in ARC + OFF:
    yr[q['year']].append(q)
OUT['letters-year'] = {'title': 'Answer letters by year', 'all': chi_letters(yr)}


# =============================================================== 12. two-statement questions by period
def two_stmt():
    res = {}
    for name, qs in SETS.items():
        rows = collections.defaultdict(collections.Counter)
        for q in qs:
            r = CLS.get(q['id'])
            if not r or r['kind'] not in ('statements', 'pairs') or r['n'] != 2 or r['neg']:
                continue
            s = option_set(q['options'][ANS[q['answer']]], 2)
            lab = {0: 'Neither', 2: 'Both'}.get(len(s), '1 only' if s == {1} else '2 only')
            for a, b in PERIODS[name]:
                if a <= q['year'] <= b:
                    rows[f'{a}-{str(b)[2:]}'][lab] += 1
        res[name] = {k: dict(v) | {'n': sum(v.values())} for k, v in rows.items()}
    OUT['two-statements-period'] = {'title': 'Two-statement questions: which answer, by period', **res}


two_stmt()


# =============================================================== 13. same answer letter for "pair" twins: answer letter of adjacent questions on same topic
def topic_runs():
    hit = n = 0
    rows = []
    for name, qs in [('official', OFF)]:
        P = papers(qs)
        for y, ps in P.items():
            for a, b in zip(ps, ps[1:]):
                if a.get('topic') and a.get('topic') == b.get('topic'):
                    n += 1
                    hit += a['answer'] == b['answer']
                    rows.append((y, a['answer'] == b['answer']))
    OUT['same-topic-neighbours'] = {'title': 'Two neighbouring questions on the same topic share a letter',
                                    'official': {'n': n, 'hit': hit, 'rate': pct(hit, n), 'base': 25.0, 'z': z(hit, n, 0.25),
                                                 'periods': by_period('official', rows)}}


topic_runs()


# =============================================================== 14. statement count in the question: does "all correct" depend on it, by period
def all_by_n():
    res = {}
    for name, qs in SETS.items():
        c = collections.defaultdict(lambda: [0, 0, 0])  # n -> questions with "all" offered, all right, none right
        for q in qs:
            r = CLS.get(q['id'])
            if not r or r['kind'] not in ('statements', 'pairs'):
                continue
            c[r['n']][0] += 1
            c[r['n']][1] += r['correct'] == r['n']
            c[r['n']][2] += r['correct'] == 0
        res[name] = {n: {'questions': v[0], 'all_true': v[1], 'all_true_rate': pct(v[1], v[0]), 'none_true': v[2]} for n, v in sorted(c.items())}
    OUT['all-true-by-n'] = {'title': 'Every statement correct: how often, by number of statements', **res}


all_by_n()


# =============================================================== 15. "most / best / primarily" stems vs "one of"
def assertion_archive():
    """Old Assertion (A) / Reason (R) questions (1990s-2000s): which of the four standard answers was right"""
    c = collections.Counter()
    rows = []
    exs = []
    for q in ARC:
        if not re.search(r'assertion', q['stem'], re.I) or not re.search(r'reason', q['stem'], re.I):
            continue
        o = [x.lower() for x in q['options']]
        a = o[ANS[q['answer']]]
        if 'correct explanation' in a and 'not' not in a:
            lab = 'Both true, R explains A'
        elif 'not' in a and 'explanation' in a:
            lab = 'Both true, R does not explain A'
        elif re.search(r'a is true but r is false', a):
            lab = 'A true, R false'
        elif re.search(r'a is false but r is true', a):
            lab = 'A false, R true'
        else:
            lab = 'other'
        c[lab] += 1
        rows.append((q['year'], lab == 'Both true, R explains A'))
        if len(exs) < 4:
            exs.append(ex(q))
    n = sum(c.values())
    OUT['assertion-reason'] = {'title': 'Old Assertion-Reason questions (archive years)',
                               'archive': {'n': n, 'dist': dict(c), 'explains_rate': pct(c['Both true, R explains A'], n),
                                           'z_vs_25': z(c['Both true, R explains A'], n, 0.25), 'periods': by_period('archive', rows),
                                           'examples': sorted(exs, key=lambda e: -e['year'])}}


assertion_archive()



# =============================================================== 16. middle letters (b) and (c)
def middle_letters():
    res = {}
    for name, qs in SETS.items():
        rows = [(q['year'], q['answer'] in 'bc') for q in qs]
        n, h = len(rows), sum(h for _, h in rows)
        fm = collections.defaultdict(lambda: [0, 0])
        for q in qs:
            r = CLS.get(q['id'])
            f = r['kind'] if r else ('single' if single(q) else 'other')
            fm[f][0] += 1
            fm[f][1] += q['answer'] in 'bc'
        years_bc = sum(1 for y in {q['year'] for q in qs} if sum(q['answer'] in 'bc' for q in qs if q['year'] == y) > sum(q['answer'] in 'ad' for q in qs if q['year'] == y))
        ab = sum(q['answer'] == 'b' for q in qs), sum(q['answer'] == 'a' for q in qs)
        cd = sum(q['answer'] == 'c' for q in qs), sum(q['answer'] == 'd' for q in qs)
        res[name] = {'n': n, 'bc': h, 'rate': pct(h, n), 'base': 50.0, 'z': z(h, n, 0.5), 'periods': by_period(name, rows),
                     'years_bc_more': f"{years_bc} of {len({q['year'] for q in qs})}",
                     'b_over_a': f'{ab[0]} vs {ab[1]} ({pct(ab[0], sum(ab))}% b)', 'c_over_d': f'{cd[0]} vs {cd[1]} ({pct(cd[0], sum(cd))}% c)',
                     'by_format': {k: f'{v[1]}/{v[0]} ({pct(v[1], v[0])}%)' for k, v in fm.items()}}
    OUT['middle-letters'] = {'title': 'Middle letters (b) and (c) are the answer a little more often', **res}


middle_letters()


# =============================================================== 17. sequence / code questions: how often are the options built so none stands out
def code_design():
    res = {}
    for name, qs in SETS.items():
        tot = tied = 0
        pair_hit = pair_n = 0
        rows = []
        for q in qs:
            toks = [code_tokens(o) for o in q['options']]
            if None in toks or len({len(t) for t in toks}) != 1 or len(toks[0]) < 3:
                continue
            tot += 1
            if consensus2(q) is None:
                tied += 1
            # second try: count shared position assignments with each other option, but score by pairs (i before j) for sequences
            def rel(t):
                return {(t[i], t[j]) for i in range(len(t)) for j in range(i + 1, len(t))}
            R = [rel(t) for t in toks]
            sc = [sum(len(R[i] & R[j]) for j in range(4) if j != i) for i in range(4)]
            m = max(sc)
            if sc.count(m) == 1:
                pair_n += 1
                pair_hit += sc.index(m) == ANS[q['answer']]
                rows.append((q['year'], sc.index(m) == ANS[q['answer']]))
        res[name] = {'questions': tot, 'consensus_tied': tied, 'order_consensus': {'n': pair_n, 'hit': pair_hit, 'rate': pct(pair_hit, pair_n), 'z': z(pair_hit, pair_n, 0.25),
                     'periods': by_period(name, rows)}}
    OUT['code-design'] = {'title': 'Sequence / code options: are they built so no option stands out?', **res}


code_design()


# =============================================================== 18. statement NOT-questions (from the answer key parser)
def neg_statements():
    res = {}
    for name, qs in SETS.items():
        rows = collections.Counter()
        tot = 0
        for q in qs:
            r = CLS.get(q['id'])
            if not r or not r.get('neg') or r['kind'] not in ('statements', 'pairs', 'count', 'pairs-count'):
                continue
            tot += 1
            rows[(r['n'], r['n'] - r['correct'])] += 1  # number of wrong statements = what the asker is pointing at
        # baseline: share of wrong statements in positive questions with the same n
        res[name] = {'questions': tot, 'by_n_wrong': {f'{n} stmts, {w} wrong': c for (n, w), c in sorted(rows.items())}}
    pos = collections.defaultdict(lambda: [0, 0])
    for q in OFF:
        r = CLS.get(q['id'])
        if r and not r.get('neg') and r['kind'] in ('statements', 'pairs') and 'items' in r:
            pos[r['n']][0] += r['n']
            pos[r['n']][1] += r['n'] - r['correct']
    negw = collections.defaultdict(lambda: [0, 0])
    for q in OFF:
        r = CLS.get(q['id'])
        if r and r.get('neg') and r['kind'] in ('statements', 'pairs') and 'items' in r:
            negw[r['n']][0] += r['n']
            negw[r['n']][1] += r['n'] - r['correct']
    res['wrong_share_official'] = {'positive questions': {n: pct(v[1], v[0]) for n, v in sorted(pos.items())},
                                   'NOT questions': {n: f'{pct(v[1], v[0])}% of {v[0]}' for n, v in sorted(negw.items())}}
    neg_ids = [q for q in OFF if CLS.get(q['id']) and CLS[q['id']].get('neg')]
    res['by_period_official'] = by_period('official', [(q['year'], bool(CLS.get(q['id']) and CLS[q['id']].get('neg'))) for q in OFF])
    res['examples'] = [ex(q) for q in sorted(neg_ids, key=lambda q: -q['year'])[:4]]
    OUT['neg-statements'] = {'title': 'Statement questions asking which are NOT correct', **res}


neg_statements()

js = json.dumps(OUT, ensure_ascii=False, indent=1)
if len(sys.argv) > 1:
    open(sys.argv[1], 'w', encoding='utf-8').write(js)
else:
    print(js)
