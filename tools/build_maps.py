"""Build small offline map layers for the atlas tools.

Usage: python tools/build_maps.py <natural-earth-geojson-dir> <awmc-geodata-dir>
Outputs:
  data/base-land.geojson, data/base-water.geojson  Natural Earth 1:10m (public domain), clipped to the Bible lands
  data/empires.geojson  AWMC political shading (ODbL 1.0, derived from the Barrington Atlas), dissolved and simplified
The empires file is a derived database under ODbL: keep it open and credit the Ancient World Mapping Center.
"""
import json
import sys
from pathlib import Path
from shapely.geometry import shape, mapping, box
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[1]
NE, AWMC = Path(sys.argv[1]), Path(sys.argv[2])
CLIP = box(-12, 12, 78, 58)


def rounded(geom, nd=3):
    def r(c):
        return [round(x, nd) for x in c] if isinstance(c[0], (int, float)) else [r(x) for x in c]
    g = mapping(geom)
    return {'type': g['type'], 'coordinates': r(g['coordinates'])}


def load(path):
    return json.loads(Path(path).read_text())['features']


def write(path, features):
    Path(path).write_text(json.dumps({'type': 'FeatureCollection', 'features': features}, separators=(',', ':')))
    print(path, round(Path(path).stat().st_size / 1024), 'KB', len(features), 'features')


land = unary_union([shape(f['geometry']).intersection(CLIP) for f in load(NE / 'ne_10m_land.geojson') if shape(f['geometry']).intersects(CLIP)])
land = land.simplify(0.01, preserve_topology=True).buffer(0)
write(ROOT / 'data/base-land.geojson', [{'type': 'Feature', 'properties': {}, 'geometry': rounded(land)}])

water = []
for f in load(NE / 'ne_10m_lakes.geojson'):
    g = shape(f['geometry'])
    if g.intersects(CLIP) and g.area > 0.01:
        water.append({'type': 'Feature', 'properties': {'kind': 'lake', 'name': f['properties'].get('name')}, 'geometry': rounded(g.intersection(CLIP).simplify(0.005))})
for f in load(NE / 'ne_10m_rivers_lake_centerlines.geojson'):
    g = shape(f['geometry'])
    if g.intersects(CLIP) and (f['properties'].get('scalerank') or 9) <= 6:
        water.append({'type': 'Feature', 'properties': {'kind': 'river', 'name': f['properties'].get('name')}, 'geometry': rounded(g.intersection(CLIP).simplify(0.005))})
write(ROOT / 'data/base-water.geojson', water)

ERAS = [
    ('persian', 'Persian Empire', 'c. 500 BC', 'persian_extent/extent_of_the_persian_empire.geojson'),
    ('alexander', "Alexander's empire", 'c. 323 BC', 'alexanders_empire/alexanders_empire.geojson'),
    ('hasmonean', 'Hasmonean kingdom', 'c. 100 BC', 'hasmonean/hasmonean_kingdom.geojson'),
    ('rome60', 'Roman Republic', 'c. 60 BC', 'roman_empire_bce_60/roman_empire_bce_60.geojson'),
    ('herod', "Herod's kingdom", 'c. 4 BC', 'herod/herods_kingdom.geojson'),
    ('rome117', 'Roman Empire at its height', 'AD 117', 'roman_empire_ce_117_extent/roman_empire_ce_117_extent.geojson'),
]
features = []
for key, name, when, rel in ERAS:
    geom = unary_union([shape(f['geometry']).buffer(0) for f in load(AWMC / 'Cultural-Data/political_shading' / rel)])
    tol = 0.002 if key in ('hasmonean', 'herod') else 0.02
    features.append({'type': 'Feature', 'properties': {'era': key, 'name': name, 'when': when}, 'geometry': rounded(geom.simplify(tol, preserve_topology=True))})

# Eras with no open dataset: hand-drawn outlines (tools/approx_shapes.py), smoothed and clipped to land.
sys.path.insert(0, str(Path(__file__).parent))
import approx_shapes as A
from shapely.geometry import Polygon
nile = unary_union([shape(f['geometry']) for f in load(NE / 'ne_10m_rivers_lake_centerlines.geojson') if f['properties'].get('name') == 'Nile']).intersection(box(28, 18.4, 34, 31))


def soft(pts):
    return Polygon(pts).buffer(0.12).buffer(-0.08)


def add(key, name, when, geom, **extra):
    geom = geom.intersection(land).simplify(0.01, preserve_topology=True)
    features.append({'type': 'Feature', 'properties': {'era': key, 'name': name, 'when': when, 'approx': True, **extra}, 'geometry': rounded(geom)})


add('egypt', 'Egypt (New Kingdom)', 'c. 1450 BC', unary_union([soft(A.EGYPT), nile.buffer(0.35)]))
for (tribe, pts), color in zip(A.TRIBES.items(), A.TRIBE_COLORS):
    g = Polygon(pts)
    add('tribes', tribe, 'c. 1400 BC', g, color=color, label=[round(g.representative_point().x, 3), round(g.representative_point().y, 3)])
add('david', 'Kingdom of David and Solomon', 'c. 970 BC', soft(A.DAVID))
add('divided', 'Israel', 'c. 850 BC', soft(A.ISRAEL), color='#1f6f8b', label=[35.6, 32.45])
add('divided', 'Judah', 'c. 850 BC', soft(A.JUDAH), color='#b5651d', label=[34.95, 31.35])
add('assyria', 'Assyrian Empire', 'c. 670 BC', soft(A.ASSYRIA))
add('babylon', 'Babylonian Empire', 'c. 580 BC', soft(A.BABYLON))
write(ROOT / 'data/empires.geojson', features)
