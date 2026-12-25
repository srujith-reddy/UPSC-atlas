"""The pictures of the scanned things (from model.py) for the web. Run: python scripts/geo/skins.py <folder with .npz> <name:size> ..."""
import sys, os, shutil, numpy as np
from PIL import Image
D = sys.argv[1]; T = 'public/geo/rocks/'
for a in sys.argv[2:]:
    n, s = a.split(':'); s = int(s); z = np.load(f'{D}/{n}.npz')
    for k, q in (('c', 80), ('n', 76)): Image.fromarray(z[k]).resize((s, s), Image.LANCZOS).save(f'{T}{n}-{k}.webp', quality=q, method=5)
    for e in ('', '-1'):
        if os.path.exists(f'{D}/{n}{e}.bin'): shutil.copy(f'{D}/{n}{e}.bin', T)
    print(n, os.path.getsize(f'{T}{n}-c.webp') // 1024, os.path.getsize(f'{T}{n}-n.webp') // 1024, 'KB')
