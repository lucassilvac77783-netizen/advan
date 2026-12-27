// Onde cada morador está em cada hora. O mundo segue a hora do relógio, com ou sem você olhando.
import { PREDIOS, DENTRO, SONO } from './lojas.js';
import { NPCS } from './gente_dados.js';
import { chuvaDoDia } from './dados.js';
import { LUGAR_E, ROTINA_E, LAR_E, AJ_E, FALA_AJ_E, RECOLHE_E } from './gente_elfos.js';
import { LUGAR_U, ROTINA_U, LAR_U, AJ_U, FALA_AJ_U, RECOLHE_U } from './gente_uniao.js';
import { LUGAR_L, ROTINA_L, LAR_L, AJ_L, FALA_AJ_L, RECOLHE_L } from './gente_lagartos.js';
import { LUGAR_A, ROTINA_A, LAR_A, AJ_A, FALA_AJ_A, RECOLHE_A } from './gente_anoes.js';
import { LUGAR_C, ROTINA_C, LAR_C, AJ_C, FALA_AJ_C } from './gente_cidades.js';

export const LUGAR = { peregrine: 'valdoria', mortimer: 'valdoria', viajante1: 'estrada', viajante2: 'estrada', bruna: 'valdoria', caelum: 'valdoria', zarra: 'barrovelho', edmund: 'barrovelho', zulmira: 'barrovelho', anselmo: 'barrovelho', cosme: 'barrovelho', nicia: 'barrovelho', otavio: 'barrovelho', filo: 'barrovelho', quirino: 'barrovelho', lirien: 'barrovelho', crianca1: 'barrovelho', velho1: 'barrovelho', sskar: 'valdoria', baltazar: 'valdoria', helena: 'valdoria', odete: 'valdoria', ivone: 'valdoria', plinio: 'valdoria', aurelio: 'valdoria', judite: 'valdoria', teodoro: 'valdoria', cosma: 'valdoria', ratinho: 'valdoria', thrain: 'valdoria', bia: 'valdoria', amelia: 'valdoria', winifred: 'valdoria', ...LUGAR_C, ...LUGAR_E, ...LUGAR_A, ...LUGAR_L, ...LUGAR_U };
/** [a partir desta hora, lugar]. base: o posto de trabalho; canto:x um ponto da rua; predio:x de visita; lar: a própria casa; fora: ninguém sabe */
export const ROTINA = {
  zulmira: [[6, 'base'], [12, 'canto:poco'], [13, 'base'], [16.5, 'canto:horta'], [18, 'base'], [19.3, 'predio:cabana']],
  anselmo: [[7, 'base'], [12, 'predio:guilda1'], [13.2, 'base'], [18.4, 'predio:guilda1'], [21.2, 'predio:ferraria']],
  cosme: [[7, 'base'], [12.4, 'canto:banco1'], [13.4, 'base'], [19.2, 'predio:guilda1'], [21.6, 'lar']],
  nicia: [[7.2, 'base'], [12.6, 'canto:poco'], [13.4, 'base'], [22, 'lar']],
  otavio: [[6, 'base'], [11.8, 'lar'], [13, 'base'], [18, 'predio:guilda1'], [20.6, 'lar']],
  filo: [[8, 'base'], [12.2, 'predio:emporio'], [13, 'base'], [18.2, 'canto:poco'], [19.6, 'lar']],
  quirino: [[6, 'base'], [12, 'canto:ponte'], [13, 'base'], [19, 'predio:guilda1'], [22, 'lar']],
  lirien: [[9, 'base'], [12, 'canto:ponte'], [13.2, 'base'], [18, 'canto:mirante'], [19.8, 'lar']],
  crianca1: [[8, 'base'], [12, 'lar'], [14, 'canto:pasto'], [17, 'canto:poco'], [19, 'lar']],
  velho1: [[7, 'canto:banco2'], [10, 'predio:emporio'], [11.6, 'lar'], [14, 'canto:banco2'], [19, 'predio:guilda1'], [21, 'lar']],
  sskar: [[8, 'base'], [18, 'predio:estalagem'], [20.8, 'lar']],
  plinio: [[9, 'base'], [12.2, 'predio:padaria'], [13.2, 'base'], [17.4, 'predio:guilda2'], [19.6, 'lar']],
  thrain: [[8, 'base'], [19, 'predio:estalagem'], [22, 'lar']],
  bia: [[9, 'base'], [12, 'lar'], [14, 'canto:fonte'], [16, 'predio:padaria'], [17, 'base'], [18.8, 'lar']],
  baltazar: [[8, 'base'], [12.8, 'canto:fonte'], [13.6, 'base'], [22.4, 'lar']],
  helena: [[7.6, 'base'], [12, 'predio:padaria'], [13, 'base'], [18.4, 'predio:estalagem'], [21, 'lar']],
  odete: [[9, 'base'], [13, 'predio:joias'], [14, 'base'], [18.4, 'canto:fonte'], [19.6, 'lar']],
  ivone: [[10, 'base'], [15, 'canto:jardim'], [16, 'base'], [20.4, 'lar']],
  aurelio: [[9, 'base'], [16.6, 'predio:maison'], [17.4, 'base'], [18.6, 'lar']],
  judite: [[8, 'base'], [12, 'canto:fonte'], [13, 'base'], [17.8, 'predio:guilda2'], [20, 'lar']],
  teodoro: [[9, 'base'], [12.4, 'canto:jardim'], [13.4, 'base'], [18, 'lar']],
  cosma: [[5, 'base'], [17, 'canto:fonte'], [18.4, 'lar']],
  winifred: [[6, 'base'], [23, 'fora']],
  peregrine: [[9, 'base'], [18.6, 'lar']],
  mortimer: [[9.5, 'base'], [18.2, 'lar']],
  bruna: [[6, 'base'], [12, 'predio:padaria'], [13, 'base'], [18.6, 'predio:estalagem'], [21.4, 'lar']],
  caelum: [[9, 'base'], [12.4, 'predio:padaria'], [13.4, 'base'], [18.2, 'canto:jardim'], [19.6, 'predio:estalagem'], [22.4, 'lar']],
  zarra: [[4.5, 'fora'], [9, 'base'], [12.6, 'predio:guilda1'], [13.4, 'base'], [18, 'predio:guilda1'], [21.6, 'lar']],
  edmund: [[7.4, 'base'], [12.2, 'canto:poco'], [13, 'base'], [20.4, 'predio:cabana'], [21.4, 'lar']],
  ratinho: [[5.5, 'fora'], [19.5, 'base']],
  ...ROTINA_C, ...ROTINA_E, ...ROTINA_A, ...ROTINA_L, ...ROTINA_U,
};
/** em qual casa da vila a pessoa dorme (índice em reg.lares) */
export const LAR = { peregrine: 5, mortimer: 7, bruna: 0, caelum: 6, zarra: 3, edmund: 5, quirino: 0, velho1: 0, otavio: 1, crianca1: 1, nicia: 2, cosme: 3, lirien: 4, filo: 5, sskar: 0, thrain: 0, plinio: 1, bia: 2, baltazar: 3, helena: 4, judite: 4, odete: 5, ivone: 6, teodoro: 7, aurelio: 7, cosma: 1, ...LAR_C, ...LAR_E, ...LAR_A, ...LAR_L, ...LAR_U };
const RECOLHE = { barrovelho: 'guilda1', valdoria: 'estalagem', cinzal: 'cantina', marco: 'lareira', porto: 'sereia', ...RECOLHE_E, ...RECOLHE_A, ...RECOLHE_L, ...RECOLHE_U }, TRAB = [9, 18];

/** { l: 'rua'|'predio'|'lar'|'casa'|'junto'|'fora', reg, ... }. Null para quem não tem rotina */
export function ondeEsta(S, id) {
  const T = ROTINA[id]; if (!T) return null; if (S.junto === id) return { l: 'junto', k: 'junto' }; if (id === 'corvenal' && S.flags.corvenal) return { l: 'fora', reg: LUGAR[id], k: 'fora' }; const reg = LUGAR[id], h = S.hora, par = S.conjuge === id;
  if (par && (h < TRAB[0] || h >= TRAB[1])) return { l: 'casa', casa: S.larPar || S.lar, k: 'casa' };
  let q = T.at(-1)[1]; for (const [a, b] of T) if (h >= a) q = b; if (q === 'lar') return par ? { l: 'casa', casa: S.larPar || S.lar, k: 'casa' } : { l: 'lar', reg, n: LAR[id], k: 'lar' }; if (q === 'fora') return { l: 'fora', reg, k: q };
  let [t, x] = q.split(':'); if (t === 'canto' && chuvaDoDia(S.dia, h) > .3) { t = 'predio'; x = RECOLHE[reg]; } if (t === 'base') { if (!DENTRO[id]) return { l: 'rua', reg, c: 'base', posto: true, k: q }; t = 'predio'; x = DENTRO[id]; }
  if (t === 'sala') return { l: 'predio', reg, p: DENTRO[id], sala: x, posto: true, k: q };
  if (t === 'predio') { const dono = (DENTRO[id] || SONO[id]) === x; return { l: t, reg, p: x, dono, posto: dono, k: `${t}:${x}` }; } return { l: 'rua', reg, c: x, k: `${t}:${x}` };
}
/** está no posto, então atende. De folga, conversa mas não vende */
export const atende = (S, id) => { const o = ondeEsta(S, id); return !o || !!o.posto; };
/** quem dorme nesta casa e está lá agora */
export const emCasa = (S, reg, n) => Object.keys(LAR).filter((id) => LUGAR[id] === reg && LAR[id] === n && ondeEsta(S, id)?.l === 'lar');
export const volta = (S, id) => { const T = ROTINA[id]; for (let i = 1; i < 49; i++) { const h = (S.hora + i * .5) % 24, o = ondeEsta({ ...S, hora: h, junto: null }, id); if (o?.posto) return Math.ceil(h) % 24; } return T[0][0]; };

/* ---------- quem cobre a loja na folga do dono ---------- */
const AJ = { bruna: ['Otto', 'Ajudante da academia'], zarra: ['Pip', 'Aprendiz de rastreio'], edmund: ['Irmã Maud', 'Enfermeira'], cosme: ['Ned', 'Sobrinho do Percival'], nicia: ['Edith', 'Escrivã da Guilda'], filo: ['Poppy', 'Aprendiz de costura'], lirien: ['Cornelius', 'Copista de mapas'], baltazar: ['Morwen', 'Escrivã da Guilda'], aurelio: ['Clement', 'Aprendiz de joalheiro'], odete: ['Yvette', 'Assistente da Maison'], ivone: ['Barnabas', 'Aprendiz de runas'], judite: ['Tobias', 'O primo forte'], teodoro: ['Percy', 'Copista real'], helena: ['Gideon', 'Aprendiz de forja'], cosma: ['Dolly', 'Ajudante de forno'], winifred: ['Agnes', 'Turno da noite'], anselmo: ['Wilfred', 'Aprendiz de ferreiro'], quirino: ['Nora', 'Filha do Barnaby'], sskar: ['Tzik', 'Ajudante do Sskar'], ...AJ_C, ...AJ_E, ...AJ_A, ...AJ_L, ...AJ_U };
const FALA_AJ = {
  ...FALA_AJ_C, ...FALA_AJ_E, ...FALA_AJ_A, ...FALA_AJ_L, ...FALA_AJ_U,
  bruna: ['A chefe foi comer. Pode levantar peso, mas sem gemer. Regra dela.', 'Eu entrei aqui para entregar uma carta. Faz dois anos.'], zarra: ['A Zarra foi ali atrás de um barulho. Eu fiquei com os chapéus.'], edmund: ['O doutor foi dormir. Quer dizer, tentar.', 'Nada de correr aqui dentro. Nem fora. Nem com tesoura.'],
  cosme: ['Meu tio foi comer. Eu sei o preço de tudo. Quase tudo.', 'Ele disse para eu sorrir mais. Este é o máximo.'], nicia: ['A Beatrice saiu, mas o carimbo ficou. O carimbo é o que importa.'], filo: ['A Dorothy volta logo. Eu só posso mexer nas agulhas sem ponta.'], lirien: ['A Lírien está desenhando em algum lugar alto. Eu copio o que ela traz.', 'Copiei esta estrada quarenta vezes e nunca pisei nela.'], baltazar: ['O chefe foi piscar o olho lá fora. Contrato é comigo.'], aurelio: ['Pode olhar. Eu conto as joias quando você sair. Nada pessoal.'], odete: ['Madame saiu. Podemos falar em voz normal.'], ivone: ['Se a mesa brilhar sozinha, a gente corre. É a única regra que ela me ensinou até agora.'], judite: ['Oi! Eu sou o primo. Carrego o armário e o silêncio.'], teodoro: ['O senhor Theodore foi tomar ar. Ele mede o ar também.'], helena: ['A Mestra foi comer. Ela mastiga como martela.', 'Posso vender o simples. O bom é só com ela.'], cosma: ['A dona Martha começou às cinco, então à noite sou eu. O pão é o mesmo. Eu acho.'], winifred: ['Fale baixo. Tem um general roncando no segundo andar.'], anselmo: ['O Mestre saiu. Eu posso bater, mas só em coisa barata.'], quirino: ['Meu pai foi jantar. A mula obedece mais a mim, mas não conte.'], sskar: ['Tio Sskar foi se esquentar perto do fogo. Quer canela? Canela eu sei vender.'],
};
for (const [id, [nome, papel]] of Object.entries(AJ)) { const D = NPCS[id]; NPCS['aj_' + id] = { nome, papel, ajudante: id, pose: 'parado', falas: FALA_AJ[id], ...Object.fromEntries(['loja', 'roupas', 'contratos', 'mapas', 'moveis', 'carroca'].filter((k) => D[k]).map((k) => [k, D[k]])) }; }
export const temAjudante = (id) => !!AJ[id];
