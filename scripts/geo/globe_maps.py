"""Pictures of the Earth for the globe. Source: NASA Earth Observatory (Blue Marble June; Black Marble 2016; land height by Jesse Allen with GEBCO data)."""
import os, numpy as np
from PIL import Image, ImageFilter
S = 'D:/upsc-atlas-geo/textures/'; O = 'public/geo/globe/'
Image.MAX_IMAGE_PIXELS = None
day = Image.open(S + 'earth_day.jpg').convert('RGB')
a = np.asarray(day, np.float32) / 255; sea = np.clip((a[..., 2] - np.maximum(a[..., 0], a[..., 1]) - .015) * 14, 0, 1) * np.clip((.42 - a[..., 1]) * 8, 0, 1)
lin = a ** 2.2; g = lin.mean(-1, keepdims=True); land = np.clip(g + (lin - g) * 1.35, 0, 1) * 1.45; water = lin * [.7, 1.15, 1.25] + [.0, .004, .012]
c = np.where(sea[..., None] > 0, land * (1 - sea[..., None]) + water * sea[..., None], land); c = Image.fromarray((np.clip(c, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8))
c.resize((4096, 2048), Image.LANCZOS).save(O + 'day.webp', quality=80, method=6); c.resize((2048, 1024), Image.LANCZOS).save(O + 'day-small.webp', quality=82, method=6)
f = lambda im: np.asarray(im.convert('L').resize((2048, 1024), Image.LANCZOS))
h = f(Image.open(S + 'earth_elev.jpg').filter(ImageFilter.GaussianBlur(1.2))); m = f(Image.fromarray((sea * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1))); n = f(Image.open(S + 'earth_night.jpg'))
print('height range', h.min(), h.max(), 'sea share', (m > 128).mean().round(2), 'night', n.mean().round(1))
Image.fromarray(np.concatenate([h, m, n])).save(O + 'more.webp', quality=84, method=5)
for x in os.listdir(O): print(x, os.path.getsize(O + x) // 1024, 'KB')
