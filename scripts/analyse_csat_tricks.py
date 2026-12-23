"""CSAT reading-comprehension tricks, each tested against the official (and latest provisional) answer keys, 2011-2026.
Two question forms are tested separately:
  * sentence questions: pick one of four sentences (a random pick is right 25% of the time);
  * statement questions: judge numbered statements, answered with a code (I only, both, neither...); the key tells us
    which statements were valid, so each statement counts once.
Writes public/data/pyq/csat-tricks.json for the CSAT guide page (/prelims/csat#reading-tricks).
Run: python scripts/analyse_csat_tricks.py
"""
import json
import math
import re

BANK = json.load(open('public/data/pyq/csat.json', encoding='utf-8'))
PS = BANK['passages']
QS = [q for q in BANK['questions'] if q['subject'] == 'Comprehension' and q['answer_src'] in ('official', 'provisional')
      and q.get('passage') in PS]
L = 'abcd'
YEARS = sorted({q['year'] for q in QS})
RECENT = 2021

# ------------------------------------------------------------------ question forms
CODE_WORDS = set('and only both neither nor none all of the above these them'.split())


def is_code(option):
    rest = re.sub(r'[\d,.()]+|\b[ivx]+\b', ' ', option.lower())
    return all(w in CODE_WORDS for w in rest.split())


CODE = [q for q in QS if all(is_code(o) for o in q['options'])]
SENT = [q for q in QS if q not in CODE]


def statements(q):
    return [(k.strip(), t.strip()) for k, t in re.findall(r'(?m)^\s*\(?([1-5]|I{1,3}|IV)\)?[.)]\s+(.+)$', q['stem'])]


def valid_set(option, keys):
    o = option.lower()
    if o.startswith(('neither', 'none')):
        return set()
    if o.startswith(('both', 'all')):
        return set(keys)
    return {t.upper() if not t.isdigit() else t for t in re.findall(r'\b(iv|i{1,3}|[1-5])\b', o)}


STMTS = []  # (question, statement text, valid?)
for q in CODE:
    ss = statements(q)
    keys = [k for k, _ in ss]
    valid = valid_set(q['options'][L.index(q['answer'])], keys)
    assert len(ss) >= 2 and valid <= set(keys), q['id']
    STMTS += [(q, text, k in valid) for k, text in ss]

# ------------------------------------------------------------------ markers
WORDS = {
    'extreme': r"\b(only|always|never|all|every|must|cannot|can not|completely|entirely|solely|sole|none|no one|nothing|invariably|any|whatsoever|absolutely|totally|wholly|exclusively|necessarily|essential|impossible|certainly)\b",
    'hedge': r"\b(may|might|can|could|some|often|likely|possible|possibly|tends?|generally|partly|usually|sometimes|perhaps|probably|to some extent)\b",
    'negation': r"\b(not|no|never|neither|nor|without)\b|n't",
    'should': r"\b(should|must|need to|needs to|ought|have to|has to|is necessary|is essential|is required|is imperative)\b",
    'cause': r"\b(leads? to|results? in|because|due to|causes?|caused|therefore|hence|thus|consequently|so that)\b",
}
has = lambda key, text: bool(re.search(WORDS[key], text, re.I))  # noqa: E731
STOP = set("""a an the of to in and or for on with by is are was were be been being it its this that these those as at from which who whom
whose what when where why how not no can could may might will would shall should must do does did has have had their there they them he
she his her we our you your i also than then so such only into about over more most less many much some any all each other per very just
both either neither nor if but because while""".split())
content = lambda s: {w[:6] for w in re.findall(r'[a-z]+', s.lower()) if w not in STOP and len(w) > 2}  # noqa: E731
overlap = lambda q, o: len(content(o) & content(PS[q['passage']])) / max(len(content(o)), 1)  # noqa: E731


def z(k, n, p):
    return round((k - n * p) / math.sqrt(n * p * (1 - p)), 1) if n else 0


def verdict(zs, recent_ok, n, faded=False):
    """works: clear, and still holds since 2021; tiebreak: clear but weaker or fading; hint: leans the right way but
    could be chance; too-few: too little to judge; fails: no better than not using it"""
    if zs >= 2.5 and recent_ok:
        return 'works'
    if zs >= 1.8 and not faded:
        return 'tiebreak'
    if zs >= 1.8:
        return 'hint'  # held in older papers but no longer since 2021
    if zs >= 1.0:
        return 'hint'
    if n < 50:
        return 'too-few'
    return 'fails'


OFFICIAL = lambda q: q['answer_src'] == 'official'  # noqa: E731  examples come from final keys only


def option_trick(key=None, pick=None, want_right=False, example_holds=True):
    """sentence questions: how often a flagged option (or the one option a rule picks) is the answer"""
    def flagged(q):
        if key:
            return [i for i, o in enumerate(q['options']) if has(key, o)]
        s = [pick(q, o) for o in q['options']]
        return [s.index(max(s))] if s.count(max(s)) == 1 else []

    def tally(qs):
        n = k = 0
        for q in qs:
            f = flagged(q)
            n += len(f)
            k += sum(i == L.index(q['answer']) for i in f)
        return n, k
    n, k = tally(SENT)
    rn, rk = tally([q for q in SENT if q['year'] >= RECENT])
    want = want_right if example_holds else not want_right
    ex = next((q for q in sorted(SENT, key=lambda q: (-q['year'], len(PS[q['passage']])))
               if OFFICIAL(q) and flagged(q) and any((i == L.index(q['answer'])) == want for i in flagged(q))), None)
    exi = next(i for i in flagged(ex) if (i == L.index(ex['answer'])) == want) if ex else None
    return n, k, rn, rk, ex, exi


def stmt_trick(key):
    xs = [x for x in STMTS if has(key, x[1])]
    rs = [x for x in xs if x[0]['year'] >= RECENT]
    return len(xs), sum(x[2] for x in xs), len(rs), sum(x[2] for x in rs), xs


def qlink(q):
    return {'id': q['id'], 'year': q['year'], 'num': q['num']}


if __name__ == '__main__':
    base_valid = sum(x[2] for x in STMTS) / len(STMTS)
    recent_s = [x for x in STMTS if x[0]['year'] >= RECENT]
    base_recent = sum(x[2] for x in recent_s) / len(recent_s)
    tricks = []

    # statement tricks: rate = share that went the predicted way, base = share that would by default
    for tid, key, predicts, claim in [
        ('extreme-statements', 'extreme', False, 'A statement with “only”, “always”, “never”, “all”, “must” or “cannot” is usually not valid.'),
        ('hedge-statements', 'hedge', True, 'A statement with “may”, “can”, “some”, “often” or “likely” is usually valid.'),
        ('negation-statements', 'negation', False, 'A statement with “not”, “no” or “never” is usually not valid.'),
        ('should-statements', 'should', False, 'A statement that says what “should” or “must” be done is usually not valid.'),
    ]:
        n, k, rn, rk, xs = stmt_trick(key)
        hit = k if predicts else n - k
        rhit = rk if predicts else rn - rk
        base = base_valid if predicts else 1 - base_valid
        rbase = base_recent if predicts else 1 - base_recent
        zs = z(hit, n, base)
        v = verdict(zs, rn >= 8 and rhit / rn - rbase >= 0.06, n, bool(rn and rhit / rn - rbase < 0.03))
        # a trick that works is shown where it worked; one that doesn't, where it would have misled you
        want = predicts if v in ('works', 'tiebreak', 'hint') else not predicts
        ex = next((x for x in sorted(xs, key=lambda x: (-x[0]['year'], len(PS[x[0]['passage']]))) if x[2] == want and OFFICIAL(x[0]) and x[1][:1].isupper() and len(x[1]) < 200), None)
        tricks.append({
            'id': tid, 'form': 'statements', 'claim': claim, 'predicts': 'valid' if predicts else 'not valid',
            'n': n, 'held': hit, 'rate': round(100 * hit / n, 1), 'base': round(100 * base, 1), 'z': zs,
            'recent': {'n': rn, 'held': rhit, 'rate': round(100 * rhit / rn, 1) if rn else None, 'base': round(100 * rbase, 1)},
            'verdict': v, 'faded': bool(rn and rhit / rn - rbase < 0.03),
            'example': ex and {**qlink(ex[0]), 'text': ex[1], 'valid': ex[2]},
        })

    # sentence-option tricks: rate = share of flagged options that went the predicted way
    for tid, key, pick, right, claim in [
        ('extreme-options', 'extreme', None, False, 'An option with “only”, “always”, “never”, “all”, “must” or “cannot” is usually wrong.'),
        ('negation-options', 'negation', None, False, 'An option with “not”, “no” or “never” is usually wrong.'),
        ('hedge-options', 'hedge', None, True, 'An option with “may”, “can”, “some”, “often” or “likely” is more often right.'),
        ('should-options', 'should', None, False, 'An option that says what “should” or “must” be done is usually wrong.'),
        ('cause-options', 'cause', None, False, 'An option claiming a cause (“leads to”, “because”, “results in”) is usually wrong.'),
        ('longest-option', None, lambda q, o: len(o), True, 'The longest option is usually right.'),
        ('copies-passage', None, lambda q, o: overlap(q, o), True, 'The option that uses the most words from the passage is right.'),
        ('new-words', None, lambda q, o: -overlap(q, o), False, 'The option with the most words not in the passage is wrong.'),
    ]:
        n, k, rn, rk, _, _ = option_trick(key, pick, right)
        hit = k if right else n - k
        rhit = rk if right else rn - rk
        base = 0.25 if right else 0.75
        zs = z(hit, n, base)
        v = verdict(zs, rn >= 8 and rhit / rn - base >= 0.04, n, bool(rn and rhit / rn - base < 0.03))
        *_, ex, exi = option_trick(key, pick, right, v in ('works', 'tiebreak', 'hint'))
        tricks.append({
            'id': tid, 'form': 'options', 'claim': claim, 'predicts': 'right' if right else 'wrong',
            'n': n, 'held': hit, 'rate': round(100 * hit / n, 1), 'base': round(100 * base, 1), 'z': zs,
            'recent': {'n': rn, 'held': rhit, 'rate': round(100 * rhit / rn, 1) if rn else None, 'base': round(100 * base, 1)},
            'verdict': v, 'faded': bool(rn and rhit / rn - base < 0.03),
            'example': ex and {**qlink(ex), 'text': ex['options'][exi], 'letter': L[exi], 'answer': ex['answer']},
        })

    # two-statement code questions: which code was the answer
    two = [q for q in CODE if len(statements(q)) == 2]

    def code_of(q):
        o = q['options'][L.index(q['answer'])].lower()
        return 'neither' if o.startswith(('neither', 'none')) else 'both' if o.startswith(('both', 'all')) else 'one'
    codes = {c: sum(code_of(q) == c for q in two) for c in ('neither', 'one', 'both')}
    rtwo = [q for q in two if q['year'] >= RECENT]
    by_kind = {}
    for q in two:
        by_kind.setdefault(q['topic'], {'neither': 0, 'one': 0, 'both': 0})[code_of(q)] += 1
    nz = z(codes['neither'], len(two), 0.25)
    tricks.append({
        'id': 'neither', 'form': 'two', 'claim': 'In a two-statement question, “Neither” is the answer more often than any other code.',
        'predicts': 'right', 'n': len(two), 'held': codes['neither'], 'rate': round(100 * codes['neither'] / len(two), 1), 'base': 25.0, 'z': nz,
        'recent': {'n': len(rtwo), 'held': sum(code_of(q) == 'neither' for q in rtwo),
                   'rate': round(100 * sum(code_of(q) == 'neither' for q in rtwo) / len(rtwo), 1), 'base': 25.0},
        'verdict': verdict(nz, sum(code_of(q) == 'neither' for q in rtwo) / len(rtwo) >= 0.31, len(two)), 'faded': False,
        'example': (lambda q: q and {**qlink(q), 'text': q['options'][L.index(q['answer'])]})(
            next((q for q in sorted(two, key=lambda q: -q['year']) if OFFICIAL(q) and code_of(q) == 'neither'), None)),
        'codes': codes, 'by_kind': {k: v for k, v in by_kind.items() if sum(v.values()) >= 8},
    })

    # combined: cut every option with an extreme word or a negation, pick from the rest
    cut = cut_answer = 0
    expected = 0.0
    for q in SENT:
        a = L.index(q['answer'])
        flag = [has('extreme', o) or has('negation', o) for o in q['options']]
        if all(flag):
            flag = [False] * 4
        cut += sum(flag)
        cut_answer += flag[a]
        expected += 0 if flag[a] else 1 / (4 - sum(flag))

    kinds = {}
    for q, _, v in STMTS:
        k = kinds.setdefault(q['topic'], [0, 0])
        k[0] += 1
        k[1] += v
    out = {
        'meta': {'years': [YEARS[0], YEARS[-1]], 'recent_from': RECENT, 'questions': len(QS), 'sentence_questions': len(SENT),
                 'code_questions': len(CODE), 'statements': len(STMTS), 'valid_rate': round(100 * base_valid, 1),
                 'skipped_editorial': sum(1 for q in BANK['questions'] if q['subject'] == 'Comprehension' and q['answer_src'] == 'editorial')},
        'tricks': tricks,
        'combined': {'questions': len(SENT), 'cut': cut, 'cut_answer': cut_answer, 'random_after': round(100 * expected / len(SENT), 1)},
        'statement_kinds': {k: {'n': v[0], 'valid': round(100 * v[1] / v[0], 1)} for k, v in kinds.items() if v[0] >= 30},
    }
    json.dump(out, open('public/data/pyq/csat-tricks.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(out['meta'])
    for t in tricks:
        print(f"{t['verdict']:8} {t['id']:20} {t['held']:>3}/{t['n']:<3} {t['rate']:5}% vs {t['base']}%  z {t['z']:4}  since {RECENT}: {t['recent']['rate']}% vs {t['recent']['base']}%")
    print(out['combined'], out['statement_kinds'])
