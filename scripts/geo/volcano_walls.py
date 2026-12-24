"""Volcano world, part 2: the cut walls. python scripts/geo/volcano_walls.py A|B|C|D|E|F [--draft]
A, B: the two walls inside the cut (from the centre outwards along x and z). C, D: the outer sides (z = 10 and x = 10). E, F: the far sides (z = -10 and x = -10)."""
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); from lib import *
OUT = 'public/geo/volcano/'; CACHE = 'D:/upsc-atlas-geo/cache/'; W = sys.argv[1]; DR = .5 if '--draft' in sys.argv else 1
BOT = -9.; cut = W in 'AB'; TOP = 3. if W in 'CD' else 6.; S0, S1 = (0., 10.) if cut else (-10., 10.); P = (128 if cut else 84) * DR
nx, ny = int((S1 - S0) * P), int((TOP - BOT) * P)
s, y = np.meshgrid(np.linspace(S0, S1, nx, dtype=np.float32), np.linspace(TOP, BOT, ny, dtype=np.float32))
X, Z = {'A': (s, 0 * s), 'B': (0 * s, s), 'C': (s, 0 * s + 10), 'D': (0 * s + 10, s), 'E': (s, 0 * s - 10), 'F': (0 * s - 10, s)}[W]
h = np.load(CACHE + 'land.npy'); n = h.shape[0]; line = lambda q: np.interp(np.linspace(S0, S1, nx), np.linspace(-10, 10, n), q)
c = (n - 1) // 2; top = {'A': (h[c] + h[c + 1]) / 2, 'B': (h[:, c] + h[:, c + 1]) / 2, 'C': h[-1], 'D': h[:, -1], 'E': h[0], 'F': h[:, 0]}[W]
surf = line(top).astype(np.float32)[None, :]; r = np.hypot(X, Z)
big = fbm(X * .22, Z * .22, y * .1, n=3) - .5; mid = fbm(X * .9 + 4, Z * .9, y * .9, n=4) - .5; fine = fbm(X * 5, Z * 5, y * 5, n=3) - .5
up = .9 * np.exp(-r / 2.6)  # the layers bend up near the pipe
depth = (np.minimum(surf, .35 + .25 * smooth(4, 8, r)) if cut else surf) - y  # below the old ground
d = -y + big * 2.2 + up + mid * .35 + fine * .06
hs, vs = (s if W in 'ACE' else -s) * .3, y * .3
def T(nm, k, tint, g=1.):
    w = smooth(-.06, .06, mid); return np.clip(nosample(tex(nm, 'c'), hs * k, vs * k, w) / tex(nm, 'c').mean((0, 1)), 0, 3) ** g * np.float32(tint), nosample(tex(nm, 'h'), hs * k, vs * k, w)
band = lambda f, a=1.: .5 + .5 * np.sin((d + mid * .25) * f) * a
yel, yh = T('sandstone_cracks', 1.3, [.74, .40, .07]); lim, lh = T('marble_cliff_05', 1.1, [.56, .45, .31]); org, oh = T('cliff_side', .9, [.55, .145, .035], 1.15)
brk, bh = T('rock_wall_10', .95, [.25, .125, .075], 1.15); gra, gh = T('marble_cliff_05', .8, [.165, .125, .135], 1.5); dee, dh = T('tiger_rock', .7, [.21, .045, .025], 1.1)
# from the top: soil, yellow sandstone, pale limestone, red shale, brown blocks, granite, hot deep rock
stack = [(-9, yel * (.82 + .3 * band(13))[..., None], yh * .7 + band(13) * .3, .9), (1.05, lim * (.86 + .2 * band(9))[..., None], lh, 1.), (1.85, org * (.7 + .5 * band(17))[..., None], oh * .7 + band(17) * .3, .75), (3.05, brk, bh, 1.05), (4.9, gra, gh, .85), (6.9, dee, dh, .9)]
col = np.zeros((*s.shape, 3), np.float32); ht = np.zeros_like(s); gap = np.ones_like(s)
for i, (at, cc, hh, prom) in enumerate(stack):
    t = smooth(-.03, .03, d - at) if i else np.ones_like(s); col = mix(col, cc, t); ht = ht * (1 - t) + (hh * .16 + prom * .2) * t
    if i: gap = np.minimum(gap, smooth(.0, .075, np.abs(d - at)))
hill, hh_ = T('marble_cliff_05', 1., [.27, .21, .16], 1.3); hi = smooth(.55, .75, y + mid) * (0 if cut else 1); col = mix(col, hill, hi); ht = ht * (1 - hi) + (hh_ * .16 + .18) * hi; gap = np.maximum(gap, hi)
soil = smooth(.3, .17, depth + mid * .3) * (y < .8 if cut else 1); so, sh = T('tiger_rock', 1.6, [.10, .055, .028], .7); col = mix(col, so, soil); ht = ht * (1 - soil) + (sh * .08 + .14) * soil
if cut:  # inside the mountain: old lava and old ash, one on top of the other
    lvl = (surf - y) / np.maximum(surf - .3, .25); inn = smooth(-.02, .03, y - (.3 + big * .5)); bed = (surf - y) * (1 + .1 * s) + mid * .3 + fine * .07
    pat = np.interp(bed, np.cumsum([0, .22, .3, .16, .34, .2, .28, .24, .36, .18, .4, .26, .4, .3, .4, .3, .5, .3, .5]), np.arange(19)); odd = np.floor(pat).astype(int) % 2; fr = pat - np.floor(pat)
    al, ah = T('dark_rock', 1.2, [.085, .066, .062]); aa, ash = T('tiger_rock', 1.5, [.43, .31, .215], .45); rd = np.float32([.40, .12, .055])
    aa = aa * (.75 + .4 * noise(bed * 0 + 3, bed * 11, np.floor(pat) * 3.7))[..., None]; al = mix(al, al * .3 + rd * .6, smooth(.25, .02, fr) * .8)
    cc = np.where(odd[..., None] == 0, al, aa); cc = cc * (.66 + .34 * smooth(0, .12, np.minimum(fr, 1 - fr)))[..., None]; hh = np.where(odd == 0, .3 + ah * .22, .16 + ash * .06)
    col = mix(col, cc, inn); ht = ht * (1 - inn) + hh * inn; gap = np.where(inn > .5, 1, gap)
gap = blur(gap, 1.2 * DR); ht = blur(ht, 1.1 * DR); step = 1 / P
masks = None
if cut:  # magma: distance to each body, negative inside, and the moment it fills
    j = mid * .55 + fine * .12; INF = 9.
    ch = (((s / 3.7) ** 2.7 + (np.abs(y + 6.3 - .22 * np.cos(s * 1.5)) / 1.38) ** 2.3) ** .42 - 1) * 1.38 + j * .55; pipe = s - (.27 + .16 * smooth(-3.4, -5.1, y) * 2 + .1 * smooth(2.8, 4.3, y)) + j * .28; pipe = np.where((y > -5.6) & (y < 4.28), pipe, INF)
    bodies = [(ch, .12 + .22 * smooth(-7.8, -5.2, y)), (pipe, .36 + .34 * smooth(-5.2, 4.3, y))]
    if W == 'B': yy = y; mid_ = .27 + (3.45 - .27) * smooth(-2.6, .55, yy) ** 1.35; sl = np.gradient(mid_[:, 0], yy[:, 0])[:, None]; side = np.where((yy > -2.7) & (yy < .75), np.abs(s - mid_) / np.sqrt(1 + sl ** 2) - .12, INF) + j * .16; bodies.append((side, .72 + .1 * smooth(-2.6, .7, y)))
    if W == 'A':
        sill = np.maximum(np.abs(y + 1.86 + (big * 2.2 - .9 * np.exp(-r / 2.6)) * -1 * 1) - .13 * smooth(6.6, 5.2, s), s - 6.6)
        lac = np.maximum(-(y + 3.3 - big * 1.4), y + 3.3 - big * 1.4 - 1.02 * np.sqrt(np.clip(1 - ((s - 5.9) / 1.75) ** 2, 0, 1))); lac = np.where(np.abs(s - 5.9) < 1.9, lac, INF); feed = np.maximum(np.abs(s - 5.9 + .25 * (y + 5)) - .09, np.abs(y + 4.6) - 1.45)
        bodies += [(sill + j * .1, .9 + 0 * y), (np.minimum(lac, feed) + j * .12, .9 + 0 * y)]
    if W == 'B': dy = np.maximum(np.abs(s - (6.1 + .38 * (y + 4.5)) ) / 1.07 - .1, np.maximum(y + .75, -(y + 6.4))); con = np.maximum(np.abs(s - (3.3 + .5 * (y + 6))) / 1.12 - .06, np.maximum(y + 3.6, -(y + 6.2))); bodies += [(np.minimum(dy, con) + j * .1, .9 + 0 * y)]
    sd = np.full_like(s, INF); when = np.ones_like(s)
    for q, w in bodies: k = q < sd; sd = np.where(k, q, sd); when = np.where(k, w, when)
    masks = np.stack([smooth(.035, -.035, sd), np.exp(-np.maximum(sd, 0) / .5), when], -1)
nn = np.stack([-np.gradient(ht, step, axis=1), np.gradient(ht, step, axis=0), np.full_like(ht, .55)], -1); nn /= np.linalg.norm(nn, axis=-1, keepdims=True)
ao = occlusion(ht * .6, step, tuple(max(1, q * DR) for q in (2, 5, 14))); under = 1 - .45 * smooth(.35, 0, surf - y)
col = col * (ao ** 1.3 * (.35 + .65 * gap) * under)[..., None] * (1.12 - .18 * smooth(0, 9, -y))[..., None]
col = np.where((y > surf + .03)[..., None], col * .9, col)
save(OUT + f'wall{W}.webp', col, 84); save(OUT + f'wall{W}-n.webp', nn * .5 + .5, 86, False)
if masks is not None: save(OUT + f'wall{W}-m.webp', masks[::2, ::2], 90, False)
im = col * (np.clip(nn @ np.float32([-.45, .5, .74]), 0, 1) * 1.9 + .35)[..., None]
if masks is not None: im = mix(im, np.broadcast_to(np.float32([1, .22, .02]), im.shape), masks[..., 0] * .9)
im[np.broadcast_to(y > surf, s.shape)] = .5; save(CACHE + f'wall{W}.jpg', im[::max(1, int(2 * DR)), ::max(1, int(2 * DR))]); print(W, col.shape, [os.path.getsize(OUT + f) // 1024 for f in os.listdir(OUT) if f.startswith('wall' + W)])
