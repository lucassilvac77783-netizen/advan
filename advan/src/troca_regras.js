// Conta da troca entre dois jogadores: o que pode ir, quanto vale e quanto falta para ficar justo. Sem tela e sem rede.
import { ITENS, ARMAS, ARMADURAS, TIERS, QUALI, RUNAS, LENDARIAS, Q_DEF } from './dados.js';
import { precoArma, dar, tirar, novaArma, nomeArma, ganharPeca } from './estado.js';

export const MAX_LINHAS = 8, MAX_OURO = 1e6;
const tem = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), int = (v, a, b) => (Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : a);
export const trocavel = (id) => tem(ITENS, id) && !['missao', 'especial'].includes(ITENS[id].tipo) && id !== 'ouro';
export const vazia = () => ({ i: [], a: [], p: [], o: 0, n: 0 });
// n conta as mudanças da oferta: uma confirmação antiga nunca vale para uma oferta nova
/** oferta que veio de fora: só o que existe no jogo, cada coisa no tamanho certo e sem repetir */
export function limpaOferta(m) {
  const l = (v) => (Array.isArray(v) ? v.slice(0, MAX_LINHAS) : []), vi = new Set(), f = { i: [], a: [], p: [], o: int(m?.o, 0, MAX_OURO), n: int(m?.n, 0, 1e9) };
  for (const q of l(m?.i)) if (Array.isArray(q) && trocavel(q[0]) && !vi.has(q[0])) { vi.add(q[0]); f.i.push([q[0], int(q[1], 1, 999)]); }
  for (const a of l(m?.a)) if (a && tem(ARMAS, a.tipo) && !vi.has('#' + a.id)) { const id = String(a.id).slice(0, 40); vi.add('#' + id); f.a.push({ id, tipo: a.tipo, tier: int(a.tier, 0, TIERS.length - 1), q: int(a.q, 0, QUALI.length - 1), runa: tem(RUNAS, a.runa) ? a.runa : null, lenda: tem(LENDARIAS, a.lenda) && LENDARIAS[a.lenda].tipo === a.tipo ? a.lenda : null }); }
  for (const q of l(m?.p)) if (Array.isArray(q) && tem(ARMADURAS, q[0]) && !vi.has('@' + q[0])) { vi.add('@' + q[0]); f.p.push([q[0], int(q[1], 0, Q_DEF.length - 1)]); }
  while (f.i.length + f.a.length + f.p.length > MAX_LINHAS) (f.i.length ? f.i : f.p.length ? f.p : f.a).pop(); return f;
}
export const linhas = (f) => f.i.length + f.a.length + f.p.length;
export const valorItem = (id) => ITENS[id].preco;
export const valorArma = (a) => precoArma(a) * 2;
export const valorPeca = (k, q) => Math.round(ARMADURAS[k].preco * Q_DEF[q]);
/** quanto valem as coisas da oferta, sem contar as moedas */
export const valor = (f) => f.i.reduce((n, [id, q]) => n + valorItem(id) * q, 0) + f.a.reduce((n, a) => n + valorArma(a), 0) + f.p.reduce((n, [k, q]) => n + valorPeca(k, q), 0);
/** quanto EU preciso pôr em moedas: só quando o lado de lá vale muito mais. É pouco: um décimo da diferença, até 300 */
export function falta(minha, dele) { const a = valor(minha), b = valor(dele), d = b - a; if (d < 40 || b < a * 1.5) return 0; return Math.max(5, Math.min(300, Math.ceil(d * .1 / 5) * 5)); }
/** por que ainda não dá para fechar: null se dá */
export const pendente = (minha, dele) => (!linhas(minha) && !linhas(dele) ? 'vazia' : minha.o < falta(minha, dele) ? 'eu' : dele.o < falta(dele, minha) ? 'ele' : null);
/** ainda tenho tudo que ofereci? */
export const possui = (S, f) => S.ouro >= f.o && f.i.every(([id, n]) => (S.mochila[id] || 0) >= n) && f.a.every((a) => a.id !== S.arma && S.armas.some((q) => q.id === a.id)) && f.p.every(([k, q]) => S.armaduras[k] === q && !Object.values(S.veste).includes(k));
/** o que posso pôr na mesa: nada que esteja em uso */
export function posses(S) { const usa = new Set(Object.values(S.veste)); return { a: S.armas.filter((a) => a.id !== S.arma), p: Object.entries(S.armaduras).filter(([k]) => ARMADURAS[k] && !ARMADURAS[k].so && !usa.has(k)), i: Object.entries(S.mochila).filter(([k, n]) => n > 0 && trocavel(k)) }; }
/** troca feita: sai o meu, entra o dele. devolve o que chegou, em palavras */
export function fecha(S, minha, dele) {
  S.ouro = Math.max(0, S.ouro - minha.o) + dele.o; for (const [id, n] of minha.i) tirar(S, id, n); const ids = new Set(minha.a.map((a) => a.id)); S.armas = S.armas.filter((a) => !ids.has(a.id)); for (const k in S.visualArma || {}) if (ids.has(S.visualArma[k])) S.visualArma[k] = null;
  for (const [k] of minha.p) { delete S.armaduras[k]; for (const s in S.visual || {}) if (S.visual[s] === k) S.visual[s] = null; } const veio = [];
  for (const [id, n] of dele.i) { dar(S, id, n); veio.push(`${n} ${ITENS[id].nome}`); } for (const a of dele.a) { const w = novaArma(a.tipo, a.tier, a.q, a.runa, a.lenda); S.armas.push(w); if (w.lenda) (S.flags ||= {})['teve_' + w.lenda] = 1; veio.push(nomeArma(w)); }
  // só cabe uma peça de cada: a que sobra vira moeda, para ninguém perder nada
  for (const [k, q] of dele.p) { const ja = S.armaduras[k], era = S.veste[ARMADURAS[k].lugar]; ganharPeca(S, k, q); if (ja != null) { const o = Math.round(valorPeca(k, Math.min(ja, q)) * .45); S.ouro += o; veio.push(`${ARMADURAS[k].nome} (a repetida virou ${o} moedas)`); } else { if (!era) S.veste[ARMADURAS[k].lugar] = null; veio.push(ARMADURAS[k].nome); } }
  if (dele.o) veio.push(`${dele.o} moedas`); return veio;
}
