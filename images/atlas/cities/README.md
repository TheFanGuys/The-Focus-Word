# City reconstruction media

One still and one depth map per city period, named exactly as `data/atlas-media.json` lists them:
`<city>-<period>.webp` and `<city>-<period>-depth.webp` (each under 600 KB; stills at least 1200 px wide).
Stills are AI-assisted reconstructions made from the research briefs in `docs/atlas-briefs/`; depth maps come from
`tools/depth-maker.html` (Depth Anything V2 Small, Apache-2.0). A period appears on the live atlas only when its
`review` is `approved`, and every approved file must be listed in `CITY_MEDIA` in `sw.js`.
Run `python3 checks/atlas-media-check.py` before committing.
