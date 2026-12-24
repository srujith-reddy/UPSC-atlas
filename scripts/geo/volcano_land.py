"""Volcano world, part 1: the land. python scripts/geo/volcano_land.py → public/geo/volcano/land*"""
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); from lib import *
OUT = 'public/geo/volcano/'; CACHE = 'D:/upsc-atlas-geo/cache/'; os.makedirs(CACHE, exist_ok=True)
S = 10.; SEA = -.12

def base(n):
    a = np.linspace(-S, S, n, dtype=np.float32); x, z = np.meshgrid(a, a); r = np.hypot(x, z); th = np.arctan2(z, x)
    wob = 1 + .13 * (fbm(x * .35 + 3, z * .35, n=3) - .5) * smooth(1, 5, r); R = r * wob
    cone = 5.7 * np.exp(-np.maximum(R - .8, 0) / 2.5) - 5.7 * np.exp(-9.2 / 2.5)
    rad = fbm(np.cos(th) * 5 + 9, np.sin(th) * 5 + 9, r * .22, n=4, ridge=True)
    cone = cone + (rad - .4) * .9 * smooth(.7, 2, r) * smooth(8, 3, r)
    rim = 5.55 + .28 * (noise(np.cos(th) * 1.6 + 5, np.sin(th) * 1.6 + 5) - .5) * 2
    bowl = rim - 1.25 * smooth(.95, .15, r + .12 * (fbm(x * 3, z * 3, n=3) - .5))
    h = np.where(r < .95, np.minimum(bowl, 9), cone); h = mix(np.minimum(bowl, cone + 1), cone, smooth(.8, 1.15, r))
    hills = (fbm(x * .28 + 4, z * .28 + 8, n=6) - .5) * 2.6 + .42
    mts = fbm(x * .2 + 1.4, z * .2 + 2.2, n=6, ridge=True) ** 1.35 * 4.3 * smooth(8.5, 15.5, np.hypot(x - 5, z - 5) * .98) * smooth(-1.5, -6, x)
    away = smooth(3, 8, r); h = h + hills * (.15 + .85 * away) + mts * smooth(5.5, 8, r)
    # a side vent on the left flank
    q = np.hypot(x - .25, z - 3.45); h = h + .42 * np.exp(-np.maximum(q - .16, 0) / .3) - .26 * smooth(.2, .02, q)
    # the sea, in the far right corner
    c = np.hypot(x - 12.2, z + 12.2) + 4.5 * (fbm(x * .4 + 7, z * .4 + 2, n=5) - .5); sea = smooth(9.3, 6.2, c)
    h = mix(h, -1.15 + .5 * fbm(x * .5, z * .5, n=4) - .35 * smooth(7, 3, c), sea)
    return h.astype(np.float32), x, z, r

def land():
    f = CACHE + 'land.npy'
    if os.path.exists(f) and '--fresh' not in sys.argv: return np.load(f)
    h, x, z, r = base(640); k = 640 / 20.
    e = erode(h * k / 8, drops=240000, power=.9) * 8 / k
    keep = smooth(1.15, .8, r); q = np.hypot(x - .25, z - 3.45); keep = np.maximum(keep, smooth(.6, .3, q))
    h = mix(e, h, keep); h = mix(h, blur(h, 1.6), smooth(5.5, 8, r) * .8); np.save(f, h); return h

def grow(h, n):
    m = h.shape[0]; t = np.linspace(0, m - 1, n, dtype=np.float32); i = np.clip(t.astype(int), 0, m - 2); f = t - i; f = f * f * (3 - 2 * f) * .5 + f * .5
    a = h[i] * (1 - f[:, None]) + h[i + 1] * f[:, None]; return a[:, i] * (1 - f) + a[:, i + 1] * f

def flows(h, n):
    """Lava runs down real gullies: walk downhill from the rim, then widen. Gives when it arrives (0..1) and how much is there."""
    k = (n - 1) / 20.; hs = blur(h, 2.2); gz, gx = np.gradient(hs); t = np.full((n, n), 9., np.float32); w = np.zeros((n, n), np.float32); yy, xx = np.mgrid[:n, :n].astype(np.float32)
    starts = [(.62, .9), (.98, .8), (2.5, .75), (-.55, .85), (-2.2, .7), (3.6, .7), (-1.35, .62)]
    for si, (ang, wide) in enumerate(starts):
        p = np.array([np.sin(ang), np.cos(ang)]) * 1.08 * k + (n - 1) / 2; v = np.array([np.sin(ang), np.cos(ang)]); L = 0; path = []
        while len(path) < 2600:
            i, j = p.astype(int)
            if not (3 < i < n - 4 and 3 < j < n - 4) or hs[i, j] < .02 or np.hypot(i - n / 2, j - n / 2) < .8 * k or L > (7.6 if si < 2 else 5.2) * k: break
            g = -np.array([gz[i, j], gx[i, j]]); g = g / (np.linalg.norm(g) + 1e-6); v = v * .72 + g * .28; v /= np.linalg.norm(v); p = p + v; L += 1; path.append((*p, L))
        path = np.array(path)[::2]; T = len(path)
        for m, (i, j, L) in enumerate(path):
            s = m / T; R = (.085 + .13 * s ** 1.5 + .03 * np.sin(m * .09 + si)) * k * wide * min(1, (T - m) / 30 + .3); a, b = int(max(i - R - 3, 0)), int(max(j - R - 3, 0)); c, d = int(i + R + 4), int(j + R + 4)
            q = np.hypot(yy[a:c, b:d] - i, xx[a:c, b:d] - j) / R; near = q < 1.15; sub = t[a:c, b:d]; sub[near] = np.minimum(sub[near], L / (7.6 * k)); np.maximum(w[a:c, b:d], smooth(1.1, .45, q), out=w[a:c, b:d])
    return np.minimum(t, 1), w

if __name__ == '__main__':
    N = 1024 if '--draft' in sys.argv else 2048; h = grow(land(), N); step = 20 / (N - 1); a = np.linspace(-S, S, N, dtype=np.float32); x, z = np.meshgrid(a, a); r = np.hypot(x, z)
    nb = normals(blur(h, 1.5), step); slope = 1 - nb[..., 1]
    n1 = fbm(x * .8, z * .8, n=5); n2 = fbm(x * 3 + 9, z * 3, n=4); n1 = np.clip((n1 - .5) * 1.7 + .5, 0, 1); n2 = np.clip((n2 - .5) * 1.7 + .5, 0, 1); w = smooth(.42, .58, n1)
    U, V = x * .23, z * .23
    C = lambda nm, s=1.: nosample(tex(nm, 'c'), U * s, V * s, w); H = lambda nm, s=1.: nosample(tex(nm, 'h'), U * s, V * s, w)
    norm = lambda c, tint, k=1.: np.clip(c / c.mean((0, 1)) * np.float32(tint), 0, 1) ** k
    grass = mix(norm(C('rocky_terrain_02', 1.6), [.055, .105, .02]), norm(C('aerial_grass_rock', 1.4), [.125, .15, .034]), smooth(.35, .7, n2))
    forest = norm(C('rocky_terrain_02', 2.3), [.014, .038, .010]); grass = mix(grass, forest, smooth(.46, .53, n1 + (n2 - .5) * .35) * .92)
    rock = norm(C('marble_cliff_05', 1.2), [.17, .15, .13]); lava = norm(C('dark_rock', 1.3), [.052, .047, .046]); red = norm(C('dark_rock', 1.3), [.2, .075, .045])
    ash = norm(C('tiger_rock', 1.1), [.17, .13, .105]); sand = norm(C('sandstone_cracks', 1.5), [.62, .47, .27]); snow = np.float32([.74, .8, .9]) * (.9 + .1 * n2[..., None])
    hd = H('dark_rock', 1.3); hc = H('marble_cliff_05', 1.2); hg = H('rocky_terrain_02', 1.6)
    col = mix(grass, rock, smooth(.16, .3, slope + (n2 - .5) * .16)); d = hg * .035
    d = mix(d, hc * .1, smooth(.16, .3, slope + (n2 - .5) * .16))
    vol = smooth(6.6, 4.1, r + (n1 - .5) * 4.2 + (n2 - .5) * 1.6)  # where volcanic rock takes over
    vc = mix(lava, ash, smooth(.45, .62, fbm(x * 1.1 + 5, z * 1.1, n=4)) * .8); vc = mix(vc, red, smooth(2.0, 1.0, r + (n2 - .5) * 1.4) * .75)
    col = mix(col, vc, vol); d = mix(d, hd * .13, vol)
    sn = smooth(1.35, 1.9, h + (n2 - .5) * .7 - slope * 1.1) * smooth(5.5, 7, r); col = mix(col, snow, sn); d = d * (1 - .6 * sn)
    beach = smooth(.2, .02, h - SEA + (n2 - .5) * .12) * (1 - vol); col = mix(col, sand, beach); d = d * (1 - .7 * beach)
    deep = smooth(SEA + .02, -1.2, h) * (r > 5); col = mix(col, col * np.float32([.35, .75, .8]), deep)
    full = h + d; nn = normals(full, step); ao = occlusion(full, step); sv = grow(sky_view(h[::2, ::2], step * 2), N); col = col * (ao * smooth(.05, 1., sv) ** 1.25)[..., None]
    wood = smooth(.5, .56, n1 + (n2 - .5) * .35) * smooth(.3, .16, slope) * (1 - vol) * (1 - sn) * (1 - beach) * smooth(.02, .12, h); wood[r < 4.6] = 0
    t, lw = flows(blur(h, 1), N); g = np.clip(blur(lw, N / 79) * 1.5, 0, 1)
    save(OUT + 'land.webp', col, 84); save(OUT + 'land-n.webp', nn * .5 + .5, 88, False); save(OUT + 'land-m.webp', np.stack([t, lw, g], -1)[::2, ::2], 88, False)
    np.round(np.clip(wood[N // 512::N // 256, N // 512::N // 256], 0, 1) * 255).astype(np.uint8).tofile(OUT + 'wood.u8')
    M = 385; hh = grow(h, M); hh.astype('<f4').tofile(CACHE + 'land385.f4'); np.round((hh + 4) / 12 * 65535).astype('<u2').tofile(OUT + 'land.u16'); np.save(CACHE + 'h2048.npy', h)
    lit = np.clip((nn * np.float32([-.45, .62, .64])).sum(-1), 0, 1)[..., None] * 2.6 + .5; im = np.clip(col * lit, 0, 1); im = mix(im, np.broadcast_to(np.float32([1, .25, .03]), im.shape), lw * .9); im = mix(im, np.broadcast_to(np.float32([.05, .4, .55]), im.shape), (h < SEA) * .6 * (r > 5)); save(CACHE + 'prev.jpg', im[::2, ::2]); print(h.min(), h.max(), [os.path.getsize(OUT + f) // 1024 for f in os.listdir(OUT)])
