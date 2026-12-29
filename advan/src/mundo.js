// Base das regiões: chão, colisão, casas, árvores e objetos do cenário.
import { erguer } from './pouso.js';
import * as T from 'three';
import { pintarMapa } from './mapa.js';
import { Montador, comMenos, matriz, cx, cxb, trap, cil, esf, ico, pedraG, tor, prisma, torno, mecha, guardada, corLin, plano, economia, normais } from './geo.js';
import { matCena, matFolha, matChao, matAgua, criarContorno, G3, balancaCapim, encolheMiudo } from './toon.js';
import { sorte, semente, clamp, lerp, suave, fbm, ruido, deUmaVez } from './util.js';
import { tom } from './pessoa.js';

const CEL = 8, PED = 48, PEDP = 32; // célula da colisão, pedaço de construção e pedaço de mato
import { SOSSEGO, TERRAS, SAIDAS, foraDe, terraEm, maisPertoDe } from './lugares.js';
import { ALEM, cascaDe, hMundo, nevado, ehAnao, ehLagarto, serraUniao } from './terra.js';
import { NOVAS, plantaNova } from './arvores_novas.js';
import { lote } from './mata.js';
const folhas = []; // rascunhos da busca de caminho, para reaproveitar
const M4 = new T.Matrix4(), tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: true }); };
export const matCopa = new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3, name: 'copa' });
matCopa.onBeforeCompile = matFolha.onBeforeCompile; matCopa.customProgramCacheKey = () => 'copa';
export const matCapim = new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3, side: T.DoubleSide });
matCapim.onBeforeCompile = balancaCapim; matCapim.customProgramCacheKey = () => 'capim';
/** flores e cogumelos encolhem antes de sumir ao longe */
export const matMiudo = new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3 }); matMiudo.onBeforeCompile = encolheMiudo; matMiudo.customProgramCacheKey = () => 'miudo';
export const matJanela = new T.MeshBasicMaterial({ color: '#3d4a5c' });
const brilhoTex = (() => { let t; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createRadialGradient(64, 64, 2, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.25, 'rgba(255,255,255,.42)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); return (t = new T.CanvasTexture(c)); }; })();

/* ---------- formas de colisão ---------- */
const PE = .3, PEITO = 1.5; // só bloqueia o que passa da canela e fica abaixo do rosto
/** menor contorno convexo em volta dos pontos [x, z], com no máximo n lados */
function casco(pts, n = 16) {
  pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), meio = (l) => { const h = []; for (const p of l) { while (h.length > 1 && x(h[h.length - 2], h[h.length - 1], p) <= 1e-7) h.pop(); h.push(p); } h.pop(); return h; };
  const h = meio(pts).concat(meio(pts.reverse())); while (h.length > n) { let k = 0, m = 1e9; for (let i = 0; i < h.length; i++) { const a = Math.abs(x(h[(i + h.length - 1) % h.length], h[i], h[(i + 1) % h.length])); if (a < m) { m = a; k = i; } } h.splice(k, 1); } return h;
}
/** pontos onde os triângulos de i0 a i1 passam pela faixa entre a canela e o peito. chao: altura fixa ou função (x, z) do terreno */
function fatia(pos, idx, i0, i1, chao, e = 1) {
  const o = [], f = typeof chao === 'function', corta = (a, b, y) => { const ya = pos[a + 1], yb = pos[b + 1]; if ((ya < y) !== (yb < y)) { const t = (y - ya) / (yb - ya); o.push([pos[a] + (pos[b] - pos[a]) * t, pos[a + 2] + (pos[b + 2] - pos[a + 2]) * t]); } }, lado = (a, b, y0, y1) => { const y = pos[a + 1]; if (y >= y0 && y <= y1) o.push([pos[a], pos[a + 2]]); corta(a, b, y0); corta(a, b, y1); };
  for (let i = i0; i < i1; i += 3) { const p = idx[i] * 3, q = idx[i + 1] * 3, r = idx[i + 2] * 3, g = f ? chao((pos[p] + pos[q] + pos[r]) / 3, (pos[p + 2] + pos[q + 2] + pos[r + 2]) / 3) : chao, y0 = g + PE / e, y1 = g + PEITO / e, A = pos[p + 1], B = pos[q + 1], C = pos[r + 1]; if ((A < y0 && B < y0 && C < y0) || (A > y1 && B > y1 && C > y1)) continue; lado(p, q, y0, y1); lado(q, r, y0, y1); lado(r, p, y0, y1); } return o;
}
/** distância com sinal até um sólido (negativo = dentro); a direção de saída fica em NF */
export const NF = [0, 1];
export function fora(s, x, z) {
  const dx = x - s.x, dz = z - s.z;
  if (s.cx) {
    const a = dx * s.c - dz * s.s, b = dx * s.s + dz * s.c, ea = a - clamp(a, -s.hx, s.hx), eb = b - clamp(b, -s.hz, s.hz), d = Math.hypot(ea, eb); let na, nb, r; if (d > 1e-5) { na = ea / d; nb = eb / d; r = d; } else { const px = s.hx - Math.abs(a), pz = s.hz - Math.abs(b); if (px < pz) { na = Math.sign(a) || 1; nb = 0; r = -px; } else { na = 0; nb = Math.sign(b) || 1; r = -pz; } }
    NF[0] = na * s.c + nb * s.s; NF[1] = -na * s.s + nb * s.c; return r;
  }
  const d = Math.hypot(dx, dz); if (!s.pol || d > s.r + 2.5) { if (d > 1e-5) { NF[0] = dx / d; NF[1] = dz / d; } else { NF[0] = 0; NF[1] = 1; } return d - s.r; }
  const q = s.pol, n = q.length; let m = 1e9, dentro = true, w = -1e9, wx = 0, wz = 1;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const ax = q[j][0], az = q[j][1], ex = q[i][0] - ax, ez = q[i][1] - az, l = Math.hypot(ex, ez) || 1e-6, nx = ez / l, nz = -ex / l, px = dx - ax, pz = dz - az, f = px * nx + pz * nz; if (f > 0) dentro = false; if (f > w) { w = f; wx = nx; wz = nz; }
    const t = clamp((px * ex + pz * ez) / (l * l), 0, 1), ux = px - ex * t, uz = pz - ez * t, k = Math.hypot(ux, uz); if (k < m) { m = k; if (k > 1e-5) { NF[0] = ux / k; NF[1] = uz / k; } else { NF[0] = nx; NF[1] = nz; } }
  }
  if (dentro) { NF[0] = wx; NF[1] = wz; return w; } return m;
}

const FORA = [2, 5, 10, 18, 30, 46, 68, 96, 130, 175, 230];

export class Regiao {
  constructor(o) {
    Object.assign(this, { nome: '', tam: [160, 160], altura: () => 0, seguro: false, interno: false, caverna: false, musica: 'vila', grama: '#93a45e', res: 1024, nevoa: [95, 330], capim: 0, desl: [0, 0], vizs: [] }, o); if (TERRAS[this.id]) this._assenta();
    this.grupo = new T.Group(); this.pedacos = new Map(); this.grade = new Map(); this.gradeP = new Map(); this.solidos = []; this.copas = []; this.inter = []; this.lotes = []; this.plantas = new Map(); this.fumaca = []; this.lampadas = []; this.janelas = new Montador(); this.npcs = []; this.pontos = {}; this.zonas = []; this.anim = [];
    this.r = sorte(semente(this.id + (o.semente || ''))); this.formas = null;
    const [w, d] = this.tam, q = this.res, c = document.createElement('canvas'); this.kx = Math.min(q, 2048); c.width = q; c.height = Math.max(256, Math.round(q * d / w)); this.ctl = c; this.g = c.getContext('2d', { willReadFrequently: true }); this.g.fillStyle = '#000'; this.g.fillRect(0, 0, c.width, c.height);
  }
  /** região do mundo aberto: o tamanho, o lugar e as saídas vêm da tabela, e o relevo dela chega à beira na altura do mundo, a mesma que a vizinha usa */
  _assenta() {
    const t = (this.terra = TERRAS[this.id]), f = this.altura, b = (this.beira ??= 26); this.tam = [t.l, t.p]; this.desl = [t.x, t.z]; this.alem = ALEM; this.borda ??= 5; this.saidas = SAIDAS[this.id].map((s) => ({ ...s })); this.fuligem = t.sujo; this.anao = ehAnao(t); this.lagarto = ehLagarto(t); this.serra = this.id === 'uniao'; if (t.sub) return;
    this.altura = (x, z) => { const q = Math.min(t.l / 2 - Math.abs(x), t.p / 2 - Math.abs(z)); if (q >= b) return f(x, z); const m = hMundo(x + t.x, z + t.z); return q <= 0 ? m : lerp(m, f(x, z), suave(0, b, q)); };
  }
  /** o relevo é uma malha: a altura sai dos mesmos triângulos que aparecem na tela */
  _relevo() { for (const _ of this.relevo()); return this.rel; }
  *relevo() {
    if (this.rel) return; yield;
    const [w, d] = this.tam, eixo = (t, fino) => { const o = [], p = clamp(t / 110, 1.25, 2.2); let v = -t / 2; while (v < t / 2 - .01) { o.push(v); const f = fino && fino.some(([a, b]) => v + .3 > a && v < b); v += f ? 1 : p; if (t / 2 - v < .5) v = t / 2; } o.push(t / 2); return o; };
    const X = eixo(w, this.finoX), Z = eixo(d, this.finoZ), H = new Float32Array(X.length * Z.length); for (let j = 0; j < Z.length; j++) { for (let i = 0; i < X.length; i++) H[j * X.length + i] = this.altura(X[i], Z[j]); if (j % 2) yield; }
    const acha = (A, t) => { const n = 512, o = new Uint16Array(n + 1); let k = 0; for (let i = 0; i <= n; i++) { const v = -t / 2 + t * i / n; while (k < A.length - 2 && A[k + 1] <= v) k++; o[i] = k; } return o; }; this.rel = { X, Z, H, ix: acha(X, w), iz: acha(Z, d) }; yield;
  }
  alt(x, z) {
    if (this.terra && (Math.abs(x) > this.tam[0] / 2 || Math.abs(z) > this.tam[1] / 2)) return hMundo(x + this.terra.x, z + this.terra.z);
    const r = this.rel || this._relevo(), { X, Z, H } = r, [w, d] = this.tam, n = X.length; x = clamp(x, -w / 2, w / 2); z = clamp(z, -d / 2, d / 2); let i = r.ix[Math.floor((x / w + .5) * 512)], j = r.iz[Math.floor((z / d + .5) * 512)]; while (i < n - 2 && X[i + 1] <= x) i++; while (j < Z.length - 2 && Z[j + 1] <= z) j++;
    const u = (x - X[i]) / (X[i + 1] - X[i]), v = (z - Z[j]) / (Z[j + 1] - Z[j]), k = j * n + i, a = H[k], b = H[k + n], c = H[k + n + 1], e = H[k + 1]; return u + v <= 1 ? a + u * (e - a) + v * (b - a) : c + (1 - u) * (b - c) + (1 - v) * (e - c);
  }
  /** quanto de água cobre o chão ali */
  funda(x, z) { return this.aguaY == null || this.rio?.(x, z) > .4 ? 0 : Math.max(0, this.aguaY - this.alt(x, z)); }
  /** o que se vê por cima: chão, ponte ou a flor da água */
  tona(x, z, y) { const h = this.pisar(x, z, y); return this.aguaY != null && h < this.aguaY && !(this.rio?.(x, z) >= .4) ? this.aguaY : h; }
  naPonte(x, z) { if (this.pontes) for (const p of this.pontes) { const dx = x - p.x, dz = z - p.z, a = dx * p.c - dz * p.s, b = dx * p.s + dz * p.c; if (Math.abs(a) < p.l / 2 && Math.abs(b) < p.larg / 2 + .1) return p; } return null; }
  /** altura onde o pé pisa (conta ponte e degrau); com y, só o que dá para subir dali */
  pisar(x, z, y = this.pe ?? 1e9) {
    let h = this.alt(x, z); const p = this.naPonte(x, z); if (p && y > p.y - .6 && p.y > h) h = p.y;
    const l = this.gradeP.get(Math.floor(x / CEL) * 4096 + Math.floor(z / CEL)); if (l) for (const s of l) { const q = s.em ? s.em(x, z) : s.piso; if (q > h && y > q - (s.alto ? .85 : .6) && fora(s, x, z) < .1) h = q; } return h;
  }
  /* ---------- andares: estrados, pontes de corda e escadas por cima do chão ---------- */
  /** estrado redondo no alto. Dá para passar por baixo se houver altura */
  estrado(x, z, r, y) { this.altos = true; const s = { x, z, r, piso: y, alto: true }; (this.decks ||= []).push(s); const g = this.alt(x, z); if (y - g > 1.7) for (const a of [0, Math.PI / 4]) this.teto(x, z, a, y - g - .3, r * .8, r * .8, .25); return this._poe(s, x - r - .1, z - r - .1, x + r + .1, z + r + .1, this.gradeP); }
  /** faixa de a até b, [x, y, z]: ponte (cai: quanto afunda no meio) ou escada. s0 e s1: pedaço reto que entra no estrado em cada ponta. pe: a ponta de baixo é um patamar rente ao chão */
  passarela(a, b, larg, cai = 0, s0 = 0, s1 = 0, pe = false) {
    this.altos = true; const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), c = Math.cos(ry), q = Math.sin(ry), hx = larg / 2, hz = L / 2, x = (a[0] + b[0]) / 2, z = (a[2] + b[2]) / 2, ex = Math.abs(c) * hx + Math.abs(q) * hz + .1, ez = Math.abs(q) * hx + Math.abs(c) * hz + .1;
    const s = { x, z, hx, hz, c, s: q, cx: true, alto: true, piso: Math.max(a[1], b[1]), em: (X, Z) => { const t = clamp(((X - x) * q + (Z - z) * c + L / 2 - s0) / (L - s0 - s1), 0, 1); if (pe && !t) return Math.min(a[1], this.alt(X, Z) + .02); return lerp(a[1], b[1], t) - cai * 4 * t * (1 - t); } }; (this.decks ||= []).push(s); return this._poe(s, x - ex, z - ez, x + ex, z + ez, this.gradeP);
  }
  /** tira uns pisos altos e põe outros: { decks, gradeP } de cada lado */
  trocaPisos(sai, entra) { if (sai) { const f = new Set(sai.decks); this.decks = this.decks.filter((s) => !f.has(s)); for (const k of sai.gradeP.keys()) { const l = this.gradeP.get(k); if (l) this.gradeP.set(k, l.filter((s) => !f.has(s))); } } if (entra) { this.altos = true; (this.decks ||= []).push(...entra.decks); for (const [k, l] of entra.gradeP) this.gradeP.set(k, [...(this.gradeP.get(k) || []), ...l]); } this.esquece(); }
  _noAlto(x, z) { return this.gradeP.get(Math.floor(x / CEL) * 4096 + Math.floor(z / CEL)); }
  /** este sólido não alcança quem está com o pé nesta altura? */
  _livra(s, y) { if (s.off) return true; if (y == null) return false; if (s.ate != null && y > s.ate) return true; if (s.y0 != null && y + 1.52 < s.y0) return true; return !!this.altos && y > (s.y1 ??= this.alt(s.x, s.z) + s.h) - (s.folga ?? .3); }
  /** distância até a borda do piso alto onde se está (negativo: dentro), com a saída em NF. null: está no chão */
  _beirada(x, z, y) {
    if (y - this.alt(x, z) < .95) return null; let m = 1e9, nx = 0, nz = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const l = this.gradeP.get(Math.floor((x + i * 2) / CEL) * 4096 + Math.floor((z + j * 2) / CEL)); if (l) for (const s of l) { if (!s.alto || Math.abs((s.em ? s.em(x, z) : s.piso) - y) > 1.1) continue; const d = fora(s, x, z); if (d < m) { m = d; nx = NF[0]; nz = NF[1]; } } } if (m > 1e8) return null; NF[0] = nx; NF[1] = nz; return m;
  }
  /** falta altura para passar por baixo de uma escada ou estrado */
  _baixo(x, z, y, f = .25, sobe = .85) { const l = this._noAlto(x, z); let m = 0; if (l) for (const s of l) if (s.alto) { const q = (s.em ? s.em(x, z) : s.piso) - y; if (q > sobe && q < 1.72 && fora(s, x, z) < f) m = Math.max(m, 1.72 - q); } return m; }
  /** pinta no chão: canal 'barro' | 'pedra' | 'poca'; f recebe o contexto já em metros */
  pintar(canal, f, borra = .8) {
    // o rascunho tem metade do tamanho: a borda é desfocada mesmo, e pintar custa um quarto. O que tem a mesma borda divide o rascunho e é desfocado junto (seca)
    const c = this.ctl, k = borra ? .5 : 1, W = Math.round(c.width * k), H = Math.round(c.height * k), e = W / this.tam[0]; let g = this.g; if (borra) { const m = (this._rasc ||= new Map()); if (!m.has(borra)) m.set(borra, tela(W, H)); g = m.get(borra); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.setTransform(e, 0, 0, e, W / 2, H / 2); g.fillStyle = g.strokeStyle = { barro: '#ff0000', pedra: '#00ff00', poca: '#0000ff' }[canal]; g.lineCap = g.lineJoin = 'round'; f(g); g.restore(); this._px = null; g.getImageData(0, 0, 1, 1); // o pixel lido faz o desenho acontecer agora, não tudo junto depois
  }
  /** passa os rascunhos para o chão, com a borda desfocada, uma faixa por vez */
  *seca() {
    const l = this._rasc; if (!l?.size) return; this._rasc = null; const c = this.ctl, m = this.g; for (const [borra, a] of l) {
      const { width: W, height: H } = a.canvas, e = W / this.tam[0], d = tela(W, H), s = borra * e, F = 36, g = Math.ceil(s * 3) + 2; for (let y = 0; y < H; y += F) { const y0 = Math.max(0, y - g), h = Math.min(H, y + F + g) - y0; d.save(); d.beginPath(); d.rect(0, y, W, F); d.clip(); d.filter = `blur(${s.toFixed(2)}px)`; d.drawImage(a.canvas, 0, y0, W, h, 0, y0, W, h); d.restore(); d.getImageData(0, 0, 1, 1); yield; }
      for (let y = 0; y < c.height; y += 48) { m.save(); m.beginPath(); m.rect(0, y, c.width, 48); m.clip(); m.globalCompositeOperation = 'lighter'; m.imageSmoothingQuality = 'high'; m.drawImage(d.canvas, 0, 0, c.width, c.height); m.restore(); m.getImageData(0, 0, 1, 1); yield; } a.canvas.width = a.canvas.height = d.canvas.width = d.canvas.height = 0;
    } this._px = null;
  }
  trilha(pts, larg, canal = 'barro') { this.pintar(canal, (g) => { g.lineWidth = larg; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }); }
  /** vários caminhos da mesma largura numa pintura só */
  trilhas(l, larg, canal = 'barro') { this.pintar(canal, (g) => { g.lineWidth = larg; for (const pts of l) { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); } }); }
  /** copia a pintura para consulta, uma faixa por vez */
  *lendo() { yield* this.seca(); if (this._px) return; const { width: W, height: H } = this.ctl, o = new Uint8ClampedArray(W * H * 4); yield; for (let y = 0; y < H; y += 96) { o.set(this.g.getImageData(0, y, W, Math.min(96, H - y)).data, y * W * 4); yield; } this._px = o; }
  /** o que já está pintado ali? devolve [barro, pedra, poça] de 0 a 255 */
  leitura(x, z) { if (!this._px) deUmaVez(this.lendo()); const c = this._lw ? { width: this._lw, height: this._lh } : this.ctl, i = clamp(Math.round((x / this.tam[0] + .5) * c.width), 0, c.width - 1), j = clamp(Math.round((z / this.tam[1] + .5) * c.height), 0, c.height - 1), k = (j * c.width + i) * 4; return [this._px[k], this._px[k + 1], this._px[k + 2]]; }
  m(x, z) { const k = `${Math.floor(x / PED)},${Math.floor(z / PED)}`; let p = this.pedacos.get(k); if (!p) this.pedacos.set(k, (p = new Montador())); return p; }
  /** desenha com origem em (x, chão, z) virado para ry */
  em(x, z, ry, f, y = null) { const m = this.m(x, z), g = y ?? this.alt(x, z), v0 = m.v, l = m.pecas; m.pecas = []; m.dentro({ x, y: g, z, ry }, f); const p = m.pecas; m.pecas = l; if (y == null) this._enterra(m, v0, p, g); }
  /** no morro, a base reta ficava no ar do lado de baixo: ela desce até entrar na terra. Só vale para peça de pé reto (roda e bola não esticam) e nunca puxa uma face virada para cima */
  _enterra(m, v0, pecas, g) {
    const { pos, nor } = m; let a = v0 * 3; for (const v of pecas) {
      const b = v * 3; let lo = 1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9; for (let i = a; i < b; i += 3) if (pos[i + 1] < lo) lo = pos[i + 1];
      if (lo < g + .07 && lo > g - 1.6) {
        for (let i = a; i < b; i += 3) { const x = pos[i], z = pos[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; if (pos[i + 1] < lo + .03) { if (x < u0) u0 = x; if (x > u1) u1 = x; if (z < w0) w0 = z; if (z > w1) w1 = z; } }
        if (Math.max(u1 - u0, w1 - w0) > .45 * Math.max(x1 - x0, z1 - z0)) for (let i = a; i < b; i += 3) { const y = pos[i + 1]; if (y > lo + .03 || nor[i + 1] > .3) continue; const h = this.alt(pos[i], pos[i + 2]) - .1; if (y > h) pos[i + 1] = Math.max(h, y - 2.6); }
      } a = b;
    }
  }
  /** desenha e cria o bloqueio do tamanho exato do que foi desenhado. partes: um bloqueio por peça */
  solida(x, z, ry, f, op) { return deUmaVez(this.solidando(x, z, ry, f, op)); }
  *solidando(x, z, ry, f, { partes = false, h = null, y = null, folga = .02, ...x2 } = {}) {
    const m = this.m(x, z), i0 = m.idx.length, g = y ?? this.alt(x, z); m.marca = []; this.em(x, z, ry, f, y); const M = partes ? m.marca : [m.idx.length], out = []; m.marca = null; yield; let a = i0, np = 0;
    const chao = y ?? ((u, v) => this.alt(u, v)); for (const b of M) {
      if (++np % 10 === 0) yield;
      let mx = 0; for (let i = a; i < b; i++) mx = Math.max(mx, m.pos[m.idx[i] * 3 + 1] - g); const q = fatia(m.pos, m.idx, a, b, chao); a = b;
      if (q.length > 2) { const s = this.poligono(q, h ?? mx, folga); if (s) out.push(Object.assign(s, x2)); } } return out;
  }
  /** bloqueio de um modelo solto (veio, baú), girado e aumentado */
  solidaForma({ pos, idx }, x, z, ry, e, h) {
    const q = fatia(pos, idx, 0, idx.length, 0, e), c = Math.cos(ry) * e, s = Math.sin(ry) * e; if (q.length < 3) return null; return this.poligono(q.map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]), h, .02);
  }
  poligono(pts, h = 3, folga = 0) {
    const c = casco(pts); if (c.length < 3) return null; let x = 0, z = 0; for (const p of c) { x += p[0] / c.length; z += p[1] / c.length; } let r = 0; const pol = c.map((p) => { const dx = p[0] - x, dz = p[1] - z, l = Math.hypot(dx, dz) || 1, k = 1 + folga / l; r = Math.max(r, l + folga); return [dx * k, dz * k]; }); return this._poe({ x, z, r, h, pol }, x - r, z - r, x + r, z + r);
  }
  /** degrau ou estrado: dá para subir em cima */
  degrau(x, z, l, p, ry, y) { const hx = l / 2, hz = p / 2, c = Math.cos(ry), s = Math.sin(ry), ex = Math.abs(c) * hx + Math.abs(s) * hz + .1, ez = Math.abs(s) * hx + Math.abs(c) * hz + .1; return this._poe({ x, z, hx, hz, c, s, cx: true, piso: y }, x - ex, z - ez, x + ex, z + ez, this.gradeP); }
  _poe(s, x0, z0, x1, z1, grade = this.grade) { if (grade === this.grade) this.solidos.push(s); for (let i = Math.floor(x0 / CEL); i <= Math.floor(x1 / CEL); i++) for (let j = Math.floor(z0 / CEL); j <= Math.floor(z1 / CEL); j++) { const k = i * 4096 + j; let l = grade.get(k); if (!l) grade.set(k, (l = [])); l.push(s); } return s; }
  /** chão de pedra por cima do relevo, reto ou em rampa: ya na ponta de trás (-z), yb na da frente. Usado onde a pedra que aparece não segue o relevo */
  tampo(x, z, l, p, ry, ya, yb = ya) { const s = this.degrau(x, z, l, p, ry, Math.max(ya, yb)); s.alto = true; if (ya !== yb) s.em = (X, Z) => { const t = clamp(((X - x) * s.s + (Z - z) * s.c) / p + .5, 0, 1); return ya + (yb - ya) * t; }; return s; }
  /** o mesmo, redondo */
  tampoR(x, z, r, y) { return this._poe({ x, z, r, piso: y, alto: true }, x - r - .1, z - r - .1, x + r + .1, z + r + .1, this.gradeP); }
  circulo(x, z, r, h = 3) { return this._poe({ x, z, r, h }, x - r, z - r, x + r, z + r); }
  caixa(x, z, l, p, ry = 0, h = 6) { const hx = l / 2, hz = p / 2, c = Math.cos(ry), s = Math.sin(ry), ex = Math.abs(c) * hx + Math.abs(s) * hz, ez = Math.abs(s) * hx + Math.abs(c) * hz; return this._poe({ x, z, hx, hz, c, s, h, cx: true }, x - ex, z - ez, x + ex, z + ez); }
  /** empurra um círculo para fora dos sólidos e para dentro da área permitida. y: altura do pé de quem anda; seco: não entra no rio */
  empurrar(x, z, raio, { y = this.pe ?? null, seco = false, voo = null } = {}) {
    if ((this.altos || this.conves) && y == null) y = this.pisar(x, z);
    for (let v = 0; v < 7; v++) {
      let mexeu = 0; const i0 = Math.floor((x - raio) / CEL), i1 = Math.floor((x + raio) / CEL), j0 = Math.floor((z - raio) / CEL), j1 = Math.floor((z + raio) / CEL);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const l = this.grade.get(i * 4096 + j); if (l) for (const s of l) {
        if (this._livra(s, y) || (voo != null && s.h < 40 && (s.fino || voo > (s.b0 ??= this.alt(s.x, s.z)) + (s.topo ?? s.h) - .3))) continue; if (s.pol) { const dx = x - s.x, dz = z - s.z, m = s.r + raio; if (dx * dx + dz * dz > m * m) continue; }
        const d = raio - fora(s, x, z); if (d > .0005) { x += NF[0] * d; z += NF[1] * d; mexeu = Math.max(mexeu, d); }
      } }
      if (this.formas) for (let k = 0; k < 4; k++) { const d = this.sdf(x, z) + raio - (this.folgaBorda || 0); if (d <= .0005) break; const e = .05, gx = (this.sdf(x + e, z) - this.sdf(x - e, z)) / (2 * e), gz = (this.sdf(x, z + e) - this.sdf(x, z - e)) / (2 * e), l = Math.hypot(gx, gz) || 1; x -= gx / l * d; z -= gz / l * d; mexeu = Math.max(mexeu, d); }
      if (this.altos && voo == null) { const d = this._beirada(x, z, y); if (d != null && d > -.3) { x -= NF[0] * (d + .302); z -= NF[1] * (d + .302); mexeu = Math.max(mexeu, d + .3); } }
      if (seco && this.rio && !this.naPonte(x, z) && !(this.altos && y > this.alt(x, z) + 1.7 && y > (this.aguaY ?? -99) + .5)) for (let k = 0; k < 3; k++) { const d = -this.rio(x, z) - .6; if (d <= .0005) break; const e = .1, gx = (this.rio(x + e, z) - this.rio(x - e, z)) / (2 * e), gz = (this.rio(x, z + e) - this.rio(x, z - e)) / (2 * e), l = Math.hypot(gx, gz) || 1; x += gx / l * d; z += gz / l * d; mexeu = Math.max(mexeu, d); }
      if (mexeu < .002) break;
    }
    if (this.terra) return this._naTerra(x, z); const L = this.tam[0] / 2 - (this.borda ?? 3), P = this.tam[1] / 2 - (this.borda ?? 3); return [clamp(x, -L, L), clamp(z, -P, P)];
  }
  /** até onde dá para ir no mundo aberto: a qualquer lugar até ALEM metros de uma região conhecida */
  _naTerra(x, z) {
    const t = this.terra, m = this.borda; if (Math.abs(x) < t.l / 2 - m && Math.abs(z) < t.p / 2 - m) return [x, z]; let X = x + t.x, Z = z + t.z;
    const [id, d] = maisPertoDe(X, Z); if (d > ALEM) { const o = TERRAS[id], a = clamp(X, o.x - o.l / 2, o.x + o.l / 2), b = clamp(Z, o.z - o.p / 2, o.z + o.p / 2), k = ALEM / Math.hypot(X - a, Z - b); X = a + (X - a) * k; Z = b + (Z - b) * k; } return [X - t.x, Z - t.z];
  }
  /** altura do que há embaixo de quem voa: telhado, muro, torre. Copa de árvore não conta */
  topo(x, z, raio = .8, ate = 1e9) { let m = this.tona(x, z, ate); for (let i = Math.floor((x - raio) / CEL); i <= Math.floor((x + raio) / CEL); i++) for (let j = Math.floor((z - raio) / CEL); j <= Math.floor((z + raio) / CEL); j++) { const l = this.grade.get(i * 4096 + j); if (l) for (const s of l) if (!s.off && !s.fino && s.h < 40 && fora(s, x, z) < raio) { const t = (s.b0 ??= this.alt(s.x, s.z)) + (s.topo ?? s.h); if (t <= ate) m = Math.max(m, t); } } return m; }
  /** quanto um círculo está enfiado em algum sólido */
  enterrado(x, z, raio, y = this.pe ?? null) { let m = 0; if ((this.altos || this.conves) && y == null) y = this.pisar(x, z); for (let i = Math.floor((x - raio) / CEL); i <= Math.floor((x + raio) / CEL); i++) for (let j = Math.floor((z - raio) / CEL); j <= Math.floor((z + raio) / CEL); j++) { const l = this.grade.get(i * 4096 + j); if (l) for (const s of l) if (!this._livra(s, y)) m = Math.max(m, raio - fora(s, x, z)); } return m; }
  /** lugar de paz: ninguém ataca nem é atacado aqui */
  salvo(x, z) { return this.interno || this.id === 'valdoria' || !!SOSSEGO[this.id]?.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < r * r); }
  /** o ponto livre mais perto: serve para quem nasce, volta de casa ou abre um jogo salvo de outra versão */
  livre(x, z, raio = .36, op = {}) { if (this.altos) op = { y: this.pisar(x, z, op.y ?? undefined), ...op }; let [a, b] = this.empurrar(x, z, raio, op); if (this.enterrado(a, b, raio, op.y) <= .04) return [a, b]; for (let d = .4; d < 9; d += .4) for (let i = 0; i < 14; i++) { const w = i / 14 * 6.283 + d; [a, b] = this.empurrar(x + Math.sin(w) * d, z + Math.cos(w) * d, raio, op); if (this.enterrado(a, b, raio, op.y) <= .04) return [a, b]; } return [x, z]; }
  /** anda de um ponto ao outro em passos curtos: nada atravessa parede, nem rolando */
  mover(x, z, dx, dz, raio, op = {}) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .14)); let ax = x, az = z, y = op.y ?? this.pe; if (this.altos) { y ??= this.pisar(x, z); op = { ...op, y }; } for (let i = 0; i < n; i++) {
      let [u, v] = this.empurrar(ax + dx / n, az + dz / n, raio, op); if (op.voo != null) { ax = u; az = v; continue; } const e = this.enterrado(u, v, raio, y); if (e > .05 && e > this.enterrado(ax, az, raio, y) - .001) { u = ax; v = az; } // vão mais estreito que o corpo
      if (y != null) { const p = this.naPonte(u, v); if (p && y < p.y - .6 && this.alt(u, v) > p.y - 1.68) { u = ax; v = az; } } // sem altura para passar embaixo da ponte
      if (this.altos) { const q0 = this._baixo(ax, az, y), mau = (a, b) => { const q = this._baixo(a, b, y); return (q > 0 && q >= q0) || (this.falesia && Math.abs(this.pisar(a, b, y) - y) > .4) || (op.chao && !this.falesia && this.pisar(a, b, y) > this.alt(a, b) + .55 && !this.naPonte(a, b)); }; if (mau(u, v)) { if (!mau(u, az)) v = az; else if (!mau(ax, v)) u = ax; else { u = ax; v = az; } } op.y = y = this.pisar(u, v, y); }
      if ((this.anao || this.serra) && !this.falesia && this.paredao(ax, az, u, v)) { if (!this.paredao(ax, az, u, az)) v = az; else if (!this.paredao(ax, az, ax, v)) u = ax; else { u = ax; v = az; } }
      ax = u; az = v; }
    return [ax, az];
  }
  /** paredão de montanha não se sobe a pé: mede a ladeira 40 cm à frente, para dar no mesmo em tela lenta ou rápida */
  paredao(ax, az, a, b) { if (!this.anao && !(this.serra && (Math.abs(ax) > 90 || az < -160))) return false; const p = a - ax, q = b - az, l = Math.hypot(p, q); if (l < 1e-5) return false; const x = ax + p / l * .4, z = az + q / l * .4, dh = this.alt(x, z) - this.alt(ax, az);
    if (this.anao) return dh > .68 && !this.naPonte(a, b); return dh > .06 && Math.hypot(this.alt(x + .4, z) - this.alt(x - .4, z), this.alt(x, z + .4) - this.alt(x, z - .4)) > .88 && serraUniao(x + this.desl[0], z + this.desl[1]) > .3 && !this.naPonte(a, b); } // na União vale a ladeira do morro, e não a do passo: de lado também não se sobe
  /** um portão abriu ou uma ponte mudou: os caminhos guardados não valem mais */
  esquece() { this._sobe = this._chaoB = null; this._pisa = new Map(); this._cam = new Map(); }
  /** caminho a pé de p até q desviando de tudo (A* numa grade de meio metro), já alisado */
  caminho(p, q, raio = .42, max = 0) { const g = this.busca(p, q, raio, max); let n; do n = g.next(); while (!n.done); return n.value; }
  /** a mesma busca, um pouco por vez: quem passeia pode pensar uns quadros antes de sair andando */
  *busca(p, q, raio = .42, max = 0) {
    if (this.altos) return yield* this._buscaAltos(p, q, raio, max);
    this._cam ||= new Map(); const ch = `${p}|${q}`; let r; if (!max && this._cam.has(ch)) return this._cam.get(ch); for (const v of [p, q]) if (Math.abs(v[0]) >= this.tam[0] / 2 || Math.abs(v[1]) >= this.tam[1] / 2) return null;
    const E = .5, [w, d] = this.tam, W = Math.ceil(w / E), H = Math.ceil(d / E), cel = (x, z) => Math.floor((x + w / 2) / E) + Math.floor((z + d / 2) / E) * W, px = (k) => (k % W + .5) * E - w / 2, pz = (k) => (Math.floor(k / W) + .5) * E - d / 2, ini = cel(...p), fim = cel(...q), ax = px(fim), az = pz(fim);
    // o que dá para pisar em cada quadrado: 1 livre, 2 encostado em algo (custa mais), 3 fechado. Na rua fica guardado para a próxima busca
    let chao = max ? null : (this._pisa ||= new Map()).get(raio); if (!chao) { chao = new Uint8Array(W * H); if (!max) this._pisa.set(raio, chao); }
    const ve1 = (x, z) => { if (this.formas && this.sdf(x, z) + raio > (this.folgaBorda || 0)) return 3; if (this.rio && this.rio(x, z) < .5 && !this.naPonte(x, z)) return 3; const e = this.enterrado(x, z, raio + .45); return e <= 0 ? 1 : e <= .454 ? 2 : 3; }, ve = (k) => chao[k] || (chao[k] = ve1(px(k), pz(k)));
    let A = folhas.pop(); if (!A || A.n < W * H) A = { n: W * H, g: new Float32Array(W * H), de: new Int32Array(W * H), selo: new Uint32Array(W * H), vez: 0 }; const { g, de, selo } = A, aberto = (A.vez += 2), fechado = aberto + 1, hf = [], hk = []; // selo: já visto nesta busca, ou já resolvido
    const poe = (f, k) => { let i = hf.length; hf.push(f); hk.push(k); while (i) { const a = (i - 1) >> 1; if (hf[a] <= f) break; hf[i] = hf[a]; hk[i] = hk[a]; i = a; } hf[i] = f; hk[i] = k; }, tira = () => { const t = hk[0], f = hf.pop(), k = hk.pop(), n = hf.length; if (n) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && hf[c + 1] < hf[c]) c++; if (hf[c] >= f) break; hf[i] = hf[c]; hk[i] = hk[c]; i = c; } hf[i] = f; hk[i] = k; } return t; };
    let achou = ini === fim, n = 0, conta = 0; g[ini] = 0; selo[ini] = aberto; poe(0, ini);
    while (hf.length && n++ < (max || 90000)) {
      if (++conta > 90) { conta = 0; yield; } const k = tira(); if (selo[k] === fechado) continue; selo[k] = fechado; if (k === fim) { achou = true; break; } const kx = k % W, kz = (k - kx) / W;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const x = kx + i, z = kz + j, m = z * W + x; if ((!i && !j) || x < 0 || z < 0 || x >= W || z >= H || selo[m] === fechado) continue; const l = m === fim ? Math.min(2, ve(m)) : ve(m); if (l === 3) continue; if (i && j && (ve(kz * W + x) === 3 || ve(z * W + kx) === 3) && ve1((px(k) + px(m)) / 2, (pz(k) + pz(m)) / 2) === 3) continue; /* não corta quina */ const c = g[k] + (i && j ? 1.4142 : 1) * (l === 1 ? 1 : 1.7); if (selo[m] !== aberto || c < g[m] - 1e-4) { g[m] = c; selo[m] = aberto; de[m] = k; const a = px(m) - ax, b = pz(m) - az; poe(c + Math.sqrt(a * a + b * b) / E, m); } }
    }
    if (!achou) { folhas.push(A); if (!max) this._cam.set(ch, null); return null; } const l = [q]; for (let k = fim; k !== ini; k = de[k]) if (k !== fim || ve(k) < 3) l.push([px(k), pz(k)]); l.push(p); l.reverse(); folhas.push(A); yield;
    // estica o caminho: pula os pontos que dá para ver em linha reta. A grade recusa rápido; só o que ela aceita é conferido de verdade
    const reto = (a, b, f, e) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / e); for (let i = 1; i < n; i++) if (!f(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n))) return false; return true; }, livre = (x, z) => ve(cel(x, z)) < 3, certo = (x, z) => ve1(x, z) < 3;
    r = [l[0]]; for (let i = 0; i < l.length - 1;) { let j = Math.min(l.length - 1, i + 40); while (j > i + 1 && !((j < i + 9 || reto(l[i], l[j], livre, .3)) && reto(l[i], l[j], certo, .25))) j--; r.push(l[j]); i = j; yield; } if (!max) this._cam.set(ch, r); return r;
  }
  /** a busca com dois andares: cada quadrado tem o chão e, onde há estrado, ponte ou escada, o piso de cima. Os pontos vêm com a altura: [x, z, y] */
  *_buscaAltos(p, q, raio, max) {
    const com = (v) => [v[0], v[1], v[2] ?? this.pisar(v[0], v[1], 1e9)]; p = com(p); q = com(q); this._cam ||= new Map(); const ch = `${p}|${q}`; if (!max && this._cam.has(ch)) return this._cam.get(ch); for (const v of [p, q]) if (Math.abs(v[0]) >= this.tam[0] / 2 || Math.abs(v[1]) >= this.tam[1] / 2) return null;
    const E = .5, [w, d] = this.tam, W = Math.ceil(w / E), H = Math.ceil(d / E), N = W * H, px = (k) => (k % W + .5) * E - w / 2, pz = (k) => (Math.floor(k / W) + .5) * E - d / 2;
    if (!this._sobe) { const a = new Float32Array(N).fill(-999); let c = 0; for (const s of this.decks || []) { const R0 = s.cx ? Math.hypot(s.hx, s.hz) : s.r; for (let z = Math.max(0, Math.floor((s.z - R0 + d / 2) / E)); z <= Math.min(H - 1, (s.z + R0 + d / 2) / E); z++) for (let x = Math.max(0, Math.floor((s.x - R0 + w / 2) / E)); x <= Math.min(W - 1, (s.x + R0 + w / 2) / E); x++) { const k = z * W + x, X = px(k), Z = pz(k); if (fora(s, X, Z) < -.28) a[k] = Math.max(a[k], s.em ? s.em(X, Z) : s.piso); } if (++c % 12 === 0) yield; } this._sobe = a; }
    const cima = this._sobe, ch0 = (this._chaoB ||= new Float32Array(N).fill(NaN)), h = (n) => { if (n >= N) return cima[n - N]; if (Number.isNaN(ch0[n])) ch0[n] = this.pisar(px(n), pz(n), this.alt(px(n), pz(n)) - .3); return ch0[n]; };
    let tab = max ? null : (this._pisa ||= new Map()).get(raio); if (!tab || tab.length < N * 2) { tab = new Uint8Array(N * 2); if (!max) this._pisa.set(raio, tab); }
    const ve1 = (x, z, y, alto) => { if (alto) { const b = this._beirada(x, z, y); if (b != null && b > -.27) return 3; } else { if (this.rio && this.rio(x, z) < .5 && !this.naPonte(x, z)) return 3; if (this._baixo(x, z, y, .6, .72) > 0) return 3; /* folga para o caminho não raspar na beira de um estrado baixo */ } const e = this.enterrado(x, z, raio + .45, y); return e <= 0 ? 1 : e <= .454 ? 2 : 3; }, ve = (n) => tab[n] || (tab[n] = n >= N && cima[n - N] < -900 ? 3 : ve1(px(n % N), pz(n % N), h(n), n >= N));
    const no = (v) => { const k = Math.floor((v[0] + w / 2) / E) + Math.floor((v[1] + d / 2) / E) * W; let b = k, m = 1e9; if (v[2] - this.alt(v[0], v[1]) < .55) return k; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) { const n = k + i + j * W + N; if (n < N || n >= N * 2 || cima[n - N] < -900) continue; const D = Math.hypot(i, j) + Math.abs(cima[n - N] - v[2]) * 4 + (ve(n) === 3 ? 3 : 0); if (D < m) { m = D; b = n; } } return b; }, ini = no(p), fim = no(q), ax = px(fim % N), az = pz(fim % N);
    let A = folhas.pop(); if (!A || A.n < N * 2) A = { n: N * 2, g: new Float32Array(N * 2), de: new Int32Array(N * 2), selo: new Uint32Array(N * 2), vez: 0 }; const { g, de, selo } = A, aberto = (A.vez += 2), fechado = aberto + 1, hf = [], hk = [];
    const poe = (f, k) => { let i = hf.length; hf.push(f); hk.push(k); while (i) { const a = (i - 1) >> 1; if (hf[a] <= f) break; hf[i] = hf[a]; hk[i] = hk[a]; i = a; } hf[i] = f; hk[i] = k; }, tira = () => { const t = hk[0], f = hf.pop(), k = hk.pop(), n = hf.length; if (n) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && hf[c + 1] < hf[c]) c++; if (hf[c] >= f) break; hf[i] = hf[c]; hk[i] = hk[c]; i = c; } hf[i] = f; hk[i] = k; } return t; };
    let achou = ini === fim, n = 0, conta = 0; g[ini] = 0; selo[ini] = aberto; poe(0, ini);
    while (hf.length && n++ < (max || 160000)) {
      if (++conta > 70) { conta = 0; yield; } const k = tira(); if (selo[k] === fechado) continue; selo[k] = fechado; if (k === fim) { achou = true; break; } const c0 = k % N, kx = c0 % W, kz = (c0 - kx) / W, hk0 = h(k);
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const x = kx + i, z = kz + j; if ((!i && !j) || x < 0 || z < 0 || x >= W || z >= H) continue; for (let a = 0; a < 2; a++) { const m = z * W + x + a * N; if (selo[m] === fechado || (a && cima[m - N] < -900) || Math.abs(h(m) - hk0) > ((m >= N) === (k >= N) ? .85 : .35)) continue; const l = m === fim ? Math.min(2, ve(m)) : ve(m); if (l === 3) continue; if (i && j) { const u = kz * W + x + a * N, v = z * W + kx + a * N; if (ve(u) === 3 && ve(v) === 3) continue; } const c = g[k] + (i && j ? 1.4142 : 1) * (l === 1 ? 1 : 1.7) * (a ? 1.05 : 1) + ((m >= N) === (k >= N) ? 0 : Math.max(0, Math.abs(h(m) - hk0) - .08) * 14); if (selo[m] !== aberto || c < g[m] - 1e-4) { g[m] = c; selo[m] = aberto; de[m] = k; const X = px(m % N) - ax, Z = pz(m % N) - az; poe(c + Math.sqrt(X * X + Z * Z) / E, m); } } }
    }
    if (!achou) { folhas.push(A); if (!max) this._cam.set(ch, null); return null; } const l = [q]; for (let k = fim; k !== ini; k = de[k]) if (k !== fim || ve(k) < 3) l.push([px(k % N), pz(k % N), h(k)]); l.push(p); l.reverse(); folhas.push(A); yield;
    const reto = (a, b) => { const D = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(D / .25); let y = a[2]; for (let i = 1; i < n; i++) { const x = lerp(a[0], b[0], i / n), z = lerp(a[1], b[1], i / n), y2 = this.pisar(x, z, y); if (Math.abs(y2 - y) > .5 || ve1(x, z, y2, y2 - this.alt(x, z) > .55) === 3) return false; y = y2; } return Math.abs(y - b[2]) < .8; };
    const o = [l[0]]; for (let i = 0; i < l.length - 1;) { let j = Math.min(l.length - 1, i + 30); while (j > i + 1 && !reto(l[i], l[j])) j -= j - i > 12 ? 3 : 1; j = Math.max(j, i + 1); o.push(l[j]); i = j; yield; } if (!max) this._cam.set(ch, o); return o;
  }
  /** área livre feita de círculos e corredores (expedições): negativo = dentro */
  sdf(x, z) { let d = 1e9; for (const f of this.formas) { let q; if (f.b) { const dx = f.b[0] - f.a[0], dz = f.b[1] - f.a[1], t = clamp(((x - f.a[0]) * dx + (z - f.a[1]) * dz) / (dx * dx + dz * dz), 0, 1); q = Math.hypot(x - f.a[0] - dx * t, z - f.a[1] - dz * t) - f.r; } else q = Math.hypot(x - f.x, z - f.z) - f.r; if (q < d) d = q; } return d + (fbm(x * .16, z * .16) - .5) * 2.4; }
  /** o quanto dá para afastar a câmera dentro de um salão sem passar das paredes, de 0 a 1 */
  ateParede(x0, z0, x1, z1) { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .15) || 1; for (let i = 1; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n); for (const s of this.grade.get(Math.floor(x / CEL) * 4096 + Math.floor(z / CEL)) || []) if (s.parede && !s.off && fora(s, x, z) < .3) return (i - 1) / n; } return 1; }
  bate(x, z, y, cam = false) { const l = this.grade.get(Math.floor(x / CEL) * 4096 + Math.floor(z / CEL)); if (l) for (const s of l) { if (s.off || s.fino || (cam && s.r < .34) /* poste e mastro não empurram a câmera */ || s.h < 1.6 || y > (s.y1 ?? this.alt(s.x, s.z) + s.h) || y < (s.y0 ?? -1e9)) continue; if (fora(s, x, z) < (s.cx ? .15 : .05)) return true; } return this.formas && this.caverna ? this.sdf(x, z) > .9 : false; }
  /** quanto da linha entre dois pontos está livre (0..1): usado pela câmera e pelos tiros */
  livreAte(x0, y0, z0, x1, y1, z1, passo = .35, cam = false) { const d = Math.hypot(x1 - x0, y1 - y0, z1 - z0), n = Math.ceil(d / passo), tt = cam && this.tetos ? this.tetos.filter((q) => Math.abs(q.x - x0) < 13 && Math.abs(q.z - z0) < 13) : null; for (let i = 1; i <= n; i++) { const t = i / n; if (tt?.length) { const x = lerp(x0, x1, t), y = lerp(y0, y1, t), z = lerp(z0, z1, t); for (const q of tt) { const a = x - q.x, b = z - q.z; if (Math.abs(y - q.y) < q.hy + .22 && Math.abs(a * q.c - b * q.s) < q.hx + .22 && Math.abs(a * q.s + b * q.c) < q.hz + .22) return (i - 1) / n; } } if (this.bate(lerp(x0, x1, t), lerp(z0, z1, t), lerp(y0, y1, t), cam)) return (i - 1) / n; } return 1; }
  /** cobertura fina (toldo, telheiro): não barra ninguém, mas a câmera não entra nela */
  teto(x, z, ry, y, hx, hz, hy = .35) { (this.tetos ||= []).push({ x, z, y: this.alt(x, z) + y, hx, hz, hy, c: Math.cos(ry), s: Math.sin(ry) }); }
  planta(tipo, x, z, e = 1, ry = null) {
    if (tipo === 'pinheiro' && this.terra && nevado(x + this.desl[0], z + this.desl[1], this.altx(x, z))) tipo = 'nevado';
    let l = this.plantas.get(tipo); if (!l) this.plantas.set(tipo, (l = [])); ry ??= this.r() * 6.283; l.push([x, z, e, ry]); if (COPA[tipo] || tipo === 'morta') this.copas.push([x, z, (COPA[tipo]?.[0] || 1) * e * .85]); else if (tipo === 'arbusto' || tipo === 'sebe') this.copas.push([x, z, .7 * e]); this._corpo(tipo, x, z, e, ry);
  }
  /** o bloqueio de uma planta ou pedra */
  _corpo(tipo, x, z, e, ry) {
    const s = SOLIDAS[tipo]; if (!s) return; if (s !== true) { const c = this.circulo(x, z, s * e, tipo === 'gigante' ? 20 * e : 4); if (tipo !== 'gigante') c.fino = true; return; }
    const c = Math.cos(ry) * e, q = Math.sin(ry) * e, y = this.alt(x, z) - .03; let l2; if (this.formas) l2 = cascosDe(tipo, e).map((p) => p.map(([a, b]) => [x + a * c + b * q, z - a * q + b * c])); else { modelo(tipo); const B = brutos.get(tipo), w = new Float32Array(B.pos.length); for (let i = 0; i < w.length; i += 3) { w[i] = x + B.pos[i] * c + B.pos[i + 2] * q; w[i + 1] = y + B.pos[i + 1] * e; w[i + 2] = z - B.pos[i] * q + B.pos[i + 2] * c; } let i = 0; l2 = B.marca.map((b) => { const o = fatia(w, B.idx, i, b, (u, v) => this.alt(u, v)); i = b; return o; }).filter((o) => o.length > 2); }
    for (const p of l2) { const g = this.poligono(p, tipo === 'parede' ? 6 : tipo === 'rocha' ? 2.2 * e : 1.1 * e, .02); if (g && tipo !== 'parede' && tipo !== 'rocha') g.fino = true; }
  }
  /** espalha plantas sem invadir caminho, casa ou outra planta */
  espalhar(...a) { for (const _ of this.espalha(...a)); }
  *espalha(tipo, n, { area = null, folga = 2.5, e = [.8, 1.25], se = null } = {}) {
    const [w, d] = this.tam, r = this.r, a = area || [-w / 2 + 4, -d / 2 + 4, w / 2 - 4, d / 2 - 4];
    yield* this.lendo(); for (let i = 0; i < n; i++) { if (i % 14 === 13) yield; const x = r.entre(a[0], a[2]), z = r.entre(a[1], a[3]); if (se && !se(x, z)) continue; const q = this.leitura(x, z); if (q[0] > 40 || q[1] > 30 || q[2] > 60) continue; if (this.ocupado(x, z, folga)) continue; const t = r.entre(...e), c = COPA[tipo]; if (c) { const y = this.alt(x, z); let m = 0; for (let k = 0; k < 8; k++) m = Math.max(m, this.alt(x + Math.sin(k * .785) * c[0] * t, z + Math.cos(k * .785) * c[0] * t) - y); if (c[1] * t - m < 1.8) continue; } this.planta(tipo, x, z, t); }
  }
  ocupado(x, z, folga) { const f = folga + 1; for (let i = Math.floor((x - f) / CEL); i <= Math.floor((x + f) / CEL); i++) for (let j = Math.floor((z - f) / CEL); j <= Math.floor((z + f) / CEL); j++) { const l = this.grade.get(i * 4096 + j); if (l) for (const s of l) if (fora(s, x, z) < folga) return true; } for (const p of this.inter) if (Math.hypot(p.x - x, p.z - z) < folga) return true; return this.rio ? this.rio(x, z) < folga + .5 : false; }
  interage(o) { const i = { raio: 2.1, ...o }; this.inter.push(i); return i; }
  luz(x, y, z, cor = '#ffc46a', tam = 3.4, chao = 5) { this.lampadas.push({ x, y, z, cor, tam, chao }); }

  finalizar() { for (const _ of this.fim()); return this; }
  /** acaba a região em pedaços pequenos */
  *fim() {
    yield* erguer(this);
    const { X, Z, H } = this.rel || this._relevo(), n = X.length, ps = new Float32Array(H.length * 3), ix = new (H.length > 65535 ? Uint32Array : Uint16Array)((n - 1) * (Z.length - 1) * 6); let q = 0; for (let j = 0; j < Z.length; j++) { if (j % 40 === 39) yield; for (let i = 0; i < n; i++) { const k = j * n + i; ps[k * 3] = X[i]; ps[k * 3 + 1] = H[k]; ps[k * 3 + 2] = Z[j]; if (i < n - 1 && j < Z.length - 1) { ix[q++] = k; ix[q++] = k + n; ix[q++] = k + 1; ix[q++] = k + n; ix[q++] = k + n + 1; ix[q++] = k + 1; } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(ps, 3)); g.setIndex(new T.BufferAttribute(ix, 1)); yield* normais(g); yield;
    const CT = yield* this._contato(); yield; yield* this.seca(); const t = new T.CanvasTexture(this.ctl); t.flipY = false; t.minFilter = T.LinearFilter; t.generateMipmaps = false; this.matChao = matChao({ controle: t, contato: CT, desl: this.desl, tam: this.tam, grama: this.grama, caverna: this.caverna, corLaje: this.corLaje, corBarro: this.corBarro, corPoca: this.corPoca, fuligem: this.fuligem, anao: this.anao && !this.caverna, lagarto: this.lagarto && !this.caverna, praca: this.praca, ilha: this.id === 'ilha' });
    const ch = new T.Mesh(g, this.matChao); ch.receiveShadow = true; this.grupo.add(ch); this.chaoMalha = ch; if (!this.interno && !this.caverna) { yield; yield* this._arredores(); } yield;
    if (this.capim) yield* this._capim();
    for (const [, m] of this.pedacos) if (!m.vazio) { this.grupo.add(yield* m.malhando(matCena, { longe: true })); yield; }
    if (!this.janelas.vazio) { const j = new T.Mesh((yield* this.janelas._geo()).corpo, matJanela); this.grupo.add(j); yield; }
    for (const [tipo, l] of this.plantas) yield* this._instancias(tipo, l);
    if (this.lampadas.length) { this._luzes(); yield; }
    this.pedacos.clear(); this.janelas = null; yield* this._enxuga(); yield; yield* this._mapa(); return this;
  }
  /** joga fora o que só serviu para montar: a pintura vira um rascunho pequeno, que ainda diz se o chão é barro ou pedra */
  *_enxuga() {
    const c = this.ctl, e = Math.min(1, 512 / c.width), a = document.createElement('canvas'), W = (a.width = Math.round(c.width * e)), H = (a.height = Math.round(c.height * e)), g = a.getContext('2d', { willReadFrequently: true }); for (let y = 0; y < H; y += 64) { g.save(); g.beginPath(); g.rect(0, y, W, 64); g.clip(); g.drawImage(c, 0, 0, W, H); g.restore(); g.getImageData(0, 0, 1, 1); yield; } this._px = g.getImageData(0, 0, W, H).data; this._lw = W; this._lh = H; a.width = a.height = 0;
    if (economia.ligada) this.matChao.userData.u.uCtl.value.onUpdate = () => { c.width = c.height = 0; economia.soltou = true; };
  }
  *_instancias(tipo, l) {
    const porP = new Map(); for (const p of l) { const k = `${Math.floor(p[0] / PEDP)},${Math.floor(p[1] / PEDP)}`; if (!porP.has(k)) porP.set(k, []); porP.get(k).push(p); }
    let n = 0; for (const [, lp] of porP) { this._lote(tipo, lp, (p) => (tipo === 'tronco' ? this._deita(p) : { x: p[0], y: this.assenta(tipo, p), z: p[1], ry: p[3], s: p[2] }), Math.max(...lp.map((p) => p[2]))); if ((n += lp.length) > 20) { n = 0; yield; } } yield;
  }
  /** anota um punhado de coisas iguais; quem desenha é a mata.js */
  _lote(tipo, l, f, esc, fora) { const m = new Float32Array(l.length * 16); l.forEach((p, k) => matriz(f(p), M4).toArray(m, k * 16)); this.lotes.push(lote(tipo, m, esc, fora)); }
  *_capim() {
    const r = this.r, [w, d] = this.tam, n = this.capim, porP = new Map(); for (let i = 0; i < n * 1.6; i++) { if (i % 500 === 499) yield; const x = r.entre(-w / 2, w / 2), z = r.entre(-d / 2, d / 2), q = this.leitura(x, z); if (q[0] > 70 || q[1] > 20 || q[2] > 40 || this.ocupado(x, z, .1)) continue; if (this.formas && this.sdf(x, z) > 3) continue; if (ruido(x * .13, z * .13) < .36) continue; if (this.fuligem && Math.hypot(x - this.fuligem.x, z - this.fuligem.z) < this.fuligem.r * .8) continue; const k = `${Math.floor(x / 30)},${Math.floor(z / 30)}`; if (!porP.has(k)) porP.set(k, []); porP.get(k).push([x, z]); }
    for (const [, l] of porP) { this._lote('capim', l, (p) => ({ x: p[0], y: this.alt(p[0], p[1]) - .02, z: p[1], ry: r() * 6.28, sx: r.entre(.8, 1.4), sy: r.entre(.6, 1.35), sz: r.entre(.8, 1.4) }), 1.4); yield; }
  }
  /** tronco caído acompanha a ladeira de ponta a ponta */
  _deita([x, z, s, ry]) { const c = Math.cos(ry) * .9 * s, d = -Math.sin(ry) * .9 * s, a = this.altx(x + c, z + d), b = this.altx(x - c, z - d); return { x, y: Math.min((a + b) / 2, this.altx(x, z) + .12) - .03, z, ry, rz: Math.atan2(a - b, 1.8 * s), s }; }
  /** altura onde a planta assenta: em ladeira, o pé vai até o ponto mais baixo para nada ficar no ar */
  assenta(tipo, p) { const b = BASE[tipo]; let y = this.altx(p[0], p[1]); if (b) { let m = y; for (let k = 0; k < 6; k++) m = Math.min(m, this.altx(p[0] + Math.sin(k * 1.047) * b * p[2], p[1] + Math.cos(k * 1.047) * b * p[2])); y = Math.max(m, y - b * p[2] * ({ pedra: .4, morta: .3 }[tipo] || .8)); } return y - .03; }
  /** altura do terreno mesmo fora do mapa */
  altx(x, z) { const [w, d] = this.tam; return this.terra || (Math.abs(x) <= w / 2 && Math.abs(z) <= d / 2) ? this.alt(x, z) : this.altFora(x, z); }
  altFora(x, z) { const [w, d] = this.tam, D = Math.hypot(Math.max(0, Math.abs(x) - w / 2), Math.max(0, Math.abs(z) - d / 2)); let k = clamp(D / 170, 0, 1); k = k * k * (3 - 2 * k); return this.altura(x, z) + k * (10 + 34 * fbm(x * .011 + 3, z * .011)); }
  /** o que há em volta. No mundo aberto é a casca (terra.js), que aqui só ganha bloqueio; numa expedição são morros e mata até o horizonte */
  *_arredores() {
    if (this.terra) { const C = yield* cascaDe(this.id); let n = 0; for (const p of C.solidas) { this._corpo(...p); if (++n % 40 === 0) yield; } return; }
    const { X, Z } = this.rel, [w, d] = this.tam, ps = [], ix = [], neg = FORA.slice().reverse(), eu = this, faixa = function* (A, B) { const o = ps.length / 3, n = A.length; let q = 0; for (const z of B) { for (const x of A) ps.push(x, eu.altx(x, z), z); if ((q += n) > 160) { q = 0; yield; } } for (let j = 0; j < B.length - 1; j++) { if (j % 24 === 23) yield; for (let i = 0; i < n - 1; i++) { const k = o + j * n + i; ix.push(k, k + n, k + 1, k + n, k + n + 1, k + 1); } } };
    const N = [...neg.map((v) => -d / 2 - v), -d / 2], S = [d / 2, ...FORA.map((v) => d / 2 + v)], O = [...neg.map((v) => -w / 2 - v), -w / 2], L = [w / 2, ...FORA.map((v) => w / 2 + v)], lx = [...O.slice(0, -1), ...X, ...L.slice(1)]; yield* faixa(lx, N); yield* faixa(lx, S); yield* faixa(O, Z); yield* faixa(L, Z);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); g.setIndex(ix); yield* normais(g); const m = new T.Mesh(g, this.matChao); m.receiveShadow = false; this.grupo.add(m); this.foraMalha = m; yield;
    const r = sorte(semente(this.id + 'fora')), l = { pinheiro: [], carvalho: [], bolota: [] }, n = Math.round((w + d) * (this.formas ? 1.6 : 1.15)); for (let i = 0; i < n * 3; i++) { if (i % 80 === 79) yield; const q = 3 + 150 * r() ** 1.7, x = r.entre(-w / 2 - q, w / 2 + q), z = r() < .5 || r() < w / (w + d) ? (r() < .5 ? -1 : 1) * (d / 2 + q) : r.entre(-d / 2, d / 2); let ax = x; if (Math.abs(z) < d / 2) ax = (r() < .5 ? -1 : 1) * (w / 2 + q); if ((this.rio && this.rio(ax, z) < 3) || (fbm(ax * .02, z * .02) < .4 && r() < .7)) continue; l[r() < .72 ? 'pinheiro' : r() < .6 ? 'carvalho' : 'bolota'].push([ax, z, r.entre(1.1, 2), r() * 6.28]); }
    for (const [tipo, a] of Object.entries(l)) { const porP = new Map(); for (const p of a) { const k = `${Math.floor(p[0] / 48)},${Math.floor(p[1] / 48)}`; if (!porP.has(k)) porP.set(k, []); porP.get(k).push(p); } for (const [, lp] of porP) { this._lote(tipo, lp, (p) => ({ x: p[0], y: this.altx(p[0], p[1]) - .25, z: p[1], ry: p[3], s: p[2] }), Math.max(...lp.map((p) => p[2])), true); yield; } }
  }
  /** sombra de contato: escurece o chão embaixo e em volta de tudo que encosta nele */
  *_contato() {
    const [w, d] = this.tam, e = Math.min(4, 2048 / Math.max(w, d)), W = Math.max(4, Math.round(w * e)), H = Math.max(4, Math.round(d * e)), F = 40, g = tela(W, H), f = tela(W, F); let nq = 0; g.setTransform(e, 0, 0, e, W / 2, H / 2); g.fillStyle = '#000'; g.strokeStyle = '#000'; g.lineJoin = 'round';
    for (const [tipo, l] of this.plantas) { const c = { gigante: [7, .3], prateada: [2.4, .32], carvalho: [2.1, .34], bolota: [1.35, .34], pinheiro: [1.6, .36], nevado: [1.6, .36], arbusto: [.85, .5], sebe: [.95, .5], pedra: [.75, .5], rocha: [2.1, .5], tronco: [.9, .4], estalagmite: [.8, .5], parede: [2.4, .6], morta: [.6, .35], trigo: [.45, .25] }[tipo]; if (!c) continue; for (const [x, z, s] of l) { const q = c[0] * s, k = g.createRadialGradient(x, z, 0, x, z, q); k.addColorStop(0, `rgba(0,0,0,${c[1]})`); k.addColorStop(.55, `rgba(0,0,0,${c[1] * .8})`); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(x - q, z - q, q * 2, q * 2); if (++nq % 60 === 0) { g.getImageData(0, 0, 1, 1); yield; } } }
    g.fillStyle = 'rgba(0,0,0,.62)'; g.strokeStyle = 'rgba(0,0,0,.62)'; for (const s of this.solidos) { if (s.parede || s.h < .3 || s.semContato) continue; if (++nq % 60 === 0) { g.getImageData(0, 0, 1, 1); yield; } g.beginPath(); if (s.cx) { g.save(); g.translate(s.x, s.z); g.rotate(-Math.atan2(s.s, s.c)); const m = s.h > 3 ? .55 : .18; g.fillRect(-s.hx - m, -s.hz - m, s.hx * 2 + m * 2, s.hz * 2 + m * 2); g.restore(); } else if (s.pol) { for (const p of s.pol) g.lineTo(s.x + p[0], s.z + p[1]); g.closePath(); g.lineWidth = s.h > 3 ? .7 : .36; g.stroke(); g.fill(); } else { g.arc(s.x, s.z, s.r + .2, 0, 7); g.fill(); } }
    g.getImageData(0, 0, 1, 1); yield; const o = new Uint8Array(W * H), b = Math.ceil(.96 * e) + 2; f.filter = `blur(${(.32 * e).toFixed(2)}px)`; for (let y = 0; y < H; y += F) { const y0 = Math.max(0, y - b), q = Math.min(H, y + F + b) - y0, h = Math.min(F, H - y); f.clearRect(0, 0, W, F); f.drawImage(g.canvas, 0, y0, W, q, 0, y0 - y, W, q); const px = f.getImageData(0, 0, W, h).data; for (let i = 0, k = y * W; i < W * h; i++) o[k + i] = px[i * 4 + 3]; yield; } g.canvas.width = f.canvas.width = 0; const t = new T.DataTexture(o, W, H, T.RedFormat); t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
  }
  _luzes() {
    const L = this.lampadas, p = new Float32Array(L.length * 3), c = new Float32Array(L.length * 3), s = new Float32Array(L.length); L.forEach((l, i) => { p.set([l.x, l.y, l.z], i * 3); c.set(corLin(l.cor), i * 3); s[i] = l.tam; });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('tam', new T.BufferAttribute(s, 1));
    const m = new T.PointsMaterial({ map: brilhoTex(), vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, size: 1, fog: false }); m.onBeforeCompile = (sh) => { sh.vertexShader = 'attribute float tam;\n' + sh.vertexShader.replace('gl_PointSize = size;', 'gl_PointSize = size * tam;'); };
    this.halos = new T.Points(g, m); this.halos.frustumCulled = false; this.grupo.add(this.halos);
    const cs = L.filter((l) => l.chao); if (!cs.length) return; const ps = [], uv = [], co = [], ix = []; cs.forEach((l, i) => { const R0 = l.chao, b = i * 9; for (let j = 0; j < 9; j++) { const x = l.x + (j % 3 - 1) * R0, z = l.z + (Math.floor(j / 3) - 1) * R0; ps.push(x, this.alt(x, z) + .05, z); uv.push(j % 3 / 2, Math.floor(j / 3) / 2); co.push(...corLin(l.cor)); } for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const o = b + v * 3 + u; ix.push(o, o + 3, o + 1, o + 1, o + 3, o + 4); } });
    const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); h.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); h.setAttribute('color', new T.Float32BufferAttribute(co, 3)); h.setIndex(ix);
    this.pocasLuz = new T.Mesh(h, new T.MeshBasicMaterial({ map: brilhoTex(), vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2 })); this.pocasLuz.frustumCulled = false; this.grupo.add(this.pocasLuz);
  }
  /** mapinha: visto de cima, com caminhos e casas */
  *_mapa() {
    const e = Math.min(5, (economia.ligada ? 1000 : 1400) / Math.max(...this.tam)); this.mapaE = e; this.mapa = document.createElement('canvas'); yield* pintarMapa(this, this.mapa, e, false, 12000);
  }
  soltar() { const feitos = new Set(); for (const p of modelos.values()) for (const q of p) { feitos.add(q.corpo); feitos.add(q.linha); } feitos.add(gCapim); this.grupo.traverse((o) => { if (o.geometry && !feitos.has(o.geometry) && !o.geometry.userData.eterna) o.geometry.dispose(); if (o.material?.name === 'letreiro') { o.material.map.dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); if (o.isSkinnedMesh) o.skeleton.dispose(); }); this.matChao?.userData.u.uCtl.value.dispose(); this.matChao?.userData.u.uSo.value.dispose(); this.matChao?.dispose(); this.relva?.soltar(); this.grupo.removeFromParent(); }
}

/* ---------- plantas e pedras (repetidas por instância) ---------- */
/** paredão de gruta: segue a borda da área onde se anda, sem buraco, em fileiras cada vez mais altas, e o terreno sobe atrás delas.
 *  Chamar com R.formas prontas e antes de qualquer coisa perguntar a altura do chão */
export function paredao(R, r, tipo = 'parede') {
  const [w, d] = R.tam, passo = .7, nx = Math.floor((w - 5) / passo), nz = Math.floor((d - 5) / passo), pedra = tipo === 'parede', D = new Float32Array(nx * nz), X = (i) => -w / 2 + 2.5 + i * passo, Z = (j) => -d / 2 + 2.5 + j * passo; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) D[j * nx + i] = R.sdf(X(i), Z(j));
  if (pedra) { const f = R.altura; R.altura = (x, z) => f(x, z) + suave(2.1, 6.5, R.sdf(x, z)) * 7; R.rel = null; }
  const feitos = [], CL = 4, G = new Map(), perto = (x, z, m) => { for (let i = Math.floor((x - m) / CL); i <= Math.floor((x + m) / CL); i++) for (let j = Math.floor((z - m) / CL); j <= Math.floor((z + m) / CL); j++) for (const q of G.get(i * 4096 + j) || []) if (Math.hypot(q[0] - x, q[1] - z) < m) return true; return false; };
  const poe = (x, z, e, ry) => { const k = Math.floor(x / CL) * 4096 + Math.floor(z / CL); if (!G.has(k)) G.set(k, []); G.get(k).push([x, z]); feitos.push(1); R.planta(tipo, x, z, e, ry); };
  // [de, até, distância entre pedras, tamanho]: a primeira encosta em quem anda, a segunda tapa os vãos estreitos entre dois túneis, as outras fecham a vista
  for (const [a, b, m, e0, e1] of pedra ? [[1.65, 2.2, 1.75, .85, 1.1], [1.0, 1.65, 1.75, .6, .75], [3.5, 4.6, 2.5, 1.25, 1.6], [6.2, 7.6, 4, 1.9, 2.4]] : [[1.0, 1.7, 1.15, 1.25, 1.8]]) { const l = []; for (let k = 0; k < D.length; k++) if (D[k] >= a && D[k] < b) l.push(k); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } for (const k of l) { const x = X(k % nx), z = Z(Math.floor(k / nx)); if (!perto(x, z, m)) poe(x, z, r.entre(e0, e1)); } }
  // ponta fina entre dois caminhos: a borda barra o corpo mas não chega à faixa de cima; sem isto era parede invisível
  { const [a, m, e] = pedra ? [.84, 1.7, .5] : [.3, 1.5, .95], l = []; for (let k = 0; k < D.length; k++) if (D[k] >= a && D[k] < 1) l.push(k); l.sort((p, q) => D[q] - D[p]); for (const k of l) { const x = X(k % nx), z = Z(Math.floor(k / nx)); if (!perto(x, z, m)) poe(x, z, e, k); } }
}
const SOLIDAS = { palmeira: .26, acacia: .26, cacto: .3, bordo: .3, cerejeira: .3, tropical: .5, dragoeiro: .4, mangue: .5, rochal: true, pedral: true,  carvalho: .4, pinheiro: .3, nevado: .3, morta: .3, bolota: .27, pedra: true, rocha: true, estalagmite: true, tronco: true, parede: true, gigante: 2.35, prateada: .34 }; // número: raio do tronco; true: o contorno da própria pedra
const MATO = new Set(['palha', 'junco', 'samambaia', 'agave']);
const COPA = { palmeira: [2.4, 4], acacia: [3.4, 4], cacto: [.8, 9], bordo: [2.4, 3], cerejeira: [2.4, 3], tropical: [3.2, 7], dragoeiro: [2.6, 3.6], mangue: [2.6, 3.8],  gigante: [8, 13], prateada: [2.6, 4.2], carvalho: [1.9, 2.3], pinheiro: [1.5, 2.2], nevado: [1.5, 2.2], bolota: [1, 2.1] }; // largura e altura livre embaixo das folhas
/** contornos de cada pedaço de pedra, na faixa que encosta no corpo */
const cascos = new Map();
function cascosDe(tipo, e) { const k = `${tipo}${Math.round(e * 5)}`; let c = cascos.get(k); if (!c) { modelo(tipo); const a = brutos.get(tipo), n = Math.round(e * 5) / 5; let i = 0; c = []; for (const b of a.marca) { const q = fatia(a.pos, a.idx, i, b, 0, n); i = b; if (q.length > 2) c.push(casco(q, 12)); } cascos.set(k, c); } return c; }
const brutos = new Map();
const modelos = new Map(); let gCapim = null;
export function geoCapim() { if (gCapim) return gCapim; const p = [], n = [], c = [], b = corLin('#8f9c86'), t = corLin('#e9f0cf'); for (let i = 0; i < 6; i++) { const a = i * 1.05, r = .05 + (i % 3) * .05, x = Math.sin(a) * r, z = Math.cos(a) * r, w = .035, h = .3 + (i % 3) * .09, dx = Math.cos(a) * w, dz = -Math.sin(a) * w; p.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + Math.sin(a) * .11, h, z + Math.cos(a) * .11); for (let k = 0; k < 3; k++) n.push(0, 1, 0); c.push(...b, ...b, ...t); } gCapim = new T.BufferGeometry(); gCapim.setAttribute('position', new T.Float32BufferAttribute(p, 3)); gCapim.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); gCapim.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return gCapim; }
/** quem tem versão leve para ver de longe */
export const LONGE = new Set(['palmeira', 'acacia', 'cacto', 'bordo', 'cerejeira', 'tropical', 'dragoeiro', 'mangue', 'rochal', 'gigante', 'prateada', 'carvalho', 'pinheiro', 'nevado', 'bolota', 'arbusto', 'sebe', 'rocha', 'parede', 'morta']);
/** raio da base que precisa encostar no chão */
const BASE = { rochal: 1.2, pedral: .4, palmeira: .2, acacia: .2, cacto: .2, bordo: .2, cerejeira: .2, tropical: .5, dragoeiro: .3, mangue: .8, palha: .2, agave: .3,  arbusto: .5, sebe: .5, pedra: .4, rocha: 1.2, parede: 1.4, tronco: .7, estalagmite: .45, gigante: 3.4, prateada: .3, carvalho: .25, pinheiro: .2, nevado: .2, bolota: .17, morta: .2, flor: .2, cogumelos: .15, trigo: .2 };
export function modelo(tipo, longe = false) {
  const ch = longe ? tipo + '~' : tipo; if (modelos.has(ch)) return modelos.get(ch); if (longe) { const p = comMenos(.4, () => _modelo(tipo, true)).map((q) => ({ ...q, linha: null, semSombra: true })); modelos.set(ch, p); return p; } const p = _modelo(tipo); modelos.set(ch, p); return p;
}
function _modelo(tipo, longe) {
  const a = new Montador(), b = new Montador(), r = sorte(semente(tipo)); let sc = false; a.marca = [];
  const copa = (x, y, z, s, k = .8) => { const c1 = corLin('#c9cfc0'), c2 = corLin('#ffffff'), c3 = corLin('#98a49a'); b.add(ico(2), (X, Y) => (Y > .45 ? c2 : Y > -.3 ? c1 : c3), { x, y, z, sx: s, sy: s * k, sz: s, ry: r() * 6 }); };
  if (NOVAS.has(tipo)) plantaNova(tipo, a, b, longe, r, { ico, cil, mecha, pedraG, esf }); else if (tipo === 'carvalho') { a.add(mecha([[0, -.1, 0], [.06, 1.1, .04], [-.05, 2.6, 0]], .34, .34, { ponta: .6, barriga: -.2, lados: 8 }), '#6b4a36'); for (const [x, y, z] of [[.9, 2.9, .2], [-.8, 2.8, -.4]]) a.add(mecha([[0, 1.6, 0], [x * .5, 2.2, z * .5], [x, y, z]], .13, .13), '#6b4a36'); for (const [x, y, z, s] of [[0, 3.9, 0, 1.45], [1.05, 3.2, .3, 1.05], [-1.0, 3.1, -.35, 1.1], [.1, 3.05, 1.0, 1.0], [-.2, 3.2, -1.05, 1.0]]) copa(x, y, z, s); }
  else if (tipo === 'gigante') { // árvore do reino élfico: raiz aberta, casca com sulcos, copa em nuvens e cipós
    const S = Math.sin, C = Math.cos, h = 25, R0 = 2.3, k1 = corLin('#94714c'), k2 = corLin('#7b5b3d'), T0 = [[0, -1.2, 0], [.3, h * .3, .1], [-.2, h * .65, .3], [.4, h * .95, 0]]; a.add(mecha(T0, R0, R0, { ponta: .42, barriga: -.35, lados: longe ? 8 : 14, seg: longe ? 6 : 12 }), (X, Y, Z) => (S(Math.atan2(X, Z) * 9 + Y * .35) > .35 ? k2 : k1));
    for (let i = 0; i < 7; i++) { const q = i * .9, l = R0 * r.entre(1.7, 2.3); a.add(mecha([[S(q) * .1, R0 * 2, C(q) * .1], [S(q) * R0 * .95, R0 * .62, C(q) * R0 * .95], [S(q) * l, -1.1, C(q) * l]], R0 * .36, R0 * .36, { ponta: .3, barriga: .35, lados: longe ? 5 : 8, seg: longe ? 4 : 8 }), i % 2 ? '#94714c' : '#7b5b3d'); }
    if (!longe) for (let i = 0; i < 9; i++) { const q0 = i * .698; a.add(mecha([0, .3, .62, .9].map((t) => { const k = R0 * (1 - t) * (1 - .35 * S(t * Math.PI)) + R0 * .42 * t, q = q0 + t * .7; return [S(q) * k * .96, 1 + h * .85 * t, C(q) * k * .96]; }), R0 * .13, R0 * .13, { ponta: .5, barriga: 0, lados: 5, seg: 8 }), '#7b5b3d', {}, 0, false); }
    const c1 = corLin('#c6cda9'), c2 = corLin('#fbffe2'), c3 = corLin('#8f9f86'), G0 = ico(longe ? 1 : 2), nuvem = (x, y, z, s) => b.add(G0, (X, Y) => (Y > .42 ? c2 : Y > -.28 ? c1 : c3), { x, y, z, sx: s, sy: s * .72, sz: s, ry: r() * 6 });
    for (let i = 0; i < 6; i++) { const q = i * 1.047 + r.entre(-.2, .2), l = r.entre(5.6, 8), Y = h * r.entre(.58, .78), f = [S(q) * l, Y + h * r.entre(.1, .2), C(q) * l]; a.add(mecha([[0, Y, 0], [f[0] / 2, (Y + f[1]) / 2 - .6, f[2] / 2], f], .78, .78, { ponta: .2, barriga: 0, lados: longe ? 5 : 8, seg: longe ? 4 : 8 }), '#94714c'); for (let k = 0; k < 2; k++) nuvem(f[0] + r.entre(-1.4, 1.4), f[1] + r.entre(0, 1.5), f[2] + r.entre(-1.4, 1.4), r.entre(2.2, 3)); }
    for (let i = 0; i < 17; i++) { const q = i * 2.4, k = Math.sqrt((i + .5) / 17), y = h * (1 + .26 * (1 - k * k)) + r.entre(-.8, .8); nuvem(.4 + S(q) * k * 8, y, C(q) * k * 8, r.entre(2.6, 3.8)); }
    if (!longe) for (let i = 0; i < 9; i++) { const q = i * .72, k = r.entre(5, 8.4), x = S(q) * k, z = C(q) * k, y = h * .97, l = r.entre(3, 7); for (let j = 1; j <= 14; j++) { const t = j / 14, w = .42 - .24 * t; b.add(ico(0), j % 3 ? c1 : c2, { x: x + S(j * 2.4) * .12, y: y - l * t, z: z + C(j * 2.4) * .12, sx: w, sy: w * .8, sz: w, ry: j }, 0, false); } }
  }
  else if (tipo === 'prateada') { // árvore clara e fina que enche as matas do sul
    const k1 = corLin('#d8cdb4'), k2 = corLin('#a89a80'); a.add(mecha([[0, -.3, 0], [.18, 2.6, .1], [-.1, 5.2, 0], [.1, 7, .1]], .32, .32, { ponta: .35, barriga: -.15, lados: longe ? 6 : 9, seg: longe ? 5 : 9 }), (X, Y) => (Math.sin(Y * 5.2 + X * 9) > .72 ? k2 : k1)); for (const [x, y, z] of [[1.3, 5.6, .4], [-1.2, 5.9, -.6], [.2, 6.2, -1.3]]) a.add(mecha([[0, 4, 0], [x * .5, 4.8, z * .5], [x, y, z]], .12, .12, { ponta: .4 }), k1);
    const c1 = corLin('#c9d6a8'), c2 = corLin('#f8ffd8'), c3 = corLin('#92a688'); for (const [x, y, z, s] of [[0, 7.6, 0, 1.9], [1.5, 6.3, .5, 1.35], [-1.4, 6.6, -.6, 1.45], [.2, 6.5, -1.5, 1.3], [-.3, 6.2, 1.5, 1.3], [.4, 8.9, .1, 1.2]]) b.add(ico(longe ? 1 : 2), (X, Y) => (Y > .42 ? c2 : Y > -.28 ? c1 : c3), { x, y, z, sx: s, sy: s * .82, sz: s, ry: r() * 6 });
  }
  else if (tipo === 'bolota') { a.add(cil(.7, 1.1, 8), '#7a5a42', { sx: .17, sz: .17, sy: 2.6 }); copa(0, 3.15, 0, 1.05, 1.0); copa(.42, 2.75, .3, .6); copa(-.4, 2.8, -.25, .55); }
  else if (tipo === 'pinheiro' || tipo === 'nevado') { const nv = tipo === 'nevado', n1 = corLin('#c9d8ec'), n2 = corLin('#f3f8ff'), v1 = corLin('#7d8f86'), v2 = corLin('#93a89a');
    if (nv) for (let i = 0; i < 4; i++) a.add(guardada(longe ? 'neve5' : 'neve8', () => { const g = new T.ConeGeometry(1, 1, longe ? 5 : 9, 1).translate(0, .5, 0), p = g.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) < .01) { const q = 1 + (k % 2 ? .2 : -.16); p.setX(k, p.getX(k) * q); p.setZ(k, p.getZ(k) * q); p.setY(k, k % 2 ? -.12 : .1); } g.computeVertexNormals(); return g; }), (X, Y) => (Y > .3 ? n2 : n1), { y: 2.4 + i * .93 + (1.75 - i * .1) * .3, sx: (1.45 - i * .3) * .8, sz: (1.45 - i * .3) * .8, sy: (1.75 - i * .1) * .76, ry: i + .2 }, 0, false);
    a.add(cil(.7, 1.1, 8), '#5f4334', { sx: .2, sz: .2, sy: 2.8, y: -.1 }); const c1 = nv ? v1 : corLin('#b8c2b4'), c2 = nv ? v2 : corLin('#e6ecdc'); for (let i = 0; i < 4; i++) b.add(guardada(longe ? 'cone5' : 'cone8', () => { const g = new T.ConeGeometry(1, 1, longe ? 5 : 9, longe ? 1 : 2).translate(0, .5, 0), p = g.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) < .01) { const q = 1 + (k % 2 ? .12 : -.08); p.setX(k, p.getX(k) * q); p.setZ(k, p.getZ(k) * q); } g.computeVertexNormals(); return g; }), (X, Y) => (Y > .4 ? c2 : c1), { y: 2.4 + i * .93, sx: 1.45 - i * .3, sz: 1.45 - i * .3, sy: 1.75 - i * .1, ry: i }); }
  else if (tipo === 'morta') { a.add(mecha([[0, -.1, 0], [.12, 1.2, 0], [-.1, 2.5, .1], [.1, 3.6, .1]], .24, .24, { ponta: .15, lados: 7, seg: 8 }), '#6f5c58'); for (const [y, x, z] of [[1.5, 1.0, .3], [2.0, -.9, .5], [2.5, .7, -.7], [1.65, -.6, -.6]]) a.add(mecha([[0, y, 0], [x * .6, y + .4, z * .6], [x, y + 1.0, z]], .1, .1, { ponta: .1 }), '#6f5c58'); }
  else if (tipo === 'arbusto') { copa(0, .42, 0, .62, .8); copa(.45, .32, .1, .44, .8); copa(-.38, .3, .18, .46, .8); }
  else if (tipo === 'sebe') { for (const [x, y, z, q] of [[.22, .5, 0, .74], [-.5, .4, .06, .58]]) b.add(ico(1), (X, Y) => corLin(Y > .4 ? '#ffffff' : Y > -.3 ? '#c9cfc0' : '#98a49a'), { x, y, z, sx: q, sy: q * .95, sz: q, ry: r() * 6 }); }
  else if (tipo === 'pedra') { a.add(pedraG(1), '#a39da2', { y: .28, sx: .85, sy: .6, sz: .72 }); a.add(pedraG(2), '#928b94', { x: .65, y: .12, z: .3, s: .34 }); }
  else if (tipo === 'rocha') { a.add(pedraG(3), '#8f8791', { y: .8, sx: 1.9, sy: 1.7, sz: 1.7 }); a.add(pedraG(4), '#a29aa2', { x: 1.1, y: .4, z: .7, s: .95 }); a.add(pedraG(5), '#7f7784', { x: -1.2, y: .4, z: .4, s: .9 }); if (!longe) for (let i = 0; i < 9; i++) { const t = i * .7 + (i % 3) * .13, q = 1.75 + (i % 4) * .16; a.add(pedraG(1 + i % 5), ['#8a8288', '#9c949a', '#7a727c'][i % 3], { x: Math.sin(t) * q, y: .02, z: Math.cos(t) * q * .9, ry: i, sx: .3 - (i % 3) * .06, sy: .2 - (i % 3) * .04, sz: .26 - (i % 3) * .05 }, 0, false); } } // lascas ao pé, para a pedra nascer do chão
  else if (tipo === 'parede') { a.add(pedraG(3), '#6f6677', { y: 1.5, sx: 2.3, sy: 3.3, sz: 2.0 }); a.add(pedraG(6), '#83798a', { x: .9, y: .9, z: 1.0, sx: 1.3, sy: 1.8, sz: 1.1 }); a.add(pedraG(5), '#5f5768', { x: -1.1, y: 2.6, z: .3, sx: 1.4, sy: 2.4, sz: 1.3 }); }
  else if (tipo === 'estalagmite') { for (const [x, z, h, s] of [[0, 0, 2.1, .42], [.5, .2, 1.2, .3], [-.35, .35, .85, .24]]) a.add(mecha([[x, -.1, z], [x + .03, h * .5, z], [x, h, z]], s, s, { barriga: -.25, lados: 7 }), '#8d8292'); }
  else if (tipo === 'flor') { sc = true; for (let i = 0; i < 5; i++) { const x = Math.sin(i * 2.4) * .28, z = Math.cos(i * 2.4) * .28, h = .26 + (i % 3) * .07; a.add(cil(.6, 1, 4), '#6f8a4c', { x, z, sx: .012, sz: .012, sy: h }, 0, false); a.add(ico(0), ['#f4d35e', '#f7f1e3', '#d98aa8'][i % 3], { x, z, y: h, sx: .06, sy: .04, sz: .06 }); } }
  else if (tipo === 'trigo') { sc = true; for (let i = 0; i < 7; i++) { const x = Math.sin(i * 2.4) * .25, z = Math.cos(i * 2.4) * .25; b.add(trap(.3, .3), '#fff2c0', { x, z, sx: .03, sz: .03, sy: .62, rz: Math.sin(i) * .15 }, 0, false); b.add(ico(0), '#ffffff', { x: x - Math.sin(i) * .1, z, y: .68, sx: .045, sy: .12, sz: .045 }, 0, i % 2 === 0); } }
  else if (tipo === 'tronco') { a.add(cil(1, 1, 10), '#6f4e39', { x: -.9, y: .3, rz: -Math.PI / 2, sx: .32, sz: .32, sy: 1.8 }); a.add(cil(1, 1, 10), '#c9a57a', { x: .895, y: .3, rz: -Math.PI / 2, sx: .27, sz: .27, sy: .02 }, 0, false); a.add(mecha([[-.2, .5, 0], [-.1, .8, .1], [.1, 1.05, .15]], .08, .08), '#6f4e39'); }
  else if (tipo === 'cogumelos') { sc = true; for (const [x, z, h] of [[0, 0, .3], [.2, .12, .2], [-.15, .16, .16]]) { a.add(cil(.8, 1, 7), '#e8dcc6', { x, z, sx: .045, sz: .045, sy: h }); a.add(esf(10, 6), '#b8523c', { x, z, y: h, sx: .13, sy: .08, sz: .13 }); } }
  const s = []; if (SOLIDAS[tipo] === true && !longe) brutos.set(tipo, { pos: a.pos, idx: a.idx, marca: a.marca }); if (!a.vazio) { const g = a.geometrias(); s.push({ corpo: g.corpo, linha: a.idxC.length ? g.linha : null, mat: sc ? matMiudo : matCena, semSombra: sc }); } if (!b.vazio) { const g = b.geometrias(); s.push({ corpo: g.corpo, linha: b.idxC.length ? g.linha : null, mat: tipo === 'trigo' ? matTrigo : NOVAS.has(tipo) ? matFolha : matCopa, semSombra: sc || MATO.has(tipo) }); } return s;
}
export const matTrigo = new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3, color: '#d9b45c' }); matTrigo.onBeforeCompile = encolheMiudo; matTrigo.customProgramCacheKey = () => 'miudo';

/* ---------- casas ---------- */
export const ESTILOS = {
  taipa: { parede: ['#d9c7a2', '#cdb78f', '#dccfb4', '#c9ad86'], detalhe: '#5a3d2c', telha: ['#7b4a3a', '#6d5a4a', '#8a5a40', '#5f5560'] },
  tabua: { parede: ['#8f7258', '#7f6850', '#97795a'], detalhe: '#4f3a2c', telha: ['#6b5a4c', '#7a5a44', '#5a5058'] },
  tijolo: { parede: ['#a85a44', '#9a4f40', '#b0674c', '#8e4a42'], detalhe: '#d8c8a8', telha: ['#4f4a5a', '#5a4a4c', '#463f50'] },
  pedra: { parede: ['#d8cdb8', '#c9c2b8', '#dfd3bd', '#cfc0b0'], detalhe: '#f2e9d6', telha: ['#4a5a66', '#3f5a5c', '#5a4a5c'] },
};
function janela(m, jan, M, x, y, z, w, h, cor, fr = .1) {
  const D = (g, c, o, l) => m.add(g, c, o, 0, l);
  D(cx(), cor, { x, y, z, sx: w + fr * 2, sy: h + fr * 2, sz: .12 }); jan.pilha.push(M); jan.add(cx(), '#ffffff', { x, y, z: z + .035, sx: w, sy: h, sz: .1 }, 0, false); jan.pilha.pop();
  D(cx(), cor, { x, y, z: z + .06, sx: .05, sy: h, sz: .1 }, false); D(cx(), cor, { x, y: y + h * .12, z: z + .06, sx: w, sy: .05, sz: .1 }, false); D(cx(), cor, { x, y: y - h / 2 - fr, z: z + .1, sx: w + .34, sy: .09, sz: .26 });
}
/**
 * casa: frente para +z (girada por ry). l = largura, p = profundidade.
 * loja: cor do toldo; placa: cor da placa pendurada; torta: quanto a casa é entortada
 */
export const casa = (R, o) => deUmaVez(casando(R, o));
/** a mesma casa, um andar por vez */
export function* casando(R, o) {
  const r = R.r, e = ESTILOS[o.estilo || 'taipa'], { x, z, ry = 0, l = 7, p = 6, andares = 2 } = o, H = o.h || 2.9, par = o.parede || r.de(e.parede), tel = o.telha || r.de(e.telha), det = o.detalhe || e.detalhe, est = o.estilo || 'taipa', por = o.porta || r.de(['#5b3a2c', '#3f5a5c', '#6a2f2c', '#45503a']);
  const tor2 = (o.torta ?? 0) * (r() - .5) * .09, alt = Math.min(R.alt(x, z), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => R.alt(x + a * l * .4, z + b * p * .4))), y0 = alt - .15; let topo = 0;
  const base = matriz({ x, y: y0, z, ry, rz: tor2, rx: (o.torta ?? 0) * (r() - .5) * .05 }), m = R.m(x, z), jan = R.janelas; Object.assign(R.caixa(x, z, l + .3, p + .4, ry, andares * H + 1.5), { cor: tel, topo: andares * H + 1 + Math.min(l, p) * .5 });
  m.pilha.push(base); const A = (g, c, q, k) => m.add(g, c, q, 0, k);
  A(cxb(), '#7f7780', { sx: l + .25, sz: p + .25, sy: .5 });
  let L = l, P = p; const y1 = .3;
  for (let a = 0; a < andares; a++) {
    const yb = y1 + a * H; if (est === 'taipa' && a) { L = l + .5 * a; P = p + .5 * a; A(cx(), det, { y: yb + .05, sx: L + .1, sz: P + .1, sy: .24 }); }
    A(cxb(), par, { y: yb, sx: L, sz: P, sy: H });
    const zf = P / 2, xf = L / 2, nj = Math.max(1, Math.floor(L / 2.1));
    if (est === 'taipa') { for (const s of [-1, 1]) for (const q of [-1, 1]) A(cxb(), det, { x: s * xf, z: q * zf, y: yb, sx: .24, sz: .24, sy: H }); for (const q of [-1, 1]) { A(cx(), det, { z: q * zf, y: yb + H - .12, sx: L, sy: .2, sz: .12 }); if (a) for (const s of [-1, 1]) A(cx(), det, { x: s * (xf - .62), z: q * (zf + .01), y: yb + H * .42, sx: .15, sy: H * .8, sz: .07, rz: s * .52 }); } for (const s of [-1, 1]) { A(cx(), det, { x: s * xf, y: yb + H - .12, sz: P, sy: .2, sx: .12 }); A(cxb(), det, { x: s * xf, y: yb, sx: .1, sz: .18, sy: H }); } }
    if (est === 'tabua') for (let i = 0; i < 4; i++) { const y = yb + .5 + i * H / 4; A(cx(), tom(par, .8), { y, sx: L + .05, sz: P + .05, sy: .05 }, false); }
    if (est === 'tijolo') { for (let i = 0; i < L * H * 1.1; i++) { const lado = r() < .62, q = r() < .7 ? 1 : -1, c = tom(par, r.entre(.82, 1.2)), yy = yb + .12 + Math.floor(r() * (H / .19 - 1)) * .19; if (lado) A(plano(), c, { x: r.entre(-xf + .3, xf - .3), y: yy, z: q * (zf + .018), ry: q > 0 ? 0 : Math.PI, sx: .36, sy: .14 }, false); else A(plano(), c, { x: q * (xf + .018), y: yy, z: r.entre(-zf + .3, zf - .3), ry: q * Math.PI / 2, sx: .36, sy: .14 }, false); } for (const s of [-1, 1]) for (const q of [-1, 1]) A(cxb(), det, { x: s * xf, z: q * zf, y: yb, sx: .3, sz: .3, sy: H }); A(cx(), det, { y: yb + H, sx: L + .2, sz: P + .2, sy: .16 }); }
    if (est === 'pedra') { A(cx(), det, { y: yb + H, sx: L + .36, sz: P + .36, sy: .2 }); for (const s of [-1, 1]) A(cxb(), det, { x: s * (xf - .16), z: zf, y: yb, sx: .36, sz: .16, sy: H }); if (!a) for (let i = 1; i < 5; i++) A(cx(), tom(par, .88), { y: yb + i * .55, sx: L + .03, sz: P + .03, sy: .05 }, false); }
    yield; // frente
    const wj = est === 'pedra' ? .85 : .8, hj = est === 'pedra' ? 1.55 : 1.15, yj = yb + (est === 'pedra' ? 1.55 : 1.6), corJ = est === 'taipa' || est === 'tabua' ? det : '#efe4cc';
    for (let i = 0; i < nj; i++) { if (i && i % 2 === 0) yield; const xj = (i - (nj - 1) / 2) * (L / nj); if (!a && Math.abs(xj - (o.xPorta || 0)) < 1.15) continue; if (!a && o.loja) continue; janela(m, jan, base, xj, yj, zf, wj, hj, corJ); if (a && r() < .3) { A(cx(), '#6d4a36', { x: xj, y: yj - hj / 2 - .22, z: zf + .22, sx: wj + .2, sy: .2, sz: .26 }); for (const k of [-.3, 0, .3]) A(ico(1), r.de(['#c65a4e', '#e0b04e', '#7f9a55']), { x: xj + k, y: yj - hj / 2 - .06, z: zf + .24, s: .14 }); } }
    yield; for (const s of [-1, 1]) if (r() < .7 && P > 4.5) { const M = base.clone().multiply(matriz({ ry: s * Math.PI / 2 })); m.pilha.push(M); janela(m, jan, M, r.entre(-.8, .8), yj, xf, wj * .9, hj, corJ); m.pilha.pop(); }
    if (o.tras) { yield; const M = base.clone().multiply(matriz({ ry: Math.PI })); m.pilha.push(M); for (let i = 0; i < nj; i++) janela(m, jan, M, (i - (nj - 1) / 2) * (L / nj), yj, zf, wj, hj, corJ); m.pilha.pop(); }
    topo = yb + H; yield;
  }
  // porta
  const zp = p / 2, xp = o.xPorta || 0; A(cxb(), est === 'taipa' || est === 'tabua' ? det : '#efe4cc', { x: xp, y: y1 - .1, z: zp, sx: 1.42, sy: 2.42, sz: .16 }); A(cxb(), por, { x: xp, y: y1 - .1, z: zp + .05, sx: 1.08, sy: 2.2, sz: .16 }); for (const q of [.55, 1.45]) A(cx(), tom(por, .8), { x: xp, y: y1 - .1 + q, z: zp + .13, sx: .74, sy: .62, sz: .03 }, false); A(esf(8, 6), '#d9b25a', { x: xp + .38, y: y1 + .95, z: zp + .17, s: .055 }); A(cxb(), '#8d8590', { x: xp, z: zp + .42, sx: 1.7, sy: .28, sz: .75 }); { const c = Math.cos(ry), q = Math.sin(ry), b = zp + .42; R.degrau(x + xp * c + b * q, z - xp * q + b * c, 1.7, .75, ry, y0 + .28); }
  // vitrine com toldo listrado
  if (o.loja) {
    yield; for (const s of [-1, 1]) { const w = l / 2 - 1.15; if (w > .9) janela(m, jan, base, s * (l / 2 - w / 2 - .18), 1.65, zp, w - .35, 1.5, tom(o.loja, .7), .12); }
    const n = Math.round(l / .55); for (let i = 0; i < n; i++) A(cx(), i % 2 ? '#f1e6cc' : o.loja, { x: (i - (n - 1) / 2) * (l / n), y: 3.05, z: zp + .62, rx: .5, sx: l / n + .01, sy: .06, sz: 1.35 }, i === 0 || i === n - 1);
    A(cx(), tom(o.loja, .6), { y: 3.5, z: zp + .1, sx: l + .1, sy: .5, sz: .16 }); R.teto(o.x + Math.sin(o.ry || 0) * (zp + .62), o.z + Math.cos(o.ry || 0) * (zp + .62), o.ry || 0, 3.05, l / 2, .68);
  }
  if (o.placa) { const xs = l / 2 - .3; A(cx(), '#2f2a35', { x: xs, y: 3.4, z: zp + .5, sx: .06, sy: .06, sz: 1.14 }); for (const q of [.44, 1]) A(cxb(), '#2f2a35', { x: xs, y: 3.2, z: zp + q, sx: .035, sz: .035, sy: .2 }, false); A(cx(), o.placa, { x: xs, y: 2.85, z: zp + .72, sx: .1, sy: .78, sz: .78 }); A(cx(), '#f1e6cc', { x: xs, y: 2.85, z: zp + .72, sx: .13, sy: .5, sz: .5, rx: Math.PI / 4 }, false); }
  yield; // telhado
  const tf = o.telhado || (est === 'pedra' ? 'mansarda' : 'duas'), hT = o.hTelhado || (est === 'taipa' ? L * .52 : L * .4);
  if (tf === 'duas' || tf === 'lado') {
    const gi = tf === 'lado' ? Math.PI / 2 : 0, a = gi ? L : P, b = gi ? P : L; // cumeeira ao longo de b
    const q = { y: topo, ry: gi }; m.dentro(q, () => { A(prisma(), par, { sx: b, sz: a, sy: hT - .1 }); const inc = Math.atan2(hT, a / 2), c = Math.hypot(hT, a / 2) + .5; for (const s of [-1, 1]) { A(cx(), tel, { y: hT / 2 - .12, z: s * (a / 4 + .12), rx: s * inc, sx: b + .8, sy: .2, sz: c }); for (let i = 0; i < 5; i++) { const t = (i + .5) / 5; A(cx(), tom(tel, i % 2 ? .86 : 1.12), { y: hT * (1 - t) + .08, z: s * (a / 2 * t + .06), rx: s * inc, sx: b + .82, sy: .05, sz: .09 }, false); } } A(cx(), tom(tel, .8), { y: hT + .02, sx: b + .9, sy: .2, sz: .3 }); if (est === 'taipa' && !gi) for (const s of [-1, 1]) A(cx(), det, { x: s * (b / 2 + .02), y: hT * .4, sy: hT * .8, sx: .07, sz: .16 }); });
    topo += hT;
  } else if (tf === 'mansarda') {
    A(trap(.8, .74), tel, { y: topo + .1, sx: L + .1, sz: P + .1, sy: 2.1 }); A(cx(), det, { y: topo + 2.25, sx: L * .82, sz: P * .77, sy: .16 }); A(cx(), tom(tel, .92), { y: topo + 2.36, sx: L * .82 - .5, sz: P * .77 - .5, sy: .09 }, false); for (let i = 1; i < 4; i++) { const k = 1 - i * .05; A(cx(), tom(tel, .86), { y: topo + i * .52, sx: L * k + .07, sz: P * (1 - i * .065) + .07, sy: .05 }, false); }
    const nd = Math.max(1, Math.floor(L / 3)); for (let i = 0; i < nd; i++) { const xd = (i - (nd - 1) / 2) * 2.7; A(cxb(), '#efe4cc', { x: xd, y: topo + .35, z: P / 2 - .3, sx: 1.1, sy: 1.2, sz: .8 }); m.dentro({ x: xd, y: topo + 1.55, z: P / 2 - .28, ry: Math.PI / 2 }, () => A(prisma(), tel, { sx: 1.0, sz: 1.4, sy: .5 })); janela(m, jan, base, xd, topo + .95, P / 2 + .1, .6, .75, '#efe4cc', .06); } topo += 2.3;
  } else { A(cxb(), tom(par, .85), { y: topo, sx: L + .3, sz: P + .3, sy: .55 }); topo += .5; }
  yield; const nc = o.chamines ?? (r() < .75 ? 1 : 2); for (let i = 0; i < nc; i++) { const xc = (i ? -1 : 1) * L * r.entre(.18, .34), zc = -P * .16, hc = o.hChamine || r.entre(1.1, 1.9), yc = topo - (tf === 'duas' ? hT * .55 : .4); A(cxb(), tom('#8a5244', r.entre(.85, 1.1)), { x: xc, y: yc, z: zc, sx: .62, sz: .62, sy: hc + (tf === 'duas' ? hT * .5 : 0) }); const yt = yc + hc + (tf === 'duas' ? hT * .5 : 0); A(cx(), '#6d5a5a', { x: xc, y: yt, z: zc, sx: .8, sz: .8, sy: .18 }); A(cil(.8, 1, 8), '#a5604a', { x: xc, y: yt, z: zc, sx: .16, sz: .16, sy: .4 }); const v = new T.Vector3(xc, yt + .5, zc).applyMatrix4(base); if (r() < .8) R.fumaca.push([v.x, v.y, v.z]); }
  m.pilha.pop();
  const s = Math.sin(ry), c = Math.cos(ry), fx = x + s * (p / 2 + 1.1) + c * xp, fz = z + c * (p / 2 + 1.1) - s * xp; return { x, z, ry, frente: [fx, fz], topo: y0 + topo, base, l, p, andares, est, loja: o.loja };
}

/* ---------- objetos ---------- */
export const P = {
  poste(R, x, z, ry = 0) { R.solida(x, z, ry, (m) => { m.add(cil(.6, 1, 8), '#2f3440', { sx: .16, sz: .16, sy: .5 }); m.add(cil(.8, 1, 8), '#2f3440', { sx: .06, sz: .06, sy: 3.4 }); m.add(cx(), '#2f3440', { y: 3.0, sx: .6, sy: .05, sz: .05 }); m.add(trap(1.5, 1.5), '#ffdf9a', { y: 3.4, sx: .22, sz: .22, sy: .42 }); m.add(cil(.1, 1, 4), '#2f3440', { y: 3.82, sx: .28, sz: .28, sy: .26, ry: .785 }); }, { fino: true, h: 3 }); R.luz(x, R.alt(x, z) + 3.6, z); },
  barril(R, x, z, s = 1) { R.solida(x, z, R.r() * 3, (m) => { m.add(torno('barril', [[0, 0], [.32, 0], [.4, .25], [.42, .45], [.4, .65], [.32, .9], [0, .9]], 12), '#8a5f42', { s }); for (const y of [.18, .7]) m.add(cil(1, 1, 12), '#4a4650', { y: y * s, sx: .4 * s, sz: .4 * s, sy: .07 * s }); }, {}); },
  caixote(R, x, z, s = 1, ry = null) { ry ??= R.r() * 1.5; R.solida(x, z, ry, (m) => { const h = .8 * s; m.add(cxb(), '#a57f58', { sx: h, sy: h, sz: h }); for (const q of [-1, 1]) { m.add(cx(), '#7a5a3e', { y: h / 2, z: q * h / 2, sx: h * 1.25, sy: .1 * s, sz: .05, rz: .78 }, 0, false); for (const y of [.05, .95]) m.add(cx(), '#7a5a3e', { y: h * y, z: q * h / 2, sx: h * 1.04, sy: .1 * s, sz: .06 }, 0, false); } }, {}); },
  sacos(R, x, z) { R.solida(x, z, R.r() * 6, (m) => { for (const [a, b, y, k] of [[0, 0, .25, 1], [.5, .1, .23, .9], [.2, .1, .62, .8]]) { m.add(esf(10, 7), '#c9b48a', { x: a, z: b, y, sx: .34 * k, sy: .3 * k, sz: .28 * k }); m.add(cil(1.6, .7, 7), '#b59e74', { x: a, z: b, y: y + .22 * k, sx: .07, sz: .07, sy: .13 }); } }, {}); },
  feno(R, x, z) { R.solida(x, z, R.r() * 3, (m) => { m.add(cil(1, 1, 14), '#d9b45c', { y: .65, x: -.6, rz: -Math.PI / 2, sx: .65, sz: .65, sy: 1.2 }); for (const q of [-.35, .35]) m.add(cil(1, 1, 14), '#a8853f', { y: .65, x: q - .03, rz: -Math.PI / 2, sx: .67, sz: .67, sy: .06 }, 0, false); }, {}); },
  poco(R, x, z) { R.solida(x, z, .3, (m) => { m.add(cil(1, 1.05, 12), '#9b949c', { sx: .95, sz: .95, sy: .8 }); m.add(cil(1, 1, 12), '#2c3a4a', { y: .72, sx: .72, sz: .72, sy: .1 }, 0, false); for (const s of [-1, 1]) m.add(cxb(), '#5f4334', { x: s * .8, sx: .14, sz: .14, sy: 2.3 }); m.dentro({ y: 2.2 }, () => m.add(prisma(), '#7b4a3a', { sx: 2.3, sz: 1.7, sy: .75 })); m.add(cil(1, 1, 8), '#5f4334', { x: -.8, y: 1.75, rz: -Math.PI / 2, sx: .08, sz: .08, sy: 1.6 }); m.add(cil(1.1, .9, 9), '#7a5a3e', { y: 1.05, sx: .19, sz: .19, sy: .3 }); m.add(cil(1, 1, 4), '#d8c8a0', { y: 1.35, sx: .02, sz: .02, sy: .4 }, 0, false); }, { h: 1 }); },
  cerca(R, x0, z0, x1, z1) { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(d / 2)), ry = Math.atan2(-(z1 - z0), x1 - x0); for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = lerp(x0, x1, t), z = lerp(z0, z1, t), L = d / n; R.em(x, z, ry, (m) => { m.add(cxb(), '#7a5f48', { x: -L / 2, y: -.1, sx: .15, sz: .15, sy: 1.15, rz: (R.r() - .5) * .16 }); for (const y of [.42, .8]) m.add(cx(), '#93755a', { y, sx: L + .1, sy: .12, sz: .06, rz: (R.r() - .5) * .07 }); }); } R.caixa((x0 + x1) / 2, (z0 + z1) / 2, d, .2, ry, 1); },
  muro(R, x0, z0, x1, z1, h = 5, cor = '#a59c9c') { const d = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), n = Math.max(1, Math.round(d / 8)); for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = lerp(x0, x1, t), z = lerp(z0, z1, t), L = d / n; R.em(x, z, ry, (m) => { m.add(cxb(), cor, { y: -.3, sx: L, sz: 1.4, sy: h + .3 }); m.add(cx(), tom(cor, 1.12), { y: h, sx: L, sz: 1.8, sy: .3 }); for (let k = 0; k < 4; k++) m.add(cxb(), cor, { x: (k - 1.5) * L / 4, y: h, sx: L / 7, sz: 1.5, sy: .85 }); for (let k = 0; k < 7; k++) m.add(cx(), tom(cor, R.r.entre(.84, 1.12)), { x: R.r.entre(-L / 2 + .5, L / 2 - .5), y: R.r.entre(.4, h - .5), z: R.r() < .5 ? .7 : -.7, sx: .9, sy: .38, sz: .05 }, 0, false); }); } R.caixa((x0 + x1) / 2, (z0 + z1) / 2, d, 1.6, ry, h).cor = '#6f6a74'; },
  /** moinho de vento: a torre fica parada e as pás giram (quem mexe é vida.js) */
  moinho(R, x, z, ry = 0, e = 1) {
    R.solida(x, z, ry, (m) => { m.add(cil(1.06, 1.12, 12), '#8f8791', { sx: 2.7 * e, sz: 2.7 * e, sy: 1.3 * e, y: -.4 }); m.add(cil(.66, 1, 12), '#e6d8bc', { sx: 2.55 * e, sz: 2.55 * e, sy: 7.4 * e, y: .8 * e }); m.add(cil(1.02, 1.05, 12), '#7a5238', { sx: 1.75 * e, sz: 1.75 * e, sy: .3 * e, y: 7.9 * e }); m.add(cil(.04, 1.08, 12), '#8a4a3a', { sx: 1.8 * e, sz: 1.8 * e, sy: 2.3 * e, y: 8.15 * e });
      m.add(cxb(), '#6a3f2c', { z: 2.36 * e, sx: 1.15 * e, sy: 2.1 * e, sz: .3 * e, y: .75 * e, rx: -.11 }); m.add(cx(), '#d9b25a', { x: .36 * e, y: 1.75 * e, z: 2.47 * e, s: .1 * e }, 0, false); m.add(cxb(), '#8f8791', { z: 2.85 * e, sx: 1.7 * e, sy: .55 * e, sz: .9 * e, y: -.2 }); for (const [a, y] of [[0, 4.6], [1.6, 3.4], [-1.6, 5.2], [3.1, 4]]) { const q = (2.55 - (y - .8) * .117) * e; m.add(cxb(), '#5a3f30', { x: Math.sin(a) * q * .97, z: Math.cos(a) * q * .97, y: y * e, ry: a, sx: .8 * e, sy: 1 * e, sz: .16 * e }); m.add(cxb(), '#33445c', { x: Math.sin(a) * q, z: Math.cos(a) * q, y: (y + .12) * e, ry: a, sx: .56 * e, sy: .76 * e, sz: .17 * e }, 0, false); }
      m.add(cil(1, 1, 8), '#5a3f30', { y: 8.75 * e, z: .9 * e, rx: Math.PI / 2, sx: .2 * e, sz: .2 * e, sy: 1.5 * e }); }, { h: 9 * e });
    const m = new Montador(); m.add(esf(10, 8), '#7a5238', { s: .34 * e, z: .05 }); for (let i = 0; i < 4; i++) m.dentro({ rz: i * Math.PI / 2 }, () => { m.add(cxb(), '#6b4d38', { sx: .16 * e, sz: .13 * e, sy: 5 * e }); m.add(cxb(), '#f2e6cc', { x: .5 * e, y: 1 * e, z: -.02, sx: .86 * e, sz: .035, sy: 3.85 * e, ry: .16 }); for (let k = 0; k < 5; k++) m.add(cx(), '#8a6248', { x: .48 * e, y: (1.05 + k * .94) * e, z: .03, sx: .98 * e, sy: .07 * e, sz: .06, ry: .16 }, 0, false); }); const g = m.malha(matCena); g.rotation.set(0, ry, 0, 'YXZ'); g.position.set(x + Math.sin(ry) * 2.5 * e, R.alt(x, z) + 8.75 * e, z + Math.cos(ry) * 2.5 * e); g.traverse((o) => { o.castShadow = o === g; }); R.grupo.add(g); (R.moinhos ||= []).push(g);
  },
  torre(R, x, z, r = 2.4, h = 8, cor = '#a59c9c', tel = '#4a5a66') { R.solida(x, z, 0, (m) => { m.add(cil(.95, 1.06, 14), cor, { sx: r, sz: r, sy: h, y: -.3 }); m.add(cil(1.12, 1.02, 14), tom(cor, 1.1), { y: h - .4, sx: r, sz: r, sy: .6 }); m.add(cil(.02, 1.25, 14), tel, { y: h + .2, sx: r, sz: r, sy: r * 1.5 }); for (let i = 0; i < 3; i++) m.add(cxb(), '#2f2a3a', { x: Math.sin(i * 2.1) * r, z: Math.cos(i * 2.1) * r, y: h * .6, sx: .4, sz: .4, sy: 1.0, ry: i * 2.1 }, 0, false); }, { h, cor: '#6f6a74' }); },
  *banca(R, x, z, ry, cor, bens = 'frutas') { R.teto(x + Math.sin(ry) * .1, z + Math.cos(ry) * .1, ry, 2.55, 1.6, 1.25); yield* R.solidando(x, z, ry, (m) => { const A = (g, c, o, l) => m.add(g, c, o, 0, l), r = R.r; for (const s of [-1, 1]) for (const q of [-1, 1]) A(cxb(), '#6b4d38', { x: s * 1.35, z: q * .8, sx: .11, sz: .11, sy: q > 0 ? 2.3 : 2.7 }); A(cxb(), '#8f6c4c', { z: .35, sx: 2.8, sz: 1.1, sy: .85 }); A(cx(), '#a98560', { y: .9, z: .35, sx: 3.0, sz: 1.3, sy: .1 }); for (let i = 0; i < 6; i++) A(cx(), i % 2 ? '#f1e6cc' : cor, { x: (i - 2.5) * .52, y: 2.55, z: .1, rx: .22, sx: .525, sy: .06, sz: 2.4 }, i === 0 || i === 5);
      const pal = { frutas: ['#c8452f', '#e0a83a', '#7f9a45', '#d9743a'], peixe: ['#8fa8b4', '#a9bcc4', '#7f96a4'], tecido: ['#8a3a4a', '#3f6b7a', '#d0a24a', '#5c4a7a'], ferro: ['#8f939f', '#6f7380', '#b08a4a'], especiaria: ['#c8602f', '#d9a83a', '#8a3a2a', '#6f8a3a'], livro: ['#7a2f2a', '#2f4a5a', '#5a6a3a', '#8a6a3a'], pao: ['#c98f4e', '#d9a862', '#b87a3e'], pocao: ['#c8452f', '#3f8fc8', '#7fb84a'], gema: ['#d05a7a', '#5ac8c0', '#e0c04a'] }[bens] || ['#c8452f'];
      for (let i = 0; i < 9; i++) { const a = (i % 5 - 2) * .52, b = i < 5 ? .62 : .12, c = r.de(pal); if (bens === 'tecido') A(cil(1, 1, 10), c, { x: a, y: 1.05, z: b - .2, rx: Math.PI / 2, sx: .12, sz: .12, sy: .5 }); else if (bens === 'livro' || bens === 'ferro') A(cxb(), c, { x: a, y: .95, z: b, sx: .34, sz: .24, sy: .12 + (i % 3) * .07, ry: r.entre(-.3, .3) }); else if (bens === 'pocao') { A(esf(9, 7), c, { x: a, y: 1.06, z: b, s: .11 }); A(cil(1, 1, 7), '#e8dcc0', { x: a, y: 1.14, z: b, sx: .04, sz: .04, sy: .12 }); } else if (bens === 'peixe') A(mecha([[a - .2, .98, b], [a, 1.02, b], [a + .22, .97, b]], .08, .06), c); else for (const [u, v] of [[-.09, 0], [.09, .02], [0, .1], [0, .04]]) A(esf(7, 5), c, { x: a + u, y: 1.02 + (v === .04 ? .1 : 0), z: b + v, s: .1 }); } }, { partes: true, fino: true, h: 1.2, cor }); },
  carroca(R, x, z, ry, carga = true) { R.solida(x, z, ry, (m) => { const A = (g, c, o, l) => m.add(g, c, o, 0, l); A(cx(), '#8f6c4c', { y: .95, sx: 1.6, sy: .14, sz: 2.8 }); for (const q of [-.85, .85]) { A(cil(1, 1, 8), '#4f3a2c', { x: -1.03, y: .6, z: q, rz: -Math.PI / 2, sx: .07, sz: .07, sy: 2.06 }); for (const s of [-1, 1]) A(cxb(), '#6b4d38', { x: s * .6, y: .56, z: q, sx: .14, sz: .2, sy: .36 }); } for (const s of [-1, 1]) { A(cx(), '#7a5a3e', { x: s * .8, y: 1.25, sx: .08, sy: .5, sz: 2.8 }); for (const q of [-.85, .85]) { A(tor(.1, 6, 16), '#4f3a2c', { x: s * .98, y: .6, z: q, ry: Math.PI / 2, s: .52 }); for (let i = 0; i < 3; i++) A(cx(), '#6b4d38', { x: s * .98, y: .6, z: q, rx: i * 1.047, sx: .05, sy: 1.0, sz: .07 }, false); } } for (const s of [-1, 1]) A(cx(), '#6b4d38', { x: s * .4, y: .86, z: 2.2, sx: .08, sy: .08, sz: 1.8 }); if (carga) { for (const [a, b, k] of [[-.3, -.7, .6], [.35, -.5, .5], [-.1, .4, .62]]) A(cxb(), '#b08a60', { x: a, y: 1.02, z: b, sx: k, sy: k, sz: k, ry: a }); A(esf(10, 7), '#c9b48a', { x: .35, y: 1.25, z: .7, sx: .35, sy: .28, sz: .4 }); } }, { h: 1.6 }); },
  carruagem(R, x, z, ry) { R.solida(x, z, ry, (m) => { const A = (g, c, o, l) => m.add(g, c, o, 0, l); A(cxb(), '#2f4a4f', { y: .75, sx: 1.5, sy: 1.5, sz: 2.0 }); A(cx(), '#22343a', { y: .74, z: .25, sx: .5, sy: .14, sz: 2.9 }); for (const [q, k] of [[-.8, .62], [1.1, .48]]) { A(cil(1, 1, 8), '#22343a', { x: -.96, y: k, z: q, rz: -Math.PI / 2, sx: .06, sz: .06, sy: 1.92 }); A(cxb(), '#22343a', { y: k, z: q, sx: .34, sz: .2, sy: .75 - k }); } A(trap(.8, .85), '#22343a', { y: 2.25, sx: 1.65, sy: .3, sz: 2.2 }); for (const s of [-1, 1]) { A(cxb(), '#d9b25a', { x: s * .755, y: .85, sx: .03, sy: 1.25, sz: .8 }); A(cx(), '#a9d0d4', { x: s * .77, y: 1.75, sx: .04, sy: .5, sz: .6 }, false); for (const [q, k] of [[-.8, .62], [1.1, .48]]) { A(tor(.08, 6, 18), '#4a2f2a', { x: s * .92, y: k, z: q, ry: Math.PI / 2, s: k * .92 }); for (let i = 0; i < 4; i++) A(cx(), '#7a3a30', { x: s * .92, y: k, z: q, rx: i * .785, sx: .04, sy: k * 1.8, sz: .05 }, false); } } A(cxb(), '#5a2f2c', { y: 1.1, z: 1.3, sx: 1.2, sy: .3, sz: .6 }); }, { h: 2.4 }); },
  placa(R, x, z, ry, cor = '#9c7450') { R.solida(x, z, ry, (m) => { m.add(cxb(), '#6b4d38', { sx: .14, sz: .14, sy: 2.1 }); m.add(cx(), cor, { x: .28, y: 1.75, z: .08, sx: 1.25, sy: .36, sz: .07, rz: .04 }); m.add(cx(), cor, { x: -.25, y: 1.28, z: .08, sx: 1.1, sy: .34, sz: .07, rz: -.05 }); for (const [a, b] of [[.28, 1.75], [-.25, 1.28]]) m.add(cx(), '#4f3a2c', { x: a, y: b, z: .12, sx: .7, sy: .05, sz: .02 }, 0, false); }, { fino: true, h: 2 }); },
  banco(R, x, z, ry) { (R.assentos ||= []).push({ tipo: 'banco', x, z, ry, l: 1.7 }); R.solida(x, z, ry, (m) => { m.add(cx(), '#8f6c4c', { y: .48, sx: 1.7, sy: .09, sz: .5 }); m.add(cx(), '#8f6c4c', { y: .85, z: -.24, sx: 1.7, sy: .32, sz: .07, rx: -.15 }); for (const s of [-1, 1]) { m.add(cxb(), '#2f3440', { x: s * .7, sx: .08, sz: .5, sy: .48 }); m.add(cxb(), '#2f3440', { x: s * .7, y: .44, z: -.21, sx: .08, sz: .07, sy: .5, rx: -.12 }); } }, {}); },
  fogueira(R, x, z, acesa = true) { R.em(x, z, 0, (m) => { for (let i = 0; i < 8; i++) m.add(pedraG(i % 3 + 1), '#8f8890', { x: Math.sin(i * .785) * .55, z: Math.cos(i * .785) * .55, y: .08, s: .17 }); for (let i = 0; i < 4; i++) m.add(cil(1, 1, 6), '#5f4334', { ry: i * 1.57, rx: 1.15, y: .1, sx: .07, sz: .07, sy: .6 }); }); if (acesa) { R.luz(x, R.alt(x, z) + .5, z, '#ff9a4a', 4.5, 6); (R.fogos ||= []).push([x, R.alt(x, z) + .15, z, 1]); } R.circulo(x, z, .72, .5); },
  tocha(R, x, z, y = 2.2) { R.solida(x, z, 0, (m) => { m.add(cil(1.4, .8, 6), '#5f4334', { sx: .05, sz: .05, sy: y }); m.add(cil(1.3, .7, 7), '#4a4650', { y: y - .1, sx: .1, sz: .1, sy: .2 }); }, { fino: true, h: 2 }); const h = R.alt(x, z) + y; R.luz(x, h + .25, z, '#ff9a4a', 4.2, 5.5); (R.fogos ||= []).push([x, h + .08, z, .55]); },
  lapide(R, x, z) { R.solida(x, z, R.r.entre(-.3, .3), (m) => { m.add(cxb(), '#a39da2', { sx: .6, sz: .18, sy: .7, rx: R.r.entre(-.12, .12) }); m.add(cil(1, 1, 12), '#a39da2', { y: .7, z: -.09, rx: Math.PI / 2, sx: .3, sz: .3, sy: .18 }); }, {}); },
  bigorna(R, x, z, ry = 0, quente = false) { R.solida(x, z, ry, (m) => { if (quente) { m.add(cx(), '#ff8a3a', { x: -.02, y: .955, sx: .42, sy: .035, sz: .075 }, 0, false); m.add(cx(), '#ffd27a', { x: .02, y: .96, sx: .2, sy: .035, sz: .06 }, 0, false); m.add(cx(), '#5f616e', { x: -.27, y: .955, sx: .12, sy: .035, sz: .075 }, 0, false); } m.add(cil(1, 1.1, 10), '#7a5a42', { sx: .34, sz: .34, sy: .55 }); m.add(trap(.7, .7), '#4a4c58', { y: .55, sx: .4, sz: .3, sy: .18 }); m.add(cx(), '#5f6270', { y: .84, sx: .72, sy: .2, sz: .3 }); m.add(cil(.05, 1, 8), '#5f6270', { x: .36, y: .85, rz: -Math.PI / 2, sx: .11, sz: .13, sy: .36 }); }, {}); },
  forja(R, x, z, ry = 0) { R.solida(x, z, ry, (m) => { m.add(cxb(), '#7f4a40', { sx: 1.8, sz: 1.3, sy: .95 }); m.add(cx(), '#ff8a3a', { y: .97, sx: 1.2, sz: .8, sy: .08 }, 0, false); for (let i = 0; i < 9; i++) m.add(pedraG(i % 4), i % 2 ? '#ffb04a' : '#3a2a30', { x: (i % 3 - 1) * .38, z: (Math.floor(i / 3) - 1) * .24, y: 1.02, s: .12 }, 0, false); m.add(trap(.45, .45), '#6f4038', { y: 2.0, sx: 1.9, sz: 1.4, sy: .9 }); for (const s of [-1, 1]) m.add(cxb(), '#5f3a34', { x: s * .85, z: -.55, y: .9, sx: .16, sz: .16, sy: 1.2 }); m.add(cxb(), '#7f4a40', { y: 2.8, sx: .75, sz: .6, sy: 2.0 }); }, { h: 3 }); const s = Math.sin(ry), c = Math.cos(ry); R.luz(x + s * .4, R.alt(x, z) + 1.3, z + c * .4, '#ff8a3a', 4.5, 5); (R.fogos ||= []).push([x, R.alt(x, z) + 1, z, .5]); R.fumaca.push([x, R.alt(x, z) + 5, z]); },
  caldeirao(R, x, z) { R.solida(x, z, 0, (m) => { m.add(torno('caldeirao', [[0, .12], [.3, .15], [.5, .35], [.52, .6], [.42, .82], [.5, .88], [.44, .9], [.36, .8], [0, .78]], 14), '#3a3a46', { s: 1.15 }); m.add(cil(1, 1, 14), '#7fb86a', { y: .84, sx: .43, sz: .43, sy: .05 }, 0, false); for (let i = 0; i < 3; i++) m.add(cil(1, 1, 6), '#5f4334', { x: Math.sin(i * 2.1) * .3, z: Math.cos(i * 2.1) * .3, sx: .06, sz: .06, sy: .2 }); }, {}); R.luz(x, R.alt(x, z) + .3, z, '#ff9a4a', 2.4, 3); R.fumaca.push([x, R.alt(x, z) + 1.1, z]); },
  mesaRunas(R, x, z, ry = 0) { R.solida(x, z, ry, (m) => { m.add(cil(1, 1.15, 8), '#5a5568', { sx: .7, sz: .7, sy: .85 }); m.add(cil(1, 1, 8), '#7f789a', { y: .85, sx: .95, sz: .95, sy: .14 }); m.add(tor(.05, 5, 24), '#8fe0ff', { y: 1.0, rx: Math.PI / 2, s: .68 }, 0, false); for (let i = 0; i < 4; i++) m.add(ico(0), ['#c8a060', '#ff7a4a', '#5ab0ff', '#a0f0c0'][i], { x: Math.sin(i * 1.57) * .68, z: Math.cos(i * 1.57) * .68, y: 1.08, s: .1 }); }, {}); R.luz(x, R.alt(x, z) + 1.1, z, '#8fe0ff', 2.6, 3); },
  bau(R, x, z, ry = 0) { const q = R.solida(x, z, ry, (m) => { m.add(cxb(), '#8a5f42', { sx: 1.0, sz: .62, sy: .45 }); m.add(cil(1, 1, 14), '#7a5238', { x: -.5, y: .45, rz: -Math.PI / 2, sx: .31, sz: .31, sy: 1.0 }); for (const s of [-.36, .36]) m.add(cx(), '#d9b25a', { x: s, y: .4, sx: .09, sy: .84, sz: .66 }, 0, false); m.add(cx(), '#d9b25a', { y: .45, z: .32, sx: .18, sy: .22, sz: .05 }); }, {}); return q[0]; },
  quadro(R, x, z, ry) { R.solida(x, z, ry, (m) => { for (const s of [-1, 1]) m.add(cxb(), '#5f4334', { x: s * .95, sx: .13, sz: .13, sy: 2.3 }); m.add(cx(), '#93755a', { y: 1.45, sx: 1.9, sy: 1.2, sz: .1 }); m.dentro({ y: 2.2 }, () => m.add(prisma(), '#6d5a4a', { sx: 2.4, sz: .7, sy: .35 })); for (const [a, b, c, q] of [[-.55, 1.65, '#f1e6cc', .06], [.05, 1.5, '#e6d2a4', -.05], [.6, 1.65, '#f1e6cc', .08], [-.4, 1.15, '#e6d2a4', -.08], [.35, 1.05, '#f1e6cc', .04]]) m.add(cx(), c, { x: a, y: b, z: .07, rz: q, sx: .42, sy: .46, sz: .02 }); }, { h: 1.5 }); },
  fonte(R, x, z) { R.em(x, z, 0, (m) => { m.add(torno('fonte', [[0, 0], [3.4, 0], [3.5, .2], [3.3, .3], [3.3, .75], [3.5, .85], [3.4, 1.0], [3.0, .95], [3.0, .5], [0, .5]], 28), '#c9c0b8'); m.add(cil(1, 1, 28), '#8fc0cc', { y: .7, sx: 3.0, sz: 3.0, sy: .05 }, 0, false); m.add(torno('fonte2', [[0, .5], [.5, .5], [.35, 1.6], [.5, 1.9], [1.6, 2.2], [1.65, 2.4], [1.3, 2.35], [0, 2.3]], 20), '#d8cfc4'); m.add(cil(1, 1, 20), '#8fc0cc', { y: 2.32, sx: 1.3, sz: 1.3, sy: .04 }, 0, false); m.add(cil(.7, 1, 10), '#d8cfc4', { y: 2.3, sx: .28, sz: .28, sy: 1.1 }); m.add(esf(12, 8), '#d9b25a', { y: 3.6, s: .34 }); }); R.circulo(x, z, 3.6, 1.2); },
  /** vaos: aberturas no corrimão para as rampas dos navios, cada uma [lado, de, até] ao longo da ponte */
  ponte(R, x, z, ry, l, larg, y, vaos = []) { const partes = (q) => { let a = -l / 2; const o = []; for (const [, u, v] of vaos.filter((w) => w[0] === q).sort((m, n) => m[1] - n[1])) { o.push([a, u]); a = v; } o.push([a, l / 2]); return o; }, noVao = (q, a) => vaos.some((w) => w[0] === q && a > w[1] - .1 && a < w[2] + .1); R.em(x, z, ry, (m) => { const n = Math.round(l / .5); for (let i = 0; i < n; i++) m.add(cx(), i % 3 ? '#93755a' : '#7f644c', { x: (i - (n - 1) / 2) * l / n, y: -.06, sx: l / n - .04, sy: .14, sz: larg }); for (const s of [-1, 1]) { m.add(cx(), '#6b4d38', { y: -.2, z: s * (larg / 2 - .12), sx: l, sy: .2, sz: .2 }); for (const [u, v] of partes(s)) m.add(cx(), '#6b4d38', { x: (u + v) / 2, y: .85, z: s * larg / 2, sx: v - u, sy: .13, sz: .13 }); for (let i = 0; i <= 4; i++) m.add(cxb(), '#6b4d38', { x: (i / 4 - .5) * l, y: -3, z: s * larg / 2, sx: .18, sz: .18, sy: noVao(s, (i / 4 - .5) * l) ? 2.9 : 4 }); } }, y); const c = Math.cos(ry), s = Math.sin(ry); (R.pontes ||= []).push({ x, z, c, s, l, larg, y: y + .02 }); for (const q of [-1, 1]) { for (const [u, v] of partes(q)) { const a = (u + v) / 2; R.caixa(x + a * c + s * q * larg / 2, z - a * s + c * q * larg / 2, v - u, .3, ry, 1).y0 = y - .1; } for (let i = 0; i <= 4; i++) { const a = (i / 4 - .5) * l, b = q * larg / 2; if (noVao(q, a)) continue; R.circulo(x + a * c + b * s, z - a * s + b * c, .14, 1).fino = true; } } },
  bandeirolas(m, x0, y0, z0, x1, y1, z1, cores) { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.round(d / .7); for (let i = 0; i <= n; i++) { const t = i / n, y = lerp(y0, y1, t) - Math.sin(t * Math.PI) * d * .07; m.add(guardada('tri', () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, 0, -1, 0, .5, 0, 0, -.5, 0, -.02, .5, 0, -.02, 0, -1, -.02], 3)); g.computeVertexNormals(); return g; }), cores[i % cores.length], { x: lerp(x0, x1, t), y, z: lerp(z0, z1, t), ry: Math.atan2(-(z1 - z0), x1 - x0), sx: .42, sy: .55 }, 0, false); } },
  andaime(R, x, z, ry) { R.solida(x, z, ry, (m) => { for (const s of [-1, 1]) for (const q of [-1, 1]) m.add(cxb(), '#7a5a3e', { x: s * 1.6, z: q * .5, sx: .1, sz: .1, sy: 5 }); for (const y of [1.8, 3.6]) m.add(cx(), '#a98560', { y, sx: 3.5, sy: .1, sz: 1.2 }); m.add(cx(), '#7a5a3e', { y: 1.8, z: .5, sx: .08, sy: 4.6, sz: .06, rz: .75 }); }, { h: 4 }); },
};
/** faixa de água seguindo pontos */
export function rio(R, pts, larg, y = -.55, cor) {
  const cur = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p[0], 0, p[1]))), n = pts.length * 10, ps = [], ix = [], am = cur.getPoints(n);
  for (let i = 0; i <= n; i++) { const t = cur.getTangent(i / n), nx = -t.z, nz = t.x, p = am[i], w = larg / 2 + 1.4; ps.push(p.x + nx * w, y, p.z + nz * w, p.x - nx * w, y, p.z - nz * w); if (i < n) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = matAgua(cor); m.side = T.DoubleSide; m.name = 'agua'; R.grupo.add(new T.Mesh(g, m));
}
/** ponte que segue a estrada: acha onde ela encontra cada margem perto de (x, z) e liga os dois pontos. vias: listas de pontos [x, z] */
export function ponteNaVia(R, vias, x, z, larg, y, folga = 1.1) {
  let v = null, k = 0, d = 1e9; const finas = vias.map((l) => { const o = []; for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, e] = l[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, e - b) / .25)); for (let j = 0; j < n; j++) o.push([lerp(a, c, j / n), lerp(b, e, j / n)]); } return o; });
  for (const l of finas) l.forEach(([a, b], i) => { const q = Math.hypot(a - x, b - z); if (q < d) { d = q; v = l; k = i; } });
  const seco = (i) => R.alt(...v[i]) > -.28; if (seco(k)) for (let j = 1; j < 60; j++) { const i = [k - j, k + j].find((q) => v[q] && !seco(q)); if (i != null) { k = i; break; } } // o meio do rio
  const anda = (s) => { let i = k; while (v[i + s] && !seco(i) && Math.abs(i - k) < 80) i += s; let q = 0; while (v[i + s] && q < folga) { q += Math.hypot(v[i + s][0] - v[i][0], v[i + s][1] - v[i][1]); i += s; } return v[i]; }, a = anda(-1), b = anda(1);
  P.ponte(R, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), Math.hypot(b[0] - a[0], b[1] - a[1]), larg, y); return R.pontes.at(-1);
}
/** distância até um caminho de pontos (para rios e estradas) */
export const distLinha = (pts) => {
  const cur = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p[0], 0, p[1]))), a = cur.getPoints(pts.length * 10), n = a.length, X = new Float64Array(n), Z = new Float64Array(n), H = new Float64Array(n), comp = new Float64Array(n);
  const alt = pts[0].length > 2 ? new T.CatmullRomCurve3(pts.map((p, i) => new T.Vector3(i, p[2], 0))).getPoints(pts.length * 10) : null; a.forEach((p, i) => { X[i] = p.x; Z[i] = p.z; if (alt) H[i] = alt[i].y; if (i) comp[i] = comp[i - 1] + Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]); });
  // cada grupo de 8 trechos tem uma caixa em volta: os que estão mais longe do que um trecho já conhecido nem são medidos
  const nb = Math.ceil((n - 1) / 8), B = new Float64Array(nb * 4), mede = (i, x, z) => { const px = X[i - 1], pz = Z[i - 1], dx = X[i] - px, dz = Z[i] - pz, ox = x - px, oz = z - pz, l = dx * dx + dz * dz; let t = l ? (ox * dx + oz * dz) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = ox - dx * t, ez = oz - dz * t; return ex * ex + ez * ez; }; let perto = 1;
  for (let b = 0; b < nb; b++) { let a0 = 1e18, a1 = -1e18, b0 = 1e18, b1 = -1e18; for (let i = b * 8; i <= Math.min(n - 1, b * 8 + 8); i++) { a0 = Math.min(a0, X[i]); a1 = Math.max(a1, X[i]); b0 = Math.min(b0, Z[i]); b1 = Math.max(b1, Z[i]); } B.set([a0, a1, b0, b1], b * 4); }
  /** distância até a linha; f.h guarda a altura do caminho no ponto mais perto */
  const f = (x, z) => { let d = 1e18, h = 0; const teto = mede(perto, x, z) * (1 + 1e-9) + 1e-9; for (let b = 0; b < nb; b++) { const q = b * 4, u = x < B[q] ? B[q] - x : x > B[q + 1] ? x - B[q + 1] : 0, w = z < B[q + 2] ? B[q + 2] - z : z > B[q + 3] ? z - B[q + 3] : 0; if (u * u + w * w > teto) continue; for (let i = b * 8 + 1, fim = Math.min(n, b * 8 + 9); i < fim; i++) { const px = X[i - 1], pz = Z[i - 1], dx = X[i] - px, dz = Z[i] - pz, ox = x - px, oz = z - pz, l = dx * dx + dz * dz; let t = l ? (ox * dx + oz * dz) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = ox - dx * t, ez = oz - dz * t, e = ex * ex + ez * ez; if (e < d) { d = e; h = H[i - 1] + (H[i] - H[i - 1]) * t; perto = i; } } } f.h = h; return Math.sqrt(d); };
  f.pontos = a.map((p, i) => [p.x, p.z, H[i]]); f.comp = comp[n - 1];
  /** ponto na fração k do comprimento, deslocado para o lado (direita de quem vai): [x, z, direção] */
  f.em = (k, lado = 0) => { const s = clamp(k, 0, 1) * comp[n - 1]; let i = 1; while (i < n - 1 && comp[i] < s) i++; const t = (s - comp[i - 1]) / (comp[i] - comp[i - 1] || 1), dx = X[i] - X[i - 1], dz = Z[i] - Z[i - 1], l = Math.hypot(dx, dz) || 1; return [X[i - 1] + dx * t - dz / l * lado, Z[i - 1] + dz * t + dx / l * lado, Math.atan2(dx, dz)]; }; return f; };
export { Montador, matriz, cx, cxb, trap, cil, esf, ico, pedraG, tor, prisma, torno, mecha, tom, brilhoTex };
