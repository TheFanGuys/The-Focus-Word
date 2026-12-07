#!/usr/bin/env python3
"""Report the checkout's Atlas, Journeys and specialist overlay inventory (no network)."""
import argparse
from collections import Counter
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]

def run(root):
    def data(name):
        return json.loads((root / "data" / name).read_text(encoding="utf-8"))
    html = (root / "journeys.html").read_text(encoding="utf-8")
    def embedded(name):
        match = re.search(r'<script\b[^>]*\bid=["\']'+re.escape(name)+r'["\'][^>]*>(.*?)</script>',html,re.S)
        if not match:
            raise ValueError(f"Missing embedded Journeys data: {name}")
        return json.loads(match[1])
    def index(rows):
        counts = Counter(p["id"] for p in rows)
        return {p["id"]: p for p in rows}, sorted(k for k,v in counts.items() if v > 1)
    atlas, atlas_dupes = index(data("atlas-places.json")["places"])
    places, journey_dupes = index(embedded("dPlaces"))
    journeys = embedded("dJourneys")
    routes = {k:v for k,v in journeys.items() if not k.startswith("__")}
    route_refs, all_stop_refs, alias_refs, missing_aliases = set(), set(), set(), []
    detailed = {}
    for name, route in routes.items():
        aliases = route["P"]
        alias_refs.update(aliases.values())
        stop_refs, via_refs, missing = set(), set(), 0
        for stop in route["stops"]:
            key = stop.get("p") or stop.get("lp")
            if key and key in aliases:
                stop_refs.add(aliases[key])
            elif key:
                missing_aliases.append(f"{name}:{key}")
            else:
                missing += 1
            for via in stop.get("via", []):
                if isinstance(via, str):
                    if via in aliases:
                        via_refs.add(aliases[via])
                    else:
                        missing_aliases.append(f"{name}:{via}")
        route_refs.update(stop_refs | via_refs)
        all_stop_refs.update(stop_refs)
        detailed[name] = {"route_stops": len(route["stops"]), "periods": len(route["periods"]),
                          "distinct_stop_ids": len(stop_refs), "distinct_named_waypoint_ids": len(via_refs),
                          "stops_without_place_id": missing,
                          "atlas_missing_stop_ids": sorted(stop_refs-atlas.keys())}
    extras = embedded("dExtras")
    article = data("atlas-articles.json")
    cards = article["cards"]
    media = data("atlas-media.json")["cities"]
    imagery = data("atlas-imagery.json")
    tours = data("tours.json")
    empires = data("eras.json")
    jerusalem = data("jerusalem.json")
    return {
        "atlas": {"places": len(atlas), "types": dict(Counter(p.get("type", p.get("kind", "unspecified")) for p in atlas.values())),
                  "duplicate_ids": atlas_dupes, "articles": len(cards),
                  "with_archaeology": sum(bool(x.get("archaeology")) for x in cards.values()),
                  "evidence_cards": len(data("atlas-evidence.json")["cards"]),
                  "nearby_links": sum(len(v) for v in article["nearby"].values()),
                  "media_cities": len(media),
                  "media_periods_by_status": dict(Counter(p["review"] for city in media.values() for p in city["periods"])),
                  "base_imagery_layers": len(imagery["base"]), "imagery_candidates": len(imagery["candidates"]),
                  "atlas_ids_missing_from_journeys": sorted(atlas.keys()-places.keys()),
                  "journeys_atlas_shared_ids": len(atlas.keys() & places.keys()),
                  "shared_ids_coordinate_delta_over_point001_degree": [i for i in sorted(atlas.keys() & places.keys())
                    if max(abs(atlas[i][axis] - places[i][axis]) for axis in ("lat", "lon")) > .001]},
        "journeys": {"gazetteer_places": len(places), "duplicate_ids": journey_dupes,
                     "gazetteer_ids_not_in_atlas": len(places.keys()-atlas.keys()),
                     "places_without_mappable_coordinate": sum(not isinstance(p.get("lat"),(int,float)) or not isinstance(p.get("lon"),(int,float)) or not -90<=p["lat"]<=90 or not -180<=p["lon"]<=180 for p in places.values()),
                     "gazetteer_types": dict(Counter(p.get("t", "unspecified") for p in places.values())),
                     "routes": len(routes), "visible_routes": len(journeys["__order"]),
                     "route_stops": sum(x["route_stops"] for x in detailed.values()),
                     "route_periods": sum(x["periods"] for x in detailed.values()),
                     "distinct_route_alias_ids": len(alias_refs), "distinct_referenced_place_ids": len(route_refs),
                     "distinct_stop_ids": len(all_stop_refs), "distinct_stop_ids_missing_in_atlas": len(all_stop_refs-atlas.keys()),
                     "referenced_ids_not_in_gazetteer": sorted(route_refs-places.keys()),
                     "missing_aliases": sorted(set(missing_aliases)),
                     "atlas_missing_route_places": {i:places[i]["n"] for i in sorted(route_refs-atlas.keys()) if i in places},
                     "finds": len(extras["finds"]), "primary_reference_records": len(extras["pr"]),
                     "road_shapes":len(extras["layers"]["roads"]), "ruler_shapes":len(extras["layers"]["rulers"]),
                     "routes_detail": detailed},
        "specialist": {"empire_eras": len(empires["eras"]),
                       "empire_label_count":len(empires["cities"]),
                       "empire_labels_missing_atlas": [c[0] for c in empires["cities"] if c[1] not in atlas],
                       "empire_boundary_features": len(data("empires.geojson")["features"]),
                       "jerusalem_eras": len(jerusalem["eras"]),
                       "jerusalem_labels_without_valid_atlas_id": [c[0] for c in jerusalem["cities"] if c[1] not in atlas],
                       "jerusalem_map_features": len(data("jerusalem.geojson")["features"]),
                       "tours": {k:{"stops":len(v["stops"]),
                                    "without_valid_atlas_id":[x["name"] for x in v["stops"] if x.get("place") not in atlas]}
                                 for k,v in tours.items()}}
    }

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--root", type=Path, default=ROOT)
    args = p.parse_args()
    print(json.dumps(run(args.root),ensure_ascii=False,indent=2))
