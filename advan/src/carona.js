// Garupa: quem está com um amigo montado sobe atrás e vai junto, no chão e no céu. Quem guia é o dono do bicho; a carona só olha a vista e desce quando quiser.
import { posar } from './anim.js';
import { dampAng, dist, damp } from './util.js';

export class Carona {
  constructor(J) { this.J = J; this.a = null; this.t = 0; this.perdeu = 0; }
  get em() { return !!this.a; }
  get voa() { return !!this.a?.mt?.voa; }
  /** alguém já vai atrás deste amigo? */
  _ocupada(a) { return this.J.companhia.l.some((q) => q !== a && q.gp === a.id && q.junto); }
  /** o amigo montado que está ao alcance, com o bicho no chão e a garupa livre */
  perto() { const J = this.J, j = J.jog; if (this.a || J.monta.em || j.caido || j.nada || J.exp || !J.companhia.l.length) return null; let b = null, m = 3.4; for (const a of J.companhia.l) { if (!a.junto || !a.mt || a.mt.voa || a.caido || a.gp != null) continue; const d = dist(a.x, a.z, j.x, j.z); if (d < m && Math.abs(a.y - j.y) < 2.4 && !this._ocupada(a)) { m = d; b = a; } } return b; }
  oferece(a) { return (a.garupa ||= { texto: `Subir na garupa de ${a.nome}`, ic: 'pata', acao: 'garupa', faz: () => this.sobe(a) }); }
  sobe(a) {
    const J = this.J, j = J.jog; if (this.a || !a?.junto || !a.mt || a.mt.voa || this._ocupada(a)) return; if (j.coleta) j.pararColeta(); j.rola = j.acao = j.disparo = j.salto = null; j.segurar(true); this.a = a; this.t = 0; this.perdeu = 0; this.de = [j.x, j.y, j.z]; j.kx = j.kz = 0; j.agua = 0; J.som.toca('sela', .7); J.inter = null; J.ui.dica(`Na garupa de ${a.nome}. ${J.ent.toque ? 'Toque no botão de ação' : 'Aperte E'} para descer`); J.companhia.t = 0;
  }
  /** o botão de ação enquanto se está atrás */
  get saida() { return this.voa ? (this._pula ||= { texto: 'Pular do bicho', ic: 'pata', acao: 'garupa', faz: () => this.sai() }) : (this._desce ||= { texto: 'Descer da garupa', ic: 'pata', acao: 'garupa', faz: () => this.sai() }); }
  /** desce ao lado; do alto, cai num pedaço de chão limpo e sem se machucar */
  sai(quieto) {
    const J = this.J, j = J.jog, reg = J.reg, a = this.a; if (!a) return; this.a = null; const ry = j.ry, L = (a.M?.lado || .4) + .75; let bom = null;
    for (let d = L; d < 60 && !bom; d += d < 4 ? .8 : 2) for (let i = 0; i < 12 && !bom; i++) { const w = ry - Math.PI / 2 + i * .5236, x = j.x + Math.sin(w) * d, z = j.z + Math.cos(w) * d; if (Math.abs(x) > reg.tam[0] / 2 - 1.5 || Math.abs(z) > reg.tam[1] / 2 - 1.5) continue; if (reg.enterrado(x, z, .45) <= .01 && reg.funda(x, z) < .6 && (!reg.formas || reg.sdf(x, z) < -.4)) bom = [x, z]; }
    const [x, z] = bom || reg.livre(j.x, j.z, .4), y = reg.pisar(x, z, j.y + .4), h = j.y - y; j.hc = null; j.dh = 0; j.vx = j.vz = j.kx = j.kz = 0; j.guardada = null; j.segurar(!!reg.seguro && !J.luta.lutando); j.invul = Math.max(j.invul, 1);
    if (h > 1 || dist(x, z, j.x, j.z) > 3) j.salto = { t: 0, dur: Math.min(1.8, .5 + Math.max(0, h) * .05), de: [j.x, j.y, j.z], ate: [x, y, z], alto: .4 }; else { j.x = x; j.z = z; j.y = y; j._poe(); } J.cam.yaw = J.cam.yaw || 0; J.inter = null; J.monta.espera = .4; J.companhia.t = 0; if (!quieto) J.som.toca('sela', .5);
  }
  /** o lugar atrás de quem guia, na altura em que os dois quadris ficam na mesma sela */
  _banco(P, G, ry, lado, quad, fundo = 1) { const p = G.raiz.position, k = (.4 + (lado || .3) * .25) * fundo, alt = quad * (1 - P.altura / G.altura); return [p.x - Math.sin(ry) * k, p.y + alt + .03, p.z - Math.cos(ry) * k]; }
  _pose(G) { return G.ult?.nome === 'montado' ? G.ult : { nome: 'montado', t: this.J.tempo, k: 0 }; }
  _quad(a) { return a.P.base.quadril[1] * a.P.corpo.scale.y; }

  /** depois que os amigos se mexeram: põe cada carona no seu banco, você inclusive */
  atualizar(dt) {
    const J = this.J, j = J.jog, M = J.monta, C = J.companhia; this.leva = false;
    for (const q of C.l) { if (q.gp == null || !q.junto || !q.P) continue; const eu = q.gp === C.meuId, g = eu ? null : C.l.find((a) => a.id === q.gp); if (eu ? !M.em || !M.M : !g?.mt || !g.junto || !g.P || !g.M) continue; const G = eu ? j.P : g.P, ry = eu ? M.ry : g.mt.r; if (eu) this.leva = true; const [x, y, z] = eu ? this._banco(q.P, G, ry, M.M.lado, M.quad || .8) : this._banco(q.P, G, ry, g.M.lado, this._quad(g)); q.P.raiz.position.set(x, y, z); q.P.raiz.rotation.y = ry; q.x = x; q.z = z; q.y = y; posar(q.P, this._pose(G), dt, 0, J.tempo); q._placa(); }
    const a = this.a; if (!a) return; this.t += dt; if (!J.jogando || j.caido || !C.rede.ligada || !C.l.includes(a)) { this.sai(true); return; } if (J.trocando) return;
    // o amigo mudou de terra por um túnel: vai atrás na mesma hora
    if (!a.junto) { this.perdeu += dt; if (a.o && a.o !== J.reg.id && J.reg.terra && J.reg.vizs?.some((v) => v.id === a.o)) { J.atravessa(a.o); return; } if (this.perdeu > 2.5) this.sai(true); return; }
    if (!a.mt || !a.M) { if ((this.perdeu += dt) > .25) this.sai(true); return; } this.perdeu = 0;
    const [x, y, z] = this._banco(j.P, a.P, a.mt.r, a.M.lado, this._quad(a)), k = Math.min(1, this.t / .32), q = k * k * (3 - 2 * k), p = (n, v) => this.de[n] + (v - this.de[n]) * q, X = k < 1 ? p(0, x) : x, Y = k < 1 ? p(1, y) + Math.sin(k * Math.PI) * .35 : y, Z = k < 1 ? p(2, z) : z, v = dt > 0 ? dist(X, Z, j.x, j.z) / dt : 0;
    this.v = damp(this.v || 0, Math.min(v, 30), 4, dt); j.x = X; j.z = Z; j.y = Y; j.ry = a.mt.r; j.vx = j.vz = 0; j.hc = null; j.dh = 0; j.nada = false; j.agua = 0; j.P.raiz.position.set(X, Y, Z); j.P.raiz.rotation.y = j.ry; j.P.raiz.visible = !j.escondido; posar(j.P, this._pose(a.P), dt, 0, J.tempo); if (!document.pointerLockElement && J.cam.solta < 0 && this.v > 1.5 && !J.parado) J.cam.yaw = dampAng(J.cam.yaw, j.ry, 1.1, dt);
  }
}
