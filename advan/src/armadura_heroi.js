// O conjunto de adamantina: placa preta de quina viva, filete de ouro em toda borda, cristal azul e a capa azul-marinho com forro branco.
// Modelo escolhido pelo dono do jogo. O conjunto traz a própria roupa de baixo, escura, e a própria capa.
import * as T from 'three';
import { cx, cil, ico, tor, mecha, livre } from './geo.js';

const LS = [-1, 1], PR = '#20202c', PR2 = '#2e2e42', OU = '#dcae4c', OC = '#ffe2a0', AZ = '#4f95ff', LUZ = '#c4e2ff', MAR = '#2b3b96', MAR2 = '#1f2b70', BR = '#e6eaf8';
/** a roupa de baixo que cada peça traz */
export function porBaixo(ap, ar) {
  const h = 'adamantina'; if (ar.peitoral === h) { ap.casaco = ['nenhum', PR, OU]; ap.camisa = ['camisa', '#1c1b26', '#2a2938']; if (ap.capa[0] !== 'cachecol') ap.capa = ['nenhuma', PR, OU]; }
  if (ar.bracos === h) ap.luva = ['luva', '#1b1a24', OU]; if (ar.grevas === h) { ap.calca = ['calca', '#1c1b26', '#15141d']; ap.sapato = ['botina', PR, OU]; }
}
/** uma placa com a borda de ouro: a de trás é mais larga e mais fina, e sobra como filete */
const placa = (A, p, w, e, o = {}, cor = PR, borda = OU) => { A(mecha(p, w + .011, e * .55, { ponta: .1, lados: 5, ...o }), borda, {}); A(mecha(p, w, e, { ponta: .03, lados: 5, ...o }), cor, {}, false); };
/** cristal lapidado: corpo azul, miolo claro e engaste de ouro */
const joia = (A, x, y, z, s, rz = 0) => { A(ico(0), OU, { x, y, z: z - s * .16, rz, sx: s * .86, sy: s * 1.5, sz: s * .4 }); A(ico(0), AZ, { x, y, z, rz, sx: s * .6, sy: s * 1.16, sz: s * .5 }, false); A(ico(0), LUZ, { x: x - s * .1, y: y + s * .2, z: z + s * .3, rz, sx: s * .22, sy: s * .5, sz: s * .22 }, false); };

/** a coroa de guerra: rosto e cabelo à mostra */
export function elmoHeroi(A) {
  placa(A, [[-.236, .07, .07], [-.17, .115, .19], [0, .15, .262], [.17, .115, .19], [.236, .07, .07]], .034, .022, { ponta: .7, barriga: .5, seg: 20 }); A(tor(.07, 6, 24), PR, { y: .09, z: -.02, rx: Math.PI / 2 - .08, sx: .252, sy: .25, sz: .3 });
  placa(A, [[0, .13, .275], [0, .3, .262], [0, .47, .2]], .042, .026, { ponta: 0, barriga: .3, seg: 10 }); A(mecha([[0, .24, .292], [0, .36, .27], [0, .46, .215]], .009, .012, { ponta: .1 }), OC, {}); joia(A, 0, .175, .296, .046);
  for (const s of LS) {
    A(mecha([[s * .06, .165, .262], [s * .15, .22, .245], [s * .2, .35, .2], [s * .15, .47, .16]], .026, .018, { ponta: .03, barriga: .4, seg: 12 }), OU, {}); // a meia-lua da coroa
    placa(A, [[s * .2, .1, .14], [s * .285, .22, .04], [s * .3, .41, -.05]], .046, .018, { ponta: 0, barriga: .3, seg: 10 }); placa(A, [[s * .238, .07, .02], [s * .315, .14, -.1], [s * .345, .29, -.21]], .04, .016, { ponta: 0, barriga: .3, seg: 10 });
    placa(A, [[s * .246, .08, .05], [s * .256, -.04, .085], [s * .215, -.15, .15]], .05, .018, { ponta: .04, barriga: .5, seg: 9 }); A(ico(0), AZ, { x: s * .268, y: .055, z: .06, sx: .016, sy: .034, sz: .022 }, false);
  }
}
/** a capa: sai dos ombros, abre na frente e acaba em cinco pontas, com filete e brasão de ouro */
function capaHeroi(m, x, O, U) {
  const N = 20, L = 12, ALTO = 1.27, ab = (k) => 1.12 + .34 * k, barra = (u) => { const t = Math.abs(u); return .17 + (t < .34 ? t * .36 : t < .66 ? .122 + (t - .34) * -.2 : .058 + (t - .66) * -.05); }, raio = (k) => .16 * x.om + .035 + .2 * Math.pow(k, .85);
  const ponto = (u, k, f = 0) => { const y = ALTO + (barra(u) - ALTO) * k, a = Math.PI + u * ab(k), r = raio(k) + f, d = Math.sin(u * 13) * .015 * k; return [Math.sin(a) * (r + d) * 1.1, y, Math.cos(a) * (r + d) * .86 - .008]; };
  const W = (X, Y) => { const q = (1.25 - Y) / 1.01; return q < .45 ? [O.capa1, O.tronco, Math.max(0, Math.min(1, q * 3))] : [O.capa2, O.capa1, Math.min(1, (q - .45) / .55)]; };
  const pano = (f, cor) => { const p = [], id = []; for (let i = 0; i <= L; i++) for (let j = 0; j <= N; j++) p.push(...ponto(j / N * 2 - 1, i / L, f)); for (let i = 0; i < L; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j; id.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); m.add(livre(U.espessa(g, .009)), cor, {}, W); };
  pano(0, MAR); pano(-.012, BR); const fio = (l, w = .011, e = .008, cor = OU) => m.add(mecha(l, w, e, { ponta: 1, barriga: 0, seg: Math.max(8, l.length * 2) }), cor, {}, W, false), linha = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
  for (const s of LS) { fio(linha(12, (t) => ponto(s * .995, .02 + t * .98, .004)), .014); for (const [a, b] of [[0, .34], [.34, .66], [.66, 1]]) { fio(linha(5, (t) => ponto(s * (a + (b - a) * t), 1, .004)), .014); fio(linha(5, (t) => ponto(s * (a + (b - a) * t), .93, .008)), .006, .006, OC); }
    fio(linha(6, (t) => ponto(s * .3 * (1 - t), .74 + t * .09, .009)), .009); fio(linha(6, (t) => ponto(s * .3 * (1 - t), .78 + t * .09, .009)), .005, .005, OC); fio(linha(9, (t) => ponto(s * (.13 + .17 * t), .1 + t * .64, .009)), .007);
    for (const [u, k, h] of [[.05, .3, .1], [.09, .33, .075], [.055, .5, .06]]) fio(linha(5, (t) => ponto(s * u * Math.sin(t * 2.4) * 1.6, k + h * (.5 - t), .01)), .009, .007, OC); // ramos do brasão
    for (const [u, k] of [[.8, .84], [.8, .9]]) fio(linha(5, (t) => ponto(s * (u - .07 + t * .14), k - Math.sin(t * Math.PI) * .04, .009)), .007, .006); }
  fio(linha(6, (t) => ponto(0, .22 + t * .24, .011)), .012, .008, OC); fio(linha(4, (t) => ponto(0, .5 + t * .1, .011)), .009); const [gx, gy, gz] = ponto(0, .27, .014); m.add(ico(0), AZ, { x: gx, y: gy, z: gz, sx: .02, sy: .036, sz: .012 }, W, false);
}
export function peitoHeroi(m, x, O, U, zf) {
  const A = (g, c, o, l) => m.add(g, c, o, O.tronco, l), Q = (g, c, o, l) => m.add(g, c, o, O.quadril, l), om = x.om; capaHeroi(m, x, O, U);
  for (const s of LS) {
    placa(A, [[s * .012, 1.075, zf(1.08) + .012], [s * .09 * om, 1.12, zf(1.12) * .92 + .012], [s * .175 * om, 1.21, zf(1.17) * .5 + .012]], .062, .02, { ponta: .45, barriga: .25 }); placa(A, [[s * .02, 1.0, zf(1) + .008], [s * .09 * om, 1.03, zf(1.03) * .88 + .008], [s * .16 * om, 1.09, zf(1.08) * .5 + .008]], .04, .014, { ponta: .4 }, PR2);
    for (const [y, w] of [[.965, .1], [.925, .085]]) A(mecha([[s * .008, y - .02, zf(y) + .008], [s * w * .6 * om, y, zf(y) * .93 + .006], [s * w * 1.35 * om, y + .03, zf(y) * .68 + .006]], .01, .01, { ponta: .3 }), OU, {});
    A(mecha([[s * .018, 1.13, zf(1.13) + .024], [s * .06, 1.19, zf(1.19) + .02], [s * .125 * om, 1.235, zf(1.2) * .62 + .02]], .014, .014, { ponta: .12, barriga: .3 }), OC, {}); A(mecha([[s * .012, 1.06, zf(1.06) + .026], [s * .03, 1.0, zf(1) + .024], [0, .945, zf(.945) + .022]], .012, .012, { ponta: .1 }), OU, {});
    placa(A, [[s * .045, 1.225, .115], [s * .125, 1.265, .06], [s * .128, 1.32, -.05], [s * .05, 1.35, -.115]], .036, .012, { ponta: .5, barriga: .2, seg: 12 }); // gola alta
    const C = (g, c, o, l) => m.add(g, c, o, O['coxa' + (s > 0 ? 'E' : 'D')], l), z = zf(.86); placa(C, [[s * .085 * om, .85, z * .97 + .012], [s * .115 * om, .74, z + .034], [s * .1 * om, .615, z + .036]], .075, .018, { ponta: .05, barriga: .4 }); placa(C, [[s * .16 * om, .86, z * .55], [s * .222 * om, .75, z * .42], [s * .235 * om, .6, z * .3]], .07, .018, { ponta: .05, barriga: .4 }, PR2); placa(C, [[s * .185 * om, .85, -.03], [s * .235 * om, .76, -.06], [s * .235 * om, .65, -.09]], .06, .016, { ponta: .05, barriga: .4 });
  }
  joia(A, 0, 1.105, zf(1.1) + .04, .052); A(mecha([[0, 1.03, zf(1.03) + .02], [0, .95, zf(.95) + .02], [0, .9, zf(.9) + .016]], .014, .012, { ponta: .2 }), BR, {});
  Q(tor(.12, 6, 24), PR, { y: .885, rx: Math.PI / 2, sx: (U.raioEm(x.pf, .885) + .058), sy: (U.raioEm(x.pf, .885) + .058) * .76, sz: .16 }); for (const y of [.862, .908]) Q(tor(.05, 5, 24), OU, { y, rx: Math.PI / 2, sx: (U.raioEm(x.pf, .885) + .062), sy: (U.raioEm(x.pf, .885) + .062) * .76, sz: .12 }); joia(Q, 0, .875, zf(.88) + .04, .042); for (const s of LS) Q(mecha([[s * .02, .9, zf(.9) + .03], [s * .07, .915, zf(.9) + .02], [s * .12 * om, .9, zf(.9) * .85 + .014]], .018, .012, { ponta: .05 }), OU, {});
  // a faixa branca da frente, com a barra em ponta
  const zb = zf(.86) + .03, F = [[0, .85, zb], [0, .66, zb + .035], [0, .4, zb + .04]]; Q(mecha(F, .092, .008, { ponta: .3, barriga: .25, seg: 14 }), OU, {}); Q(mecha(F.map(([a, y, z]) => [a, y + .008, z + .007]), .078, .008, { ponta: .28, barriga: .25, seg: 14 }), BR, {}); Q(mecha([[0, .78, zb + .026], [0, .66, zb + .048], [0, .5, zb + .05]], .008, .007, { ponta: .2 }), OU, {});
}
/** A: braço, B: antebraço */
export function bracoHeroi(A, B, X, s, r, q) {
  placa(A, [[X - s * .035, 1.275, 0], [X + s * .07, 1.305, 0], [X + s * .175, 1.4, -.02]], .115, .028, { ponta: 0, barriga: .45, seg: 11 }); placa(A, [[X - s * .02, 1.25, .012], [X + s * .09, 1.255, .012], [X + s * .185, 1.305, .0]], .105, .026, { ponta: 0, barriga: .5, seg: 11 }, PR2); placa(A, [[X, 1.225, 0], [X + s * .09, 1.2, 0], [X + s * .165, 1.2, 0]], .1, .024, { ponta: 0, barriga: .5, seg: 10 }, BR); placa(A, [[X + s * .01, 1.195, 0], [X + s * .08, 1.145, 0], [X + s * .115, 1.085, 0]], .088, .02, { ponta: .04, barriga: .5, seg: 9 });
  // a face da ombreira, de frente e de costas: é ela que se vê de longe
  for (const z of LS) { const fora = [X, 1.2, -z * 5]; placa(A, [[X - s * .05, 1.215, z * (r + .004)], [X + s * .055, 1.215, z * (r + .012)], [X + s * .15, 1.285, z * (r - .02)]], .1, .02, { ponta: 0, barriga: .55, seg: 11, fora }); placa(A, [[X - s * .055, 1.268, z * (r + .016)], [X + s * .04, 1.285, z * (r + .02)], [X + s * .135, 1.385, z * (r - .02)]], .062, .018, { ponta: 0, barriga: .4, seg: 11, fora }, PR2); }
  for (const z of LS) placa(A, [[X - s * .01, 1.265, z * .05], [X + s * .05, 1.31, z * .1], [X + s * .09, 1.38, z * .135]], .034, .016, { ponta: 0, barriga: .3 }); A(cil(1, 1, 14), OU, { x: X - s * .005, y: 1.235, z: r + .034, rx: Math.PI / 2, sx: .03, sz: .03, sy: .016 }); A(ico(0), AZ, { x: X - s * .005, y: 1.235, z: r + .054, sx: .018, sy: .022, sz: .012 }, false); A(ico(0), AZ, { x: X + s * .1, y: 1.325, z: .03, rz: -s * .8, sx: .016, sy: .04, sz: .016 }, false);
  // cotoveleira e braçal em asa
  placa(B, [[X + s * q * .7, .93, -.03], [X + s * (q + .05), .985, -.05], [X + s * (q + .075), 1.08, -.09]], .05, .02, { ponta: 0, barriga: .4 }); placa(B, [[X + s * (q + .012), .79, .01], [X + s * (q + .034), .87, .0], [X + s * (q + .05), .985, -.02]], .058, .018, { ponta: 0, barriga: .5 }, PR2); placa(B, [[X, .8, q + .012], [X, .87, q + .026], [X, .95, q + .024]], .044, .014, { ponta: 0, barriga: .5 }); joia(B, X, .86, q + .042, .024); B(tor(.12, 5, 14), OU, { x: X, y: .785, rx: Math.PI / 2, s: q + .022 });
  for (const w of [-1, 0, 1]) B(mecha([[X + s * (q + .008), .74, w * .024], [X + s * (q + .012), .7, w * .026], [X + s * q * .8, .665, w * .024]], .013, .012, { ponta: .1 }), w ? PR2 : OU, {});
}
export function grevaHeroi(A, X, s, q) {
  placa(A, [[X, .35, q * 1.24], [X, .46, q * 1.42], [X, .6, q * 1.22]], .072, .026, { ponta: 0, barriga: .5, seg: 11 }); joia(A, X, .455, q * 1.66, .036); for (const w of LS) placa(A, [[X + w * q * .75, .4, q * .8], [X + w * q * 1.25, .46, q * .55], [X + w * q * 1.5, .56, q * .1]], .042, .016, { ponta: 0, barriga: .4 }, PR2);
  placa(A, [[X, .13, q * 1.05], [X, .23, q * 1.2], [X, .36, q * 1.24]], .05, .016, { ponta: .3, barriga: .4 }, PR2); for (const y of [.19, .27]) for (const w of LS) A(mecha([[X, y - .02, q * 1.34], [X + w * q * .6, y + .01, q * 1.12], [X + w * q * 1.08, y + .05, q * .45]], .009, .009, { ponta: .3 }), OU, {});
  placa(A, [[X + s * q * .9, .15, -.01], [X + s * (q + .035), .23, -.04], [X + s * (q + .055), .35, -.09]], .042, .015, { ponta: 0, barriga: .4 }); for (const [y, z, w] of [[.085, q * 1.35, .055], [.055, q * 1.85, .05], [.035, q * 2.35, .04]]) A(mecha([[X - w, y - .035, z - .035], [X, y + .012, z + .01], [X + w, y - .035, z - .035]], .024, .012, { ponta: .8, barriga: 0, seg: 8 }), y > .08 ? OU : PR, {}); A(mecha([[X, .05, q * 2.1], [X, .035, q * 2.7], [X, .02, q * 3.05]], .026, .016, { ponta: 0 }), OU, {});
}
