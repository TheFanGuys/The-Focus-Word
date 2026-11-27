#!/usr/bin/env python3
"""Give straight journey legs a realistic path from UBS Bible Routes (CC BY-SA 4.0, (c) United Bible Societies 2023,
routes by Dr. Leen Ritmeyer). For each land leg with no 'via' points, find a UBS route that passes within 12 km of both
ends in order and use the stretch between them. The derived path data is shared under CC BY-SA 4.0.
Usage: python tools/build_journey_paths.py <ubs-bible-routes/GeoJsonRoutes dir>"""
import glob, json, math, re, sys
from pathlib import Path
from shapely.geometry import LineString
ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / 'journeys.html'

def km(a, b):  # a, b = (lat, lon)
    r = math.pi / 180; dl = (b[0] - a[0]) * r; dn = (b[1] - a[1]) * r
    h = math.sin(dl / 2) ** 2 + math.cos(a[0] * r) * math.cos(b[0] * r) * math.sin(dn / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))

def lines(path):
    d = json.load(open(path)); feats = d['features'] if d.get('type') == 'FeatureCollection' else [d]
    for f in feats:
        g = (f or {}).get('geometry') or {}
        parts = [g['coordinates']] if g.get('type') == 'LineString' else g.get('coordinates', []) if g.get('type') == 'MultiLineString' else []
        for c in parts:
            if len(c) >= 2: yield Path(path).stem, [(p[1], p[0]) for p in c]

def main(src):
    routes = [r for f in sorted(glob.glob(str(Path(src) / '*.geojson'))) for r in lines(f)]
    s = PAGE.read_text()
    m = re.search(r'(<script[^>]*id="dJourneys"[^>]*>)(.*?)(</script>)', s, re.S)
    J = json.loads(m.group(2))
    places = {p['id']: p for p in json.loads(re.search(r'<script[^>]*id="dPlaces"[^>]*>(.*?)</script>', s, re.S).group(1))}
    def pos(j, st):
        if st.get('p'): p = places[j['P'][st['p']]]; return (p['lat'], p['lon'])
        return (st['c']['lat'], st['c']['lon'])
    done = tried = 0; used = set()
    for k in J['__order']:
        j = J[k]; stops = j['stops']
        for i in range(1, len(stops)):
            st = stops[i]
            if st.get('sea') or st.get('via') and not st.get('ubs'): continue
            a, b = pos(j, stops[i - 1]), pos(j, st); straight = km(a, b)
            if straight < 8: continue
            tried += 1; best = None
            for name, pts in routes:
                da = [km(a, p) for p in pts]; db = [km(b, p) for p in pts]
                ia, ib = min(range(len(pts)), key=da.__getitem__), min(range(len(pts)), key=db.__getitem__)
                if da[ia] > 12 or db[ib] > 12 or ia == ib: continue
                seg = pts[ia:ib + 1] if ia < ib else pts[ib:ia + 1][::-1]
                length = sum(km(seg[x - 1], seg[x]) for x in range(1, len(seg)))
                if length > straight * 2.2 or length < straight * 0.8: continue
                score = da[ia] + db[ib]
                if not best or score < best[0]: best = (score, name, seg)
            if best:
                ls = LineString([(p[1], p[0]) for p in best[2]]).simplify(0.004, preserve_topology=False)
                via = [[round(y, 4), round(x, 4)] for x, y in list(ls.coords)[1:-1]]
                st['via'] = via; st['ubs'] = best[1]; done += 1; used.add(best[1])
    J['__credits'] = 'Detailed leg paths: UBS Bible Routes, (c) United Bible Societies 2023 (routes by Dr. Leen Ritmeyer), CC BY-SA 4.0. Derived path data shared under CC BY-SA 4.0.'
    s = s[:m.start(2)] + json.dumps(J, ensure_ascii=False, separators=(',', ':')) + s[m.end(2):]
    PAGE.write_text(s)
    print(f'{done} of {tried} land legs now follow a UBS route ({len(used)} routes used)')

if __name__ == '__main__':
    main(sys.argv[1])
