# The Great Rift Valley in Kenya for the Plates chapter: real heights (Copernicus DEM 30 m) and real colours (Sentinel-2 cloudless 2016 by EOX, CC BY 4.0).
# python -I scripts/geo/rift_land.py look|make RAW OUT
import sys, os, site
sys.path.append(site.getusersitepackages())
import numpy as np, cv2
MODE, RAW, OUT = sys.argv[1:4]
def heights(step=1):
    r = lambda n: cv2.imread(f'{RAW}/{n}.tif', cv2.IMREAD_UNCHANGED)[::step, ::step]
    return np.vstack([np.hstack([r('S01_00_E035'), r('S01_00_E036')]), np.hstack([r('S02_00_E035'), r('S02_00_E036')])])
def colours():
    r = lambda n: cv2.imread(f'{RAW}/sat-{n}.jpg')
    return np.vstack([np.hstack([r('nw'), r('ne')]), np.hstack([r('sw'), r('se')])])
def shade(h, m): # sunlight from the north-west, m = metres a dot
    gy, gx = np.gradient(cv2.GaussianBlur(h, (0, 0), 1), m); n = np.dstack([-gx * 2, -gy * 2, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True); return np.clip(n @ np.array([-.55, -.45, .7]), 0, 1)
if MODE == 'look':
    h = heights(4); print(h.dtype, h.shape, h.min(), h.max())
    c = cv2.resize(colours(), (1800, 1800), interpolation=cv2.INTER_AREA); s = shade(h, 123)
    a = cv2.applyColorMap((np.clip((h - 600) / 2600, 0, 1) * 255).astype('uint8'), cv2.COLORMAP_TURBO) * (.35 + .75 * s[..., None]); b = c * (.6 + .7 * s[..., None])
    for im in (a, b):
        for k in range(5):
            p = k * 450; cv2.line(im, (p, 0), (p, 1800), (255, 255, 255), 1); cv2.line(im, (0, p), (1800, p), (255, 255, 255), 1); cv2.putText(im, f'{35 + k * .5}', (p + 4, 16), 0, .5, (255, 255, 255), 1); cv2.putText(im, f'-{k * .5}', (4, p + 16), 0, .5, (255, 255, 255), 1)
    cv2.imwrite(f'{OUT}/look.jpg', np.clip(np.hstack([a, b]), 0, 255).astype('uint8'))
# ---- the pictures for the website. 1 unit = 3.5 km; x = east of 36.27 E, z = 0 at 1.44 S and negative to the north. The story looks west from the eastern edge, with the morning sun behind it. Height y = (metres - 1500) * .0012 (about 4 times too steep, so that the walls can be seen)
U = 111.2 / 3.5; LON, LAT = 36.27, -1.44
BOX = (35.2, 37.0, -1.44, 0.0); NEAR = (35.92, 36.72, -1.44, -0.64)
SUN = np.array([.62, .56, .46]); SUN = SUN / np.linalg.norm(SUN)
def cut(a, box, w, h, how=cv2.INTER_AREA): # a covers 35-37 E, 2 S - 0
    k = a.shape[1] / 2; x0, x1 = (box[0] - 35) * k, (box[1] - 35) * k; y0, y1 = -box[3] * k, -box[2] * k
    return cv2.resize(a[int(round(y0)):int(round(y1)), int(round(x0)):int(round(x1))], (w, h), interpolation=how)
if MODE == 'make':
    Y = (heights(1 if sys.argv[5] == 'near' else 2) - 1500) * .0012; part = sys.argv[5]
    # where the light of the sun falls, with the shadows of the cliffs, and how open the ground is to the sky
    def light(box, w, h):
        pad = .12; b = (box[0] - pad, min(37, box[1] + pad), max(-2, box[2] - pad), min(0, box[3] + pad)); d = (box[1] - box[0]) * U / w
        W, HH = int((b[1] - b[0]) * U / d), int((b[3] - b[2]) * U / d); y = cut(Y, b, W, HH).astype('float32')
        gx = np.gradient(y, d, axis=1); gz = np.gradient(y, d, axis=0) # rows go south = +z
        lit = np.clip((-gx * SUN[0] + SUN[1] - gz * SUN[2]) / np.sqrt(gx * gx + gz * gz + 1), 0, 1); sh = np.ones_like(y); X_, Y_ = np.meshgrid(np.arange(W, dtype='float32'), np.arange(HH, dtype='float32')); t = d * 1.5
        while t < 5:
            up = cv2.remap(y, X_ + SUN[0] * t / d, Y_ + SUN[2] * t / d, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); sh = np.minimum(sh, np.clip(.5 + (y + SUN[1] * t - up + .01) * 9 / (t + .25), 0, 1)); t *= 1.13
        ao = np.clip(1 + sum((y - cv2.GaussianBlur(y, (0, 0), s / d)) * k for s, k in ((.05, 3.0), (.2, 1.0), (.8, .35))), .45, 1.25)
        x0, y0 = int(round((box[0] - b[0]) * U / d)), int(round((b[3] - box[3]) * U / d)); s = np.s_[y0:y0 + h, x0:x0 + w]; f = lambda a: cv2.resize(a[s], (w, h)); return f(lit * sh), f(ao)
    def rich(c): # the haze of the air taken out, then clear, rich colours: greens go to emerald, bare ground to warm red gold
        c = np.clip(c[..., ::-1].astype('float32') / 255 - np.array([.030, .036, .034], 'float32'), 0, 1); lum = (c @ np.array([.30, .59, .11], 'float32'))[..., None]
        c = np.clip(lum + (c - lum) * 1.52, 0, 1); green = np.clip((c[..., 1:2] - c[..., 0:1]) * 14 + .35, 0, 1); c = c * (np.array([.88, 1.10, .70], 'float32') * green + np.array([1.16, 1.0, .76], 'float32') * (1 - green)); c = np.clip(c * 2.15, 0, 1.4) ** .86; return c / (1 + c * .22)
    def lakes(y): # lakes are quite level in the height data
        f = (np.abs(cv2.Laplacian(y, cv2.CV_32F)) < 2e-5).astype('float32'); f = (cv2.GaussianBlur(f, (0, 0), 2) > .8).astype('uint8'); n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(f, cv2.MORPH_OPEN, np.ones((7, 7), 'uint8'))); k = (st[:, 4] > 900).astype('float32'); k[0] = 0; print('lakes', int(k.sum())); return cv2.GaussianBlur(cv2.dilate(k[lab], np.ones((5, 5), 'uint8')), (0, 0), 1.0)[..., None]
    from PIL import Image
    for name, box, w in ([('far', BOX, 2048), ('near', NEAR, 2048)] if part != 'heights' else []):
        if name != part: continue
        h = int(round(w * (box[3] - box[2]) / (box[1] - box[0]))); L, A = light(box, w, h); im = rich(cut(colours(), box, w, h)); im = np.clip(im * A[..., None], 0, 1); k = lakes(cut(Y, box, w, h)); im = im * (1 - k) + np.array([.02, .17, .40], 'float32') * k
        out = np.dstack([im * 255, 24 + 231 * L]).astype('uint8'); Image.fromarray(out, 'RGBA').save(f'{OUT}/rift-{name}.webp', quality=74, alpha_quality=42, method=5, exact=True); Image.fromarray(np.clip(im * (.35 + 1.0 * L[..., None]) * 255, 0, 255).astype('uint8')).resize((w // 2, h // 2)).save(f'{sys.argv[4]}/{name}.jpg')
    if part != 'heights': sys.exit()
    # the heights: today, before the valley (its floor lifted back between the two walls), the volcanoes, and where the valley is
    w, h = 1024, 819; y = cut(Y, BOX, w, h).astype('float32'); lon = np.linspace(BOX[0], BOX[1], w); lat = np.linspace(BOX[3], BOX[2], h)
    west = np.interp(-lat, [0, .25, .5, .73, 1.0, 1.12, 1.25, 1.44], [36.0, 36.02, 36.02, 36.09, 36.14, 36.06, 36.0, 36.05]); east = np.interp(-lat, [0, .26, .53, .75, .9, 1.01, 1.21, 1.29, 1.44], [36.24, 36.24, 36.43, 36.53, 36.57, 36.61, 36.55, 36.48, 36.49])
    s = 1 / 60; wst = cv2.GaussianBlur(west.astype('float32').reshape(-1, 1), (1, 61), 14).ravel(); est = cv2.GaussianBlur(east.astype('float32').reshape(-1, 1), (1, 61), 14).ravel()
    inside = ((lon[None] > wst[:, None] - .03) & (lon[None] < est[:, None] + .03)); M = cv2.GaussianBlur(((lon[None] > wst[:, None]) & (lon[None] < est[:, None])).astype('float32'), (0, 0), 9)
    fine = y - cv2.GaussianBlur(y, (0, 0), 6); P = cv2.GaussianBlur(y, (0, 0), 6); small = None
    for q in (16, 8, 4, 2, 1): # the land that was there before: a smooth sheet from rim to rim
        a = cv2.resize(cv2.GaussianBlur(y, (0, 0), 3), (w // q, h // q), interpolation=cv2.INTER_AREA); i = cv2.resize(inside.astype('float32'), (w // q, h // q)) > .3; v = a.copy(); v[i] = (cv2.resize(small, (w // q, h // q))[i] if small is not None else a[~i].mean())
        for _ in range(700 if q > 2 else 60): b = cv2.blur(v, (3, 3), borderType=cv2.BORDER_REPLICATE); v[i] = b[i]
        small = v
    m2 = cv2.GaussianBlur(inside.astype('float32'), (0, 0), 2); P = np.maximum(y * (1 - m2) + (small + fine * .35) * m2, y * (1 - m2) + (y + .0) * m2 * 0)
    X_, Z_ = np.meshgrid((lon - LON) * U, -(lat - LAT) * U); V = np.zeros_like(y)
    for lo, la, r in ((36.35, -1.15, 5.2), (36.447, -.914, 2.6)):
        d = np.hypot(X_ - (lo - LON) * U, Z_ + (la - LAT) * U); ring = y[(d > r * .95) & (d < r * 1.05)]; base = np.median(ring); V = np.maximum(V, np.clip(y - base, 0, 9) * np.clip((r - d) / (r * .3), 0, 1)); print('volcano', lo, la, 'x', round((lo - LON) * U, 1), 'z', round(-(la - LAT) * U, 1), 'foot', round(float(base), 2), 'top', round(float(V.max()), 2))
    pack = lambda a: np.clip((a + 2) / 6 * 65535, 0, 65535).astype('uint16')
    for name, a, b in (('now', y - V, M), ('old', P, V / 1.6)): q = pack(a); Image.fromarray(np.dstack([q >> 8, q & 255, np.clip(b * 255, 0, 255)]).astype('uint8')).save(f'{OUT}/rift-{name}.webp', lossless=True, method=5)
    sh = np.hstack([np.clip((a + 1) / 4 * 255, 0, 255) for a in (y, P, V * 3 - 1, M * 4 - 1)]).astype('uint8'); Image.fromarray(sh).resize((2048, 410)).save(f'{sys.argv[4]}/heights.jpg'); print('front row', [round(float(v), 2) for v in y[-3, ::64]]); print('front old', [round(float(v), 2) for v in P[-3, ::64]])
if MODE == 'sky':
    s = cv2.imread(f'{RAW}/sky4k.hdr', cv2.IMREAD_UNCHANGED)[..., ::-1]; i = np.unravel_index(s.sum(2).argmax(), s.shape[:2]); print('sun at', i, 'azimuth', i[1] / 4096 * 360, 'height', 90 - i[0] / 2048 * 180, 'median', np.median(s[:1000], axis=(0, 1)), 'horizon', s[1000:1023].mean((0, 1)))
    from PIL import Image
    s = np.maximum(s, 0); e = (s / (s + 1)) ** (1 / 2.2); out = e[0:1100]; Image.fromarray((out * 255).astype('uint8')).save(f'{OUT}/rift-sky.webp', quality=93, method=5); Image.fromarray((out * 255).astype('uint8')).resize((2048, 550)).save(f'{sys.argv[4]}/sky.jpg')
