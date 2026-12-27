// Cabelos em mechas. Cada penteado tem traseira, lados e franja em peças separadas, que podem ser trocadas entre si.
// Uma mecha é uma lâmina curva: nasce no redemoinho ou na risca, acompanha a cabeça, se solta e termina em ponta.
import * as T from 'three';
import { livre, lados, corLin, esf, tor, cil } from './geo.js';
import { clamp, lerp, suave } from './util.js';

const RAD = Math.PI / 180, V = (p) => new T.Vector3(...p), DOIS = [1, -1];
/** o corte da mecha: costas arredondadas, quinas finas e barriga quase reta. [de lado, para fora] */
const CORTE = [[-1, 0], [-.58, .64], [0, 1], [.58, .64], [1, 0], [0, -.3]], NC = CORTE.length;
const conta = (h) => { let a = h >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const curva = (P) => new T.CatmullRomCurve3(P.map((p) => (p.isVector3 ? p : V(p))), false, 'centripetal');
const mistura = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

/** as cores do cabelo a partir da escolhida: raiz funda, corpo, ponta clara e brilho */
function tintas(c) {
  const h = new T.Color(c).getHSL({}, T.SRGBColorSpace), f = (dl, ks = 1) => corLin('#' + new T.Color().setHSL(h.h, clamp(h.s * ks, 0, 1), clamp(h.l + dl, 0, 1), T.SRGBColorSpace).getHexString(T.SRGBColorSpace)), e = h.l < .25, cl = h.l > .68, claro = suave(.42, .62, h.l);
  return { corpo: corLin(c), raiz: f(-h.l * (e ? .32 : lerp(.3, .22, claro)), lerp(1.04, .74, claro)), ponta: f(.052), brilho: f(cl ? .16 : .17, e ? .7 : .95), fundo: f(-h.l * lerp(.4, .3, claro), lerp(1.02, .72, claro)) };
}

/** tudo que um penteado usa para se montar */
function oficina({ m, pele, c, c2, O, HX, HY, HZ, CY, laco, solto, semente = 7 }) {
  const cor1 = tintas(c), cor2 = c2 === c ? cor1 : tintas(c2), sorteio = conta(semente * 7919), acaso = (v) => 1 + (sorteio() - .5) * v; let n = 0;
  const uni = (az, el) => { const a = az * RAD, e = el * RAD; return new T.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); };
  const naPele = (v, d) => pele(Math.atan2(v.x, v.z) / RAD, v.y * HY, d), ponto = (az, el, d) => naPele(uni(az, el), d);
  /** altura do ponto na cabeça, em graus: 90 no alto, 0 na linha dos olhos */
  const altura = (P) => Math.atan2(P.y / HY, Math.hypot(P.x / HX, P.z / HZ)) / RAD;
  /** de um lado para fora e do outro também: junta os triângulos numa malha com a face certa para fora. eixo: ponto de dentro perto do anel s */
  function solta1(pos, cores, idx, s, eixo, osso, contorno = true) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const q = g.attributes.normal;
    if (eixo && (pos[s * 3] - eixo.x) * q.getX(s) + (pos[s * 3 + 1] - eixo.y) * q.getY(s) + (pos[s * 3 + 2] - eixo.z) * q.getZ(s) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; g.setIndex(idx); g.computeVertexNormals(); }
    let i = 0; m.add(livre(g), () => cores[i++], {}, osso, contorno);
  }
  /** direção para fora da cabeça num ponto do caminho, já em pé com ele. fora: centro da curva (ponto ou função do caminho) */
  function quadro(cur, t, fora, Q, D, N, B) { cur.getPoint(t, Q); cur.getTangent(t, D); const C = typeof fora === 'function' ? fora(t) : fora; if (C) N.set(Q.x - (C.x ?? C[0]), Q.y - (C.y ?? C[1]), Q.z - (C.z ?? C[2])); else N.set(Q.x, Math.max(Q.y, 0) * .92, Q.z); N.addScaledVector(D, -N.dot(D)); if (N.lengthSq() < 1e-7) N.set(0, 0, 1); N.normalize(); B.crossVectors(D, N).normalize(); }

  /** a lâmina. P: pontos no espaço; cab: até que parte do caminho ela anda encostada na cabeça */
  function lamina(P, { l = .06, e = l * .42, raiz = .55, cheio = .4, ponta = 0, afina = 1.5, seg = 9, cab = 1, fora = null, brilha = 1, anel = 47, tom = 1, tinta = cor1, funda = 1, osso = O.cabeca, contorno = true } = {}) {
    const cur = curva(P), S = lados(seg, 5), Q = new T.Vector3(), D = new T.Vector3(), N = new T.Vector3(), B = new T.Vector3(), ts = Array.from({ length: S + 1 }, (_, i) => i / S), luz = new Map();
    const perfil = (t) => (t < cheio ? lerp(raiz, 1, Math.sin(t / cheio * Math.PI / 2)) : lerp(1, ponta, ((t - cheio) / (1 - cheio)) ** afina));
    // o brilho é uma faixa que dá a volta na cabeça, em zigue-zague de mecha em mecha
    if (brilha && lados(20) >= 16) { const A = anel + (n % 2 ? 5 : -4) + (n % 3) * 2, H = 6.5; let t1 = null, t2 = null, ant = 99; for (let i = 0; i <= 40; i++) { const t = i / 40 * cab; cur.getPoint(t, Q); const a = altura(Q); if (t1 == null && ant > A + H && a <= A + H) t1 = t; if (t1 != null && t2 == null && a <= A - H) t2 = t; ant = a; } if (t1 != null) { t2 ??= Math.min(t1 + .16, .9); const g = .016; for (const [t, k] of [[t1 - g, 0], [t1 + g, 1], [t2 - g, 1], [t2 + g, 0]]) { ts.push(t); luz.set(t, k * brilha); } ts.sort((x, y) => x - y); } }
    const TS = ts.filter((t, i) => t >= 0 && t < .995 && (luz.has(t) || !i || t - ts[i - 1] > .012 || !luz.has(ts[i - 1])) && !(!luz.has(t) && [...luz.keys()].some((k) => Math.abs(k - t) < .022))), pos = [], cores = [], idx = [];
    for (const t of TS) {
      quadro(cur, t, fora, Q, D, N, B); const k = perfil(t), w = l * k, h = e * Math.max(Math.sqrt(k), .25) * (t < .12 ? lerp(.5, 1, t / .12) : 1), ab = t < cab ? 1 : Math.max(0, 1 - (t - cab) * 5), lz = luz.get(t) || 0;
      for (const [u, v] of CORTE) { const b = v * h - ab * (u * w) ** 2 / .5; pos.push(Q.x + B.x * u * w + N.x * b, Q.y + B.y * u * w + N.y * b, Q.z + B.z * u * w + N.z * b); let q = mistura(tinta.raiz, tinta.corpo, lerp(1, suave(0, .42, t), funda)); q = mistura(q, tinta.ponta, suave(.6, 1, t) * .8); if (lz && v > 0) q = mistura(q, tinta.brilho, lz * (u ? .5 : 1)); const f = tom * (v < 0 ? .62 : v === 0 ? .86 : 1); cores.push(q.map((x) => x * f)); }
    }
    const L = TS.length; for (let i = 0; i < L - 1; i++) for (let j = 0; j < NC; j++) { const a = i * NC + j, b = i * NC + (j + 1) % NC; idx.push(a, b, a + NC, b, b + NC, a + NC); }
    cur.getPoint(1, Q); const f = pos.length / 3; pos.push(Q.x, Q.y, Q.z); cores.push(tinta.ponta.map((x) => x * tom)); for (let j = 0; j < NC; j++) idx.push((L - 1) * NC + j, (L - 1) * NC + (j + 1) % NC, f);
    n++; solta1(pos, cores, idx, 2 * NC + 2, cur.getPoint(TS[2]), osso, contorno);
  }

  /** caminho de uma mecha: de a até b pela cabeça ([volta em graus, altura em graus]) e depois solto. d: folga da pele; curva: barriga para o lado; solta: pontos [para fora, de lado, para baixo]; alem: quanto a ponta passa do fim, virando para fora (vira), de lado (lado) ou caindo (queda) */
  function caminho(a, b, { d = .045, p = d * .75, r = -.006, curva: cv = 0, s = 0, sobe = .32, solta = [], alem = 0, vira = 0, lado = 0, queda = 0 } = {}) {
    const A = uni(...a), B = uni(...b), W = new T.Vector3().crossVectors(A, B), an = A.angleTo(B), k = 5, P = []; if (W.lengthSq() < 1e-8) W.set(1, 0, 0); W.normalize();
    for (let i = 0; i <= k; i++) { const t = i / k, v = A.clone().multiplyScalar(Math.sin((1 - t) * an)).addScaledVector(B, Math.sin(t * an)).divideScalar(Math.sin(an) || 1).addScaledVector(W, cv * Math.sin(t * Math.PI) + s * Math.sin(t * 2 * Math.PI)).normalize(); P.push(naPele(v, t < sobe ? lerp(r, d, Math.sin(t / sobe * Math.PI / 2)) : lerp(d, p, (t - sobe) / (1 - sobe)))); }
    const f = P[k], h = Math.hypot(f[0], f[2]) || 1, q = [f[0] / h, f[2] / h]; for (const [fo, la, de] of solta) P.push([f[0] + q[0] * fo + q[1] * la, f[1] - de, f[2] + q[1] * fo - q[0] * la]);
    if (alem) { const F = V(f), D = F.clone().sub(V(P[k - 1])).normalize(), N = new T.Vector3(f[0] / HX ** 2, f[1] / HY ** 2, f[2] / HZ ** 2).normalize(), L = new T.Vector3().crossVectors(N, D); for (const x of [.4, .72, 1]) P.push(F.clone().addScaledVector(D, alem * x * (1 - .12 * x)).addScaledVector(N, vira * x * x).addScaledVector(L, lado * x * x).add(new T.Vector3(0, -queda * x * x, 0)).toArray()); }
    let comp = 0; for (let i = 1; i < P.length; i++) comp += Math.hypot(...P[i].map((x, j) => x - P[i - 1][j])); return { P, comp, preso: k / (P.length - 1) };
  }
  const fio = (a, b, l, o = {}) => { const q = caminho(a, b, o); lamina(q.P, { l, cab: q.preso, tinta: o.dest ? cor2 : cor1, seg: Math.round(7 + q.comp * 9), ...o, tom: (o.tom ?? 1) * acaso(.1) }); };

  /** mecha comprida que cai pelas costas ou pelo ombro, em volta da cabeça na direção az, a R do meio. A raiz começa escondida embaixo das de cima. onda: tamanho do S; abre: quanto a ponta vai para fora */
  function cai(az, R, y0, y1, l, { onda = 0, f = 0, abre = 0, lado = 0, vai = 8.5, dest = false, ...o } = {}) {
    const x = Math.sin(az * RAD) * R, z = Math.cos(az * RAD) * R, P = [[x * .72, y0 + .06, z * .72]], k = onda ? 8 : 5; for (let i = 0; i <= k; i++) { const s = i / k, w = onda * suave(.06, .35, s), g = abre * s * s; P.push([x + x / R * g + Math.sin(s * vai + f) * w + lado * s, lerp(y0, y1, s), z + z / R * g + Math.cos(s * vai + f) * w * .55 - .014 * Math.sin(s * Math.PI)]); }
    lamina(P, { l, e: l * .44, raiz: .8, cheio: .3, afina: 1.6, seg: onda ? 15 : 10, cab: 0, osso: solto, brilha: 0, tinta: dest ? cor2 : cor1, ...o, tom: (o.tom ?? 1) * acaso(.1) });
  }
  /** mecha arrepiada: nasce mais acima (deita, em graus), acompanha a cabeça e dispara em (volta, altura) com h de comprimento, entortando para cima, de lado ou para trás */
  function espinho(az, el, h, l, { deita = 0, sobe = 0, lado = 0, tras = 0, dest = false, ...o } = {}) {
    const q = [Math.cos(az * RAD) * lado, sobe, -Math.sin(az * RAD) * lado - tras], em = (g, d, k) => ponto(az, Math.min(el + g, 89), d).map((x, i) => x + q[i] * k); lamina([em(deita, -.012, 0), em(deita * .5, h * .34, .06), em(deita * .14, h * .66, .4), em(0, h, 1)], { l, e: l * .55, raiz: .8, cheio: .3, afina: 1.1, seg: 9, cab: 0, brilha: 0, tinta: dest ? cor2 : cor1, fora: deita ? null : [0, el > 40 ? -.35 : 0, 0], ...o, tom: acaso(.12) });
  }

  /** rabo de cavalo: um feixe de mechas em volta de um eixo, que engrossa e afina como um pincel. r: grossura no meio */
  function feixe(P, { r = .05, q = 7, l = r, meio = .38, fim = .3, chato = .8, osso = solto, varia = .2, seg = 12 } = {}) {
    const cur = curva(P), D = new T.Vector3(), U = new T.Vector3(), W = new T.Vector3(), gordo = (t) => (t < meio ? lerp(.3, 1, Math.sin(t / meio * Math.PI / 2)) : lerp(1, fim, ((t - meio) / (1 - meio)) ** 1.3)), qt = lados(q, 4);
    for (let i = 0; i < qt; i++) { const a = (i + .3) / qt * Math.PI * 2, te = 1 - sorteio() * varia, pts = []; for (let j = 0; j <= 6; j++) { const t = j / 6 * te, c0 = cur.getPoint(t); cur.getTangent(t, D); U.set(1, 0, 0).addScaledVector(D, -D.x).normalize(); W.crossVectors(D, U); const g = r * gordo(t) * (i % 2 ? 1.06 : .86); pts.push(c0.addScaledVector(U, Math.cos(a) * g).addScaledVector(W, Math.sin(a) * g * chato)); } lamina(pts, { l, e: l * .5, raiz: .5, cheio: .4, afina: 1.4, seg, cab: 0, brilha: 0, osso, fora: (t) => cur.getPoint(t * te), tinta: i === 1 ? cor2 : cor1, tom: acaso(.16) }); }
  }
  /** cacho: a mecha sai da cabeça e enrola sobre si como uma vírgula. r: raio do rolo; deita: para que lado ele tomba, em graus (0 = para o lado de az crescente, -90 = para baixo) */
  function cacho(az, el, r, { h = r * .9, deita = 0, voltas = .92, l = r * 1.3, dest = false, ...o } = {}) {
    const v = uni(az, el), N = new T.Vector3(v.x / HX, v.y / HY, v.z / HZ).normalize(), a = az * RAD, X1 = new T.Vector3(Math.cos(a), 0, -Math.sin(a)), Y1 = new T.Vector3().crossVectors(N, X1).normalize(), dir = X1.clone().multiplyScalar(Math.cos(deita * RAD)).addScaledVector(Y1, Math.sin(deita * RAD)), c0 = V(naPele(v, h)), P = []; for (let i = 0; i <= 8; i++) { const s = i / 8, g = (-140 + s * voltas * 360) * RAD, q = r * lerp(1.05, .42, s ** 1.4); P.push(c0.clone().addScaledVector(dir, -Math.cos(g) * q).addScaledVector(N, Math.sin(g) * q).toArray()); }
    lamina(P, { l, e: r * .46, raiz: .75, cheio: .4, ponta: .12, afina: 1.3, seg: 9, cab: 0, brilha: 0, fora: c0, tinta: dest ? cor2 : cor1, ...o, tom: acaso(.16) });
  }

  /** a raiz: casca fina e escura, com a linha do cabelo desenhada. borda: [volta, altura em metros] de 0 a 180 */
  function raiz(borda, { d = .014, tinta: ti = cor1, alto = .012, clara = 0 } = {}) {
    const tinta = clara ? { raiz: mistura(ti.raiz, ti.corpo, clara), fundo: mistura(ti.fundo, ti.corpo, clara * .6) } : ti;
    const l = [...borda]; for (let i = borda.length - 1; i >= 0; i--) if (borda[i][0] > 0 && borda[i][0] < 180) l.push([360 - borda[i][0], borda[i][1]]); const cols = [], passo = lados(20) < 16 ? 20 : 9; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length], a1 = b[0] < a[0] ? b[0] + 360 : b[0], q = Math.max(1, Math.round((a1 - a[0]) / passo)); for (let k = 0; k < q; k++) cols.push([lerp(a[0], a1, k / q), lerp(a[1], b[1], k / q)]); }
    const R = lados(8, 5), pos = [...pele(0, HY, d + alto)], cores = [tinta.raiz], idx = [], N = cols.length; cols.forEach(([az, y], j) => { const f = Math.acos(clamp(y / HY, -1, 1)); for (let i = 1; i <= R; i++) { const t = i / R; pos.push(...pele(az, HY * Math.cos(f * t), t === 1 ? -.008 : lerp(d + alto, d, suave(.2, .8, t)))); cores.push(mistura(tinta.raiz, tinta.fundo, j % 2 ? .65 : .15)); } });
    for (let j = 0; j < N; j++) { const q = (j + 1) % N; idx.push(0, 1 + j * R, 1 + q * R); for (let i = 0; i < R - 1; i++) { const a = 1 + j * R + i, b = 1 + q * R + i; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
    solta1(pos, cores, idx, 0, null, O.cabeca);
  }

  /** trança de verdade: três mechas que se cruzam ao longo de um caminho. voltas: cruzamentos */
  function tranca(P, { l = .05, voltas = 4, osso = O.cabeca, fim = .6, tufo = .09, fita: fi = laco, fora = null } = {}) {
    const cur = curva(P), Q = new T.Vector3(), D = new T.Vector3(), N = new T.Vector3(), B = new T.Vector3(), S = lados(Math.round(voltas * 6), Math.round(voltas * 3.4)), K = lados(6, 4), larg = (t) => l * lerp(1, fim, t), W = Math.PI * 2 / 1.5;
    for (let f = 0; f < 3; f++) {
      const pos = [], cores = [], idx = [], fase = f / 3 * Math.PI * 2, eixo = [], ti = f === 2 ? cor2 : cor1; for (let i = 0; i <= S; i++) { const t = i / S; quadro(cur, t, fora, Q, D, N, B); const w = fase + t * voltas * W, k = larg(t); eixo.push(Q.clone().addScaledVector(B, Math.sin(w) * k * .62).addScaledVector(N, Math.sin(2 * w) * k * .36)); }
      for (let i = 0; i <= S; i++) { const t = i / S, p = eixo[i], w = fase + t * voltas * W; quadro(cur, t, fora, Q, D, N, B); const dir = eixo[Math.min(S, i + 1)].clone().sub(eixo[Math.max(0, i - 1)]).normalize(), n1 = N.clone().addScaledVector(dir, -N.dot(dir)).normalize(), b1 = new T.Vector3().crossVectors(dir, n1), k = larg(t) * (i === 0 || i === S ? .5 : 1); for (let j = 0; j < K; j++) { const a = j / K * Math.PI * 2, u = Math.cos(a) * k * .56, v = Math.sin(a) * k * .46; pos.push(p.x + b1.x * u + n1.x * v, p.y + b1.y * u + n1.y * v, p.z + b1.z * u + n1.z * v); const frente = suave(-.6, .9, Math.sin(2 * w)) * suave(-.3, .8, Math.sin(a)); cores.push(mistura(mistura(ti.raiz, ti.corpo, .35 + .65 * frente), ti.brilho, frente > .8 ? .35 : 0)); } }
      for (let i = 0; i < S; i++) for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + (j + 1) % K; idx.push(a, b, a + K, b, b + K, a + K); } solta1(pos, cores, idx, 2 * K, eixo[2], osso);
    }
    if (tufo) { quadro(cur, 1, fora, Q, D, N, B); const d = D.clone(), p = Q.clone(), k = l * fim; if (fi) m.add(cil(1, .9, 9), fi, { x: p.x, y: p.y - k * .35, z: p.z, sx: k * 1.02, sz: k * 1.02, sy: k * .8 }, osso); for (const [x, z, h] of [[-.5, .1, .9], [.5, -.1, 1], [0, .25, 1.15]]) lamina([[p.x, p.y, p.z], [p.x + d.x * tufo * .5 + x * k * .9, p.y + d.y * tufo * .5 * h, p.z + d.z * tufo * .5 + z * k], [p.x + d.x * tufo + x * k * .5, p.y + d.y * tufo * h, p.z + d.z * tufo + z * k * .6]], { l: k * .72, e: k * .5, raiz: .6, cheio: .45, seg: 6, brilha: 0, osso, cab: 0, fora: fora || [0, p.y, 0] }); }
  }
  /** trança fina: um cordão só, com gomos encaixados. Leve o bastante para ter muitas na mesma cabeça. bola: cor da conta na ponta */
  function trancinha(P, { l = .02, gomo = l * 1.5, osso = O.cabeca, fora = null, fim = .8, tinta = cor1, bola = null } = {}) {
    const cur = curva(P), G = Math.max(3, lados(Math.round(cur.getLength() / gomo), 3)), Q = new T.Vector3(), D = new T.Vector3(), N = new T.Vector3(), B = new T.Vector3(), pos = [], cores = [], idx = [], C = [[-1, .05, -.3], [-.42, .8, .25], [.42, .8, .25], [1, .05, -.3]], K = C.length, longe = lados(20) < 16, avanca = cur.getLength() / G; let r = 0;
    for (let i = 0; i <= G; i++) for (const [s, w] of i === G ? [[0, .4]] : longe ? [[i % 2 * .3, i % 2 ? 1 : .7]] : [[0, .56], [.72, 1]]) { const t = Math.min(1, (i + s) / G), k = l * lerp(1, fim, t) * w; quadro(cur, t, fora, Q, D, N, B); for (const [u, v, a] of C) { const av = a * avanca * .8; pos.push(Q.x + B.x * u * k + N.x * v * k + D.x * av, Q.y + B.y * u * k + N.y * v * k + D.y * av, Q.z + B.z * u * k + N.z * v * k + D.z * av); cores.push(s ? (v > .5 ? mistura(tinta.corpo, tinta.brilho, .22) : tinta.corpo) : longe ? mistura(tinta.raiz, tinta.corpo, .4) : tinta.raiz); } r++; }
    for (let i = 0; i < r - 1; i++) for (let j = 0; j < K; j++) { const a = i * K + j, b = i * K + (j + 1) % K; idx.push(a, b, a + K, b, b + K, a + K); } solta1(pos, cores, idx, K + 1, cur.getPoint(.72 / G), osso);
    if (bola) { cur.getPoint(1, Q); m.add(cil(.8, .8, 7), bola, { x: Q.x, y: Q.y - l * .9, z: Q.z, sx: l * 1.15, sz: l * 1.15, sy: l * 1.5 }, osso); }
  }
  /** laço de fita com duas alças e duas pontas */
  function fita(p, s, ry = 0) { const R = (x, z) => [p[0] + x * Math.cos(ry) + z * Math.sin(ry), p[2] - x * Math.sin(ry) + z * Math.cos(ry)]; for (const k of DOIS) { const [ax, az] = R(k * s * .95, 0), [bx, bz] = R(k * s * .5, -s * .1), [ex, ez] = R(k * s * .75, -s * .1); m.add(esf(9, 7), laco, { x: ax, y: p[1] + s * .18, z: az, sx: s * .9, sy: s * .52, sz: s * .3, ry, rz: k * .32 }, O.cabeca); lamina([[p[0], p[1], p[2]], [bx, p[1] - s * .9, bz], [ex, p[1] - s * 2, ez]], { l: s * .34, e: s * .12, raiz: .6, cheio: .7, ponta: .8, seg: 6, brilha: 0, cab: 0, tinta: tintas(laco) }); } m.add(esf(8, 6), laco, { x: p[0], y: p[1], z: p[2], s: s * .36 }, O.cabeca); }
  /** peso dos ossos de um rabo preso: perto do nó anda com a cabeça, depois balança */
  const balanco = (y0, comp, z0 = 0) => (X, Y, Z) => { const q = clamp((CY + y0 - Y) / comp, 0, 1); if (Z > z0) return [O.cabeca, O.cabelo1, 1]; return q < .5 ? [O.cabelo1, O.cabeca, Math.min(1, .15 + q * 1.7)] : [O.cabelo2, O.cabelo1, (q - .5) * 2]; };
  return { fio, caminho, lamina, cai, espinho, feixe, cacho, raiz, tranca, trancinha, fita, balanco, tor, esf, cil, O, m, pele, uni, naPele, ponto, HX, HY, HZ, CY, cor1, cor2, laco, solto, sorteio, acaso };
}
/** linha do cabelo, de frente (0) até a nuca (180): [volta, altura em metros a partir do meio da cabeça] */
const BORDAS = {
  curta: [[0, .13], [18, .128], [36, .118], [50, .085], [60, .06], [67, -.035], [76, -.05], [84, .03], [97, .035], [106, -.08], [120, -.135], [150, -.16], [180, -.165]],
  longa: [[0, .13], [18, .128], [36, .115], [50, .06], [60, -.02], [70, -.11], [90, -.13], [120, -.15], [180, -.165]],
  crespa: [[0, .135], [24, .128], [44, .1], [58, .05], [68, -.02], [77, -.03], [84, .035], [97, .035], [106, -.06], [130, -.125], [180, -.145]],
};

/* ---------- os penteados: cada um com traseira (tras), lados e franja ---------- */
const MODELOS = {
  /* ----- curtos ----- */
  /** aventureiro: o vento leva tudo para um lado e as pontas levantam */
  vento: { nome: 'Vento', borda: 'curta',
    tras({ fio }) {
      for (const [a, b, l] of [[158, 142, .046], [184, 170, .054], [206, 194, .05], [230, 220, .044]]) fio([a, 6], [b, -36], l, { d: .026, p: .02, alem: .05, vira: .012, tom: .9 });
      for (const [a, a1, b, b1, l] of [[124, 38, 106, -14, .054], [150, 44, 132, -22, .066], [182, 46, 160, -18, .07], [212, 42, 190, -22, .064], [240, 38, 218, -14, .056]]) fio([a, a1], [b, b1], l, { d: .042, p: .044, curva: .08, alem: .085, vira: .038, lado: .02 });
      for (const [a, a1, b, b1, l, c] of [[200, 82, 98, 26, .076, -.14], [215, 80, 134, 18, .082, -.12], [235, 78, 176, 16, .08, -.08], [258, 76, 218, 18, .074, -.04], [280, 74, 256, 18, .064, 0]]) fio([a, a1], [b, b1], l, { d: .058, p: .06, curva: c, alem: .1, vira: .05, lado: .03 });
      fio([170, 78], [74, 62], .046, { d: .07, p: .096, curva: -.1, alem: .08, vira: .05 }); fio([200, 74], [128, 56], .044, { d: .07, p: .09, curva: -.1, alem: .08, vira: .05 });
    },
    lados({ fio }) { fio([-66, 44], [-78, 4], .042, { d: .038, p: .03, curva: .05, alem: .07, vira: .004 }); fio([-86, 44], [-106, 2], .052, { d: .046, p: .046, curva: .06, alem: .08, vira: .035 }); fio([62, 40], [76, 0], .046, { d: .044, p: .034, curva: -.06, alem: .085, vira: .006 }); fio([84, 44], [92, 4], .05, { d: .05, p: .046, curva: -.05, alem: .08, vira: .03 }); },
    franja({ fio }) { fio([-54, 58], [-52, 18], .042, { d: .05, p: .042, curva: .07, alem: .05, lado: .012 }); fio([-46, 64], [-26, 19], .05, { d: .06, p: .05, curva: .12, alem: .066, lado: .02 }); fio([-40, 68], [2, 20], .058, { d: .07, p: .058, curva: .16, alem: .075, lado: .026, vira: .006, dest: true }); fio([-36, 72], [30, 21], .066, { d: .08, p: .068, curva: .2, alem: .08, lado: .02, vira: .022 }); fio([-30, 76], [58, 26], .072, { d: .086, p: .076, curva: .2, alem: .1, lado: .02, vira: .04 }); },
  },
  /** cavalheiro: risca de lado, uma onda alta na frente e têmporas penteadas para trás */
  espadachim: { nome: 'Espadachim', borda: 'curta',
    tras({ fio }) {
      for (const [a, b, l] of [[132, 126, .036], [152, 148, .042], [172, 170, .044], [192, 194, .044], [212, 216, .042], [230, 236, .036]]) fio([a, 4], [b, -37], l, { d: .026, p: .018, alem: .055, vira: a % 4 ? .012 : .03, tom: .9 });
      for (const [a, a1, b, b1, l, al, vi, la] of [[112, 52, 110, -6, .05, .085, .05, -.012], [138, 58, 132, -18, .056, .09, .034, -.014], [166, 60, 160, -12, .058, .1, .05, -.01], [194, 60, 196, -20, .058, .09, .03, .01], [222, 58, 224, -10, .056, .1, .052, .014], [248, 52, 250, -6, .05, .085, .05, .012]]) fio([a, a1], [b, b1], l, { d: .042, p: .042, alem: al, vira: vi, lado: la });
      for (const [a, a1, b, b1, l, vi, la] of [[84, 80, 100, 24, .064, .045, -.014], [122, 83, 128, 12, .07, .034, -.012], [162, 84, 158, 20, .072, .05, -.012], [200, 84, 194, 10, .072, .034, .012], [238, 83, 230, 20, .07, .048, .014], [276, 80, 260, 24, .064, .045, .014]]) fio([a, a1], [b, b1], l, { d: .054, p: .054, alem: .085, vira: vi, lado: la });
      fio([40, 78], [-104, 70], .052, { d: .062, p: .072, curva: .05, alem: .075, vira: .042 }); fio([130, 82], [212, 58], .05, { d: .062, p: .076, curva: .05, alem: .08, vira: .04 }); fio([-150, 80], [74, 58], .046, { d: .064, p: .074, curva: -.04, alem: .07, vira: .03 });
    },
    lados({ fio }) {
      for (const s of DOIS) { fio([s * 60, 48], [s * 70, -4], .036, { d: .038, p: .03, curva: s * -.04, alem: .1, vira: .006, queda: .02 }); fio([s * 78, 50], [s * 88, 10], .046, { d: .046, p: .044, alem: .08, vira: .028, lado: s * .012 }); fio([s * 96, 48], [s * 106, 0], .044, { d: .044, p: .044, alem: .08, vira: .045, lado: s * .012 }); }
    },
    franja({ fio }) {
      fio([70, 82], [74, 12], .052, { d: .06, p: .052, curva: -.1, alem: .1, vira: .02, lado: .014 }); fio([-60, 82], [-68, 10], .052, { d: .06, p: .052, curva: .1, alem: .11, vira: .014, lado: -.012 });
      fio([60, 82], [54, 14], .046, { d: .07, p: .06, curva: -.1, alem: .1, vira: .012, lado: .016 }); fio([-50, 82], [-46, 12], .05, { d: .07, p: .058, curva: .1, alem: .1, lado: -.008 });
      fio([40, 79], [36, 18], .036, { d: .076, p: .062, curva: -.08, alem: .085, lado: .018, dest: true });
      fio([-20, 83], [-27, 14], .048, { d: .08, p: .064, curva: .1, alem: .09, lado: .004 }); fio([20, 81], [-6, 12], .046, { d: .088, p: .068, curva: .1, alem: .1, lado: .014 });
      fio([16, 66], [12, 24], .018, { d: .072, p: .054, curva: .05, alem: .05, lado: .01 });
    },
  },
  fidalgo: { nome: 'Fidalgo', borda: 'curta',
    tras({ fio }) {
      for (const [a, b, l] of [[122, 136, .042], [146, 156, .046], [178, 178, .048], [210, 202, .046], [236, 222, .042]]) fio([a, 14], [b, -34], l, { d: .024, p: .012, alem: .03, vira: -.006, tom: .9 });
      for (const [a, a1, b, b1, l] of [[142, 72, 122, 6, .064], [168, 76, 148, -6, .07], [196, 76, 178, -10, .072], [222, 74, 208, -6, .07], [250, 68, 236, 4, .064]]) fio([a, a1], [b, b1], l, { d: .042, p: .03, curva: .05, alem: .05, e: l * .3 });
    },
    lados({ fio }) { for (const s of DOIS) { fio([s * 60, 22], [s * 67, -12], .024, { d: .022, p: .014, alem: .03 }); for (const [a, e0, az, e1, l] of [[58, 11, 124, -10, .034], [55, 21, 132, 4, .042], [51, 31, 138, 18, .048], [46, 41, 142, 32, .05]]) fio([s * a, e0], [s * az, e1], l, { d: .032, p: .024, curva: s * .1, alem: .035, e: l * .26 }); } },
    franja({ fio }) { for (const [a, a1, b, b1, l, d, k] of [[-84, 72, 106, 34, .072, .066, 0], [-52, 66, 88, 35, .076, .09, 0], [-38, 54, 70, 37, .076, .106, 1], [-31, 41, 55, 36, .064, .104, 0]]) fio([a, a1], [b, b1], l, { d, p: d * .55, sobe: .42, alem: .055, vira: -.008, afina: 1.3, funda: .7, dest: !!k }); fio([-26, 40], [6, 24], .018, { d: .07, p: .05, curva: .1, alem: .05, lado: -.026 }); },
  },
  /** rebelde: pontas grandes que acompanham a cabeça e disparam para cima e para trás */
  ourico: { nome: 'Ouriço', borda: 'curta',
    tras({ fio, espinho }) {
      for (const [a, b, l] of [[122, 118, .046], [148, 146, .05], [180, 180, .052], [212, 214, .05], [238, 242, .046]]) fio([a, 8], [b, -30], l, { d: .028, p: .026, alem: .06, vira: .022, tom: .88 });
      for (const [a, e, h, l] of [[106, 2, .1, .062], [131, -6, .12, .068], [156, 2, .11, .066], [181, -7, .13, .07], [206, 2, .11, .066], [231, -6, .12, .068], [255, 2, .1, .062]]) espinho(a, e, h, l, { deita: 44, tras: .03, sobe: -.01 });
      for (const [a, e, h, l, k] of [[90, 38, .12, .082, 0], [122, 30, .145, .09, 0], [158, 40, .16, .094, 1], [200, 31, .165, .094, 0], [237, 39, .15, .09, 0], [270, 37, .12, .082, 0]]) espinho(a, e, h, l, { deita: -7, sobe: .05, tras: .035, dest: !!k });
      for (const [a, e, h, l] of [[62, 62, .12, .08], [140, 60, .16, .092], [220, 63, .15, .092], [-64, 63, .125, .08], [10, 78, .11, .076]]) espinho(a, e, h, l, { deita: 5, sobe: .035, tras: .045 });
    },
    lados({ fio }) { for (const s of DOIS) { fio([s * 62, 36], [s * 71, 2], .04, { d: .04, p: .034, alem: .07, vira: .01 }); fio([s * 80, 50], [s * 83, 16], .052, { d: .05, p: .052, alem: .08, vira: .045, afina: 1.2 }); } },
    franja({ fio }) { for (const [a, a1, b, b1, l, d, al, vi, la] of [[-50, 58, -46, 24, .046, .06, .06, .035, -.02], [-24, 62, -28, 22, .054, .08, .08, .03, -.02], [2, 64, -4, 18, .056, .09, .085, .012, -.012], [26, 62, 20, 23, .052, .08, .075, .03, .02], [50, 58, 44, 25, .046, .06, .06, .035, .02]]) fio([a, a1], [b, b1], l, { d, p: d * .8, alem: al, vira: vi, lado: la, afina: 1.2 }); },
  },
  /** leve e esperto: nuca batida, uma franja comprida que cai de lado e uma pluma em pé no alto */
  pluma: { nome: 'Pluma', borda: 'curta',
    tras({ fio, lamina, ponto }) {
      for (const [a, b] of [[110, 114], [128, 132], [146, 148], [164, 166], [182, 182], [200, 198], [218, 214], [236, 232], [252, 248]]) fio([a, 2], [b, -33], .032, { d: .017, p: .009, alem: .032, tom: .84 });
      for (const [a, a1, b, b1, l, vi] of [[116, 74, 104, 14, .062, .034], [138, 78, 124, 2, .06, .042], [158, 80, 144, 12, .068, .036], [184, 80, 166, -2, .064, .044], [208, 80, 190, 10, .068, .036], [232, 78, 214, 0, .062, .042], [254, 74, 238, 12, .064, .034]]) fio([a, a1], [b, b1], l, { d: .054, p: .05, curva: .05, alem: .08, vira: vi, lado: -.012 });
      fio([200, 76], [52, 66], .06, { d: .07, p: .086, curva: -.03, alem: .06, vira: -.004 });
      const q = ponto(140, 80, .02); lamina([q, [q[0] - .012, q[1] + .075, q[2] - .012], [q[0] + .02, q[1] + .125, q[2] + .012], [q[0] + .066, q[1] + .125, q[2] + .05]], { l: .036, e: .016, raiz: .5, cheio: .5, afina: 1.2, seg: 8, cab: 0, brilha: 0 });
    },
    lados({ fio }) { for (const s of DOIS) { fio([s * 72, 60], [s * 71, 0], .046, { d: .046, p: .03, curva: s * .05, alem: .08, vira: -.008, lado: s * .012 }); fio([s * 92, 60], [s * 90, 12], .05, { d: .05, p: .044, alem: .08, vira: .03 }); } },
    franja({ fio }) { for (const [a, a1, b, b1, l, d, al, k] of [[38, 60, 46, 14, .036, .05, .05, 0], [32, 68, 16, 20, .046, .062, .06, 0], [30, 72, -10, 16, .056, .072, .08, 0], [32, 76, -34, 12, .064, .08, .1, 1], [36, 78, -56, 8, .066, .082, .11, 0]]) fio([a, a1], [b, b1], l, { d, p: d * .7, curva: -.17, alem: al, lado: -.016, vira: -.008, dest: !!k }); },
  },
  /* ----- médios ----- */
  /** sonhador: duas cortinas que abrem no meio e viram para fora no queixo */
  poeta: { nome: 'Poeta', borda: 'longa',
    tras({ fio }) {
      for (const [a, b, l] of [[112, 108, .05], [134, 130, .054], [158, 156, .056], [180, 180, .058], [202, 204, .056], [226, 230, .054], [248, 252, .05]]) fio([a, 12], [b, -40], l, { d: .034, p: .03, alem: .1, vira: a % 3 ? .05 : .03, queda: .01, tom: .9 });
      for (const [a, a1, b, b1, l] of [[104, 76, 112, -4, .068], [136, 80, 138, -14, .074], [172, 82, 166, -8, .078], [208, 82, 196, -16, .076], [240, 80, 226, -8, .074], [262, 76, 252, -4, .068]]) fio([a, a1], [b, b1], l, { d: .054, p: .046, alem: .1, vira: .03 });
      fio([176, 82], [150, 60], .034, { d: .056, p: .07, alem: .06, vira: .03 });
    },
    lados({ fio }) { for (const s of DOIS) fio([s * 4, 76], [s * 82, 2], .07, { d: .064, p: .054, curva: s * -.14, alem: .13, vira: .04, queda: .02, lado: s * -.02 }); },
    franja({ fio }) { for (const s of DOIS) { fio([s * 3, 70], [s * 66, 4], .06, { d: .074, p: .058, curva: s * -.17, alem: .14, vira: .022, queda: .02, lado: s * .012, dest: s > 0 }); fio([s * 2, 62], [s * 50, 12], .05, { d: .08, p: .056, curva: s * -.17, alem: .11, queda: .02, lado: s * .02 }); fio([s * 3, 54], [s * 30, 24], .026, { d: .064, p: .05, curva: s * -.08, alem: .05, lado: s * .014 }); } },
  },
  /** selvagem: repicado, dois tufos que lembram orelhas e fios finos escapando no pescoço */
  raposa: { nome: 'Raposa', borda: 'longa',
    tras({ fio, cai, espinho }) {
      for (const [a, R, y1, l, la] of [[130, .19, -.33, .034, -.03], [150, .2, -.4, .04, -.02], [172, .2, -.43, .044, .02], [194, .2, -.38, .042, .01], [214, .2, -.42, .038, .03], [234, .19, -.32, .032, .03]]) cai(a, R, -.06, y1, l, { abre: .05, lado: la, tom: .92 });
      for (const [a, b, b1, l, al, vi] of [[106, 104, -20, .052, .1, .06], [130, 126, -30, .058, .11, .06], [156, 152, -24, .06, .1, .055], [180, 182, -32, .062, .12, .06], [206, 208, -24, .06, .1, .055], [230, 234, -30, .058, .11, .06], [254, 256, -20, .052, .1, .06]]) fio([a, 24], [b, b1], l, { d: .046, p: .046, alem: al, vira: vi, queda: .012 });
      for (const [a, a1, b, b1, l] of [[92, 74, 92, 22, .062], [122, 78, 122, 12, .07], [160, 80, 152, 18, .074], [200, 80, 190, 10, .074], [236, 78, 226, 18, .07], [268, 74, 262, 22, .062]]) fio([a, a1], [b, b1], l, { d: .06, p: .066, alem: .1, vira: .055 });
      for (const s of DOIS) { espinho(s * 56, 54, .15, .078, { deita: 12, sobe: .055, lado: s * .01, tras: .02 }); espinho(s * 74, 46, .11, .056, { deita: 14, sobe: .02, lado: s * .02, tras: .02 }); espinho(s * 36, 60, .1, .048, { deita: 12, sobe: .035 }); }
    },
    lados({ fio }) { for (const s of DOIS) { fio([s * 54, 46], [s * 64, -2], .044, { d: .052, p: .042, curva: s * -.05, alem: .13, vira: .014, queda: .02 }); fio([s * 74, 40], [s * 78, -8], .046, { d: .052, p: .05, alem: .13, vira: .045, queda: .02 }); } },
    franja({ fio }) { for (const [a, a1, b, b1, l, d, al, la] of [[-44, 60, -50, 18, .042, .06, .07, -.01], [44, 60, 50, 18, .042, .06, .07, .01], [-24, 64, -28, 18, .048, .072, .075, -.012], [24, 64, 26, 19, .046, .072, .07, .012], [2, 66, -2, 15, .046, .08, .09, .012]]) fio([a, a1], [b, b1], l, { d, p: d * .74, alem: al, lado: la, vira: .004, dest: a === -24 }); },
  },
  /** alegre: na altura do queixo, com as pontas viradas para fora como a boca de um sino, e um lado preso atrás da orelha */
  sino: { nome: 'Sino', borda: 'curta',
    tras({ fio }) {
      for (const [a, l] of [[122, .042], [145, .046], [168, .048], [192, .048], [215, .046], [238, .042]]) fio([a, 6], [a, -40], l, { d: .022, p: .018, alem: .045, vira: .004, tom: .84 });
      for (const [a, b, b1, l, vi] of [[104, 104, -16, .058, .075], [128, 129, -22, .062, .07], [153, 155, -18, .064, .078], [181, 183, -24, .066, .07], [208, 210, -18, .064, .078], [233, 234, -22, .062, .07], [257, 255, -16, .058, .075]]) fio([a, 46], [b, b1], l, { d: .05, p: .064, alem: .085, vira: vi, queda: -.035, afina: 1.5, cheio: .6 });
      for (const [a, a1, b, b1, l] of [[104, 78, 116, 6, .07], [140, 80, 142, -2, .074], [176, 82, 170, 5, .078], [212, 80, 196, -3, .074], [244, 78, 222, 5, .072], [270, 76, 246, -1, .066]]) fio([a, a1], [b, b1], l, { d: .06, p: .064, alem: .075, vira: .05, queda: -.015, afina: 1.4, cheio: .5 });
    },
    lados({ fio, m, cil, ponto, O }) {
      fio([22, 78], [84, -8], .068, { d: .062, p: .062, curva: -.1, alem: .09, vira: .08, queda: -.035, afina: 1.5, cheio: .55 }); fio([16, 70], [66, -6], .046, { d: .068, p: .056, curva: -.12, alem: .085, vira: .055, queda: -.02, afina: 1.4 });
      // do outro lado, tudo vai para trás da orelha e fica preso por dois grampos
      for (const [a, a1, b, b1, l, d, cv] of [[-22, 76, -128, 8, .066, .05, -.1], [-34, 60, -124, -2, .058, .044, -.1], [-46, 42, -119, -11, .048, .036, -.12], [-55, 27, -114, -17, .036, .028, -.14]]) fio([a, a1], [b, b1], l, { d, p: d * .8, curva: cv, alem: .045, e: l * .32 });
      for (const e of [30, 37]) { const p = ponto(-72, e, .05), q = ponto(-90, e - 5, .054), v = q.map((x, i) => x - p[i]), c = Math.hypot(...v); m.add(cil(1, 1, 6), '#d9b25a', { x: p[0], y: p[1], z: p[2], sx: .0058, sz: .0058, sy: c, rx: -Math.acos(clamp(v[1] / c, -1, 1)), ry: Math.atan2(-v[0], -v[2]) }, O.cabeca); }
    },
    franja({ fio }) { for (const [a, a0, b1, l, d, k] of [[-39, -16, 21, .036, .05, 0], [-25, -10, 17, .044, .06, 0], [-9, -3, 19, .046, .064, 1], [8, 4, 16, .048, .066, 0], [25, 11, 18, .046, .064, 0], [41, 17, 14, .042, .06, 0]]) fio([a0, 70], [a, b1], l, { d, p: d * .74, alem: .05, vira: -.002, lado: a * .0003, afina: 1.9, cheio: .5, dest: !!k }); },
  },
  /** expansivo: nuvem de cachos, cada um enrolado para um lado */
  nuvem: { nome: 'Nuvem', borda: 'crespa', raiz: { d: .05, alto: .03, clara: .5 },
    tras({ cacho, sorteio }) { let i = 0; for (const [el, az, r] of [[-24, [116, 141, 167, 193, 219, 244], .044], [-1, [104, 131, 158, 184, 211, 238, 260], .054], [24, [94, 124, 155, 186, 217, 248, 270], .06], [49, [82, 122, 163, 204, 245, 282], .064], [73, [52, 124, 196, 268, 340], .064], [89, [10], .06]]) for (const a of az) { i++; cacho(a, el + (sorteio() - .5) * 7, r * (.92 + sorteio() * .18), { h: el < -9 ? .036 : .05, deita: (i % 2 ? -52 : -128) + (sorteio() - .5) * 50 }); } },
    lados({ cacho }) { for (const s of DOIS) for (const [a, el, r, dt] of [[73, 3, .044, -60], [66, 25, .052, -44], [88, 14, .048, -120], [57, 45, .058, -20]]) cacho(s * a, el, r, { h: .046, deita: s > 0 ? dt : 180 - dt }); },
    franja({ cacho }) { for (const [a, el, r, dt, k] of [[-43, 35, .042, -110, 0], [-21, 38, .048, -66, 0], [3, 36, .048, -112, 1], [26, 39, .046, -60, 0], [47, 34, .042, -84, 0], [-30, 58, .06, -40, 0], [8, 60, .062, -140, 0], [41, 58, .058, -70, 0]]) cacho(a, el, r, { h: el > 50 ? .052 : .042, deita: dt, dest: !!k }); },
  },
  /* ----- longos ----- */
  /** romântico: risca de lado, um lado atrás da orelha e ondas largas nas costas */
  cascata: { nome: 'Cascata', borda: 'curta',
    tras({ fio, cai, solto }) {
      for (const [a, y1, l, f] of [[138, -.42, .056, 0], [160, -.52, .064, .5], [182, -.55, .068, 1], [204, -.51, .064, 1.5], [224, -.42, .056, 2]]) cai(a, .2, -.06, y1, l, { onda: .022, f, tom: .84 });
      for (const [a, y1, l, f, k] of [[126, -.36, .054, .2, 0], [145, -.5, .062, .7, 0], [165, -.57, .068, 1.2, 1], [186, -.6, .07, 1.7, 0], [207, -.54, .066, 2.2, 0], [228, -.44, .058, 2.7, 0]]) cai(a, .236, -.02, y1, l, { onda: .03, f, abre: .025, dest: !!k });
      for (const [a, a1, b, l, al] of [[100, 74, 114, .068, .12], [130, 78, 136, .076, .16], [164, 80, 160, .082, .18], [198, 80, 186, .082, .2], [232, 78, 212, .078, .16], [262, 74, 238, .07, .12]]) fio([a, a1], [b, -12], l, { d: .052, p: .05, alem: al, vira: .02, queda: .03, lado: a % 4 ? .035 : -.035, osso: solto });
    },
    lados({ fio, solto }) { fio([10, 78], [88, 0], .072, { d: .062, p: .054, curva: -.1, solta: [[.018, .0, .08], [.034, .018, .16], [.014, .0, .25], [.02, -.02, .31]], osso: solto }); fio([10, 72], [68, 2], .064, { d: .072, p: .054, curva: -.14, solta: [[.012, -.01, .09], [.026, .014, .17], [.0, .004, .25], [.012, -.016, .32]], osso: solto, dest: true }); fio([-12, 66], [-112, 6], .07, { d: .046, p: .036, curva: -.1, alem: .06, queda: .02 }); fio([-18, 54], [-108, -6], .056, { d: .038, p: .026, curva: -.1, alem: .05, queda: .02 }); fio([-34, 38], [-62, 0], .022, { d: .038, p: .036, curva: .04, solta: [[.008, .01, .06], [-.002, -.01, .12], [.008, 0, .17]] }); },
    franja({ fio }) { fio([6, 64], [48, 14], .054, { d: .08, p: .056, curva: -.16, solta: [[.006, .012, .06], [.012, .02, .12], [-.002, .004, .19]] }); fio([-6, 62], [22, 22], .034, { d: .066, p: .05, curva: -.1, alem: .06, lado: .02 }); },
  },
  /** sereno, dos elfos: liso até a cintura, com duas trancinhas presas atrás */
  luar: { nome: 'Luar', borda: 'longa',
    tras({ fio, cai, tranca, fita, ponto, solto }) {
      for (const [a, y1, l] of [[136, -.48, .052], [158, -.6, .06], [180, -.66, .064], [202, -.6, .06], [224, -.5, .052]]) cai(a, .2, -.06, y1, l, { tom: .84, abre: .02, cheio: .6, afina: 2.4 });
      for (const [a, y1, l, k] of [[122, -.44, .05, 0], [140, -.56, .058, 0], [160, -.64, .062, 1], [180, -.62, .062, 0], [201, -.6, .058, 0], [221, -.5, .052, 0], [238, -.42, .048, 0]]) cai(a, .236, -.02, y1, l, { abre: .03, cheio: .62, afina: 2.2, dest: !!k });
      for (const [a, a1, b, l] of [[96, 76, 114, .07], [128, 80, 136, .076], [160, 82, 160, .08], [200, 82, 184, .08], [232, 80, 208, .076], [264, 76, 232, .07], [282, 74, 248, .06]]) fio([a, a1], [b, -10], l, { d: .046, p: .052, alem: .24, vira: .02, queda: .05, osso: solto, afina: 2 });
      for (const s of DOIS) tranca([ponto(s * 34, 44, .062), ponto(s * 70, 36, .076), ponto(s * 112, 26, .072), ponto(s * 150, 18, .076), ponto(s * 178, 14, .084)], { l: .024, voltas: 4.5, fim: .9, tufo: 0 }); fita(ponto(180, 12, .098), .04);
    },
    lados({ fio, solto }) { for (const s of DOIS) fio([s * 3, 78], [s * 88, 0], .066, { d: .054, p: .046, curva: s * -.12, solta: [[.012, 0, .1], [.022, .0, .2], [.02, .0, .32]], osso: solto, afina: 2 }); },
    franja({ fio }) { for (const s of DOIS) { fio([s * 3, 68], [s * 62, 4], .042, { d: .06, p: .046, curva: s * -.14, solta: [[.004, s * -.006, .1], [.0, s * -.01, .22], [.006, s * -.004, .36]], afina: 2 }); fio([s * 2, 58], [s * 22, 24], .026, { d: .056, p: .044, curva: s * -.07, alem: .07, lado: s * .008 }); } },
  },
  /** guerreiro: juba para trás, sem franja, larga nos ombros */
  leao: { nome: 'Leão', borda: 'longa',
    tras({ fio, cai, solto }) {
      for (const [a, y1, l, la] of [[122, -.36, .058, -.03], [148, -.46, .066, -.02], [176, -.5, .07, 0], [204, -.46, .066, .02], [232, -.36, .058, .03]]) cai(a, .2, -.04, y1, l, { abre: .06, lado: la, tom: .86 });
      for (const [a, b, b1, l, al, vi] of [[100, 104, -10, .062, .17, .09], [126, 128, -20, .07, .18, .08], [154, 154, -14, .074, .2, .075], [180, 182, -22, .076, .2, .08], [206, 208, -14, .074, .2, .075], [234, 234, -20, .07, .18, .08], [260, 256, -10, .062, .17, .09]]) fio([a, 32], [b, b1], l, { d: .066, p: .078, alem: al, vira: vi, queda: .05, osso: solto });
    },
    lados({ fio, solto }) { for (const s of DOIS) { fio([s * 60, 18], [s * 100, -2], .05, { d: .05, p: .06, curva: s * .06, alem: .16, vira: .07, queda: .06, osso: solto }); fio([s * 64, 6], [s * 82, -16], .036, { d: .036, p: .044, alem: .13, vira: .04, queda: .04 }); } },
    franja({ fio }) { for (const [a, b, b1, l, d] of [[-58, -104, 28, .056, .07], [-42, -124, 38, .064, .085], [-25, -148, 40, .07, .1], [-8, -172, 36, .074, .108], [10, 168, 42, .074, .11], [27, 146, 38, .07, .1], [43, 122, 40, .064, .085], [58, 102, 28, .056, .07]]) fio([a, 37], [b, b1], l, { d, p: .086, sobe: .36, alem: .13, vira: .055, queda: .02, funda: .6, dest: a === 27 }); fio([-24, 38], [-41, 14], .02, { d: .022, p: .02, curva: .07, alem: .07, lado: -.02 }); },
  },
  /* ----- presos ----- */
  /** ligeiro: rabo de cavalo alto e cheio, com fios soltos na frente das orelhas */
  cometa: { nome: 'Cometa', borda: 'curta',
    tras({ fio, feixe, balanco, ponto, m, tor, laco, O }) {
      const no = [180, 46], R = ponto(...no, .05); for (const [a, a1, l, c] of [[180, -36, .058, 0], [152, -34, .058, .04], [208, -34, .058, -.04], [126, -28, .058, .06], [234, -28, .058, -.06], [104, -20, .056, .06], [256, -20, .056, -.06], [86, 6, .056, .06], [274, 6, .056, -.06], [66, 22, .056, .04], [294, 22, .056, -.04], [46, 34, .06, .02], [314, 34, .06, -.02], [24, 38, .062, 0], [336, 38, .062, 0], [0, 40, .062, 0]]) fio([a, a1], no, l, { d: .036, p: .05, r: -.004, curva: c, ponta: .3, afina: 1.2, cheio: .5, sobe: .4 });
      m.add(tor(.36, 7, 12), laco, { x: R[0], y: R[1] + .01, z: R[2] - .008, rx: .75, s: .05 }, O.cabeca);
      feixe([[0, R[1], R[2] + .01], [0, R[1] + .06, R[2] - .06], [0, R[1] + .035, R[2] - .14], [0, R[1] - .12, R[2] - .2], [.012, -.17, -.42], [.03, -.4, -.38]], { r: .066, q: 9, l: .058, osso: balanco(.12, .5, -.24), seg: 13 });
    },
    lados({ fio }) { for (const s of DOIS) fio([s * 58, 28], [s * 68, -6], .026, { d: .04, p: .036, solta: [[.01, 0, .06], [.0, s * -.012, .12], [.012, s * -.004, .18]] }); },
    franja({ fio }) { for (const [a, a1, b, b1, l, d, al, la] of [[10, 60, 44, 16, .046, .068, .08, .02], [4, 62, 20, 20, .042, .07, .06, .014], [-4, 60, -14, 20, .04, .066, .055, -.01], [-10, 58, -42, 16, .046, .066, .085, -.02]]) fio([a, a1], [b, b1], l, { d, p: d * .72, curva: a > 0 ? -.08 : .08, alem: al, lado: la, dest: a === 10 }); },
  },
  /** distraído: coque enrolado às pressas, com a pena de escrever espetada e fios caindo */
  ninho: { nome: 'Ninho', borda: 'curta',
    tras({ fio, lamina, ponto, m, esf, cil, cor1, cor2, O, acaso }) {
      const no = [180, 58], R = ponto(...no, .07), c = [R[0], R[1] + .036, R[2] - .012], p0 = .09; for (const [a, a1, l, cv] of [[180, -34, .06, 0], [150, -32, .058, .06], [210, -32, .058, -.06], [122, -26, .058, .08], [238, -26, .058, -.08], [98, -14, .056, .08], [262, -14, .056, -.08], [76, 14, .054, .06], [284, 14, .054, -.06], [52, 32, .058, .04], [308, 32, .058, -.04], [26, 38, .06, .02], [334, 38, .06, -.02], [0, 40, .06, 0]]) fio([a, a1], no, l, { d: .042 + (a % 4 ? .008 : 0), p: .05, r: -.004, curva: cv, ponta: .35, afina: 1.2, cheio: .5, sobe: .4 });
      m.add(esf(12, 9), '#' + new T.Color(...cor1.raiz).getHexString(), { x: c[0], y: c[1], z: c[2], sx: p0, sy: p0 * .82, sz: p0 }, O.cabeca); m.add(cil(.8, 1.1, 10), '#' + new T.Color(...cor1.raiz).getHexString(), { x: R[0], y: R[1] - .06, z: R[2] + .008, sx: .055, sz: .055, sy: .08 }, O.cabeca, false);
      const giro = (f0, vai, la0, la1, q, l, tinta) => { const P = []; for (let k = 0; k <= 7; k++) { const s = k / 7, f = (f0 + vai * s) * RAD, la = lerp(la0, la1, s) * RAD; P.push([c[0] + Math.cos(f) * Math.cos(la) * q, c[1] + Math.sin(la) * q * .84, c[2] + Math.sin(f) * Math.cos(la) * q]); } lamina(P, { l, e: l * .56, raiz: .5, cheio: .5, ponta: .05, afina: 1.3, seg: 12, cab: 0, brilha: 0, fora: c, tinta, funda: .7, tom: acaso(.24) }); };
      for (const [f, vai, a, b, l, q] of [[10, 210, -40, 4, .05, .098], [130, 210, -36, 10, .048, .1], [250, 210, -40, 6, .05, .098], [60, 220, -2, 48, .05, .1], [180, 220, -4, 52, .05, .102], [300, 220, 0, 50, .048, .1], [150, 300, 40, 86, .042, .098]]) giro(f, vai, a, b, q, l, f === 180 ? cor2 : cor1);
      for (const [x, y, z, l] of [[-.1, .012, .03, .024], [.1, -.03, -.04, .022]]) lamina([[c[0], c[1], c[2]], [c[0] + x * .85, c[1] + y * .8, c[2] + z * .85], [c[0] + x * 1.2, c[1] + y * 1.3 + .02, c[2] + z * 1.25], [c[0] + x * 1.45, c[1] + y * 1.45 + .04, c[2] + z * 1.3]], { l, e: l * .6, raiz: .9, cheio: .3, seg: 7, cab: 0, brilha: 0, fora: c });
      // a pena de escrever
      const pena = { raiz: corLin('#cfc3a8'), corpo: corLin('#efe6d2'), ponta: corLin('#fff8e8'), brilho: corLin('#ffffff') }, B = [c[0] - .05, c[1] - .01, c[2] + .05], em = (s, u) => [B[0] + .2 * s + u, B[1] + .235 * s - .05 * s * s, B[2] - .05 * s]; m.add(cil(.6, 1, 6), '#cfc3a8', { x: B[0] - .036, y: B[1] - .042, z: B[2] + .009, rz: -.7, sx: .0055, sz: .0055, sy: .16 }, O.cabeca); lamina([em(.42, 0), em(.6, .004), em(.85, .004), em(1.12, -.004), em(1.3, -.03)], { l: .034, e: .009, raiz: .3, cheio: .4, afina: 1.4, seg: 9, cab: 0, brilha: 0, tinta: pena, fora: [c[0], c[1], c[2] - .6] });
      for (const [a, h] of [[152, .08], [206, .1]]) fio([a, -24], [a + 4, -40], .016, { d: .02, p: .024, alem: h, vira: .02, queda: .03 });
    },
    lados({ fio }) { for (const s of DOIS) fio([s * 60, 24], [s * 70, -8], .024, { d: .036, p: .036, solta: [[.012, 0, .05], [.0, s * -.014, .11], [.016, s * .004, .16]] }); },
    franja({ fio }) { for (const [a, a1, b, b1, l, d, al, la] of [[14, 58, 48, 14, .042, .066, .09, .02], [6, 60, 24, 20, .034, .066, .055, .012], [-8, 60, -20, 20, .036, .066, .06, -.012], [-16, 58, -50, 12, .044, .066, .1, -.02]]) fio([a, a1], [b, b1], l, { d, p: d * .72, curva: a > 0 ? -.08 : .08, alem: al, lado: la, dest: a === -16 }); },
  },
  /** do mar: penteado para trás e amarrado baixo com uma fita, como os oficiais */
  marujo: { nome: 'Marujo', borda: 'curta',
    tras({ fio, feixe, fita, ponto, balanco }) {
      const no = [180, -20], R = ponto(...no, .045); for (const [a, a1, l, c, d] of [[126, -26, .038, 0, .024], [234, -26, .038, 0, .024], [104, -2, .042, .05, .03], [256, -2, .042, -.05, .03]]) fio([a, a1], no, l, { d, p: .036, r: -.004, curva: c, ponta: .3, afina: 1.3, cheio: .45, sobe: .3 });
      feixe([[R[0], R[1] + .01, R[2] + .02], [0, R[1] - .06, R[2] - .03], [0, R[1] - .16, R[2] - .03], [.006, R[1] - .27, R[2] - .02], [.012, R[1] - .37, R[2] - .045]], { r: .036, q: 6, l: .036, osso: balanco(-.1, .42), fim: .4, seg: 11 }); fita([R[0], R[1] - .01, R[2] - .03], .056);
    },
    lados({ fio }) { for (const s of DOIS) { const no = [180, -20]; for (const [a, a1, l, c, d] of [[62, 11, .044, .1, .034], [57, 23, .05, .08, .042], [49, 32, .056, .05, .052]]) fio([s * a, a1], no, l, { d, p: .036, r: -.004, curva: s * c, ponta: .3, afina: 1.3, cheio: .45, sobe: .3, e: l * .34, funda: .7 }); fio([s * 62, 18], [s * 69, -14], .022, { d: .024, p: .018, alem: .04 }); } },
    franja({ fio }) { const no = [180, -20]; for (const [a, l, d] of [[39, .05, .046], [-39, .05, .046], [27, .052, .05], [-27, .052, .05], [15, .052, .055], [-15, .052, .053], [3, .05, .058], [-4, .044, .05]]) fio([a, 37.5], no, l, { d, p: .034, r: -.002, ponta: .26, afina: 1.4, cheio: .3, sobe: .18, e: l * .36, funda: .55, dest: a === 15 }); fio([-27, 38], [-55, 6], .024, { d: .03, p: .034, curva: .07, solta: [[.012, -.004, .05], [.004, .008, .1]] }); fio([24, 38], [40, 19], .016, { d: .028, p: .03, curva: -.05, alem: .06, lado: .014 }); },
  },
  /* ----- trançados ----- */
  /** do campo: risca no meio, franja leve e duas tranças na frente dos ombros */
  camponesa: { nome: 'Camponesa', borda: 'longa',
    tras({ fio }) { for (const s of DOIS) for (const [a, a1, b, b1, l, d] of [[177, -20, 112, -34, .046, .022], [178, -2, 108, -29, .056, .028], [178, 20, 106, -25, .064, .034], [177, 44, 104, -21, .072, .04], [174, 70, 102, -17, .078, .046]]) fio([s * a, a1], [s * b, b1], l, { d, p: .026, curva: s * .04, ponta: .16, cheio: .34, sobe: .2, afina: 1.3 }); },
    lados({ fio, tranca, pele, O }) {
      for (const s of DOIS) { fio([s * 4, 80], [s * 100, -12], .076, { d: .05, p: .03, curva: s * -.12, ponta: .2, afina: 1.3 }); fio([s * 3, 68], [s * 92, -14], .066, { d: .048, p: .03, curva: s * -.15, ponta: .2, afina: 1.3 });
        const R = pele(s * 98, -.085, .035), x = s * Math.abs(R[0]); tranca([[x * .98, R[1] + .03, R[2] + .01], [x * 1.06, R[1] - .06, R[2] + .06], [x * .98, R[1] - .18, R[2] + .13], [x * .84, R[1] - .33, R[2] + .165]], { l: .052, voltas: 3.6, osso: (X, Y) => [O.tronco, O.cabeca, clamp((1.5 - .16 - Y) / .4, 0, .62)], fora: [x * .5, R[1] - .2, -.1] }); }
    },
    franja({ fio }) { for (const s of DOIS) { fio([s * 3, 64], [s * 34, 20], .048, { d: .064, p: .048, curva: s * -.12, alem: .06, lado: s * .02, dest: s > 0 }); fio([s * 3, 56], [s * 13, 22], .028, { d: .052, p: .042, curva: s * -.05, alem: .045, lado: s * .008 }); fio([s * 28, 50], [s * 58, 0], .032, { d: .056, p: .044, curva: s * -.08, solta: [[.008, 0, .05], [-.004, s * -.01, .11]] }); } },
  },
  /** guerreira: lados com tranças coladas, topo para trás e uma trança grossa que desce pelas costas */
  valquiria: { nome: 'Valquíria', borda: 'curta', raiz: { d: .012, alto: .004 },
    tras({ fio, tranca, ponto, balanco }) {
      for (const s of DOIS) for (const [a, a1, b, b1, l] of [[120, 52, 172, 40, .044], [140, 30, 174, 26, .04]]) fio([s * a, a1], [s * b, b1], l, { d: .034, p: .05, ponta: .3, sobe: .5 });
      tranca([ponto(180, 56, .062), ponto(180, 36, .078), ponto(180, 8, .076), [0, -.14, -.3], [0, -.3, -.31], [0, -.47, -.29]], { l: .072, voltas: 5.6, fim: .6, tufo: .1, osso: balanco(-.08, .42, -.12), fora: [0, -.12, 0] });
    },
    lados({ trancinha, ponto }) { for (const s of DOIS) for (const [q, l] of [[[[58, 16], [84, 15], [112, 4], [140, -16], [158, -36]], .022], [[[54, 27], [84, 28], [116, 17], [148, -6], [166, -30]], .024], [[[47, 38], [80, 41], [118, 32], [150, 12], [170, -16]], .026]]) trancinha(q.map(([a, e]) => ponto(s * a, e, .024)), { l, fim: .85 }); },
    franja({ fio }) { for (const [a, b, b1, l, d, k] of [[-35, -154, 58, .052, .05, 0], [35, 154, 58, .052, .05, 0], [-19, -164, 54, .058, .072, 0], [19, 164, 54, .058, .072, 1], [0, 178, 52, .062, .086, 0]]) fio([a, 38], [b, b1], l, { d, p: .06, sobe: .34, ponta: .3, afina: 1.3, funda: .6, dest: !!k }); fio([-28, 38], [-46, 14], .02, { d: .034, p: .036, curva: .08, alem: .1, lado: -.02, queda: .02 }); },
  },
  /** da corte: uma trança em volta da cabeça, como coroa, e ondas soltas embaixo */
  tiara: { nome: 'Tiara', borda: 'curta',
    tras({ fio, cai, tranca, ponto, solto }) {
      for (const [a, y1, l, f] of [[126, -.34, .05, 0], [152, -.42, .058, .6], [180, -.45, .062, 1.2], [208, -.42, .058, 1.8], [234, -.34, .05, 2.4]]) cai(a, .2, -.05, y1, l, { onda: .02, f, tom: .86 });
      for (const [a, b, l, f] of [[100, 102, .056, 1], [126, 126, .064, -1], [153, 152, .068, 1], [180, 180, .07, -1], [207, 208, .068, 1], [234, 234, .064, -1], [260, 258, .056, 1]]) fio([a, 20], [b, -26], l, { d: .04, p: .046, solta: [[.012, f * .012, .06], [.02, f * -.014, .13], [.01, f * .008, .2]], osso: solto, dest: a === 153 });
      for (const s of DOIS) for (const [a, a1, b, b1, l] of [[4, 46, 26, 38, .036], [4, 58, 56, 36, .05], [5, 72, 88, 31, .058], [40, 87, 120, 26, .06], [170, 76, 146, 23, .058], [176, 56, 168, 23, .046]]) fio([s * a, a1], [s * b, b1], l, { d: .034, p: .012, ponta: .4, sobe: .25, curva: a < 90 ? s * -.05 : 0 });
      const P = []; for (let i = 0; i <= 16; i++) { const a = 176 + i * 22.6; P.push(ponto(a, 33 + 7 * Math.cos(a * RAD), .022)); } tranca(P, { l: .033, voltas: 14, fim: 1, tufo: 0 });
    },
    lados({ fio }) { for (const s of DOIS) fio([s * 26, 38], [s * 62, 0], .034, { d: .044, p: .04, curva: s * -.1, solta: [[.012, 0, .06], [.0, s * -.012, .13], [.014, s * .004, .19]] }); },
    franja({ fio }) { for (const s of DOIS) fio([s * 7, 40], [s * 34, 19], .036, { d: .046, p: .044, curva: s * -.08, alem: .06, lado: s * .02 }); fio([-2, 40], [-11, 23], .026, { d: .044, p: .04, alem: .05, lado: -.01 }); },
  },
  /** marcante: tranças finas com contas douradas, metade presa atrás */
  contas: { nome: 'Contas', borda: 'curta', raiz: { d: .01, alto: .004 },
    tras({ caminho, trancinha, ponto, solto, m, tor, balanco, laco, O, cor2 }) {
      const no = [180, 38], R = ponto(...no, .052), OURO = '#d9b25a';
      // as de baixo caem direto; as de cima correm até o nó e caem dele
      for (const [a, y1] of [[104, .2], [118, .24], [132, .27], [146, .3], [160, .31], [174, .32], [188, .32], [202, .31], [216, .3], [230, .27], [244, .24], [258, .2]]) trancinha(caminho([a, 26 - Math.abs(a - 181) * .12], [a, -22], { d: .024, p: .036, r: 0, solta: [[.02, 0, y1 * .35], [.026, a % 4 ? .008 : -.008, y1 * .7], [.02, 0, y1]] }).P, { l: .021, gomo: .034, osso: solto, bola: OURO, tinta: a === 188 ? cor2 : undefined });
      for (const [a, a1, c] of [[104, 34, .1], [132, 34, .06], [228, 34, -.06], [256, 34, -.1]]) trancinha(caminho([a, a1], no, { d: .028, p: .05, r: 0, curva: c }).P, { l: .021, gomo: .034 });
      for (const [x, z, y1, x1] of [[-.05, 0, -.26, -.075], [-.026, -.026, -.36, -.03], [.004, .0, -.4, .006], [.03, -.024, -.35, .036], [.054, .004, -.27, .08]]) trancinha([[R[0] + x * .4, R[1], R[2]], [x * .9, R[1] + .015, R[2] - .055 + z], [x * 1.2, R[1] - .09, R[2] - .1 + z], [x1, -.12, -.335 + z], [x1 * 1.1, y1, -.33 + z]], { l: .023, gomo: .036, osso: balanco(.08, .46, -.2), bola: OURO });
      m.add(tor(.34, 7, 12), laco, { x: R[0], y: R[1] + .004, z: R[2] - .012, rx: .62, s: .046 }, O.cabeca);
    },
    lados({ caminho, trancinha }) { for (const s of DOIS) for (const [a, a1, b, b1, y1] of [[54, 30, 64, 0, .22], [66, 26, 76, -4, .17]]) trancinha(caminho([s * a, a1], [s * b, b1], { d: .03, p: .036, r: 0, curva: s * -.04, solta: [[.012, 0, y1 * .35], [.014, s * -.008, y1 * .7], [.01, 0, y1]] }).P, { l: .02, gomo: .034, bola: '#d9b25a' }); },
    franja({ caminho, trancinha, cor2 }) { for (const [a, c, k] of [[-44, .1, 0], [-31, .07, 0], [-18, .04, 0], [-6, .015, 0], [6, -.015, 0], [18, -.04, 1], [31, -.07, 0], [44, -.1, 0]]) trancinha(caminho([a, 37 - Math.abs(a) * .08], [180, 38], { d: .03, p: .052, r: .004, curva: a < 0 ? c : c, sobe: .2 }).P, { l: .022, gomo: .036, tinta: k ? cor2 : undefined }); },
  },
};
export const MECHADOS = Object.fromEntries(Object.entries(MODELOS).map(([k, v]) => [k, v.nome]));
/** com chapéu: o que passaria da aba para cima encosta na cabeça, e laços e contas lá do alto não entram */
function sobChapeu({ m, linha, HX, HY, HZ }) {
  const A = HX + .005, B = HY + .005, C = HZ + .005;
  return { add(g, cor, t = {}, osso, contorno) {
    if (t.y !== undefined) { if (t.y > linha(Math.atan2(t.x || 0, t.z || 0) / RAD) - .02) return; return m.add(g, cor, t, osso, contorno); }
    const p = g.p; let fora = 0; for (let i = 0; i < g.q; i++) {
      const j = i * 3, x = p[j], y = p[j + 1], z = p[j + 2], k = suave(-.05, .005, y - linha(Math.atan2(x, z) / RAD)); if (!k) { fora++; continue; }
      const q = Math.hypot(x / A, y / B, z / C); if (q > 1) { const s = lerp(1, 1 / q, k); p[j] = x * s; p[j + 1] = y * s; p[j + 2] = z * s; }
    }
    if (fora) return m.add(g, cor, t, osso, contorno);
  } };
}
/** penteados que descem abaixo do elmo fechado: 1 = um rabo só, 2 = dois lados, 4 = a nuca inteira */
export const MECHADOS_LONGOS = { luar: 4, leao: 4, cascata: 1, cometa: 1, camponesa: 2, valquiria: 1, tiara: 4, contas: 4 };
/** monta o penteado e. partes: { lados, franja } trocam essas peças pelas de outro penteado */
export function mechado(e, x, { lados: la = e, franja: fr = e } = {}) {
  if (!MODELOS[la]) la = e; if (!MODELOS[fr]) fr = e; const M = MODELOS[e], o = oficina({ ...x, m: x.linha ? sobChapeu(x) : x.m, semente: Object.keys(MODELOS).indexOf(e) + 3 }); o.raiz(BORDAS[M.borda], M.raiz); M.tras(o); MODELOS[la].lados(o); MODELOS[fr].franja(o);
}
