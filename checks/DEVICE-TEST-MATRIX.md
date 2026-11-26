# Workstream 6 field verification sheet

Status: **unrun on physical devices**. Complete this sheet against the PR preview or integrated Pages build. Record observed behavior; do not turn a planned check into a pass.

Build SHA: ______  Cache version: ______  Date: ______
Device/model: ______  iOS and Safari version: ______  Tester: ______
Desktop OS/browser: ______  Network and storage conditions: ______

| Check | Steps | Observed result, duration/bytes, defect link |
|---|---|---|
| Fresh offline download | Clear site data, load over Wi-Fi, start offline download; record file count and MB | Pending |
| Airplane mode | Enable airplane mode, reopen reader, chapter in another book, reference card, Wall chapter and art, atlas local cards | Pending |
| Interrupted download | Start download, disable network midway, restore network and retry; verify completed count | Pending |
| Update | Install old build, preserve note and bookmark, load new SHA, check cache version and offline behavior | Pending |
| Quota pressure | Fill storage or use limited storage; trigger download and import; verify explicit failure and old data | Pending |
| Backup round trip | Create reader note, bookmark, both reading positions, Wall highlight and collection, reference review; export, change them, import and inspect each | Pending |
| Malformed backup | Import invalid JSON, wrong format, bad book/verse, oversized file, invalid review and Wall data; verify no changes | Pending |
| Recovery | After a valid import, download pre-import recovery, import that file, inspect previous data | Pending |
| VoiceOver | Navigate heading, passage picker, notes, import/export, status and dialog; record spoken names and focus | Pending |
| Keyboard | Tab through controls, activate picker, import/export and dialogs; verify focus stays visible | Pending |
| Reader and Wall touch | Swipe pages, select Wall text/highlight, zoom, return to passage without scroll conflict | Pending |
| Atlas | Switch modes, pan/tilt, load modern imagery, turn off network and inspect local fallback | Pending |

Automated checks: `node --test checks/backup.test.cjs`; `node --check backup.js`; `node --check app.js`. Integration should check `sw.js` cache inclusion and bump version, then record Pages deployment SHA and actual offline results here or in its release ledger. Browser emulation does not substitute for iPhone Safari or VoiceOver.
