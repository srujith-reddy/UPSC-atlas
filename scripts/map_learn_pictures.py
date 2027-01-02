"""The satellite pictures behind the map lesson cards. Source: NASA Earth Observatory, Blue Marble (June) and GEBCO land height, as in scripts/geo/globe_maps.py.
Run: python scripts/map_learn_pictures.py   ->  public/data/map-learn/sat-india.webp, sat-world.webp"""
import json
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
S, OUT = 'D:/upsc-atlas-geo/textures/', 'public/data/map-learn/'
day = np.asarray(Image.open(S + 'earth_day.jpg').convert('RGB')).astype(np.float32)
elev = np.asarray(Image.open(S + 'earth_elev.jpg').convert('L').filter(ImageFilter.GaussianBlur(0.7))).astype(np.float32)
H, W = elev.shape
merc = lambda y: np.degrees(np.log(np.tan(np.pi / 4 + np.radians(y) / 2)))

def sample(a, x, y):
    x0, y0 = np.floor(x).astype(int), np.clip(np.floor(y).astype(int), 0, H - 2)
    fx, fy = x - x0, np.clip(y - y0, 0, 1)
    if a.ndim == 3: fx, fy = fx[..., None], fy[..., None]
    g = lambda i, j: a[j, i % W]
    return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy

def make(name, box, width, file, dim, shade, bright, names=None):
    x, y, w, h = box; height = round(width * h / w); ss = 2
    X, Y = np.meshgrid(x + (np.arange(width * ss) + 0.5) / (width * ss) * w, y + (np.arange(height * ss) + 0.5) / (height * ss) * h)
    lat = np.degrees(2 * np.arctan(np.exp(np.radians(-Y))) - np.pi / 2)
    px, py = (X + 180) / 360 * W - 0.5, (90 - lat) / 180 * H - 0.5
    rgb, e = sample(day, px, py), sample(elev, px, py)
    gy, gx = np.gradient(e); light = np.clip(1 - (gx + gy) * shade, 0.55, 1.5)
    mask = Image.new('L', (width * ss, height * ss), 0); d = ImageDraw.Draw(mask)
    for f in json.load(open(file, encoding='utf-8'))['features']:
        g = f['geometry']
        for poly in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates'] if g['type'] == 'MultiPolygon' else []):
            d.polygon([((a - x) / w * width * ss, (-merc(min(max(b, -85), 85)) - y) / h * height * ss) for a, b in (c[:2] for c in poly[0])], fill=255)
    m = np.asarray(mask.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)[..., None] / 255
    on = np.clip(rgb * light[..., None], 0, 255) * bright
    out = on * m + rgb * dim * (1 - m)
    im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).resize((width, height), Image.LANCZOS)
    ImageEnhance.Color(im).enhance(1.12).save(f'{OUT}sat-{name}.webp', quality=80, method=6)
make('india', (40, -46, 86, 46), 1300, 'public/data/india/states.geojson', 0.5, 0.05, 1.18)
make('world', (-175, -160, 365, 290), 1100, 'public/data/world/countries.geojson', 0.85, 0.03, 1.2)
