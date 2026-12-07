#!/usr/bin/env python3
"""Build the Place Index from the shared Journeys gazetteer and verify its reader links."""
import argparse
from collections import Counter
import json
import math
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data/atlas-index.json"

def load(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))

def data():
    html = (ROOT / "journeys.html").read_text(encoding="utf-8")
    block = re.search(r'<script\b[^>]*\bid="dPlaces"[^>]*>(.*?)</script>', html, re.S)
    keys = re.search(r"\bconst BOOKS=\{([^}]+)\};", html)
    if not block or not keys:
        raise ValueError("Missing embedded Journeys places or book keys.")
    places = json.loads(block[1])
    names = re.findall(r"(?:'(\w+)'|(\w+))\s*:", keys[1])
    books = load("data/books.json")
    ix = {left or right: i for i, (left, right) in enumerate(names, 1)}
    if len(ix) != len(books):
        raise ValueError("Journeys and KJV book list sizes differ.")
    builtin_books = [load("data/" + book["file"]) for book in books]
    provenance = load("data/atlas-places.json")
    atlas = {x["id"]: x for x in provenance["places"]}
    ids = set()
    output = []
    unlinked = Counter()
    for place in places:
        pid = place["id"]
        if pid in ids or re.fullmatch(r"[a-z0-9]+", pid) is None:
            raise ValueError(f"Duplicate or invalid ID: {pid}")
        ids.add(pid)
        name = place["n"]
        loc = (place["lat"], place["lon"])
        geographic = all(isinstance(x, (float, int)) and math.isfinite(x) and abs(x) <= limit
                         for x, limit in zip(loc, (90, 180)))
        if pid in atlas:
            known = atlas[pid]
            if not geographic or max(abs(a - b) for a, b in zip(loc, (known["lat"], known["lon"]))) > .001:
                raise ValueError(f"Atlas/Journeys coordinate mismatch for {pid}.")
        refs = []
        for source_ref in place["v"]:
            match = re.fullmatch(r"(\w+)\.(\d+)\.(\d+)", source_ref)
            if not match or match[1] not in ix:
                raise ValueError(f"Unrecognized OSIS reference: {source_ref}")
            book, chap, verse = ix[match[1]], int(match[2]), int(match[3])
            if not (1 <= chap <= len(builtin_books[book-1]) and 1 <= verse <= len(builtin_books[book-1][chap-1])):
                unlinked[source_ref] += 1
                continue
            refs.append(f"{book}.{chap}.{verse}")
        if not place["slug"] or not name or not place["t"]:
            raise ValueError(f"Missing lookup fields for {pid}.")
        row = {"id": pid, "name": name, "type": place["t"],
               "site": place["d"], "slug": place["slug"], "refs": sorted(set(refs), key=lambda p: tuple(map(int,p.split(".")))),
               "atlas": pid in atlas, "candidates": place["alt"]}
        if geographic:
            row["point"] = loc
        if pid in atlas and atlas[pid].get("display") and atlas[pid]["display"] != name:
            row["display"] = atlas[pid]["display"]
        output.append(row)
    if not atlas.keys() <= ids:
        raise ValueError("Some Place Atlas IDs disappeared from Journeys.")
    output.sort(key=lambda p: (p["name"].casefold(), p["id"]))
    return {"version": 1, "source": provenance["source"], "license": provenance["license"],
            "derivedFrom": "journeys.html#dPlaces", "placeAtlasSourceRevision": provenance["source_commit"],
            "unlinkedReferences": dict(sorted(unlinked.items())),
            "books": [b["name"] for b in books], "places": output}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    payload = data()
    encoded = json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n"
    if args.check:
        if OUT.read_text(encoding="utf-8") != encoded:
            parser.exit(1, "Index is stale. Run python3 checks/build-atlas-index.py.\n")
    else:
        OUT.write_text(encoded, encoding="utf-8")
    places = payload["places"]
    print(f"{len(places)} entries; {sum(r['atlas'] for r in places)} Place Atlas cards; "
          f"{sum(len(r['refs']) for r in places)} verified KJV links; "
          f"{sum(payload['unlinkedReferences'].values())} source references omitted because they do not map to a shipped KJV verse.")

if __name__ == "__main__":
    main()
