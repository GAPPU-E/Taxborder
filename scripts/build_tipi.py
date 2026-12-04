"""Extract the published eight-digit TIPI lines from the official DOCX."""
import argparse
from collections import defaultdict
import json
from pathlib import Path
import re
from zipfile import ZipFile
import xml.etree.ElementTree as ET

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('docx', type=Path)
parser.add_argument('output', type=Path)
args = parser.parse_args()
ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
with ZipFile(args.docx) as archive:
    content = ET.fromstring(archive.read('word/document.xml'))
records = defaultdict(list)
for table in content.findall('.//w:tbl', ns):
    current = None
    for row in table.findall('w:tr', ns):
        cells = [''.join(n.text or '' for n in c.findall('.//w:t', ns)).strip() for c in row.findall('w:tc', ns)]
        if len(cells) != 3:
            continue
        col, desc, rate = cells
        if re.fullmatch(r'\d{4}\.\d{2}\.\d{2}', col):
            current = col.replace('.', '')
            if rate:
                records[current].append([col, rate, desc])
        elif current and col.lower().startswith('ex') and rate:
            records[current].append([col, rate, desc])
        elif col:
            current = None
assert len(records) > 9000
args.output.write_text(json.dumps(records, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(len(records), 'linhas TIPI com NCM de oito dígitos')
