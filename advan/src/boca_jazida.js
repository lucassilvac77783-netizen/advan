// A entrada da Jazida do Primeiro Metal: uma fenda na montanha, com o mithril escorrendo pela pedra, e dois ferreiros gigantes talhados no paredão, o arco apoiado nas costas.
import * as T from 'three';
import { cx, cxb, cil, esf, tor, trap, mecha, pedraG } from './mundo.js';
import { livre } from './geo.js';
import { boca } from './terras_livres.js';
import { suave, lerp, sorte, fbm } from './util.js';

const S = Math.sin, C = Math.cos, PI = Math.PI, VEIO = ['#cfe6f6', '#a8d4f0', '#eaf6ff'];
const ROCHA = ['#a6adba', '#979eae', '#b3bac6', '#8b92a3'], EST = ['#c2c8d2', '#aeb5c3', '#8f97a9', '#d3d8e0'], ESC = '#4d5468', LAJE = ['#9aa0aa', '#a9aeb6', '#8d939f', '#b4b8be'];
const ALTO = 31; // o alto do paredão, onde ele some dentro da encosta
/** recuo do paredão (z) em cada altura; quem chama soma a posição da boca */
const PERFIL = [[-3, -3.9], [0, -4.4], [8, -5.6], [15, -7], [22, -10], [27, -14], [31, -21]];
const perfil = (y) => { let i = 1; while (i < PERFIL.length - 1 && y > PERFIL[i][0]) i++; const [a, b] = PERFIL[i - 1], [c, d] = PERFIL[i]; return lerp(b, d, (y - a) / (c - a)); };
const eixo = (y) => (y > 9 ? S(y * .55) * .9 * suave(9, 14, y) : 0);
const vao = (y) => (y < 9 ? 3.5 : 3.5 * Math.max(0, 1 - (y - 9) / 17) ** .8 * (1 + .25 * S(y * 1.9)));
/** a face da pedra: x para o lado, y para cima */
const face = (x, y) => { const d = Math.abs(x - eixo(y)), w = vao(y), dobra = (Math.abs(((x * .19 + y * .03 + 40) % 1) - .5) - .25) * 3.4, f = fbm(x * .16 + 7, y * .13 + 3); let z = perfil(y) + (f - .5) * 3 + dobra * suave(0, 6, d) - 7 * suave(15, 21, Math.abs(x)); if (w > .1) z -= (y < 9 ? 7 : 5.5) * (1 - suave(w * .9, w * .9 + .7, d)); return z; };

function paredao(m) {
  const X = []; for (let x = -21; x <= 21; x += Math.abs(x) < 6 ? .7 : 1.35) X.push(x); const NY = 26, p = [], P = (i, j) => { const topo = ALTO - .062 * Math.max(0, Math.abs(X[i]) - 3) ** 2 * (1 + .22 * S(X[i] * 1.7)) , y = -3 + (topo + 3) * j / NY, x = X[i] + (Math.abs(X[i]) > 5 ? S(i * 7.1 + j * 3.7) * .36 : 0); return [x, y, face(x, y) - (j === NY ? 5 : j === NY - 1 ? 1.4 : 0)]; };
  for (let j = 0; j < NY; j++) for (let i = 0; i < X.length - 1; i++) { const a = P(i, j), b = P(i + 1, j), c = P(i, j + 1), d = P(i + 1, j + 1); if ((i + j) % 2) p.push(...a, ...b, ...d, ...a, ...d, ...c); else p.push(...a, ...b, ...c, ...b, ...d, ...c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
  m.add(livre(g), (x, y, z) => { const fundo = suave(1.6, 5, perfil(y) - z - 1), k = fbm(x * .21 + 3, y * .3), c = new T.Color(ROCHA[k > .56 ? 2 : k < .42 ? 3 : k < .5 ? 1 : 0]).lerp(new T.Color(ESC), fundo * .85); return [c.r, c.g, c.b]; }, {}, 0, false);
}

/** a prata viva escorre do alto e se divide em fios até o chão */
function veios(m) {
  const fio = (pts, w) => m.add(mecha(pts.map(([x, y]) => [x, y, face(x, y) + .06]), w, w * .6, { ponta: .3, barriga: .15, lados: 6, seg: pts.length * 4 }), VEIO[w > .3 ? 2 : w > .18 ? 0 : 1], {}, 0, false);
  fio([[2.4, 28], [3, 25.5], [2.6, 23], [4, 20], [4.3, 17], [6, 14.6]], .42); fio([[4.3, 17.6], [3.4, 15.8], [3.7, 14.2]], .22); fio([[4, 20], [6.4, 18.4], [8.6, 18.8], [10.6, 16], [11.4, 12], [12.6, 8], [12.4, 3], [13, -.5]], .3); fio([[10.6, 16], [13.6, 14.4], [15.4, 11]], .16); fio([[12.6, 8], [14.6, 5.6], [15, 2], [16, -.5]], .17);
  fio([[-1.6, 27.5], [-3, 25], [-2.8, 22], [-4.6, 19.4], [-4.4, 16.6], [-6.2, 14.6]], .38); fio([[-4.6, 19.4], [-7.4, 20.6], [-9.6, 18], [-10.4, 14], [-12.2, 10], [-11.8, 5], [-12.8, -.5]], .32); fio([[-9.6, 18], [-12.6, 18.6], [-14.6, 15]], .16); fio([[-12.2, 10], [-14.8, 8.4], [-15.2, 3], [-16.2, -.5]], .18); fio([[-3, 25], [-6, 25.4], [-8, 23.6]], .15);
  for (const [x, y, e] of [[4.2, 18, 1], [-4.6, 19.2, 1], [11.2, 13, .9], [-10.6, 14.2, 1], [12.5, 5, .8], [-12, 6.4, .8], [2.8, 25, .8]]) for (let i = 0; i < 4; i++) { const a = i * 1.7 + x; m.add(cil(.04, 1, 5), VEIO[i % 3], { x: x + S(a) * .3, y: y + C(a) * .3, z: face(x, y) + .1, rx: 1.1 + S(a) * .4, rz: C(a) * .7, sx: .16 * e, sz: .16 * e, sy: (.9 + .5 * (i % 2)) * e }, 0, i === 0); }
}

/** um ferreiro de pedra, curvado sob o arco. s: o lado (-1 ou 1); a mão de dentro segura o arco, a de fora descansa no martelo */
function ferreiro(m, s) {
  const [A, B, D, L] = EST, M = VEIO[0];
  m.add(trap(.92, .9), B, { y: -1.4, sx: 6, sz: 4.6, sy: 2.3 }); m.add(cxb(), A, { y: .85, sx: 5.4, sz: 4, sy: .32 }); for (let i = -2; i <= 2; i++) m.add(cx(), M, { x: i * .92, y: .28, z: 2.17, rx: -.09, rz: i % 2 ? .78 : 0, sx: .42, sy: .42, sz: .06 }, 0, false);
  // botas, pernas e avental
  for (const q of [-1, 1]) { m.add(cxb(), D, { x: q * 1.05, y: 1.15, z: .75, ry: q * .14, sx: 1.35, sz: 2.3, sy: .8 }); m.add(esf(9, 6), D, { x: q * 1.2, y: 1.5, z: 1.75, sx: .7, sy: .5, sz: .5 }); m.add(cil(.92, 1, 9), D, { x: q * 1.05, y: 1.7, z: .1, sx: .84, sz: .9, sy: 1.1 }); m.add(tor(.16, 6, 12), A, { x: q * 1.05, y: 2.8, z: .1, rx: PI / 2, sx: .86, sy: .92, sz: 1 }); m.add(cil(1.14, 1, 9), B, { x: q * 1, y: 2.8, z: .05, sx: .8, sz: .85, sy: 2 }); }
  m.add(trap(.86, .8), A, { y: 1.9, z: .95, sx: 3.3, sz: .5, sy: 3.4 }); for (const q of [-1, 1]) m.add(cxb(), D, { x: q * 1.42, y: 2, z: 1.12, rz: q * .06, sx: .16, sz: .3, sy: 3.2 }); m.add(cxb(), D, { y: 1.95, z: 1.14, sx: 3, sz: .3, sy: .2 });
  m.add(cx(), M, { y: 3.7, z: 1.22, sx: 1.2, sy: .5, sz: .1 }, 0, false); m.add(cx(), M, { y: 2.95, z: 1.23, sx: .22, sy: 1.15, sz: .1 }, 0, false);
  m.add(cil(1.02, 1, 12), D, { y: 4.9, z: .1, sx: 2.02, sz: 1.42, sy: .75 }); m.add(cil(1, 1, 8), L, { y: 5.28, z: 1.42, rx: PI / 2, sx: .5, sz: .5, sy: .25 }); m.add(cil(1, 1, 6), M, { y: 5.28, z: 1.66, rx: PI / 2, sx: .26, sz: .26, sy: .08 }, 0, false);
  // o tronco dobra para a frente com o peso
  m.add(mecha([[0, 5.2, .05], [0, 7, .1], [0, 8.8, .5], [0, 10, 1]], 1.95, 1.5, { ponta: 1.02, barriga: .16, lados: 12, seg: 8 }), B); for (const q of [-1, 1]) { m.add(esf(12, 8), B, { x: q * .85, y: 8.5, z: 1.5, sx: 1, sy: .78, sz: .55 }); m.add(mecha([[q * .5, 5.5, 1.5], [q * 1.1, 7.6, 2], [q * 1.25, 9.6, 1.9]], .2, .12, { ponta: .9, barriga: 0, lados: 5 }), D); m.add(esf(12, 9), A, { x: q * 2.3, y: 9.6, z: .5, sx: 1.18, sy: 1.05, sz: 1.15 }); }
  // braços
  const braco = (pts, w) => m.add(mecha(pts, w, w, { ponta: .72, barriga: .22, lados: 9, seg: 10 }), A), punho = (x, y, z, rz = 0) => { m.add(esf(10, 7), A, { x, y, z, sx: .62, sy: .6, sz: .62 }); for (let i = 0; i < 4; i++) m.add(cxb(), L, { x: x + C(rz) * (i - 1.5) * .3, y: y - .3 + S(rz) * (i - 1.5) * .3, z: z + .48, sx: .27, sz: .34, sy: .55 }); };
  braco([[-s * 2.5, 9.6, .7], [-s * 3.35, 8.5, 1.6], [-s * 3.5, 8.9, 2.3]], .86); braco([[-s * 3.45, 8.6, 2.1], [-s * 3.3, 10, 2.2], [-s * 3, 11.2, 1.9]], .66); m.add(cil(1.05, 1, 9), D, { x: -s * 3.22, y: 9.9, z: 2.12, rx: -.1, rz: s * .14, sx: .66, sz: .66, sy: .75 }); punho(-s * 3, 11.5, 1.85);
  braco([[s * 2.6, 9.4, .7], [s * 3.5, 8, .7], [s * 3.6, 6.9, 1]], .86); braco([[s * 3.6, 7.1, .9], [s * 3.3, 6.4, 1.7], [s * 2.7, 6.2, 2.3]], .64); m.add(tor(.2, 6, 12), D, { x: s * 3.2, y: 6.35, z: 1.85, ry: s * .9, sx: .62, sy: .62, sz: 1.3 }); punho(s * 2.6, 6.2, 2.5);
  // o martelo, de cabeça no chão
  m.add(cil(.9, 1, 8), D, { x: s * 2.6, y: 2, z: 2.5, sx: .22, sz: .22, sy: 5 }); for (let i = 0; i < 4; i++) m.add(tor(.3, 5, 9), L, { x: s * 2.6, y: 5 - i * .34, z: 2.5, rx: PI / 2, sx: .23, sy: .23, sz: .5 }); m.add(esf(8, 6), L, { x: s * 2.6, y: 7.1, z: 2.5, s: .3 }); m.add(cxb(), L, { x: s * 2.6, y: 1.1, z: 2.5, sx: 2.3, sz: 1.3, sy: 1.25 }); for (const q of [-1, 1]) m.add(cxb(), B, { x: s * 2.6 + q * 1.2, y: 1, z: 2.5, sx: .34, sz: 1.5, sy: 1.45 }); m.add(cx(), M, { x: s * 2.6, y: 1.72, z: 3.17, sx: 1.3, sy: .2, sz: .06 }, 0, false); m.add(cx(), M, { x: s * 2.6, y: 1.72, z: 3.17, rz: PI / 2, sx: .7, sy: .2, sz: .06 }, 0, false);
  // a cabeça baixa: testa, olhos acesos, nariz, orelhas e a barba trançada
  const v = -s * .12, H = (k, c, o, ...x) => m.add(k, c, { ...o, x: (o.x || 0) + v * 2, y: 9.55 + o.y, z: 2.15 + (o.z || 0) }, ...x);
  H(esf(14, 10), A, { y: .15, sx: 1.02, sy: 1.1, sz: 1.02 }); H(cil(1, 1, 14), D, { y: .52, rx: .2, sx: 1.06, sz: 1.06, sy: .32 }); H(cil(1, 1, 6), M, { y: .7, z: 1.02, rx: PI / 2, sx: .2, sz: .2, sy: .12 }, 0, false); H(esf(12, 8), B, { y: .95, z: -.15, sx: .96, sy: .62, sz: .95 }); for (let i = -2; i <= 2; i++) H(mecha([[i * .3, .9, .7], [i * .36, 1.45, .1], [i * .3, 1.1, -.9]], .2, .13, { ponta: .3, barriga: .2, lados: 5 }), D, { y: 0 });
  H(trap(.6, .5), L, { y: -.22, z: 1.05, rx: .1, sx: .42, sz: .5, sy: .62 }); H(esf(8, 6), L, { y: -.18, z: 1.24, sx: .28, sy: .2, sz: .2 });
  for (const q of [-1, 1]) { H(mecha([[q * .12, .3, 1.06], [q * .5, .42, 1], [q * .92, .22, .62]], .2, .17, { ponta: .5, barriga: .3, lados: 6 }), D, { y: 0 }); H(esf(8, 6), M, { x: q * .4, y: .1, z: .9, sx: .17, sy: .1, sz: .12 }, 0, false); H(esf(8, 6), B, { x: q * 1.02, y: .08, z: 0, sx: .2, sy: .34, sz: .24 }); H(esf(8, 6), A, { x: q * .56, y: -.22, z: .8, sx: .34, sy: .3, sz: .28 }); H(mecha([[q * .05, -.42, 1.16], [q * .5, -.5, 1.1], [q * .95, -.95, .8]], .24, .2, { ponta: .15, barriga: .4, lados: 6 }), L, { y: 0 }); }
  for (const [q, w, y1] of [[-.72, .3, -3.1], [-.36, .36, -3.8], [0, .42, -4.3], [.36, .36, -3.8], [.72, .3, -3.1]]) { H(mecha([[q, -.5, .82], [q * 1.15, -1.5, 1.05], [q * 1.1, -2.6, .75], [q * .9, y1, .35]], w, w * .8, { ponta: .25, barriga: .3, lados: 7, seg: 8 }), q % .7 ? B : D, { y: 0 }); H(cil(1, 1, 7), M, { x: q * 1.1, y: -2.75, z: .76, sx: w * .95, sz: w * .85, sy: .24 }, 0, false); }
  // musgo nos ombros
  for (const q of [-1, 1]) m.add(esf(8, 5), '#7fa05c', { x: q * 2.4, y: 10.35, z: .3, sx: .8, sy: .3, sz: .72 }, 0, false); m.add(esf(8, 5), '#8fb066', { x: -s * 1.7, y: 1.2, z: 1.7, sx: .7, sy: .2, sz: .5 }, 0, false);
}

export function bocaJazida(R, x, z) {
  const r = sorte(77), y = Math.max(...[[0, 6], [-4, 3], [4, 3], [0, 0], [-3, -4], [3, -4]].map(([a, b]) => R.alt(x + a, z + b))) + .04, NIVEL = [[7.4, 5.4, 0], [4.4, 5, .16], [1.6, 4.6, .32], [-8.5, 4.2, .48]];
  R.em(x, z, 0, (m) => {
    paredao(m); veios(m); m.add(cxb(), '#07090f', { y: -1, z: -11, sx: 8, sy: 11, sz: .4 }, 0, false);
    for (const s of [-1, 1]) m.dentro({ x: s * 7.7, z: -2.9 }, () => ferreiro(m, s));
    // o arco: pedras talhadas, uma a uma, apoiadas nas costas dos dois
    const N = 11; for (let i = 0; i < N; i++) { const t = i / (N - 1) * 2 - 1, a = t * .62, q = 12.6, X = S(a) * q, Y = C(a) * q + 1.15, g = i === 5; m.add(cx(), g ? EST[3] : EST[(i * 2) % 3], { x: X, y: Y + (g ? .3 : 0), z: -2.5 + (g ? .25 : 0), rz: -a, sx: g ? 1.9 : 1.42, sy: g ? 3 : 2.1, sz: g ? 3.9 : 3.4 }); if (!g) m.add(cx(), VEIO[1], { x: X, y: Y, z: -.77, rz: -a + (i % 2 ? .78 : 0), sx: .5, sy: i % 2 ? .5 : .14, sz: .06 }, 0, false); }
    m.add(cx(), VEIO[2], { y: 14.55, z: -.28, sx: 1.25, sy: .5, sz: .1 }, 0, false); m.add(cx(), VEIO[2], { y: 13.7, z: -.28, sx: .24, sy: 1.3, sz: .1 }, 0, false); for (const s of [-1, 1]) m.add(cxb(), EST[2], { x: s * 7.6, y: 10.4, z: -3.3, sx: 4.6, sz: 2.6, sy: 1.1 });
  }, y);
  // o piso antigo, com degraus baixos, que a grama foi engolindo
  const piso = (a, b) => { for (let i = NIVEL.length - 1; i > 0; i--) if (b < NIVEL[i - 1][0] - 0 && Math.abs(a) < NIVEL[i][1] && b < [7.4, 4.4, 1.6, -.8][i]) return NIVEL[i][2]; return 0; };
  R.em(x, z, 0, (m) => {
    for (const [z1, l, h, z0] of [[4.4, 9.4, .16, -9], [1.6, 8.6, .32, -9], [-.8, 7.6, .48, -11]]) m.add(cxb(), LAJE[2], { y: -1, z: (z1 + z0) / 2, sx: l, sz: z1 - z0, sy: 1 + h - .05 });
    for (let b = 13.4; b > -9; b -= 1.36) for (let a = -6.1; a < 6.2; a += 1.5) { const h = piso(a, b), borda = Math.abs(a) / (h ? 5.2 : 6) + (h ? 0 : suave(6, 14, b) * .55); if ((h && Math.abs(a) > [0, 4.4, 4, 3.5][Math.round(h / .16)]) || r() < suave(.55, 1.2, borda) || (b < -2 && Math.abs(a) > 3.2)) continue; const d = h || R.alt(x + a, z + b) - y + .05; m.add(cxb(), LAJE[Math.floor(r() * 4)], { x: a + r.entre(-.06, .06), z: b + r.entre(-.05, .05), y: d - .26, ry: r.entre(-.05, .05), rx: h ? 0 : r.entre(-.03, .03), rz: h ? 0 : r.entre(-.03, .03), sx: r.entre(1.24, 1.44), sz: r.entre(1.12, 1.28), sy: .26 }, 0, false); }
    for (let i = 0; i < 90; i++) { const a = r.entre(-6.4, 6.4), b = r.entre(-1, 13), h = piso(a, b); if (h && Math.abs(a) < 2.4 && r() < .6) continue; const d = h ? h - .02 : R.alt(x + a, z + b) - y; for (let k = 0; k < 3; k++) m.add(cil(.02, 1, 4), ['#86b04e', '#9bc45c', '#75a045'][k], { x: a + S(k * 2.1) * .09, z: b + C(k * 2.1) * .09, y: d - .02, rx: C(k * 2.1) * .3, rz: -S(k * 2.1) * .3, sx: .045, sz: .045, sy: r.entre(.22, .5) }, 0, false); }
    // terra amontoada e pedra caída ao pé do paredão e dos ferreiros
    for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, a = s * r.entre(4.4, 18), b = r.entre(-3.4, 1.6) - Math.abs(a) * .1, e = r.entre(.25, 1.15) * (Math.abs(a) > 11 ? 1.5 : 1); if ((Math.abs(a) < 5.4 && b > -1.5) || R.alt(x + a, z + b) - y > 1.4) continue; m.add(pedraG(1 + i % 6), ROCHA[i % 4], { x: a, y: R.alt(x + a, z + b) - y + e * .12, z: b, sx: e * 1.2, sy: e * .8, sz: e, ry: i }); }
    for (const s of [-1, 1]) for (const [a, b, e] of [[5.6, 0, 1.3], [8.6, .6, 1.9], [11.4, -.6, 1.7], [14.6, -1.6, 2.4]]) if (R.alt(x + s * a, z + b) - y < .8) m.add(esf(10, 6), e > 1.8 ? '#9dbb62' : '#8f8a78', { x: s * a, y: R.alt(x + s * a, z + b) - y - .2, z: b, sx: e * 1.25, sy: e * .34, sz: e * .9 }, 0, false);
  }, y);
  for (const [z1, l, h, z0] of [[4.4, 9.4, .16, -9], [1.6, 8.6, .32, -9], [-.8, 7.6, .48, -11]]) R.tampo(x, z + (z1 + z0) / 2, l, z1 - z0, 0, y + h);
  for (const s of [-1, 1]) { R.caixa(x + s * 7.7, z - 2.7, 6, 5, 0, 12); R.caixa(x + s * 12, z - 7.2, 17, 6, 0, 30); R.circulo(x + s * 10.3, z - .3, 1.3, 7); R.luz(x + s * 4.1, y + 2.2, z - 5.6, '#cfe6ff', 5, 6); for (const [a, b] of [[4.2, 18], [11.4, 13]]) R.luz(x + s * a, y + b, z + face(s * a, b) + .6, '#bfe4ff', 5, 0); }
  R.caixa(x, z - 12, 9, 2, 0, 12); R.luz(x, y + 2.4, z - 9.6, '#a8dcff', 9, 8); boca(R, 'jazida', x, z - 5.4, 'Entrar na Jazida do Primeiro Metal');
}
