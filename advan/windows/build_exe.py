#!/usr/bin/env python3
"""Gera releases/Advan_Instalador_<versão>.exe: o aplicativo do jogo para Windows 10/11
(64 bits), com instalador que também atualiza por cima e desinstala.

O jogo roda num aplicativo próprio (Electron), instalado, que se atualiza pelo próprio jogo.
O app fica em windows/app/ (main.js e preload.js); o jogo (a pasta www)
entra em resources/app/www. A versão vem de android/versao.json e vai para o programa, que a
compara com a do site (jogo/versao.json) para avisar de atualização. Depois deste, rode windows/pacote.py,
que faz o pacote leve e o versao.json assinado, e ferramentas/wiki/site.py, que monta o site com tudo.

Uso: python3 windows/build_exe.py            (Windows: app + instalador)
     python3 windows/build_exe.py --linux    (só para testar o app aqui: dist/linux)
Precisa de: Node (npm install em windows/ instala o resedit), NSIS (makensis), Pillow.
O Electron é baixado do GitHub uma vez (windows/cache/) e conferido pela soma SHA-256 oficial.
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys
import urllib.request
import zipfile

ELECTRON = '45.7.0'
AQUI = os.path.dirname(os.path.abspath(__file__))
PROJETO = os.path.dirname(AQUI)
sys.path.insert(0, os.path.join(PROJETO, 'android'))
import build_apk  # noqa: E402  (reaproveita a montagem da pasta www)


def baixar(url, destino):
    print('baixando ' + url)
    with urllib.request.urlopen(url) as r, open(destino + '.parte', 'wb') as f:
        shutil.copyfileobj(r, f)
    os.replace(destino + '.parte', destino)


def electron_zip(plataforma):
    cache = os.path.join(AQUI, 'cache')
    os.makedirs(cache, exist_ok=True)
    nome = 'electron-v%s-%s.zip' % (ELECTRON, plataforma)
    somas = os.path.join(cache, 'SHASUMS256-%s.txt' % ELECTRON)
    base = 'https://github.com/electron/electron/releases/download/v%s/' % ELECTRON
    if not os.path.exists(somas):
        baixar(base + 'SHASUMS256.txt', somas)
    esperado = [l.split()[0] for l in open(somas) if l.strip().endswith('*' + nome)]
    arq = os.path.join(cache, nome)
    for tentativa in range(2):
        if not os.path.exists(arq):
            baixar(base + nome, arq)
        h = hashlib.sha256(open(arq, 'rb').read()).hexdigest()
        if esperado and h == esperado[0]:
            return arq
        os.remove(arq)
    sys.exit('O Electron baixado não confere com a soma oficial.')


def montar(plataforma, destino, versao, codigo):
    shutil.rmtree(destino, ignore_errors=True)
    with zipfile.ZipFile(electron_zip(plataforma)) as z:
        z.extractall(destino)
    for raiz, _, nomes in os.walk(destino):  # o zip guarda a permissão de execução só no Linux
        for n in nomes:
            if n in ('electron', 'chrome_crashpad_handler', 'chrome-sandbox'):
                os.chmod(os.path.join(raiz, n), 0o755)
    exe = 'Advan.exe' if plataforma.startswith('win') else 'Advan'
    os.rename(os.path.join(destino, 'electron.exe' if plataforma.startswith('win') else 'electron'), os.path.join(destino, exe))
    # só português e inglês (o resto das línguas do motor só ocupa espaço)
    loc = os.path.join(destino, 'locales')
    for n in os.listdir(loc):
        if n not in ('pt-BR.pak', 'en-US.pak'):
            os.remove(os.path.join(loc, n))
    # o compilador do WebGPU (25 MB): o jogo usa WebGL 2, não WebGPU
    for n in ('dxcompiler.dll', 'dxil.dll'):
        if os.path.exists(os.path.join(destino, n)):
            os.remove(os.path.join(destino, n))
    res = os.path.join(destino, 'resources')
    for n in os.listdir(res):
        if n.startswith('default_app'):
            os.remove(os.path.join(res, n))
    app = os.path.join(res, 'app')
    os.makedirs(app)
    for n in ('main.js', 'preload.js', 'chave-publica.pem'):
        shutil.copy(os.path.join(AQUI, 'app', n), app)
    shutil.copy(os.path.join(AQUI, 'icone.ico'), app)
    json.dump({'versionCode': codigo, 'versionName': versao}, open(os.path.join(app, 'versao.json'), 'w'))
    json.dump({'name': 'advan', 'productName': 'Advan', 'version': versao_semver(versao),
               'main': 'main.js', 'author': 'lukixinin'}, open(os.path.join(app, 'package.json'), 'w'), indent=2)
    www = os.path.join(app, 'www')
    build_apk.preparar_www(www)
    return os.path.join(destino, exe)


def versao_semver(v):
    p = (v.split('-')[0].split('.') + ['0', '0'])[:3]
    return '.'.join(str(int(x)) for x in p)


def main():
    v = json.load(open(os.path.join(PROJETO, 'android', 'versao.json')))
    versao, codigo = v['versionName'], int(v['versionCode'])
    # ícone do programa (o mesmo do APK)
    from PIL import Image
    Image.open(os.path.join(PROJETO, 'android', 'icone-512.png')).save(
        os.path.join(AQUI, 'icone.ico'), sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
    if '--linux' in sys.argv:
        exe = montar('linux-x64', os.path.join(AQUI, 'dist', 'linux'), versao, codigo)
        print('Pronto (teste): ' + exe)
        return
    pasta = os.path.join(AQUI, 'dist', 'Advan')
    exe = montar('win32-x64', pasta, versao, codigo)
    if not os.path.isdir(os.path.join(AQUI, 'node_modules', 'resedit')):
        subprocess.run(['npm', 'install', '--no-audit', '--no-fund'], cwd=AQUI, check=True)
    subprocess.run(['node', os.path.join(AQUI, 'marcar_exe.mjs'), exe, os.path.join(AQUI, 'icone.ico'), versao], check=True)
    rel = os.path.join(PROJETO, 'releases')
    os.makedirs(rel, exist_ok=True)
    partes = (versao.split('-')[0].split('.') + ['0', '0', '0', '0'])[:4]  # versão de teste: 0.5-teste2 vira 0.5.0.0
    instalador = os.path.join(rel, 'Advan_Instalador_' + versao + '.exe')
    subprocess.run(['makensis', '-V2', '-DVERSAO=' + versao, '-DVERSAO4=' + '.'.join(partes), '-DCODIGO=' + str(codigo),
                    '-DAPPDIR=' + pasta, '-DICONE=' + os.path.join(AQUI, 'icone.ico'), '-DSAIDA=' + instalador,
                    os.path.join(AQUI, 'instalador.nsi')], check=True)
    mb = os.path.getsize(instalador) / 1048576
    print('Pronto: %s (%.1f MB)' % (instalador, mb))


if __name__ == '__main__':
    main()
