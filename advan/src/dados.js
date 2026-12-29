// Tudo que é número e texto de regra: itens, armas, habilidades, inimigos, poderes, lojas e calendário.
import { LOJAS_C } from './gente_cidades.js';
import { LOJAS_E, ROUPA_E, CASAS_E } from './gente_elfos.js';
import { LOJAS_U, CASAS_U } from './gente_uniao.js';
import { LOJAS_L, ROUPA_L, CASAS_L } from './gente_lagartos.js';
import { COISAS_L, DESC_L } from './missoes_lagartos.js';
import { LOJAS_A, ROUPA_A, CASAS_A } from './gente_anoes.js';
export const ELEM = {
  terra: { nome: 'Terra', cor: '#c89a5a', luz: '#f0d49a', lema: 'Firme e pesada. Atordoa e protege.' },
  fogo: { nome: 'Fogo', cor: '#ff6a3a', luz: '#ffd07a', lema: 'Rápida e faminta. Queima com o tempo.' },
  agua: { nome: 'Água', cor: '#3f9fe8', luz: '#b4e6ff', lema: 'Calma e funda. Cura e atrasa.' },
  vento: { nome: 'Vento', cor: '#5ccfa0', luz: '#d8ffe8', lema: 'Leve e afiado. Corta e corre.' },
};
export const ESTILO = {
  interna: { nome: 'Mana Interna', desc: 'A mana fica no corpo. Você bate mais forte, aguenta mais e luta de perto. Cresce com Força.' },
  externa: { nome: 'Mana Externa', desc: 'A mana sai do corpo. Você lança o elemento e luta de longe. Cresce com Mana.' },
};
export const ATRIB = {
  forca: { nome: 'Força', desc: 'Dano das armas e da Mana Interna' }, mana: { nome: 'Mana', desc: 'Mana máxima e dano da Mana Externa' },
  vigor: { nome: 'Vigor', desc: 'Vida máxima e resistência' }, agil: { nome: 'Agilidade', desc: 'Velocidade, crítico e recarga da esquiva' },
};

/* ---------- itens ---------- */
const I = (nome, tipo, preco, desc, x = {}) => ({ nome, tipo, preco, desc, ...x });
export const ITENS = {
  erva: I('Erva-de-febre', 'material', 3, 'Folha amarga que cresce em todo canto. Base das poções.'),
  flor_lua: I('Flor-da-lua', 'material', 12, 'Só abre à noite. Guarda mana nas pétalas.'),
  cogumelo: I('Cogumelo-rubro', 'material', 6, 'Cru dá dor de barriga. Fervido dá força.'),
  madeira: I('Madeira', 'material', 4, 'Boa para cabos, cajados e móveis.'),
  cobre: I('Minério de cobre', 'material', 6, 'Mole e barato. O começo de todo ferreiro.'),
  ferro: I('Minério de ferro', 'material', 11, 'O que os anões tiram da terra desde sempre.'),
  carvao: I('Carvão', 'material', 5, 'Suja a mão e acende a forja.'),
  prata: I('Minério de prata', 'material', 30, 'Raro. Conduz mana quase sem perder nada.'),
  gema: I('Cristal de mana', 'material', 24, 'Mana que virou pedra. Usado em runas.'),
  esmeralda: I('Esmeralda do gelo', 'material', 64, 'Verde, fria e muito velha. Nasce onde a geleira aperta e no fundo da serra.'), adamantina: I('Adamantina', 'material', 100, 'Preta com veio de ouro e brilho azul por dentro. É a segunda pedra mais dura que existe. É a única coisa forjada no chão que machuca o metal da jazida.'), mithril: I('Mithril', 'material', 150, 'Prata viva de verdade. Pesa menos que o pano e não arranha com nada. Nenhuma forja do continente derrete isto.'),
  couro: I('Couro', 'material', 7, 'De bicho do mato. Precisa curtir.'),
  presa: I('Presa', 'material', 8, 'Dente grande de bicho bravo.'),
  seda: I('Seda de aranha', 'material', 13, 'Fina e forte. As roupeiras brigam por ela.'),
  folha_lua: I('Folha-lua', 'material', 46, 'Prata batida de noite até ficar fina como folha. De dia ela não obedece.'),
  po_runa: I('Pó de runa', 'material', 18, 'Cristal moído com prata.'),
  coracao: I('Coração de pedra', 'material', 70, 'Ainda está morno. Só os grandes têm.'),
  pocao_vida: I('Poção de vida', 'uso', 18, 'Recupera 45% da vida.', { usa: { vida: .45 } }),
  pocao_mana: I('Poção de mana', 'uso', 20, 'Recupera 60% da mana.', { usa: { mana: .6 } }),
  tonico: I('Tônico de força', 'uso', 32, 'Mais 25% de dano por 60 segundos.', { usa: { buff: { dano: .25, dur: 60 } } }),
  pao: I('Pão de milho', 'uso', 6, 'Recupera 15% da vida. Também serve de suborno.', { usa: { vida: .15 } }),
  peixe: I('Peixe na brasa', 'uso', 12, 'Recupera 24% da vida. Vem com a cabeça, que olha para você.', { usa: { vida: .24 } }),
  torta: I('Torta de maçã', 'uso', 14, 'Recupera 30% da vida e um pouco de mana.', { usa: { vida: .3, mana: .2 } }),
  ensopado: I('Ensopado de cogumelo', 'uso', 24, 'Recupera 45% da vida e aumenta a defesa por 90 segundos.', { usa: { vida: .45, mana: .05, buff: { def: .1, dur: 90 } } }),
  sopa_lua: I('Sopa da lua', 'uso', 40, 'Recupera 35% da vida e 70% da mana. Brilha um pouco no escuro.', { usa: { vida: .35, mana: .7 } }),
  marmita: I('Marmita reforçada', 'uso', 28, 'Recupera 30% da vida. Hoje o treino rende o dobro de músculo.', { usa: { vida: .3, treino: 1 } }),
  flores: I('Buquê do campo', 'presente', 12, 'Amarrado com fita. Alguém vai gostar.'),
  livro: I('Livro de viagens', 'presente', 26, 'Conta como era cruzar o continente antes da guerra.'),
  chocolate: I('Caixa de chocolate', 'presente', 22, 'Veio de navio do reino dos lagartos.'),
  lente: I('Lente de latão', 'presente', 34, 'Peça fina de relojoeiro.'),
  cha: I('Chá de especiarias', 'presente', 20, 'Canela, cravo e uma coisa que arde.'),
  petisco: I('Petisco', 'especial', 9, 'Carne seca, milho e mel. Dê ao seu companheiro no menu, em Pets.'),
  ovo_comum: I('Ovo comum', 'especial', 60, 'Está morno. Pode ser galinha, coelho, tartaruga, gato, cachorro ou pônei. Ninguém explica o gato.'),
  ovo_raro: I('Ovo rajado', 'especial', 420, 'A casca muda de cor. Lagarto, raposa, panda-vermelho, axolote. De vez em quando, coisa maior.'),
  ovo_folha: I('Ovo de folha', 'especial', 900, 'Embrulhado em folhas vivas, vem da mata dos elfos. Coruja, lince, cervo, mariposa da lua. Raramente, um grifo.'),
  ovo_pedra: I('Ovo de pedra', 'especial', 900, 'Rola em vez de quebrar, vem da serra dos anões. Toupeira, morcego, cabra, pinguim, urso ou golem.'),
  ovo_dragao: I('Ovo de dragão', 'especial', 2400, 'Pesa como ferro e muda de temperatura com o tempo lá fora. Dentro dorme um primordial.'),
  ovo_areia: I('Ovo de areia', 'especial', 900, 'Morno mesmo à noite, vem do deserto dos lagartos. Camelo, antílope, lagarto, camaleão ou tartaruga. Dizem que um em muitos queima a mão.'),
  bussola: I('Bússola', 'especial', 90, 'Aponta para o que você marcar no mapa. Uma vez sua, fica no canto da tela.'),
  alianca: I('Aliança', 'especial', 0, 'Prata e cristal. Feita para uma pessoa só.'),
  bandeira_lua: I('Bandeira do príncipe', 'missao', 0, 'Branca. Tem um nome bordado do avesso.'), mapa_faelin: I('Mapa das pontes', 'missao', 0, 'Todas as pontes, das duas margens. No verso: "para a Líri".'), livro_cargas: I('Livro de cargas', 'missao', 0, 'Número, destino e assinatura. Pesa mais do que parece.'), brasa_mae: I('Brasa-mãe', 'missao', 0, 'Um pedaço do primeiro fogo. Não queima quem a devolve.'), barquinho: I('Teimosia em miniatura', 'missao', 0, 'Um barco do tamanho de um pão. Boia.'), queijo: I('Queijo de Marco', 'missao', 0, 'O cheiro chega antes. A fama também.'),
  aco_novo: I('Espada nova demais', 'missao', 0, 'Aço caro, sem marca de ferreiro. Estava na mão de um goblin.'),
  caixa_contra: I('Caixa sem selo', 'missao', 0, 'Faz tlim quando balança. Não balance.'), carta_ithiel: I('Caixa de cartas', 'missao', 0, 'Cartas de duas margens, amarradas com o mesmo barbante.'), tecido_bom: I('Peça de pano bom', 'missao', 0, 'Para virar bandeira, cortina ou perdão.'),
  ...Object.fromEntries(Object.entries(COISAS_L).map(([k, n]) => [k, I(n, 'missao', 0, DESC_L[k])])),
  caixa_esp: I('Caixa de especiarias', 'missao', 0, 'Tem o selo do Sskar. Cheira a canela.'),
  chapeu_mae: I('Chapéu de palha antigo', 'missao', 0, 'Tem um nome bordado por dentro, em letra de deserto.'),
  medalha: I('Medalha enferrujada', 'missao', 0, 'No verso está escrito: "Para T., que voltou por mim".'),
  coroa_gato: I('Coroa do Barão', 'missao', 0, 'Pequena, dourada e muito séria. Falta o gato aprovar.'), armadura_ganso: I('Armadura de ganso', 'missao', 0, 'Peitoral, elmo com pluma e perneiras. Tudo do tamanho errado para qualquer outra pessoa.'),
  coroinha: I('Coroinha', 'adorno', 95, 'Para gatos, cachorros, dragões e quem mais achar que manda na casa. Ponha em Pets.'),
  carta_corvo: I('Carta com selo de corvo', 'missao', 0, '"Armas entregues. Quando os goblins tomarem a estrada, a guerra volta sozinha."'),
};
export const eMaterial = (id) => ITENS[id]?.tipo === 'material';

/* ---------- armas ---------- */
export const ARMAS = {
  espada: { nome: 'Espada', dano: 10, tempo: .52, alcance: 2.35, ang: 1.25, golpes: ['corte1', 'corte2', 'corte3'], mult: [1, 1, 1.6], desc: 'Equilibrada. O terceiro golpe é o mais forte.' },
  martelo: { nome: 'Martelo', dano: 20, tempo: .92, alcance: 2.6, ang: 1.5, golpes: ['bater', 'corte2'], mult: [1.15, 1], empurra: 5, atordoa: .35, desc: 'Lento e pesado. Empurra e atordoa.' },
  manopla: { nome: 'Manoplas', dano: 6.2, tempo: .29, alcance: 1.75, ang: 1.05, golpes: ['soco1', 'soco2'], mult: [1, 1], crit: .08, desc: 'Muito rápidas. Dão crítico fácil, mas de perto.' },
  cajado: { nome: 'Cajado', dano: 9.5, tempo: .62, alcance: 11, golpes: ['lanca'], mult: [1], tiro: true, desc: 'Atira de longe. Bate menos, mas ninguém encosta.' },
};
/** quanto do golpe a armadura tira: inteiro até 70%, daí para cima cada ponto vale menos */
export const defPeso = (v) => (v < .7 ? v : Math.min(.84, .7 + (v - .7) * .45));
export const TIERS = [
  { nome: 'de treino', mult: 1, preco: 15 }, { nome: 'de ferro', mult: 1.45, preco: 90 }, { nome: 'de aço', mult: 2.1, preco: 260 }, { nome: 'de prata viva', mult: 3, preco: 800 }, { nome: 'de folha-lua', mult: 4, preco: 2100 }, { nome: 'de mithril', mult: 11.3, preco: 14000 }, { nome: 'de adamantina', mult: 7, preco: 7000 }];
/** o grau que só o Ferreiro Divino faz: a arma mais fraca, a manopla, já sai com 70 de base */
export const MITHRIL = 5;
/** entrou depois do mithril na lista para não mexer nas armas já salvas, mas fica entre a folha-lua e ele */
export const ADAMANTINA = 6;
/** metal de fim de jogo pesa na mão de quem é novo. { tier: nível em que ele rende tudo } */
export const NIVEL_METAL = { [ADAMANTINA]: 85, [MITHRIL]: 95 };
const RENDE = [[1, 1.6], [4, 2.1], [9, 3], [18, 4], [28, 4.5], [85, 7], [95, 11.3]];
/** o maior multiplicador que um metal desses entrega no nível n */
export function rende(n) { const i = RENDE.findIndex(([k]) => k >= n); if (i < 0) return RENDE.at(-1)[1]; if (!i) return RENDE[0][1]; const [a, x] = RENDE[i - 1], [b, y] = RENDE[i]; return x + (y - x) * (n - a) / (b - a); }
/** quanto do metal da arma você usa, de 0 a 1 */
export const dominaArma = (tier, n) => (NIVEL_METAL[tier] ? Math.min(1, rende(n) / TIERS[tier].mult) : 1);
/** o mesmo para as peças de armadura: até o 28 rendem como as da Guarda Real */
const PISO_PECA = { adamantina: [85, .36 / .7], mithril: [95, .36 / .76] };
export const dominaPeca = (conj, n) => { const q = PISO_PECA[conj]; return q ? q[1] + (1 - q[1]) * Math.min(1, Math.max(0, (n - 28) / (q[0] - 28))) : 1; };
export const nivelPeca = (conj) => PISO_PECA[conj]?.[0] || 0;
/** bicho muito acima do seu nível: até FOLGA_NIVEL de diferença nada muda, daí em diante o seu golpe entra cada vez menos */
export const FOLGA_NIVEL = 25;
export const entra = (dele, seu) => Math.max(.15, 1 - Math.max(0, dele - seu - FOLGA_NIVEL) * .025);
export const QUALI = [{ nome: 'Comum', mult: 1, cor: '#b9ad98' }, { nome: 'Boa', mult: 1.12, cor: '#6fb07a' }, { nome: 'Rara', mult: 1.25, cor: '#4f9fd8' }, { nome: 'Obra-prima', mult: 1.45, cor: '#e0a63a' }];
/** teto do que os golpes devolvem de vida, em parte da vida cheia por segundo */
export const ROUBO_MAX = .03;
export const RUNAS = {
  fogo: { nome: 'Runa de Fogo', desc: 'Os golpes queimam', custo: { gema: 2, po_runa: 1, carvao: 4 } }, agua: { nome: 'Runa de Água', desc: 'Cada acerto atrasa e cura 2% do dano, até 3% da sua vida por segundo', custo: { gema: 2, po_runa: 1, flor_lua: 3 } },
  vento: { nome: 'Runa de Vento', desc: 'Ataca 12% mais rápido', custo: { gema: 2, po_runa: 1, seda: 3 } }, terra: { nome: 'Runa de Terra', desc: 'Menos 10% de dano recebido', custo: { gema: 2, po_runa: 1, ferro: 4 } },
};
/* ---------- armaduras: quatro lugares no corpo ---------- */
export const LUGARES = { elmo: 'Cabeça', peitoral: 'Tronco', bracos: 'Braços', grevas: 'Pernas' };
/** cores de cada conjunto: chapa, detalhe, enfeite e brilho */
export const CHAPA = {
  couro: ['#8f5f3c', '#5e3d28', '#d0a35a'], ferro: ['#9698a4', '#5f616e', '#7a4e34'], aco: ['#cdd6e4', '#7c8aa4', '#3f6f96'], real: ['#efe6d0', '#9c2f36', '#dcb458'],
  lobo: ['#7f8394', '#4f4238', '#f3ead2'], noturna: ['#3c3850', '#25222f', '#b8485a'], escama: ['#c98a4a', '#7a4630', '#3f9a8f'], elfica: ['#8fb072', '#4f7050', '#e8d08a', '#c8f4b0'], runica: ['#5a4f8a', '#38315c', '#d9b25a', '#8fe0ff'], ana: ['#8a8f9a', '#5b4a42', '#d99a4a', '#ffb86a'],
  touro: ['#6b5a34', '#3f5a34', '#e6dcc0', '#c86a8a'], osso: ['#d8cfba', '#6a6272', '#4a4258', '#b48cf0'], lua: ['#c9d2ea', '#5a5f96', '#eef2ff', '#a8c4ff'], vesper: ['#5f2f3a', '#2f2a38', '#d9b25a'], cristal: ['#8f86b8', '#5a5384', '#ffb0e0', '#ff9ad8'], couraca: ['#a8743a', '#5f3d28', '#3f9a8f', '#ffd070'],
  seda: ['#4a3a58', '#2c2338', '#efe8f4', '#c98af0'], cinza: ['#6a6468', '#3a363c', '#c8a070', '#ff7a3a'], brasa: ['#5f7f98', '#33485c', '#cfeaf6', '#ff9a4a'], diluvio: ['#3f7f8f', '#2a4f66', '#d9c88a', '#7ff0e0'], raiz: ['#7a5a3c', '#4a3a28', '#7fae5a', '#e05a5a'], salamandra: ['#c8623a', '#6f2f2a', '#f0c070', '#ffb050'],
  hrodmar: ['#7f98b4', '#3f465a', '#eaf6ff', '#8fd4ff'], mithril: ['#e6f1fa', '#8fb4d4', '#3fbf7f', '#a8e4ff'], inverno: ['#cfe0ee', '#6f93b4', '#f6fbff', '#8fe4ff'], trovao: ['#5f6c94', '#2c3456', '#e6c860', '#ffe45a'], horas: ['#c8963f', '#6a3f2a', '#f0dcae', '#ff6a4a'], breu: ['#4a3c62', '#241a34', '#c8b8dc', '#e08aff'], vharok: ['#3a323e', '#8a2f22', '#efe0c4', '#ff8a3a'],
  adamantina: ['#20202c', '#dcae4c', '#ffe2a0', '#4f95ff'], gorm: ['#4c3c46', '#2a1f2a', '#d84a5e', '#ff7a6a'], partida: ['#33488a', '#f0e4cc', '#e0b04a', '#8fe0ff'],
  cervo: ['#7d5b3b', '#5f8f4e', '#cfe6a0', '#a6f08a'], golem: ['#4a4552', '#2f2b38', '#8a8494', '#ff8a3a'], goblin: ['#6f7a48', '#4d3a2a', '#d9b25a'], corvo: ['#38334a', '#221f30', '#9a8fc8'],
};
export const CONJUNTOS = {
  lobo: { nome: 'Caçador', desc: 'mais 5% de crítico e corre 4% mais rápido', f: { crit: .05, vel: .04 } }, noturna: { nome: 'Noturna', desc: 'mais 9% de crítico e corre 5% mais rápido', f: { crit: .09, vel: .05 } }, escama: { nome: 'Escamas do deserto', desc: 'devolve 30% do dano e dá mais 5% de vida', f: { espinho: .3, vida: .05 } }, elfica: { nome: 'Folha élfica', desc: 'mana volta 45% mais rápido e corre 5% mais rápido', f: { regen: .45, vel: .05 } }, runica: { nome: 'Rúnica', desc: 'mais 10% de dano e mana volta 30% mais rápido', f: { dano: .1, regen: .3 } }, ana: { nome: 'Granito anão', desc: 'mais 20% de vida', f: { vida: .2 } },
  couro: { nome: 'Couro', desc: 'corre 5% mais rápido', f: { vel: .05 } }, ferro: { nome: 'Ferro', desc: 'mais 10% de vida', f: { vida: .1 } }, aco: { nome: 'Aço', desc: 'mais 8% de dano', f: { dano: .08 } }, real: { nome: 'Guarda Real', desc: 'mais 10% de vida e mana volta 25% mais rápido', f: { vida: .1, regen: .25 } }, mithril: { nome: 'Mithril', desc: 'corre 14% mais rápido, mais 35% de vida, mais 30% de dano, mais 10% de crítico, ataca 8% mais rápido e mana volta 40% mais rápido', f: { vel: .14, vida: .35, dano: .3, crit: .1, vatq: .08, regen: .4 } }, adamantina: { nome: 'Adamantina', desc: 'mais 26% de vida, mais 22% de dano, mais 7% de crítico, ataca 6% mais rápido e devolve 40% do dano', f: { vida: .26, dano: .22, crit: .07, vatq: .06, espinho: .4 } }, partida: { nome: 'Presentes das coroas', desc: 'só aparência', f: {} }, lenda: { nome: 'Caça às lendas', desc: 'mais 12% de dano e 8% de crítico', f: { dano: .12, crit: .08 } },
};
const DEF_CONJ = { lobo: .16, noturna: .19, escama: .24, elfica: .26, runica: .23, ana: .33, couro: .12, ferro: .21, aco: .3, real: .36, adamantina: .7, mithril: .76 }, PARTE = { elmo: .25, peitoral: .4, bracos: .15, grevas: .2 }, PRECO_CONJ = { lobo: 300, noturna: 620, escama: 760, elfica: 1050, runica: 1300, ana: 1700, couro: 170, ferro: 460, aco: 1200, real: 2800, adamantina: 11000, mithril: 24000 }, NOME_PECA = { lobo: ['Capuz de lobo', 'Colete do caçador', 'Braçais do caçador', 'Perneiras do caçador'], noturna: ['Capuz da noite', 'Gibão da noite', 'Braçais da noite', 'Grevas da noite'], escama: ['Elmo de escamas', 'Cota de escamas', 'Braçais de escamas', 'Grevas de escamas'], elfica: ['Diadema élfico', 'Couraça de folhas', 'Braçais de folhas', 'Grevas de folhas'], runica: ['Capuz rúnico', 'Manto rúnico', 'Braçais rúnicos', 'Grevas rúnicas'], ana: ['Elmo de granito', 'Couraça de granito', 'Braçais de granito', 'Grevas de granito'], couro: ['Gorro de couro', 'Peitoral de couro', 'Braçais de couro', 'Perneiras de couro'], ferro: ['Elmo de ferro', 'Couraça de ferro', 'Braçais de ferro', 'Grevas de ferro'], aco: ['Elmo de aço', 'Couraça de aço', 'Braçais de aço', 'Grevas de aço'], real: ['Elmo da Guarda Real', 'Couraça da Guarda Real', 'Braçais da Guarda Real', 'Grevas da Guarda Real'], adamantina: ['Elmo de adamantina', 'Couraça de adamantina', 'Braçais de adamantina', 'Grevas de adamantina'], mithril: ['Elmo de mithril', 'Couraça de mithril', 'Braçais de mithril', 'Grevas de mithril'] };
export const ARMADURAS = {
  ...Object.fromEntries(Object.keys(NOME_PECA).flatMap((k) => Object.keys(PARTE).map((s, i) => [`${s}_${k}`, { nome: NOME_PECA[k][i], lugar: s, conj: k, def: Math.round(DEF_CONJ[k] * PARTE[s] * 1000) / 1000, preco: Math.round(PRECO_CONJ[k] * PARTE[s] / 5) * 5 }]))),
  elmo_cervo: { nome: 'Coroa do Cervo Ancião', lugar: 'elmo', conj: 'cervo', def: .07, preco: 320, f: { regen: .3 }, desc: 'mana volta 30% mais rápido', chefe: 'cervo' },
  peitoral_golem: { nome: 'Couraça de Carvão Vivo', lugar: 'peitoral', conj: 'golem', def: .15, preco: 620, f: { espinho: .5 }, desc: 'devolve parte do dano recebido', chefe: 'golem_rei' },
  bracos_goblin: { nome: 'Braçais do Rei Goblin', lugar: 'bracos', conj: 'goblin', def: .05, preco: 420, f: { dano: .08 }, desc: 'mais 8% de dano', chefe: 'rei_goblin' },
  grevas_corvo: { nome: 'Grevas do Capitão Corvo', lugar: 'grevas', conj: 'corvo', def: .07, preco: 700, f: { vel: .07, crit: .04 }, desc: 'corre 7% mais rápido e mais 4% de crítico', chefe: 'corvo' },
  elmo_touro: { nome: 'Chifres do Touro de Espinho', lugar: 'elmo', conj: 'touro', def: .07, preco: 340, f: { dano: .05, vida: .04 }, desc: 'mais 5% de dano e 4% de vida', chefe: 'touro' },
  elmo_osso: { nome: 'Elmo do Sem-Nome', lugar: 'elmo', conj: 'osso', def: .075, preco: 460, f: { roubo: .015 }, desc: 'cura 1,5% do dano que você causa', chefe: 'cavaleiro_osso' },
  elmo_lua: { nome: 'Diadema do Santuário', lugar: 'elmo', conj: 'lua', def: .07, preco: 640, f: { regen: .25, crit: .04 }, desc: 'mana volta 25% mais rápido e mais 4% de crítico', chefe: 'guardiao_lua' },
  peitoral_vesper: { nome: 'Couraça do Comandante Vésper', lugar: 'peitoral', conj: 'vesper', def: .15, preco: 660, f: { crit: .05 }, desc: 'mais 5% de crítico', chefe: 'comandante' },
  peitoral_cristal: { nome: 'Peito da Montanha', lugar: 'peitoral', conj: 'cristal', def: .155, preco: 720, f: { area: .12 }, desc: 'golpes e habilidades alcançam 12% mais', chefe: 'coracao_cristal' },
  peitoral_couraca: { nome: 'Couraça do Guardião', lugar: 'peitoral', conj: 'couraca', def: .165, preco: 900, f: { vida: .08 }, desc: 'mais 8% de vida', chefe: 'escorpiao_rei' },
  bracos_seda: { nome: 'Luvas da Rainha da Seda', lugar: 'bracos', conj: 'seda', def: .05, preco: 440, f: { vatq: .08 }, desc: 'ataca 8% mais rápido', chefe: 'rainha_seda' },
  bracos_cinza: { nome: 'Braçais do Mestre de Cinza', lugar: 'bracos', conj: 'cinza', def: .06, preco: 700, f: { dano: .06, espinho: .2 }, desc: 'mais 6% de dano e devolve parte do dano recebido', chefe: 'mestre_cinza' },
  bracos_brasa: { nome: 'Braçais do Bebe-Brasa', lugar: 'bracos', conj: 'brasa', def: .06, preco: 760, f: { roubo: .02 }, desc: 'cura 2% do dano que você causa', chefe: 'bebe_brasa' },
  grevas_diluvio: { nome: 'Grevas do Dilúvio', lugar: 'grevas', conj: 'diluvio', def: .07, preco: 520, f: { vel: .05, regen: .15 }, desc: 'corre 5% mais rápido e a mana volta 15% mais rápido', chefe: 'serpente' },
  grevas_raiz: { nome: 'Grevas de Raiz Viva', lugar: 'grevas', conj: 'raiz', def: .08, preco: 640, f: { vida: .06 }, desc: 'mais 6% de vida', chefe: 'coracao_raiz' },
  grevas_salamandra: { nome: 'Grevas da Salamandra', lugar: 'grevas', conj: 'salamandra', def: .075, preco: 820, f: { vel: .09 }, desc: 'corre 9% mais rápido', chefe: 'salamandra' },
  grevas_inverno: { nome: 'Grevas do Inverno Longo', lugar: 'grevas', conj: 'inverno', def: .09, preco: 980, f: { vida: .08, vel: .03 }, desc: 'mais 8% de vida e corre 3% mais rápido', chefe: 'urso_inverno' },
  elmo_trovao: { nome: 'Crista do Trovão', lugar: 'elmo', conj: 'trovao', def: .085, preco: 1050, f: { vatq: .06, crit: .05 }, desc: 'ataca 6% mais rápido e mais 5% de crítico', chefe: 'grifo_trovao' },
  bracos_horas: { nome: 'Braçais das Horas', lugar: 'bracos', conj: 'horas', def: .07, preco: 1100, f: { cd: .08, dano: .04 }, desc: 'habilidades voltam 8% mais rápido e mais 4% de dano', chefe: 'mestre_horas' },
  elmo_breu: { nome: 'Véu do Breu', lugar: 'elmo', conj: 'breu', def: .09, preco: 1200, f: { roubo: .025, regen: .15 }, desc: 'cura 2,5% do dano que você causa e a mana volta 15% mais rápido', chefe: 'mae_breu' },
  bracos_hrodmar: { nome: 'Mãos do Primeiro Ferreiro', lugar: 'bracos', conj: 'hrodmar', def: .085, preco: 2100, f: { dano: .07, vatq: .05 }, desc: 'mais 7% de dano e ataca 5% mais rápido', chefe: 'colosso' },
  peitoral_vharok: { nome: 'Couraça do Primeiro Dragão', lugar: 'peitoral', conj: 'vharok', def: .2, preco: 1800, f: { dano: .08, vida: .06 }, desc: 'mais 8% de dano e 6% de vida', chefe: 'dragao_antigo' },
  peitoral_gorm: { nome: 'Barriga de Gorm', lugar: 'peitoral', conj: 'gorm', def: .205, preco: 1950, f: { vida: .12, espinho: .3 }, desc: 'mais 12% de vida e devolve parte do dano recebido', chefe: 'gorm' },
  // o que as coroas dão no porto, na partida para a ilha: só aparência, não se vende nem se troca
  elmo_partida: { nome: 'Tiara do Até Logo', lugar: 'elmo', conj: 'partida', def: 0, preco: 0, so: true, desc: 'Presente de Vaelorn. Só aparência' },
  peitoral_partida: { nome: 'Manto dos Dois Tronos', lugar: 'peitoral', conj: 'partida', def: 0, preco: 0, so: true, desc: 'Presente de Edmar e Celestine. Só aparência' },
  bracos_partida: { nome: 'Braceletes do Último Aperto', lugar: 'bracos', conj: 'partida', def: 0, preco: 0, so: true, desc: 'Presente de Hjalmar. Só aparência' },
  grevas_partida: { nome: 'Botas de Voltar', lugar: 'grevas', conj: 'partida', def: 0, preco: 0, so: true, desc: 'Presente de Asmira. Só aparência' },
};
export const LENDAS = new Set(['hrodmar', 'gorm', 'cervo', 'golem', 'goblin', 'corvo', 'touro', 'osso', 'lua', 'vesper', 'cristal', 'couraca', 'seda', 'cinza', 'brasa', 'diluvio', 'raiz', 'salamandra', 'inverno', 'trovao', 'horas', 'breu', 'vharok']);
/* ---------- armas de chefe: cada um larga a sua ---------- */
/** quanto elas batem a mais que a arma comum da mesma forja e qualidade */
export const MULT_LENDA = 1.12;
/** cores: metal, cabo, enfeite e brilho. f: bônus de quem usa. alc: alcance a mais */
export const LENDARIAS = {
  clava_goblin: { nome: 'Clava Gigante do Rei Goblin', tipo: 'martelo', chefe: 'rei_goblin', cores: ['#8a5f3c', '#5f4028', '#d9b25a', null], f: { area: .15, dano: .05 }, alc: .35, desc: 'alcança bem mais longe e dá mais 5% de dano' },
  quebra_cerca: { nome: 'Quebra-Cerca', tipo: 'martelo', chefe: 'touro', cores: ['#6b5a34', '#4a3a28', '#e6dcc0', '#c86a8a'], f: { vida: .08 }, desc: 'mais 8% de vida' },
  nota_grave: { nome: 'Nota Grave', tipo: 'martelo', chefe: 'coracao_cristal', cores: ['#b7a4e8', '#5a5384', '#e8e0ff', '#ff9ad8'], f: { crit: .07 }, desc: 'mais 7% de crítico' },
  malho_cinza: { nome: 'Malho do Mestre de Cinza', tipo: 'martelo', chefe: 'mestre_cinza', cores: ['#4d484e', '#2f2a30', '#c8a070', '#ff7a3a'], f: { dano: .09 }, desc: 'mais 9% de dano' },
  sem_nome: { nome: 'Espada Sem-Nome', tipo: 'espada', chefe: 'cavaleiro_osso', cores: ['#aab0c0', '#4a4258', '#d8cfba', '#b48cf0'], f: { roubo: .02 }, desc: 'cura 2% do dano que você causa' },
  sabre_vesper: { nome: 'Sabre de Vésper', tipo: 'espada', chefe: 'comandante', cores: ['#dfe4ee', '#5f2f3a', '#d9b25a', null], f: { crit: .07 }, desc: 'mais 7% de crítico' },
  lua_minguante: { nome: 'Lua Minguante', tipo: 'espada', chefe: 'guardiao_lua', cores: ['#dfe6fb', '#3a3f6e', '#c9d2ea', '#a8c4ff'], f: { regen: .25, crit: .03 }, desc: 'mana volta 25% mais rápido e mais 3% de crítico' },
  lingua_salamandra: { nome: 'Língua da Salamandra', tipo: 'espada', chefe: 'salamandra', cores: ['#d8623a', '#6f2f2a', '#f0c070', '#ffd070'], f: { vatq: .08 }, desc: 'ataca 8% mais rápido' },
  punhos_carvao: { nome: 'Punhos de Carvão Vivo', tipo: 'manopla', chefe: 'golem_rei', cores: ['#4a4552', '#2f2b38', '#8a8494', '#ff8a3a'], f: { espinho: .4 }, desc: 'devolve parte do dano recebido' },
  presas_rainha: { nome: 'Presas da Rainha', tipo: 'manopla', chefe: 'rainha_seda', cores: ['#4a3a58', '#2c2338', '#efe8f4', '#c98af0'], f: { vatq: .1 }, desc: 'ataca 10% mais rápido' },
  garras_brasa: { nome: 'Garras do Bebe-Brasa', tipo: 'manopla', chefe: 'bebe_brasa', cores: ['#5f7f98', '#33485c', '#cfeaf6', '#ff9a4a'], f: { roubo: .025 }, desc: 'cura 2,5% do dano que você causa' },
  garras_corvo: { nome: 'Garras do Capitão Corvo', tipo: 'manopla', chefe: 'corvo', cores: ['#38334a', '#221f30', '#c9ced8', null], f: { vel: .05, crit: .05 }, desc: 'corre 5% mais rápido e mais 5% de crítico' },
  galhada: { nome: 'Galhada do Ancião', tipo: 'cajado', chefe: 'cervo', cores: ['#d8c8a4', '#7d5b3b', '#5f8f4e', '#a6f08a'], f: { regen: .3 }, desc: 'mana volta 30% mais rápido' },
  tridente: { nome: 'Tridente do Dilúvio', tipo: 'cajado', chefe: 'serpente', cores: ['#7fc0c8', '#2a4f66', '#d9c88a', '#7ff0e0'], f: { dano: .07 }, desc: 'mais 7% de dano' },
  raiz_mae: { nome: 'Raiz-Mãe', tipo: 'cajado', chefe: 'coracao_raiz', cores: ['#7a5a3c', '#5a4028', '#7fae5a', '#e05a5a'], f: { vida: .08 }, desc: 'mais 8% de vida' },
  ferrao: { nome: 'Ferrão do Guardião', tipo: 'cajado', chefe: 'escorpiao_rei', cores: ['#a8743a', '#5f3d28', '#3f9a8f', '#ffd070'], f: { dano: .05, crit: .05 }, desc: 'mais 5% de dano e 5% de crítico' },
  patas_inverno: { nome: 'Patas do Inverno', tipo: 'manopla', chefe: 'urso_inverno', cores: ['#cfe0ee', '#6f93b4', '#f6fbff', '#8fe4ff'], f: { vida: .1, dano: .04 }, desc: 'mais 10% de vida e 4% de dano' },
  chama_raio: { nome: 'Chama-Raio', tipo: 'cajado', chefe: 'grifo_trovao', cores: ['#8a98c4', '#2c3456', '#e6c860', '#ffe45a'], f: { vatq: .06, regen: .2 }, desc: 'ataca 6% mais rápido e a mana volta 20% mais rápido' },
  pendulo: { nome: 'Pêndulo das Horas', tipo: 'martelo', chefe: 'mestre_horas', cores: ['#d8a848', '#6a3f2a', '#f0dcae', '#ff6a4a'], f: { dano: .08, area: .06 }, desc: 'mais 8% de dano e alcança 6% mais' },
  asa_breu: { nome: 'Asa do Breu', tipo: 'espada', chefe: 'mae_breu', cores: ['#8a6ab8', '#241a34', '#c8b8dc', '#e08aff'], f: { roubo: .02, crit: .06 }, desc: 'cura 2% do dano que você causa e mais 6% de crítico' },
  malho_hrodmar: { nome: 'Malho do Primeiro Ferreiro', tipo: 'martelo', chefe: 'colosso', cores: ['#b8cfe2', '#3f465a', '#eaf6ff', '#8fd4ff'], f: { dano: .1, vida: .06 }, alc: .2, desc: 'mais 10% de dano, 6% de vida e alcança mais longe' },
  dente_gorm: { nome: 'Dente de Gorm', tipo: 'martelo', chefe: 'gorm', cores: ['#6a4654', '#2a1f2a', '#d84a5e', '#ff7a6a'], f: { dano: .09, espinho: .3 }, alc: .15, desc: 'mais 9% de dano, devolve parte do dano recebido e alcança mais longe' },
  presa_vharok: { nome: 'Presa de Vharok', tipo: 'espada', chefe: 'dragao_antigo', cores: ['#efe0c4', '#3a323e', '#c84a2a', '#ff8a3a'], f: { dano: .1, crit: .05 }, alc: .15, desc: 'mais 10% de dano, 5% de crítico e alcança mais longe' },
};
/** o que cada chefe larga além do material: uma arma e uma peça de armadura */
export const ARMA_DO_CHEFE = Object.fromEntries(Object.entries(LENDARIAS).map(([k, l]) => [l.chefe, k]));
/** o que os baús de cada expedição guardam, do nível baixo ao alto */
export const BAU_ARMA = { mata: [['couro', 'lobo'], ['lobo', 'elfica'], ['elfica', 'aco']], mina: [['couro', 'ferro'], ['ferro', 'ana'], ['ana', 'aco']], caverna: [['couro', 'noturna'], ['noturna', 'runica'], ['runica', 'aco']], labirinto: [['couro', 'lobo'], ['lobo', 'elfica'], ['elfica', 'runica']], ninho: [['lobo', 'noturna'], ['noturna', 'elfica'], ['elfica', 'runica']], cripta: [['ferro', 'noturna'], ['noturna', 'aco'], ['aco', 'runica']], forte: [['ferro', 'couro'], ['ferro', 'aco'], ['aco', 'ana']], templo: [['elfica', 'noturna'], ['elfica', 'runica'], ['runica', 'aco']], cristal: [['ana', 'ferro'], ['ana', 'runica'], ['runica', 'aco']], raizes: [['lobo', 'elfica'], ['elfica', 'noturna'], ['elfica', 'runica']], luar: [['noturna', 'elfica'], ['elfica', 'runica'], ['runica', 'aco']], forja: [['ferro', 'ana'], ['ana', 'aco'], ['ana', 'runica']], poco: [['ana', 'noturna'], ['ana', 'runica'], ['runica', 'aco']], nascente: [['ana', 'runica'], ['elfica', 'runica'], ['runica', 'aco']], tumba: [['aco', 'ana'], ['ana', 'runica'], ['runica', 'aco']], geleira: [['ana', 'aco'], ['ana', 'runica'], ['runica', 'aco']], tempestade: [['elfica', 'aco'], ['elfica', 'runica'], ['runica', 'aco']], relogio: [['aco', 'ana'], ['ana', 'runica'], ['runica', 'aco']], breu: [['noturna', 'runica'], ['elfica', 'runica'], ['runica', 'aco']], trono: [['aco', 'runica'], ['runica', 'ana'], ['runica', 'aco']], adamante: [['aco', 'runica'], ['ana', 'adamantina'], ['runica', 'adamantina']], jazida: [['adamantina', 'runica'], ['runica', 'adamantina'], ['adamantina', 'aco']] };
export const Q_DEF = [1, 1.08, 1.16, 1.28];
/* receitas da forja: dif = largura da faixa boa do martelo */
export const FORJA = [
  ...[1, 2, 3, 4].flatMap((t) => Object.keys(ARMAS).map((a) => ({ id: `${a}${t}`, arma: a, tier: t, prof: [0, 1, 2, 4, 6][t], custo: a === 'cajado' ? [0, { madeira: 6, gema: 1 }, { madeira: 10, gema: 3, ferro: 3 }, { madeira: 12, gema: 6, prata: 5 }, { madeira: 12, gema: 8, folha_lua: 8 }][t] : [0, { ferro: 4, madeira: 2 }, { ferro: 8, carvao: 6, couro: 2 }, { prata: 7, gema: 4, couro: 4, carvao: 6 }, { prata: 8, folha_lua: 8, gema: 6, seda: 4 }][t] }))),
  ...[['espada', 6], ['martelo', 7], ['manopla', 5], ['cajado', 5]].map(([a, n]) => ({ id: a + ADAMANTINA, arma: a, tier: ADAMANTINA, prof: 6, custo: { adamantina: n, prata: a === 'cajado' ? 6 : 5, esmeralda: 2, ...(a === 'cajado' ? { gema: 6 } : { carvao: 8 }) } })),
  ...[['lobo', 0, { elmo: { couro: 3, presa: 3 }, peitoral: { couro: 6, presa: 4 }, bracos: { couro: 3, presa: 2 }, grevas: { couro: 4, presa: 2 } }], ['noturna', 1, { elmo: { couro: 2, seda: 3 }, peitoral: { couro: 4, seda: 5, ferro: 2 }, bracos: { couro: 2, seda: 2 }, grevas: { couro: 3, seda: 3 } }], ['escama', 1, { elmo: { cobre: 5, couro: 2 }, peitoral: { cobre: 10, couro: 4, gema: 1 }, bracos: { cobre: 4, couro: 2 }, grevas: { cobre: 6, couro: 2 } }], ['elfica', 2, { elmo: { madeira: 4, flor_lua: 3, gema: 1 }, peitoral: { madeira: 8, flor_lua: 5, seda: 3 }, bracos: { madeira: 3, flor_lua: 2 }, grevas: { madeira: 5, flor_lua: 3 } }], ['runica', 3, { elmo: { seda: 3, po_runa: 2 }, peitoral: { seda: 5, po_runa: 4, gema: 2 }, bracos: { seda: 2, po_runa: 2 }, grevas: { seda: 3, po_runa: 2 } }], ['ana', 3, { elmo: { ferro: 6, carvao: 5, cobre: 2 }, peitoral: { ferro: 12, carvao: 8, cobre: 4 }, bracos: { ferro: 5, carvao: 4 }, grevas: { ferro: 7, carvao: 5, cobre: 2 } }], ['couro', 0, { elmo: { couro: 3 }, peitoral: { couro: 6, cobre: 2 }, bracos: { couro: 3 }, grevas: { couro: 4, cobre: 1 } }], ['ferro', 1, { elmo: { ferro: 4, couro: 1 }, peitoral: { ferro: 8, couro: 3, carvao: 2 }, bracos: { ferro: 3, couro: 2 }, grevas: { ferro: 5, couro: 2 } }], ['aco', 2, { elmo: { ferro: 5, carvao: 4, prata: 1 }, peitoral: { ferro: 10, carvao: 6, prata: 2 }, bracos: { ferro: 4, carvao: 3, prata: 1 }, grevas: { ferro: 6, carvao: 4, prata: 1 } }], ['real', 4, { elmo: { prata: 4, seda: 2, gema: 1 }, peitoral: { prata: 8, seda: 4, gema: 3 }, bracos: { prata: 3, seda: 2, gema: 1 }, grevas: { prata: 5, seda: 2, gema: 1 } }], ['adamantina', 6, { elmo: { adamantina: 4, prata: 5, esmeralda: 1 }, peitoral: { adamantina: 7, prata: 8, esmeralda: 2 }, bracos: { adamantina: 3, prata: 4, esmeralda: 1 }, grevas: { adamantina: 5, prata: 6, esmeralda: 2 } }]].flatMap(([k, prof, c]) => Object.entries(c).map(([s, custo]) => ({ id: `${s}_${k}`, peca: `${s}_${k}`, prof, custo, selo: k === 'real' }))),
  { id: 'coroa_gato', item: 'coroa_gato', ev: 'coroa', nome: 'Coroa para o Barão Bigodes', prof: 0, custo: { prata: 2, gema: 1 }, desc: 'O gato julga. Capriche nas batidas.' }, { id: 'armadura_ganso', item: 'armadura_ganso', ev: 'armaGanso', nome: 'Armadura para o General Penas', prof: 0, custo: { ferro: 6, couro: 3 }, desc: 'Peitoral, elmo com pluma e perneiras de ganso.' }, { id: 'coroinha', item: 'coroinha', flag: 'coroa', nome: 'Coroinha', prof: 1, custo: { prata: 1, cobre: 2 }, desc: 'Cabe em qualquer companheiro. Boa ou melhor rende duas.' },
  { id: 'picareta1', picareta: 1, nome: 'Picareta de ferro', prof: 0, custo: { cobre: 4, ferro: 2, madeira: 3 }, desc: 'Tira mais minério de cada veio.' }, { id: 'picareta2', picareta: 2, nome: 'Picareta de aço', prof: 2, custo: { ferro: 6, carvao: 5, madeira: 4 }, desc: 'Tira ainda mais, e é a única que arranca adamantina.' },
];
/** o que o Ferreiro Divino pede: uma peça por vez, sempre obra-prima */
export const FORJA_DIVINA = [
  ...[['espada', 9, 8, 4], ['martelo', 11, 8, 4], ['manopla', 8, 8, 4], ['cajado', 8, 10, 5]].map(([a, m, p, e]) => ({ id: a + '5', arma: a, tier: MITHRIL, custo: { mithril: m, prata: p, esmeralda: e } })),
  ...[['elmo', 6, 6, 3], ['peitoral', 10, 10, 5], ['bracos', 5, 5, 2], ['grevas', 7, 7, 3]].map(([s, m, p, e]) => ({ id: s + '_mithril', peca: s + '_mithril', custo: { mithril: m, prata: p, esmeralda: e } })),
];
export const POCOES = [
  { id: 'pocao_vida', custo: { erva: 3 } }, { id: 'pocao_mana', custo: { erva: 2, flor_lua: 1 } }, { id: 'tonico', custo: { cogumelo: 3, erva: 1, presa: 1 } }];
/** comida feita no fogão de casa */
export const RECEITAS = [{ id: 'ensopado', custo: { cogumelo: 3, erva: 1 } }, { id: 'sopa_lua', custo: { flor_lua: 1, cogumelo: 2, erva: 2 } }, { id: 'marmita', custo: { pao: 2, cogumelo: 2, erva: 1 } }, { id: 'torta', custo: { pao: 1, erva: 2, cogumelo: 1 } }];
export const PO_RUNA = { custo: { gema: 1, carvao: 2 }, qtd: 1 };

/* ---------- habilidades: passos com atraso t; dano multiplica o ataque ---------- */
const H = (nome, desc, custo, cd, anim, passos, x = {}) => ({ nome, desc, custo, cd, anim, passos, ...x });
export const NIVEIS_HAB = [1, 3, 6];
export const HABS = {
  interna: {
    fogo: [
      H('Punho em Brasa', 'Avança e solta uma explosão curta que queima.', 14, 5, 'soco1', [{ t: 0, tipo: 'dash', dist: 4, dur: .16, dano: 0 }, { t: .17, tipo: 'cone', raio: 3.6, ang: 1.6, dano: 2.2, queima: 3, empurra: 5 }]),
      H('Sangue Quente', 'Por 8 segundos: mais dano, mais velocidade e golpes que queimam.', 22, 16, 'poder', [{ t: .25, tipo: 'buff', dur: 8, dano: .35, vel: .15, queima: true }]),
      H('Coração Vulcânico', 'Junta calor no peito e explode tudo em volta.', 36, 20, 'poder', [{ t: .55, tipo: 'nova', raio: 6.2, dano: 4, queima: 5, empurra: 9, atordoa: .6 }])],
    agua: [
      H('Golpe de Maré', 'Um golpe que puxa a água do ar e empurra quem está na frente.', 14, 5, 'corte2', [{ t: .14, tipo: 'cone', raio: 5, ang: 1.3, dano: 1.9, lento: 3, empurra: 8 }]),
      H('Corpo Fluente', 'Cura 25% da vida e deixa a esquiva quase sem espera por 6 segundos.', 26, 18, 'poder', [{ t: .25, tipo: 'cura', qt: .25 }, { t: .25, tipo: 'buff', dur: 6, esquiva: true, regen: .02 }]),
      H('Redemoinho', 'Gira puxando os inimigos para perto.', 34, 18, 'girar', [{ t: 0, tipo: 'giro', dur: 2.4, raio: 4.4, tick: .24, dano: .62, puxa: 5, lento: 1.5 }], { trava: 2.4 })],
    terra: [
      H('Pisão', 'Racha o chão em volta e atordoa.', 15, 6, 'bater', [{ t: .3, tipo: 'nova', raio: 4.6, dano: 1.9, atordoa: 1.2 }]),
      H('Pele de Pedra', 'Por 8 segundos recebe 60% menos dano e não é empurrado.', 22, 17, 'poder', [{ t: .25, tipo: 'buff', dur: 8, def: .6, dano: .1 }]),
      H('Queda da Montanha', 'Salta e cai com o peso de um morro.', 38, 20, 'bater', [{ t: 0, tipo: 'dash', dist: 5.5, dur: .5, pulo: 3.4, dano: 0 }, { t: .5, tipo: 'nova', raio: 6.6, dano: 4.6, atordoa: 1.5, empurra: 6 }])],
    vento: [
      H('Passo Cortante', 'Atravessa os inimigos em linha reta, cortando todos.', 13, 4.5, 'corte1', [{ t: 0, tipo: 'dash', dist: 8, dur: .2, dano: 2.1, raio: 1.7 }]),
      H('Pés Leves', 'Por 8 segundos corre e ataca muito mais rápido.', 20, 16, 'poder', [{ t: .2, tipo: 'buff', dur: 8, vel: .35, vatq: .4 }]),
      H('Cem Golpes', 'Uma chuva de golpes em quem estiver perto.', 34, 18, 'soco1', [{ t: 0, tipo: 'golpes', n: 12, cada: .11, raio: 3.4, dano: .52 }], { trava: 1.35 })],
  },
  externa: {
    fogo: [
      H('Bola de Fogo', 'Explode no primeiro que encontrar.', 13, 3.2, 'lanca', [{ t: .16, tipo: 'proj', vel: 17, dano: 1.9, tam: .42, explode: 2.8, queima: 3 }]),
      H('Tapete de Chamas', 'Deixa o chão em volta do alvo queimando por 5 segundos.', 22, 11, 'conjurar', [{ t: .3, tipo: 'zona', noAlvo: true, raio: 3.8, dur: 5, tick: .5, dano: .55, queima: 1.5 }]),
      H('Chuva de Brasas', 'Nove brasas caem do céu em cima dos inimigos.', 38, 20, 'conjurar', [{ t: .3, tipo: 'chuva', n: 9, cada: .16, raio: 2.5, dano: 1.45, queima: 3 }])],
    agua: [
      H("Lança d'Água", 'Atravessa vários inimigos e atrasa todos.', 12, 3.4, 'lanca', [{ t: .16, tipo: 'proj', vel: 23, dano: 1.75, tam: .34, perfura: 9, lento: 2.5 }]),
      H('Névoa que Cura', 'Uma névoa em volta de você cura aos poucos e atrasa quem entra.', 28, 18, 'conjurar', [{ t: .3, tipo: 'zona', raio: 4.4, dur: 6, tick: .5, dano: .16, cura: .03, lento: 1.2, segue: true }]),
      H('Onda Gigante', 'Uma parede de água leva todo mundo para longe.', 36, 19, 'conjurar', [{ t: .35, tipo: 'proj', vel: 12, dano: 3.3, tam: 1.9, perfura: 99, empurra: 13, lento: 3, visual: 'onda' }])],
    terra: [
      H('Estilhaços', 'Cinco pedras afiadas em leque.', 13, 3.8, 'lanca', [{ t: .16, tipo: 'proj', n: 5, leque: .62, vel: 19, dano: .78, tam: .22, empurra: 2 }]),
      H('Casulo de Rocha', 'Um escudo segura dano igual a 35% da sua vida.', 24, 17, 'poder', [{ t: .25, tipo: 'escudo', qt: .35, dur: 10 }, { t: .25, tipo: 'nova', raio: 3.4, dano: .9, empurra: 6 }]),
      H('Terremoto', 'O chão treme em volta do alvo e derruba quem está em cima.', 38, 20, 'bater', [{ t: .35, tipo: 'zona', noAlvo: true, raio: 6, dur: 2.6, tick: .45, dano: .85, atordoa: .4 }])],
    vento: [
      H('Lâminas de Vento', 'Três cortes de ar que procuram os inimigos.', 12, 3.6, 'corte1', [0, .12, .24].map((t) => ({ t: t + .1, tipo: 'proj', vel: 19, dano: .82, tam: .5, perfura: 2, persegue: 5, visual: 'lamina' }))),
      H('Rajada', 'Empurra tudo à frente e deixa você mais rápido.', 18, 10, 'lanca', [{ t: .15, tipo: 'cone', raio: 6.5, ang: 1.5, dano: 1.1, empurra: 14 }, { t: .15, tipo: 'buff', dur: 5, vel: .3 }]),
      H('Tornado', 'Anda para a frente sugando os inimigos.', 36, 19, 'conjurar', [{ t: .35, tipo: 'zona', raio: 3.6, dur: 4.5, tick: .3, dano: .62, puxa: 8, anda: 4, visual: 'tornado' }])],
  },
};

/* ---------- inimigos ---------- */
const E = (nome, o) => ({ nome, raio: .5, ver: 9.5, larga: 24, ...o });
export const INIMIGOS = {
  javali: E('Javali', { vida: 46, dano: 9, vel: 3.1, alcance: 1.7, xp: 9, ouro: [0, 1], ia: 'investida', drops: [['couro', .75, 1, 2], ['presa', .35, 1, 1]], raio: .55 }),
  lobo: E('Lobo', { vida: 40, dano: 8, vel: 4.7, alcance: 1.9, xp: 11, ouro: [0, 1], ia: 'bote', drops: [['couro', .6, 1, 1], ['presa', .5, 1, 1]] }),
  raiz: E('Raiz viva', { vida: 58, dano: 10, vel: 0, alcance: 8, xp: 14, ouro: [0, 0], ia: 'raiz', ver: 9, drops: [['madeira', .8, 1, 3], ['erva', .6, 1, 2], ['gema', .08, 1, 1]] }),
  goblin: E('Goblin', { vida: 42, dano: 9, vel: 4, alcance: 1.7, xp: 12, ouro: [1, 5], ia: 'corpo', drops: [['cobre', .3, 1, 2], ['carvao', .25, 1, 1], ['pao', .06, 1, 1]], raio: .4 }),
  goblin_arco: E('Goblin arqueiro', { vida: 32, dano: 8, vel: 3.6, alcance: 10, xp: 14, ouro: [1, 5], ia: 'tiro', ver: 12, drops: [['madeira', .4, 1, 2], ['couro', .25, 1, 1]], raio: .4 }),
  goblin_xama: E('Goblin xamã', { vida: 48, dano: 9, vel: 3.1, alcance: 9, xp: 22, ouro: [3, 8], ia: 'xama', ver: 12, drops: [['gema', .3, 1, 1], ['flor_lua', .35, 1, 1], ['pocao_mana', .1, 1, 1]], raio: .4 }),
  bandido: E('Bandido', { vida: 70, dano: 12, vel: 4.1, alcance: 2, xp: 20, ouro: [4, 11], ia: 'corpo', drops: [['ferro', .3, 1, 2], ['couro', .3, 1, 1], ['pocao_vida', .1, 1, 1]] }),
  bandido_besta: E('Besteiro', { vida: 54, dano: 13, vel: 3.5, alcance: 12, xp: 22, ouro: [4, 11], ia: 'tiro', ver: 13, drops: [['madeira', .4, 1, 2], ['ferro', .25, 1, 1]] }),
  ladrao: E('Ladrão de beco', { vida: 58, dano: 11, vel: 4.9, alcance: 1.7, xp: 20, ouro: [6, 16], ia: 'corpo', ver: 8, drops: [['po_runa', .1, 1, 1], ['chocolate', .06, 1, 1]] }),
  morcego: E('Morcego', { vida: 26, dano: 7, vel: 5.4, alcance: 1.5, xp: 9, ouro: [0, 0], ia: 'voa', drops: [['couro', .35, 1, 1]], raio: .35, alto: 1.5 }),
  aranha: E('Aranha de pedra', { vida: 50, dano: 10, vel: 4.2, alcance: 1.9, xp: 15, ouro: [0, 0], ia: 'bote', teia: true, drops: [['seda', .7, 1, 2]], raio: .55 }),
  golem: E('Golem de pedra', { vida: 150, dano: 18, vel: 2, alcance: 2.5, xp: 34, ouro: [0, 0], ia: 'corpo', lento: true, drops: [['ferro', .8, 1, 3], ['carvao', .6, 1, 3], ['gema', .22, 1, 1], ['prata', .1, 1, 1]], raio: .8, firme: true }),
  // chefes
  cervo: E('Cervo Ancião', { vida: 620, dano: 17, vel: 4.6, alcance: 3, xp: 170, ouro: [35, 60], ia: 'chefe', chefe: true, golpes: ['investida', 'cone', 'raizes'], chama: ['raiz', 2], drops: [['flor_lua', 1, 3, 5], ['couro', 1, 3, 5], ['gema', 1, 1, 2], ['coracao', .3, 1, 1]], raio: 1, firme: true, titulo: 'A mata responde a ele' }),
  golem_rei: E('Golem de Carvão', { vida: 900, dano: 21, vel: 2.6, alcance: 3.6, xp: 240, ouro: [45, 80], ia: 'chefe', chefe: true, golpes: ['pancada', 'pedras', 'investida'], rola: true, chama: ['morcego', 4], drops: [['ferro', 1, 5, 9], ['carvao', 1, 5, 8], ['prata', 1, 2, 4], ['coracao', 1, 1, 1]], raio: 1.4, firme: true, titulo: 'Fome de pedra e fogo' }),
  rei_goblin: E('Rei Goblin', { vida: 1050, dano: 20, vel: 3.8, alcance: 3.1, xp: 300, ouro: [90, 150], ia: 'chefe', chefe: true, golpes: ['salto', 'giro', 'pedras'], chama: ['goblin', 5], drops: [['ferro', 1, 4, 7], ['gema', 1, 2, 4], ['po_runa', 1, 1, 3], ['coracao', .5, 1, 1]], raio: 1.05, firme: true, titulo: 'Coroa roubada, exército comprado' }),
  // masmorras das terras livres
  esqueleto: E('Sem-Nome', { vida: 52, dano: 10, vel: 3.3, alcance: 1.9, xp: 16, ouro: [1, 5], ia: 'corpo', osso: true, drops: [['ferro', .25, 1, 1], ['prata', .08, 1, 1]], raio: .42 }), osso_mago: E('Rezador Sem-Nome', { vida: 44, dano: 10, vel: 2.8, alcance: 9, xp: 24, ouro: [3, 8], ia: 'xama', ver: 12, osso: true, drops: [['po_runa', .12, 1, 1], ['pocao_mana', .1, 1, 1]], raio: .42 }), candeia: E('Candeia de almas', { vida: 40, dano: 0, vel: 0, alcance: 0, xp: 10, ouro: [0, 0], ia: 'nada', firme: true, drops: [['gema', .25, 1, 1]], raio: .4 }),
  sino: E('Sino de alarme', { vida: 34, dano: 0, vel: 0, alcance: 0, xp: 8, ouro: [0, 0], ia: 'nada', firme: true, drops: [['cobre', .8, 1, 3]], raio: .5 }), afogado: E('Afogado', { vida: 74, dano: 13, vel: 3, alcance: 2, xp: 22, ouro: [3, 9], ia: 'corpo', drops: [['couro', .2, 1, 1], ['prata', .1, 1, 1]] }), afogado_xama: E('Sacerdote afogado', { vida: 58, dano: 12, vel: 2.8, alcance: 9, xp: 28, ouro: [5, 12], ia: 'xama', ver: 12, drops: [['gema', .3, 1, 1], ['po_runa', .12, 1, 1]] }),
  aranhinha: E('Filhote de aranha', { vida: 18, dano: 6, vel: 5, alcance: 1.4, xp: 5, ouro: [0, 0], ia: 'bote', drops: [['seda', .25, 1, 1]], raio: .32 }), ovo_aranha: E('Ovo de aranha', { vida: 22, dano: 0, vel: 0, alcance: 0, xp: 6, ouro: [0, 0], ia: 'ovo', firme: true, drops: [['seda', .5, 1, 1]], raio: .4 }), golem_cristal: E('Golem de cristal', { vida: 130, dano: 17, vel: 2.3, alcance: 2.4, xp: 36, ouro: [0, 0], ia: 'corpo', lento: true, drops: [['gema', .5, 1, 2], ['prata', .25, 1, 1]], raio: .8, firme: true }), cristal_bomba: E('Cristal instável', { vida: 26, dano: 26, vel: 0, alcance: 0, xp: 6, ouro: [0, 0], ia: 'nada', firme: true, estoura: 3.8, drops: [['gema', .2, 1, 1]], raio: .5 }),
  cavaleiro_osso: E('Cavaleiro Sem-Nome', { vida: 1150, dano: 21, vel: 3.9, alcance: 3.2, xp: 330, ouro: [90, 150], ia: 'chefe', chefe: true, golpes: ['avanco', 'cone', 'giro', 'pancada'], chama: ['esqueleto', 4], drops: [['prata', 1, 3, 5], ['po_runa', 1, 1, 3], ['coracao', .5, 1, 1]], raio: .9, firme: true, titulo: 'Guardou o rei até depois do fim' }), comandante: E('Comandante Vésper', { vida: 1200, dano: 22, vel: 4.6, alcance: 2.8, xp: 360, ouro: [140, 210], ia: 'chefe', chefe: true, golpes: ['laminas', 'avanco', 'salto', 'giro'], chama: ['bandido', 3], drops: [['ferro', 1, 5, 9], ['prata', 1, 2, 4], ['po_runa', .8, 1, 2]], raio: .6, firme: true, titulo: 'Um exército que não voltou para casa' }), serpente: E('Serpente do Dilúvio', { vida: 1350, dano: 23, vel: 4.2, alcance: 3.4, xp: 400, ouro: [100, 170], ia: 'chefe', chefe: true, golpes: ['jato', 'investida', 'ondas', 'cone'], chama: ['afogado', 3], drops: [['gema', 1, 3, 5], ['couro', 1, 4, 6], ['coracao', .6, 1, 1]], raio: 1.1, firme: true, titulo: 'Atendeu às rezas e nunca mais parou' }),
  rainha_seda: E('Rainha da Seda', { vida: 1100, dano: 20, vel: 4.4, alcance: 3.4, xp: 320, ouro: [40, 80], ia: 'chefe', chefe: true, golpes: ['teia', 'salto', 'investida'], chama: ['aranhinha', 6], drops: [['seda', 1, 5, 9], ['gema', 1, 2, 3], ['coracao', .5, 1, 1]], raio: 1.3, firme: true, titulo: 'Tece com o que cai aqui dentro' }), coracao_cristal: E('Coração da Montanha', { vida: 1500, dano: 24, vel: 2.7, alcance: 3.8, xp: 440, ouro: [60, 110], ia: 'chefe', chefe: true, rola: true, golpes: ['estilhaco', 'pancada', 'investida'], chama: ['cristal_bomba', 4], drops: [['gema', 1, 5, 8], ['prata', 1, 3, 5], ['coracao', 1, 1, 1]], raio: 1.45, firme: true, titulo: 'A nota mais grave da gruta' }), touro: E('Touro de Espinho', { vida: 760, dano: 18, vel: 4.8, alcance: 3.2, xp: 210, ouro: [40, 70], ia: 'chefe', chefe: true, golpes: ['investida', 'investida', 'raizes', 'pancada'], chama: ['raiz', 2], drops: [['flor_lua', 1, 3, 5], ['madeira', 1, 5, 8], ['couro', 1, 3, 5], ['coracao', .35, 1, 1]], raio: 1.1, firme: true, titulo: 'O labirinto foi plantado para ele' }),
  // reino élfico
  espinheiro: E('Espinheiro andante', { vida: 66, dano: 12, vel: 3.7, alcance: 1.9, xp: 20, ouro: [0, 0], ia: 'bote', drops: [['madeira', .7, 1, 2], ['erva', .5, 1, 2]], raio: .6 }), vagalume: E('Vaga-lume bravo', { vida: 30, dano: 9, vel: 5.2, alcance: 1.5, xp: 12, ouro: [0, 0], ia: 'voa', drops: [['po_runa', .1, 1, 1], ['flor_lua', .2, 1, 1]], raio: .35, alto: 1.4 }), cervo_sombra: E('Cervo de sombra', { vida: 170, dano: 17, vel: 4.6, alcance: 2.4, xp: 40, ouro: [0, 0], ia: 'investida', drops: [['couro', .9, 2, 3], ['flor_lua', .5, 1, 2], ['folha_lua', .12, 1, 1]], raio: .8 }),
  no_raiz: E('Nó de raiz', { vida: 60, dano: 0, vel: 0, alcance: 0, xp: 10, ouro: [0, 0], ia: 'nada', firme: true, drops: [['madeira', .9, 1, 3], ['gema', .15, 1, 1]], raio: .7 }), sombra: E('Eco de guarda', { vida: 78, dano: 13, vel: 4.2, alcance: 2.1, xp: 24, ouro: [2, 8], ia: 'corpo', drops: [['prata', .25, 1, 1], ['folha_lua', .16, 1, 1]] }), sombra_arco: E('Eco de arqueiro', { vida: 56, dano: 13, vel: 3.8, alcance: 12, xp: 26, ouro: [2, 8], ia: 'tiro', ver: 13, drops: [['seda', .3, 1, 1], ['folha_lua', .16, 1, 1]] }),
  coracao_raiz: E('Coração da Raiz', { vida: 1550, dano: 23, vel: 2.7, alcance: 3.8, xp: 430, ouro: [60, 110], ia: 'chefe', chefe: true, golpes: ['raizes', 'pancada', 'cone', 'raizes'], chama: ['espinheiro', 3], drops: [['madeira', 1, 6, 10], ['folha_lua', 1, 2, 4], ['coracao', .7, 1, 1]], raio: 1.4, firme: true, titulo: 'Cresceu em volta do que esconderam' }), guardiao_lua: E('Sombra do Santuário', { vida: 1650, dano: 25, vel: 4.9, alcance: 2.9, xp: 480, ouro: [120, 190], ia: 'chefe', chefe: true, golpes: ['avanco', 'laminas', 'giro', 'laminas'], chama: ['sombra', 3], drops: [['folha_lua', 1, 4, 7], ['prata', 1, 3, 5], ['coracao', .5, 1, 1]], raio: .7, firme: true, titulo: 'Ainda espera por uma conversa' }),
  // reino anão
  forjado: E('Forjado', { vida: 150, dano: 17, vel: 2.6, alcance: 2.4, xp: 42, ouro: [2, 8], ia: 'corpo', lento: true, drops: [['ferro', .8, 1, 3], ['carvao', .5, 1, 2]], raio: .7 }), cinzento: E('Ferreiro de cinza', { vida: 88, dano: 14, vel: 3.8, alcance: 2.1, xp: 30, ouro: [4, 11], ia: 'corpo', osso: true, drops: [['carvao', .5, 1, 2], ['prata', .15, 1, 1]] }), cinzento_mago: E('Foleiro de cinza', { vida: 64, dano: 13, vel: 3, alcance: 9, xp: 34, ouro: [4, 12], ia: 'xama', ver: 12, osso: true, drops: [['carvao', .5, 1, 2], ['gema', .2, 1, 1]] }), morcego_brasa: E('Morcego de fuligem', { vida: 40, dano: 11, vel: 5.4, alcance: 1.5, xp: 16, ouro: [0, 0], ia: 'voa', drops: [['carvao', .3, 1, 1], ['couro', .2, 1, 1]], raio: .4, alto: 1.4 }),
  traga_brasa: E('Traga-brasa', { vida: 58, dano: 12, vel: 4.6, alcance: 1.7, xp: 28, ouro: [0, 0], ia: 'bote', drops: [['carvao', .4, 1, 2], ['gema', .15, 1, 1]], raio: .5 }), casca_fria: E('Casca fria', { vida: 165, dano: 18, vel: 2.5, alcance: 2.4, xp: 46, ouro: [0, 0], ia: 'corpo', lento: true, drops: [['prata', .4, 1, 2], ['gema', .4, 1, 2]], raio: .7 }), aranha_funda: E('Aranha do fundo', { vida: 92, dano: 15, vel: 4.6, alcance: 1.9, xp: 34, ouro: [0, 0], ia: 'bote', drops: [['seda', .7, 1, 2], ['gema', .15, 1, 1]], raio: .6 }),
  mestre_cinza: E('Mestre de Cinza', { vida: 1750, dano: 26, vel: 3.6, alcance: 3.1, xp: 540, ouro: [140, 220], ia: 'chefe', chefe: true, golpes: ['salto', 'pancada', 'pedras', 'avanco'], chama: ['cinzento', 3], drops: [['ferro', 1, 6, 10], ['prata', 1, 3, 6], ['coracao', .6, 1, 1]], raio: .85, firme: true, titulo: 'Ficou trancado do lado de dentro' }), bebe_brasa: E('Bebe-Brasa', { vida: 1950, dano: 27, vel: 3.4, alcance: 3.9, xp: 620, ouro: [90, 160], ia: 'chefe', chefe: true, golpes: ['cone', 'investida', 'pancada', 'raizes'], chama: ['traga_brasa', 3], drops: [['gema', 1, 6, 10], ['prata', 1, 4, 6], ['coracao', 1, 1, 2]], raio: 1.5, firme: true, titulo: 'Tem sede de tudo que esquenta' }),
  // reino lagarto
  chacal: E('Chacal da savana', { vida: 70, dano: 13, vel: 5, alcance: 1.9, xp: 22, ouro: [0, 0], ia: 'bote', drops: [['couro', .7, 1, 2]], raio: .5 }), escorpiao: E('Escorpião das dunas', { vida: 104, dano: 16, vel: 3.9, alcance: 2.1, xp: 34, ouro: [0, 0], ia: 'corpo', drops: [['gema', .18, 1, 1], ['po_runa', .1, 1, 1]], raio: .6 }),
  girino_cego: E('Cria sem olhos', { vida: 66, dano: 13, vel: 4.4, alcance: 1.6, xp: 30, ouro: [0, 0], ia: 'bote', drops: [['gema', .2, 1, 1], ['couro', .3, 1, 1]], raio: .45 }), lodo: E('Vulto de lodo', { vida: 176, dano: 18, vel: 2.4, alcance: 2.4, xp: 48, ouro: [0, 0], ia: 'corpo', lento: true, drops: [['cobre', .5, 1, 3], ['gema', .3, 1, 1]], raio: .7 }), morcego_palido: E('Morcego pálido', { vida: 46, dano: 12, vel: 5.4, alcance: 1.5, xp: 18, ouro: [0, 0], ia: 'voa', drops: [['couro', .3, 1, 1]], raio: .4, alto: 1.4 }),
  osso_areia: E('Sentinela de osso', { vida: 98, dano: 15, vel: 3.7, alcance: 2.1, xp: 34, ouro: [4, 12], ia: 'corpo', osso: true, drops: [['prata', .2, 1, 1], ['cobre', .4, 1, 2]] }), osso_areia_mago: E('Escriba de osso', { vida: 72, dano: 14, vel: 3, alcance: 9, xp: 38, ouro: [5, 14], ia: 'xama', ver: 12, osso: true, drops: [['po_runa', .2, 1, 1], ['prata', .2, 1, 1]] }), guarda_barro: E('Guarda de barro', { vida: 190, dano: 19, vel: 2.6, alcance: 2.4, xp: 52, ouro: [0, 0], ia: 'corpo', lento: true, drops: [['ferro', .5, 1, 2], ['gema', .3, 1, 2]], raio: .7 }),
  salamandra: E('Salamandra Cega', { vida: 2100, dano: 28, vel: 3.8, alcance: 3.9, xp: 700, ouro: [120, 190], ia: 'chefe', chefe: true, golpes: ['jato', 'investida', 'ondas', 'salto'], chama: ['girino_cego', 3], drops: [['gema', 1, 7, 11], ['prata', 1, 4, 7], ['coracao', 1, 1, 2]], raio: 1.4, firme: true, titulo: 'Ficou quando a água foi embora' }), escorpiao_rei: E('Guardião de Couraça', { vida: 2300, dano: 29, vel: 4, alcance: 3.9, xp: 780, ouro: [180, 260], ia: 'chefe', chefe: true, golpes: ['cone', 'giro', 'investida', 'pancada'], chama: ['escorpiao', 3], drops: [['prata', 1, 5, 8], ['po_runa', 1, 3, 5], ['coracao', 1, 1, 2]], raio: 1.4, firme: true, titulo: 'Ninguém disse a ele que ela morreu' }),
  // as cinco do fim: geleira, tempestade, relógio, breu e trono
  lobo_neve: E('Lobo da neve funda', { vida: 86, dano: 15, vel: 5.1, alcance: 1.9, xp: 30, ouro: [0, 0], ia: 'bote', drops: [['couro', .8, 1, 3], ['gema', .1, 1, 1]], raio: .55 }), golem_gelo: E('Golem de gelo', { vida: 196, dano: 19, vel: 2.5, alcance: 2.4, xp: 54, ouro: [0, 0], ia: 'corpo', lento: true, drops: [['gema', .5, 1, 2], ['prata', .3, 1, 2]], raio: .8, firme: true }), gelado_mago: E('Peregrino gelado', { vida: 76, dano: 14, vel: 3, alcance: 9, xp: 40, ouro: [5, 14], ia: 'xama', ver: 12, osso: true, drops: [['po_runa', .2, 1, 1], ['pocao_mana', .12, 1, 1]] }),
  corvo_raio: E('Corvo de tempestade', { vida: 54, dano: 13, vel: 5.5, alcance: 1.5, xp: 22, ouro: [0, 0], ia: 'voa', drops: [['seda', .25, 1, 1], ['po_runa', .08, 1, 1]], raio: .45, alto: 1.5 }), lince_raio: E('Lince elétrico', { vida: 94, dano: 16, vel: 5.2, alcance: 1.9, xp: 36, ouro: [0, 0], ia: 'bote', drops: [['couro', .7, 1, 2], ['gema', .15, 1, 1]], raio: .55 }), condutor: E('Golem condutor', { vida: 192, dano: 19, vel: 2.6, alcance: 2.4, xp: 54, ouro: [0, 0], ia: 'corpo', lento: true, drops: [['cobre', .9, 2, 4], ['prata', .3, 1, 2]], raio: .8, firme: true }), tempestario: E('Tempestário', { vida: 80, dano: 15, vel: 3.1, alcance: 9, xp: 42, ouro: [6, 15], ia: 'xama', ver: 12, osso: true, drops: [['po_runa', .22, 1, 1], ['prata', .2, 1, 1]] }),
  aranha_corda: E('Aranha de corda', { vida: 78, dano: 15, vel: 4.9, alcance: 1.7, xp: 30, ouro: [0, 0], ia: 'bote', drops: [['ferro', .5, 1, 2], ['cobre', .5, 1, 2]], raio: .55 }), corda: E('Boneco de corda', { vida: 112, dano: 17, vel: 4, alcance: 2.1, xp: 40, ouro: [4, 12], ia: 'corpo', drops: [['ferro', .5, 1, 2], ['prata', .15, 1, 1]], raio: .5 }), guarda_latao: E('Guarda de latão', { vida: 208, dano: 20, vel: 2.7, alcance: 2.4, xp: 58, ouro: [6, 14], ia: 'corpo', lento: true, drops: [['ferro', .9, 2, 3], ['gema', .3, 1, 1]], raio: .65, firme: true }), relojoeiro: E('Relojoeiro perdido', { vida: 82, dano: 15, vel: 3, alcance: 9, xp: 44, ouro: [8, 18], ia: 'xama', ver: 12, osso: true, drops: [['po_runa', .22, 1, 1], ['ferro', .4, 1, 2]] }),
  mariposa_breu: E('Mariposa do breu', { vida: 62, dano: 14, vel: 5, alcance: 1.6, xp: 26, ouro: [0, 0], ia: 'voa', drops: [['seda', .6, 1, 2], ['po_runa', .1, 1, 1]], raio: .5, alto: 1.3 }), breu_rasteiro: E('Rastejante do breu', { vida: 104, dano: 17, vel: 4.6, alcance: 1.8, xp: 38, ouro: [0, 0], ia: 'bote', drops: [['couro', .5, 1, 2], ['gema', .2, 1, 1]], raio: .55 }), vulto: E('Vulto', { vida: 120, dano: 18, vel: 4.1, alcance: 2.1, xp: 44, ouro: [5, 14], ia: 'corpo', osso: true, drops: [['prata', .25, 1, 1], ['po_runa', .1, 1, 1]] }), vulto_mago: E('Vulto que reza', { vida: 84, dano: 16, vel: 3.1, alcance: 9, xp: 46, ouro: [8, 18], ia: 'xama', ver: 12, osso: true, drops: [['po_runa', .25, 1, 1], ['gema', .2, 1, 1]] }),
  cria_magma: E('Cria de magma', { vida: 92, dano: 17, vel: 4.9, alcance: 1.7, xp: 36, ouro: [0, 0], ia: 'bote', drops: [['carvao', .5, 1, 2], ['gema', .2, 1, 1]], raio: .5 }), guarda_magma: E('Guarda de magma', { vida: 220, dano: 21, vel: 2.7, alcance: 2.5, xp: 64, ouro: [0, 0], ia: 'corpo', lento: true, drops: [['gema', .5, 1, 2], ['ferro', .6, 1, 3]], raio: .85, firme: true }), wyvernete: E('Wyvern do trono', { vida: 88, dano: 16, vel: 5.4, alcance: 1.8, xp: 38, ouro: [0, 0], ia: 'voa', drops: [['couro', .6, 1, 2], ['gema', .15, 1, 1]], raio: .6, alto: 1.5 }), acolito: E('Acólito do trono', { vida: 88, dano: 17, vel: 3.2, alcance: 9, xp: 50, ouro: [10, 22], ia: 'xama', ver: 12, osso: true, drops: [['po_runa', .28, 1, 1], ['prata', .3, 1, 1]] }),
  urso_inverno: E('Urso do Inverno Longo', { vida: 2420, dano: 30, vel: 3.9, alcance: 3.9, xp: 840, ouro: [180, 260], ia: 'chefe', chefe: true, golpes: ['pancada', 'investida', 'estilhaco', 'cone'], chama: ['lobo_neve', 3], drops: [['gema', 1, 7, 11], ['couro', 1, 6, 9], ['coracao', 1, 1, 2]], raio: 1.5, firme: true, titulo: 'Dormiu numa era e acordou em outra' }), grifo_trovao: E('Grifo do Trovão', { vida: 2520, dano: 31, vel: 4.8, alcance: 3.8, xp: 900, ouro: [190, 270], ia: 'chefe', chefe: true, golpes: ['salto', 'laminas', 'investida', 'ondas'], chama: ['corvo_raio', 4], drops: [['prata', 1, 6, 9], ['po_runa', 1, 3, 5], ['coracao', 1, 1, 2]], raio: 1.4, firme: true, titulo: 'A tempestade mora embaixo da asa' }),
  mestre_horas: E('Mestre das Horas', { vida: 2680, dano: 32, vel: 3.6, alcance: 3.4, xp: 960, ouro: [220, 310], ia: 'chefe', chefe: true, golpes: ['giro', 'pancada', 'avanco', 'pedras'], chama: ['corda', 3], drops: [['ferro', 1, 8, 12], ['prata', 1, 6, 9], ['coracao', 1, 1, 2]], raio: 1.1, firme: true, titulo: 'Construiu a si mesmo e perdeu a conta' }), mae_breu: E('Mãe do Breu', { vida: 2820, dano: 33, vel: 4.3, alcance: 3.8, xp: 1040, ouro: [220, 320], ia: 'chefe', chefe: true, golpes: ['ondas', 'teia', 'salto', 'cone'], chama: ['mariposa_breu', 4], drops: [['seda', 1, 8, 12], ['po_runa', 1, 4, 6], ['coracao', 1, 1, 2]], raio: 1.3, firme: true, titulo: 'Comeu a primeira vela e gostou' }),
  dragao_antigo: E('Vharok, o Primeiro Dragão', { vida: 3300, dano: 35, vel: 4, alcance: 4.4, xp: 1300, ouro: [380, 520], ia: 'chefe', chefe: true, golpes: ['cone', 'investida', 'ondas', 'pedras', 'giro'], chama: ['cria_magma', 4], drops: [['gema', 1, 10, 16], ['po_runa', 1, 5, 8], ['coracao', 1, 2, 3]], raio: 1.8, firme: true, titulo: 'Já era velho quando o fogo nasceu' }),
  // Coração da Serra, atrás da Cidade da União
  aranha_ima: E('Aranha de limalha', { vida: 96, dano: 17, vel: 5, alcance: 1.9, xp: 42, ouro: [0, 0], ia: 'bote', drops: [['ferro', .5, 1, 2], ['adamantina', .05, 1, 1]], raio: .7 }), roi_ferro: E('Rói-ferro', { vida: 118, dano: 18, vel: 4.7, alcance: 2, xp: 46, ouro: [0, 0], ia: 'corpo', drops: [['couro', .6, 1, 2], ['adamantina', .06, 1, 1]], raio: .7 }), golem_rubro: E('Golem rubro', { vida: 232, dano: 22, vel: 2.6, alcance: 2.5, xp: 70, ouro: [0, 0], ia: 'corpo', lento: true, drops: [['prata', .4, 1, 2], ['adamantina', .16, 1, 1]], raio: .85, firme: true }), cavador: E('Cavador que não parou', { vida: 124, dano: 19, vel: 4, alcance: 2.1, xp: 48, ouro: [8, 16], ia: 'corpo', osso: true, drops: [['prata', .3, 1, 1], ['adamantina', .08, 1, 1]] }), vidente_ima: E('Vidente do ímã', { vida: 92, dano: 17, vel: 3.2, alcance: 9, xp: 50, ouro: [10, 20], ia: 'xama', ver: 12, osso: true, drops: [['po_runa', .28, 1, 1], ['esmeralda', .08, 1, 1]] }),
  gorm: E('Gorm, o Devorador de Serra', { vida: 3500, dano: 36, vel: 3.5, alcance: 4.3, xp: 1420, ouro: [400, 540], ia: 'chefe', chefe: true, golpes: ['pancada', 'investida', 'pedras', 'salto', 'ondas'], chama: ['roi_ferro', 4], fases: [{ em: .5, golpes: ['puxao', 'salto', 'investida', 'ondas', 'puxao', 'pancada'], chama: [['roi_ferro', 4]], diz: 'Gorm engole um ímã inteiro. Quando ele encher o peito, corra para longe: ele puxa' }], drops: [['adamantina', 1, 5, 7], ['esmeralda', 1, 2, 3], ['coracao', 1, 2, 3]], raio: 1.6, firme: true, titulo: 'Comeu a montanha por dentro e ainda tem fome' }),
  // a ilha e a Jazida do Primeiro Metal: feita para quem chega com adamantina no corpo e na mão
  lince_mitral: E('Lince prateado', { vida: 236, dano: 25, vel: 5.8, alcance: 1.9, xp: 60, ouro: [0, 0], ia: 'bote', drops: [['couro', .7, 1, 2], ['mithril', .06, 1, 1]], raio: .6 }), golem_mitral: E('Golem de veio', { vida: 520, dano: 31, vel: 2.9, alcance: 2.5, xp: 95, ouro: [0, 0], ia: 'corpo', lento: true, drops: [['prata', .5, 1, 2], ['mithril', .18, 1, 1]], raio: .85, firme: true }), mineiro_mitral: E('Mineiro coberto', { vida: 290, dano: 27, vel: 4.4, alcance: 2.1, xp: 68, ouro: [8, 18], ia: 'corpo', osso: true, drops: [['prata', .3, 1, 1], ['mithril', .1, 1, 1]] }), cantor_mitral: E('Cantor da jazida', { vida: 205, dano: 24, vel: 3.4, alcance: 9, xp: 70, ouro: [10, 22], ia: 'xama', ver: 12, osso: true, drops: [['po_runa', .28, 1, 1], ['mithril', .1, 1, 1]] }),
  // o escudo da Jazida: anda na frente de quem atira e segura o golpe por ele
  escudeiro_mitral: E('Guarda da jazida', { vida: 430, dano: 27, vel: 4.1, alcance: 2.3, xp: 88, ouro: [0, 0], ia: 'guarda', drops: [['prata', .4, 1, 2], ['mithril', .14, 1, 1]], raio: .8, firme: true }),
  boneco_mira: E('Boneco de mira', { vida: 170, dano: 19, vel: 4.6, alcance: 19, xp: 74, ouro: [0, 0], ia: 'mira', ver: 23, larga: 34, osso: true, drops: [['ferro', .5, 1, 2], ['mithril', .1, 1, 1]] }),
  colosso: E('Hrodmar, o Primeiro Ferreiro', { vida: 8400, dano: 48, vel: 4, alcance: 4.2, xp: 2000, ouro: [460, 620], ia: 'chefe', chefe: true, golpes: ['pancada', 'pedras', 'salto', 'giro', 'raizes'], chama: ['boneco_mira', 3], fases: [
    { em: .66, casca: true, golpes: ['puxao', 'pancada', 'raizes', 'salto', 'pedras'], chama: [['escudeiro_mitral', 1], ['boneco_mira', 2]], diz: 'O metal fechou em volta de Hrodmar. Bata nas três bigornas na hora certa para rachar a casca' },
    { em: .33, casca: true, golpes: ['puxao', 'giro', 'salto', 'raizes', 'pancada', 'giro'], chama: [['escudeiro_mitral', 2], ['boneco_mira', 2]], diz: 'Hrodmar: "Três batidas. E o chão responde." As lâminas correm mais depressa. As bigornas outra vez!' },
  ], drops: [['mithril', 1, 4, 6], ['gema', 1, 8, 12], ['coracao', 1, 2, 3]], raio: 1.5, firme: true, titulo: 'O metal gostou dele e não quis soltar' }),
  corvo: E('Capitão Corvo', { vida: 1500, dano: 24, vel: 5, alcance: 2.6, xp: 520, ouro: [160, 220], ia: 'chefe', chefe: true, golpes: ['avanco', 'laminas', 'giro', 'avanco'], chama: ['bandido', 2], drops: [['prata', 1, 4, 6], ['po_runa', 1, 3, 4]], raio: .6, firme: true, titulo: 'A guerra que não acabou' }),
};
// a Jazida é o fim de tudo: os números dela são acertados para quem entra com o conjunto de adamantina fechado
for (const k of ['lince_mitral', 'golem_mitral', 'mineiro_mitral', 'cantor_mitral', 'escudeiro_mitral', 'boneco_mira', 'colosso']) { const e = INIMIGOS[k]; e.dano = Math.round(e.dano * 2.5); e.vida = Math.round(e.vida * 1.45); }
export const NOMES_REI = { cervo: 'mata', golem_rei: 'mina', rei_goblin: 'caverna', touro: 'labirinto', rainha_seda: 'ninho', cavaleiro_osso: 'cripta', comandante: 'forte', serpente: 'templo', coracao_cristal: 'cristal', coracao_raiz: 'raizes', guardiao_lua: 'luar', mestre_cinza: 'forja', bebe_brasa: 'poco', salamandra: 'nascente', escorpiao_rei: 'tumba', urso_inverno: 'geleira', grifo_trovao: 'tempestade', mestre_horas: 'relogio', mae_breu: 'breu', dragao_antigo: 'trono', gorm: 'adamante', colosso: 'jazida' };
/** nível base dos bichos por região */
export const NIVEL_REGIAO = { barrovelho: 1, estrada: 4, valdoria: 6, cinzal: 4, marco: 7, porto: 8, norte: 6, brejo: 7, velha: 6, campos: 4, caverna: 2, mata: 4, mina: 7, labirinto: 10, ninho: 13, cripta: 16, forte: 19, templo: 22, cristal: 25, naelis: 8, bosque: 9, cinzaflor: 9, ilvaran: 11, sirelen: 10, lethien: 9, raizes: 29, luar: 33, toldur: 12, trovao: 13, brasmund: 14, nevrak: 15, pico: 14, karn: 15, dhurgan: 13, ermo: 13, forja: 37, poco: 41, savana: 15, dunas: 17, ssathra: 15, zharuma: 15, nasskara: 17, ishkar: 17, tizzal: 14, muzzga: 14, izzara: 13, altaneira: 6, uniao: 14, moinho: 5, ruvanel: 10, ismirel: 10, thalorien: 11, nascente: 45, tumba: 49, geleira: 55, tempestade: 61, relogio: 68, breu: 75, trono: 82, adamante: 85, ilha: 85, jazida: 95 };
/** as masmorras têm nível fixo, em escada: cada profundidade soma isto ao nível da entrada. Quem é fraco começa na dos goblins, venha de onde vier */
export const FUNDURA = [0, 3, 7, 12, 18];
export const EXPED = {
  mata: { nome: 'Mata das Ervas', desc: 'Lobos, javalis e raízes que andam. Boa para ervas, flores e madeira.', chefe: 'cervo' },
  mina: { nome: 'Mina Velha', desc: 'Morcegos, aranhas e golens. Boa para ferro, carvão, cristal e prata.', chefe: 'golem_rei' },
  caverna: { nome: 'Caverna dos Goblins', desc: 'Aqui eles vêm em bando. Leve poção.', chefe: 'rei_goblin' },
  raizes: { nome: 'Raízes Fundas', desc: 'As raízes fecham os túneis. Corte os nós vermelhos de cada salão para elas soltarem.', chefe: 'coracao_raiz' },
  luar: { nome: 'Santuário da Lua', desc: 'Um espelho em cada salão. Gire até a luz bater na lua de pedra. Três luas abrem a porta.', chefe: 'guardiao_lua' },
  forja: { nome: 'Forja Abandonada', desc: 'O metal corre pelo chão e queima. Feche as três válvulas para esfriar os canais e soltar a porta.', chefe: 'mestre_cinza' },
  poco: { nome: 'Poço Sem Fundo', desc: 'Longe do fogo o frio machuca. Acenda os braseiros, e as três fogueiras derretem o gelo do fundo.', chefe: 'bebe_brasa' },
  nascente: { nome: 'Nascente Seca', desc: 'A corrente empurra quem pisa nela, e às vezes dá uma golfada. Gire as três rodas para fechar as comportas.', chefe: 'salamandra' },
  tumba: { nome: 'Túmulo da Rainha', desc: 'Vire as três ampulhetas e não deixe nenhuma parar. A areia mole segura o pé.', chefe: 'escorpiao_rei' },
  geleira: { nome: 'Geleira Rachada', desc: 'O gelo liso leva o pé e o teto larga pingentes. Derrube as três estacas de gelo sobre os selos para rachar a parede do fundo.', chefe: 'urso_inverno' },
  tempestade: { nome: 'Salão das Tempestades', desc: 'O raio cai onde você está. Fique perto de um mastro, espere a marca e saia. Três mastros carregados abrem a porta.', chefe: 'grifo_trovao' },
  relogio: { nome: 'Oficina das Horas', desc: 'Ponteiros enormes varrem o chão das salas. Puxe as três alavancas para parar a máquina.', chefe: 'mestre_horas' },
  breu: { nome: 'Fundo do Breu', desc: 'O escuro machuca. Pegue a chama no braseiro e leve até os três candelabros antes que ela apague.', chefe: 'mae_breu' },
  trono: { nome: 'Trono de Magma', desc: 'No fim do deserto. As lajes do chão se revezam para explodir. Quebre os três corações de magma para chegar ao dragão.', chefe: 'dragao_antigo' },
  adamante: { nome: 'Coração da Serra', desc: 'Ao pé da montanha grande, atrás do palácio da União. Quando os pilares de ímã zumbirem, corra para longe: eles puxam e depois esmagam. Solte as três travas entre um puxão e outro. Aqui se mineram esmeralda e adamantina.', chefe: 'gorm' },
  jazida: { nome: 'Jazida do Primeiro Metal', desc: 'Fora de todos os mapas. Só adamantina ou mithril machucam o que vive aqui, e o metal bebe as poções. Lâminas brotam em fila: saia da linha clara. Bata nas três bigornas quando o anel encostar no aro. Os guardas seguram o golpe por quem atira: dê a volta. O veio escuro bebe a sua mana.', chefe: 'colosso', minimo: 85 },
  labirinto: { nome: 'Labirinto de Espinhos', desc: 'Cada vez que você entra, a cerca mudou de lugar. O chão brota espinho: saia de cima da marca.', chefe: 'touro' },
  ninho: { nome: 'Ninho da Seda', desc: 'A teia no chão segura o pé e o ovo choca se você chegar perto. Quebre de longe ou seja rápido.', chefe: 'rainha_seda' },
  cripta: { nome: 'Cripta dos Sem-Nome', desc: 'Osso caído levanta de novo enquanto houver uma candeia roxa acesa. Apague a luz primeiro.', chefe: 'cavaleiro_osso' },
  forte: { nome: 'Forte dos Desertores', desc: 'Se a briga demora, o sino chama reforço. O portão do pátio só sobe pela alavanca.', chefe: 'comandante' },
  templo: { nome: 'Templo Afogado', desc: 'A água pesa nas pernas. Pise nos três selos para ela descer e a porta do fundo abrir.', chefe: 'serpente' },
  cristal: { nome: 'Gruta que Canta', desc: 'O cristal rosa estoura em quem estiver do lado, amigo ou não. Use isso.', chefe: 'coracao_cristal' },
};
/** pontos de coleta: quantos golpes, o que dá e qual profissão treina */
export const NOS = {
  erva: { nome: 'Erva-de-febre', item: 'erva', qt: [1, 3], tempo: .9, anim: 'colher', prof: 'herbalista', volta: 1 }, flor_lua: { nome: 'Flor-da-lua', item: 'flor_lua', qt: [1, 2], tempo: 1, anim: 'colher', prof: 'herbalista', noite: true, volta: 1 }, cogumelo: { nome: 'Cogumelo-rubro', item: 'cogumelo', qt: [1, 3], tempo: .9, anim: 'colher', prof: 'herbalista', volta: 1 },
  madeira: { nome: 'Tronco seco', item: 'madeira', qt: [2, 4], tempo: 1.7, anim: 'minerar', ferr: 'machado', volta: 1 }, cobre: { nome: 'Veio de cobre', item: 'cobre', qt: [2, 3], tempo: 1.9, anim: 'minerar', ferr: 'picareta', prof: 'minerador', volta: 1 }, ferro: { nome: 'Veio de ferro', item: 'ferro', qt: [1, 3], tempo: 2.2, anim: 'minerar', ferr: 'picareta', prof: 'minerador', volta: 2 },
  carvao: { nome: 'Veio de carvão', item: 'carvao', qt: [2, 4], tempo: 1.7, anim: 'minerar', ferr: 'picareta', prof: 'minerador', volta: 2 }, prata: { nome: 'Veio de prata', item: 'prata', qt: [1, 2], tempo: 2.8, anim: 'minerar', ferr: 'picareta', prof: 'minerador', volta: 3 }, gema: { nome: 'Cristal de mana', item: 'gema', qt: [1, 1], tempo: 2.4, anim: 'minerar', ferr: 'picareta', prof: 'minerador', volta: 3 },
  esmeralda: { nome: 'Esmeralda no gelo', item: 'esmeralda', qt: [1, 1], tempo: 2.6, anim: 'minerar', ferr: 'picareta', prof: 'minerador', volta: 3 }, adamantina: { nome: 'Veio de adamantina', item: 'adamantina', qt: [1, 1], tempo: 3, anim: 'minerar', ferr: 'picareta', prof: 'minerador', volta: 3 }, mithril: { nome: 'Veio de mithril', item: 'mithril', qt: [1, 1], tempo: 3.2, anim: 'minerar', ferr: 'picareta', prof: 'minerador', volta: 3 },
  seda: { nome: 'Casulos de seda', item: 'seda', qt: [1, 2], tempo: 1.1, anim: 'colher', prof: 'herbalista', volta: 2 },
  ninho: { nome: 'Ninho', verbo: 'Pegar o ovo', item: 'ovo_comum', qt: [1, 1], tempo: 1.3, anim: 'colher', volta: 5 },
};

/* ---------- poderes das expedições (somem quando você sai) ---------- */
export const PODERES = {
  embalo: { nome: 'Embalo', f: { dano: .07, vatq: .04, vida: .05, crit: .02, cd: .03, regen: .08, roubo: .004, def: .02 } },
};

/* ---------- profissões ---------- */
export const PROFS = {
  aventureiro: { nome: 'Aventureiro', como: 'Cumpra contratos da Guilda', bonus: (n) => `+${n * 6}% de ouro em contratos` }, herbalista: { nome: 'Herbalista', como: 'Colha plantas e prepare poções', bonus: (n) => `${n * 10}% de chance de colher em dobro` },
  minerador: { nome: 'Minerador', como: 'Quebre veios de minério', bonus: (n) => `${n * 10}% de chance de minério em dobro` }, ferreiro: { nome: 'Ferreiro', como: 'Forje armas e proteções', bonus: (n) => `Faixa do martelo ${n * 8}% maior` },
  runas: { nome: 'Criador de runas', como: 'Grave runas nas armas', bonus: (n) => `Runas gastam ${Math.min(50, n * 8)}% menos` }, mercador: { nome: 'Mercador', como: 'Venda na sua banca em Valdória', bonus: (n) => `Vende por +${n * 5}%` },
  domador: { nome: 'Domador', como: 'Choque ovos, cuide dos companheiros e ofereça petisco a quem se rende', bonus: (n) => `Companheiros aprendem ${n * 6}% mais rápido${n >= 2 ? '. Você sente o que há no ovo' : ''}${n >= 5 ? '. Eles comem 4 vezes por dia' : ''}` },
};
export const xpProf = (n) => 30 + n * 45;

/* ---------- lojas ---------- */
export const LOJAS = {
  ...LOJAS_C, ...LOJAS_E, ...LOJAS_A, ...LOJAS_L, ...LOJAS_U,
  bruna: { nome: 'Cantina da academia', vende: ['tonico', 'pao', 'torta'], paga: .4, so: ['pao'] }, zarra: { nome: 'Bolsa da Zarra', vende: ['petisco', 'tonico', 'couro'], paga: .8, so: ['couro', 'presa', 'seda', 'coracao'] }, edmund: { nome: 'Consultório', vende: ['pocao_vida', 'pocao_mana', 'tonico', 'erva'], paga: .6, so: ['erva', 'flor_lua', 'cogumelo'] },
  cosme: { nome: 'Armazém do Percival', vende: ['pao', 'petisco', 'ovo_comum', 'pocao_vida', 'erva', 'madeira', 'carvao', 'flores', 'livro'], paga: .5 }, zulmira: { nome: 'Cabana da Agatha', vende: ['pocao_vida', 'pocao_mana', 'tonico', 'erva'], paga: .6, so: ['erva', 'flor_lua', 'cogumelo'] },
  anselmo: { nome: 'Forja do Ambrose', vende: ['cobre', 'carvao'], armas: [1], armaduras: ['couro', 'lobo', 'ferro'], paga: .55, so: ['cobre', 'ferro', 'carvao', 'couro', 'presa'] }, sskar: { nome: 'Especiarias do Sskar', armaduras: ['escama'], vende: ['ovo_raro', 'cha', 'chocolate', 'pocao_mana', 'tonico', 'cogumelo', 'gema'], paga: .6 },
  helena: { nome: 'Grande Forja', vende: ['ferro', 'carvao', 'prata'], armas: [1, 2], armaduras: ['ferro', 'aco', 'ana', 'real'], paga: .65, so: ['cobre', 'ferro', 'carvao', 'prata', 'couro', 'presa', 'coracao'] }, cosma: { nome: 'Padaria da Martha', vende: ['pao', 'torta', 'flores'], paga: .4, so: ['madeira'] },
  winifred: { nome: 'Estalagem do Relógio', vende: ['pao', 'torta', 'petisco', 'cha', 'chocolate'], paga: .4, so: ['erva', 'cogumelo'] },
  aurelio: { nome: 'Joias do Archibald', vende: ['gema', 'prata', 'lente'], paga: .7, so: ['gema', 'prata', 'coracao', 'po_runa'] }, ratinho: { nome: 'Coisas que caíram da carroça', vende: ['ovo_raro', 'po_runa', 'gema', 'seda', 'tonico', 'lente'], paga: .75, desconto: .8 }, ivone: { nome: 'Oficina de Runas', vende: ['po_runa', 'gema', 'livro'], paga: .65, so: ['gema', 'seda', 'flor_lua', 'po_runa'] },
};
export const ROUPA_LOJA = {
  ...ROUPA_E, ...ROUPA_A, ...ROUPA_L,
  filo: { nome: 'Agulha da Dorothy', precos: { camisa: { colete: 35 }, casaco: { poncho: 55 }, calca: { larga: 30 }, sapato: { bota: 45 }, luva: { luva: 20 }, chapeu: { palha: 25 }, capa: { curta: 60 }, oculos: {} } },
  odete: { nome: 'Ateliê de Madame Genevieve', precos: { camisa: { colete: 40, babados: 80, corpete: 90 }, casaco: { sobretudo: 160, fraque: 190, poncho: 60 }, calca: { larga: 35, saialonga: 85 }, sapato: { bota: 50 }, luva: { luva: 25, longa: 55 }, chapeu: { coco: 75, cartola: 140, oculos: 95, palha: 30 }, capa: { curta: 70, longa: 170 }, oculos: { monoculo: 90, tapaolho: 65 } } },
};
export const CASAS = {
  ...CASAS_E, ...CASAS_A, ...CASAS_L, ...CASAS_U,
  barro1: { nome: 'Casa do Barranco', lugar: 'barrovelho', preco: 150, desc: 'Um cômodo só, telhado torto, vista para a roça.' }, oper1: { nome: 'Sobrado da Rua Funda', lugar: 'valdoria', preco: 320, desc: 'No anel de fora, perto da muralha. Quintal, jardim e silêncio.' },
  merc1: { nome: 'Casa da Praça', lugar: 'valdoria', preco: 650, desc: 'De frente para o mercado. Espaço para uma oficina.' }, nobre1: { nome: 'Mansão das Tílias', lugar: 'valdoria', preco: 1800, desc: 'Vizinha do palácio. Dá para se perder aqui dentro.' },
  cinza1: { nome: 'Número Cinco da Fileira', lugar: 'cinzal', preco: 110, desc: 'Igual às outras quatro. Parede fina, telhado preto e a mina no fim da rua.' }, front1: { nome: 'Casa do Remendo', lugar: 'marco', preco: 90, desc: 'Metade é nova, metade aguentou a guerra. Vizinho difícil incluso no preço.' }, porto1: { nome: 'Casa do Cais', lugar: 'porto', preco: 520, desc: 'De frente para o mar. A gaivota não paga aluguel e não aceita sair.' },
};
/** mobília própria de quem casa com você: chega no dia do casamento e não está à venda */
export const MOVEIS_PAR = { lirien: ['mesa_mapas', 'globo', 'luneta', 'jardim_elfico'], dorin: ['cama_ana', 'barril_cerveja', 'mesa_pedra', 'cristais'], helena: ['forja_casa', 'ferramentas', 'manequim', 'cadeirao'], sskar: ['diva', 'especiarias', 'tapete_deserto', 'samovar'], bruna: ['halteres', 'saco_areia', 'barra_porta', 'cesto_la'], caelum: ['piano', 'estante_partituras', 'violinos', 'tapete_salao'], zarra: ['chapeleira', 'trofeu_zarra', 'tapete_urso', 'alvo'], edmund: ['maca', 'armario_remedios', 'esqueleto', 'poltrona_doutor'], lio: ['tear', 'cesto_novelos', 'biombo', 'lanternas_papel'], ysmere: ['suporte_lancas', 'mesa_ronda', 'lanterna_ponte', 'banco_janela'], signe: ['carrinho_sala', 'prancheta', 'relogio_vapor', 'poltrona_vagao'], torvald: ['cadeira_balanco', 'roca', 'tapete_la', 'cesta_gorros'] };
export const PRECO_MAPA = 40, PRECO_CARROCA = 25, PRECO_CAVALO = 120, PRECO_BUSSOLA = 90, PRECO_SELA = { camelo: 320, antilope: 460 }, PRECO_PELO = 60;

/* ---------- calendário ---------- */
export const DIAS_ANO = 40, DIAS_EST = 10;
export const FESTAS = { 6: { nome: 'Festa das Flores', desc: 'A Coroa abre os jardins e a rua cheira a jasmim.' }, 16: { nome: 'Jubileu da Paz', desc: 'Dezesseis anos sem guerra. A família real desfila pela avenida.' }, 26: { nome: 'Festa da Colheita', desc: 'Pão de graça na praça e concurso de abóbora.' }, 36: { nome: 'Noite das Lanternas', desc: 'Uma lanterna acesa para cada pessoa que não voltou.' } };
export const diaDoAno = (d) => ((d - 1) % DIAS_ANO) + 1;
export const estacaoDoDia = (d) => Math.floor((diaDoAno(d) - 1) / DIAS_EST);
export const festaDoDia = (d) => FESTAS[diaDoAno(d)] || null;
/** a chuva é sorteada pelo dia, então todo mundo vê o mesmo tempo ao recarregar */
export const chuvaDoDia = (d, h) => { if (festaDoDia(d)) return 0; const v = Math.sin(d * 127.1 + 3.3) * 43758.5453, q = v - Math.floor(v), ini = 6 + ((q * 97) % 1) * 12; return q < [.34, .16, .3, .24][estacaoDoDia(d)] && h > ini && h < ini + 6 ? Math.min(1, (h - ini) * 2, (ini + 6 - h) * 2) : 0; };
/** quanto céu as nuvens tomam em cada dia: a maioria é de sol, com nuvens soltas. 0 = limpo, 1 = fechado */
export const climaDoDia = (d) => { if (festaDoDia(d)) return .3; const v = Math.sin(d * 311.7 + 1.9) * 24634.6345, q = v - Math.floor(v); return q < .5 ? .22 + q * .3 : q < .85 ? .5 + (q - .5) * .6 : .8; };
export const NOME_CLIMA = (d, h) => (chuvaDoDia(d, h) > .1 ? 'Chuva' : climaDoDia(d) < .45 ? 'Dia de sol' : climaDoDia(d) < .75 ? 'Sol e nuvens' : 'Nublado');
/** quanto o lugar fica atrás (ou à frente) do seu nível: o mundo cresce junto, mas a vila onde tudo começa continua mais leve */
export const FOLGA = { barrovelho: -6, estrada: -2, campos: -2, norte: 0, velha: 0, brejo: 1 };
/** masmorras da mais fácil para a mais difícil */
export const ESCADA = Object.keys(EXPED).filter((k) => !EXPED[k].minimo).sort((a, b) => NIVEL_REGIAO[a] - NIVEL_REGIAO[b]);
/** a masmorra que combina com quem está no nível n: a mais alta que ainda dá para encarar */
export const masmorraPara = (n) => ESCADA.findLast((k) => NIVEL_REGIAO[k] <= n + 1) || ESCADA[0];
/** o que os baús e os chefes largam acompanha a profundidade ou o nível do lugar, o que for melhor: de 1 a 5 */
export const saque = (tipo, prof) => Math.min(5, Math.max(prof, Math.round(nivelDoLugar(tipo, 1, prof) / 8)));
/** nível dos bichos de uma região (que acompanha quem está no nível n) ou de uma masmorra (prof: 1 a 5, sempre o mesmo) */
export const nivelDoLugar = (id, n, prof = 0) => { const b = NIVEL_REGIAO[id] || 1; return prof ? b + FUNDURA[prof - 1] : n < 5 && id !== 'barrovelho' ? b : Math.max(id === 'barrovelho' ? 1 + Math.floor(Math.min(9, Math.max(0, n - 2)) / 3) : b, n + (FOLGA[id] ?? -1)); };
/** vida, força e experiência por nível. Depois do 8 a vida sobe mais, porque arma, atributo e nível se multiplicam do seu lado */
export const escala = (n) => { const a = Math.max(0, n - 8), g = (n - 1) / (n + 12); /* g: responde aos 3 pontos por nível */ return { vida: (1 + .24 * (n - 1) + .034 * a * a) * (1 + .4 * g), dano: (1 + .13 * (n - 1) + .0014 * a * a) * (1 + .2 * g), xp: 1 + .2 * (n - 1) + .008 * a * a }; };
/** recompensa de missão e contrato acompanha o tamanho da barra de quem recebe */
export const xpRec = (x, n) => Math.round(x * Math.max(1, xpNivel(n) / xpNivel(8)));
/** o tamanho da barra. Desde a 2.8 cresce mais do que a experiência dos bichos: antes, do nível 20 em diante cada nível saía mais fácil que o anterior */
export const xpNivel = (n) => Math.round(51.3 * Math.pow(n, 1.45) * (1.2 + .058 * n) * (1 + 2 * (n / 90) ** 2));
/** quanto rende um inimigo para quem está no nível seu. Muito abaixo de você rende pouco; muito acima conta como 5 níveis a mais, com teto por morte */
export const xpFraco = (dele, seu) => Math.max(.1, 1 - Math.max(0, seu - dele - 10) * .045);
export const xpInimigo = (d, dele, seu) => { const x = d.xp * escala(Math.min(dele, seu + 5)).xp * xpFraco(dele, seu); return dele > seu + 5 ? Math.min(x, xpNivel(seu) * (d.chefe ? .5 : .05)) : x; };
/** o topo: no nível 100, os 3 pontos de cada nível enchem três dos quatro atributos */
export const NIVEL_MAX = 100, PONTOS_NIVEL = 3, AT_MAX = 100;
/** tudo que cai em masmorra e todo ovo que nasce no mundo vem 35% menos */
export const RARO = 1 / 1.35;
/** o que sai da pedra. Nas masmorras só metade dos veios existe, o inimigo larga menos e o baú dá um de cada: um conjunto bom leva umas três idas, não uma */
export const MINERIO = new Set(['cobre', 'ferro', 'carvao', 'prata', 'gema', 'esmeralda', 'adamantina', 'mithril']), POUCO = .5;
export const RANGOS = [[0, 'F'], [3, 'E'], [8, 'D'], [16, 'C'], [28, 'B'], [45, 'A']];

/* ---------- a regra da Jazida: só adamantina ou mithril aguentam o metal de lá ---------- */
const DURO = new Set(['adamantina', 'mithril', 'gorm', 'hrodmar']);
export const armaDura = (a) => !!a && (a.tier === ADAMANTINA || a.tier === MITHRIL);
/** o que falta para dar conta da Jazida: { arma, pecas: [lugares] } */
export const faltaDureza = (S) => ({ arma: !armaDura(S.armas?.find((a) => a.id === S.arma)), pecas: Object.keys(LUGARES).filter((s) => !DURO.has(ARMADURAS[S.veste?.[s]]?.conj)) });
/** quanto do golpe passa sem arma dura, e quanto dói a mais cada parte do corpo descoberta */
export const MOLE = { golpe: .06, corpo: .4, pet: .5 };
