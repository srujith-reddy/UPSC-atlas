"""Maps for the moving continents. Run: python scripts/geo/drift.py D:/upsc-atlas-geo/maps [check folder]
Sources: sea depth and land height ETOPO (NOAA); plate borders PB2002 (Peter Bird 2003; GeoJSON by Hugo Ahlenius, ODC-BY);
movement of the continents: Seton and others 2012 (EarthByte, University of Sydney)."""
import json, os, sys, struct, numpy as np, cv2
from PIL import Image
S = sys.argv[1] + '/'; O = 'public/geo/plates/'; W, H = 2048, 1024

# ---- height of the land and depth of the sea
raw = open(S + 'etopo.nc', 'rb').read(); NY, NX = 1801, 3601
big = np.frombuffer(raw[-(NY * NX * 2 + (2 if NY * NX % 2 else 0)):][:NY * NX * 2], '>i2').reshape(NY, NX).astype(np.float32)[::-1]
print('Everest area', big[610:625, 2660:2680].max(), 'Mariana', big[770:800, 3215:3235].min())
ele = cv2.resize(big[:, :-1], (W, H), interpolation=cv2.INTER_AREA)
px = lambda lon, lat: np.stack([(np.asarray(lon, float) + 180) / 360 * W, (90 - np.asarray(lat, float)) / 180 * H], -1)

def fill(polys, w=W, h=H):
    m = np.zeros((h, w), np.uint8)
    for p in polys:
        q = px([a[0] for a in p], [a[1] for a in p]) * [w / W, h / H]; cv2.fillPoly(m, [np.round(q * 16).astype(np.int32)], 1, shift=4)
    return m > 0
plates = json.load(open(S + 'PB2002_plates.json')); code = {}
for f in plates['features']:
    g = f['geometry']; code.setdefault(f['properties']['Code'], []).extend([g['coordinates'][0]] if g['type'] == 'Polygon' else [p[0] for p in g['coordinates']])
P = {k: fill(v) for k, v in code.items()}; has = lambda *k: np.any([P[x] for x in k if x in P], axis=0)
print(len(P), sorted(P))
lat = 90 - (np.arange(H) + .5) * 180 / H; lon = (np.arange(W) + .5) * 360 / W - 180; LON, LAT = np.meshgrid(lon, lat)
inside = lambda *p: fill([list(p)])

# ---- the pieces of continent. 0 = no continent; 11 = young islands that did not exist long ago
IDS = ['', 'africa', 'samerica', 'namerica', 'greenland', 'eurasia', 'arabia', 'india', 'madagascar', 'australia', 'antarctica', 'young']
TREE = {'africa': 701, 'samerica': 201, 'namerica': 101, 'greenland': 102, 'eurasia': 301, 'arabia': 503, 'india': 501, 'madagascar': 702, 'australia': 801, 'antarctica': 802}
shelf = cv2.GaussianBlur(ele, (0, 0), 1.2) > -900
who = np.zeros((H, W), np.uint8)
who[has('AF', 'SO')] = 1; who[has('SA', 'ND', 'AP', 'SW', 'SC')] = 2; who[has('NA', 'JF', 'RI', 'GP', 'PM', 'CO')] = 3
who[has('EU', 'AT', 'AS', 'YA', 'ON', 'AM', 'OK', 'SU', 'BU', 'BH', 'MS', 'BS', 'TI')] = 5; who[has('AR')] = 6; who[has('IN')] = 7; who[has('AU', 'MO', 'WL')] = 9; who[has('AN', 'SL')] = 10; who[has('PA')] = 3
who[has('NA') & (LON > 60)] = 5; who[has('NA') & (LON < -169)] = 5
who[inside([-74, 78.5], [-60, 82.3], [-30, 84.5], [-8, 82.5], [-15, 70], [-40, 58], [-52, 58], [-58, 68], [-68, 75.2])] = 4
who[inside([42, -11], [52, -11], [52, -27], [42, -27])] = 8
who[inside([-20, 38], [-8.9, 43.5], [-6, 36], [0, 37], [11, 38], [15, 35.5], [25, 34], [34, 33.5], [36, 36.7], [30, 36], [26, 38], [18, 42], [8, 46], [-20, 60])] = 5
who[inside([68, 38], [62, 26], [66.5, 24.6], [69.5, 31], [71, 34], [74, 34.8], [78, 32], [82, 30], [88, 28], [95, 28.8], [97, 27], [94, 24], [92, 20], [110, 20], [110, 50], [68, 50])] = 5
young = np.zeros((H, W), bool)
for p in [[(-26, 62), (-12, 62), (-12, 67.5), (-26, 67.5)], [(-86, 24), (-80, 23.6), (-72, 22.2), (-58, 19.5), (-58, 11.6), (-63, 11.5), (-70, 13.2), (-79, 14.5), (-86, 19)], [(-92, 14.5), (-83, 16.2), (-77.5, 9.8), (-77.3, 7), (-86, 7)],
          [(117, 21), (123, 21), (128, 10), (127, 4.5), (120, 4), (116.6, 7.6)], [(118.4, 3), (126, 3), (131, 1), (131, -9.9), (124, -9), (113, -9.6), (113, -7.6), (118.6, -6.5)], [(145, -4), (156, -3), (170, -8), (180, -14), (180, -23), (160, -23), (148, -6.5)],
          [(-180, 50), (-164, 53.5), (-164, 55.6), (-180, 53.5)], [(165, 51), (180, 50), (180, 56), (165, 56)], [(-32, 36), (-22, 36), (-22, 41), (-32, 41)], [(-162, 17), (-153, 17), (-153, 23), (-162, 23)], [(-90, -53), (-40, -53)], [(-46, -61), (-22, -61), (-22, -52), (-40, -52.5)]]: young |= fill([p]) if len(p) > 2 else False
land = cv2.resize((ele > -30).astype(np.float32), (W, H)) > .5
crust = shelf & (who > 0) | (land & (who > 0)); crust &= ~(young & ~land)
n, lab, st, _ = cv2.connectedComponentsWithStats(crust.astype(np.uint8), connectivity=8); crust &= (st[lab, 4] > 60) | land  # no loose banks in the open sea
who = np.where(young & land, 11, who); idm = np.where(crust, who, 0).astype(np.uint8)
near = np.zeros((H, W), np.uint8); best = np.full((H, W), 1e9, np.float32)
for k in range(1, 12):
    if (idm == k).any(): d = cv2.distanceTransform((idm != k).astype(np.uint8), cv2.DIST_L2, 5); t = d < best; near[t] = k; best[t] = d[t]
edge = np.clip(.5 + (cv2.distanceTransform(crust.astype(np.uint8), cv2.DIST_L2, 5) - cv2.distanceTransform((~crust).astype(np.uint8), cv2.DIST_L2, 5)) / 16, 0, 1)
near[best > 9] = 0
Image.fromarray(near * 20).save(O + 'pieces.webp', lossless=True, method=6)

# ---- today's plates and their borders
NOW = ['', 'PA', 'NA', 'SA', 'AF', 'EU', 'AU', 'AN', 'IN', 'AR', 'NZ', 'PS', 'CO', 'CA', 'SC', 'SO', 'BU', 'JF']
today = np.zeros((H, W), np.uint8)
for i, k in enumerate(NOW[1:], 1): today[P[k]] = i
for k, i in {'SU': 5, 'YA': 5, 'AM': 5, 'OK': 5, 'ON': 5, 'AT': 5, 'AS': 5, 'BH': 6, 'MO': 6, 'WL': 6, 'TI': 6, 'BS': 5, 'MS': 5, 'ND': 3, 'AP': 3, 'PM': 13, 'RI': 12, 'GP': 10, 'EA': 10, 'JZ': 10, 'SW': 14, 'SL': 7, 'KE': 6, 'TO': 6, 'NI': 6, 'FT': 1, 'BR': 6, 'NH': 1, 'CR': 1, 'SB': 6, 'SS': 6, 'NB': 6, 'MN': 6, 'CL': 1, 'MA': 11}.items():
    if k in P: today[P[k] & (today == 0)] = i
hole = today == 0
for k in range(1, len(NOW)): pass
if hole.any(): lab0 = today.copy(); d = np.full((H, W), 1e9, np.float32); [np.copyto(lab0, k, where=(q := cv2.distanceTransform((today != k).astype(np.uint8), cv2.DIST_L2, 5)) < d) or np.minimum(d, q, out=d) for k in range(1, len(NOW))]; today = np.where(hole, lab0, today).astype(np.uint8)
# red: the plate. green: the other plate that lies nearest. next.webp: how far away that one is, 255 = 10.5 degrees
wide = np.concatenate([today[:, -200:], today, today[:, :200]], 1); d1 = np.full(wide.shape, 1e9, np.float32); other = np.zeros(wide.shape, np.uint8)
for k in range(1, len(NOW)):
    q = cv2.distanceTransform((wide != k).astype(np.uint8), cv2.DIST_L2, 5); t = (q > 0) & (q < d1); d1[t] = q[t]; other[t] = k
d1, other = d1[:, 200:-200] * 360 / W, other[:, 200:-200]
Image.fromarray(np.stack([today * 12, other * 12, today * 0], -1).astype(np.uint8)).save(O + 'today.webp', lossless=True, method=6)
Image.fromarray((np.clip(cv2.resize(d1, (1024, 512), interpolation=cv2.INTER_AREA) / 10.5, 0, 1) * 255).round().astype(np.uint8)).save(O + 'next.webp', lossless=True, method=6)
# how the plates move against each other: NUVEL-1A (DeMets 1994), relative to the Pacific: pole latitude, longitude, degrees in a million years
V = {'AF': (59.160, -73.174, .9270), 'AN': (64.315, -83.984, .8695), 'AR': (59.658, -33.193, 1.1107), 'AU': (60.080, 1.742, 1.0744), 'CA': (54.195, -80.802, .8160), 'CO': (36.823, -108.629, 1.9975), 'EU': (61.066, -85.819, .8591), 'IN': (60.494, -30.403, 1.1034), 'NA': (48.709, -78.167, .7486), 'NZ': (55.578, -90.096, 1.3599), 'SA': (54.999, -85.752, .6365), 'PA': (0, 0, 0)}
xyz = lambda lo, la: np.stack([np.cos(np.radians(la)) * np.sin(np.radians(lo)), np.sin(np.radians(la)), np.cos(np.radians(la)) * np.cos(np.radians(lo))], -1)
om = {k: xyz(b, a) * np.radians(c) * 6371 / 10 for k, (a, b, c) in V.items()}; om['SO'] = om['AF'] + xyz(-31, -35 + 20) * 0; om.update({k: om['EU'] for k in ('SU', 'YA', 'AM', 'OK', 'ON', 'AT', 'AS', 'BU')}); om['JF'] = om['PA'] + xyz(29, -35) * np.radians(.9) * 637 * 0
PART = {'SU': 'EU', 'YA': 'EU', 'AM': 'EU', 'OK': 'EU', 'ON': 'EU', 'AT': 'EU', 'AS': 'EU', 'BS': 'EU', 'MS': 'EU', 'BH': 'AU', 'MO': 'AU', 'WL': 'AU', 'TI': 'AU', 'KE': 'AU', 'TO': 'AU', 'NI': 'AU', 'BR': 'AU', 'SB': 'AU', 'SS': 'AU', 'NB': 'AU', 'MN': 'AU', 'ND': 'SA', 'AP': 'SA', 'PM': 'CA', 'RI': 'CO', 'GP': 'NZ', 'EA': 'NZ', 'JZ': 'NZ', 'SW': 'SC', 'SL': 'AN', 'FT': 'PA', 'NH': 'PA', 'CR': 'PA', 'CL': 'PA', 'MA': 'PS'}  # small plates that we count with a neighbour
om.update({k: om[v] for k, v in PART.items() if v in om and k not in om}); whole = lambda k: PART.get(k, k)
types = [np.zeros((H, W), np.uint8) for _ in range(3)]; tally = {}
for f in json.load(open(S + 'PB2002_boundaries.json'))['features']:
    pr = f['properties']; a, b = pr['PlateA'], pr['PlateB']; c = np.array(f['geometry']['coordinates'], float)[:, :2]
    if whole(a) == whole(b): continue  # a border inside one plate of our map
    for p, q in zip(c[:-1], c[1:]):
        if abs(p[0] - q[0]) > 180: continue
        k = 1 if pr['Type'] == 'subduction' else -1
        if k < 0:
            m = xyz(*((p + q) / 2)); t = xyz(*q) - xyz(*p); t /= np.linalg.norm(t) + 1e-12; nrm = np.cross(m, t)  # left of the line
            if {a, b} == {'AF', 'SO'} or {a, b} == {'AN', 'SO'} or {a, b} == {'JF', 'PA'}: k = 0
            elif {whole(a), whole(b)} == {'BU', 'EU'}: k = 0 if p[1] > 6 else 2  # the Andaman Sea opens; the Sumatra fault slides
            elif {a, b} == {'IN', 'AU'}: k = -1
            elif a in om and b in om:
                v = np.cross(om[a] - om[b], m); out = v @ nrm; along = v @ t
                # which side is A on? look a little to the left
                s = m + nrm * .02; s /= np.linalg.norm(s); la, lo = np.degrees(np.arcsin(s[1])), np.degrees(np.arctan2(s[0], s[2])); yy, xx = int((90 - la) / 180 * H), int((lo + 180) / 360 * W) % W
                if not (a in P and P[a][min(yy, H - 1), xx]): out = -out
                k = 2 if abs(along) > 1.6 * abs(out) else 0 if out > 0 else 1
            else: k = 1 if (LAT[0, 0] and -12 < p[1] < 45 and 90 < p[0] < 160) else 2
        if k < 0: continue
        tally[k] = tally.get(k, 0) + 1; e = np.round(px([p[0], q[0]], [p[1], q[1]]) * 16).astype(np.int32); cv2.line(types[k], tuple(map(int, e[0])), tuple(map(int, e[1])), 255, 1, cv2.LINE_AA, 4)
print('pieces of border: apart, together, past', tally)
near8 = lambda m: (np.clip(1 - cv2.distanceTransform((m < 100).astype(np.uint8), cv2.DIST_L2, 5) / 14, 0, 1) * 255).astype(np.uint8)

# ---- proof from the rocks, drawn on today's map (simplified from the maps in Wegener, du Toit and NCERT)
proof = {
  'ice': [[(-57, -20), (-46, -22), (-48, -32), (-58, -34), (-64, -30)], [(16, -22), (32, -20), (31, -30), (20, -34), (17, -30)], [(76, 17), (87, 19), (87, 25), (78, 25)], [(115, -23), (124, -20), (138, -26), (142, -36), (118, -34)], [(-180, -78), (180, -78), (180, -90), (-180, -90)]],
  'fern': [[(-60, -14), (-46, -18), (-48, -33), (-68, -46), (-68, -28)], [(14, -14), (40, -6), (36, -26), (24, -34), (17, -32)], [(73, 15), (87, 18), (89, 26), (75, 25)], [(44, -14), (50, -15), (47, -25), (44, -23)], [(114, -20), (130, -14), (147, -18), (152, -30), (146, -39), (116, -34)], [(-60, -76), (0, -72), (60, -70), (160, -74), (170, -84), (-60, -84)]],
  # Irati beds of the Parana basin; Whitehill beds of the Karoo in South Africa
  'mesosaurus': [[(-53.5, -17), (-50.5, -17.5), (-47.3, -21.5), (-48, -25), (-49, -28.5), (-52.5, -31), (-55.5, -31), (-54.5, -29.5), (-51.5, -26.5), (-51, -23), (-53.5, -19)], [(19.5, -31), (24.8, -28.5), (26.5, -30.5), (26.5, -32.8), (22, -33.4), (19.8, -33)]],
  'oldrock': [[(-52, 3), (-44, -1), (-39, -3.5), (-35, -6), (-36, -11), (-44, -12), (-52, -5)], [(-10, 5), (0, 5.5), (8, 5), (12, 1), (14, -4), (20, 4), (12, 12), (-6, 13)]],
}
soft = lambda m: (cv2.GaussianBlur((m & (cv2.GaussianBlur(ele, (0, 0), 2) > -300)).astype(np.float32), (0, 0), 5) * 255).astype(np.uint8)
gx = cv2.Sobel(ele, cv2.CV_32F, 1, 0) / 8 / np.maximum(np.cos(np.radians(LAT)), .15); gy = cv2.Sobel(ele, cv2.CV_32F, 0, 1) / 8; sq = lambda g: (127.5 + 127.5 * np.tanh(g / 420)).astype(np.uint8)
deep = np.where(ele < 0, .56 * (1 - np.sqrt(np.clip(-ele / 10500, 0, 1)) ** 1.2), .56 + .44 * np.clip(ele / 6500, 0, 1) ** .6)
Image.fromarray(np.concatenate([(deep * 255).astype(np.uint8), sq(gx), sq(-gy), (edge * 255).astype(np.uint8)])).save(O + 'depth.webp', quality=86, method=5)
FW, FH = 3600, 1800; fe = cv2.resize(big[:, :-1], (FW, FH), interpolation=cv2.INTER_CUBIC); fl = np.maximum(np.cos(np.radians(90 - (np.arange(FH) + .5) * 180 / FH)), .15)[:, None]  # the same slopes once more, twice as fine; the page fetches them later
Image.fromarray(np.concatenate([sq(cv2.Sobel(fe, cv2.CV_32F, 1, 0) / 4.55 / fl), sq(-cv2.Sobel(fe, cv2.CV_32F, 0, 1) / 4.55)])).save(O + 'slopes.webp', quality=60, method=6)
half = lambda m: cv2.resize(m, (1024, 512), interpolation=cv2.INTER_AREA)
Image.fromarray(np.concatenate([near8(t) for t in types])).save(O + 'borders.webp', quality=80, method=5)
Image.fromarray(np.concatenate([half(soft(fill(v))) for v in proof.values()])).save(O + 'proof.webp', quality=82, method=5)

# ---- where each piece was: turns that carry it from today's place to its place t million years ago
rows = {}
for l in open(S + 'seton.rot', errors='ignore'):
    w = l.split()
    if len(w) > 5 and w[0].isdigit() and w[0] != '999': rows.setdefault(int(w[0]), []).append([float(x) for x in w[1:5]] + [int(w[5])])
def quat(la, lo, an): a = np.radians(an) / 2; return np.r_[xyz(lo, la) * np.sin(a), np.cos(a)]
def mul(a, b): return np.r_[a[3] * b[:3] + b[3] * a[:3] + np.cross(a[:3], b[:3]), a[3] * b[3] - a[:3] @ b[:3]]
def slerp(a, b, t):
    d = a @ b; b = -b if d < 0 else b; d = min(abs(d), 1); th = np.arccos(d)
    return a if th < 1e-7 else (np.sin((1 - t) * th) * a + np.sin(t * th) * b) / np.sin(th)
def turn(p, t):
    if p in (0, 1): return np.array([0, 0, 0, 1.]) if p == 0 or 1 not in rows else step(1, t)
    return step(p, t)
def step(p, t):
    r = rows[p]
    for a, b in zip(r[:-1], r[1:]):
        if a[0] <= t <= b[0] and b[0] > a[0] and a[4] == b[4]: return mul(turn(a[4], t), slerp(quat(*a[1:4]), quat(*b[1:4]), (t - a[0]) / (b[0] - a[0])))
    return mul(turn(r[-1][4], t), quat(*r[-1][1:4]))
AGES = list(range(0, 201, 10)); out = {}
for k, i in TREE.items():
    q = [turn(i, t) for t in AGES]
    for j in range(1, len(q)):
        if q[j] @ q[j - 1] < 0: q[j] = -q[j]
    out[k] = [round(float(x), 4) for v in q for x in v]
json.dump({'ages': AGES, 'ids': IDS[1:], 'turns': out, 'plates': NOW[1:], 'poles': {k: [round(float(x), 3) for x in v] for k, v in om.items() if k in NOW}}, open('src/geo/plates/drift.json', 'w'), separators=(',', ':'))
def back(q, v): u, w = -q[:3], q[3]; return v + 2 * np.cross(u, np.cross(u, v) + w * v)
def place(k, lo, la, t): q = np.array(out[k][t // 10 * 4:t // 10 * 4 + 4]); u, w = q[:3], q[3]; v = xyz(lo, la); v = v + 2 * np.cross(u, np.cross(u, v) + w * v); return round(float(np.degrees(np.arcsin(v[1]))), 1)
print('latitude of Nagpur', {t: place('india', 79, 21, t) for t in (0, 20, 50, 60, 70, 80, 120, 150, 200)})
for f in ('pieces', 'today', 'depth', 'borders', 'proof'): print(f, os.path.getsize(O + f + '.webp') // 1024, 'KB')

if len(sys.argv) > 2:
    D = cv2.resize(np.asarray(Image.open('public/geo/globe/day.webp').convert('RGB')), (W, H)); w, h = 720, 360; lo, la = np.meshgrid((np.arange(w) + .5) * .5 - 180, 90 - (np.arange(h) + .5) * .5); v = xyz(lo, la); pics = []
    for t in (0, 20, 50, 70, 100, 130, 160, 200):
        im = np.zeros((h, w, 3), np.uint8) + np.uint8([10, 30, 70])
        for i, k in enumerate(IDS[1:-1], 1):
            b = back(np.array(out[k][t // 10 * 4:t // 10 * 4 + 4]), v); y = np.clip(((90 - np.degrees(np.arcsin(np.clip(b[..., 1], -1, 1)))) / 180 * H).astype(int), 0, H - 1); x = ((np.degrees(np.arctan2(b[..., 0], b[..., 2])) + 180) / 360 * W).astype(int) % W
            m = idm[y, x] == i; im[m] = np.where(ele[y, x][m][:, None] > 0, D[y, x][m], [70, 120, 150])
        cv2.putText(im, str(t), (8, 350), 0, .8, (255, 255, 255), 2); pics.append(im)
    Image.fromarray(np.vstack([np.hstack(pics[i:i + 2]) for i in range(0, 8, 2)])).save(sys.argv[2] + '/drift.jpg', quality=88)
    b = np.dstack([near8(types[0]), near8(types[2]), near8(types[1])]); pal = np.random.RandomState(4).randint(40, 140, (20, 3)); Image.fromarray(np.maximum(b * (b > 200), pal[today]).astype(np.uint8)).resize((1440, 720)).save(sys.argv[2] + '/borders.jpg', quality=88)
