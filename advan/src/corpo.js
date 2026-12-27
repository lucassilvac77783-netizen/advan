// Corpos novos: um masculino e um feminino para cada raça. Só valem quando a aparência traz corpo: 2.
import * as T from 'three';
import { esf, livre, lados } from './geo.js';

/* tronco: [altura, raio]; ombro: distância do braço ao centro; braco/perna: grossura; quad: distância entre as pernas;
   larg/alto: escala do corpo; cab: tamanho da cabeça já no mundo; queixo: quanto a cabeça afina embaixo */
const H = [[.74, .131], [.80, .137], [.86, .138], [.95, .139], [1.04, .147], [1.13, .156], [1.20, .150], [1.25, .104], [1.29, .062]];
const M = [[.74, .130], [.80, .146], [.86, .141], [.95, .116], [1.04, .126], [1.13, .138], [1.20, .127], [1.25, .083], [1.29, .051]];
const vezes = (p, f) => p.map(([y, r]) => [y, r * f(y)]);
export const CORPOS = {
  humano: {
    h: { tronco: H, ombro: .200, braco: 1, perna: 1, quad: .083, larg: 1, alto: 1.0, cab: 1.1, queixo: .24, pescoco: 1.12 },
    m: { tronco: M, ombro: .163, braco: .84, perna: .92, quad: .084, larg: .97, alto: .95, cab: 1.1, queixo: .32, pescoco: .88 },
  },
  elfo: {
    h: { tronco: vezes(H, (y) => (y < 1.0 ? .88 : .93)), ombro: .186, braco: .84, perna: .86, quad: .076, larg: .98, alto: 1.06, cab: 1.06, queixo: .34, pescoco: .92 },
    m: { tronco: vezes(M, (y) => (y < 1.0 ? .9 : .9)), ombro: .146, braco: .7, perna: .8, quad: .076, larg: .96, alto: 1.0, cab: 1.06, queixo: .38, pescoco: .76 },
  },
  anao: {
    h: { tronco: vezes(H, (y) => (y < 1.0 ? 1.27 : y < 1.22 ? 1.26 : 1.2)), ombro: .262, braco: 1.52, perna: 1.3, quad: .108, larg: .93, alto: .77, cab: 1.12, queixo: .15, pescoco: 1.6 },
    m: { tronco: vezes(M, (y) => (y < .9 ? 1.2 : y < 1.0 ? 1.28 : 1.16)), ombro: .207, braco: 1.18, perna: 1.2, quad: .104, larg: .91, alto: .735, cab: 1.1, queixo: .24, pescoco: 1.2 },
  },
  lagarto: {
    h: { tronco: vezes(H, (y) => (y < 1.0 ? .84 : .92)), ombro: .19, braco: .82, perna: .84, quad: .078, larg: 1.02, alto: 1.17, cab: 1.06, queixo: .3, pescoco: 1.05 },
    m: { tronco: vezes(M, (y) => (y < 1.0 ? .88 : .9)), ombro: .15, braco: .68, perna: .76, quad: .076, larg: 1.0, alto: 1.12, cab: 1.02, queixo: .34, pescoco: .85 },
  },
};
CORPOS.goblin = CORPOS.humano;
/** porte: [ombro e peito, braço e perna, cintura]; quem é forte engrossa por inteiro, não só em cima */
const PORTE = { h: { magro: [.92, .86, .91], medio: [1, 1, 1], atletico: [1.07, 1.12, 1.04], forte: [1.15, 1.26, 1.12], robusto: [1.18, 1.22, 1.4], bruta: [1.24, 1.46, 1.16] }, m: { magro: [.93, .88, .93], medio: [1, 1, 1], atletico: [1.05, 1.1, 1.03], forte: [1.12, 1.22, 1.1], robusto: [1.15, 1.2, 1.32], bruta: [1.2, 1.5, 1.14] } };

/** onde cada porte chega com o músculo no máximo: quem é largo continua largo, quem é magro fica seco e forte */
const CHEGA = { h: { magro: [1.26, 1.52, 1.04], medio: [1.33, 1.66, 1.1], robusto: [1.36, 1.68, 1.38] }, m: { magro: [1.24, 1.56, 1.03], medio: [1.3, 1.72, 1.09], robusto: [1.32, 1.72, 1.3] } };
/** corpo fino de nascença precisa de mais para aparecer; o do anão já nasce largo */
const PESO = { elfo: 1.18, lagarto: 1.18, anao: .72 };
function comMusculo(s, ap, m) { const a = PORTE[s][ap.porte] || PORTE[s].medio; if (!m) return a; const b = CHEGA[s][ap.porte] || CHEGA[s].medio, k = PESO[ap.raca] || 1; return a.map((v, i) => v + (Math.max(v, i < 2 ? 1 + (b[i] - 1) * k : b[i]) - v) * m); }
export const sexoDe = (ap) => (ap.silhueta === 'curva' ? 'm' : 'h');
export function medidas(ap) {
  const s = sexoDe(ap), c = (CORPOS[ap.raca] || CORPOS.humano)[s], mu = ap.musculo || 0, [om, me, ci] = comMusculo(s, ap, mu), liso = (y) => { const t = Math.max(0, Math.min(1, (y - .93) / .16)); return ci + (om - ci) * t * t * (3 - 2 * t); };
  return { novo: s, c, musculo: Math.max(mu, ap.porte === 'bruta' ? .9 : ap.porte === 'forte' ? .4 : 0), pf: c.tronco.map(([y, r]) => [y, r * (y > 1.22 ? 1 + (om - 1) * .6 : liso(y))]), om: c.ombro / .19 * (.35 + .65 * om), memb: c.perna * (.45 + .55 * me), braco: c.braco * me, ombro: c.ombro * (.4 + .6 * om), quad: c.quad * (.55 + .45 * Math.max(om, ci)), pescoco: c.pescoco * (.5 + .5 * me) };
}

/** grossura do braço do ombro (0) ao punho (1): deltoide, bíceps, cotovelo, antebraço, pulso */
const BRACO = { h: [[0, 1.08], [.12, 1.1], [.3, 1.05], [.42, .94], [.5, .88], [.6, .97], [.72, .93], [.88, .76], [1, .7]], m: [[0, .98], [.12, .97], [.3, .93], [.42, .87], [.5, .84], [.6, .88], [.72, .84], [.88, .72], [1, .67]] };
const em = (t, L) => { for (let i = 1; i < L.length; i++) if (t <= L[i][0]) { const [a, r] = L[i - 1], [b, s] = L[i]; return r + (s - r) * (t - a) / (b - a); } return L[L.length - 1][1]; };
const CAIDA = .7, TOPO = 1.2, COT = .96, PUNHO = .762;
/** bíceps e antebraço saltam, cotovelo e pulso ficam */
const relevo = (y) => { const q = (c, l) => Math.exp(-(((y - c) / l) ** 2)); return .17 * q(1.09, .055) + .1 * q(.895, .045) - .05 * q(COT, .03); };
/** manga ou pele do braço, já ligada ao pescoço por cima do ombro */
export function mangaNova(m, x, cor, folga, ate, punho, O) {
  const B = BRACO[x.novo], base = .05 * x.braco, raio = (y) => em(y > COT ? (TOPO - y) / (TOPO - COT) * .5 : .5 + (COT - y) / (COT - PUNHO) * .5, B) * base * (1 + x.musculo * relevo(y)) + folga, fim = TOPO - (TOPO - PUNHO) * ate;
  for (const [l, s] of [['E', 1], ['D', -1]]) {
    const X = s * x.ombro, r0 = raio(TOPO);
    m.add(esf(14, 9), cor, { x: X, y: TOPO, sx: r0, sy: r0 * CAIDA, sz: r0 }, O['braco' + l]);
    const n = lados(10, 5), pts = []; for (let i = 0; i <= n; i++) { const y = fim + (TOPO - fim) * i / n; pts.push(new T.Vector2(raio(y), y)); }
    m.add(livre(new T.LatheGeometry(pts, lados(12, 7))), cor, { x: X }, (_, y) => { const t = Math.max(0, Math.min(1, (y - COT + .035) / .07)); return [O['braco' + l], O['ant' + l], t]; });
    if (punho && ate >= .9) { const g = new T.LatheGeometry([[0, .0], [1, 0], [1.02, .04], [0, .04]].map((p) => new T.Vector2(p[0] * (raio(fim) + .005), fim - .004 + p[1])), lados(12, 7)); m.add(livre(g), punho, { x: X }, O['ant' + l]); }
    m.add(livre(trapezio(x, s, r0, folga)), cor, {}, O.tronco);
  }
}
/** músculo que desce do pescoço ao ombro: é ele que tira a cara de bola solta */
function trapezio(x, s, r0, folga) {
  const N = lados(9, 5), W = lados(12, 8), p = [], idx = [], x0 = .012, x1 = x.ombro, alto = 1.279 + folga * .4 + (x.pescoco - 1) * .02, h = x.novo === 'h' ? 1 : 1.05;
  for (let i = 0; i <= N; i++) { const t = i / N, X = x0 + (x1 - x0) * t, q = Math.pow(t, h), topo = alto + (TOPO + r0 * CAIDA * .98 - alto) * q, baixo = 1.12 + (TOPO - r0 * .9 - 1.12) * t, cy = (topo + baixo) / 2, ry = (topo - baixo) / 2, rz = (.062 + folga) + (r0 * .99 - .062 - folga) * Math.pow(t, .7) + Math.sin(t * Math.PI) * (x.novo === 'h' ? .02 : .008); for (let j = 0; j < W; j++) { const a = j / W * Math.PI * 2; p.push(s * X, cy + Math.cos(a) * ry, Math.sin(a) * rz); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < W; j++) { const a = i * W + j, b = i * W + (j + 1) % W, c = a + W, d = b + W; if (s > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
