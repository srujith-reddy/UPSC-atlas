"""Pictures shared by every geography world: smoke puffs, a tiling noise for lava and water, and the light of a real sky.
python scripts/geo/common.py → public/geo/common/"""
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); from lib import *
OUT = 'public/geo/common/'; os.makedirs(OUT, exist_ok=True)

def puff(seed, n=256, m=72):
    """A ball of smoke, looked through from the front. R, G, B: light from the left, from above, from the front. Alpha: thickness."""
    a = np.linspace(-1.12, 1.12, n, dtype=np.float32); x, y = np.meshgrid(a, -a); zs = np.linspace(1.1, -1.1, m, dtype=np.float32); q = seed * 13.7
    def dens(x, y, z):
        w = fbm(x * 1.5 + q, y * 1.5, z * 1.5 + 5, n=3) - .5; r = np.sqrt(x * x + y * y + z * z)
        return smooth(0, .22, .74 + w * .75 + (fbm(x * 3.6 + q, y * 3.6 + w, z * 3.6, n=4) - .5) * .85 - r)
    T = np.ones((n, n), np.float32); L = np.zeros((n, n, 3), np.float32)
    for z in zs:
        d = dens(x, y, z) * .34; hit = d.max() > 0
        if not hit: continue
        g = np.stack([sum(dens(x + e * v[0], y + e * v[1], z + e * v[2]) for e in (.12, .34)) for v in ((-1, 0, 0), (0, 1, 0), (0, 0, 1))], -1); lit = np.exp(-g * 1.15)
        k = 1 - np.exp(-d); L += (T * k)[..., None] * lit; T *= 1 - k
    A = 1 - T; return np.concatenate([L / np.maximum(A, .02)[..., None], A[..., None] * smooth(1.12, .95, np.sqrt(x * x + y * y))[..., None]], -1)

def tile(f, n=512):
    """Make noise repeat by fading it into itself."""
    a = np.arange(n, dtype=np.float32) / n; x, y = np.meshgrid(a, a); o = 0; wx, wy = smooth(0, 1, x), smooth(0, 1, y)
    parts = [(0, 0, 1 - wx, 1 - wy), (-1, 0, wx, 1 - wy), (0, -1, 1 - wx, wy), (-1, -1, wx, wy)]; W = sum((p * q) ** 2 for _, _, p, q in parts) ** .5
    m = .5
    for i, j, p, q in parts: o = o + (f((x - i), (y - j)) - m) * p * q
    return np.clip(o / W + m, 0, 1)

if 'puffs' in sys.argv:
    k = int(sys.argv[2]); np.save(f'D:/upsc-atlas-geo/cache/puff{k}.npy', puff(k + 1))
else:
    p = [np.load(f'D:/upsc-atlas-geo/cache/puff{k}.npy') for k in range(4)]; at = np.concatenate([np.concatenate(p[:2], 1), np.concatenate(p[2:], 1)], 0)
    Image.fromarray((np.clip(at, 0, 1) * 255).astype(np.uint8), 'RGBA').save(OUT + 'smoke.webp', quality=88, method=6)
    r = tile(lambda x, y: fbm(x * 5, y * 5, n=6)); r = np.clip((r - .5) * 1.8 + .5, 0, 1)
    def cells(x, y):
        o = 9.; s = 9.; ix, iy = np.floor(x * 9), np.floor(y * 9); rng = np.random.default_rng(4).random((9, 9, 2)).astype(np.float32); o1 = np.full_like(x, 9); o2 = np.full_like(x, 9)
        w = r - .5; px, py = x * 9 + w * .9, y * 9 + np.roll(w, 77, 0) * .9; ix, iy = np.floor(px).astype(int), np.floor(py).astype(int)
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                c = rng[(iy + b) % 9, (ix + a) % 9]; d = np.hypot(ix + a + c[..., 0] - px, iy + b + c[..., 1] - py); o2 = np.where(d < o1, o1, np.minimum(o2, d)); o1 = np.minimum(o1, d)
        return np.clip((o2 - o1) * 1.6, 0, 1)
    a = np.arange(512, dtype=np.float32) / 512; x, y = np.meshgrid(a, a); b = tile(lambda x, y: fbm(x * 14 + 3, y * 14, n=4)); b = np.clip((b - .5) * 1.8 + .5, 0, 1)
    save(OUT + 'noise.webp', np.stack([r, cells(x, y), b], -1), 92, False)
    # the sky: 1024 × 512 RGBE down to 256 × 128, uncompressed
    f = open(TEX + 'sky.hdr', 'rb').read(); i = f.index(b'\n\n') + 2; i = f.index(b'\n', i) + 1; buf = np.frombuffer(f, np.uint8, offset=i); H, Wd = 512, 1024; im = np.zeros((H, Wd, 4), np.uint8); k = 0
    for row in range(H):
        k += 4
        for ch in range(4):
            c = 0
            while c < Wd:
                v = int(buf[k]); k += 1
                if v > 128: im[row, c:c + v - 128, ch] = buf[k]; k += 1; c += v - 128
                else: im[row, c:c + v, ch] = buf[k:k + v]; k += v; c += v
    rgb = im[..., :3].astype(np.float32) * np.exp2(im[..., 3:].astype(np.float32) - 136); rgb = rgb.reshape(128, 4, 256, 4, 3).mean((1, 3)); mx = rgb.max(-1); e = np.ceil(np.log2(np.maximum(mx, 1e-9))); s = 256 / np.exp2(e)
    out = np.concatenate([np.clip(rgb * s[..., None], 0, 255), (e + 128)[..., None]], -1).astype(np.uint8)
    open(OUT + 'sky.hdr', 'wb').write(b'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y 128 +X 256\n' + out.tobytes()); print('sun', rgb.max(), np.unravel_index(mx.argmax(), mx.shape), [(q, os.path.getsize(OUT + q) // 1024) for q in os.listdir(OUT)])
    Image.fromarray((np.clip((at[..., :3] @ np.float32([.5, .6, .3])) * at[..., 3] + .25 * (1 - at[..., 3]), 0, 1) * 255).astype(np.uint8)).save('D:/upsc-atlas-geo/cache/smoke.jpg')
