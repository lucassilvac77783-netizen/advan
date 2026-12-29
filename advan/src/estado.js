// O estado salvo do jogo e as contas sobre ele. Nada aqui depende de tela, então dá para testar sozinho.
import { venderLojas } from './loja_regras.js';
import { ITENS, ARMAS, TIERS, QUALI, xpNivel, NIVEL_MAX, PONTOS_NIVEL, AT_MAX, RARO, xpProf, eMaterial, PODERES, RANGOS, estacaoDoDia, festaDoDia, CASAS, NOS, ARMADURAS, CONJUNTOS, LENDAS, LENDARIAS, MULT_LENDA, LUGARES, Q_DEF, defPeso, MOVEIS_PAR, dominaArma, dominaPeca } from './dados.js';
import { passivas, arrumaHab } from './arvore.js';
import { clamp } from './util.js';
import { arrumarPets, bonusPet } from './pets.js';
import { DONS } from './dons.js';
export const VERSAO_SAVE = 1, CHAVE = 'advan.save';
let uid = 1;
export const novaArma = (tipo, tier = 0, q = 0, runa = null, lenda = null) => ({ id: Date.now().toString(36) + (uid++).toString(36), tipo, tier, q, runa, ...(lenda ? { lenda } : {}) });
/** a ficha da arma de chefe, ou null se é arma comum */
export const lendaDe = (a) => (a?.lenda && Object.hasOwn(LENDARIAS, a.lenda) ? LENDARIAS[a.lenda] : null);
export const multArma = (a) => TIERS[a.tier].mult * QUALI[a.q].mult * (lendaDe(a) ? MULT_LENDA : 1);
/** o que a arma rende na mão desta pessoa: adamantina e mithril só entregam tudo no nível deles */
export const multUsada = (S, a) => multArma(a) * dominaArma(a.tier, S.nivel);
export const nomeArma = (a) => (a ? lendaDe(a) ? `${lendaDe(a).nome} ${TIERS[a.tier].nome}` : `${ARMAS[a.tipo].nome} ${TIERS[a.tier].nome}` : 'Mãos vazias');
export function novoEstado(nome, ap) {
  return { v: VERSAO_SAVE, nome: nome || 'Viajante', ap, nivel: 1, xp: 0, pontos: PONTOS_NIVEL, at: { forca: 0, mana: 0, vigor: 0, agil: 0 }, vida: 100, mana: 50, estilo: null, elem: null, ouro: 25, mochila: { pao: 2 }, bau: {}, juntado: {}, armas: [], arma: null, colete: 0, armaduras: {}, veste: { elmo: null, peitoral: null, bracos: null, grevas: null }, esconde: {}, visual: {}, visualArma: {}, picareta: 0, roupas: {}, guardadas: [],
    regiao: 'barrovelho', pos: null, dia: 1, hora: 8, mapas: {}, visitou: {}, pets: [], pet: null, choca: null, missoes: {}, feitas: {}, flags: {}, conversa: {}, amizade: {}, presente: {}, conjuge: null, casas: {}, lar: null, prof: {}, guilda: 0, contratos: { dia: 0, lista: [], ativos: [] }, banca: { itens: [], caixa: 0, vendidos: 0 }, loja: {}, hab: null, fama: {}, honra: {}, cartas: [], oficio: null, titulo: null, finais: {}, musc: 0, muscFixo: false, muscPerde: false, colhido: {}, marca: null, prof_exp: { nascente: 1, tumba: 1, geleira: 1, tempestade: 1, relogio: 1, breu: 1, trono: 1, adamante: 1, jazida: 1, mata: 1, mina: 1, caverna: 1, labirinto: 1, ninho: 1, cripta: 1, forte: 1, templo: 1, cristal: 1, raizes: 1, luar: 1, forja: 1, poco: 1 }, venceu: {}, conta: { mortes: 0, inimigos: 0, passos: 0, tempo: 0 }, mudo: null };
}
export const armaAtual = (S) => S.armas.find((a) => a.id === S.arma) || null;
/** o que está vestido: defesa somada, bônus das peças e do conjunto fechado */
export function vestida(S) { const f = {}, soma = (o) => { for (const k in o) f[k] = (f[k] || 0) + o[k]; }; let def = 0, conj = null; const l = Object.keys(LUGARES).map((s) => S.veste[s]).filter((k) => ARMADURAS[k] && S.armaduras[k] != null); for (const k of l) { const A = ARMADURAS[k]; const d = dominaPeca(A.conj, S.nivel); def += A.def * Q_DEF[S.armaduras[k]] * d; soma(A.f); } if (l.length === 4) { const c = ARMADURAS[l[0]].conj; conj = l.every((k) => LENDAS.has(ARMADURAS[k].conj)) ? 'lenda' : l.every((k) => ARMADURAS[k].conj === c) ? c : null; if (conj) { const d = dominaPeca(conj, S.nivel); soma(Object.fromEntries(Object.entries(CONJUNTOS[conj].f).map(([q, v]) => [q, v * d]))); } } return { def, f, conj, n: l.length }; }
/** a peça que aparece no lugar da que protege: só vale enquanto você ainda a tem */
export const visualDe = (S, s) => { const k = S.visual?.[s]; return k && ARMADURAS[k]?.lugar === s && S.armaduras[k] != null ? k : null; };
/** a arma que se vê na mão: do mesmo tipo da que está em uso */
export const armaVista = (S) => { const a = armaAtual(S), v = a && S.visualArma?.[a.tipo]; return (v && S.armas.find((q) => q.id === v && q.tipo === a.tipo)) || a; };
/** o que aparece no corpo */
export const visArmadura = (S) => { const o = {}; for (const s of Object.keys(LUGARES)) { const k = visualDe(S, s) || S.veste?.[s]; if (k && ARMADURAS[k] && !S.esconde?.[s]) o[s] = ARMADURAS[k].conj; } return Object.keys(o).length ? o : undefined; };
export const precoPeca = (k, q = 0) => Math.round(ARMADURAS[k].preco * Q_DEF[q] * .45);
/** guarda a peça (fica a de melhor qualidade). devolve 'nova', 'melhor' ou null */
export function ganharPeca(S, k, q = 0) { const a = S.armaduras[k]; if (a != null && a >= q) return null; S.armaduras[k] = q; const s = ARMADURAS[k].lugar; if (!S.veste[s] && !ARMADURAS[k].so) S.veste[s] = k; return a == null ? 'nova' : 'melhor'; }
/** soma dos bônus temporários (poderes da expedição e efeitos ligados) */
export function bonus(S, poderes = [], efeitos = []) { const b = { dano: 0, vatq: 0, vel: 0, vida: 0, crit: 0, roubo: 0, cd: 0, regen: 0, def: 0, estouro: 0, eco: 0, area: 0, sorte: 0, espinho: 0, orbe: 0, brasa: 0 }; for (const p of poderes) for (const [k, v] of Object.entries(PODERES[p].f)) b[k] = k === 'def' || k === 'cd' ? 1 - (1 - b[k]) * (1 - v) : b[k] + v; for (const e of efeitos) for (const k of ['dano', 'vatq', 'vel', 'crit', 'espinho']) if (e[k]) b[k] += e[k]; for (const e of efeitos) if (e.def) b.def = 1 - (1 - b.def) * (1 - e.def); return b; }
export function numeros(S, poderes = [], efeitos = []) {
  const b = bonus(S, poderes, efeitos), mu = (S.musc || 0) / 100, ve = vestida(S), a = armaAtual(S), ld = lendaDe(a), A = a ? ld?.alc ? { ...ARMAS[a.tipo], alcance: ARMAS[a.tipo].alcance + ld.alc } : ARMAS[a.tipo] : { dano: 4, tempo: .4, alcance: 1.6, ang: 1, golpes: ['soco1', 'soco2'], mult: [1, 1] }, t = a ? multUsada(S, a) : 1, nv = 1 + .055 * (S.nivel - 1), { forca, mana, vigor, agil } = S.at, ex = S.estilo === 'externa'; for (const k in ve.f) b[k] += ve.f[k]; if (ld) for (const k in ld.f) b[k] += ld.f[k]; for (const q in S.dons || {}) for (const [k, v] of Object.entries(DONS[q]?.f || {})) b[k] = k === 'def' ? 1 - (1 - b.def) * (1 - v) : b[k] + v; for (const [k, v] of Object.entries(passivas(S))) b[k] += v; for (const [k, v] of Object.entries(bonusPet(S))) b[k] = k === 'def' ? 1 - (1 - b.def) * (1 - v) : b[k] + v;
  b.dano += .06 * mu; b.vida += .08 * mu;
  const vidaMax = Math.round((100 + S.nivel * 7 + vigor * 10) * (1 + b.vida)), manaMax = Math.round(50 + S.nivel * 2 + mana * 6);
  return { b, ve, arma: a, A, vidaMax, manaMax, atq: A.dano * t * nv * (1 + .055 * (A.tiro ? mana : forca)) * (1 + b.dano), hab: 9.5 * (.45 + .55 * t) * nv * (1 + .065 * (ex ? mana : forca)) * (1 + b.dano), tempo: A.tempo / (1 + b.vatq + (a?.runa === 'vento' ? .12 : 0) + agil * .006), vel: 5.3 * (1 + b.vel + agil * .004), crit: .05 + (A.crit || 0) + agil * .004 + b.crit,
    def: 1 - (1 - b.def) * (1 - defPeso(ve.def)) * (1 - Math.min(.3, vigor * .003)) * (a?.runa === 'terra' ? .9 : 1), cd: 1 - b.cd, regenM: (2.4 + mana * .16) * (1 + b.regen), esquivaCd: Math.max(.45, 1.15 - agil * .007), area: 1 + b.area, sorte: 1 + b.sorte };
}
export { habsAbertas } from './arvore.js';

/* ---------- mochila ---------- */
export const tem = (S, id, n = 1) => (S.mochila[id] || 0) >= n;
export const temTudo = (S, custo) => Object.entries(custo).every(([k, n]) => tem(S, k, n));
export function dar(S, id, n = 1, { viagem = false } = {}) { S.mochila[id] = (S.mochila[id] || 0) + n; if (viagem && eMaterial(id)) S.juntado[id] = (S.juntado[id] || 0) + n; }
export function tirar(S, id, n = 1) { if (!tem(S, id, n)) return false; S.mochila[id] -= n; if (S.mochila[id] <= 0) delete S.mochila[id]; if (S.juntado[id]) { S.juntado[id] = Math.min(S.juntado[id], S.mochila[id] || 0); if (!S.juntado[id]) delete S.juntado[id]; } return true; }
export const gastar = (S, custo) => temTudo(S, custo) && Object.entries(custo).every(([k, n]) => tirar(S, k, n));
export function mover(S, de, para, id, n = 1) { n = Math.min(n, S[de][id] || 0); if (!n) return 0; if (de === 'mochila') tirar(S, id, n); else { S[de][id] -= n; if (S[de][id] <= 0) delete S[de][id]; } S[para][id] = (S[para][id] || 0) + n; return n; }
/** caiu em combate: perde 30% do que juntou nesta saída; o resto fica */
export function cair(S) { const perdidos = {}; for (const [k, n] of Object.entries(S.juntado)) { const p = Math.min(Math.ceil(n * .3), S.mochila[k] || 0); if (p > 0) { perdidos[k] = p; S.mochila[k] -= p; if (S.mochila[k] <= 0) delete S.mochila[k]; } } S.juntado = {}; S.conta.mortes++; S.vida = numeros(S).vidaMax; S.mana = numeros(S).manaMax; return perdidos; }
export const guardarViagem = (S) => { S.juntado = {}; };

/* ---------- progresso ---------- */
export function darXp(S, n) { if (S.nivel >= NIVEL_MAX) { S.xp = 0; return 0; } S.xp += Math.round(n); let subiu = 0; while (S.nivel < NIVEL_MAX && S.xp >= xpNivel(S.nivel)) { S.xp -= xpNivel(S.nivel); S.nivel++; S.pontos += PONTOS_NIVEL; subiu++; } if (S.nivel >= NIVEL_MAX) S.xp = 0; if (subiu) { const q = numeros(S); S.vida = q.vidaMax; S.mana = q.manaMax; } return subiu; }
export const nivelProf = (S, p) => { let x = S.prof[p] || 0, n = 0; while (x >= xpProf(n) && n < 10) { x -= xpProf(n); n++; } return { n, x, falta: xpProf(n) }; };
export function treinar(S, p, x) { const a = nivelProf(S, p).n; S.prof[p] = (S.prof[p] || 0) + x; return nivelProf(S, p).n > a; }
export const rango = (S) => { let r = RANGOS[0]; for (const q of RANGOS) if (S.guilda >= q[0]) r = q; return r[1]; };
export function precoVenda(S, id, paga) { return Math.max(1, Math.floor(ITENS[id].preco * paga * (1 + nivelProf(S, 'mercador').n * .05))); }
export const precoArma = (a) => Math.round(TIERS[a.tier].preco * QUALI[a.q].mult * .5 * (a.runa ? 1.3 : 1) * (a.lenda ? 1.8 : 1));

/* ---------- tempo ---------- */
export function passarTempo(S, horas) { S.hora += horas; let virou = 0; while (S.hora >= 24) { S.hora -= 24; S.dia++; virou++; } if (horas > 0 && S.banca.itens.length) venderBanca(S, horas); if (horas > 0) venderLojas(S, horas); return virou; }
export const eNoite = (S) => S.hora >= 19.5 || S.hora < 5.5;
/** a banca vende sozinha enquanto o tempo passa; na festa vende em dobro */
export function venderBanca(S, h, sorte = Math.random) { const r = nivelProf(S, 'mercador').n; for (const v of S.banca.itens) { if (!v.n) continue; v.t = (v.t || 0) + h * (festaDoDia(S.dia) ? 2 : 1) * (1 + r * .08) * [1.5, 1, .55][v.preco] * (.7 + sorte() * .6); const cada = .9 + ITENS[v.id].preco * .045; while (v.t >= cada && v.n > 0) { v.t -= cada; v.n--; S.banca.caixa += Math.max(1, Math.round(ITENS[v.id].preco * [.85, 1.05, 1.35][v.preco] * (1 + r * .05))); S.banca.vendidos++; treinar(S, 'mercador', 3); } } S.banca.itens = S.banca.itens.filter((v) => v.n > 0); }
export const vagasBanca = (S) => 3 + Math.floor(nivelProf(S, 'mercador').n / 2);

/* ---------- coleta ---------- */
/** conta o sono. Devolve 0, 1 (dormindo demais) ou 2 (passou de qualquer limite): quem mora com você comenta */
export function dormiu(S, h) {
  const agora = S.dia * 24 + S.hora, s = (S.sono ||= { fim: -99, soma: 0 }), acordado = agora - s.fim; s.soma = acordado < 7 ? s.soma + h : acordado < 12 ? s.soma * .4 + h : h; s.fim = agora + h; return s.soma >= 26 ? 2 : s.soma > 13 ? 1 : 0;
}
/** quem se casa traz a mobília. Vale também para quem já era casado antes da 0.4. Devolve true se entregou agora */
export function moveisDoPar(S) {
  const id = S.conjuge; if (!id || S.flags.dote === id) return false; for (const tipo of MOVEIS_PAR[id] || []) S.guardadas.push({ tipo }); S.flags.dote = id; return true;
}
export const chaveNo = (reg, i) => `${reg}:${i}`;
export const noPronto = (S, reg, i, tipo) => { const d = S.colhido[chaveNo(reg, i)]; return (d == null || S.dia >= d + NOS[tipo].volta) && (tipo !== 'ninho' || temOvo(reg, i, S.dia)); };
/** nem todo ninho tem ovo: a cada cinco dias um sorteio fixo decide quais ficaram vazios */
export function temOvo(reg, i, dia) { let h = 2166136261; for (const c of `${reg}:${i}:${Math.floor(dia / NOS.ninho.volta)}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296 < RARO; }
/** os pontos somam 3 por nível. Até a 2.2 eram 4: quem chega com mais do que cabe recebe todos de volta para gastar de novo, sem perder mais nada */
export function acertaPontos(S) { let gasto = 0; const total = PONTOS_NIVEL * Math.min(NIVEL_MAX, S.nivel); for (const k in S.at) { S.at[k] = clamp(Math.floor(+S.at[k]) || 0, 0, AT_MAX); gasto += S.at[k]; } if (gasto > total || gasto + (S.pontos || 0) > total) { if (gasto) S.flags.pontosDeVolta = 1; for (const k in S.at) S.at[k] = 0; gasto = 0; } S.pontos = total - gasto; }
export function limparColhidos(S) { for (const [k, d] of Object.entries(S.colhido)) if (S.dia > d + 4) delete S.colhido[k]; }

/* ---------- amizade ---------- */
export const amizade = (S, id) => S.amizade[id] || 0;
export function gostar(S, id, n) { if (n > 0 && S.flags?.banho === S.dia) n = Math.ceil(n * 1.25); const a = amizade(S, id); S.amizade[id] = clamp(a + n, 0, 100); return S.amizade[id] - a; }
export function presentear(S, id, npc, item) { if (S.presente[id] === S.dia) return { erro: 'Já ganhou presente hoje' }; if (!tirar(S, item)) return { erro: 'Você não tem isso' }; S.presente[id] = S.dia; const g = npc.gosta?.includes(item) ? 14 : npc.agrada?.includes(item) ? 8 : ITENS[item].tipo === 'presente' ? 5 : 2; return { ganho: gostar(S, id, g), nota: g }; }

/* ---------- gravar ---------- */
/** cada personagem mora num espaço; o primeiro usa a chave de sempre, para os jogos antigos continuarem valendo */
export const ESPACOS = 3, chaveDe = (n) => (n > 1 ? `${CHAVE}.${n}` : CHAVE);
const cru = (n) => { try { return localStorage.getItem(chaveDe(n)); } catch { return null; } };
/** o que há em cada espaço. ruim: tem algo gravado que não deu para ler, então não pode contar como vazio */
export const espacos = () => Array.from({ length: ESPACOS }, (_, i) => { const n = i + 1, tem = cru(n), S = tem ? carregar(n) : null; return { n, S, vazio: !tem, ruim: !!tem && !S }; });
let espaco = (() => { let n = 1; try { n = +localStorage.getItem('advan.espaco') || 1; } catch { /* sem armazenamento */ } if (cru(n)) return n; for (let i = 1; i <= ESPACOS; i++) if (cru(i)) return i; return 1; })();
export const espacoAtual = () => espaco;
export function usar(n) { espaco = n; try { localStorage.setItem('advan.espaco', n); } catch { /* só não lembra qual foi */ } }
export function salvar(S, n = espaco) { try { localStorage.setItem(chaveDe(n), JSON.stringify(S)); return true; } catch { return false; } }
/** completa saves antigos com o que faltar */
export function arrumar(S) { if (!S || typeof S !== 'object' || !S.ap || !S.nivel) return null; const b = novoEstado(S.nome, S.ap); for (const k of Object.keys(b)) { if (S[k] == null) S[k] = b[k]; else if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) for (const j of Object.keys(b[k])) if (S[k][j] == null) S[k][j] = b[k][j]; } if (S.colete) { ganharPeca(S, ['', 'peitoral_couro', 'peitoral_ferro', 'peitoral_aco'][S.colete] || 'peitoral_couro', 0); S.colete = 0; } if (S.feitas.veio || S.feitas.coracao || S.missoes.veio || S.missoes.coracao || S.venceu?.golem_rei) S.mapas.cinzal = true; arrumarPets(S); for (const k of Object.keys(S.armaduras)) if (!ARMADURAS[k]) delete S.armaduras[k]; for (const m of ['mochila', 'bau', 'juntado']) for (const k of Object.keys(S[m])) if (!ITENS[k] || !(S[m][k] > 0)) delete S[m][k]; for (const k of Object.keys(S.casas)) if (!CASAS[k]) delete S.casas[k]; arrumaHab(S, true); acertaPontos(S); S.v = VERSAO_SAVE; return S; }
export function carregar(n = espaco) { try { return arrumar(JSON.parse(cru(n))); } catch { return null; } }
export const apagar = (n) => localStorage.removeItem(chaveDe(n));
export const exportar = (S) => JSON.stringify({ jogo: 'advan', em: new Date().toISOString(), save: S });
export function importar(txt) { try { const o = JSON.parse(txt); return o?.jogo === 'advan' ? arrumar(o.save) : null; } catch { return null; } }
export { estacaoDoDia, festaDoDia };
