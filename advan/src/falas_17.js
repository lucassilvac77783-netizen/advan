// Falas da 1.7: armas de chefe e troca entre amigos. 'pergunta|resposta|você>resposta|você>resposta'
export const PESSOAL_17 = {
  ambrose: 'Você consegue forjar uma arma de chefe?|Consigo copiar. Sai igualzinha e não faz nada. Tem raiva dentro da original, e raiva eu não tenho em estoque.|E a clava do Rei Goblin?>Aquilo é um poste com pregos! Uma obra-prima! Eu tenho inveja daqueles pregos.|Dá para melhorar uma?>Mexer eu não mexo. Já bati numa dessas e ela bateu de volta.',
  anselmo: 'O que acha de quem troca em vez de comprar?|Acho lindo. E ruim para mim. Lindo e ruim, como sopa de domingo.|E se a troca for injusta?>Quem leva a melhor põe umas moedas por cima. É a única lei que eu nunca vi ninguém discutir duas vezes.|Já trocou alguma coisa?>Uma vaca por um violino. A vaca tocava melhor.',
  bruna: 'Quanto pesa a clava do Rei Goblin?|PESA UMA BRUNA E MEIA! Eu medi! Usei a mim mesma!|E dá para erguer?>DÁ! Com o joelho, o orgulho e um amigo olhando!|Prefiro uma espada.>Espada é clava que passou fome! Mas eu respeito!',
  halric: 'Você compra arma de chefe?|Compro, limpo e devolvo o nome ao dono quando descubro. A espada do cavaleiro de osso está comigo no caderno há nove anos. Sem nome.|E se eu achar outra?>Então são duas pessoas esquecidas. Traga assim mesmo. A gente procura junto.|Posso usar em batalha?>Pode. Só não ria dela. Ela já perdeu uma vez.',
  thrain: 'Qual foi a melhor arma que você já teve?|A que eu dei. Troquei meu martelo pelo de um amigo, na véspera de uma batalha. Os dois lutaram pior e ninguém morreu.|E ficou com o dele?>Está na parede. Torto para a esquerda. Ele também era.|Vale a pena trocar?>Vale quando os dois acham que saíram ganhando. Aí ninguém devolve.',
  otavio: 'Já viu um chefe goblin de perto?|Vi a clava. O resto estava atrás dela.|E o que você fez?>Elogiei a madeira. Ele parou para olhar. Eu corri.|Eu trouxe a clava dele.>Bonita. Dá uma boa estaca de tomate. Não faça essa cara, tomate é exigente.',
  filo: 'Dá para costurar luva com seda da Rainha?|Dá. A luva fica pronta antes de você terminar. Ela puxa a agulha.|Isso é bom?>É rápido. Bom é outra coisa, bom é quando ela larga a sua mão.|E você usaria?>Só para fazer barra de calça. Oito por minuto. Depois, um dia inteiro de cama.',
  marnie: 'Troca um peixe por uma espada?|Depende. O peixe é fresco?|A espada é de um capitão corvo.>Então põe duas moedas em cima e leva dois peixes. Espada não dá sopa.|E se eu quiser só o peixe?>Aí é compra. Compra é triste, mas eu aceito.',
  sskar: 'O tridente da serpente era de quem?|Do primo do meu avô! Ele jura! Todo lagarto tem um primo que jura!|E ele quer de volta?>Quer um retrato com ele! Você segura, ele conta a história, todo mundo sai molhado!|Posso trocar por tempero?>PODE! Mas eu ponho umas moedas! Minha mãe me criou direito!',
  aerin: 'O que você vê numa lâmina de chefe?|O gesto repetido. A Lua Minguante só conhece um golpe, e ele é perfeito.|Dá para ensinar outro?>Dá. Ela aprende com quem erra devagar.|E se eu trocar por outra?>Escolha a mão antes da lâmina. Entregue a quem dança parecido.',
  hilda: 'Aceita uma troca, Hilda?|ACEITO! O que você tem? Não importa! Eu tenho ENSOPADO!|Uma garra do Bebe-Brasa.>Serve para virar carne na grelha! Leve dois pratos e um pão! E devolva os pratos!|E se a minha coisa valer mais?>Então eu ponho MOLHO por cima! Todo mundo tem a sua moeda!',
  qadir: 'Como se faz uma troca justa?|Cada um chora um pouco. Se só um chora, faltou moeda do outro lado.|E se ninguém chorar?>Então os dois são artistas, e eu quero os dois na minha caravana.|Tenho um ferrão enorme.>Guarde isso para baixo, por favor! Agora sim. Que lindo negócio nós vamos fazer!',
  suri: 'Vale guardar arma repetida?|Vale para dar. Coisa repetida é presente que ainda não sabe de quem é.|E vender?>Também. Mas moeda não lembra de você, e gente lembra.|Vou dar a alguém que anda comigo.>Então dê antes da masmorra. Depois, todo mundo já está com sono e agradece mal.',
};
export const FIOS_17 = [
  { c: '*', t: 'É verdade que os chefes agora largam a arma deles no chão?', r: [
    { t: 'É, cada um tem a sua.|Que falta de cuidado! Eu perco uma colher e não durmo.', r: ['A do Rei Goblin é enorme.|Claro. Quem tem coroa precisa compensar o resto.', 'Às vezes não vem.|Então ele escondeu. Chefe também tem os seus apegos.'] },
    { t: 'Ainda não consegui nenhuma.|Volte lá. Três visitas, e até goblin fica com vergonha de não oferecer nada.', r: ['Três vezes é muito.|É o que a minha tia diz do casamento. E ela já vai na quarta.', 'Vou chamar alguém.|Chame. Um segura o chefe, o outro procura debaixo do trono.'] },
  ] },
  { c: '*', t: 'Se eu trocar meu chapéu pela sua espada, saio ganhando?', r: [
    { t: 'Muito. Ponha umas moedas em cima.|Moedas? O chapéu já viu três casamentos e um incêndio!', r: ['No mesmo dia?|Foi um casamento animado.', 'Então fique com ele.|Fico. Ele também prefere.'] },
    { t: 'Depende do chapéu.|É este. Tem um ninho dentro, mas o inquilino é educado.', r: ['O ninho vai junto?|Vai, e o aluguel também. Meio grão por mês.', 'Fico com a espada.|Faz bem. Espada não pia.'] },
  ] },
];
