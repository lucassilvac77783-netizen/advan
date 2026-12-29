// A planta das casas: o cômodo principal e os que se abrem em volta dele. Só contas, sem desenho.
import { PLANTAS_E } from './gente_elfos.js';
import { PLANTAS_U } from './gente_uniao.js';
import { PLANTAS_L } from './gente_lagartos.js';
import { PLANTAS_A } from './gente_anoes.js';
export const GAP = .3, VAO = 1.5, ALTO_VAO = 2.35;
/** l e p: tamanho do cômodo principal. com: tamanho dos outros. completa: já vem com tudo aberto */
export const PLANTAS = {
  ...PLANTAS_E, ...PLANTAS_A, ...PLANTAS_L, ...PLANTAS_U,
  barro1: { l: 9, p: 7.5, parede: '#cdb78f', piso: '#8f6c4c', roda: '#6b4d38', com: { cozinha: [5, 5.5], sala: [5.5, 6], banho: [4.2, 3.8], pets: [4.4, 3.8] }, obra: { cozinha: 110, sala: 140, banho: 90, pets: 70 } },
  oper1: { l: 9.5, p: 8, parede: '#a87a6a', piso: '#7f644c', roda: '#5a3d2c', com: { cozinha: [5.4, 6], sala: [6, 6.5], banho: [4.4, 4], pets: [4.6, 4] }, obra: { cozinha: 170, sala: 210, banho: 130, pets: 110 } },
  merc1: { l: 11.5, p: 9.5, parede: '#8fa394', piso: '#9c7450', roda: '#5f4334', com: { cozinha: [6, 7], sala: [7, 8], banho: [5.4, 4.4], pets: [5.6, 4.4] }, obra: { cozinha: 240, sala: 300, banho: 190, pets: 160 } },
  cinza1: { l: 8.6, p: 7.4, parede: '#8f8478', piso: '#75604e', roda: '#4a4048', com: { cozinha: [5, 5.5], sala: [5.5, 6], banho: [4.2, 3.8], pets: [4.2, 3.8] }, obra: { cozinha: 90, sala: 120, banho: 80, pets: 60 } },
  front1: { l: 9, p: 7.6, parede: '#b5a284', piso: '#86694e', roda: '#5a4a38', com: { cozinha: [5, 5.5], sala: [5.5, 6], banho: [4.2, 3.8], pets: [4.4, 3.8] }, obra: { cozinha: 90, sala: 120, banho: 80, pets: 60 } },
  porto1: { l: 10.6, p: 8.8, parede: '#a9c4c4', piso: '#a5805a', roda: '#3f6a78', com: { cozinha: [5.8, 6.6], sala: [6.6, 7.2], banho: [5, 4.2], pets: [5.2, 4.2] }, obra: { cozinha: 210, sala: 260, banho: 160, pets: 140 } },
  nobre1: { l: 15, p: 12, parede: '#9a6a72', piso: '#a5805a', roda: '#efe4cc', com: { cozinha: [7.5, 9], sala: [9, 10], banho: [7, 5], pets: [7.4, 5] }, completa: true },
};
/** lado: de que parede do cômodo principal ele sai (o: esquerda, l: direita, n: fundo) */
export const COMODOS = {
  cozinha: { nome: 'Cozinha', lado: 'o', laje: true, parede: '#c9b78c', piso: '#b9a68a', roda: '#5f7a6a', desc: 'Fogão, pia e mesa. Dá para cozinhar em casa.',
    moveis: [['fogao', -.28, 'n'], ['pia', .06, 'n'], ['armario_cozinha', .36, 'n'], ['panelas', .06, 'n'], ['mesa', -.06, .14], ['cadeira', -.06, .14, 0, -.8, 0], ['cadeira', -.06, .14, 0, .8, 2]],
    grande: [['fogao', -.28, 'n'], ['pia', .06, 'n'], ['armario_cozinha', .36, 'n'], ['panelas', .06, 'n'], ['mesa_farta', -.06, .12], ...[-.6, .6].flatMap((x) => [['cadeira', -.06, .12, x, -.88, 0], ['cadeira', -.06, .12, x, .88, 2]])] },
  // no arquivo salvo o cômodo da direita se chama "sala" desde a 0.5; hoje ele é o quarto, e a sala é o cômodo grande
  sala: { nome: 'Quarto', lado: 'l', parede: '#7f8a72', piso: '#8a6446', roda: '#e6d8bc', desc: 'A cama vai para lá, com guarda-roupa. O cômodo grande vira a sala, com lareira e sofá.',
    moveis: [['guarda', -.3, 'n'], ['planta', .4, 'n'], ['quadro', .28, 'n']] },
  banho: { nome: 'Banheiro', lado: 'n', eixo: -1, laje: true, parede: '#a9c0c0', xadrez: '#5f7f88', piso: '#e6e0d2', roda: '#f0ebe0', desc: 'Banheira de pés, pia e uma casinha com porta. Quem toma banho agrada mais.',
    moveis: [['banheira', -.22, 'n'], ['lavatorio', .16, 'n'], ['espelho', .16, 'n'], ['latrina', .38, 'n'], ['toalheiro', -.42, .2, 0, 0, 1]] },
  pets: { nome: 'Canto dos companheiros', lado: 'n', eixo: 1, parede: '#b9a06a', piso: '#a5805a', roda: '#7a5a3a', desc: 'Ninhos, comedouro e arranhador. Mais bichos podem ficar em casa.',
    moveis: [['ninho', -.34, 'n'], ['ninho', -.06, 'n'], ['arranhador', .22, 'n'], ['caixa_brinquedo', .4, 'n'], ['comedouro', -.36, .22]] },
};
export const NOME_COMODO = { principal: 'Sala', ...Object.fromEntries(Object.entries(COMODOS).map(([k, c]) => [k, c.nome])) };
export const precoObra = (id, k) => PLANTAS[id].obra?.[k] || 0;

/** todos os cômodos abertos: { id, x, z, l, p, d } (d: a porta, medida ao longo da parede do principal) */
export function comodosDe(id, com = {}) {
  const c = PLANTAS[id], out = [{ id: 'principal', x: 0, z: 0, l: c.l, p: c.p }];
  for (const k of Object.keys(COMODOS)) if (com[k] != null) out.push({ ...lugar(id, k), d: com[k] });
  return out;
}
function lugar(id, k) {
  const c = PLANTAS[id], { lado, eixo = 0 } = COMODOS[k], [l, p] = c.com[k];
  if (lado === 'n') return { id: k, lado, x: eixo * (c.l / 2 - l / 2), z: -(c.p / 2 + GAP + p / 2), l, p };
  return { id: k, lado, x: (lado === 'o' ? -1 : 1) * (c.l / 2 + GAP + l / 2), z: -(c.p - p) / 2 + .2, l, p };
}
/** a porta de um cômodo: x, z do meio do vão */
export function portaDe(id, r) { const c = PLANTAS[id]; return r.lado === 'n' ? { x: r.d, z: -c.p / 2 - GAP / 2, eixo: 'x' } : { x: (r.lado === 'o' ? -1 : 1) * (c.l / 2 + GAP / 2), z: r.d, eixo: 'z' }; }
export const acha = (l, x, z) => { let b = null, m = 1e9; for (const r of l) { const d = Math.max(Math.abs(x - r.x) - r.l / 2, Math.abs(z - r.z) - r.p / 2); if (d < m) { m = d; b = r; } } return b; };
/** tamanho máximo para os lados, contando todos os cômodos possíveis */
export function medidaCasa(id, com = {}) { let l = 0, p = 0; for (const r of comodosDe(id, com)) { l = Math.max(l, Math.abs(r.x) + r.l / 2); p = Math.max(p, Math.abs(r.z) + r.p / 2); } return [l * 2, p * 2]; }

/* ---------- onde um móvel cabe ---------- */
const meio = (M, m) => { const d = M[m.tipo], g = m.ry % 2; return [d.t[g] / 2 - .06, d.t[1 - g] / 2 - .06]; };
/** faixas que ficam livres: na frente de cada porta, dos dois lados */
export function passagens(id, com = {}) {
  const c = PLANTAS[id], l = [{ x: 0, z: c.p / 2 - .75, a: .6, b: .75 }]; for (const r of comodosDe(id, com)) if (r.lado) { const p = portaDe(id, r), f = 1.05; l.push(p.eixo === 'z' ? { ...p, a: GAP / 2 + f, b: VAO / 2 } : { ...p, a: VAO / 2, b: GAP / 2 + f }); } return l;
}
export function tampa(M, l, m) { const d = M[m.tipo]; if (d.chao) return false; const [a, b] = d.parede ? [d.t[m.ry % 2] / 2, .2] : meio(M, m), [e, f] = d.parede && m.ry % 2 ? [.2, d.t[0] / 2] : [a, b]; return l.some((q) => Math.abs(q.x - m.x) < q.a + e - .02 && Math.abs(q.z - m.z) < q.b + f - .02); }
export function cabeAqui(M, id, C, m, faixas = passagens(id, C.com)) {
  const d = M[m.tipo]; if (tampa(M, d.parede ? faixas.slice(1) : faixas, m)) return false; if (d.chao || d.parede) return true; const [a, b] = meio(M, m);
  return C.moveis.every((q) => { if (q === m || M[q.tipo].chao || M[q.tipo].parede) return true; const [e, f] = meio(M, q); return Math.abs(q.x - m.x) > a + e || Math.abs(q.z - m.z) > b + f; });
}
/** segura o móvel dentro do cômodo r; o que é de parede cola nela */
export function encaixa(M, r, m) {
  const d = M[m.tipo], g = m.ry % 2, w = d.t[g], p = d.t[1 - g], lim = (v, c, t) => Math.max(c - t, Math.min(c + t, v));
  if (d.parede) { m.x = lim(m.x, r.x, r.l / 2 - (g ? .06 : w / 2)); m.z = lim(m.z, r.z, r.p / 2 - (g ? d.t[0] / 2 : .06)); if (m.ry === 0) m.z = r.z - r.p / 2 + .06; if (m.ry === 2) m.z = r.z + r.p / 2 - .06; if (m.ry === 1) m.x = r.x - r.l / 2 + .06; if (m.ry === 3) m.x = r.x + r.l / 2 - .06; } else { m.x = lim(m.x, r.x, Math.max(0, r.l / 2 - w / 2)); m.z = lim(m.z, r.z, Math.max(0, r.p / 2 - p / 2)); } return m;
}

/* ---------- obra ---------- */
/** abre um cômodo: escolhe o ponto da porta com menos coisa na frente, arreda o que atrapalha e põe a mobília dele.
 *  Devolve { arredou, guardou } com os nomes */
export function abrirComodo(M, id, C, k, guardadas) {
  C.com ||= {}; if (C.com[k] != null) return null; const pl = PLANTAS[id], r = lugar(id, k), n = r.lado === 'n', c = n ? r.x : r.z, t = (n ? Math.min(r.l, pl.l) : r.p) / 2 - VAO / 2 - .25, max = (n ? pl.l : pl.p) / 2 - VAO / 2 - .2; let melhor = null;
  for (let i = 0; i <= t / .25; i++) for (const s of i ? [-1, 1] : [1]) { const d = c + s * i * .25; if (Math.abs(d) > max) continue; const com = { ...C.com, [k]: d }, fx = passagens(id, com).slice(-1), nn = C.moveis.filter((m) => tampa(M, fx, m)).length * 10 + i * .1; if (!melhor || nn < melhor.nn) melhor = { nn, d, fx }; }
  C.com[k] = Math.round(melhor.d * 100) / 100; const out = { arredou: [], guardou: [] }, R = comodosDe(id, C.com), main = R[0], fx = passagens(id, C.com);
  const poe = (m, alvo) => { const x0 = m.x, z0 = m.z; let b = null; for (let i = 0; i <= 60; i++) for (let j = -40; j <= 40; j++) for (const s of i ? [-1, 1] : [1]) { const q = encaixa(M, alvo, { ...m, x: x0 + s * i * .25, z: z0 + j * .25 }), v = Math.abs(q.x - x0) + Math.abs(q.z - z0) * 3; if ((!b || v < b.v) && cabeAqui(M, id, { com: C.com, moveis: C.moveis.filter((o) => o !== m) }, q, fx)) b = { v, x: q.x, z: q.z }; } if (b) { m.x = b.x; m.z = b.z; } return !!b; };
  for (const m of [...C.moveis]) if (tampa(M, fx.slice(1), m)) { if (poe(m, main)) out.arredou.push(M[m.tipo].nome); else { C.moveis.splice(C.moveis.indexOf(m), 1); guardadas.push({ tipo: m.tipo, cor: m.cor }); out.guardou.push(M[m.tipo].nome); } }
  const mobilia = (l, q) => { for (const [tipo, x, z, dx = 0, dz = 0, ry = 0] of l) { if (tipo === 'guarda' && C.moveis.some((m) => m.tipo === tipo)) continue; const m = { tipo, x: q.x + x * q.l + dx, z: z === 'n' ? -99 : q.z + z * q.p + dz, ry }; encaixa(M, q, m); if (cabeAqui(M, id, C, m, fx) || poe(m, q)) C.moveis.push(m); else guardadas.push({ tipo }); } };
  if (k === 'sala') { C.quarto = 1; mudaDe(M, id, C, DORME, R[0], R.find((o) => o.id === k)); }
  mobilia((pl.completa && COMODOS[k].grande) || COMODOS[k].moveis, R.find((o) => o.id === k)); if (k === 'sala') mobilia(ESTAR, R[0]);
  return out;
}
/** o que é de quarto e o que é de sala */
const DORME = (m, d) => d.uso?.[0] === 'dormir' || d.uso?.[0] === 'roupas', DESCANSA = (m) => /^(sofa|poltrona|cadeirao|lareira|tapete|estante|piano)/.test(m.tipo), ESTAR = [['lareira', 0, 'n'], ['tapete', 0, .06], ['sofa', 0, .24, 0, 0, 2], ['poltrona', .28, .06, 0, 0, 3], ['estante', -.33, 'n']];
/** leva os móveis de um tipo de um cômodo para outro. O que não couber fica onde estava */
function mudaDe(M, id, C, quais, de, para) {
  const R = comodosDe(id, C.com), fx = passagens(id, C.com), l = C.moveis.filter((m) => quais(m, M[m.tipo]) && acha(R, m.x, m.z).id === de.id).sort((a, b) => M[b.tipo].t[0] * M[b.tipo].t[1] - M[a.tipo].t[0] * M[a.tipo].t[1]); C.moveis = C.moveis.filter((m) => !l.includes(m));
  for (const m of l) { let b = null; const gira = m.ry % 2 ? [m.ry, 0] : [m.ry, 1]; for (const ry of gira) { for (let x = para.x - para.l / 2; x <= para.x + para.l / 2; x += .25) for (let z = para.z - para.p / 2; z <= para.z + para.p / 2; z += .25) { const q = encaixa(M, para, { ...m, ry, x, z }), fundo = quais === DORME || /^(lareira|estante|piano)/.test(m.tipo), v = fundo ? (q.z - para.z + para.p / 2) * 2 + Math.abs(q.x - para.x) * .5 : Math.hypot(q.x - para.x, q.z - para.z - .8); if ((!b || v < b.v) && cabeAqui(M, id, C, q, fx)) b = { v, x: q.x, z: q.z, ry }; } if (b) break; } if (b) Object.assign(m, { x: b.x, z: b.z, ry: b.ry }); C.moveis.push(m); }
}
/** casa de antes da 2.3: a cama ia no cômodo grande e o sofá no pequeno. Troca os dois, uma vez só */
export function trocaQuarto(M, id, C, guardadas = []) { if (C.quarto || C.com?.sala == null) return false; C.quarto = 1; const R = comodosDe(id, C.com), a = R[0], b = R.find((r) => r.id === 'sala'), tira = C.moveis.filter((m) => DESCANSA(m) && acha(R, m.x, m.z).id === 'sala'), fica = C.moveis.filter((m) => !tira.includes(m)); C.moveis = fica; mudaDe(M, id, C, DORME, a, b); C.moveis.push(...tira); mudaDe(M, id, C, DESCANSA, b, a); const fx = passagens(id, C.com);
  for (const m of tira) if (!cabeAqui(M, id, C, m, fx)) { C.moveis.splice(C.moveis.indexOf(m), 1); guardadas.push({ tipo: m.tipo, cor: m.cor }); } return true; }
/** casa que já vem completa: abre o que faltar */
export function completar(M, id, C, guardadas) { const o = { arredou: [], guardou: [] }; if (PLANTAS[id].completa) for (const k of Object.keys(COMODOS)) { const r = abrirComodo(M, id, C, k, guardadas); if (r) { o.arredou.push(...r.arredou); o.guardou.push(...r.guardou); } } return o; }
