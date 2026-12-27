// Além da beira do mapa: dá para ir, mas ninguém garante a volta.
import * as T from 'three';
import { clamp, damp } from './util.js';
import { ABERTAS, maisPertoDe, noMar } from './lugares.js';

/** metros além da última terra conhecida: até AVISO é passeio; a sombra só pega em FIM */
export const AVISO = 90, FIM = 160;
const FALAS = [[AVISO, null], [110, 'Os pássaros pararam de cantar.'], [130, 'Tem alguma coisa andando junto com você. Volte.'], [148, 'Está perto demais.']];

/** a sombra: um manto sem rosto, mais alto que uma casa, com as garras abertas */
function criarSombra() {
  const preto = new T.MeshBasicMaterial({ color: '#0d0914', fog: false }), roxo = new T.MeshBasicMaterial({ color: '#2a1d3d', fog: false, side: T.BackSide }), olho = new T.MeshBasicMaterial({ color: '#f4ecff', fog: false }), g = new T.Group(), corpo = new T.Group(); g.add(corpo);
  const N = 40, L = [[0, 1.35], [.5, .98], [1.3, .72], [2.2, .7], [2.9, .86], [3.2, .62], [3.45, .42], [3.8, .5], [4.15, .4], [4.42, .16], [4.5, 0]], p = [], ix = []; for (const [y, r] of L) for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, b = y < .1 ? (i % 4 < 2 ? -.02 : .42) : 0, q = r * (y < 1.5 ? 1 + .13 * Math.sin(a * 7) : y > 2.5 && y < 3.1 ? 1 + .3 * Math.abs(Math.sin(a)) : 1); p.push(Math.sin(a) * q, y + b, Math.cos(a) * q * (y > 2 ? .8 : 1)); } for (let j = 0; j < L.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; ix.push(a, b, a + N, b, b + N, a + N); }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setIndex(ix); const m = new T.Mesh(q, preto), c = new T.Mesh(q, roxo); c.scale.set(1.09, 1.012, 1.09); corpo.add(m, c);
  const E = new T.SphereGeometry(1, 12, 8), par = []; for (const s of [-1, 1]) { const o = new T.Mesh(E, olho); o.position.set(s * .17, 3.86, .4); o.scale.set(.085, .038, .05); o.rotation.z = s * .35; corpo.add(o); }
  for (const s of [-1, 1]) { const b = new T.Group(); b.position.set(s * .8, 2.85, .1); const osso = (p, q, r0, r1) => { const A = new T.Vector3(...p), B = new T.Vector3(...q), v = B.clone().sub(A), G = new T.CylinderGeometry(r1, r0, v.length(), 8); for (const [m, k] of [[preto, 1], [roxo, 1.22]]) { const o = new T.Mesh(G, m); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize()); o.scale.set(k, 1.02, k); b.add(o); } }; osso([0, .15, 0], [s * .12, -1.15, .1], .24, .13); osso([s * .12, -1.05, .1], [s * .02, -2.2, .55], .15, .1); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .1; osso([s * .02 + x * .8, -2.12, .55], [s * .02 + x * 2.1, -2.62, .74], .06, .045); osso([s * .02 + x * 2.1, -2.6, .73], [s * .02 + x * 2.3, -3.12, .62], .045, .002); } b.rotation.z = s * .35; b.lado = s; corpo.add(b); par.push(b); }
  g.traverse((o) => { o.frustumCulled = false; }); g.visible = false; return { g, corpo, par };
}

export class Limite {
  constructor(J) { this.J = J; this.fora = -99; this.dita = 0; this.ataque = null; this.veu = document.createElement('div'); this.veu.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,rgba(10,6,18,0) 22%,rgba(10,6,18,.72) 62%,#0a0612 96%);z-index:0'; J.ui.hud.before(this.veu); }
  /** quantos metros a pessoa passou da beira (negativo: ainda dentro) */
  quanto(reg, x, z) { if (!reg?.terra) return -99; const X = x + reg.terra.x, Z = z + reg.terra.z; if (ABERTAS.includes('ilha') && noMar(X, Z)) return -99; return maisPertoDe(X, Z)[1]; }
  atualizar(dt) {
    { const J = this.J, t = J.reg?.terra; if (J.jogando && t && !J.barco.em && !(this.vento > J.tempo - 12) && ABERTAS.includes('ilha')) { const X = J.jog.x + t.x, Z = J.jog.z + t.z; if (noMar(X, Z) && maisPertoDe(X, Z)[1] > 158) { this.vento = J.tempo; J.ui.dica('O vento do mar empurra você de volta. Só o barco da União atravessa'); } } }
    const J = this.J, j = J.jog, f = J.jogando && !J.exp ? this.quanto(J.reg, j.x, j.z) : -99; this.fora = f; this._cena(dt);
    const o = this.ataque ? 1 : clamp((f - AVISO) / (FIM - AVISO), 0, .9), v = this.op = damp(this.op || 0, j.caido ? .9 : o, 5, dt); if (Math.abs(v - (this.op0 ?? -1)) > .004) { this.op0 = v; this.veu.style.opacity = v < .005 ? 0 : v; }
    if (f < AVISO - 10) { this.dita = 0; return; } if (J.parado || J.trocando || j.caido || this.ataque) return;
    while (this.dita < FALAS.length && f > FALAS[this.dita][0]) { const t = FALAS[this.dita++][1]; if (t) { J.ui.dica(t); J.som.toca('sussurro', .5 + this.dita * .12); } else { J.ui.titulao('Fim das terras conhecidas', 'Daqui em diante ninguém garante a sua segurança'); J.som.toca('sussurro', .4); } }
    if (f >= FIM) this._ataca();
  }
  _ataca() {
    const J = this.J, j = J.jog, reg = J.reg, s = (this.som ||= criarSombra()); if (!s.g.parent) J.cena.add(s.g); if (j.coleta) j.pararColeta();
    const [w, d] = reg.tam, a = Math.abs(j.z) - d / 2 >= Math.abs(j.x) - w / 2 ? (j.z < 0 ? Math.PI : 0) : Math.sign(j.x) * Math.PI / 2, x = j.x + Math.sin(a) * 2.5, z = j.z + Math.cos(a) * 2.5; s.g.position.set(x, reg.alt(x, z) - .1, z); s.g.rotation.y = a + Math.PI; s.alto = Math.max(1, (j.y - s.g.position.y + 3.6) / 4.2); s.g.visible = true; this.ataque = { t: 0 }; J.cinema = true; const lado = Math.sin(J.cam.yaw - a) < 0 ? -.55 : .55; J.cam.foco = { x: (j.x * 1.3 + x * .7) / 2, y: j.y + 1.9, z: (j.z * 1.3 + z * .7) / 2, d: 6.2, yaw: a + lado, arf: -.02 }; J.som.musica(null); J.som.toca('sombra', 1); J.S.flags.sombra ||= J.S.dia;
  }
  _cena(dt) {
    const A = this.ataque; if (!A) return; const J = this.J, j = J.jog, s = this.som; A.t += dt; const t = A.t, sobe = clamp(t / .75, 0, 1), e = 1 - (1 - sobe) ** 3, some = clamp((t - 2.3) / .5, 0, 1), k = s.alto; s.corpo.scale.set(k ** .5 * (1 - some * .5), Math.max(.001, e * (1 - some)) * k, k ** .5 * (1 - some * .5)); s.corpo.position.x = Math.sin(t * 2.4) * .06;
    const g = t < .8 ? e * 2.7 : Math.max(-.2, 2.7 - (t - .8) * 24); for (const b of s.par) { b.rotation.x = -g; b.rotation.z = b.lado * (.35 + Math.sin(t * 3 + b.lado) * .06); }
    if (t > .9 && !A.feito) { A.feito = true; if (J.monta.em) J.monta.descer(true); J.fx.corte(j.x, j.y + 1.1, j.z, s.g.rotation.y, '#150d20', '#b9a3e6', { raio: 2.8, ang: 2.2, incl: .8, dur: .4 }); J.cinema = false; J.S.vida = 0; J.queda = 'sombra'; j.morrer(); }
    if (t > 2.6 && J.cam.foco && !A.solta) { A.solta = true; J.cam.foco = null; }
    if (t > 2.85) { s.g.visible = false; this.ataque = null; }
  }
}
