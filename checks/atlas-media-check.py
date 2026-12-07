#!/usr/bin/env python3
"""Validate Place Atlas city reconstruction media (data/atlas-media.json) and the imagery register.

Run from the repository root:  python3 checks/atlas-media-check.py
Exit code 0 = pass, 1 = problems found. Needs Pillow only for image size checks (skipped if missing).
"""
import hashlib, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAX_BYTES = 600_000          # per still or depth map
STATES = {"awaiting-image", "standin", "pending", "approved", "rejected"}
MOVES = {"push-in", "orbit", "crane-up", "pan-left", "pan-right"}
problems, notes = [], []

def p(path): return os.path.join(ROOT, path)
def err(msg): problems.append(msg)

try:
    from PIL import Image
except Exception:
    Image = None
    notes.append("Pillow not installed: image size and aspect checks skipped")

media = json.load(open(p("data/atlas-media.json")))
places = {x["id"]: x for x in json.load(open(p("data/atlas-places.json")))["places"]}
sw = open(p("sw.js")).read()
hashes = {}

def check_file(path, kind, where):
    if not os.path.exists(p(path)):
        err(f"{where}: {kind} file missing: {path}"); return None
    size = os.path.getsize(p(path))
    if size > MAX_BYTES: err(f"{where}: {kind} is {size:,} bytes (limit {MAX_BYTES:,}): {path}")
    h = hashlib.sha256(open(p(path), "rb").read()).hexdigest()
    if kind == "still":
        if h in hashes and hashes[h] != where: err(f"{where}: still is identical to {hashes[h]} (duplicate image)")
        hashes[h] = where
    if Image:
        with Image.open(p(path)) as im: return im.size
    return None

approved_files = []
for cid, city in media.get("cities", {}).items():
    if city.get("place") not in places: err(f"{cid}: place id {city.get('place')} not in data/atlas-places.json")
    now = city.get("now")
    if now:
        for k in ("image", "credit", "licence", "source"):
            if not now.get(k): err(f"{cid}: 'now' image needs {k}")
        if now.get("image"): check_file(now["image"], "now image", cid + "/now"); approved_files.append(now["image"])
    if not city.get("periods"): err(f"{cid}: no periods")
    seen = set()
    for per in city.get("periods", []):
        where = f"{cid}/{per.get('id')}"
        if per.get("id") in seen: err(f"{where}: duplicate period id")
        seen.add(per.get("id"))
        state = per.get("review")
        if state not in STATES: err(f"{where}: review '{state}' not one of {sorted(STATES)}")
        for k in ("label", "still", "depth", "method", "documented", "inferred", "brief"):
            if not per.get(k): err(f"{where}: missing {k}")
        exp = f"images/atlas/cities/{cid}-{per.get('id')}"
        if per.get("still") != exp + ".webp" or per.get("depth") != exp + "-depth.webp":
            err(f"{where}: files must be named {exp}.webp and {exp}-depth.webp")
        if per.get("brief") and not os.path.exists(p(per["brief"])): err(f"{where}: brief missing: {per['brief']}")
        for d in per.get("documented", []):
            if not re.match(r"^https://", d.get("source", "")): err(f"{where}: documented item without an https source: {d.get('item','')[:50]}")
        cam = per.get("camera", {})
        if cam.get("move") and cam["move"] not in MOVES: err(f"{where}: unknown camera move {cam['move']}")
        if not 0 < float(cam.get("strength", 0.03)) <= 0.06: err(f"{where}: camera strength must be in (0, 0.06]")
        for h in per.get("hotspots", []):
            for k in ("id", "x", "y", "label", "kind"):
                if k not in h: err(f"{where}: hotspot missing {k}")
            if h.get("kind") not in ("documented", "inferred"): err(f"{where}: hotspot kind must be documented or inferred")
            if not (0 <= h.get("x", -1) <= 1 and 0 <= h.get("y", -1) <= 1): err(f"{where}: hotspot {h.get('id')} outside 0..1")
            if h.get("kind") == "documented" and not h.get("source"): err(f"{where}: documented hotspot {h.get('id')} needs a source")
        if state in ("approved", "pending"):
            a = check_file(per["still"], "still", where); b = check_file(per["depth"], "depth", where)
            if a and b and abs(a[0] / a[1] - b[0] / b[1]) > 0.02: err(f"{where}: still {a} and depth map {b} have different aspect ratios")
            if a and a[0] < 1200: err(f"{where}: still is only {a[0]} px wide (need at least 1200)")
        fx = per.get("fx") or {}
        if fx.get("mask"):
            if not os.path.exists(p(fx["mask"])): err(f"{where}: fx mask missing: {fx['mask']}")
        for sm in fx.get("smoke", []):
            if len(sm) < 3 or not all(0 <= v <= 1 for v in sm[:2]): err(f"{where}: smoke source must be [x, y, size(, strength)] in 0..1")
        for i, sh in enumerate(per.get("camera", {}).get("shots", [])):
            if not sh.get("label"): err(f"{where}: shot {i+1} needs a caption label")
            if not all(0 <= v <= 1 for v in sh.get("c", [.5, .5]) + sh.get("c2", [.5, .5])): err(f"{where}: shot {i+1} centre outside 0..1")
            if not all(1 <= v <= 2.6 for v in sh.get("z", [1, 1])): err(f"{where}: shot {i+1} zoom must be 1..2.6")
            if not 4 <= sh.get("s", 8) <= 20: err(f"{where}: shot {i+1} length must be 4..20 s")
            if sh.get("move") and sh["move"] not in MOVES: err(f"{where}: shot {i+1} unknown move")
        if state == "approved": approved_files += [per["still"], per["depth"]] + ([fx["mask"]] if fx.get("mask") else [])
        if per.get("standin"):
            s = per.get("standin") or {}
            if not s.get("note"): err(f"{where}: stand-in needs a note")
            for k in ("still", "depth"):
                if s.get(k): check_file(s[k], "stand-in " + k, where)

# offline: every approved media file must be in the service worker's file list, and nothing unapproved
m = re.search(r"const CITY_MEDIA=(\[[^\]]*\]);", sw)
listed = json.loads(m.group(1).replace("'", '"')) if m else None
if listed is None: err("sw.js: CITY_MEDIA list not found")
else:
    want = sorted("./" + f for f in approved_files)
    if sorted(listed) != want: err(f"sw.js CITY_MEDIA {sorted(listed)} does not match approved media {want}")

# imagery register: enabled patches need licence, credit, bounds and tiles
reg = json.load(open(p("data/atlas-imagery.json")))
for pt in reg.get("patches", []):
    w = "imagery patch " + pt.get("id", "?")
    for k in ("licence", "credit", "bounds", "tiles", "source"):
        if not pt.get(k): err(f"{w}: missing {k}")
    if pt.get("bounds") and len(pt["bounds"]) != 4: err(f"{w}: bounds must be [west, south, east, north]")

for n in notes: print("note:", n)
if problems:
    print(f"FAIL: {len(problems)} problem(s)"); [print(" -", x) for x in problems]; sys.exit(1)
cities = media.get("cities", {})
counts = {s: sum(1 for c in cities.values() for x in c["periods"] if x["review"] == s) for s in sorted(STATES)}
print(f"PASS: {len(cities)} cities, {sum(counts.values())} periods {counts}, {len(approved_files)} approved files in sw.js")
