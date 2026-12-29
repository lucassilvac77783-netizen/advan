// Montador: junta centenas de formas simples numa malha só (com cor por vértice e osso),
// e gera junto a malha do contorno preto.
import * as T from 'three';
import { criarContorno } from './toon.js';
import { deUmaVez } from './util.js';

const cachePrim = new Map();
const cacheCor = new Map();
export function corLin(c) {
  let v = cacheCor.get(c);
  if (!v) { const k = new T.Color(c); v = [k.r, k.g, k.b]; cacheCor.set(c, v); }
  return v;
}

/** guarda a forma com uma segunda normal "suavizada", usada só pelo contorno */
export function preparar(g) {
  const p = g.attributes.position.array, n = g.attributes.normal.array, q = p.length / 3, idx = g.index ? Array.from(g.index.array) : Array.from({ length: q }, (_, i) => i), nc = new Float32Array(p.length);
  // vértices no mesmo lugar formam um grupo; cada direção de normal conta uma vez só no grupo. Tabela de números em vez de textos: isto roda para cada fio de cabelo de cada pessoa
  let T2 = 16; while (T2 < q * 2) T2 *= 2; const tab = new Int32Array(T2), kx = new Int32Array(q), ky = new Int32Array(q), kz = new Int32Array(q), de = new Int32Array(q), soma = new Float64Array(q * 3), qts = new Uint8Array(q), topo = new Int32Array(q), dir = new Int32Array(q), ant = new Int32Array(q); let ng = 0;
  const passo = (v) => (v < 0 ? Math.round(v * -10) * 2 + 1 : Math.round(v * 10) * 2);
  for (let i = 0; i < q; i++) {
    const a = i * 3, x = Math.round(p[a] * 500), y = Math.round(p[a + 1] * 500), z = Math.round(p[a + 2] * 500); let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (T2 - 1), k; while ((k = tab[h] - 1) >= 0 && (kx[k] !== x || ky[k] !== y || kz[k] !== z)) h = (h + 1) & (T2 - 1);
    if (k < 0) { k = ng++; tab[h] = k + 1; kx[k] = x; ky[k] = y; kz[k] = z; } de[i] = k; const d = (passo(n[a]) * 32 + passo(n[a + 1])) * 32 + passo(n[a + 2]); let l = topo[k]; while (l && dir[l - 1] !== d) l = ant[l - 1];
    if (!l) { dir[i] = d; ant[i] = topo[k]; topo[k] = i + 1; qts[k]++; soma[k * 3] += n[a]; soma[k * 3 + 1] += n[a + 1]; soma[k * 3 + 2] += n[a + 2]; }
  }
  for (let i = 0; i < q; i++) {
    const k = de[i], a = soma[k * 3], b = soma[k * 3 + 1], c = soma[k * 3 + 2], l = Math.sqrt(a * a + b * b + c * c) || 1;
    // quina de caixa: o deslocamento precisa ser maior para o contorno fechar
    const f = (qts[k] >= 3 ? 1.6 : qts[k] === 2 ? 1.35 : 1) / l; nc[i * 3] = a * f; nc[i * 3 + 1] = b * f; nc[i * 3 + 2] = c * f;
  }
  return { p, n, nc, idx, q };
}
const prim = (k, f) => { let g = cachePrim.get(k); if (!g) cachePrim.set(k, (g = preparar(f()))); return g; };

export const cx = () => prim('cx', () => new T.BoxGeometry(1, 1, 1));
/** caixa apoiada no chão (y de 0 a 1) */
export const cxb = () => prim('cxb', () => new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0));
/** caixa apoiada, com o topo mais estreito ou mais largo */
export const trap = (tx, tz) => prim(`trap${tx},${tz}`, () => {
  const g = new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) if (a.getY(i) > 0.5) { a.setX(i, a.getX(i) * tx); a.setZ(i, a.getZ(i) * tz); }
  g.computeVertexNormals(); return g;
});
export const plano = () => prim('plano', () => new T.PlaneGeometry(1, 1));
/** quem aparece de longe usa malha mais simples: ver comMenos() */
let fator = 1; export const lados = (n, min = 5) => Math.max(min, Math.round(n * fator));
export function comMenos(f, fn) { const a = fator; fator = f; try { return fn(); } finally { fator = a; } }
export const cil = (rt = 1, rb = 1, s0 = 10, s = lados(s0)) => prim(`cil${rt},${rb},${s}`, () => new T.CylinderGeometry(rt, rb, 1, s).translate(0, 0.5, 0));
export const esf = (a0 = 14, b0 = 10, a = lados(a0), b = lados(b0, 4)) => prim(`esf${a},${b}`, () => new T.SphereGeometry(1, a, b));
export const ico = (d0 = 1, d = fator < .8 ? Math.min(d0, 1) : d0) => prim(`ico${d}`, () => { const g = new T.IcosahedronGeometry(1, d); return g; });
export const pedraG = (s = 1) => prim(`pd${s}`, () => {
  const g = new T.IcosahedronGeometry(1, 1), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), y = a.getY(i), z = a.getZ(i);
    const k = 0.78 + 0.34 * Math.abs(Math.sin(x * 3.1 + s * 7) * Math.cos(z * 2.7 + s * 3) + Math.sin(y * 4 + s));
    a.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals(); return g;
});
export const tor = (r2 = 0.2, a0 = 8, b0 = 18, arco = Math.PI * 2, a = lados(a0, 4), b = lados(b0, 6)) => prim(`tor${r2},${a},${b},${arco}`, () => new T.TorusGeometry(1, r2, a, b, arco));
/** telhado de duas águas: base 1x1, altura 1, cumeeira no eixo x */
export const prisma = () => prim('prisma', () => {
  const g = new T.BufferGeometry(), v = [];
  const A = [-.5, 0, .5], B = [.5, 0, .5], C = [.5, 0, -.5], D = [-.5, 0, -.5], E = [-.5, 1, 0], F = [.5, 1, 0];
  const t = (...p) => p.forEach((q) => v.push(...q));
  t(A, B, F, A, F, E, C, D, E, C, E, F, A, E, D, B, C, F, A, D, C, A, C, B);
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
});
export const torno = (k, pts, s0 = 14, s = lados(s0, 6)) => prim('torno' + k + s, () => new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), s));
/** forma livre feita na hora (não entra no cache) */
export const livre = (g) => preparar(g);
/** forma livre guardada com nome */
export const guardada = (k, f) => prim('g' + k, f);

/**
 * mecha: tubo achatado que segue uma curva e afina na ponta (cabelo, rabo, chifre, folha).
 * pts: [[x,y,z],...]; larg/esp: largura e espessura na base; ponta: 0 = afina até sumir
 */
export function mecha(pts, larg, esp, { ponta = 0.05, seg: seg0 = 6, lados: lados0 = 6, barriga = 0.35, fora = null } = {}) {
  const seg = lados(seg0, 3), nl = lados(lados0, 4);
  const cur = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
  const pos = [], idx = [], P = new T.Vector3(), Tn = new T.Vector3(), N = new T.Vector3(), B = new T.Vector3(), c0 = new T.Vector3(...(fora || [0, 0, 0])), Na = new T.Vector3();
  for (let i = 0; i <= seg; i++) {
    const t = i / seg; cur.getPoint(t, P); cur.getTangent(t, Tn);
    N.copy(P).sub(c0); if (fora === null) N.y *= 0.4; N.addScaledVector(Tn, -N.dot(Tn)); if (N.lengthSq() < 1e-6) { if (i) N.copy(Na).addScaledVector(Tn, -Na.dot(Tn)); else N.set(0, 0, 1); } N.normalize();
    if (i && N.dot(Na) < 0) N.negate(); Na.copy(N); // sem isto o anel dá meia-volta quando a curva cruza a direção de fora, e o tubo se estrangula
    B.crossVectors(Tn, N).normalize();
    const k = (1 - t) * (1 + barriga * Math.sin(t * Math.PI)) + ponta * t;
    for (let j = 0; j < nl; j++) {
      const a = j / nl * Math.PI * 2, x = Math.cos(a) * larg * k, y = Math.sin(a) * esp * k;
      pos.push(P.x + B.x * x + N.x * y, P.y + B.y * x + N.y * y, P.z + B.z * x + N.z * y);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < nl; j++) {
    const a = i * nl + j, b = i * nl + (j + 1) % nl, c = a + nl, d = b + nl;
    idx.push(a, c, b, b, c, d);
  }
  // tampas arredondadas: sem elas a raiz e a ponta grossa mostram o tubo oco
  const tampa = (anel, t, s, k) => { const o = pos.length / 3; cur.getPoint(t, P); cur.getTangent(t, Tn); pos.push(P.x + Tn.x * s * k, P.y + Tn.y * s * k, P.z + Tn.z * s * k); for (let j = 0; j < nl; j++) { const a = anel * nl + j, b = anel * nl + (j + 1) % nl; if (s < 0) idx.push(a, b, o); else idx.push(b, a, o); } };
  tampa(0, 0, -1, Math.min(larg, esp) * .55); if (ponta > .02) tampa(seg, 1, 1, Math.min(larg, esp) * ponta * .55);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // confere o lado de fora: se virou do avesso, inverte
  const n = g.attributes.normal, ax = pos[0] - cur.getPoint(0).x, ay = pos[1] - cur.getPoint(0).y, az = pos[2] - cur.getPoint(0).z;
  if (n.getX(0) * ax + n.getY(0) * ay + n.getZ(0) * az < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } g.setIndex(idx); g.computeVertexNormals(); }
  return preparar(g);
}

const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3(), NM = new T.Matrix3();
export function matriz(o = {}, alvo = new T.Matrix4()) {
  E.set(o.rx || 0, o.ry || 0, o.rz || 0, o.ordem || 'YXZ'); Q.setFromEuler(E); V.set(o.x || 0, o.y || 0, o.z || 0);
  const s = o.s ?? 1; S.set(o.sx ?? s, o.sy ?? s, o.sz ?? s);
  return alvo.compose(V, Q, S);
}

/** menos da metade do tamanho, sem diferença na tela: normais em 8 bits; cor e contorno em 16 */
const normal8 = (a) => { const n = a.length / 3, o = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) o[i * 4 + k] = Math.round(a[i * 3 + k] * 127); return new T.BufferAttribute(o, 4, true); };
const cor16 = (a) => { const o = new Uint16Array(a.length); for (let i = 0; i < a.length; i++) o[i] = Math.round(Math.min(1, Math.max(0, a[i])) * 65535); return new T.BufferAttribute(o, 3, true); };
const nc16 = (a) => { const o = new Int16Array(a.length); for (let i = 0; i < a.length; i++) o[i] = Math.round(a[i] * 16383); return new T.BufferAttribute(o, 3, true); }; // metade do valor: passa de 1 nas quinas; o contorno dobra de volta
/** no celular a memória é uma só: depois que o modelo sobe para a placa de vídeo, a cópia de cá sai */
/** cenário que nunca sai do lugar: a posição só é refeita quando a região inteira muda de lugar */
export function congela(o) { if (o.userData.gelo) return; o.userData.gelo = true; o.traverse((q) => { q.updateMatrix(); q.matrixAutoUpdate = false; }); o.updateMatrixWorld = function (f) { if (f || this.matrixWorldNeedsUpdate) T.Object3D.prototype.updateMatrixWorld.call(this, true); }; }
/** gente e bicho fora de vista não gastam conta */
export function soSeVisto(o) { o.updateMatrixWorld = function (f) { if (this.visible) T.Object3D.prototype.updateMatrixWorld.call(this, f); }; return o; }
export const economia = { ligada: false, soltou: false };
export function semCopia(g) { if (!economia.ligada) return; const some = function () { this.array = null; economia.soltou = true; }; for (const a of [...Object.values(g.attributes), g.index]) if (a && a.onUploadCallback !== some) a.onUpload(some); }

export class Montador {
  constructor({ ossos = false } = {}) {
    this.pos = []; this.nor = []; this.nc = []; this.cor = []; this.idx = []; this.idxC = []; this.osso = ossos ? [] : null;
    this.pilha = [new T.Matrix4()]; this.v = 0;
  }
  dentro(o, f) { const m = matriz(o); m.premultiply(this.pilha[this.pilha.length - 1]); this.pilha.push(m); f(this); this.pilha.pop(); return this; }
  /** g: forma preparada; cor: '#hex' ou função(x,y,z)->[r,g,b]; o: posição/rotação/escala; osso: número, ou função(x,y,z)->[osso a, osso b, peso de a] */
  add(g, cor, o = {}, osso = 0, contorno = true) {
    matriz(o, M).premultiply(this.pilha[this.pilha.length - 1]); NM.getNormalMatrix(M);
    const e = M.elements, n = NM.elements, base = this.v, fc = typeof cor === 'function', c = fc ? null : corLin(cor);
    const { pos, nor, nc } = this;
    for (let i = 0; i < g.q; i++) {
      const a = i * 3, x = g.p[a], y = g.p[a + 1], z = g.p[a + 2];
      pos.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
      let nx = g.n[a], ny = g.n[a + 1], nz = g.n[a + 2];
      let X = n[0] * nx + n[3] * ny + n[6] * nz, Y = n[1] * nx + n[4] * ny + n[7] * nz, Z = n[2] * nx + n[5] * ny + n[8] * nz, l = Math.sqrt(X * X + Y * Y + Z * Z) || 1;
      nor.push(X / l, Y / l, Z / l);
      nx = g.nc[a]; ny = g.nc[a + 1]; nz = g.nc[a + 2]; const k = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      X = n[0] * nx + n[3] * ny + n[6] * nz; Y = n[1] * nx + n[4] * ny + n[7] * nz; Z = n[2] * nx + n[5] * ny + n[8] * nz; l = (Math.sqrt(X * X + Y * Y + Z * Z) || 1) / k;
      nc.push(X / l, Y / l, Z / l);
      const q = fc ? cor(x, y, z) : c; this.cor.push(q[0], q[1], q[2]);
      if (this.osso) { if (typeof osso === 'function') { const w = osso(pos[pos.length - 3], pos[pos.length - 2], pos[pos.length - 1]); this.osso.push(w[0], w[1], w[2]); } else this.osso.push(osso, 0, 1); }
    }
    const vira = M.determinant() < 0;
    for (let i = 0; i < g.idx.length; i += 3) {
      const a = g.idx[i] + base, b = g.idx[i + 1] + base, d = g.idx[i + 2] + base;
      if (vira) this.idx.push(a, d, b); else this.idx.push(a, b, d);
      if (contorno) { if (vira) this.idxC.push(a, d, b); else this.idxC.push(a, b, d); }
    }
    this.v += g.q; this.marca?.push(this.idx.length); this.pecas?.push(this.v); return this;
  }
  get vazio() { return this.v === 0; }
  /** devolve { corpo, linha }: duas geometrias que dividem os mesmos vértices */
  geometrias() { return deUmaVez(this._geo()); }
  *_geo() {
    const g = new T.BufferGeometry(), l = new T.BufferGeometry(), at = { position: new T.Float32BufferAttribute(this.pos, 3) }; yield; at.normal = normal8(this.nor); yield; at.nc = nc16(this.nc); yield; at.color = cor16(this.cor); yield;
    if (this.osso) {
      const si = new Uint16Array(this.v * 4), sw = new Float32Array(this.v * 4);
      for (let i = 0; i < this.v; i++) { si[i * 4] = this.osso[i * 3]; si[i * 4 + 1] = this.osso[i * 3 + 1]; sw[i * 4] = this.osso[i * 3 + 2]; sw[i * 4 + 1] = 1 - this.osso[i * 3 + 2]; }
      at.skinIndex = new T.BufferAttribute(si, 4); at.skinWeight = new T.BufferAttribute(sw, 4);
    }
    for (const k in at) { if (k !== 'nc') g.setAttribute(k, at[k]); if (k !== 'color' && k !== 'normal') l.setAttribute(k, at[k]); }
    if (this.osso) l.setAttribute('normal', at.normal);
    const I = this.v > 65535 ? Uint32Array : Uint16Array;
    g.setIndex(new T.BufferAttribute(new I(this.idx), 1)); l.setIndex(new T.BufferAttribute(new I(this.idxC), 1)); yield;
    g.computeBoundingSphere(); l.boundingSphere = g.boundingSphere;
    return { corpo: g, linha: l };
  }
  /** malha parada (cenário) */
  malha(mat, op) { return deUmaVez(this.malhando(mat, op)); }
  /** a mesma malha, um pedaço por vez */
  *malhando(mat, { contorno = true, sombra = true, recebe = true, longe = false, parado = longe } = {}) {
    const g = yield* this._geo(), gr = new T.Group(), m = new T.Mesh(g.corpo, mat); if (parado) { semCopia(g.corpo); semCopia(g.linha); gr.userData.parado = true; }
    m.castShadow = sombra; m.receiveShadow = recebe; gr.add(m); gr.corpo = m;
    if (contorno && this.idxC.length) { const c = new T.Mesh(g.linha, criarContorno()); gr.add(c); gr.linha = c; }
    if (longe && this.idxC.length && this.idxC.length < this.idx.length) { const h = new T.BufferGeometry(); for (const k of ['position', 'normal', 'color']) h.setAttribute(k, g.corpo.attributes[k]); h.setIndex(g.linha.index); h.boundingSphere = g.corpo.boundingSphere; const l = new T.Mesh(h, mat); l.receiveShadow = recebe; l.castShadow = sombra; l.visible = false; gr.add(l); gr.longe = l; } // de longe: só as formas grandes
    return gr;
  }
}
/** o mesmo que computeVertexNormals, um pouco por vez */
export function* normais(g, passo = 9000) {
  const p = g.attributes.position.array, ix = g.index.array, n = new Float32Array(p.length); yield;
  for (let i = 0; i < ix.length; i += 3) {
    if (i && i % passo === 0) yield; const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3, x1 = p[c] - p[b], y1 = p[c + 1] - p[b + 1], z1 = p[c + 2] - p[b + 2], x2 = p[a] - p[b], y2 = p[a + 1] - p[b + 1], z2 = p[a + 2] - p[b + 2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2;
    n[a] += x; n[a + 1] += y; n[a + 2] += z; n[b] += x; n[b + 1] += y; n[b + 2] += z; n[c] += x; n[c + 1] += y; n[c + 2] += z;
  }
  yield; for (let i = 0; i < n.length; i += 3) { const l = 1 / (Math.sqrt(n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2]) || 1); n[i] *= l; n[i + 1] *= l; n[i + 2] *= l; } g.setAttribute('normal', new T.BufferAttribute(n, 3));
}
