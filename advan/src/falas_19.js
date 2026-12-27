// Falas da 1.9: alianças, contratos divididos e a luz da experiência. 'pergunta|resposta|você>resposta|você>resposta'
export const PESSOAL_19 = {
  nicia: 'Dá para dividir um contrato com alguém?|Dá. Façam uma aliança e tragam o serviço pronto. Eu pago os dois. A Guilda acha isso caro. Eu acho justo.|E se só um trabalhar?>Aí o outro paga o jantar. Não está no contrato. Está na minha cara.|Já teve alguém assim?>Tive. A gente dividia tudo, menos a culpa. Foi o que acabou com a dupla.',
  crane: 'A Alfândega aceita entrega em dupla?|Aceita. Em três vias. Uma para cada pessoa e uma para mim, que gosto de guardar.|E se a caixa vier de um só?>A caixa não tem dois donos, tem dois nomes. É diferente. Assine aqui.|Você já teve um aliado?>O carimbo. Nunca me deixou na mão. Uma vez deixou na manga.',
  judite: 'Compensa caçar em dupla?|Claro! Metade do susto para cada um. O pagamento é inteiro. Eu fiz essa conta três vezes para ver se era verdade.|Quem fica com a glória?>Quem contar a história primeiro na taverna. Corra.|E se a gente brigar pelo troféu?>Serre no meio. Troféu com meia orelha tem mais história.',
  dorin: 'O que é aquela luz que sai do bicho?|É o que ele sabia. Não some. Voa para quem lutou e entra pelo peito.|E para quem ficou parado na outra sala?>Também. Buraco fundo não separa quem entrou junto. Mina ensina isso.|Dói?>Coça. Se doer, não era luz, era morcego.',
  lirien: 'Você já desenhou um mapa a quatro mãos?|Uma vez. A outra pessoa pôs um lago onde havia só saudade. Deixei. Ficou bonito.|E deu para usar?>Três viajantes acharam o lago. Não me pergunte como.|Faria de novo?>Com a mesma pessoa, sim. Com pressa, nunca.',
  skapti: 'Um aliado cura o quê?|Medo. Preguiça não, preguiça ele pega junto.|Receita quantos?>Um já resolve. Três, em casos graves. Acima disso é festa, e festa dá outra doença.|Tem contraindicação?>Tem. Aliado que cozinha mal. Leve pão.',
  bjarki: 'O que faz um bom aliado?|Ele bate no goblin. Você bate no goblin. Ninguém discute de quem era o goblin.|E se ele bater em todos?>Então o contrato é dos dois e a canseira é dele. Agradeça. Carregue o martelo dele na volta.|E você, bate em quantos?>Hoje, em ferro. Ferro não corre. Joelho agradece.',
  vezzo: 'Uma lâmina serve para dois?|Para dois, não. Para um lado de cada um, sim. Quem luta junto cobre as costas do outro.|E se o outro estiver longe?>Então confie. O escorpião que ele matou no leste não vai aparecer no seu oeste.|Você tem alguém assim?>Tenho. Está atrás de você. Brincadeira. Mas você olhou, e isso é bom.',
};
export const FIOS_19 = [
  { c: '*', t: 'Na Guilda pagaram o MESMO contrato para duas pessoas. Duas!', r: [
    { t: 'É aliança. Vale para os dois.|Então se eu me aliar a alguém que trabalha muito...', r: ['Você recebe também.|Vou procurar essa pessoa agora mesmo. Sentado.', 'Você também tem que ajudar.|Sabia que tinha letra miúda. Sempre tem.'] },
    { t: 'Uma delas era eu.|E a outra pessoa? Era boa de serviço?', r: ['A melhor.|Segura essa amizade. Gente boa de serviço some rápido.', 'Matou tudo sozinha.|E você? ...Entendi. Apoio moral também cansa.'] },
  ] },
  { c: '*', t: 'Vi umas luzinhas verdes correndo atrás de você. É grave?', r: [
    { t: 'É experiência.|Ah! A minha avó tinha. Nela não brilhava, só reclamava.', r: ['A sua avó lutava?|Com todo mundo. Na fila do pão, principalmente.', 'A minha também reclama.|Então está funcionando.'] },
    { t: 'Elas sempre me acham.|Já tentou se esconder?', r: ['Atrás de uma parede.|E elas? ...Passaram pela parede. Que falta de educação.', 'Não quero me esconder.|Coragem. Eu, com um vaga-lume, já corro.'] },
  ] },
];
