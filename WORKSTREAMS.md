# Scripture Atlas — separate-chat workstreams

Use this with AGENTS.md, PROJECT-PLAN.md, and RESOURCE-REGISTER.md. Goal: several chats may work independently while one integration chat maintains a coherent live site. The user has authorized iterative updates to Scripture Atlas GitHub Pages. Preserve FocusWord.

## Coordination rules

1. At the start, read current repository AGENTS.md, PROJECT-PLAN.md, RESOURCE-REGISTER.md, and relevant code. Fetch current main SHA; never assume a prior conversation's snapshot is current. Read this file.
2. Each workstream creates a dedicated branch (suggested `audit/<stream>`) from current main, commits only its scoped files, and opens a draft PR with a checklist and evidence. A chat can use a separate worktree when shell access is available. Never push a workstream directly to main while another stream is active.
3. Shared files (`AGENTS.md`, `PROJECT-PLAN.md`, `RESOURCE-REGISTER.md`, `sources.html`, `sw.js`, shared navigation/CSS, and data manifests) belong to the integration chat for final edits. If a workstream needs one, change it on its branch and call out the overlap in its handoff. The integration chat resolves it against current main.
4. Do not mark another workstream complete. Do not claim scholarly review, permission, device tests, or offline behavior without evidence. Use exact counts and cite the build SHA.
5. Each workstream checks local syntax/build and relevant functionality. If a phone or VoiceOver cannot be operated, record it as an open field test. Integration tests interactions, bumps the service worker version for deployed asset/code changes, verifies deployment, and records regression evidence.
6. Integrate in dependency order: publication foundation → reference engine → content and atlas → navigation/search → field verification. Independent work may proceed concurrently. Rebase or recreate a branch from current main before integration; resolve conflicts deliberately. Do not overwrite another chat's changes with stale files.

## Workstream assignments

| Chat | Primary ownership | Coordination boundary | Acceptance |
|---|---|---|---|
| 1 — Foundation | Editorial confession, Jesus article, source disclosures and rights/provenance inventory | Dictionary replacement lives in chat 2; integration owns shared public sources/standards final merge | Full confession in site's own voice with John 1:1–3 and 1 Cor. 15:3–4; provider claims accurate; exact source status documented |
| 2 — Dictionary and reference engine | NEUU input assessment or independently documented replacement; dictionary shards/lookup, identity aliases and disambiguation, reader/Wall popups | Coordinate article schema with chat 3; do not represent imported excerpts as reviewed articles | Offline entry count and provenance measured; correct identity by verse; no silent 5,000-character truncation; no all-26-shard lookup |
| 3 — Book introductions and articles | All 66 introductions, original sourced people/places/words articles, evidence and review state, coverage ledger | Chat 4 owns atlas UI; coordinate place schema and IDs; no fictional reviewer sign-off | All introductions receive book-specific review; coverage counts separate index, short answer, full article and reviewed |
| 4 — Atlas and geography | Site-specific evidence cards, proposed IDs/alternatives, terrain/imagery labels, offline geographic fallback, map engine packaging | Shared sources page and service worker go through integration | Exact verses, sourced identifications, uncertainty; modern imagery and 1.3× exaggeration labeled; graceful offline behavior |
| 5 — Reader, search, UX | All 66 introduction links, truthful search wording/full-text index and pagination, shared passage picker/navigation, mobile type, Wall zoom | Shared nav/CSS coordinated with integration; avoid changing article content | Every book route works; search remains responsive with all results reachable; consistent back-to-passage behavior and accessible zoom |
| 6 — Reliability and field test | Backup import validation/recovery, offline/update test matrix, keyboard/VoiceOver/iPhone test steps, automated integrity checks | May file defects against other streams; integration owns cross-stream fixes | Recorded actual device/build results where available; malformed imports recover; no unverified test represented as pass |
| 7 — Integration and release | Triage branches/PRs; merge and resolve overlaps; deploy and verify live site; maintain scorecard and handoffs | Does not silently waive unresolved findings | Main and Pages SHA, cache version, regression matrix, actual content counts and open issues recorded after each release |

## Handoff required from each chat

- Branch, base SHA, final commit SHA and draft PR link (or reason not created).
- Files changed, behavior changed, source/rights changes and exact content counts.
- Tests actually run with results; tests requiring real iPhone or independent review marked open.
- Dependencies, conflicts, unfinished items, and any public claim that still needs correction.
- No “A” or “complete” claim until integration has evidence for all six scorecard domains in PROJECT-PLAN.md.

## Ready-to-paste starter

“I am working on Scripture Atlas workstream [NUMBER — NAME] in TheFanGuys/Scripture-Atlas. Read current AGENTS.md, WORKSTREAMS.md, PROJECT-PLAN.md and RESOURCE-REGISTER.md, then inspect the relevant files. Implement your assigned scope end to end on a dedicated audit/[name] branch and open a draft PR; do not edit main directly. Coordinate shared files and schema changes through the handoff. Run meaningful checks and report the branch, commit, PR, files, measured coverage, tests and remaining gaps. The owner has authorized iterative deployment through the integration chat. Do not replace FocusWord. Begin now.”

## Workstream 2 release handoff — November 25, 2026

The owner explicitly authorized publication after a private-repository transition. PR #3 replaces the NEUU/CCEL dictionary with CrossWire Smith module 1.3 (1884 edition, source labeled public domain): 4,639 full records under 4,561 headings, with exact ZIP SHA-256 and 53 generated-file hashes in the manifest. The linked-name structural audit found 24,435 positions, 3,483 identities and 94 ambiguous positions with zero structural errors. This reduces historic dictionary record count by 3,810 while removing the upstream 5,000-character limit. Integration merges PR #3, checks conflict with shared `sources.html`, `sw.js`, HTML and register, verifies main/Pages deployment and old cache purge on activation and offline re-download, then reports the live SHA. The repository is private; Pages remains public. Device and editorial checks must be reported separately from deployment.

Historical witness text intake follows exact-edition rights and transcription checks in RESOURCE-REGISTER.md. Full texts get their own collection rather than being pasted into verse popups; contextual cards can link to relevant sections offline.

## Reference navigation handoff

The integration chat owns the shared Reference Library navigation. Link research directories to `reference.html#research-sources`; preserve `resources.html` as a compatibility redirect for existing bookmarks. Keep `sources.html` for source provenance and editorial standards, and coordinate any changes to those pages before merging.

## Next integration item — atlas

Workstream 4 is next for product integration. Start from current `main`, coordinate place IDs and source schema with workstreams 2 and 3, and hand off a draft PR with measured place count, card depth, local bytes, uncertainty labels and offline fallback. Prioritize OpenBible geocoding enrichment and existing 270 atlas records, then consider Pleiades cross-checks, a CAWM ancient-world layer, and reviewed UBS route overlays. Integration resolves shared `sw.js`, map credits, sources and navigation; verify live Pages and actual iPhone map/offline behavior separately. New historical or language source imports follow this atlas release unless an independent workstream is already underway.

## Atlas workstream 4 publication handoff — November 25, 2026

Merged PR #9 (`audit/atlas-geography`, base `6069453da2179c7e41d2a40be7d57c93a3a16e0c`, atlas merge SHA `852670b4625f22ce81b5af727bdc40ba0c98dbb7`) includes 22 city evidence drafts, 270 plotted points and an offline schematic overview. It touches `atlas.js`, `atlas.html`, `data/atlas-evidence.json`, `reference-cards.js` and `sw.js`. The evidence JSON is 20,222 bytes. All 22 IDs and passage references matched existing atlas records; JS syntax and JSON parse passed. Zero cards independently reviewed. Integration must verify the final main/Pages SHA, cache version, offline download and iPhone behavior, and reconcile shared reference/card and service-worker changes. Modern tiles and map engine stream online. Next: expand the other 248 cards and evaluate pinned Pleiades/CAWM sources separately.

## Audio phase 2 handoff — November 25, 2026

The live section-level player and owner-approved voice are documented in PROJECT-PLAN.md and `audio/PHASE-2-HANDOFF.md`. Offline per-section saving and verified deletion are proposed in `audit/audio-phase-2-offline`; integration reconciles `index.html`, `sw.js` cache version and live Pages deployment. Do not mark phase 2 chapter-accurate: source inventory contains section ranges, not the 1,189 intra-section chapter offsets. Real iPhone offline and resume tests remain open.

## Comprehensive reference handoff — November 26, 2026

The next reference chat owns a systematic corpus pass, not another five-entry batch. Read the latest PROJECT-PLAN.md reference completion handoff, current main, and open PR #5 before editing. PRs #34–36 are merged; latest main merge SHA `81b679ad17cfc65e77b65d62b735f7443935269f`, cache v65. Measure the whole 3,483-identity index, 53-headword glossary, 4,639 Smith records, and KJV word inventory with a reproducible ledger; distinguish indexed names, candidate same-spelling historical sources, passage-verified direct answers, full cited articles, and independently reviewed content. Resolve identity collisions and source relationships before making automatic links. Maintain exact-edition rights/provenance and honest review labels. Work on a dedicated branch and draft PR, coordinate shared `sw.js`, `PROJECT-PLAN.md`, and reference UI with integration, then deploy authorized improvements and verify Pages SHA. Report remaining gaps numerically; do not claim universal coverage from generated index summaries.

## Current reference integration handoff — November 26, 2026

The earlier v65 handoff above is a historical snapshot. PRs #38–44 are merged through main `723258014a7ffe35cf088e59a7b159ae8da9feca`; Pages succeeded and the live site served cache v73, contextual v73 and 1,094 generated drafts. The ledger has 1,112/3,483 identities directly explained (including 18 full cited drafts), 2,371 indexed only, 84 glossary headwords still awaiting sense review, and zero independently reviewed identity articles. PR #5 remains open and separate, editing `reference/entries.json` and introductions. Next reference work should cover the full remaining queue through defensible passage and source relationships, not tiny arbitrary batches or same-spelling Smith assignments. Start a fresh audit branch at current main, regenerate the ledger, run integrity and card checks, open a draft PR, then integrate and verify Pages. The owner has authorized iterative live publication. Actual iPhone local-card correction, JSON backup round trip and offline upgrade still require a device result. See `REFERENCE-COVERAGE-HANDOFF.md` and the latest PROJECT-PLAN.md phase acceptance text.

## Next-chat reference pipeline handoff — November 26, 2026

The owner directed a faster whole-corpus source-first workflow. Start from current main and read AGENTS.md, PROJECT-PLAN.md, RESOURCE-REGISTER.md, REFERENCE-COVERAGE-HANDOFF.md and open PR #5. The measured queue at main 3d5781537c21d525a5cd2933e88cb261e898b338 is 2,142 indexed-only of 3,483 identities; 1,341 directly explained; zero independently reviewed. There are 787 exact-passage Smith candidates, 526 of them indexed-only; those are source leads, not answers. Fifteen passage-sense drafts cover two of 84 glossary headwords. Build a reproducible candidate/draft/review pipeline across the entire remaining queue, not dozens of regex cards per chat. Expose evidence-limited original answers, flag unresolved identities and uncertain geography, and keep candidate Smith text distinct. Regenerate and test the whole ledger after each corpus pass, open dedicated reviewable PRs, and report counts and actual device results separately. PR #5 owns `reference/entries.json` and introductions. PR #49 merged but v77 deployment was queued after a transient artifact lookup failure; live v76 at last check. Verify Pages before claiming release.
