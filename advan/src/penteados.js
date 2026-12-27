// Penteados em camadas: mechas grossas por cima de uma base escura. Cada mecha segue a pele da cabeça e nasce no redemoinho.
import * as T from 'three';
import { livre, lados, tor, ico, esf, cil, corLin } from './geo.js';
import { clamp, lerp, suave } from './util.js';

export const NOVOS = {
  repicado: 'Repicado', lobo: 'Lobo', cortina: 'Cortina', caido: 'Franja caída', topete: 'Topete', puxado: 'Para trás',
  juba: 'Juba', samurai: 'Samurai', maria: 'Maria-chiquinha', princesa: 'Princesa', cachos: 'Cachos de baile', dreads: 'Dreads',
};
export const NOVOS_COBRE = ['lobo', 'cortina', 'juba', 'princesa', 'cachos', 'dreads'], NOVOS_LONGOS = { lobo: 4, juba: 4, samurai: 4, maria: 2, princesa: 4, cachos: 4, dreads: 4 };

/** mecha gorda: larga até perto do fim, com um vinco no meio e as bordas finas */
function tufo(pts, larg, esp, { ponta = 0, seg: s0 = 7, cheio = .58, raiz = .55, redondo = false } = {}) {
  const seg = lados(s0, 4), nl = redondo ? lados(6, 5) : 6, cur = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), pos = [], idx = [], P = new T.Vector3(), Tn = new T.Vector3(), N = new T.Vector3(), B = new T.Vector3();
  const perfil = (t) => (t < cheio ? lerp(raiz, 1, Math.sin(t / cheio * Math.PI / 2)) : lerp(1, ponta, ((t - cheio) / (1 - cheio)) ** 1.35));
  for (let i = 0; i <= seg; i++) {
    const t = i / seg; cur.getPoint(t, P); cur.getTangent(t, Tn); N.set(P.x, Math.max(P.y, 0) * .9, P.z); N.addScaledVector(Tn, -N.dot(Tn)); if (N.lengthSq() < 1e-6) N.set(0, 0, 1); N.normalize(); B.crossVectors(Tn, N).normalize(); const k = perfil(t);
    for (let j = 0; j < nl; j++) { const a = j / nl * Math.PI * 2, y = Math.sin(a), u = Math.cos(a) * larg * k, v = y * (redondo ? 1 : y > 0 ? 1 : .45) * esp * Math.max(k, .15 * (1 - t)); pos.push(P.x + B.x * u + N.x * v, P.y + B.y * u + N.y * v, P.z + B.z * u + N.z * v); }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < nl; j++) { const a = i * nl + j, b = i * nl + (j + 1) % nl; idx.push(a, b, a + nl, b, b + nl, a + nl); }
  for (const [an, t, s] of [[0, 0, -1], [seg, 1, 1]]) { const o = pos.length / 3; cur.getPoint(t, P); cur.getTangent(t, Tn); const k = s * esp * .5 * Math.max(perfil(t), .1); pos.push(P.x + Tn.x * k, P.y + Tn.y * k, P.z + Tn.z * k); for (let j = 0; j < nl; j++) { const a = an * nl + j, b = an * nl + (j + 1) % nl; if (s < 0) idx.push(b, a, o); else idx.push(a, b, o); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal, c = cur.getPoint(0), q = (pos[0] - c.x) * n.getX(0) + (pos[1] - c.y) * n.getY(0) + (pos[2] - c.z) * n.getZ(0); if (q < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; g.setIndex(idx); g.computeVertexNormals(); }
  return livre(g);
}

export function penteado(e, { m, M, volta, pele, c, c2, tom, O, ln, linha, chapeu, HX, HY, HZ, CY, G, solto, laco }) {
  const hsl = new T.Color(c).getHSL({}, T.SRGBColorSpace), escuro = hsl.l < .24, luz = (k) => '#' + new T.Color().setHSL(hsl.h, Math.min(hsl.s, .3), hsl.l + k, T.SRGBColorSpace).getHexString(T.SRGBColorSpace); // cabelo escuro precisa de mais diferença entre as mechas
  const tons = escuro ? [c, luz(.085), luz(.035)] : [c, tom(c, 1.13), tom(c, .88)], fundo = tom(c, .72); let conta = 0;
  /** ponto na pele; abaixo da mandíbula cai reto e fecha um pouco para o pescoço */
  const pt = ([a, y, d]) => { if (y >= -.12) return pele(a, y, d); const p = pele(a, -.12, d), k = Math.min(1, (-.12 - y) / .25); return [p[0] * (1 - .16 * k), y, p[2] * (p[2] < 0 ? 1 : 1 - .05 * k)]; };
  const poe = (P, w, esp, o = {}, cor = null, osso = O.cabeca) => m.add(tufo(P, w, esp, o), cor || tons[conta++ % 3], {}, osso);
  /** mecha pela pele: pts [volta, altura, distância]. Com chapéu, só fica o que aparece embaixo dele */
  const L = (pts, w = .06, esp = .03, o = {}, cor = null, osso = O.cabeca) => { if (ln) { const f = pts[pts.length - 1]; if (f[1] > linha(f[0]) - .05) return; pts = pts.map(([a, y, d]) => { const l = linha(a) - .012; return y > l ? [a, l + (y - l) * .04, Math.min(d, .012)] : [a, y, y > l - .08 ? Math.min(d, .035) : d]; }); esp = Math.min(esp, .026); o = { ...o, raiz: 1.15 }; } poe(pts.map(pt), w, esp, o, cor, osso); };
  /** fileira de mechas: de az a0 até a1; g = quanto gira, f = altura da ponta (número ou função do índice) */
  const fila = (a0, a1, n, y0, f, { d = .05, p = .04, w = .062, e: esp = .032, g = 0, o = {}, osso = O.cabeca, j = .02 } = {}) => { for (let i = 0; i < n; i++) { const a = n > 1 ? lerp(a0, a1, i / (n - 1)) : a0, y1 = (typeof f === 'function' ? f(i, a) : f) + (i % 2 ? j : -j), gi = typeof g === 'function' ? g(a, i) : g, di = d + (i % 3 - 1) * .006; L([[a, y0, y0 > .2 ? .026 : 0], ...(y0 - y1 > .4 ? [[a, y0 - .09, d]] : []), [a + gi * .3, lerp(y0, y1, .38), di], [a + gi * .7, lerp(y0, y1, .74), lerp(di, p, .55) + .006], [a + gi, y1, p]], w, esp, o, null, osso); } };
  const base = (b, v = .02) => { const cl = corLin(c), es = corLin(fundo); M(volta(b), { rente: true, vol: (a, y) => v + .03 * suave(.06, .235, y) }, (x, y) => { const k = suave(.12, .2, y); return es.map((q, i) => lerp(q, cl[i], k)); }); };
  const CURTA = [[0, .13], [20, .125], [40, .11], [56, .06], [68, -.04], [77, -.05], [86, .035], [97, .035], [106, -.09], [120, -.14], [150, -.165], [180, -.17]], ORELHA = [[0, .13], [20, .125], [40, .1], [54, .02], [62, -.1], [74, -.13], [100, -.13], [130, -.15], [180, -.165]];

  /** tufos arrepiados no alto */
  const tufos = (l) => { if (!chapeu) for (const [a, b, h, w] of l) { const A = pele(a, .225, -.005), B = pele(b, .17, .12); poe([A, [lerp(A[0], B[0], .5), .262 + h * .6, lerp(A[2], B[2], .5)], [B[0], .268 + h, B[2]]], w * 1.15, .032, { cheio: .25, raiz: .9 }); } };

  // debaixo do chapéu, a raiz da franja vira uma faixa contínua: sem isso a testa aparece nas frestas
  if (ln && !['topete', 'puxado', 'samurai', 'cachos', 'dreads'].includes(e)) { const s = e === 'cortina' ? [[-58, -8], [8, 58]] : [[-58, 58]]; for (const [a0, a1] of s) { const n = Math.round((a1 - a0) / 12); for (let i = 0; i < n; i++) { const a = lerp(a0, a1, (i + .5) / n); poe([pt([a, linha(a) + .03, .006]), pt([a, linha(a) - .02, .012]), pt([a, linha(a) - .062, .01])], .034, .012, { raiz: 1, ponta: .3, cheio: .5 }); } } }

  if (e === 'repicado') {
    base(CURTA); tufos([[170, 150, .05, .05], [200, 232, .03, .05], [120, 96, .02, .045], [250, 282, .03, .045]]); fila(118, 242, 6, .02, -.2, { d: .045, p: .035, w: .06 }); fila(100, 260, 7, .15, -.07, { d: .062, p: .075, w: .068 }); fila(62, 298, 9, .238, .035, { d: .068, p: .066, w: .078, e: .036, g: (a) => (a < 180 ? 8 : -8) });
    for (const s of [68, 292]) L([[s, .1, .01], [s, .02, .045], [s + (s > 180 ? 2 : -2), -.11, .02]], .034, .022);
    for (const [a, b, y, w] of [[318, 300, .03, .05], [326, 326, .035, .052], [336, 352, .01, .058], [342, 374, .03, .062], [350, 396, .015, .064], [358, 415, .045, .058]]) L([[a, .228, .026], [lerp(a, b, .35), .175, .07], [lerp(a, b, .75), lerp(.17, y, .62), .066], [b, y, .034]], w, .032, {}, a === 342 ? c2 : null);
  } else if (e === 'lobo') {
    base(ORELHA); tufos([[180, 195, .07, .056], [140, 118, .05, .054], [230, 255, .045, .054], [60, 62, .03, .045], [300, 310, .035, .045]]); fila(122, 238, 6, -.02, -.4, { d: .035, p: .075, w: .058, osso: solto, j: .035 }); fila(98, 262, 7, .1, -.2, { d: .06, p: .1, w: .07, j: .03 }); fila(70, 290, 9, .238, -.02, { d: .076, p: .086, w: .082, e: .038 });
    for (const s of [1, -1]) { L([[s * 58, .16, .01], [s * 66, .05, .062], [s * 70, -.1, .05], [s * 66, -.25, .075]], .05, .028, {}, s > 0 ? c2 : null); L([[s * 76, .12, .01], [s * 82, 0, .066], [s * 86, -.14, .06], [s * 82, -.27, .09]], .056, .03); }
    for (const [a, b, y, w] of [[4, 6, .0, .05], [-8, -20, .015, .055], [14, 30, .02, .055], [-18, -42, -.03, .054], [24, 50, -.02, .054]]) L([[a, .23, .026], [lerp(a, b, .4), .16, .068], [lerp(a, b, .8), lerp(.16, y, .65), .058], [b, y, .032]], w, .03, {}, a === -8 ? c2 : null);
  } else if (e === 'cortina') {
    base(ORELHA); fila(108, 252, 7, .05, -.19, { d: .04, p: .022, w: .066 }); fila(84, 276, 8, .236, -.05, { d: .066, p: .045, w: .082, e: .034 });
    for (const s of [1, -1]) { L([[s * 3, .236, .026], [s * 20, .2, .075], [s * 44, .1, .078], [s * 60, -.02, .055], [s * 63, -.13, .02]], .072, .034, { seg: 9 }, s > 0 ? c2 : null); L([[s * 8, .238, .026], [s * 40, .2, .07], [s * 62, .08, .076], [s * 74, -.05, .055], [s * 78, -.17, .025]], .074, .034, { seg: 9 }); L([[s * 2, .225, .026], [s * 12, .17, .058], [s * 26, .1, .058], [s * 42, .035, .034]], .036, .024, { seg: 8 }); }
  } else if (e === 'caido') {
    base(CURTA); tufos([[180, 165, .03, .048], [220, 246, .03, .045]]); fila(115, 245, 6, .0, -.22, { d: .04, p: .03, w: .058 }); fila(96, 264, 7, .16, -.09, { d: .06, p: .07, w: .068 }); fila(70, 280, 8, .238, .02, { d: .066, p: .06, w: .08, e: .034, g: 10 });
    for (const [a, b, y, w] of [[300, 296, -.08, .05], [312, 318, .03, .05], [320, 346, .03, .06], [326, 368, -.01, .066], [332, 386, -.065, .07], [338, 402, -.12, .068], [344, 418, -.16, .06]]) L([[a, .22, .026], [lerp(a, b, .35), .19, .074], [lerp(a, b, .72), lerp(.19, y, .55), .078], [b, y, .036]], w, .032, { seg: 9 }, a === 332 ? c2 : null);
  } else if (e === 'topete') {
    M(volta(CURTA), { vol: .014, rente: true, linhas: 8 }, tom(c, .8)); fila(112, 248, 7, .17, -.03, { d: .034, p: .014, w: .06, e: .02 });
    if (chapeu) return; m.add(esf(12, 9), c, { y: .2, z: .025, sx: .185, sy: .115, sz: .19 }, O.cabeca); for (const [i, a] of [-52, -35, -17, 0, 17, 35, 52].entries()) { const k = Math.cos(a * G), A = pele(a, .125, .004), x = Math.sin(a * G); poe([A, [A[0] * 1.06, .2 + .03 * k, A[2] + .05 * k], [x * .21, .3 + .055 * k, .13 * k + .02], [x * .19 + .01, .3 + .05 * k, -.05], [x * .15, .225, -.14], [x * .1, .13, -.212]], .06, .05, { seg: 11, cheio: .55, raiz: .8, ponta: .08 }, i === 2 ? c2 : null); } L([[-14, .13, .03], [-6, .12, .075], [4, .06, .06], [8, .015, .032]], .022, .016);
  } else if (e === 'puxado' || e === 'samurai') {
    const sam = e === 'samurai'; base(CURTA, .024); const N = [0, HY * .55, -HZ * .95];
    for (let i = 0; i < 9; i++) { const s = (i - 4) / 4 * .76, r = Math.sqrt(1 - s * s), at = (f, d) => { const y = Math.sin(f * G) * r, z = Math.cos(f * G) * r; return [s * (HX + d), y * (HY + d), z * (HZ + d)]; }, x = Math.abs(s), ini = 33 + x * 6; if (chapeu) continue;
      if (sam) { const p = [at(ini, .0), at(ini + 24, .038), at(88, .046), at(118 + x * 8, .036)]; poe([...p.slice(0, 4), [s * .05, .185, -.19]], .052, .026, { seg: 10, cheio: .6, ponta: .5 }, i === 3 ? c2 : null); } else poe([at(ini, 0), at(ini + 22, .05), at(86, .058), at(130, .046), at(168, .036), [s * .17, -.16 - (i % 2) * .03, -.2 - .035 * r], [s * .19, -.24 - (i % 2) * .03, -.25 - .03 * r]], .054, .03, { seg: 12, cheio: .72 }, i === 3 ? c2 : null); }
    for (const s of [1, -1]) for (const [y0, y1, a1] of [[.115, .1, 150], [.07, .035, 158], [.02, -.05, 160]]) L([[s * (50 + (.115 - y0) * 130), y0, .0], [s * 84, lerp(y0, y1, .4) + .012, .042], [s * 120, lerp(y0, y1, .75), .044], [s * a1, y1, .026]], .044, .024, { ponta: .3 });
    fila(104, 256, 7, sam ? .16 : .02, sam ? -.38 : -.16, { d: sam ? .04 : .024, p: sam ? .05 : .03, w: .062, osso: sam ? solto : O.cabeca }); for (const s of [1, -1]) L([[s * 40, .13, .005], [s * 52, .08, .05], [s * 62, -.04, .055], [s * 58, sam ? -.24 : -.15, .045]], .024, .018, {}, s > 0 ? c2 : null);
    if (sam && !chapeu) { m.add(tor(.34, 7, 12), laco, { y: .2, z: -.2, rx: -.85, s: .046 }, O.cabeca); for (const [x, y, z, w] of [[0, .47, -.34, .066], [-.13, .4, -.37, .056], [.13, .41, -.36, .056], [-.07, .28, -.46, .056], [.08, .27, -.45, .054], [0, .37, -.47, .062]]) poe([[0, .19, -.18], [x * .5, .26 + (y - .3) * .3, -.25], [x, y, z]], w, .036, { cheio: .5, raiz: .5 }); }
  } else if (e === 'juba') {
    base(ORELHA); const C = O.cabeca; if (!chapeu) for (const [n, a0, a1, y, y1, d, l] of [[5, 120, 240, .19, .3, .2, .085], [6, 92, 268, .13, .16, .2, .088], [3, 150, 210, .23, .4, .13, .08]]) for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / (n - 1)), A = pele(a, y, -.01), B = pele(a, y, d + (i % 2) * .03); poe([A, [lerp(A[0], B[0], .5), lerp(y, y1, .42) + .02, lerp(A[2], B[2], .5)], [B[0], y1, B[2] - .04]], l, .05, { cheio: .4, raiz: .85 }); }
    for (const [n, a0, a1, y, y1, p] of [[7, 104, 256, .1, -.24, .15], [6, 124, 236, .02, -.46, .1]]) fila(a0, a1, n, y, y1, { d: .09, p, w: .08, e: .046, osso: y1 < -.3 ? solto : C, j: .04 }); fila(66, 294, 7, .236, .06, { d: .1, p: .15, w: .084, e: .046 });
    for (const s of [1, -1]) { L([[s * 56, .17, .01], [s * 66, .07, .08], [s * 74, -.04, .11]], .06, .036); L([[s * 62, .08, .01], [s * 68, -.04, .06], [s * 66, -.2, .06]], .044, .028, {}, s > 0 ? c2 : null); }
    for (const [a, b, y, w] of [[0, 4, -.005, .05], [-14, -24, .02, .058], [14, 28, .015, .058], [-28, -48, -.02, .056], [28, 50, -.01, .056]]) L([[a, .23, .026], [a, .2, .09], [lerp(a, b, .7), .11, .09], [b, y, .036]], w, .036, {}, a === -14 ? c2 : null);
  } else if (e === 'maria') {
    base(ORELHA.map(([a, y]) => [a, a > 60 ? Math.max(y, -.1 - (a - 60) * .0006) : y])); for (const s of [1, -1]) { // tudo corre para o laço de cada lado
      const R = pele(s * 112, chapeu ? .0 : .11, .03); if (!chapeu) { for (const [a, y] of [[178, .2], [178, .08], [172, -.05], [160, -.14], [6, .22], [30, .23]]) { const p1 = pele(s * lerp(a, 112, .45), lerp(y, .13, .35) + .02, .042); poe([pele(s * a, y, .008), p1, [R[0], R[1], R[2]]], .058, .026, { ponta: .45 }); } m.add(tor(.36, 7, 12), laco, { x: R[0] + s * .012, y: R[1] + .008, z: R[2], ry: s * 1.15, s: .046 }, O.cabeca); }
      const X = s * (Math.abs(R[0]) + .02), Z = R[2], osso = (x, Y) => { const q = clamp((CY + R[1] - Y) / .5, 0, 1); return [O.cabelo1, O.cabeca, q * .55]; };
      for (const [dx, dz, l, w] of [[.02, .02, .5, .058], [.05, -.03, .58, .066], [.0, -.06, .52, .056], [.075, .015, .44, .046]]) poe([[X, R[1], Z], [X + s * (.07 + dx * .6), R[1] + .045, Z + dz * .5], [X + s * (.1 + dx), R[1] - .12, Z + dz], [X + s * (.085 + dx), R[1] - l * .65, Z + dz], [X + s * (.05 + dx * 1.6), R[1] - l, Z + dz * 1.4]], w, .04, { seg: 10, cheio: .5, raiz: .4 }, dx === .02 ? c2 : null, osso);
      L([[s * 5, .225, .026], [s * 14, .16, .056], [s * 30, .085, .054], [s * 42, .02, .032]], .054, .028); L([[s * 46, .14, .01], [s * 57, .05, .052], [s * 62, -.06, .05], [s * 58, -.21, .035]], .036, .022); } L([[2, .22, .026], [0, .15, .054], [-4, .05, .034]], .042, .026, {}, c2);
  } else if (e === 'princesa') {
    base(ORELHA); const reto = { cheio: .86, ponta: .72, raiz: .7 }; fila(80, 280, 12, .238, (i, a) => (Math.min(a, 360 - a) < 100 ? -.3 : -.6), { d: .056, p: .04, w: .072, e: .028, osso: solto, j: .006, o: { ...reto, seg: 12 } });
    for (const s of [1, -1]) L([[s * 56, .16, .01], [s * 63, .04, .056], [s * 67, -.1, .05], [s * 66, -.24, .045]], .052, .026, reto, s > 0 ? c2 : null); for (let i = 0; i < 7; i++) { const a = (i - 3) * 14.5; L([[a * .5, .228, .026], [a * .8, .16, .058], [a, .085, .056], [a, .022, .04]], .036, .024, reto, i === 2 ? c2 : null); }
  } else if (e === 'cachos') {
    base(ORELHA, .024); for (const s of [1, -1]) { L([[s * 3, .236, .026], [s * 26, .195, .056], [s * 54, .09, .056], [s * 80, .0, .04]], .066, .028, { seg: 9, ponta: .35 }); L([[s * 4, .24, .026], [s * 70, .2, .054], [s * 92, .09, .054], [s * 104, -.01, .04]], .07, .028, { seg: 9, ponta: .35 }); L([[s * 178, .235, .026], [s * 150, .16, .05], [s * 138, .06, .05], [s * 134, -.05, .034]], .08, .028, { ponta: .4 }); }
    L([[180, .235, .026], [180, .14, .05], [180, .02, .046], [180, -.08, .03]], .08, .028, { ponta: .4 });
    /** cacho: rolo que cai com um sulco em espiral, mais escuro no fundo */
    const claro = [c, c2].map((q) => corLin(q)), cacho = (a, y, l, r, i) => { const p = pt([a, y, .03]), S = lados(20) < 16 ? 10 : 18, K = lados(8, 6), pos = [], idx = [], gira = a < 0 ? -1 : 1, prof = (w, v) => .5 + .5 * Math.cos(w * gira - v * 72 + i * 2.4), raio = (k) => r * Math.sin(Math.min(1, k * 5 + .35) * Math.PI / 2) * (1 - .45 * k * k); for (let k = 0; k <= S; k++) for (let j = 0; j < K; j++) { const u = k / S, v = u * l, w = j / K * Math.PI * 2, q = raio(u) * (.74 + .42 * prof(w, v)); pos.push(Math.sin(w) * q, -v - Math.cos(w * gira - v * 72 + i * 2.4) * .004, Math.cos(w) * q); }
      for (let k = 0; k < S; k++) for (let j = 0; j < K; j++) { const A = k * K + j, B = k * K + (j + 1) % K; idx.push(A, A + K, B, B, A + K, B + K); } pos.push(0, -l - r * .4, 0); const f = pos.length / 3 - 1; for (let j = 0; j < K; j++) idx.push(S * K + j, f, S * K + (j + 1) % K); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const k0 = claro[i % 4 === 1 ? 1 : 0];
      m.add(livre(g), (x, y1, z) => { const h = .66 + .42 * prof(Math.atan2(x, z), -y1); return k0.map((q) => q * h); }, { x: p[0], y, z: p[2], rx: a > 90 || a < -90 ? .08 : 0 }, solto); };
    let i = 0; for (const s of [1, -1]) for (const [a, y, l, r] of [[64, .0, .3, .04], [80, -.01, .36, .046], [98, -.01, .4, .05], [119, -.02, .44, .052], [140, -.03, .46, .052], [160, -.03, .5, .052]]) cacho(s * a, y, l, r, i++); cacho(180, -.03, .52, .052, i);
    if (!chapeu) { const R = pele(180, .1, .07); for (const s of [1, -1]) { m.add(esf(8, 6), laco, { x: R[0] + s * .065, y: R[1] + .01, z: R[2], sx: .062, sy: .042, sz: .02, rz: s * .35 }, O.cabeca); m.add(tufo([[R[0], R[1], R[2]], [s * .04, R[1] - .09, R[2] - .02], [s * .07, R[1] - .19, R[2] - .02]], .024, .01, { ponta: .8 }), laco, {}, O.cabeca); } m.add(ico(1), laco, { x: R[0], y: R[1], z: R[2] - .012, s: .024 }, O.cabeca); }
  } else if (e === 'dreads') {
    base(ORELHA, .022); const o = { redondo: true, cheio: .8, ponta: .55, raiz: .8, seg: 9 }; let i = 0; const D = (a, y0, y1, d, p) => { L([[a, y0, .005], [a, lerp(y0, y1, .3), d + (i % 2) * .022], [a + (i % 3 - 1) * 4, lerp(y0, y1, .65), lerp(d, p, .6) + (i % 2) * .02], [a + (i % 2 ? 4 : -4), y1 + (i % 3) * .03, p]], .028, .028, o, null, y1 < -.2 ? solto : O.cabeca); if (i % 5 === 2 && y1 < -.1) { const q = pt([a, lerp(y0, y1, .82), lerp(d, p, .8)]); m.add(cil(1, 1, 7), '#d9b25a', { x: q[0], y: q[1] - .015, z: q[2], sx: .035, sz: .035, sy: .034 }, y1 < -.2 ? solto : O.cabeca); } i++; };
    for (let k = 0; k < 11; k++) D(100 + k * 16, .06, -.42 - (k % 3) * .04, .045, .04); for (let k = 0; k < 15; k++) D(66 + k * 16.3, .238, -.22 - (k % 2) * .07, .06, .085); for (let k = 0; k < 10; k++) { const s = k < 5 ? 1 : -1, j = k % 5; L([[s * (3 + j * 7), .236, .026], [s * (16 + j * 13), .2, .062 + (j % 2) * .016], [s * (42 + j * 8), .1, .072 + (j % 2) * .016], [s * (58 + j * 5), -.1 - j * .035, .05]], .027, .027, o, k === 1 ? c2 : null); }
  }
}
