"""The skins of the corals and shells, one above the other: red and green = slope, blue = how light. Run: python scripts/geo/sea_pack.py <folder with .npz>"""
import sys, os, shutil, numpy as np
from PIL import Image
D = sys.argv[1]; S = 768; O = 'public/geo/rocks/sea/'; N = ['staghorn', 'brain', 'bush', 'finger', 'table', 'lumpy', 'leafy', 'needle', 'disc', 'mussel']; out = []
for n in N:
    z = np.load(f'{D}/{n}.npz'); r = lambda a: np.asarray(Image.fromarray(a).resize((S, S), Image.LANCZOS), np.float32); c = r(z['c']) @ [.3, .55, .15]; lo, hi = np.percentile(c, 2), np.percentile(c, 98); c = np.clip((c - lo) / max(hi - lo, 20), 0, 1) * 255; m = r(z['n']); out.append(np.dstack([m[..., 0], m[..., 1], c]).clip(0, 255).astype(np.uint8))
    for s in ('', '-1'):
        if os.path.exists(f'{D}/{n}{s}.bin'): shutil.copy(f'{D}/{n}{s}.bin', O)
Image.fromarray(np.concatenate(out)).save(O + 'skins.webp', quality=78, method=5)
