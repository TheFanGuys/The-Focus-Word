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

## Jerusalem field guide and Journey portraits

- PR #142 was merged and the online Atlas home, city cards, nearby navigation and place index were verified on the production domain.
- Next candidate: a Jerusalem field guide linked from the Atlas home and Jerusalem city card, with six periods, six landmarks, daily life, and passage- and source-level links.
- The 16 Journey routes retain their original stop records and map behavior. The traveler is a small portrait of the named figure where appropriate; collective stops use contextual symbols, and sea legs retain a boat badge. The portraits and field guide are available in the offline download.
- This work does not assert a verified physical likeness or add new map locations. Physical iPhone Safari/airplane-mode testing remains distinct from browser and offline-cache simulations.

## Expanding the field-guide pattern
- Added four-stop field guides for Babylon and Capernaum, using the existing city illustrations. All three guides are reachable from the Atlas home and their respective place cards and are in the local cache manifest.
- The two guides add landmark-level KJV links and specific historical sources, including the Met lion panel and Capernaum excavation reports. Labeled reconstructions remain separate from material evidence.

## Full mapped-place coverage

- All 273 mapped places now have authored profiles: 234 newly written plus 39 retained. This does not expand the 1,335-entry index into 1,335 researched profiles or add new map pins.
- Every profile uses the same four sections: Biblical context, Location & identification, Nearby places, and Sources. Archaeology appears where sourced; the 25 previous evidence entries are retained and five sourced entries were added. The three Field Guides remain linked from their city cards.
- Six parallel workstreams prepared the five content batches and the common card UI. Independent editorial QA spot-checked same-name IDs and narrative claims. An integrity gate enforces exact mapped-ID coverage and verifies 872 article links against the shipped KJV. All 273 place-specific OpenBible pages returned HTTP 200. The worker manifest includes the updated card assets and profile dataset.
- Tested Place Atlas search and disclosure menus at 390px in Chrome and verified the nearby-city links in the Journey card. Physical device and offline-mode testing are separate. Production publication is not implied by this source change.
