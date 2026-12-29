# monta as folhas 06 em diante com as fotos do modelo do jogo. Uso: folhas.py ic2_velho.json PASTA_FOTOS SAIDA ic2.json
import json,sys,pathlib
from PIL import Image,ImageDraw,ImageFont
V,F,O,N=sys.argv[1:5];F=pathlib.Path(F);O=pathlib.Path(O);L=json.load(open(V));arm=[i for i in L if 'armas' in i['pr']];peca=[i for i in L if 'armaduras' in i['pr']];ch=[i for i in arm if i['id'] not in('espada','martelo','manopla','cajado')]
NT=['de treino','de ferro','de aço','de prata viva','de folha-lua','de mithril','de adamantina'];T=[('espada','Espada'),('martelo','Martelo'),('manopla','Manopla'),('cajado','Cajado')];com=lambda t,n:{'id':f'{t[0]}_{n}','nome':f'{t[1]} {NT[n]}','cat':'Arma comum','cores':[]}
fs=[('armas_de_chefe',ch[:16]),('armas_de_chefe_mithril_adamantina',ch[16:]+[com(t,5) for t in T]+[com(t,6) for t in T]+[com(T[2],4)]),('armas_comuns',[com(t,n) for t in T for n in range(4)])]+(lambda t:[('armaduras',[i for i in peca[:16] if not i['id'].startswith('bracos')]),('bracos',t['bracos'][:16]),('elmos',t['elmo'][4:]+[dict(i) for i in t['bracos'] if i['id']=='bracos_escama']),('peitorais',t['peitoral'][4:]+t['bracos'][16:17]),('caneleiras',t['grevas'][4:]+t['bracos'][17:])])({k:[i for i in peca if i['id'].startswith(k)] for k in('elmo','peitoral','bracos','grevas')})
fora=[i for i in L if 'armas' not in i['pr'] and 'armaduras' not in i['pr']];novo=[i for i in fora if i['pr'][:8]<='Folha_05'];fo=lambda t:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',t)
for d in('para_redesenhar','com_nomes'): (O/d).mkdir(parents=True,exist_ok=True)
for q,(nome,its) in enumerate(fs):
    pr=f'Folha_{q+6:02d}_{nome}';C=400;a=Image.new('RGB',(C*4,C*4),'#8fa39a');b=Image.new('RGB',(C*4,C*4+60),'#174743');d=ImageDraw.Draw(b);d.text((20,14),pr.replace('_',' '),font=fo(28),fill='#f6efdc')
    for k,i in enumerate(its):
        x,y=k%4*C,k//4*C;m=Image.open(F/(i['id']+'.png')).convert('RGBA');g=m.resize((330,330),Image.LANCZOS);a.paste(g,(x+35,y+35),g);g=m.resize((300,300),Image.LANCZOS);b.paste(g,(x+50,y+70),g);t=f"{k+1}. {i['nome']}";z=20
        while d.textlength(t,font=fo(z))>C-16:z-=1
        d.text((x+C/2,y+392),t,font=fo(z),fill='#f6efdc',anchor='mm');novo.append({**i,'pr':pr,'pos':k+1})
    a.save(O/'para_redesenhar'/(pr+'.png'));b.save(O/'com_nomes'/(pr+'.png'));print(pr,len(its))
json.dump(novo,open(N,'w'),ensure_ascii=False)
