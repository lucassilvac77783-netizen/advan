// Pessoas: corpo, cabelo, barba, roupas por peça, raças e armas. Tudo gerado por código.
import { ESPECIES, CAUDA } from './especies.js';
import * as T from 'three';
import { LENDARIAS } from './dados.js';
import { porBaixo } from './armadura_heroi.js';
import { ARMA_CHEFE } from './armas_chefe.js';
import { Montador, cx, cxb, trap, cil, esf, ico, tor, torno, mecha, livre, corLin, lados, comMenos, soSeVisto } from './geo.js';
import { matPessoa, matCena, criarContorno } from './toon.js';
import { texturaRosto, EXPRESSOES } from './rosto.js';
import { cabelo, barba, volume, COBRE, HX, HY, HZ, CY, FORMA } from './cabelo.js';
import { medidas, mangaNova } from './corpo.js';
/** peças de cabeça que deixam o cabelo à mostra */
const ABERTO = new Set(['cervo', 'elfica', 'adamantina', 'partida']);
import { elmo, peitoral, bracos, grevas, cabeloSobElmo } from './armadura.js';
export { CABELOS, BARBAS, MECHADOS } from './cabelo.js';

export const OSSOS = ['quadril', 'tronco', 'cabeca', 'bracoE', 'antE', 'bracoD', 'antD', 'coxaE', 'pernaE', 'coxaD', 'pernaD', 'capa1', 'capa2', 'cabelo1', 'cabelo2', 'rabo1', 'rabo2', 'saiaF', 'saiaT'];
const O = Object.fromEntries(OSSOS.map((n, i) => [n, i]));
const PAI = { tronco: 'quadril', cabeca: 'tronco', bracoE: 'tronco', antE: 'bracoE', bracoD: 'tronco', antD: 'bracoD', coxaE: 'quadril', pernaE: 'coxaE', coxaD: 'quadril', pernaD: 'coxaD', capa1: 'tronco', capa2: 'capa1', cabelo1: 'cabeca', cabelo2: 'cabelo1', rabo1: 'quadril', rabo2: 'rabo1', saiaF: 'quadril', saiaT: 'quadril' };

const esc = (c, k) => { const q = new T.Color(c); const h = {}; q.getHSL(h); q.setHSL(h.h, Math.min(1, h.s * (k < 1 ? 1.06 : .96)), Math.max(0, Math.min(1, h.l * k))); return '#' + q.getHexString(); };
export { esc as tom };

const PORTES = { magro: [.9, .86, .9], medio: [1, 1, 1], atletico: [1.1, 1.1, 1.02], forte: [1.2, 1.26, 1.06], robusto: [1.26, 1.2, 1.3], bruta: [1.3, 1.45, 1.08] }; // ombro, membro, cintura
export const ALTURAS = { baixa: .93, media: 1, alta: 1.07 };

/** larguras do tronco por altura */
function perfil(ap) {
  const [om, , ci] = PORTES[ap.porte] || PORTES.medio;
  const a = ap.silhueta === 'curva'
    ? [[.74, .13], [.80, .152], [.86, .146], [.95, .112], [1.04, .13], [1.13, .148], [1.20, .136], [1.25, .088], [1.29, .054]]
    : [[.74, .122], [.80, .136], [.86, .133], [.95, .128], [1.04, .144], [1.13, .163], [1.20, .15], [1.25, .092], [1.29, .056]];
  return a.map(([y, r]) => [y, r * (y < 1.0 ? ci : y > 1.22 ? 1 : om)]);
}
const raioEm = (pf, y) => { for (let i = 1; i < pf.length; i++) if (y <= pf[i][0]) { const [a, r] = pf[i - 1], [b, s] = pf[i]; return r + (s - r) * (y - a) / (b - a); } return pf[pf.length - 1][1]; };
const FUNDO = .74;
/** casca do tronco entre duas alturas, com folga */
function casca(m, x, y0, y1, folga, cor, { osso = O.tronco, abre = 0, k = '' } = {}) {
  const pts = [], n = lados(x.bu ? 14 : 8, 4); for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; pts.push([raioEm(x.pf, y) + folga + abre * (1 - i / n), y]); }
  m.add(livre(new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), lados(x.bu ? 26 : 16))), cor, { sz: FUNDO }, osso === O.tronco ? (X, Y) => [O.tronco, O.quadril, Math.max(0, Math.min(1, (Y - .82) / .1))] : osso);
}
const LADOS = [['E', 1], ['D', -1]];
function manga(m, x, cor, folga, ate = 1, punho = null) {
  if (x.novo) return mangaNova(m, x, cor, folga, ate, punho, O);
  for (const [l, s] of LADOS) {
    const X = s * x.ombro, r = .05 * x.memb + folga;
    m.add(esf(12, 8), cor, { x: X, y: 1.2, sx: r * 1.16, sy: r * 1.1, sz: r * 1.16 }, O['braco' + l]);
    const c = Math.min(1, ate * 2), d = Math.max(0, ate * 2 - 1);
    m.add(cil(1.1, .94, 10), cor, { x: X, y: 1.2 - .24 * c, sx: r, sz: r, sy: .24 * c }, O['braco' + l]);
    if (d > 0) {
      m.add(esf(10, 7), cor, { x: X, y: .96, s: r * .97 }, O['ant' + l]);
      m.add(cil(1, .92, 10), cor, { x: X, y: .96 - .19 * d, sx: r * .95, sz: r * .95, sy: .19 * d }, O['ant' + l]);
      if (punho) m.add(cil(1, 1, 10), punho, { x: X, y: .96 - .19 * d - .005, sx: r * 1.08, sz: r * 1.08, sy: .04 }, O['ant' + l]);
    }
  }
}
function perna(m, x, cor, folga, ate = 1, larga = 0) {
  for (const [l, s] of LADOS) {
    const X = s * x.quad, r = .074 * x.memb + folga, c = Math.min(1, ate * 2), d = Math.max(0, ate * 2 - 1);
    m.add(esf(12, 8), cor, { x: X, y: .79, sx: r * 1.12, sy: r, sz: r * 1.12 }, O['coxa' + l]);
    m.add(cil(1.08, .86 + larga, 11), cor, { x: X, y: .79 - .36 * c, sx: r, sz: r * 1.03, sy: .36 * c }, O['coxa' + l]);
    if (d > 0) {
      m.add(esf(11, 8), cor, { x: X, y: .43, s: r * (.87 + larga) }, O['perna' + l]);
      m.add(cil(.88 + larga, .72 + larga * 1.6, 11), cor, { x: X, y: .43 - .35 * d, sx: r, sz: r, sy: .35 * d }, O['perna' + l]);
    }
  }
}
/** saia ou aba de casaco: acompanha as pernas */
function saia(m, x, y0, r0, y1, r1, cor, { barra = null, aberta = 0, ondas = 0, fx = 1 } = {}) {
  const passos = barra ? [0, .2, .4, .6, .805, .806, 1] : [0, .16, .33, .5, .67, .84, 1];
  const pos = [], colo = [], idx = [], N = lados(28), L = 6, ini = aberta, fim = Math.PI * 2 - aberta;
  for (const dentro of [0, 1]) for (let i = 0; i <= L; i++) for (let j = 0; j <= N; j++) {
    const t = passos[i], a = ini + (fim - ini) * j / N, r = r0 + (r1 - r0) * Math.pow(t, .85) - dentro * .012 + (ondas ? Math.sin(a * ondas) * .012 * t : 0);
    const X = Math.sin(a) * r * fx, Y = y0 + (y1 - y0) * t, Z = Math.cos(a) * r * (.78 + .1 * t); pos.push(X, Y, Z);
    // o mesmo ponto para quem senta: o pano deita no colo, dobra no joelho e desce junto da canela
    const fr = Math.min(1, Math.max(0, .5 + Math.cos(a) * .85)), solto = Math.min(1, Math.max(0, (.86 - Y) / .16)), canela = Math.min(1, Math.max(0, (.47 - Y) / .12)); colo.push(X * (1 + (Math.min(1, .205 / r) - 1) * solto), Y, Z * (1 + (Math.min(1, (.134 + canela * .006) / (r * (.78 + .1 * t))) - 1) * solto), canela, solto, fr);
  }
  const W = N + 1, B = (L + 1) * W;
  for (let i = 0; i < L; i++) for (let j = 0; j < N; j++) { const a = i * W + j, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, b, b, c, d, a + B, b + B, c + B, b + B, d + B, c + B); }
  for (let j = 0; j < N; j++) { const a = L * W + j; idx.push(a, a + B, a + 1, a + 1, a + B, a + 1 + B); }
  if (aberta) for (const j of [0, N]) for (let i = 0; i < L; i++) { const a = i * W + j, c = a + W; if (j) idx.push(a, c, a + B, c, c + B, a + B); else idx.push(a, a + B, c, c, a + B, c + B); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const b = barra && corLin(barra), c = corLin(cor);
  (m.saias ||= []).push([m.v, colo]); m.add(livre(g), barra ? (X, Y) => (Y < y1 + (y0 - y1) * .1945 ? b : c) : cor, {}, O.quadril); // o peso de cada ponto vem depois, em rodada()
}

/* ---------- roupas ---------- */
export const ROUPAS = {
  camisa: { camiseta: 'Camiseta', camisa: 'Camisa', colete: 'Colete', listrada: 'Listrada', babados: 'Babados', regata: 'Regata', corpete: 'Corpete' },
  casaco: { nenhum: 'Sem casaco', jaqueta: 'Jaqueta', sobretudo: 'Sobretudo', fraque: 'Fraque', avental: 'Avental', poncho: 'Poncho' },
  calca: { calca: 'Calça', suspensorio: 'Suspensório', bermuda: 'Bermuda', larga: 'Calça larga', saia: 'Saia', saialonga: 'Saia longa' },
  sapato: { botina: 'Botina', bota: 'Bota alta', sapato: 'Sapato', sandalia: 'Sandália' },
  luva: { nenhuma: 'Sem luvas', luva: 'Luvas', semdedo: 'Sem dedos', longa: 'Luvas longas' },
  chapeu: { nenhum: 'Sem chapéu', boina: 'Boina', coco: 'Chapéu-coco', cartola: 'Cartola', palha: 'Chapéu de palha', oculos: 'Óculos de oficina', bandana: 'Bandana', pluma: 'Chapéu de pluma' },
  capa: { nenhuma: 'Sem capa', cachecol: 'Cachecol', curta: 'Capa curta', longa: 'Capa longa', bordada: 'Manto a quatro mãos' },
  oculos: { nenhum: 'Nada', redondo: 'Óculos redondos', monoculo: 'Monóculo', tapaolho: 'Tapa-olho' },
};
/** peças que já vêm liberadas; o resto se compra no roupeiro */
export const LIVRES = { camisa: ['camiseta', 'camisa', 'listrada', 'regata'], casaco: ['nenhum', 'jaqueta', 'avental'], calca: ['calca', 'suspensorio', 'bermuda', 'saia'], sapato: ['botina', 'sapato', 'sandalia'], luva: ['nenhuma', 'semdedo'], chapeu: ['nenhum', 'boina', 'bandana'], capa: ['nenhuma', 'cachecol'], oculos: ['nenhum', 'redondo'] };

const botoes = (m, x, ys, cor, f) => { for (const y of ys) m.add(esf(6, 4), cor, { y, z: (raioEm(x.pf, y) + f) * FUNDO, s: .0125 }, O.tronco, false); };
function camisa(m, x, ap) {
  const [t, c, c2] = ap.camisa, pele = ap.pele, f = .008;
  if (t === 'regata' || t === 'corpete') casca(m, x, .8, t === 'regata' ? 1.2 : 1.14, f, c); else casca(m, x, .8, 1.262, f, c);
  if (t === 'camiseta') { manga(m, x, c, .012, .36); m.add(tor(.16, 6, 14), c2, { y: 1.262, rx: Math.PI / 2, s: .074, sz: .1 }, O.tronco, false); }
  if (t === 'camisa' || t === 'colete' || t === 'listrada' || t === 'babados') {
    const cm = t === 'colete' ? c2 : c; manga(m, x, cm, .01, t === 'listrada' ? .9 : 1, t === 'babados' ? null : esc(cm, .9));
    for (const s of [-1, 1]) m.add(cx(), cm, { x: s * .045, y: 1.262, z: .056, rz: s * .55, rx: -.35, sx: .075, sy: .03, sz: .02 }, O.tronco);
  }
  if (t === 'camisa') botoes(m, x, [1.17, 1.08, .99, .9], c2, f + .004);
  if (t === 'colete') { casca(m, x, .8, 1.18, .019, c); m.add(cx(), c2, { y: 1.17, z: (raioEm(x.pf, 1.17) + .012) * FUNDO, sx: .075, sy: .12, sz: .022, rx: -.12 }, O.tronco, false); botoes(m, x, [1.07, 1.0, .93, .86], '#d9b25a', .022); m.add(cx(), ap.casaco[1] || '#7a2f2a', { y: 1.215, z: .088, sx: .034, sy: .075, sz: .02, rx: -.4 }, O.tronco); }
  if (t === 'listrada') for (let i = 0; i < 5; i++) { const y = .84 + i * .075; m.add(livre(new T.LatheGeometry([0, .5, 1].map((q) => new T.Vector2(raioEm(x.pf, y + .034 * q) + .0125, y + .034 * q)), lados(x.bu ? 26 : 16))), c2, { sz: FUNDO }, O.tronco, false); }
  if (t === 'babados') { for (let i = 0; i < 4; i++) m.add(esf(8, 5), c2, { y: 1.2 - i * .05, z: (raioEm(x.pf, 1.2 - i * .05) + .012) * FUNDO, sx: .062 - i * .008, sy: .028, sz: .03 }, O.tronco); for (const [l, s] of LADOS) m.add(cil(.8, 1.35, 10), c2, { x: s * x.ombro, y: .762, sx: .056, sz: .056, sy: .045 }, O['ant' + l]); }
  if (t === 'corpete') { casca(m, x, .8, 1.06, .016, c2); for (const s of [-1, 1]) m.add(mecha([[s * .075, 1.13, .09], [s * .09, 1.25, .02], [s * .08, 1.16, -.09]], .02, .012, { ponta: 1 }), c, {}, O.tronco); botoes(m, x, [1.02, .97, .92, .87], '#d9b25a', .02); }
  if (t === 'regata') for (const s of [-1, 1]) m.add(mecha(x.novo ? [[s * x.ombro * .4, 1.17, .098], [s * x.ombro * .43, 1.25, .088], [s * x.ombro * .45, 1.292, 0], [s * x.ombro * .43, 1.25, -.088], [s * x.ombro * .4, 1.17, -.098]] : [[s * .085, 1.17, .085], [s * .095, 1.255, .0], [s * .085, 1.17, -.085]], .03, .012, { ponta: 1 }), c, {}, O.tronco);
}
function calca(m, x, ap) {
  const [t, c, c2] = ap.calca;
  casca(m, x, .75, .875, .014, c, { osso: O.quadril });
  if (t === 'calca' || t === 'suspensorio') perna(m, x, c, .008, .95);
  if (t === 'larga') perna(m, x, c, .016, .93, .22);
  if (t === 'bermuda') perna(m, x, c, .02, .56, .1);
  if (t === 'saia') { perna(m, x, c2, .004, 1); saia(m, x, .875, raioEm(x.pf, .87) + .014, .5, .27, c, { barra: c2, ondas: 9 }); }
  if (t === 'saialonga') saia(m, x, .875, raioEm(x.pf, .87) + .014, .1, .33, c, { barra: c2, ondas: 8 });
  // cinto
  m.add(livre(new T.LatheGeometry([new T.Vector2(raioEm(x.pf, .85) + .022, .85), new T.Vector2(raioEm(x.pf, .89) + .022, .89)], lados(16))), t === 'saia' || t === 'saialonga' ? c2 : '#4a2f22', { sz: FUNDO }, O.quadril);
  if (t !== 'saialonga') m.add(cx(), '#d9b25a', { y: .87, z: (raioEm(x.pf, .87) + .024) * FUNDO, sx: .05, sy: .042, sz: .014 }, O.quadril);
  if (t === 'suspensorio') for (const s of [-1, 1]) m.add(mecha([[s * .065, .87, .115], [s * .078, 1.06, .128], [s * .085, 1.235, .04], [s * .07, 1.1, -.125], [s * .03, .87, -.112]], .017, .009, { ponta: 1, seg: 14, barriga: 0 }), c2, {}, O.tronco);
}
function sapato(m, x, ap) {
  const [t, c, c2] = ap.sapato;
  for (const [l, s] of LADOS) {
    const X = s * x.quad, o = O['perna' + l], k = .5 + .5 * x.memb;
    if (t === 'sandalia') { m.add(cil(1, 1, 12), c, { x: X, y: 0, z: .035, sx: .06, sy: .022, sz: .115 }, o); m.add(esf(12, 8), ap.pele, { x: X, y: .045, z: .035, sx: .052, sy: .035, sz: .1 }, o); for (const z of [.075, .0]) m.add(tor(.2, 6, 10, Math.PI), c, { x: X, y: .035, z, sx: .055, sy: .05, sz: .06 }, o); continue; }
    m.add(esf(14, 9), c, { x: X, y: .062, z: .048, sx: .07 * k, sy: .062, sz: .128 }, o); // bico
    m.add(cil(1, 1, 14), esc(c2, .8), { x: X, y: -.002, z: .043, sx: .073 * k, sy: .026, sz: .131 }, o); // sola
    m.add(cxb(), esc(c2, .7), { x: X, y: 0, z: -.045, sx: .085 * k, sy: .035, sz: .06 }, o);
    const alt = t === 'bota' ? .34 : t === 'botina' ? .19 : .1, r = .062 * x.memb + .009;
    m.add(cil(t === 'bota' ? 1.18 : 1.05, 1, 12), c, { x: X, y: .05, sx: r, sz: r * 1.05, sy: alt - .05 }, o);
    if (t !== 'sapato') m.add(cil(1.02, 1.02, 12), c2, { x: X, y: alt - .035, sx: r * (t === 'bota' ? 1.2 : 1.12), sz: r * (t === 'bota' ? 1.26 : 1.18), sy: .045 }, o);
    if (t === 'bota') m.add(cx(), '#d9b25a', { x: X + s * r, y: .13, z: 0, sx: .012, sy: .03, sz: .035 }, o);
    if (t === 'botina') for (const y of [.09, .125]) m.add(cx(), c2, { x: X, y, z: r * 1.08, sx: .045, sy: .009, sz: .012 }, o, false);
  }
}
function maos(m, x, ap) {
  const [t, c] = ap.luva;
  for (const [l, s] of LADOS) {
    const X = s * x.ombro, o = O['ant' + l], p = t === 'nenhuma' ? ap.pele : c, k = .5 + .5 * x.memb, ded = t === 'semdedo' ? ap.pele : p;
    m.add(esf(12, 8), p, { x: X, y: .722, z: .004, sx: .045 * k, sy: .05 * k, sz: .052 * k }, o); m.add(esf(10, 7), ded, { x: X, y: .684, z: .012, sx: .038 * k, sy: .038 * k, sz: .047 * k }, o); m.add(esf(8, 6), ded, { x: X - s * .02, y: .715, z: .05, sx: .017, sy: .03, sz: .019, rx: -.4 }, o);
    if (t !== 'nenhuma') m.add(cil(1.12, 1, 10), esc(c, .85), { x: X, y: .752, sx: .05 * x.memb, sz: .05 * x.memb, sy: t === 'longa' ? .16 : .04 }, o);
  }
}
function casaco(m, x, ap) {
  const [t, c, c2] = ap.casaco, cob = !!ap.armadura?.peitoral; if (t === 'nenhum' || (cob && (t === 'poncho' || t === 'avental'))) return; const f = .028;
  if (t === 'avental') { m.add(livre(painel(x, .56, 1.12, .9, .03)), c, {}, (X, Y) => [O.quadril, O.tronco, Y < .85 ? 1 : 0]); for (const s of [-1, 1]) m.add(mecha([[s * .06, 1.1, .125], [s * .06, 1.25, .06], [s * .03, 1.27, -.05]], .012, .008, { ponta: 1 }), c2, {}, O.tronco); m.add(cx(), c2, { y: .74, z: .155, sx: .13, sy: .09, sz: .012, rx: .04 }, O.quadril); return; }
  if (t === 'poncho') { saiaPoncho(m, x, c, c2); return; }
  const longo = t === 'sobretudo', y0 = t === 'jaqueta' ? .845 : .84;
  // corpo aberto na frente
  const pts = [], n = x.bu ? 14 : 9; if (!cob) for (let i = 0; i <= n; i++) { const y = y0 + (1.255 - y0) * i / n; pts.push(new T.Vector2(raioEm(x.pf, y) + f, y)); }
  const ab = t === 'jaqueta' ? .42 : .34; if (!cob) m.add(livre(espessa(new T.LatheGeometry(pts, lados(x.bu ? 28 : 20), ab, Math.PI * 2 - ab * 2))), c, { sz: FUNDO }, O.tronco);
  manga(m, x, c, .022, 1, c2);
  if (!cob) for (const s of [-1, 1]) { m.add(cx(), c2, { x: s * .075, y: 1.16, z: (raioEm(x.pf, 1.16) + f) * FUNDO * .93, rz: s * -.32, ry: s * .42, rx: -.12, sx: .055, sy: .16, sz: .016 }, O.tronco); m.add(cx(), c, { x: s * .055, y: 1.272, z: .035, rz: s * .5, sx: .08, sy: .05, sz: .09 }, O.tronco); }
  if (longo) { saia(m, x, .87, raioEm(x.pf, .87) + f, .36, .27, c, { aberta: .36, barra: null }); if (!cob) for (const s of [-1, 1]) for (const y of [1.02, .93]) m.add(esf(6, 4), '#d9b25a', { x: s * .066, y, z: (raioEm(x.pf, y) + f + .006) * FUNDO * .95, s: .015 }, O.tronco, false); if (!cob) m.add(cx(), c2, { y: .9, z: -(raioEm(x.pf, .9) + f + .004) * FUNDO, sx: .13, sy: .03, sz: .012 }, O.tronco); }
  if (t === 'fraque') saia(m, x, .87, raioEm(x.pf, .87) + f, .42, .2, c, { aberta: 1.75 });
  if (t === 'jaqueta' && !cob) m.add(livre(espessa(new T.LatheGeometry([new T.Vector2(raioEm(x.pf, .845) + f + .006, .84), new T.Vector2(raioEm(x.pf, .885) + f + .006, .885)], lados(20), ab, Math.PI * 2 - ab * 2))), c2, { sz: FUNDO }, O.tronco);
}
/** dá a volta por dentro, para a peça aberta não ficar invisível vista de trás */
function espessa(g, e = .012) {
  const a = g.attributes.position, n = g.attributes.normal, q = a.count, p = [], idx = [];
  for (let i = 0; i < q; i++) p.push(a.getX(i), a.getY(i), a.getZ(i));
  for (let i = 0; i < q; i++) p.push(a.getX(i) - n.getX(i) * e, a.getY(i), a.getZ(i) - n.getZ(i) * e);
  const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) idx.push(ix[i], ix[i + 1], ix[i + 2], ix[i] + q, ix[i + 2] + q, ix[i + 1] + q);
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); o.setIndex(idx); o.computeVertexNormals(); return o;
}
/** busto: empurra a frente do tronco de todas as camadas de roupa juntas, então nada atravessa nada */
export const BUSTOS = { nenhum: 0, pequeno: .024, medio: .038, grande: .052 };
/** o tamanho escolhido vale dentro do tipo de corpo de cada raça */
const BUSTO_RACA = { elfo: 1.2, humano: 1, lagarto: .72, anao: .55, goblin: 0 };
const bustoDe = (ap) => ((ap.escala || 1) < 1 ? 0 : (BUSTOS[ap.busto] ?? (ap.silhueta === 'curva' ? BUSTOS.medio : 0)) * (BUSTO_RACA[ap.raca] ?? 1));
function busto(m, x) {
  const { pos, nor, nc, osso } = m, k = .052 * x.om, sx = .047, y0 = 1.095;
  for (let i = 0; i < m.v; i++) {
    const w = (osso[i * 3] === O.tronco ? osso[i * 3 + 2] : 0) + (osso[i * 3 + 1] === O.tronco ? 1 - osso[i * 3 + 2] : 0), X = pos[i * 3], Y = pos[i * 3 + 1], Z = pos[i * 3 + 2]; if (w <= 0 || Z < .01 || Y < .93 || Y > 1.27) continue;
    const sy = Y > y0 ? .068 : .046, a = Math.exp(-(((X - k) / sx) ** 2)), b = Math.exp(-(((X + k) / sx) ** 2)), v = Math.exp(-(((Y - y0) / sy) ** 2)), q = x.bu * w * Math.min(1, (Z - .01) / .05), f = q * (a + b) * v, fx = q * v * -2 / (sx * sx) * (a * (X - k) + b * (X + k)), fy = f * -2 * (Y - y0) / (sy * sy) * (Y < y0 ? .5 : 1); // embaixo a sombra é mais suave, para não virar mancha
    pos[i * 3 + 2] = Z + f; for (const n of [nor, nc]) { const nz = n[i * 3 + 2], l0 = Math.hypot(n[i * 3], n[i * 3 + 1], nz), nx = n[i * 3] - fx * nz, ny = n[i * 3 + 1] - fy * nz, l = l0 / (Math.hypot(nx, ny, nz) || 1); n[i * 3] = nx * l; n[i * 3 + 1] = ny * l; n[i * 3 + 2] = nz * l; }
  }
}
function painel(x, y0, y1, larg, f) { const p = [], N = 8, L = 8; for (let i = 0; i <= L; i++) { const y = y0 + (y1 - y0) * i / L, r = raioEm(x.pf, Math.max(.8, y)) + f + (y < .8 ? (.8 - y) * .28 : 0), w = y > .95 ? larg * .72 : larg; for (let j = 0; j <= N; j++) { const a = -w + 2 * w * j / N; p.push(Math.sin(a) * r, y, Math.cos(a) * r * FUNDO + .01); } } const idx = []; for (let i = 0; i < L; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j; idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return espessa(g); }
function saiaPoncho(m, x, c, c2) {
  const g = espessa(new T.LatheGeometry([[.33, .82], [.3245, .8595], [.3244, .8605], [.316, .8995], [.3159, .9005], [.309, .9345], [.3088, .9355], [.27, 1.05], [.225, 1.16], [.15, 1.25], [.08, 1.285]].map((p) => new T.Vector2(p[0], p[1])), 22)), b = corLin(c2), k = corLin(c);
  m.add(livre(g), (X, Y) => (Y < .86 || (Y > .9 && Y < .935) ? b : k), { sz: .8 }, (X, Y) => { const t = Math.min(.75, Math.max(0, (1.2 - Y) / .35) * Math.min(1, Math.abs(X) / .2)); return [X > 0 ? O.bracoE : O.bracoD, O.tronco, t * .6]; });
}
function chapeu(m, ap) {
  const [t, c, c2] = ap.chapeu; if (t === 'nenhum') return;
  m.dentro({ y: CY }, () => {
    const A = (g, cor, o, l) => m.add(g, cor, o, O.cabeca, l);
    if (t === 'boina') { A(esf(16, 10), c, { y: .165, z: -.015, x: .015, rz: -.1, rx: -.1, sx: .285, sy: .115, sz: .285 }); A(esf(14, 6), esc(c, .82), { y: .12, z: .19, rx: .2, sx: .165, sy: .018, sz: .12 }); A(esf(6, 5), c2, { y: .28, x: .03, s: .025 }); }
    if (t === 'coco') { A(cil(1, 1.04, 18), c, { y: .13, sx: .24, sz: .245, sy: .07 }); A(esf(18, 10), c, { y: .195, sx: .242, sy: .15, sz: .246 }); A(torno('aba', [[.0, 0], [1.42, .02], [1.5, .1], [1.44, .12], [1, .06], [0, .05]], 22), c, { y: .115, s: .232, sy: .3 }); A(cil(1, 1, 18), c2, { y: .135, sx: .249, sz: .254, sy: .05 }, false); }
    if (t === 'cartola') { A(cil(1.08, .95, 18), c, { y: .14, sx: .232, sz: .238, sy: .33 }); A(torno('aba2', [[0, 0], [1.5, .03], [1.6, .16], [1.52, .17], [1, .06], [0, .05]], 22), c, { y: .12, s: .232, sy: .3 }); A(cil(1, .985, 18), c2, { y: .15, sx: .238, sz: .244, sy: .06 }, false); }
    if (t === 'palha') { A(esf(16, 9), c, { y: .16, sx: .25, sy: .15, sz: .255 }); A(torno('aba3', [[0, 0], [1.6, -.12], [2.05, -.1], [2.02, -.03], [1, .1], [0, .1]], 24), c, { y: .155, s: .22, sy: .32 }); A(cil(1, 1.02, 16), c2, { y: .155, sx: .254, sz: .26, sy: .045 }, false); }
    if (t === 'pluma') { A(esf(16, 9), c, { y: .165, sx: .247, sy: .17, sz: .252 }); A(torno('aba4', [[0, 0], [1.5, .04], [1.95, .22], [1.9, .3], [1, .1], [0, .1]], 24), c, { y: .14, s: .225, sy: .34, rz: -.07 }); A(cil(1, 1.02, 16), c2, { y: .15, sx: .251, sz: .257, sy: .055 }, false); A(esf(8, 6), '#d9b25a', { x: .235, y: .18, z: .07, s: .034 }); for (const [w, l, dy, q] of [[.06, 1, 0, c2], [.045, .8, -.035, '#f3ead2']]) A(mecha([[.235, .18 + dy, .07], [.33, .33 + dy, -.02], [.33, .43 * l + dy, -.2], [.24, .4 * l + dy, -.38 * l]], w, .018, { ponta: .3, seg: 9, barriga: .75 }), q, {}); }
    if (t === 'oculos') { const v = volume(ap) + .004, k = 1 + v / .235; A(tor(.075, 6, 26), '#4a2f22', { y: .115, z: -.006, rx: Math.PI / 2 + .22, sx: .222 * k, sy: .226 * k, sz: .3 }); for (const s of [-1, 1]) { const o = { x: s * .078, ry: s * .3 }; A(cil(1, 1, 14), c, { ...o, y: .135, z: .172 + v, rx: 1.2, sx: .067, sz: .067, sy: .055 }); A(cil(1, 1, 14), c2, { ...o, x: s * .082, y: .153, z: .215 + v, rx: 1.2, sx: .05, sz: .05, sy: .022 }, false); } A(cx(), c, { y: .15, z: .216 + v, sx: .05, sy: .018, sz: .03 }); }
    if (t === 'bandana') { A(livre(new T.SphereGeometry(1, lados(20), lados(8), 0, Math.PI * 2, 0, Math.PI * .42)), c, { rx: -.22, y: .015, sx: .247, sy: .272, sz: .25 }); A(tor(.12, 6, 22), c2, { y: .09, rx: Math.PI / 2 - .22, sx: .238, sy: .243, sz: .2 }); m.add(mecha([[.0, .03, -.24], [.06, -.05, -.3], [.05, -.17, -.3]], .035, .012, { ponta: .6 }), c, {}, O.cabelo1); m.add(mecha([[.0, .03, -.24], [-.05, -.06, -.29], [-.07, -.2, -.28]], .035, .012, { ponta: .6 }), c, {}, O.cabelo1); }
  });
}
function capa(m, x, ap) {
  const [t, c, c2] = ap.capa; if (t === 'nenhuma') return;
  if (t === 'cachecol') { m.add(tor(.42, 9, 18), c, { y: 1.272, z: .005, rx: Math.PI / 2 + .12, sx: .105, sy: .095, sz: .13 }, O.tronco); m.add(mecha([[.05, 1.26, -.08], [.08, 1.14, -.19], [.09, .9, -.2]], .05, .02, { ponta: .9, barriga: .1 }), c, {}, (X, Y) => [Y > 1.1 ? O.capa1 : O.capa2, O.tronco, Y > 1.22 ? .3 : 1]); m.add(cx(), c2, { x: .09, y: .9, z: -.2, sx: .1, sy: .035, sz: .03 }, O.capa2); return; }
  const fim = t === 'curta' ? .72 : .24, p = [], N = 12, L = 9, idx = [];
  for (let i = 0; i <= L; i++) { const kb = 1 - .07 / (1.25 - fim), k = i === L ? 1 : i === L - 1 ? kb + .0005 : i === L - 2 ? kb - .0005 : i / (L - 2) * (kb - .0005), y = 1.25 + (fim - 1.25) * k, ab = 1.25 + .1 * k, r = .15 * x.om + .045 + .15 * Math.pow(k, .8) * (t === 'curta' ? .75 : 1); for (let j = 0; j <= N; j++) { const a = Math.PI - ab + 2 * ab * j / N; p.push(Math.sin(a) * r * 1.05, y, Math.cos(a) * r * .85 - .01 - Math.abs(Math.sin(j * 1.9)) * .014 * k); } }
  for (let i = 0; i < L; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j; idx.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); const b = corLin(c2), k = corLin(c), ouro = corLin('#d9b25a'), dois = t === 'bordada';
  m.add(livre(espessa(g, .014)), (X, Y) => (dois ? (Y < fim + .07 || (Y < fim + .13 && Math.abs(Math.sin(X * 34)) > .72) || Math.abs(X) < .012 ? ouro : X < 0 ? b : k) : Y < fim + .07 ? b : k), {}, (X, Y) => { const q = (1.25 - Y) / (1.25 - fim); return q < .45 ? [O.capa1, O.tronco, Math.min(1, q * 3)] : [O.capa2, O.capa1, (q - .45) / .55]; });
  m.add(tor(.3, 7, 16), c, { y: 1.262, rx: Math.PI / 2 + .1, sx: .1 * x.om, sy: .088, sz: .1 }, O.tronco); m.add(esf(8, 6), '#d9b25a', { y: 1.235, z: .105, s: .024 }, O.tronco);
}
function oculos(m, ap) {
  const t = ap.oculos?.[0]; if (!t || t === 'nenhum') return; const c = ap.oculos[1] || '#3a2a20';
  m.dentro({ y: CY }, () => {
    if (t === 'redondo') { for (const s of [-1, 1]) { m.add(tor(.12, 6, 18), c, { x: s * .083, y: -.034, z: .222, ry: s * .32, s: .056 }, O.cabeca, false); m.add(mecha([[s * .14, -.03, .2], [s * .215, -.02, .08], [s * .22, -.02, -.02]], .008, .008, { ponta: 1 }), c, {}, O.cabeca, false); } m.add(cx(), c, { y: -.03, z: .236, sx: .05, sy: .01, sz: .01 }, O.cabeca, false); }
    if (t === 'monoculo') { m.add(tor(.14, 6, 18), '#d9b25a', { x: .083, y: -.034, z: .223, ry: .32, s: .058 }, O.cabeca, false); m.add(mecha([[.135, -.05, .2], [.16, -.15, .16], [.12, -.26, .1]], .006, .006, { ponta: 1 }), '#d9b25a', {}, O.cabeca, false); }
    if (t === 'tapaolho') { m.add(esf(12, 8), c, { x: -.083, y: -.034, z: .2, sx: .062, sy: .062, sz: .035, ry: -.32 }, O.cabeca); m.add(tor(.03, 5, 26), c, { y: .02, rx: Math.PI / 2, ry: .22, sx: .232, sy: .236, sz: .4 }, O.cabeca, false); }
  });
}

/* ---------- raças ---------- */
function cabeca(m, ap) {
  const g = new T.SphereGeometry(1, lados(24, 14), lados(18, 11)), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { let x = a.getX(i), y = a.getY(i), z = a.getZ(i); const q = Math.max(0, -y); x *= 1 - FORMA.queixo * Math.pow(q, 1.7); z *= z > 0 ? 1 - .1 * q * q : 1; a.setXYZ(i, x * HX, y * HY, z * HZ); }
  g.computeVertexNormals(); const v = livre(g), p2 = corLin(ap.pele2 || esc(ap.pele, 1.25)), p1 = corLin(ap.pele);
  m.add(v, ap.lagarto ? (x, y, z) => (y < -.04 && z > .02 ? p2 : p1) : ap.pele, { y: CY }, O.cabeca);
  m.add(cil(1, 1.1, 10), ap.pele, { y: 1.22, sx: .056 * (ap.pescoco || 1), sz: .056 * (ap.pescoco || 1), sy: .1 }, O.tronco);
  if (ap.raca === 'lagarto') {
    const fo = ap.traco ? [.108, .07, .215, .165, .07] : [.13, .082, .15, .2, 0], ch = ap.traco === 'm' ? .55 : ap.traco ? 1.15 : 1; m.add(esf(14, 10), (x, y) => (y < -.25 ? p2 : p1), { y: CY - .095, z: .17, sx: fo[0], sy: fo[1], sz: fo[2] }, O.cabeca); m.add(cx(), '#2a1a24', { y: CY - .125, z: .235 + fo[4] * .32, sx: fo[3], sy: .008, sz: .13 + fo[4] * .5 }, O.cabeca, false);
    const E = ESPECIES[ap.especie]; if (E) { if (ap.especie !== 'komodo') for (const s of [-1, 1]) m.add(esf(6, 4), '#2a1a24', { x: s * .04, y: CY - .05, z: .305 + fo[4] * .68, s: .011 }, O.cabeca, false); E(m, ap, O, CY); }
    else for (const s of [-1, 1]) { m.add(esf(6, 4), '#2a1a24', { x: s * .04, y: CY - .05, z: .305 + fo[4] * .68, s: .011 }, O.cabeca, false); m.add(mecha([[s * .12, CY + .18, -.02], [s * (.12 + .05 * ch), CY + .18 + .09 * ch, -.02 - .1 * ch], [s * (.12 + .04 * ch), CY + .18 + .18 * ch, -.02 - .25 * ch]], .045 * (.5 + .5 * ch), .04 * (.5 + .5 * ch)), ap.corChifre || '#e2d3b0', {}, O.cabeca); for (const k of [0, 1, 2]) m.add(mecha([[s * .2, CY - .02 - k * .06, -.02], [s * .27, CY - .02 - k * .07, -.08], [s * .3, CY - .01 - k * .08, -.16]], .035, .016), ap.corCabelo, {}, O.cabeca); }
    if (!E) for (let i = 0; i < 6; i++) { const t = -.35 + i * .42; m.add(mecha([[0, CY + Math.cos(t) * .22, -Math.sin(t) * .2], [0, CY + Math.cos(t) * .3, -Math.sin(t) * .28 - .03], [0, CY + Math.cos(t) * .33, -Math.sin(t) * .33 - .09]], .018, .05, { fora: [0, CY, -9] }), ap.corCabelo, {}, O.cabeca); }
    const [cg, cp] = CAUDA[ap.especie] || [.1, [[0, .84, -.08], [0, .7, -.26], [0, .42, -.42], [0, .16, -.62], [0, .12, -.86]]]; m.add(mecha(cp, cg, cg, { seg: ap.especie === 'camaleao' ? 20 : 12, lados: 9, barriga: ap.especie === 'gecko' ? .7 : .15 }), ap.pele, {}, (X, Y, Z) => (Z > -.3 ? [O.rabo1, O.quadril, Math.min(1, (-Z - .05) * 5)] : [O.rabo2, O.rabo1, Math.min(1, (-Z - .3) * 4)]));
    return;
  }
  const f = ap.raca === 'elfo' ? 1 : ap.raca === 'goblin' ? 2 : 0;
  for (const s of [-1, 1]) {
    if (f === 0 && COBRE.has(ap.cabelo)) continue; if (f === 0) m.add(esf(10, 7), ap.pele, { x: s * .222, y: CY - .035, z: -.005, sx: .028, sy: .052, sz: .036, rz: s * -.12 }, O.cabeca);
    else if (f === 1) m.add(mecha([[s * .205, CY - .06, .01], [s * .28, CY + .0, -.05], [s * .37, CY + .1, -.12]], .05, .02, { barriga: .5 }), ap.pele, {}, O.cabeca);
    else m.add(mecha([[s * .19, CY - .05, .0], [s * .33, CY - .01, -.03], [s * .47, CY + .03, -.1]], .075, .024, { barriga: .6 }), ap.pele, {}, O.cabeca);
  }
  if (ap.traco === 'h' && ap.raca === 'anao' && !ap.narigao) m.add(mecha([[0, CY - .03, .205], [0, CY - .055, .25], [0, CY - .09, .262]], .034, .032, { ponta: .8 }), ap.pele, {}, O.cabeca);
  if (ap.narigao) m.add(mecha([[0, CY - .02, .2], [0, CY - .045, .27], [0, CY - .1, .315]], .035, .034, { ponta: .75 }), ap.pele, {}, O.cabeca);
  if (ap.raca === 'goblin') for (const s of [-1, 1]) m.add(mecha([[s * .05, CY - .14, .19], [s * .055, CY - .1, .215], [s * .055, CY - .075, .215]], .013, .013), '#f0e6c8', {}, O.cabeca);
}
/** pele que aparece quando a roupa é curta */
function pele(m, x, ap) {
  casca(m, x, .76, 1.265, -.004, ap.pele); manga(m, x, ap.pele, -.002, 1);
  if (['bermuda', 'saialonga'].includes(ap.calca[0]) || ap.sapato[0] === 'sandalia') perna(m, x, ap.pele, -.004, 1);
}
const gRostos = new Map();
function geoRosto() {
  const Q = FORMA.queixo; if (gRostos.has(Q)) return gRostos.get(Q); let gRosto; const N = 18, L = 18, p = [], u = [], idx = [], W = .2;
  for (let i = 0; i <= L; i++) for (let j = 0; j <= N; j++) { const x = -W + 2 * W * j / N, y = -.2 + .38 * i / L; const q = Math.max(0, -y / HY), kx = HX * (1 - Q * Math.pow(q, 1.7)), t = Math.max(0, 1 - (x / kx) ** 2 - (y / HY) ** 2); p.push(x, y, HZ * (1 - .1 * q * q) * Math.sqrt(t) + .0035); u.push(x / (2 * W) + .5, (y + .2) / .4); }
  for (let i = 0; i < L; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, ok = [a, a + 1, a + N + 1, a + N + 2].every((k) => p[k * 3 + 2] > .03); if (ok) idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
  gRosto = new T.BufferGeometry(); gRosto.setAttribute('position', new T.Float32BufferAttribute(p, 3)); gRosto.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); gRosto.setIndex(idx); gRosto.computeVertexNormals(); gRostos.set(Q, gRosto); return gRosto;
}

export const PADRAO = () => ({
  raca: 'humano', corpo: 2, altura: 'media', porte: 'medio', silhueta: 'reta', pele: '#e8b48c', cabelo: 'bagunçado', corCabelo: '#6b3a24', mecha: 'nenhuma', barba: 'nenhuma', corBarba: null,
  olhos: 'vivo', corOlhos: '#4f8a5b', cilios: false, sobrancelha: 'fina', boca: 'sorriso', marca: 'nenhuma', corMana: '#3fb7d6',
  camisa: ['camisa', '#efe6d2', '#8a5a3a'], casaco: ['jaqueta', '#6d3b34', '#caa26a'], calca: ['calca', '#4b4a5c', '#2f2c3a'], sapato: ['botina', '#5b3a28', '#3a2720'], luva: ['nenhuma', '#5b3a28'], chapeu: ['nenhum', '#4b4a5c', '#caa26a'], capa: ['nenhuma', '#9c3b30', '#e0b766'], oculos: ['nenhum', '#3a2a20'],
});

/** monta a pessoa e devolve o objeto com ossos, rosto e mãos para segurar coisas */
function coroa(m) { m.dentro({ y: CY }, () => { m.add(cil(1.06, 1, 16), '#d9b25a', { y: .17, sx: .235, sz: .225, sy: .075 }, O.cabeca); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; m.add(cil(0, 1, 5), '#d9b25a', { x: Math.sin(a) * .235, z: Math.cos(a) * .225, y: .24, sx: .042, sz: .042, sy: .1 }, O.cabeca); if (i % 2 === 0) m.add(esf(6, 5), '#c8452f', { x: Math.sin(a) * .246, z: Math.cos(a) * .236, y: .205, s: .02 }, O.cabeca, false); } }); }
const REPETE = new Map();
export function criarPessoa(ap0, op = {}) { const g = pessoaAosPoucos(ap0, op); let n; do n = g.next(); while (!n.done); return n.value; }
/** de pé, a frente da saia vai com a perna que avança e as costas com a que fica: a perna nunca fura o pano */
function rodada(g, saias) {
  const { skinIndex: si, skinWeight: sw } = g.corpo.attributes;
  for (const [v0, c] of saias) for (let i = 0; i < c.length / 6; i++) { const solto = c[i * 6 + 4], fr = c[i * 6 + 5]; si.setXYZW(v0 + i, O.saiaF, O.saiaT, O.quadril, 0); sw.setXYZW(v0 + i, solto * fr, solto * (1 - fr), 1 - solto, 0); }
}
function noColo(g, saias) {
  const p = g.corpo.attributes.position.clone(), si = g.corpo.attributes.skinIndex.clone(), sw = g.corpo.attributes.skinWeight.clone(), corpo = new T.BufferGeometry(), linha = new T.BufferGeometry();
  for (const [v0, c] of saias) for (let i = 0; i < c.length / 6; i++) { const v = v0 + i, [X, Y, Z, can, solto] = c.slice(i * 6, i * 6 + 5), e = X > 0; p.setXYZ(v, X, Y, Z); si.setXYZW(v, e ? O.coxaE : O.coxaD, e ? O.pernaE : O.pernaD, O.quadril, 0); sw.setXYZW(v, solto * (1 - can), solto * can, 1 - solto, 0); }
  for (const [n, o] of [[corpo, g.corpo], [linha, g.linha]]) { for (const k in o.attributes) n.setAttribute(k, o.attributes[k]); n.setAttribute('position', p); n.setAttribute('skinIndex', si); n.setAttribute('skinWeight', sw); n.setIndex(o.index); n.boundingSphere = o.boundingSphere; }
  return { corpo, linha };
}
/** a mesma pessoa, um pedaço por vez: no meio da rua, montar alguém inteiro num quadro só daria um tranco */
export function* pessoaAosPoucos(ap0, op = {}) {
  const g = fazPessoa(ap0, op); let q = .3; for (;;) { const a = FORMA.queixo; let n; FORMA.queixo = q; try { n = op.leve ? comMenos(.62, () => g.next()) : g.next(); } finally { q = FORMA.queixo; FORMA.queixo = a; } if (n.done) return n.value; yield; }
}
function* fazPessoa(ap0, { detalhe = 256, repete = false, leve = false } = {}) {
  const ap = { ...PADRAO(), ...ap0 }; ap.lagarto = ap.raca === 'lagarto'; const nv = ap.corpo === 2 && !ap.escala && ap.raca !== 'goblin' ? medidas(ap) : null; FORMA.queixo = nv ? nv.c.queixo : .3; if (nv) { ap.pescoco = nv.pescoco; ap.traco = nv.novo; } const [om, me] = PORTES[ap.porte] || PORTES.medio;
  const x = nv ? { ...nv, bu: bustoDe(ap) } : { pf: perfil(ap), om, memb: me * (ap.silhueta === 'curva' ? .9 : 1), ombro: (ap.silhueta === 'curva' ? .165 : .188) * (.4 + .6 * om), quad: .082 * (.5 + .5 * om) + (ap.silhueta === 'curva' ? .004 : 0), bu: bustoDe(ap) }, ar = ap.armadura || {}; porBaixo(ap, ar);
  const chv = repete ? JSON.stringify(ap) + leve : null, ja = chv && REPETE.get(chv), m = new Montador({ ossos: true }), temCh = !['nenhum', 'oculos'].includes(ap.chapeu[0]) || (ar.elmo && !ABERTO.has(ar.elmo));
  if (!ja) { cabeca(m, ap); pele(m, x, ap); yield; calca(m, x, ap); sapato(m, x, ap); yield; camisa(m, x, ap); maos(m, x, ap); yield; casaco(m, x, ap); capa(m, x, ap); yield; if (!ap.lagarto) { if (ar.elmo && !ABERTO.has(ar.elmo)) cabeloSobElmo(m, ap, O, CY, esc); else cabelo(m, ap, temCh, O, esc); barba(m, ap, O); } yield; if (!ar.elmo) chapeu(m, ap); oculos(m, ap); if (ap.coroa) coroa(m); const U = { espessa, raioEm, casca, painel: (...a) => livre(painel(...a)), volume }; if (ar.elmo) elmo(m, ap, ar.elmo, O, CY, U); if (ar.peitoral) peitoral(m, x, ar.peitoral, O, U); if (ar.bracos) bracos(m, x, ar.bracos, O); if (ar.grevas) grevas(m, x, ar.grevas, O); if (x.bu) busto(m, x); yield; }
  // esqueleto
  const rep = { quadril: [0, .84, 0], tronco: [0, .88, 0], cabeca: [0, 1.29, 0], bracoE: [x.ombro, 1.2, 0], antE: [x.ombro, .96, 0], bracoD: [-x.ombro, 1.2, 0], antD: [-x.ombro, .96, 0], coxaE: [x.quad, .79, 0], pernaE: [x.quad, .43, 0], coxaD: [-x.quad, .79, 0], pernaD: [-x.quad, .43, 0], capa1: [0, 1.25, -.1], capa2: [0, .85, -.18], cabelo1: [0, 1.5, -.22], cabelo2: [0, 1.28, -.26], rabo1: [0, .82, -.1], rabo2: [0, .52, -.36], saiaF: [0, .79, 0], saiaT: [0, .79, 0] };
  const ossos = {}, lista = OSSOS.map((n) => { const b = new T.Bone(); b.name = n; ossos[n] = b; return b; });
  for (const n of OSSOS) { const p = rep[n], q = PAI[n] ? rep[PAI[n]] : [0, 0, 0]; ossos[n].position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (PAI[n]) ossos[PAI[n]].add(ossos[n]); }
  const raiz = soSeVisto(new T.Group()), corpo = new T.Group(); raiz.add(corpo); corpo.add(ossos.quadril); corpo.updateMatrixWorld(true);
  const esq = new T.Skeleton(lista), g = ja ? ja.g : m.geometrias(), saias = ja ? ja.saias : m.saias; if (!ja && saias) rodada(g, saias); const esfera = new T.Sphere(new T.Vector3(0, .9, 0), 1.5); yield;
  const malha = new T.SkinnedMesh(g.corpo, matPessoa), linha = new T.SkinnedMesh(g.linha, criarContorno({ esp: 1.05 }));
  for (const k of [malha, linha]) { corpo.add(k); k.bind(esq, new T.Matrix4()); k.boundingSphere = esfera; }
  malha.castShadow = true; malha.receiveShadow = true;
  const tex = ja ? ja.tex.clone() : texturaRosto(ap, detalhe); if (chv && !ja) REPETE.set(chv, { g, tex, saias }); const rosto = new T.Mesh(geoRosto(), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); rosto.position.y = CY - 1.29; rosto.renderOrder = 1; ossos.cabeca.add(rosto); ossos.cabeca.scale.setScalar(1.13);
  const mao = (l) => { const h = new T.Group(); h.position.set(0, -.255, .012); ossos['ant' + l].add(h); return h; };
  const costas = new T.Group(); costas.position.set(0, .22, -.17); ossos.tronco.add(costas);
  const alt = ALTURAS[ap.altura] || 1; let e = [alt, alt, alt];
  if (ap.raca === 'anao') { e = [.92, .74, .92]; ossos.cabeca.scale.set(1.04, 1.28, 1.04); }
  if (ap.raca === 'goblin') { e = [.72, .66, .72]; ossos.cabeca.scale.set(1.16, 1.24, 1.16); }
  if (ap.raca === 'elfo') e = [.97, 1.06, .97]; if (ap.raca === 'lagarto') e = [1.08, 1.08, 1.08]; if (ap.escala) e = e.map((v) => v * ap.escala);
  if (nv) { const k = alt; e = [nv.c.larg * k, nv.c.alto * k, nv.c.larg * k]; ossos.cabeca.scale.set(nv.c.cab / nv.c.larg, nv.c.cab / nv.c.alto, nv.c.cab / nv.c.larg); }
  corpo.scale.set(...e); FORMA.queixo = .3;
  const P = { ap, raiz, corpo, ossos, malha, linha, rosto, tex, maoD: mao('D'), maoE: mao('E'), costas, altura: 1.76 * e[1], base: rep, expr: 'normal', pisca: 1 + Math.random() * 3,
    expressao(n) { if (P.expr !== n) { P.expr = n; tex.offset.x = EXPRESSOES.indexOf(n) * .25; } },
    saiao: !!saias && ['saialonga'].includes(ap.calca[0]), rodado: !!saias, barra: ap.calca[0] === 'saialonga' ? 1 : ['sobretudo', 'poncho'].includes(ap.casaco[0]) ? .25 : 0, // quanto a barra desce abaixo do joelho
    /** saia e aba de casaco têm outra forma para quem está sentado; só é feita na primeira vez que a pessoa senta */
    senta(sim) { if (!saias || P.sentou === sim) return; P.sentou = sim; if (sim) P.noColo ||= noColo(g, saias); const q = sim ? P.noColo : g; malha.geometry = q.corpo; linha.geometry = q.linha; },
    soltar() { P.noColo?.corpo.dispose(); P.noColo?.linha.dispose(); raiz.removeFromParent(); if (!chv) { g.corpo.dispose(); g.linha.dispose(); tex.dispose(); } else if (ja) tex.dispose(); rosto.material.dispose(); esq.dispose(); } };
  return P;
}

/* ---------- armas e ferramentas ---------- */
const NIVEL = { 0: ['#9a7350', '#6d4a32'], 1: ['#a9a7b0', '#5b4030'], 2: ['#d5dbe6', '#7a2f2a'], 3: ['#f0f4ff', '#3a3560'], 4: ['#dff2ff', '#2f5a4c'], 5: ['#eef7ff', '#24386e'], 6: ['#22222f', '#17161f'] };
/** o que só a arma do Ferreiro Divino tem: asas de prata na guarda, veio aceso no metal e esmeraldas do gelo */
function mithrilNa(A, tipo, me, or, br) {
  const P = '#a9d0ee', asa = (y, w, h, e = .02) => { for (const s of [-1, 1]) for (const k of [0, 1, 2]) A(mecha([[s * .03, y, 0], [s * w * (.62 - k * .13), y + h * (.16 + k * .2), 0], [s * w * (1 - k * .2), y + h * (.62 + k * .22), 0]], e * 1.7, e, { ponta: .08 }), k % 2 ? P : me, {}); }, gema = (x, y, z, s) => { A(ico(0), br, { x, y, z, sx: s * .8, sy: s * 1.3, sz: s * .8 }, false); };
  if (tipo === 'espada') { asa(.1, .27, .26); A(cx(), P, { y: .4, sx: .03, sy: .52, sz: .023 }, false); for (const q of [-1, 1]) gema(0, .115, q * .034, .036); gema(0, -.115, 0, .036); for (const s of [-1, 1]) A(mecha([[s * .036, .2, 0], [s * .062, .44, 0], [s * .03, .74, 0]], .014, .012, { ponta: .1 }), P, {}); }
  if (tipo === 'martelo') { for (const s of [-1, 1]) { A(mecha([[s * .2, 1.04, 0], [s * .46, 1.2, 0], [s * .5, 1.46, 0]], .06, .05, { ponta: .06 }), me, {}); A(mecha([[s * .2, .64, 0], [s * .4, .56, 0], [s * .46, .38, 0]], .045, .04, { ponta: .06 }), P, {}); gema(s * .36, .84, 0, .1); } A(cil(0, 1, 6), P, { y: 1.02, sx: .09, sz: .09, sy: .32 }); A(cx(), P, { y: .84, sx: .5, sy: .07, sz: .4 }, false); }
  if (tipo === 'cajado') { asa(.8, .3, .4, .024); A(tor(.1, 6, 20), P, { y: .93, s: .17 }); for (let i = 0; i < 4; i++) A(tor(.3, 5, 12), i % 2 ? or : P, { y: -.3 + i * .26, rx: Math.PI / 2, s: .03 }); gema(0, .93, 0, .13); for (const s of [-1, 1]) gema(s * .17, .93, 0, .034); }
}
/** adamantina: metal preto com fio de prata, moldura de ouro e o cristal azul rachando por dentro */
function adamantinaNa(A, tipo, me, or, br) {
  const P2 = '#34344c', FIO = '#cfd8f0', LUZ = '#c4e2ff', M = (p, w, e, cor, o = {}) => A(mecha(p, w, e, { ponta: .05, ...o }), cor, {}), gema = (x, y, z, s, rz = 0) => { A(ico(0), or, { x, y, z: z * .8, rz, sx: s * .86, sy: s * 1.45, sz: s * .42 }); A(ico(0), br, { x, y, z, rz, sx: s * .6, sy: s * 1.1, sz: s * .46 }, false); };
  if (tipo === 'espada') {
    for (const s of [-1, 1]) { M([[s * .02, .16, 0], [s * .06, .34, 0], [s * .053, .74, 0], [s * .012, 1.12, 0], [0, 1.3, 0]], .058, .018, me, { barriga: .1, seg: 16 }); M([[s * .055, .2, 0], [s * .108, .36, 0], [s * .096, .74, 0], [s * .036, 1.14, 0], [0, 1.34, 0]], .009, .012, FIO, { ponta: .3, barriga: 0, seg: 16 }); M([[s * .034, .18, 0], [s * .05, .42, 0], [s * .03, .66, 0], [0, .78, 0]], .009, .026, or, { ponta: .2, barriga: 0, seg: 12 });
      M([[s * .02, .1, 0], [s * .13, .13, 0], [s * .2, .24, 0]], .034, .03, or, { ponta: 0, barriga: .4 }); M([[s * .03, .09, 0], [s * .12, .06, 0], [s * .17, -.02, 0]], .022, .024, or, { ponta: 0 }); gema(0, .135, s * .036, .042); }
    M([[0, .24, 0], [.014, .4, 0], [-.012, .54, 0], [.012, .7, 0], [-.006, .86, 0], [0, 1.02, 0]], .013, .03, br, { barriga: 0, seg: 16 }); M([[0, .3, 0], [.01, .42, 0], [-.008, .54, 0], [0, .64, 0]], .005, .034, LUZ, { barriga: 0 }); gema(0, -.13, 0, .034);
  }
  if (tipo === 'martelo') { for (const s of [-1, 1]) { A(trap(.72, .72), P2, { x: s * .3, y: .84, rz: -s * Math.PI / 2, sx: .5, sy: .16, sz: .46 }); A(tor(.1, 4, 4), or, { x: s * .3, y: .84, ry: Math.PI / 2, rx: 0, sx: .28, sy: .3, sz: .16 }); M([[s * .3, 1.02, 0], [s * .42, 1.18, 0], [s * .38, 1.38, 0]], .05, .04, or, { ponta: 0 }); M([[s * .3, .66, 0], [s * .4, .54, 0], [s * .36, .4, 0]], .04, .034, or, { ponta: 0 }); gema(0, .84, s * .24, .1); A(ico(0), br, { x: s * .47, y: .84, sx: .05, sy: .1, sz: .1 }, false); } M([[0, 1.0, 0], [0, 1.2, 0], [0, 1.42, 0]], .055, .045, or, { ponta: 0 }); }
  if (tipo === 'cajado') { for (const s of [-1, 1]) { M([[s * .02, .7, 0], [s * .16, .84, 0], [s * .17, 1.06, 0], [s * .04, 1.24, 0]], .034, .026, me, { ponta: 0, barriga: .3, seg: 14 }); M([[s * .03, .72, 0], [s * .19, .85, 0], [s * .2, 1.08, 0], [s * .05, 1.28, 0]], .012, .032, or, { ponta: .1, barriga: 0, seg: 14 }); M([[s * .1, .78, 0], [s * .24, .82, 0], [s * .3, .96, 0]], .028, .022, or, { ponta: 0 }); } A(ico(0), br, { y: .97, sx: .075, sy: .15, sz: .075 }, false); A(ico(0), LUZ, { x: -.012, y: 1.0, z: .05, sx: .028, sy: .07, sz: .03 }, false); for (let i = 0; i < 4; i++) A(tor(.3, 5, 12), or, { y: -.3 + i * .26, rx: Math.PI / 2, s: .031 }); gema(0, .66, .02, .04); }
}
export function criarArma(tipo, nivel = 0, runa = null, lenda = null) {
  const ld = lenda && Object.hasOwn(LENDARIAS, lenda) && LENDARIAS[lenda].tipo === tipo ? LENDARIAS[lenda] : null;
  const m = new Montador(), [me, cb] = ld ? ld.cores : NIVEL[nivel] || NIVEL[0], or = ld ? ld.cores[2] : '#d9b25a', br = runa || (ld ? ld.cores[3] : nivel === 6 ? '#4f95ff' : nivel > 4 ? '#58e0a0' : nivel >= 3 ? '#8fd6ff' : null), mi = !ld && nivel === 5, ad = !ld && nivel === 6;
  const A = (g, c, o, l) => m.add(g, c, o, 0, l);
  // a manopla não se segura: veste o punho. O braço sobe em +y, os nós dos dedos ficam embaixo e a fileira deles corre em z
  if (tipo === 'manopla') {
    const k = 1 + nivel * .035, B = nivel ? me : '#7d5a3e', E = esc(B, .78), F = nivel > 1 ? or : nivel ? '#7f7d88' : '#c9b48a';
    A(cil(1.34, 1, 12), cb, { y: .045, sx: .068 * k, sz: .07 * k, sy: .165 }); A(cil(1.02, 1, 12), F, { y: .19, sx: .093 * k, sz: .095 * k, sy: .026 }); A(cil(1.02, 1, 12), F, { y: .05, sx: .074 * k, sz: .076 * k, sy: .022 });
    A(esf(12, 9), B, { y: -.012, z: .002, sx: .082 * k, sy: .082 * k, sz: .09 * k }); A(cxb(), B, { y: -.098 * k, z: .002, sx: .142 * k, sy: .082 * k, sz: .168 * k }); A(cxb(), E, { y: -.066 * k, z: .002, sx: .15 * k, sy: .02, sz: .176 * k }, false);
    for (const q of [-1.5, -.5, .5, 1.5]) A(nivel > 2 ? cil(.35, 1, 6) : esf(8, 6), F, { y: (nivel > 2 ? -.095 : -.1) * k, z: .002 + q * .04 * k, sx: (nivel ? .021 : .018) * k, sz: .021 * k, sy: (nivel > 2 ? .045 : .021) * k, rx: nivel > 2 ? Math.PI : 0 });
    if (nivel > 1) for (const q of [-1, 1]) { A(cxb(), F, { x: q * .078 * k, y: -.045 * k, sx: .016, sy: .07, sz: .085 * k }); A(cxb(), B, { x: q * .09 * k, y: .075, sx: .02, sy: .1, sz: .09, rz: -q * .12 }); }
    if (ld) ARMA_CHEFE[lenda](A, me, cb, or, br, k); else if (nivel > 3) for (const q of [-1, 0, 1]) A(mecha([[0, -.09, q * .054], [0, -.18, q * .06], [0, -.26, q * .054 + .024]], .024, .018, { ponta: .12 }), me, {}); // só as de folha-lua e as de mithril têm garras
    if (ad) for (const q of [-1, 1]) for (const [y, h, w] of [[.02, .16, .028], [.09, .12, .022]]) { A(mecha([[q * .07, y - .04, 0], [q * .125, y + h * .3, -.03], [q * .14, y + h, -.09]], w, .02, { ponta: 0, barriga: .4 }), y > .05 ? or : me, {}); if (y < .05) { A(ico(0), or, { x: q * .09, y: -.02, sx: .02, sy: .05, sz: .036 }); A(ico(0), br, { x: q * .102, y: -.02, sx: .018, sy: .036, sz: .024 }, false); } }
    if (mi) for (const q of [-1, 1]) { for (const w of [0, 1]) A(mecha([[q * .07, .02, 0], [q * .13, .1 + w * .03, -.05 - w * .04], [q * .15, .24 + w * .05, -.12 - w * .06]], .03, .018, { ponta: .06 }), w ? '#a9d0ee' : me, {}); A(ico(0), br, { x: q * .1, y: -.05, s: .04 }, false); }
    if (br) for (const q of [-1, 1]) A(esf(8, 6), br, { x: q * .094 * k, y: -.006, s: .026 }, false);
  }
  // a arma nasce apontando para +z (a mão segura na origem)
  m.dentro({ rx: Math.PI / 2 }, () => {
    if (ld) { if (tipo !== 'manopla') ARMA_CHEFE[lenda](A, me, cb, or, br, 1 + nivel * .03); return; }
    if (tipo === 'espada') { A(cil(1, 1, 8), cb, { y: -.09, sx: .017, sz: .017, sy: .19 }); A(esf(8, 6), or, { y: -.1, s: .028 }); A(cx(), or, { y: .11, sx: .19 + nivel * .02, sy: .03, sz: .045 }); A(trap(.86, .8), me, { y: .12, sx: .062 + nivel * .006, sy: .62 + nivel * .07, sz: .02 }); A(trap(.02, .3), me, { y: .74 + nivel * .07, sx: .053 + nivel * .005, sy: .11, sz: .016 }); A(cx(), br || '#ffffff', { y: .42, sx: .014, sy: .5 + nivel * .06, sz: .024 }, false); }
    if (ad) adamantinaNa(A, tipo, me, or, br); if (mi) mithrilNa(A, tipo, me, or, br);
    if (tipo === 'martelo') { const k = 1 + nivel * .05, w = .54 * k, h = .32 * k, t = .3 * k; A(cil(1, 1, 8), cb, { y: -.34, sx: .024, sz: .024, sy: 1.16 }); A(cil(1.15, 1, 8), or, { y: -.37, sx: .032, sz: .032, sy: .06 }); for (const y of [-.24, -.12, 0, .12]) A(cil(1, 1, 8), esc(cb, .7), { y, sx: .028, sz: .028, sy: .05 }, false); A(cx(), me, { y: .84, sx: w, sy: h, sz: t }); for (const s of [-1, 1]) A(cx(), nivel ? or : esc(me, .8), { y: .84, x: s * w * .43, sx: .075, sy: h * 1.16, sz: t * 1.16 }); A(cx(), nivel ? or : esc(me, .7), { y: .84, sx: .1, sy: h * 1.1, sz: t * 1.1 }, false); if (br) for (const s of [-1, 1]) A(esf(8, 6), br, { y: .84, z: s * t * .56, s: .065 }); }
    if (tipo === 'cajado') { A(cil(.9, 1.1, 8), cb, { y: -.55, sx: .021, sz: .021, sy: 1.35 }); for (const s of [-1, 1]) A(mecha([[0, .74, 0], [s * .12, .86, 0], [s * .07, 1.0, 0]], .024, .022, { ponta: .3 }), nivel ? or : cb, {}); A(ico(nivel > 1 ? 1 : 0), br || ['#9fe0c8', '#8fc7ff', '#ffb86a', '#d7a4ff'][nivel], { y: .93, s: .068 + nivel * .01 }); }
    if (tipo === 'adaga') { A(cil(1, 1, 8), cb, { y: -.06, sx: .016, sz: .016, sy: .13 }); A(cx(), or, { y: .08, sx: .1, sy: .022, sz: .035 }); A(trap(.1, .5), me, { y: .085, sx: .05, sy: .3, sz: .018 }); }
    if (tipo === 'picareta') { A(cil(1, 1, 8), '#7a5236', { y: -.18, sx: .02, sz: .02, sy: .8 }); A(mecha([[0, .58, 0], [0, .57, .17], [0, .47, .32]], .034, .03, { fora: [0, 9, 0] }), '#8f939f', {}); A(mecha([[0, .58, 0], [0, .57, -.17], [0, .47, -.32]], .034, .03, { fora: [0, 9, 0] }), '#8f939f', {}); }
    if (tipo === 'machado') { A(cil(1, 1, 8), '#7a5236', { y: -.18, sx: .02, sz: .02, sy: .8 }); m.dentro({ ry: -Math.PI / 2 }, () => A(trap(1.7, .3), '#8f939f', { x: .1, y: .56, rz: -Math.PI / 2, sx: .15, sy: .15, sz: .05 })); }
    if (tipo === 'marreta') { A(cil(1, 1, 8), '#7a5236', { y: -.08, sx: .018, sz: .018, sy: .42 }); A(cx(), '#6f7380', { y: .33, sx: .17, sy: .085, sz: .085 }); }
    if (tipo === 'arco') { A(mecha([[0, -.5, -.12], [0, -.28, .06], [0, 0, .1], [0, .28, .06], [0, .5, -.12]], .018, .022, { ponta: 1, seg: 14, barriga: 0 }), '#7a5236', {}); A(cil(1, 1, 4), '#e8dcc0', { y: -.5, z: -.12, sx: .004, sz: .004, sy: 1 }, false); }
    if (tipo === 'clava') { A(cil(2.3, 1, 8), '#7a5236', { y: -.1, sx: .024, sz: .024, sy: .55 }); for (let i = 0; i < 5; i++) A(cil(0, 1, 5), '#c9c2b0', { y: .3 + (i % 2) * .1, x: Math.sin(i * 1.26) * .05, z: Math.cos(i * 1.26) * .05, rx: Math.cos(i * 1.26) * 1.5, rz: -Math.sin(i * 1.26) * 1.5, sx: .014, sz: .014, sy: .045 }); }
    if (tipo === 'lanca') { A(cil(1, 1, 8), cb, { y: -.6, sx: .018, sz: .018, sy: 1.5 }); A(trap(.05, .3), me, { y: .9, sx: .09, sy: .26, sz: .03 }); A(tor(.4, 6, 10), '#a8322d', { y: .88, rx: Math.PI / 2, s: .032 }); }
  });
  const g = m.malha(matCena, { recebe: false }); g.brilho = br; return g;
}
