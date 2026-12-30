"""Test Prelims elimination tricks against every CSE Prelims GS question 2011-2026 (official answer keys).

For each trick: on how many statements / questions it applies, how often it held, how often it failed, and how
it compares with chance. For statement questions it also checks what happens if you eliminate options using
only the trick: did it lead to the answer, narrow the choice, or knock out the right answer?
Writes public/data/pyq/tricks.json.  Run: python scripts/analyse_tricks.py
"""
import collections
import json
import os
import math
import re
import sys

sys.path.insert(0, 'scripts')
from pyq_statements import load, classify, option_set, count_option, items, ANS  # noqa: E402

qs = [q for q in load() if q.get('answer_src') in ('official', 'provisional') and q.get('answer') in ANS]
byid = {q['id']: q for q in qs}

# a trick must still beat "without the trick" in the recent papers: from 2019 on (10+ cases) and in the latest block (15+ cases)
def faded(t):
    by, base = t.get('by_year') or [], t.get('base')
    if len(by) < 4 or base is None:
        return False
    n, held = sum(b['n'] for b in by[2:]), sum(b['held'] for b in by[2:])
    return (n >= 10 and 100 * held / n <= base) or (by[3]['n'] >= 15 and by[3]['rate'] <= base)


# ----------------------------------------------------------------------------------- statements
S = []          # every statement / pair whose truth the key gives
QS = {}         # question id -> classify() result
for q in qs:
    r = classify(q)
    if not r:
        continue
    QS[q['id']] = r
    for i, (t, v) in enumerate(r.get('items', [])):
        S.append({'q': q['id'], 'year': q['year'], 'subject': q['subject'], 'kind': r['kind'], 'i': i, 'n': len(r['items']),
                  'text': t, 'true': v})
BASE_TRUE = sum(s['true'] for s in S) / len(S)


def rx(p):
    return re.compile(p, re.I)


def pct(a, b):
    return round(100 * a / b, 1) if b else None


def z_score(k, n, p):
    return (k - n * p) / math.sqrt(n * p * (1 - p)) if n and 0 < p < 1 else 0


def verdict(rate, base, n):
    """rate: how often the trick's prediction was right; base: how often it would be right by chance.
    strong  - right at least 65% of the time and well above chance: use it
    useful  - right at least 55% of the time and above chance: use it when stuck between two options
    signal  - above chance but still wrong about half the time: a warning sign, not a rule
    weak    - no real difference from chance
    fails   - worse than chance
    too-few - fewer than 8 cases"""
    if n < 8:
        return 'too-few'
    lift = rate - base
    z = z_score(rate * n, n, base)
    if rate >= 0.65 and lift >= 0.15 and z >= 2.5:
        return 'strong'
    if rate >= 0.55 and lift >= 0.06 and z >= 1.8:
        return 'useful'
    if lift >= 0.06 and z >= 1.8:
        return 'signal'
    if lift >= 0.06 and n < 30:
        return 'too-few'  # looks better than chance, but too few cases to be sure
    if lift > -0.04:
        return 'weak'
    return 'fails'


SUBJ_GROUPS = {
    'History': {'Ancient History', 'Medieval History', 'Modern History', 'Art & Culture'},
}


def subject_ok(s, subjects):
    if not subjects:
        return True
    want = set()
    for x in subjects:
        want |= SUBJ_GROUPS.get(x, {x})
    return s['subject'] in want


# ---------------------------------------------------------------- elimination using one trick
def eliminate(qid, predicted):
    """predicted: {item index: True/False} for the statements the trick flags. Returns 'decisive' (only the answer
    is left), 'narrowed' (answer left, at least one option gone), 'misled' (the answer is knocked out), or None."""
    r = QS[qid]
    q = byid[qid]
    if r['kind'] not in ('statements', 'pairs') or not predicted:
        return None
    n = r['n']
    sets = [option_set(o, n) for o in q['options']]
    ans = ANS[q['answer']]
    keep = []
    for k, st in enumerate(sets):
        truth = {i + 1: ((i + 1) in st) != r['neg'] for i in range(n)}
        if all(truth[i + 1] == v for i, v in predicted.items()):
            keep.append(k)
    if ans not in keep:
        return 'misled'
    if keep == [ans]:
        return 'decisive'
    if len(keep) < 4:
        return 'narrowed'
    return None


PRACTICE_N = 24  # questions to practise per trick
REGEX = {}  # trick id -> pattern, used to highlight the clue words in walkthroughs
# judgment questions (ethics case studies, statements about other statements): their statements are choices, not facts,
# so wording tricks about how facts are written don't apply. They still count in the 62% base and the option-count tricks.
NOT_FACTS = {'2026-A-052', '2026-A-053', '2026-A-035', '2012-A-006', '2025-A-061'}   # 2025 Q61: deficits worked out from given figures   # 2012 Q6: every item is a real DPSP; true means 'Gandhian'
SKIP_SUBJ = {}  # trick id -> subjects the trick is not used on
STRICK = {}  # trick id -> (pattern, exclude, subjects, predicts) for tricks that flag statements by their wording


def statement_trick(tid, title, claim, pattern, predicts, subjects=None, exclude=None, note='', skip_subjects=()):
    p = rx(pattern)
    REGEX[tid] = p
    ex = rx(exclude) if exclude else None
    STRICK[tid] = (p, ex, subjects, predicts)
    SKIP_SUBJ[tid] = set(skip_subjects)
    hits = [s for s in S if s['q'] not in NOT_FACTS and s['subject'] not in SKIP_SUBJ[tid] and subject_ok(s, subjects) and p.search(s['text']) and not (ex and ex.search(s['text']))]
    pool = [s for s in S if subject_ok(s, subjects) and s['subject'] not in SKIP_SUBJ[tid]]
    out = custom(tid, title, claim, hits, predicts, base_pool=pool, note=note)
    out['subjects'] = subjects or []
    return out


def pick(lst, k):
    # newest first, one per question
    seen, out = set(), []
    for s in sorted(lst, key=lambda s: (-s['year'], s['q'])):
        if s['q'] in seen:
            continue
        seen.add(s['q'])
        out.append(s)
        if len(out) == k:
            break
    return out


def ex_item(s):
    return {'q': s['q'], 'year': s['year'], 'text': s['text'], 'true': s['true'], 'i': s['i']}


PRED = collections.defaultdict(dict)  # trick id -> {(question id, statement index): predicted truth}


PERIODS = [(2011, 2014), (2015, 2018), (2019, 2022), (2023, 2026)]


def by_period(items):
    """items: (year, worked). How the trick did in each four-year block."""
    out = []
    for a, b in PERIODS:
        got = [ok for y, ok in items if a <= y <= b]
        out.append({'from': a, 'to': b, 'n': len(got), 'held': sum(got), 'rate': pct(sum(got), len(got)) if got else None})
    return out


def custom(tid, title, claim, hits, predicts, base_pool=None, note='', extra=None, practice_pred=True):
    for s in hits:
        PRED[tid][(s['q'], s['i'])] = predicts
    held = [s for s in hits if s['true'] == predicts]
    pool = base_pool or S
    base = (sum(s['true'] for s in pool) / len(pool)) if predicts else (sum(not s['true'] for s in pool) / len(pool))
    rate = len(held) / len(hits) if hits else 0
    by_subject = collections.defaultdict(lambda: [0, 0])
    for s in hits:
        by_subject[s['subject']][0] += 1
        by_subject[s['subject']][1] += s['true'] == predicts
    perq = collections.defaultdict(dict)
    for s in hits:
        perq[s['q']][s['i']] = predicts
    elim, practice = collections.Counter(), []
    elim_q = collections.defaultdict(list)
    for qid, pred in sorted(perq.items(), key=lambda x: (-byid[x[0]]['year'], byid[x[0]]['num'])):
        e = eliminate(qid, pred)
        if e:
            elim[e] += 1
            if len(elim_q[e]) < 4:
                elim_q[e].append({'q': qid, 'year': byid[qid]['year']})
            if e in ('decisive', 'narrowed'):
                practice.append((0 if e == 'decisive' else 1, -byid[qid]['year'], qid))
    practice.sort()
    # practice: the questions where the trick alone gets you to the answer or narrows it, with the statements it flags
    practice = [{'q': x[2], 'flags': sorted(perq[x[2]]), **({'neg': True} if QS[x[2]]['neg'] else {})} for x in practice[:PRACTICE_N]]
    out = {'id': tid, 'title': title, 'claim': claim, 'note': note, 'unit': 'statements',
           'predicts': 'correct' if predicts else 'wrong', 'subjects': [],
           'n': len(hits), 'held': len(held), 'failed': len(hits) - len(held), 'rate': pct(len(held), len(hits)),
           'base': pct(base, 1), 'verdict': verdict(rate, base, len(hits)),
           'by_subject': sorted([[k, v[0], pct(v[1], v[0])] for k, v in by_subject.items() if v[0] >= 4], key=lambda x: -x[1]),
           'by_year': by_period([(s['year'], s['true'] == predicts) for s in hits]),
           'elim': {'questions': len(perq), 'decisive': elim['decisive'], 'narrowed': elim['narrowed'], 'misled': elim['misled'], 'qs': dict(elim_q)},
           'examples_held': [ex_item(s) for s in pick(held, 5)],
           'examples_failed': [ex_item(s) for s in pick([s for s in hits if s['true'] != predicts], 5)],
           'practice': practice}
    if extra:
        out.update(extra)
    return out


# ------------------------------------------------------------------------------------- tricks
EXTREME = r'\b(only|all|always|never|none|every|entirely|completely|solely|exclusively|sole|invariably|must|whatsoever)\b'
# for the extremes trick: "every year" is a frequency, "only some" a hedge, "one and all" / "shelter for all" set phrases
EXTREME_T = (r'\b(only(?! (some|a few|after|when|if)\b)|(?<!one and )(?<!shelter for )(?<!next to )all(?! (legitimate|sentient|it contained|two|three|four|five|six)\b)|always|never|none'
             r'|every(?! (year|month|week|day|season|few)\b)|entirely|completely|solely|exclusively|sole|invariably|must|whatsoever'
             r'|permanently|forever|under any circumstances|at all times|without exception)\b')
HEDGE = r'\b((?-i:may)|can|could|might|generally|usually|often|some|tends? to|likely|(?:is|are|it is|it was) possible|in some)\b'
NEGATION = r"\b(not|cannot|can't|doesn't|does not|do not|is not|are not|was not|were not|shall not|no longer|never)\b"
# without "cannot" and "never": those have their own tricks (cannot, extremes)
NEGATION_PLAIN = r"\b(not|doesn't|does not|do not|is not|are not|was not|were not|shall not|no longer)\b(?! only)"
NUM_REF = r'(?<!Article )(?<!Articles )(?<!Section )(?<!Schedule )(?<!Part )(?<!Amendment )(?<!No\. )(?<!Rule )(?<!clause )\b\d[\d,.]*\s*(%|per ?cent|percent|crore|lakh|million|billion|km|kilomet|years?|days?|months?|members?|seats?|states?|countries|times|°|degrees?|metres?|meters?|tonnes?|hectares?)?'
_NAME_BEFORE = ''.join(f'(?<!{w})' for w in ('Act, ', 'Act ', 'Act of ', 'Rules, ', 'Rules ', 'Declaration, ', 'Report, ', 'Commission, ',
                                              'Instruction, ', 'NH ', 'Web ', 'Majorana ', 'Voyager ', '-', '·', '× ', '×'))
NUM_DATA = (r'(?<!Article )(?<!Articles )(?<!Section )(?<!Schedule )(?<!Part )(?<!Amendment )(?<!No\. )(?<!Rule )(?<!clause )' + _NAME_BEFORE +
            r'\b(?!24 ?× ?7)\d[\d,.]*(?![A-Za-z\d])(?!-Point)\s*(%|per ?cent|percent|crore|lakh|million|billion|km|kilomet|years?|days?|months?|members?|seats?|states?|countries|times|°|degrees?|metres?|meters?|tonnes?|hectares?)?')
MONTHS = r'(?:January|February|March|April|May|June|July|August|September|October|November|December)'
DAY = r'\b\d{1,2}(?:st|nd|rd|th) ' + MONTHS + r'\b'
APPROX_NUM = r'\b(about|approximately|approx\.?|around|nearly|almost|roughly|close to|over|more than|less than|up ?to)\b[^.]{0,25}\d'
HEDGED_NUM = r'\b(about|approximately|approx\.?|around|nearly|almost|up ?to|over|more than|less than|at least|at most|roughly|largely|close to|above|below|exceeds?|within)\b[^.]{0,25}\d'

tricks = []
tricks.append(statement_trick('extremes', 'Extreme words make a statement wrong',
    'Statements with only, all, always, never, none, every, entirely, solely, must are usually wrong.',
    EXTREME_T, False, exclude=r'\bcontradicts statement\b|\bnot only\b|\ball over\b|\bnext only to\b|\bAll India\b|\bequity option contracts\b|\bof all men and women\b'))
tricks.append(statement_trick('soft-tone', 'Soft, general wording makes a statement correct',
    'Statements with may, can, could, generally, usually, often or some are usually correct.',
    HEDGE, True, exclude=r'\b(only|alone|any)\b|\ball types\b|\b(and|but) not\b|\beven (though|if) \w+ may\b|\bas the \w+ may\b|\bif some\b|\b(no|none of the) (\w+ ){0,4}(can|may|could)\b|\bcan be defined\b|\bas the case may be\b|\btakes? some time\b|\bat some point of time\b'))
# "largely", "mainly", "mostly": vague amounts that can't easily be proved wrong, or a claim about which thing is the main one?
_soft = tricks[-1]
_lg = [x for x in S if re.search(r'\blargely\b', x['text'], re.I)]
_mn = [x for x in S if re.search(r'\b(mainly|mostly|primarily|predominantly|chiefly)\b', x['text'], re.I)]
_soft['extra_line'] = (
    f'“Largely”, “mainly”, “mostly”: the idea is that nobody can pin down how much is “large”, so such a statement is hard to prove wrong. '
    f'That held for “largely”: {sum(x["true"] for x in _lg)} of {len(_lg)} statements were true, too few to be sure. But “mainly”, “mostly”, “primarily” '
    f'and “predominantly” were true only {sum(x["true"] for x in _mn)} of {len(_mn)} times ({pct(sum(x["true"] for x in _mn), len(_mn))}%), less than the '
    f'{round(100 * BASE_TRUE)}% of all statements. These words still say which thing is the main one, so they are not counted in this trick, and UPSC swaps exactly that: “asteroids are found mostly '
    f'between Mars and Jupiter, while comets are found mostly between Venus and Mercury” (2011) is wrong.')


# ---- 2: many facts in one sentence
def facts(t):
    caps = len(re.findall(r'(?<!^)(?<![.:] )\b[A-Z][a-zA-Z]+', t))
    nums = len(re.findall(r'\d+', t))
    return caps + nums + t.count(',')


fc = sorted(facts(s['text']) for s in S)
DENSE = fc[int(len(fc) * 0.8)]
dense = [s for s in S if facts(s['text']) >= DENSE and len(s['text'].split()) >= 15 and s['kind'] != 'pairs']
dense_ex = sorted(dense, key=lambda s: (-facts(s['text']), -s['year']))  # examples: the most packed statements
light = [s for s in S if facts(s['text']) <= fc[int(len(fc) * 0.3)] and s['kind'] != 'pairs']


light_true = pct(sum(s['true'] for s in light), len(light))
tricks.append(custom('many-facts', 'Too many facts packed into one sentence',
    'A statement that crams in many names, numbers and details is easy for the examiner to falsify by changing one of them.',
    dense, False, note=f'"Many facts" here means the top fifth of statements by count of names, numbers and commas (at least {DENSE}). '
    f'For comparison, the shortest, plainest statements are correct {light_true}% of the time.',
    extra={'compare': {'label': 'Plain, short statements correct', 'rate': light_true, 'n': len(light)}}))

tricks.append(statement_trick('geo-directions', 'Geography: directions and swapped concepts',
    'In geography, the examiner swaps directions (east to west, clockwise) or swaps two concepts and their descriptions.',
    r'\b(east|west|north|south|eastward|westward|northward|southward|clockwise|anti-?clockwise|counter-?clockwise|windward|leeward|equatorward|poleward)\w*\b',
    False, subjects=['Geography', 'Environment'],
    exclude=r'\b(South|North) (Sudan|Africa|Korea|America|Asia|Pole|Island)|\b(South|North)[- ]?east(ern)? (India|Asia)|\bNortheast\b|\bWest Bengal|(?<!part of )\b(Western|Eastern) Ghats|\bWest(ern)? (Asia|Africa|Europe)|\bEast(ern)? (Asia|Africa|Europe)|\bSouth[- ]?west monsoon|\bNorth[- ]?east monsoon|\bSouth China Sea|\bEast China Sea|\b(South|North) India\b|\bNorth Sea\b|\b(western|eastern|west|east) coast\b|landmasses of the Southern Hemisphere|over the landmasses in the Northern Hemisphere|North Atlantic Drift|North-Western region|south-western Indian Ocean'))
tricks.append(statement_trick('ministries', 'Ministries and organisations are often swapped',
    'Statements naming which ministry, department or body runs a scheme or organisation are often wrong.',
    r'\b(ministry|department of|under the aegis|launched by|set up by|established by|nodal (agency|ministry)|administered by|regulated by|implemented by|comes under|functions under|under the control|is an initiative of|chaired by|headed by)\b',
    False, exclude=r'\blaunched by (the )?(PSLV|GSLV|ISRO)|\bHead of the State|\bmarket-driven\b|\bfederal legislature\b|\bthe first [^,.]{0,30}set up by\b|\bestablished by an Act\b|\bby an executive order\b|^\W*(The )?(Union )?(Ministry|Department) of (?-i:[A-Z][\w,&-]*( ([A-Z][\w,&-]*|and|of|for|the))*)\W*$'))
tricks.append(statement_trick('exact-data', 'Exact numbers are wrong',
    'Statements quoting an exact year, date or count lean slightly wrong.',
    NUM_DATA + '|' + DAY, False, exclude=r'\b\d{1,3} ?[-–] ?\d{3,4} physical|\d{4} ?[–-] ?\d{2} prices|\bVoyager\b|(?-i:\bIS \d)|' + HEDGED_NUM + r'|\b(Article|Articles|Schedule|Section|Amendment|Part)\s+\d|%|per ?cent|\d+(st|nd|rd|th)\b(?! ' + MONTHS + r')|\bCorps\b|\bG\d+|\bG-\d+'))
tricks.append(statement_trick('range-data', 'Numbers given as a range (about, up to) are correct',
    'If the figure is hedged (about, approximately, up to, more than), the statement is usually correct.',
    APPROX_NUM, True, exclude=r'\bnot (more|less) than\b|\bnot exceeding\b|\bincome of less than\b|°C isotherm'))

# ---- 6: contradictory statements
STOP = set('the a an of in on to and or is are was were be by for with as at from that this which its it their his her has have had not no can cannot does do'.split())


def words(t):
    return {w for w in re.findall(r'[a-z]+', t.lower()) if w not in STOP and len(w) > 2}


ANTONYMS = [('purchase', 'sale'), ('buy', 'sell'), ('high', 'low'), ('higher', 'lower'), ('increase', 'decrease'), ('increases', 'decreases'),
            ('rise', 'fall'), ('more', 'less'), ('hot', 'cold'), ('east', 'west'), ('north', 'south'), ('eastward', 'westward'),
            ('import', 'export'), ('imports', 'exports'), ('surplus', 'deficit'), ('inflow', 'outflow'), ('expansion', 'contraction'),
            ('maximum', 'minimum'), ('positive', 'negative'), ('direct', 'indirect'), ('upper', 'lower'), ('appreciation', 'depreciation'),
            ('clockwise', 'anticlockwise'), ('before', 'after'), ('earlier', 'later'), ('inside', 'outside'), ('public', 'private')]


def mirror(a, b):
    """True if b says the opposite of a: same words with one flipped (antonym or not), or the same words in another order."""
    wa, wb = words(a), words(b)
    if not wa or not wb:
        return False
    jac = len(wa & wb) / len(wa | wb)
    if jac >= 0.9 and a.lower() != b.lower():
        return True  # same words, order reversed
    if jac < 0.45:
        return False
    da, db = wa - wb, wb - wa
    if any((x in da and y in db) or (y in da and x in db) for x, y in ANTONYMS):
        return True
    return bool(re.search(NEGATION, a, re.I)) != bool(re.search(NEGATION, b, re.I)) and len(da | db) <= 3


contra = []
for qid, r in QS.items():
    its = r.get('items') or []
    for i in range(len(its)):
        for j in range(i + 1, len(its)):
            a, b = its[i], its[j]
            if min(len(a[0].split()), len(b[0].split())) >= 5 and mirror(a[0], b[0]):   # whole statements, not list items like 'Hot mix asphalt'
                contra.append({'q': qid, 'year': byid[qid]['year'], 'a': a[0], 'b': b[0], 'both_true': a[1] and b[1],
                               'one_true': a[1] != b[1]})
c_held = [c for c in contra if not c['both_true']]
tricks.append({'id': 'contradictory', 'title': 'Contradictory statements cannot both be correct', 'unit': 'pairs of statements',
    'claim': 'If two statements in a question say opposite things, at most one of them is correct.',
    'note': 'Found automatically: two statements in the same question that use the same words with one flipped (purchase / sale, high / low, east / west, not), or the same words in reverse order.',
    'predicts': 'not both correct', 'n': len(contra), 'held': len(c_held), 'failed': len(contra) - len(c_held),
    'rate': pct(len(c_held), len(contra)), 'base': None, 'verdict': ('strong' if len(c_held) / len(contra) > 0.85 else 'useful' if len(c_held) / len(contra) > 0.6 else 'weak') if len(contra) >= 8 else 'too-few',
    'extra_line': f"Exactly one of the two was correct in {sum(c['one_true'] for c in contra)} of {len(contra)} pairs.",
    'pairs': [{'q': c['q'], 'year': c['year'], 'a': c['a'], 'b': c['b'], 'both_true': c['both_true']} for c in sorted(contra, key=lambda c: -c['year'])[:6]],
    'practice': [{'q': x} for x in sorted({c['q'] for c in c_held}, key=lambda x: -byid[x]['year'])[:PRACTICE_N]], 'by_subject': []})

# ---- 7: how many pairs are correct
pc = collections.defaultdict(collections.Counter)
for qid, r in QS.items():
    if r['kind'] in ('pairs', 'pairs-count'):
        pc[r['n']][r['correct']] += 1
CLAIM7 = {3: 2, 4: 2, 5: 3, 7: 5}
rows7, held7, n7 = [], 0, 0
for n in sorted(pc):
    tot = sum(pc[n].values())
    want = CLAIM7.get(n)
    hit = pc[n][want] if want is not None else None
    if want is not None:
        held7 += hit
        n7 += tot
    rows7.append({'pairs': n, 'questions': tot, 'claim': want, 'claim_hit': hit,
                  'dist': [[k, pc[n][k]] for k in range(0, n + 1)],
                  'mode': pc[n].most_common(1)[0][0]})
pair_practice = sorted([qid for qid, r in QS.items() if r['kind'] in ('pairs', 'pairs-count') and CLAIM7.get(r['n']) == r['correct']],
                       key=lambda x: -byid[x]['year'])[:PRACTICE_N]
def _pair_chance(qid):
    # chance that a random option has the count the rule expects
    r, want = QS[qid], CLAIM7[QS[qid]['n']]
    opts = byid[qid]['options']
    if r['kind'] == 'pairs-count':
        c = [count_option(o, r['n']) for o in opts]
    else:
        c = [len(option_set(o, r['n'])) for o in opts]
        c = [r['n'] - x for x in c] if r['neg'] else c
    return sum(x == want for x in c) / 4


_pq = [q for q, r in QS.items() if r['kind'] in ('pairs', 'pairs-count') and r['n'] in CLAIM7]
_pbase = sum(_pair_chance(q) for q in _pq) / len(_pq)
_phit = lambda kind: (sum(QS[q]['correct'] == CLAIM7[QS[q]['n']] for q in _pq if QS[q]['kind'] == kind), sum(QS[q]['kind'] == kind for q in _pq))
_pc, _pp = _phit('pairs-count'), _phit('pairs')
_ps = [x for x in S if x['kind'] in ('pairs', 'pairs-count')]
tricks.append({'id': 'pair-count', 'title': 'Matching pairs: about half to two-thirds are correct', 'unit': 'pair questions',
    'claim': 'With 4 pairs, usually 2 are correct; with 5, 3; with 7, 5.',
    'note': 'The popular rule has no figure for 3 pairs; we tested "2 of 3", the nearest share. UPSC has not set a 7-pair question since 2011, so that part could not be tested.',
    'extra_line': (f'It earns its keep in “how many pairs” questions: right {_pc[0]} of {_pc[1]} times, where a random pick gets 25%. In “which pairs” questions, where most options already '
                   f'name two pairs, it was right {_pp[0]} of {_pp[1]} times, about what a random pick gets there. Taken one at a time, a pair is a coin flip: {sum(x["true"] for x in _ps)} of {len(_ps)} pairs were correct, '
                   f'so judge each pair on facts.'),
    'predicts': 'that count', 'n': n7, 'held': held7, 'failed': n7 - held7, 'rate': pct(held7, n7), 'base': pct(_pbase, 1),
    'base_why': 'Many options name exactly that many pairs, so picking an option at random gives the expected count this often.',
    'by_year': by_period([(byid[q]['year'], QS[q]['correct'] == CLAIM7[QS[q]['n']]) for q in _pq]),
    'verdict': verdict(held7 / n7, _pbase, n7) if n7 else 'too-few', 'table': rows7, 'practice': [{'q': x, 'pairs': QS[x]['n'], 'expect': CLAIM7[QS[x]['n']]} for x in pair_practice], 'by_subject': []})

tricks.append(statement_trick('endemic', 'Endemic to, native to: usually wrong',
    'Statements saying a species is endemic to, native to or found only in a place are often wrong.',
    r'\b(endemic|native to|indigenous to|found only|only found|naturally found)\b', False, exclude=r'\bendemic (pockets?|areas?|regions?|zones?|diseases?)\b|\bnot (naturally )?(found|native|endemic)\b|^Endemic \w+ and \w+ species'))


# ---- question-level tricks (single-answer questions)
META_OPT = re.compile(r"\bstatements?\b|\bviews? of\b|^\W*(only one|only two|only three|all three|all four|all of the|none|neither|both)\b", re.I)


CODE_OPT = re.compile(r"^\W*((\d+|[IVX]+)( ?, ?(\d+|[IVX]+))*( and (\d+|[IVX]+))?( only)?|(Only|All) (one|two|three|four|the \w+)( \w+)?|None( of the \w+)?|Both \S+ and \S+|Neither \S+ nor \S+)\W*$", re.I)
NUM_OPT = re.compile(r"^[\s₹$\d,.·%\-–]+(crores?|lakhs?|billion|million|km|years?|per cent|percent)?\.?$|^₹", re.I)


def single(q):
    # options like "There is no correct statement" or "Both Statement II and III are correct" are about statements, not answers in their own right;
    # code options ("1 and 2 only"), sequences ("3-1-2-4") and worked-out amounts say nothing through their wording either
    return (q['id'] not in QS and len(q['options']) == 4
            and sum(bool(META_OPT.search(o)) for o in q['options']) < 3
            and sum(bool(CODE_OPT.match(o)) for o in q['options']) < 2
            and sum(bool(NUM_OPT.match(o)) for o in q['options']) < 3)


QPICK = {}  # trick id -> [(question id, picked option)] for question-level tricks


def q_trick(tid, title, claim, picked, note='', unit='questions', subjects=None):
    """picked: list of (question, chosen option index or None). Held if chosen == answer; chance 25%."""
    tried = [(q, k) for q, k in picked if k is not None]
    QPICK[tid] = [(q['id'], k) for q, k in tried]
    held = [(q, k) for q, k in tried if ANS[q['answer']] == k]
    rate = len(held) / len(tried) if tried else 0
    by_subject = collections.defaultdict(lambda: [0, 0])
    for q, k in tried:
        by_subject[q['subject']][0] += 1
        by_subject[q['subject']][1] += ANS[q['answer']] == k
    return {'id': tid, 'title': title, 'claim': claim, 'note': note, 'unit': unit, 'predicts': 'the answer',
            'n': len(tried), 'held': len(held), 'failed': len(tried) - len(held), 'rate': pct(len(held), len(tried)),
            'base': 25.0, 'verdict': verdict(rate, 0.25, len(tried)),
            'by_subject': sorted([[k, v[0], pct(v[1], v[0])] for k, v in by_subject.items() if v[0] >= 4], key=lambda x: -x[1]),
            'by_year': by_period([(q['year'], ANS[q['answer']] == k) for q, k in tried]),
            'examples_held': [{'q': q['id'], 'year': q['year'], 'text': q['stem'].split('\n')[0][:200], 'option': q['options'][k], 'right': True}
                              for q, k in sorted(held, key=lambda x: -x[0]['year'])[:5]],
            'examples_failed': [{'q': q['id'], 'year': q['year'], 'text': q['stem'].split('\n')[0][:200], 'option': q['options'][k], 'right': False,
                                 'answer': q['options'][ANS[q['answer']]]} for q, k in sorted([x for x in tried if x not in held], key=lambda x: -x[0]['year'])[:5]],
            'practice': [{'q': q['id'], 'opt': k} for q, k in sorted(held, key=lambda x: -x[0]['year'])[:PRACTICE_N]]}


BEST = rx(r'best (describes?|reflects?|explains?|defines?)|most appropriate|correctly (describes?|defines?)|refers? to|is meant by|what is .* (concept|term)|best summari[sz]es|is the (best|most) (suitable|apt)|describes? the term|best description|what does .{0,60} mean|which one of the following statements (best|most)')


def longest(q):
    L = [len(o) for o in q['options']]
    m = max(L)
    return L.index(m) if L.count(m) == 1 and m > 1.15 * sorted(L)[-2] else None


tricks.append(q_trick('best-describes', 'Definitions: pick the broader, more nuanced option',
    'In "best describes" / "refers to" questions, the fuller, more carefully worded option is usually the answer.',
    [(q, longest(q)) for q in qs if single(q) and BEST.search(q['stem']) and min(len(o) for o in q['options']) >= 20],
    note='Tested as: the option that is clearly the longest (at least 15% longer than the next) is the answer. Picking any of the four options at random is right 25% of the time.'))

tricks.append(statement_trick('counter-question', 'Ask the counter question: "contains no X" is risky',
    'A statement that something is absent (there is no, has no, contains no, is free of) is usually wrong; one example or a trace makes the opposite true.',
    r'\b(contains? no|does not contain|do not contain|free (of|from)|devoid of|no trace|absence of|is absent|are absent|without any)\b'
    r'|\bthere (is|are|was|were) no\b|\b(has|have|had) no\b|\bno (evidence|mention)\b', False,
    skip_subjects={'Polity'},   # in polity "there is no…" is usually a legal rule: see polity-organic, which says the opposite there
    exclude=r'free of (cost|charge)|free from (debt|tax)|\bno bar\b'))

# ---- 11: history odd option, by how often each option shows up across all PYQs
corpus = ' '.join((q['stem'] + ' ' + ' '.join(q['options'])).lower() for q in qs)


def rarest(q):
    if not all(len(o.split()) <= 5 and not re.search(r'\d| only|both|neither|none', o.lower()) for o in q['options']):
        return None
    f = [corpus.count(o.lower()) for o in q['options']]
    m = min(f)
    return f.index(m) if f.count(m) == 1 else None


hist = [q for q in qs if single(q) and q['subject'] in SUBJ_GROUPS['History']]
tricks.append(q_trick('odd-one-history', 'History: the odd, lesser-known option',
    "Picking the option you have seen least in past papers fails. An option that differs on a clear fact, or that was the answer to an earlier PYQ, is a better clue.",
    [(q, rarest(q)) for q in hist],
    note="Tested as: among short options, the one named least often across all 1,600 PYQs is the answer. It was right 0 of 12 times; a random pick is right 25% of the time. Re-checked on 70 history questions with short options: the option mentioned most often in earlier papers was right 10 of 36 times (28%), about the same as guessing, while the only option that had been the answer to an earlier PYQ was right 5 of 10 times (50%)."))
tricks.append(statement_trick('trend-words', 'Steadily / consistently increasing: wrong',
    'Statements claiming a steady, consistent, drastic or continuous rise or fall are usually wrong.',
    r'\b(drastic|drastically|enormous|enormously|steadily|steady|consistently|consistent|continuously|continuous|sharply|sharp|persistently|monotonic)\w*\b[^.]{0,40}\b(increas|decreas|ris|declin|grow|fall|fell|reduc)\w*|\b(increas|decreas|ris|declin|grow|fall|reduc)\w*\b[^.]{0,20}\b(steadily|consistently|continuously|sharply|drastically)\b',
    False))
tricks.append(statement_trick('polity-offices', 'Polity: PM, President, Governor, CM are swapped',
    'In polity, the examiner swaps one office for another (President for Governor, PM for CM).',
    r'\b(prime minister|president|governor|chief minister|speaker|chairman of the rajya sabha|vice[- ]president|attorney[- ]general|chief justice|comptroller)\b',
    False, subjects=['Polity', 'Governance'], exclude=r"Prime Minister's \d+-Point|\b[Rr]eport of the Comptroller\b|\bincluding the (Prime Minister|President|Governor|Chief Minister|Speaker)\b|\b(Governor|President|Prime Minister)'s office\b"))
tricks.append(statement_trick('constitution-defines', 'The Constitution does not define everything',
    'Statements that "the Constitution defines / provides for / mentions" something are often wrong.',
    r'\bconstitution(al)?\b[^.]{0,40}\b(defines?|defined|provides? for|mentions?|mentioned|lays? down|specif(y|ies)|prescribes?|explicitly|expressly)\b'
    r'|\b(defined|laid down|prescribed|mentioned|specified|enumerated) (in|by|under) the Constitution\b|\bprovisions (in|of) the Constitution\b',
    False))
tricks.append(statement_trick('polity-negative', 'Polity: "not / does not" statements are wrong',
    'In polity, statements built on “not” or “does not” are usually wrong.',
    NEGATION_PLAIN, False, subjects=['Polity', 'Governance'], exclude=r'not[- ]for[- ]profit|\bnot (less|more) than\b|^(When|If) [^,]*\b(does|do|is|are) not\b[^,]*, (?![^.]*\b(not|cannot|never)\b)|^(?:(?!\bnot\b|cannot|n.t\b).)*\beven (if|though) [^,.]*?\bnot\b(?:(?!\bnot\b|cannot|n.t\b).)*$'))
tricks.append(statement_trick('polity-organic', 'Polity: "no…" statements are lifted from the bare act',
    'In polity, a flat “no” (no criminal proceedings, no amount can be withdrawn, no provision for) often comes straight from the Constitution or an Act and is correct.',
    r'\bno(?!-confidence)\b', True, subjects=['Polity'], exclude=NEGATION + '|' + EXTREME_T + r'|^\W*(\S+\s+){0,3}\S+\W*$'))
_techcan = statement_trick('tech-can', 'Future technology: "can" is correct',
    'In science and technology, statements about what a new technology can do are usually correct.',
    r'\b(can|could|(?-i:may)|might|has the potential|is capable)\b', True, subjects=['Science & Tech'])  # not shown: folded into tech-all
for _k in ('tech-can',):
    PRED.pop(_k, None)
    STRICK.pop(_k, None)
tricks.append(statement_trick('binding', 'International agreements: binding / mandatory is wrong',
    'Statements calling an international agreement binding, mandatory or compulsory are usually wrong.',
    r'(?=[^.]*\b(convention|treaty|agreement|protocol|accord|declaration|summit|charter|United Nations|UN|UNEP|UNDP|UNESCO|UNFCCC|WTO|IMF|World Bank|international|global|multilateral|intergovernmental|member (states|countries)|forum|alliance|dialogue|process)\b)[^.]*\b(legally binding|binding|mandatory|obligatory|compulsory|enforceable|obliged)\b|\b(legally binding|binding|mandatory|obligatory|compulsory|enforceable|obliged)\b(?=[^.]*\b(convention|treaty|agreement|protocol|accord|declaration|summit|charter|United Nations|UN|UNEP|UNDP|UNESCO|UNFCCC|WTO|IMF|World Bank|international|global|multilateral|intergovernmental|member (states|countries)|forum|alliance|dialogue|process)\b)', False,
    exclude=r'non-binding|not binding|not legally|not create any binding|Constitution|Parliament|Act,? \d{4}|\bRBI\b|Reserve Bank'))
tricks.append(statement_trick('soft-ir', 'International bodies: encourage / promote / influence is correct',
    'Statements saying a body or treaty encourages, promotes, influences or aims to do something are usually correct.',
    r'(?=[^.]*\b(convention|treaty|agreement|protocol|accord|declaration|summit|charter|United Nations|UN|UNEP|UNDP|UNESCO|UNFCCC|WTO|IMF|World Bank|international|global|multilateral|intergovernmental|member (states|countries)|forum|alliance|dialogue|process)\b)[^.]*\b(encourag|promot|influenc|inspir|facilitat|aims? to|seeks? to|voluntary|non-binding|advisory|recommend)\w*|\b(encourag|promot|influenc|inspir|facilitat|aims? to|seeks? to|voluntary|non-binding|advisory|recommend)\w*(?=[^.]*\b(convention|treaty|agreement|protocol|accord|declaration|summit|charter|United Nations|UN|UNEP|UNDP|UNESCO|UNFCCC|WTO|IMF|World Bank|international|global|multilateral|intergovernmental|member (states|countries)|forum|alliance|dialogue|process)\b)', True,
    exclude=r'Government of India|Ministry|\bIndia.s\b|Trade Facilitation Agreement|Rules, \d{4}'))


def favourite(q):
    if re.search(r'\bnot (correct|true|correctly)\b|\bincorrect\b', q['stem'], re.I):
        return None   # the answer is the wrong statement: a name in it says nothing about the name being the answer
    if any(len(o.split()) > 8 for o in q['options']):
        return None   # full-sentence options: a port or a ruler named inside a sentence is not that name being the answer
    hits = [k for k, o in enumerate(q['options']) if re.search(r'\bports?\b|akbar|ashoka|asoka|vijay?anagar', o, re.I)]
    return hits[0] if len(hits) == 1 else None


tricks.append(q_trick('favourites', 'UPSC favourites: ports, Akbar, Ashoka, Vijayanagara',
    'At 50:50, an option naming a port, Akbar, Ashoka or Vijayanagara is more often right.',
    [(q, favourite(q)) for q in qs if single(q)],
    note='Tested on single-answer questions with short options (eight words or fewer) where exactly one option names one of these, leaving out “which is not correct” questions, where the answer is the wrong statement. Picking any of the four options at random is right 25% of the time.'))
tricks.append(statement_trick('motto-theme', 'Mottos and themes are usually wrong',
    'Statements giving the motto, theme or slogan of a scheme, event or body are usually wrong.',
    r'\b(motto|theme|slogan|tagline|tag line|mascot)\b', False))


GENERIC = set('statement statements following correct incorrect consider given below above select code codes answer true false which one pair pairs'.split())


def assoc(q):
    sw = words(q['stem']) - GENERIC
    sc = [len((words(o) - GENERIC) & sw) for o in q['options']]
    m = max(sc)
    return sc.index(m) if m > 0 and sc.count(m) == 1 else None


tricks.append(q_trick('word-association', 'Word association',
    'The option that shares a key word with the question is often the answer.',
    [(q, assoc(q)) for q in qs if single(q)],
    note='Tested as: the only option sharing the most content words with the question is the answer. Picking any of the four options at random is right 25% of the time.'))

# -------------------------------------------------------------- tricks the data found (not in the list)
found = [
    statement_trick('percentages', 'Percentages are usually wrong',
        'A statement that quotes a percentage (a share, a growth rate, a target) is usually wrong.',
        r'(\d[\d.,·]*\s*|\b(one|two|three|four|five|ten|fifty|hundred)\s+)(%|per ?cent\b|percent\b)', False),
    statement_trick('membership', 'Membership claims lean wrong',
        'People say a claim that a country is a member of, party to or signatory of a group or treaty (or that all UN members signed it) is usually wrong. In the PYQs it was not: such claims were true about as often as they were false.',
        r'\b(is|are|was|were|became|become|not|been) (now )?(a |an |the )?(founding |full |permanent |non-permanent |associate )?(member|members|signator(y|ies)|party|parties|observer)s? ((states|countries|nations) )?(of|to|in)\b|\bratified\b|\bsignator(y|ies)\b|\bbecomes a member\b|\bjoined [^.]{0,40}\bas a member\b|\b(includes|signed by) all the member (countries|states|nations)\b|\bparticipates as (an )?observer\b', False,
        exclude=r'\b(legislature|house|parliament|assembly|lok sabha|rajya sabha|council of ministers|committee|bench)\b|member (states|countries) (take|must|shall)'),
    statement_trick('acts', 'Statements that name an Act are usually right',
        'People say a statement that cites an Act (the Forest Rights Act, 2006; the RTE Act) is usually right, because the examiner copies the law. In the PYQs it was not: such statements were right about as often as any statement.',
        r'(?-i:\bActs?\b)', True, exclude=r'(?-i:\bAct East\b)'),
    statement_trick('superlatives', 'Firsts and superlatives are risky',
        'Statements claiming the first, largest, highest, longest or "world\'s" are usually wrong.',
        r"\b(first(?! Lok Sabha)|largest|highest|biggest|longest|oldest|smallest|lowest|most populous|tallest)\b|\bworld's (first|largest|highest|biggest|longest|oldest|smallest|deepest|tallest|youngest|fastest)\b", False,
        exclude=r'first instance|first meeting|first time|at first|first stage|first and (second|third) stages|first phase|first year|first session|\b(was|were) first \w+ (at|in|by|on|during)\b|\bfirst attempt\b|\beven the (smallest|largest|tiniest)\b|highest probability|lowest common|first schedule|first reading'),
    statement_trick('examples', 'Statements giving examples ("such as", "including") are correct',
        'A statement that lists examples with such as, including or for example is usually correct.',
        r'\b(such as|including|e\.g\.|for example|for instance)\b', True,
        exclude=r'\bincluding the (Prime Minister|President|Governor|Chief Minister|Speaker)\b'),
    statement_trick('helps', 'Statements that say something "helps" are correct',
        'A statement that something helps (helps in, helps to) do something is usually correct: a modest claim of benefit is hard to make false.',
        r'(?<!self-)(?<!taking )(?<!\bto )\bhelps?\b', True),
    statement_trick('cannot', '"Cannot" statements lean wrong',
        'A statement that something cannot be done or cannot happen is wrong more often than an average statement.',
        r"\b(cannot|can not|can't)\b", False),
]
_mw = [x for x in S if re.search(r'\bmember\b', x['text'], re.I)]
next(t for t in found if t['id'] == 'membership')['extra_line'] = (
    f'This is about claims that a country is a member. The word “member” anywhere in a statement is a different thing: such statements were true only {sum(x["true"] for x in _mw)} of {len(_mw)} times.')
for t in found:
    t['found'] = True
tricks.extend(found)

# ------------------------------------------------- "places in the news" and other place-matching: "none" wins
# Questions that pair places with something (country, river, reason in the news) or ask how many listed places fit,
# in Geography, International Relations and Environment. Where an option says none (none of the pairs, neither),
# that option is the pick.
PLACE_WORDS = rx(r'\b(places?|regions?|areas?|rivers?|lakes?|countr(y|ies)|islands?|cit(y|ies)|towns?|ports?|straits?|seas?|mountains?|hills?|ranges?'
                 r'|national parks?|sanctuar(y|ies)|reserves?|wetlands?|sites?|located|location|border\w*|capitals?|states?|passes?|glaciers?'
                 r'|volcano\w*|water ?bod(y|ies)|waterfalls?|deserts?|lagoons?|plateaus?)\b')
NONE_OPT = rx(r'^\s*(none\b|neither\b)')


def place_none(q):
    r = QS.get(q['id'])
    if not r or r['kind'] not in ('pairs', 'pairs-count', 'count', 'statements'):
        return None
    if q['subject'] not in ('Geography', 'International Relations', 'Environment'):
        return None
    head = re.split(r'\n\s*(?:1|I)[.)]\s', q['stem'])[0]
    listed = r['kind'] in ('pairs', 'pairs-count') or re.search(r'consider the following (?!statements)', head, re.I)
    if not listed or not PLACE_WORDS.search(head):
        return None
    ni = [k for k, o in enumerate(q['options']) if NONE_OPT.search(o)]
    return ni[0] if len(ni) == 1 else None


pn = q_trick('places-none', 'Matching places: "none" is the answer',
    'In questions that match places with something (a country, a river, a reason for being in the news) or ask how many of the listed places fit, '
    'the option saying none are right is the answer more often than any other.',
    [(q, place_none(q)) for q in qs],
    note='Tested on Geography, International Relations and Environment questions whose items are places, where one option says none. '
         'Picking one of four options at random is right 25% of the time.')
pn['found'] = True
pn['verdict_note'] = ('Only a handful of PYQs offer a “none” option on a place question, so treat this as a strong hint, not a rule: '
                      'rule out the pairs you know first, and lean to “none” when you are left unsure.')
tricks.append(pn)

# ------------------------------------------------- more tricks aspirants use (from shared notes), tested the same way
more = [
    statement_trick('origin', 'Fixing where something began: "originated in", "introduced by", "founder of"',
        'A statement that pins the beginning of something on one place, source, person or event (it originated in, is Buddhist in origin, was introduced by, X was the founder of) is usually wrong: '
        'most things have a longer, messier history, so a single neat starting point is an extreme claim.',
        r'\b(originated|originates|originate)( and developed)? (in|from|at|with)\b|\b(traces?|traced) (its|their) origins?\b|\b(has|have|had) (its|their) origins? in\b'
        r'|\b\w+ in origin\b|\bancient indigenous\b|\bfirst emerged\b|\bwas born out of\b|\bintroduc(e|ed|es|tion of)\b|\bfounder of\b|\bfounded by\b|\binvent(ed|or of)\b', False,
        # a Bill or motion "introduced" in a House is procedure, not a beginning; so are genes introduced into cells and plans to introduce something
        exclude=r'\b(river|rivers|tributary|stream)\b|\b(bill|motion|amendment|resolution)s?\b[^.]{0,30}\bintroduc|\bintroduc\w*( of)? (a |an |the )?(\w+ )?(bill|motion)\b'
                r'|\bcan be introduced in the cells\b|\bintroducing new\b|\bconcern\b|\broadmap for the introduction\b'),
    statement_trick('connectors', 'Half-true statements joined by while / but / therefore',
        'A statement that joins two facts with while, but, whereas, unlike or therefore often has a correct first half and a wrong second half.',
        # "recently" on its own dates one fact and joins nothing; "thus exhibiting" only describes the same fact
        r'\b(while(?! \w+ing\b)|whilst|whereas|but|unlike|and therefore|therefore|hence|thus(?! \w+ing\b)|till recently|until recently)\b', False,
        exclude=r'\bnot (\w+ ){0,2}\w+,? but\b|\b\w+est but \w+est\b|\bnot\b[^,.]{0,40}, but only\b|\bnot\b[^,.]{0,40} but only\b'),
    statement_trick('contemporaries', 'History: "were contemporaries" is wrong',
        'Claims that two historical figures were contemporaries, that one was the teacher or student of the other, or that an event happened during the reign of a particular ruler, are usually wrong: UPSC shifts events to the wrong reign.',
        r'\bcontemporar(y|ies)\b|\b(disciple|student|teacher|guru) of\b|\bduring the reign of\b', False),
    statement_trick('imf-world-bank', 'Credited to the IMF or World Bank: check it',
        'A statement that credits an initiative, report or body to the IMF or the World Bank (launched, hosted or run by it) is often wrong: many are run by other bodies.',
        r'\b(launched|hosted|run|set up|founded|established|initiative|arm|aegis|programme|project|agency|body|organ|unit|part) (of|by|under|within) (the )?[^.]{0,40}?\b(IMF|International Monetary Fund|World Bank|IBRD|IDA)\b', False),
    statement_trick('un-credit', 'Initiatives credited to the UN are suspect',
        'A specific index, report, database or initiative credited to the UN or a UN agency is often wrong; many are run by other bodies.',
        r'\b(launched|initiated|published|released|hosted|run|set up|created|founded|established|declared|issued|initiative|bureau|agency|agencies|body|programme|project|organ|unit|arm|aegis)\b '
        r'(by|of|under|within) (the )?(UN|UNEP|UNDP|UNESCO|UNICEF|UNCDF|UNFCCC|UNCTAD|UN-Habitat|FAO|Food and Agriculture Organi[sz]ation|United Nations( \w+ Programme)?)\b(?! (Climate|General Assembly|Conference|members))'
        r'|\b(the )?UN-Habitat monitors\b|\bdeclared to be [^.]{0,60}\bby (UN|UNESCO|UNICEF)\b', False),
    statement_trick('rbi-sebi', 'RBI and SEBI roles are swapped',
        'A statement about what RBI or SEBI regulates, issues, runs or chairs is often wrong: UPSC swaps the bodies (credit rating agencies and BRSR reports come under SEBI, not RBI; CDSL was promoted by BSE and banks, not RBI).',
        r'\b(regulat\w*|supervis\w*|registered with|register with|mandates?|governed by|under the (control|purview)|oversees?)\b[^.]{0,60}\b(RBI|Reserve Bank|SEBI|Securities and Exchange Board)\b|\b(RBI|Reserve Bank|SEBI|Securities and Exchange Board)\b[^.]{0,40}\b(regulat\w*|supervis\w*|mandates?|registers?|oversees?)\b'
        r'|\b(issued|promoted|managed|run|operated) by (the )?(RBI|Reserve Bank|SEBI)\b|\bplatform of the (RBI|Reserve Bank)|\bGovernor of (the )?RBI is the Chairman\b|\b(Reserve Bank of India|RBI|SEBI) manages\b', False),
]


def _toks(o):
    return collections.Counter(re.findall(r"[a-z0-9]+(?:'[a-z]+)?", o.lower()))


def twins(q):
    """a mirror pair: two options worded the same except for one swapped element (Arctic / Antarctic, easy / tight money,
    increase / slow down the speed), whose shared wording the other two options do not have. Only when exactly one such pair exists:
    if every option follows the same pattern (Lok Sabha / Rajya Sabha x simple / special majority), no pair stands out."""
    pairs = []
    for i in range(4):
        for j in range(i + 1, 4):
            a, b = _toks(q['options'][i]), _toks(q['options'][j])
            x, y, same = sum((a - b).values()), sum((b - a).values()), sum((a & b).values())
            if same < 2 or x + y == 0 or max(x, y) > 2 or same < 2 * max(x, y):
                continue
            common = a & b
            if all(sum((common & _toks(q['options'][m])).values()) <= sum(common.values()) / 2 for m in range(4) if m not in (i, j)):
                pairs.append((i, j))
    return pairs[0] if len(pairs) == 1 else None


tw = [(q, twins(q)) for q in qs if single(q)]
tw = [(q, p) for q, p in tw if p]
tw_held = [(q, p) for q, p in tw if ANS[q['answer']] in p]
tw_rate = len(tw_held) / len(tw) if tw else 0
more.append({'id': 'mirror-options', 'title': 'Two look-alike options: one of them is the answer', 'unit': 'questions',
    'claim': 'When two options are the same except for one swapped word (Arctic / Antarctic Circle, easy / tight money policy) and the other two options are worded differently, the answer is usually one of that pair.',
    'note': 'Tested on single-answer questions where exactly one pair of options differs by one swapped word or phrase, and the other two options do not share the pair’s wording. '
            'If all four options follow one pattern (Lok Sabha / Rajya Sabha by simple / special majority), no pair stands out and the trick does not apply. '
            'Picking one of two options at random is right 50% of the time.',
    'predicts': 'one of the pair', 'n': len(tw), 'held': len(tw_held), 'failed': len(tw) - len(tw_held), 'rate': pct(len(tw_held), len(tw)),
    'base': 50.0, 'verdict': verdict(tw_rate, 0.5, len(tw)), 'by_subject': [],
    'examples_held': [{'q': q['id'], 'year': q['year'], 'text': q['stem'].split('\n')[0][:200], 'option': f"{q['options'][p[0]]} / {q['options'][p[1]]}", 'right': True}
                      for q, p in sorted(tw_held, key=lambda x: -x[0]['year'])[:5]],
    'examples_failed': [{'q': q['id'], 'year': q['year'], 'text': q['stem'].split('\n')[0][:200], 'option': f"{q['options'][p[0]]} / {q['options'][p[1]]}", 'right': False,
                         'answer': q['options'][ANS[q['answer']]]} for q, p in sorted([x for x in tw if x not in tw_held], key=lambda x: -x[0]['year'])[:5]],
    'practice': [{'q': q['id'], 'twins': list(p)} for q, p in sorted(tw_held, key=lambda x: -x[0]['year'])[:PRACTICE_N]]})


def eu(q):
    hits = [k for k, o in enumerate(q['options']) if re.search(r'European Union|\bEU\b', o)]
    return hits[0] if len(hits) == 1 else None


more.append(q_trick('eu', 'The European Union is a frequent answer',
    'When one option names the European Union, it is often the answer: the EU pioneers many rules on new themes.',
    [(q, eu(q)) for q in qs if single(q)], note='Tested on single-answer questions where exactly one option names the EU. Picking any of the four options at random is right 25% of the time.'))

# emerging technology: when a question lists the uses or applications of a technology, is "all of them" the answer?
# Hand-checked list: every Science & Tech PYQ that asks what a technology is used for / can do / its applications,
# with an "all of them" option. General statement questions about a technology are a different thing and are left out.
TECH_USES = ['2025-A-045', '2024-A-034', '2024-A-036', '2023-A-020', '2020-A-038', '2020-A-045', '2019-A-032', '2019-A-095',
             '2018-A-055', '2018-A-084', '2017-A-045', '2017-A-074', '2015-A-023', '2015-A-071', '2014-A-066', '2013-A-005',
             '2012-A-014', '2013-A-096',
             # use questions whose "used / can be used / carried out" wording sits in the middle of the stem (rechecked by hand)
             '2023-A-054', '2023-A-060', '2023-A-099', '2020-A-041', '2020-A-042', '2020-A-044', '2020-A-088']
tech_q, tech_miss = [], []
for qid in TECH_USES:
    q, r = byid[qid], QS[qid]
    n = r['n']
    if r['kind'] == 'count':
        right_all = r['correct'] == n
    else:
        right_all = option_set(q['options'][ANS[q['answer']]], n) == set(range(1, n + 1))
    (tech_q if right_all else tech_miss).append(qid)
tech_all, tech_right = len(TECH_USES), len(tech_q)
tr = tech_right / tech_all
_tc = _techcan
_st = [x for x in S if x['subject'] == 'Science & Tech']
_st_true = pct(sum(x['true'] for x in _st), len(_st))


def tech_ex(qid, ok):
    q = byid[qid]
    return {'q': qid, 'year': q['year'], 'text': q['stem'].split('\n')[0][:200], 'option': 'all of them', 'right': ok,
            **({} if ok else {'answer': q['options'][ANS[q['answer']]]})}


more.append({'id': 'tech-all', 'title': 'Uses of a new technology: "all of the above"', 'unit': 'questions',
    'claim': 'When a question lists the uses or applications of a technology (GPS, 3D printing, wearables, nanotechnology) and asks which are possible, "all of them" is the answer more often than chance.',
    'note': f'Tested on the {tech_all} Science & Tech PYQs that ask what a technology is used for or can do and offer an "all of them" option. '
            'Picking one of four options at random is right 25% of the time.',
    'extra_line': (f'Up to 2019 “all of them” was the answer in {sum(byid[x]["year"] <= 2019 for x in tech_q)} of {sum(byid[x]["year"] <= 2019 for x in TECH_USES)} such questions; '
                   f'from 2020 on it was the answer in {sum(byid[x]["year"] >= 2020 for x in tech_q)} of {sum(byid[x]["year"] >= 2020 for x in TECH_USES)}. It still works, but less often, because UPSC now mixes real uses with made-up ones (hydrogels in air-conditioning, AI transmitting power wirelessly), so check the uses you know first. '
                   f'Single statements that a technology “can” do something are a different matter: they were true {_tc["held"]} of {_tc["n"]} times ({round(_tc["rate"])}%), '
                   f'about the same as any Science & Tech statement ({round(_st_true)}%), so the word “can” alone is no clue.'),
    'predicts': 'all correct', 'n': tech_all, 'held': tech_right, 'failed': tech_all - tech_right, 'rate': pct(tech_right, tech_all),
    'base': 25.0, 'verdict': verdict(tr, 0.25, tech_all), 'by_subject': [],
    'by_year': by_period([(byid[x]['year'], x in tech_q) for x in TECH_USES]),
    'examples_held': [tech_ex(x, True) for x in sorted(tech_q, key=lambda x: -byid[x]['year'])[:5]],
    'examples_failed': [tech_ex(x, False) for x in sorted(tech_miss, key=lambda x: -byid[x]['year'])[:5]],
    'practice': [{'q': x} for x in sorted(tech_q, key=lambda x: -byid[x]['year'])[:PRACTICE_N]]})
for t in more:
    t['more'] = True
tricks.extend(more)

# ------------------------------------------------- patterns mined from the options and statements themselves
freq = {}
for qid, r in QS.items():
    if r['kind'] in ('statements', 'pairs') and not r['neg']:
        sets = [option_set(o, r['n']) for o in byid[qid]['options']]
        for i in range(r['n']):
            freq[(qid, i)] = sum((i + 1) in st for st in sets)


def with_base(t, base):
    """compare with a fixed chance level instead of the average statement"""
    t['base'] = base
    t['verdict'] = verdict((t['rate'] or 0) / 100, base / 100, t['n'])
    return t


mined_tricks = [
    with_base(custom('option-count-3', 'A statement in three of the four options is correct',
        'Count how many options include each statement. A statement that appears in three options is usually correct.',
        [x for x in S if freq.get((x['q'], x['i'])) == 3], True,
        note='Why 75% without the trick: if the answer were just a random option, a statement that sits in three of the four options would be in the answer 3 times out of 4. '
             'Count the options, not your memory: this works even on statements you have never read about.'), 75.0),
    with_base(custom('option-count-1', 'A statement in only one option is wrong',
        'A statement that appears in just one of the four options is almost always wrong.',
        [x for x in S if freq.get((x['q'], x['i'])) == 1], False,
        note='Why 75% without the trick: a statement in only one of the four options would miss a randomly picked answer 3 times out of 4.'), 75.0),
]
Lsorted = sorted(len(x['text']) for x in S)
LONG = Lsorted[2 * len(Lsorted) // 3]
mined_tricks.append(custom('long-statements', 'Long statements are wrong more often',
    'The longest statements (the top third by length) are usually wrong: more words, more places to plant an error.',
    [x for x in S if len(x['text']) >= LONG], False,
    note=f'Long here means {LONG} characters or more, about {LONG // 6} words. Short statements (bottom third) were correct '
         f'{pct(sum(x["true"] for x in S if len(x["text"]) < Lsorted[len(Lsorted) // 3]), sum(1 for x in S if len(x["text"]) < Lsorted[len(Lsorted) // 3]))}% of the time.'))

def shortest(q):
    L = [len(o) for o in q['options']]
    m = min(L)
    return L.index(m) if L.count(m) == 1 else None


def oddest(q):
    ws = [words(o) for o in q['options']]
    sc = [sum(len(ws[i] & ws[j]) for j in range(4) if j != i) for i in range(4)]
    m = min(sc)
    return sc.index(m) if sc.count(m) == 1 else None


mined_tricks.append(q_trick('shortest-option', 'Single-answer questions: the shortest option',
    'In single-answer questions, the shortest option is the answer a little more often than a random pick.',
    [(q, shortest(q)) for q in qs if single(q)],
    note='Tested on every single-answer question with one clearly shortest option. Picking an option at random is right 25% of the time.'))
mined_tricks.append(q_trick('odd-option', 'Do not pick the option that is worded unlike the rest',
    'The option whose wording shares least with the other three is the answer less often than a random pick.',
    [(q, oddest(q)) for q in qs if single(q)],
    note='Tested as: the option sharing the fewest words with the other three. Picking an option at random is right 25% of the time; this was right less often, so it is a trap, not a clue.'))
for t in mined_tricks:
    t['found'] = True
tricks.extend(mined_tricks)

# --------------------------------------------------------------------------------- new patterns
new = []

# a. words that lean strongly one way (data-mined)
STOPW = STOP | set('also more than such these those other into only under been after before during between each first second'.split())
wc = collections.defaultdict(lambda: [0, 0])
for s in S:
    for w in set(re.findall(r'[a-z]+', s['text'].lower())):
        if len(w) > 3 and w not in STOPW:
            wc[w][0] += 1
            wc[w][1] += s['true']
mined = []
for w, (n, t) in wc.items():
    if n >= 20:
        z = z_score(t, n, BASE_TRUE)
        mined.append((z, w, n, t))
mined.sort()
WORD_Z = 3.0   # about 70 words are checked at once, so a smaller gap turns up by luck alone
false_words = [{'word': w, 'n': n, 'true_rate': pct(t, n)} for z, w, n, t in mined[:12] if z < -WORD_Z]
true_words = [{'word': w, 'n': n, 'true_rate': pct(t, n)} for z, w, n, t in mined[::-1][:12] if z > WORD_Z]

# b. "all correct" / "none correct" options
allq = noneq = alla = nonea = 0
for qid, r in QS.items():
    if r['kind'] not in ('statements', 'pairs'):
        continue
    q = byid[qid]
    sets = [option_set(o, r['n']) for o in q['options']]
    ans = ANS[q['answer']]
    full = [k for k, st in enumerate(sets) if st == set(range(1, r['n'] + 1))]
    empty = [k for k, st in enumerate(sets) if st == set()]
    if full:
        allq += 1
        alla += ans in full
    if empty:
        noneq += 1
        nonea += ans in empty

# c. how-many questions: what count is the answer
hm = collections.Counter()
hm_n = collections.Counter()
for qid, r in QS.items():
    if r['kind'] in ('count', 'pairs-count'):
        hm[(r['n'], r['correct'])] += 1
        hm_n[r['n']] += 1
hm_rows = [{'items': n, 'questions': hm_n[n], 'dist': [[k, hm[(n, k)]] for k in range(0, n + 1)]} for n in sorted(hm_n)]

# d. answer letters
letters = collections.Counter(q['answer'] for q in qs)

# e. superlatives / firsts
_sp, _sx = STRICK['superlatives'][:2]  # the same rule as the superlatives card, so the two numbers agree
sup = [s for s in S if _sp.search(s['text']) and not (_sx and _sx.search(s['text']))]

# f. position of the statement
pos = collections.defaultdict(lambda: [0, 0])
for s in S:
    if s['kind'] == 'statements' and s['n'] >= 3:
        key = 'first' if s['i'] == 0 else 'last' if s['i'] == s['n'] - 1 else 'middle'
        pos[key][0] += 1
        pos[key][1] += s['true']

# g. "how many" share by year
hm_year = collections.Counter(byid[qid]['year'] for qid, r in QS.items() if r['kind'] in ('count', 'pairs-count'))

new.append({'id': 'mined-words', 'title': 'Words the data flags', 'kind': 'words',
            'text': f'Every word used in 20 or more statements was checked. On average {pct(BASE_TRUE, 1)}% of statements are correct; only the words below differ from that by more than luck would explain.',
            'false_words': false_words, 'true_words': true_words})
new.append({'id': 'all-correct', 'title': '"All of them are correct" is as likely as any other option', 'kind': 'stat',
            'text': f'Where one option says every statement is correct ("1, 2 and 3", "All three"), it was the answer in {alla} of {allq} questions ({pct(alla, allq)}%). '
                    f'Where an option says none are correct, it was the answer in {nonea} of {noneq} ({pct(nonea, noneq)}%). Picking one of four options at random is right 25% of the time.',
            'n': allq, 'rate': pct(alla, allq)})
new.append({'id': 'how-many', 'title': '"How many of the above" questions: what the count usually is', 'kind': 'table',
            'text': f'UPSC asked {sum(hm_n.values())} "how many statements / pairs are correct" questions from 2022 on '
                    f'({", ".join(f"{y}: {hm_year[y]}" for y in sorted(hm_year))}).',
            'rows': hm_rows})
new.append({'id': 'superlatives', 'title': 'Firsts and superlatives (largest, highest, first)', 'kind': 'stat',
            'text': f'Statements claiming a first, largest, highest, longest or "world\'s" were correct in {sum(s["true"] for s in sup)} of {len(sup)} '
                    f'({pct(sum(s["true"] for s in sup), len(sup))}%), against {pct(BASE_TRUE, 1)}% for all statements.',
            'n': len(sup), 'rate': pct(sum(s['true'] for s in sup), len(sup))})
new.append({'id': 'position', 'title': 'Where the wrong statement sits', 'kind': 'stat',
            'text': 'In questions with three or more statements: ' + ', '.join(
                f'{k} statement correct {pct(v[1], v[0])}% ({v[0]})' for k, v in sorted(pos.items(), key=lambda x: ['first', 'middle', 'last'].index(x[0]))) + '.'})
new.append({'id': 'letters', 'title': 'Answer letters are spread evenly', 'kind': 'stat',
            'text': 'Across 2011–2026 the answers were ' + ', '.join(f'({k}) {letters[k]}' for k in 'abcd') +
                    '. No letter is favoured, so guessing one letter throughout gains nothing.'})

# ------------------------------------------------ term questions: "'X' best refers to…" with four explanatory options
TERM = rx(r"(refers? to|best describes?|best reflects?|is best described|which one of the following (best )?(describes|explains|defines|is the (best )?description)"
          r"|is related to|means|is meant by|what is|known as|is used for|is associated with|best defines|correctly describes|the term|the concept|the phrase"
          r"|purpose of|aims? (at|to)|is the most appropriate)")
QUOTED = rx(r"[‘'\"“].{2,60}?[’'\"”]")


WHO_Q = rx(r"\b(following launched|belongs? to|which (one )?of the following (organi[sz]ations?|countries|bodies|institutions?)|who among|which organi[sz]ation|which country)\b")   # asks for a body or person, not a meaning


def term_q(q):
    return (single(q) and all(len(o.split()) >= 5 for o in q['options']) and len(q['stem']) < 260 and not WHO_Q.search(q['stem'])
            and (TERM.search(q['stem']) or QUOTED.search(q['stem'])))


term = q_trick('term-a', 'Term questions: option (a) is right more often',
    'In questions on what a term, concept or scheme means or is for, with four explanatory options (like "\'Aerial metagenomics\' best refers to…"), option (a) is the answer more often than any other.',
    [(q, 0) for q in qs if term_q(q)],
    note='Tested on single-answer questions about a term, concept or scheme where every option is a full sentence. Picking any of the four options at random is right 25% of the time.')
tq = [q for q in qs if term_q(q)]
tc = collections.Counter(q['answer'] for q in tq)
recent = [q for q in tq if q['year'] >= 2021]
rc = collections.Counter(q['answer'] for q in recent)
term['letters'] = [[x, tc[x]] for x in 'abcd']
term['extra_line'] = (f"Answers in these {len(tq)} questions: " + ', '.join(f'({x}) {tc[x]}' for x in 'abcd') +
                      f". Since 2021 (a) was right in {rc['a']} of {len(recent)} ({pct(rc['a'], len(recent))}%).")
term['found'] = True
term['verdict_note'] = ('A random pick is right 1 time in 4; (a) was right about 3 times in 8 here. '
                        'Use it only when you can’t decide between two options and (a) is one of them.')
# lead with the question that suggested this idea
for k, e in enumerate(term.get('examples_held', [])):
    if e['q'] == '2023-A-069':
        term['examples_held'].insert(0, term['examples_held'].pop(k))
tricks.append(term)

# ------------------------------------------------ "a detailed name makes it correct" (Mohandas Karamchand Gandhi vs M.K. Gandhi)
INITIALS = re.compile(r"\b(?:[A-Z]\.\s?){1,3}[A-Z][a-z]{2,}")
DETAIL = re.compile(r"\b\d{1,2}(?:st|nd|rd|th)?\s(?:January|February|March|April|May|June|July|August|September|October|November|December)\b"
                    r"|\b(?:January|February|March|April|May|June|July|August|September|October|November|December),?\s\d{4}"
                    r"|\b(?:Act|Rules|Convention|Protocol|Agreement),?\s(?:of\s)?\d{4}"
                    r"|(?<=[a-z,]\s)[A-Z][a-z]+(?:\s[A-Z][a-z]+){2,}\b(?!\s[A-Z])(?<!Judges)(?<!Banks)(?<!Price)(?<!Product)(?<!Legislative Assembly)(?<!Securities)(?<!Ratio)(?<!Rate)(?<!Index)(?<!Bonds)(?<!Societies)(?<!Institutions)(?<!Bodies)(?<!Countries)(?<!Women)(?<!Groups)(?<!Committees)(?<!Commissions)(?<!Investors)(?<!Governors)(?<!Systems)(?<!Material)(?<!Network)(?<!Test)(?<!Conferences)(?<!Classes)(?<!Trusts)(?<!Elements)(?<!Facility)(?<!Region)(?<!Tournament)(?<!Development)(?<!Protection)")
REGEX['detail-names'] = DETAIL
det_hits = [x for x in S if x['q'] not in NOT_FACTS and DETAIL.search(x['text'])]
init_hits = [x for x in S if INITIALS.search(x['text'])]
det = custom('detail-names', 'Full names and exact details make a statement correct',
    'A statement that spells things out in full (a full name like “Mohandas Karamchand Gandhi” instead of “M.K. Gandhi”, an exact date, '
    'the full name of an Act with its year) is more likely to be correct.',
    det_hits, True,
    note='Tested on statements with a full multi-word name in mid-sentence, an exact date, or an Act/Convention named with its year.')
qs1 = [q for q in qs if single(q) and all(len(o.split()) <= 6 for o in q['options'])]
wl = [(q, [len(o.split()) for o in q['options']]) for q in qs1]
wl = [(q, l) for q, l in wl if l.count(max(l)) == 1 and max(l) >= 3]
wr = sum(ANS[q['answer']] == l.index(max(l)) for q, l in wl)
det['extra_line'] = (f"Names written with initials (like M.N. Roy) were true {sum(x['true'] for x in init_hits)} times out of {len(init_hits)}, "
                     f"about the same as any statement. And in single-answer questions with short name options, the most fully written option was "
                     f"the answer {wr} times out of {len(wl)} ({pct(wr, len(wl))}%), exactly what a random pick gets.")
det['found'] = True
tricks.append(det)

# ------------------------------------------------ "the longest name among the options is the answer" (Dheera Shankarabharanam, Jaipur-Atrauli Gharana)
def longest_name(q):
    ln = [len(o) for o in q['options']]
    m = max(ln)
    return ln.index(m) if ln.count(m) == 1 else None


NOT_NAME = re.compile(r'^[\s\dA-D,.:\-–]+$|₹|\bcrores?\b')   # match codes, orders and amounts are not names
short_q = [q for q in qs if single(q) and all(len(o.split()) <= 5 and not NOT_NAME.search(o) for o in q['options'])
           and not re.match(r"\W*(Mr|Ms|Mrs)\.? ?'?X\b", q['stem'])]   # ethics case studies list values, not names
ln_t = q_trick('longest-name', 'Short name options: the longest name is the answer',
    'When all four options are short names (ragas, gharanas, bonds, places), the longest one, like “Dheera Shankarabharanam” or “Jaipur-Atrauli Gharana”, is the answer.',
    [(q, longest_name(q)) for q in short_q],
    note='Tested on single-answer questions where every option is five words or fewer and one option is the longest. A random pick is right 25% of the time.')
y26 = [(q, longest_name(q)) for q in short_q if q['year'] == 2026 and longest_name(q) is not None]
w26 = [q for q, k in y26 if ANS[q['answer']] == k]
miss26 = [q['options'][k] for q, k in y26 if ANS[q['answer']] != k]
ln_t['extra_line'] = (f"In 2026 alone it worked {len(w26)} times (" + ', '.join(q['options'][ANS[q['answer']]] for q in w26) +
                      f") and failed {len(miss26)} times, for example " + ', '.join(f'“{x}”' for x in miss26[:3]) +
                      ". The wins are easy to remember, the misses are easy to forget.")
ln_t['found'] = True
tricks.append(ln_t)

# ------------------------------------------------ an option that was the answer to an earlier PYQ (1993 on) comes back
ARCH = [q for q in json.load(open('public/data/pyq/cse-1995-2010.json', encoding='utf-8'))['questions']
        if q.get('answer') in ANS and len(q.get('options') or []) == 4 and 1993 <= q['year'] <= 2010]


def _norm(o):
    return re.sub(r'[^a-z0-9 ]', '', o.lower()).strip()


def plain_opts(q):
    o = [x.strip().lower().rstrip('.') for x in q['options']]
    return not any(re.fullmatch(r'(only )?[\d, and]+( only)?|both.*|neither.*|none.*|all .*|[a-d0-9 ,:–—-]+', x) for x in o)


right_before, wrong_before = {}, {}
PAST = {}   # question id -> (option, the earlier question it was the answer to)
past_wrong = []
for q in sorted(ARCH + qs, key=lambda q: (q['year'], q.get('num') or 0)):
    if not plain_opts(q) or (q['id'] in byid and q['id'] in QS):
        continue
    opts = [_norm(o) for o in q['options']]
    a = ANS[q['answer']]
    if q['id'] in byid:
        pr = [k for k, o in enumerate(opts) if len(o) >= 4 and o in right_before]
        if len(pr) == 1:
            PAST[q['id']] = (pr[0], right_before[opts[pr[0]]])
        past_wrong += [(q['id'], k) for k, o in enumerate(opts) if len(o) >= 4 and o in wrong_before and o not in right_before]
    for k, o in enumerate(opts):
        (right_before if k == a else wrong_before)[o] = {'q': q['id'], 'year': q['year']}
past = q_trick('past-answer', 'An option that was the answer to an earlier PYQ',
    'If one option is, word for word, the answer to an earlier PYQ (WTO, Western Ghats, Planning Commission…), it is the answer more often than a random pick.',
    [(byid[x], PAST[x][0]) for x in PAST],
    note='Tested on single-answer questions from 2011 where exactly one option was the correct answer to a PYQ from 1993 on, word for word '
         '(the 1993–2010 keys come from published archives). Number and code options are left out. Picking any option at random is right 25% of the time.')
pw = [(x, k) for x, k in past_wrong]
pw_hit = sum(ANS[byid[x]['answer']] == k for x, k in pw)
past['extra_line'] = (f'The other side: an option that earlier PYQs used only as a wrong choice was the answer {pw_hit} of {len(pw)} times '
                      f'({pct(pw_hit, len(pw))}%). Old distractors come back as distractors.')
past['found'] = True
for it in past['practice']:
    it['before'] = PAST[it['q']][1]
tricks.append(past)

# ------------------------------------------------ hand-checked examples
# The examples are picked automatically (newest first), but a clue word can turn up in a sense the trick is not about.
# These were read one by one; each list says which statements or questions to show, in order.
def _hit(tid, sel):
    """sel: (question id, words in the statement) -> that statement, if the trick flagged it"""
    qid, part = sel
    for x in S:
        if x['q'] == qid and part.lower() in x['text'].lower() and (qid, x['i']) in PRED[tid]:
            return x
    raise SystemExit(f'example not found for {tid}: {sel}')


def set_examples(tid, held=None, failed=None):
    t = TID_[tid]
    if held is not None:
        t['examples_held'] = [ex_item(_hit(tid, x)) for x in held]
    if failed is not None:
        t['examples_failed'] = [ex_item(_hit(tid, x)) for x in failed]


def drop_examples(tid, qids):
    t = TID_[tid]
    for k in ('examples_held', 'examples_failed'):
        t[k] = [e for e in t.get(k, []) if e['q'] not in qids]


def first_examples(tid, qids):
    t = TID_[tid]
    t['examples_held'].sort(key=lambda e: (e['q'] not in qids, qids.index(e['q']) if e['q'] in qids else 0))


TID_ = {t['id']: t for t in tricks}

# "cannot": Polity is where students are strongest, so show other subjects first, and say where it works and where it fails
set_examples('cannot',
    held=[('2023-A-053', 'Carbon fibres'), ('2020-A-003', 'MPLADS'), ('2018-A-012', 'deactivated'), ('2016-A-044', 'domesticated'), ('2020-A-001', 'metadata')],
    failed=[('2026-A-099', 'demand deposits'), ('2016-A-004', 'Payment Banks'), ('2021-A-081', 'Right to the City'), ('2012-A-003', 'NBA'), ('2020-A-001', 'contract with private')])
_cn = [x for x in S if (x['q'], x['i']) in PRED['cannot']]
def _grp(sub):
    g = [x for x in _cn if x['subject'] in sub]
    return sum(not x['true'] for x in g), len(g)
_pg, _eco, _oth = _grp({'Polity', 'Governance'}), _grp({'Economics'}), _grp({x['subject'] for x in _cn} - {'Polity', 'Governance', 'Economics'})
TID_['cannot']['extra_line'] = (
    f'Where it works: Polity and Governance, where {_pg[0]} of {_pg[1]} “cannot” statements were wrong (Aadhaar rules, MPLADS, citizenship, Lokpal). '
    f'Where it fails: Economics. Banking rules really do say “cannot” (NBFCs cannot accept demand deposits, payment banks cannot lend), '
    f'and {_eco[1] - _eco[0]} of {_eco[1]} such statements were true. In Science & Tech, Environment and International Relations it was wrong {_oth[0]} of {_oth[1]} times, too few to judge.')

# "originated in": only statements about where or from what something began
TID_['origin']['note'] = 'Counted when a statement says where, from what or through whom something began (originated in, traces its origin to, introduced by, founder of). Phrases such as “rivers of Himalayan origin” or “countries of labour origin and destination” are not origin claims and are left out.'

# a statement packed with facts: show the most packed ones
_dense_set = {(x['q'], x['i']) for x in dense}
_dk = sorted(dense, key=lambda x: (-facts(x['text']), -x['year']))
def _densest(lst, k=5):
    seen, out = set(), []
    for x in lst:
        if x['q'] not in seen and x['year'] >= 2019:
            seen.add(x['q'])
            out.append(ex_item(x))
        if len(out) == k:
            break
    return out


TID_['many-facts']['examples_held'] = _densest([x for x in _dk if not x['true']])
TID_['many-facts']['examples_failed'] = _densest([x for x in _dk if x['true']])

# same word in question and option: 2026 Q54 and Q59 share words only by chance, so they say nothing about the trick
drop_examples('word-association', {'2026-A-054', '2026-A-059'})

# exact numbers vs percentages: one rule, two tricks that do not clash
TID_['exact-data']['note'] = ('Counts exact years, dates, counts and amounts. Percentages are left out here: they have their own trick, “Statements with percentages are usually wrong”, '
    'which leans wrong clearly. Calculation questions, where the figures are worked out from numbers given in the question, are left out too.')
TID_['percentages']['note'] = ('Percentages lean wrong clearly. Other exact numbers (years, dates, counts) are not a sign either way: see “Exact years, dates and counts: no longer a sign”.')

# the option that looks different / the least-known option: one trick, tested two ways
_oh = TID_['odd-one-history']
_oo = TID_['odd-option']
_oo['claim'] = ('Don’t pick an option because it stands out: worded unlike the other three, or the one you have seen least in past papers (history). Both were the answer less often than a random pick.')
_oo['extra_line'] = (f'History, tested the second way: picking the option named least often across all PYQs was right {_oh["held"]} of {_oh["n"]} times. '
    'What does help in history is a real odd one out on a fact you know (country, region or period), or an option that was itself the answer to an earlier PYQ.')
tricks.remove(_oh)
del TID_['odd-one-history']

# ------------------------------------------------ plain titles
# What each trick is called on the page: plain words a first-time reader understands. Applied at the very end, to every
# copy of each title in the output (cards, marks, combinations, examples).
SIMPLE = {
    'extremes': '“Only”, “all”, “never” usually mean wrong',
    'soft-tone': '“May”, “can”, “generally” usually mean right',
    'many-facts': 'A statement packed with facts: no longer a sign',
    'geo-directions': 'North/south or east/west mix-ups: not a useful sign',
    'ministries': 'Who set it up or runs it: the wrong body is a common trap',
    'exact-data': 'Exact years, dates and counts: no longer a sign',
    'range-data': '“About” or “up to” does not mean right',
    'contradictory': 'Two statements that clash can’t both be right',
    'pair-count': 'In match-the-pairs, usually about two pairs are right',
    'endemic': '“Found only in” or “native to” is usually wrong',
    'best-describes': '“Which best describes”: the longest answer',
    'counter-question': '“There is no X” (outside polity): check the opposite',
    'odd-one-history': 'History: the least-known option is not the answer',
    'trend-words': '“Steadily rising” or “always falling” is wrong',
    'polity-offices': 'PM / President / Governor mix-ups: not a useful sign',
    'constitution-defines': '“The Constitution defines X” is often wrong',
    'polity-negative': 'Polity “not” or “does not”: not a useful sign',
    'polity-organic': 'Polity: a flat “no…” is often a real legal rule',
    'tech-can': 'New tech “can do X”: not a useful sign',
    'binding': '“Legally binding” international deals: often wrong',
    'soft-ir': 'Global bodies that “encourage” or “promote”: lean right',
    'favourites': 'UPSC’s favourite topics',
    'motto-theme': 'Mottos and themes are often wrong',
    'word-association': 'Same word in question and option: not a useful sign',
    'percentages': 'Statements with percentages are usually wrong',
    'membership': '“X is a member of Y”: no clear lean',
    'acts': 'A statement that names an Act: no clear lean',
    'superlatives': '“First”, “largest”, “highest”: not a useful sign',
    'examples': 'Statements with “such as” are often right',
    'origin': '“Originated in”, “introduced by”, “founder of”: often wrong',
    'connectors': 'Two facts joined by “while” or “but”: often wrong',
    'contemporaries': '“Lived at the same time”, “during the reign of”: often wrong',
    'imf-world-bank': 'Something credited to the IMF or World Bank: check it',
    'un-credit': 'Something credited to the UN: often wrong',
    'rbi-sebi': 'What RBI or SEBI regulates, issues or runs: often wrong',
    'mirror-options': 'Two options that differ by one word: the answer is often one of them',
    'eu': 'European Union as the answer',
    'tech-all': 'Uses of a new technology: “all of them” is often right',
    'option-count-3': 'A statement in 3 of the 4 options is probably right',
    'option-count-1': 'A statement in only 1 option is probably wrong',
    'long-statements': 'Long statements: not a useful sign',
    'shortest-option': 'The shortest option: not a useful sign',
    'odd-option': 'The option that looks different or least familiar is a trap',
    'term-a': '“What is this term about?”: picking (a) is not a useful sign',
    'helps': 'Statements saying something “helps” are usually right',
    'cannot': '“Cannot” statements lean wrong',
    'places-none': 'Matching places: “none” is often the answer',
    'detail-names': 'Full names and exact details: not a useful sign',
    'longest-name': 'The longest name in the options: not a useful sign',
    'past-answer': 'An old PYQ’s answer is often right again',
}
# ------------------------------------------------ tricks moved to High risk by hand
# Their overall numbers beat chance, but one rests on a single recent habit and the other has got clearly weaker,
# so they sit with the High-risk tricks and stay out of the working-trick sums.
RISKY = {
    'places-none': 'High risk: 8 of its 9 questions are from 2023–26, so it rests on a single recent habit of UPSC; in 2023–26 alone it was right 5 of 8 times. '
                   'Rule out the pairs you know first, and lean to “none” only when you are left unsure.',
    'tech-all': 'High risk: it was right 5 of 6 times in 2015–18 but 7 of 15 times since 2019. That still beats 25%, but it now fails more often than it works, as UPSC mixes made-up uses into the list. '
                'Check every use you know before picking “all of them”.',
}
# option (a) in term questions: right 35 of 96 times since 2011, but 5 of 38 in 1993-2010, the worst letter of the four. A letter
# lean that flips between periods is luck, and it would contradict "never pick a letter" further down the page.
_sg = [q for q in ARCH if sum(bool(META_OPT.search(o)) for o in q['options']) < 3 and sum(bool(CODE_OPT.match(o)) for o in q['options']) < 2
       and sum(bool(NUM_OPT.match(o)) for o in q['options']) < 3 and not re.search(r'consider the following|match list|assertion', q['stem'], re.I)]
_ta = [q['answer'] for q in _sg if all(len(o.split()) >= 5 for o in q['options']) and len(q['stem']) < 260 and not WHO_Q.search(q['stem'])
       and (TERM.search(q['stem']) or QUOTED.search(q['stem']))]
TID_ = {t['id']: t for t in tricks}
TID_['term-a']['verdict'] = 'weak'
TID_['term-a']['verdict_note'] = (f'Looks good since 2011, but in the 1993–2010 papers (a) was right only {_ta.count("a")} of {len(_ta)} times in the same kind of question, the worst letter of the four. '
                                  'A lean that flips like that is luck. Don’t pick by letter.')
_sh = [(q, shortest(q)) for q in _sg]
_sh = [ANS[q['answer']] == k for q, k in _sh if k is not None]
TID_['shortest-option']['extra_line'] = f'In the 1993–2010 papers it was right {sum(_sh)} of {len(_sh)} times ({pct(sum(_sh), len(_sh))}%), no better than a random pick, so the small edge since 2011 looks like luck.'
_tw0 = [ANS[q['answer']] in twins(q) for q in _sg if twins(q)]
TID_['mirror-options']['extra_line'] = f'In the 1993–2010 papers the answer was one of the pair {sum(_tw0)} of {len(_tw0)} times ({pct(sum(_tw0), len(_tw0))}%), a smaller lean the same way.'
# two statements that say opposite things can't both be true: logic, not a habit of UPSC, so few cases don't make it a gamble
# polity was taken out of this one after seeing that it fails there, so its score is a little flattering: keep it a tie-breaker
TID_['counter-question']['verdict'] = 'useful'
TID_['contradictory']['verdict'] = 'useful'
TID_['contradictory']['verdict_note'] = ('This one is logic, not a guess: if two statements really are opposites, an option that calls both correct must be wrong. '
                                         'Make sure they truly clash, and remember that both can still be wrong. It just comes up rarely.')
for t in tricks:
    if t['verdict'] in ('strong', 'useful', 'signal') and faded(t):
        t['verdict'] = 'weak'
        by = t['by_year'][2:]
        n_, h_ = sum(b['n'] for b in by), sum(b['held'] for b in by)
        t['verdict_note'] = (f'It used to lean this way, but not any more: right {h_} of {n_} times since 2019 ({round(100 * h_ / n_)}%) and {by[1]["held"]} of {by[1]["n"]} since 2023 '
                             f'({round(by[1]["rate"])}%), against {round(t["base"])}% without the trick.')
    # these cards state a popular claim that the data did not back: the page labels it as the claim we tested
    if t['verdict'] in ('weak', 'fails') and t['id'] not in ('acts', 'odd-option') or t['id'] == 'geo-directions':
        t['tested_claim'] = True
for t in tricks:
    if t['id'] in RISKY:
        t['verdict'] = 'too-few'
        t['verdict_note'] = RISKY[t['id']]


# ------------------------------------------------ combining tricks
TID = {t['id']: t for t in tricks}
truth = {(x['q'], x['i']): x['true'] for x in S}
textof = {(x['q'], x['i']): x for x in S}
WORK = [t['id'] for t in tricks if t['verdict'] in ('strong', 'useful') and PRED.get(t['id'])]
WORDING = [t for t in WORK if not t.startswith('option-count')]
STRONG = [t for t in WORK if TID[t]['verdict'] == 'strong']


def merged(ids):
    perq = collections.defaultdict(dict)
    for tid in ids:
        for (q, i), v in PRED[tid].items():
            d = perq[q]
            if i in d and d[i] != v:
                d[i] = None
            elif i not in d:
                d[i] = v
    return {q: {i: v for i, v in d.items() if v is not None} for q, d in perq.items()}


def cut_all(ids):
    c = collections.Counter()
    for q, d in merged(ids).items():
        e = eliminate(q, d)
        if e:
            c[e] += 1
    return {'questions': sum(c.values()), **{k: c[k] for k in ('decisive', 'narrowed', 'misled')}}


def score(ids, k=1, example=None):
    right = tried = 0
    for q, d in sorted(merged(ids).items(), key=lambda x: (-byid[x[0]]['year'], x[0])):
        r = QS[q]
        if r['kind'] not in ('statements', 'pairs') or len(d) < k:
            continue
        sets = [option_set(o, r['n']) for o in byid[q]['options']]
        sc = [sum(1 if (((i + 1) in st) != r['neg']) == v else -1 for i, v in d.items()) for st in sets]
        m = max(sc)
        if sc.count(m) > 1:
            continue
        tried += 1
        ok = sc.index(m) == ANS[byid[q]['answer']]
        right += ok
        # a worked example: right answer, two or more statements flagged, at least one option cut by cutting would be wrong-free
        if example is not None and not example and ok and len(d) >= 2 and r['kind'] == 'statements' and not r['neg']:
            who = {i: [TID[t]['title'] for t in ids if (q, i) in PRED[t] and PRED[t][(q, i)] == v] for i, v in d.items()}
            example.update({'q': q, 'year': byid[q]['year'], 'flags': [{'i': i, 'text': textof[(q, i)]['text'], 'says': v, 'by': who[i][:1], 'true': truth[(q, i)]} for i, v in sorted(d.items())],
                            'options': [{'text': o, 'score': sc[j]} for j, o in enumerate(byid[q]['options'])], 'answer': ANS[byid[q]['answer']]})
    return {'questions': tried, 'right': right, 'rate': pct(right, tried)}


combine = {
    'cut': cut_all(WORK),
    'cut_wording': cut_all(WORDING),
    'score_wording': score(WORDING, example=(EX := {})),
    'score_strong2': score(STRONG, 2),
    'score_strong': score(STRONG),
    'tricks': [TID[t]['title'] for t in WORDING],
}
combine['example'] = EX

# when two tricks disagree about one statement: which one was right
TRUE_T = [t for t in PRED if PRED[t] and TID[t]['predicts'] == 'correct']
FALSE_T = [t for t in PRED if PRED[t] and TID[t]['predicts'] == 'wrong']
INTEREST = set(WORK)
fights = []
for a in TRUE_T:
    for b in FALSE_T:
        if a not in INTEREST or b not in INTEREST:
            continue
        both = sorted(set(PRED[a]) & set(PRED[b]), key=lambda k: -byid[k[0]]['year'])
        if len(both) < 8:
            continue
        f = sum(not truth[k] for k in both)
        win_false = f * 2 > len(both)
        ex = next((k for k in both if (not truth[k]) == win_false), None)
        fights.append({'true_trick': TID[a]['title'], 'false_trick': TID[b]['title'], 'n': len(both),
                       'winner': 'false' if win_false else 'true', 'won': f if win_false else len(both) - f,
                       'rate': pct(f if win_false else len(both) - f, len(both)),
                       'example': ex and {'q': ex[0], 'year': byid[ex[0]]['year'], 'text': textof[ex]['text'], 'true': truth[ex]}})
fights.sort(key=lambda r: -r['n'])
combine['fights'] = fights
# a word trick says wrong, yet the statement sits in three of the four options
_oc = {k for t in WORDING for k, v in PRED[t].items() if not v and freq.get(k) == 3}
combine['word_vs_count'] = {'n': len(_oc), 'true': sum(truth[k] for k in _oc)}


def fair(ids):
    """cut and score on the SAME questions, both guessing at random among what they leave (all four if cutting leaves none)"""
    out = {k: collections.Counter() for k in ('one', 'more', 'all')}
    for q, d in merged(ids).items():
        r = QS[q]
        if r['kind'] not in ('statements', 'pairs') or not d:
            continue
        sets, ans = [option_set(o, r['n']) for o in byid[q]['options']], ANS[byid[q]['answer']]
        agrees = [[(((i + 1) in st) != r['neg']) == v for i, v in d.items()] for st in sets]
        cut = [k for k, a in enumerate(agrees) if all(a)]
        top = max(sum(a) for a in agrees)
        best = [k for k, a in enumerate(agrees) if sum(a) == top]
        for g in ('one' if len(d) == 1 else 'more', 'all'):
            c = out[g]
            c['n'] += 1
            c['cut'] += (ans in cut) / len(cut) if cut else 0.25
            c['score'] += (ans in best) / len(best)
            c['cut_lost'] += ans not in cut
            c['score_lost'] += ans not in best
            c['cut_none'] += not cut
    return {g: {'n': c['n'], 'cut': pct(c['cut'], c['n']), 'score': pct(c['score'], c['n']), 'cut_lost': c['cut_lost'], 'score_lost': c['score_lost'], 'cut_none': c['cut_none']} for g, c in out.items()}


combine['fair'] = fair(WORDING)

# how often several working tricks land on the same statement / question, whether they agree, and how that went
flags_at = collections.defaultdict(list)   # (question, statement) -> [(trick id, predicted truth)]
# the two option-counting tricks are left out here: they flag most statements, and they are right 75% of the time by chance alone,
# so mixing them in makes every number look better than the tricks are
for tid in WORDING:
    for k, v in PRED[tid].items():
        flags_at[k].append((tid, v))
stq = [q for q, r in QS.items() if r['kind'] in ('statements', 'pairs') and r.get('items')]
q_tricks = collections.defaultdict(set)
for (q, i), lst in flags_at.items():
    for tid, _ in lst:
        q_tricks[q].add(tid)
one = [k for k, l in flags_at.items() if len(l) == 1]
agree = [k for k, l in flags_at.items() if len(l) >= 2 and len({v for _, v in l}) == 1]
clash = [k for k, l in flags_at.items() if len({v for _, v in l}) == 2]


def held(k):
    return flags_at[k][0][1] == truth[k]


def per_period(keys, ok):
    out = []
    for a, b in PERIODS:
        got = [ok(k) for k in keys if a <= byid[k[0]]['year'] <= b]
        out.append({'from': a, 'to': b, 'n': len(got), 'held': sum(got), 'rate': pct(sum(got), len(got)) if got else None})
    return out


# tricks whose pattern needs the whole sentence to decide (a global body and a soft verb, say): highlight only the key words
CLUE_WORDS = {
    'binding': rx(r'\b(legally )?(non-)?binding\b'),
    'soft-ir': rx(r'\b(encourag|promot|influenc|inspir|facilitat|aims? to|seeks? to|voluntary|non-binding|advisory|recommend)\w*'),
    'imf-world-bank': rx(r'\b(IMF|International Monetary Fund|World Bank)\b'),
    'un-credit': rx(r'(?-i:\b(United Nations( [A-Z]\w+)*|UN( [A-Z]\w+)*|UNEP|UNESCO|UNDP|UNFCCC)\b)'),
    'rbi-sebi': rx(r'\b(RBI|Reserve Bank( of India)?|SEBI|Securities and Exchange Board( of India)?)\b'),
}


def clue(tid, text):
    """the words in this statement that set the trick off, as written (empty for tricks without a word pattern)"""
    pat = CLUE_WORDS.get(tid) or REGEX.get(tid) or globals().get('MARK', {}).get(tid)
    if not pat:
        return []
    out = []
    for m in pat.finditer(text):
        w = m.group(0).strip()
        if w and w not in out:
            out.append(w)
    return out[:3]


def flag_ex(k, lst=None):
    lst = lst or flags_at[k]
    return {'q': k[0], 'year': byid[k[0]]['year'], 'text': textof[k]['text'], 'true': truth[k],
            'by': [{'trick': TID[t]['title'], 'says': v, 'clue': clue(t, textof[k]['text'])} for t, v in lst]}


newest = lambda keys: sorted(keys, key=lambda k: (-byid[k[0]]['year'], byid[k[0]]['num'], k[1]))
ag_right = [k for k in newest(agree) if held(k)]
ag_wrong = [k for k in newest(agree) if not held(k)]
# a clash: prefer one where the "true" side won, to show lean-true as the tie-break
cl = newest(clash)
cl_ex = next((k for k in cl if truth[k]), cl[0] if cl else None)
cov = []
for a, b in PERIODS:
    qq = [q for q in stq if a <= byid[q]['year'] <= b]
    cov.append({'from': a, 'to': b, 'questions': len(qq), 'one': sum(len(q_tricks[q]) >= 1 for q in qq), 'two': sum(len(q_tricks[q]) >= 2 for q in qq)})
combine['overlap'] = {
    'statement_questions': len(stq),
    'q_one': sum(len(q_tricks[q]) >= 1 for q in stq), 'q_two': sum(len(q_tricks[q]) >= 2 for q in stq), 'q_three': sum(len(q_tricks[q]) >= 3 for q in stq),
    'one': {'n': len(one), 'held': sum(held(k) for k in one), 'rate': pct(sum(held(k) for k in one), len(one)), 'by_year': per_period(one, held)},
    'agree': {'n': len(agree), 'held': sum(held(k) for k in agree), 'rate': pct(sum(held(k) for k in agree), len(agree)), 'by_year': per_period(agree, held)},
    'clash': {'n': len(clash), 'true': sum(truth[k] for k in clash), 'rate_true': pct(sum(truth[k] for k in clash), len(clash))},
    'coverage': cov,
    'ex_agree_right': [flag_ex(k) for k in ag_right[:2]],
    'ex_agree_wrong': [flag_ex(k) for k in ag_wrong[:2]],
    'ex_clash': [flag_ex(cl_ex)] if cl_ex else [],
}
# scoring the options, by period
sc_rows = []
for q, d in merged(WORDING).items():
    r = QS[q]
    if r['kind'] not in ('statements', 'pairs') or not d:
        continue
    sets = [option_set(o, r['n']) for o in byid[q]['options']]
    sc = [sum(1 if (((i + 1) in st) != r['neg']) == v else -1 for i, v in d.items()) for st in sets]
    if sc.count(max(sc)) == 1:
        sc_rows.append((byid[q]['year'], sc.index(max(sc)) == ANS[byid[q]['answer']]))
combine['score_by_year'] = by_period(sc_rows)

# step-by-step worked examples: the same question done both ways (cut with every trick, then score the options)
def walk_case(q, ids):
    r, qq = QS[q], byid[q]
    raw = collections.defaultdict(list)   # statement -> [(trick title, says)]
    for tid in ids:
        for (qid, i), v in PRED[tid].items():
            if qid == q:
                raw[i].append((tid, v))
    d = merged(ids).get(q, {})
    sets = [option_set(o, r['n']) for o in qq['options']]
    says_of = lambda st, i: ((i + 1) in st) != r['neg']   # does this option treat statement i as correct?
    sc = [sum(1 if says_of(st, i) == v else -1 for i, v in d.items()) for st in sets]
    cut = [any(says_of(st, i) != v for i, v in d.items()) for st in sets]
    m = max(sc)
    return {'q': q, 'year': qq['year'], 'neg': r['neg'], 'kind': r['kind'], 'stem': (qq.get('stem') or '').strip().split('\n')[0][:220],
            'flags': [{'i': i, 'text': textof[(q, i)]['text'], 'by': [{'trick': TID[t]['title'], 'says': v, 'clue': clue(t, textof[(q, i)]['text'])} for t, v in raw[i]],
                       'clash': i not in d, 'true': truth[(q, i)]} for i in sorted(raw)],
            'options': [{'text': o, 'score': sc[j], 'cut': cut[j], 'says': {str(i): says_of(sets[j], i) for i in sorted(raw)}}
                        for j, o in enumerate(qq['options'])],
            'answer': ANS[qq['answer']], 'pick': sc.index(m) if sc.count(m) == 1 else None, 'cut_result': eliminate(q, d)}


walks, used = [], set()
cands = sorted(merged(WORDING), key=lambda q: (-byid[q]['year'], byid[q]['num']))
cands = [q for q in cands if QS[q]['kind'] in ('statements', 'pairs')]
want = [
    ('simple', 'Two statements, two tricks',
     lambda w: w['cut_result'] == 'decisive' and w['pick'] == w['answer'] and len(w['flags']) == 2 and not w['neg']
     and not any(f['clash'] for f in w['flags']) and len(w['options'][0]['says']) == 2),
    ('cut-fails', 'Cutting leaves a wrong option; scoring finds the answer',
     lambda w: w['cut_result'] == 'misled' and w['pick'] == w['answer'] and len(w['flags']) >= 2 and not w['neg']
     and not all(o['cut'] for o in w['options'])),
    ('cut-empty', 'Cutting crosses out all four options',
     lambda w: w['cut_result'] == 'misled' and w['pick'] == w['answer'] and len(w['flags']) >= 2 and not w['neg']
     and all(o['cut'] for o in w['options'])),
    ('three', 'Every statement flagged, by different tricks',
     lambda w: w['pick'] == w['answer'] and len([f for f in w['flags'] if not f['clash']]) >= 3 and not w['neg']
     and len({b['trick'] for f in w['flags'] for b in f['by']}) >= 2),
    ('clash', 'Two tricks disagree on one statement',
     lambda w: w['pick'] == w['answer'] and any(f['clash'] for f in w['flags']) and any(not f['clash'] for f in w['flags'])),
    ('neg', 'A “NOT correct” question: flip it',
     lambda w: w['neg'] and w['pick'] == w['answer'] and len(w['flags']) >= 2),
    ('miss', 'When scoring gets it wrong',
     lambda w: w['pick'] is not None and w['pick'] != w['answer'] and len(w['flags']) >= 2 and not w['neg']),
]
for tag, head, ok in want:
    for q in cands:
        if q in used:
            continue
        w = walk_case(q, WORDING)
        if ok(w):
            walks.append({'tag': tag, 'head': head, **w})
            used.add(q)
            break
combine['walks'] = walks

# can tricks alone still leave you with positive marks? +2 right, -2/3 wrong (one third of 2 marks)
RIGHT, WRONG = 2, 2 / 3
GROUPS = {'use': ('strong', 'useful'), 'careful': ('signal',), 'skip': ('weak', 'fails'), 'unclear': ('too-few',)}


def expected(ids, how, subject=None):
    """For each statement question these tricks flag: the chance of being right if you cut (or score) with them and
    then pick at random among what is left."""
    n = p = 0.0
    for q, d in merged(ids).items():
        r = QS[q]
        if r['kind'] not in ('statements', 'pairs') or not d or (subject and byid[q]['subject'] != subject):
            continue
        sets = [option_set(o, r['n']) for o in byid[q]['options']]
        says_of = lambda st, i: ((i + 1) in st) != r['neg']
        if how == 'cut':
            left = [k for k, st in enumerate(sets) if all(says_of(st, i) == v for i, v in d.items())]
        else:
            sc = [sum(1 if says_of(st, i) == v else -1 for i, v in d.items()) for st in sets]
            left = [k for k, s in enumerate(sc) if s == max(sc)]
        if not left:
            continue   # the tricks rule out every option: no answer, no marks either way
        n += 1
        p += (ANS[byid[q]['answer']] in left) / len(left)
    return n, p


def marks(n, p):
    return {'questions': int(n), 'right': round(p, 1), 'rate': pct(p, n) if n else None,
            'per10': round(10 * (RIGHT * p - WRONG * (n - p)) / n, 2) if n else None}


ev = {}
for g, vs in GROUPS.items():
    ids = [t['id'] for t in tricks if t['verdict'] in vs and PRED.get(t['id'])]
    ev[g] = {'tricks': len(ids), 'cut': marks(*expected(ids, 'cut')), 'score': marks(*expected(ids, 'score'))}


def _count_of(opt, n):
    o = opt.strip().lower()
    if re.match(r'^(none|no )', o):
        return 0
    if re.match(r'^all\b', o):
        return n
    w = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6}
    m = re.search(r'\b(\d|one|two|three|four|five|six)\b', o)
    return (int(m.group(1)) if m.group(1).isdigit() else w[m.group(1)]) if m else None


def _pick(left, q):
    # chance of being right if you pick at random among the options left
    return (ANS[byid[q]['answer']] in left) / len(left) if left else None


# tricks that are not about one statement being true or false: the same marks sum, done their own way
SPECIAL_MARKS = {'pair-count': [], 'contradictory': []}
for q, r in QS.items():
    if r['kind'] not in ('pairs', 'pairs-count') or CLAIM7.get(r['n']) is None:
        continue
    want = CLAIM7[r['n']]
    if False:
        continue
    opts = byid[q]['options']
    if r['kind'] == 'pairs-count':
        left = [k for k, o in enumerate(opts) if _count_of(o, r['n']) == want]   # mark the "only two" option
    else:
        left = [k for k, o in enumerate(opts) if len(option_set(o, r['n']) or ()) == want]   # keep the codes with two pairs
    x = _pick(left, q)
    if x is not None:
        SPECIAL_MARKS['pair-count'].append((q, x))
for q in sorted({c['q'] for c in contra}):
    r = QS[q]
    its = [x[0] for x in r['items']]
    clash = [(its.index(c['a']) + 1, its.index(c['b']) + 1) for c in contra if c['q'] == q]
    sets = [option_set(o, r['n']) or set() for o in byid[q]['options']]
    says = lambda st, i: (i in st) != r['neg']
    left = [k for k, st in enumerate(sets) if not any(says(st, i) and says(st, j) for i, j in clash)]   # cut "both correct"
    x = _pick(left, q)
    if x is not None:
        SPECIAL_MARKS['contradictory'].append((q, x))

per_trick = []
for t in tricks:
    g = next(k for k, vs in GROUPS.items() if t['verdict'] in vs)
    if not t.get('n'):
        continue
    if t['id'] in SPECIAL_MARKS:
        recs = SPECIAL_MARKS[t['id']]
        n, p = len(recs), sum(x for _, x in recs)
    elif PRED.get(t['id']):
        n, p = expected([t['id']], 'cut')
    elif t.get('unit') == 'questions':
        # option-picking tricks: you mark the option the trick picks (a pair trick leaves two: pick one of them)
        n, p = t['n'], t['held'] / (2 if t.get('predicts') == 'one of the pair' else 1)
    else:
        continue
    if n:
        # the same sum inside each subject (only subjects where the trick fired at least 3 times)
        subj = []
        if t['id'] in SPECIAL_MARKS:
            for sub in sorted({byid[q]['subject'] for q, _ in SPECIAL_MARKS[t['id']]}):
                rs = [x for q, x in SPECIAL_MARKS[t['id']] if byid[q]['subject'] == sub]
                if len(rs) >= 3 and sub != 'Misc':
                    subj.append({'subject': sub, **marks(len(rs), sum(rs))})
        elif PRED.get(t['id']):
            for sub in sorted({byid[q]['subject'] for q, _ in PRED[t['id']]}):
                sn, sp = expected([t['id']], 'cut', sub)
                if sn >= 3 and sub != 'Misc':
                    subj.append({'subject': sub, **marks(sn, sp)})
        elif t.get('unit') == 'questions':
            for s_, sn, sr in t.get('by_subject') or []:
                if sn >= 3 and s_ != 'Misc':
                    subj.append({'subject': s_, **marks(sn, sn * sr / 100 / (2 if t.get('predicts') == 'one of the pair' else 1))})
        subj.sort(key=lambda x: -(x['per10'] or 0))
        per_trick.append({'id': t['id'], 'trick': t['title'], 'group': g, **marks(n, p), 'by_subject': subj})
per_trick.sort(key=lambda x: -(x['per10'] or 0))
combine['marks'] = {'right': RIGHT, 'wrong': round(WRONG, 2), 'groups': ev, 'per_trick': per_trick}

# the same, subject by subject (subjects with too few flagged questions are folded into "Other subjects")
SUBJ = [x for x, _ in collections.Counter(byid[q]['subject'] for q in QS if QS[q]['kind'] in ('statements', 'pairs')).most_common()]
by_subject = []
for sub in SUBJ:
    row = {'subject': sub}
    for g, vs in GROUPS.items():
        ids = [t['id'] for t in tricks if t['verdict'] in vs and PRED.get(t['id'])]
        row[g] = marks(*expected(ids, 'cut', sub))
    if sum(row[g]['questions'] for g in GROUPS) >= 10:
        by_subject.append(row)
combine['marks']['by_subject'] = by_subject

# knowledge instead of tricks: if you are sure about some statements, how many options are left, and what is that worth?
def guess_marks(p):
    return round(10 * (RIGHT * p - WRONG * (1 - p)), 2)


import itertools
know = []    # by number of statements in the question, and how many of them you are sure about
know_q = collections.defaultdict(dict)   # (format, n, k) -> {'p': chances}
outright = collections.defaultdict(lambda: [0, 0])                       # (n, k) -> [answer found outright, tries]
by_subj_k1 = collections.defaultdict(list)
for q, r in QS.items():
    qq = byid[q]
    if r['kind'] in ('statements', 'pairs'):
        n = r['n']
        sets = [option_set(o, n) for o in qq['options']]
        if any(st is None for st in sets) or n < 2 or n > 4:
            continue
        tru = {i: v for i, (_, v) in enumerate(r['items'])}
        says_of = lambda st, i: ((i + 1) in st) != r['neg']
        fmt = 'which'
    elif r['kind'] in ('count', 'pairs-count'):
        n = r['n']
        cnt = [count_option(o, n) for o in qq['options']]
        if any(c is None for c in cnt) or n < 2 or n > 4 or len(r.get('items', [])) != n:
            continue
        tru = {i: v for i, (_, v) in enumerate(r['items'])}
        fmt = 'howmany'
    else:
        continue
    ans = ANS[qq['answer']]
    for k in range(0, n):
        for known in itertools.combinations(range(n), k):
            if fmt == 'which':
                left = [j for j, st in enumerate(sets) if all(says_of(st, i) == tru[i] for i in known)]
            else:
                t_known = sum(tru[i] for i in known)
                left = [j for j, c in enumerate(cnt) if t_known <= c <= t_known + (n - k)]
            if ans not in left:
                continue
            know_q[(fmt, n, k)]['p'] = know_q[(fmt, n, k)].get('p', []) + [1 / len(left)]
            o = outright[(fmt, n, k)]
            o[0] += len(left) == 1
            o[1] += 1
            if fmt == 'which' and k == 1:
                by_subj_k1[qq['subject']].append(1 / len(left))
for (fmt, n, k), dd in sorted(know_q.items()):
    ps = dd['p']
    p = sum(ps) / len(ps)
    know.append({'format': fmt, 'n': n, 'known': k, 'tries': len(ps), 'chance': pct(p, 1), 'per10': guess_marks(p),
                 'outright': pct(outright[(fmt, n, k)][0], outright[(fmt, n, k)][1])})
combine['knowledge'] = {
    'rows': know,
    'options_out': [{'out': k, 'chance': pct(1 / (4 - k), 1), 'per10': guess_marks(1 / (4 - k))} for k in range(4)],
    'by_subject_one': sorted([{'subject': sb, 'tries': len(v), 'chance': pct(sum(v) / len(v), 1), 'per10': guess_marks(sum(v) / len(v))}
                              for sb, v in by_subj_k1.items() if len(v) >= 30], key=lambda x: -x['chance']),
}

# knowledge + "lean true": you are sure of some statements and call every other statement true (or, to compare, false).
# Of the options that agree with what you know, mark the one that calls the most of the other statements true (or
# false); a tie means a random pick among the tied options. Every way of knowing k of n statements is tried.
FILL = ('true', 'false', 'random')


def fill_pick(left, lean):
    """left: [(option index, how many of the unknown statements it calls true)]; returns the options you'd pick between."""
    if lean == 'random':
        return [j for j, _ in left]
    best = max(t for _, t in left) if lean == 'true' else min(t for _, t in left)
    return [j for j, t in left if t == best]


fill_rows = collections.defaultdict(lambda: {x: [] for x in FILL})          # (fmt, n, k) -> lean -> chances
fill_k = collections.defaultdict(lambda: {x: [] for x in FILL})             # (fmt, k) -> lean -> chances, all n together
fill_subj = collections.defaultdict(lambda: {x: [] for x in FILL})          # subject -> ... (which, sure of 1)
fill_year = collections.defaultdict(lambda: {x: [] for x in FILL})          # period start -> ... (which, sure of 1 or more)
fill_allt = collections.Counter()                                           # unknown statements all true? (which, k>=1)
fill_ex = []
for q, r in QS.items():
    qq = byid[q]
    if r['kind'] in ('statements', 'pairs'):
        n = r['n']
        sets = [option_set(o, n) for o in qq['options']]
        if any(st is None for st in sets) or n < 2 or n > 4:
            continue
        tru = {i: v for i, (_, v) in enumerate(r['items'])}
        says_of = lambda st, i: ((i + 1) in st) != r['neg']
        fmt = 'which'
    elif r['kind'] in ('count', 'pairs-count'):
        n = r['n']
        cnt = [count_option(o, n) for o in qq['options']]
        if any(c is None for c in cnt) or n < 2 or n > 4 or len(r.get('items', [])) != n:
            continue
        tru = {i: v for i, (_, v) in enumerate(r['items'])}
        fmt = 'howmany'
    else:
        continue
    ans = ANS[qq['answer']]
    for k in range(0, n):
        for known in itertools.combinations(range(n), k):
            unk = [i for i in range(n) if i not in known]
            if fmt == 'which':
                left = [(j, sum(says_of(st, i) for i in unk)) for j, st in enumerate(sets) if all(says_of(st, i) == tru[i] for i in known)]
            else:
                t_known = sum(tru[i] for i in known)
                left = [(j, c - t_known) for j, c in enumerate(cnt) if t_known <= c <= t_known + len(unk)]
            if not any(j == ans for j, _ in left):
                continue
            for lean in FILL:
                pk = fill_pick(left, lean)
                ch = (ans in pk) / len(pk)
                fill_rows[(fmt, n, k)][lean].append(ch)
                fill_k[(fmt, min(k, 2))][lean].append(ch)
                if fmt == 'which' and k == 1:
                    fill_subj[qq['subject']][lean].append(ch)
                if fmt == 'which' and k >= 1:
                    fill_year[2011 + (qq['year'] - 2011) // 4 * 4][lean].append(ch)
            if fmt == 'which' and k >= 1:
                fill_allt[all(tru[i] for i in unk)] += 1
                pt = fill_pick(left, 'true')
                if k == 1 and n == 3 and len(left) > 1 and len(fill_ex) < 40 and not r['neg']:
                    fill_ex.append({'q': q, 'year': qq['year'], 'known': known[0], 'left': [j for j, _ in left], 'pick': pt,
                                    'right': ans in pt and len(pt) == 1})


def fill_stat(d):
    out = {}
    for lean in FILL:
        ps = d[lean]
        p = sum(ps) / len(ps) if ps else 0
        out[lean] = {'chance': pct(p, 1), 'per10': guess_marks(p)}
    out['tries'] = len(d['true'])
    return out


fill = {
    # "how many" questions are left out here: their key gives only the count, so the statement-by-statement truth is
    # known mostly when all or none are correct, which would flatter "call the rest true". They get their own check below.
    'rows': [{'format': f, 'n': n, 'known': k, **fill_stat(d)} for (f, n, k), d in sorted(fill_rows.items()) if len(d['true']) >= 20 and f == 'which'],
    'by_known': [{'format': f, 'known': k, **fill_stat(d)} for (f, k), d in sorted(fill_k.items()) if f == 'which'],
    'by_subject': sorted([{'subject': sb, **fill_stat(d)} for sb, d in fill_subj.items() if len(d['true']) >= 30],
                         key=lambda x: -x['true']['per10']),
    'by_year': [{'from': y, 'to': min(y + 3, 2026), **fill_stat(d)} for y, d in sorted(fill_year.items())],
    'rest_all_true': pct(fill_allt[True], sum(fill_allt.values())),
}
# one worked example where leaning true picks the answer among the options your one sure fact leaves, and one where it doesn't
ex_ok = next((e for e in sorted(fill_ex, key=lambda e: -e['year']) if e['right']), None)
ex_bad = next((e for e in sorted(fill_ex, key=lambda e: -e['year']) if not (e['pick'] and ANS[byid[e['q']]['answer']] in e['pick'])), None)
fill['examples'] = []
for e, ok in ((ex_ok, True), (ex_bad, False)):
    if not e:
        continue
    q, r = byid[e['q']], QS[e['q']]
    fill['examples'].append({'q': e['q'], 'year': e['year'], 'ok': ok, 'stem': r.get('stem', '') or q['stem'].split('\n')[0],
                             'statements': [{'text': t, 'true': v} for t, v in r['items']], 'options': q['options'],
                             'known': e['known'], 'left': e['left'], 'pick': e['pick'], 'answer': ANS[q['answer']]})
# "how many are correct" questions: the key gives only the count, so check every one of them for the top count
hm = collections.defaultdict(lambda: [0, 0, 0])   # n -> [questions, answer is "all n", answer is the top count offered]
hm_dist = collections.defaultdict(collections.Counter)   # n -> answer count -> questions
hm_year = collections.defaultdict(lambda: [0, 0])
for q, r in QS.items():
    if r['kind'] not in ('count', 'pairs-count'):
        continue
    qq = byid[q]
    n = r['n']
    cnt = [count_option(o, n) for o in qq['options']]
    if any(c is None for c in cnt) or not 2 <= n <= 5:
        continue
    a = cnt[ANS[qq['answer']]]
    hm[n][0] += 1
    hm_dist[n][a] += 1
    hm[n][1] += a == n
    hm[n][2] += a == max(cnt)
    y = 2011 + (qq['year'] - 2011) // 4 * 4
    hm_year[y][0] += 1
    hm_year[y][1] += a == max(cnt)
tot = [sum(v[i] for v in hm.values()) for i in range(3)]
fill['howmany_all'] = {
    'questions': tot[0], 'all': pct(tot[1], tot[0]), 'top': pct(tot[2], tot[0]), 'top_n': tot[2], 'top_per10': guess_marks(tot[2] / tot[0]) if tot[0] else None,
    'by_n': [{'n': n, 'questions': v[0], 'all': pct(v[1], v[0]), 'top': pct(v[2], v[0]), 'per10': guess_marks(v[2] / v[0]),
              'dist': [[c, hm_dist[n][c]] for c in range(n + 1)]} for n, v in sorted(hm.items()) if v[0] >= 5],
    'by_year': [{'from': y, 'to': min(y + 3, 2026), 'questions': v[0], 'top': pct(v[1], v[0]), 'per10': guess_marks(v[1] / v[0])} for y, v in sorted(hm_year.items())],
}
combine['knowledge']['fill'] = fill

# knowledge plus gut feel: you are sure of some statements, and for each of the others you go with your feel, which is right
# a share p of the time (0.5 = a coin flip). You mark the option that agrees with the most of your calls. Does that earn marks?
FEEL = [0.5, 0.6, 0.7, 0.8, 0.9]
feel_k = collections.defaultdict(lambda: collections.defaultdict(list))      # min(k, 2) -> p -> chances
feel_subj = collections.defaultdict(lambda: collections.defaultdict(list))   # subject -> p -> chances (k = 0, the usual case)
for q, r in QS.items():
    if r['kind'] not in ('statements', 'pairs'):
        continue
    qq = byid[q]
    n = r['n']
    sets = [option_set(o, n) for o in qq['options']]
    if any(st is None for st in sets) or n < 2 or n > 4:
        continue
    tru = {i: v for i, (_, v) in enumerate(r['items'])}
    says_of = lambda st, i: ((i + 1) in st) != r['neg']
    ans = ANS[qq['answer']]
    for k in range(0, n):
        for known in itertools.combinations(range(n), k):
            unk = [i for i in range(n) if i not in known]
            left = [j for j, st in enumerate(sets) if all(says_of(st, i) == tru[i] for i in known)]
            if ans not in left:
                continue
            for p in FEEL:
                ch = 0.0
                for hits in itertools.product((True, False), repeat=len(unk)):
                    w = 1.0
                    call = {}
                    for i, h in zip(unk, hits):
                        w *= p if h else 1 - p
                        call[i] = tru[i] if h else not tru[i]
                    miss = {j: sum(says_of(sets[j], i) != call[i] for i in unk) for j in left}
                    best = min(miss.values())
                    pk = [j for j in left if miss[j] == best]
                    ch += w * (ans in pk) / len(pk)
                feel_k[min(k, 2)][p].append(ch)
                if k == 0:
                    feel_subj[qq['subject']][p].append(ch)


def feel_row(d):
    out = {'tries': len(d[FEEL[0]])}
    for p in FEEL:
        c = sum(d[p]) / len(d[p])
        out[str(int(p * 100))] = {'chance': pct(c, 1), 'per10': guess_marks(c)}
    return out


combine['knowledge']['feel'] = {
    'levels': [int(p * 100) for p in FEEL],
    'by_known': [{'known': k, **feel_row(d)} for k, d in sorted(feel_k.items())],
    'by_subject': sorted([{'subject': sb, **feel_row(d)} for sb, d in feel_subj.items() if len(d[FEEL[0]]) >= 20],
                         key=lambda x: -x['60']['per10']),
}

# a slipped example another working trick would have caught
for t in tricks:
    for e in t.get('examples_failed', []):
        if 'i' not in e:
            continue
        k = (e['q'], e['i'])
        e['caught_by'] = [TID[o]['title'] for o in WORK if o != t['id'] and k in PRED[o] and PRED[o][k] == e['true']][:2]

meta = {
    'questions': len(qs), 'years': [min(q['year'] for q in qs), max(q['year'] for q in qs)],
    'statements': len(S), 'statement_questions': sum(1 for r in QS.values() if r.get('items')),
    'base_true': pct(BASE_TRUE, 1),
    'source': 'UPSC CSE Prelims GS Paper I, 2011–2026, official answer keys (provisional keys for the latest year where the official key is not out).',
}
order = {'strong': 0, 'useful': 1, 'signal': 2, 'weak': 3, 'too-few': 4, 'fails': 5}
for k, t in enumerate(tricks):
    t['num'] = k + 1
# final mixed set: up to 2 questions from each trick that works (strong / useful), none repeated
final, used = [], set()
for t in sorted(tricks, key=lambda t: order[t['verdict']]):
    if t['verdict'] not in ('strong', 'useful'):
        continue
    k = 0
    for item in t.get('practice', []):
        if item['q'] in used:
            continue
        used.add(item['q'])
        final.append({**item, 'trick': t['id']})
        k += 1
        if k == 2:
            break
final.sort(key=lambda x: (byid[x['q']]['year'], byid[x['q']]['num']))
# ------------------------------------------------ a worked walkthrough on one real PYQ for each trick
MARK = {  # tricks built without a single pattern: words to highlight
    'connectors': rx(r'\b(while|whereas|but|unlike|therefore|hence|thus|till recently|until recently)\b'),
    'percentages': rx(r'\d+(\.\d+)?\s?(%|per ?cent)'),
    'trend-words': rx(r'\b(steadily|consistently|continuously|drastically|constantly)\b'),
}


def make_walk(t):
    tid = t['id']
    bad = t['verdict'] in ('weak', 'fails')
    if t.get('unit') == 'statements' and PRED.get(tid):
        # a trick that works: show it working. One that doesn't: show it throwing out the right answer
        cands = t.get('practice', [])
        if bad:
            mis = [x['q'] for x in t.get('elim', {}).get('qs', {}).get('misled', [])]
            cands = [{'q': q, 'flags': sorted(i for (qq, i) in PRED[tid] if qq == q)} for q in mis]
        for it in cands:
            q = it.get('q')
            r = QS.get(q)
            if not r or r['kind'] != 'statements' or r['neg'] or not it.get('flags'):
                continue
            qq = byid[q]
            sets = [option_set(o, r['n']) for o in qq['options']]
            pred = {i: PRED[tid][(q, i)] for i in it['flags'] if (q, i) in PRED[tid]}
            if not pred:
                continue
            pat = REGEX.get(tid) or MARK.get(tid)
            sts = []
            for i, (txt, tru) in enumerate(r['items']):
                marks = sorted({m.group(0) for m in pat.finditer(txt)}) if (pat and i in pred) else []
                sts.append({'text': txt, 'true': tru, **({'says': pred[i]} if i in pred else {}), **({'marks': marks} if marks else {}),
                            **({'in': sum((i + 1) in st for st in sets)} if tid.startswith('option-count') else {})})
            opts = []
            for k, o in enumerate(qq['options']):
                bad = [i for i, v in pred.items() if ((i + 1) in sets[k]) != v]
                opts.append({'text': o, **({'cut': bad[0]} if bad else {})})
            left = [k for k, o in enumerate(opts) if 'cut' not in o]
            return {'kind': 'statements', 'q': q, 'year': qq['year'], 'stem': qq['stem'].split('\n')[0].strip(), 'statements': sts,
                    'options': opts, 'answer': ANS[qq['answer']], 'left': len(left)}
    if t.get('unit') == 'questions':
        cands = [x for x in t.get('practice', []) if 'opt' in x]
        first = (t.get('examples_failed') if bad else t.get('examples_held')) or []
        if bad:
            cands = []
            for e in first:
                o = byid[e['q']]['options'].index(e['option']) if e.get('option') in byid[e['q']]['options'] else None
                if o is not None:
                    cands.append({'q': e['q'], 'opt': o})
        elif first:
            cands.sort(key=lambda x: x['q'] != first[0]['q'])
        for it in cands:
            qq = byid[it['q']]
            return {'kind': 'pick', 'q': qq['id'], 'year': qq['year'], 'stem': qq['stem'].strip(), 'options': qq['options'],
                    'pick': it['opt'], 'answer': ANS[qq['answer']]}
    return None


for t in tricks:
    w = make_walk(t)
    if w:
        t['walk'] = w

# plain names and step-by-step use, written for a first-time reader
PLAIN = {
 'extremes': ('“Only”, “all”, “never” → usually false',
   ['Read each statement and circle words like only, all, always, never, every, none, solely, completely.',
    'Mark that statement as probably false.',
    'Cross out every option that says this statement is correct.']),
 'soft-tone': ('Mild words like “may”, “can”, “generally” → usually true',
   ['Look for softening words: may, can, could, generally, usually, often, some.',
    'Mark that statement as probably true.',
    'Prefer the options that include this statement.',
    '“Mainly”, “mostly” and “primarily” don’t count '
    'as soft words: they claim which thing is the main one, and that can be swapped. Check that claim instead of trusting the word.']),
 'many-facts': ('Statement packed with many facts → slightly risky',
   ['Count the separate facts in one statement (names, dates, numbers, places) and check each on its own.',
    'The number of facts tells you nothing by itself any more: in recent papers, packed statements were wrong no more often than others.']),
 'geo-directions': ('Geography directions (north/south, east/west) → swapped?',
   ['Spot a direction or a pair of opposite concepts in a geography statement.',
    'Ask yourself whether the opposite would also sound right.',
    'There were too few clear cases to tell either way, so trust your knowledge instead.']),
 'ministries': ('Which ministry runs a scheme → often swapped',
   ['Find a statement that says a scheme or body is run by a named ministry or organisation.',
    'Ask: does this sound like the right ministry, or a look-alike one?',
    'If you aren’t sure, mark it as probably false and cut options that call it correct.']),
 'exact-data': ('Exact years, dates and counts → lean slightly wrong',
   ['Exact years, dates and counts (like 1856, 13 elements or 1,200 km) leaned wrong up to 2018. Since 2019 they have been true about as often as any statement.',
    'Treat a precise number as something to check, not as a sign that the statement is false.',
    'Watch for two parallel statements with swapped numbers: in 2025 the Kho Kho World Cup finals had the men’s and women’s scores exchanged (men won 54-36, women 78-40), so both were wrong. This exact swap shows up only once in 2011–2026, so it is not a rule.',
    'Percentages are different: they still lean wrong. See “Statements with percentages are usually wrong”.']),
 'range-data': ('“About”, “up to” numbers → not safe (trap)',
   ['Don’t assume a statement is true because it says about, nearly, up to or around.',
    'These were true less often than statements in general, so judge them on facts.']),
 'contradictory': ('Two statements that contradict each other → both can’t be true',
   ['Check if two statements say opposite things.',
    'If so, cut the options that say both are correct.']),
 'pair-count': ('Match-the-pairs: about two pairs are usually right',
   ['In “how many pairs are correctly matched” questions, count the pairs you are sure of.',
    'If you are stuck, lean towards “only two”, which was the answer most often.',
    'In “which pairs” questions the count helps little; judge the pairs themselves.']),
 'endemic': ('“Found only in” / “native to” → usually false',
   ['Look for endemic to, native to, found only in, exclusively in.',
    'Mark that statement as probably false.',
    'Only a handful of PYQs make this claim about a species, so on “native to” and “endemic” treat it as a hint. If the statement says “only”, the “only / all / never” trick applies too, and that one is well tested.']),
 'best-describes': ('Definitions: the longest option',
   ['In “which best describes” or “refers to” questions, the longest option was the answer a little under half the time, against 25% for a random pick.',
    'There are too few such questions to trust it. Rule out what you can first, and use length only to break a tie.']),
 'counter-question': ('“There is no X” → check the opposite',
   ['Look for a statement that says something is absent: “there is no…”, “has no…”, “contains no…”, “is free of…”.',
    'Flip it and ask: can I think of one example? “There are no parables in Upanishads” and “There is no National Seeds Policy” were wrong because one example exists.',
    'Don’t use it in polity: “The Rajya Sabha has no power to reject a Money Bill” is true, because legal rules really do say “no”. Polity statements are left out of the score here.']),
 'odd-one-history': ("History: the rarest option → trap; look for a real odd one out",
   ["Don’t pick an option just because you have seen it least often. That was never the answer in 12 questions.",
    "Look instead for a real odd one out: one option that differs on a fact you know, such as country, region or period. In 2025 Q18, Delhi, Gwalior and Ujjain are in India today and Lahore is not. Lahore was the answer.",
    "The same idea works for 2023 Q41 (Andhra is the only southern region beside Gandhara, Kalinga and Magadha) and 2019 Q11 (Vijayanagara is the only later kingdom beside the Chalukyas, Chandelas and Rashtrakutas). But in 2020 Q30 Krishnadeva Raya was the only medieval ruler, and the answer was Ashoka. Use it as a tie-breaker, not a rule.",
    "Recurring themes help when you know the theme. Questions on what a medieval term meant are usually about the economy: Hundi (2020) was a bill of exchange, Araghatta (2016) a waterwheel and Fanam (2022) a coin. Merely counting how often a word appears in past papers does not help (28%).",
    "The strongest version: an option that was itself the answer to an earlier PYQ. Lahore, Jainism (2018 and 2023) and Ajanta had all been answers before."]),
 'trend-words': ('“Steadily” / “consistently” rising or falling → false',
   ['Look for steadily, consistently, continuously or drastically next to a rise or fall.',
    'Real data goes up and down, and real effects are rarely drastic, so mark the statement false.',
    'Cut the options that call it correct.']),
 'polity-offices': ('PM / President / Governor swapped → not a clue',
   ['Statements about who holds a power were true about as often as any statement.',
    'Rely on what the Constitution says, not on this trick.']),
 'constitution-defines': ('“The Constitution defines X” → often false',
   ['Look for a statement saying the Constitution defines or mentions a term.',
    'Many terms are not defined in it, so mark it as probably false.',
    'Cut the options that call it correct, unless you know the article.']),
 'polity-negative': ('Polity “not / does not” → not a clue',
   ['Polity statements with “not” or “does not” were true about as often as any statement.',
    '“Cannot” and “never” are separate: they do lean wrong. See their own cards.']),
 'polity-organic': ('Polity: flat “no…” → leans right',
   ['Look for a flat legal “no” in polity: “no criminal proceedings”, “no amount can be withdrawn”, “no provision for joint sitting”.',
    'These lean right, unlike “only”, “all” and “never”, which lean wrong in polity too. Too few cases to be sure; use it as a hint.']),
 'tech-can': ('New technology “can do X” → not a clue',
   ['“Can” in a tech statement does not make it true.',
    'If it also says all or every, the “only/all” trick wins: mark it false.']),
 'binding': ('International deals “binding / mandatory” → often false',
   ['Look for legally binding, mandatory or obligatory about an international agreement.',
    'Too few cases to be sure; use it as a hint.']),
 'soft-ir': ('Global bodies “encourage / promote” → leans right',
   ['Look for a treaty or global body that encourages, promotes, aims to or recommends something. Every such statement was right, but there have been only a handful.',
    'If “all” or “only” appears too, mark it false instead.']),
 'favourites': ('UPSC favourite topics',
   ['Too few cases to test; don’t rely on it.']),
 'motto-theme': ('Mottos and themes → often false',
   ['Look for a statement giving a motto or year’s theme.',
    'Too few cases to be sure; use it as a hint.']),
 'word-association': ('Matching words in question and option → not a clue',
   ['An option sharing words with the question is not more likely to be right.']),
 'percentages': ('Percentages → usually false',
   ['Look for a statement with a percentage (like 30% or 50 per cent).',
    'Mark it as probably false.',
    'Cut the options that call it correct, unless you know the figure.',
    'This is about percentages only. Years, dates and counts are not a sign either way.']),
 'acts': ('Names an Act → no clear lean',
   ['Statements that cite an Act (“as per the RTE Act”, “the Forest Rights Act, 2006 allows…”) were right about as often as any statement.',
    'The examiner changes what the Act says just as freely as any other fact. Check the provision itself; don’t trust a statement because it quotes a law.']),
 'membership': ('“X is a member of Y” → no clear lean',
   ['Claims that a country is a member, party or signatory (India joined X as a member, signed by all UN members) were right about as often as wrong.',
    'Check the fact rather than lean either way.']),
 'superlatives': ('“First”, “largest”, “highest” → not a clue',
   ['They were wrong a little more often than other statements overall, but not in the papers since 2023, so the word itself tells you little.',
    'Judge them on facts.']),
 'examples': ('Statements with “such as” → often true',
   ['Look for such as, including, for example.',
    'Too few cases to be sure; lean true only when stuck.']),
 'origin': ('Pinning down where something began → often false',
   ['Look for a statement that fixes the start of something on one source: “originated in”, “is Buddhist in origin”, “was introduced by”, “X was the founder of”.',
    'A single neat beginning is an extreme claim, like “only”: most practices, ideas and bodies grew out of something older. “The concept of Stupa is Buddhist in origin” (2023) was wrong: stupas began as burial mounds before the Buddha. '
    '“The arrival of Babur led to the introduction of gunpowder in the subcontinent” (2015) was wrong: gunpowder was known in India before him. “Dhrupad originated in the Rajput kingdoms” (2012) was wrong too.',
    'Lean false unless you know the origin for sure. A Bill or motion “introduced” in a House is procedure, not an origin claim: the trick does not apply to it.']),
 'connectors': ('Two facts joined by “while” / “but” → often false',
   ['Look for one statement made of two facts joined by while, but, whereas, unlike or therefore.',
    'Check each half separately: often one half is wrong.',
    'If either half looks off, mark the statement false.']),
 'contemporaries': ('“Were contemporaries”, “during the reign of” → often false',
   ['Look for a claim that ties two people, or an event and a ruler, to the same time: “were contemporaries”, “disciple of”, “it was during the reign of X that…”.',
    'Check the dates: UPSC often moves an event to a neighbouring reign (Taimur’s invasion put under Muhammad bin Tughluq instead of Nasir-ud-din Mahmud). Too few cases to be sure; use it as a hint.']),
 'imf-world-bank': ('Credited to the IMF or World Bank → check',
   ['Look for an initiative, report or body said to be launched, hosted or run by the IMF or World Bank.',
    'Ask who really runs it. Too few cases to be sure; use it as a hint.']),
 'un-credit': ('Something credited to the UN → often false',
   ['Look for an index, report, mark, summit or day said to be run, issued or held by the UN or a UN agency (“under the aegis of the United Nations”, “issued by the FAO”).',
    'Ask who really runs it: AGMARK is India’s own mark, the Nuclear Security Summits were US-led. Lean false unless you know the UN link.']),
 'rbi-sebi': ('What RBI or SEBI does → often false',
   ['Look for a statement that RBI or SEBI regulates, supervises, registers, issues, runs or chairs something.',
    'Ask whether it is a banking matter (RBI) or a securities-market matter (SEBI), and whether that body really does it. Lean false when unsure.']),
 'mirror-options': ('Two options differ by one word → the answer is often one of them',
   ['Look for two options that are the same except for one swapped word: Arctic / Antarctic Circle, easy / tight money policy, ultraviolet / infrared part of the radiation.',
    'Check the other two options: if they are worded differently, the examiner probably built the pair around the answer. Narrow down to that pair, then decide.',
    'If all four options follow one pattern (Lok Sabha / Rajya Sabha by simple / special majority), no pair stands out: don’t use it.']),
 'eu': ('European Union as the answer',
   ['Too few cases to be sure; don’t rely on it.']),
 'tech-all': ('Uses of a new technology: “all of them” leans right',
   ['Use it only when the question lists uses or applications of a technology (“in which of the following can GPS be used?”).',
    'Check each use you know. If every one you know is a real use, lean towards “all of them”.',
    'Since 2020 it has worked less often, as UPSC mixes in made-up uses, so never pick “all” without checking the ones you know.']),
 'option-count-3': ('Statement in 3 of the 4 options → probably true',
   ['Look at the four options and count how many include statement 1, then 2, then 3.',
    'A statement that appears in three of the four options is probably true.',
    'Cut the one option that leaves it out, unless you know it is false.']),
 'option-count-1': ('Statement in only 1 option → probably false',
   ['Count how many options include each statement.',
    'A statement that appears in only one option is probably false.',
    'Cut that option, unless you know the statement is true.']),
 'long-statements': ('Long statements → not a clue',
   ['Length alone doesn’t make a statement false.']),
 'shortest-option': ('Shortest option → not a clue',
   ['It won slightly more often than a random pick since 2011, but not in the older papers.',
    'Don’t pick an option for its length; rule options out on facts.']),
 'odd-option': ('Option that stands out or feels unfamiliar → trap',
   ['Don’t pick the option whose wording stands out from the other three.',
    'In history, don’t pick the option you have seen least often either: that was never the answer in 12 questions.',
    'What does help: a real odd one out on a fact you know. In 2025 Q18, Delhi, Gwalior and Ujjain are in India today and Lahore is not; Lahore was the answer.',
    'An option that was itself the answer to an earlier PYQ is a better clue (Lahore, Jainism and Ajanta had all been answers before).']),
 'detail-names': ('Full names and exact details → not a clue',
   ['Don’t mark a statement true just because it spells out a full name, an exact date or an Act with its year.',
    'UPSC writes wrong statements just as carefully as right ones; judge the fact itself.']),
 'longest-name': ('Longest name among the options → not a clue',
   ['Don’t pick an option just because it is the longest or most elaborate name.',
    'It was the answer less often than a random pick; cut options with what you know instead.']),
 'helps': ('“Helps” → often true',
   ['Look for a statement saying something helps or helps in doing something.',
    'A modest claim of benefit is hard to make false: lean true unless you know otherwise.']),
 'cannot': ('“Cannot” → leans false (not in banking rules)',
   ['Look for cannot or can not in a statement.',
    'Ask whether there is any case where it can: there usually is, so lean false.',
    'It works best in Polity and Governance. In Economics, banking rules really do say “cannot” (NBFCs, payment banks), so don’t use it there.']),
 'places-none': ('Matching places → “none” leans right',
   ['Use it on questions that pair places with a country, river or news reason, or ask how many listed places fit.',
    'Check the pairs you know. If each one you know is wrong, “none” is the likely answer.',
    'Few PYQs to go on: use it when stuck, not over what you know.']),
 'term-a': ('“What is this term about?” → don’t pick (a) blindly',
   ['Letters carry no information. Read what each option says.',
    'Cut the options you know are wrong, then choose between the rest on meaning.']),
 'past-answer': ('An option that was an earlier PYQ’s answer → leans right',
   ['Read the options. Does one of them ring a bell as the answer to an older PYQ (WTO, Western Ghats, Andaman and Nicobar…)?',
    'If you are stuck between two options and one of them was an earlier answer, lean towards it.',
    'An option you remember only as a wrong choice in an older PYQ leans wrong.']),
}
RENAME = {}
for t in tricks:
    if t['id'] in PLAIN:
        RENAME[t['title']] = PLAIN[t['id']][0]
        t['title'], t['how'] = PLAIN[t['id']]
# why the "without the trick" number is what it is, card by card
for t in tricks:
    b = t.get('base')
    if b is None or t.get('base_why'):
        continue
    b = round(b)
    if t['id'] in ('option-count-3', 'option-count-1'):
        t['base_why'] = ('If the answer were a random option, a statement that sits in three of the four options would end up in the answer 3 times in 4: 75%.'
                         if t['id'] == 'option-count-3' else
                         'If the answer were a random option, a statement that sits in only one of the four options would be left out 3 times in 4: 75%.')
    elif t['id'] == 'mirror-options':
        t['base_why'] = 'Two options out of four: a random pick lands on one of them 2 times in 4, so 50%.'
    elif t['unit'] == 'questions':
        t['base_why'] = 'There are four options, so a random pick is right 1 time in 4: 25%.'
    elif SKIP_SUBJ.get(t['id']):
        side = 'true' if t['predicts'] == 'correct' else 'false'
        t['base_why'] = f"{b}% of all statements outside polity are {side}. So calling every one of them {side} already gets you {b}%."
    elif t.get('subjects'):
        side = 'true' if t['predicts'] == 'correct' else 'false'
        t['base_why'] = (f"This trick is only used on {' and '.join(t['subjects'])} statements, and {b}% of those are {side}. "
                         f"So calling every one of them {side} already gets you {b}%.")
    else:
        side = 'true' if t['predicts'] == 'correct' else 'false'
        t['base_why'] = f"{b}% of all statements are {side}. So calling every statement {side}, with no trick at all, already gets you {b}%."
missing = [t['id'] for t in tricks if 'how' not in t]
assert not missing, missing
nm = lambda x: RENAME.get(x, x)
for f in combine['fights']:
    f['true_trick'], f['false_trick'] = nm(f['true_trick']), nm(f['false_trick'])
combine['tricks'] = [nm(x) for x in combine['tricks']]
for key in ('ex_agree_right', 'ex_agree_wrong', 'ex_clash'):
    for e in combine['overlap'][key]:
        for b in e['by']:
            b['trick'] = nm(b['trick'])
for fl in combine.get('example', {}).get('flags', []):
    fl['by'] = [nm(x) for x in fl['by']]
for w in combine['walks']:
    for fl in w['flags']:
        for b in fl['by']:
            b['trick'] = nm(b['trick'])
for x in combine['marks']['per_trick']:
    x['trick'] = nm(x['trick'])
for t in tricks:
    for e in t.get('examples_failed', []):
        if 'caught_by' in e:
            e['caught_by'] = [nm(x) for x in e['caught_by']]

# ------------------------------------------------ "Try it on PYQs" for every card: what the trick says, what it cuts, how it ended
def flag_item(qid, pred, tid=None, words=None):
    """pred: {statement index: predicted truth}. The options the trick rules out, and whether that led to the answer,
    narrowed it, or threw the answer out."""
    r, q = QS[qid], byid[qid]
    item = {'q': qid, 'flags': sorted(pred), 'says': {str(i): v for i, v in pred.items()}}
    if r.get('neg'):
        item['neg'] = True
    pat = words or CLUE_WORDS.get(tid) or REGEX.get(tid) or MARK.get(tid)
    if pat:
        texts = r.get('texts') or [t for t, _ in r.get('items', [])]
        marks = {str(i): sorted({m.group(0) for m in pat.finditer(texts[i])}) for i in pred if i < len(texts)}
        marks = {k: v for k, v in marks.items() if v}
        if marks:
            item['marks'] = marks
    if r['kind'] in ('statements', 'pairs'):
        sets = [option_set(o, r['n']) for o in q['options']]
        cuts = []
        for k, st in enumerate(sets):
            truth = {i: ((i + 1) in st) != r['neg'] for i in range(r['n'])}
            if any(truth[i] != v for i, v in pred.items()):
                cuts.append(k)
        item['cuts'] = cuts
        e = eliminate(qid, pred)
        item['outcome'] = e or 'none'
    elif r['kind'] in ('count', 'pairs-count'):
        # "how many are correct": the flagged statements pin the count to a range, and options outside it go
        n = r['n']
        counts = [count_option(o, n) for o in q['options']]
        kt = sum(1 for v in pred.values() if v)
        kf = len(pred) - kt
        u = n - len(pred)
        lo, hi = (kf, kf + u) if r['neg'] else (kt, kt + u)
        keep = [k for k, c in enumerate(counts) if c is not None and lo <= c <= hi]
        item['count'] = True
        item['cuts'] = [k for k in range(len(counts)) if k not in keep]
        ans = ANS[q['answer']]
        item['outcome'] = 'misled' if ans not in keep else 'decisive' if keep == [ans] else 'narrowed' if item['cuts'] else 'none'
    return item


def count_items(tid):
    """practice from "how many are correct" questions: the key gives only the count, so these statements are not in the
    trick's score, but the trick can still be applied to them"""
    p, ex, subjects, predicts = STRICK[tid]
    out = []
    for qid, r in QS.items():
        if r['kind'] not in ('count', 'pairs-count') or not 2 <= r['n'] <= 5 or qid in NOT_FACTS:
            continue
        if byid[qid]['subject'] in SKIP_SUBJ[tid] or not subject_ok({'subject': byid[qid]['subject']}, subjects):
            continue
        pred = {i: predicts for i, t in enumerate(r['texts']) if p.search(t) and not (ex and ex.search(t))}
        if pred:
            out.append(flag_item(qid, pred, tid))
    return out


def pick_item(qid, k, **extra):
    return {'q': qid, 'opt': k, 'outcome': 'hit' if ANS[byid[qid]['answer']] == k else 'miss', **extra}


def mix(good, bad, n=PRACTICE_N, bad_first=False):
    """interleave helped and slipped questions, newest first: two helped to one slipped (or the other way round)"""
    key = lambda it: (-byid[it['q']]['year'], byid[it['q']]['num'])
    good, bad = sorted(good, key=key), sorted(bad, key=key)
    a, b = (bad, good) if bad_first else (good, bad)
    out = []
    while (a or b) and len(out) < n:
        out += a[:2]
        a = a[2:]
        out += b[:1]
        b = b[1:]
    return sorted(out[:n], key=key)


for t in tricks:
    tid, grp = t['id'], {'strong': 'use', 'useful': 'use', 'signal': 'careful', 'weak': 'skip', 'fails': 'skip'}.get(t['verdict'], 'unclear')
    if PRED.get(tid) and t.get('unit') == 'statements':
        perq = collections.defaultdict(dict)
        for (qid, i), v in PRED[tid].items():
            perq[qid][i] = v
        items = [flag_item(qid, pred, tid) for qid, pred in perq.items() if QS[qid]['kind'] in ('statements', 'pairs')]
        if tid in STRICK:
            items += count_items(tid)
        good = [x for x in items if x['outcome'] in ('decisive', 'narrowed')]
        bad = [x for x in items if x['outcome'] == 'misled']
        if grp == 'skip':
            t['practice'] = mix(good, bad, bad_first=True)
        elif grp in ('careful', 'unclear'):
            t['practice'] = mix(good, bad)
        else:
            t['practice'] = sorted(good, key=lambda x: (x['outcome'] != 'decisive', -byid[x['q']]['year']))[:PRACTICE_N]
    elif tid in QPICK:
        extra = (lambda qid: {'before': PAST[qid][1]}) if tid == 'past-answer' else (lambda qid: {})
        items = [pick_item(qid, k, **extra(qid)) for qid, k in QPICK[tid]]
        good = [x for x in items if x['outcome'] == 'hit']
        bad = [x for x in items if x['outcome'] == 'miss']
        t['practice'] = mix(good, bad, bad_first=grp == 'skip') if grp in ('skip', 'careful', 'unclear') else sorted(good, key=lambda x: -byid[x['q']]['year'])[:PRACTICE_N]
    else:
        for it in t.get('practice', []):
            if it.get('twins'):
                tw = it['twins']
                it['cuts'] = [k for k in range(4) if k not in tw]
                it['outcome'] = 'narrowed' if ANS[byid[it['q']]['answer']] in tw else 'misled'
            elif it.get('flags') and it['q'] in QS:
                pred = {i: PRED[tid][(it['q'], i)] for i in it['flags'] if (it['q'], i) in PRED.get(tid, {})}
                if pred:
                    it.update(flag_item(it['q'], pred, tid))
            elif it.get('opt') is not None:
                it['outcome'] = 'hit' if ANS[byid[it['q']]['answer']] == it['opt'] else 'miss'
def all_opt(qid):
    q, r = byid[qid], QS[qid]
    n = r['n']
    for k, o in enumerate(q['options']):
        if (r['kind'] == 'count' and count_option(o, n) == n) or (r['kind'] != 'count' and option_set(o, n) == set(range(1, n + 1))):
            return k
    return None


for t in tricks:
    if t['id'] == 'tech-all':
        its = [pick_item(x, all_opt(x)) for x in tech_q + tech_miss if all_opt(x) is not None]
        t['practice'] = mix([x for x in its if x['outcome'] == 'hit'], [x for x in its if x['outcome'] == 'miss'])
    if t['id'] == 'mirror-options':
        its = []
        for q in qs:
            if single(q) and twins(q):
                tw = list(twins(q))
                its.append({'q': q['id'], 'twins': tw, 'cuts': [k for k in range(4) if k not in tw],
                            'outcome': 'narrowed' if ANS[q['answer']] in tw else 'misled'})
        t['practice'] = mix([x for x in its if x['outcome'] == 'narrowed'], [x for x in its if x['outcome'] == 'misled'])
for it in final:
    if it.get('flags') and (it['q'], it['flags'][0]) in PRED.get(it['trick'], {}):
        it.update(flag_item(it['q'], {i: PRED[it['trick']][(it['q'], i)] for i in it['flags']}, it['trick']))
    elif it.get('opt') is not None:
        it['outcome'] = 'hit' if ANS[byid[it['q']]['answer']] == it['opt'] else 'miss'
    elif it.get('twins'):
        it['cuts'] = [k for k in range(4) if k not in it['twins']]
        it['outcome'] = 'narrowed' if ANS[byid[it['q']]['answer']] in it['twins'] else 'misled'

# the data cards get practice too: each card is turned into a rule and tried on the questions it covers
NEWP = {}
fw = {w['word'] for w in false_words}
tw_ = {w['word'] for w in true_words}
wpat = re.compile(r'\b(' + '|'.join(sorted(fw | tw_)) + r')\b', re.I) if fw | tw_ else None
perq = collections.defaultdict(dict)
for x in S:
    if x['kind'] not in ('statements', 'pairs') or not wpat:
        continue
    ws = {m.lower() for m in wpat.findall(x['text'])}
    f, tr = ws & fw, ws & tw_
    if f and not tr:
        perq[x['q']][x['i']] = False
    elif tr and not f:
        perq[x['q']][x['i']] = True
it_w = [flag_item(qid, pred, words=wpat) for qid, pred in perq.items()]
NEWP['mined-words'] = {'rule': 'Statements with a word from the “leans wrong” list are probably wrong; with a word from the “leans correct” list, probably correct.',
                       'items': mix([x for x in it_w if x['outcome'] in ('decisive', 'narrowed')], [x for x in it_w if x['outcome'] == 'misled'])}
full_items = []
for qid, r in QS.items():
    if r['kind'] not in ('statements', 'pairs') or r['neg']:
        continue
    sets = [option_set(o, r['n']) for o in byid[qid]['options']]
    fk = [k for k, st in enumerate(sets) if st == set(range(1, r['n'] + 1))]
    if len(fk) == 1:
        full_items.append(pick_item(qid, fk[0]))
NEWP['all-correct'] = {'rule': 'When one option says every statement is correct, give it a fair chance: it was the answer about as often as any other option.',
                       'items': mix([x for x in full_items if x['outcome'] == 'hit'], [x for x in full_items if x['outcome'] == 'miss'], n=9, bad_first=True)}
SUP = _sp
perq = collections.defaultdict(dict)
for x in sup:
    if x['kind'] in ('statements', 'pairs'):
        perq[x['q']][x['i']] = False
it_s = [flag_item(qid, pred, words=SUP) for qid, pred in perq.items()]
NEWP['superlatives'] = {'rule': 'A statement claiming a first, largest or highest was wrong a little more often than an ordinary one overall, but not since 2023. See how weak a sign it is.',
                        'items': mix([x for x in it_s if x['outcome'] in ('decisive', 'narrowed')], [x for x in it_s if x['outcome'] == 'misled'])}
perq = {}
for qid, r in QS.items():
    if r['kind'] == 'statements' and r['n'] >= 3 and not r['neg']:
        perq[qid] = {r['n'] - 1: False}
it_p = [flag_item(qid, pred) for qid, pred in perq.items()]
NEWP['position'] = {'rule': 'The last statement is wrong slightly more often than the first: treat it with a little extra suspicion.',
                    'items': mix([x for x in it_p if x['outcome'] in ('decisive', 'narrowed')], [x for x in it_p if x['outcome'] == 'misled'])}
for n_ in new:
    if n_['id'] in NEWP:
        n_['practice'] = NEWP[n_['id']]['items']
        n_['rule'] = NEWP[n_['id']]['rule']

# small notes on existing cards (from scripts/analyse_more_patterns.py)
arch_all4 = [0, 0]
for q in ARCH:
    r = classify({**q, 'answer_src': 'official'})
    if r and r['kind'] in ('statements', 'pairs') and r['n'] == 4:
        arch_all4[0] += 1
        arch_all4[1] += r['correct'] == 4
off_all4 = [0, 0]
for qid, r in QS.items():
    if r['kind'] in ('statements', 'pairs') and r['n'] == 4:
        off_all4[0] += 1
        off_all4[1] += r['correct'] == 4
big = [0, 0]
for qid, r in QS.items():
    if r['kind'] in ('statements', 'pairs') and not r['neg'] and byid[qid]['year'] >= 2023:
        s_ = [len(option_set(o, r['n'])) for o in byid[qid]['options']]
        if s_.count(max(s_)) == 1:
            big[0] += 1
            big[1] += s_.index(max(s_)) == ANS[byid[qid]['answer']]
for n_ in new:
    if n_['id'] == 'all-correct':
        n_['text'] += (f' Two things changed over time. With four statements, “all four correct” was the answer in {arch_all4[1]} of {arch_all4[0]} '
                       f'questions in 1993–2010 ({pct(arch_all4[1], arch_all4[0])}%, archive keys) but only {off_all4[1]} of {off_all4[0]} since 2011 '
                       f'({pct(off_all4[1], off_all4[0])}%), so the old “pick all of the above” advice is out of date. And since 2023 the option naming the most '
                       f'statements has been the answer {big[1]} of {big[0]} times ({pct(big[1], big[0])}%).')
ABSW = rx(r'\b(only|always|never|all|none|every|entirely|completely|solely|exclusively|must|cannot|no)\b')
lone = []
for q in qs:
    if q['id'] in QS or len(q['options']) != 4 or not plain_opts(q) or any(len(o.split()) < 4 for o in q['options']):
        continue
    h = [k for k, o in enumerate(q['options']) if ABSW.search(o)]
    if len(h) == 1:
        lone.append(ANS[q['answer']] == h[0])
for t in tricks:
    if t['id'] == 'extremes':
        line = (f'It carries over to answer options too: in single-answer questions where just one option has only, all, never, no or must, '
                f'that option was the answer only {sum(lone)} of {len(lone)} times ({pct(sum(lone), len(lone))}%; a random pick gets 25%). Too few to be a rule, but lean away from it.')
        t['extra_line'] = (t.get('extra_line', '') + ' ' + line).strip()

# ------------------------------------------------ statement tone: good news, bad news or neither
# Every statement was read by hand, without looking at the key, and labelled (scripts/tone_labels.json):
#   P (positive)  it says something good happens or is the aim: a benefit, growth, help, protection, a success
#   N (negative)  it says something bad happens: harm, damage, decline, failure, disease, conflict, a crisis
#   neutral       a plain fact, definition or mechanism with no good or bad news (anything not clearly P or N)
TONE_LAB = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tone_labels.json'), encoding='utf-8'))
tone_of = lambda x: {'P': 'positive', 'N': 'negative'}.get(TONE_LAB.get(f"{x['q']}#{x['i']}"), 'neutral')
tone = {'rows': [], 'periods': [], 'total': len(S), 'base': pct(sum(x['true'] for x in S), len(S))}
for k in ('positive', 'negative', 'neutral'):
    xs = [x for x in S if tone_of(x) == k]
    tr = sum(x['true'] for x in xs)
    ex = {}
    for v in (True, False):
        pool = sorted([x for x in xs if x['true'] == v and len(x['text']) <= 130 and len(x['text'].split()) >= 6 and x['kind'] != 'pairs' and ' : ' not in x['text'] and ' — ' not in x['text']
                       and not x['text'].startswith('Statement')], key=lambda x: (-x['year'], x['q'], x['i']))
        seen, pick = set(), []
        for x in pool:  # one example per question
            if x['q'] not in seen and len(pick) < 2:
                seen.add(x['q']); pick.append(x)
        ex['right' if v else 'wrong'] = [{'q': x['q'], 'year': x['year'], 'text': x['text']} for x in pick]
    tone['rows'].append({'tone': k, 'n': len(xs), 'right': tr, 'wrong': len(xs) - tr, 'rate': pct(tr, len(xs)), 'examples': ex})
    tone['periods'].append({'tone': k, 'blocks': [{'from': a, 'to': b, 'n': len(p), 'rate': pct(sum(x['true'] for x in p), len(p))}
                                                  for a, b in PERIODS for p in [[x for x in xs if a <= x['year'] <= b]]]})
print('tone', [(r['tone'], r['right'], r['wrong'], r['rate']) for r in tone['rows']])

out = {'meta': meta, 'tricks': tricks, 'new': new, 'final': final, 'combine': combine, 'tone': tone}
text = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
for t in out['tricks']:
    if t['id'] in SIMPLE and t['title'] != SIMPLE[t['id']]:
        was_t, now_t = json.dumps(t['title'], ensure_ascii=False), json.dumps(SIMPLE[t['id']], ensure_ascii=False)
        text = text.replace(was_t, now_t)
open('public/data/pyq/tricks.json', 'w', encoding='utf-8').write(text)
for t in tricks:
    e = t.get('elim', {})
    print(f"{t['num']:>2} {t['id']:<20} n={t['n']:<4} held={t['rate']}% base={t['base']} {t['verdict']:<8} "
          f"elim d={e.get('decisive', '-')} n={e.get('narrowed', '-')} m={e.get('misled', '-')}")
print('base true', meta['base_true'], 'statements', len(S))
print('combine', {k: v for k, v in combine.items() if k != 'fights'})
for f in combine['fights']: print('  fight', f['true_trick'][:30], '|', f['false_trick'][:30], f['n'], f['winner'], f['rate'])
print('false words', [(w['word'], w['n'], w['true_rate']) for w in false_words])
print('true words', [(w['word'], w['n'], w['true_rate']) for w in true_words])
print(new[1]['text']); print(new[2]['text'], hm_rows); print(new[3]['text']); print(new[4]['text']); print(new[5]['text'])
print('pairs table', rows7)

# ------------------------------------------------ every case, for checking by hand (not part of the site)
# TRICKS_CASES=<path> python scripts/analyse_tricks.py writes, for each trick, every statement or question it was tested on.
import os
if os.environ.get('TRICKS_CASES'):
    def _qline(qid):
        return byid[qid]['stem'].split('\n')[0].strip()

    cases = []
    _tw = [(q, twins(q)) for q in qs if single(q)]
    _tw = [(q, p) for q, p in _tw if p]
    for t in tricks:
        tid, worked, failed = t['id'], [], []
        if tid in PRED and PRED[tid]:
            for (qid, i), v in sorted(PRED[tid].items(), key=lambda x: (-byid[x[0][0]]['year'], byid[x[0][0]]['num'], x[0][1])):
                x = textof[(qid, i)]
                row = {'q': qid, 'text': x['text'], 'note': f"trick says {'correct' if v else 'wrong'}; key: {'correct' if x['true'] else 'wrong'}"}
                _p = REGEX.get(tid) or MARK.get(tid)
                if _p:
                    row['clue'] = sorted({m.group(0).lower() for m in _p.finditer(x['text'])})
                (worked if x['true'] == v else failed).append(row)
        elif tid in QPICK:
            for qid, k in sorted(QPICK[tid], key=lambda x: (-byid[x[0]]['year'], byid[x[0]]['num'])):
                q = byid[qid]
                ok = ANS[q['answer']] == k
                row = {'q': qid, 'text': _qline(qid), 'note': f"trick picks ({'abcd'[k]}) {q['options'][k]}" + ('' if ok else f"; answer ({q['answer']}) {q['options'][ANS[q['answer']]]}")}
                (worked if ok else failed).append(row)
        elif tid == 'tech-all':
            for qid in sorted(TECH_USES, key=lambda x: -byid[x]['year']):
                q = byid[qid]
                row = {'q': qid, 'text': _qline(qid), 'note': 'answer: all of them' if qid in tech_q else f"answer ({q['answer']}) {q['options'][ANS[q['answer']]]}"}
                (worked if qid in tech_q else failed).append(row)
        elif tid == 'mirror-options':
            for q, p in sorted(_tw, key=lambda x: -x[0]['year']):
                ok = ANS[q['answer']] in p
                row = {'q': q['id'], 'text': _qline(q['id']), 'note': f"look-alikes: ({'abcd'[p[0]]}) and ({'abcd'[p[1]]}); answer ({q['answer']})"}
                (worked if ok else failed).append(row)
        elif tid == 'contradictory':
            for c in sorted(contra, key=lambda c: -c['year']):
                row = {'q': c['q'], 'text': f"“{c['a']}” / “{c['b']}”", 'note': 'both correct' if c['both_true'] else 'not both correct'}
                (failed if c['both_true'] else worked).append(row)
        elif tid == 'pair-count':
            for qid, r in sorted(QS.items(), key=lambda x: -byid[x[0]]['year']):
                if r['kind'] in ('pairs', 'pairs-count') and CLAIM7.get(r['n']) is not None:
                    row = {'q': qid, 'text': _qline(qid), 'note': f"{r['n']} pairs: trick says {CLAIM7[r['n']]} right; key: {r['correct']} right"}
                    (worked if r['correct'] == CLAIM7[r['n']] else failed).append(row)
        cases.append({'id': tid, 'title': SIMPLE.get(tid, t['title']), 'verdict': t['verdict'], 'unit': t.get('unit'),
                      'held': t['held'], 'n': t['n'], 'worked': worked, 'failed': failed})
    json.dump(cases, open(os.environ['TRICKS_CASES'], 'w', encoding='utf-8'), ensure_ascii=False)
    for c in cases:
        if len(c['worked']) != c['held'] or len(c['worked']) + len(c['failed']) != c['n']:
            print('CASES MISMATCH', c['id'], len(c['worked']), len(c['failed']), c['held'], c['n'])
