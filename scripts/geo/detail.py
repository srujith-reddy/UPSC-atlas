"""Close-up grain that repeats over land and walls: red = lava rock, green = grass, blue = cracked stone (all grey, average .5)."""
import os, sys, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__)); from lib import *
def grain(nm, k):
    c = tex(nm, 'c').mean(-1); h = tex(nm, 'h'); h = h if h.ndim == 2 else h[..., 0]
    f = lambda a: np.asarray(Image.fromarray(np.float32(a)).resize((768, 768), Image.LANCZOS))
    c, h = f(c), f(h); hi = lambda a: (a - blur(a, 40)) / (a.std() + 1e-6)
    return np.clip(.5 + k * (hi(c) * .6 + hi(h) * .5), 0, 1)
save('public/geo/common/detail.webp', np.stack([grain('dark_rock', .17), grain('aerial_grass_rock', .17), grain('cliff_side', .17)], -1), 80, False)
print(os.path.getsize('public/geo/common/detail.webp') // 1024, 'KB')
