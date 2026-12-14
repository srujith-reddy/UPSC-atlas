"""Solve the 2026 Prelims GS paper with elimination tricks only, question by question, and check each pick against the key.

A fair test: every trick is judged again on the 2011-2025 answer keys only, the way you could have known it before the
2026 exam. Only tricks that come out "Use these" or "Be careful" on that data are used; the rest are shown but ignored.

How a question is worked out:
  1. Every statement starts at the pre-2026 share of statements that were correct (about 62%: "lean true").
  2. Each trusted trick that fires on a statement moves that chance up or down by exactly how much better than chance
     the trick was before 2026 (a trick seen on only a few questions moves it less).
  3. Each option's chance is the chance that all of its claims hold, so options that agree with the tricks rise.
     "How many" questions start from how often each count was the answer before 2026.
     Single-answer questions use the option-picking tricks (the option they point to gets the trick's past hit rate).
  4. Mark the most likely option if its chance clears the bar; otherwise skip. The bar is chosen on 2011-2025 only:
     the one that would have scored the most marks there.
Writes public/data/pyq/tricks-2026.json.   Run: python scripts/solve_2026.py
"""
import builtins
import collections
import contextlib
import io
import json
import math
import sys

sys.path.insert(0, 'scripts')
_open = builtins.open
# the analysis writes tricks.json when it runs; keep that file untouched (it is rebuilt only by analyse_tricks.py)
builtins.open = lambda f, m='r', *a, **k: (io.StringIO() if str(f).replace('\\', '/').endswith('pyq/tricks.json') and 'w' in m else _open(f, m, *a, **k))
with contextlib.redirect_stdout(io.StringIO()):
    import analyse_tricks as A  # noqa: E402
builtins.open = _open

YEAR = 2026
RIGHT, WRONG = 2, 2 / 3
GROUP = {'strong': 'use', 'useful': 'use', 'signal': 'careful', 'weak': 'skip', 'fails': 'skip', 'too-few': 'unclear'}
LIVE = ('use', 'careful')
year_of = {q['id']: q['year'] for q in A.qs}
title = {t['id']: A.SIMPLE.get(t['id'], t['title']) for t in A.tricks}
truth = {(s['q'], s['i']): s['true'] for s in A.S}
logit = lambda p: math.log(p / (1 - p))
sigm = lambda x: 1 / (1 + math.exp(-x))
clamp = lambda p: min(max(p, 0.03), 0.97)

# ---------------------------------------------------------------- the tricks as you would have known them before 2026
before = {}
for tid, pred in A.PRED.items():
    got = [truth[k] == v for k, v in pred.items() if year_of.get(k[0], YEAR) < YEAR and k in truth]
    base = (A.TID[tid].get('base') or 50) / 100
    n = len(got)
    r = sum(got) / n if n else base
    before[tid] = {'kind': 'statement', 'n': n, 'rate': r, 'base': base, 'group': GROUP[A.verdict(r, base, n)]}
for tid, picks in A.QPICK.items():
    got = [A.ANS[A.byid[q]['answer']] == k for q, k in picks if year_of[q] < YEAR]
    n = len(got)
    r = sum(got) / n if n else 0.25
    before[tid] = {'kind': 'option', 'n': n, 'rate': r, 'base': 0.25, 'group': GROUP[A.verdict(r, 0.25, n)]}
for tid, b in before.items():
    b['title'] = title.get(tid, tid)
    b['how'] = (A.TID.get(tid) or {}).get('claim', '')
    # a trick seen on few questions is pulled towards "no better than chance"
    b['eff'] = (b['rate'] * b['n'] + b['base'] * 12) / (b['n'] + 12)

pre = [s for s in A.S if year_of.get(s['q'], YEAR) < YEAR]
P0 = sum(s['true'] for s in pre) / len(pre)

# "how many" questions before 2026: how often each count was the answer, by number of statements
HM = collections.defaultdict(collections.Counter)
for q, r in A.QS.items():
    if r['kind'] in ('count', 'pairs-count') and year_of[q] < YEAR:
        c = [A.count_option(o, r['n']) for o in A.byid[q]['options']]
        if None not in c:
            HM[r['n']][c[A.ANS[A.byid[q]['answer']]]] += 1


def clue(tid, text):
    rx = A.REGEX.get(tid)
    if not rx:
        return None
    m = rx.search(text) if hasattr(rx, 'search') else A.re.search(rx, text, A.re.I)
    return m.group(0) if m else None


def judge(qid, i, text):
    """chance statement i is correct, and the tricks behind it"""
    x = logit(P0)
    flags = []
    for tid, pred in A.PRED.items():
        if (qid, i) not in pred:
            continue
        b = before[tid]
        says = pred[(qid, i)]
        f = {'trick': tid, 'says': says, 'group': b['group'], 'word': clue(tid, text)}
        if b['group'] in LIVE:
            # how much more often than "no trick" the statement is true, when the trick fires
            pt, bt = (b['eff'], b['base']) if says else (1 - b['eff'], 1 - b['base'])
            d = logit(clamp(pt)) - logit(clamp(bt))
            f['shift'] = round(d, 2)
            x += d
        flags.append(f)
    return sigm(x), flags


def stem_head(q):
    """one line that says what the question is about: skip a bare "Consider the following statements" opener"""
    lines = [x.strip() for x in q['stem'].split('\n') if x.strip()]
    head = [x for x in lines if not A.re.match(r'^(\d{1,2}|I{1,3}|IV|V|[a-d])[.)]\s', x)]
    if not head:
        return lines[0]
    bare = lambda x: A.re.match(r'^consider the following\s*(statements|pairs|items)?\s*:?\s*$', x, A.re.I)
    useful = [x for x in head if not bare(x) and not A.re.match(r'^(select|choose)\b', x, A.re.I)]
    return useful[0] if useful else head[0]


def poisson_binomial(ps):
    d = [1.0]
    for p in ps:
        d = [(d[k] if k < len(d) else 0) * (1 - p) + (d[k - 1] * p if k else 0) for k in range(len(d) + 1)]
    return d


def solve(q):
    qid, r = q['id'], A.QS.get(q['id'])
    kind = r['kind'] if r else 'single'
    out = {'q': qid, 'year': q['year'], 'num': q['num'], 'subject': q['subject'], 'stem': stem_head(q), 'full': q['stem'], 'options': q['options'],
           'answer': A.ANS[q['answer']], 'probs': None, 'pick': None}
    if kind in ('statements', 'pairs', 'count', 'pairs-count', 'pair-options'):
        sts = []
        for i, (text, tv) in enumerate(r.get('items') or []):
            p, fl = judge(qid, i, text)
            sts.append({'text': text, 'true': tv, 'p': round(100 * p), 'flags': fl})
        out['statements'] = sts
        out['neg'] = bool(r.get('neg'))
    if kind in ('statements', 'pairs'):
        out['format'] = 'which'
        sets = [A.option_set(o, r['n']) for o in q['options']]
        if None in sets or len(out['statements']) != r['n']:
            out['format'] = 'other'
            return out
        ps = [s['p'] / 100 for s in out['statements']]
        lik = []
        for st in sets:
            v = 1.0
            for i, p in enumerate(ps):
                v *= p if (((i + 1) in st) != r['neg']) else 1 - p
            lik.append(v)
        out['claims'] = [[((i + 1) in st) != r['neg'] for i in range(r['n'])] for st in sets]
    elif kind in ('count', 'pairs-count'):
        out['format'] = 'howmany'
        n = r['n']
        cnt = [A.count_option(o, n) for o in q['options']]
        if None in cnt:
            out['format'] = 'other'
            return out
        prior = HM[n]
        tot = sum(prior.values())
        pk = lambda k: (prior[k] + 1) / (tot + n + 1)
        if len(out['statements']) == n:
            pb = poisson_binomial([s['p'] / 100 for s in out['statements']])
            pb0 = poisson_binomial([P0] * n)
            adj = lambda k: pb[k] / pb0[k]
        else:
            adj = lambda k: 1
        lik = [pk(c) * adj(c) for c in cnt]
        out['counts'] = cnt
        out['prior'] = [prior[k] for k in range(n + 1)]
    elif kind == 'pair-options':
        out['format'] = 'pairoption'
        ps = [s['p'] / 100 for s in out['statements']]
        if len(ps) != 4:
            out['format'] = 'other'
            return out
        lik = [((1 - p) / p) if r['neg'] else (p / (1 - p)) for p in ps]
    else:
        out['format'] = 'single'
        fired = [(tid, k) for tid, picks in A.QPICK.items() for x, k in picks if x == qid]
        out['picks'] = [{'trick': tid, 'option': k, 'group': before[tid]['group']} for tid, k in fired]
        live = [(tid, k) for tid, k in fired if before[tid]['group'] in LIVE]
        if not live:
            return out
        lik = [1.0] * 4
        for tid, k in live:
            e = before[tid]['eff']
            for j in range(4):
                lik[j] *= (e / 0.25) if j == k else ((1 - e) / 0.75)
    z = sum(lik)
    out['probs'] = [round(100 * v / z, 1) for v in lik]
    out['pick'] = max(range(4), key=lambda j: out['probs'][j])
    return out


def result(s, bar):
    if s['pick'] is None or s['probs'][s['pick']] < bar:
        return 'skip'
    return 'right' if s['pick'] == s['answer'] else 'wrong'


def summ(xs, bar):
    res = [result(s, bar) for s in xs]
    r_, w_ = res.count('right'), res.count('wrong')
    return {'questions': len(xs), 'attempted': r_ + w_, 'right': r_, 'wrong': w_, 'skipped': len(xs) - r_ - w_,
            'marks': round(RIGHT * r_ - WRONG * w_, 2), 'accuracy': round(100 * r_ / (r_ + w_), 1) if r_ + w_ else None}


# ---------------------------------------------------------------- choose the bar on 2011-2025 only
past = [solve(q) for q in A.qs if q['year'] < YEAR]
bars = [25, 27.5, 30, 32.5, 35, 37.5, 40, 45, 50, 55, 60]
past_by_bar = [{'bar': b, **summ(past, b)} for b in bars]
BAR = max(past_by_bar, key=lambda x: x['marks'])['bar']
past_years = sorted({s['year'] for s in past})
past_per_year = round(summ(past, BAR)['marks'] / len(past_years), 2)

# ---------------------------------------------------------------- the 2026 paper
rows = sorted([solve(q) for q in A.qs if q['year'] == YEAR], key=lambda s: s['num'])
for s in rows:
    s['result'] = result(s, BAR)
    if s['result'] == 'skip':
        s['why_skip'] = 'none' if s['pick'] is None else 'low'

fmt = {'which': '“Which of the statements is/are correct”', 'howmany': '“How many of the above are correct”',
       'pairoption': '“Which pair is correctly matched”', 'single': 'Single answer (no statements)', 'other': 'Other formats'}
used, used_right = collections.Counter(), collections.Counter()
for s in rows:
    if s['result'] == 'skip':
        continue
    ts = {f['trick'] for st in s.get('statements', []) for f in st['flags'] if f['group'] in LIVE} | \
         {p['trick'] for p in s.get('picks', []) if p['group'] in LIVE}
    for t in ts:
        used[t] += 1
        used_right[t] += s['result'] == 'right'
att = summ(rows, BAR)['attempted']
out = {
    'year': YEAR, 'marks': {'right': RIGHT, 'wrong': round(WRONG, 3)}, 'bar': BAR, 'p0': round(100 * P0, 1),
    'total': summ(rows, BAR),
    'blind': round(att * (RIGHT * 0.25 - WRONG * 0.75), 2),
    'all_in': summ(rows, 0),
    'past': {'from': past_years[0], 'to': past_years[-1], 'per_year': past_per_year, 'by_bar': past_by_bar, **summ(past, BAR)},
    'by_format': [{'format': f, 'label': fmt[f], **summ([s for s in rows if s['format'] == f], BAR)} for f in fmt if any(s['format'] == f for s in rows)],
    'by_subject': sorted([{'subject': sb, **summ([s for s in rows if s['subject'] == sb], BAR)} for sb in {s['subject'] for s in rows}],
                         key=lambda x: -x['questions']),
    'tricks': {k: {'title': v['title'], 'how': v['how'], 'group': v['group'], 'rate': round(100 * v['rate']), 'base': round(100 * v['base']),
                   'n': v['n'], 'kind': v['kind'], 'used': used[k], 'right': used_right[k]} for k, v in before.items()},
    'questions': rows,
    # questions in the paper with no official answer (UPSC dropped them): nothing to check a pick against
    'dropped': [{'num': q['num'], 'stem': stem_head(q), 'subject': q.get('subject')} for q in A.load() if q['year'] == YEAR and not q.get('answer')],
}
_open('public/data/pyq/tricks-2026.json', 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, separators=(',', ':')))

print('P0', round(P0, 3), 'bar', BAR, 'past per year', past_per_year)
for x in past_by_bar:
    print('  past', x['bar'], x['attempted'], x['accuracy'], x['marks'])
print('2026', out['total'], '\nall-in', out['all_in'], 'blind', out['blind'])
for f in out['by_format']:
    print(' ', f)
for k, v in sorted(out['tricks'].items(), key=lambda x: -x[1]['used']):
    if v['used']:
        print('   ', k, v['group'], v['used'], v['right'])
