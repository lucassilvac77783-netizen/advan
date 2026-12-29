// O trenó de nuvem: depois que a missão do ferreiro começa, de dia ele dá a volta no reino anão puxado por quatro dragões. Quem chega voando num bicho no nível máximo sobe e encontra o Ferreiro Divino.
import * as T from 'three';
import { Montador, cx, cxb, cil, ico, tor } from './mundo.js';
import { casteloG, colchaoG, patioG, farol, fofo, Parelha, NUV, PARELHA } from './palacio_nuvem.js';
import { OURO } from './uniao.js';
import { matCena } from './toon.js';
import { hMundo, ehAnao } from './terra.js';
import { TERRAS } from './lugares.js';
import { FORJA_DIVINA, ARMAS, ARMADURAS, TIERS, QUALI, LUGARES } from './dados.js';
import * as E from './estado.js';
import { criarArma } from './pessoa.js';
import { NIVEL_PET, podeVoar } from './pets.js';
import { ic, icArma } from './icones.js';
import { h } from './ui.js';
import { sobe } from './passagem.js';
import { economia, comMenos } from './geo.js';
import { R, clamp, damp, dampAng, dist, lerp } from './util.js';

const S = Math.sin, C = Math.cos, PI = Math.PI, ESC = .5, ALTO = 44, NASCE = 6, POE = 18, PERTO = 120, AV = 18;
/** a volta pelo reino anão, no mundo. Contorna o pico, que é mais alto que a nuvem */
const VOLTA = [[395, 150], [372, 20], [432, -165], [640, -205], [742, -120], [560, -100], [486, 40], [520, 190], [655, 285], [520, 300]];
const dorme = (J, t) => new Promise((ok) => J.depois(t, ok)), espera = (t) => new Promise((ok) => setTimeout(ok, t * 1000));
/** roda f(k) a cada quadro, com k de 0 a 1, durante t segundos do jogo */
async function corre(J, t, f) { const t0 = J.tempo; for (let k = 0; k < 1;) { await dorme(J, .001); k = clamp((J.tempo - t0) / t, 0, 1); if (f(k, J.tempo - t0) === false) return; } }
const abre = (hora) => hora >= NASCE && hora < POE;

export class Treno {
  constructor(J) { this.J = J; this.k = 0; this.av = 0; this.u = null; this.g = null; this.trava = false; this.t = 0; }
  get aqui() { const r = this.J.reg; return r?.predio === 'palacio_nuvem' ? r : null; }
  /** o caminho e a altura em cada ponto dele */
  _rota() { if (this.rota) return this.rota; const c = new T.CatmullRomCurve3(VOLTA.map(([x, z]) => new T.Vector3(x, 0, z)), true), n = 180, p = c.getSpacedPoints(n).slice(0, n), al = p.map((q) => { let m = -1e9; for (let i = 0; i < 9; i++) { const a = i * .785, d = i ? 30 : 0; m = Math.max(m, hMundo(q.x + S(a) * d, q.z + C(a) * d)); } return m; }); const liso = al.map((_, i) => { let s = 0, w = 0; for (let d = -12; d <= 12; d++) { const k = 13 - Math.abs(d); s += Math.max(al[(i + d + n) % n], 0) * k; w += k; } return s / w; }); this.total = c.getLength(); return (this.rota = p.map((q, i) => [q.x, Math.max(liso[i], al[i] - 8) + ALTO, q.z])); }
  _em(u) { const l = this._rota(), n = l.length, a = (((u % 1) + 1) % 1) * n, i = Math.floor(a), f = a - i, p = l[i % n], q = l[(i + 1) % n]; return [0, 1, 2].map((k) => lerp(p[k], q[k], f)); }
  /** ela só existe para quem já recebeu a missão do ferreiro (ou já a terminou) */
  get chamado() { const S0 = this.J.S; return !!(S0.missoes.u_nuvem || S0.feitas.u_nuvem); }
  /** dá para ver daqui? */
  get vale() { const J = this.J, r = J.reg, t = r?.terra; return !!J.jogando && this.chamado && !!t && !t.sub && !J.exp && !r.interno && ehAnao(t) && abre(J.S.hora); }
  /** quem está voando num bicho que aguenta subir */
  get apto() { const J = this.J, p = J.monta.pet; return J.monta.voando && !!p && podeVoar(p) && p.nivel >= NIVEL_PET; }

  *_monta() {
    const g = new T.Group(), mat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: matCena.gradientMap, fog: false }), luz = new T.MeshBasicMaterial({ vertexColors: true, fog: false }); g.scale.setScalar(ESC); g.rotation.order = 'YXZ'; this.traco = [];
    // cada peça nasce em pedaços pequenos, vai uma por vez para a placa de vídeo, e a nuvem só aparece com tudo pronto: no celular, tudo junto travava o jogo
    const menos = economia.ligada ? .5 : 1; function* poucos(f) { for (;;) { const q = comMenos(menos, () => f.next()); if (q.done) return q.value; yield; } }
    for (const f of [(m) => colchaoG(m, menos < 1 ? .55 : .8), patioG, casteloG]) { const m = new Montador(), e = new Montador(); yield* poucos(f(m, e)); const o = yield* m.malhando(mat, { sombra: false, recebe: false }); if (o.linha) this.traco.push(o.linha); g.add(o); yield; if (!e.vazio) g.add(yield* e.malhando(luz, { contorno: false, sombra: false, recebe: false })); yield; }
    this.farol = farol(); g.add(this.farol); this.par = new Parelha(g, true); yield* poucos(this.par.montando(g)); for (const { M } of this.par.l) { const c = M.malha.material.clone(); c.onBeforeCompile = M.malha.material.onBeforeCompile; c.customProgramCacheKey = M.malha.material.customProgramCacheKey; c.fog = false; M.malha.material = c; M.malha.castShadow = false; } yield;
    // a plataforma de acesso, que se junta do vapor
    { const m = new Montador(), c = new T.Group(); for (let i = 0; i < 12; i++) fofo(m, S(i * .524) * 5, -2.4 - (i % 3) * .5, C(i * .524) * 5, 3.2, 1.9, 3.2); m.add(cil(1, .8, 24), '#d9e0ee', { y: -1.4, sx: 5.4, sz: 5.4, sy: 1.4 }); m.add(cil(1, 1, 24), '#f3f5fb', { y: -.04, sx: 5.4, sz: 5.4, sy: .06 }, 0, false); m.add(tor(.05, 5, 30), OURO, { rx: PI / 2, s: 5.3 }); m.add(tor(.03, 4, 30), OURO, { y: .04, rx: PI / 2, s: 3.4 }, 0, false); for (const [y, s] of [[.05, 0], [.05, PI / 2]]) m.add(cx(), OURO, { y, ry: s, sx: 4.6, sy: .03, sz: .16 }, 0, false); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; m.add(cxb(), '#f3f5fb', { x: S(a) * 4.9, z: C(a) * 4.9, sx: .5, sz: .5, sy: 1.9 }); m.add(ico(1), PARELHA[i].gema, { x: S(a) * 4.9, y: 2.3, z: C(a) * 4.9, s: .3 }, 0, false); } c.add(m.malha(mat, { sombra: false, recebe: false })); c.visible = false; this.cais = c; }
    yield; this._rota(); yield; const r = this.J.r, malhas = new Set(), imagens = new Set(); g.visible = false; for (const o of [g, this.cais]) o.traverse((q) => { if (q.isMesh && !q.isSkinnedMesh && !q.isInstancedMesh) malhas.add(q.geometry); if (q.material?.map) imagens.add(q.material.map); });
    for (const q of imagens) { r.initTexture(q); yield; } for (const q of malhas) { sobe(r, q); yield; } this.J.cena.add(g, this.cais); let pronto = false; r.compileAsync(g, this.J.cam.c, this.J.cena).then(() => r.compileAsync(this.cais, this.J.cam.c, this.J.cena)).catch(() => {}).finally(() => { pronto = true; }); while (!pronto) yield true;
    this.g = g;
  }
  _some() { if (this.g) this.g.visible = this.cais.visible = false; this.k = this.av = 0; this.u = null; this.trava = false; this.inter = null; }

  /** a cada quadro, depois do bicho e do jogador */
  atualizar(dt) {
    const J = this.J; if (this.aqui) { if (this.g) this.g.visible = this.cais.visible = false; this._dentro(dt); return; } this.reg = null; if (!this.vale || (J.trocando && !this.pousando)) { if (this.g?.visible) this._some(); return; }
    if (!this.g) { this.obra ||= this._monta(); const t0 = performance.now(), max = economia.ligada ? 2.5 : 3.5; while (!this.g && this.obra.next().value !== true && performance.now() - t0 < max); if (!this.g) return; }
    const j = J.jog, t = J.reg.terra, quer = (J.S.hora - NASCE) / (POE - NASCE); this._rota(); this.t += dt; if (this.u == null) { this.u = quer; this.av = this.k = 0; }
    const X = j.x + t.x, Z = j.z + t.z, p0 = this._em(this.u), d0 = Math.hypot(p0[0] - X, p0[2] - Z), perto = d0 < (this.trava ? PERTO + 40 : PERTO), chama = perto && this.apto; if (chama && !this.trava) { this.trava = true; J.som.toca('sino', .6); J.ui.dica('A nuvem está parando. Suba até a plataforma'); } else if (!perto && this.trava && !this.pousando) this.trava = false;
    this.k = damp(this.k, this.trava ? 1 : 0, .55, dt); this.av = damp(this.av, this.trava ? AV : 0, .6, dt); const vai = quer - this.u; this.u += clamp(vai, -.02, .02) * Math.min(1, dt * .8) * (1 - this.k) ** 2;
    const p = this._em(this.u), q = this._em(this.u + .004), ry = Math.atan2(q[0] - p[0], q[2] - p[2]); this.ry = this.ry == null || !this.g.visible ? ry : dampAng(this.ry, ry, .8, dt); const s = S(this.ry), c = C(this.ry), fim = clamp((J.S.hora - (POE - .5)) / .5, 0, 1) + clamp((NASCE + .4 - J.S.hora) / .4, 0, 1), y = p[1] + S(this.t * .5) * .7 + fim * fim * 150; this.g.visible = true; this.g.position.set(p[0] - t.x + s * this.av, y, p[2] - t.z + c * this.av); this.g.rotation.set(0, this.ry, 0); this.par.atualizar(dt, this.k); const D = this.g.position.distanceTo(J.cam.c.position); for (const l of this.traco) l.visible = D < (economia.ligada ? 70 : 150); this.farol.material.opacity = .4 + S(this.t * 1.6) * .1;
    // a plataforma fica onde a frente da nuvem vai encostar
    const f = (NUV.z1 + 15.4) * ESC + AV + 5.2; if (this.trava) this.px = [p[0] - t.x + s * f, y + .1, p[2] - t.z + c * f]; const a = clamp(this.k * 1.8 - .1, 0, 1); this.cais.visible = a > .02 && !!this.px; if (this.cais.visible) { this.cais.position.set(...this.px); this.cais.scale.setScalar(a * a * (3 - 2 * a)); this.cais.rotation.y = this.ry; if (a < .95 && R() < dt * 30) J.fx.solta(this.px[0] + R.entre(-5, 5), this.px[1] - 1, this.px[2] + R.entre(-5, 5), ['#ffffff', '#dfe9ff'], 2, { forma: 2, tam: 1.2, vel: 2, sobe: 1, grav: 0, vida: 1.1 }); }
    if (J.monta.voando && !this.pousando) this._ar(d0, y);
  }
  /** o que quem está no ar sente perto da nuvem */
  _ar(d, y) {
    const J = this.J, j = J.jog, g = this.g.position, s = S(this.ry), c = C(this.ry); if (!this.apto) { if (d < 85 && !(this.aviso > J.tempo - 14)) { this.aviso = J.tempo; J.ui.dica(`O vento dos quatro dragões empurra ${J.monta.pet?.nome || 'o bicho'} para baixo. Só um companheiro voador no nível ${NIVEL_PET} aguenta`); } return; }
    if (j.y > y - 9 && j.y < y + 34) { const dx = j.x - g.x, dz = j.z - g.z, u = dx * c - dz * s, w = dx * s + dz * c, a = u / 24, b = (w - 4) / 33, m = Math.hypot(a, b); if (m < 1 && m > .01) { const k = Math.min(1, (1 - m) * 6) * .5; const U = u / m * k + u * (1 - k), W = 4 + (w - 4) / m * k + (w - 4) * (1 - k); j.x = g.x + U * c + W * s; j.z = g.z - U * s + W * c; } }
  }
  /** até que altura dá para voar aqui. base: o teto comum */
  teto(base) { if (!this.g?.visible || !this.trava || !this.apto || !this.px) return base; const j = this.J.jog, d = dist(j.x, j.z, this.px[0], this.px[2]); return d < PERTO + 60 ? Math.max(base, this.px[1] + 16) : base; }
  /** o botão que aparece voando perto da plataforma */
  get saida() { const j = this.J.jog; return this.trava && this.k > .82 && this.px && !this.pousando && this.apto && dist(j.x, j.z, this.px[0], this.px[2]) < 17 && Math.abs(j.y - this.px[1]) < 15 ? (this._b ||= { texto: 'Pousar na nuvem', ic: 'pata', acao: 'garupa', faz: () => this.pousa() }) : null; }

  /** pousa na plataforma, a nuvem encosta e a pessoa entra */
  async pousa() {
    const J = this.J, j = J.jog, S0 = J.S; if (this.pousando || J.trocando) return; this.pousando = true; J.cinema = true; J.inter = null; J.ent.soltar(); const de = [j.x, j.y, j.z], M = J.monta, alvo = this.px; M.vy = M.v = 0; J.som.toca('asona', .8); const yaw = this.ry + PI; J.cam.foco = { x: alvo[0], y: alvo[1] + 3, z: alvo[2], d: 20, yaw: yaw + .5, arf: .02 }; J.ui.mostra?.(false);
    try {
      let u = J.tempo; await corre(J, 1.9, (t) => { const k = t * t * (3 - 2 * t); j.x = lerp(de[0], alvo[0], k); j.y = lerp(de[1], alvo[1], k) + S(k * PI) * 2; j.z = lerp(de[2], alvo[2], k); j.ry = dampAng(j.ry, yaw, 3, J.tempo - u); u = J.tempo; return M.em; });
      J.som.toca('pouso', .9); J.fx.solta(alvo[0], alvo[1] + .2, alvo[2], ['#ffffff', '#dfe9ff'], 40, { forma: 2, tam: .9, vel: 7, sobe: 1.4, grav: 0, vida: 1.2, espalha: 1 }); J.cam.foco = { x: this.g.position.x, y: this.g.position.y + 11, z: this.g.position.z, d: 58, yaw: yaw + .16, arf: -.06 }; await dorme(J, 2.6);
      J.trocando = true; J.ui.veu('Palácio na Nuvem', 'Os quatro dragões não param. A nuvem, sim.'); await espera(.45); const t = J.reg.terra, chao = J.reg.livre(clamp(de[0], -t.l / 2 + 6, t.l / 2 - 6), clamp(de[2], -t.p / 2 + 6, t.p / 2 - 6)); this.volta = S0.pos = { x: chao[0], z: chao[1], ry: j.ry }; const bicho = M.pet; M.some(); J.cam.foco = null;
      await J.entraNuvem(); this._poeBicho(bicho); await espera(.4);
    } finally { J.cinema = false; J.trocando = false; this.pousando = false; this.trava = false; J.cam.foco = null; J.ui.mostra?.(true); J.ui.semVeu(); }
    J.ui.titulao('Palácio na Nuvem', 'Alguém bate um martelo lá dentro. Devagar'); J.missoes.evento('chegar', 'nuvem'); J.grava();
  }
  /** o companheiro espera no cais */
  _poeBicho(p) { const r = this.aqui; if (!r || !p) return; const M = this.J.monta._corpo(p); M.raiz.removeFromParent(); r.grupo.add(M.raiz); M.raiz.position.set(-5, 0, NUV.z1 + 7); M.raiz.rotation.y = 2.4; r.bicho = M; r.circulo(-5, NUV.z1 + 7, 1.4, 2); }
  /** desce de volta para o chão do reino anão */
  async sai(texto) { const J = this.J; if (J.trocando) return; J.trocando = true; J.ent.soltar(); J.som.toca('asona', .8); J.ui.veu(J.nomeLugar(J.S.regiao), texto || 'A nuvem segue viagem.'); await espera(.45); const r = this.aqui; r?.bicho?.soltar(); const p = J.S.pos || {}; await J._regiao(J.S.regiao, (q) => { const v = Number.isFinite(p.x) && q.funda(p.x, p.z) < .4 ? p : q.pontos.renasce || q.pontos.inicio, [x, z] = q.livre(v.x, v.z); return { x, z, ry: v.ry || 0 }; }); J.trocando = false; J.ui.semVeu(); J.grava(); }

  /* ---------- lá em cima ---------- */
  _dentro(dt) {
    const J = this.J, r = this.aqui, S0 = J.S; if (r !== this.reg) { this.reg = r; this.g2 = null; this.avisou = false; } this.t += dt; const t = this.t; r.parelha.atualizar(dt, 1); r.bicho?.animar({ nome: 'parado', t }, dt, 0); r.estrela.rotation.y = t * .3; r.estrela.children[1].scale.setScalar(1.6 + S(t * 2.2) * .12); r.farol.material.opacity = .4 + S(t * 1.6) * .1; r.soldados.forEach((g) => { g.position.y = g.y0 + S(t * 1.2 + g.f) * .07; g.rotation.z = S(t * .8 + g.f) * .03; g.scale.y = 1 + S(t * 1.7 + g.f) * .018; });
    { const I = r.passam, m = I.M ||= new T.Matrix4(); I.l.forEach((c, i) => { c.z -= dt * 13 * c.v; if (c.z < -260) c.z = 260; m.makeScale(c.e, c.e, c.e * 1.15).setPosition(c.x, c.y, c.z); I.setMatrixAt(i, m); }); I.instanceMatrix.needsUpdate = true; }
    const g = J.gente.l.find((q) => q.id === 'divino'); if (g) this._divino(g, r, dt);
    if (J.cinema || J.parado || J.trocando) return; if (S0.hora >= POE - 1 && S0.hora < POE && !this.avisou) { this.avisou = true; J.ui.dica('O sol está baixando. Ao anoitecer a nuvem sobe, e quem é de baixo desce'); } if (!abre(S0.hora)) this.sai('Anoiteceu. Os soldados de nuvem acompanham você até embaixo.');
  }
  /** o que faz dele alguém fora da medida: tamanho, estrelas em volta e uma batida que se sente no chão */
  _divino(g, r, dt) {
    const J = this.J; if (g !== this.g2) { this.g2 = g; g.P.raiz.scale.setScalar(1.42); const e = new T.InstancedMesh(new T.IcosahedronGeometry(.05, 0), new T.MeshBasicMaterial({ color: '#fff2c0', fog: false }), 22), a = new T.Mesh(new T.TorusGeometry(.62, .018, 5, 40), new T.MeshBasicMaterial({ color: '#ffe39a', fog: false })); e.frustumCulled = false; r.grupo.add(e, a); this.est = e; this.aro = a; const m = new Montador(); for (const [x, y, z, s] of [[-.36, 1.02, -.1, .15], [.36, 1.02, -.1, .15], [-.2, 1.08, -.2, .14], [.2, 1.08, -.2, .14], [0, 1.08, -.22, .15]]) fofo(m, x, y, z, s, s * .7, s); const c = m.malha(matCena, { sombra: false }); g.P.raiz.add(c); this.manto = c; }
    const y = r.pisar(g.x, g.z), t = this.t, m = this.mz ||= new T.Matrix4(); for (let i = 0; i < 22; i++) { const a = t * (.25 + (i % 5) * .05) + i * 1.9, q = 1.15 + (i % 4) * .22, k = .6 + S(t * 3 + i) * .4; m.makeScale(k, k, k).setPosition(g.x + S(a) * q, y + .5 + (i % 7) * .34 + S(t + i) * .08, g.z + C(a) * q); this.est.setMatrixAt(i, m); } this.est.instanceMatrix.needsUpdate = true; this.aro.position.set(g.x - S(g.ry) * .34, y + 2.02, g.z - C(g.ry) * .34); this.aro.rotation.set(0, g.ry, t * .2);
    if (g.falando || this.forjando === 'para') return; const lento = this.forjando ? .15 : .55; g.t -= dt * lento; const f = (g.t * 1.6) % 1; if (f > .64 && (this.fa ?? 1) <= .64) { const d = dist(J.jog.x, J.jog.z, g.x, g.z), v = clamp(1 - d / 46, .05, 1); J.som.toca('bigorna', v * .9); if (d < 9 || this.forjando) J.fx.treme(this.forjando ? .2 : .06); const [bx, bz] = NUV.bigorna; J.fx.solta(bx, r.alt(bx, bz) + 1.45, bz + .9, this.forjando || ['#fff2c0', '#ffd24a', '#9fe0ff'], this.forjando ? 34 : 14, { vel: 4.5, sobe: 4, forma: 1, tam: .16, vida: .8 }); if (d < 26) J.fx.anel(bx, r.alt(bx, bz) + .45, bz + .9, 2.2, '#ffe39a', '#ffffff', .6); } this.fa = f;
  }

  /** a lista do que ele aceita fazer: uma peça por vez */
  async escolhe() {
    const J = this.J, S0 = J.S, P = J.ui.painel('O que ele pode fazer'); let sel = null; P.corpo.innerHTML = '<p class="fraco" style="margin-bottom:9px">Uma peça por vez, e sempre obra-prima. Ele não cobra. Só pede o que a peça precisa.</p>'; const l = h('<div class="lista"></div>');
    for (const f of FORJA_DIVINA) { const pc = ARMADURAS[f.peca], ja = pc && S0.armaduras[f.peca] >= 3, ok = !ja && E.temTudo(S0, f.custo), nome = pc?.nome || E.nomeArma({ tipo: f.arma, tier: f.tier }), txt = pc ? `${LUGARES[pc.lugar]}. Menos ${Math.round(pc.def * 1000) / 10}% de dano` : `Dano ${Math.round(ARMAS[f.arma].dano * TIERS[f.tier].mult * QUALI[3].mult)}`, r = h(`<div class="linha">${ic(f.arma ? icArma({ tipo: f.arma, tier: f.tier }) : f.peca, 46)}<div><b class="nome">${nome}</b><p>${txt}</p>${ja ? '<p>Já é sua</p>' : J.telas.custo(f.custo)}</div><button class="${ok ? 'vai' : ''}" ${ok ? '' : 'disabled'}>Pedir</button></div>`); r.querySelector('button').onclick = () => { sel = f; P.fechar(); }; l.append(r); }
    P.corpo.append(l); await P.fim; return sel;
  }
  /** a cena: cada dragão dá um pouco do que é, e ele bate quatro vezes */
  async forja(f, g) {
    const J = this.J, S0 = J.S, r = this.aqui, j = J.jog; if (!r || !g || !E.gastar(S0, f.custo)) return; const [bx, bz0] = NUV.bigorna, bz = bz0 + .9, y = r.alt(bx, bz) + 1.35, nome = f.peca ? ARMADURAS[f.peca].nome : E.nomeArma({ tipo: f.arma, tier: f.tier }); J.cinema = true; J.inter = null; J.mudou(); J.jog.segurar(true); let ob = null; const barra = new T.Mesh(new T.BoxGeometry(.62, .12, .2), new T.MeshBasicMaterial({ color: '#dfefff', fog: false })); barra.position.set(bx, y + .06, bz); r.grupo.add(barra);
    const olha = (d, yaw, arf, dy = 0) => { J.cam.foco = { x: bx, y: y + dy, z: bz - .3, d, yaw: PI + yaw, arf }; };
    try {
      if (dist(j.x, j.z, bx, bz) < 3.4) { const [x, z] = r.livre(bx + 3.2, bz + 1); j.por(x, z, Math.atan2(bx - x, bz - z)); J.cam.por(); } this.forjando = 'para'; olha(5.6, -.35, .12); J.ui.dica('Ele põe o metal na bigorna. O martelo para. Tudo para'); await dorme(J, 2.2);
      for (const [i, [id, txt, cor, som]] of [['firegon', 'Firegon sopra. O mithril acende por dentro', ['#ff5a2a', '#ffb04a', '#fff0b0'], 'fogo'], ['hydrogon', 'Hydrogon respira. A prata lembra o caminho', ['#3fb8ff', '#a6f0ff', '#ffffff'], 'agua'], ['windgon', 'Windgon passa. O peso vai embora', ['#e8fff4', '#bff0dc', '#ffffff'], 'vento'], ['eartogon', 'Eartogon pisa. A esmeralda aceita', ['#5fd07a', '#c8f0a0', '#8a6a3a'], 'terra']].entries()) { void id; J.som.toca(som, .9); this.forjando = cor; barra.material.color.set(cor[0]).lerp(new T.Color(cor[2]), .35); barra.scale.set(1 + i * .22, 1 - i * .12, 1 + i * .1); J.ui.dica(txt); olha(4.6 - i * .35, [.3, -.6, -1, 0][i], .1 + i * .04); J.som.toca('forja', .8); J.fx.solta(bx, y + 3.4, bz, cor, 30, { vel: 1.2, sobe: -5, forma: 1, tam: .26, vida: 1, grav: 0, espalha: .5 }); await dorme(J, 2.1); }
      this.forjando = 'para'; olha(4.2, 0, .02, .6); await dorme(J, .8); J.som.toca('sino', 1); J.som.toca('forja', 1); J.fx.treme(.45); J.fx.solta(bx, y, bz, ['#ffffff', '#fff2c0', '#a8e4ff', '#5fe09a'], 90, { vel: 8, sobe: 6, forma: 1, tam: .26, vida: 1.4 }); ob = null; for (let i = 1; i < 4; i++) J.fx.anel(bx, y - .8, bz, i * 2.4, '#a8e4ff', '#ffffff', .7 + i * .2);
      barra.visible = false; if (f.arma) { ob = criarArma(f.arma, f.tier); ob.scale.setScalar(1.25); ob.rotation.set(-PI / 2, 0, 0, 'YXZ'); } else { ob = new T.Group(); for (const [q, c, o] of [[.2, '#ffffff', 1], [.34, '#a8e4ff', .4], [.5, '#5fe09a', .18]]) ob.add(new T.Mesh(new T.IcosahedronGeometry(q, 1), new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o === 1, fog: false }))); } r.grupo.add(ob); ob.position.set(bx, y + .75, bz); await corre(J, 2.8, (_, t) => { ob.rotation.y = t * 1.6; ob.position.y = y + .62 + S(t * 2) * .06; if (R() < .3) J.fx.solta(bx + R.entre(-.5, .5), y + R.entre(.2, 1.4), bz, ['#ffffff', '#a8e4ff'], 1, { vel: .3, sobe: .8, forma: 1, tam: .16, grav: 0, vida: .9 }); });
    } finally { ob?.removeFromParent(); barra.removeFromParent(); this.forjando = null; J.cinema = false; J.cam.foco = null; J.ui.fecharFala(); }
    if (f.arma) { const a = E.novaArma(f.arma, f.tier, 3); S0.armas.push(a); if (await J.ui.pergunta(nome, `Obra-prima do Ferreiro Divino. Dano ${Math.round(ARMAS[f.arma].dano * TIERS[f.tier].mult * QUALI[3].mult)}. Quer usar agora?`, 'Usar', 'Guardar')) { S0.arma = a.id; J.jog.equipar(); } } else { J.ganhaPeca(f.peca, 3, true); S0.veste[ARMADURAS[f.peca].lugar] = f.peca; J.vestir(S0.ap); } J.jog.refaz(); J.missoes.conferir(); J.mudou(); J.ui.titulao(nome, 'Feita em cima da nuvem, uma vez só'); J.grava();
  }
}
