"""The Hindi side of the elimination tricks page: public/data/pyq/tricks-hindi.json
  text: { question id: { English statement, stem line or option: the same line of UPSC's Hindi paper } }  for the examples on the page
  cues: { trick id: [[Hindi words, statements that have them, how many went the trick's way]] }  measured on the Hindi paper itself
  base: share of all statements that are correct
The Hindi words of a trick are not translations of the English ones: “can” is a good sign in English, but सकता also sits in “only X can”.
Needs hindi-gs.json. Run after analyse_tricks.py: python scripts/make_tricks_hindi.py
"""
import json
import re
import runpy

P = 'public/data/pyq/'
load = lambda f: json.load(open(P + f, encoding='utf-8'))  # noqa: E731
D, A = load('tricks.json'), load('answer-patterns.json')
GS = {q['id']: q for q in load('gs.json')['questions']}
HI = load('hindi-gs.json')['questions']
LINE = re.compile(r'^\s*\(?(?:\d{1,2}|[IVX]{1,4}|[A-D])\s?[.)]\s*(.*)$|^\s*(?:Statement|कथन)[\s\-–—]*(?:[IVX]+|\d)\s*[:.–—-]*\s*(.*)$')
body = lambda m: m.group(1) if m.group(1) is not None else m.group(2)  # noqa: E731


def lines(stem):
    # “Statement I :” may stand on a line of its own, above the statement
    stem = re.sub(r'((?:Statement|कथन)[\s\-–—]*[IVX]+\s*:)\s*\n', r'\1 ', stem)
    return [body(m) for m in map(LINE.match, stem.split('\n')) if m]


norm = lambda s: re.sub(r'\W+', ' ', s).strip().lower()  # noqa: E731


def pairs(qid):
    """English line -> Hindi line of one question: statements by their order, options by their letter, the lead-in line, the whole stem"""
    q, h = GS.get(qid), HI.get(qid)
    if not q or not h:
        return {}
    out = {norm(e): x for e, x in zip(q['options'], h['options'])}
    e, x = lines(q['stem']), lines(h['stem'])
    if len(e) == len(x):
        out.update({norm(a): b for a, b in zip(e, x)})
        out.update({norm(f'Statement {r}: {a}'): f'कथन {r}: {b}' for r, a, b in zip(('I', 'II', 'III'), e, x)})
    en, hn = [[y for y in s.split('\n') if y.strip()] for s in (q['stem'], h['stem'])]
    lead = lambda ls: ' '.join(y.strip() for y in ls[:next((k for k, y in enumerate(ls) if LINE.match(y)), len(ls))])  # noqa: E731
    out[norm(q['stem'])] = h['stem']
    if len(en) == len(hn):
        for a, b in zip(en, hn):
            out.setdefault(norm(a), b.strip())
    if lead(hn):
        out[norm(lead(en))] = lead(hn)
        out.setdefault(norm(en[0]), hn[0].strip())
    return out


text, missing = {}, []


def want(qid, s):
    if not isinstance(s, str) or qid not in GS or s == 'all of them' or not re.search('[A-Za-z]{2}', s):
        return
    p = pairs(qid)
    h = p.get(norm(s))
    if h is None and ' / ' in s:  # a look-alike pair of options
        parts = [p.get(norm(x)) for x in s.split(' / ')]
        h = ' / '.join(parts) if all(parts) else None
    if h is None:
        s0 = norm(s.rstrip('…'))
        h = next((v for k, v in p.items() if len(s0) > 25 and (k.startswith(s0) or s0.startswith(k) and len(k) > 40)), None)
    if h is None:
        missing.append((qid, s))
    else:
        text.setdefault(qid, {})[s] = h


def walk(o, qid=None):
    if isinstance(o, dict):
        qid = o.get('q', qid) if isinstance(o.get('q', qid), str) else qid
        for k, v in o.items():
            if k in ('text', 'stem', 'a', 'b', 'line', 'option', 'answer') and isinstance(v, str):
                want(qid, v)
            elif k == 'options':
                for x in v:
                    want(qid, x if isinstance(x, str) else x.get('text'))
            elif k not in ('practice', 'final'):
                walk(v, qid)
    elif isinstance(o, list):
        for x in o:
            walk(x, qid)


walk(D)
walk(A.get('examples', {}))

# ---------------------------------------------- the Hindi words themselves, against the answer keys
S = runpy.run_path('scripts/analyse_tricks.py', run_name='__main__')['S']
ST = []
for s in S:
    e, h = (lines(x[s['q']]['stem']) if s['q'] in x else [] for x in (GS, HI))
    if h and len(e) == len(h):
        ST.append((h[s['i']], s['true']))
w = lambda s: rf'(?<![\u0900-\u097F])(?:{s})(?![\u0900-\u097F])'  # noqa: E731
LIMIT = r'नहीं|केवल|सिर्फ|सभी|(?:किसी|कोई) भी|ही '
CUES = {  # trick: [(label, pattern, left out when this matches)]
    'extremes': [('केवल, सिर्फ़, मात्र', w('केवल|सिर्फ|सिर्फ़|मात्र'), None), ('सभी, समस्त, सारे', w('सभी|समस्त|सारे|सारा'), None),
                 ('किसी भी, कोई भी', w('(?:किसी|कोई) भी'), None), ('अनिवार्य, आवश्यक', 'अनिवार्य|आवश्यक', None)],
    'soft-tone': [('कुछ', w('कुछ|कतिपय'), 'केवल|ही '), ('सकता है, बिना किसी सीमा या “नहीं” के', 'सकत', LIMIT), ('सकता है, कैसे भी', 'सकत', None)],
    'trend-words': [('सतत / लगातार / निरंतर + बढ़ना-घटना', r'(?:सतत|लगातार|निरंतर|निरन्तर).{0,30}(?:वृद्धि|बढ़|घट|कम|गिर)', None)],
    'ministries': [('… मंत्रालय', 'मंत्रालय', None)],
    'cannot': [('नहीं … सकता', r'नहीं.{0,14}सक|सक.{0,8}नहीं', None)],
    'helps': [('मदद, सहायक, सहायता करता', 'मदद|सहायक|सहायता कर', None)],
    'connectors': [('जबकि', 'जबकि', None), ('किंतु, लेकिन, परंतु', 'लेकिन|किंतु|किन्तु|परंतु|परन्तु', None)],
    'examples': [('जैसे, सहित, समेत', 'जैसे|सहित|समेत', None)],
    'superlatives': [('सबसे, सर्वाधिक', 'सबसे|सर्वाधिक|अधिकतम', None), ('प्रथम, पहला', w('प्रथम|पहला|पहली|सर्वप्रथम'), None)],
}
predicts = {t['id']: t['predicts'] == 'correct' for t in D['tricks']}
cues = {t: [[label, len(f), sum(x == predicts[t] for x in f)]
            for label, p, no in rows
            for f in [[true for h, true in ST if re.search(p, h) and not (no and re.search(no, h))]]] for t, rows in CUES.items()}
out = {'text': text, 'cues': cues, 'base': round(100 * sum(x for _, x in ST) / len(ST), 1)}
json.dump(out, open(P + 'tricks-hindi.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(sum(map(len, text.values())), 'lines in Hindi;', len(missing), 'without;', len(ST), 'of', len(S), 'statements measured')
for m in missing:
    print('  no Hindi:', *m)
print(json.dumps(cues, ensure_ascii=False))
