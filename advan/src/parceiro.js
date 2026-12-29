// Quem se casou com você pode ir junto: anda do seu lado, sobe na garupa, ajuda na briga do próprio jeito e nunca cai.
import { posar } from './anim.js';
import { criarArma } from './pessoa.js';
import { empunhar } from './porte.js';
import { Montaria } from './montaria.js';
import { NPCS } from './gente_dados.js';
import { PAR, MUDANCA } from './falas_par.js';
import { semRepetir as de } from './memfala.js';
import { CASAS } from './dados.js';
import { gostar } from './estado.js';
import { primeiroNome } from './memoria.js';
import { R, dist, dampAng, clamp } from './util.js';

/** jeito de ajudar. perto: distância do golpe. apoio: o que faz de tempos em tempos */
export const AJUDA = {
  lirien: { txt: 'marca inimigos, e você causa 15% a mais neles', al: 8, cd: 3.4, pose: 'conjurar', dano: .35, cor: ['#7ae0a0', '#e8ffd8'], marca: true }, dorin: { txt: 'racha o chão e atordoa quem está perto', al: 1.5, cd: 4, pose: 'bater', arma: ['marreta', 1], dano: .8, cor: ['#a8804a', '#e0cc98'], area: 2.4, atordoa: .8 },
  helena: { txt: 'bate de marreta e empurra', al: 1.4, cd: 2.6, pose: 'bater', arma: ['marreta', 2], dano: .95, cor: ['#ff9a4a', '#fff2c0'], empurra: 5 }, sskar: { txt: 'joga pimenta, que deixa lento, e serve chá quando você se machuca', al: 5, cd: 4, pose: 'lanca', dano: .3, cor: ['#e0503a', '#ffb04a'], area: 2.2, lento: 2.2, queima: 2, cura: [.5, .1, 14] },
  bruna: { txt: 'luta no soco, na frente de todo mundo', al: 1.2, cd: 1.3, pose: 'soco1', dano: .6, cor: ['#ffd98a', '#ffffff'], empurra: 2 }, caelum: { txt: 'toca: inimigos ficam lentos e sua mana volta mais depressa', al: 9, cd: 5, pose: 'violino', dano: .15, cor: ['#8ab0ff', '#e8f0ff'], area: 4, lento: 2.4, mana: .07 },
  zarra: { txt: 'atira de longe com a besta', al: 10, cd: 2.2, pose: 'atirar', dano: .7, cor: ['#e0e8d0', '#ffffff'] }, edmund: { txt: 'cuida dos seus ferimentos no meio da briga', al: 7, cd: 6, pose: 'conjurar', dano: .12, cor: ['#8affb0', '#ffffff'], cura: [.75, .13, 11] },
  lio: { txt: 'enrola os inimigos em fitas de seda: ficam presos por um instante', al: 6, cd: 4.2, pose: 'conjurar', dano: .3, cor: ['#e07a8a', '#ffe0a0'], area: 2.6, atordoa: .7, lento: 2 }, ysmere: { txt: 'fura com a lança, na linha de frente', al: 2.2, cd: 1.9, pose: 'lanca', arma: ['lanca', 2], dano: .85, cor: ['#c8a0f0', '#ffffff'], empurra: 3 },
  signe: { txt: 'joga bombinhas de carvão que estouram em volta do alvo', al: 8, cd: 3.8, pose: 'lanca', dano: .55, cor: ['#ff9a4a', '#ffe8a0'], area: 2.6, empurra: 3 }, torvald: { txt: 'fica na sua frente, afasta quem chega perto e deixa o inimigo lento', al: 1.7, cd: 2.8, pose: 'bater', arma: ['machado', 1], dano: .7, cor: ['#a8d0f0', '#ffffff'], empurra: 4, lento: 1.6 },
};
const dono = Montaria.prototype;

export class Parceiro {
  constructor(J) { this.J = J; this.g = null; this.x = this.z = this.y = this.ry = 0; this.cd = 0; this.cdc = 0; this.cf = 40; this.vm = 0; }
  _ate(...a) { return dono._ate.apply(this, a); } _reto(...a) { return dono._reto.apply(this, a); }
  get id() { return this.J.S?.junto || null; }
  /** chamado e mandado para casa pela conversa */
  chamar(g) { const S = this.J.S; S.junto = g.id; const i = this.J.gente.l.indexOf(g); if (i >= 0) this._adota(g); this.J.ui.dica(`${primeiroNome(g.N.nome)} vai com você: ${AJUDA[g.id]?.txt || ''}`); this.cf = 25; }
  dispensar() { const J = this.J, S = J.S, g = this.g; S.junto = null; this.g = null; if (!g) return; g.parceiro = false; g.fixo = true; g.k = 'indo'; g.P.corpo.rotation.x = 0; if (J.gente.l.includes(g)) { J.gente.onde && (J.gente.onde[g.id] = null); const s = J.gente._porta(J.reg, { l: 'casa', casa: S.larPar || S.lar }) || J.reg.saidas?.[0] && [J.reg.saidas[0].x, J.reg.saidas[0].z, 0]; if (s && !J.reg.expedicao) J.gente._vai(g, { x: s[0], z: s[1], ry: s[2] || 0 }, true); else J.gente._some(g); } }
  _adota(g) { this.g = g; g.parceiro = true; g.fixo = g.anda = g.casa = false; g.ida = null; g.vaga = null; g.k = 'junto'; g.pose = 'parado'; g.noite = null; g.P.expressao('normal'); g.banco = undefined; this.J.gente._objeto(g); this.x = g.x; this.z = g.z; this.ry = g.ry; this.rota = null; this.hc = null; this._arma(); this.J.gente._solidos(); }
  _arma() { const g = this.g, A = AJUDA[g.id]?.arma, quer = !!A && !this.J.reg.seguro && !this.J.reg.interno; g.semArma = !quer; if (g.N.obj) this.J.gente._objeto(g, null); if (g.arma) { g.arma.traverse((o) => o.geometry?.dispose()); g.arma.removeFromParent(); g.arma = null; g.P.arma = null; } if (quer) g.arma = empunhar(g.P, A[0], criarArma(...A)); }
  _larga() { const J = this.J, j = J.jog, alto = J.reg.altos, [x, z] = J.reg.livre(j.x - Math.sin(j.ry) * (alto ? .7 : 1.6), j.z - Math.cos(j.ry) * (alto ? .7 : 1.6), .34, alto ? { y: j.y } : {}); if (alto) this.y = J.reg.pisar(x, z, j.y + .5); this.x = x; this.z = z; this.ry = j.ry; this.rota = null; this.preso = 0; }
  /** fala curta em balão, sem encher */
  diz(k, espera = 0) { const J = this.J, l = PAR[this.g?.id]?.[k]; if (!l || this.g.falando || (espera && J.tempo - ((this.dito ||= {})[k] ?? -1e9) < espera)) return false; (this.dito ||= {})[k] = J.tempo; J.baloes.diz(this.g, de(l), 'fala', { comigo: true, sit: k }); return true; }

  atualizar(dt) {
    const J = this.J, S = J.S, id = this.id; if (!J.jogando || !S || J.partida?.em) return; if (!id) { if (this.g) this.dispensar(); return; } if (S.conjuge !== id) { S.junto = null; return; } const j = J.jog, reg = J.reg;
    if (!this.g || !J.gente.l.includes(this.g)) { if (J.trocando || J.cinema) return; const v = J.gente.l.find((q) => q.id === id); this._larga(); const g = v || J.gente.poe(id, this.x, this.z, j.ry, { semArma: true }); this._adota(g); if (!v) this._larga(); this.reg = reg.id; this.chegou = 3; }
    const g = this.g; if (J.carona.em || J.barco.em) { g.P.raiz.visible = false; this.garupa = true; this.x = g.x = j.x; this.z = g.z = j.z; return; } g.P.raiz.visible = true; if (g.lar) { this.x = g.x; this.z = g.z; this.ry = g.ry; return; } if (this.reg !== reg.id) { this.reg = reg.id; this._larga(); this._arma(); this.chegou = 3; } if ((g.falando && !J.monta.em) || g.fixoCena) { // montado, conversa sem descer: parar aqui deixava a pessoa no ar
      g.ry = this.ry = dampAng(g.ry, Math.atan2(j.x - g.x, j.z - g.z), 6, dt); posar(g.P, { nome: g.falando || 'parado', t: J.tempo }, dt, 0, J.tempo); g.P.raiz.rotation.y = g.ry; this.x = g.x; this.z = g.z; return; }
    const M = J.monta, r = g.P.raiz; g.t += dt; if (M.em) {
      const p = j.P.raiz.position, k = (.4 + (M.M.lado || .3) * .25) * (J.carona.leva ? 2 : 1), alt = (M.quad || .8) * (1 - g.P.altura / j.P.altura); this.x = g.x = p.x - Math.sin(M.ry) * k; this.z = g.z = p.z - Math.cos(M.ry) * k; this.y = p.y; r.position.set(g.x, p.y + alt + .03, g.z); r.rotation.y = g.ry = this.ry = M.ry; r.visible = !j.escondido; posar(g.P, M.pose(), dt, M.vm, J.tempo); this.garupa = true; if (dt) this._comenta(dt); return; }
    if (this.garupa) { this.garupa = false; this._larga(); } let vel = 0, nome = null, ta = J.tempo; const d = dist(this.x, this.z, j.x, j.z), vj = Math.hypot(j.vx || 0, j.vz || 0);
    if (reg.altos) { if (Math.abs(this.y - j.y) > 6 && d < 9) this.preso = (this.preso || 0) + dt * .3; reg.pe = this.y; }
    if (dt && !J.parado && !J.cinema) {
      if (d > 26 || this.preso > 1.6) this._larga(); const b = this._ajuda(dt, d); if (b) { vel = b.vel; nome = b.nome; if (b.t != null) ta = b.t; } else {
        const a = j.ry - Math.PI * .7, tx = j.x + Math.sin(a) * 1.5, tz = j.z + Math.cos(a) * 1.5, q = dist(this.x, this.z, tx, tz); if (this.indo || q > (vj > 1 ? .6 : 2.4)) { this.indo = q > .4; if (this.indo) vel = this._ate(dt, tx, tz, Math.min(Math.max(5.6, vj * 1.3), vj * .92 + q * 2 + .3), .28); } else if (d < 4) this.ry = dampAng(this.ry, Math.atan2(j.x - this.x, j.z - this.z), 2.5, dt); if (d < .7 && d > .01) [this.x, this.z] = reg.mover(this.x, this.z, (this.x - j.x) / d * dt * 2.5, (this.z - j.z) / d * dt * 2.5, .28); }
      this._comenta(dt);
    }
    g.x = this.x; g.z = this.z; g.ry = this.ry; if (reg.altos) { g.y = this.y; reg.pe = j.y; } const y = reg.pisar(g.x, g.z, this.y + .5), ag = reg.aguaY != null ? reg.funda(g.x, g.z) : 0, nada = ag > 1 && y < reg.aguaY - .9; /* em cima da ponte não se nada */ this.y = nada ? reg.aguaY - 1.05 : y; this.vm += (vel - this.vm) * Math.min(1, dt * 12); if (!nome) { this.f = (this.f || 0) + dt * (this.vm > 3.4 ? 2.6 + this.vm * 1.42 : 3 + this.vm * 1.9); nome = nada ? 'nadar' : this.vm < .3 ? (J.luta.lutando ? 'guarda' : 'parado') : this.vm > 3.4 ? 'correr' : 'andar'; ta = this.vm < .3 && !nada ? J.tempo : this.f; }
    r.position.set(g.x, this.y, g.z); r.rotation.y = g.ry; posar(g.P, { nome, t: ta }, dt, this.vm, J.tempo); if (g.obj) { if (J.luta.lutando) g.obj.anima(); else J.gente._objeto(g, null); }
  }

  /** golpe ou apoio, cada pessoa do seu jeito. Ninguém mira nela */
  _ajuda(dt, d) {
    const J = this.J, L = J.luta, j = J.jog, S = J.S, A = AJUDA[this.id], N = j.N; if (!A) return null; this.cd -= dt; this.cdc -= dt; const a = this.acao; if (a) { a.t += dt; const k = a.t / a.dur; if (a.e?.vida > 0) this.ry = dampAng(this.ry, Math.atan2(a.e.x - this.x, a.e.z - this.z), 12, dt); if (k > .45 && !a.feito) { a.feito = true; a.f(); } if (k >= 1) this.acao = null; return { vel: 0, nome: a.nome, t: a.nome === 'violino' ? a.t : Math.min(1, k) }; }
    if (!L.lutando || j.caido || J.reg.salvo(j.x, j.z)) return null; if (A.pose === 'violino') this.J.gente._objeto(this.g, 'violino'); if (A.cura && this.cdc <= 0 && S.vida / N.vidaMax < A.cura[0]) { this.cdc = A.cura[2]; this.diz('ferido', 25); this.acao = { t: 0, dur: .9, nome: 'conjurar', f: () => { j.curar(N.vidaMax * A.cura[1]); J.fx.solta(j.x, j.y + 1, j.z, A.cor, 16, { sobe: 2.4, vel: 1, grav: 0, tam: .22, forma: 1, vida: .9 }); J.som.toca('presente', .5); } }; return null; }
    if (S.vida / N.vidaMax < .3) this.diz('ferido', 60); if (d > 13) return null; let e = this.alvo; if (!L.ini.includes(e) || !(e.vida > 0) || e.rendido || dist(e.x, e.z, j.x, j.z) > 11) { e = null; let m = 99; for (const q of L.perto(j.x, j.z, 10)) if (q.vida > 0 && !q.rendido && !['parado', 'volta', 'caido'].includes(q.estado)) { const w = dist(q.x, q.z, this.x, this.z) + (A.marca && J.tempo < (q.marca || 0) ? 6 : 0); if (w < m) { m = w; e = q; } } this.alvo = e; } if (!e) return null;
    const D = dist(e.x, e.z, this.x, this.z), al = A.al + (A.al < 2 ? e.d.raio : 0); if (D > al || !this._reto(this.x, this.z, e.x, e.z, .1)) return { vel: this._ate(dt, e.x, e.z, 5.8, .28), nome: null }; this.ry = dampAng(this.ry, Math.atan2(e.x - this.x, e.z - this.z), 9, dt); if (this.cd > 0) return { vel: 0, nome: 'guarda' }; this.cd = A.cd; this.diz('luta', 45); this.soco = !this.soco; this.acao = { t: 0, dur: A.pose === 'violino' ? 1.6 : A.al < 2 ? .55 : .75, e, nome: A.pose === 'soco1' && this.soco ? 'soco2' : A.pose, f: () => this._acerta(A, e) }; return { vel: 0, nome: 'guarda' };
  }
  _acerta(A, e) {
    const J = this.J, fx = J.fx, j = J.jog, N = j.N, y = e.y + e.M.altura * .55, bruto = N.atq * A.dano, op = { tick: true, de: this, empurra: A.empurra || 0, atordoa: A.atordoa, lento: A.lento, queima: A.queima }; if (e.vida <= 0) return; if (A.marca) { e.marca = J.tempo + 7; fx.anel(e.x, e.y + .05, e.z, e.d.raio + .7, ...A.cor, .6); fx.solta(e.x, e.y + e.M.altura + .3, e.z, A.cor, 8, { vel: .6, sobe: 1, grav: 0, forma: 1, tam: .24, vida: 1 }); }
    if (A.al > 2) { const h = this.y + 1.2, n = 7; for (let i = 0; i < n; i++) { const k = i / (n - 1); fx.solta(this.x + (e.x - this.x) * k, h + (y - h) * k + (A.area ? Math.sin(k * Math.PI) * .9 : 0), this.z + (e.z - this.z) * k, A.cor, 2, { vel: .3, sobe: .3, tam: .16, grav: 0, forma: 1, vida: .3 }); } } else fx.corte(e.x, y, e.z, this.ry, A.cor[1], A.cor[0], { raio: 1, ang: 1, incl: .4, dur: .18 });
    J.som.toca(A.pose === 'violino' ? 'presente' : A.al < 2 ? 'acerto' : 'corte', .35); if (A.mana && J.S.estilo) { J.S.mana = Math.min(N.manaMax, J.S.mana + N.manaMax * A.mana); fx.solta(j.x, j.y + 1.2, j.z, A.cor, 8, { sobe: 1.6, vel: .7, grav: 0, forma: 1, tam: .18, vida: .8 }); }
    if (A.area) { fx.anel(e.x, e.y + .05, e.z, A.area, ...A.cor, .4); for (const q of J.luta.perto(e.x, e.z, A.area)) if (q.vida > 0 && !q.rendido) J.luta.ferir(q, bruto, op); } else J.luta.ferir(e, bruto, op);
  }

  /** comentários do caminho */
  _comenta(dt) {
    const J = this.J, reg = J.reg; if (this.chegou > 0) { this.chegou -= dt; if (this.chegou <= 0 && PAR[this.g.id]?.[reg.id]) this.diz(reg.id, 240); return; } if (J.luta.lutando) { this.brigou = true; return; } if (this.brigou) { this.brigou = false; if (R() < .55 && this.diz('ganhou', 90)) return; } this.cf -= dt; if (this.cf > 0 || !J.baloes.livre) return; this.cf = R.entre(35, 75);
    const l = [J.monta.em && 'monta', J.amb.chuva > .3 && !reg.interno && 'chuva', (J.S.hora > 20 || J.S.hora < 4.5 || reg.caverna) && !reg.interno && 'escuro', PAR[this.g.id]?.[reg.id] && reg.id, 'anda', 'anda'].filter(Boolean); this.diz(R.de(l), 30);
  }

  /* ---------- em casa ---------- */
  /** de madrugada dorme ou faz o que gosta. O dia decide, para não mudar no meio da noite */
  madrugada(g, reg) {
    const S = this.J.S, h = S.hora, noite = h >= 22.5 || h < 6; if (!noite) { if (g.noite) { g.noite = null; g.P.expressao('normal'); g.quieto = false; g.pose = 'parado'; this.J.gente._objeto(g); g.anda = true; g.semArma = true; this.J.gente._arma(g); [g.x, g.z] = reg.livre(g.x, g.z, .32); g.P.raiz.position.y = 0; } return; } if (g.noite) { if (g.noite === 'dorme') g.P.expressao('pisca'); return; } const n = h >= 22.5 ? S.dia : S.dia - 1, cama = S.casas[reg.casaId]?.moveis.find((m) => m.tipo === 'cama'), faz = !cama || (n * 7 + g.id.length) % 5 < 3; g.noite = faz ? 'faz' : 'dorme'; g.vai = null; g.anda = false; g.quieto = true; g.hx = g.hz = null; const A = PAR[g.id]?.noite;
    if (faz) { g.pose = A?.pose || 'bracos'; this.J.gente._objeto(g, A?.obj); if (cama && dist(g.x, g.z, cama.x, cama.z) < 2) [g.x, g.z] = reg.livre(cama.x + 2.1, cama.z + .6, .32); g.ry = g.ry0 = .5; if (g.pose === 'martelar') { g.semArma = false; this.J.gente._arma(g); } } else { g.pose = 'deitado'; const s = Math.sin(cama.ry || 0), c = Math.cos(cama.ry || 0), l = g.P.altura * .5 - .1, lado = .26; g.x = cama.x + s * l + c * lado; g.z = cama.z + c * l - s * lado; g.ry = g.ry0 = cama.ry || 0; g.cama = .62; }
  }
  /** frase de quem está acordado ou não */
  falaNoite(g) { if (g.noite === 'dorme') return R.de(['Hmm... cinco minutos... ou anos...', '(resmunga alguma coisa e puxa a coberta)', '...não, o ganso não... deixa o ganso... zzz']); return g.noite === 'faz' ? de(PAR[g.id].noite.falas) : null; }
  saiu(g) { this._balaoDe(g, 'tchau'); } voltou(g) { this._balaoDe(g, 'volta'); }
  _balaoDe(g, k) { const l = PAR[g.id]?.[k]; if (l) this.J.baloes.diz(g, de(l), 'fala', { comigo: true, t: 5, sit: k }); }
  /** você mesmo leva quem ama para a casa nova */
  async mudanca() { const J = this.J, S = J.S, g = this.g, casa = J.reg.casaId; if (!g || J.reg.id !== 'casa' || !S.larPar || casa === S.larPar || casa !== S.lar) return; const n = primeiroNome(g.N.nome), e = await J.ui.fala(g.N, [PAR[g.id]?.casaNova?.[0] || 'Então é aqui?'], [{ v: 1, t: 'É aqui que a gente mora agora' }, { v: 0, t: 'Só vim mostrar' }]); J.ui.fecharFala(); if (!e) return; S.larPar = casa; gostar(S, g.id, 5); J.som.toca('vitoria', .8); J.fx.solta(g.x, 1.9, g.z, ['#e8607a', '#ffb0c0'], 14, { forma: 5, sobe: 2, vel: .8, grav: 0, tam: .3, vida: 1.2 }); J.ui.titulao(`${S.nome} e ${n}`, `Agora moram em: ${CASAS[casa].nome}`); J.grava(); }
  queixa() { const S = this.J.S; return S.conjuge && S.larPar && S.lar !== S.larPar && R() < .5 ? R.de(MUDANCA) : null; }
}
