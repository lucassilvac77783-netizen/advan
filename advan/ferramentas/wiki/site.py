"""Junta a wiki num site pronto para hospedar. Uso: python3 ferramentas/wiki/site.py PASTA_DE_SAIDA  (cria PASTA/Advan_wiki_site.zip)"""
import io, json, re, sys, zipfile, pathlib
from PIL import Image
P = pathlib.Path(__file__).resolve().parents[2]; W = P / 'wiki'; sai = pathlib.Path(sys.argv[1]); sai.mkdir(parents=True, exist_ok=True)
DESC = 'Wiki do RPG Advan: mapas com filtros, casas à venda, inimigos, itens, casamento, armaduras, forja, missões, pets e habilidades. Tem busca.'
s = (W / 'index.html').read_text(encoding='utf8')
s, n = re.subn(r'<meta name="claude:search"[^>]*>', f'''<meta name="description" content="{DESC}">
<meta property="og:type" content="website"><meta property="og:title" content="Wiki do Advan"><meta property="og:description" content="{DESC}"><meta property="og:locale" content="pt_BR">
<meta name="theme-color" content="#20151f"><link rel="icon" type="image/png" href="icone.png"><link rel="apple-touch-icon" href="icone.png">''', s); assert n == 1
V = json.loads((P / 'android/versao.json').read_text())['versionName']; I = json.loads((P / 'windows/instalador.json').read_text())['versionName']; pc, apk = P / f'releases/Advan_Instalador_{I}.exe', P / f'releases/Advan_{V}.apk'
mb = lambda f: str(round(f.stat().st_size / 1e6, 1)).replace('.', ',') + ' MB'
assert json.loads((P / 'releases/versao.json').read_text())['versionName'] == V, 'rode windows/pacote.py'
site = {'versao': V, 'instalador': I, 'web': 'jogar/', 'pc': ['jogo/' + pc.name, f'Instalador, {mb(pc)}'], 'apk': ['jogo/' + apk.name, f'APK, {mb(apk)}']}
a = '<script src="dados.js"></script>'; assert s.count(a) == 1; s = s.replace(a, '<script>window.SITE=' + json.dumps(site) + '</script>\n' + a)
b = io.BytesIO(); Image.open(P / 'android/icone-512.png').convert('RGBA').resize((192, 192), Image.LANCZOS).save(b, 'PNG', optimize=True)
z = sai / 'Advan_wiki_site.zip'
class Site(zipfile.ZipFile):  # tudo o que é página vai em site/; as funções ficam fora dela
    def writestr(self, n, d, **k): super().writestr('site/' + n, d, **k)
    def write(self, f, n, *k): super().write(f, 'site/' + n, *k)
with Site(z, 'w', zipfile.ZIP_DEFLATED) as a:
    fora = lambda n, t: zipfile.ZipFile.writestr(a, n, t)
    fora('netlify.toml', '[build]\n  publish = "site"\n  command = ""\n[functions]\n  directory = "netlify/functions"\n')
    fora('package.json', json.dumps({'name': 'advan-wiki', 'private': True, 'type': 'module', 'dependencies': {'@netlify/blobs': '11.1.15'}}))
    for n, d in (('funcao.mjs', 'netlify/functions/sala/index.mjs'), ('faxina.mjs', 'netlify/functions/faxina/index.mjs'), ('sala.mjs', 'servidor/sala.mjs'), ('banco.mjs', 'servidor/banco.mjs')):
        t = (P / 'servidor' / n).read_text(encoding='utf8'); fora(d, t if d.startswith('servidor') else re.sub(r"'\./(sala|banco)\.mjs'", r"'../../../servidor/\1.mjs'", t))
    a.writestr('index.html', s); a.writestr('icone.png', b.getvalue()); a.write(pc, site['pc'][0], zipfile.ZIP_STORED); a.write(apk, site['apk'][0], zipfile.ZIP_STORED)
    for n in (f'Advan_jogo_{V}.bin', 'versao.json'): a.write(P / 'releases' / n, 'jogo/' + n)  # é daqui que o jogo instalado se atualiza (windows/pacote.py)
    # o jogo no navegador, em /jogar/: a mesma versão que está no APK publicado, mais a pasta navegador/
    with zipfile.ZipFile(apk) as q:
        for n in q.namelist():
            if not n.startswith('assets/www/') or n.endswith('/'): continue
            d = q.read(n); n = n.removeprefix('assets/www/')
            if n == 'index.html':
                h = d.decode('utf8'); assert h.count('</head>') == 1 and h.count('<script src="jogo.js"></script>') == 1
                d = h.replace('</head>', '<meta name="description" content="Jogue o Advan no navegador, sem baixar nada."><meta name="theme-color" content="#20151f"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="icon" href="../icone.png"><link rel="apple-touch-icon" href="../icone.png"><link rel="manifest" href="jogo.webmanifest"><link rel="stylesheet" href="navegador.css">\n</head>').replace('<script src="jogo.js"></script>', '<script src="jogo.js"></script>\n<script src="navegador.js"></script>')
            a.writestr('jogar/' + n, d)
    for f in sorted((P / 'navegador').iterdir()): a.write(f, 'jogar/' + f.name)
    a.write(P / 'android/icone-512.png', 'jogar/icone-512.png')
    for f in sorted(W.rglob('*')):
        if f.is_file() and f.name != 'index.html': a.write(f, f.relative_to(W).as_posix())
print(z, round(z.stat().st_size / 1e6, 1), 'MB')
