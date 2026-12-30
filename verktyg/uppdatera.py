#!/usr/bin/env python3
"""Kör efter varje ändring: python3 verktyg/uppdatera.py
Ger varje fil en kontrollsumma i index.html och skapar sw.js, så att spelarna får den nya versionen hel."""
import base64, datetime, hashlib, json, pathlib, re

ADRESS = 'https://kellzorking.github.io/bortom-korgen'
ROT = pathlib.Path(__file__).resolve().parent.parent
sha = lambda b: hashlib.sha256(b).digest()
kort = lambda f: sha((ROT / f).read_bytes()).hex()[:10]

typ = ROT / 'f/typ.css'
t = typ.read_text()
t = re.sub(r'url\(([\w-]+\.woff2)(?:\?v=\w+)?\)', lambda m: f'url({m[1]}?v={kort("f/" + m[1])})', t)
typ.write_text(t)

i = (ROT / 'index.html').read_text()
i = i.replace('"ADRESS/', f'"{ADRESS}/')
i = re.sub(r'(src|href)="([\w./-]+\.(?:js|css))(?:\?v=\w+)?"', lambda m: f'{m[1]}="{m[2]}?v={kort(m[2])}"', i)
i = re.sub(r'(<meta name="version" content=")[^"]*', r'\g<1>', i)
filer = [m for m in re.findall(r'(?:src|href)="([\w./-]+\.(?:js|css)\?v=\w+)"', i)]
filer += ['f/' + m for m in re.findall(r'url\((\S+?\.woff2\?v=\w+)\)', t)]
filer += ['app.webmanifest', 'ikon/ikon-192.png', 'ikon/ikon-180.png', 'ikon/ikon-512.png']
summa = sha((i + ''.join(kort(f.split('?')[0]) for f in filer)).encode()).hex()[:6]
forr = re.search(r'<meta name="version" content="([^"]*)', (ROT / 'index.html').read_text())[1]
version = forr if forr.endswith(summa) else f'{datetime.date.today():%y%m%d}-{summa}'
i = i.replace('<meta name="version" content="', f'<meta name="version" content="{version}', 1)
(ROT / 'index.html').write_text(i)

lista = [['./', 'sha256-' + base64.b64encode(sha(i.encode())).decode()]]
lista += [[f, 'sha256-' + base64.b64encode(sha((ROT / f.split('?')[0]).read_bytes())).decode()] for f in filer]
s = (ROT / 'verktyg/sw.mall.js').read_text().replace('/*VERSION*/', version).replace('/*FILER*/', json.dumps(lista))
s = s.replace('Skapas av verktyg/uppdatera.py, ändra inte här.', 'Skapad av verktyg/uppdatera.py, ändra inte här.')
(ROT / 'sw.js').write_text(s)
print('version', version, '|', len(lista), 'filer')
