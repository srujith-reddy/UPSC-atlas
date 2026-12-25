"""The rocks of the plates story: eight photographs of real rock by polyhaven.com (CC0), one above the other. scans.webp is the colour, bumps.webp the slope (red, green) and height (blue).
Run: python scripts/geo/plates_rocks.py <folder with the photographs>"""
import sys, os, numpy as np
from PIL import Image
D = sys.argv[1]; S = 1024
NAMES = [('dark_rock', 2.6), ('sandstone_cracks', 1.), ('marble_cliff_05', 1.), ('cliff_side', 1.15), ('rock_wall_10', 1.5), ('tiger_rock', 1.25), ('rocky_terrain_02', 1.15), ('aerial_grass_rock', 1.05)]
col, bmp = [], []
for n, gain in NAMES:
    c = np.asarray(Image.open(f'{D}/{n}_c.jpg').convert('RGB').resize((S, S)), np.float32) / 255; col.append((np.clip(c ** 2.2 * gain, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8))
    h = np.asarray(Image.open(f'{D}/{n}_h.jpg').convert('L').resize((S, S)), np.float32); lo, hi = np.percentile(h, 1), np.percentile(h, 99); h = np.clip((h - lo) / (hi - lo + 1e-6), 0, 1)
    m = np.asarray(Image.open(f'{D}/{n}_n.jpg').convert('RGB').resize((S, S)), np.float32); m = m[..., :2]; m = np.clip((m - m.mean((0, 1))) * 1.0 + 128, 0, 255); bmp.append(np.dstack([m, h * 255]).astype(np.uint8))
Image.fromarray(np.concatenate(col)).save('public/geo/plates/scans.webp', quality=80, method=5); Image.fromarray(np.concatenate(bmp)).save('public/geo/plates/bumps.webp', quality=82, method=5)
for f in ('scans', 'bumps'): print(f, os.path.getsize(f'public/geo/plates/{f}.webp') // 1024, 'KB')
