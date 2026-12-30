"""Import a local, authorized FC Mobile card bundle into Squad XI."""
from pathlib import Path
import json, re, sys
root = Path(__file__).resolve().parents[1]
catalog = root/'cards/catalog.js'
rules = root/'firestore.rules'
bundle = Path(sys.argv[1])
rows = json.loads((bundle/'cards.json').read_text())
cards = json.loads(catalog.read_text().removeprefix('export default '))
index = {c['id']: i for i,c in enumerate(cards)}
seen = set()
assets = {}
positions = 'GK LB LWB CB RB RWB CDM CM CAM LM RM LW RW CF ST'.split()
for row in rows:
    key = row['id']
    def check(ok, field):
        if not ok:
            raise ValueError(f'{key}: invalid {field}')
    check(isinstance(key,str) and re.fullmatch('[0-9]{1,18}', key) and key not in seen,'id')
    seen.add(key)
    for field in ['name','edition']:
        check(isinstance(row[field],str) and 0 < len(row[field].strip()) <= 100,field)
    check(row['pos'] in positions,'pos')
    check(type(row['ovr']) is int and 0 < row['ovr'] <= 999,'ovr')
    check(isinstance(row['stats'],list) and len(row['stats'])==6 and all(type(x) is int and 0<=x<=999 for x in row['stats']),'stats')
    filename=row['image']
    check(re.fullmatch(r'[0-9A-Za-z_-]+\.(jpeg|jpg|webp|png)',filename),'image')
    src=bundle/filename
    check(not src.is_symlink() and 0<src.stat().st_size<=5000000,'file')
    data=src.read_bytes()
    check(data.startswith((b'\xff\xd8\xff',b'\x89PNG\r\n\x1a\n')) or (data[:4]==b'RIFF' and data[8:12]==b'WEBP'),'format')
    out='cards/'+key+src.suffix
    assets[out]=src
    card={k:row[k] for k in ['id','name','pos','ovr','edition','stats']}
    card['image']=out
    if key not in index:
        index[key]=len(cards)
        cards.append(card)
    else:
        cards[index[key]]=card
size=len(cards)
gate=' && '.join(f's[{i}] is int && s[{i}] >= 0 && s[{i}] < {size}' for i in range(11))
updated,n=re.subn(r'(function validSquad\(s\) \{).*?\n    }',r'\1'+f'\n      return s is list && s.size() == 11 && {gate};\n    }}',rules.read_text(),flags=re.S)
if n!=1: raise ValueError('Missing squad rule')
for out,src in assets.items():
    (root/out).write_bytes(src.read_bytes())
catalog.write_text('export default '+json.dumps(cards,ensure_ascii=False,indent=1)+'\n')
rules.write_text(updated)
print(f'{len(seen)} imported, {size} cards. Review and deploy firestore.rules before publishing.')
