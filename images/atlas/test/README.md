# Stand-in test art for Atlas Cinema

These files exist only to test the 2.5D motion before the real city reconstructions are made.
They appear only in preview mode (`atlas.html?preview=1`) and in `tools/cinema-test.html`, always
labelled "Stand-in test art · not a reconstruction". They are not cached for offline use.

| File | Made from | Shown as |
| --- | --- | --- |
| `jerusalem-standin.webp` | `images/wall/environments/history.webp` (owner's Bible Wall art) | Jerusalem stand-in |
| `babylon-standin.webp` | `images/wall/environments/minor_prophets.webp` | Babylon stand-in |
| `capernaum-standin.webp` | `images/wall/environments/gospels.webp` | Capernaum stand-in |

Each `*-depth.webp` was made with Depth Anything V2 Small (Apache-2.0), the same model as
`tools/depth-maker.html`, normalised to the 1st–99.5th percentile. Replace nothing here; real city media goes in
`images/atlas/cities/` named as `data/atlas-media.json` requires.
