// Conversas que continuam: fios da rua, o que você pode perguntar a cada pessoa e o que elas perguntam a você.

/** fios da rua. c: quando cabe. Cada saída tem a reação e o que ainda dá para dizer depois */
import { PESSOAL_U } from './falas_uniao.js';
import { PESSOAL_14, FIOS_14 } from './falas_14.js';
import { PESSOAL_17, FIOS_17 } from './falas_17.js';
import { PESSOAL_18, FIOS_18 } from './falas_18.js';
import { PESSOAL_19, FIOS_19 } from './falas_19.js';
import { PESSOAL_22, FIOS_22 } from './falas_22.js';
import { PESSOAL_23, FIOS_23 } from './falas_23.js';
import { PESSOAL_24 } from './falas_24.js';
import { PESSOAL_25 } from './falas_25.js';
import { PESSOAL_26 } from './falas_26.js';
import { PESSOAL_28 } from './falas_28.js';
import { PESSOAL_29 } from './falas_29.js';
import { PESSOAL_30 } from './falas_30.js';
import { PESSOAL_31 } from './falas_31.js';
import { PESSOAL_32 } from './falas_32.js';
export const FIOS = [
  ...FIOS_14, ...FIOS_17, ...FIOS_18, ...FIOS_19, ...FIOS_22, ...FIOS_23,
  { c: '*', t: 'Você, que anda por aí: é verdade que o mar é salgado?', r: [
    { t: 'É, sim. Muito.|Muito quanto? De sopa ou de lágrima?', r: ['De lágrima.|Tanta gente chorando no mesmo lugar... Vou levar um pano quando for.', 'De sopa.|Então falta só o macarrão! Que desperdício de panela!'] },
    { t: 'Nunca provei.|Nem eu. Vamos combinar: quem for primeiro traz um copo.', r: ['Combinado.|Um copo pequeno. Não quero assustar as plantas.'] },
  ] },
  { c: '*', t: 'Me ajude numa dúvida: se eu pintar a porta de azul, o vizinho pinta a dele também?', r: [
    { t: 'Se ficar bonita, sim.|Então a culpa vai ser minha se a rua inteira ficar azul?', r: ['A culpa e a glória.|A glória eu aceito. A culpa eu divido com o pintor.'] },
    { t: 'Pinte de amarelo.|AMARELO? ...Isso ia dar o que falar por uns três anos.', r: ['É esse o plano.|Você é perigo puro com um pincel. Já vou comprar.'] },
  ] },
  { c: '*', t: 'Escuta, você sabe tirar mancha de amora?', r: [
    { t: 'Com sal e pressa.|Sal eu tenho. A pressa eu tinha na terça, quando manchou.', r: ['E hoje já é quinta.|Então vou dizer que é estampa. Estampa espontânea.'] },
    { t: 'Faça outra do lado.|...De propósito! Aí vira desenho! Isso é genial ou é grave?', r: ['Um pouco dos dois.|São os meus melhores dias, os que são um pouco dos dois.'] },
  ] },
  { c: '*', t: 'Estou decidindo se perdoo o meu irmão. O que você acha?', r: [
    { t: 'O que ele fez?|Comeu a última torta e disse que tinha sido o vento.', r: ['E o vento comeu?|O vento não tem farelo no bigode. Mas ele mentiu tão mal que dá pena.', 'Peça uma torta nova.|Duas. Uma de desculpa e uma de juros. Você nasceu para juiz.'] },
    { t: 'Perdoe logo.|Assim, sem sofrimento? Eu tinha planejado uma semana de silêncio.', r: ['Faça três dias.|Três. É um acordo razoável. Hoje já conta como um.'] },
  ] },
  { c: '*', t: 'Você parece uma pessoa que já caiu num buraco.', r: [
    { t: 'Já, em vários.|E o que se aprende lá embaixo?', r: ['A olhar para cima.|Bonito. Eu só aprendi a gritar. Mas gritei muito bem.', 'Que o buraco é fundo.|HA! Honestidade! Vou escrever numa placa e pôr do lado do buraco.'] },
    { t: 'Isso é um elogio?|É! Quem caiu e está aqui, saiu. Eu só confio em quem saiu.', r: ['Então agradeço.|Agradeça ao buraco. Foi ele que deu a experiência.'] },
  ] },
  { c: '*', t: 'Psiu. Não olhe agora. Aquela pessoa ali está olhando para mim?', r: [
    { t: 'Está.|Meu Deus. E o meu cabelo?', r: ['Perfeito.|Mentira, mas dita com firmeza! Vou lá! Não vou. Vou amanhã.', 'Tem uma folha.|Uma folha charmosa ou uma folha de quem caiu de uma árvore?'] },
    { t: 'Está olhando o pão.|O pão que eu estou segurando? Então já temos assunto!', r: ['Ofereça metade.|Metade do meu pão... Isso sim é amor. Deseje-me sorte.'] },
  ] },
  { c: '*', t: 'Quantos anos você acha que eu tenho?', r: [
    { t: 'Trinta.|TRINTA! Repita isso perto da minha mulher! E do meu joelho!', r: ['E o joelho, quantos tem?|O joelho tem oitenta. Nasceu antes para ir vendo a casa.'] },
    { t: 'Não caio nessa.|Pessoa sábia. A última que respondeu ainda está pedindo desculpas.', r: ['E ela disse quanto?|Acertou. Foi isso que eu não perdoei.'] },
  ] },
  { c: '*', t: 'Se eu lhe der uma carta, você entrega no passado?', r: [
    { t: 'Para quem seria?|Para mim. Diria só: "Compre a casa da esquina. Não case com o Norman."', r: ['E você casou?|Não! Mas foi por pouco! Imagina o susto que eu me economizava!'] },
    { t: 'Não sei ir para lá.|Que pena. Você já foi a tantos lugares que achei que era caminho.', r: ['Se eu achar, aviso.|Avise ontem, se der. Eu espero.'] },
  ] },
  { c: '*', t: 'Preciso de uma opinião de fora: isto na minha mão é um tomate ou uma ameixa?', r: [
    { t: 'Parece um tomate.|Então a minha torta de ameixa de ontem foi uma grande injustiça.', r: ['E alguém reclamou?|Pediram a receita! Agora eu vou ter de mentir com consistência!'] },
    { t: 'É uma ameixa grande.|Ou um tomate modesto. A gente nunca sabe com gente calada.', r: ['Prove.|(morde) ...É uma cebola. Como eu cheguei até aqui?'] },
  ] },
  { c: 'dia', t: 'Ontem eu disse "de nada" antes de a pessoa agradecer. Estou sem dormir.', r: [
    { t: 'E ela agradeceu?|Depois! Mas já não valia! Ficou um "obrigado" sobrando no ar!', r: ['Guarde para outra vez.|Guardei. Tome: de nada. Pronto. Agora você me deve um favor.'] },
    { t: 'Acontece com todos.|Com todos? Com você também?', r: ['Toda semana.|Que alívio. Vou dormir. Boa noite. Ah, não. É dia. Viu? Viu como eu sou?'] },
  ] },
  { c: '*', t: 'Já reparou que ninguém nunca viu o padeiro dormir?', r: [
    { t: 'Ele dorme de dia.|É o que ele diz. E de dia ele está vendendo pão.', r: ['Então são dois.|DOIS padeiros?! ...Isso explica por que às vezes ele me dá bom-dia duas vezes.'] },
    { t: 'Você está vigiando?|Investigando. Vigiar é quando não tem um pãozinho na mão.', r: ['Quero participar.|Terça, cinco da manhã. Venha de escuro. E com manteiga.'] },
  ] },
  { c: '*', t: 'Posso treinar um pedido de desculpas com você?', r: [
    { t: 'Pode começar.|"Desculpe pelo guarda-chuva, pela sua tia e pelo bode." E então?', r: ['Fale mais do bode.|É que eu queria deixar o bode para o fim. Ele é o mais grave.', 'Eu perdoaria.|Perdoaria? Sem ver a tia? Que coração! Vou lá agora, enquanto está quente!'] },
    { t: 'O que você fez?|Não importa. O importante é que foi com um guarda-chuva e sem querer.', r: ['Boa sorte.|Sorte eu tive ontem. Hoje preciso de flores.'] },
  ] },
  { c: '*', t: 'Meu filho me perguntou por que o céu é azul. O que eu digo?', r: [
    { t: 'Porque o verde acabou.|Isso! E gastaram tudo nas árvores! Ele vai adorar!', r: ['E o vermelho?|Economizam para o fim da tarde! Meu Deus, isso explica tudo!'] },
    { t: 'Diga que não sabe.|Eu? Dizer que não sei? ...Dá para fazer isso?', r: ['Aí descobrem juntos.|...Que coisa boa você disse. Vou para casa agora. O céu ainda está aberto.'] },
  ] },
  { c: '*', t: 'O que você leva nessa bolsa que faz tanto barulho?', r: [
    { t: 'Um pouco de tudo.|E tem linha branca? Um queijo? Uma escada?', r: ['A escada não coube.|Sempre é a escada. A gente leva a vida inteira e nunca cabe a escada.'] },
    { t: 'Coisas de monstro.|Dentes? ...São dentes, não são? Eles estão batendo?', r: ['De frio, só.|De FRIO! Os dentes têm frio! Tenha um bom dia, longe, bem longe!'] },
  ] },
  { c: '*', t: 'Aposto uma moeda que você não adivinha o que eu tenho na mão.', r: [
    { t: 'Uma moeda.|...Como?! Era para ser a parte difícil!', r: ['Então ela é minha.|É. Que jogo horrível eu inventei. Quer jogar de novo com um botão?'] },
    { t: 'Nada.|Está vazia! Porque a moeda eu perdi na última aposta! Você é boa companhia!', r: ['Então ninguém paga.|Ninguém paga! Os dois ganharam! É a melhor aposta da semana!'] },
  ] },
  { c: '*', t: 'Você viu passar uma mulher brava com um rolo de massa?', r: [
    { t: 'Vi. Foi por ali.|Então eu vou por aqui. Agradeço muito. A minha vida lhe pertence.', r: ['O que você fez?|Disse que a torta da minha mãe era "interessante". Era a torta dela.'] },
    { t: 'Está atrás de você.|(gira devagar) ...Meu amor! Eu estava justamente elogiando a torta!', r: ['Confirmo tudo.|Ela não acreditou, mas gostou de você. Vai ganhar torta. Desculpe.'] },
  ] },
  { c: '*', t: 'Se um dia você ficar famoso... quer dizer, ficar com fama, vai lembrar de mim?', r: [
    { t: 'Claro que vou.|E do meu nome?', r: ['Você nunca me disse.|...Nunca disse! Dezesseis anos nesta rua e nunca disse! É Gertie. Ou Bert. Escolha, eu atendo aos dois.'] },
    { t: 'Quem é você mesmo?|HA! Já está treinando! Vai longe! Longe e sem mim!', r: ['Brincadeira.|Eu sei. Mas ria menos, que eu quase chorei bonito.'] },
  ] },
  { c: '*', t: 'Me diga uma palavra bonita. Estou colecionando.', r: [
    { t: 'Travesseiro.|Tra-ves-sei-ro. Olha! Já começa a deitar no meio! Essa entra.', r: ['E qual é a sua?|"Almoço." Mas dizem que não é palavra, é obsessão.'] },
    { t: 'Amanhã.|Amanhã... Tem gosto de pão que ainda está no forno. Essa vai para a primeira página.', r: ['Quantas você já tem?|Com a sua, quarenta e duas. Uma é um espirro. Foi um espirro lindo.'] },
  ] },
  { c: 'dia', t: 'O que você comeu hoje? Pergunto porque estou sem ideia para o almoço.', r: [
    { t: 'Pão com queijo.|Clássico! Seguro! E o queijo era de quê?', r: ['De ontem.|Os de ontem são os melhores. Já sabem que a vida é curta.'] },
    { t: 'Ainda nada.|Então estamos empatados e com fome. Isso é uma amizade ou um motim?', r: ['Um motim.|Às cozinhas! Você vai na frente, que tem espada!'] },
  ] },
  { c: 'dia', t: 'Este sol é de verdade ou vai embora assim que eu estender a roupa?', r: [
    { t: 'Vai embora.|Eu sabia. Então vou estender para ele ir, e aí a horta agradece a sombra.', r: ['Isso é sabedoria.|É vingança, meu bem. Mas de longe se parecem muito.'] },
    { t: 'Hoje ele fica.|Promete? Eu tenho sete lençóis e um coração.', r: ['Prometo.|Se chover, eu sei o seu rosto. E ele fica muito bem num cartaz.'] },
  ] },
  { c: 'noite', t: 'Você também acha que as estrelas estão mais baixas hoje?', r: [
    { t: 'Quase dá para pegar.|Se pegar, qual você leva?', r: ['A mais quieta.|Boa escolha. A mais brilhante ia dar trabalho e querer jantar cedo.', 'Nenhuma, elas ficam.|...É. Alguém tem de deixar a luz do corredor acesa.'] },
    { t: 'Você é que cresceu.|A esta idade? Que notícia maravilhosa! Vou me medir na porta!', r: ['Leve um lápis.|Levo. Se for mentira, risco mais alto assim mesmo.'] },
  ] },
  { c: 'noite', t: 'Está sem sono ou está fugindo de alguém?', r: [
    { t: 'Sem sono.|Conte carneiros. Se não der, conte para mim como foi o seu dia. Dá mais sono ainda.', r: ['Matei um goblin.|Está vendo? Já estou bocejando. Funciona sempre. Boa noite.'] },
    { t: 'Fugindo.|De quem?! Não, não me diga. Se eu não sei, eu não gaguejo.', r: ['De uma conta.|Ah. Dessa ninguém foge. Ela sabe o seu nome e usa letra bonita.'] },
  ] },
  { c: 'noite', t: 'Shh. Está ouvindo esse silêncio?', r: [
    { t: 'Estou. É bom.|É caro, sabia? Levou anos para a gente poder ter um desses.', r: ['Então não vou gastar.|...(sorri e aponta a lua com o queixo)'] },
    { t: 'Não ouço nada.|É ISSO! Quer dizer... é isso. Desculpe. Estraguei um pedaço.', r: ['Ainda sobrou muito.|Sobrou. Leve um pouco para casa. Combina com cobertor.'] },
  ] },
  { c: 'chuva', t: 'Se eu ficar parado na chuva, eu cresço?', r: [
    { t: 'Só o cabelo.|Então valeu! Estou precisando! Olhe aqui em cima! Quase um deserto!', r: ['Quer mais água?|Não me empurre! ...Está bem, um pouquinho mais para lá.'] },
    { t: 'Só se for planta.|A minha avó sempre disse que eu era um nabo! Ela SABIA!', r: ['Nabo cresce bem.|Que carinho estranho você tem. Fique! Vamos brotar juntos!'] },
  ] },
  { c: 'chuva', t: 'Você tem um lugar seco aí nesse casaco?', r: [
    { t: 'Tenho um bolso.|Cabe a minha fé? É pequena e está encharcada.', r: ['Cabe, com jeitinho.|Que alívio. Devolva quando abrir o sol. Ela gosta de luz.'] },
    { t: 'Tudo molhado também.|Somos dois peixes, então. Como vai a família? As guelras?', r: ['Tudo nadando.|HA! Agora sim! Já nem estou sentindo a meia! Quase!'] },
  ] },
  { c: 'pet', t: 'E esse bicho do seu lado, ele tem nome?', r: [
    { t: '{pet}.|{pet}! Que nome! Ele escolheu ou foi você?', r: ['Escolhemos juntos.|Assim é que é. O meu cachorro escolheu sozinho. Chama-se Não.', 'Já nasceu com ele.|Dá para ver. Tem cara de {pet} mesmo. Desde a orelha.'] },
    { t: 'Pergunte a ele.|(se abaixa) Como você se chama? ...Ele me cheirou. Isso é um "prazer" ou um "sal"?', r: ['É um "prazer".|O prazer é meu! Pode cheirar de novo! Ninguém me cumprimenta assim há anos!'] },
  ] },
  { c: 'pet', t: 'Ele obedece, esse seu {especie}?', r: [
    { t: 'Sempre.|Sempre? Nem a minha mão me obedece sempre.', r: ['Quase sempre.|Agora sim! "Quase" é onde mora o amor. E o tapete destruído.'] },
    { t: 'Eu é que obedeço.|Finalmente alguém com coragem de dizer! Aqui em casa quem manda é uma tartaruga.', r: ['E ela é brava?|Ela é PACIENTE. É muito pior.'] },
  ] },
  { c: 'par', t: 'E como vai {par}? Faz tempo que não vejo vocês dois brigando por causa de pão.', r: [
    { t: 'Vai muito bem.|E quem ficou com a ponta do pão?', r: ['A gente divide.|Dividem a PONTA? Isso não é casamento, isso é um tratado de paz.'] },
    { t: 'Ganhei a última.|Ganhou o pão e vai perder o cobertor. É a lei. Boa noite adiantada.', r: ['Já perdi.|HA! Então está tudo certo naquela casa. Mande um abraço.'] },
  ] },
  { c: 'humano', t: 'Meu avô odiava elfo. O meu neto quer ser elfo. O que é que eu digo no jantar?', r: [
    { t: 'Passe a salada.|Só isso? ..."Passe a salada." Não é que serve para os dois?', r: ['Serve para quase tudo.|Vou bordar num pano. E pendurar bem em cima do velho.'] },
    { t: 'Que os dois comam.|É. De boca cheia ninguém odeia direito.', r: ['E faça sobremesa.|Aí é paz armada! Com pudim! Você devia trabalhar no palácio!'] },
  ] },
  { c: 'humano', t: 'Dizem que antes da guerra os quatro povos dançavam na mesma festa. Você acredita?', r: [
    { t: 'Acredito.|E quem levava o tambor? Disso ninguém fala. Se eu souber quem levava, eu vou buscar.', r: ['Os anões, aposto.|Só podia! E os elfos reclamando do volume! Que saudade do que eu nem vi!'] },
    { t: 'Vão dançar de novo.|Você diz isso com uma cara... Vou engraxar o sapato. Só por garantia.', r: ['Guarde-me uma dança.|Guardo! Aviso que eu piso! Mas piso com muita diplomacia!'] },
  ] },
  { c: 'elfo', t: 'É verdade que os humanos comemoram cada ano que fazem?', r: [
    { t: 'Com bolo e tudo.|Todo ano? O MESMO aniversário? E não ficam cansados?', r: ['Bolo não cansa.|...Quatrocentos e doze bolos. Eu perdi quatrocentos e doze bolos. Preciso me sentar.'] },
    { t: 'Tem velas também.|Põem FOGO na comida para comemorar que estão mais velhos. Vocês são um povo destemido.', r: ['E a gente sopra.|E apagam! Que lição! Que lição magnífica! Posso contar isso no outono?'] },
  ] },
  { c: 'elfo', t: 'Quanto tempo você vai ficar?', r: [
    { t: 'Uns dias.|Uns dias... Eu demoro isso para dizer bom-dia direito.', r: ['Então diga já.|Bom... (olha as folhas, pensa) ...dia. Pronto. Foi corrido, mas foi de coração.'] },
    { t: 'Até conhecer tudo.|Tudo? Eu moro aqui há duzentos anos e ontem descobri um degrau.', r: ['Mostre o degrau.|Você quer VER? Ninguém nunca quis ver! É por aqui! Devagar, que é a graça!'] },
  ] },
  { c: 'elfo', t: 'O que a sua gente faz quando está triste?', r: [
    { t: 'Come.|Nós também! Só que chamamos de "contemplar a colheita".', r: ['É a mesma coisa.|É. Passei anos achando que éramos profundos. Era fome.'] },
    { t: 'Canta alto.|Alto? Para que todos ouçam?', r: ['Para não ficar só.|...Ah. Nós cantamos baixo para não incomodar. Talvez estivéssemos fazendo ao contrário.'] },
  ] },
  { c: 'anao', t: 'Você bebe ou só carrega a caneca para fazer bonito?', r: [
    { t: 'Bebo devagar.|DEVAGAR?! A cerveja envelhece, sabia? Na caneca! Na sua frente! Coitada!', r: ['Ela não reclamou.|Porque é educada! É de Nevrak! Por dentro ela está gritando!'] },
    { t: 'Desafio você.|(silêncio) ...Alguém segure o meu martelo. ALGUÉM SEGURE O MEU MARTELO!', r: ['Era de leite.|LEITE?! ...Está bem. Mas de quem é a cabra? Porque com a da vizinha eu não brinco.'] },
  ] },
  { c: 'anao', t: 'Ei! Responda: a melhor sopa é a grossa ou a rala?', r: [
    { t: 'A grossa.|A que a colher fica EM PÉ! Gente boa! Família! Sente em qualquer mesa desta rua!', r: ['E se cair a colher?|Então não é sopa, é chuva. E quem fez vai ouvir.'] },
    { t: 'A rala.|RALA. Eu tenho pena. Não raiva. Pena. O que fizeram com você?', r: ['Era brincadeira.|(põe a mão no peito) Não se faz isso. Eu já ia chamar o Skapti.'] },
  ] },
  { c: 'anao', t: 'Quantos martelos você tem em casa?', r: [
    { t: 'Nenhum.|Nenhum. E pendura quadro com quê? Com ESPERANÇA?', r: ['Com muita.|...Leve este. Não. Este é do meu avô. Leve o meu afeto. E compre um martelo.'] },
    { t: 'Um só.|Um é começo! E ele tem nome?', r: ['Ainda não tem.|Não me admira que ele não obedeça! Dê um nome curto, que é para gritar na hora do dedo!'] },
  ] },
  { c: 'mina', t: 'Você que vem de fora: ainda tem cor no mundo?', r: [
    { t: 'Tem muita.|Diga uma. Uma que eu não veja aqui.', r: ['Verde de folha nova.|...Folha nova. (fecha os olhos) Isso me dura até sexta.', 'O azul do mar.|Dizem que não acaba. Um azul que não acaba. E eu aqui achando a segunda-feira comprida.'] },
    { t: 'Aqui também tem.|Tem? Onde?', r: ['No canário.|...Amarelo. É mesmo. Está tão perto que eu parei de contar. Boa, essa.'] },
  ] },
  { c: 'porto', t: 'O que você prefere: chegar ou partir?', r: [
    { t: 'Chegar.|Então tem alguém esperando. Ou uma cama. Os dois são bons portos.', r: ['Os dois.|Olha só! Sorte grande! Não solte a corda, hein?'] },
    { t: 'Partir.|Ah, sangue de sal! E o que você faz com a saudade?', r: ['Levo na mala.|Ela pesa menos que panela e esquenta melhor. Boa viagem, quando for.'] },
  ] },
];

/** 'pergunta|resposta|você>resposta|você>resposta' */
import { PESSOAL_L } from './falas_reino_lagarto.js';
export const PESSOAL = {
  ...PESSOAL_L, ...PESSOAL_U,
  bruna: [
    'Por que você abriu uma academia?|Porque na guerra eu carregava ferido e pensava: se TODO MUNDO fosse forte, sobrava gente para carregar a sopa!|E funcionou?>Funcionou! Ontem o carteiro carregou a sopa, a mesa e a dona da mesa!|Quantos você carregou?>Parei de contar no dia em que carreguei um que ria. Era bom sinal. Aí eu passei a contar risada.',
    'Alguém já ganhou de você no braço?|NUNCA! Uma vez empatei! Com uma porta! A porta era de cofre!|E a revanche?>Marcada! Ela é que não aparece! Porta medrosa!|Você deixaria alguém ganhar?>...Só uma pessoa. E ela teria de ganhar DE VERDADE! Eu não minto com o braço!',
  ],
  caelum: [
    'Faz tempo que você toca aqui?|Desde que a praça era um buraco de bomba. A acústica era melhor. O público, mais desesperado.|E o que você tocava?>Qualquer coisa que tampasse o silêncio. Uma senhora dançou descalça nos cacos. Nunca mais toquei tão bem.|Você sente falta?>Do buraco, não. De quando ninguém reparava na gola torta, talvez.',
    'Por que violino?|Porque ele também parece prestes a chorar e, na maioria dos dias, não chora.|E nos outros dias?>Nos outros a gente se reveza. É uma boa parceria.|Você toca outra coisa?>Toco campainha. Muito mal. Sempre fujo antes de abrirem.',
  ],
  zarra: [
    'Qual foi o chapéu mais difícil?|O vinte e nove. Era um bicho que imitava voz. Imitou a da minha mãe. Errou. Ela nunca disse "por favor".|E como você acertou?>Pedi que repetisse. Ela também nunca repete.|Você ainda usa esse?>Só quando tenho saudade dela. Não conte.',
    'Por que você veio para um lugar frio?|Na minha terra não tem árvore. Queria saber como é uma coisa ficar parada cem anos e não ter medo.|E descobriu?>Descobri que faz barulho à noite. De dia ela finge.|Pensa em voltar?>Penso. Aí chove, alguém me dá sopa, e eu penso amanhã.',
  ],
  edmund: [
    'Por que você virou médico?|Meu irmão caiu de uma árvore e eu sabia onde ficava o hospital. Uma coisa levou à outra.|E o irmão?>Está ótimo. É lenhador. Ele diz que foi vingança.|Você se arrepende?>Às quatro da manhã, sim. Às quatro e dez alguém respira de novo e eu esqueço.',
    'Quando você descansa?|Entre "próximo" e "entre". Cabe uma piscada. Com treino, duas.|Isso não faz mal?>Faz. Eu me receitaria repouso, mas sou um péssimo paciente.|Quer que eu vigie a porta?>...Por dez minutos? Você acaba de curar a primeira pessoa do dia.',
  ],
  nell: [
    'Qual é o segredo do ensopado?|O segredo é não perguntar. O segundo segredo é cebola.|E o terceiro?>O terceiro fugiu da panela ontem. Se vir, traga de volta.|Aceita um elogio?>Aceito. Ponha ali do lado do sal, que está faltando também.',
    'Você sempre morou em Cinzal?|Nasci atrás deste balcão. Literalmente. Atrás. O turno da tarde esperou.|E nunca quis sair?>Quis. Cheguei até a curva. Lembrei que tinha deixado o fogo aceso. Faz vinte anos.|Do que você mais gosta aqui?>Das seis da tarde. Quando todas as cadeiras enchem, eu respiro.',
  ],
  hargrave: [
    'O que a Companhia faz, afinal?|A Companhia cuida. Fornece. Desconta. Nessa ordem, em geral.|E quem cuida da Companhia?>Eu. Sozinho. Com três canetas. Não diga a ninguém que uma está seca.|Os mineiros concordam?>Está no contrato que concordam. Página nove. ...Vou reler a página nove.',
    'Por que tanto cuidado com o colarinho?|Meu pai saiu da mina preto e entrou no caixão preto. Eu prometi a ele um colarinho branco.|Ele ficaria orgulhoso.>...Ele perguntaria quanto eu pago aos outros pais. Bom dia. Tenho papéis.|Quantas vezes já lavou hoje?>Quatro. A quinta é por superstição.',
  ],
  hettie: [
    'Como se treina um canário?|Não se treina. Pede-se. Eu canto, ele corrige.|E você canta bem?>O Prefeito diz que não. Mas ele foi eleito por ser o único que quis.|Algum já salvou alguém?>Todos. O de 1201 salvou quarenta e dois homens. Tem uma cruzinha no quintal. Pequena. Do tamanho certo.',
    'Por que você só usa preto?|Porque não preciso escolher. Aos vinte anos eu escolhia. Gastei toda a escolha lá.|E escolheu bem?>Escolhi três vezes o mesmo homem. Ele era distraído, precisou de três pedidos.|Ficaria bem de amarelo.>Atrevimento! ...Amarelo-canário?',
  ],
  tibbs: [
    'O que você quer ser?|Padeiro! Ou nuvem! Mas nuvem não ganha nada!|E que pão você faria?>Um do tamanho da rua! Todo mundo comia andando até se encontrar no meio!|Nuvem ganha chuva.>É MESMO! Vou pensar de novo! Ninguém tinha me falado da chuva!',
    'E a escola?|Tem três alunos e uma lousa! A lousa é branca e a gente escreve de carvão! Sou o melhor em escrever e o pior em limpar!|O que você aprendeu hoje?>Que o mundo é redondo! E que o Jimmy não acredita!|Quem ensina?>A Nell. Quando o ensopado deixa. Então mais às terças.',
  ],
  ugarte: [
    'Como é trabalhar com tanto calor?|Calor é um colega. Chega cedo, fala alto e nunca falta. Já trabalhei com gente pior.|E o frio?>O frio é o cobrador. Aparece quando a gente para.|Já se queimou feio?>Uma vez. No gelo. Estava de férias. Nunca mais tirei férias.',
    'Você tem família na montanha?|Um irmão. Haldor. Escrevo todo mês. Três palavras. Quatro seria sentimental.|E o que ele responde?>"Bom. Aqui também." Leio umas dez vezes. Tem muita coisa ali dentro.|Mande um abraço nele.>Um abraço... São duas palavras. Cabe. Vou pensar no mês que vem.',
  ],
  maren: [
    'E o seu marido?|Foi buscar lenha do outro lado. Faz dezessete anos. A lenha que eu queimo hoje fui eu que busquei.|Você ainda espera?>Eu ponho a mesa. Não é esperar. É não tirar o prato. Tem diferença, eu acho.|Sinto muito.>Eu sei. Coma. É o jeito mais bonito de sentir muito nesta casa.',
    'De quem são as canecas?|De vinte e três que saíam por esta porta e diziam "até já". Lavo aos domingos. Até já ainda é até já.|Posso ajudar a lavar?>Pode. A do Peter tem um lascado na asa. Não corte o dedo. Ele cortava sempre.|E se alguém pedir uma?>Já emprestei uma. A um elfo. Estava com sede. O mundo não acabou.',
  ],
  halric: [
    'De onde vem tudo isso?|Do campo. A terra devolve. Quando chove, ela devolve mais. Eu só passo com o saco.|E não dá tristeza?>Dá. Por isso eu ponho preço. Coisa com preço pesa menos.|O que mais vende?>Panela feita de elmo. Cozinha igual. O ovo fica com cara de general.',
    'Tem alguma coisa que você não venderia?|Uma carta que veio num bolso. Está endereçada. A rua não existe mais. A moça, talvez.|Já procurou por ela?>Pergunto a todo freguês. Pronto, agora perguntei a você. Chama-se Alice. Se ouvir, avise.|O que diz a carta?>Não sei. Está fechada. Vendo de tudo, mas não abro o que é dos outros.',
  ],
  osric: [
    'Por que você ainda guarda a ponte?|Porque eu a derrubei. Quem quebra, toma conta dos cacos. Minha mãe ensinou isso com um prato.|E você se perdoou?>Nas terças, um pouco. Às quartas eu volto atrás. Está melhorando.|Era a sua ordem?>Era. "Ordem" é uma palavra muito curta para o tanto que cabe dentro.',
    'Você conhece a sentinela do outro lado?|Dezesseis anos de vista. Sei quando ela dorme mal. Nunca ouvi a voz.|Por que não chama?>E se ela responder? Eu não penteio o cabelo para uma conversa faz tempo.|Ela também olha.>...Olha? Sempre? Também quando eu coço o nariz? Pelos céus.',
  ],
  alden: [
    'Você sempre foi religioso?|Fui artilheiro. Eu apontava para o céu e pedia desculpas. Um dia larguei a parte de apontar.|E Deus respondeu?>Mandou madeira. Torta. Entendi como senso de humor.|E por que uma capela?>Porque de noite as pessoas precisam de um lugar para brigar com alguém que não grita de volta.',
    'Quando a capela fica pronta?|Uma parede por mês. Mas o telhado depende de Deus, e ele está ocupado com o tempo.|Posso trazer pregos?>Você pode trazer até o seu cunhado, se ele souber segurar uma escada.|E o sino?>Sobe por último. Ele caiu primeiro, então precisa de mais tempo para confiar.',
  ],
  joss: [
    'Do que você brinca?|De esconder! Mas aqui tem muito muro quebrado e todo mundo me acha pelo buraco!|E onde é o melhor lugar?>Atrás da Maren! Ninguém procura atrás da Maren! Ela dá pão para eu ficar quieta!|Posso brincar?>Você é grande. Você pode ser o muro! É um papel muito importante!',
    'Você tem medo da guerra?|Eu nem estava nascida. Mas quando bate a porta com força, o vovô me segura. Aí eu seguro ele.|Você é corajosa.>Eu sei! O Osric me deu uma medalha! É uma tampa! Mas ele falou sério!|E o que você faria com a guerra?>Escondia! E não contava onde! Nem para mim!',
  ],
  ithiel: [
    'Dezesseis anos no mesmo lugar não cansam?|O rio nunca passou igual duas vezes. Eu é que passei. Uma ruga em 1209. Fiquei muito orgulhosa.|E o que você faz de noite?>Conto quem respira do outro lado. Dormem melhor desde a primavera.|E se viessem atacar?>Eu diria "boa noite". Estão tão desacostumados que ficariam para conversar.',
    'O que você pensa do homem de um olho só?|Ele ajeita o capacete quando eu olho. Já não tem capacete. Mas ajeita.|Você gosta dele?>Uma elfa não gosta em dezesseis anos. ...Em dezessete já é outra conversa.|Quer que eu diga algo a ele?>Diga que o lado de lá está bem guardado. Ele vai entender a gentileza.',
  ],
  isolde: [
    'Qual foi a pior tempestade?|A que me levou o mastro, o cozinheiro e a paciência. O cozinheiro voltou. Montado no mastro.|E a paciência?>Está no fundo do mar com uma placa: "não devolver".|Você teve medo?>Medo é o que segura a corda, meu bem. Quem não tem, solta.',
    'Quem foi o marido da Viúva Alegre?|O navio já era viúvo quando eu casei! O homem achou graça. Achou graça por seis dias.|O que houve com ele?>Enjoou. De mim, do mar e do peixe. Vive no interior e cria cabras. Mando sal todo Natal.|E você está alegre?>Estou a dez dias de qualquer pessoa que me mande sentar. Isso é alegria em mar aberto.',
  ],
  sskel: [
    'Como você pesca tão bem?|Eu não pesco! Eu desço e discuto! Quem perde a discussão, sobe comigo!|E se o peixe ganhar?>Aí eu volto sem nada e com um argumento novo!|Não é frio lá embaixo?>É HORRÍVEL! Meu coração quase para! Melhor hora do dia!',
    'Como você ficou amiga da Marnie?|Brigamos por uma caixa! Eu puxei, ela puxou, a caixa rasgou! Tinha peixe de nós duas! Aí vendemos misturado!|E nunca mais brigaram?>Todo dia às cinco! Se a gente não briga, o freguês pergunta se morreu alguém!|E quem tem razão?>Ela! Mas não diga! Eu digo que é a caixa!',
  ],
  brokk: [
    'Por que um anão faz barcos?|Vi um tronco descendo o rio. Ele não perguntava nada, não carregava nada. Só ia. Fiquei com inveja de um tronco.|E a sua família?>Trinta gerações de pedra. Eu sou a primeira que balança. Minha mãe usa luto às quintas.|Você já navegou?>Eu? Deus me livre! Eu enjoo na banheira! Eu FAÇO, os outros que vão!',
    'Por que os três se chamam Teimosia?|O primeiro afundou. O segundo afundou devagar. É progresso.|E o terceiro?>Boia. De lado. Se o mar for de lado, a gente ganha a corrida.|E o quarto?>"Freyda". É o nome da minha mãe. Esse eu não posso deixar afundar.',
  ],
  finn: [
    'O que você faz da vida?|Transporte. Noturno. Silencioso. De coisas que preferem não ser apresentadas.|Isso é crime?>Só entre as oito e as seis. De dia chama-se "importação" e tem fila.|E dá dinheiro?>Dá sustos. O dinheiro é o que sobra depois dos sustos. Uma moeda e meia.',
    'Você confia em alguém?|Na maré. Ela diz a hora, vem na hora e não conta a ninguém.|E em mim?>Você perguntou de frente. Gente que perguntou de lado já me custou um barco.|Já foi traído?>Fui. Por um papagaio. Repetiu tudo. Com a minha voz. Fiquei até orgulhoso.',
  ],
  crane: [
    'Por que tantos formulários?|Porque a memória é falha e a boa vontade não tem número de série.|Alguém já preencheu tudo certo?>Uma vez. Uma freira. Emoldurei. Está atrás da mesa. Não, não pode ver sem o rosa.|E se eu perder o azul?>...Sente. Respire. Existe o cinza. Ninguém nunca precisou do cinza. Não me faça buscar o cinza.',
    'O que você faz nas folgas?|Organizo os selos por cheiro.|E qual o melhor cheiro?>Terceira gaveta. 1198. Um certo toque de figo. Perdoe, fico emocionado.|Tem amigos?>Tenho correspondências. Uma delas veio com um "abraço" no final. Arquivei em "pessoal". É a única da pasta.',
  ],
  marnie: [
    'O que é melhor, vender ou limpar?|Limpar. O peixe não pede desconto e não me conta do joelho.|E a Ssira, vende bem?>Vende gritando. Vai ver o freguês compra de susto. Funciona, eu só somo.|Você tem escama no rosto.>Uma só? Então hoje eu estou de gala.',
    'De onde vêm tantos gatos?|Dos restos. Começou com um. Ele fez propaganda.|E eles têm nome?>Bacalhau, Sardinha, Truta e Sr. Crane. O Sr. Crane olha dentro de tudo.|Quem manda aqui?>A de rabo cortado. Eu só alugo.',
  ],
  odalys: [
    'Por que o tapa-olho?|O nome da casa veio primeiro, meu bem. "Sereia Caolha" sem uma caolha era propaganda enganosa.|Então você enxerga bem?>Com os dois. Às vezes eu troco de lado e ninguém nota. É o meu jeito de saber quem presta atenção.|E a sereia?>Era eu, noventa e um anos, cantando na pedra errada. Salvei um barco. Sem querer. Eles vieram ver quem estava sofrendo.',
    'Expulsaram você mesmo de casa?|Por cantar alto. Meu pai disse que a floresta estava tentando pensar. Então eu fui cantar para o mar, que não pensa.|Já voltou lá?>Uma vez. Cantei baixinho. Ouvi a janela dele abrir. Só isso. Foi bastante.|Azar o deles.>E sorte da sua orelha, meu bem. Sente que eu começo em lá menor.',
  ],
  zhar: [
    'Como você consegue essas coisas?|Conheço um homem. O homem conhece uma caixa. A caixa não conhece ninguém. É perfeito.|E são de verdade?>Verdade é uma palavra forte. São "de alguém". Isso eu garanto.|E o recibo?>Tenho três. Escolha o que combina mais com você.',
    'Você e o Sskar se dão bem?|Ele é honesto. Sempre foi. A família sofre muito com isso. Nós o amamos assim mesmo.|E ele sabe o que você vende?>Sabe metade. A outra metade eu disse que é sobrinho.|Quem é o mais velho?>Eu. Por um ovo. Ele nunca me perdoou por eu ter visto o sol primeiro.',
  ],
  saelis: [
    'O que você aprendeu em quatrocentos anos?|Que toda guerra começa com alguém que não almoçou.|E como se acaba uma?>Com alguém que serve o almoço para o outro lado. Demora mais. Mas dura.|Só isso?>Aprendi também a não guardar queijo humano perto da roupa. Levei só um ano. Fiquei orgulhosa.',
    'Você gosta de morar na fronteira?|Aqui a gente ouve as duas canções. No meio elas se misturam e fica uma terceira. Só nós sabemos essa.|Pode cantar?>É sobre um ganso. A parte élfica é triste. A humana fala do molho.|E se fecharem a fronteira?>Já fecharam três vezes. O vento nunca foi informado.',
  ],
  orlaith: [
    'Quem são os nomes das lanternas?|Os que saíram por aquele caminho e não voltaram. Eu sei como cada um bebia a água. É pouco. Mas é meu.|Pode me dizer um?>Thariel. Tinha medo de altura. Aqui! Subia de olhos fechados. Hoje a dele é a mais alta.|Não dói dizer todos?>Dói se eu pulo um. Dizer é o que não dói.',
    'Por que uma lanterna está mais baixa?|É de um menino que subia nas costas do irmão para alcançar. O irmão está na de cima. Deixei os dois como eram.|Que cuidado bonito.>É só altura. Mas à noite, se venta, uma encosta na outra.|Posso acender uma?>Pode. Segure com as duas mãos. Diga "boa noite". Eles eram educados.',
  ],
  nimuel: [
    'Você já errou um remédio?|Defina "errar". O paciente queria sarar da tosse. Ele parou de tossir. Agora canta.|E canta bem?>Terrivelmente. Mas com os pulmões ótimos. Eu considero uma vitória.|Quem prova antes?>Eu. Por isso às segundas o meu cabelo é de outra cor.',
    'Quando você deixa de ser júnior?|Quando o sênior se aposentar. Ele tem setecentos anos e faz ginástica.|E você tem paciência?>Tenho cento e trinta anos de paciência e uma lista de chás para ele descansar.|Você é um bom curandeiro.>Diga isso por escrito. Eu ponho na parede, do lado da mancha.',
  ],
  lunor: [
    'Você ensinou a Lírien?|A segurar a pena. A coragem de atravessar a ponte ela já trouxe de casa.|Tem saudade dela?>Ela me manda um mapa por mês. No canto tem sempre uma casinha com fumaça. É ela dizendo que está bem.|E o que você manda de volta?>O mesmo mapa. Corrigido.',
    'Por que um gato no mapa?|Ele andou na tinta fresca. Quatro patas entre Naelis e Ilvaran. Um viajante seguiu as patas e chegou antes de todo mundo.|O gato sabia o caminho?>O gato sabia onde tinha peixe. É quase a mesma coisa.|Quero esse.>Esse não vendo. Ele assina comigo.',
  ],
  brisena: [
    'Qual é a fofoca de hoje?|Dizem que alguém atravessou a ponte só para ver o pôr do sol. Um humano! Sem vender nada!|Pode ter sido eu.>Então a fofoca está sentada na minha frente! Coma! De graça! Mas conte como foi!|E é verdade?>É fofoca, meu bem. A verdade chega na quinta, sempre atrasada e mais sem graça.',
    'Como você cozinha numa casa que balança?|No ritmo. Eu mexo para cá, o vento mexe para lá. A sopa nem sabe quem ganhou.|Já caiu alguma panela?>Uma. No guarda. Ele diz que foi o melhor ensopado que já o atingiu.|E quando venta forte?>Faço salada.',
  ],
  aerin: [
    'O que faz uma boa lâmina?|A mão que não quer usá-la. O resto é só metal bem-educado.|E uma má?>A que o dono exibe. Ela fica vaidosa e entorta.|Você luta?>Lutei uma vez. O outro também tinha medo. Trocamos as espadas e fomos embora. A dele está ali, na parede.',
    'E aquela da dobradiça?|Fui a Marco ver. Abre uma porta de escola. Rangia. Pus óleo. Chorei um pouquinho, mas o óleo disfarça.|Ficou triste?>Fiquei com vontade de fazer mais dobradiças. O que é muito pior para os negócios.|É um bom fim para uma espada.>É o melhor. A maioria só ganha um prego e uma mentira do lado.',
  ],
  vaelorn: [
    'Como é ser rei há tanto tempo?|A coroa é leve. É de folha. O que pesa é o silêncio que faz quando eu entro.|E se o senhor entrasse rindo?>...Meu filho fazia isso. Tropeçava no tapete. De propósito. Ninguém conseguia me temer depois.|Do que sente falta?>De alguém que me interrompa. Obrigado, aliás. Você interrompe muito bem.',
    'Por que o senhor assinou a paz?|Porque a mão que eu segurava esfriou, e eu não quis que outro pai soubesse a temperatura.|Foi um gesto grande.>Foi um gesto tarde. Mas o tarde dos elfos ainda é cedo para muita gente.|Alguém agradeceu?>Uma padeira humana. Mandou um pão. Chegou duro. Comi inteiro.',
  ],
  corvenal: [
    'O que o senhor tem contra os humanos?|Quarenta casas. Uma noite. Eu não tenho "contra". Eu tenho "depois".|Eu não estava lá.>Não. É o que todos dizem. E é verdade. É isso que me deixa sem ninguém para odiar direito.|Quem o senhor perdeu?>Três. Não me peça os nomes nesta sala. O teto repete.',
    'O que o senhor faz quando não trabalha?|Trabalho em voz mais baixa.|E dorme?>De lado. Do lado que não dá para a janela sul. Cinzaflor ficava ao sul.|Já plantou alguma coisa?>...Que pergunta estranha. Uma vez. Morreu. Eu não disse nada a ela, talvez tenha sido isso.',
  ],
  tiarnan: [
    'Está escrevendo o quê?|Um poema sobre a paz. É muito difícil. Nada explode. Ninguém morre. Onde se põe o verso final?|No almoço.>No almoço! "E então comeram." ...Meu Deus. É a melhor linha que já me deram.|E rima com quê?>"Paz" rima com "tanto faz", "nunca mais" e "um pouco mais". Estou entre os dois últimos.',
    'O rei gosta dos seus versos?|Ele parou o primeiro no segundo verso. O último ele deixou ir até o quarto. Estou emocionado com o progresso.|E o que dizia o quinto?>Que ele roncava. Talvez seja melhor assim.|Escreva sobre mim.>"Chegou com lama e com pergunta." Já tenho o começo. Não tome banho até sexta, por favor.',
  ],
  lisbe: [
    'Como é ser a única humana daqui?|Silencioso. Eles não me olham. Mas no inverno sempre tem lenha na minha porta. Sempre cortada no meu tamanho.|E quem deixa?>Nunca vi. Um dia deixei um bolo no lugar. Sumiu. A forma voltou lavada.|Você foi feliz aqui?>Fui casada com um homem que levou nove anos para dizer que me amava. Valeu cada estação.',
    'Pensa em voltar para o lado humano?|Fui uma vez. Falavam tão alto! E eu, de repente, com saudade de ser ignorada com educação.|Então aqui é a sua casa.>É. Demorei para notar. Foi quando reclamei do barulho dos turistas.|E o que mais estranha?>Que eu envelheci e a rua não. O padeiro ainda me chama de "a moça".',
  ],
  sidonea: [
    'Que tipo de contrato vocês têm?|Os que não cabem num poema. Bicho, sumiço, promessa antiga. A última é a mais perigosa.|E quem paga?>Quem dorme mal. Pagam bem, os que dormem mal.|Já recusou algum?>Um. Pediam que alguém fosse esquecido. Nós caçamos coisas, não gente. Rasguei. Devagar, para ouvirem.',
    'Aceitam humanos no salão?|Aceito quem limpa o prato e não limpa a lâmina na toalha. É uma lista mais curta do que você pensa. Dos dois lados.|E os outros aceitam?>Os outros olham o prato limpo e fingem que não viram. É assim que começa.|Valeu, Sidonea.>Não me agradeça. Traga a cabeça de alguma coisa e a mesa da janela é sua.',
  ],
  caedris: [
    'Por que só quatro espadas por ano?|Porque são quatro estações. Cada uma pede uma têmpera. A do outono sai triste. É a que mais vende.|E a da primavera?>Nunca fica no prumo. Ela quer dançar. Só dou para gente com bom equilíbrio.|E se eu tiver pressa?>Então compre de outro e volte daqui a três anos para eu consertar.',
    'E a espada do príncipe?|Voltou limpa. Não chegou a sair da bainha. É a obra mais perfeita que eu já fiz e a única que não consigo olhar.|Ele não quis lutar?>Ele ia medir terras para a paz. Levou a espada porque eu insisti. Eu insisti.|O que fez com ela?>Está em água de lago. Se um dia ficar leve, eu a derreto e faço um sino.',
  ],
  ondriel: [
    'As plantas conversam com você?|Respondem. É diferente. Eu pergunto e, três semanas depois, uma folha se vira. Isso é um "talvez".|E quando é "não"?>Espinho. São muito claras. Mais que a corte.|Qual é a mais bonita?>A que está atrás da pia. Ninguém plantou. Ela se convidou. Eu admiro.',
    'O chá do rei funciona?|Não. Dezessete anos. Ele sabe, eu sei. Mas enquanto ele toma, alguém fica do lado. É essa a erva.|Isso é bonito.>É camomila, na verdade. Mas não conte. A corte acha que é orvalho de cometa.|E você, dorme?>Durmo com a samambaia. O Conselho ronca muito pouco.',
  ],
  lio: [
    'Como você faz essas cores?|Eu convido! O amarelo vem com flor, o azul vem com paciência, e o roxo... o roxo eu deixo a porta aberta e ele entra!|E o branco?>O branco eu não chamo. Ele veio demais na guerra. Um dia a gente conversa.|E a sua preferida?>Agora? A do seu cachecol. Amanhã? Pergunte amanhã! Eu sou fiel um dia de cada vez!',
    'Você sempre foi tão animado?|Não! Eu fui triste em 1203! De março a outubro! Fiz um cachecol cinza de onze metros!|E o que aconteceu?>Uma criança pulou corda com ele. Olhei e pensei: pronto, acabou o cinza.|Ainda tem o cachecol?>Está no varal da praça! Vira balanço no verão! Vá ver! Vá balançar!',
  ],
  orsina: [
    'Você conhece todos os bichos-da-seda?|Os oitenta mil. De vista. De nome, uns seis. O Gregório é o que me preocupa.|O que tem o Gregório?>Não come. Olha para a lua. Acho que ele quer ser borboleta ANTES da hora.|E eles conhecem você?>Conhecem o meu dedo. Param de mastigar quando eu chego. É o mais perto de um "bom dia".',
    'Quanto tempo leva um lenço?|Um mês de folha, três dias de fio, uma tarde de tear e quarenta anos para não puxar.|E se arrebentar?>A gente para, toma chá e pede desculpas ao fio. Ele volta. Quase sempre volta.|Eu não teria paciência.>Ninguém tem. A gente pega emprestada do bicho.',
  ],
  pim: [
    'Qual o melhor esconderijo daqui?|Não conto! ...É dentro do tambor! Mas só quando não tem música! Descobri do jeito ruim!|E ficou surdo?>O QUÊ? Brincadeira! Só três dias!|Eu guardo segredo.>Então tem outro melhor! Debaixo da saia da estátua! Ela não liga!',
    'O que você quer ser quando crescer?|Pano! Pano vai em festa, vai em navio, e quando fica velho vira boneca!|E gente não serve?>Gente fica velha e vira VOVÔ! Também é bom! Mas não dobra!|De que cor?>Amarelo com barulho!',
  ],
  vianna: [
    'O que você acha da minha roupa?|Honestamente? Ela tem história. Eu só mudaria o começo, o meio e a gola.|E o fim?>O fim é a barra. A barra fugiu há muito tempo, meu bem. Respeite a decisão dela.|Eu gosto dela.>Então ela já fez metade do meu trabalho. A roupa que a gente ama cai melhor. Que irritante.',
    'E a Genevieve, de Valdória?|Uma açougueira de talento. Corta a minha seda como quem corta bife. E o pior é que fica bom.|Já se conheceram?>Por carta. Nos insultamos duas vezes por mês. É a amizade mais longa que eu tenho.|Ela falou bem de você.>FALOU? Com que palavras? Devagar! Vou sentar! Não, vou ficar em pé, amarrota menos!',
  ],
  bastiel: [
    'Qual foi a melhor festa?|A de quando ninguém tinha motivo! Terça-feira! Alguém riu, outro bateu na mesa, e quando vimos era sexta!|E quem limpou?>Ninguém! Demos outra em cima!|E a pior?>A primeira depois da guerra. Ninguém sabia dançar mais. Fomos pisando no pé um do outro até lembrar.',
    'O vinho mancha para sempre?|Para sempre! Olha a minha mão! Olha a mesa! Olha o cachorro! Era BRANCO!|E ele não se importa?>Ele ganhou o concurso de beleza três vezes!|Vou querer um copo.>Um copo para quem já está de sorriso! Beba longe da camisa e perto da gente!',
  ],
  maelis: [
    'Posso me sentar?|...A mesa tem quatro lugares. Três são ocupados por quem não vem.|Eu fico de pé.>...Fique. De pé pode. Ele também comia de pé quando tinha pressa.|Como ele era?>Falava enquanto desenhava. A língua para fora, assim. ...Vá embora agora. Volte outro dia. Mas agora vá.',
    'A senhora recebe notícias da Lírien?|Recebo rolos de papel. O pai guarda. Eu passo a mão por cima da caixa quando limpo.|Ela fala de vocês.>...Fala? Com que voz? Não. Não me diga. Diga só se ela está comendo.|Ela sente saudade.>Saudade é uma ponte de um lado só. Eu também estou nela. Não conte.',
  ],
  eldrin: [
    'O que tem na caixa?|Mapas. Quarenta e dois. Um por mês. Não abri nenhum. Sei o peso de todos.|Por que não abre?>Porque depois de abertos acabam. Fechados, ela ainda está escrevendo.|Eu abriria um.>Talvez o de novembro. Faz barulho de folha dentro. ...Talvez.',
    'O que o seu filho ia medir?|Uma ponte. Para os dois lados usarem. Levou régua, pena e um presente para quem estivesse do outro lado.|Que presente?>Nunca soubemos. Chegou só a régua. Está partida no número sete.|Ele parecia um bom homem.>Era atrasado, distraído e cantava errado. Sim. Era muito bom.',
  ],
  corin: [
    'Quer companhia no barco?|O barco leva dois. O segundo costuma ser o silêncio. Hoje ele pode ir a pé.|Para onde vamos?>Para o meio. No meio não dá para ouvir ninguém dizer que já é tarde.|E você rema?>Pouco. O lago sabe aonde a gente precisa ir. Às vezes erra, mas nunca de propósito.',
    'Você conhecia o irmão da Lírien?|Era o meu melhor amigo. Roubamos este barco juntos aos sessenta anos. Eu devolvi. Ele disse "por quê?". Boa pergunta.|Você sente falta?>Eu deixo o remo dele no lugar. Pesa, mas o barco fica reto.|O que ele diria hoje?>Que eu envelheci mal e remo pior. E ia rir. A água ria junto.',
  ],
  nenu: [
    'Quantos sapos tem hoje?|Quarenta e quatro! E meio! O meio é um que está chegando!|E eles têm nome?>Têm número! Mas o doze eu chamo de Tio!|Por que você conta?>Porque se eu souber quantos são, ninguém some sem eu notar.',
    'O que tem no quarto da dona Maelis?|Um lápis! Em cima da mesa! Apontado! E uma cama feita! Quem arruma a cama de ninguém?|Talvez seja saudade.>Saudade arruma cama? Então a minha avó tem muita, ela arruma a minha!|É melhor não espiar.>Eu sei... Eu só quis ver se o lápis tinha mexido. Não mexeu.',
  ],
  sorelle: [
    'Por que todos falam baixo aqui?|Porque a água repete. Uma vez um rapaz pediu a mão da moça do lado errado do lago. Casaram três.|E deu certo?>Dois, sim. O terceiro abriu uma escola de canto.|(sussurrando) Entendi.>(sussurrando) Aprende rápido. O peixe de hoje é por minha conta.',
    'As pessoas dormem bem aqui?|Dormem o sono que devem. Teve um soldado que dormiu quatro dias. Acordou, chorou, pediu ovos.|E o que você cobrou?>Os ovos.|Vou experimentar.>Quarto da janela. Se sonhar com alguém, deixe a cadeira puxada. É costume.',
  ],
  ivelin: [
    'Para onde vão as luzes?|Rio abaixo. Depois, não sei. Uma vez pus um recado: "quem achar, responda". Faz trinta anos. Ainda olho de manhã.|E o que dizia?>"Está tudo bem aí?" É uma boa pergunta para qualquer lugar.|Eu responderia.>Então vou soltar mais uma hoje. Agora ela tem chance.',
    'E a luz que queimou a casa?|Era linda! Do tamanho de uma casa! E aí ficou do tamanho da casa mais a casa.|Alguém se machucou?>Só o meu orgulho e uma cadeira. O vizinho disse que foi a melhor noite dele. Da janela.|E você continuou?>Continuei. Menor. A beleza do mundo é igual, só cabe na mão.',
  ],
  faeron: [
    'Quantas árvores já plantou?|Trinta e uma este ano. Nove no ano passado pegaram. Eu falo com todas, mas não prometo nada a nenhuma.|E o que você diz a elas?>"Tenha calma. Nós também estamos tentando."|E as que morrem?>Viram terra para as outras. É a única morte aqui que faz sentido.',
    'Você odeia quem fez isso?|Odiei. Dá um trabalho enorme. Tem de regar todo dia. Um dia eu tive de escolher o que regar.|E escolheu bem.>Escolhi o que dava sombra.|O que você perdeu?>Dois irmãos e o hábito de assobiar. O assobio voltou em março.',
  ],
  dorne: [
    'Quer ajuda?|Você quer ajudar ou quer se sentir melhor?|Os dois.>...Pelo menos não mentiu. A enxada está ali.|Quero ajudar.>Então faça calado. O barulho de enxada é o único que não me irrita.',
    'Aquilo era a escola?|Era. Doze carteiras. Eu fiz as doze. A de trás balançava. Ninguém quis que eu consertasse, brigavam para sentar nela.|Você era professor?>Eu era marceneiro. Era.|Dá para fazer outras.>Para quem? Só tem o Wick. ...Uma. Dá para fazer uma. Que balance.',
  ],
  wick: [
    'Como é morar aqui?|É legal! Tem muito espaço! Todo mundo diz isso e fica triste!|E você fica triste?>Fico quando eles ficam. Aí eu mostro uma folha nova. Funciona quase sempre.|Tem outras crianças?>Só eu! Eu ganho todas as corridas! E perco também!',
    'Cadê a flor que você achou?|Ali! Dentro do preto! Ela não sabe que o tronco morreu! Não conta para ela!|Não vou contar.>Eu digo que o tronco está dormindo. O tio Dorne ouviu e foi embora depressa.|Ela tem o seu nome?>Tem! Assim, quando chamam um, vêm dois!',
  ],
  maeva: [
    'Como está a loja?|É a maior da rua. É a única da rua. A concorrência foi embora de noite.|E o que mais vende?>Semente. Quem compra semente acha que vai estar aqui na primavera. Eu cobro barato por isso.|Você é forte.>Não. Eu sou teimosa e tenho uma panela. Parece força de longe.',
    'Por que você compra silêncio?|Porque me vendem muita pena. Pena não enche prateleira.|E eu, o que posso trazer?>Nada. Sente. Isso já foi trazido.|...>Exato. Viu? Paguei com sopa. Beba.',
  ],
  gudrun: [
    'Você sempre quis o portão aberto?|Eu quis fechado por cento e dez anos. Aí meu neto perguntou: "Vó, a gente está dentro ou está preso?" Bati o martelo no dia seguinte.|E o seu neto?>Foi embora. Pelo portão. Escreve toda semana. Está vendo? Funciona.|Alguém reclamou?>Todo mundo. Alto. É assim que eu sei que estão bem.',
    'O que está acontecendo com a montanha?|Ela está com frio. Eu nasci com o chão morno embaixo da cama. Hoje eu ponho duas meias.|E de quem é a culpa?>Cada um aponta para o outro clã. Ninguém aponta para baixo. Eu começaria por baixo.|Vai melhorar.>Eu sei. Já vi coisa pior esquentar. Meu casamento, por exemplo.',
  ],
  skapti: [
    'Dói muito, o seu tratamento?|Só em mim! O paciente grita e eu tenho o ouvido sensível!|E funciona?>Osso é igual gente: se ficar encostado no lugar certo e com calma, gruda.|E sem gritar?>Com o chá do elfo. Mas aí perde a graça para a sala de espera.',
    'Quem ensinou você a curar?|Meu avô. Ele dizia: "se está quente, esfrie; se está frio, cerveja; se está calado, sente do lado."|Bom conselho.>O terceiro foi o que mais usei. Desde a guerra.|E a pedra, também adoece?>Adoece! Fica oca! A gente bate e ela responde baixinho. Igual a velho soldado.',
  ],
  bjarki: [
    'O Thrain lutou com você?|Lado a lado. Ele rosnava, eu contava piada. O inimigo não sabia de qual dos dois fugir.|E como ele era?>Pesado! Carreguei aquele traste por meia légua. Ele reclamou do balanço.|Quer mandar recado?>Diga que ainda estou na frente nas damas. Quarenta e um a quarenta. Ele vai ficar vermelho.',
    'Como se segura um martelo direito?|Como quem segura um passarinho que pesa vinte quilos.|E por que o joelho dobrado?>Porque quem está reto só pode cair. Dobrado, você já começou e pode mudar de ideia.|Você sente falta da guerra?>De quem estava nela. A guerra pode ficar onde está. De bota molhada.',
  ],
  hilda: [
    'É verdade que você se casou com o cobrador?|Bati na cabeça dele com o brasão! Ele acordou e disse: "a senhora tem um belo argumento." Casei na quinta!|E a dívida?>Paguei! Comigo! Saiu caro para ele!|E ele é feliz?>PERGUNTA PARA ELE! ...Ele fez que sim com a cabeça! O pescoço melhorou muito!',
    'O que tem para comer?|TEM! Essa é a resposta! O resto é detalhe! Hoje tem detalhe de porco!|E é apimentado?>Se você precisa perguntar, é!|Como você canta tão alto?>Eu canto normal! O mundo é que é acanhado!',
  ],
  tobrek: [
    'O que aconteceu em 1204?|Fiado. Um saco de pregos. Mil e doze. Ele devolveu mil e onze.|E o que faltava?>Eu ainda procuro. De noite. Com lamparina. Pregos não desaparecem. Pregos são levados.|Achei um prego hoje.>...De que comprimento? Mostre. Não. Não é ele. Mas agradeço. Você entende.',
    'Você nunca erra a conta?|Errei uma vez. A meu favor. Andei três dias para devolver um cobre.|E o freguês?>Disse que não tinha notado. Fiquei mais ofendido do que com o cobre.|Você é honesto demais.>Isso não tem "demais". Eu pesei.',
  ],
  thyra: [
    'Como se vence uma eleição dos nove clãs?|Não se vence. Sobra-se. Todos brigavam e eu estava servindo o ensopado. "Ela", disseram. Eu tinha uma concha na mão.|E aceitou?>Não havia onde deixar a concha.|E se quiserem outro?>Entrego o martelo com um laço. E passo três dias dormindo.',
    'O que é pior no cargo?|Saber. Cada um me conta a sua metade. À noite as metades não fecham.|E em quem você confia?>Em quem discorda na minha cara e concorda depois, no corredor. Dá uns dois. Um é o cozinheiro.|Pode confiar em mim.>Isso se diz depois, não antes. Mas anotei que você disse.',
  ],
  borgrun: [
    'Como você perdeu os dedos?|Um para uma roda e outro para uma aposta sobre a roda.|E o cunhado?>Foi junto na segunda aposta. Ele está bem. Mora em Brasmund. É que eu PERDI ele. No jogo.|E ainda aposta?>Só com o que cresce de novo. Barba, unha e dívida.',
    'Que trabalho paga mais?|O que eu falo olhando para o lado.|E o que você está olhando?>O lado. Tem um poço no Ermo. Quem voltou não quis falar do fundo. Pagaram para ele não falar.|Prefiro o simples.>Rato. Sempre tem rato. Rato é o amigo fiel da Guilda.',
  ],
  bragi: [
    'É verdade que você andou a serra toda?|Toda. Levei quatro anos, três pares de botas e uma cabra. A cabra não foi convidada.|E o que achou lá?>Neve, pedra e um banco. Um banco de madeira, no pico. Ninguém sabe quem levou. Eu sentei.|Você marcou o banco?>É a maior marca do mapa. Tem gente que não precisa de ouro, precisa de banco.',
    'Você e a Edda não se entendem?|Entendemos! Ela diz que a montanha é a tampa. Eu digo que o túnel é o porão. Estamos falando da mesma casa.|Quem desenha melhor?>Ela. Mas o meu mapa tem céu.|Céu não serve para achar caminho.>Diga isso às estrelas. Elas trabalham de graça.',
  ],
  edda: [
    'Como se mapeia no escuro?|Com o pé, com o ouvido e com medo. O medo mede muito bem distância até a beirada.|E se você se perde?>Fico parada até lembrar quantos passos dei. Uma vez fiquei dois dias. Eram quarenta e um.|Você discute com a Lírien?>Por carta! Ela diz que o rio é uma linha. Eu digo que é um buraco cheio! Estamos as duas adorando.',
    'E o túnel sem fim?|Tem um no meu mapa que eu deixei sem ponta. Voltei três vezes. É mais comprido a cada vez. Ou eu sou mais lenta.|O que tem lá?>Vento. Vento vem de algum lugar. É isso que não me deixa dormir.|Eu iria com você.>Traga corda, pão e alguém que saiba ficar calado. ...Você conta como dois desses.',
  ],
  haldor: [
    'O que há de errado com o fogo?|Ele está educado demais. Fogo que se preze cospe. Este pede licença.|E dá para forjar?>Dá para fazer colher. Eu sou Mestre do Fogo Velho e hoje fiz colheres.|São boas colheres.>...São excelentes. Isso é o pior.',
    'O seu irmão escreve?|Três palavras por mês. "Vivo. Quente. Você?" Eu respondo com quatro. Ele se queixa do excesso.|Vocês se amam muito.>Que indecência. ...Sim. Não escreva isso.|Por que ele foi embora?>Queria um céu em cima da fornalha. Disse que a fumaça precisava de um lugar para ir. Era sobre ele. Demorei a entender.',
  ],
  eydis: [
    'Como você sabe onde bater?|Encosto a pedra no ouvido e bato de leve com a unha. Onde o som muda, é ali que ela quer abrir.|E se ela não quiser abrir?>Aí ela vira peso de papel. Tenho onze. Nenhum papel.|Você já errou?>Uma vez. Trinta anos atrás. Está naquela gaveta. Eu abro a gaveta todo dia de manhã, para não ficar convencida.',
    'Por que morar tão fundo?|Porque o cristal nasce aqui. Quem leva para cima e lapida lá, lapida com pressa.|Não sente falta de sol?>Vi o sol duas vezes. Muito grande. Nenhum corte.|Os clãs descem aqui?>Descem quando vão casar ou quando vão pedir desculpa. Eu já deixo os dois tamanhos prontos.',
  ],
  dvalin: [
    'Cogumelo cresce mesmo sem luz?|Cresce de teimosia. E de história. Eu conto uma por noite. Os que escutam ficam mais altos.|Que história você conta?>A da semente que queria ver o sol. Eu mudo o fim. Eles são sensíveis.|E se você ficar sem história?>Aí eu conto o meu dia. É por isso que aquele canteiro ali é baixinho.',
    'O rio passa aqui embaixo desde sempre?|Desde antes da montanha ter nome. Ele desce da fenda, lava a roda e some na pedra. Ninguém sabe onde sai.|Ninguém foi ver?>O meu tio jogou uma garrafa com um bilhete. Faz vinte anos. Semana passada chegou resposta. Dizia só: "Aqui também".|Posso beber dessa água?>Pode. É gelada, e tem gosto de pedra limpa. A sopa é feita com ela.',
  ],
  grimma: [
    'Qual é o segredo mais velho da montanha?|Duas canecas. ...Está bem, meia: quem construiu o Salão errou uma medida. Tem uma coluna que não segura nada.|Qual delas?>A que todo mundo encosta. É a mais querida. Tire e veja o povo cair.|E o mais novo?>Três canecas. Sobre um livro que alguém leu e chorou. Aí eu já não vendo. Aí eu só sirvo.',
    'Muita gente cai no abismo?|Muita gente quase. Eu pus uma corda e um sino. O sino toca, eu grito "outra?" e a pessoa volta.|E alguém não voltou?>Um chapéu. A gente brinda a ele às sextas.|Onde é o banheiro?>DO OUTRO LADO. Isso. Você vai viver muito.',
  ],
  varr: [
    'O fogo fala com o senhor?|Falava. Contava coisa de antes. Agora ele esquece o fim das histórias. Estamos os dois ficando velhos.|O que ele contava?>Que já houve uma montanha sem gente. E que era chato.|Ele vai melhorar.>Eu ponho a lenha como se fosse. Noventa anos. É assim que se acredita: com lenha.',
    'O senhor nunca descansou?|Uma vez. Minha filha nasceu. Pedi ao padeiro que olhasse o fogo. Ele fez pão. Em cima. Nunca contei a ninguém.|E o pão ficou bom?>Foi o melhor pão que a montanha já fez. O fogo gostou também.|Vá dormir, eu olho.>...Você tem cara de quem ia ficar mesmo. Outro dia. Mas obrigado. Vou pensar nisso deitado.',
  ],
  helmar: [
    'O que houve em Dhurgan?|Um acidente. Lamentável. O nono clã lamentou na ata. Página quatro. Lamentou em letra bonita.|Li outra coisa.>Então leu mal. Ou leu bem. As duas coisas são perigosas. Bom dia.|E as famílias?>Receberam uma coroa. ...De papel. Eu disse que devia ser de flor. Disseram que flor não tem recibo.',
    'O que o nono clã faz?|Representa. Observa. Aponta. Nunca varre.|Por que não varre?>Porque uma vez varremos e os outros oito acharam que seria sempre. É uma ferida antiga.|E o senhor gosta disso?>Eu queria ser músico. O nono clã não toca. O nono clã é tocado. Esqueça que eu disse.',
  ],
  mirka: [
    'Pesa muito esse balde?|Só na ida! Na volta eu derrubo e fica levinho!|E ninguém briga?>Brigam! Mas o chão fica TÃO limpo que eles ficam confusos!|Quer ajuda?>Segura o outro! Vamos ver quem derrama primeiro! Já ganhei!',
    'O velho Varr é seu amigo?|É! Ele me deixa dar boa-noite para o fogo! Eu disse "boa noite, fogo" e ele fez "puf"!|E o que quer dizer "puf"?>"Boa noite, Mirka"! Só que em fogo!|E agora?>Agora ele não faz mais. Mas eu falo do mesmo jeito. Vai que ele está com sono.',
  ],
  signe: [
    'Qual foi a sua melhor invenção?|O carrinho que freia SOZINHO! Quando bate!|Isso não é um freio.>É sim! É um freio muito honesto! Ele avisa que freou!|E a pior?>O sapato com roda. Desci a escada inteira de uma vez. Não era para descer. Era domingo.',
    'Você não tem medo?|Tenho! Medo é o vento contrário! Sem ele a gente nem sabe que está indo!|E já se machucou?>Onze costelas! Eu só tenho... quantas a gente tem? Então algumas foram duas vezes!|Me leva numa volta?>SOBE! Segura em mim! Não, no ferro! Não, em mim! Os dois!',
  ],
  otto: [
    'Como se cava o túnel errado?|Quê? TÚNEL? Quatro anos! Era para sair no quartel! Saí numa adega! Eles brindaram! O que eu ia fazer?|E a guerra?>Terra? Terra tem! Ah, GUERRA! Acabou enquanto eu estava no segundo barril!|E o general?>O general veio me buscar. Também ficou. Bom sujeito. Canta mal.',
    'Você tem um sobrinho?|O Dorin! Fala com pedra! Eu também falava, mas agora não ouço a resposta!|Ele está bem.>Vintém? Não, não precisa pagar! ...BEM? Está BEM? (enxuga o olho) A mãe dele vai fazer torta.|Tem recado para ele?>Diga que o túnel dele também não precisa sair onde mandaram.',
  ],
  dagna: [
    'Você tem orgulho da sua filha?|ORGULHO? Ela cobra para as pessoas carregarem pedra! Eu fazia isso de GRAÇA! ...Sim. Muito. Não diga a ela, vai amolecer.|Eu acho que ela sabe.>Sabe? Droga. Vou ter de ser mais dura na próxima carta. Vou pôr só um coração.|Já foi visitá-la?>Fui até a porta. Vi pela janela. Estava ensinando uma velhinha a agachar. Voltei para casa e quebrei uma mesa. De alegria.',
    'E a bigorna que você levantou?|Aos nove anos! Meu pai apostou que não! Perdeu a aposta, o cinto e o respeito da vizinhança!|E a segunda?>Foi de raiva! Voou! Está no telhado da taverna! Olaf diz que segura a casa!|Me ensina?>Pense em alguém que disse que você não consegue. Pronto. Já levantou metade.',
  ],
  runa: [
    'Como você se tornou chefe do clã?|O chefe antigo tirou uma soneca. Eu apaguei e acendi três fornalhas nesse tempo. Ele acordou e me deu a chave.|E ele não se zangou?>Voltou a dormir. Melhor chefe que tivemos.|E o que mudou?>A soneca. Agora tem hora.',
    'Por que tantas batidas numa lâmina?|Sete fazem a lâmina. As outras quarenta fazem o ferreiro.|E a última?>É a mais leve. É só para ela saber que acabou.|Você já errou?>Uma faca. Dei à minha filha. É a preferida dela. Corta torto e ela aprendeu a cortar torto junto.',
  ],
  kettil: [
    'Você era loiro mesmo?|Dizem. Tem um retrato. O retrato também está preto.|E a sua mulher, o que diz?>Que casou com um homem e mora com uma sombra que ronca.|Já tentou lavar?>Uma vez. O rio reclamou. Os peixes de baixo mandaram uma carta.',
    'Como se faz um bom carvão?|Com pouco ar e muita conversa. Cobre-se a pilha e fica-se do lado, três noites. Quem dorme acorda sem pilha.|E sobre o que você conversa?>Sobre sono, principalmente.|E a sua preferida?>Bétula. Queima limpo. É a mais educada da floresta, coitada.',
  ],
  olaf: [
    'Por que às seis?|Porque às cinco o carrinho ainda passa, e ele faz a segunda voz melhor que eu.|E quem paga para ouvir?>Pagam para eu PARAR! Às seis e meia! É a melhor parte do faturamento!|Eu gosto do seu canto.>...Não brinque com um velho. Sente. Hoje canto sete e meia. As pessoas que se virem.',
    'A que vamos brindar?|À mesa! Ela aguenta! À caneca! Ela esvazia! E a você, que perguntou!|À paz.>À paz! Que é uma mesa cheia de gente que discorda da conta!|Aos que faltam.>...Aos que faltam. (levanta a caneca devagar) Esse a gente bebe em pé.',
  ],
  torvald: [
    'As cabras entendem você?|...Entendem. Eu é que demoro. Elas têm paciência.|O que elas dizem?>Hoje, que você pode ficar. A Neblina não encosta em qualquer pessoa.|E a Outra Neblina?>Era para ser Nuvem. Ela não atendia. Respeitei.',
    'Você fala pouco sempre?|...Na guerra gritavam muito. Guardei o que sobrou para dizer a quem está perto.|Estou perto.>...Está. (olha para o gorro) Fiz este com a orelha maior do lado do vento.|Não precisa falar.>...Obrigado. A maioria tem pressa de encher.',
  ],
  inga: [
    'Como é descer o morro de costas?|É ótimo! Você não vê a árvore! Então não tem medo da árvore! A árvore é que tem!|E a sua mãe?>Ela vê a árvore. Ela tem medo pelos dois. Pelos três!|Me ensina?>Senta! Vira! Fecha o olho! ...Você ainda está no chão plano! Nossa, que mole!',
    'E o dente que caiu?|Está ali! Naquele branco! Quando derreter ele aparece! Já marquei com um graveto! O graveto sumiu também!|E o dente novo?>Está nascendo torto! A mamãe diz que é o meu lado de curva!|Vou ajudar a procurar.>Então cava com a boca fechada, senão perde o seu também!',
  ],
  freyda: [
    'Você sente falta do Brokk?|De quem? Ah. O que boia. Não. Eu só deixo a porta destrancada porque a fechadura é velha.|Ele fez um barco com o seu nome.>...Com o meu nome? E... e boia? (vira para a parede) Trinta gerações. Que vergonha. Que tamanho tem?|Ele está feliz.>Ele escreve isso. Eu queria que alguém de fora dissesse. Você disse. Pronto. Já pode ir. Leve um pão.',
    'Todos da família são pedreiros?|Trinta gerações! Fizemos a escada, a ponte e metade do Salão! A parte que não caiu!|E a outra metade?>Foi o meu cunhado. Não falamos dele em dia de vento.|Pedra não boia.>NÃO BOIA! É O QUE EU DISSE! ...Mas ele disse que gostaria que alguém tentasse. Sempre foi assim.',
  ],
  sigrun: [
    'O que faz a cerveja ser tão boa?|Dez mil anos de gelo e um degelo de paciência. Eu só não atrapalho. É muito difícil não atrapalhar.|E a receita?>A minha avó disse no ouvido da minha mãe. Eu estava atrás da porta. Então pode ter erro.|Posso provar?>Um gole. Conte até três. Se ainda souber contar, é outro gole.',
    'Foi o seu degelo que apagou o fogo?|ÁGUA NÃO SOBE MORRO. Já disse em voz alta, já desenhei, já derramei um balde na mesa do conselho.|E acreditaram?>Limparam a mesa.|Eu acredito.>...Você olhou para que lado o balde escorreu. É só isso que eu peço às pessoas.',
  ],
  aslak: [
    'O gelo aguentou mesmo o seu peso?|O meu, o da cabra e o da valsa. No último passo ele estalou. A cabra foi mais rápida. Foi ela que me puxou.|E dançaram bem?>Ela conduz melhor. Eu tenho orgulho e joelho.|E o casamento?>Durou até de manhã. O casamento, não a festa. A festa durou mais.',
    'Qual é a melhor lã?|A do Torvald. Vem penteada, limpa e com cheiro de alguém que cantarolou.|Você contou isso a ele?>Contei. Ele ficou da cor do gorro. Do gorro vermelho.|E a pior?>A do meu primo. Vem com cabra dentro.',
  ],
  asgrim: [
    'Quantos faltam?|Dezenove. Eu sei a ordem em que estavam sentados. Então sei onde cavar.|Eu cavo com você.>...Do lado de lá. A parede é mole. Se ela falar, pule.|E quando acabar?>Não sei. Faz dezesseis anos que eu não penso na frente dessa palavra.',
    'Como você sabe que não foi acidente?|Uma montanha avisa. Estala três dias antes. Aquela não estalou. Aquela foi mandada.|Quem mandou?>Quem assina papel não suja a mão. Procure mãos limpas.|Vou descobrir.>Todo mundo diz isso subindo. Diga de novo quando descer.',
  ],
  ylva: [
    'Por que uma vela para cada um?|Para eles acharem a rua, se vierem de noite. E para eu contar sem precisar dizer o número.|E quando uma se apaga?>Se é o vento, acendo. Se é o Asgrim que chama, apago eu mesma e planto.|Posso acender uma?>Pode. Aquela. É do padeiro. Ele levantava cedo, gosta de ser o primeiro.',
    'Como era o seu menino?|Tinha catorze anos e um assobio horrível. Eu mandava parar. Fui buscar água para ter quinze minutos de silêncio.|...Sinto muito.>Todos dizem. Você ficou depois de dizer. Isso é mais raro.|Que música ele assobiava?>(assobia três notas, torto) Assim. O Nolli aprendeu comigo. Agora não mando ninguém parar.',
  ],
  nolli: [
    'O que você escuta no chão?|Hoje, água. Ontem, uma cadeira. Não ria. Era uma cadeira.|Não estou rindo.>Então escuta também. Aqui. ...Viu como fica cheio, o silêncio?|E quando ninguém responde?>Eu conto como foi o dia. Eles não saem muito.',
    'Como é a sua casa?|Boa! A janela é no chão! Quando chove a gente põe a mesa em cima!|E a casa da sua avó?>Está embaixo. Com a mesa posta. A mamãe diz que era sopa. Deve ter esfriado.|Um dia vocês descem.>O Asgrim disse que faltam oito braças. Eu já sei contar até oito!',
  ],
  ulla: [
    'Como o clã está?|Éramos noventa. Somos dezessete. Dezessete ainda é uma mesa.|E o que falta?>Que alguém diga em voz alta o que fez. Não é ouro. Ouro mandaram. Devolvi. Com recibo.|Vou ajudar.>Comece comprando uma vela. É pouco, mas acende.',
    'Por que a luz fica acesa na janela?|Porque eu disse que ficaria. Quem saiu naquela manhã ouviu: "deixo a luz acesa". Ainda não disse que podia apagar.|Isso é promessa.>É azeite. Dezesseis anos de azeite. Promessa é o nome bonito.|E se eles voltarem?>Então vão ver a luz e eu vou ter razão. Eu gosto muito de ter razão.',
  ],
  zulmira: [
    'Você me achou mesmo com febre?|Na soleira. Quente como pão. Falando com uma cadeira. A cadeira se comportou melhor que você.|E o que eu dizia?>Um nome que eu não entendi e "não deixe apagar". Guardei as duas coisas. Um dia servem.|Você cuidou bem de mim.>Ora. Coma direito e me agradeça engordando.',
    'Com quem você aprendeu as ervas?|Com a fome. Prova-se de tudo quando não há nada. Descobri três remédios e uma dor de barriga famosa.|E na guerra?>Costurei gente de todo canto. Por dentro é tudo vermelho, meu bem. Tudo assustado, também.|Me ensina uma?>Hortelã. Serve para quase tudo e perdoa quem erra.',
  ],
  anselmo: [
    'Você fez armas na guerra?|Fiz. Trezentas e doze pontas de lança. Depois da paz fiz trezentas e doze enxadas. Agora durmo.|Por que o mesmo número?>Porque eu contei. Quem conta o que faz, sabe quando acabou de desfazer.|E agora, o que gosta de fazer?>Dobradiça. Ninguém nunca morreu de dobradiça.',
    'Qual é o segredo de um bom ferreiro?|Saber a hora. O ferro avisa pela cor. A gente só tem de calar a boca e olhar.|E se passar da hora?>Chama-se "enfeite" e vende-se mais caro.|Os anões dizem que são melhores.>São. Mas a gente toma banho. Cada povo com a sua arte.',
  ],
  cosme: [
    'Você sempre foi mercador?|Desde o berço! Troquei a chupeta por um chocalho! O outro bebê ainda se arrepende!|E a Martha?>Minha gêmea! Ela ficou com o talento, eu com a conversa! O pão dela se vende sozinho, que falta de graça!|Já teve prejuízo?>Uma vez comprei mil guarda-chuvas. Aí veio a seca. Aprendi a rezar.',
    'Já contrabandeou alguma coisa?|EU? Nunca! ...Queijo. Uma vez. Dentro do chapéu. No verão. Não recomendo.|E pegaram você?>Os cachorros me seguiram até a alfândega. Todos. Foi um desfile.|E valeu a pena?>O queijo derreteu, mas eu e o fiscal rimos tanto que ele virou padrinho do meu casamento!',
  ],
  nicia: [
    'Qual foi o contrato mais estranho?|"Achar o meu juízo." Assinado por um duque. Pagou adiantado. Está em aberto.|Alguém tentou?>Três aventureiros. Voltaram sem o dele e sem o próprio.|E o mais triste?>Um menino pediu que trouxessem o pai. Pagou com um botão. O Bartholomew foi. Trouxe. O botão está na gaveta.',
    'Você nunca quis se aventurar?|Fui uma vez. Um javali comeu o meu relatório. Voltei e pedi uma mesa.|Sente falta?>Da mata, não. Do relatório, sim. Estava bem escrito.|Você é importante aqui.>Sou eu que escrevo quem saiu e quem voltou. Gosto quando as duas listas ficam iguais.',
  ],
  otavio: [
    'Como vai a colheita?|Se chover, apodrece. Se não chover, seca. Então vai ótima, dentro do costume.|E as abóboras?>Uma delas já não passa na porteira. Vamos ter de aumentar o mundo.|Você nunca está satisfeito?>Estive em 1207. Uma terça-feira. Achei estranho e fui dormir.',
    'Dava para plantar na guerra?|Dava. De noite. O arado batia em ferro. Aprendi a plantar pelo som.|E colheu?>Muita flecha e um pouco de milho. Das flechas fiz a cerca. É a melhor cerca da região.|Que tristeza.>Era. Agora a cerca tem feijão subindo. Feijão não liga para história.',
  ],
  filo: [
    'Quem ensinou você a costurar?|Minha mãe, no escuro. A gente não podia acender vela. Até hoje, se eu quiser um ponto perfeito, fecho os olhos.|Que história.>É só linha, criatura. Mas segura muita coisa.|E o que costuravam?>Bandeira de dia. Bandagem de noite. Hoje faço vestido de noiva e choro no mesmo lugar.',
    'E a Madame Genevieve?|Aquela exagerada! Pluma em cima de pluma! Um horror! ...Ela me mandou um corte de veludo no meu aniversário. Azul. Lindo. Odeio.|E o que você mandou?>Um avental. Sem uma pluma. Soube que ela usa em casa.|Vocês são amigas.>Rivais! É muito mais íntimo.',
  ],
  quirino: [
    'Quantos primos você tem?|Treze, com carroça. Tem um padeiro também, mas a família não toca no assunto.|E são todos carroceiros?>É doença de sangue. A gente nasce e a parteira já pergunta para onde vai.|O que fez o padeiro?>Ficou. No mesmo lugar. A vida inteira. A vó nunca superou.',
    'Como se chama a mula?|Sra. Mula. Tentei outros nomes. Ela não respondeu até eu pôr o "senhora".|E ela gosta de você?>Ela me tolera em voz alta e me segue em silêncio. É amor. É igual à minha tia.|É teimosa?>Ela tem convicções. Teimoso sou eu, que discuto.',
  ],
  winifred: [
    'Tem mesmo um fantasma?|Tem! Paga em dia, não suja e fecha a janela quando chove. Se todos os hóspedes fossem mortos eu estava rica.|E ele fala?>Suspira no quarto quatro. Acho que não gosta do papel de parede. Nem eu.|Quem ele foi?>Um hóspede que disse "só mais cinco minutos". Bom, está cumprindo.',
    'Quem foi o pior hóspede?|Um general. Quis dormir com o cavalo. O cavalo reclamou do ronco. Dei o quarto ao cavalo.|E o melhor?>Uma senhora anã. Ficou uma noite, consertou a escada e deixou um bilhete: "agora sim".|E eu?>Você limpa os pés. Está em quarto lugar, atrás do fantasma.',
  ],
  crianca1: [
    'Você vai ser pirata mesmo?|Vou! Ou cartógrafo! Ou os DOIS! Eu desenho o mapa e depois roubo ele de mim!|E padeiro?>Alguém tem de fazer o pão do navio!|E a sua mãe?>Ela disse que pirata também arruma a cama. Isso atrapalhou bastante.',
    'Tem medo de monstro?|EU? Não! ...Tem um debaixo da cama. Mas a gente combinou. Eu não desço o pé e ele não sobe a mão.|Quer que eu olhe?>Não! Ele é tímido! Deixa um biscoito que ele gosta!|E como ele se chama?>Roberto.',
  ],
  velho1: [
    'Como foi cavar aquele poço?|Um anão, um lagarto e eu. O anão dizia "mais fundo", o lagarto "mais quente" e eu "socorro".|E como se entenderam?>Com sede. Sede fala todas as línguas.|Ainda são amigos?>O anão morreu velho. O lagarto me manda areia todo ano. Está num pote. Ponho o pé quando faz frio.',
    'O senhor ainda acorda às quatro?|Todo dia. Mas agora eu faço café e fico escutando ninguém atirar. É o melhor som do mundo.|E não volta a dormir?>Para quê? Já dormi com um olho só por anos. Agora quero ver a manhã com os dois.|Posso vir tomar café?>Às quatro? ...Pode. Traga pão. E não fale até as cinco.',
  ],
  lirien: [
    'Como você escolhe o que desenhar?|O que alguém ia sentir falta se sumisse. Aquela árvore torta, por exemplo. Ninguém usa. Todo mundo vira nela.|Desenhe a minha casa.>Já está. Com fumaça na chaminé. Eu desenhei antes de você acender.|E o que você deixa de fora?>Os lugares onde alguém me pediu segredo. São onze manchinhas de chá. Muito convincentes.',
    'Como era o seu irmão?|Faelin. Andava olhando para cima e tropeçava em tudo. Dizia que o chão já estava mapeado.|Você tem saudade?>Quando acerto uma curva, eu ainda viro para mostrar. Todo dia. É um hábito bom. Fica nele um pouquinho.|O que ele ensinou?>Que linha reta é preguiça. Desde então, nunca desenhei uma.',
  ],
  dorin: [
    'Como é conversar com pedra?|Você fala, ela pensa. Uns cinquenta anos. Aí ela responde e você já esqueceu a pergunta! É igual ao meu tio!|E o Percival?>É a melhor pedra que eu conheço! Nunca me interrompeu! Nunca me emprestou dinheiro também!|O que ela disse hoje?>"..." Mas com um tom! Você tinha de ouvir o tom!',
    'Por que você saiu de casa?|Queriam que eu cavasse para baixo, igual a todo mundo. Eu cavei para o lado. Saí no sol. Que susto! Que lindo! Que susto!|E a sua mãe?>Manda meia! Toda semana! Tenho cento e quatro meias! Ela está brava em lã!|Você se arrepende?>Só na hora do ensopado dela. Então... três vezes ao dia. Mas passa!',
  ],
  helena: [
    'Quem ensinou você?|Meu pai. Ele batia o ferro como quem pede desculpas. Fazia espada para a guerra e não olhava para quem levava.|E você olha?>Nos olhos. E digo: devolva. Já devolveram setenta e uma.|Ele viveu para ver a paz?>Viveu uma semana dela. Fez um garfo. Foi a última coisa. Eu almoço com ele todos os dias.',
    'Qual foi o seu melhor trabalho?|Um martelinho. Para uma menina que vinha olhar da porta. Hoje ela é a minha aprendiz. A sem sobrancelha.|Não foi uma espada?>Espada é fácil. Só tem uma ideia.|Faria um para mim?>Ganhe um calo primeiro. Aqui. Não aí. AQUI. Depois a gente conversa.',
  ],
  sskar: [
    'Como é o reino dos lagartos?|Silêncio, sol e sopa. Sentam-se quarenta numa pedra e ninguém diz nada até alguém rir. Alguém sempre ri.|Do que riem?>Da sopa! Ela faz um barulhinho! Você precisava ouvir!|Você sente falta?>Do calor no chão. Aqui eu durmo com um tijolo. Dei um nome a ele. Mamãe.',
    'Foi difícil no começo?|Atravessavam a rua. Eu sorria, atravessavam mais depressa. São muitos dentes, eu sei.|E o que mudou?>O inverno! Todo mundo tossindo! Pus uma chaleira na porta. O primeiro foi um guarda. Bebeu, chorou e trouxe a tropa.|Que bom que você ficou.>Eu também acho. Prove isto. Agora vamos chorar os dois, mas de gengibre.',
  ],
  baltazar: [
    'Como você perdeu o olho?|Contrato de cinco moedas. "Tirar um gato da árvore." Letra miúda: "o gato é do tamanho da árvore".|E tirou?>Tirei. Ele mora comigo. Dorme no pé da cama. A cama é dele.|E as cinco moedas?>Descontaram o olho.',
    'Quem foi o melhor aventureiro que você conheceu?|Uma moça chamada Beatrice. Um dia por aí. Voltou, pediu uma mesa e nunca mais perdeu ninguém. Isso é ser melhor.|A Beatrice de Barrovelho?>Se contar que eu disse isso, eu nego e aumento a sua conta.|E eu?>Você volta. É a primeira qualidade. As outras se compram.',
  ],
  odete: [
    'De onde vêm as suas ideias?|De ver gente triste bem vestida e gente feliz mal vestida, meu bem. Eu tento apresentar as duas.|E consegue?>Uma vez. Um casamento. Chorei dentro de um chapéu de quatrocentas moedas.|E eu, em qual das duas estou?>Feliz. Muito. Dá para ver daqui. Pela bainha.',
    'Você conhece a Dorothy?|A de Barrovelho? Um ponto firme, reto, sem imaginação! PERFEITO! Não suporto!|Ela usa o seu veludo?>USA? Ela USA? Em quê? Numa cortina?! ...Num vestido? (procura uma cadeira) Traga água. E o endereço dela.|Trabalhem juntas.>Que ideia pavorosa. "Genevieve e Dorothy". ...Ficaria bem numa placa. Pavoroso.',
  ],
  ivone: [
    'O que é mana, exatamente?|Imagine que o mundo está cantarolando e você é um copo. Quando o tom é o seu, treme.|E se quebrar o copo?>Aí a gente junta os cacos e chama de "experiência". Tenho uma caixa cheia.|E qual é o meu tom?>Não posso dizer. Mas é afinado. A colher ali no canto está tremendo por sua causa.',
    'Você já explodiu alguma coisa?|Esta semana? Ou em geral?|Esta semana.>Só o bule. Mas ele voltou! Um pouco mais alto! Agora serve chá para o andar de cima!|Em geral.>Então precisamos de chá, de tempo e de um advogado.',
  ],
  plinio: [
    'Você mora onde?|Eu? Num quartinho. Sem vista. Com goteira. Quer dizer, "aconchegante, com água corrente"!|Por que não compra uma casa?>Porque eu ia ter de negociar comigo, e eu sou terrível!|Isso é triste.>É TEMPORÁRIO! Há onze anos! Olhe que vista tem a palavra temporário!',
    'Qual foi a pior casa que você vendeu?|Uma sem escada. Tinha dois andares. O de cima era "surpresa".|E compraram?>Um casal de elfos! Subiram pela árvore! Me mandam frutas até hoje!|E a melhor?>Uma pequena, feia, na esquina. Vendi a uma viúva. Ela pôs uma cadeira na porta e a rua inteira melhorou.',
  ],
  aurelio: [
    'Você se casou três vezes?|Duas errei a pessoa, uma acertei. A certa se foi no inverno de 1210. Continuo casado. Só almoço sozinho.|Como ela era?>Usava um anel de lata. Eu, joalheiro! Dizia que brilhava igual quando ela ria. Era verdade.|Sinto muito.>Não sinta, sinta-se. Aqui, sente. Vou lhe mostrar uma pedra que ela chamava de feia. É a minha favorita.',
    'Qual foi o pedido mais difícil?|Um anel para um elfo e um anão. Um dedo era um junco e o outro, uma salsicha.|E o que você fez?>Um bracelete para ela e um anel para ele, da mesma prata. Encaixam. Ninguém sabe, só os dois. E agora você.|E deu certo?>Vêm polir todo ano. Brigam na porta. Entram de mãos dadas.',
  ],
  judite: [
    'De que madeira você mais gosta?|Cerejeira. Escurece com o tempo e fica mais bonita. Como a gente devia.|E a pior?>A que cresceu depressa. Não aprendeu nada, empena na primeira chuva.|E eu, que madeira sou?>Freixo. Verga e não quebra. Range um pouco de manhã.',
    'O seu primo é forte mesmo?|Levou um guarda-roupa nas costas. Com a tia dentro. Ela não quis sair, estava escolhendo.|E ele cobra?>Pão. Mas pão por metro.|Como ele se chama?>Barnfred. Era para ser carroceiro. Ele É a carroça.',
  ],
  teodoro: [
    'O que você acha dos mapas da Lírien?|A lápis! Quem desenha a lápis admite que pode errar! ...E ela não erra. É insuportável.|Já disse isso a ela?>Mandei uma carta anônima elogiando. Ela me respondeu. Com o meu nome.|E o seu maior erro?>Desenhei uma ilha que era uma mosca. Dois navios foram procurar. Um achou. Isso é o que me assusta.',
    'Falta algum lugar no mapa?|O deserto dos lagartos. As dunas andam. Eu desenho, elas mudam, escrevem para mim rindo.|E como resolver?>Pensei num mapa que se sacode. O conselho não aprovou.|Eu trago notícias de lá.>Traga em graus, passos e, se possível, com um copo de areia. Para eu me situar.',
  ],
  cosma: [
    'Você e o Percival são gêmeos?|Eu nasci primeiro! Seis minutos! Ele ficou lá negociando!|E se parecem?>Só de costas e só com fome. Ele herdou a orelha do papai. As duas!|Sente falta dele?>Mando pão toda semana. Ele diz que vende. Eu sei que ele come. Está na camisa.',
    'Qual é o segredo do pão?|Bater com raiva e deixar descansar com carinho. Raiva de quem? Isso é entre mim e a massa.|E o pão de mel?>Receita de uma anã que ficou presa aqui num inverno. A gente não se entendia. Aí ela provou o meu e balançou a cabeça. Que ofensa! Que aula!|Vou querer dois.>Vai levar quatro. Eu vi como você olhou o terceiro.',
  ],
  ratinho: [
    'Onde você mora?|Em todo lugar. É ótimo. A sala é enorme, só chove um pouco.|Isso não é perigoso?>O perigo também mora. A gente se cumprimenta. Cada um no seu beco.|Você tem fome?>...Nunca. Só às vezes. Entre o café e o café. (já está comendo o seu pão) Que pão?',
    'Como você sabe de tudo?|Fico quieto e sou pequeno. As pessoas contam segredo para quem elas não veem.|E qual é o melhor?>O guarda da ponte escreve poemas. Sobre a ponte. São bons. Eu decorei um.|Já se arrependeu de saber algo?>De um. Do rei. Não do nosso. Eu esqueci. Quer dizer, eu digo que esqueci.',
  ],
  thrain: [
    'Quem sentava do outro lado da fonte?|Um humano chamado Walter. Eu quase o matei em 1199. Ele quase me matou em 1200. Depois jogamos dama por onze anos.|E quem ganhava?>Ele roubava. Mal. Eu deixava. No fim, os dois sabiam.|Ele faz falta.>Eu mexo as peças dele também. Continua roubando, o desgraçado.',
    'A Bruna é sua filha?|É. Grita daquele jeito porque nasceu numa trincheira. Tinha de vencer o canhão. Venceu.|Você vai vê-la?>A gente mora na mesma rua. É a rua mais comprida do reino. Mas eu escuto. Todo dia eu escuto.|Fale com ela.>Um dia. Eu estou treinando a primeira frase. É "oi". O problema é o que vem depois.',
  ],
  bia: [
    'Como você achou o Bigode?|Ele que me achou! Entrou na minha casa e deitou no meu chapéu! Aí o chapéu ficou dele!|E o que ele come?>Peixe, pudim e a carta do papai! A carta era chata mesmo!|Ele gosta de mim?>Ele piscou! Uma vez é "talvez"! Pisca de volta! Devagar! ISSO! Agora vocês são primos!',
    'Que segredo é esse do pudim?|É que a cozinheira do palácio esconde um atrás da farinha! E a princesa SABE!|E quem come?>As duas! De noite! No chão! Eu vi pela janela! A coroa estava no pudim!|Vou guardar segredo.>Então jura pelo Bigode! Com o dedinho! O seu é grande, serve por dois!',
  ],
  amelia: [
    'O que é mais difícil em governar?|Sentar. Oito horas. As cadeiras são da época da guerra. Foram feitas para as reuniões serem curtas.|E o povo?>O povo eu ouço em pé. Fujo pela cozinha e compro pão. Metade das leis nasceu na fila.|E o seu pai?>Me manda recados pelo mordomo. O último dizia "bom". Só. Dormi com o papel.',
    'Como foi reunir os quatro reinos?|O anão não come verde, o elfo não come nada que tinha rosto, o lagarto não come frio e o nosso conde não come calado.|E o que serviu?>Pão. Quente. Discutiram três horas de quem era a melhor manteiga. No fim, assinaram com os dedos engordurados.|Você foi corajosa.>Fui teimosa de coroa. De longe é parecido.',
  ],
  peregrine: [
    'Como o gato contratou você?|Entrou, olhou os quatro cômodos e se sentou no meu título. Entendi que a entrevista era minha.|E o salário?>Ele me traz um rato por mês. É simbólico. O do Natal ainda andava.|E as terras do seu avô?>São dele agora. Assinou com a pata. O tabelião disse que já viu piores.',
    'Por que ele odeia terça-feira?|Terça-feira o Visconde lava o ganso. O barulho atravessa a praça. O Barão considera um insulto líquido.|Já tentaram fazer as pazes?>Marcamos um chá. Quebrou-se louça de três séculos. Foi muito aberto o diálogo.|E o senhor, odeia o Visconde?>O Mortimer? Dançamos juntos aos quinze anos. Não conte ao Barão.',
  ],
  mortimer: [
    'O que o General faz o dia todo?|Ronda às seis. Milho às sete. Desconfiança até o anoitecer. Eu anoto.|E o senhor, descansa?>Quando ele fecha um olho. O outro fica em mim. É uma carreira exigente.|Ele já atacou alguém?>Um duque, dois poetas e uma estátua. A estátua ainda não pediu desculpas.',
    'Por que um nobre serve a um ganso?|Porque passei a vida servindo a homens que grasnavam pior.|É um bom motivo.>E ele nunca me pediu dinheiro emprestado. Isso, na corte, é santidade.|E o Lord Peregrine?>Um grande homem. Do lado errado da praça e do bicho. Mande lembranças. Discretas. Sem penas.',
  ],
  guarda1: [
    'Já prendeu alguém?|Um homem que roubou uma maçã. Aí ele me deu metade. Tive de prender nós dois.|E quem soltou?>O sargento. Ficou com o caroço.|O que é mais difícil?>Parecer que estou vendo alguma coisa.',
  ],
  guarda2: [
    'Dói ficar em pé doze horas?|Finalmente alguém perguntou! Dói! Aqui, aqui e aqui! E no orgulho, que é o pior, porque não dá para coçar!|Sente um pouco.>Se eu sentar, o elmo cai para a frente e eu fico no escuro. Já aconteceu. Durou uma tarde.|E o que você pensa?>Conto janelas. Ontem tinha uma a mais. Não tenho dormido.',
  ],
  viajante1: [
    'Para onde você está indo?|Para onde acabar a música. Ainda não acabou, então ando.|E de onde você vem?>De uma casa com sete irmãos. Saí para ouvir o meu próprio pensamento. Era uma canção. Que sorte.|E a bota perdida?>A Clotilde? Ficou num brejo. Ela escolheu. Mando um verso de vez em quando.',
  ],
  viajante2: [
    'Como você conheceu a Rosalind?|Eu estava congelando. Ela estava cantando. Fui na direção do barulho. Tinha fogo. Fiquei.|E faz tempo?>Quatro invernos. Eu conto em invernos porque dói mais e assim parece que valeu mais.|Ela canta bem?>Não sei. No meu povo ninguém canta. Para mim, é a melhor do mundo e a única.',
  ],
  ysmere: [
    'Como você chegou a capitã?|Fiquei acordada mais tempo que os outros. Cem anos, mais ou menos. Um dia olharam e só tinha eu.|E você nunca dorme?>Durmo em pé, de olho aberto, às quartas. Não consta no relatório.|O rei confia em você.>Confia. Por isso eu não posso confiar em mais ninguém por ele. É um cansaço muito honrado.',
    'O que você guardava antes do rei?|Uma ponte. Sozinha. No inverno de 1201 passou um humano ferido. O regulamento dizia uma coisa. Eu disse "corra".|E alguém soube?>Eu relatei. Letra por letra. O rei leu, dobrou o papel e me promoveu.|Você fez o certo.>Hoje eu sei. Na época só sabia que ele tinha pouca idade e muita neve na bota.',
  ],
  _primo: [
    'Você é mesmo primo do Barnaby?|Pelo lado da roda. Na nossa família o parentesco é por eixo.|E vocês se dão bem?>Nos vemos de carroça, um indo e outro vindo. Dá tempo de um "ô!" e de um pão jogado.|São quantos primos?>Mais do que cidade. Quando sobrar primo, a gente funda uma.',
    'Como é passar a vida na estrada?|Você conhece todo mundo de passagem e a mula em profundidade.|E não cansa?>Cansa o que está sentado em cima. Eu sou esse.|Qual é a melhor parte?>A última curva antes de qualquer cidade. O cheiro de pão chega antes da placa.',
    'Qual foi a carga mais estranha?|Um piano, uma cabra e uma noiva. Só a cabra sabia tocar.|E chegaram bem?>A noiva mudou de ideia no meio e ficou com o piano. A cabra casou.|E a mais pesada?>Uma carta. Não me pergunte. Foram três dias e eu não assobiei nenhum.',
  ],
  _guarda: [
    'O que você guarda, exatamente?|O portão. Ele nunca foi embora. Considero um sucesso.|E se alguém quiser entrar?>Entra. É um portão. O meu trabalho é olhar com cara de quem deixou.|E à noite?>À noite guardo a tocha. Ela é boa ouvinte e queima se eu cochilo perto.',
    'Você já viu alguma coisa perigosa?|Uma vez, um urso. Ele me olhou, eu olhei para ele, e nós dois fingimos que o outro era uma árvore.|E o que aconteceu?>Ganhei. Eu fui a melhor árvore. Tenho casca, tenho postura.|E agora, está calmo?>Agora só tem você. É perigoso?... Não responda, que eu teria de anotar.',
    'Você gosta deste trabalho?|Gosto da hora em que troca o turno. Aí eu gosto de tudo.|O que fazia antes?>Soldado. Lá também se ficava de pé, só que gritavam. Aqui só me dão bom-dia.|O elmo pesa?>Pesa. Mas sem ele as ideias esfriam. Tenho poucas, preciso das quentes.',
  ],
};

/** o que perguntam a você: 'escolha|reação|o que a pessoa lembra outro dia' */
export const PERGUNTAS = {
  bicho: { t: 'Rápido, sem pensar: gato ou cachorro?', r: [
    'Gato|Sabia. Você entra nos lugares como quem já mora neles.|Você é gente de gato. Eu contei a um gato. Ele já sabia.',
    'Cachorro|Que alegria simples. Falta mais gente assim, de rabo abanando.|Lembrei de você: um cachorro me seguiu a manhã inteira, feliz com nada.',
    'Ganso|Ganso?! ...Respeito. E um pouco de medo. Mais medo.|Vi um ganso e atravessei a rua. Depois lembrei que você gosta. Voltei e pedi desculpa.',
  ] },
  comida: { t: 'Se só pudesse comer uma coisa para sempre, qual seria?', r: [
    'Pão|Resposta de quem já passou fome e não esqueceu. Boa resposta.|Guardei uma ponta de pão, a mais tostada. Você disse que comeria isso para sempre.',
    'Sopa|Sopa muda todo dia. Então você trapaceou. Gostei.|Hoje fiz sopa e pensei na sua trapaça. Fiz duas. São a mesma, com outro nome.',
    'Bolo|Vai viver pouco e muito bem.|Tinha bolo ontem. Tinha. Eu ia guardar. A intenção foi linda.',
  ] },
  medo: { t: 'Do que você tem medo? Pode dizer baixinho.', r: [
    'De perder alguém|...É. Esse não passa. Mas ele mostra onde a gente mora de verdade.|Aquilo que você disse, de perder alguém. Passei na casa da minha irmã. Foi por sua causa.',
    'De ficar sem fazer nada|Ah, então sente aqui comigo que eu ensino. Perde-se o medo em dez minutos.|Hoje eu não fiz nada, de propósito. Fiz por você, para mostrar que não morde.',
    'De galinha|Não ria, eu entendo. Elas olham de lado. Quem olha de lado tem plano.|A galinha da esquina perguntou de você. Eu disse que você tinha mudado de cidade.',
  ] },
  sonho: { t: 'Quando a aventura acabar, o que você vai fazer?', r: [
    'Abrir uma loja|Venda algo que não estrague e não fale. Aprendi do jeito difícil.|Vi uma loja vazia e pensei em você atrás do balcão. Ficou bem, na minha cabeça.',
    'Uma horta|Horta é uma aventura que não morde. Só a abobrinha, às vezes.|Separei umas sementes para a sua horta. Quando houver. Elas esperam bem.',
    'Ela não acaba|Era o que eu dizia. Aí o joelho entrou na conversa.|Ainda na estrada? Você disse que não acaba. Estou começando a acreditar.',
  ] },
  casa: { t: 'O que faz de um lugar uma casa?', r: [
    'Quem mora nela|Pois é. O resto é parede com opinião.|Ontem a casa encheu de gente e eu lembrei do que você falou. Cabia mais um. Cabia você.',
    'Uma cama boa|Prático! Quem dorme bem perdoa até a goteira.|Troquei o meu colchão. Culpa sua. Nunca dormi com tanta alegria.',
    'O cheiro|É verdade. Eu saberia voltar para a minha de olhos fechados. Já voltei.|Hoje a rua cheirava à cozinha da minha mãe. Lembrei de você ter dito aquilo.',
  ] },
  chuva: { t: 'Chuva na janela ou sol na cara?', r: [
    'Chuva na janela|Com cobertor, claro. Chuva sem cobertor é só molhar.|Choveu e eu pus uma cadeira perto da janela. Você tem razão. É teatro de graça.',
    'Sol na cara|Então acorda cedo. Ou dorme em lugar errado.|Dormi no sol por sua causa. Olhe o meu nariz. OLHE.',
    'Vento|Ninguém nunca escolhe vento. Você é uma pessoa interessante. E despenteada.|Ventou e o meu chapéu foi embora. Pensei: foi visitar você.',
  ] },
  dinheiro: { t: 'Achou uma bolsa de moedas no chão. E agora?', r: [
    'Procuro quem perdeu|Existe gente assim! E fala comigo! Vou contar em casa.|Achei uma moeda. Uma. Procurei o dono o dia inteiro. É sua a culpa.',
    'Olho para os lados|Honestidade é isso: contar que olhou.|Achei uma moeda e olhei para os lados. Aí comecei a rir. Você me estragou.',
    'Pago uma rodada|O dono vai chorar bebendo. Já é metade do consolo.|Alguém pagou uma rodada ontem sem dizer por quê. Eu brindei a você, por via das dúvidas.',
  ] },
  magia: { t: 'Se você tivesse uma magia só, bem pequena, qual queria?', r: [
    'Meia sempre seca|...Isso não é pequeno. Isso é a maior de todas. Tremi.|Pisei numa poça e pensei na sua magia. Chorei um pouco. Dos pés para cima.',
    'Achar o que perdi|Eu usaria no meu juízo. E num botão verde, de 1207.|Achei o botão verde! Estava na roupa. Você falou de achar e pronto, achei.',
    'Entender os bichos|Cuidado. E se eles só reclamarem? O meu burro tem cara de que reclama.|O burro me olhou esquisito hoje. Se você um dia aprender, pergunte o que eu fiz.',
  ] },
  segredo: { t: 'Me conte uma coisa que ninguém sabe sobre você.', r: [
    'Eu canto escondido|Todo mundo canta escondido. O segredo é a música. Era qual? Não, não diga.|Ouvi alguém cantando na estrada e quis muito que fosse você.',
    'Já chorei com um pão|Era bom ou caiu no chão? Os dois casos são justos.|Provei um pão hoje que mereceu lágrima. Lembrei de você na segunda mordida.',
    'Não vou contar|Isso! Assim é que se guarda! Passou na prova.|Continuo pensando no seu segredo. Não conte. Está me fazendo companhia.',
  ] },
  manha: { t: 'Você acorda de bom humor?', r: [
    'Sempre|Que coisa assustadora. Fique onde eu possa ver.|Acordei de bom humor hoje. Estranhei. Acho que peguei de você.',
    'Só depois de comer|Como todo ser vivo decente.|Antes do café eu não falo com ninguém. Você me entende. Por isso já comi antes de vir.',
    'Defina "acordar"|HA! Alguém dê uma cadeira a esta pessoa.|Hoje levantei, andei e trabalhei. Acordar mesmo, foi agora, quando vi você.',
  ] },
  amigo: { t: 'Como se sabe que alguém é amigo de verdade?', r: [
    'Aparece quando chove|E com o próprio guarda-chuva. O falso vem pedir o seu.|Choveu forte e um vizinho apareceu com uma tábua. Lembrei do que você disse. Era isso mesmo.',
    'Ri das piadas ruins|Então eu não tenho amigo, tenho plateia. É quase igual. Rende menos.|Contei uma piada péssima ontem. Uma pessoa riu. Já convidei para jantar.',
    'Diz a verdade|Aí se perde uns três e se ganha um. Compensa.|Um amigo me disse que eu ronco. Agradeci. Pensei em você e quase não me ofendi.',
  ] },
  viagem: { t: 'Qual foi o lugar mais bonito que você já viu?', r: [
    'Uma cidade nas árvores|Dizem que lá se varre a casa e a sujeira cai no vizinho. Que sonho.|Sonhei com a cidade nas árvores. Caí da cama. Fazia parte, imagino.',
    'Uma montanha por dentro|Por dentro! E eu que só olho a montanha por fora. Que desperdício.|Olhei para a serra hoje e pensei: tem gente jantando ali dentro. Você estragou a minha paisagem. Melhorou.',
    'A volta para casa|...É. Vista nenhuma ganha dessa. Nem com pôr do sol.|Voltei para casa devagar ontem, olhando. É bonito mesmo. Eu nunca tinha reparado na minha porta.',
  ] },
  musica: { t: 'Que música fica na sua cabeça?', r: [
    'Uma de ninar|Da sua mãe? Não responda. Dá para ver que é.|Cantei uma de ninar para o meu cachorro. Dormimos os dois. Ele acordou primeiro.',
    'Uma que não sei a letra|Então é a mesma de todos nós! La la la, alguma coisa, coração!|La la la, alguma coisa, coração. Está comigo há dias. A culpa é sua.',
    'Nenhuma, silêncio|Que luxo. Na minha tem um tambor desde o casamento da minha prima.|O tambor parou ontem à tarde. Um minuto. Pensei em você e aproveitei cada segundo.',
  ] },
  paz: { t: 'Você acha que esta paz dura?', r: [
    'Dura, se a gente cuidar|É. Igual a telhado. Ninguém elogia, mas todo mundo dorme embaixo.|Consertei uma telha do vizinho que nem fala comigo. Por causa do seu "se a gente cuidar".',
    'Tenho medo que não|Eu também. Por isso planto coisa que demora. É a minha teimosia.|Plantei uma nogueira. Só dá noz daqui a dez anos. É a minha resposta ao seu medo.',
    'Já durou hoje|...Que jeito bom de contar. Um por um. Vou usar esse.|Durou hoje também. Está vendo? Estou contando do seu jeito.',
  ] },
  tempo: { t: 'Se pudesse voltar um dia só, voltava para qual?', r: [
    'Um dia comum|Os comuns são os melhores. Só avisam depois.|Hoje é um dia bem comum. Estou prestando atenção nele, como você ensinou.',
    'Nenhum, prefiro amanhã|Gente que olha para a frente tropeça menos. Ou tropeça em coisa nova.|Ontem você queria amanhã. Pois já chegou. O que achou?',
    'O dia em que cheguei|E o que você ia fazer de diferente? ...Nada? Então foi um bom dia.|Lembra de quando chegou? Eu lembro. Você tinha cara de quem ia ficar.',
  ] },
  briga: { t: 'Uma briga entre um urso e cem patos. Quem ganha?', r: [
    'O urso|É o que ele pensa também. Até o pato quarenta.|Vi três patos hoje. Imaginei mais noventa e sete. Mudei de rua.',
    'Os patos|Isso! União! E bico! Você entende de estratégia!|Contei a sua resposta na taverna. Houve votação. Os patos venceram por dois.',
    'Ninguém, viram amigos|...Cem patos e um urso amigo. Eu pagaria para ver essa rua.|Desenhei o urso com os patos em cima. Está na minha parede. Todo mundo pergunta.',
  ] },
  presente: { t: 'Qual foi o melhor presente que você já ganhou?', r: [
    'Uma arma|Fria, mas útil. Como a minha tia.|Ganhei uma faca de queijo e me senti como você. Já venci dois queijos.',
    'Um abraço|E não ocupa espaço, nem enferruja. Pena que não se guarda na gaveta.|Abracei o meu irmão ontem. Ele perguntou quem morreu. Expliquei que foi ideia sua.',
    'Uma segunda chance|...Quem dá isso não embrulha. Você reparou? Só entrega.|Dei uma segunda chance ao meu cunhado. Ele já usou. Vou ver se tenho uma terceira.',
  ] },
  barulho: { t: 'Qual é o seu barulho preferido?', r: [
    'Fogo estalando|É o fogo dizendo que ainda está ali. Eu também gosto que digam.|Acendi o fogo só para ouvir. Nem estava frio. Estalou bonito. Pensei em você.',
    'Alguém rindo longe|E a gente ri também, sem saber de quê. É o melhor contágio.|Alguém riu na rua de baixo ontem e eu ri junto, na minha cozinha. Boa escolha, a sua.',
    'Moedas|Honestíssimo. E em qualquer língua, repare.|Caiu uma moeda e nove pessoas se viraram. Pensei: olha, a orquestra que você gosta.',
  ] },
  chapeu: { t: 'Você acha que eu ficaria bem de chapéu?', r: [
    'Muito bem|Eu também acho! Só faltava alguém de fora dizer! Vou comprar dois!|Quase comprei o chapéu! Experimentei onze! O vendedor chorou, mas foi lindo!',
    'Depende do chapéu|Resposta de quem já viu um chapéu errado. É uma ferida que não fecha.|Vi o chapéu errado hoje. Estava em outra pessoa. Pensei no seu "depende".',
    'Melhor não|...Doeu, mas foi rápido. Agradeço. Economizei três moedas.|Economizei três moedas em chapéu e gastei em pão. Você me fez um bem danado.',
  ] },
  crianca: { t: 'Como você era em criança?', r: [
    'Subia em tudo|E descia como? ...Caindo. Claro. Isso explica a sua profissão.|Vi uma criança em cima de um telhado e pensei: aí vai mais uma pessoa igual a você.',
    'Quieta, num canto|As quietas escutam tudo. Depois crescem e surpreendem. Olhe só.|Tem uma criança quieta na escola. Contei a ela sobre você. Sorriu. Quieta.',
    'Não me lembro bem|...Então invente uma infância boa. A minha tem um pônei. Nunca tive pônei.|Pus um pônei na sua infância também. O nome é Trovão. De nada.',
  ] },
  coragem: { t: 'O que é coragem, para você?', r: [
    'Ir com medo mesmo|É. Sem medo é só distração.|Fui ao dentista ontem. Com medo. Mesmo assim. Era para você ter visto.',
    'Dizer "errei"|Isso eu só vi duas vezes. Uma foi no espelho. Demorou.|Eu disse "errei" em casa. Houve silêncio. Depois, bolo. Recomendo.',
    'Comer na cantina|HA! Medalha para você! De ferro! Para combinar com o ensopado!|Comi na cantina. Sobrevivi. Achei que você devia saber que agora somos dois.',
  ] },
};

for (const l of [PESSOAL_14, PESSOAL_17, PESSOAL_18, PESSOAL_19, PESSOAL_22, PESSOAL_23, PESSOAL_24, PESSOAL_25, PESSOAL_26, PESSOAL_28, PESSOAL_29, PESSOAL_30, PESSOAL_31, PESSOAL_32]) for (const [k, t] of Object.entries(l)) (PESSOAL[k] ||= []).push(t);
