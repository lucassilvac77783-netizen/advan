"""Põe os ícones aprovados (arte/icones, 128x128) no jogo e na wiki, sem as sobras das bordas. Uso: python3 ferramentas/icones/empacota.py
Cria www/ic/ID.webp, wiki/img/ic-ID.webp e a lista de nomes em src/icones_fotos.js."""
import json, pathlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageEnhance
P = pathlib.Path(__file__).resolve().parents[2]; A = P / 'arte/icones'; J = P / 'www/ic'; J.mkdir(exist_ok=True); ids = sorted(f.stem for f in A.glob('*.png')); peso = 0
for velho in [*J.glob('*.webp'), *(P / 'wiki/img').glob('ic-*.webp')]: velho.unlink()
# tinta fosca: menos saturação e brilho mais baixo nas partes claras
CURVA = [0, .13, .26, .39, .51, .61, .69, .76, .82]; TAB = [round(255 * (CURVA[min(7, int(v / 255 * 8))] + (CURVA[min(7, int(v / 255 * 8)) + 1] - CURVA[min(7, int(v / 255 * 8))]) * (v / 255 * 8 - min(7, int(v / 255 * 8))))) for v in range(256)]
def fosco(m): r, g, b, a = m.split(); q = ImageEnhance.Color(Image.merge('RGB', (r, g, b))).enhance(.78).point(TAB * 3); return Image.merge('RGBA', (*q.split(), a))
def um(i):
    m = Image.open(A / f'{i}.png').convert('RGBA'); f = fosco(m); m = Image.blend(m, f, .5) if i.startswith('pet_') else f;  # o fosco inteiro deixa os olhos amarelos dos bichos esverdeados
    x0, y0, x1, y1 = m.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox(); l = max(x1 - x0, y1 - y0) + 2
    q = Image.new('RGBA', (l, l)); q.paste(m.crop((x0, y0, x1, y1)), ((l - x1 + x0) // 2, (l - y1 + y0) // 2)); q.save(J / f'{i}.webp', quality=88, method=6); d = (J / f'{i}.webp').read_bytes(); (P / 'wiki/img' / f'ic-{i}.webp').write_bytes(d); return len(d)
with ThreadPoolExecutor(3) as T: peso = sum(T.map(um, ids))
(P / 'src/icones_fotos.js').write_text('// Feito por ferramentas/icones/empacota.py: os ícones que têm pintura em www/ic.\nexport const FOTOS = new Set(' + json.dumps(' '.join(ids)).replace('"', "'") + ".split(' '));\n")
print(len(ids), 'ícones', round(peso / 1024), 'KB')
