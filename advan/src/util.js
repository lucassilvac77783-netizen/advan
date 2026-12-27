// Contas pequenas usadas em todo o jogo.
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const suave = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** aproxima a de b com velocidade k, igual em qualquer taxa de quadros */
export const damp = (a, b, k, dt) => lerp(b, a, Math.exp(-k * dt));
export const angDif = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const dampAng = (a, b, k, dt) => a + angDif(a, b) * (1 - Math.exp(-k * dt));
export const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);

/** gerador de sorte com semente (mesma semente = mesmo resultado) */
export function sorte(semente) {
  let s = semente >>> 0;
  const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.entre = (a, b) => a + r() * (b - a);
  r.int = (a, b) => Math.floor(a + r() * (b - a + 1));
  r.de = (l) => l[Math.floor(r() * l.length)];
  r.chance = (p) => r() < p;
  r.embaralha = (l) => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  return r;
}
export const R = sorte((Date.now() ^ (Math.random() * 1e9)) >>> 0);
export const semente = (txt) => { let h = 2166136261; for (const c of String(txt)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

const hs = (x, y) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function ruido(x, y) {
  const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
  return (hs(a, b) * (1 - s) + hs(a + 1, b) * s) * (1 - t) + (hs(a, b + 1) * (1 - s) + hs(a + 1, b + 1) * s) * t;
}
export const fbm = (x, y) => ruido(x, y) * 0.55 + ruido(x * 2.1 + 7, y * 2.1) * 0.28 + ruido(x * 4.3, y * 4.3 + 9) * 0.17;
/** distância de um ponto a um segmento, em xz */
export function distSeg(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz;
  const t = l ? clamp(((px - ax) * dx + (pz - az) * dz) / l, 0, 1) : 0;
  return Math.hypot(px - ax - dx * t, pz - az - dz * t);
}

/** mantém o pé no chão: acompanha a ladeira sem atraso e só amacia os degraus */
export function pisaFirme(o, h, dt) { const d = h - (o.hc ?? h); o.hc = h; o.dh = damp((o.dh || 0) - (Math.abs(d) > .1 ? d : 0), 0, 13, dt); return (o.y = h + o.dh); }
/** roda até o fim o que foi escrito para ir aos poucos */
export const deUmaVez = (g) => { let q; while (!(q = g.next()).done); return q.value; };
