import csv, json
from pathlib import Path
with open('companies.csv',encoding='utf-8-sig',newline='') as f:
    rows=list(csv.DictReader(f))
assert len(rows)==len({r['company_number'] for r in rows})==600
Path('data.js').write_text('const companies = '+json.dumps(rows,indent=1)+';\n')
