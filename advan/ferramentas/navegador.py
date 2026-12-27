"""Junta o jogo de navegador para um site à parte. Uso: python3 ferramentas/navegador.py PASTA [wiki]  (depois de npm run build)
Com "wiki", leva também a wiki e o APK em /wiki/, tirados de PASTA/Advan_wiki_site.zip (ferramentas/wiki/site.py). O instalador do Windows fica no site oficial.
O jogo fica na raiz e o convite leva o endereço de onde a pessoa está. O correio do multiplayer continua sendo o do site oficial (src/rede.js)."""
import json, pathlib, re, sys, zipfile
P = pathlib.Path(__file__).resolve().parent.parent; V = json.loads((P / 'android/versao.json').read_text())['versionName']; z = pathlib.Path(sys.argv[1]) / f'Advan_{V}_navegador.zip'
fora = '"https://advan-wiki.netlify.app/jogar/"'; js = (P / 'www/jogo.js').read_text('utf8'); assert js.count(fora) == 1, 'o endereço do convite mudou'
pag = (P / 'www/index.html').read_text('utf8').replace('</head>', '<meta name="description" content="Jogue o Advan no navegador, sem baixar nada."><meta name="theme-color" content="#20151f"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="icon" href="icone-512.png"><link rel="apple-touch-icon" href="icone-512.png"><link rel="manifest" href="jogo.webmanifest"><link rel="stylesheet" href="navegador.css">\n</head>').replace('<script src="jogo.js"></script>', '<script src="jogo.js"></script>\n<script src="navegador.js"></script>')
wiki = 'wiki' in sys.argv[2:]
if wiki: pag = pag.replace('</body>', '<a id="wiki" href="wiki/" hidden>Wiki</a>\n</body>').replace('<script src="navegador.js">', '<script defer src="navegador.js">')
assert 'navegador.js' in pag and 'navegador.css' in pag
man = json.loads((P / 'navegador/jogo.webmanifest').read_text('utf8')); man['icons'] = [{'src': 'icone-512.png', 'sizes': '512x512', 'type': 'image/png'}]
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as a:
    a.writestr('index.html', pag); a.writestr('jogo.js', js.replace(fora, '(location.origin+location.pathname)')); a.writestr('jogo.webmanifest', json.dumps(man, ensure_ascii=False)); a.write(P / 'android/icone-512.png', 'icone-512.png')
    for f in sorted((P / 'www').rglob('*')):
        n = f.relative_to(P / 'www').as_posix()
        if f.is_file() and n not in ('index.html', 'jogo.js') and not n.endswith('.map'): a.write(f, n)
    for n in ('navegador.css', 'navegador.js'): a.write(P / 'navegador' / n, n)
    if wiki:
        with zipfile.ZipFile(z.parent / 'Advan_wiki_site.zip') as q:
            for n in q.namelist():
                m = n.removeprefix('site/')
                if m == n or m.startswith('jogar/') or (m.startswith('jogo/') and not m.endswith('.apk')): continue
                d = q.read(n)
                if m == 'index.html':
                    t = d.decode('utf8'); k = re.search(r'window\.SITE=(\{.*?\})</script>', t); o = json.loads(k[1]); assert o['versao'] == V, 'rode ferramentas/wiki/site.py'
                    o.update(web='../', pc=['https://advan-wiki.netlify.app/' + o['pc'][0], o['pc'][1]], **({'pcVai': sys.argv[3]} if len(sys.argv) > 3 else {})); d = t[:k.start(1)] + json.dumps(o) + t[k.end(1):]
                a.writestr('wiki/' + m, d, zipfile.ZIP_STORED if m.endswith(('.apk', '.webp', '.jpg')) else None)
print(z, round(z.stat().st_size / 1e6, 1), 'MB')
