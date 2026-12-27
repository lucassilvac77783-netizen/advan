// O mapa visto de cima. As bordas saem de valores contínuos, então ficam lisas em qualquer tamanho de tela.
import { clamp } from './util.js';

const PAPEL = [243, 230, 196], P = { mato: [168, 178, 124], vila: [176, 186, 128], gruta: [150, 140, 150], rocha: [44, 40, 52], agua: [122, 158, 168], praia: [92, 126, 138], terra: [203, 168, 120], beira: [168, 132, 90], pedra: [206, 199, 190], junta: [158, 150, 146] };
/** terras de outra cor: areia, capim seco, brejo, cinza e neve */
const AREIA = [226, 188, 122], SOLO = { uniao: [150, 168, 104], ilha: AREIA, ssathra: AREIA, zharuma: AREIA, dunas: AREIA, izzara: AREIA, ishkar: [205, 160, 112], savana: [204, 182, 104], tizzal: [130, 162, 92], muzzga: [142, 150, 98], ermo: [168, 160, 154], nevrak: [226, 228, 226], pico: [214, 216, 218], ruvanel: [196, 164, 96] };
/** cor velha de papel, a mesma do antigo filtro sépia */
const velho = ([r, g, b]) => { const s = [r * .393 + g * .769 + b * .189, r * .349 + g * .686 + b * .168, r * .272 + g * .534 + b * .131], k = .24; return [r, g, b].map((v, i) => (v * (1 - k) + Math.min(255, s[i]) * k) * .9 + PAPEL[i] * .1); };
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, css = (c, f = 1) => `rgb(${c.map((v) => clamp(Math.round(v * f), 0, 255)).join(',')})`, liso = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

/** distâncias da água e da borda da caverna, guardadas de metro em metro: calcular a cada pixel seria caro */
function* malha(reg) {
  if (reg._malhaMapa) return reg._malhaMapa; const [w, d] = reg.tam, W = Math.ceil(w) + 1, H = Math.ceil(d) + 1, faz = function* (f) { if (!f) return null; const o = new Float32Array(W * H); for (let j = 0; j < H; j++) { for (let i = 0; i < W; i++) o[j * W + i] = f(i - w / 2, j - d / 2); if (j % 6 === 5) yield 0; } return o; };
  return (reg._malhaMapa = { W, H, rio: yield* faz(reg.rio && ((x, z) => reg.rio(x, z))), sdf: yield* faz(reg.formas && ((x, z) => reg.sdf(x, z))) });
}
/** pinta aos poucos: cada pausa devolve o controle para o jogo não travar */
export function* pintarMapa(reg, cv, e, antigo = false, fatia = 1e9) {
  const [w, d] = reg.tam, W = (cv.width = Math.round(w * e)), H = (cv.height = Math.round(d * e)), g = cv.getContext('2d'), M = yield* malha(reg), C = Object.fromEntries(Object.entries(P).map(([k, v]) => [k, antigo ? velho(v) : v])), px = reg._px, lw = reg._lw, lh = reg._lh, tom = (c) => (antigo ? velho(c) : c);
  const le = (A, L, T, x, y, n, o) => { x = clamp(x, 0, L - 1.001); y = clamp(y, 0, T - 1.001); const i = x | 0, j = y | 0, u = x - i, v = y - j, a = (j * L + i) * n + o, b = a + n, c = a + L * n, q = c + n; return (A[a] * (1 - u) + A[b] * u) * (1 - v) + (A[c] * (1 - u) + A[q] * u) * v; };
  const base = reg.formas ? (reg.caverna ? C.gruta : C.vila) : reg.ceuAberto ? tom([226, 233, 246]) : SOLO[reg.id] ? tom(SOLO[reg.id]) : C.mato, aa = 1 / e, k = clamp(260 * lw / w / e / 2, 5, 60), mix = (o, c, t) => { if (t <= 0) return; o[0] += (c[0] - o[0]) * t; o[1] += (c[1] - o[1]) * t; o[2] += (c[2] - o[2]) * t; }, o = [0, 0, 0], passo = Math.max(1, Math.min(H, Math.round(fatia / W)));
  for (let y0 = 0; y0 < H; y0 += passo) {
    const n = Math.min(passo, H - y0), im = g.createImageData(W, n), D = im.data;
    for (let j = 0; j < n; j++) for (let i = 0; i < W; i++) {
      const mx = i / e, mz = (y0 + j) / e, tx = mx / w * lw, tz = mz / d * lh, r = le(px, lw, lh, tx, tz, 4, 0), p = le(px, lw, lh, tx, tz, 4, 1), s = M.sdf ? le(M.sdf, M.W, M.H, mx, mz, 1, 0) : -9; o[0] = base[0]; o[1] = base[1]; o[2] = base[2];
      if (M.rio) { const a = le(M.rio, M.W, M.H, mx, mz, 1, 0); if (a < 1) { mix(o, C.praia, liso(aa, -aa, a)); mix(o, C.agua, liso(aa - .55, -aa - .55, a)); } }
      if (r > 60) { mix(o, C.beira, liso(104 - k, 104 + k, r) * .8); mix(o, C.terra, liso(134 - k, 134 + k, r)); } if (p > 60) { mix(o, C.junta, liso(104 - k, 104 + k, p) * .8); mix(o, C.pedra, liso(134 - k, 134 + k, p)); }
      if (s > -1) mix(o, C.rocha, liso(-aa, aa, s)); const q = (j * W + i) * 4; D[q] = o[0]; D[q + 1] = o[1]; D[q + 2] = o[2]; D[q + 3] = 255;
    }
    g.putImageData(im, 0, y0); yield y0 / H;
  }
  yield 1; g.setTransform(e, 0, 0, e, W / 2, H / 2); g.lineJoin = 'round'; const tinta = css(tom([42, 26, 32])), roda = (x, z, r) => { g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); };
  for (const s of reg.solidos) if (s.pol && s.r > 1.2 && s.h > 2 && !s.fino && !(reg.formas && reg.sdf(s.x, s.z) > 0)) { const c = tom(hex(s.cor || '#857c88')); g.fillStyle = css(c); g.beginPath(); for (const p of s.pol) g.lineTo(s.x + p[0], s.z + p[1]); g.closePath(); g.fill(); g.lineWidth = .3; g.strokeStyle = css(c, .7); g.stroke(); }
  // por dentro de casa: a planta, com as portas
  if (reg.planta_) { const l = reg.comodos || [{ x: 0, z: 0, l: reg.planta_.l, p: reg.planta_.p }]; g.fillStyle = css(C.rocha); g.fillRect(-w / 2, -d / 2, w, d); for (const r of l) { g.fillStyle = css(tom(r.id === 'banho' || r.id === 'cozinha' ? [206, 199, 182] : [186, 146, 104])); g.fillRect(r.x - r.l / 2, r.z - r.p / 2, r.l, r.p); g.lineWidth = .28; g.strokeStyle = css(tom([244, 232, 204])); g.strokeRect(r.x - r.l / 2, r.z - r.p / 2, r.l, r.p); } g.fillStyle = css(tom([186, 146, 104])); for (const r of l) if (r.lado) { const n = r.lado === 'n', x = n ? r.d : (r.lado === 'o' ? -1 : 1) * (reg.planta_.l / 2 + .15), z = n ? -reg.planta_.p / 2 - .15 : r.d; g.fillRect(x - (n ? .7 : .35), z - (n ? .35 : .7), n ? 1.4 : .7, n ? .7 : 1.4); } for (const m of reg.moveis || []) if (!m.d.parede && !m.d.chao) { const k = m.mv.ry % 2, a = m.d.t[k], b = m.d.t[1 - k]; g.fillStyle = css(tom([122, 84, 58])); g.fillRect(m.mv.x - a / 2, m.mv.z - b / 2, a, b); } }
  const c1 = tom([104, 126, 78]), c2 = tom([132, 152, 96]), c3 = tom([78, 98, 62]); let nc = 0; for (const [x, z, r] of reg.copas) { if (++nc % 90 === 0) yield 1; g.fillStyle = css(c3); roda(x + .25, z + .3, r); g.fillStyle = css(c1); roda(x, z, r); g.fillStyle = css(c2); roda(x - r * .28, z - r * .3, r * .52); }
  for (const s of reg.decks || []) { g.fillStyle = css(tom([188, 148, 98])); g.strokeStyle = tinta; g.lineWidth = .3; if (s.cx) { g.save(); g.translate(s.x, s.z); g.rotate(-Math.atan2(s.s, s.c)); g.fillRect(-s.hx, -s.hz, s.hx * 2, s.hz * 2); g.strokeRect(-s.hx, -s.hz, s.hx * 2, s.hz * 2); g.restore(); } else { roda(s.x, s.z, s.r); g.stroke(); } }
  for (const [x, z, r, cor] of reg.telhados || []) { const c = tom(hex(cor)); g.fillStyle = css(c); roda(x, z, r); g.lineWidth = .42; g.strokeStyle = tinta; g.stroke(); g.fillStyle = css(c, 1.16); g.beginPath(); g.arc(x, z, r * .62, 0, 7); g.fill(); g.fillStyle = css(c, 1.3); roda(x, z, r * .24); }
  for (const k of [0, 1]) for (const s of reg.solidos) if (s.rocha) { g.save(); g.translate(s.x + (k ? 0 : .5), s.z + (k ? 0 : .7)); g.rotate(-Math.atan2(s.s, s.c)); g.fillStyle = css(tom([190, 116, 72]), k ? 1 : .62); const q = k ? .55 : .85; g.fillRect(-s.hx - q, -s.hz - q + .3, (s.hx + q) * 2, (s.hz + q) * 2 - .6); g.restore(); }
  yield 1; for (const s of reg.solidos) if (s.cx && !s.rocha && s.h > 2 && s.hx * s.hz > 1) {
    if (++nc % 30 === 0) yield 1;
    const c = tom(hex(s.cor || '#8d4a3a')), a = s.hx, b = s.hz, telha = Math.min(a, b) > 1.4; g.save(); g.translate(s.x + .5, s.z + .6); g.rotate(-Math.atan2(s.s, s.c)); g.fillStyle = 'rgba(42,26,32,.22)'; g.fillRect(-a, -b, a * 2, b * 2); g.restore(); g.save(); g.translate(s.x, s.z); g.rotate(-Math.atan2(s.s, s.c)); g.fillStyle = css(c); g.fillRect(-a, -b, a * 2, b * 2);
    if (telha) { const deitada = a >= b; g.fillStyle = css(c, 1.16); deitada ? g.fillRect(-a, -b, a * 2, b) : g.fillRect(-a, -b, a, b * 2); g.lineWidth = .28; g.strokeStyle = css(c, .62); g.beginPath(); deitada ? (g.moveTo(-a, 0), g.lineTo(a, 0)) : (g.moveTo(0, -b), g.lineTo(0, b)); g.stroke(); } g.lineWidth = telha ? .42 : .25; g.strokeStyle = tinta; g.strokeRect(-a, -b, a * 2, b * 2); g.restore();
  } g.setTransform(1, 0, 0, 1, 0, 0);
}
