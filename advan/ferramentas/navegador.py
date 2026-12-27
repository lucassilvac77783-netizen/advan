"""Junta só o jogo de navegador, para um site à parte (sem wiki nem downloads). Uso: python3 ferramentas/navegador.py PASTA  (depois de npm run build)
O jogo fica na raiz e o convite leva o endereço de onde a pessoa está. O correio do multiplayer continua sendo o do site oficial (src/rede.js)."""
import json, pathlib, sys, zipfile
P = pathlib.Path(__file__).resolve().parent.parent; V = json.loads((P / 'android/versao.json').read_text())['versionName']; z = pathlib.Path(sys.argv[1]) / f'Advan_{V}_navegador.zip'
fora = '"https://advan-wiki.netlify.app/jogar/"'; js = (P / 'www/jogo.js').read_text('utf8'); assert js.count(fora) == 1, 'o endereço do convite mudou'
pag = (P / 'www/index.html').read_text('utf8').replace('</head>', '<meta name="description" content="Jogue o Advan no navegador, sem baixar nada."><meta name="theme-color" content="#20151f"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="icon" href="icone-512.png"><link rel="apple-touch-icon" href="icone-512.png"><link rel="manifest" href="jogo.webmanifest"><link rel="stylesheet" href="navegador.css">\n</head>').replace('<script src="jogo.js"></script>', '<script src="jogo.js"></script>\n<script src="navegador.js"></script>')
assert 'navegador.js' in pag and 'navegador.css' in pag
man = json.loads((P / 'navegador/jogo.webmanifest').read_text('utf8')); man['icons'] = [{'src': 'icone-512.png', 'sizes': '512x512', 'type': 'image/png'}]
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as a:
    a.writestr('index.html', pag); a.writestr('jogo.js', js.replace(fora, '(location.origin+location.pathname)')); a.writestr('jogo.webmanifest', json.dumps(man, ensure_ascii=False)); a.write(P / 'android/icone-512.png', 'icone-512.png')
    for f in sorted((P / 'www').rglob('*')):
        n = f.relative_to(P / 'www').as_posix()
        if f.is_file() and n not in ('index.html', 'jogo.js') and not n.endswith('.map'): a.write(f, n)
    for n in ('navegador.css', 'navegador.js'): a.write(P / 'navegador' / n, n)
print(z, round(z.stat().st_size / 1e6, 1), 'MB')
