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
