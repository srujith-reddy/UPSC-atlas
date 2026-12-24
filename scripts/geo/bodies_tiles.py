"""Rock tiles for the world of cooled magma: 8 tiles of 512 px, one above the other. Photographs by polyhaven.com (CC0), tinted."""
import os, sys, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__)); from lib import *
L = [('tiger_rock', [.10, .055, .028], .8), ('sandstone_cracks', [.70, .37, .07], 1.1), ('marble_cliff_05', [.56, .46, .32], 1.1), ('cliff_side', [.52, .135, .035], 1.2), ('rock_wall_10', [.24, .125, .075], 1.15), ('marble_cliff_05', [.17, .13, .15], 1.5), ('tiger_rock', [.17, .04, .028], 1.1), ('aerial_grass_rock', [.085, .115, .024], 1.2)]
out = []
for nm, tint, g in L:
    c = tex(nm, 'c'); h = tex(nm, 'h'); c = np.asarray(Image.fromarray((np.clip(c ** (1 / 2.2), 0, 1) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS), np.float32) / 255; c = c ** 2.2
    h = np.asarray(Image.fromarray(h).resize((512, 512), Image.LANCZOS)); h = (h - h.min()) / (np.ptp(h) + 1e-6)
    out.append(np.clip(c / c.mean((0, 1)), 0, 3) ** g * np.float32(tint) * (.72 + .5 * h)[..., None])
save('public/geo/bodies/rock.webp', np.concatenate(out), 84); print(os.path.getsize('public/geo/bodies/rock.webp') // 1024, 'KB')
