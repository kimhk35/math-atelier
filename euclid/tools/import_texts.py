#!/usr/bin/env python3
"""Build the bilingual reading text from two fixed Perseus TEI files.

With Internet access, run python3 tools/import_texts.py from any directory.
Optionally supply --source-dir containing eng2.xml and grc2.xml to work offline.
No third-party packages are needed. Editorial notes and running page headers are
not part of the reading text. Original Greek and English paragraph boundaries
are kept independently.
"""

import argparse
import hashlib
import json
from pathlib import Path
import re
import urllib.request
from xml.etree.ElementTree import TreeBuilder
from xml.parsers import expat


COMMIT = "cc8a039fd0cecbf2d03738b8bf013f0335595303"
REPOSITORY = "PerseusDL/canonical-greekLit"
PREFIX = "data/tlg1799/tlg001/tlg1799.tlg001.perseus-"
BLOBS = {
    "eng2": "c8aec89f0611af28435af11d9027ee1fc059e146",
    "grc2": "1caaf3c0fbba3eb5852e977bf2863ce05ea6df8b"
}
COUNTS = (48, 14, 37, 16, 25, 33, 39, 27, 36, 115, 39, 18, 18)
# The Greek text is all present but four div boundaries are absent in this TEI.
# For each preceding record: first paragraph index of the following proposition.
GREEK_SPLITS = {(1, 29): 4, (2, 6): 5, (10, 5): 5, (12, 6): 3}
# In four records angle brackets indicating supplements were digitized as the
# strings lt and gt. The Clay Mathematical Institute's parallel texts verify them.
ENGLISH_BRACKETS = {
    (5, 22): [("ltthat is, as A is to C, so is D to Fgt", "⟨that is, as A is to C, so is D to F⟩")],
    (9, 10): [("ltand those which leave out onegt", "⟨and those which leave out one⟩")],
    (11, 4): [("lton EFgt", "⟨on EF⟩")],
    (11, 33): [("ltand similargt", "⟨and similar⟩"), ("ltcontinuouslygt", "⟨continuously⟩")],
    # The Greek twice supplies Α#Χ (Heath letters A′W) where English TEI is blank.
    (13, 16): [("square on .", "square on ⟨A′W⟩."), ("VW double of ;", "VW double of ⟨A′W⟩;")]
}
DROP = {"note", "label", "figure", "pb", "milestone"}


def source_bytes(lang, source_dir):
    if source_dir:
        content = (source_dir / (lang + ".xml")).read_bytes()
    else:
        url = f"https://raw.githubusercontent.com/{REPOSITORY}/{COMMIT}/{PREFIX}{lang}.xml"
        with urllib.request.urlopen(url, timeout=90) as response:
            content = response.read()
    header = f"blob {len(content)}\0".encode("ascii")
    actual = hashlib.sha1(header + content).hexdigest()
    if actual != BLOBS[lang]:
        raise ValueError(f"Unexpected source revision for {lang}: {actual}")
    return content


def parse_with_lines(data):
    builder = TreeBuilder()
    parser = expat.ParserCreate()
    lines = {}

    def start(name, attrs):
        node = builder.start(name, attrs)
        lines[node] = [parser.CurrentLineNumber, None]

    def end(name):
        node = builder.end(name)
        lines[node][1] = parser.CurrentLineNumber

    parser.StartElementHandler = start
    parser.EndElementHandler = end
    parser.CharacterDataHandler = builder.data
    parser.Parse(data, True)
    return builder.close(), lines


def passage(node):
    if node.tag in DROP:
        return ""
    if node.tag == "lb":
        # The TEI marks printed line counters in both editions.
        # The surrounding text itself preserves the spaces of words.
        return ""
    value = node.text or ""
    for child in node:
        value += passage(child) + (child.tail or "")
    if node.tag == "del":
        return "⟦" + value.strip() + "⟧"
    if node.tag == "add":
        return "⟨" + value.strip() + "⟩"
    return value


def cited(node):
    if node.tag in DROP:
        return
    if node.tag == "ref":
        match = re.fullmatch(r"elem\.(\d+)\.(\d+)", node.get("target", ""))
        if match:
            book, number = map(int, match.groups())
            if 1 <= book <= len(COUNTS) and 1 <= number <= COUNTS[book - 1]:
                yield f"{book}.{number}"
    for child in node:
        yield from cited(child)


def read_language(data, english):
    root, lines = parse_with_lines(data)
    by_id = {}
    for book_node in root.findall('.//div[@subtype="book"]'):
        book = int(book_node.get("n"))
        for section in book_node.findall("div"):
            if not section.get("n", "").startswith("prop"):
                continue
            for prop in section.findall("div"):
                number = int(prop.get("n"))
                ps = prop.findall("p")
                if english and (book, number) == (10, 42):
                    # The English enunciation here is the second head.
                    ps.insert(0, prop.findall("head")[1])
                if not english and book == 13 and number == 4:
                    # The first two p elements of XIII.5 finish the proof of XIII.4.
                    ps += section.find('div[@n="5"]').findall("p")[:2]
                if not english and book == 13 and number == 5:
                    ps = ps[2:]
                split = None if english else GREEK_SPLITS.get((book, number))
                parts = [(number, ps[:split])]
                if split is not None:
                    parts.append((number + 1, ps[split:]))
                for key, nodes in parts:
                    values, references = [], []
                    for node in nodes:
                        chunk = " ".join(passage(node).split())
                        if english:
                            for bad, fixed in ENGLISH_BRACKETS.get((book, key), []):
                                chunk = chunk.replace(bad, fixed)
                        if chunk:
                            values.append(chunk)
                            references.append(list(dict.fromkeys(cited(node))))
                    assert len(values) >= 2, (book, key, values)
                    assert (book, key) not in by_id
                    by_id[(book, key)] = {
                        "passages": values,
                        "references": references,
                        "lines": [lines[nodes[0]][0], lines[nodes[-1]][1]]
                    }
    return by_id


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", type=Path)
    parser.add_argument("--out", type=Path,
                        default=Path(__file__).resolve().parents[1] / "dist" / "texts")
    parser.add_argument("--export-json", type=Path)
    opts = parser.parse_args()
    eng = read_language(source_bytes("eng2", opts.source_dir), True)
    grc = read_language(source_bytes("grc2", opts.source_dir), False)
    expected = {(i, j) for i, count in enumerate(COUNTS, 1) for j in range(1, count + 1)}
    assert set(eng) == set(grc) == expected, "Incomplete proposition coverage"
    opts.out.mkdir(parents=True, exist_ok=True)
    if opts.export_json:
        opts.export_json.mkdir(parents=True, exist_ok=True)
    for book, count in enumerate(COUNTS, 1):
        data = []
        for number in range(1, count + 1):
            e = eng[book, number]
            g = grc[book, number]
            data.append({
                "id": f"{book}.{number}",
                "en": e["passages"], "gr": g["passages"],
                "refs": e["references"],
                "enLines": e["lines"], "grLines": g["lines"]
            })
        encoded = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
        javascript = ("/* Perseus Digital Library. See texts/SOURCES.txt. CC BY-SA 4.0. */\n"
                      "globalThis.EUCLID_TEXTS = globalThis.EUCLID_TEXTS || {};\n"
                      f"globalThis.EUCLID_TEXTS[{book}] = {encoded};\n")
        (opts.out / f"book-{book:02d}.js").write_text(javascript, encoding="utf-8")
        if opts.export_json:
            (opts.export_json / f"{book:02d}.json").write_text(encoded, encoding="utf-8")
    print(f"{len(expected)} propositions. "
          f"{sum(len(x['passages']) for x in eng.values())} English passages. "
          f"{sum(len(x['passages']) for x in grc.values())} Greek passages.")


if __name__ == "__main__":
    main()
