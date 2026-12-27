// A experiência que se vê: bolinhas de luz saltam do inimigo e perseguem quem ganhou, até alcançar. O valor entra quando elas chegam e nunca se perde.
import * as T from 'three';
import { R, clamp, dist, TAU } from './util.js';
const COR = '#7fe8c8', LUZ = '#eafff6';

export class Experiencia {
  constructor(J) { this.J = J; this.l = []; this.g = new T.IcosahedronGeometry(.1, 1); this.mat = new T.MeshBasicMaterial({ color: LUZ }); this.aura = new T.MeshBasicMaterial({ color: COR, transparent: true, opacity: .42, blending: T.AdditiveBlending, depthWrite: false }); }
  /** n de experiência sai daqui. Se foi longe, as bolinhas entram em cena a poucos passos, vindas daquele lado */
  solta(n, x, y, z, dela) {
    n = Math.round(n); if (!(n > 0)) return; const J = this.J, j = J.jog, d = dist(x, z, j.x, j.z), LONGE = 13; if (d > LONGE) { x = j.x + (x - j.x) / d * LONGE; z = j.z + (z - j.z) / d * LONGE; y = j.y + 2.5; }
    const q = Math.min(n, clamp(Math.round(2 + Math.log2(n) * .6), 3, 9)), lote = { falta: q, n }; if (this.l.length > 70) { J.ganhaXp(n, dela); return; }
    for (let i = 0; i < q; i++) { const m = new T.Mesh(this.g, this.mat), a = i / q * TAU + R(), v = R.entre(1.6, 3.4), h = new T.Mesh(this.g, this.aura); h.scale.setScalar(2.3); m.add(h); m.position.set(x, y, z); J.cena.add(m); this.l.push({ m, x, y, z, vx: Math.sin(a) * v, vy: R.entre(3, 5.5), vz: Math.cos(a) * v, t: 0, vai: .32 + i * .05, n: Math.floor(n / q) + (i < n % q ? 1 : 0), lote, dela, p: 0 }); }
  }
  atualizar(dt) {
    const J = this.J, j = J.jog; if (!this.l.length) return;
    for (const q of this.l) {
      q.t += dt; q.m.scale.setScalar(1 + Math.sin(q.t * 11) * .16); if (q.t < q.vai) { q.vy -= 11 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; }
      else { const u = q.t - q.vai, dx = j.x - q.x, dy = j.y + 1 - q.y, dz = j.z - q.z, d = Math.hypot(dx, dy, dz) || 1e-6, passo = (4 + u * 26) * dt; if (d <= passo + .35 || u > 4) { this._chega(q); continue; } /* a curva vem do embalo do salto, que vai se apagando */ const k = Math.exp(-u * 4); q.x += dx / d * passo + q.vx * k * dt; q.y += dy / d * passo; q.z += dz / d * passo + q.vz * k * dt; if ((q.p -= dt) <= 0) { q.p = .045; J.fx.solta(q.x, q.y, q.z, [COR, LUZ], 1, { vel: .15, sobe: .15, tam: .2, vida: .3, grav: 0 }); } }
      q.m.position.set(q.x, q.y, q.z);
    }
    this.l = this.l.filter((q) => !q.fim);
  }
  _chega(q) { const J = this.J, j = J.jog; q.fim = true; q.m.removeFromParent(); if (--q.lote.falta === 0) { J.fx.numero(j.x, j.y + 2.1, j.z, `+${q.lote.n} XP`, 'xp'); J.som.toca('pega', .35); } J.fx.solta(j.x, j.y + 1, j.z, [COR, LUZ], 2, { vel: 1.2, sobe: 1.2, tam: .18, vida: .35 }); const n = q.n; q.n = 0; if (n) J.ganhaXp(n, q.dela); }
  move(x, z) { for (const q of this.l) { q.x += x; q.z += z; } }
  /** antes de salvar: o que está no ar já conta, e as bolinhas seguem só de enfeite */
  acerta() { let n = 0, e = null; for (const q of this.l) { n += q.n; e ||= q.dela; q.n = 0; } if (n) this.J.ganhaXp(n, e); }
  /** trocou de lugar: paga tudo e limpa a cena */
  limpar() { this.acerta(); for (const q of this.l) q.m.removeFromParent(); this.l = []; }
}
