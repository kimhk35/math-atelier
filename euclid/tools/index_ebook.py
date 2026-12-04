"""Record the actual pages of propositions and activities in the downloadable PDF."""
import json
import re
import sys
from pathlib import Path

import fitz

DIST = Path(__file__).resolve().parents[1] / 'dist'
PDF = Path(sys.argv[1]) if len(sys.argv) > 1 else DIST / 'downloads' / 'Euclid_Elements_Trilingual.pdf'
ROMAN = 'I II III IV V VI VII VIII IX X XI XII XIII'.split()
pages = {}
activities = {}
with fitz.open(PDF) as pdf:
    for level, label, page in pdf.get_toc():
        if level != 2:
            continue
        match = re.match(r'^(탐구\s+)?([IVX]+)\.(\d+)\s', label)
        if match:
            book = ROMAN.index(match[2]) + 1
            target = activities if match[1] else pages
            target[f'{book}.{match[3]}'] = page
if len(pages) != 465 or len(activities) != 13:
    raise ValueError(f'Found {len(pages)} proposition and {len(activities)} activity bookmarks')
(DIST / 'ebook-pages.js').write_text(''.join(
    f'globalThis.{name} = ' + json.dumps(data, separators=(',', ':')) + ';\n'
    for name, data in [('EUCLID_EBOOK_PAGES', pages), ('EUCLID_ACTIVITY_PAGES', activities)]
), encoding='utf-8')
