"""The land from the snow to the sea that the rocks stories use: the real heights of Kaikoura, New Zealand (Terrain Tiles on AWS; New Zealand data: LINZ, CC BY 4.0), turned so that the mountain is on the left and the sea on the right.
The sea floor is our own (a soft shelf). The course of the main river is found from the heights, as water would run. Run: python scripts/geo/land.py <all.npy>
land.bin: W, H (uint32); height (uint16, -5…9); how much water runs here (uint8); how open it is (uint8); then the river, 100 points x y z (float32)."""
import numpy as np, sys, heapq
from PIL import Image
A = np.load(sys.argv[1]); W, H = 680, 400; X0, X1, Z0, Z1 = -34., 34., -30., 10.
x = np.linspace(X0, X1, W)[None].repeat(H, 0); z = np.linspace(Z0, Z1, H)[:, None].repeat(W, 1); K = 23. # points of the map in one unit: 650 m
px = 1000 + K * (.62 * x - .78 * z); py = 1060 + K * (.78 * x + .62 * z); px, py = np.clip(px, 0, A.shape[1] - 1.01), np.clip(py, 0, A.shape[0] - 1.01)
def blur(a, r):
    for ax in (0, 1): p = np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)], mode='edge'); c = np.cumsum(p, ax, dtype=np.float64); n = a.shape[ax]; a = (np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), ax) - np.take(c, np.arange(n), ax)) / (2 * r + 1)
    return a
S = blur(A, 1); xi, yi = px.astype(int), py.astype(int); u, v = px - xi, py - yi; h = (S[yi, xi] * (1 - u) + S[yi, xi + 1] * u) * (1 - v) + (S[yi + 1, xi] * (1 - u) + S[yi + 1, xi + 1] * u) * v
sea = blur((h < 3).astype(float), 3) > .5
# how water runs: fill the hollows from the sea upwards, and note where each point drains to
f = np.where(sea, -1, h).ravel().copy(); to = np.full(W * H, -1); seen = sea.ravel().copy(); q = [(0., int(i)) for i in np.nonzero(seen)[0]]; heapq.heapify(q); order = []
edge = np.zeros((H, W), bool); edge[0] = edge[-1] = edge[:, 0] = edge[:, -1] = True
for i in np.nonzero(edge.ravel() & ~seen)[0]: heapq.heappush(q, (f[i] + 600, int(i))); seen[i] = True # the sides of the picture are the last way out
while q:
    lv, i = heapq.heappop(q); order.append(i); r, c = divmod(i, W)
    for dr in (-1, 0, 1):
        for dc in (-1, 0, 1):
            a, b = r + dr, c + dc
            if (dr or dc) and 0 <= a < H and 0 <= b < W:
                j = a * W + b
                if not seen[j]: seen[j] = True; to[j] = i; heapq.heappush(q, (max(lv + .01, f[j]), j))
acc = np.ones(W * H)
for i in reversed(order):
    if to[i] >= 0 and not sea.flat[i]: acc[to[i]] += acc[i]
hm = np.where(sea.ravel(), 0, h.ravel()) # the highest point that sends its water here
for i in reversed(order):
    if to[i] >= 0: hm[to[i]] = max(hm[to[i]], hm[i])
acc[sea.ravel()] = 0; Ac = acc.reshape(H, W)
# the main river: of all mouths in the middle of the picture, the one with the most water; upwards always along the bigger arm
mouths = [i for i in range(W * H) if not sea.flat[i] and to[i] >= 0 and sea.flat[to[i]] and -9 < z.flat[i] < 7]; mouths.sort(key=lambda i: -acc[i]); print([(round(x.flat[i], 1), round(z.flat[i], 1), int(acc[i])) for i in mouths[:6]])
kids = {}
for j, i in enumerate(to):
    if i >= 0: kids.setdefault(i, []).append(j)
best = None
for m in mouths[:4]:
    p = [m]
    while kids.get(p[-1]):
        n = max(kids[p[-1]], key=lambda j: hm[j] if acc[j] > 25 else -1)
        if acc[n] < 25: break
        p.append(n)
    top = h.flat[p[-1]]; print('mouth', round(x.flat[m], 1), round(z.flat[m], 1), 'source', round(x.flat[p[-1]], 1), round(z.flat[p[-1]], 1), int(top), 'm', len(p))
    if best is None or top > best[0]: best = (top, p)
p = best[1][::-1] + [to[best[1][0]]]; P = np.array([[x.flat[i], max(0, f[i]), z.flat[i]] for i in p]); 
for k in range(7): P[1:-1] = (P[:-2] + P[1:-1] * 2 + P[2:]) / 4
P[:, 1] = np.minimum.accumulate(P[:, 1]); s = np.r_[0, np.cumsum(np.hypot(np.diff(P[:, 0]), np.diff(P[:, 2])))]; T = np.linspace(0, s[-1], 100); R = np.stack([np.interp(T, s, P[:, i]) for i in range(3)], 1)
UP = 1.95 / 650; R[:, 1] = R[:, 1] * UP + .02; h = h * UP
# sea floor: the farther from the land the deeper
D = np.where(sea, 0., 1.); far = sum(blur(D, r) for r in (6, 14, 30, 60)) / 4; depth = -4.4 * (1 - np.clip(far * 2.05, 0, 1)) ** 1.25 - .06; h = np.where(sea, depth, np.maximum(h, .05)); h = np.where(np.abs(h) < .5, blur(h, 1), h)
# the bed of the river, a little below the land beside it
d2 = np.full((H, W), 1e9); yr = np.zeros((H, W)); wh = np.zeros((H, W)); fine = np.stack([np.interp(np.linspace(0, 99, 700), np.arange(100), R[:, i]) for i in range(3)], 1)
for i, (a, b, c) in enumerate(fine): q = (x - a) ** 2 + (z - c) ** 2; m = q < d2; d2[m] = q[m]; yr[m] = b; wh[m] = i / 699
d = np.sqrt(d2); wide = .16 + .30 * wh; k = np.clip((d - wide * .55) / (wide * 1.9), 0, 1); k = k * k * (3 - 2 * k); h = np.where(d < wide * 2.5, (yr - .11) * (1 - k) + np.maximum(h, yr + .02) * k, h)
flow = np.clip(np.log10(np.maximum(Ac, 1)) / 4, 0, 1); flow = np.maximum(flow, blur(flow, 1) * .9); openn = np.clip(.62 + (h - blur(h, 5)) * 1.1 + (h - blur(h, 16)) * .28, 0, 1)
print('range', h.min().round(2), h.max().round(2), 'river', R[0].round(1), R[-1].round(1)); o = open('public/geo/rocks/land.bin', 'wb'); o.write(np.array([W, H], np.uint32).tobytes() + np.round((np.clip(h, -5, 9) + 5) / 14 * 65535).astype(np.uint16).tobytes() + (flow * 255).astype(np.uint8).tobytes() + (openn * 255).astype(np.uint8).tobytes() + R.astype(np.float32).tobytes()); o.close()
gz, gx = np.gradient(h, (Z1 - Z0) / (H - 1), (X1 - X0) / (W - 1)); l = np.clip((gx * .5 + .6 - gz * .5) / np.sqrt(1 + gx * gx + gz * gz) / .93, 0, 1); c = np.where(h[..., None] < 0, [.1, .35, .5], np.where(h[..., None] > 4.6, [1, 1, 1], [.5, .55, .35])) * (.25 + .9 * l[..., None]) * (.4 + .8 * openn[..., None]); c = np.where((d < wide)[..., None], [.1, .5, .9], c); Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).resize((1360, 800)).save('D:/upsc-atlas-geo/land.jpg')
