// Contratos diários da Guilda.
import { INIMIGOS, ITENS, EXPED, ESCADA, NIVEL_REGIAO } from './dados.js';
import { nivelProf, treinar, tem, tirar } from './estado.js';
import { ordens, pegouOrdem } from './cupula.js';
import { sorte } from './util.js';
const ONDE = { chacal: 'na Savana dos Rebanhos',  javali: 'no campo de Barrovelho', lobo: 'no campo de Barrovelho', goblin: 'na estrada', bandido: 'na estrada', ladrao: 'na estrada, perto da capital, de noite', morcego: 'na Mina Velha', aranha: 'na Mina Velha ou no Ninho da Seda', esqueleto: 'na Cripta dos Sem-Nome, ao norte da estrada', afogado: 'no Templo Afogado, na várzea', raiz: 'na Mata das Ervas', golem: 'na Mina Velha', espinheiro: 'no Bosque das Lanternas', vagalume: 'no Bosque das Lanternas' };
const PAGA = Object.fromEntries(ESCADA.map((k) => [k, 60 + NIVEL_REGIAO[k] * 5]));
/** o que se lê no quadro, montado a partir do que o contrato pede */
export const texto = (c) => c.t === 'matar' ? `Derrote ${c.n} ${plural(INIMIGOS[c.alvo].nome, c.n)}` : c.t === 'entregar' ? `Entregue ${c.n} de ${ITENS[c.alvo].nome.toLowerCase()}` : `Volte com vida d${/^Raí/.test(EXPED[c.alvo].nome) ? 'as' : /^(Lab|Nin|For|Tem|San)/.test(EXPED[c.alvo].nome) ? 'o' : 'a'} ${EXPED[c.alvo].nome} depois de vencer o chefe`;
const lugar = (c) => c.t === 'matar' ? ONDE[c.alvo] || '' : c.t === 'entregar' ? 'a qualquer balcão da Guilda' : '';
/** contrato que chegou de um aliado: só passa o que existe no jogo, e o texto é escrito aqui */
export function deFora(m) { const n = (v, a, b) => (Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : a), de = { matar: INIMIGOS, entregar: ITENS, explorar: EXPED }; if (!m || typeof m !== 'object' || typeof m.al !== 'string' || !/^[a-z0-9]{4,12}$/.test(m.al) || !Object.hasOwn(de, m.t) || typeof m.alvo !== 'string' || !Object.hasOwn(de[m.t], m.alvo)) return null; const c = { al: m.al, t: m.t, alvo: m.alvo, n: n(m.n, 1, 20), ouro: n(m.ouro, 0, 8000), xp: n(m.xp, 0, 1500) }; c.feito = n(m.feito, 0, c.n); return { ...c, txt: texto(c), onde: lugar(c) }; }
/** serviços que saíram da Cúpula: pagam bem mais e valem em qualquer Guilda enquanto a decisão durar */
export const daCupula = (S) => ordens(S).map((q) => { const n = S.nivel, k = 1 + n * .11, base = q.t === 'matar' ? INIMIGOS[q.alvo].xp * q.n : ITENS[q.alvo].preco * q.n * 2.4; return { ...q, cupula: true, ouro: Math.round((30 + base) * k * .95), xp: Math.round(40 + n * 6 + base * .5), txt: texto(q), onde: lugar(q), feito: 0 }; });
/** só os seus ocupam vaga; os de aliados vêm por fora */
export const cheio = (S) => S.contratos.ativos.filter((q) => !q.de).length >= 3;
/** quanto já foi: [tem, precisa] */
export const andamento = (S, c) => [c.t === 'entregar' && c.feito < c.n ? Math.min(c.n, S.mochila[c.alvo] || 0) : c.feito, c.n];
const acabou = (S, c) => { if (c.al) (S.contratos.vistos ||= []).push(c.al), S.contratos.vistos.splice(0, S.contratos.vistos.length - 60); };
export function contratosDoDia(S) {
  const c = S.contratos; if (c.dia === S.dia) return c.lista; c.dia = S.dia; const r = sorte(S.dia * 7919 + 13), n = S.nivel, ca = n < 4 ? ['javali', 'lobo', 'goblin'] : n < 8 ? ['lobo', 'goblin', 'bandido', 'morcego', 'raiz', 'aranha'] : ['goblin', 'bandido', 'ladrao', 'aranha', 'golem', 'esqueleto', 'afogado', 'espinheiro', 'vagalume'], it = n < 4 ? ['erva', 'cobre', 'madeira', 'couro'] : ['cobre', 'ferro', 'carvao', 'couro', 'seda', 'flor_lua', 'cogumelo'], cabe = ESCADA.filter((k) => NIVEL_REGIAO[k] <= n + 1), ex = cabe.length ? cabe.slice(-4) : [ESCADA[0]]; const a = r.de(ca), i = r.de(it), q = a === 'golem' ? r.int(2, 3) : r.int(4, 7), m = r.int(5, 9), e = r.de(ex), k = 1 + n * .11;
  c.lista = [{ id: `${S.dia}a`, t: 'matar', alvo: a, n: q, ouro: Math.round((8 + INIMIGOS[a].xp * q * .55) * k), xp: Math.round(INIMIGOS[a].xp * q * .6 + 15) }, { id: `${S.dia}b`, t: 'entregar', alvo: i, n: m, ouro: Math.round((10 + ITENS[i].preco * m * 1.35) * (1 + n * .03)), xp: 18 + m * 3 + n * 3 }, { id: `${S.dia}c`, t: 'explorar', alvo: e, n: 1, ouro: Math.round(PAGA[e] * k), xp: Math.round(PAGA[e] * 1.05) }].map((q2) => ({ ...q2, txt: texto(q2), onde: lugar(q2), feito: 0 })); return c.lista;
}
export const plural = (n, q) => { if (q < 2) return n.toLowerCase(); const [a, ...r] = n.toLowerCase().split(' '); return [(a.endsWith('m') ? a.slice(0, -1) + 'ns' : a.endsWith('ão') ? a.slice(0, -2) + 'ões' : a.endsWith('l') ? a.slice(0, -1) + 'is' : a + 's'), ...r].join(' ').replace('raizs viva', 'raízes vivas').replace('raizes viva', 'raízes vivas'); };
export const aceitar = (S, c) => { if (cheio(S) || S.contratos.ativos.some((q) => q.id === c.id)) return false; S.contratos.ativos.push({ ...c }); c.pego = true; if (c.cupula) pegouOrdem(S, c.d); return true; };
/** pode: o feito vale para este contrato? (aliança: cada inimigo conta uma vez) */
export function andouContrato(S, tipo, alvo, pode = () => true) { let v = null; for (const c of S.contratos.ativos) if ((tipo === 'matar' && c.t === 'matar' && c.alvo === alvo) || (tipo === 'explorar' && c.t === 'explorar' && c.alvo === alvo)) { if (c.feito < c.n && pode(c) && ++c.feito >= c.n) v = c; } return v; }
export const pronto = (S, c) => c.feito >= c.n || (c.t === 'entregar' && tem(S, c.alvo, c.n));
export function receber(S, c) { if (!pronto(S, c)) return null; if (c.t === 'entregar' && c.feito < c.n) tirar(S, c.alvo, c.n); acabou(S, c); S.contratos.ativos = S.contratos.ativos.filter((q) => q.id !== c.id); const o = Math.round(c.ouro * (1 + nivelProf(S, 'aventureiro').n * .06)); S.ouro += o; S.guilda++; const subiu = treinar(S, 'aventureiro', 18); return { ouro: o, xp: c.xp, subiu }; }
export const largar = (S, c) => { acabou(S, c); S.contratos.ativos = S.contratos.ativos.filter((q) => q.id !== c.id); };
