"""Run the retail price drill with Python 3 and its built-in SQLite."""
from pathlib import Path
import csv
import re
import sqlite3
import sys

here = Path(__file__).resolve().parent
db = sqlite3.connect(':memory:')
db.execute('create table prices(src text, sku text, cents integer, line integer)')
for source in ('approved', 'store', 'office'):
    with (here / (source + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        data = csv.reader(f)
        next(data)
        for line, (sku, amount) in enumerate(data, start=2):
            if not sku.strip() or not re.fullmatch(r'[0-9]{1,10}\.[0-9]{2}', amount):
                raise ValueError(f'Check {source} record {line}')
            db.execute('insert into prices values (?,?,?,?)',
                       (source, sku.strip(), int(amount.replace('.', '')), line))

mode = sys.argv[1:] or ['start']
if mode not in (['start'], ['check'], ['solution']):
    sys.exit('Use lab.py [start|check|solution]')
file = 'solution.sql' if mode == ['solution'] else 'practice.sql'
cur = db.execute((here / file).read_text(encoding='utf-8'))
out = csv.writer(sys.stdout, lineterminator='\n')
out.writerow([x[0] for x in cur.description])
rows = cur.fetchall()
out.writerows(rows)
if mode == ['check']:
    key = db.execute((here / 'solution.sql').read_text(encoding='utf-8')).fetchall()
    if sorted(rows, key=repr) != sorted(key, key=repr):
        sys.exit('Try again. Check the two columns, all distinct keys and duplicate rows.')
    print(f'Passed for these inputs ({len(key)} SKUs).')
