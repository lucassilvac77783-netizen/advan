// Contratos diários da Guilda.
import { INIMIGOS, ITENS, EXPED, ESCADA, NIVEL_REGIAO } from './dados.js';
import { nivelProf, treinar, tem, tirar } from './estado.js';
import { ordens, pegouOrdem } from './cupula.js';
import { sorte } from './util.js';
import { RONDA, NASCE, BOCAS, TERRAS, regiaoPerto } from './lugares.js';
const ONDE = { chacal: 'na Savana dos Rebanhos',  javali: 'no campo de Barrovelho', lobo: 'no campo de Barrovelho', goblin: 'na estrada', bandido: 'na estrada', ladrao: 'na estrada, perto da capital, de noite', morcego: 'na Mina Velha', aranha: 'na Mina Velha ou no Ninho da Seda', esqueleto: 'na Cripta dos Sem-Nome, ao norte da estrada', afogado: 'no Templo Afogado, na várzea', raiz: 'na Mata das Ervas', golem: 'na Mina Velha', espinheiro: 'no Bosque das Lanternas', vagalume: 'no Bosque das Lanternas' };
const L_ = (s) => s.split(' ');
/** as terras de cada posto da Guilda: é dali que saem os bichos, as masmorras e boa parte do material dos contratos */
export const TERRENO = { valdoria: 'estrada porto norte', porto: 'porto brejo estrada', barrovelho: 'barrovelho estrada campos cinzal', cinzal: 'cinzal barrovelho trovao', marco: 'marco campos cinzal', altaneira: 'norte estrada porto', moinho: 'barrovelho norte campos', uniao: 'ermo savana uniao', naelis: 'bosque campos', cinzaflor: 'bosque velha', ilvaran: 'bosque', sirelen: 'bosque velha', lethien: 'bosque ermo', ruvanel: 'bosque', ismirel: 'velha bosque', thalorien: 'velha bosque', toldur: 'trovao ermo cinzal', brasmund: 'trovao pico', nevrak: 'pico trovao', dhurgan: 'pico ermo', karn: 'pico trovao', muzzga: 'savana ermo', tizzal: 'savana dunas', ishkar: 'dunas savana', zharuma: 'savana dunas', ssathra: 'savana dunas', izzara: 'dunas savana', nasskara: 'dunas' };
for (const k in TERRENO) TERRENO[k] = L_(TERRENO[k]);
/** quem mora em cada masmorra */
export const MORA = { mata: 'lobo javali', caverna: 'goblin goblin_xama', mina: 'morcego golem', labirinto: 'raiz lobo', ninho: 'aranha', cripta: 'esqueleto osso_mago', forte: 'bandido bandido_besta', templo: 'afogado afogado_xama', cristal: 'golem_cristal morcego', raizes: 'espinheiro vagalume', luar: 'sombra sombra_arco', forja: 'cinzento forjado', poco: 'casca_fria traga_brasa', nascente: 'girino_cego lodo', tumba: 'escorpiao osso_areia', geleira: 'lobo_neve golem_gelo', tempestade: 'corvo_raio condutor', relogio: 'aranha_corda guarda_latao', breu: 'mariposa_breu breu_rasteiro', trono: 'cria_magma wyvernete', adamante: 'golem_rubro aranha_ima' };
for (const k in MORA) MORA[k] = L_(MORA[k]);
/** gente e bicho das terras humanas: guilda de outro reino não manda caçar */
const HUMANAS = L_('barrovelho estrada valdoria cinzal marco porto norte brejo velha campos altaneira moinho'), SO_HUMANO = L_('goblin goblin_arco goblin_xama bandido bandido_besta ladrao'), BOCA = (k) => BOCAS[k]?.[0] || (k === 'mina' ? 'cinzal' : 'estrada');
const EM = { barrovelho: 'no campo de Barrovelho', estrada: 'na Estrada Real', cinzal: 'nos arredores de Cinzal', marco: 'nos arredores de Marco Partido', porto: 'nos arredores de Porto Bruma', norte: 'na Charneca do Uivo', brejo: 'na Várzea das Garças', velha: 'na Mata Velha', campos: 'nos Campos do Meio', bosque: 'no Bosque das Lanternas', trovao: 'no Passo do Trovão', pico: 'no Pico de Karn Dhur', ermo: 'no Ermo das Cinzas', savana: 'na Savana dos Rebanhos', dunas: 'no Mar de Dunas' };
const artigo = (k) => /^Raí/.test(EXPED[k].nome) ? 'as' : /^(Lab|Nin|Forte|Tem|San|Poç|Túm|Sal|Fun|Tro|Cor)/.test(EXPED[k].nome) ? 'o' : 'a', onde = (r) => EM[r] || `n${artigo(r)} ${EXPED[r].nome}`;
const PAGA = Object.fromEntries(ESCADA.map((k) => [k, 60 + NIVEL_REGIAO[k] * 5]));
/** o que se lê no quadro, montado a partir do que o contrato pede */
export const texto = (c) => c.t === 'matar' ? `Derrote ${c.n} ${plural(INIMIGOS[c.alvo].nome, c.n)}` : c.t === 'entregar' ? `Entregue ${c.n} de ${ITENS[c.alvo].nome.toLowerCase()}` : `Volte com vida d${artigo(c.alvo)} ${EXPED[c.alvo].nome} depois de vencer o chefe`;
const lugar = (c) => c.t === 'matar' ? (c.reg ? onde(c.reg) + (EM[c.reg] ? ', ou onde mais aparecer' : '') : ONDE[c.alvo] || '') : c.t === 'entregar' ? 'a qualquer balcão da Guilda' : EM[BOCA(c.alvo)] || '';
/** contrato que chegou de um aliado: só passa o que existe no jogo, e o texto é escrito aqui */
export function deFora(m) { const n = (v, a, b) => (Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : a), de = { matar: INIMIGOS, entregar: ITENS, explorar: EXPED }; if (!m || typeof m !== 'object' || typeof m.al !== 'string' || !/^[a-z0-9]{4,12}$/.test(m.al) || !Object.hasOwn(de, m.t) || typeof m.alvo !== 'string' || !Object.hasOwn(de[m.t], m.alvo)) return null; const c = { al: m.al, t: m.t, alvo: m.alvo, n: n(m.n, 1, 20), ouro: n(m.ouro, 0, 8000), xp: n(m.xp, 0, 1500) }; c.feito = n(m.feito, 0, c.n); if (c.t === 'matar' && typeof m.reg === 'string' && (Object.hasOwn(EM, m.reg) || Object.hasOwn(EXPED, m.reg))) c.reg = m.reg; return { ...c, txt: texto(c), onde: lugar(c) }; }
/** serviços que saíram da Cúpula: pagam bem mais e valem em qualquer Guilda enquanto a decisão durar */
export const daCupula = (S) => ordens(S).map((q) => { const n = S.nivel, k = 1 + n * .11, base = q.t === 'matar' ? INIMIGOS[q.alvo].xp * q.n : ITENS[q.alvo].preco * q.n * 2.4; return { ...q, cupula: true, ouro: Math.round((30 + base) * k * .95), xp: Math.round(40 + n * 6 + base * .5), txt: texto(q), onde: lugar(q), feito: 0 }; });
/** só os seus ocupam vaga; os de aliados vêm por fora */
export const cheio = (S) => S.contratos.ativos.filter((q) => !q.de).length >= 3;
/** quanto já foi: [tem, precisa] */
export const andamento = (S, c) => [c.t === 'entregar' && c.feito < c.n ? Math.min(c.n, S.mochila[c.alvo] || 0) : c.feito, c.n];
const acabou = (S, c) => { if (c.al) (S.contratos.vistos ||= []).push(c.al), S.contratos.vistos.splice(0, S.contratos.vistos.length - 60); };
/** o que a Guilda dessa cidade pode pedir a alguém deste nível */
export function doPosto(cid, n) {
  const terras = TERRENO[cid] || TERRENO.valdoria, humano = HUMANAS.includes(cid) || cid === 'uniao', serve = (t) => humano || !SO_HUMANO.includes(t), forca = 12 + n * 1.6;
  const masm = ESCADA.filter((k) => terras.includes(BOCA(k)) && NIVEL_REGIAO[k] <= n + 1), campo = terras.flatMap((r) => Object.keys(RONDA).filter((t) => RONDA[t].includes(r) && serve(t)).map((alvo) => ({ alvo, reg: r }))), cabe = campo.filter((q) => INIMIGOS[q.alvo].xp <= forca);
  // quem já é forte pega mais serviço de masmorra do que de estrada
  const caca = [...(new Set(cabe.map((q) => q.alvo)).size > 1 ? cabe : campo.sort((a, b) => INIMIGOS[a.alvo].xp - INIMIGOS[b.alvo].xp)), ...masm.slice(-3).flatMap((k) => (MORA[k] || []).filter(serve).map((alvo) => ({ alvo, reg: k })))];
  const perto = [cid, ...terras], item = L_(n < 4 ? 'erva cobre madeira cogumelo' : 'cobre ferro carvao cogumelo flor_lua seda prata gema erva').filter((i) => (i !== 'prata' && i !== 'gema') || n >= 12).filter((i) => perto.some((r) => NASCE[i].includes(r))); if (terras.some((r) => RONDA.lobo.includes(r))) item.push('couro');
  return { caca, item, masm: masm.slice(-4) };
}
const semente = (t) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
/** o quadro de cada cidade é só dela, e muda todo dia */
export function contratosDoDia(S, cid = 'valdoria') {
  if (!TERRENO[cid]) cid = 'valdoria'; const c = S.contratos; if (c.dia !== S.dia || !c.quadros) { c.dia = S.dia; c.quadros = {}; c.lista = []; } if (c.quadros[cid]) return c.quadros[cid];
  const r = sorte(S.dia * 7919 + 13 + semente(cid)), n = S.nivel, k = 1 + n * .11, P = doPosto(cid, n), id = (l) => `${S.dia}${l}${cid === 'valdoria' ? '' : cid}`, caca = [...P.caca];
  const matar = (l) => { const { alvo, reg } = caca.splice(r.int(0, caca.length - 1), 1)[0], x = INIMIGOS[alvo].xp; for (let i = caca.length; i--;) if (caca[i].alvo === alvo) caca.splice(i, 1); const q = x >= 34 ? r.int(2, 4) : r.int(4, 7); return { id: id(l), t: 'matar', alvo, reg, n: q, ouro: Math.round((8 + x * q * .55) * k), xp: Math.round(x * q * .6 + 15) }; };
  const i = r.de(P.item), caro = ITENS[i].preco > 20, m = caro ? r.int(2, 4) : r.int(5, 9), l = [matar('a'), { id: id('b'), t: 'entregar', alvo: i, n: m, ouro: Math.round((10 + ITENS[i].preco * m * 1.35) * (1 + n * .03)), xp: 18 + m * (caro ? 6 : 3) + n * 3 }];
  // sem masmorra por perto que caiba no nível, entra outra caçada da região
  if (P.masm.length) { const e = r.de(P.masm); l.push({ id: id('c'), t: 'explorar', alvo: e, n: 1, ouro: Math.round(PAGA[e] * k), xp: Math.round(PAGA[e] * 1.05) }); } else if (caca.length) l.push(matar('c'));
  return (c.quadros[cid] = l.map((q) => ({ ...q, txt: texto(q), onde: lugar(q), feito: 0 })));
}
/** a cidade com quadro da Guilda mais perto daqui */
export const postoPerto = (de) => regiaoPerto(TERRAS[de] ? de : 'valdoria', Object.keys(TERRENO));
const UM = (a) => a === 'raiz' ? 'raízes' : a.endsWith('m') ? a.slice(0, -1) + 'ns' : a.endsWith('ão') ? a.slice(0, -2) + 'ões' : a.endsWith('l') ? a.slice(0, -1) + 'is' : /[rz]$/.test(a) ? a + 'es' : a + 's';
/** "golem condutor" vira "golens condutores"; "golem de pedra" vira "golens de pedra" */
export const plural = (n, q) => { if (q < 2) return n.toLowerCase(); const [a, b, ...r] = n.toLowerCase().split(' '); return [UM(a), ...(b ? [r.length || b.startsWith('sem-') ? b : UM(b)] : []), ...r].join(' '); };
export const aceitar = (S, c) => { if (cheio(S) || S.contratos.ativos.some((q) => q.id === c.id)) return false; S.contratos.ativos.push({ ...c }); c.pego = true; if (c.cupula) pegouOrdem(S, c.d); return true; };
/** pode: o feito vale para este contrato? (aliança: cada inimigo conta uma vez) */
export function andouContrato(S, tipo, alvo, pode = () => true) { let v = null; for (const c of S.contratos.ativos) if ((tipo === 'matar' && c.t === 'matar' && c.alvo === alvo) || (tipo === 'explorar' && c.t === 'explorar' && c.alvo === alvo)) { if (c.feito < c.n && pode(c) && ++c.feito >= c.n) v = c; } return v; }
export const pronto = (S, c) => c.feito >= c.n || (c.t === 'entregar' && tem(S, c.alvo, c.n));
export function receber(S, c) { if (!pronto(S, c)) return null; if (c.t === 'entregar' && c.feito < c.n) tirar(S, c.alvo, c.n); acabou(S, c); S.contratos.ativos = S.contratos.ativos.filter((q) => q.id !== c.id); const o = Math.round(c.ouro * (1 + nivelProf(S, 'aventureiro').n * .06)); S.ouro += o; S.guilda++; const subiu = treinar(S, 'aventureiro', 18); return { ouro: o, xp: c.xp, subiu }; }
export const largar = (S, c) => { acabou(S, c); S.contratos.ativos = S.contratos.ativos.filter((q) => q.id !== c.id); };
