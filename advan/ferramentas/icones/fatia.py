# recorta uma folha 4x4 (4º argumento: outro número de linhas): tira o fundo branco ligado à borda, acha cada desenho e centra em 128
import sys,json,pathlib,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
src,folha,out=sys.argv[1:4];LIN=int(sys.argv[4]) if len(sys.argv)>4 else 4;S=pathlib.Path('/tmp/claude-0/s/127023317379/scratchpad');L=sorted([i for i in json.load(open(S/'ic2.json')) if i['pr']==folha],key=lambda i:i['pos'])
im=Image.open(src);print(im.size,im.mode,'alfa min',np.array(im.convert('RGBA'))[...,3].min());a=np.array(im.convert('RGBA')).astype(float);rgb=a[...,:3];O=pathlib.Path(out);O.mkdir(exist_ok=True)
if a[...,3].min()>250:
    claro=rgb.min(2)>200; lab,_=nd.label(claro); bord=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    fundo=np.isin(lab,list(bord)); perto=nd.binary_dilation(fundo,iterations=3)
    al=np.ones(fundo.shape);  esc=rgb.mean(2); al[perto]=np.clip((255-esc[perto])/ (255-40),0,1); al[fundo]=np.clip((255-esc[fundo])/215,0,1)*(esc[fundo]<248)
    m=al>0; m2=np.maximum(al,1e-3)[...,None]; rgb=np.where(perto[...,None],np.clip((rgb-255*(1-m2))/m2,0,255),rgb); a=np.dstack([rgb,al*255])
H,W=a.shape[:2];lab,n=nd.label(nd.binary_dilation(a[...,3]>60,iterations=4));bx=nd.find_objects(lab);tam=nd.sum(np.ones_like(lab),lab,range(1,n+1));print("partes",int((tam>350).sum()))
for i in L:
    q=i['pos']-1;c=[k+1 for k in range(n) if tam[k]>350 and int((bx[k][0].start+bx[k][0].stop)/2/H*LIN)==q//4 and int((bx[k][1].start+bx[k][1].stop)/2/W*4)==q%4]
    b=a.copy();b[...,3]*=np.isin(lab,c);ys,xs=np.where(b[...,3]>10);r=Image.fromarray(b[ys.min():ys.max()+1,xs.min():xs.max()+1].astype('uint8'),'RGBA');k=112/max(r.size);r=r.resize([max(1,round(v*k)) for v in r.size],Image.LANCZOS);f=Image.new('RGBA',(128,128));f.alpha_composite(r,((128-r.width)//2,(128-r.height)//2));f.save(O/(i['id']+'.png'))
