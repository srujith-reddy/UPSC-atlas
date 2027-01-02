# Draws the picture on the Species Atlas card: a rhino and a sarus crane in tall grass.
# The animals are redrawn in flat colours from photos in public/species. Run: python scripts/card_species.py
import sys; sys.argv = ['x']
import re, random, cv2, numpy as np
src = open('scripts/card_art.py', encoding='utf8').read()
exec(src[:src.index('# ---- Economy')]); exec('\n'.join(l for l in src.splitlines() if l.startswith(('def path', 'def circle'))))

def animal(name, box, width, x, y, tones, soft, flip=False, warm=(1, 1, 1), keep=12, pal=None):
    """Outline and shades of one animal. x, y: its left side and its feet on the card."""
    im = cv2.imread(f'public/species/{name}.webp'); m = np.zeros(im.shape[:2], np.uint8)
    cv2.grabCut(im, m, box, np.zeros((1, 65)), np.zeros((1, 65)), 7, cv2.GC_INIT_WITH_RECT)
    m = ((m == 1) | (m == 3)).astype(np.uint8)
    _, lab, st, _ = cv2.connectedComponentsWithStats(m); i = 1 + np.argmax(st[1:, 4]); m = (lab == i).astype(np.uint8)
    l, t, w, h = st[i][:4]; im = im[t:t + h, l:l + w]; m = cv2.copyMakeBorder(m[t:t + h, l:l + w], 3, 3, 3, 3, cv2.BORDER_CONSTANT); im = cv2.copyMakeBorder(im, 3, 3, 3, 3, cv2.BORDER_REPLICATE)
    if flip: m, im = m[:, ::-1].copy(), im[:, ::-1].copy()
    k = width / w; z = 4 * k
    im = cv2.resize(im, None, fx=z, fy=z, interpolation=cv2.INTER_AREA if z < 1 else cv2.INTER_CUBIC); m = (cv2.GaussianBlur(cv2.resize(m * 255, im.shape[1::-1]), (0, 0), 1.6) > 120).astype(np.uint8)
    for _ in range(soft): im = cv2.bilateralFilter(im, 9, 32, 7)
    g = cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2LAB)[:, :, 0], (0, 0), 1.3); inside = g[m > 0]
    cuts = [0] + [np.percentile(inside, p) for p in np.linspace(0, 100, tones + 1)[1:-1]]; out = []
    for n, c in enumerate(cuts):
        band = (m > 0) & (g >= c) & (g <= (cuts[n + 1] if n + 1 < len(cuts) else 255))
        col = np.median(im[band], axis=0)[::-1] * warm; f = '#' + ''.join(f'{int(min(255, v)):02x}' for v in col) if not pal else pal[n]
        area = ((m > 0) & (g >= c)).astype(np.uint8); d = ''
        for q in cv2.findContours(area, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)[0]:
            if cv2.contourArea(q) < keep: continue
            q = cv2.approxPolyDP(q, 1.3, True)[:, 0] / 4
            if len(q) > 2: d += 'M' + 'L'.join(f'{x + a:.1f} {y - h * k + b:.1f}' for a, b in q) + 'Z'
        out.append(path(d, f, 'fill-rule="evenodd"'))
    return ''.join(out)

def species():
    R = random.Random(5)
    d = [grad('bg', [(0, '#2b6f86'), (.5, '#9cc9a8'), (.8, '#ffe2a0')]), glow('g', '#fff6cf', .95), grad('h1', [(0, '#86b391'), (1, '#b9cf9d')]), grad('h2', [(0, '#4f9268'), (1, '#8fae62')]),
         grad('gr', [(0, '#a9b04f'), (1, '#4d7438')]), grad('fr', [(0, '#3c6a35'), (1, '#0d2f25')]), grad('wt', [(0, '#dff3e2'), (1, '#5fb0ae')])]
    b = [rect(0, 0, W, H, 'url(#bg)'), '<circle cx="452" cy="92" r="150" fill="url(#g)"/>', circle(452, 92, 25, '#fffdf0')]
    for x, y, s in ((96, 38, 1), (300, 30, .8), (610, 46, .9)): b.append(f'<g fill="#fff" fill-opacity=".5"><ellipse cx="{x}" cy="{y}" rx="{52 * s}" ry="{6 * s}"/><ellipse cx="{x - 12 * s}" cy="{y - 7 * s}" rx="{25 * s}" ry="{8 * s}"/></g>')
    b.append(path('M0 130L70 96L128 122L214 84L300 124L388 104L470 130L566 98L640 122L720 102V232H0Z', 'url(#h1)'))
    for x, y, s in ((352, 52, 8), (374, 62, 6.5), (392, 48, 5.5), (338, 68, 5)): b.append(path(f'M{x - s} {y - s * .35:.1f}Q{x - s * .4:.1f} {y - s * .6:.1f} {x} {y}Q{x + s * .4:.1f} {y - s * .6:.1f} {x + s} {y - s * .35:.1f}', 'none', 'stroke="#2c4f55" stroke-width="1.800" stroke-linecap="round"'))
    b.append(path('M0 142Q90 122 190 138T400 134T600 138T720 130V232H0Z', 'url(#h2)'))
    for x, s in ((18, 1.1), (44, .8), (676, 1.15), (704, .9), (640, .7)):   # flat-topped trees far away
        y = 140; b.append(path(f'M{x} {y}V{y - 26 * s:.1f}', 'none', f'stroke="#2f4f35" stroke-width="{3 * s:.1f}"') + f'<g fill="#2f6b43"><ellipse cx="{x}" cy="{y - 30 * s:.1f}" rx="{24 * s:.1f}" ry="{8 * s:.1f}"/><ellipse cx="{x + 5 * s:.1f}" cy="{y - 36 * s:.1f}" rx="{15 * s:.1f}" ry="{6 * s:.1f}" fill="#3f8152"/></g>')
    b.append(path('M0 156Q160 140 340 152T720 146V232H0Z', 'url(#gr)'))
    b.append(path('M470 178Q560 166 720 172V204Q600 212 520 200T470 178Z', 'url(#wt)') + path('M540 184H600M620 192H690M566 196H610', 'none', 'stroke="#fff" stroke-opacity=".6" stroke-width="1.800" stroke-linecap="round"'))
    def grass(x0, x1, y, h, cols, n):
        s = ''
        for _ in range(n):
            x, t, lean = R.uniform(x0, x1), h * R.uniform(.55, 1), R.uniform(-9, 9)
            s += path(f'M{x - 1.5:.1f} {y}Q{x:.1f} {y - t * .6:.1f} {x + lean:.1f} {y - t:.1f}Q{x + 1.6:.1f} {y - t * .5:.1f} {x + 1.8:.1f} {y}Z', R.choice(cols))
        return s
    b.append(grass(0, 720, 172, 22, ['#8f9f45', '#7d9440', '#b7b55a'], 110).replace('<path', '<path opacity=".8"'))
    for x, rx in ((236, 128),): b.append(f'<ellipse cx="{x}" cy="206" rx="{rx}" ry="8" fill="#16301f" fill-opacity=".38"/>')
    b.append(animal('rhino', (55, 105, 735, 360), 260, 112, 209, 6, 3, False, (1, 1, 1), 22, ['#2c2a30', '#4c4748', '#6f6865', '#938a84', '#b5aaa0', '#d8cdbf']))
    b.append('<ellipse cx="588" cy="203" rx="34" ry="4" fill="#1e5a5c" fill-opacity=".35"/>' + animal('sarus', (140, 90, 380, 740), 82, 540, 204, 5, 2, False, (1.02, 1.02, 1.04), 9))
    b.append(path('M0 212Q120 202 250 210T480 212T720 208V232H0Z', 'url(#fr)'))
    b.append(grass(0, 720, 226, 30, ['#2f6a38', '#3f7d3c', '#1f5132', '#6d9642'], 190) + grass(20, 190, 222, 34, ['#3f7d3c', '#2f6a38', '#6d9642'], 50) + rect(0, 224, W, 8, '#123a29'))
    b.append('<desc>Animals redrawn from photos by Mayank1704 (rhinoceros) and Charles J. Sharp (sarus crane), Wikimedia Commons, CC BY-SA 4.0. Drawing: CC BY-SA 4.0.</desc>')
    save('species', d, b)
species()
