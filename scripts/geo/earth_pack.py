"""Ground photographs (polyhaven.com, CC0) one above the other: ground.webp the colour, relief.webp slope (red, green) and height (blue). And the tree pictures from trees.py as trees.webp, leaves.webp.
Run: python scripts/geo/earth_pack.py <folder of photographs> <folder of tree pictures>"""
import sys, os, numpy as np
from PIL import Image
D, O = sys.argv[1:3]; S = 640; T = 'public/geo/rocks/'
#        0 pale rock            1 cracked cliff        2 meadow                 3 sharp stones      4 river pebbles               5 sand
N = [('rock_boulder_dry', 1), ('rock_face_03', 1.1), ('forrest_ground_01', 1), ('gray_rocks', 1), ('ganges_river_pebbles', 1.05), ('coast_sand_01', 1.35),
     ('snow_02', 1.25), ('dry_decay_leaves', 1), ('brown_mud_02', 1.2), ('mud_cracked_dry_03', .9), ('forest_ground_04', 1.1), ('sandstone_cracks', .95), ('coral_ground_02', 1), ('dark_rock', 2.2), ('rock_face', 1.1), ('cliff_side', 1.1)]
#    6 snow              7 dead leaves            8 mud                 9 dry mud                   10 forest soil              11 smooth sandstone       12 old reef             13 black rock         14 red rock          15 layered cliff
if 'g' in (sys.argv[3] if len(sys.argv) > 3 else 'gt'):
    C, B = [], []
    for n, g in N:
        c = np.asarray(Image.open(f'{D}/{n}-c.jpg').convert('RGB').resize((S, S), Image.LANCZOS), np.float32) / 255; m = c.mean(2, keepdims=True); c = m + (c - m) * 1.16; C.append((np.clip(c.clip(0, 1) ** 2.2 * g, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8))
        h = np.asarray(Image.open(f'{D}/{n}-h.jpg').convert('L').resize((S, S)), np.float32); lo, hi = np.percentile(h, 1), np.percentile(h, 99); h = np.clip((h - lo) / (hi - lo + 1e-6), 0, 1); k = np.asarray(Image.open(f'{D}/{n}-n.jpg').convert('RGB').resize((S, S)), np.float32)[..., :2]; k = np.clip((k - k.mean((0, 1))) * 1.1 + 128, 0, 255); B.append(np.dstack([k, h * 255]).astype(np.uint8))
    Image.fromarray(np.concatenate(C)).save(T + 'ground.webp', quality=74, method=5); Image.fromarray(np.concatenate(B)).save(T + 'relief.webp', quality=74, method=5)
if 't' in (sys.argv[3] if len(sys.argv) > 3 else 'gt'):
    C, B = [], []
    for n in ['broad', 'fir', 'tall', 'leafy']:
        c = np.asarray(Image.open(f'{O}/{n}-c.png').convert('RGBA'), np.float32); b = np.asarray(Image.open(f'{O}/{n}-n.png').convert('RGBA'), np.float32); a = c[..., 3:] / 255
        for im in (c, b): # let the colour run out over the edge, so that no dark line shows round the leaves
            f, w = im[..., :3] * (a > .5), (a > .5).astype(np.float32)
            for r in (1, 2, 4, 8, 16, 32):
                g, v = f.copy(), w.copy()
                for dy, dx in ((r, 0), (-r, 0), (0, r), (0, -r)): g += np.roll(f, (dy, dx), (0, 1)); v += np.roll(w, (dy, dx), (0, 1))
                e = w < .5; f = np.where(e, g / np.maximum(v, 1e-3), f); w = np.where(e, (v > 0).astype(np.float32), w)
            im[..., :3] = f
        C.append(c.clip(0, 255).astype(np.uint8)); B.append(b[..., :3].clip(0, 255).astype(np.uint8))
    Image.fromarray(np.concatenate(C)).save(T + 'trees.webp', quality=80, method=5, exact=True); Image.fromarray(np.concatenate(B)).save(T + 'leaves.webp', quality=78, method=5)
for f in ('ground', 'relief', 'trees', 'leaves'):
    if os.path.exists(T + f + '.webp'): print(f, os.path.getsize(T + f + '.webp') // 1024, 'KB')
