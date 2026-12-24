# Draws the pictures on the Essentials cards. Run: python scripts/card_art.py
from math import cos, sin, radians, pi

W, H = 720, 232
def grad(i, stops, x2=0, y2=1):
    return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}">' + ''.join(f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a[0]}"' if a else '') + '/>' for o, c, *a in stops) + '</linearGradient>'
def glow(i, c, a):
    return f'<radialGradient id="{i}"><stop stop-color="{c}" stop-opacity="{a}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>'
def rect(x, y, w, h, f, more=''): return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{f}" {more}/>'
def poly(p, f, more=''): return f'<path d="M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in p) + f'Z" fill="{f}" {more}/>'
def mix(a, b, t):
    A, B = [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in (a, b)]
    return '#' + ''.join(f'{round(p + (q - p) * max(0, min(1, t))):02x}' for p, q in zip(A, B))
def save(name, defs, body):
    open(f'public/art/card-{name}.svg', 'w', encoding='utf8', newline='\n').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice"><defs>{"".join(defs)}</defs>{"".join(body)}</svg>\n')

# ---- Economy: a rupee coin in front of a market chart
def economy():
    d = [grad('bg', [(0, '#0b3b36'), (1, '#04141a')], .5), glow('g', '#34d399', .38), grad('bar', [(0, '#2fbf94', .75), (1, '#2fbf94', .06)]), grad('dn', [(0, '#e0a13c', .75), (1, '#e0a13c', .06)]),
         grad('area', [(0, '#5eead4', .36), (1, '#5eead4', 0)]), grad('rim', [(0, '#fff0b8'), (.45, '#d99a2b'), (1, '#7d4a0c')], 1), grad('face', [(0, '#ffdf85'), (.55, '#e9ab35'), (1, '#b87716')], 1), grad('edge', [(0, '#a8671a'), (1, '#5b3408')])]
    b = [rect(0, 0, W, H, 'url(#bg)'), f'<ellipse cx="500" cy="40" rx="300" ry="170" fill="url(#g)"/>']
    b += [f'<path d="M0 {y}H{W}" stroke="#9ff5dc" stroke-opacity=".09"/>' for y in range(34, 230, 38)]
    v = [62, 80, 70, 98, 88, 118, 102, 90, 124, 142, 130, 158, 176]
    xs = [250 + i * 37 for i in range(len(v))]
    for i, (x, h) in enumerate(zip(xs, v)):
        b.append(rect(x - 11, H - h * .82, 22, h, f'url(#{"dn" if i and h < v[i - 1] else "bar"})', 'rx="3"'))
    pts = [(x, H - 22 - h * .98) for x, h in zip(xs, v)]
    line = 'M' + 'L'.join(f'{x} {y:.1f}' for x, y in pts)
    b += [f'<path d="{line}V{H}H{xs[0]}Z" fill="url(#area)"/>', f'<path d="{line}" fill="none" stroke="#7ff5d6" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>']
    b += [f'<circle cx="{x}" cy="{y:.1f}" r="5" fill="#062a2a" stroke="#c9fff0" stroke-width="2.500"/>' for x, y in pts[:-1:2]]
    x, y = pts[-1]
    b += [f'<circle cx="{x}" cy="{y:.1f}" r="17" fill="#7ff5d6" fill-opacity=".22"/><circle cx="{x}" cy="{y:.1f}" r="7.500" fill="#fff"/>']
    # the coin, with a thick milled edge
    cx, cy, r = 138, 116, 80
    b.append(f'<ellipse cx="{cx + 10}" cy="{cy + 92}" rx="92" ry="12" fill="#000" fill-opacity=".4"/>')
    b.append(f'<circle cx="{cx + 11}" cy="{cy + 3}" r="{r}" fill="url(#edge)"/>')
    for k in range(-80, 81, 6):
        a = radians(k); b.append(f'<path d="M{cx + r * cos(a):.1f} {cy + r * sin(a):.1f}l11 3" stroke="#e7b45a" stroke-opacity=".55" stroke-width="1.500"/>')
    b += [f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#rim)"/><circle cx="{cx}" cy="{cy}" r="{r - 9}" fill="#8f5a12"/><circle cx="{cx + 1}" cy="{cy + 1.5}" r="{r - 10}" fill="url(#face)"/>']
    b += [f'<circle cx="{cx + (r - 16) * cos(k * pi / 30):.1f}" cy="{cy + (r - 16) * sin(k * pi / 30):.1f}" r="1.500" fill="#93590f" fill-opacity=".75"/>' for k in range(60)]
    sign = 'M-27 -36H27M-27 -17H27M-27 -36H-9C22 -36 22 2 -9 2H-27L14 40'
    for dx, dy, c in ((-1.5, -1.5, '#fff1bd'), (2, 2.5, '#7a470a'), (0, 0, '#a4640f')):
        b.append(f'<path transform="translate({cx + dx} {cy + dy})" d="{sign}" fill="none" stroke="{c}" stroke-width="9" stroke-linejoin="round"/>')
    b.append(f'<path d="M{cx - 58} {cy - 34}A67 67 0 0 1 {cx + 6} {cy - 67}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>')
    save('economy', d, b)

# ---- Polity: a round Parliament with a ring of pillars, seen from the lawn
def polity():
    d = [grad('bg', [(0, '#14264f'), (.62, '#41588c'), (.84, '#d9a273')]), glow('g', '#ffd9a0', .6), grad('lawn', [(0, '#1f4a3a'), (1, '#0a1f1c')]), grad('lit', [(0, '#ffb75e'), (1, '#8a3f1c')])]
    b = [rect(0, 0, W, H, 'url(#bg)'), f'<ellipse cx="190" cy="176" rx="330" ry="110" fill="url(#g)"/>']
    base = 196
    P = lambda R, a, h: (360 + R * sin(radians(a)), base - h * (1 + .16 * cos(radians(a))) + 6 * cos(radians(a)))
    lum = lambda a: .5 - .5 * sin(radians(a + 12)) * 1.05        # the sun is low on the left
    def band(R, h0, h1, dark, light, step=3):
        for a in range(-90, 90, step):
            b.append(poly([P(R, a, h0), P(R, a + step + .4, h0), P(R, a + step + .4, h1), P(R, a, h1)], mix(dark, light, lum(a))))
    # upper storey, set back, with its row of windows
    band(222, 92, 124, '#5b3a3a', '#f3cf9f'); band(228, 122, 129, '#6d4640', '#ffe6c2')
    for a in range(-84, 85, 7):
        w = 1.9; b.append(poly([P(223, a - w, 100), P(223, a + w, 100), P(223, a + w, 114), P(223, a - w, 114)], '#4a2a2c'))
    # dome in the middle
    b.append(f'<path d="M306 58C308 30 336 17 360 17S412 30 414 58Z" fill="{mix("#5b3a3a", "#f3cf9f", .62)}"/><path d="M360 17C384 17 412 30 414 58H372C376 40 372 24 360 17Z" fill="#5b3a3a" fill-opacity=".5"/>')
    b.append(rect(300, 55, 120, 8, '#e6bf92') + rect(357.5, 5, 5, 14, '#ffe6c2'))
    band(224, 122, 129, '#6d4640', '#ffe6c2')
    # the warm wall behind the pillars, then the pillars
    band(262, 12, 84, '#4b2320', '#c9763d')
    for a in range(-87, 88, 6):
        w = 1.35
        for k in range(4):
            q = a - w + k * w / 2
            b.append(poly([P(274, q, 12), P(274, q + w / 2 + .15, 12), P(274, q + w / 2 + .15, 80), P(274, q, 80)], mix('#6b4541', '#fff0d6', lum(a) + .28 - k * .17)))
    band(279, 78, 90, '#6d4640', '#ffe9c9'); band(283, 88, 94, '#7d5247', '#fff3df')
    band(279, 8, 14, '#6d4640', '#ffe6c2'); band(288, 2, 9, '#5b3a3a', '#f0cfa4'); band(297, -5, 3, '#4d3134', '#dfb98f')
    b.append(f'<path d="M0 203Q360 215 720 203V232H0Z" fill="url(#lawn)"/>')
    b.append('<path d="M334 209H386L430 232H290Z" fill="#c69a78" fill-opacity=".75"/>')
    for x, r in ((22, 34), (58, 25), (662, 27), (700, 36)):
        b.append(f'<circle cx="{x}" cy="{206 - r * .7:.0f}" r="{r}" fill="#0e2b28"/><circle cx="{x - r * .25:.0f}" cy="{206 - r * .95:.0f}" r="{r * .6:.0f}" fill="#2c5a43" fill-opacity=".7"/>')
    save('polity', d, b)

# ---- Look-alikes: a curved northern tower and a stepped southern tower
def alikes():
    d = [grad('l', [(0, '#123a5e'), (.8, '#5f93ad'), (1, '#c9d5c4')]), grad('r', [(0, '#5a2348'), (.8, '#d0705a'), (1, '#f3bd84')]), grad('nl', [(0, '#f7dcae'), (.5, '#c98f56'), (1, '#6b3f2b')], 1, 0), grad('sl', [(0, '#ffe3b8'), (.5, '#d28a55'), (1, '#6e3431')], 1, 0), glow('g', '#fff2cf', .55)]
    b = [rect(0, 0, 360, H, 'url(#l)'), rect(360, 0, 360, H, 'url(#r)'), '<ellipse cx="180" cy="120" rx="170" ry="120" fill="url(#g)"/><ellipse cx="540" cy="120" rx="170" ry="120" fill="url(#g)"/>']
    ground = 208
    b += [rect(0, ground, 360, 24, '#1f3b36'), rect(360, ground, 360, 24, '#3f1e2a')]
    dark = '#4a281f'
    # Nagara: one curved tower
    c, n = 180, 17
    half = lambda t: 15 + 39 * (1 - t ** 1.75)
    b += [rect(c - 84, ground - 10, 168, 11, 'url(#nl)'), rect(c - 76, ground - 18, 152, 9, 'url(#nl)'), rect(c - 60, ground - 56, 120, 39, 'url(#nl)'), rect(c - 66, ground - 61, 132, 6, 'url(#nl)')]
    top, bot = 38, ground - 61
    for i in range(n):
        t0, t1 = i / n, (i + .72) / n
        y0, y1 = bot - (bot - top) * t0, bot - (bot - top) * t1
        b.append(poly([(c - half(t0), y0), (c + half(t0), y0), (c + half(t1), y1), (c - half(t1), y1)], 'url(#nl)'))
        y2 = bot - (bot - top) * (i + 1) / n; w = half((i + 1) / n) - 2.5
        b.append(poly([(c - w, y1), (c + w, y1), (c + w, y2), (c - w, y2)], dark))
    for s in (-1, 1):       # upright bands that follow the curve
        for f in (.34, .72):
            p = [(c + s * half(i / 20) * f, bot - (bot - top) * i / 20) for i in range(21)]
            b.append('<path d="M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in p) + f'" fill="none" stroke="{dark}" stroke-opacity=".75" stroke-width="2"/>')
    b += [rect(c - 10, 32, 20, 7, 'url(#nl)'), f'<ellipse cx="{c}" cy="28" rx="20" ry="6.500" fill="url(#nl)"/>']
    b += [f'<path d="M{c + x} 22.500v11" stroke="{dark}" stroke-opacity=".55"/>' for x in range(-15, 16, 5)]
    b += [f'<ellipse cx="{c}" cy="17" rx="6" ry="5" fill="#ffd979"/><path d="M{c - 2} 13L{c} 3L{c + 2} 13Z" fill="#ffd979"/>']
    # Dravida: storeys, each smaller, with a row of little shrines
    c = 540
    b += [rect(c - 98, ground - 10, 196, 11, 'url(#sl)'), rect(c - 90, ground - 18, 180, 9, 'url(#sl)'), rect(c - 80, ground - 56, 160, 39, 'url(#sl)'), rect(c - 87, ground - 61, 174, 6, 'url(#sl)')]
    y, w = ground - 61, 78
    for i in range(6):
        h = 17 - i * .9
        b += [rect(c - w + 6, y - h, 2 * w - 12, h, dark)]
        m = 9 - i if i < 4 else 9 - i - (i == 5); cell = (2 * w) / m
        for k in range(m):
            x = c - w + cell * (k + .5); s = cell * .39
            col = mix('#ffe3b8', '#7a3d33', (x - c + 80) / 160)
            b.append(f'<path d="M{x - s:.1f} {y:.1f}V{y - h * .5:.1f}Q{x - s:.1f} {y - h * .98:.1f} {x:.1f} {y - h * .98:.1f}T{x + s:.1f} {y - h * .5:.1f}V{y:.1f}Z" fill="{col}"/>')
        y -= h; w -= 11; b.append(rect(c - w - 5, y - 2.2, 2 * w + 10, 3.6, 'url(#sl)'))
    b += [rect(c - 15, y - 9, 30, 8, 'url(#sl)'), f'<path d="M{c - 21} {y - 8:.1f}C{c - 27} {y - 24:.1f} {c - 11} {y - 33:.1f} {c} {y - 35:.1f}C{c + 11} {y - 33:.1f} {c + 27} {y - 24:.1f} {c + 21} {y - 8:.1f}Z" fill="url(#sl)"/>',
          f'<path d="M{c - 8} {y - 9:.1f}Q{c - 9} {y - 26:.1f} {c} {y - 34:.1f}Q{c + 9} {y - 26:.1f} {c + 8} {y - 9:.1f}" fill="none" stroke="{dark}" stroke-opacity=".5" stroke-width="1.500"/>',
          f'<ellipse cx="{c}" cy="{y - 38:.1f}" rx="5" ry="4.500" fill="#ffd979"/><path d="M{c - 2} {y - 41:.1f}L{c} {y - 50:.1f}L{c + 2} {y - 41:.1f}Z" fill="#ffd979"/>']
    for c, half_w, m in ((180, 60, 6), (540, 80, 8)):       # door and pilasters
        b += [rect(c - half_w + 6 + k * (2 * half_w - 16) / m, ground - 54, 4, 36, dark, 'fill-opacity=".5"') for k in range(m + 1)]
        b += [rect(c - 14, ground - 50, 28, 32, '#e9bb82'), f'<path d="M{c - 9} {ground - 18}V{ground - 38}Q{c} {ground - 50} {c + 9} {ground - 38}V{ground - 18}Z" fill="#2a1414"/>']
    # the swap sign on the line between them
    b += [f'<path d="M360 0V{H}" stroke="#fff" stroke-opacity=".85" stroke-width="3"/><circle cx="360" cy="116" r="25" fill="#fff"/>',
          '<path d="M348 109h22m-6-6 6 6-6 6M372 123h-22m6-6-6 6 6 6" fill="none" stroke="#14323f" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>']
    save('look-alikes', d, b)

def path(d, f='none', more=''): return f'<path d="{d}" fill="{f}" {more}/>'
def circle(x, y, r, f, more=''): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{f}" {more}/>'

# ---- Ancient and medieval: a stupa, the Qutb Minar and the Taj Mahal along one line of time
def ancient():
    d = [grad('bg', [(0, '#3a2a5c'), (.55, '#c0665c'), (.9, '#ffce8a')]), glow('g', '#fff0c0', .9), grad('st', [(0, '#ffe2b0'), (.5, '#d09257'), (1, '#74402f')], 1, 0), grad('rd', [(0, '#f2a878'), (.5, '#bb5a3f'), (1, '#5e2524')], 1, 0), grad('mb', [(0, '#ffffff'), (.5, '#ead9d2'), (1, '#a18a99')], 1, 0), grad('gr', [(0, '#5a3130'), (1, '#24141f')])]
    b = [rect(0, 0, W, H, 'url(#bg)'), '<ellipse cx="368" cy="176" rx="250" ry="130" fill="url(#g)"/>', circle(410, 146, 24, '#fff6d8')]
    b += [path('M0 176Q80 150 170 166T350 160T540 166T720 152V232H0Z', '#a9605a')]
    G, dk = 186, '#5a2f28'
    b.append(path(f'M0 {G}H{W}V{H}H0Z', 'url(#gr)'))
    # stupa
    c = 136
    b += [rect(c - 100, G - 12, 200, 12, 'url(#st)'), rect(c - 90, G - 30, 180, 19, 'url(#st)'), path(f'M{c - 78} {G - 30}C{c - 86} {G - 82} {c - 48} {G - 116} {c} {G - 116}S{c + 86} {G - 82} {c + 78} {G - 30}Z', 'url(#st)')]
    b += [path(f'M{c - 80 + k * 2.2:.1f} {G - 42 - k * 13}Q{c} {G - 36 - k * 13} {c + 80 - k * 2.2:.1f} {G - 42 - k * 13}', 'none', f'stroke="{dk}" stroke-opacity=".22" stroke-width="1.500"') for k in range(4)]
    b += [rect(c - 90 + i * 9, G - 40, 3, 11, 'url(#st)') for i in range(21)] + [rect(c - 92, G - 41, 184, 3, 'url(#st)'), rect(c - 92, G - 35, 184, 2, 'url(#st)')]
    b += [rect(c - 17, G - 128, 34, 14, 'url(#st)'), rect(c - 17, G - 123, 34, 2, dk, 'fill-opacity=".5"'), rect(c - 1.5, G - 158, 3, 32, dk)] + [f'<ellipse cx="{c}" cy="{G - 135 - k * 8}" rx="{15 - k * 4}" ry="2.600" fill="url(#st)"/>' for k in range(3)]
    for s_ in (-1, 1): b.append(rect(c + s_ * 21 - 3.5, G - 62, 7, 62, 'url(#st)', f'stroke="{dk}" stroke-opacity=".45"'))
    for k in range(3): b.append(path(f'M{c - 37 + k * 2} {G - 66 - k * 10}Q{c} {G - 73 - k * 10} {c + 37 - k * 2} {G - 66 - k * 10}V{G - 60 - k * 10}Q{c} {G - 67 - k * 10} {c - 37 + k * 2} {G - 60 - k * 10}Z', 'url(#st)', f'stroke="{dk}" stroke-opacity=".5"'))
    b.append(rect(c - 17, G - 55, 34, 55, '#3a1c1c', 'fill-opacity=".55"'))
    # Qutb Minar: five storeys, each narrower, with balconies
    c, y, w = 330, G, 23
    b.append(rect(c - 31, G - 6, 62, 6, 'url(#rd)'))
    for i, h in enumerate((56, 36, 29, 22, 18)):
        w2 = w - h * .085; f = 'url(#rd)' if i < 3 else 'url(#st)'
        b.append(poly([(c - w, y), (c + w, y), (c + w2, y - h), (c - w2, y - h)], f))
        for k in range(-3, 4): b.append(path(f'M{c + k * w / 3.7:.1f} {y}L{c + k * w2 / 3.7:.1f} {y - h}', 'none', f'stroke="{dk}" stroke-opacity=".38" stroke-width="1.300"'))
        for q in (.35, .7): b.append(rect(c - w + 1, y - h * q, 2 * w - 2, 2, '#ffe0b4', 'fill-opacity=".45"'))
        y -= h; b += [rect(c - w2 - 4, y - 3.5, 2 * w2 + 8, 4, f), rect(c - w2 - 2, y, 2 * w2 + 4, 2, dk, 'fill-opacity=".6"')]; w = w2 - 2.6
    b.append(path(f'M{c - 7} {y - 3}Q{c} {y - 13} {c + 7} {y - 3}Z', 'url(#st)'))
    # Taj Mahal
    c = 562
    b.append(rect(c - 128, G - 13, 256, 13, 'url(#mb)'))
    for x in (-117, 117, -92, 92):
        k = 1 if abs(x) > 100 else .86; h = 112 * k
        b += [poly([(c + x - 5 * k, G - 13), (c + x + 5 * k, G - 13), (c + x + 3.6 * k, G - 13 - h), (c + x - 3.6 * k, G - 13 - h)], 'url(#mb)')] + [rect(c + x - 6.5 * k, G - 13 - h * q, 13 * k, 2.6, '#8f7686') for q in (.36, .68, .97)] + [path(f'M{c + x - 5 * k} {G - 14 - h}Q{c + x} {G - 27 - h} {c + x + 5 * k} {G - 14 - h}Z', 'url(#mb)')]
    onion = lambda x, y0, r: path(f'M{x - r * .8:.1f} {y0}C{x - r * 1.35:.1f} {y0 - r * .95:.1f} {x - r * .45:.1f} {y0 - r * 1.55:.1f} {x} {y0 - r * 2:.1f}C{x + r * .45:.1f} {y0 - r * 1.55:.1f} {x + r * 1.35:.1f} {y0 - r * .95:.1f} {x + r * .8:.1f} {y0}Z', 'url(#mb)')
    b += [rect(c - 26, G - 92, 52, 18, 'url(#mb)'), onion(c, G - 91, 32), path(f'M{c} {G - 171}V{G - 153}', 'none', 'stroke="#ffd979" stroke-width="3"')]
    for x in (-43, 43): b += [rect(c + x - 11, G - 84, 22, 11, 'url(#mb)'), rect(c + x - 7, G - 82, 4, 9, '#8a7284'), rect(c + x + 3, G - 82, 4, 9, '#8a7284'), onion(c + x, G - 83, 11.5)]
    b.append(path(f'M{c - 72} {G - 13}V{G - 66}L{c - 62} {G - 74}H{c + 62}L{c + 72} {G - 66}V{G - 13}Z', 'url(#mb)'))
    arch = lambda x, y0, w, h, f: path(f'M{x - w} {y0}V{y0 - h * .6:.1f}Q{x - w} {y0 - h * .85:.1f} {x} {y0 - h}Q{x + w} {y0 - h * .85:.1f} {x + w} {y0 - h * .6:.1f}V{y0}Z', f)
    b += [rect(c - 25, G - 80, 50, 67, 'url(#mb)', 'stroke="#8f7686" stroke-opacity=".6"'), arch(c, G - 13, 17, 55, '#7d6579'), arch(c, G - 13, 9, 32, '#40303f')]
    for x in (-40, 40, -60, 60):
        for y0 in (G - 14, G - 43): b.append(arch(c + x, y0, 6.5, 23, '#8a7284'))
    # the line of time
    b += [path('M0 208H720', 'none', 'stroke="#ffd9a0" stroke-opacity=".5" stroke-width="2.500"')] + [rect(x, 204, 1.5, 8, '#ffd9a0', 'fill-opacity=".45"') for x in range(20, 720, 20)]
    for x in (136, 330, 562): b += [circle(x, 208, 11, '#ffd9a0', 'fill-opacity=".25"'), circle(x, 208, 5.5, '#fff3d6')]
    save('ancient', d, b)

# ---- Modern India: a trading ship off the Gateway of India
def modern():
    d = [grad('bg', [(0, '#123a63'), (.6, '#5fa0b8'), (.86, '#ffdca6')]), glow('g', '#fff3cf', .95), grad('sea', [(0, '#5fa6b4'), (.3, '#1f6584'), (1, '#0a2b48')]), grad('st', [(0, '#ffe0ac'), (.5, '#cf9355'), (1, '#74452f')], 1, 0), grad('sl', [(0, '#ffffff'), (.6, '#f1dfc0'), (1, '#b7936f')], 1, 0), grad('hu', [(0, '#7a4a2c'), (1, '#2e1712')])]
    b = [rect(0, 0, W, H, 'url(#bg)'), '<ellipse cx="350" cy="166" rx="300" ry="120" fill="url(#g)"/>', circle(352, 150, 24, '#fffbe8')]
    for x, y, k in ((90, 44, 1), (470, 34, .8), (330, 62, .6)): b.append(f'<g fill="#fff" fill-opacity=".38"><ellipse cx="{x}" cy="{y}" rx="{64 * k}" ry="{7 * k}"/><ellipse cx="{x + 18 * k}" cy="{y - 7 * k}" rx="{34 * k}" ry="{8 * k}"/></g>')
    b += [path('M240 170Q330 156 420 166T640 160V176H240Z', '#6f8f98', 'fill-opacity=".6"'), rect(0, 170, W, 62, 'url(#sea)')]
    b += [path(f'M{352 - w} {y}H{352 + w}', 'none', 'stroke="#fff3cf" stroke-opacity=".7" stroke-width="2.500" stroke-linecap="round"') for w, y in ((60, 175), (38, 182), (52, 190), (26, 198), (36, 207))]
    b += [path(f'M{x} {y}q14 -5 28 0t28 0', 'none', 'stroke="#d9f3f5" stroke-opacity=".28" stroke-width="2"') for x, y in ((20, 200), (110, 216), (250, 218), (440, 214), (420, 192), (6, 222), (330, 224))]
    # ship
    b.append(path('M62 176C66 192 74 202 88 206H214C232 200 246 186 252 166L236 170 230 178H98L90 160H64Z', 'url(#hu)'))
    b += [path('M66 170H93M96 184H238M84 194H230', 'none', 'stroke="#e0ab62" stroke-width="2.500" stroke-opacity=".85"')] + [rect(108 + i * 17, 187, 7, 5, '#170b0a') for i in range(7)]
    b.append(path('M250 167L296 148', 'none', 'stroke="#4a2a1c" stroke-width="4" stroke-linecap="round"'))
    for x, t in ((96, 60), (152, 22), (208, 44)): b.append(rect(x - 2, t, 4, 178 - t, '#4a2a1c'))
    def sail(x, y, w, h): return path(f'M{x - w} {y}H{x + w}Q{x + w + 13} {y + h * .55:.1f} {x + w + 3} {y + h}Q{x + 6} {y + h - 8} {x - w - 2} {y + h}Q{x - w + 9} {y + h * .5:.1f} {x - w} {y}Z', 'url(#sl)', 'stroke="#8a6547" stroke-opacity=".5"') + path(f'M{x - w - 4} {y}H{x + w + 4}', 'none', 'stroke="#4a2a1c" stroke-width="3" stroke-linecap="round"')
    b += [sail(96, 72, 17, 30), sail(96, 107, 22, 42), sail(152, 34, 18, 32), sail(152, 71, 25, 40), sail(152, 116, 29, 48), sail(208, 56, 16, 32), sail(208, 93, 22, 58)]
    b += [path('M216 60L290 150Q246 138 232 146Z', 'url(#sl)', 'stroke="#8a6547" stroke-opacity=".5"')] + [path(f'M{x + 2} {t}q12 -5 22 1l-7 4 7 4q-11 -5 -22 1Z', '#d9543f') for x, t in ((96, 56), (152, 18), (208, 40))]
    b.append(path('M56 208Q80 200 104 208T152 208T200 208T256 206', 'none', 'stroke="#e9fbfb" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"'))
    # Gateway of India
    c, G, dk = 558, 186, '#5b3224'
    b += [path(f'M{c - 142} {G + 12}H{W}V{G - 4}H{c - 128}Z', '#8a5b41'), rect(c - 142, G + 8, 330, 6, '#4e2f28'), rect(c - 116, G - 10, 232, 10, 'url(#st)'), rect(c - 106, G - 92, 212, 83, 'url(#st)'), rect(c - 112, G - 99, 224, 8, 'url(#st)'), rect(c - 48, G - 124, 96, 116, 'url(#st)'), rect(c - 54, G - 131, 108, 8, 'url(#st)')]
    b.append(path(f'M{c - 30} {G - 131}C{c - 32} {G - 150} {c - 14} {G - 158} {c} {G - 159}S{c + 32} {G - 150} {c + 30} {G - 131}Z', 'url(#st)'))
    for x in (-50, 50, -106, 106):
        t = G - 131 if abs(x) < 60 else G - 99
        b += [rect(c + x - 8, G - 10 - (G - 10 - t), 16, G - 10 - t, 'url(#st)', f'stroke="{dk}" stroke-opacity=".4"'), rect(c + x - 6, t - 17, 12, 17, 'url(#st)'), rect(c + x - 3.5, t - 14, 7, 12, dk, 'fill-opacity=".75"'), rect(c + x - 9, t - 19, 18, 3, 'url(#st)'), path(f'M{c + x - 7} {t - 19}C{c + x - 9} {t - 29} {c + x - 2} {t - 32} {c + x} {t - 36}C{c + x + 2} {t - 32} {c + x + 9} {t - 29} {c + x + 7} {t - 19}Z', 'url(#st)')]
    b += [arch2(c, G - 10, 27, 88, '#ffe9c4'), arch2(c, G - 10, 21, 78, '#8fc0c9'), path(f'M{c - 21} {G - 22}H{c + 21}V{G - 10}H{c - 21}Z', '#2d6f88')]
    for x in (-78, 78): b += [arch2(c + x, G - 10, 15, 58, '#6d3c2a'), arch2(c + x, G - 10, 10, 47, '#2c1716')]
    b += [rect(c - 94 + i * 8, G - 88, 4, 8, dk, 'fill-opacity=".45"') for i in range(5)] + [rect(c + 61 + i * 8, G - 88, 4, 8, dk, 'fill-opacity=".45"') for i in range(5)] + [rect(c - 36 + i * 9.6, G - 119, 5, 10, dk, 'fill-opacity=".5"') for i in range(8)]
    save('modern', d, b)
def arch2(x, y0, w, h, f): return path(f'M{x - w} {y0}V{y0 - h * .62:.1f}Q{x - w} {y0 - h * .88:.1f} {x} {y0 - h}Q{x + w} {y0 - h * .88:.1f} {x + w} {y0 - h * .62:.1f}V{y0}Z', f)

# ---- Environment: snow peaks, forest, a river and wind turbines
def environment():
    d = [grad('bg', [(0, '#2583a8'), (.7, '#c4ecd8')]), glow('g', '#fff8cf', .95), grad('m1', [(0, '#7fb2bd'), (1, '#a8d6c8')]), grad('h1', [(0, '#5fb284'), (1, '#2f7d62')]), grad('h2', [(0, '#3f9a63'), (1, '#17574a')]), grad('h3', [(0, '#1f6b4a'), (1, '#07302e')]), grad('rv', [(0, '#e4fbf7'), (1, '#3aa6bd')]), grad('tw', [(0, '#ffffff'), (1, '#a9c6cc')], 1, 0)]
    b = [rect(0, 0, W, H, 'url(#bg)'), '<circle cx="548" cy="66" r="130" fill="url(#g)"/>', circle(548, 66, 25, '#fffdf0')]
    b += [f'<g fill="#fff" fill-opacity=".6"><ellipse cx="{x}" cy="{y}" rx="{62 * k}" ry="{8 * k}"/><ellipse cx="{x - 14 * k}" cy="{y - 9 * k}" rx="{30 * k}" ry="{11 * k}"/></g>' for x, y, k in ((74, 42, .8), (402, 36, .75), (664, 100, .6))]
    b.append(path('M0 142L58 92L98 122L176 48L238 108L282 78L350 136L430 88L500 136L590 98L720 146V232H0Z', 'url(#m1)'))
    for x, y, a, q in ((176, 48, 30, 28), (58, 92, 20, 17), (282, 78, 20, 17), (430, 88, 20, 13)): b.append(path(f'M{x} {y}L{x - a} {y + q * 1.02:.0f}L{x - a * .45:.0f} {y + q * .78:.0f}L{x - 2} {y + q * 1.15:.0f}L{x + a * .4:.0f} {y + q * .72:.0f}L{x + a} {y + q * .97:.0f}Z', '#fff', 'fill-opacity=".92"'))
    b.append(path('M176 48L238 108L282 78L350 136L318 146H190L204 110Z', '#4f8b99', 'fill-opacity=".28"'))
    b.append(path('M0 152Q110 112 230 146T470 138T720 128V232H0Z', 'url(#h1)'))
    def turbine(x, y, h, r):
        o = [poly([(x - h * .022, y), (x + h * .022, y), (x + 1.2, y - h), (x - 1.2, y - h)], 'url(#tw)')]
        for a in (r, r + 120, r + 240):
            o.append(f'<path transform="translate({x} {y - h}) rotate({a})" d="M-1.500 0L-3.200 {-h * .14:.1f}L0 {-h * .56:.1f}L1.800 {-h * .1:.1f}Z" fill="#fff"/>')
        return ''.join(o) + circle(x, y - h, 3, '#e4f0f1')
    b += [turbine(480, 142, 62, 12), turbine(600, 136, 72, 48)]
    b.append(path('M0 178Q140 138 300 172T560 160T720 150V232H0Z', 'url(#h2)'))
    b += [turbine(664, 160, 116, 26), turbine(540, 166, 94, 78)]
    b.append(path('M352 170C388 178 326 188 372 198C420 208 350 218 330 232H462C462 214 474 206 424 196C380 187 420 178 362 169Z', 'url(#rv)'))
    b.append(path('M0 196Q90 166 210 190Q290 202 330 232H0ZM720 180Q600 178 520 200Q470 214 452 232H720Z', 'url(#h3)'))
    def pine(x, y, h, c1, c2):
        o = rect(x - h * .03, y - h * .15, h * .06, h * .16, '#3a2620')
        for k in range(4):
            t, w = y - h + k * h * .2, h * (.13 + k * .055)
            o += path(f'M{x} {t:.1f}L{x + w:.1f} {t + h * .29:.1f}Q{x} {t + h * .24:.1f} {x - w:.1f} {t + h * .29:.1f}Z', c2) + path(f'M{x} {t:.1f}L{x - w:.1f} {t + h * .29:.1f}Q{x - w * .4:.1f} {t + h * .25:.1f} {x} {t + h * .262:.1f}Z', c1)
        return o
    for x, y, h in ((16, 196, 62), (92, 190, 54), (150, 192, 46), (206, 197, 40), (560, 200, 40), (612, 193, 50), (700, 188, 58)): b.append(pine(x, y, h, '#2f8a5e', '#155244'))
    for x, y, h in ((52, 216, 88), (122, 218, 74), (182, 222, 62), (-2, 226, 92), (246, 228, 52), (520, 226, 52), (584, 222, 66), (654, 220, 76), (714, 224, 88)): b.append(pine(x, y, h, '#3fae70', '#0f4a3f'))
    save('environment', d, b)

# ---- Defence: a warship at dusk launches a missile, a fighter passes above
def defence():
    d = [grad('bg', [(0, '#0a1836'), (.6, '#31507f'), (.8, '#e08f63')]), glow('g', '#ffd29a', .8), glow('f', '#ffb347', .95), grad('sea', [(0, '#6c5f77'), (.25, '#1d3556'), (1, '#071426')]), grad('hl', [(0, '#a9bccb'), (1, '#33475c')]), grad('sp', [(0, '#d5e2ea'), (1, '#5d7388')]), grad('tr', [(0, '#ffffff', .95), (.5, '#ffe2c0', .8), (1, '#ffb27a', .25)], 0, 1), grad('jt', [(0, '#e8f0f5'), (1, '#5f768c')])]
    b = [rect(0, 0, W, H, 'url(#bg)'), '<ellipse cx="180" cy="172" rx="280" ry="90" fill="url(#g)"/>']
    b += [circle(x, y, r, '#fff', 'fill-opacity=".7"') for x, y, r in ((30, 20, 1.2), (92, 48, 1), (300, 16, 1.3), (402, 58, 1), (640, 24, 1.4), (690, 70, 1), (560, 44, 1.1), (214, 26, 1), (470, 20, 1))]
    b += [f'<circle cx="360" cy="172" r="{r}" fill="none" stroke="#9fe8ff" stroke-opacity="{o}" stroke-width="1.500"/>' for r, o in ((90, .2), (150, .15), (215, .1))]
    b.append(rect(0, 172, W, 60, 'url(#sea)'))
    b += [path(f'M{180 - w} {y}H{180 + w}', 'none', 'stroke="#ffd9ae" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"') for w, y in ((90, 177), (60, 184), (74, 192), (40, 202))]
    # smoke and missile, from the foredeck
    puffs = [(446, 150, 16), (430, 154, 13), (462, 155, 12), (448, 132, 12), (452, 118, 10), (457, 104, 9), (464, 90, 8), (473, 76, 7)]
    b.append(path('M438 154C440 116 452 84 487 50L494 55C466 86 456 118 458 154Z', 'url(#tr)'))
    b += [circle(x, y, r, '#fff1e2', 'fill-opacity=".42"') for x, y, r in puffs]
    b.append(circle(484, 58, 24, 'url(#f)'))
    b.append('<g transform="translate(484 58) rotate(38)"><path d="M-4 2Q0 24 4 2Z" fill="#ffd257"/><path d="M-5 0L-11 7V-3L-5 -11ZM5 0L11 7V-3L5 -11Z" fill="#c8543c"/><path d="M-5 2V-32Q-5 -44 0 -52Q5 -44 5 -32V2Z" fill="#f4f8fa"/><path d="M0 -52Q5 -44 5 -32V2H1Z" fill="#8fa3b3"/><path d="M-5 -30H5V-25H-5Z" fill="#c8543c"/></g>')
    # warship, bow to the left of the missile
    b.append(path('M366 158L394 190H664L676 162H560L548 158Z', 'url(#hl)'))
    b.append(path('M380 174L394 190H664L669 178H392Z', '#1c2c3f', 'fill-opacity=".55"') + path('M386 182H667', 'none', 'stroke="#c8543c" stroke-width="2" stroke-opacity=".8"'))
    b += [poly([(488, 160), (496, 134), (566, 134), (572, 160)], 'url(#sp)'), poly([(500, 134), (506, 116), (546, 116), (552, 134)], 'url(#sp)'), poly([(588, 162), (592, 140), (640, 140), (648, 162)], 'url(#sp)'), poly([(518, 116), (524, 84), (530, 84), (538, 116)], '#8ea3b5')]
    b += [rect(505, 120, 40, 5, '#17273a'), rect(500, 140, 62, 3, '#17273a', 'fill-opacity=".6"'), rect(500, 148, 62, 3, '#17273a', 'fill-opacity=".45"'), poly([(570, 160), (574, 128), (588, 128), (590, 160)], '#7d93a7'), rect(573, 126, 16, 5, '#2d4054'), rect(600, 146, 14, 16, '#22344a')]
    b += [path('M514 94H540M518 102H537M527 84V66', 'none', 'stroke="#c4d4de" stroke-width="2"'), f'<ellipse cx="527" cy="78" rx="10" ry="4" fill="#dbe6ec"/>', circle(620, 134, 7, '#e3ecf1'), path('M416 158Q418 148 430 148H438L440 158Z', 'url(#sp)'), path('M420 151L396 146', 'none', 'stroke="#c4d4de" stroke-width="3" stroke-linecap="round"')]
    b.append(path('M356 192Q376 184 396 191T460 191T540 191T620 191T690 189', 'none', 'stroke="#eaf6fb" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"') + path('M400 200H640M430 208H600', 'none', 'stroke="#0a1626" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"'))
    # fighter from above, with two thin trails
    b.append('<g transform="translate(196 74) rotate(68)"><path d="M-5 46L-9 190H-5L-2 46ZM5 46L9 190H5L2 46Z" fill="#fff" fill-opacity=".2"/><path d="M0 -58C4 -48 6 -36 7 -24L14 -10L52 24V33L12 28L11 38L26 50V56L6 51L0 47L-6 51L-26 56V50L-11 38L-12 28L-52 33V24L-14 -10L-7 -24C-6 -36 -4 -48 0 -58Z" fill="url(#jt)"/><path d="M0 -58C4 -48 6 -36 7 -24L14 -10L52 24V33L12 28L11 38L26 50V56L6 51L0 47Z" fill="#2c4056" fill-opacity=".45"/><path d="M0 -42Q5 -30 3.500 -18H-3.500Q-5 -30 0 -42Z" fill="#153049"/><path d="M-5 51L-4 61H-1L0 47L1 61H4L5 51Z" fill="#ffb347"/></g>')
    save('defence', d, b)

economy(); polity(); alikes(); ancient(); modern(); environment(); defence()
