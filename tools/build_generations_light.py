"""Light-mode layer for generations.html's pop-up sheets (person cards, verses, lists, settings).

The animated timeline stays dark like a film; the family-line front page has its own light/dark
colours. This writes <style id="light-theme-page"> with light twins of the sheet rules.
Re-run after changing generations.html styles:  python3 tools/build_generations_light.py
"""
import colorsys, re, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import build_dark_css as b

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / 'generations.html'
TAG = re.compile(r'<style id="light-theme-page">.*?</style>', re.S)
SKIP = re.compile(r'^(#top|#hud|#cap|#bar|#zoom|#intro|#journey|#jCol|\.jp|\.bg|#shade|#cv|#line|\.ln-|html|body|:root|\*|#capI|#year|#era|#am|#scrub|#play|#spd|\.theme-toggle)')
PREFIX = 'html[data-theme=light]'
VARS = (f'{PREFIX} .sheet{{--bg:#f6f3ec;--ink:#231d2e;--dim:#625b70;--line:#dcd3c2;--gold:#85600f;--panel:#fbf9f4;'
        f'color:var(--ink);box-shadow:0 -8px 30px #0003}}'
        f'{PREFIX} #scrim{{background:#0006}}')


def remap(color, role):
    p = b.parse(color)
    if not p:
        return color
    r, g, bl, a = p
    h, l, s = colorsys.rgb_to_hls(r, g, bl)
    if role == 'bg':
        if l >= 0.55:
            return '#8a6414' if s > 0.5 and l < 0.8 else color   # bright gold fills -> deep gold
        nl = 0.97 - l * 0.35
        ns = min(s, 0.3)
    elif role == 'text':
        if l <= 0.45:
            return color
        nl = 0.16 + (1 - l) * 0.4
        ns = min(s, 0.6)
    else:
        nl = 0.80 if l < 0.5 else 0.45
        ns = s * 0.6
    r, g, bl = colorsys.hls_to_rgb(h, nl, ns)
    return b.fmt(r, g, bl, a)


def convert(css):
    out = []
    for prelude, body in b.blocks(css):
        if prelude.startswith('@media'):
            inner = convert(body)
            if inner:
                out.append(f'{prelude}{{{inner}}}')
            continue
        if prelude.startswith('@'):
            continue
        sels = [s.strip() for s in b.split_top(prelude, ',') if s.strip() and not SKIP.match(s.strip())]
        if not sels:
            continue
        d = b.dark_decls(body)
        if d:
            out.append(','.join(f'{PREFIX} .sheet {s}' if not s.startswith('.sheet') else f'{PREFIX} {s}' for s in sels) + f'{{{d}}}')
    return ''.join(out)


def main():
    b.remap = remap
    html = TAG.sub('', PAGE.read_text(encoding='utf-8'))
    css = re.sub(r'/\*.*?\*/', '', ''.join(re.findall(r'<style(?: [^>]*)?>(.*?)</style>', html, re.S)), flags=re.S)
    light = VARS + convert(css)
    i = html.index('</style>') + len('</style>')
    html = html[:i] + f'<style id="light-theme-page">{light}</style>' + html[i:]
    PAGE.write_text(html, encoding='utf-8')
    print('light rules:', light.count('{'))


if __name__ == '__main__':
    main()
