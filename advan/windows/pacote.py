#!/usr/bin/env python3
"""Faz a atualização leve do PC e o versao.json que o jogo lê no site (PC e Android).

Cria em releases/: Advan_jogo_<versão>.bin (só a pasta www, comprimida) e versao.json, com os
tamanhos, as somas SHA-256 e a assinatura. O PC só aceita o que esta chave assinou
(windows/app/chave-publica.pem é a parte pública dela).

O instalador do site só é refeito quando MOTOR muda: windows/instalador.json diz qual está valendo.
O Windows confia aos poucos em cada arquivo, então manter o mesmo diminui o aviso de "fornecedor desconhecido".

Uso, depois de build_apk.py:  python3 windows/pacote.py --chave CHAVE.md
"""
import argparse
import base64
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

AQUI = os.path.dirname(os.path.abspath(__file__))
PROJETO = os.path.dirname(AQUI)
REL = os.path.join(PROJETO, 'releases')
sys.path.insert(0, os.path.join(PROJETO, 'android'))
import build_apk  # noqa: E402  (a mesma pasta www do APK)


def ficha(nome):
    b = open(os.path.join(REL, nome), 'rb').read()
    return {'arquivo': nome, 'tamanho': len(b), 'sha256': hashlib.sha256(b).hexdigest()}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--chave', required=True, help='arquivo .md da chave de assinatura')
    texto_chave = open(ap.parse_args().chave, encoding='utf8').read()
    v = json.load(open(os.path.join(PROJETO, 'android', 'versao.json')))
    inst = json.load(open(os.path.join(AQUI, 'instalador.json')))
    motor = int(re.search(r'const MOTOR = (\d+);', open(os.path.join(AQUI, 'app', 'main.js'), encoding='utf8').read()).group(1))
    if inst['motor'] != motor:
        sys.exit('MOTOR mudou: rode build_exe.py e ponha a versão e o motor novos em windows/instalador.json.')
    pasta = tempfile.mkdtemp()
    www, arquivos = os.path.join(pasta, 'www'), {}
    build_apk.preparar_www(www)
    for raiz, _, nomes in sorted(os.walk(www)):
        for n in sorted(nomes):
            c = os.path.join(raiz, n)
            arquivos[os.path.relpath(c, www).replace(os.sep, '/')] = base64.b64encode(open(c, 'rb').read()).decode()
    shutil.rmtree(pasta)
    nome = 'Advan_jogo_%s.bin' % v['versionName']
    comprime = "const z=require('zlib'),f=require('fs');f.writeFileSync(process.argv[1],z.brotliCompressSync(f.readFileSync(0),{params:{[z.constants.BROTLI_PARAM_QUALITY]:9,[z.constants.BROTLI_PARAM_LGWIN]:24}}))"
    subprocess.run(['node', '-e', comprime, os.path.join(REL, nome)], input=json.dumps({'arquivos': arquivos}).encode(), check=True)
    p, i = ficha(nome), ficha('Advan_Instalador_%s.exe' % inst['versionName'])
    ficha('Advan_%s.apk' % v['versionName'])  # o Android baixa pelo nome: precisa existir
    texto = '|'.join(str(x) for x in (v['versionCode'], v['versionName'], motor, p['arquivo'], p['tamanho'], p['sha256'], i['arquivo'], i['tamanho'], i['sha256']))
    pem = re.search(r'-----BEGIN (?:RSA )?PRIVATE KEY-----.+?-----END (?:RSA )?PRIVATE KEY-----', texto_chave, re.S).group(0)
    with tempfile.TemporaryDirectory() as t:
        arq = os.path.join(t, 'chave.pem')
        with open(os.open(arq, os.O_WRONLY | os.O_CREAT, 0o600), 'w') as f:
            f.write(pem + '\n')
        publica = subprocess.run(['openssl', 'pkey', '-in', arq, '-pubout'], check=True, capture_output=True).stdout
        if publica.split() != open(os.path.join(AQUI, 'app', 'chave-publica.pem'), 'rb').read().split():
            sys.exit('Esta não é a chave do jogo: o programa recusaria a atualização.')
        ass = subprocess.run(['openssl', 'dgst', '-sha256', '-sign', arq], input=texto.encode(), check=True, capture_output=True).stdout
    json.dump({**v, 'motor': motor, 'pacote': p, 'instalador': i, 'assinatura': base64.b64encode(ass).decode()},
              open(os.path.join(REL, 'versao.json'), 'w'), indent=1)
    print('Pronto: %s (%.1f MB) e versao.json' % (nome, p['tamanho'] / 1e6))


if __name__ == '__main__':
    main()
