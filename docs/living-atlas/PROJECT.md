# Living Bible Atlas expansion

Development branch: living-atlas-expansion. Preserve production main until reviewed.

## Workstreams
- Geography: reconcile place IDs, aliases, alternate identifications and journey data; never merge same-name sites without evidence.
- History: period-specific timelines, rulers, daily life and geography.
- Scripture: passage-level links, people, events and Christ connections where warranted.
- Archaeology: primary or institutional sources; distinguish evidence from interpretation.
- Cartography: era filters, regional exploration and accessible map controls.
- UX: progressive disclosure, mobile-first place cards and nearby-place navigation.
- Visuals: unique licensed or clearly labeled reconstructed imagery; retain approved media.
- QA: source verification, schema checks, mobile tests, offline cache and regression tests.

## First milestone
Inventory completed in audit.json. Pilot Jerusalem, Jericho, Hebron, Bethel, Beersheba, Babylon, Nineveh, Ur, Megiddo, Lachish, Bethlehem, Nazareth, Capernaum, Bethany, Cana, Caesarea, Antioch, Ephesus, Corinth and Rome; resolve ambiguous IDs before writing. Use existing atlas.js, atlas-city.js and atlas-evidence.json architecture. Keep Scripture and historical claims distinct. No fabricated population figures, coordinates or citations. 

## Acceptance gates
Each published article has stable ID, original substantive prose, Scripture references, sourced historical claims, identification caveats, and reviewed status. Missing information is omitted rather than invented. Test reader links, mobile layout, keyboard navigation, reduced motion, service-worker versioning and offline operation. Preserve existing map layers and cinematic controls. No production merge until gates pass.

## Status
Repository inventory and workstream definition complete. Research, implementation, imagery and QA pending. Roles are workstreams, not independently running agents.

## Integrated release candidate · 7 December 2026

- Map: 273 curated map records, 39 expanded profiles (20 reviewed pilot cities with 25 archaeological evidence entries, plus 19 distinct Scripture/geography articles), 22 pre-existing evidence cards, and 1,365 distance-checked nearby links. Coincident aliases remain separate and nearby lists are not represented as absolute nearest-neighbor rankings.
- Index: 1,335 distinct place records, of which 1,062 are index-only. 8,707 KJV links were checked against the shipped text. This does not mean 1,335 researched articles or plotted map points.
- The Atlas hub now features the three already-approved city illustrations, offers a searchable index, and accurately describes 16 Journeys and 338 route stops. Main base (bfce3f54); handoff head (3b4cd01). The existing map engines, Journeys, city media and era tools are retained.
- Branch acceptance: data, media, source metadata, local KJV references, syntax, and cloud Chromium verified. See EXPANSION-AUDIT.md and CONTENT-REVIEW.md for coverage and uncertainty. Device Safari/airplane mode, external tile availability and live production are not yet verified.
- This is a release candidate, not closure of the long-range 300-article/150-artifact targets or all tour/cinema objectives. Prioritize the 59 actual journey-stop IDs not yet in the map, then build topic-specific articles with evidence. Do not mark a citation as reviewed just because its URL is syntactically valid. Preserve content for existing users while growing coverage.
