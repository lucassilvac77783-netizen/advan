# compara.py ic2.json FOLHA PASTA_FOTOS PASTA_ICONES SAIDA: foto do jogo | ícone grande | ícone no tamanho da mochila
import json,sys
from PIL import Image,ImageDraw,ImageFont
J,N,F,I,O=sys.argv[1:6];L=sorted([i for i in json.load(open(J)) if i['pr']==N],key=lambda i:i['pos']);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13);R=Image.LANCZOS
z=Image.new('RGB',(4*400,(len(L)+3)//4*195),'#174743');d=ImageDraw.Draw(z)
for n,i in enumerate(L):
    x,y=n%4*400,n//4*195
    for p,t,dx,dy in((f'{F}/{i["id"]}.png',160,4,4),(f'{I}/{i["id"]}.png',160,170,4),(f'{I}/{i["id"]}.png',38,345,65)):
        if t==38:d.rectangle((x+332,y+52,x+395,y+115),fill='#0d2f2d',outline='#1d1420',width=2)
        m=Image.open(p).convert('RGBA').resize((t,t),R);z.paste(m,(x+dx,y+dy),m)
    d.text((x+8,y+170),i['nome'],font=f,fill='#f6efdc')
z.save(O)
