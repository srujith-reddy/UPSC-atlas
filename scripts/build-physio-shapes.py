"""Shapes for the natural regions the India atlas only had names for -> public/data/india/physio_shapes.geojson

  pip install shapely fiona
  python scripts/build-physio-shapes.py path/to/Ecoregions2017.shp

Natural regions have no official border, so every shape here is approximate and is drawn dashed. Sources: Natural Earth
(public domain, already in public/data/world/regions.geojson) and RESOLVE Ecoregions 2017 (CC BY 4.0,
https://ecoregions.appspot.com). A region found in neither keeps its name only: nothing is guessed.
"""
import json, os, sys
import fiona
from shapely import make_valid
from shapely.geometry import mapping, shape
ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public', 'data')
NE = ['Deccan Plateau', 'Thar Desert', 'Indo-Gangetic Plain', 'Coromandel Coast', 'Malabar Coast']
ECO = {'Rann of Kachchh': 'Rann of Kutch seasonal salt marsh', 'Brahmaputra Valley': 'Brahmaputra Valley semi-evergreen forests'}
load = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf-8'))['features']
kind = {f['properties']['name']: f['properties'] for f in load('india/physio.geojson')}
out = []
def add(name, g, src):
    g = make_valid(g.simplify(0.01))
    if g.geom_type == 'GeometryCollection':
        g = max((x for x in g.geoms if 'Polygon' in x.geom_type), key=lambda x: x.area)
    r = lambda c: [r(x) for x in c] if isinstance(c[0], (list, tuple)) else [round(c[0], 3), round(c[1], 3)]
    m = mapping(g)
    out.append({'type': 'Feature', 'properties': {'id': kind[name]['id'], 'name': name, 'kind': kind[name]['kind'], 'src': src},
                'geometry': {'type': m['type'], 'coordinates': r(m['coordinates'])}})
ne = {}
for f in load('world/regions.geojson'):
    ne.setdefault(f['properties'].get('name'), []).append(shape(f['geometry']))
for n in NE:
    add(n, make_valid(ne[n][0]), 'ne')
want = {v: k for k, v in ECO.items()}
with fiona.open(sys.argv[1]) as d:
    names = []
    for f in d:
        e = f['properties']['ECO_NAME']
        if e in want: add(want[e], make_valid(shape(f['geometry'])), 'resolve')
        if any(w in (e or '') for w in ('Kutch', 'Brahmaputra', 'Thar', 'Deccan', 'Chhota')): names.append((e, f['properties'].get('LICENSE')))
print(names)
print([(f['properties']['name'], f['properties']['src']) for f in out], 'no shape:', [n for n in kind if n not in {f['properties']['name'] for f in out}])
json.dump({'type': 'FeatureCollection', 'features': out}, open(os.path.join(ROOT, 'india/physio_shapes.geojson'), 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
