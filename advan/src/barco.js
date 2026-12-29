// O barco da União: quem pilota é você. Sai de Porto Bruma e só ele chega à ilha que não está no mapa.
import * as T from 'three';
import { Montador, cx, cxb, cil, esf, ico, tor, mecha } from './mundo.js';
import { bandeira, OURO } from './uniao.js';
import { matCena } from './toon.js';
import { posar } from './anim.js';
import { ROTA_MAR } from './lugares.js';
import { MAR } from './terra.js';
import { R as A, clamp, damp, dampAng, dist } from './util.js';

const S = Math.sin, C = Math.cos, PI = Math.PI, MAX = 15, giro = (a) => Math.atan2(S(a), C(a));
/** o barco inteiro, com a proa para +z e a água em y = 0 */
export function modelo() {
  const m = new Montador(), g = new T.Group(), M = '#7a4f34', M2 = '#a8794c', N = 11;
  for (let i = 0; i < N; i++) { const t = (i + .5) / N, z = (t - .5) * 8.4, w = 1.36 * Math.sqrt(Math.max(0, 1 - Math.max(0, t - .45) ** 2 * 3.2)) * (t < .12 ? .86 : 1), y = Math.max(0, t - .6) ** 2 * 3.4; m.add(cxb(), i % 2 ? M : '#82573a', { y: -.62 + y * .4, z, sx: w * 1.5, sz: 8.4 / N + .02, sy: .95 }); m.add(cx(), M2, { y: .36 + y * .4, z, sx: w * 1.7, sy: .08, sz: 8.4 / N + .02 }, 0, false); for (const s of [-1, 1]) { m.add(cxb(), i % 2 ? '#8a5c3c' : M, { x: s * w, y: -.2 + y * .5, z, sx: .16, sz: 8.4 / N + .02, sy: 1.05 + y * .5 }); m.add(cxb(), OURO, { x: s * w, y: .84 + y, z, sx: .24, sz: 8.4 / N + .02, sy: .1 }); m.add(cx(), '#2f3f6a', { x: s * (w + .09), y: .52 + y * .8, z, sx: .03, sy: .26, sz: 8.4 / N + .02 }, 0, false); } }
  m.add(mecha([[0, .1, 3.9], [0, .9, 4.5], [0, 1.9, 4.8], [0, 2.4, 4.4]], .2, .26, { ponta: .3, barriga: 0, lados: 7 }), M); m.add(ico(1), '#6fc3ff', { y: 2.5, z: 4.4, s: .2 }, 0, false); m.add(tor(.2, 5, 12), OURO, { y: 2.5, z: 4.4, s: .22 });
  m.add(cxb(), M, { y: -.3, z: -4.2, sx: 2.2, sz: .18, sy: 1.5 }); m.add(cxb(), M2, { y: .4, z: -3.2, sx: 1.9, sz: .5, sy: .46 }); m.add(cxb(), M2, { y: .4, z: 2, sx: 1.7, sz: .4, sy: .42 });
  m.add(cil(.7, 1, 9), '#5a3f2c', { y: .3, z: .7, sx: .13, sz: .13, sy: 7.2 }); m.add(cil(1, 1, 7), '#5a3f2c', { y: 1.8, z: .62, x: -.02, rx: -PI / 2, sx: .07, sz: .07, sy: 3.4 }); m.add(esf(8, 6), OURO, { y: 7.6, z: .7, s: .16 });
  m.add(cxb(), '#7a5a3e', { x: .55, y: .4, z: 2.9, sx: .6, sz: .5, sy: .5 }); m.add(cil(1, 1, 10), '#8a6242', { x: -.5, y: .4, z: 2.9, sx: .3, sz: .3, sy: .6 }); m.add(cxb(), '#3a3a46', { x: .8, y: .9, z: -4.1, sx: .1, sz: .1, sy: .9 }); m.add(ico(1), '#ffdf9a', { x: .8, y: 1.95, z: -4.1, s: .2 }, 0, false);
  const casco = m.malha(matCena); g.add(casco);
  // a vela gira na verga e estufa com o vento
  const v = new Montador(); v.add(cil(1, 1, 7), '#5a3f2c', { y: 6.6, rz: PI / 2, x: 1.9, sx: .08, sz: .08, sy: 3.8 }); for (let i = 0; i < 6; i++) { const y = 6.4 - i * .72, q = S((i + .5) / 6 * PI) * .6; v.add(cx(), i === 0 || i === 5 ? '#2f3f6a' : '#f4e8cc', { y: y - .34, z: q, rx: (i - 2.5) * -.16, sx: 3.6 - i * .06, sy: .78, sz: .05 }); } bandeira(v, 0, 5.6, .72, .62, 0); const vela = v.malha(matCena); vela.position.z = .78; g.add(vela); g.vela = vela;
  const l = new Montador(); l.add(cxb(), M2, { y: -.9, z: -.1, sx: .1, sz: .5, sy: 1.8 }); l.add(cil(1, 1, 6), '#5a3f2c', { y: .92, z: 0, rx: PI / 2, sx: .06, sz: .06, sy: 1.1 }); const leme = l.malha(matCena); leme.position.set(0, 0, -4.35); g.add(leme); g.leme = leme; g.rotation.order = 'YXZ'; return g;
}
/** o barco amarrado num píer. px, pz: onde a pessoa pisa para embarcar. Só aparece para quem recebeu o pedido da Cúpula */
export function amarra(R, x, z, ry, px, pz) { const g = (R.barco = modelo()); g.position.set(x, MAR, z); g.rotation.y = ry; g.visible = false; g.lugar = [x, z, ry]; R.grupo.add(g); R.pontos.barco = { x: px, z: pz, ry }; R.interage({ id: 'barco', x: px, z: pz, texto: 'Subir no barco', acao: 'barco', raio: 3.2, se: () => g.visible }); }

export class Barco {
  constructor(J) { this.J = J; this.em = false; this.v = 0; this.t = 0; }
  /** quem pode usar: a ilha já foi contada */
  get pode() { return !!this.J.S?.flags.ilha; }
  /** embarca no píer da região em que está */
  embarca() {
    const J = this.J, j = J.jog, R = J.reg; if (this.em || !R.barco || !this.pode) return; if (J.monta.em) J.monta.descer(true); if (j.coleta) j.pararColeta(); j.rola = j.acao = j.disparo = j.salto = null; j.segurar(true); J.monta.some(); this.g ||= modelo(); if (!this.g.parent) J.cena.add(this.g); this.g.visible = true;
    const [x, z, ry] = R.barco.lugar; this.em = true; this.v = 0; this.t = 0; this.solta = false; this.de = [j.x, j.y, j.z]; j.x = x; j.z = z; j.ry = ry; j.kx = j.kz = 0; j.agua = 0; j.nada = false; J.S.flags.noBarco = R.id; R.barco.visible = false; J.som.toca('madeira', .8); J.som.toca('sela', .5); J.inter = null; J.cam.yaw = ry; J.ui.dica(J.ent.toque ? 'Você pilota: o analógico dá o rumo e o vento faz o resto' : 'Você pilota: as teclas dão o rumo e o vento faz o resto'); J.grava();
  }
  /** o píer que está ao alcance */
  perto() { const J = this.J, j = J.jog, b = J.reg.barco; return b && this.solta && dist(j.x, j.z, b.lugar[0], b.lugar[1]) < 13 ? b : null; }
  get saida() { return this.perto() ? (this._atraca ||= { texto: 'Atracar', ic: 'pata', acao: 'garupa', faz: () => this.atraca() }) : null; }
  atraca() { const J = this.J, j = J.jog, p = J.reg.pontos.barco; if (!p) return; this.sai(); j.x = p.x; j.z = p.z; j.y = J.reg.pisar(p.x, p.z, 4); j.hc = null; j.dh = 0; j.vx = j.vz = 0; j.guardada = null; j.segurar(!!J.reg.seguro); j._poe(); J.monta.espera = .4; J.som.toca('madeira', .9); J.fx.solta(j.x, MAR + .2, j.z, ['#dff2f4', '#a9cdd4'], 16, { vel: 2.4, sobe: 3, forma: 4, tam: .16, vida: .6 }); J.grava(); J.partida.voltou(); }
  sai() { this.em = false; this.v = 0; if (this.g) this.g.visible = false; delete this.J.S.flags.noBarco; this.J.inter = null; }
  /** o casco cabe aqui? fundo bastante, sem píer, navio nem pedra */
  _cabe(x, z, ry) { const R = this.J.reg; for (const k of [3.6, 0, -3.4]) { const X = x + S(ry) * k, Z = z + C(ry) * k; if (R.alt(X, Z) > MAR - .75 || R.naPonte(X, Z) || R.enterrado(X, Z, 1.25, MAR) > .05) return false; } return true; }
  /** no quadro do jogador. true: o corpo já foi posto no lugar */
  comJogador(dt) {
    if (!this.em) return false; const J = this.J, j = J.jog, t0 = J.reg.terra; if (!t0 || !J.jogando || j.caido) { this.sai(); return false; } this.t += dt; const m = J.parado ? { x: 0, y: 0 } : J.ent.mov, l = Math.min(1, Math.hypot(m.x, m.y));
    let quer = 0; if (l > .12) { const a = J.cam.yaw + Math.atan2(-m.x, -m.y), d = giro(a - j.ry), g = (.55 + .55 * clamp(this.v / 5, 0, 1)) * dt; this.vira = damp(this.vira || 0, clamp(d * 1.6, -1, 1), 5, dt); j.ry += clamp(d, -g, g); quer = MAX * l * clamp(C(d) * .8 + .35, .22, 1); } else this.vira = damp(this.vira || 0, 0, 4, dt);
    this.v = damp(this.v, quer, quer > this.v ? .55 : .7, dt); let x = j.x + S(j.ry) * this.v * dt, z = j.z + C(j.ry) * this.v * dt, bate = false;
    if (!this._cabe(x, z, j.ry)) { // encostou: escorrega pelo lado em vez de encalhar
      bate = true; let b = null; if (this._cabe(j.x, j.z, j.ry)) { for (const o of [.4, -.4, .8, -.8, 1.2, -1.2, 1.5, -1.5]) { const w = j.ry + o * (this.lado || 1), d = Math.max(.6, this.v * C(o)) * dt, X = j.x + S(w) * d, Z = j.z + C(w) * d; if (this._cabe(X, Z, j.ry)) { b = [X, Z]; if (o < 0) this.lado = -(this.lado || 1); j.ry += clamp(o * (o < 0 ? -this.lado : this.lado || 1), -.5, .5) * dt * 1.4; break; } } } else for (let k = .3; k < 4 && !b; k += .4) for (let i = 0; i < 12 && !b; i++) { const w = i * .5236, X = j.x + S(w) * k, Z = j.z + C(w) * k; if (this._cabe(X, Z, j.ry)) b = [X, Z]; }
      [x, z] = b || [j.x, j.z]; if (this.v > 5) { J.som.toca('madeira', .7); J.fx.treme(.12); } this.v = damp(this.v, Math.min(this.v, 4), 5, dt);
    }
    const X = x + t0.x, Z = z + t0.z, Q = ROTA_MAR, nx = clamp(X, Q.x0, Q.x1), nz = clamp(Z, Q.z0, Q.z1); if (nx !== X || nz !== Z) { this.v *= Math.exp(-3 * dt); if (!(this.avisou > J.tempo - 9)) { this.avisou = J.tempo; J.ui.dica('O nevoeiro fecha o caminho. A corrente leva o barco de volta'); } } x = nx - t0.x; z = nz - t0.z;
    if (!this.solta && dist(x, z, ...(J.reg.barco?.lugar || [1e5, 0])) > 15) this.solta = true; const t = J.tempo, on = S(X * .11 + t * 1.3) * .09 + S(Z * .07 - t * .9) * .11, k = clamp(this.v / MAX, 0, 1); j.x = x; j.z = z; j.vx = j.vz = 0; j.nada = false; j.agua = 0; j.hc = null; j.dh = 0;
    const g = this.g, y = MAR + on, pit = -k * .06 + S(t * 1.1 + X * .05) * .025, rol = -(this.vira || 0) * .1 * (.3 + k) + S(t * .8) * .03; g.position.set(x, y, z); g.rotation.set(pit, j.ry, rol); g.leme.rotation.y = -(this.vira || 0) * .5; g.vela.rotation.y = clamp(S(t * .3) * .2 + (this.vira || 0) * .35, -.6, .6); g.vela.scale.z = .35 + .8 * k + S(t * 5) * .03;
    // sentado no banco de trás, com a mão no leme
    const e = -3.05, ps = g.localToWorld(new T.Vector3(0, .36, e)); g.updateMatrixWorld(); g.localToWorld(ps.set(0, .36, e)); j.y = ps.y; j.P.raiz.position.copy(ps); j.P.raiz.rotation.y = j.ry; j.P.raiz.visible = !j.escondido; posar(j.P, { nome: 'sentado', t, h: .5 / j.P.corpo.scale.y }, dt, 0, t);
    if (dt && this.v > 1.5) { this.esp = (this.esp || 0) - dt * this.v; if (this.esp < 0) { this.esp = 1.5; for (const s of [-1, 1]) { const a = 2.6, c = 1.3; J.fx.solta(x + S(j.ry) * a + C(j.ry) * s * c, MAR + .1, z + C(j.ry) * a - S(j.ry) * s * c, ['#ffffff', '#dff2f4', '#a9cdd4'], 3 + Math.round(k * 4), { vel: 1.2 + k * 2, sobe: 1 + k * 2, forma: 4, tam: .16, vida: .7, grav: 6, espalha: .4 }); } J.fx.anel(x - S(j.ry) * 4.4, MAR + .03, z - C(j.ry) * 4.4, 1.3 + k, '#bcd9df', '#eef8fa', 1.6); if (A() < .25) J.som.toca('espirro', .1 + k * .1); } }
    if (!document.pointerLockElement && J.cam.solta < 0 && this.v > 1 && !J.parado) J.cam.yaw = dampAng(J.cam.yaw, j.ry, .9, dt); if (bate && !this.solta && !this.dica && this.t > 2) { this.dica = true; J.ui.dica('Aponte para o mar aberto, a oeste'); } return true;
  }
  /** mostra o barco amarrado em cada píer e balança */
  atualizar() { const J = this.J, S0 = this.pode && !this.em, t = J.tempo; for (const R of [J.reg, ...(J.reg.vizs || []).map((v) => v.reg)]) if (R?.barco) { R.barco.visible = S0; if (R.barco.visible) { R.barco.position.y = MAR + S(t * 1.2) * .06; R.barco.rotation.z = S(t * .9) * .03; } } }
}
