// Os quatro dias antes do barco e o mundo depois da volta: quem pergunta, quem cerca você, quem chora em casa, a cerimônia e a estátua.
import * as T from 'three';
import * as F from './falas_espera.js';
import * as M from './falas_espera_mais.js';
import { diaE, emGloria, NOMES_DIA } from './espera_regras.js';
import { COROAS } from './falas_partida.js';
import { NPCS } from './gente_dados.js';
import { ITENS, ARMADURAS } from './dados.js';
import { gostar, visArmadura, ganharPeca } from './estado.js';
import { CIDADES, racaDe, troca, mudaRep } from './memoria.js';
import { semRepetir as de } from './memfala.js';
import { criarPessoa, criarArma } from './pessoa.js';
import { sorteiaPessoa } from './gente.js';
import { posar } from './anim.js';
import { empunhar } from './porte.js';
import { Montador, cxb, cil } from './geo.js';
import { matCena } from './toon.js';
import { MISSOES } from './missoes.js';
import { R, sorte, dist, dampAng, clamp, damp } from './util.js';

const espera = (s) => new Promise((r) => setTimeout(r, s * 1000)), CORES = ['#e8607a', '#ffb0c0', '#ffe0ea'], CONF = ['#a8433a', '#3f7a5a', '#c0913a', '#2f8f98', '#f4e8cc'];
/** onde fica a estátua na Cidade da União: entre a ponte do lago e o Cristal, olhando para quem chega */
export const LUGAR_U = [0, 77.5, 0];
F.RUA.forEach((l, i) => l.push(...M.RUA_M[i])); F.PAPO.push(...M.PAPO_M); for (const p in F.ABRE) F.ABRE[p].forEach((l, i) => l.push(...M.ABRE_M[p][i])); F.GUARDA.dia.push(...M.GUARDA_M); F.BALCAO.dia.push(...M.BALCAO_M); F.VIAGEM.push(...M.VIAGEM_M);
const num = (t) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7) >>> 0;

export class Espera {
  constructor(J) { this.J = J; this.t = 0; this.fas = null; this.kids = []; }
  get S() { return this.J.S; }
  get d() { return diaE(this.S); }
  /** uma façanha sua, das que aconteceram mesmo. A da ilha é a que mais corre */
  feito() { const S = this.S, l = Object.keys(F.FEITO).filter((k) => S.venceu?.[k]); return de(F.FEITO[l.includes('colosso') && R() < .55 ? 'colosso' : l.length ? R.de(l) : 'colosso']); }
  _t(t) { return troca(this.J, t, { feito: /\{feito\}/.test(t) ? this.feito() : '', nome: this.S.nome }); }
  /** escolhe o que você ainda não ouviu. A lista do que já foi dito vai no jogo salvo: fechar e abrir não faz ninguém se repetir */
  nova(l) {
    const S = this.S, o = (S.flags.ouviu ||= []), k = (q) => num(JSON.stringify(q)); let q = l.filter((t) => !o.includes(k(t))); if (!q.length) { const v = new Set(l.map(k)); S.flags.ouviu = o.filter((n) => !v.has(n)); q = l; }
    const t = de(q); S.flags.ouviu.push(k(t)); return t;
  }
  /** o que se diz na rua hoje: a lista do dia mais a do povo de quem fala. Criança diz coisa de criança */
  _rua(g) { const p = g.id ? racaDe(g.id) : g.P?.ap?.raca || 'humano'; return this.nova((g.P?.ap?.escala || 1) < .8 || /^crianca/.test(g.id || '') ? M.RUA_CRIANCA : R() < .3 ? M.RUA_POVO[p] || M.RUA_POVO.humano : F.RUA[this._dia()]); }
  _dia() { return clamp(this.d - 1, 0, 3); }

  /* ---------- o que as pessoas dizem ---------- */
  /** balão de quem passa. null: que fale de outra coisa */
  rua(g) {
    const S = this.S, d = this.d; if (g.id && S.conjuge === g.id) return null; const guarda = /^guarda/.test(g.id || '');
    if (d != null) { if (R() > .8) return null; return this._t(guarda ? this.nova(F.GUARDA.dia) : g.N.loja && R() < .4 ? this.nova(F.BALCAO.dia) : this._rua(g)); } if (!emGloria(S)) return null; if (R() > (S.dia - S.flags.gloria < 10 ? .65 : .28)) return null; return this._t(de(guarda ? F.GUARDA.volta : g.N.loja && R() < .4 ? F.BALCAO.volta : F.G_RUA));
  }
  papo() { const S = this.S, l = this.d != null ? F.PAPO : emGloria(S) ? F.G_PAPO : null; if (!l || R() > (this.d != null ? .6 : .35)) return null; const f = this.feito(); return (this.d != null ? this.nova(l) : de(l)).map(([q, t]) => [q, t.replace('{feito}', f)]); }
  /** morador sem nome */
  solto(g) { const S = this.S; if (this.d != null) return this._t(this._rua(g)); return emGloria(S) && R() < .6 ? this._t(de(F.G_RUA.filter((t) => !/^[A-ZÀ-Ú! ]{8}/.test(t) || g))) : null; }
  /** a primeira frase da conversa do dia. Devolve as linhas, ou null para seguir como sempre */
  async abre(g, id) {
    const S = this.S, N = g.N, d = this.d; if (S.conjuge === id) return this._abrePar(g, id); if (N.ajudante) return null; const k = 'esp_' + id; if (S.flags[k] === S.dia && (d == null || R() < .3)) return null; const guarda = /^guarda/.test(id), pv = racaDe(id);
    if (d != null) {
      S.flags[k] = S.dia; this._da(id); if (F.DE[id] && !S.flags['espd_' + id]) { S.flags['espd_' + id] = 1; return F.DE[id].map((t) => this._t(t)); } if (F.AMIGO[id] && !S.flags['espd_' + id]) { S.flags['espd_' + id] = 1; return [this._t(F.AMIGO[id])]; }
      return [this._t(guarda ? this.nova(F.GUARDA.dia) : /^crianca/.test(id) ? this.nova(M.RUA_CRIANCA) : N.loja && R() < .45 ? this.nova(F.BALCAO.dia) : this.nova(F.ABRE[pv][d <= 1 ? 0 : d === 2 ? 1 : 2]))];
    }
    if (!emGloria(S)) return null; if (S.flags['glo_' + id] && R() > .3) return null; S.flags[k] = S.dia; S.flags['glo_' + id] = 1; return [this._t(guarda ? de(F.GUARDA.volta) : N.loja && R() < .45 ? de(F.BALCAO.volta) : de(F.G_ABRE[pv]))];
  }
  /** põem uma coisinha na sua mão para a viagem. Uma vez */
  _da(id) { const J = this.J, S = this.S, it = F.DA[id]; if (!it || S.flags['da_' + id]) return; S.flags['da_' + id] = 1; J.depois(1, () => { J.pegou(it, 1); J.som.toca('presente', .7); J.ui.dica(`Para a viagem: ${ITENS[it].nome.toLowerCase()}. Não aceitam dinheiro`); }); }
  temConversa(id) { const S = this.S; if (S.conjuge === id || S.flags['via_' + id] === S.dia) return null; return this.d != null ? 'Falar da viagem' : emGloria(S) ? 'Contar da ilha' : null; }
  async conversa(g, N, id) {
    const J = this.J, S = this.S; S.flags['via_' + id] = S.dia; const q = this.d != null ? this.nova(F.VIAGEM) : F.CONTA[(num(id) + S.dia) % F.CONTA.length], [t, ...r] = q; const v = await J.ui.fala(N, [this._t(t)], r.map(([o], i) => ({ v: i, t: this._t(o) }))); if (v == null) return; g.P.expressao('feliz'); gostar(S, id, 2); await J.ui.fala(N, [this._t(r[v][1])]);
  }

  /* ---------- quem mora com você ---------- */
  async _abrePar(g, id) {
    const S = this.S, d = this.d, P = F.PAR_ESPERA[id]; if (!P) return null; if (d != null) {
      if (!S.flags.parSoube) { await this._soube(g, P); return ['...', 'Fala comigo. De outra coisa. De qualquer coisa.']; } if (d >= 3 && S.hora >= 17 && !S.flags.parNoite) { await this._noite(g, P); return ['...']; }
      if (S.flags.parDia === S.dia) return M.PAR_M[id] ? [this._t(this.nova(M.PAR_M[id]))] : null; S.flags.parDia = S.dia; return [this._t(P.dia[clamp(d - 1, 0, 2)])];
    }
    return null;
  }
  _lagrimas(g, dt) { if (R() < dt * 2.2) { const p = g.P.raiz.position, s = R() < .5 ? 1 : -1, a = g.ry; this.J.fx.solta(p.x + Math.sin(a) * .2 + Math.cos(a) * .09 * s, p.y + g.P.altura * .83, p.z + Math.cos(a) * .2 - Math.sin(a) * .09 * s, ['#bfe8ff', '#8fd0ff'], 1, { forma: 4, vel: .12, sobe: .2, grav: 4, tam: .075, vida: .7 }); } }
  /** a notícia chegou em casa. Cada par reage do seu jeito */
  async _soube(g, P) {
    const J = this.J, S = this.S, N = g.N; S.flags.parSoube = S.dia; if (P.jeito === 'chora') { g.P.expressao('dor'); this.chora = g; } else g.P.expressao(P.jeito === 'briga' ? 'dor' : 'normal'); try {
      for (const t of P.soube) await J.ui.fala(N, [this._t(t)]); const v = await J.ui.fala(N, ['...'], [{ v: 'p', t: 'Eu preciso ir.' }, { v: 'e', t: 'E se eu não voltar?' }, { v: 'h', t: 'Vem cá.' }]); if (v !== 'h') await J.ui.fala(N, [this._t(P[v || 'p'])]); this.chora = null; await this._abraco(g, 3.2); await J.ui.fala(N, [this._t(P.h)]); gostar(S, g.id, 8);
    } finally { this.chora = null; g.P.expressao('normal'); J.grava(); }
  }
  /** a última noite. Ninguém dorme direito */
  async _noite(g, P) {
    const J = this.J, S = this.S, N = g.N; S.flags.parNoite = S.dia; J.som.musica('casa'); J.musCena = true; if (P.jeito === 'chora') this.chora = g; g.P.expressao(P.jeito === 'chora' ? 'dor' : 'normal'); try {
      for (const t of P.noite) await J.ui.fala(N, [this._t(t)]); const v = await J.ui.fala(N, ['...'], [{ v: 1, t: 'Eu amo você.' }, { v: 2, t: '(Não dizer nada e ficar)' }]); this.chora = null; await this._abraco(g, 4.5, true); g.P.expressao(v === 1 ? 'feliz' : 'pisca'); await J.ui.fala(N, [this._t(P.fim)]); gostar(S, g.id, 12); J.jog.efeitos.push({ dano: .12, vel: .05, t: 600, nome: 'carinho' }); J.jog.refaz(); J.ui.dica('Alguém espera por você: +12% de dano por um bom tempo');
    } finally { this.chora = null; J.musCena = false; J.tm = 0; g.P.expressao('normal'); J.grava(); }
  }
  /** deitar na véspera, com quem você ama em casa: antes do sono vem a conversa. true: houve */
  async vespera() {
    const J = this.J, S = this.S, id = S.conjuge, P = F.PAR_ESPERA[id]; if (!P || J.reg.id !== 'casa' || !(this.d >= 3) || S.flags.parNoite || S.hora < 17) return false; const g = J.gente.l.find((q) => q.id === id); if (!g || J.cinema) return false; J.lar?.larga?.(g); const cama = g.noite; if (cama) { g.noite = null; g.cama = undefined; g.pose = 'parado'; [g.x, g.z] = J.reg.livre(J.jog.x + .9, J.jog.z + .9, .3); g.P.raiz.position.set(g.x, J.reg.pisar(g.x, g.z), g.z); }
    J.focar(g); g.falando = 'falar'; try { await this._noite(g, P); } finally { g.falando = null; J.focar(null); J.ui.fecharFala(); } return true;
  }
  /** abraço em qualquer lugar: os dois de frente, câmera perto */
  async _abraco(g, dur, longo) {
    const J = this.J, j = J.jog; J.ui.fecharFala(); if (J.monta.em) J.monta.descer(true); const cin = J.cinema, fx = g.fixoCena, fl = g.falando; J.cinema = true; g.fixoCena = true; g.falando = null; const po = g.pose; let k = Math.max(.25, dist(g.x, g.z, j.x, j.z) / 2), t = 0; const a = Math.atan2(g.x - j.x, g.z - j.z) || 0, mx = (g.x + j.x) / 2, mz = (g.z + j.z) / 2; j.pose = g.pose = 'abraco'; g.t = 0; j.P.expressao('pisca'); g.P.expressao('pisca'); const yaw = a + Math.PI / 2 + .3; J.som.toca('presente', .4);
    this.passo = (dt) => { t += dt; k = damp(k, .2, 5, dt); const kk = Math.min(k, .9), s = Math.sin(a) * kk, c = Math.cos(a) * kk; j.x = mx - s; j.z = mz - c; g.x = mx + s; g.z = mz + c; j.ry = dampAng(j.ry, a, 9, dt); g.ry0 = a + Math.PI; const y = J.reg.pisar(mx, mz, j.y + .4); J.cam.foco = { x: mx, y: y + Math.min(g.P.altura, j.P.altura) * .82, z: mz, d: longo ? clamp(2.9 - t * .12, 2.2, 2.9) : 2.7, yaw, arf: .04 }; if (R() < dt * 1.4) J.fx.solta(mx, y + 1.7, mz, CORES, 1, { forma: 5, sobe: 1.1, vel: .5, grav: 0, tam: .24, vida: 2 }); };
    await espera(dur); this.passo = null; j.pose = null; g.pose = po; g.fixoCena = fx; g.falando = fl; const s = Math.sin(a) * .55, c = Math.cos(a) * .55; [j.x, j.z] = J.reg.livre(mx - s, mz - c, .3, J.reg.altos ? { y: j.y } : {}); [g.x, g.z] = J.reg.livre(mx + s, mz + c, .3, J.reg.altos ? { y: j.y } : {}); j.P.expressao('normal'); J.cinema = cin; J.cam.foco = null; J.focar(g);
  }

  /* ---------- a cada quadro ---------- */
  atualizar(dt) {
    const J = this.J, S = this.S; if (!S || !J.jogando) return; if (this.passo) this.passo(dt); if (this.chora && J.gente.l.includes(this.chora)) this._lagrimas(this.chora, dt); if (this.fas) this._cerco(dt); if (this.kids.length) this._brinca(dt); const reg = J.reg; if (reg?.id === 'uniao') this.monumento(reg);
    this.t -= dt; if (this.t > 0) return; this.t = .5; if (J.trocando || J.cinema || J.parado || J.noTitulo || J.exp || J.luta.lutando || J.barco.em || J.partida.em || J.ui.falaEl) return; const d = this.d, h = S.hora;
    // o nome de cada dia, quando ele começa
    if (d != null && d > 0 && (S.flags.diaE || 0) < d && h >= 5) { S.flags.diaE = d; const n = NOMES_DIA[Math.min(4, d)]; if (d <= 4 || S.flags.diaE4 !== 1) { J.som.toca('sino', .6); J.ui.titulao(...n); } if (d >= 4) S.flags.diaE4 = 1; J.mudou(); J.grava(); return; }
    // quem volta sem passar pelo porto também volta: a notícia corre sozinha
    if (!S.flags.gloria && S.venceu?.colosso && CIDADES[reg.id] && !(reg.id === 'porto' && S.flags.noBarco)) { if ((this.tn = (this.tn || 0) + .5) > 6) this.noticia(); return; } this.tn = 0;
    if (emGloria(S) && reg.id === 'uniao') { if (!S.estatuaU && dist(J.jog.x, J.jog.z, LUGAR_U[0], LUGAR_U[1]) < 15 && !J.monta.voando) { this.cerimonia(); return; } if (S.estatuaU && !this.kids.length && h > 8 && h < 19) this._chamaKids(reg); }
    if (d == null) return; const id = S.conjuge, g = id && J.gente.l.find((q) => q.id === id); // em casa, ou ao seu lado, a pessoa não espera você puxar assunto
    if (g && !g.falando && !g.noite && !g.lar && !g.ida && !J.monta.em && dist(g.x, g.z, J.jog.x, J.jog.z) < 3.4 && F.PAR_ESPERA[id] && (!S.flags.parSoube && d >= 1 || d >= 3 && h >= 18 && !S.flags.parNoite)) { this._parVem(g, F.PAR_ESPERA[id]); return; }
    if (S.flags.cerco === S.dia || this.fas || d < 1 || !CIDADES[reg.id] || reg.interno || h < 7 || h > 21.5 || J.monta.em) { this.tc = 12; return; } if ((this.tc = (this.tc ?? 12) - .5) <= 0) { this.tc = 5; this._comecaCerco(d); }
  }
  async _parVem(g, P) { const J = this.J; J.focar(g); g.falando = 'falar'; J.gente.para?.(g); try { if (this.S.flags.parSoube) await this._noite(g, P); else await this._soube(g, P); } finally { g.falando = null; J.focar(null); J.ui.fecharFala(); } }

  /* ---------- cercado de gente ---------- */
  _comecaCerco(d) {
    const J = this.J, S = this.S, j = J.jog, n = d === 1 ? 0 : d === 2 ? 1 : d === 3 && S.hora < 17 ? 2 : 3, crianca = n === 2; if (J.reg.enterrado(j.x, j.z, 1.6) > .3) return; let l = crianca ? [] : J.gente.l.filter((g) => !g.id && !g.fixo && !g.falando && !g.ida && !g.festa && !g.plateia && !g.caiu && dist(g.x, g.z, j.x, j.z) < 24 && Math.abs((g.y ?? j.y) - j.y) < 1.2).sort((a, b) => dist(a.x, a.z, j.x, j.z) - dist(b.x, b.z, j.x, j.z)).slice(0, 7);
    const falta = (crianca ? 5 : 5) - l.length; for (let i = 0; i < falta; i++) { const a = j.ry + Math.PI + (i - falta / 2) * .5, [x, z] = J.reg.livre(j.x + Math.sin(a) * 11, j.z + Math.cos(a) * 11, .34, J.reg.altos ? { y: j.y } : {}); if (dist(x, z, j.x, j.z) < 5 || dist(x, z, j.x, j.z) > 17) continue; l.push(this._gente(x, z, crianca)); } if (l.length < 3) return;
    S.flags.cerco = S.dia; const C = this.nova([F.CERCO[n], M.CERCO_M[n]]); this.fas = { l, C, quieto: n === 3, t: 0, f: 0, fase: 'vem', x: j.x, z: j.z, pede: R.mistura ? R.mistura(C.grito) : [...C.grito], tg: 0 }; l.forEach((g, i) => { g.cerco = i / l.length * Math.PI * 2; g.fixoCena = true; g.vai = null; g.f = R() * 6; }); // cada um escolhe a vaga mais perto
    const vagas = l.map((g) => g.cerco); for (const g of l) { const a = Math.atan2(g.x - j.x, g.z - j.z); vagas.sort((p, q) => Math.cos(q - a) - Math.cos(p - a)); g.cerco = vagas.shift(); }
  }
  /** alguém a mais para a roda. crianca: pequeno e de bermuda */
  _gente(x, z, crianca) { const J = this.J, ap = sorteiaPessoa(sorte((R() * 1e9) >>> 0), false, J.reg.id); if (crianca) Object.assign(ap, { altura: 'baixa', escala: .72 + R() * .06, porte: 'medio', barba: 'nenhuma', busto: 'nenhum', olhos: 'redondo', chapeu: 'nenhum', cicatriz: undefined, corCabelo: R.de(['#4a2f22', '#2a211e', '#a8552a', '#d9b25a', '#7a4a2a']), calca: ['bermuda', '#5a5040', '#3a3028'], casaco: ['nenhum', '#000', '#000'], camisa: ['listrada', '#efe6d2', R.de(['#a8433a', '#2f6f98', '#3f7a5a', '#c0913a'])] }); const P = criarPessoa(ap, { detalhe: 128, leve: true }), g = { id: null, P, x, z, ry: 0, ry0: 0, t: R() * 9, no: 0, vel: 1.4, pose: 'parado', espera: 1, desv: 0, N: { nome: crianca ? 'Criança da rua' : 'Morador', papel: J.reg.nome, falas: F.RUA[0] }, deFora: true }; J.cena.add(P.raiz); J.gente._nivela(g, J.jog.y); J.gente.l.push(g); return g; }
  _solta() { const J = this.J, X = this.fas; this.fas = null; if (!X) return; for (const g of X.l) { g.fixoCena = false; g.falando = null; g.pose = 'parado'; g.P.expressao('normal'); if (g.deFora) { g.quieto = false; J.depois(9 + R() * 5, () => { if (J.gente.l.includes(g) && !g.falando) J.gente._some(g); }); } } }
  _cerco(dt) {
    const J = this.J, X = this.fas, j = J.jog; X.t += dt; X.l = X.l.filter((g) => J.gente.l.includes(g)); if (X.l.length < 3 || J.trocando || J.luta.lutando || J.monta.em || X.fase === 'vem' && X.t > 14) { this._solta(); return; } if (X.fase === 'fala') return;
    let perto = 0; for (const g of X.l) { const r = 1.75 + (X.l.length > 5 ? .25 : 0), tx = j.x + Math.sin(g.cerco) * r, tz = j.z + Math.cos(g.cerco) * r, d = dist(g.x, g.z, tx, tz), a = Math.atan2(tx - g.x, tz - g.z); if (d > .25) { const v = Math.min(4.4, 1.2 + d) * dt; [g.x, g.z] = J.reg.mover(g.x, g.z, Math.sin(a) * v, Math.cos(a) * v, .28); g.ry0 = a; g.pose = d > 1.4 ? 'correr' : 'andar'; g.t = g.f += dt * (d > 1.4 ? 10 : 6); if (g.y != null) g.y = J.reg.pisar(g.x, g.z, g.y + .5); } else { g.ry0 = Math.atan2(j.x - g.x, j.z - g.z); if (/andar|correr/.test(g.pose)) { g.pose = X.quieto ? 'parado' : R.de(['festa', 'acenar', 'falar', 'parado']); g.t = R() * 5; } } if (dist(g.x, g.z, j.x, j.z) < r + 1.1) perto++; }
    if ((X.tg -= dt) < 0 && X.pede.length && J.baloes.l.length < 5) { X.tg = .75; const g = R.de(X.l.filter((q) => !J.baloes.l.some((b) => b.quem === q))); if (g) J.baloes.diz(g, this._t(X.pede.shift()), X.quieto ? 'fala' : 'grito', { t: 2.8 }); }
    if (perto >= Math.min(X.l.length, 4) && X.t > 3.6) { if (J.parado || J.cinema || J.ui.falaEl) return; X.fase = 'fala'; this._falaCerco(X); }
  }
  async _falaCerco(X) {
    const J = this.J, S = this.S, g = X.l.sort((a, b) => dist(a.x, a.z, J.jog.x, J.jog.z) - dist(b.x, b.z, J.jog.x, J.jog.z))[0], N = { ...g.N, nome: X.C.nome, papel: CIDADES[J.reg.id] || '' }; for (const q of X.l) { if (/andar|correr/.test(q.pose)) q.pose = 'parado'; q.ry0 = Math.atan2(J.jog.x - q.x, J.jog.z - q.z); } J.focar(g); g.pose = 'falar'; try {
      for (const t of X.C.abre) await J.ui.fala(N, [this._t(t)]); const v = await J.ui.fala(N, ['...'], X.C.ops.map(([t], i) => ({ v: i, t }))), o = X.C.ops[v ?? 2]; J.ui.fecharFala(); if (o[0] === 'Levantar a espada') { J.jog.pose = 'acenar'; J.som.toca('vitoria', .5); } for (const q of X.l) { q.pose = o[2] === 'abraco' ? 'parado' : o[2]; q.t = R() * 3; if (o[2] === 'festa') q.P.expressao('feliz'); } if (o[2] === 'abraco') await this._abraco(g, 2.6); if (o[2] === 'festa') J.fx.solta(J.jog.x, J.jog.y + 2.4, J.jog.z, CONF, 30, { forma: 3, vel: 2.6, sobe: 3, grav: 3, vida: 2, tam: .18 }); await J.ui.fala(N, [this._t(o[1])]); mudaRep(S, J.reg.id, 3);
    } finally { J.jog.pose = null; J.focar(null); J.ui.fecharFala(); J.depois(2.6, () => { if (this.fas === X) this._solta(); }); J.grava(); }
  }

  /* ---------- a volta ---------- */
  /** o continente soube. Daqui em diante todo mundo conhece os seus feitos */
  noticia() { const J = this.J, S = this.S; if (S.flags.gloria) return; S.flags.gloria = S.dia; for (const c of Object.keys(CIDADES)) mudaRep(S, c, 12); J.som.toca('vitoria', .9); J.ui.titulao('A lança voltou inteira', 'Os oito mandam chamar você: cerimônia na praça da Cidade da União'); J.mudou(); J.grava(); }

  /* ---------- a estátua ---------- */
  /** coberta por um pano até a cerimônia; depois, você em ouro velho, com a armadura do dia */
  monumento(reg) {
    const S = this.S, k = S.estatuaU ? 'nua' : emGloria(S) ? 'pano' : null; if (reg.estU === k) return; reg.estU = k; reg.gEstU?.removeFromParent(); reg.gEstU = null; if (!k) return; const G = reg.gEstU = new T.Group(), [x, z, ry] = LUGAR_U, m = new Montador(), PD = ['#cfc5b2', '#b9ae9c', '#e0d8c6'];
    for (const [r, h, y, c] of [[2.6, .3, -.05, PD[1]], [2.2, .3, .25, PD[2]], [1.5, 1.7, .55, PD[0]], [1.75, .28, 2.25, PD[2]]]) m.add(cil(1, 1, 8), c, { y, sx: r, sz: r, sy: h, ry: Math.PI / 8 }); m.add(cxb(), '#c9973a', { y: .95, z: 1.36, sx: 1.5, sz: .1, sy: .85 }); m.add(cxb(), '#8a6424', { y: 1.02, z: 1.4, sx: 1.34, sz: .1, sy: .7 }); for (let i = 0; i < 3; i++) m.add(cxb(), '#e8c878', { y: 1.52 - i * .19, z: 1.44, sx: i ? .9 : 1.1, sz: .06, sy: i ? .05 : .09 });
    G.add(m.malha(matCena)); G.position.set(x, reg.pisar(x, z), z); G.rotation.y = ry; if (k === 'nua') G.add(this._figura()); else G.add(this.pano = this._pano()); G.traverse((o) => { if (o.isMesh) o.castShadow = true; }); reg.grupo.add(G);
    if (!reg.solEstU) { reg.solEstU = true; reg.circulo(x, z, 2.35, 4); reg.interage?.({ id: 'estatua_u', x, z: z + 3, r: 2, texto: 'Ler a placa', ic: 'pergaminho', acao: 'placaU', se: () => !!this.S.estatuaU }); }
  }
  _figura() {
    const S = this.S, P = criarPessoa(structuredClone(S.estatuaU), { detalhe: 128 }); P.rosto.material.color.set('#b98a3c'); const bronze = (g) => { const c = g?.attributes.color; if (!c) return; for (let i = 0; i < c.count; i++) { const v = .42 + .58 * Math.sqrt(c.getX(i) * .3 + c.getY(i) * .55 + c.getZ(i) * .15); c.setXYZ(i, .62 * v, .43 * v, .17 * v); } c.needsUpdate = true; }; P.raiz.traverse((o) => { if (o.isMesh && o !== P.rosto && o !== P.linha) bronze(o.geometry); });
    const t = S.estatuaUArma || 'espada', q = criarArma(t, 6); q.traverse((o) => bronze(o.geometry)); P.maoD.add(q); q.rotation.x = t === 'arco' ? 0 : 1.25; for (let i = 0; i < 40; i++) posar(P, { nome: 'estatua', t: 0 }, .05, 0, .6); P.raiz.position.y = 2.53; P.raiz.scale.multiplyScalar(2.1); return P.raiz;
  }
  _pano() { const g = new T.Group(), n = 28, v = [], f = []; const H = [[5.1, .1], [4.75, .3], [4.1, .62], [3.1, .95], [2.25, 1.62], [1.9, 1.68], [1, 1.95], [.16, 2.4]]; H.forEach(([y, r], i) => { for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, q = r * (1 + (k % 2 ? -.055 : .055) * Math.min(1, i / 2) + Math.sin(a * 3 + i) * .03); v.push(Math.sin(a) * q, y, Math.cos(a) * q); if (i) { const b = (i - 1) * n, c = i * n, k2 = (k + 1) % n; f.push(b + k, c + k, c + k2, b + k, c + k2, b + k2); } } }); const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(v, 3)); G.setIndex(f); const N = G.toNonIndexed(); N.computeVertexNormals(); const M = new T.Mesh(N, new T.MeshLambertMaterial({ color: '#2f5aa8', side: T.DoubleSide, flatShading: true })); g.add(M); M.scale.setScalar(1.22); return g; }
  async placa() { const J = this.J, S = this.S, l = Object.keys(F.FEITO).filter((k) => S.venceu?.[k]).map((k) => F.FEITO[k][0]), n = Object.keys(S.feitas).filter((k) => MISSOES[k]).length; await J.ui.fala({ nome: S.nome, papel: 'Cidade da União' }, [`Chamaram de General. Foi mais do que isso.`, ...l.slice(0, 5).map((t) => `${t[0].toUpperCase()}${t.slice(1)}.`), `E antes disso, sem ninguém pedir placa, fez ${n} favores.`, 'Partiu sem saber se voltava. Voltou.']); J.ui.fecharFala(); }
  /** os oito, em público. O pano cai */
  async cerimonia() {
    const J = this.J, S = this.S, j = J.jog, reg = J.reg; if (J.trocando || J.cinema) return; J.trocando = true; J.ent.soltar(); if (J.monta.em) J.monta.descer(true); this._solta(); J.ui.veu('A praça parou', 'Vieram dos quatro reinos. Alguns vieram a pé.'); J.som.toca('sino'); J.som.musica('festa'); J.musCena = true; await espera(1.4); const l = [], [X, Z] = LUGAR_U, L = { x: X, z: Z + 7 }, alt = (x, z) => reg.pisar(x, z); let ts = 0; try {
      if (S.hora < 9 || S.hora > 17) { J.passarHoras((16 - S.hora + 24) % 24); } this.monumento(reg); j.por(L.x, L.z, Math.PI); j.pose = 'parado'; j.P.expressao('feliz'); const vis = S.esconde?.elmo; (S.esconde ||= {}).elmo = true; j.montar(S.ap); for (const a of j.armas || []) a.visible = false;
      const poe = (ap, x, z, id, op) => { const Q = criarPessoa(ap, { detalhe: 128, leve: !op }); Q.raiz.position.set(x, alt(x, z), z); Q.raiz.rotation.y = Math.atan2(L.x - x, L.z - z); J.cena.add(Q.raiz); l.push({ Q, id, x, z, pose: 'parado', t: R() * 5 }); return l.at(-1); };
      const reis = COROAS.flatMap((c) => c.l.map((q) => q[0])); reis.forEach((id, i) => { const s = i % 2 ? 1 : -1, k = Math.floor(i / 2); poe(NPCS[id].ap, X + s * (2.9 + k * 1.05), Z + 1.6 + k * .75, id, true); }); if (S.conjuge) poe(NPCS[S.conjuge].ap, L.x + 1.1, L.z + .5, S.conjuge, true); const amg = Object.entries(S.amizade).sort((a, b) => b[1] - a[1]).map(([k]) => k).filter((k) => NPCS[k]?.ap && !NPCS[k].como && !/^(guarda|aj_|u_)/.test(k) && k !== S.conjuge).slice(0, 6); const r = sorte(S.dia * 71), n = Math.round(20 * J.quali.gente);
      for (let i = 0; i < n; i++) { const f = Math.floor(i / 9), a = ((i % 9) - 4) * .3 + (f % 2) * .15, d = 4.6 + f * 1.25, x = L.x + Math.sin(a) * d, z = L.z + Math.cos(a) * d; const id = amg[i]; poe(id ? NPCS[id].ap : sorteiaPessoa(r, r() < .3, 'uniao'), x, z, id); if (i % 5 === 4) await espera(.03); }
      for (const g of J.gente.l) if (dist(g.x, g.z, L.x, L.z) < 15) { g.cenaFora = true; g.P.raiz.visible = false; }
      let festa = false, t = 0; const foco = (o) => { J.cam.foco = { x: L.x, y: j.y + 1.7, z: L.z, d: 6, yaw: Math.PI, arf: .1, ...o }; }; this.passo = (dt) => { t += dt; for (const q of l) { q.t += dt; posar(q.Q, { nome: q.pose, t: q.t }, dt, 0, q.t); } for (const g of J.gente.l) if (g.cenaFora) g.P.raiz.visible = false; if (festa && R() < dt * 34) J.fx.solta(L.x + R.entre(-7, 7), j.y + R.entre(4, 7), L.z + R.entre(-7, 5), [R.de(CONF)], 1, { forma: 3, vel: .5, sobe: 0, grav: .8, atrito: .5, vida: 3.4, tam: .17 }); if (ts > 0 && this.pano) { ts += dt; const k = ts - 1; this.pano.position.set(0, -k * k * 2.4, k * 1.1); this.pano.scale.set(1 + k * .55, Math.max(.03, 1 - k * .62), 1 + k * .55); } };
      foco({ y: j.y + 2.6, d: 11, yaw: Math.PI + .5, arf: .22 }); J.cam.yf = Math.PI + .5; J.cam.af = .22; J.cinema = true; J.trocando = false; J.ui.semVeu(); await espera(3.2);
      for (const [id, txt] of F.ESTATUA) { const q = l.find((k) => k.id === id); if (id === 'u_vaelorn') { /* o pano cai antes da placa */ J.ui.fecharFala(); foco({ x: X, z: Z + 2, y: j.y + 3.9, d: 13.5, yaw: Math.PI + .28, arf: .03 }); await espera(1.6); J.som.toca('pagina', 1); J.som.toca('papel', 1); S.estatuaU = { ...structuredClone(S.ap), armadura: { elmo: undefined, ...visArmadura({ ...S, esconde: { elmo: false } }) } }; S.estatuaUArma = S.armas.find((a) => a.id === S.arma)?.tipo || 'espada'; const fig = this._figura(); fig.traverse((o) => { if (o.isMesh) o.castShadow = true; }); reg.gEstU.add(fig); ts = 1; await espera(1.5); if (this.pano) { this.pano.removeFromParent(); this.pano = null; } ts = 0; reg.estU = 'nua'; festa = true; J.som.toca('vitoria'); for (const w of l) { w.pose = reis.includes(w.id) ? 'parado' : R.de(['festa', 'acenar', 'festa']); w.Q.expressao('feliz'); } await espera(3.4); }
        if (q) { q.pose = 'falar'; const p = q.Q.raiz.position, s = p.x < X ? -1 : 1; const a = q.Q.raiz.rotation.y; foco({ x: p.x, z: p.z, y: p.y + q.Q.altura * .8, d: 2.7, yaw: a + Math.PI - s * .3, arf: .05 }); } if (id === 'u_edmar') foco({ x: L.x, z: L.z - 2.4, y: j.y + 2.5, d: 6.6, yaw: Math.PI + .42, arf: -.12 }); await J.ui.fala(NPCS[id], [this._t(txt)]); if (q) q.pose = 'parado'; }
      J.ui.fecharFala(); for (const q of l) if (reis.includes(q.id)) q.pose = 'reverencia'; foco({ x: L.x, z: L.z - 1.6, y: j.y + 2.8, d: 8.4, yaw: Math.PI, arf: .04 }); j.pose = 'acenar'; J.som.toca('vitoria'); J.ui.titulao(S.nome, 'Que foi, e voltou'); await espera(5);
      for (const c of COROAS) if (ARMADURAS[c.da] && S.armaduras[c.da] == null) ganharPeca(S, c.da); if (vis) S.esconde.elmo = true; else delete S.esconde.elmo; mudaRep(S, 'uniao', 20);
    } finally {
      J.trocando = true; J.ui.veu('Cidade da União', ''); await espera(.7); this.passo = null; for (const q of l) { q.Q.raiz.removeFromParent(); q.Q.soltar?.(); } for (const g of J.gente.l) if (g.cenaFora) { g.cenaFora = false; g.P.raiz.visible = true; } if (!S.estatuaU) S.estatuaU = structuredClone(S.ap); reg.estU = undefined; this.monumento(reg); for (const a of j.armas || []) a.visible = true; j.montar(S.ap); j.pose = null; j.P.expressao('normal'); J.cinema = false; J.musCena = false; J.tm = 0; J.cam.foco = null; J.cam.por(); J.trocando = false; J.ui.semVeu(); J.ui.fecharFala(); J.mudou(); J.grava();
    }
  }

  /* ---------- crianças brincando de você ---------- */
  _chamaKids(reg) { const [X, Z] = LUGAR_U; for (let i = 0; i < 4; i++) { const a = -.9 + i * .6, [x, z] = reg.livre(X + 5.4 + Math.sin(a) * 1.4, Z + 1.5 + Math.cos(a * 2) * 1.2, .3), g = this._gente(x, z, true); g.fixoCena = true; g.brinca = i; g.quieto = true; this.kids.push(g); if (i < 2) { g.arma = empunhar(g.P, 'espada', criarArma('espada', 0)); } } this.tk = 3; this.qk = 0; this.rk = 0; }
  _brinca(dt) {
    const J = this.J; this.kids = this.kids.filter((g) => J.gente.l.includes(g)); if (J.reg.id !== 'uniao' || this.S.hora > 20 || this.S.hora < 7) { for (const g of this.kids) J.gente._some(g); this.kids = []; return; } const [a, b] = this.kids; if (!a || !b) return; const t = J.tempo, w = Math.sin(t * .8) * .5; a.ry0 = Math.atan2(b.x - a.x, b.z - a.z); b.ry0 = a.ry0 + Math.PI; void w;
    this.kids.forEach((g, i) => { if (g.falando) return; if (i > 1) { g.ry0 = Math.atan2((a.x + b.x) / 2 - g.x, (a.z + b.z) / 2 - g.z); g.pose = i % 2 ? 'festa' : 'acenar'; return; } const c = (t * .55 + i * .5) % 1; if (c < .35) { g.pose = 'bater'; g.t = c / .35; } else { g.pose = 'guarda'; } });
    if ((this.tk -= dt) < 0) { const l = F.BRINCA[this.rk % F.BRINCA.length]; if (dist(a.x, a.z, J.jog.x, J.jog.z) < 16 && !J.parado && !J.cinema) J.baloes.diz(this.kids[this.qk % 2], l[this.qk], 'grito', { t: 2.8 }); this.qk++; this.tk = 2.9; if (this.qk >= l.length) { this.qk = 0; this.rk++; this.tk = 7; } }
  }
}
