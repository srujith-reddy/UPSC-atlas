# Mountain relief for the plates story: noise, then rain that carves valleys drop by drop.
# Writes public/geo/plates/relief.webp: red and green hold the height (12 bits), blue shows where water has run. Run: python scripts/geo/relief.py
import numpy as np
from PIL import Image
rng = np.random.default_rng(7); W, H = 1024, 512

def noise(fx, fy, ridged):
    out = np.zeros((H, W)); amp = 1.; tot = 0.
    for o in range(8):
        nx, ny = fx * 2 ** o, fy * 2 ** o; g = rng.random((ny, nx, 2)) * 2 - 1
        x = np.arange(W) / W * nx; y = np.arange(H) / H * ny; xi, yi = x.astype(int), y.astype(int); xf, yf = x - xi, y - yi
        u, v = xf ** 3 * (xf * (xf * 6 - 15) + 10), (yf ** 3 * (yf * (yf * 6 - 15) + 10))[:, None]
        d = lambda a, b: g[np.ix_((yi + b) % ny, (xi + a) % nx)][..., 0] * (xf - a) + g[np.ix_((yi + b) % ny, (xi + a) % nx)][..., 1] * (yf - b)[:, None]
        n = (d(0, 0) * (1 - u) + d(1, 0) * u) * (1 - v) + (d(0, 1) * (1 - u) + d(1, 1) * u) * v
        n = 1 - np.abs(n) * 2.2 if ridged else n; n = n * n if ridged else n
        out += n * amp; tot += amp; amp *= .47
    return (out - out.min()) / (out.max() - out.min())

h = noise(5, 3, True) * .78 + noise(4, 2, False) * .22; h = (h - h.min()) / (h.max() - h.min()) * 60.
flow = np.zeros((H, W)); N = 24000
# many drops at once; each picks up soil on steep ground and drops it where the slope is gentle (the picture repeats at its edges)
for rnd in range(26):
    px, py = rng.random(N) * W, rng.random(N) * H; dx = np.zeros(N); dy = np.zeros(N); v = np.ones(N); w = np.ones(N); s = np.zeros(N)
    for step in range(46):
        x0, y0 = np.floor(px).astype(int), np.floor(py).astype(int); fx, fy = px - x0, py - y0; X0, Y0, X1, Y1 = x0 % W, y0 % H, (x0 + 1) % W, (y0 + 1) % H
        a, b, c, d = h[Y0, X0], h[Y0, X1], h[Y1, X0], h[Y1, X1]
        gx = (b - a) * (1 - fy) + (d - c) * fy; gy = (c - a) * (1 - fx) + (d - b) * fx; z = a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * (1 - fx) * fy + d * fx * fy
        dx = dx * .1 - gx * .9; dy = dy * .1 - gy * .9; l = np.hypot(dx, dy) + 1e-9; dx /= l; dy /= l; qx, qy = px + dx, py + dy
        i0, j0 = np.floor(qx).astype(int), np.floor(qy).astype(int); ex, ey = qx - i0, qy - j0
        z2 = h[j0 % H, i0 % W] * (1 - ex) * (1 - ey) + h[j0 % H, (i0 + 1) % W] * ex * (1 - ey) + h[(j0 + 1) % H, i0 % W] * (1 - ex) * ey + h[(j0 + 1) % H, (i0 + 1) % W] * ex * ey
        dz = z2 - z; cap = np.maximum(-dz, .012) * v * w * 5.; up = dz > 0
        put = np.where(up, np.minimum(dz, s), np.where(s > cap, (s - cap) * .28, 0)); take = np.where((~up) & (s <= cap), np.minimum((cap - s) * .22, -dz * .5), 0); ch = put - take; s -= ch
        for (I, J, K) in ((X0, Y0, (1 - fx) * (1 - fy)), (X1, Y0, fx * (1 - fy)), (X0, Y1, (1 - fx) * fy), (X1, Y1, fx * fy)):
            np.add.at(h, (J, I), ch * K); np.add.at(flow, (J, I), K * w)
        v = np.sqrt(np.clip(v * v - dz * .6, .01, 9)); w *= .975; px, py = qx % W, qy % H
    lap = (np.roll(h, 1, 0) + np.roll(h, -1, 0) + np.roll(h, 1, 1) + np.roll(h, -1, 1)) / 4 - h; steep = np.clip(np.abs(lap) - .35, 0, None) * np.sign(lap); h += steep * .7
h = (h - np.percentile(h, .05)) / (np.percentile(h, 99.97) - np.percentile(h, .05)); h = np.clip(h, 0, 1); f = np.clip(np.log1p(flow) / np.log1p(np.percentile(flow, 99.7)), 0, 1)
q = (h * 65535).astype(np.uint32); im = np.stack([(q >> 8), (q & 0xF0), (f * 255).astype(np.uint32) & 0xF8], -1).astype(np.uint8); Image.fromarray(im).save('public/geo/plates/relief.webp', lossless=True, quality=100, method=6)
import sys
if len(sys.argv) > 1:
    gy, gx = np.gradient(h * 90); n = 1 / np.sqrt(gx * gx + gy * gy + 1); sh = np.clip((-gx * -.6 + gy * .0 - gy * .5 + .62) * n, 0, 1); Image.fromarray((sh * 255).astype(np.uint8)).save(sys.argv[1])
