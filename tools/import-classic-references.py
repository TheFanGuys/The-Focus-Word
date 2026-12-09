"""Rebuild Classic References from two pinned public-domain CrossWire zLD ZIPs.

Usage: python3 tools/import-classic-references.py /folder/containing/Easton.zip/and/ISBE.zip
Only Python standard-library modules are required.
"""
from collections import Counter, defaultdict
from functools import lru_cache
from html.parser import HTMLParser
from pathlib import Path
import gzip
import hashlib
import json
import re
import struct
import sys
import unicodedata
import zipfile
import zlib

SOURCES = {
    "Easton": ("2.0.1", "f6dd054554764e2e97d5d189a697eb26039054578a9ccf98ce668ab810341c6e",
               "M. G. Easton, Illustrated Bible Dictionary, third edition (Thomas Nelson, 1897)"),
    "ISBE": ("2.2", "4de747545d9c349ab724bc1708b01df5481e3b93e5e51077f859dd8a32023a32",
             "James Orr, ed., The International Standard Bible Encyclopaedia (Howard-Severance, 1915)"),
}
ROOT = Path(__file__).resolve().parents[1] / "data/classics"

def digest(data):
    return hashlib.sha256(data).hexdigest()

def norm(text):
    text = unicodedata.normalize("NFKD", text.casefold())
    return " ".join(re.findall(r"[a-z0-9]+", "".join(c for c in text if not unicodedata.combining(c))))

def extract(path, module, version, sha):
    archive = path.read_bytes()
    if digest(archive) != sha:
        raise ValueError(f"Unexpected checksum for {path}")
    name = module.lower()
    prefix = f"modules/lexdict/zld/{name}/{name}."
    with zipfile.ZipFile(path) as source:
        conf = source.read(f"mods.d/{name}.conf").decode("utf-8")
        assert all(x in conf.splitlines() for x in (f"Version={version}", "DistributionLicense=Public Domain",
                                                    "ModDrv=zLD", "Encoding=UTF-8", "SourceType=TEI"))
        index, dat, blocks, compressed = (source.read(prefix + x) for x in ("idx", "dat", "zdx", "zdt"))
    offsets = list(struct.iter_unpack("<II", blocks))
    @lru_cache(maxsize=2)
    def block(b):
        start, size = offsets[b]
        assert start + size <= len(compressed) and size > 0
        raw = zlib.decompress(compressed[start:start + size])
        count, = struct.unpack_from("<I", raw)
        return raw, count
    for off, size in struct.iter_unpack("<II", index):
        assert off + size <= len(dat)
        head, ptr = dat[off:off + size].split(b"\n", 1)
        title = head.decode("utf-8").strip()
        if ptr.startswith(b"@LINK "):
            yield title, "", ptr[6:].rstrip(b"\x00\r\n").decode("utf-8")
            continue
        b, entry = struct.unpack("<II", ptr)
        raw, count = block(b)
        assert entry < count
        start, size = struct.unpack_from("<II", raw, 4 + entry * 8)
        assert start >= 4 + 8 * count and start + size <= len(raw) and raw[start + size - 1] == 0
        yield title, raw[start:start + size - 1].decode("utf-8"), ""

class Article(HTMLParser):
    # Keep textual references exactly as printed; legacy SWORD verse tags can
    # misidentify abbreviated references, so they are NOT converted to links.
    BREAKS = {"p", "br", "lb", "div", "item", "list", "head", "l", "lg", "table", "row"}
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.heading = None
        self.titled = False
        self.parts = []
        self.refs = set()
        self.tags = Counter()
    def handle_starttag(self, tag, attrs):
        self.tags[tag] += 1
        a = dict(attrs)
        if tag == "title":
            self.titled = True
        if tag == "entryfree":
            self.heading = a.get("n", "")
        if tag in self.BREAKS:
            self.parts.append("\n")
        target = a.get("target", "")
        if tag == "ref" and ":" in target:
            source, key = target.split(":", 1)
            if source.casefold() in {"easton","isbe"} and key:
                self.refs.add((source.lower(), key))
    def handle_endtag(self, tag):
        if tag == "title":
            self.titled = False
        if tag in self.BREAKS:
            self.parts.append("\n")
    def handle_data(self, data):
        if not self.titled:
            self.parts.append(re.sub(r"\s+", " ", data))
    def body(self):
        return [x.strip() for x in "".join(self.parts).splitlines() if x.strip()]

def write(filename, obj):
    data = json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode()
    if filename.endswith(".gz"):
        data = gzip.compress(data, compresslevel=9, mtime=0)
    (ROOT / filename).write_bytes(data)
    return {"path": filename, "bytes": len(data), "sha256": digest(data)}

def main(folder):
    ROOT.mkdir(parents=True, exist_ok=True)
    all_articles, meta, keys, aliases = {}, {}, {}, defaultdict(set)
    for module, (version, sha, edition) in SOURCES.items():
        code = module.lower()
        sections, omitted = {}, []
        for ordinal, (key, markup, alias) in enumerate(extract(folder / f"{module}.zip", module, version, sha), 1):
            article = Article()
            article.feed(markup)
            article.close()
            paras = article.body()
            if not paras and not alias:
                omitted.append(key)
                continue
            title = article.heading or key
            if title.isupper():
                title = re.sub(r"(?<=[a-z])'S\b", "'s", title.title())
            entry_id = f"{code}-{ordinal}"
            keys[(code, key.upper())] = entry_id
            if ";" in key:
                for part in key.split(";"):
                    if part.strip():
                        aliases[(code, part.strip().upper())].add(entry_id)
            assert title.strip() and norm(title)
            sections[entry_id] = (title, paras, article.refs | ({(code, alias)} if alias else set()))
        all_articles[code] = sections
        meta[code] = {"edition": edition, "version": version, "rights": "Public domain transcription; CrossWire SWORD Project",
                      "source": f"https://crosswire.org/sword/modules/ModInfo.jsp?modName={module}",
                      "download": f"https://crosswire.org/ftpmirror/pub/sword/packages/rawzip/{module}.zip",
                      "download_sha256": sha, "entries": len(sections), "empty_source_headings": omitted}
    for key, hits in aliases.items():
        if len(hits) == 1:
            keys.setdefault(key, next(iter(hits)))
    indexes = {}
    for code, sections in all_articles.items():
        idx, shard, size, num, files = [], {}, 0, 1, []
        for entry_id, (title, paras, refs) in sections.items():
            links = sorted({keys[(source, key.upper())] for source, key in refs if (source, key.upper()) in keys} - {entry_id})
            assert paras or links, (entry_id, title)
            entry = [paras, links]
            length = len(json.dumps(entry, ensure_ascii=False).encode())
            if shard and size + length > 2_000_000:
                files.append(write(f"{code}-{num:02}.json.gz", shard))
                shard, size, num = {}, 0, num + 1
            shard[entry_id] = entry
            size += length
            idx.append([entry_id, title, f"{code}-{num:02}.json.gz"])
        if shard:
            files.append(write(f"{code}-{num:02}.json.gz", shard))
        indexes[code] = idx
        meta[code]["files"] = files
        print(f"{code}: {len(idx)} entries, {len(files)} packs")
    meta["index"] = write("headings.json.gz", indexes)
    write("manifest.json", meta)

if __name__ == "__main__":
    main(Path(sys.argv[1]))
