"""Recorta as peças pintadas do painel do jogo. Uso: hud.py FOLHA_U1 [FOLHA_U2]. Cria www/hud/*.webp"""
import sys,pathlib
from PIL import Image
P=pathlib.Path(__file__).resolve().parents[2];H=P/'www/hud';H.mkdir(exist_ok=True)
im=Image.open(sys.argv[1]).convert('RGBA');a=im.getchannel('A').point(lambda v:0 if v<14 else v);im.putalpha(a)
# caixa de cada peça na folha e tamanho no jogo (o dobro do que aparece na tela)
U1={'aro':((66,65,449,448),(176,176)),'medalhao':((573,62,958,450),(128,128)),'aro_mapa':((1040,23,1513,496),(300,300)),'bussola':((57,564,454,971),(256,256)),'agulha':((720,576,816,964),(64,259)),'placa':((1098,586,1464,948),(112,112))}
for n,(c,t) in U1.items(): im.crop(c).resize(t,Image.LANCZOS).save(H/(n+'.webp'),quality=90,method=6);print(n,(H/(n+'.webp')).stat().st_size)
# U2: molduras compridas. As de vida, mana e a tábua esticam só no meio (border-image); aqui ficam mais curtas para pesar menos
if len(sys.argv)>2:
    im=Image.open(sys.argv[2]).convert('RGBA');im.putalpha(im.getchannel('A').point(lambda v:0 if v<14 else v))
    def curta(c,pe,pd,meio,alt):
        p=im.crop(c);w,h=p.size;e=p.crop((0,0,pe,h));d=p.crop((w-pd,0,w,h));m=p.crop((pe,0,pe+meio,h));r=Image.new('RGBA',(pe+meio+pd,h));r.paste(e,(0,0));r.paste(m,(pe,0));r.paste(d,(pe+meio,0));k=alt/h;return r.resize((round(r.width*k),alt),Image.LANCZOS)
    for n,p in {'moldura_vida':curta((42,76,1497,219),110,150,300,143),'moldura_mana':curta((42,335,1497,420),90,110,300,85),'tabua':curta((51,796,1483,973),110,110,500,177),'moldura_chefe':im.crop((35,479,1501,705)).resize((1026,158),Image.LANCZOS)}.items(): p.save(H/(n+'.webp'),quality=90,method=6);print(n,p.size,(H/(n+'.webp')).stat().st_size)
