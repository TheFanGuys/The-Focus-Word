#!/usr/bin/env python3
"""Offline integrity check for Living Atlas data; editorial/URL verification is separate."""
import json
import math
import re
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
ID = re.compile(r"a[0-9a-f]{6}")
REF = re.compile(r"([1-9][0-9]*)\.([1-9][0-9]*)\.([1-9][0-9]*)")


def no_duplicate_keys(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate JSON key {key!r}")
        result[key] = value
    return result


def read(name):
    return json.loads((ROOT / "data" / name).read_text(encoding="utf-8"),
                      object_pairs_hook=no_duplicate_keys)


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def in_range(value, limit):
    return type(value) in (float, int) and math.isfinite(value) and abs(value) <= limit


def distance(a, b):
    lat1, lat2, lon1, lon2 = (math.radians(n) for n in
                             (a["lat"], b["lat"], a["lon"], b["lon"]))
    k = math.sin((lat2 - lat1) / 2) ** 2
    k += math.cos(lat1) * math.cos(lat2) * math.sin((lon2 - lon1) / 2) ** 2
    return 12742 * math.asin(math.sqrt(min(1, k)))


def https_link(value):
    if not nonempty(value) or any(ord(ch) <= 32 or ord(ch) == 127 for ch in value):
        return False
    try:
        url = urlsplit(value)
        _ = url.port
        return (url.scheme == "https" and bool(url.hostname) and "." in url.hostname
                and url.username is None and url.password is None)
    except ValueError:
        return False


def main():
    errors = []
    counts = Counter()

    def require(condition, message):
        if not condition:
            errors.append(message)
        return bool(condition)

    def mapping(value, where):
        return value if require(isinstance(value, dict), f"{where}: expected object") else {}

    def sequence(value, where, *, non_empty=False):
        return value if require(isinstance(value, list) and (bool(value) or not non_empty),
                                f"{where}: expected {'nonempty ' if non_empty else ''}array") else []

    try:
        books = read("books.json")
        require(isinstance(books, list) and len(books) == 66, "KJV index needs 66 books")
        bible = []
        for book in books:
            chapters = read(book["file"])
            require(len(chapters) == book["chapters"], f'KJV chapter count: {book["name"]}')
            bible.append(chapters)
        raw_places = read("atlas-places.json")
        payload = read("atlas-articles.json")
        raw_evidence = read("atlas-evidence.json")
    except (OSError, ValueError, KeyError, TypeError) as exc:
        print(f"ERROR: unable to load atlas or KJV data: {exc}", file=sys.stderr)
        return 1

    def check_ref(value, where, bucket):
        match = REF.fullmatch(value) if isinstance(value, str) else None
        if match:
            b, c, v = (int(n) - 1 for n in match.groups())
            if (b < len(bible) and c < len(bible[b]) and v < len(bible[b][c])
                    and nonempty(bible[b][c][v])):
                counts[bucket] += 1
                return
        errors.append(f"{where}: nonexistent KJV verse reference {value!r}")

    def check_source(value, where, archaeology=False):
        source = mapping(value, where)
        if not source:
            return
        require(nonempty(source.get("label")), f"{where}: missing source label")
        if require(https_link(source.get("url")), f"{where}: invalid HTTPS source URL"):
            counts["sources"] += 1
        if archaeology:
            require(nonempty(source.get("description")), f"{where}: missing archaeology description")

    places = {}
    geographic = set()
    for i, raw in enumerate(sequence(mapping(raw_places, "atlas places").get("places"),
                                     "atlas places", non_empty=True)):
        where = f"place row {i + 1}"
        place = mapping(raw, where)
        key = place.get("id")
        if not require(isinstance(key, str) and ID.fullmatch(key), f"{where}: invalid stable ID"):
            continue
        where = f"place {key}"
        if not require(key not in places, f"{where}: duplicate ID"):
            continue
        places[key] = place
        require(nonempty(place.get("name")), f"{where}: missing name")
        if require(in_range(place.get("lat"), 90) and in_range(place.get("lon"), 180),
                   f"{where}: invalid coordinates"):
            geographic.add(key)
        check_ref(place.get("ref"), where, "place_refs")
        for j, raw_passage in enumerate(sequence(place.get("passages"), f"{where} passages", non_empty=True)):
            label = f"{where} passage {j + 1}"
            item = mapping(raw_passage, label)
            check_ref(item.get("ref"), label, "place_refs")

    evidence = mapping(mapping(raw_evidence, "evidence").get("cards"), "evidence cards")
    for key, value in evidence.items():
        where = f"evidence {key}"
        require(key in places, f"{where}: unknown place")
        card = mapping(value, where)
        for j, row in enumerate(sequence(card.get("evidence"), where, non_empty=True)):
            label = f"{where} verse {j + 1}"
            check_ref(mapping(row, label).get("ref"), label, "evidence_refs")

    payload = mapping(payload, "atlas articles")
    require(type(payload.get("version")) is int and payload["version"] >= 1, "Invalid article version")
    articles = mapping(payload.get("cards"), "article cards")
    require(set(articles) == set(places), "Place profiles do not cover exactly the mapped place IDs")
    for key, value in articles.items():
        where = f"article {key}"
        require(key in places, f"{where}: unknown place")
        card = mapping(value, where)
        for field in ("overview", "identification", "review"):
            require(nonempty(card.get(field)), f"{where}: missing {field}")
        for j, raw in enumerate(sequence(card.get("sections"), f"{where} sections", non_empty=True)):
            label = f"{where} section {j + 1}"
            section = mapping(raw, label)
            require(nonempty(section.get("title")), f"{label}: missing title")
            for k, row in enumerate(sequence(section.get("items"), f"{label} items", non_empty=True)):
                item_label = f"{label} item {k + 1}"
                if require(isinstance(row, list) and len(row) == 2 and nonempty(row[0]),
                           f"{item_label}: expected [description, ref]"):
                    check_ref(row[1], item_label, "article_refs")
        for j, source in enumerate(sequence(card.get("sources"), f"{where} sources", non_empty=True)):
            check_source(source, f"{where} source {j + 1}")
        for j, source in enumerate(sequence(card.get("archaeology", []), f"{where} archaeology")):
            check_source(source, f"{where} archaeology {j + 1}", archaeology=True)
            counts["archaeology"] += 1

    nearby = mapping(payload.get("nearby"), "nearby index")
    require(set(nearby) == set(places), "Nearby index does not cover exactly the indexed place IDs")
    for key, value in nearby.items():
        where = f"nearby {key}"
        if not require(key in places, f"{where}: unknown source place"):
            continue
        links = sequence(value, where)
        require(len(links) == 5, f"{where}: expected 5 neighbors, found {len(links)}")
        seen = set()
        for i, raw in enumerate(links):
            label = f"{where} link {i + 1}"
            item = mapping(raw, label)
            target = item.get("id")
            if not require(isinstance(target, str) and target in places, f"{label}: unknown target"):
                continue
            require(target != key and target not in seen, f"{label}: self-link or duplicate {target}")
            seen.add(target)
            place = places[target]
            require(item.get("name") == (place.get("display") or place.get("name")),
                    f"{label}: display name does not match {target}")
            km = item.get("km")
            valid_km = require(in_range(km, math.pi * 6371) and km >= 0,
                               f"{label}: invalid distance {km!r}")
            if valid_km and {key, target} <= geographic:
                expected = distance(places[key], place)
                if require(abs(expected - km) <= 0.050001,
                           f"{label}: {km} km does not match Haversine {expected:.1f} km"):
                    counts["nearby"] += 1

    for message in errors:
        print("ERROR:", message, file=sys.stderr)
    print(f"{len(places)} indexed places · {len(articles)} articles · {len(evidence)} evidence cards")
    print(f'{counts["nearby"]} distance checks · {counts["sources"]} syntactically valid HTTPS '
          f'citations · {counts["archaeology"]} archaeology entries')
    print(f'{counts["article_refs"]} article, {counts["evidence_refs"]} evidence, and '
          f'{counts["place_refs"]} place links checked against the shipped KJV verses')
    print("Source reachability, historical claims, nearest-neighbor ranking, and browser behavior are not checked.")
    print(f"{len(errors)} errors.")
    return int(bool(errors))


if __name__ == "__main__":
    sys.exit(main())
