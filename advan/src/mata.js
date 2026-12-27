// Tudo que se repete pelo mundo (árvores, pedras, moitas, flores, capim): cada modelo é desenhado de uma vez só.
// A região guarda apenas os lugares, em lotes; aqui os lotes que a câmera vê são copiados para um desenho por modelo.
// A sombra tem as suas próprias listas: árvore faz sombra de perto ou de longe, na frente ou atrás da câmera.
import * as T from 'three';
import { modelo, LONGE, matCopa, matCapim, matMiudo, matTrigo, geoCapim } from './mundo.js';
import { criarContorno, matFolha } from './toon.js';

const ehFolha = (m) => m === matCopa || m === matFolha, MIUDO = new Set(['flor', 'cogumelos', 'trigo', 'palha', 'junco', 'samambaia', 'agave']), V = new T.Vector3(), Q = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), CIMA = new T.Vector3(0, 1, 0), M4 = new T.Matrix4(), F = new T.Frustum(), B = new T.Sphere();
/** na sombra só conta a forma */
const matSombra = new T.MeshBasicMaterial({ name: 'sombra' });

/** as peças de cada tipo: corpo, contorno e o modelo leve de longe */
const PARTES = new Map();
/** largura e altura das folhas: com a câmera ali dentro, o contorno desta árvore não é desenhado, senão a tela fica preta */
const copaDe = (g) => { g.computeBoundingBox(); const b = g.boundingBox; return [Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z) * 1.05 + .15, b.min.y - .2, b.max.y + .2]; };
function partes(tipo) {
  if (PARTES.has(tipo)) return PARTES.get(tipo); const p = { perto: [], linha: [], longe: null, sombra: null, raio: 0 };
  if (tipo === 'capim') p.perto.push({ geo: geoCapim(), mat: matCapim, recebe: true });
  else {
    for (const { corpo, linha, mat, semSombra } of modelo(tipo)) { p.perto.push({ geo: corpo, mat, recebe: !ehFolha(mat) }); if (linha) p.linha.push({ geo: linha, mat: criarContorno({ folha: ehFolha(mat), perto: mat === matMiudo || mat === matTrigo, copa: ehFolha(mat) ? copaDe(corpo) : null }), recebe: false }); if (!semSombra && tipo !== 'sebe') (p.sombra ||= []).push({ geo: corpo, mat: matSombra }); }
    if (LONGE.has(tipo)) { p.longe = modelo(tipo, true).map(({ corpo, mat }) => ({ geo: corpo, mat, recebe: !ehFolha(mat) })); if (p.sombra) p.sombraLeve = modelo(tipo, true).map(({ corpo }) => ({ geo: corpo, mat: matSombra })); }
  }
  for (const { geo } of [...p.perto, ...(p.longe || [])]) { if (!geo.boundingSphere) geo.computeBoundingSphere(); p.raio = Math.max(p.raio, geo.boundingSphere.center.length() + geo.boundingSphere.radius); }
  PARTES.set(tipo, p); return p;
}
/** um punhado de coisas iguais que ficam perto umas das outras. m: matrizes; esc: maior escala */
export function lote(tipo, m, esc, fora = false) {
  const n = m.length / 16; let a = 1e9, b = -1e9, c = 1e9, d = -1e9, e = 1e9, f = -1e9; for (let i = 0; i < m.length; i += 16) { a = Math.min(a, m[i + 12]); b = Math.max(b, m[i + 12]); c = Math.min(c, m[i + 13]); d = Math.max(d, m[i + 13]); e = Math.min(e, m[i + 14]); f = Math.max(f, m[i + 14]); }
  return { tipo, m, n, fora, x: (a + b) / 2, y: (c + d) / 2, z: (e + f) / 2, r: Math.hypot(b - a, d - c, f - e) / 2 + partes(tipo).raio * esc };
}

/** um desenho: a lista de lugares muda, o modelo não */
class Balde {
  constructor(g, ps, { sombra = false } = {}) { this.g = g; this.ps = ps; this.sombra = sombra; this.cap = 0; this.n = 0; this.sinal = 0; this.novo = 0; this.l = []; this.ms = []; this.alvo = null; }
  _cresce(n) {
    this.cap = Math.ceil(n * 1.25) + 8; for (const m of this.ms) { m.removeFromParent(); m.dispose(); } this.at = new T.InstancedBufferAttribute(new Float32Array(this.cap * 16), 16).setUsage(T.DynamicDrawUsage); this.sinal = NaN;
    this.ms = this.ps.map(({ geo, mat, recebe }) => { const m = new T.InstancedMesh(geo, mat, 0); m.instanceMatrix = this.at; m.frustumCulled = false; m.matrixAutoUpdate = false; m.receiveShadow = !!recebe; m.visible = false; m.userData.solta = true; if (this.sombra) { m.castShadow = true; m.onBeforeRender = () => { m.count = 0; }; m.onBeforeShadow = (r, o, c, sc) => { m.count = sc === this.alvo ? this.n : 0; }; } this.g.add(m); return m; });
  }
  zera() { this.l.length = 0; this.n = 0; this.novo = 7; }
  poe(l, i, dx, dz) { this.l.push(l, dx, dz); this.n += l.n; this.novo = (this.novo * 31 + i + 1) % 2147483647; }
  /** só copia de novo quando a lista mudou */
  fecha() {
    if (this.novo !== this.sinal || this.n > this.cap) {
      if (this.n > this.cap) this._cresce(this.n); this.sinal = this.novo; const a = this.at?.array; let o = 0; for (let i = 0; i < this.l.length; i += 3) { const { m } = this.l[i], dx = this.l[i + 1], dz = this.l[i + 2]; a.set(m, o); if (dx || dz) for (let k = o + 12; k < o + m.length; k += 16) { a[k] += dx; a[k + 2] += dz; } o += m.length; }
      if (o) { this.at.clearUpdateRanges(); this.at.addUpdateRange(0, o); this.at.needsUpdate = true; }
    }
    if (!this.sombra) for (const m of this.ms) { m.count = this.n; m.visible = this.n > 0; }
  }
  mostra(v) { for (const m of this.ms) m.visible = v && this.n > 0; }
  soltar() { for (const m of this.ms) { m.removeFromParent(); m.dispose(); } this.ms = []; this.cap = 0; }
}

export class Mata {
  constructor(cena) { this.g = new T.Group(); this.g.matrixAutoUpdate = false; this.g.userData.solta = true; cena.add(this.g); this.l = []; this.b = new Map(); this.olho = new T.Vector3(1e9, 0, 0); this.dir = new T.Vector3(); this.cam = new T.PerspectiveCamera(); this.sp = { x: 1e9, z: 0, dx: 0, dz: 0 }; this.chave = ''; }
  balde(nome, ps, o) { let b = this.b.get(nome); if (!b) this.b.set(nome, (b = new Balde(this.g, ps, o))); return b; }
  /** as regiões em cena, cada uma com o seu deslocamento */
  montar(regs) {
    this.l = []; for (const { reg, dx, dz } of regs) for (const q of reg.lotes || []) this.l.push({ q, dx, dz, x: q.x + dx, y: q.y, z: q.z + dz, r: q.r });
    for (const b of this.b.values()) b.sinal = NaN; this.olho.x = 1e9; this.sp.x = 1e9; this.largaVelha = true; this.conhece();
  }
  conhece() { this.tipos = new Set(this.l.map((e) => e.q.tipo)); }
  /** o que a câmera vê. A vista é um pouco mais larga que a tela: só refaz a conta quando a câmera sai da folga */
  olhar(c, { far, traco, lod, miudo, capim }) {
    c.updateMatrixWorld(); const e = c.matrixWorld.elements, ch = `${far | 0},${traco | 0},${lod | 0},${miudo | 0},${capim | 0},${c.fov | 0},${c.aspect.toFixed(2)}`; Q.set(-e[8], -e[9], -e[10]); V.setFromMatrixPosition(c.matrixWorld);
    if (ch === this.chave && V.distanceToSquared(this.olho) < 1 && Q.dot(this.dir) > .9976) return false; this.chave = ch; this.olho.copy(V); this.dir.copy(Q); // folga: 1 m e 4 graus
    const k = this.cam; k.fov = Math.min(120, c.fov + 10); k.aspect = c.aspect * 1.06; k.near = .05; k.far = far + 60; k.updateProjectionMatrix(); k.matrixWorldInverse.copy(c.matrixWorldInverse); F.setFromProjectionMatrix(M4.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse));
    for (const [n, b] of this.b) if (n[0] !== '*') b.zera();
    this.l.forEach((l, i) => {
      const q = l.q, d = Math.hypot(l.x - V.x, l.y - V.y, l.z - V.z) - l.r; if (d > far) return; if (q.tipo === 'capim' ? d > capim : MIUDO.has(q.tipo) && d > miudo) return; B.center.set(l.x, l.y, l.z); B.radius = l.r + 1.2; if (!F.intersectsSphere(B)) return;
      const p = partes(q.tipo); if (p.longe && (q.fora || d >= lod)) { this.balde(q.tipo + '~', p.longe).poe(q, i, l.dx, l.dz); return; }
      this.balde(q.tipo, p.perto).poe(q, i, l.dx, l.dz); if (p.linha.length && d < (MIUDO.has(q.tipo) ? Math.min(traco, 15) : traco)) this.balde(q.tipo + '#', p.linha).poe(q, i, l.dx, l.dz);
    });
    for (const [n, b] of this.b) if (n[0] !== '*') b.fecha(); return true;
  }
  /** quem faz sombra dentro da área de uma luz. leve: usa o modelo de longe */
  _sombra(nome, luz, a, folga, leve) {
    const s = luz.shadow.camera, t = luz.target.position; Z.copy(luz.position).sub(t).normalize(); X.crossVectors(CIMA, Z).normalize(); Y.crossVectors(Z, X); for (const [n, b] of this.b) if (n.startsWith(nome)) b.zera();
    this.l.forEach((l, i) => { const p = partes(l.q.tipo); if (!p.sombra || (l.q.fora && !this.mataFora)) return; const x = l.x - t.x, y = l.y - t.y, z = l.z - t.z, r = a + l.r + folga; if (Math.abs(x * X.x + y * X.y + z * X.z) > r || Math.abs(x * Y.x + y * Y.y + z * Y.z) > r) return; const b = this.balde(nome + l.q.tipo, (leve || l.q.fora) && p.sombraLeve && !/rocha|parede/.test(l.q.tipo) ? p.sombraLeve : p.sombra, { sombra: true }); b.alvo = s; b.poe(l.q, i, l.dx, l.dz); });
    for (const [n, b] of this.b) if (n.startsWith(nome)) b.fecha();
  }
  _liga(nome, v) { for (const [n, b] of this.b) if (n.startsWith(nome)) b.mostra(v); }
  /** antes de cada desenho: perto = a sombra nítida vai ser refeita; larga = a do resto do mapa também */
  sombras(amb, perto, larga, leve) {
    if (perto) { const s = amb.sol, t = s.target.position, q = this.sp, dx = s.position.x - t.x, dz = s.position.z - t.z; if (Math.hypot(t.x - q.x, t.z - q.z) > 3 || Math.hypot(dx - q.dx, dz - q.dz) > 1.2) { this.sp = { x: t.x, z: t.z, dx, dz }; this._sombra('*p', s, amb.area, 4, leve); } }
    if (larga) this._sombra('*l', amb.solL, amb.areaL, 1, true); this._liga('*p', perto); this._liga('*l', larga);
  }
  /** atrás do véu: uma de cada, para nada ser preparado no meio do jogo */
  aquecer(v) { if (!v) { this.montarDeNovo(); return; } for (const b of this.b.values()) b.zera(); this.tipos.forEach((t) => { const p = partes(t), i = this.l.findIndex((e) => e.q.tipo === t), l = this.l[i]; const poe = (n, ps, o) => ps?.length && this.balde(n, ps, o).poe(l.q, i, l.dx, l.dz); poe(t, p.perto); poe(t + '#', p.linha); poe(t + '~', p.longe); }); for (const [n, b] of this.b) if (n[0] !== '*') b.fecha(); }
  montarDeNovo() { for (const b of this.b.values()) b.sinal = NaN; this.olho.x = 1e9; this.sp.x = 1e9; }
}
/** para os testes e as fotos: a região com as coisas repetidas em malhas comuns */
export function malhasDe(reg) { return (reg.lotes || []).flatMap((q) => { const p = partes(q.tipo), f = (ps, contorno) => ps.map(({ geo, mat, recebe }) => { const m = new T.InstancedMesh(geo, mat, q.n); m.instanceMatrix.array.set(q.m); m.receiveShadow = !!recebe; m.castShadow = !contorno && !!p.sombra; m.userData = { tipo: q.tipo + (q.fora ? ' fora' : ''), contorno }; m.computeBoundingSphere(); return m; }); return q.fora ? f(p.longe || p.perto, false) : [...f(p.perto, false), ...f(p.linha, true)]; }); }
