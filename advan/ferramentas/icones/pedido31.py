# monta o pacote de pedidos de desenho (habilidades, pets, interface e peças do HUD). Uso: pedido31.py SAIDA [PRINT_DO_JOGO.png]
import sys,pathlib,shutil
from PIL import Image,ImageDraw,ImageFont
A=pathlib.Path(__file__).resolve().parents[2];O=pathlib.Path(sys.argv[1]);O.mkdir(parents=True,exist_ok=True)
fo=lambda t:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',t)
ESTILO='''Siga o mesmo estilo da imagem ESTILO.png (são ícones já aprovados do meu jogo): fantasia medieval, pintado à mão, levemente cartoon, contorno definido e escuro na cor #1d1420, sombreamento suave e fosco, pouco brilho, luz do alto à esquerda.
Fundo transparente de verdade. Sem texto, sem números, sem moldura, sem quadrado atrás do desenho, sem brilho em volta e sem sombra no chão.
Cada desenho fica no centro do seu quadrado, com espaço livre em volta, sem encostar no vizinho. Todos com o mesmo tamanho aparente.
Os ícones aparecem no jogo com uns 34 pixels: uma forma só, grande e simples, reconhecida de longe. Nada de cenário nem de detalhe miúdo.'''
def grade(n): return {16:('4 colunas por 4 linhas','quadrada, 1024x1024'),12:('4 colunas por 3 linhas','deitada, 1536x1152'),8:('4 colunas por 2 linhas','deitada, 1536x768')}[n]
H=lambda titulo,cor,its:(titulo,cor,its)
hab=[
('H1_fogo_mana_externa','Magias de fogo lançadas de longe. Cores: laranja, vermelho, amarelo e carvão escuro. O magma é vermelho-escuro com rocha preta rachada; a explosão é amarelo-claro com fumaça.',[
('hb_bola','Bola de Fogo','explode no primeiro inimigo que encontra','uma única bola de fogo grande, voando para a direita, com cauda curta de chamas'),
('hb_dupla','Bola Dupla','duas bolas menores que perseguem o inimigo','duas bolas de fogo pequenas, com as caudas curvas se cruzando como um laço'),
('hb_lanca','Lança Ardente','um risco de fogo que atravessa todos','uma lança feita de fogo, na diagonal, com a ponta em cima à direita'),
('hb_chuva','Chuva de Brasas','nove brasas caem do céu','três pedras em brasa caindo na diagonal, cada uma com seu rastro'),
('hb_tapete','Tapete de Chamas','deixa o chão queimando','um círculo de chão rachado visto de cima, inclinado, com chamas baixas por cima'),
('hb_muro','Muro de Fogo','uma parede de chamas que ninguém passa','uma parede larga e alta de chamas, com o topo reto em pontas, como uma cerca'),
('hb_roda','Roda de Fogo','redemoinho que puxa os inimigos para o meio','uma espiral de fogo vista de cima, com o centro escuro'),
('hb_escudo','Escudo de Brasa','segura dano e empurra quem está colado','um escudo de madeira e ferro com a borda pegando fogo'),
('hb_passo','Passo em Chamas','avança depressa e deixa um rastro que queima','uma bota de couro correndo, com chamas saindo do calcanhar'),
('hb_teimosa','Brasa Teimosa','o que você queima continua queimando mais','um pedaço de carvão rachado, aceso por dentro, com uma chaminha em cima'),
('hb_poca','Poça de Magma','o chão vira magma e prende o passo','uma poça redonda de magma com duas bolhas, borda de rocha preta'),
('hb_rocha','Rocha Derretida','pedra em brasa, lenta e pesada, que estoura','uma pedra preta e redonda, toda rachada, com magma nas rachaduras e pingando'),
('hb_erupcao','Erupção','colunas de magma sobem debaixo dos inimigos','três colunas de magma jorrando do chão, a do meio mais alta'),
('hb_estalo','Estalo','o ar explode em cima do alvo','uma explosão em forma de estrela pontuda, amarela por dentro e laranja por fora'),
('hb_fila','Fila de Estouros','cinco explosões em linha','três explosões redondas em fila na diagonal, crescendo da esquerda para a direita'),
('hb_polvora','Pólvora no Ar','inimigo que cai explode e machuca os outros','um barrilzinho de pólvora com o pavio aceso'),
]),
('H2_fogo_mana_interna','Golpes de fogo dados com o corpo. Mesmas cores da folha H1. Quando houver mão ou punho, use luva de couro escuro, para não ter cor de pele.',[
('hb_punho','Punho em Brasa','avança e solta uma explosão curta','um punho fechado de luva, de frente, com chamas em volta dos dedos'),
('hb_arco','Arco em Chamas','um golpe largo que varre a frente','um corte em meia-lua feito de fogo, grosso no meio e fino nas pontas'),
('hb_socos','Socos em Brasa','sete golpes seguidos','três punhos de luva, um atrás do outro, cada um com um risco de fogo'),
('hb_coracao','Coração Vulcânico','junta calor no peito e explode em volta','um coração de rocha preta com rachaduras de magma, soltando chamas em cima'),
('hb_pisao','Pisão em Brasa','atordoa em volta e deixa o chão queimando','uma bota pisando com força, chão rachado e fogo dos dois lados'),
('hb_corrente','Corrente Quente','gira e puxa os inimigos para perto','uma corrente de ferro em brasa formando um círculo, com um gancho na ponta'),
('hb_grito','Grito de Cinza','joga todos para longe','um elmo de boca aberta gritando, com três ondas de cinza saindo para a direita'),
('hb_sangue','Sangue Quente','mais dano, mais velocidade, golpes que queimam','uma gota vermelha grande com uma chama acesa dentro'),
('hb_pele','Pele de Brasa','menos dano recebido, e quem bate se queima','um peitoral de placas escuras rachadas, com brilho de brasa entre as placas'),
('hb_folego','Fôlego de Forja','mais vida e mais dano, sempre','um fole de ferreiro soprando uma chama'),
('hb_derretido','Soco Derretido','avança e larga magma no lugar do golpe','um punho de luva coberto de magma escorrendo'),
('hb_lava','Passo de Lava','atravessa os inimigos e deixa um rio de lava','uma pegada de bota cheia de lava, com um rio de lava saindo dela'),
('hb_montanha','Montanha Acesa','salta, cai com tudo e abre um vulcão','um vulcão pequeno em erupção, com o topo rachado'),
('hb_soco','Soco Estouro','o punho explode ao encostar','um punho de luva saindo do meio de uma explosão em estrela'),
('hb_salto','Salto Estourado','uma explosão joga você para a frente','uma bota no ar com uma explosão redonda embaixo e uma seta curva subindo'),
('hb_ossos','Pólvora nos Ossos','inimigo que cai explode','um osso com o pavio aceso numa ponta, amarrado com corda, com faíscas'),
]),
('H3_agua_e_terra','Os itens 1 a 6 são de água: azul, azul-claro e espuma branca. Os itens 7 a 12 são de terra: marrom, ocre e pedra cinza, com um pouco de musgo.',[
('hb_mare','Golpe de Maré','golpe que empurra quem está na frente','um punho de luva saindo de dentro de uma onda'),
('hb_fluente','Corpo Fluente','cura e deixa a esquiva mais rápida','uma gota de água com uma cruz de cura branca dentro, e um anel de água girando em volta'),
('hb_redemoinho','Redemoinho','gira puxando os inimigos','um redemoinho de água visto de cima, com o centro escuro'),
('hb_lanca_agua','Lança d\'Água','atravessa vários inimigos','uma lança feita de água, na diagonal, com a ponta em cima à direita e gotas atrás'),
('hb_nevoa','Névoa que Cura','névoa em volta que cura aos poucos','uma nuvem baixa azul-clara com um coração verde no meio'),
('hb_onda','Onda Gigante','uma parede de água leva todo mundo','uma onda enorme quebrando, com a crista de espuma'),
('hb_pisao_terra','Pisão','racha o chão em volta e atordoa','uma bota pisando no chão de pedra, com rachaduras saindo para os lados'),
('hb_pele_pedra','Pele de Pedra','recebe muito menos dano','um braço dobrado mostrando o músculo, todo feito de pedra cinza'),
('hb_queda','Queda da Montanha','salta e cai com o peso de um morro','uma montanha pontuda de cabeça para baixo caindo, com riscos de queda em cima'),
('hb_estilhacos','Estilhaços','cinco pedras afiadas em leque','cinco lascas de pedra pontudas abertas em leque'),
('hb_casulo','Casulo de Rocha','um escudo de pedra segura o dano','um escudo feito de blocos de pedra encaixados, com um pouco de musgo'),
('hb_terremoto','Terremoto','o chão treme e derruba quem está em cima','um pedaço de chão partido ao meio por uma rachadura em zigue-zague, com os lados desnivelados'),
]),
('H4_vento_e_supremos','Os itens 1 a 6 são de vento: verde-água claro, branco e cinza-azulado. Os itens 7 e 8 são os golpes supremos: ouro, branco quente e laranja, os mais imponentes de todos.',[
('hb_cortante','Passo Cortante','atravessa os inimigos cortando todos','uma espada na horizontal com três riscos de vento atrás'),
('hb_leves','Pés Leves','corre e ataca muito mais rápido','uma bota com uma asinha branca no calcanhar'),
('hb_cem','Cem Golpes','uma chuva de golpes','um punho de luva grande na frente e vários punhos de vento atrás, abertos em leque'),
('hb_laminas','Lâminas de Vento','três cortes de ar que procuram os inimigos','três meias-luas de vento, uma atrás da outra'),
('hb_rajada','Rajada','empurra tudo à frente','um sopro de vento em três faixas que se enrolam na ponta, indo para a direita'),
('hb_tornado','Tornado','anda para a frente sugando os inimigos','um tornado inteiro, largo em cima e fino embaixo, com duas folhas girando'),
('hb_sol','Sol de Bolso','um sol pequeno cai do céu','um sol redondo e pesado, com chamas em volta como pétalas, caindo'),
('hb_estrela','Coração de Estrela','você vira um sol','um coração dourado no centro de uma estrela de fogo de oito pontas'),
]),
]
pets=[
('P1_pets_comuns',['galinha:Galinha','gato:Gato','cachorro:Cachorro','ponei:Pônei','cavalo:Cavalo','lagarto:Lagarto bebê','lobo:Lobo','javali:Javali','coelho:Coelho','tartaruga:Tartaruga','raposa:Raposa','coruja:Coruja (na imagem ela está olhando para trás; desenhe o rosto de frente, com olhos grandes e amarelos)','lince:Lince da lua','cervo:Cervo da mata','grifo:Grifo','toupeira:Toupeira']),
('P2_pets_raros_e_dragoes_de_chao',['cabra:Cabra da montanha','morcego:Morcego','urso:Urso','golem:Golem filhote','camelo:Camelo','antilope:Antílope de chifre','panda:Panda-vermelho','pinguim:Pinguim','mariposa:Mariposa da lua','axolote:Axolote','camaleao:Camaleão','fenix:Fênix','terrestre-ataque:Dragão terrestre de ataque','terrestre-defesa:Dragão terrestre de defesa','terrestre-magia:Dragão terrestre de magia','terrestre-velocidade:Dragão terrestre de velocidade']),
('P3_dragoes_e_wyverns',[f'{b}-{e}:{n} {m}' for b,n in (('dragao','Dragão'),('wyvern','Wyvern')) for e,m in (('fogo','de fogo'),('agua','de água'),('terra','de terra'),('vento','de vento'))])]
inter=[
('I1_botoes_do_jogo','Símbolos dos botões. Use ouro velho fosco, creme e madeira escura, menos onde eu pedir outra cor.',[
('menu','Menu','abre o menu','três barras horizontais grossas de ouro velho, com as pontas arredondadas'),
('esquiva','Esquivar','rolar para o lado','uma bota de couro com uma seta curva dourada por cima, indo para a direita'),
('pulo','Pular','sair da água','uma seta grossa dourada para cima, saindo de um respingo de água'),
('sobe','Subir','voar mais alto','uma asa branca apontando para cima com uma seta dourada para cima'),
('desce','Descer','voar mais baixo','uma asa branca apontando para baixo com uma seta dourada para baixo'),
('mao','Usar','pegar ou mexer em algo','uma mão aberta de luva de couro'),
('cavalo','Chamar a montaria','chama o animal de montar','uma ferradura de ferro com pregos dourados'),
('cadeado','Fechado','ainda não liberado','um cadeado de ferro com fechadura dourada'),
('casa','Casa','casa própria','uma casinha medieval de telhado vermelho'),
('bau','Baú','guardar coisas','um baú de madeira fechado com tiras de ferro'),
('picareta','Picareta','minerar','uma picareta na diagonal, cabo embaixo à esquerda'),
('carta','Carta','recado','uma carta fechada com lacre vermelho'),
('gira','Girar','virar o personagem','uma seta dourada em círculo, quase fechada'),
('x','Fechar','fechar a janela','um X grosso vermelho-escuro com borda dourada'),
('rosto','Rosto','mudar o rosto','uma máscara de teatro creme, neutra, de frente'),
('dado','Sortear','aparência ao acaso','um dado creme com pontos escuros, em três quartos'),
]),
('I2_personagem_e_atributos','Símbolos da tela do personagem.',[
('musculo','Força','atributo','um braço forte dobrado com braçadeira de couro'),
('bota','Agilidade','atributo','uma bota de couro com fivela dourada, de lado'),
('escudo','Defesa','atributo','um escudo redondo de madeira com aro de ferro'),
('espinho','Espinhos','devolve dano','três espinhos de ferro saindo de uma placa'),
('eco','Recarga','habilidades voltam mais rápido','uma ampulheta com um anel azul girando em volta'),
('estrela','Destaque','ponto novo ou especial','uma estrela dourada de cinco pontas, grossa'),
('olho','Mostrar','a peça aparece no corpo','um olho aberto, íris verde, contorno grosso'),
('olho_fechado','Esconder','a peça não aparece no corpo','o mesmo olho fechado, só a pálpebra e os cílios'),
('camisa','Só a roupa','esconder a armadura','uma túnica de pano creme com cordão no peito'),
('armadura','Mostrar armadura','voltar a mostrar','um peitoral de aço fosco'),
('cabelo','Cabelo','mudar o cabelo','um pente de madeira com uma mecha de cabelo castanho'),
('pessoa','Corpo','mudar o corpo','um busto de pessoa em silhueta creme, sem rosto'),
('interna','Mana interna','força que fica no corpo','uma silhueta creme de pessoa com uma chama azul no peito'),
('externa','Mana externa','força lançada para fora','uma mão aberta de luva soltando uma esfera azul'),
('magma','Magma','elemento','uma gota grossa de magma com pedaços de rocha preta'),
('explosao','Explosão','elemento','um estouro amarelo em estrela com fumaça atrás'),
])]
L=['ORDEM DOS PEDIDOS','','Para cada folha, mande ao ChatGPT o texto e as imagens indicadas no começo dele. Uma folha por mensagem.','Não precisa dar nome aos arquivos que ele devolver: é só me mandar.','']
def pedido(nome,anexos,corpo):
    (O/(nome+'.txt')).write_text('ANEXE: '+', '.join(anexos)+'\n(copie só o que está abaixo desta linha)\n--------------------------------------------\n'+corpo+'\n');L.append(f'{nome}.txt  ->  anexe {", ".join(anexos)}')
def lista(its): return '\n'.join(f'{i+1}. {n} ({q}): {d}.' for i,(_,n,q,d) in enumerate(its))
for nome,cor,its in hab:
    g,t=grade(len(its));pedido(nome,['ESTILO.png'],f'Desenhe uma folha com {len(its)} ícones de habilidades para o meu jogo, o Advan, um RPG de fantasia.\nGrade de {g}, imagem {t}, um ícone por quadrado, na ordem da lista: da esquerda para a direita, de cima para baixo.\n{cor}\nO parêntese diz o que a habilidade faz; depois dos dois pontos está o que desenhar.\n\n{lista(its)}\n\n{ESTILO}')
for nome,its in pets:
    its=[i.split(':') for i in its];n=len(its);g,t=grade(n);C=384;R=n//4;a=Image.new('RGB',(C*4,C*R),'#8fa39a');d=ImageDraw.Draw(a)
    for k,(i,_) in enumerate(its):
        m=Image.open(A/f'wiki/img/p-{i}.webp').convert('RGBA');m.thumbnail((C-24,C-24),Image.LANCZOS);x,y=k%4*C,k//4*C;a.paste(m,(x+(C-m.width)//2,y+(C-m.height)//2),m)
        if k%4: d.line((x,y,x,y+C),fill='#1d1420',width=3)
        if k>3: d.line((x,y,x+C,y),fill='#1d1420',width=3)
    a.save(O/(nome+'.png'));ex='\nOs dragões têm quatro patas e asas; os wyverns têm só duas patas, focinho mais fino e a asa no lugar do braço. Na cabeça, mostre um pedaço da asa atrás do pescoço. O elemento tem de ser reconhecido pela cor.' if n==8 else ''
    pedido(nome,['ESTILO.png',nome+'.png'],f'Desenhe uma folha com {n} retratos de bichos de estimação para o meu jogo, o Advan, um RPG de fantasia. A imagem {nome}.png mostra como cada bicho é no jogo.\nGrade de {g}, imagem {t}, um bicho por quadrado, na mesma ordem dela.\nDesenhe só a cabeça e um pouco do pescoço, em três quartos, virada para a direita, com expressão viva. Mantenha as cores, os chifres, as orelhas e as marcas de cada um.{ex}\n\n'+'\n'.join(f'{k+1}. {q}' for k,(_,q) in enumerate(its))+f'\n\n{ESTILO}')
for nome,cor,its in inter:
    g,t=grade(len(its));pedido(nome,['ESTILO.png'],f'Desenhe uma folha com {len(its)} ícones de interface para o meu jogo, o Advan, um RPG de fantasia.\nGrade de {g}, imagem {t}, um ícone por quadrado, na ordem da lista: da esquerda para a direita, de cima para baixo.\n{cor}\n\n{lista(its)}\n\n{ESTILO}')
base='''Materiais: madeira escura e fosca, ouro velho gasto e ferro escuro, iguais aos da imagem TELA_PERSONAGEM.png. Pintado à mão, contorno #1d1420, sombreamento suave e fosco, pouco brilho, luz do alto à esquerda.
Fundo transparente de verdade. Sem texto, sem letras, sem números, sem sombra no chão. As peças não se encostam.
Vistas exatamente de frente, sem inclinação. São peças finas: elas ficam na frente do jogo e não podem pesar.'''
an=['TELA_DO_JOGO.png','TELA_PERSONAGEM.png']
pedido('U1_pecas_redondas_e_bussola',an,f'''Desenhe seis peças do painel do meu jogo, o Advan, um RPG de fantasia. TELA_DO_JOGO.png mostra como o painel é hoje.
Imagem deitada, 1536x1024, grade de 3 colunas por 2 linhas, uma peça por espaço, nesta ordem:

1. Moldura redonda de botão: um aro fino de ouro velho com quatro rebites. O MEIO FICA VAZIO E TRANSPARENTE.
2. Medalhão do nível: um disco redondo de ouro velho com borda de ferro e o centro liso e claro, onde o jogo escreve o número.
3. Aro do minimapa: redondo, de madeira e ouro velho, um pouco mais trabalhado, com uma ponta pequena no alto. O MEIO FICA VAZIO E TRANSPARENTE.
4. Mostrador da bússola: disco de pergaminho com aro de latão gasto e, no centro, uma rosa dos ventos de oito pontas bem apagada. Deixe livre uma faixa larga perto do aro, onde o jogo escreve as letras. SEM NENHUMA LETRA e sem ponteiro.
5. Ponteiro da bússola, sozinho: na vertical, ponta de cima vermelha e ponta de baixo azul-ferro, com um pino de latão no meio. Perfeitamente reto e simétrico.
6. Placa quadrada do botão de menu: madeira escura com cantos de ouro velho e o meio liso.

{base}''')
pedido('U2_barras_e_placas',an,f'''Desenhe quatro peças compridas do painel do meu jogo, o Advan, um RPG de fantasia. TELA_DO_JOGO.png mostra como o painel é hoje.
Imagem deitada, 1536x1024, uma peça por linha, uma embaixo da outra, todas com quase a largura inteira da imagem, nesta ordem:

1. Moldura da barra de vida: comprida e baixa, de ferro escuro com filete de ouro velho e a ponta direita em bico. O MEIO FICA VAZIO E TRANSPARENTE, para o jogo encher de vermelho.
2. Moldura da barra de mana: igual à primeira, mais fina e mais simples, também com O MEIO VAZIO E TRANSPARENTE.
3. Moldura da barra de vida do chefe: a mais imponente, com um crânio de dragão pequeno no centro em cima e pontas de chifre nos dois lados. O MEIO FICA VAZIO E TRANSPARENTE.
4. Placa de aviso: tábua de madeira escura e lisa com cantos de ouro velho, onde o jogo escreve frases como "Falar" e "Abrir".

O corpo das peças tem de ser reto e igual de ponta a ponta, porque o jogo estica o meio. Os enfeites ficam só nas pontas e no centro da terceira.
{base}''')
import json
folhas={n:[i[0] for i in its] for n,_,its in hab+inter};folhas|={n:['pet_'+i.split(':')[0].replace('-','_') for i in its] for n,its in pets};nomes={i[1]:i[0] for _,_,its in hab for i in its}
(pathlib.Path(__file__).parent/'pedido31.json').write_text(json.dumps({'folhas':folhas,'habs':nomes},ensure_ascii=False,indent=0))
am=['espada_3','peitoral_ferro','pocao_vida','cobre','erva','livro','elmo_lobo','coracao','fogo','manopla_2','gema','ovo_dragao'];am=[i for i in am if (A/f'arte/icones/{i}.png').exists()];C=256;e=Image.new('RGB',(C*4,C*((len(am)+3)//4)),'#8fa39a')
for k,i in enumerate(am):
    m=Image.open(A/f'arte/icones/{i}.png').convert('RGBA').resize((220,220),Image.LANCZOS);e.paste(m,(k%4*C+18,k//4*C+18),m)
e.save(O/'ESTILO.png');print(len(am),am)
(O/'LEIA_PRIMEIRO.txt').write_text('\n'.join(L)+'\n')
