#!/usr/bin/env python3
"""Independently compare the shipped graph with every marked ref in pinned Perseus English.

python3 tools/audit_connections.py --source-dir /path/containing/eng2.xml
Without that option the verified source is downloaded by the bilingual text importer.
"""
import argparse
from collections import Counter
import json
from pathlib import Path
import re

from import_texts import DROP, parse_with_lines, passage, source_bytes


ROOT = Path(__file__).resolve().parents[1]
PROPOSITION_TARGET = re.compile(r'elem\.(\d+)\.(\d+)(?:\.(?:p|l)\.\d+)?')


def annotated_refs(node):
    if node.tag in DROP:
        return
    if node.tag == 'ref':
        yield node
    for child in node:
        yield from annotated_refs(child)


def witness_counts(data):
    root, _ = parse_with_lines(data)
    marks = Counter()
    total = 0
    for book in root.findall('.//div[@subtype="book"]'):
        for section in book.findall('div'):
            if not section.get('n', '').startswith('prop'):
                continue
            for prop in section.findall('div'):
                source = book.get('n') + '.' + prop.get('n')
                paragraphs = prop.findall('p')
                if source == '10.42':
                    paragraphs.insert(0, prop.findall('head')[1])
                included = (p for p in paragraphs if passage(p).strip())
                for step, p in enumerate(included):
                    for ref in annotated_refs(p):
                        total += 1
                        for token in ref.get('target', '').split():
                            match = PROPOSITION_TARGET.fullmatch(token)
                            if match:
                                target = '.'.join(match.groups())
                                marks[source, target, step] += 1
    return total, set(marks)


def read_assignment(js, name):
    line = re.search(r'^globalThis\.' + name + r' = (.*);$', js, re.M)
    if not line:
        raise ValueError('Missing generated binding ' + name)
    return json.loads(line.group(1))


def main():
    args = argparse.ArgumentParser()
    args.add_argument('--source-dir', type=Path)
    options = args.parse_args()
    witness = source_bytes('eng2', options.source_dir)
    total, marked = witness_counts(witness)
    js = (ROOT / 'dist' / 'connections.js').read_text(encoding='utf-8')
    earlier = read_assignment(js, 'EUCLID_CONNECTIONS')
    info = read_assignment(js, 'EUCLID_CONNECTION_INFO')
    extracted = {(a, b, step) for a, links in earlier.items()
                 for b, steps in links.items() for step in steps}
    for edge in info['forward']:
        extracted.update((edge['from'], edge['to'], s) for s in edge['steps'])
    for edge in info['excludedSelf']:
        extracted.add((edge['from'], edge['to'], edge['step']))
    # A single wrong href at IX.2 conflicts with the printed citation. Two
    # untagged verbal references uniquely identify a proposition in the edition.
    assert marked - extracted == {('9.2', '8.18', 6)}
    assert extracted - marked == {('9.2', '8.8', 6), ('8.21', '8.20', 5), ('12.2', '10.1', 7)}
    assert total == 2392
    print(f'Checked {total} TEI ref elements and {len(marked)} distinct proposition/stage targets.')
    print('Only the documented IX.2 correction and two verbal references differ.')


if __name__ == '__main__':
    main()
