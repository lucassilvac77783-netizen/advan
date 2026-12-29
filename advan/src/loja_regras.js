// A loja do jogador, só as contas: onde fica, quanto vale cada peça, quem ajuda e o que vendeu enquanto o tempo passava.
import { ITENS, festaDoDia, ARMADURAS } from './dados.js';
import { precoArma, precoPeca, nomeArma, nivelProf, treinar, tirar, dar } from './estado.js';

/** as lojas à venda. ritmo: quanta gente passa na porta; rico: acima deste valor o freguês da cidade pensa duas vezes */
export const PONTOS = {
  minha1: { lugar: 'barrovelho', onde: 'Barrovelho', nome: 'Loja da estrada', preco: 380, vagas: 6, ritmo: 1, rico: 170, desc: 'De frente para a estrada. O telhado range, mas não pinga.' },
  minha2: { lugar: 'valdoria', onde: 'Valdória', nome: 'Loja da praça', preco: 2200, vagas: 10, ritmo: 1.7, rico: 2000, desc: 'Ponto nobre, de frente para o mercado. Aqui o freguês paga por peça boa.' },
};
export const ABRE = 8, FECHA = 20;
export const PRECOS = [{ nome: 'Barato', k: .75, t: .6 }, { nome: 'Justo', k: 1, t: 1 }, { nome: 'Caro', k: 1.35, t: 2.1 }, { nome: 'Absurdo', k: 2.4, t: 7 }];
/** quem você pode contratar. dia: salário; t: rapidez; k: preço que consegue */
export const AJUDANTES = {
  bal_tilda: { nome: 'Tilda', dia: 10, t: 1.35, k: 1, txt: 'Conversa com todo mundo. Vende mais rápido.' },
  bal_rupert: { nome: 'Rupert', dia: 14, t: 1, k: 1.15, txt: 'Foi contador. Arranca 15% a mais de cada freguês.' },
  bal_wick: { nome: 'Wick', dia: 12, t: 1, k: 1, noite: true, txt: 'Não dorme direito. Fica com a loja aberta até meia-noite.' },
};
/** em qual loja o jogador está de pé agora: lá quem compra é freguês de verdade, na frente dele */
export const presente = { id: null };

export const minhaLoja = (S, id) => S.loja?.[id] || null;
export const temLoja = (S) => Object.keys(PONTOS).some((id) => S.loja?.[id]);
export const aberta = (S, L, h = S.hora) => h >= ABRE && h < (AJUDANTES[L?.ajud]?.noite ? 24 : FECHA);
export function abrirLoja(S, id) { const P = PONTOS[id]; if (S.loja[id] || S.ouro < P.preco) return false; S.ouro -= P.preco; S.loja[id] = { nome: `Loja de ${S.nome || 'viagem'}`.slice(0, 20), vit: Array(P.vagas).fill(null), caixa: 0, vendidos: 0, ganho: 0, ajud: null, pago: S.dia, livro: [], novas: [0, 0] }; return true; }

/** o que a peça vale na vitrine, sem mexer no preço. Aqui se paga mais do que os lojistas pagam por atacado */
export const valor = (v) => Math.max(1, Math.round(v.k === 'arma' ? precoArma(v.a) * 1.7 : v.k === 'peca' ? precoPeca(v.id, v.q) * 1.7 : ITENS[v.id].preco * 1.1));
export const nomePeca = (v) => (v.k === 'arma' ? nomeArma(v.a) : v.k === 'peca' ? ARMADURAS[v.id].nome : ITENS[v.id].nome);
export const cobra = (S, L, v) => Math.max(1, Math.round(valor(v) * PRECOS[v.p].k * (AJUDANTES[L.ajud]?.k || 1) * (1 + nivelProf(S, 'mercador').n * .03)));
/** horas de loja aberta até alguém levar */
export function demora(S, id, L, v) { const P = PONTOS[id], q = valor(v); return (.8 + q * .03) * PRECOS[v.p].t * (q > P.rico ? 2.2 : 1) * (v.id === 'coroinha' && S.flags.coroa && S.dia - S.flags.coroa >= 3 ? .3 : 1) / (P.ritmo * (AJUDANTES[L.ajud]?.t || 1) * (1 + nivelProf(S, 'mercador').n * .06) * (presente.id === id ? 1.4 : 1) * (festaDoDia(S.dia) ? 2 : 1)); }

const QUEM = { barrovelho: ['Um carroceiro', 'Uma lavradora', 'Um viajante molhado', 'O vizinho da frente', 'Uma moça com pressa', 'Um caçador'], valdoria: ['Uma dama de luvas', 'Um cavalheiro de monóculo', 'Um aventureiro da Guilda', 'Um estudante sem troco', 'A cozinheira de um conde', 'Um anão de passagem'] };
/** fecha a venda de uma unidade da vaga i. Devolve quanto rendeu */
export function vende(S, id, i, sorte = Math.random) {
  const L = S.loja[id], v = L.vit[i]; if (!v) return 0; const g = cobra(S, L, v), l = QUEM[PONTOS[id].lugar]; v.t = 0; if (v.k !== 'item' || --v.n <= 0) L.vit[i] = null; L.caixa += g; L.vendidos++; L.ganho += g; L.novas[0]++; L.novas[1] += g; L.livro.unshift({ d: S.dia, q: l[Math.floor(sorte() * l.length)], n: nomePeca(v), g }); L.livro.length = Math.min(L.livro.length, 8); treinar(S, 'mercador', Math.min(30, 3 + g * .06)); return g;
}
export const pronta = (S, id, L, v) => v && v.t >= demora(S, id, L, v);

/** passa o tempo nas lojas. Sem ajudante, só vende com você na cidade. fim: a hora em que o trecho acabou */
export function venderLojas(S, h, fim = S.hora, sorte = Math.random) {
  for (const id of Object.keys(PONTOS)) {
    const L = S.loja?.[id]; if (!L) continue; const A = AJUDANTES[L.ajud];
    if (A && S.dia > L.pago) { const deve = A.dia * (S.dia - L.pago), c = Math.min(deve, L.caixa); L.caixa -= c; S.ouro = Math.max(0, S.ouro - (deve - c)); } if (S.dia > L.pago) L.pago = S.dia;
    if ((!A && S.regiao !== PONTOS[id].lugar) || !L.vit.some(Boolean)) continue; let a = ((fim - h) % 24 + 24) % 24;
    for (let r = h; r > 1e-9;) { const p = Math.min(r, .5); r -= p; if (aberta(S, L, a)) L.vit.forEach((v, i) => { if (!v) return; v.t = (v.t || 0) + p * (.75 + sorte() * .5); if (presente.id !== id && v.t >= demora(S, id, L, v)) vende(S, id, i, sorte); }); a = (a + p) % 24; }
  }
}
/** tira da mochila, das armas ou do armário e põe na vitrine */
export function poe(S, id, i, v) {
  const L = S.loja[id]; if (L.vit[i]) return false;
  if (v.k === 'item') { const n = Math.min(v.n, S.mochila[v.id] || 0); if (n < 1) return false; tirar(S, v.id, n); L.vit[i] = { k: 'item', id: v.id, n, p: 1, t: 0 }; }
  else if (v.k === 'arma') { const a = S.armas.find((q) => q.id === v.a.id); if (!a || a.id === S.arma) return false; S.armas = S.armas.filter((q) => q !== a); L.vit[i] = { k: 'arma', a, p: 1, t: 0 }; }
  else { if (S.armaduras[v.id] == null || Object.values(S.veste).includes(v.id)) return false; L.vit[i] = { k: 'peca', id: v.id, q: S.armaduras[v.id], p: 1, t: 0 }; delete S.armaduras[v.id]; } return true;
}
/** devolve ao dono. A peça repetida fica com a melhor das duas: a outra continua na vitrine */
export function tira(S, id, i) {
  const L = S.loja[id], v = L.vit[i]; if (!v) return false; if (v.k === 'item') dar(S, v.id, v.n); else if (v.k === 'arma') S.armas.push(v.a); else { const tem = S.armaduras[v.id]; S.armaduras[v.id] = v.q; if (tem != null) { v.q = tem; v.t = 0; return 'troca'; } } L.vit[i] = null; return true;
}
/** tudo que dá para pôr à venda agora */
export function oferta(S) {
  const usa = new Set(Object.values(S.veste)); return [...S.armas.filter((a) => a.id !== S.arma).map((a) => ({ k: 'arma', a })), ...Object.entries(S.armaduras).filter(([k]) => !usa.has(k) && ARMADURAS[k] && !ARMADURAS[k].so).map(([id, q]) => ({ k: 'peca', id, q })), ...Object.entries(S.mochila).filter(([k, n]) => n > 0 && ITENS[k] && !['missao', 'especial'].includes(ITENS[k].tipo)).map(([id, n]) => ({ k: 'item', id, n }))];
}
