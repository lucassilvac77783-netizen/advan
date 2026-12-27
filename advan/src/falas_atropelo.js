// O que se ouve quando alguém é atropelado na rua. bicho: por montaria; pe: de encontrão.
const TODOS = {
  bicho: ['OLHA POR ONDE ANDA!', 'Quem foi que deu rédea para essa cabeça de repolho?!', 'Isso é uma RUA, não uma pista de corrida!', 'Minhas costas! Minhas compras! Minha dignidade!', 'Freia, miolo de pão, FREIA!', 'Eu vi a minha vida inteira. E você estragou o final!', 'Volta aqui e me levanta, peste montada!', 'Tomara que esse bicho sente em cima do seu almoço!', 'Aprendeu a montar por carta, foi?!', 'O bicho tem mais juízo que você! E ele come capim!'],
  pe: ['Ei! Olha a frente!', 'Tem olho aí ou é enfeite?!', 'A rua inteira, e você quis logo o meu lugar!', 'Cabeça de vento!', 'Pressa é para quem deve dinheiro. Você deve?', 'Pede licença, tatu desgovernado!', 'Esse ombro tem dono, sabia?!', 'Vai derrubar a sua avó, vai!'],
};
const RACA = {
  elfo: { bicho: ['Trezentos anos sem cair. TREZENTOS!', 'Que a sua próxima flecha volte!', 'Até um tronco rolando tem mais elegância!', 'Vou escrever um poema sobre isso. Ele vai ser MUITO ofensivo!'], pe: ['Pisada de urso, modos de javali!', 'Você anda como quem cai. Sem parar.', 'A floresta ouviu essa grosseria!'] },
  anao: { bicho: ['PELAS BARBAS DA MINHA AVÓ!', 'Desce daí que eu quero brigar na mesma altura!', 'Cabeça de cascalho! Miolo de carvão!', 'Um vagão já passou por cima de mim. ELE pediu desculpa!'], pe: ['Baixo não é invisível, poste ambulante!', 'Quer trombar? Tromba com a serra!', 'Peso de pluma, educação de picareta!'] },
  lagarto: { bicho: ['MINHA CAUDA! Você passou na minha CAUDA!', 'Que a areia entre na sua bota para sempre!', 'Filhote de cacto! Miolo cozido!', 'O sol viu isso! O sol tem boa memória!'], pe: ['Pisa na cauda da sua sombra!', 'Sangue quente, cabeça oca!', 'Sss! Mais um passo e eu mordo!'] },
  goblin: { bicho: ['Isso vai para a CONTA! Com juros!', 'Pequeno não quer dizer TAPETE!'], pe: ['Cobro por encontrão! Dois, no seu caso!', 'Olha para BAIXO, grandalhada!'] },
};
/** quem ama você reclama de outro jeito */
export const DO_PAR_ATROPELO = ['Isso é jeito de tratar quem casou com você?!', 'Dormir no sofá. Uma semana. Você e o bicho!', 'Eu disse que ia cair de amores, não de COSTAS!', 'Assim eu volto para a casa da minha mãe. Andando torto!'];
export const xingos = (raca, como) => [...TODOS[como], ...(RACA[raca]?.[como] || []), ...(RACA[raca]?.[como] || [])];
