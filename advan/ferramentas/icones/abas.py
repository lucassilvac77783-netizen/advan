"""Tira só os desenhos da folha das abas (o quadro dourado e o fundo marrom ficam de fora) e põe em arte/icones como PNG 128x128.
Uso: python3 ferramentas/icones/abas.py FOLHA"""
import pathlib, sys
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
A = pathlib.Path(__file__).resolve().parents[2] / 'arte/icones'; m = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
CAIXAS = {'mochila': (66, 206, 258, 388), 'mana': (314, 204, 496, 388), 'pata': (550, 206, 722, 388), 'missoes': (776, 206, 942, 388), 'mapa': (992, 208, 1174, 384), 'fama': (1232, 206, 1424, 388), 'gente': (1488, 206, 1682, 388), 'ajustes': (1746, 206, 1936, 388)}
for nome, (x0, y0, x1, y1) in CAIXAS.items():
    q = m[y0:y1, x0:x1]; a, l = q.shape[:2]; escuro = q.max(2) < 74; fora = np.zeros((a, l), bool); f = deque([(y, x) for y in range(a) for x in range(l) if (y in (0, a - 1) or x in (0, l - 1)) and escuro[y, x]])
    for y, x in f: fora[y, x] = True
    while f:
        y, x = f.popleft()
        for v, u in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= v < a and 0 <= u < l and escuro[v, u] and not fora[v, u]: fora[v, u] = True; f.append((v, u))
    if nome == 'ajustes': c = np.hypot(*np.meshgrid(np.arange(l) - (1842 - x0), np.arange(a) - (293 - y0))) < 40; fora |= c & escuro
    dentro = ~fora; ja = np.zeros_like(dentro); minimo = 900 if nome != 'gente' else 400
    for y in range(a):
        for x in range(l):
            if not dentro[y, x] or ja[y, x]: continue
            p = [(y, x)]; ja[y, x] = True; borda = False
            for v, u in p:
                borda |= v in (0, a - 1) or u in (0, l - 1)
                for w, z in ((v + 1, u), (v - 1, u), (v, u + 1), (v, u - 1)):
                    if 0 <= w < a and 0 <= z < l and dentro[w, z] and not ja[w, z]: ja[w, z] = True; p.append((w, z))
            if len(p) < (30 if nome == 'pata' else minimo) or borda and len(p) < 3000:
                for v, u in p: dentro[v, u] = False
    if nome == 'mana':  # o aro fino em volta da estrela suja o desenho pequeno: fica só o que é azul ou branco
        g = q; dentro &= g[..., 2] >= g[..., 0] - 4
    # fecha as frestas (sombras do próprio desenho) e os buracos; só a engrenagem é vazada no meio
    I = Image.fromarray((dentro * 255).astype('uint8')); n = {'mochila': 13, 'gente': 5, 'ajustes': 5}.get(nome, 3); G = Image.new('L', (l + 60, a + 60)); G.paste(I, (30, 30)); G = G.filter(ImageFilter.MaxFilter(2 * n + 1)).filter(ImageFilter.MinFilter(2 * n + 1))
    if nome == 'mochila': ImageDraw.Draw(G).polygon([(x - x0 + 30, y - y0 + 30) for x, y in [(148, 236), (150, 216), (158, 211), (178, 211), (186, 216), (188, 234), (232, 236), (240, 262), (240, 300), (249, 352), (240, 366), (160, 374), (98, 364), (84, 344), (86, 318), (94, 290), (91, 258), (102, 236)]], fill=255)
    if nome != 'ajustes': F = G.copy(); ImageDraw.floodfill(F, (0, 0), 128); G = F.point(lambda v: 0 if v == 128 else 255)
    dentro = np.asarray(G.crop((30, 30, 30 + l, 30 + a))) > 127
    # o contorno escuro do jogo volta em volta do desenho, em tamanho dobrado para a borda sair lisa
    M = Image.fromarray((dentro * 255).astype('uint8')).resize((l * 4, a * 4), Image.BICUBIC).filter(ImageFilter.GaussianBlur(4)).point(lambda v: 255 if v > 118 else 0); pad = 40; T = Image.new('L', (l * 4 + 2 * pad, a * 4 + 2 * pad)); T.paste(M, (pad, pad)); C = T
    for _ in range(3): C = C.filter(ImageFilter.MaxFilter(9))
    C = C.filter(ImageFilter.GaussianBlur(3)).point(lambda v: 255 if v > 127 else 0); cor = Image.fromarray(q.astype('uint8')).resize((l * 4, a * 4), Image.LANCZOS); base = Image.new('RGBA', T.size, (0x1d, 0x14, 0x20, 0)); base.paste((0x1d, 0x14, 0x20, 255), (0, 0), C); K = Image.new('RGB', T.size); K.paste(cor, (pad, pad)); base.paste(K, (0, 0), T)
    b = C.getbbox(); r = base.crop(b); t = max(r.size); s = Image.new('RGBA', (t, t)); s.paste(r, ((t - r.size[0]) // 2, (t - r.size[1]) // 2)); s = s.resize((124, 124), Image.LANCZOS); o = Image.new('RGBA', (128, 128)); o.paste(s, (2, 2)); o.save(A / f'aba_{nome}.png'); print(nome, r.size)
