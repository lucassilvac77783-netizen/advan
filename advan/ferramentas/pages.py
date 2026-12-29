"""Monta o site do GitHub Pages: o jogo na raiz e a wiki em /wiki/. Uso: python3 ferramentas/pages.py PASTA_DOCS  (depois de npm run build e de ferramentas/wiki/dados.mjs)
PASTA_DOCS é a pasta docs/ do repositório público; o que já mora em docs/advan/ não é tocado. Não leva o instalador nem o APK: aqui é só jogar."""
import io, json, pathlib, shutil, subprocess, sys, tempfile, zipfile
from PIL import Image
P = pathlib.Path(__file__).resolve().parent.parent; D = pathlib.Path(sys.argv[1]).resolve(); assert D.name == 'docs', 'aponte para a pasta docs/'
V = json.loads((P / 'android/versao.json').read_text())['versionName']; FICA = {'advan'}
with tempfile.TemporaryDirectory() as t:
    subprocess.run([sys.executable, P / 'ferramentas/navegador.py', t], check=True); D.mkdir(exist_ok=True)
    for f in D.iterdir():
        if f.name not in FICA: shutil.rmtree(f) if f.is_dir() else f.unlink()
    with zipfile.ZipFile(pathlib.Path(t) / f'Advan_{V}_navegador.zip') as z: assert not any(n.startswith('advan/') for n in z.namelist()); z.extractall(D)
f = D / 'index.html'; s = f.read_text('utf8'); assert s.count('</body>') == 1 and s.count('<script src="navegador.js">') == 1
f.write_text(s.replace('</body>', '<a id="wiki" href="wiki/" hidden>Wiki</a>\n</body>').replace('<script src="navegador.js">', '<script defer src="navegador.js">'), 'utf8')
shutil.copytree(P / 'wiki', D / 'wiki', ignore=shutil.ignore_patterns('*.map'))
w = D / 'wiki/index.html'; s = w.read_text('utf8'); assert s.count('</head>') == 1
w.write_text(s.replace('</head>', '<link rel="icon" type="image/png" href="icone.png">\n</head>'), 'utf8')
b = io.BytesIO(); Image.open(P / 'android/icone-512.png').convert('RGBA').resize((192, 192), Image.LANCZOS).save(b, 'PNG', optimize=True); (D / 'wiki/icone.png').write_bytes(b.getvalue())
(D / '.nojekyll').write_text('')
print('Advan', V, 'em', D, round(sum(q.stat().st_size for q in D.rglob('*') if q.is_file()) / 1e6, 1), 'MB')
