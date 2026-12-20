"""Work out, from the official answer key, whether each statement / pair in a CSE Prelims GS question is
correct. Shared by analyse_tricks.py.

A question gives statement-level truth when its options name which items are correct:
  "1 and 2 only" / "1, 2 and 3" / "Both 1 and 2" / "Neither 1 nor 2" / "None" ...  -> exact truth of every item
  Statement-I / Statement-II questions (2023 on)                                  -> truth of both statements
  "How many of the above ..." with Only one / Only two / All / None               -> the count; every item's truth
                                                                                     only when the answer is All / None
Questions asking which items are NOT correct are turned around.
"""
import json
import re

ROMAN = {'I': 1, 'II': 2, 'III': 3, 'IV': 4, 'V': 5, 'VI': 6, 'VII': 7}
WORDNUM = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7}


def load(path='public/data/pyq/gs.json'):
    return json.load(open(path, encoding='utf-8'))['questions']


def items(stem):
    """Numbered items (1. 2. 3. or I. II.) in the stem, keyed by number, plus the text before and after them."""
    lines = [l.strip() for l in stem.split('\n') if l.strip()]
    arabic, roman = {}, {}
    head, tail = [], []
    for l in lines:
        m = re.match(r'^(\d{1,2})[.)]\s+(.*)', l)
        r = re.match(r'^(I{1,3}|IV|V|VI{0,2})[.)]\s+(.*)', l)
        if m:
            arabic[int(m.group(1))] = m.group(2).strip().lstrip(': ').strip()   # '1. : R.N. Malhotra Committee : …' (a Sl. No. column)
        elif r:
            roman[ROMAN[r.group(1)]] = r.group(2).strip()
        elif not arabic and not roman:
            head.append(l)
        else:
            tail.append(l)
    return arabic, roman, ' '.join(head), ' '.join(tail)


def option_set(opt, n):
    """The set of item numbers an option names, or None if it is not a set option."""
    o = opt.strip().rstrip('.')
    # roman item numbers in options (I only, Both I and II, I and III)
    o = re.sub(r'\b(VII|VI|IV|V|III|II|I)\b', lambda m: str(ROMAN[m.group(1)]), o).lower()
    if re.fullmatch(r'none of the above statements? (is|are) correct|none of the above pairs? (is|are) correctly matched', o):
        return set()
    if re.fullmatch(r'(none|none of the above|none of these|neither 1 nor 2|neither (i|1) nor (ii|2))', o):
        return set()
    if re.fullmatch(r'(all of the above|all of these|all the (three|four|five)|all (three|four|five)|1, 2, 3 and 4|1, 2, 3, 4 and 5)', o):
        return set(range(1, n + 1))
    if re.fullmatch(r'both (1|i) and (2|ii)', o):
        return {1, 2}
    m = re.fullmatch(r'(?:only )?([\d ,and]+?)(?: only)?', o)
    if m:
        nums = [int(x) for x in re.findall(r'\d+', m.group(1))]
        if nums and all(1 <= x <= n for x in nums) and re.fullmatch(r'[\d ,]*(and [\d]+)?', m.group(1).strip()):
            return set(nums)
    return None


def count_option(opt, n):
    o = opt.strip().rstrip('.').lower()
    if re.fullmatch(r'\d', o):
        return int(o)
    m = re.fullmatch(r'only (one|two|three|four|five|six)( \w+)*', o)
    if m:
        return WORDNUM[m.group(1)]
    if re.fullmatch(r'all (the )?(two|three|four|five|six|seven)( \w+)*', o) or o.startswith('all '):
        return n
    if re.fullmatch(r'none( of (the|them|these).*)?', o) or o == 'none':
        return 0
    return None


ANS = {'a': 0, 'b': 1, 'c': 2, 'd': 3}


def norm_si(o):
    """Statement-I / Statement I, 'not correct' / 'incorrect', commas: one wording."""
    o = o.lower().replace('-', ' ').replace(',', '')
    o = re.sub(r'\bis not correct\b', 'is incorrect', o)
    return re.sub(r'\s+', ' ', o).strip()


def classify(q):
    """Return a dict describing what the answer key tells us, or None."""
    if q.get('answer') not in ANS or q.get('answer_src') not in ('official', 'provisional'):
        return None
    stem, opts = q['stem'], q['options']
    ans = ANS[q['answer']]
    low = stem.lower()
    arabic, roman, head, tail = items(stem)
    # the question line: the closing one if it asks about correctness, else the opening one
    t = tail.lower()
    qline = t if re.search(r'correct|matched|true|false', t) else head.lower()
    neg = bool(re.search(r'\bnot (correct|correctly|true)|incorrect|\bwrong\b|\bfalse\b', qline))

    # Statement-I / Statement-II (2023 on)
    m1 = re.search(r'statement[\s-]*i\s*:?\s*(.*?)\s*statement[\s-]*ii\s*:?\s*(.*?)(?:statement[\s-]*iii\s*:?\s*(.*?))?\s*which one of the following', stem, re.I | re.S)
    if m1 and re.search(r'statement-?ii? (is|are) correct|both statement', ' '.join(opts), re.I):
        s1, s2 = m1.group(1).strip(), m1.group(2).strip()
        if m1.group(3):
            return None  # three-statement variant: options vary, leave out
        o = norm_si(opts[ans])
        if re.search(r'both statement i and statement ii are correct', o):
            t = (True, True)
        elif re.search(r'statement i is correct but statement ii is incorrect', o):
            t = (True, False)
        elif re.search(r'statement i is incorrect but statement ii is correct', o):
            t = (False, True)
        else:
            return None
        return {'kind': 'assertion', 'items': [(s1, t[0]), (s2, t[1])], 'neg': False}

    its = arabic or roman
    n = len(its)
    # one-of-four pairs in the options: "Which one of the following pairs is (not) correctly matched?"
    if n < 2 and re.search(r'which one of the following pairs?\b.*correctly matched', low) and all(re.search(r'\s[:–—-]\s|:\s', o) for o in opts):
        neg1 = bool(re.search(r'not correctly matched|incorrectly matched', low))
        return {'kind': 'pair-options', 'neg': neg1, 'items': [(o, (i == ans) != neg1) for i, o in enumerate(opts)]}
    if n < 2:
        return None
    is_pair = bool(re.search(r'\b(pairs?|rows?)\b', low)) and all(re.search(r'\s[:–—-]\s|:\s', v) for v in its.values())

    # how-many format
    if re.search(r'how many', low):
        counts = [count_option(o, n) for o in opts]
        if None in counts:
            return None
        c = counts[ans]
        if neg:
            c = n - c
        out = {'kind': 'pairs-count' if is_pair else 'count', 'n': n, 'correct': c, 'neg': neg,
               'texts': [its[k] for k in sorted(its)]}
        if c in (0, n):
            out['items'] = [(its[k], c == n) for k in sorted(its)]
        return out

    sets = [option_set(o, n) for o in opts]
    if None in sets:
        return None
    # "select the correct order / sequence": every option lists every item, so the key gives an order, not true and false
    if re.search(r'\b(correct|right|chronological|proper)\s+(order|sequence)\b', low) and all(len(st) == n for st in sets):
        return None
    s = sets[ans]
    truth = {k: ((k in s) != neg) for k in its}
    return {'kind': 'pairs' if is_pair else 'statements', 'n': n, 'correct': sum(truth.values()), 'neg': neg,
            'items': [(its[k], truth[k]) for k in sorted(its)], 'texts': [its[k] for k in sorted(its)]}


if __name__ == '__main__':
    import collections
    qs = load()
    c = collections.Counter()
    st = 0
    for q in qs:
        r = classify(q)
        c[r['kind'] if r else '-'] += 1
        if r and 'items' in r:
            st += len(r['items'])
    print(c, 'statements with known truth:', st)
