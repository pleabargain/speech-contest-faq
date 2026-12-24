# Writes one text file per PDF page, for tools/verify.mjs.
# Usage: python tools/extract-pdf-pages.py "rulebook.pdf" ./pages
# Needs pypdf: pip install pypdf
import os
import sys

import pypdf

src = sys.argv[1]
out = sys.argv[2]
os.makedirs(out, exist_ok=True)

reader = pypdf.PdfReader(src)
for number, page in enumerate(reader.pages, 1):
    text = page.extract_text() or ""
    with open(os.path.join(out, f"p{number:02d}.txt"), "w", encoding="utf-8") as handle:
        handle.write(text)
    print(number, len(text), "characters")
