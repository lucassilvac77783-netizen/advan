// O dia em que o continente inteiro coube num píer: as coroas em fila, os presentes, a gente gritando e o último abraço.
import { COROAS, ATA, POVO, AVISO, RAINHA, DESPEDIDA, CEDO, CORDA, SORTE } from './falas_partida.js';
import { CHEGADA } from './falas_espera.js';
import { diaE, falta, DIAS } from './espera_regras.js';
import { NPCS } from './gente_dados.js';
import { ARMADURAS, LUGARES, faltaDureza } from './dados.js';
import { gostar } from './estado.js';
import * as E from './estado.js';
import { primeiroNome } from './memoria.js';
import { R, clamp, damp, dampAng, dist } from './util.js';

const espera = (s) => new Promise((r) => setTimeout(r, s * 1000)), OESTE = -Math.PI / 2, LESTE = Math.PI / 2, CORES = ['#e8607a', '#ffb0c0', '#ffe0ea'];
/** o píer: z do meio, onde cada par de coroas espera e onde fica quem abraça por último */
const Z = 42, PARES = [-32.2, -35.5, -38.8, -42.1], ULTIMO = [-45.7, 42], CAIS = -29.4;
const junta = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`);

export class Partida {
  constructor(J) { this.J = J; this.l = []; this.em = false; this.grita = false; this.t = 0; }
  /** as coroas estão no porto à espera? */
  get vale() { return diaE(this.J.S) >= DIAS; }
  get aqui() { return this.J.reg?.id === 'porto'; }
  _alt(x, z) { return this.J.reg.pisar(x, z, 6); }
  _poe(id, x, z, ry, papel) { const G = this.J.gente; for (const g of G.l.filter((q) => q.id === id && !q.parceiro)) G._some(g); const g = G.poe(id, x, z, ry, { fixoCena: true, pose: 'parado', semArma: true }); g.papelCena = papel; g.pronta = { texto: 'Conversar', ic: 'gente', faz: () => this._espera(g) }; this.l.push(g); return g; }
  /** quem espera no píer só diz que ainda não é hora */
  async _espera(g) { const J = this.J; await J.ui.fala(g.N, [this.em ? '...' : g.papelCena === 'vigia' ? 'Estou de olho na sua corda. O barco é seu.' : 'O barco está ali no fim. Quando você quiser. Ninguém aqui está com pressa.']); J.ui.fecharFala(); }
  _limpa() { const o = this.J.gente.onde || {}; for (const g of this.l) { this.J.gente._some(g); delete o[g.id]; } this.l = []; this.gen = null; }
  /** quem você mais ajudou vem ver. O par fica por último, perto do barco */
  _povo() { const S = this.J.S, fora = new Set([S.conjuge, 'orlando', 'zazu', ...COROAS.flatMap((c) => c.l.map((q) => q[0]))]), tem = (id) => NPCS[id]?.ap && !NPCS[id].como && !fora.has(id) && !/^(guarda|aj_|u_)/.test(id); return [...Object.entries(S.amizade).sort((a, b) => b[1] - a[1]).map(([k]) => k), 'zulmira', 'thrain', 'bia', 'cosme', 'odete', 'nicia', 'halla', 'mabel'].filter((id, i, l) => tem(id) && l.indexOf(id) === i).slice(0, this.J.quali.gente < 1 ? 6 : 9); }
  /** monta a plateia uma pessoa por quadro, para não engasgar */
  *_monta() {
    const J = this.J, S = J.S; if (!this.vale) { if (S.flags.partida && !S.feitas.u_lanca) yield this._poe('u_hjalmar', -46.6, 43.5, LESTE, 'vigia'); return; }
    yield this._poe('orlando', -29.9, 43.4, LESTE + .5, 'ata'); for (let i = 0; i < 4; i++) for (const k of [0, 1]) yield this._poe(COROAS[i].l[k][0], PARES[i], Z + (k ? 1.62 : -1.62), k ? Math.PI : 0, 'coroa');
    const V = this._povo(); for (let i = 0; i < V.length; i++) { const s = i % 2 ? 1 : -1, f = Math.floor(i / 2), [x, z] = J.reg.livre(-27.9 + (f % 3) * 1.25, Z + s * (3.1 + Math.floor(f / 3) * 1.1 + (f % 2) * .5), .3); yield this._poe(V[i], x, z, Math.atan2(-34 - x, Z - z), 'povo'); }
    yield this._poe('zazu', -47, 43.55, LESTE + .3, 'corda'); if (S.conjuge && S.junto !== S.conjuge) yield this._poe(S.conjuge, ...ULTIMO, LESTE, 'par');
  }
  atualizar(dt) {
    const J = this.J, S = J.S; if (!S || !J.jogando) return; if (this.passo) this.passo(dt); if (this.em || J.trocando || J.cinema) return;
    if (this.l.length && !this.l.every((g) => J.gente.l.includes(g))) { this.l = this.l.filter((g) => J.gente.l.includes(g)); if (this.l.length) this._limpa(); this.gen = null; this.feito = null; }
    if (!this.aqui) { if (this.l.length) this._limpa(); this.feito = null; this.gen = null; return; }
    if (this.adeus) { const j = J.jog; if (!J.barco.em || dist(j.x, j.z, ...ULTIMO) > 95) { this.adeus = false; this._limpa(); this.feito = null; } else if ((this.tg = (this.tg || 0) - dt) < 0) { this.tg = R.entre(2.5, 4.5); this._grito(R.de(this.l)); } return; }
    const chave = this.vale ? `v${S.conjuge || ''}${S.junto || ''}` : S.flags.partida && !S.feitas.u_lanca ? 'vigia' : null; if (chave !== this.feito) { this._limpa(); this.feito = chave; if (chave) this.gen = this._monta(); return; }
    if (this.gen?.next().done) this.gen = null; if (!this.vale || J.barco.em) return; const j = J.jog; if ((this.tg = (this.tg ?? 4) - dt) < 0 && j.x > -44 && dist(j.x, j.z, -29, 42) < 24) { this.tg = R.entre(3.5, 7); const g = R.de(this.l.filter((q) => q.papelCena === 'povo')); if (g) { this._grito(g); J.gente.l.includes(g) && (g.pose = 'acenar'); J.depois(3, () => { g.pose = 'parado'; }); } }
  }
  _grito(g) { const J = this.J; if (!g) return; const u = this.ditos ||= [], l = POVO.filter((t) => !u.includes(t)), t = R.de(l.length ? l : POVO); u.push(t); if (u.length > 8) u.shift(); J.baloes.diz(g, t.replace('{nome}', J.S.nome.toUpperCase()), 'grito', { t: 3.4, alc: 120 }); }

  /* ---------- subir no barco ---------- */
  async barco() {
    const J = this.J; if (this.em || J.trocando || J.cinema) return; if (J.monta.em) J.monta.descer(true); if (!this.aqui) { J.barco.embarca(); return; }
    { const n = falta(J.S), N = NPCS.zazu; if (n) { const g = J.gente.l.find((q) => q.id === 'zazu'); if (g) J.focar(g); await J.ui.fala(N, CEDO(n)); J.ui.fecharFala(); J.focar(null); return; } }
    if (!(await this._avisa())) return; if (this.vale) { await this.cena(); return; } J.barco.embarca();
  }
  /** o rei dos anões olha o metal antes. false: ficou para se preparar */
  async _avisa() {
    const J = this.J, S = J.S, f = faltaDureza(S), N = NPCS.u_hjalmar; if (!f.arma && !f.pecas.length) return true; const g = this.l.find((q) => q.id === 'u_hjalmar'); if (g) J.focar(g);
    const l = [AVISO.abre]; if (f.arma) l.push(AVISO.arma); if (f.pecas.length) l.push(AVISO.pecas(junta(f.pecas.map((k) => LUGARES[k].toLowerCase())))); l.push(AVISO.onde, AVISO.fim); const v = await J.ui.fala(N, l, [{ v: 0, t: 'Vou me preparar' }, { v: 1, t: 'Vou assim mesmo' }]); await J.ui.fala(N, [v ? AVISO.vai : AVISO.fica]); J.ui.fecharFala(); J.focar(null);
    if (!v && !S.missoes.u_adamantina && !S.feitas.u_adamantina) { J.missoes.comecar('u_adamantina'); J.missoes.seguir('u_adamantina'); } return !!v;
  }

  /* ---------- a cena ---------- */
  _anda(x, z, v = 1.55) { return new Promise((ok) => { this.vai = { x, z, v, ok }; }); }
  /** quem ficaria com a cabeça na frente da lente sai da imagem, e volta assim que ela passa */
  _frente() { const J = this.J, c = J.cam.c.position, j = J.jog, ax = j.x - c.x, az = j.z - c.z, L2 = ax * ax + az * az || 1; for (const g of this.l) { const bx = g.x - c.x, bz = g.z - c.z, d = Math.hypot(bx, bz), k = (bx * ax + bz * az) / L2, fora = Math.hypot(bx - ax * k, bz - az * k); g.P.raiz.visible = !(g.longe || d < 1.25 || (g !== this.par && k > 0 && k < .8 && fora < .5 && g.pose !== 'falar')); } }
  _quadro(dt) {
    this._frente();
    const J = this.J, j = J.jog, w = this.vai; this.t += dt; if (w) { const d = dist(j.x, j.z, w.x, w.z), q = Math.min(d, w.v * dt); if (d > .01) { const a = Math.atan2(w.x - j.x, w.z - j.z); if (d > .15) j.ry = dampAng(j.ry, a, 6, dt); j.x += Math.sin(a) * q; j.z += Math.cos(a) * q; } this.f = (this.f || 0) + dt * (3 + w.v * 1.9); j.pose = 'andar'; j.poseT = this.f; if ((this.tp = (this.tp || 0) - dt * w.v) < 0) { this.tp = .78; J.som.toca('madeira', .16); } if (d - q < .03) { this.vai = null; j.pose = 'parado'; j.poseT = null; w.ok(); } }
    else if (this.olha != null) j.ry = dampAng(j.ry, this.olha, 6, dt); j.y = this._alt(j.x, j.z); J.amb.chuva = 0; if ((this.to = (this.to || 1) - dt) < 0) { this.to = R.entre(2.6, 4); J.som.toca('raspa', .5); J.som.toca('espirro', .1); } // o mar no casco
    for (const g of this.l) { if (g.papelCena === 'coroa' && !g.dobra) g.ry0 = dampAng(g.ry0, clamp(Math.atan2(j.x - g.x, j.z - g.z) - (g.z > Z ? Math.PI : 0), -9, 9) + (g.z > Z ? Math.PI : 0), 3, dt); } this.giro?.(dt);
  }
  _foca(g, d = 3.1, arf = .05) { const J = this.J, j = J.jog; J.cam.foco = { x: g.x * .82 + j.x * .18, y: this._alt(g.x, g.z) + Math.max(.8, g.P.altura * .74), z: g.z * .82 + j.z * .18, d, yaw: Math.atan2(g.x - j.x, g.z - j.z) + (g.z > j.z + .3 ? .82 : g.z < j.z - .3 ? -.82 : .8), arf }; }
  _txt(t) { const S = this.J.S; return t.replaceAll('{nome}', S.nome).replaceAll('{dia}', S.dia).replaceAll('{n}', Object.keys(S.feitas).length); }
  async _fala(id, l, d) { const J = this.J, g = this.l.find((q) => q.id === id) || this.par; if (g) { this._foca(g, d); this.olha = Math.atan2(g.x - J.jog.x, g.z - J.jog.z); g.pose = 'falar'; } await J.ui.fala(NPCS[id], l.map((t) => this._txt(t))); if (g) g.pose = 'parado'; }
  _coracao(n = 2) { const J = this.J, j = J.jog, p = this.par; J.fx.solta((j.x + p.x) / 2 + R.entre(-.5, .5), j.y + 1.7, (j.z + p.z) / 2 + R.entre(-.4, .4), CORES, n, { forma: 5, sobe: 1.1, vel: .5, grav: 0, tam: .24, vida: 2 }); }
  /** você e a outra pessoa de frente, peito com peito */
  _encosta(g, k) { const j = this.J.jog, mx = (g.x + j.x) / 2, mz = (g.z + j.z) / 2, a = this.eixo; g.x = damp(g.x, mx + Math.sin(a) * k, 5, 1 / 30); j.x = damp(j.x, mx - Math.sin(a) * k, 5, 1 / 30); g.z = damp(g.z, mz + Math.cos(a) * k, 5, 1 / 30); j.z = damp(j.z, mz - Math.cos(a) * k, 5, 1 / 30); j.ry = dampAng(j.ry, a, 8, 1 / 30); g.ry0 = a + Math.PI; }
  /** o abraço. Quem solta é você, quando quiser */
  async _abraca(g, D, N, { curto = false } = {}) {
    const J = this.J, j = J.jog, S = J.S; J.ui.fecharFala(); this.par = g; this.eixo = Math.atan2(g.x - j.x, g.z - j.z); const POR = curto ? LESTE + .5 : OESTE + .5; let k = .4, yaw = POR + .5, t = 0; const e1 = POR + Math.PI / 2 * (Math.cos(POR + Math.PI / 2 - this.eixo) < 0 ? -1 : 1); const y0 = Math.max(this._alt(j.x, j.z), 0), alto = Math.min(g.P.altura, j.P.altura) * .8; this.olha = null; this.vai = null; j.poseT = null; j.pose = g.pose = 'abraco'; g.t = 0; j.P.expressao('pisca'); g.P.expressao('pisca');
    // o píer inteiro abaixa a cabeça ou olha para o lado
    for (const q of this.l) if (q !== g) { q.dobra = true; if (q.papelCena === 'coroa' || q.papelCena === 'ata') q.pose = 'reverencia'; else q.pose = 'parado'; }
    this.giro = (dt) => { t += dt; k = damp(k, .2, 3, dt); this.eixo = dampAng(this.eixo, e1, .9, dt); this._encosta(g, k); yaw = damp(yaw, POR + Math.sin(t * .13) * .22, 1.1, dt); J.cam.foco = { x: (g.x + j.x) / 2, y: y0 + alto + .02, z: (g.z + j.z) / 2, d: clamp(3 - t * .07, 2.15, 3), yaw, arf: -.03 }; if (R() < dt * 1.6) this._coracao(1); }; J.som.toca('presente', .4); J.som.musica('casa'); await espera(curto ? 2.6 : 5); if (curto) { await J.ui.fala(N, D.r.slice(0, 1).map((q) => this._txt(q))); await J.ui.fala(N, D.r.slice(1).map((q) => this._txt(q))); }
    else { await J.ui.fala(N, [this._txt(D.a)]); let n = 0, v; do { v = await J.ui.fala(N, [n < 2 ? '...' : 'Agora vai. Vai, antes que eu não deixe.'], n < 2 ? [{ v: 1, t: n ? 'Só mais um pouquinho' : 'Mais um pouco' }, { v: 0, t: 'Soltar devagar' }] : [{ v: 0, t: 'Soltar devagar' }]); if (v) { J.ui.fecharFala(); await espera(2.4); await J.ui.fala(N, [D.mais[n]]); n++; } } while (v); }
    J.ui.fecharFala(); this.giro = (dt) => { k = damp(k, .46, 1.6, dt); this._encosta(g, k); }; j.pose = g.pose = 'parado'; j.P.expressao('feliz'); g.P.expressao('feliz'); await espera(1.3); this.giro = null; if (S.conjuge === g.id) gostar(S, g.id, 15);
  }
  /** prepara o píer, cobre a tela e devolve quando está tudo no lugar */
  async _arruma(titulo, sub, hora) {
    const J = this.J, S = J.S, j = J.jog; J.trocando = true; J.ent.soltar(); J.ui.veu(titulo, sub); J.som.toca('sino', .6); J.musCena = true; J.som.musica(null); await espera(1.1); if (j.coleta) j.pararColeta(); j.rola = j.acao = j.disparo = j.salto = null; J.monta.some?.(); if (hora && Math.abs(S.hora - hora) > .3) { J.passarHoras((hora - S.hora + 24) % 24); S.hora = hora; }
    if (S.conjuge && J.parceiro.g) { const g = J.parceiro.g; S.junto = null; J.parceiro.g = null; g.parceiro = false; J.gente._some(g); } this.gen = null; this._limpa(); for (const g of J.gente.l.filter((q) => dist(q.x, q.z, clamp(q.x, -48, -29), Z) < 2.2)) { g.P.raiz.visible = false; J.gente._some(g); }
    J.tm = 1e9; J.inter = null; this.elmo = !!S.esconde?.elmo; (S.esconde ||= {}).elmo = true; j.montar(S.ap); for (const a of j.armas || []) a.visible = false; // ninguém se despede de elmo
  }
  _solta() { const J = this.J, j = J.jog; for (const g of this.l) if (J.gente.l.includes(g)) g.P.raiz.visible = true; if (this.elmo === false) { delete J.S.esconde.elmo; j.montar(J.S.ap); if (J.barco.em) j.segurar(true); } this.elmo = null; this.passo = this.giro = this.vai = null; this.olha = null; j.pose = null; j.poseT = null; j.P.expressao('normal'); for (const a of j.armas || []) a.visible = true; J.cinema = false; J.musCena = false; J.tm = 0; J.cam.foco = null; J.trocando = false; this.em = false; this.grita = false; J.ui.semVeu(); J.ui.fecharFala(); }
  async cena() {
    const J = this.J, S = J.S, j = J.jog; if (this.em) return; this.em = true; try {
      await this._arruma('O último píer', 'A notícia correu. Quando você chegou, já não cabia mais ninguém.', 17.35); for (const g of this._monta()) if (g) g.ry = g.ry0; const id = S.conjuge && DESPEDIDA[S.conjuge] ? S.conjuge : 'u_celestine', D = DESPEDIDA[id] || RAINHA, N = NPCS[id]; if (id !== 'u_celestine' && !this.l.some((g) => g.id === id)) this._poe(id, ...ULTIMO, LESTE, 'par');
      j.por(CAIS + 1.6, Z, OESTE); j.pose = 'parado'; this.passo = (dt) => this._quadro(dt); J.cam.foco = { x: -37, y: 2.2, z: Z, d: 13, yaw: OESTE + .32, arf: .2 }; J.cam.yf = J.cam.foco.yaw; J.cam.af = .2; J.cam.alvo.set(-37, 2.2, Z); J.cam.dr = null; await espera(1.4); J.cinema = true; J.trocando = false; J.ui.semVeu(); this.grita = true; const V = this.l.filter((g) => g.papelCena === 'povo'); V.forEach((g, i) => { g.pose = i % 3 ? 'festa' : 'acenar'; J.depois(.8 + i * .7, () => this.grita && this._grito(g)); }); await espera(4.2);
      // a ata, e depois par por par
      this.vai = null; const plano = () => { J.cam.foco = { x: j.x - 1.4, y: j.y + 1.25, z: Z, d: 4.4, yaw: OESTE + .07, arf: .27 }; }; J.cam.foco = { x: CAIS, y: j.y + 1.3, z: Z, d: 4.6, yaw: OESTE + .07, arf: .25 }; await this._anda(-29.6, Z); this.grita = false; for (const g of V) g.pose = 'parado'; await this._fala('orlando', ATA); J.ui.fecharFala();
      for (let i = 0; i < 4; i++) { const C = COROAS[i]; this.olha = null; this.giro = plano; await this._anda(PARES[i] + .1, Z); this.giro = null; for (const [k, ...l] of C.l) { this._entrega = C; await this._fala(k, l, 2.9); } const P = ARMADURAS[C.da]; if (P && S.armaduras[C.da] == null) { E.ganharPeca(S, C.da); J.fx.solta(j.x, j.y + 1.3, j.z, ['#8fe0ff', '#ffe0a0', '#ffffff'], 22, { sobe: 2, vel: 1.2, grav: 0, forma: 1, tam: .2, vida: 1.1 }); J.som.toca('presente', .8); J.ui.titulao(P.nome, 'Presente das coroas. Vista na aba Personagem'); } J.ui.fecharFala(); for (const [k] of C.l) { const g = this.l.find((q) => q.id === k); if (g && !(k === id)) g.pose = 'reverencia'; } await espera(.9); }
      // duas pessoas da multidão dão um passo à frente, e a capitã diz a verdade
      this.olha = null; for (const [i, q] of V.slice(0, 2).entries()) { q.x = -43.6 + i * .1; q.z = Z + (i ? 1.5 : -1.5); q.ry0 = q.ry = i ? Math.PI : 0; q.P.raiz.position.set(q.x, this._alt(q.x, q.z), q.z); } this.giro = plano; await this._anda(-43.5, Z); this.giro = null; for (const [i, q] of V.slice(0, 2).entries()) await this._fala(q.id, [SORTE[(i + S.dia) % 3]], 2.7); J.ui.fecharFala(); const ela = this.l.find((g) => g.papelCena === 'par'); if (ela) ela.longe = true; await this._fala('zazu', CORDA, 3); J.ui.fecharFala(); if (ela) ela.longe = false; for (const [i, q] of V.slice(0, 2).entries()) { q.x = -36.4; q.z = Z + (i ? .5 : -.5); q.ry0 = q.ry = OESTE; q.P.raiz.position.set(q.x, this._alt(q.x, q.z), q.z); }
      // a música para. Só o mar
      let g = this.l.find((q) => q.id === id); if (id === 'u_celestine') { g.x = ULTIMO[0]; g.z = ULTIMO[1]; g.ry0 = g.ry = LESTE; } g.dobra = true; g.pose = 'parado'; this.par = g; this.olha = null; this.giro = () => { J.cam.foco = { x: j.x * .45 + g.x * .55, y: j.y + 1.3, z: Z, d: 3.5, yaw: OESTE - .1, arf: .16 }; }; await this._anda(g.x + 1.15, Z, 1.05); this.giro = null; this._foca(g, 2.5, .03); await espera(1.6);
      for (const t of D.c) await J.ui.fala(N, [this._txt(t)]); const v = await J.ui.fala(N, ['...'], [{ v: 'v', t: 'Eu volto. Prometo.' }, { v: 'm', t: 'Estou com medo.' }, { v: null, t: '(Abraçar, sem dizer nada)' }]); if (v) { g.P.expressao('feliz'); await J.ui.fala(N, [D[v]]); } await this._abraca(g, D, N); S.flags.promessa = id; S.flags.partida = S.dia; J.grava();
      await this._zarpa(g, D);
    } catch (e) { console.error(e); this._limpa(); this._solta(); S.flags.partida ||= S.dia; J.barco.embarca(); throw e; }
  }
  /** o barco sai, o píer fica pequeno e ninguém vai embora */
  async _zarpa(g, D) {
    const J = this.J, j = J.jog, B = J.barco; for (const q of this.l) { q.dobra = true; q.pose = q.papelCena === 'coroa' && q !== g ? 'parado' : 'acenar'; q.ry0 = OESTE; } j.pose = null; this.passo = null; for (const a of j.armas || []) a.visible = true; B.embarca(); const t0 = J.tempo; let olha = 0; this.passo = (dt) => { B.v = Math.min(5.4, (J.tempo - t0) * 1.6); B.comJogador(dt); if (!olha) J.cam.foco = { x: g.x - 1.6, y: g.P.altura * .8 + this._alt(...ULTIMO), z: g.z, d: 4.4, yaw: OESTE + .16, arf: .08 }; else { const q = j.P.raiz.position; J.cam.foco = { x: q.x, y: q.y + j.P.altura * .72, z: q.z, d: 2.9, yaw: LESTE + .16, arf: .07 }; } }; this.grita = true; await espera(2.4); J.baloes.diz(g, D.g, 'grito', { t: 3.8, alc: 200 }); await espera(3.9); olha = 1; J.cam.yf = LESTE + .16; J.cam.af = .07; J.cam.dr = null; { const q = j.P.raiz.position; J.cam.alvo.set(q.x, q.y + 1, q.z); } j.P.expressao('feliz'); this.l.filter((q) => q.papelCena !== 'coroa' && q !== g).forEach((q, i) => J.depois(.6 + i * 1.1, () => this.grita && this._grito(q))); for (const q of this.l) if (q !== g && q.papelCena === 'coroa') q.pose = 'acenar'; await espera(5.2); J.ui.titulao('Até logo', 'O continente ficou no píer até a vela sumir'); await espera(2.6); this._solta(); J.cam.yaw = j.ry; this.adeus = true; J.grava(); J.depois(1, () => J.ui.dica('O leme é seu. A ilha fica a oeste'));
  }

  /* ---------- lá embaixo e na volta ---------- */
  /** a vida ficou por um fio na jazida: a voz de quem abraçou você segura mais um passo. Uma vez por descida */
  promessa() {
    const J = this.J, S = J.S, x = J.exp, id = S.flags.promessa; if (!id || !x || x.promessa) return false; x.promessa = true; const D = DESPEDIDA[id] || RAINHA, j = J.jog; S.vida = Math.max(1, S.vida); j.curar(j.N.vidaMax * .3); j.invul = Math.max(j.invul || 0, 2.2); J.som.toca('presente', .9); J.lento?.(.35, .9); J.ui.titulao(`"${D.p}"`, primeiroNome(NPCS[id].nome)); for (let i = 0; i < 6; i++) J.depois(i * .18, () => J.fx.solta(j.x + R.entre(-.5, .5), j.y + 1.6, j.z + R.entre(-.5, .5), CORES, 3, { forma: 5, sobe: 1.4, vel: .6, grav: 0, tam: .28, vida: 1.4 })); return true;
  }
  /** atracou em casa. Sem ter vencido, um abraço, uma vez. Com a vitória, o porto inteiro */
  async voltou() {
    const J = this.J, S = J.S, j = J.jog, venceu = !!S.venceu?.colosso; if (!this.aqui || !S.flags.partida || !S.visitou.ilha || this.em || S.flags.gloria || (S.flags.regresso && !venceu)) return; this.em = true; S.flags.regresso = S.dia; try {
      await this._arruma('Porto Bruma', venceu ? 'Do mar, a primeira coisa que se ouve é o sino. Depois, o seu nome.' : 'Do mar, a primeira coisa que se vê é alguém no fim do píer.', S.hora >= 7 && S.hora < 17 ? 0 : 7.2); const id = S.conjuge && DESPEDIDA[S.conjuge] ? S.conjuge : 'u_celestine', D = DESPEDIDA[id] || RAINHA, g = this._poe(id, -40.5, Z, OESTE, 'par'), povo = []; this.par = g;
      if (venceu) { const V = this._povo().concat('zazu', 'orlando', 'u_hjalmar', 'u_asmira').filter((k, i, a) => k !== id && a.indexOf(k) === i); V.forEach((k, i) => povo.push(this._poe(k, -37.6 + Math.floor(i / 4) * 1.5, Z + ((i % 4) - 1.5) * .92, OESTE, 'povo'))); } j.por(-46.6, Z, LESTE); j.pose = 'parado'; this.olha = LESTE;
      let anda = false, f = 0; const base = (dt) => this._quadro(dt); this.passo = (dt) => { base(dt); if (anda) { const d = g.x - j.x; if (Math.abs(d) > .95) { g.x -= Math.min(4.6 * dt, d - .9); g.ry0 = OESTE; g.pose = 'correr'; g.t = f += dt * 9; } else { anda = false; g.pose = 'parado'; } } if (venceu && R() < dt * 22) J.fx.solta(j.x + R.entre(-3, 7), j.y + R.entre(3, 5), Z + R.entre(-3, 3), [R.de(['#a8433a', '#3f7a5a', '#c0913a', '#2f8f98', '#f4e8cc'])], 1, { forma: 3, vel: .5, sobe: 0, grav: .8, atrito: .5, vida: 3, tam: .16 }); };
      J.cam.foco = { x: -44.5, y: j.y + 1.3, z: Z, d: 4.8, yaw: LESTE - .5, arf: .08 }; J.cam.yf = J.cam.foco.yaw; J.cam.af = .08; J.cam.alvo.set(-44.5, j.y + 1.3, Z); await espera(.8); J.cinema = true; J.trocando = false; J.ui.semVeu(); if (venceu) { this.grita = true; J.som.toca('sino', 1); J.som.musica('festa'); povo.forEach((q, i) => { q.pose = i % 3 ? 'festa' : 'acenar'; if (i < CHEGADA.length) J.depois(.3 + i * .6, () => this.grita && J.baloes.diz(q, CHEGADA[i], 'grito', { t: 2.8 })); }); await espera(2.4); } await espera(1.6); g.P.expressao('feliz'); anda = true; for (let i = 0; i < 40 && anda; i++) await espera(.1); this.grita = false; j.P.expressao('feliz'); await this._abraca(g, D, NPCS[id], { curto: true });
      if (venceu) { J.ui.fecharFala(); this.olha = LESTE; povo.forEach((q) => { q.dobra = false; q.pose = 'festa'; q.P.expressao('feliz'); }); g.pose = 'festa'; j.pose = 'acenar'; J.cam.foco = { x: j.x + 2.6, y: j.y + 1.4, z: Z, d: 6.4, yaw: LESTE - .3, arf: .16 }; J.som.toca('vitoria', 1); await espera(4); }
    } finally { const g = this.par; this._solta(); this._limpa(); this.feito = null; j._poe(); J.cam.por(); if (g && S.conjuge === g.id) S.junto = g.id; if (venceu) J.depois(1.2, () => J.espera.noticia()); J.mudou(); J.grava(); }
  }
}
