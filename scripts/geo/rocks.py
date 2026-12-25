# Makes the pictures and shapes of the rock stories from free scans and photos (see the credits on the page).
# python scripts/geo/rocks.py D:/upsc-atlas-geo/rocks-raw
import json, sys
import cv2
import numpy as np
R, OUT = sys.argv[1] + '/', 'public/geo/rocks/'
def save(name, im, q=86): cv2.imwrite(OUT + name + '.webp', im, [cv2.IMWRITE_WEBP_QUALITY, q])

# the granite, and the order in which its grains grow from the melt: dark mica first, then feldspar, quartz last in the gaps
g = cv2.resize(cv2.imread(R + 'photos/_Columbia_Pink_Granite.jpg'), (1536, 1024), interpolation=cv2.INTER_CUBIC)
save('granite', g, 88)
s = cv2.bilateralFilter(cv2.medianBlur(g, 7), 9, 40, 9).astype(np.float32); b, gg, r = s[..., 0], s[..., 1], s[..., 2]
light, warm = s.mean(2), r - b
kind = np.full(light.shape, 1, np.uint8); kind[(light < 128) & (warm < 48)] = 2; kind[light < 48] = 0
kind = cv2.medianBlur(kind, 9); when = np.zeros(light.shape, np.float32); rng = np.random.default_rng(4)
wob = cv2.GaussianBlur(rng.random(light.shape).astype(np.float32), (0, 0), 14); wob = (wob - wob.min()) / (wob.max() - wob.min())
for k, lo, hi, w in ((0, .04, .26, 31), (1, .22, .70, 91), (2, .66, .98, 61)):
    d = cv2.distanceTransform((kind == k).astype(np.uint8), cv2.DIST_L2, 5); m = cv2.dilate(d, np.ones((w, w), np.uint8)); m = cv2.GaussianBlur(np.maximum(m, 2), (0, 0), 6)
    when = np.where(kind == k, lo + (hi - lo) * np.clip(.78 * (1 - np.clip(d / m, 0, 1)) + .22 * wob, 0, 1), when)
save('grow', np.dstack([(kind * 120).astype(np.uint8), np.zeros_like(kind), (cv2.GaussianBlur(when, (0, 0), 1.2) * 255).astype(np.uint8)]), 96)
print('mica, feldspar, quartz:', [round(float((kind == k).mean()), 2) for k in range(3)])

# the place: a clear day in the hills of Namaqualand
h = np.nan_to_num(cv2.imread(R + 'goegap/goegap_4k.hdr', cv2.IMREAD_UNCHANGED)); h = h * (.34 / np.median(h)); h = h * (1 + h / 36) / (1 + h)
h = np.clip(h, 0, 1) ** (1 / 2.2); grey = h.mean(2, keepdims=True); h = np.clip(grey + (h - grey) * 1.32, 0, 1); save('hills', (h * 255).astype(np.uint8), 84)

def crop(src, name, box, size): x, y, w, hh = box; im = cv2.imread(R + 'photos/' + src); H, W = im.shape[:2]; save(name, cv2.resize(im[int(y * H):int((y + hh) * H), int(x * W):int((x + w) * W)], size, interpolation=cv2.INTER_AREA))
crop('Muscovite_mica_2.jpg', 'mica', (0, 0, 1, 1), (1024, 768)); crop('Graphite_Ceylon_36.jpg', 'graphite', (.16, .16, .66, .66), (768, 768)); crop('Pisolitic_bauxite_Alcoa_Bauxite_Mine_Ark.jpg', 'bauxite', (.08, .16, .76, .68), (768, 768)); crop('Hematite_with_streak.jpg', 'hematite', (.20, .30, .26, .30), (512, 512))

# shapes: positions, normals and picture places as small whole numbers
def shape(folder, res, mesh, name, tex=None):
    j = json.load(open(f'{R}{folder}/{folder}_{res}.gltf')); raw = open(f'{R}{folder}/{folder}.bin', 'rb').read(); p = j['meshes'][mesh]['primitives'][0]
    def acc(i): a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; n = {'VEC3': 3, 'VEC2': 2, 'SCALAR': 1}[a['type']]; t = {5126: np.float32, 5123: np.uint16, 5125: np.uint32}[a['componentType']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); return np.frombuffer(raw, t, a['count'] * n, o).reshape(-1, n)
    P, N, U, I = acc(p['attributes']['POSITION']), acc(p['attributes']['NORMAL']), acc(p['attributes']['TEXCOORD_0']), acc(p['indices']).ravel()
    lo, hi = P.min(0), P.max(0); c, half = (lo + hi) / 2, (hi - lo).max() / 2; assert len(P) < 65536
    head = np.array([len(P), len(I)], np.uint32).tobytes()
    open(f'{OUT}{name}.bin', 'wb').write(head + np.round((P - c) / half * 32767).astype(np.int16).tobytes() + np.round(N * 32767).astype(np.int16).tobytes() + np.round(np.clip(U % 1.00001, 0, 1) * 65535).astype(np.uint16).tobytes() + I.astype(np.uint16).tobytes()); print(name, len(P), len(I) // 3, ((hi - lo) / half).round(2))
    if tex: 
        for k, q in (('diff', 86), ('nor_gl', 88)): im = cv2.imread(f'{R}{folder}/textures/{folder}_{k}_{res}.jpg'); save(tex + ('' if k == 'diff' else '-n'), cv2.resize(im, (1024, 1024), interpolation=cv2.INTER_AREA), q)
shape('namaqualand_boulders_01', '1k', 0, 'boulder', 'boulder')
shape('namaqualand_boulders_01', '1k', 1, 'boulder2')
for i, n in ((1, 'a'), (3, 'b'), (4, 'c')): shape('namaqualand_stones_01', '2k', i, 'quartz-' + n, 'quartz' if n == 'a' else None)
