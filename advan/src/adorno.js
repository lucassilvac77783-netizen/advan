// Enfeites que os bichos usam na cabeça. Presos no osso, acompanham qualquer movimento.
import * as T from 'three';
import { Montador, cil, tor, esf } from './geo.js';
import { matCena } from './toon.js';

export function modeloCoroa(r = .08) {
  const m = new Montador(), o = '#e2b23c', n = 6; m.add(cil(1.08, 1, 16), o, { sx: r, sz: r, sy: r * .62 }); m.add(tor(.14, 5, 18), '#f3d06a', { y: r * .08, rx: Math.PI / 2, s: r * 1.02 }, 0, false);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, s = Math.sin(a) * r * 1.02, c = Math.cos(a) * r * 1.02; m.add(cil(0, 1, 5), o, { x: s, z: c, y: r * .5, sx: r * .3, sz: r * .3, sy: r * .75 }); m.add(esf(6, 5), i % 2 ? '#c8452f' : '#3fa0b0', { x: s * 1.02, z: c * 1.02, y: r * .32, s: r * .15 }, 0, false); }
  return m.malha(matCena);
}
const topo = new WeakMap();
/** acha o alto do crânio olhando a própria malha: serve para qualquer espécie. Chifre, crista e galho não contam */
function achaTopo(M, i) {
  const g = M.malha.geometry; let q = topo.get(g); if (q) return q;
  const p = g.attributes.position, s = g.attributes.skinIndex, w = g.attributes.skinWeight, pai = new Int32Array(p.count).map((_, k) => k), raiz = (k) => { while (pai[k] !== k) k = pai[k] = pai[pai[k]]; return k; };
  const ix = g.index?.array, n = ix ? ix.length : p.count; for (let t = 0; t < n; t += 3) { const a = raiz(ix ? ix[t] : t); for (const d of [1, 2]) { const b = raiz(ix ? ix[t + d] : t + d); if (b !== a) pai[b] = a; } }
  const P = new Map(); for (let k = 0; k < p.count; k++) { if (s.getX(k) !== i || w.getX(k) < .6) continue; const r = raiz(k), x = p.getX(k), y = p.getY(k), z = p.getZ(k); let c = P.get(r); if (!c) P.set(r, c = { x0: x, x1: x, y0: y, y1: y, z0: z, z1: z, z }); if (y > c.y1) { c.y1 = y; c.z = z; } c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x); c.y0 = Math.min(c.y0, y); c.z0 = Math.min(c.z0, z); c.z1 = Math.max(c.z1, z); }
  let l = [...P.values()].filter((c) => Math.abs(c.x0 + c.x1) < (c.x1 - c.x0) * .2); const vol = (c) => (c.x1 - c.x0) * (c.y1 - c.y0) * (c.z1 - c.z0), m = Math.max(...l.map(vol)); l = l.filter((c) => vol(c) > m * .12 && c.x1 - c.x0 > (c.y1 - c.y0) * .55).sort((a, b) => b.y1 - a.y1); const c = l[0] || { y1: 0, z: 0, x0: -.1, x1: .1 };
  q = { y: c.y1, z: c.z, l: (c.x1 - c.x0) / 2 }; topo.set(g, q); return q;
}
export const AJUSTE = {};
export function poeAdorno(M, tipo, especie) {
  const b = M.ossos.cabeca; if (!b) return null; const i = M.malha.skeleton.bones.indexOf(b), q = { ...achaTopo(M, i), ...(AJUSTE[especie] || {}) }, r = q.r || q.l * .6, c = modeloCoroa(r), inv = M.malha.skeleton.boneInverses[i]; c.position.set(0, q.y - r * .12, q.z).applyMatrix4(inv); c.traverse((o) => { if (o.isMesh) o.castShadow = false; }); b.add(c); M.adorno = c; const solta = M.soltar; M.soltar = () => { c.traverse((o) => o.geometry?.dispose()); solta(); }; return c;
}
