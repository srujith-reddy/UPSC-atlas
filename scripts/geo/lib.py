"""Shared tools for baking the 3D geography worlds: noise, erosion, blending photographed textures, light occlusion."""
import numpy as np
from PIL import Image

TEX = 'D:/upsc-atlas-geo/textures/'  # CC0 photographs from polyhaven.com; not kept in the project

def tex(name, kind):
    im = np.asarray(Image.open(f'{TEX}{name}_{kind}.jpg').convert('L' if kind == 'h' else 'RGB'), np.float32) / 255
    return im ** 2.2 if kind == 'c' else im

def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

def mix(a, b, t):
    return a + (b - a) * (t[..., None] if np.ndim(a) == 3 and np.ndim(t) == 2 else t)

def blur(a, s):
    """Gaussian blur with mirrored edges."""
    if s < .3: return a
    r = int(np.ceil(s * 3)); k = np.exp(-np.arange(-r, r + 1) ** 2 / (2 * s * s)); k = (k / k.sum()).astype(np.float32)
    for ax in (0, 1):
        n = a.shape[ax]; p = [(r, r) if i == ax else (0, 0) for i in range(a.ndim)]
        L = 2 ** int(np.ceil(np.log2(n + 2 * r)))
        q = np.fft.irfft(np.fft.rfft(np.pad(a, p, 'reflect' if r < n else 'edge'), L, axis=ax) * np.fft.rfft(k, L).reshape([-1 if i == ax else 1 for i in range(a.ndim)]), L, axis=ax)
        a = np.take(q, np.arange(2 * r, 2 * r + n), axis=ax).astype(np.float32)
    return a

_G = np.random.default_rng(7).normal(size=(4096, 3)); _G = (_G / np.linalg.norm(_G, axis=1, keepdims=True)).astype(np.float32)
_H = np.random.default_rng(8).permutation(4096).astype(np.int32)
def noise(x, y, z=0.):
    """Smooth gradient noise in 3D, about 0..1, so that walls which meet at a corner match."""
    x, y, z = np.broadcast_arrays(np.float32(x), np.float32(y), np.float32(z)); o = 0
    i = [np.floor(v).astype(np.int32) for v in (x, y, z)]; f = [v - w for v, w in zip((x, y, z), i)]; s = [v * v * v * (v * (v * 6 - 15) + 10) for v in f]
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                g = _G[_H[(_H[(_H[(i[0] + a) & 4095] + i[1] + b) & 4095] + i[2] + c) & 4095]]
                d = g[..., 0] * (f[0] - a) + g[..., 1] * (f[1] - b) + g[..., 2] * (f[2] - c)
                o = o + d * (s[0] if a else 1 - s[0]) * (s[1] if b else 1 - s[1]) * (s[2] if c else 1 - s[2])
    return np.clip(o * .82 + .5, 0, 1)

def fbm(x, y, z=0., n=5, ridge=False):
    x, y, z = np.float32(x), np.float32(y), np.float32(z); o = 0; a = .5; t = 0
    for k in range(n):
        v = noise(x + 17.3 * k, y + 5.1 * k, z + 9.7 * k)
        o = o + a * ((1 - np.minimum(np.abs(2 * v - 1) * 1.6, 1)) ** 2 if ridge else v); t += a; a *= .5
        x, y = (x * .8 - y * .6) * 2.03, (x * .6 + y * .8) * 2.03; z = z * 2.03
    return o / t

def sample(img, u, v):
    """Tiled bilinear lookup; u and v in tiles, v upwards."""
    h, w = img.shape[:2]; x = np.float32(u) * w; y = -np.float32(v) * h
    i, j = np.floor(x).astype(np.int32), np.floor(y).astype(np.int32); a, b = x - i, y - j
    if img.ndim == 3: a, b = a[..., None], b[..., None]
    g = lambda q, p: img[q % h, p % w]
    return (g(j, i) * (1 - a) + g(j, i + 1) * a) * (1 - b) + (g(j + 1, i) * (1 - a) + g(j + 1, i + 1) * a) * b

def nosample(img, u, v, w):
    """Two scales and offsets mixed by w (0..1), so the tiles do not show."""
    return mix(sample(img, u, v), sample(img, v * .73 + .37, u * .73 + .61), w)

def erode(h, drops=160000, life=48, seed=3, power=1.):
    """Rain: many drops run downhill together, cutting where they speed up and dropping mud where they slow."""
    n = h.shape[0]; r = np.random.default_rng(seed); h = h.astype(np.float32).copy(); B = 8000
    for _ in range(drops // B):
        p = r.random((2, B)).astype(np.float32) * (n - 3) + 1; d = np.zeros((2, B), np.float32); vel = np.ones(B, np.float32); wat = np.ones(B, np.float32); mud = np.zeros(B, np.float32); live = np.ones(B, bool)
        for _ in range(life):
            i = p.astype(np.int32); f = p - i; q = i[0] * n + i[1]; H = h.ravel()
            a, b, c, e = H[q], H[q + 1], H[q + n], H[q + n + 1]
            g0 = (c - a) * (1 - f[1]) + (e - b) * f[1]; g1 = (b - a) * (1 - f[0]) + (e - c) * f[0]
            old = a * (1 - f[0]) * (1 - f[1]) + b * (1 - f[0]) * f[1] + c * f[0] * (1 - f[1]) + e * f[0] * f[1]
            d = d * .08 - np.stack([g0, g1]) * .92; L = np.hypot(*d) + 1e-9; d = d / L
            np_ = p + d; live &= (np_ > 1).all(0) & (np_ < n - 2).all(0) & (L > 1e-7); np_ = np.where(live, np_, p)
            i2 = np_.astype(np.int32); f2 = np_ - i2; q2 = i2[0] * n + i2[1]
            new = H[q2] * (1 - f2[0]) * (1 - f2[1]) + H[q2 + 1] * (1 - f2[0]) * f2[1] + H[q2 + n] * f2[0] * (1 - f2[1]) + H[q2 + n + 1] * f2[0] * f2[1]
            dh = new - old; cap = np.maximum(-dh, .002) * vel * wat * 5
            dep = np.where((dh > 0) | (mud > cap), np.where(dh > 0, np.minimum(dh, mud), (mud - cap) * .25), -np.minimum((cap - mud) * .3, np.maximum(-dh, 0))) * live * power
            mud = mud - dep; D = np.zeros(n * n, np.float32)
            for o, w in ((0, (1 - f[0]) * (1 - f[1])), (1, (1 - f[0]) * f[1]), (n, f[0] * (1 - f[1])), (n + 1, f[0] * f[1])):
                D += np.bincount(q + o, dep * w, n * n).astype(np.float32)
            h += np.clip(D, -.02, .02).reshape(n, n)
            vel = np.sqrt(np.maximum(vel * vel - dh * 4, 0)) * .98; wat *= .97; p = np_
    return h

def normals(h, step):
    """World normals of a height map (rows along z, columns along x)."""
    gz, gx = np.gradient(h, step); v = np.stack([-gx, np.ones_like(h), -gz], -1)
    return v / np.linalg.norm(v, axis=-1, keepdims=True)

def occlusion(h, step, sizes=(2, 5, 12, 30), k=1.):
    """How deep each point sits below its surroundings: darker in gullies and cracks."""
    o = np.ones_like(h)
    for s in sizes: o *= 1 - np.clip((blur(h, s) - h) / (s * step) * .55 * k, 0, .55)
    return o

def sky_view(h, step, dirs=16, reach=3.2):
    """How much open sky each point sees (0..1): gullies and mountain feet get dark, ridges stay bright."""
    n = h.shape[0]; o = np.zeros_like(h); D = np.unique(np.round(np.geomspace(1, reach / step, 13))).astype(int); m = D.max(); H = np.pad(h, m, 'edge')
    for a in np.arange(dirs) * 2 * np.pi / dirs:
        t = np.zeros_like(h)
        for d in D:
            i, j = int(round(np.sin(a) * d)), int(round(np.cos(a) * d)); t = np.maximum(t, (H[m + i:m + i + n, m + j:m + j + n] - h) / (d * step))
        o += 1 - t / np.sqrt(1 + t * t)
    return o / dirs

def save(path, img, q=86, linear=True):
    a = np.clip(img, 0, 1); a = a ** (1 / 2.2) if linear else a
    Image.fromarray((a * 255 + .5).astype(np.uint8)).save(path, quality=q, method=6)
