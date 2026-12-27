// A casa viva: sentar e deitar nos móveis, bichos soltos pelos cômodos e quem mora com você cheio de carinho.
import { posar } from './anim.js';
import { acha } from './planta.js';
import { LAR } from './falas_lar.js';
import { PAR } from './falas_par.js';
import { semRepetir as de } from './memfala.js';
import { MOVEIS } from './moveis.js';
import { ASSENTO, CAMAS, encaixe } from './lar_moveis.js';
import { R, dist, damp, dampAng, clamp } from './util.js';

const QT = Math.PI / 2, ROSA = ['#e8607a', '#ffb0c0'];
/** ponto do móvel em volta dele mesmo: lado e frente */
const ponto = (m, lx, lz) => { const s = Math.sin(m.ry * QT), c = Math.cos(m.ry * QT); return [m.x + c * lx + s * lz, m.z - s * lx + c * lz]; };

/** um pedaço da busca de caminho por quadro. undefined: ainda pensando. null: não há caminho */
const pensa = (b) => { const f = performance.now() + 1.5; let n; do n = b.next(); while (!n.done && performance.now() < f); return n.done ? n.value || null : undefined; };

export class Lar {
  constructor(J) { this.J = J; this.zera(); }
  zera() { this.as = null; this.ab = null; this.ato = null; this.quieto = 0; this.cd = { abraco: 5, mimo: 6, senta: 14 }; this.tp = 1; this.vez = 0; }
  get emCasa() { return this.J.reg?.id === 'casa' && !!this.J.reg.comodos; }
  get par() { const J = this.J, id = J.S?.conjuge; return id ? J.gente.l.find((g) => g.id === id) : null; }

  /* ---------- você: sentar, deitar, abraçar ---------- */
  /** os lugares de um móvel: { m, tipo, k, x, z, ry, h, y } */
  lugares(m) {
    const A = ASSENTO[m.tipo], C = CAMAS[m.tipo]; if (A) return (A.l || [0]).map((lx, k) => { const [x, z] = ponto(m, lx, A.z); return { m, tipo: 'sentado', k, lx, x, z, ry: m.ry * QT, h: A.h, y: 0 }; });
    if (C) return C.l.map((lx, k) => ({ m, tipo: 'deitado', k, lx, x: m.x, z: m.z, ry: m.ry * QT + (C.gira ? QT : 0), y: C.y })); return [];
  }
  /** onde fica o corpo: deitado, a origem é o pé, então recua pela altura da pessoa */
  _corpo(L, P) { const k = L.lx * (1 - .34 * (this.junta || 0)); if (L.tipo === 'sentado') return ponto(L.m, k, encaixe(L.m.tipo, L.h, P)); const f = P.altura * .5 - .1, s = Math.sin(L.ry), c = Math.cos(L.ry); return [L.x + s * f + c * k, L.z + c * f - s * k]; }
  usa(m) { const J = this.J, j = J.jog, l = this.lugares(m).filter((q) => !this._tomado(q)); if (!l.length) { J.ui.dica('Já tem gente aí'); return; } l.sort((a, b) => dist(a.x + Math.cos(a.ry) * (a.tipo === 'deitado' ? a.lx : 0), a.z, j.x, j.z) - dist(b.x + Math.cos(b.ry) * (b.tipo === 'deitado' ? b.lx : 0), b.z, j.x, j.z)); this.levanta(true); this.as = l[0]; this._armas(false); J.som.toca('fecha', .3); this.quieto = 0; this.cd.abraco = Math.min(this.cd.abraco, R.entre(3, 7)); j.vx = j.vz = 0; j.coleta = null; }
  _tomado(q) { if (this.J.companhia.l.some((a) => a.junto && /^(sentado|deitado|aninha|conchinha)$/.test(a.P?.ult?.nome) && dist(a.x, a.z, ...this._corpo(q, a.P)) < .5)) return true; const o = this.ato?.L, g = this.par; return (o && o.m === q.m && o.k === q.k) || (q.tipo === 'deitado' && g?.noite === 'dorme' && q.k === 1 && dist(g.x, g.z, q.m.x, q.m.z) < 2.2); }
  _armas(v) { for (const a of this.J.jog.armas || []) a.visible = v; }
  /** volta a ficar de pé num chão livre na frente do móvel */
  levanta(ja) {
    const J = this.J, j = J.jog; if (this.ab) { this.ab = null; if (this.ato?.k === 'abraco') this._fim(); } const L = this.as; if (!L) return; this.as = null; this._armas(true); const d = MOVEIS[L.m.tipo], lado = L.tipo === 'deitado', [x, z] = lado ? (CAMAS[L.m.tipo].gira ? ponto(L.m, 0, d.t[1] / 2 + .45) : ponto(L.m, (L.lx < 0 ? -1 : 1) * (d.t[0] / 2 + .45), .2)) : ponto(L.m, L.lx || 0, d.t[1] / 2 + .4); j.por(x, z, lado ? L.ry : L.m.ry * QT); if (this.ato?.k === 'abraco') this._fim(); if (!ja) this.quieto = 0;
  }
  /** a pose de quem está sentado, deitado ou abraçado */
  pose() { const L = this.as, a = this.ab, t = this.J.tempo; if (L) return a ? { nome: L.tipo === 'sentado' ? a.pose || 'sentado' : 'deitado', t, h: L.h / this.J.jog.P.corpo.scale.y, lado: a.lado || 0 } : { nome: L.tipo, t, h: L.h && L.h / this.J.jog.P.corpo.scale.y }; return a ? { nome: 'abraco', t, lado: 1 } : null; }
  /** chamado no quadro do jogador. true: o corpo já foi posto no lugar */
  comJogador(dt) {
    const J = this.J, j = J.jog; if (!this.as && !this.ab) return false; const m = J.parado ? { x: 0, y: 0 } : J.ent.mov;
    if (Math.hypot(m.x, m.y) > .3 || j.acao || j.rola || j.disparo || j.coleta || j.caido || !this.emCasa) { this.levanta(); return false; }
    this._poe(dt); return true;
  }
  _poe(dt) { const J = this.J, j = J.jog, L = this.as; j.vx = j.vz = 0; if (L) { [j.x, j.z] = this._corpo(L, j.P); j.ry = L.ry; j.y = J.reg.pisar(j.x, j.z, -1) + (L.tipo === 'deitado' ? L.y : 0); } posar(j.P, this.pose(), dt, 0, J.tempo); j._poe(); }

  /* ---------- quem mora com você ---------- */
  diz(g, k, pet) { const l = LAR[g.id]?.[k]; if (l) this.J.baloes.diz(g, de(l).replaceAll('{pet}', pet || ''), 'fala', { comigo: true, t: 4.5, sit: k }); }
  coracoes(x, y, z, n = 7) { this.J.fx.solta(x, y, z, ROSA, n, { forma: 5, sobe: 1.6, vel: .6, grav: 0, tam: .26, vida: 1.3 }); }
  /** solta quem estava no meio de um carinho e devolve a pessoa à rotina */
  larga(g) { if (this.ato?.g === g) this._fim(); }
  _fim() {
    const A = this.ato; if (!A) return; this.ato = null; this.ab = null; const g = A.g, J = this.J; g.lar = false; if (A.pet) A.pet.seg = 0; if (A.antes) { Object.assign(g, A.antes); this._devolve(g); return; }
    g.pose = 'parado'; g.banco = undefined; g.vai = g.olha = null; g.trilha = []; g.espera = R.entre(2, 5); g.hx = g.hz = null; if (A.fase === 'faz' && J.gente.l.includes(g)) { [g.x, g.z] = J.reg.livre(A.volta?.[0] ?? g.x, A.volta?.[1] ?? g.z, .32); } if (g.parceiro) { const p = J.parceiro; p.x = g.x; p.z = g.z; p.ry = g.ry; p.rota = null; } this._devolve(g);
  }
  /** o caderno, o violino e o martelo ficam guardados enquanto a pessoa abraça, senta ou faz carinho */
  _guarda(g) { if (g.obj) this.J.gente._objeto(g, null); if (g.noite && !g.semArma) { g.semArma = true; this.J.gente._arma(g); } }
  /** quem estava acordado de noite volta ao que fazia, com o objeto dele na mão */
  _devolve(g) { const N = g.noite === 'faz' && PAR[g.id]?.noite; if (!N || !this.J.gente.l.includes(g)) return; g.pose = N.pose || 'bracos'; g.anda = false; g.quieto = true; this.J.gente._objeto(g, N.obj); if (g.pose === 'martelar') { g.semArma = false; this.J.gente._arma(g); } }
  _comeca(g, k, x, z, o = {}) { this._fim(); this._guarda(g); this.ato = { g, k, fase: 'vai', t: 0, busca: this.J.reg.busca([g.x, g.z], [x, z], .3, 20000), preso: 0, fx: x, fz: z, ...o }; g.lar = true; g.vai = null; g.f ||= 0; return true; }
  /** lugar de pé, ao alcance do braço de quem recebe o abraço */
  _aoLado(x, z, d, ry) { const reg = this.J.reg; let b = null, m = 9; for (let i = 0; i < 16; i++) { const a = ry + i * Math.PI / 8, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d; if (reg.enterrado(px, pz, .24) > .02 || acha(reg.comodos, px, pz) !== acha(reg.comodos, x, z)) continue; const n = Math.abs(Math.sin((a - ry) / 2)) * .6 + dist(px, pz, this.par.x, this.par.z) * .08; if (n < m) { m = n; b = [px, pz]; } } return b; }
  abraca(g, pedi) {
    const J = this.J, j = J.jog, L = this.as; if (this.ab || (this.ato && this.ato.k === 'abraco')) return false;
    if (L) {
      const livre = this.lugares(L.m).find((q) => q.k !== L.k && !(g.noite === 'dorme' && L.tipo === 'deitado')); if (g.noite === 'dorme') { if (L.tipo !== 'deitado' || dist(g.x, g.z, L.m.x, L.m.z) > 2.2) return false; this._fim(); this.ato = { g, k: 'abraco', fase: 'faz', t: 0, dur: R.entre(9, 14), L: this.lugares(L.m)[1], antes: { pose: g.pose, x: g.x, z: g.z, ry: g.ry }, mudo: true }; g.lar = true; this._guarda(g); this._chega(); return true; }
      if (this.ato?.k === 'senta' && this.ato.fase === 'faz' && this.ato.L.m === L.m) { const A = this.ato; A.k = 'abraco'; A.t = 0; A.dur = R.entre(7, 12); this._chega(); return true; }
      if (livre) { const d = MOVEIS[L.m.tipo], [x, z] = livre.tipo === 'deitado' ? ponto(L.m, Math.sign(livre.lx || 1) * (d.t[0] / 2 + .4), .2) : ponto(L.m, livre.lx, d.t[1] / 2 + .38), q = J.reg.livre(x, z, .3); return this._comeca(g, 'abraco', ...q, { L: livre, volta: q, dur: R.entre(8, 14) }); }
      const [x, z] = L.tipo === 'deitado' ? [L.m.x, L.m.z] : [L.x, L.z], r = MOVEIS[L.m.tipo].t, p = this._aoLado(x, z, L.tipo === 'deitado' ? Math.min(...r) / 2 + .34 : Math.max(...r) / 2 + .2, L.ry + (L.tipo === 'deitado' ? QT : Math.PI * .6)); return !!p && this._comeca(g, 'abraco', ...p, { dur: R.entre(5, 8), curva: true });
    }
    const p = this._aoLado(j.x, j.z, .44, Math.atan2(g.x - j.x, g.z - j.z)); return !!p && this._comeca(g, 'abraco', ...p, { dur: pedi ? 4.5 : R.entre(4, 6), depe: true });
  }
  /** o abraço, o carinho ou o assento começou */
  _chega() {
    const J = this.J, A = this.ato, g = A.g, j = J.jog, S = J.S; A.fase = 'faz'; A.t = 0; g.hx = g.hz = null;
    if (A.k === 'abraco') { const L = A.L, lado = L ? (L.lx > this.as.lx ? 1 : -1) : 0; this.ab = { g, lado, pose: L ? 'aninha' : 'sentado' }; if (A.depe) { j.ry = Math.atan2(g.x - j.x, g.z - j.z); g.ry = j.ry + Math.PI; this.ab.pose = 'abraco'; } A.lado = -lado; g.P.expressao('feliz'); j.P.expressao('feliz'); j.tExp = 3; this.cd.abraco = R.entre(50, 110); J.som.toca('presente', .4); this.coracoes(j.x, j.y + (this.as ? 1.2 : 1.8), j.z, 9); if (!A.mudo) this.diz(g, 'abraco'); if (!S.flags['bj' + S.dia]) { S.flags['bj' + S.dia] = 1; j.efeitos.push({ dano: .1, vel: .06, t: 240, nome: 'carinho' }); j.refaz(); J.ui.dica('Coração quente: +10% de dano e +6% de velocidade por um tempo'); } }
    else if (A.k === 'mimo') { const c = A.pet; c.seg = A.dur + .6; c.olha = g; g.P.expressao('feliz'); this.cd.mimo = R.entre(35, 80); this.diz(g, 'mimo', c.p.nome); }
    else if (A.k === 'senta') { this.cd.senta = R.entre(60, 120); if (this.as?.m === A.L.m) this.diz(g, 'senta'); }
  }
  /** um passo do que a pessoa está fazendo */
  _passo(dt) {
    const J = this.J, A = this.ato, g = A.g, reg = J.reg, j = J.jog, r = g.P.raiz; let an = { nome: 'parado', t: g.t }, vel = 0, y = reg.pisar(g.x, g.z); g.t += dt; r.visible = true; if (g.falando) { if (A.fase === 'vai') { this._fim(); return; } } else A.t += dt;
    if (A.fase === 'vai') {
      const alvo = A.pet || (A.k === 'abraco' ? j : null); if (alvo && dist(alvo.x, alvo.z, A.ax ??= alvo.x, A.az ??= alvo.z) > (A.pet ? .5 : .25) || A.t > 16 || A.preso > 1.6) { this._fim(); return; } if (A.pet) A.pet.seg = 1; if (A.busca) { const c = pensa(A.busca); if (c === null) { this._fim(); return; } if (c) { A.trilha = c.slice(1); A.busca = null; } } const p = A.trilha?.[0];
      if (A.busca) g.ry = dampAng(g.ry, Math.atan2(A.fx - g.x, A.fz - g.z), 4, dt); else if (!p) { this._chega(); return; } else { const d = dist(...p, g.x, g.z); if (d < (A.trilha.length > 1 ? .28 : .07)) A.trilha.shift(); else { const a = Math.atan2(p[0] - g.x, p[1] - g.z), v = Math.min(1.5, d / Math.max(dt, .001)), ox = g.x, oz = g.z; g.ry = dampAng(g.ry, a, 8, dt); [g.x, g.z] = reg.mover(g.x, g.z, Math.sin(a) * v * dt, Math.cos(a) * v * dt, .24); if (dist(ox, oz, g.x, g.z) < v * dt * .3) A.preso += dt; vel = 1.5; an = { nome: 'andar', t: g.f = (g.f || 0) + dt * 5.6 }; } }
    } else if (A.k === 'mimo') { const c = A.pet; g.ry = dampAng(g.ry, Math.atan2(c.x - g.x, c.z - g.z), 7, dt); an = { nome: 'afago', t: A.t, h: c.M.altura }; if ((A.co = (A.co || 0) - dt) < 0) { A.co = 1.1; this.coracoes(c.x, y + c.M.altura + .15, c.z, 3); } }
    else if (A.L) { const L = A.L; if (!A.antes) { [g.x, g.z] = this._corpo(L, g.P); g.ry = L.ry; } y = reg.pisar(g.x, g.z, -1) + L.y; const h = L.h && L.h / g.P.corpo.scale.y; an = A.k === 'abraco' ? { nome: L.tipo === 'deitado' ? 'conchinha' : 'aninha', t: g.t, h, lado: A.lado } : { nome: 'sentado', t: g.t, h }; }
    else { const x = this.as ? this._peito() : [j.x, j.z]; g.ry = dampAng(g.ry, Math.atan2(x[0] - g.x, x[1] - g.z), 9, dt); an = { nome: A.curva ? 'debruca' : 'abraco', t: g.t, lado: -1 }; }
    r.position.set(g.x, y, g.z); r.rotation.y = g.ry; posar(g.P, an, dt, vel, g.t); if (A.fase === 'faz' && !g.falando) { if (A.k === 'abraco') { if (!this.ab) { this._fim(); return; } if ((A.co = (A.co ?? 1.6) - dt) < 0) { A.co = 1.9; this.coracoes((g.x + j.x) / 2, y + (A.L?.tipo === 'deitado' ? .6 : this.as ? 1.3 : 1.8), (g.z + j.z) / 2, 2); } } if (A.t > A.dur) { if (A.k === 'abraco' && A.L?.tipo === 'sentado' && this.as) { this.ab = null; A.k = 'senta'; A.t = 0; A.dur = R.entre(15, 30); } else { this.ab = null; g.P.expressao('normal'); this._fim(); } } }
  }
  /** onde está o peito de quem está deitado ou sentado */
  _peito() { const L = this.as, j = this.J.jog; if (L.tipo === 'sentado') return [L.x, L.z]; const f = j.P.altura * .72; return [j.x - Math.sin(L.ry) * f, j.z - Math.cos(L.ry) * f]; }
  /** escolhe o que fazer agora */
  _pensa(g) {
    const J = this.J, j = J.jog, reg = J.reg, c = this.cd, aqui = acha(reg.comodos, g.x, g.z), junto = acha(reg.comodos, j.x, j.z) === aqui, parado = this.as ? this.quieto > 4 : this.quieto > 13; if (g.ida || g.falando || g.fixoCena) return;
    if (parado && c.abraco <= 0 && (junto || R() < .4) && R() < (this.as ? .4 : .25) && this.abraca(g)) return; if (g.noite) return;
    if (c.mimo <= 0) { const l = this._bichos().filter((b) => dist(b.x, b.z, g.x, g.z) < 2.6 && acha(reg.comodos, b.x, b.z) === aqui); if (l.length && R() < .5) { const b = R.de(l), p = this._aoLado(b.x, b.z, b.M.r + .5, Math.atan2(g.x - b.x, g.z - b.z)); if (p && this._comeca(g, 'mimo', ...p, { pet: b, dur: R.entre(3, 5) })) return; } }
    if (c.senta <= 0 && !g.parceiro && R() < .15) { const l = (reg.moveis || []).filter((q) => ASSENTO[q.mv.tipo] && acha(reg.comodos, q.mv.x, q.mv.z) === (junto ? aqui : acha(reg.comodos, q.mv.x, q.mv.z))).flatMap((q) => this.lugares(q.mv)).filter((q) => !(this.as?.m === q.m && this.as.k === q.k)); if (!l.length) return; const L = l.find((q) => this.as?.m === q.m) || R.de(l), d = MOVEIS[L.m.tipo], q = reg.livre(...ponto(L.m, L.lx || 0, d.t[1] / 2 + .38), .3); this._comeca(g, 'senta', ...q, { L, volta: q, dur: R.entre(14, 34) }); }
  }
  _bichos() { const M = this.J.monta, l = [...M.casa]; if (M.M && !M.em && M.pet && M.estado === 'segue') { const f = this._seg ||= {}; f.x = M.x; f.z = M.z; f.M = M.M; f.p = M.pet; Object.defineProperty(f, 'seg', { configurable: true, get: () => M.mimo || 0, set: (v) => { M.mimo = v; } }); l.push(f); } return l; }

  atualizar(dt) {
    const J = this.J, j = J.jog; if (!this.emCasa || !J.jogando || J.trocando || J.cinema) { if (this.as || this.ab || this.ato) { this.levanta(true); this._fim(); } if (!this.emCasa) this.zera(); return; } if (!dt) return;
    this.junta = damp(this.junta || 0, this.ab && this.ato?.L ? 1 : 0, 4, dt); if (this.as && !J.reg.moveis?.some((q) => q.mv === this.as.m)) this.levanta(true); if ((this.as || this.ab) && J.parado) this._poe(0); const g = this.par; for (const k of Object.keys(this.cd)) this.cd[k] -= dt; this.quieto = Math.hypot(j.vx || 0, j.vz || 0) > .3 || j.coleta || j.acao || J.parado ? 0 : this.quieto + dt;
    if (this.ato && !J.gente.l.includes(this.ato.g)) { this.ato = null; this.ab = null; } if (this.ato) { this._passo(dt); return; } if (!g || J.parado || J.ui.falaEl) return; if ((this.tp -= dt) < 0) { this.tp = .5; this._pensa(g); }
  }

  /* ---------- os bichos soltos ---------- */
  /** o bicho mais perto que aceita carinho */
  pertinho() { const J = this.J, j = J.jog; if (!this.emCasa || j.coleta) return null; let b = null, m = 9; for (const c of J.monta.casa) { const d = dist(c.x, c.z, j.x, j.z) - c.M.r; if (d < 1 && d < m && !(c.seg > 0 && c.olha !== j)) { m = d; b = c; } } return b; }
  afaga(c) { const J = this.J, j = J.jog; if (this.as) this.levanta(); c.seg = 2.4; c.olha = j; c.nome = null; j.colher({ x: c.x, z: c.z, anim: 'afago', alto: c.M.altura, dur: 1.7, fim: () => J.monta.ganhouMimo(c.p, c.x, J.reg.pisar(c.x, c.z) + c.M.altura, c.z) }); }
  _vai(c, x, z, o = {}) { const reg = this.J.reg, r = clamp(c.M.r, .16, .34), p = reg.livre(x, z, r); c.busca = reg.busca([c.x, c.z], p, r, 9000); c.trilha = null; c.v = o.v || .9; c.depois = o.depois || null; c.t = o.t ?? R.entre(2, 7); c.preso = 0; c.nome = null; return true; }
  /** um canto só dele: o ponto livre mais longe de onde os outros estão ou vão estar */
  canto(c, perto = false) {
    const J = this.J, reg = J.reg, C = reg.comodos, eu = acha(C, c.x, c.z), outros = J.monta.casa.filter((o) => o !== c), soma = C.reduce((s, r) => s + r.l * r.p, 0); let b = null, m = -1;
    for (let i = 0; i < 16; i++) { let v = R() * soma, r = C.find((q) => (v -= q.l * q.p) < 0) || C[0]; if (perto && i % 2 && eu) r = eu; const x = r.x + R.entre(-.5, .5) * Math.max(0, r.l - 1.3), z = r.z + R.entre(-.5, .5) * Math.max(0, r.p - 1.3); if (reg.enterrado(x, z, .3) > .02) continue; let d = 7; for (const o of outros) d = Math.min(d, dist(x, z, o.x, o.z) + .6, dist(x, z, ...(o.canto || [o.x, o.z]))); if ((d += R() * .9) > m) { m = d; b = [x, z]; } }
    return b || [c.x, c.z];
  }
  /** quantos outros já estão fazendo companhia a esse alguém */
  _com(c, quem) { return this.J.monta.casa.filter((o) => o !== c && o.visita === quem).length; }
  _visita(c, quem, x, z, o) { c.visita = quem; c.canto = [x, z]; return this._vai(c, x, z, o); }
  /** cada um tem a sua vida: a maior parte do tempo num canto próprio; de vez em quando um vem ver você, a sua companhia ou outro bicho */
  _decide(c) {
    const J = this.J, reg = J.reg, j = J.jog, k = R(), g = this.par, veio = c.visita, l = J.monta.casa; c.t = R.entre(1.5, 5); c.visita = null;
    if (!veio) {
      if (k < (this.as ? .3 : .14) && this._com(c, 'eu') < (this.as && l.length > 3 ? 2 : 1)) { const a = R.entre(0, 6.28), L = this.as, [x, z] = L ? ponto(L.m, (L.lx || 0) + (this._com(c, 'eu') ? -1 : 1) * R.entre(.4, .9), MOVEIS[L.m.tipo].t[1] / 2 + .5) : [j.x + Math.sin(a) * 1.1, j.z + Math.cos(a) * 1.1]; this._visita(c, 'eu', x, z, { depois: L ? 'deita' : null, t: L ? R.entre(12, 24) : R.entre(3, 6) }); return; }
      if (k < .3 && g && !g.noite && !this._com(c, 'par')) { this._visita(c, 'par', g.x + R.entre(-1, 1), g.z + R.entre(-1, 1), { v: 1.3, t: R.entre(3, 7) }); return; }
      if (k > .9) { const o = R.de(l); if (o !== c && !o.visita && !this._com(c, 'brinca')) { this._visita(c, 'brinca', o.x + R.entre(-.6, .6), o.z + R.entre(-.6, .6), { v: 2.4, t: 1.5 }); return; } }
    }
    if (k > .7) { const n = (reg.moveis || []).filter((m) => (/^(ninho|tapete)/.test(m.mv.tipo)) && !l.some((o) => o !== c && (dist(o.x, o.z, m.mv.x, m.mv.z) < 1.4 || dist(...(o.canto || [99, 99]), m.mv.x, m.mv.z) < 1.4))); if (n.length) { const m = R.de(n).mv; c.canto = [m.x, m.z]; this._vai(c, m.x, m.z, { depois: 'deita', t: R.entre(14, 34) }); return; } }
    if (!veio && k > .45 && k < .7) { c.nome = R() < .5 ? 'deita' : null; c.t = R.entre(4, 11); return; }
    c.canto = this.canto(c, k < .6); this._vai(c, ...c.canto, { v: veio ? 1.2 : .9, depois: R() < .45 ? 'deita' : null, t: R.entre(4, 13) });
  }
  bichos(dt) {
    const J = this.J, reg = J.reg, j = J.jog; if (!J.monta.casa.length) return; this.pensou = false; const l = J.monta.casa; for (const c of l) {
      let v = 0; const levado = !!reg.visita && J.companhia.visitas.leva(c, dt); if (levado) v = c.vDe; else if (c.seg > 0) { c.seg -= dt; c.trilha = c.busca = null; if (c.olha) c.ry = dampAng(c.ry, Math.atan2(c.olha.x - c.x, c.olha.z - c.z), 6, dt); }
      else if (c.busca) { if (!this.pensou) { this.pensou = true; const t = pensa(c.busca); if (t !== undefined) { c.busca = null; c.trilha = t && t.slice(1); if (!t) c.depois = null; } } }
      else if (c.trilha?.length) { const p = c.trilha[0], d = dist(...p, c.x, c.z); if (d < (c.trilha.length > 1 ? .25 : .12)) c.trilha.shift(); else { const a = Math.atan2(p[0] - c.x, p[1] - c.z), x = c.x, z = c.z, q = Math.min(c.v, d / dt); c.ry = dampAng(c.ry, a, 7, dt); [c.x, c.z] = reg.mover(c.x, c.z, Math.sin(a) * q * dt, Math.cos(a) * q * dt, clamp(c.M.r, .16, .34)); v = dist(x, z, c.x, c.z) / dt; if (v < q * .25 && (c.preso += dt) > 1.2) { c.trilha = null; c.depois = null; } } if (!c.trilha?.length) { c.nome = c.depois; c.depois = null; } }
      else if ((c.t -= dt) < 0) { c.nome = null; this._decide(c); }
      if (c.nome !== 'deita' && !(c.seg > 0) && !levado) { const tira = (x, z, r) => { const d = dist(c.x, c.z, x, z), m = c.M.r + r; if (d < m && d > .01) { const k = Math.min(2.4 * dt, m - d); [c.x, c.z] = reg.mover(c.x, c.z, (c.x - x) / d * k, (c.z - z) / d * k, clamp(c.M.r, .16, .34)); } }; if (!this.as) tira(j.x, j.z, .36); for (const o of l) if (o !== c) tira(o.x, o.z, o.M.r * .8); }
      c.vm = damp(c.vm, v, 10, dt); c.M.raiz.visible = true; c.M.raiz.position.set(c.x, reg.pisar(c.x, c.z), c.z); c.M.raiz.rotation.y = c.ry; c.M.animar({ nome: c.vm > .2 ? (c.vm > 2 ? 'corre' : 'anda') : c.nome || 'parado', t: J.tempo + c.M.r * 9, come: 0 }, dt, c.vm);
    }
  }
}
