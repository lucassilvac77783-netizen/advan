"""Recorta uma folha pintada dos pedidos da 3.2 e põe os ícones em arte/icones (128x128). Uso: fatia31.py IMAGEM PREFIXO_DA_FOLHA (ex.: H1)"""
import sys,json,pathlib,numpy as np
from PIL import Image
from scipy import ndimage as nd
P=pathlib.Path(__file__).resolve().parent;F=json.load(open(P/'pedido31.json'))['folhas'];nome=next(k for k in F if k.startswith(sys.argv[2]));ids=F[nome];LIN=len(ids)//4;A=P.parents[1]/'arte/icones'
im=Image.open(sys.argv[1]).convert('RGBA');a=np.array(im).astype(float);H,W=a.shape[:2];print(nome,im.size,'fundo transparente' if a[...,3].min()<5 else 'FUNDO OPACO: use a parte de tirar o branco do fatia.py')
a[...,3][a[...,3]<14]=0;lab,n=nd.label(nd.binary_dilation(a[...,3]>50,iterations=3));bx=nd.find_objects(lab);tam=nd.sum(np.ones_like(lab),lab,range(1,n+1));cel=lambda k:(int((bx[k][0].start+bx[k][0].stop)/2/H*LIN),int((bx[k][1].start+bx[k][1].stop)/2/W*4))
def fecha_corte(b,parte=.34):
    # o pescoço vem cortado sem traço: desenha o contorno que falta na borda de baixo
    g=b[...,3]>128;ys=np.where(g)[0];alto=ys.max()-(ys.max()-ys.min())*parte;d,(iy,ix)=nd.distance_transform_edt(g,return_indices=True);yy=np.arange(b.shape[0])[:,None];f=np.clip(8.5-d,0,1)*g*(iy-yy>.35*d)*np.clip((yy-alto)/6,0,1);f=nd.gaussian_filter(f,.7)*g
    b[...,:3]=b[...,:3]*(1-f[...,None])+np.array([0x1d,0x14,0x20])*f[...,None];return b
for q,i in enumerate(ids):
    c=[k+1 for k in range(n) if tam[k]>90 and cel(k)==(q//4,q%4)];b=a.copy();b[...,3]*=nd.binary_dilation(np.isin(lab,c),iterations=6);b=fecha_corte(b) if nome[:2]=='P1' else fecha_corte(b[::-1],.62)[::-1] if i=='olho_fechado' else b;ys,xs=np.where(b[...,3]>10);r=Image.fromarray(b[ys.min():ys.max()+1,xs.min():xs.max()+1].astype('uint8'),'RGBA');print(q+1,i,r.size,'partes',len(c),'ENCOSTA NA BORDA' if ys.min()<1 or xs.min()<1 or ys.max()>H-2 or xs.max()>W-2 else '')
    k=120/max(r.size);r=r.resize([max(1,round(v*k)) for v in r.size],Image.LANCZOS);f=Image.new('RGBA',(128,128));f.alpha_composite(r,((128-r.width)//2,(128-r.height)//2));f.save(A/(i+'.png'))
