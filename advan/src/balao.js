// Balões de fala na rua. O jogo não para. Só uma pessoa fala com você por vez.
import { NPCS } from './gente_dados.js';
import * as F from './falas.js';
import { CIDADES, cidadeDe, correu, espalha, fama, fato, memoria, mudaRep, primeiroNome, racaDe, rep, troca } from './memoria.js';
import { gostar } from './estado.js';
import { tomDe } from './gente.js';
import { PORTA_MARCO } from './gente_cidades.js';
import { PORTA_E, RANCOR_E, POVO_DE, hostil } from './gente_elfos.js';
import { PORTA_L, RANCOR_L, CHEGA_L } from './gente_lagartos.js';
import { PORTA_A, RANCOR_A, CHEGA_A } from './gente_anoes.js';
import { petAtivo } from './pets.js';
import { falaRua } from './fama.js';
import { PAR } from './falas_par.js';
import { semRepetir as de } from './memfala.js';
import { RESPOSTAS, DEPOIS_DO_PAPO, DO_PAR, SAUDACAO, PARA_FRASE, PARA_PERGUNTA } from './falas_par_resposta.js';
import { FIOS } from './falas_conversa.js';
import { RESP_VIAGEM } from './falas_espera_mais.js';
import { R, dist, clamp } from './util.js';

const RIXA = { ...RANCOR_E, ...RANCOR_A, ...RANCOR_L };
/** "Bom dia" de tarde vira "Boa tarde" */
export const saudar = (t, hora) => t.replace(/(^|[.!?] )(Bom dia|Boa tarde|Boa noite)(?=[.!,])/g, (_, a) => a + (hora >= 5 && hora < 12 ? 'Bom dia' : hora >= 5 && hora < 18.5 ? 'Boa tarde' : 'Boa noite'));
/** frase que só faz sentido numa parte do dia */
const naHora = (l, hora) => { const q = l.filter((t) => typeof t !== 'string' || !(/\b[Bb]om dia\b|esta manhã/.test(t) && !(hora >= 5 && hora < 12)) && !(/\b[Bb]oa noite\b/.test(t) && hora >= 5 && hora < 18.5) && !(/\b[Bb]oa tarde\b/.test(t) && !(hora >= 12 && hora < 18.5))); return q.length ? q : l; };
/** o par de falas que combina com o que foi dito. par: quem ama você, sit: em que situação falou */
export function respostaDe(t, par, sit) {
  if (RESPOSTAS[t]) return RESPOSTAS[t]; if (sit === 'viagem') return de(RESP_VIAGEM); if (/^(Bom dia|Boa tarde|Boa noite|Oi|Olá|Ei)\b.{0,12}!$/.test(t)) return de(SAUDACAO); const D = par && DO_PAR[par], fixo = /^(ferido|ganhou|luta|tchau|volta|mimo|abraco|senta)$/.test(sit);
  if (D) return de(fixo ? D[sit] : /\?$/.test(t) ? D.q : D[sit] || D.lugar); return de(/\?$/.test(t) ? PARA_PERGUNTA : PARA_FRASE);
}
const h = (s) => { const d = document.createElement('div'); d.innerHTML = s; return d.firstElementChild; };
const dura = (t) => clamp(2.6 + t.length * .08, 4, 9);
/** quanto tempo o botão de responder espera. Quem se afasta desiste antes */
const ESPERA = 25, LONGE = 13;

export class Baloes {
  constructor(J) { this.J = J; this.l = []; this.el = h('<div class="baloes"></div>'); document.getElementById('hud').before(this.el); this.espera = 5; this.papo = null; this.resp = null; this.fila = [];
    // o dedo no balão responde. O toque continua valendo para a câmera: só conta se não arrastou
    let d = null; const tela = J.tela; addEventListener('pointerdown', (e) => { d = e.pointerType !== 'mouse' && e.target === tela ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() } : null; }, true); addEventListener('pointerup', (e) => { if (d && d.id === e.pointerId && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 16 && performance.now() - d.t < 600) this.toca(e.clientX, e.clientY); d = null; }, true); }
  /** dá para responder este balão? */
  _aceita(b) { return b.quem !== this.J.jog && !b.fim && (b.comigo || !!b.k) && b.tipo !== 'longe' && !b.quem.dentro && this.l.includes(b); }
  /** responde o balão que está debaixo do dedo ou da ponta do mouse */
  toca(x, y) { if (this.el.hidden || this.J.parado) return false; const b = this.l.findLast((q) => { if (!this._aceita(q) || +q.el.style.opacity < .3) return false; const r = q.el.getBoundingClientRect(); return x > r.left - 14 && x < r.right + 14 && y > r.top - 14 && y < r.bottom + 14; }); if (!b) return false; this.responde(b); return true; }
  /** a resposta combina com o que foi dito. Um fio de conversa deixa escolher e continua. O jogo não para */
  responde(b) {
    const J = this.J, S = J.S, g = b.quem; if (this.resp?.g === g) { if (!this.resp.ops) this.responder(); return; } if (b.rixa) { this.quer = true; return; } if (this.l.some((q) => q.quem === J.jog && q.pergunta)) return;
    if (this.papo) this.papo = null; if (b.fio) { this._saidas(b); return; } const P = DEPOIS_DO_PAPO[b.o], par = P ? P.slice(1) : respostaDe(b.o, S.conjuge === g.id && g.id, b.sit), quem = P && b.dupla ? b.dupla[+P[0]] : g, [voce, volta] = par.split('|'); this._tira(b); this._troca(J.gente.l.includes(quem) ? quem : g, voce, volta);
  }
  /** você fala, a pessoa responde. mais: o que ainda dá para dizer depois */
  _troca(g, voce, volta, mais = null) {
    const J = this.J, S = J.S, hr = S.hora, solto = !g.falando; if (solto) g.falando = 'falar'; J.gente.para?.(g); this.diz(J.jog, mais === null ? saudar(voce, hr) : voce, 'fala', { t: 12 }).pergunta = true;
    this.depois(clamp(.9 + voce.length * .045, 1.4, 3), () => { for (const q of this.l.filter((w) => w.quem === J.jog)) this._tira(q); const r = this.diz(g, mais === null ? saudar(volta, hr) : volta, 'fala', { comigo: true, k: 'oi' }); if (g.id && S.flags['papo_' + g.id] !== S.dia) { S.flags['papo_' + g.id] = S.dia; gostar(S, g.id, 1); } if (mais?.length) { r.fio = mais; this.depois(clamp(volta.length * .03, .7, 2), () => { if (solto) g.falando = null; if (this.l.includes(r)) this._saidas(r); }); return; } r.fim = true; this.depois(3, () => { if (solto) g.falando = null; }); });
  }
  /** as saídas de um fio ficam embaixo da tela, sem parar nada. Toque, clique, 1 e 2, ou G para a primeira */
  _saidas(b) {
    const J = this.J, g = b.quem, l = b.fio, solto = !g.falando, el = h('<div class="saidas"></div>'), larga = () => { if (solto) g.falando = null; }; this._semResp(); if (solto) g.falando = 'falar'; J.gente.para?.(g); b.t = Math.max(b.t, ESPERA + 1);
    const pega = (n) => { const q = l[n]; if (!q) return; this._semResp(); this._tira(b); larga(); if (typeof q === 'string') this._troca(g, ...q.split('|'), []); else this._troca(g, ...q.t.split('|'), q.r); };
    l.forEach((q, n) => { const o = h(`<button>${J.ent.toque ? '' : `<span class="tecla">${n + 1}</span>`}<span></span></button>`); o.lastChild.textContent = troca(J, (q.t || q).split('|')[0]); o.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); pega(n); }); el.append(o); }); J.ui.hud.append(el);
    this.resp = { el, t: ESPERA, dur: ESPERA, f: () => pega(0), fim: () => { larga(); b.t = Math.min(b.t, .4); }, g, ops: pega, larga };
  }
  /** tem conversa com você acontecendo agora? Nessa hora, no ar, a tecla de número não pode virar golpe: isso derrubava você da montaria */
  conversando() { return !!this.resp || !!this.J.parceiro?.g?.falando || this.l.some((q) => q.quem === this.J.jog || this._aceita(q)); }
  /** 1, 2 e 3 escolhem a saída enquanto ela está na tela */
  pega(n) { const r = this.resp; if (!r?.ops) return false; r.ops(n); return true; }
  limpar() { this.resp?.larga?.(); for (const b of this.l) b.el.remove(); this.l = []; this.fila = []; this.papo = null; this._semResp(); this.espera = 5; }
  /** quem: qualquer um com { x, z, P }. tipo: fala, grito, sussurro ou longe */
  diz(quem, texto, tipo = 'fala', o = {}) {
    for (const b of this.l.filter((q) => q.quem === quem || (o.comigo && q.comigo))) this._tira(b); const t = troca(this.J, texto), b = { quem, t: o.t || dura(t), tipo, comigo: !!o.comigo, el: h(`<div class="balao ${tipo === 'fala' ? '' : tipo}"><p></p></div>`), w: 0, k: o.k, rixa: !!o.rixa, o: texto, sit: o.sit, alc: o.alc, dupla: o.dupla, fio: o.fio }; b.el.classList.toggle('responde', quem !== this.J.jog && tipo !== 'longe' && (b.comigo || !!o.k)); b.el.dataset.r = this.J.ent.toque ? '' : 'G'; b.el.firstChild.textContent = t; b.el.style.opacity = 0; this.el.append(b.el); this.l.push(b); if (tipo === 'grito') this.J.som.toca('papo', .5); else if (o.comigo) this.J.som.toca('papo', .28); return b;
  }
  _tira(b) { b.el.remove(); const i = this.l.indexOf(b); if (i >= 0) this.l.splice(i, 1); }
  /** marca uma fala para daqui a pouco */
  depois(t, f) { this.fila.push({ t, f }); }
  get livre() { return !this.l.some((b) => b.comigo) && !this.resp && !this.fila.length; }

  atualizar(dt) {
    const J = this.J, para = !J.partida?.grita && (J.parado || J.cinema || J.trocando) || !J.jogando || J.noTitulo || J.editando; if (this.el.hidden !== !!para) this.el.hidden = !!para; if (para) return; const j = J.jog;
    for (const q of [...this.fila]) if ((q.t -= dt) <= 0) { this.fila.splice(this.fila.indexOf(q), 1); q.f(); }
    for (const b of [...this.l]) { b.t -= dt; const q = b.quem, vivo = q === j || q.dentro || J.gente.l.includes(q) || q === J.parceiro?.g; if (b.t <= 0 || !vivo || dist(q.x, q.z, j.x, j.z) > (b.alc || (b.tipo === 'grito' ? 26 : 17))) { this._tira(b); continue; } if (b.fim && !b.sf) { b.sf = true; b.el.classList.remove('responde'); } this._poe(b); }
    if (this.resp) { this.resp.t -= this.resp.ops && J.luta.lutando ? 99 : dt; const g = this.resp.g; if (g && (dist(g.x, g.z, j.x, j.z) > LONGE || !J.gente.l.includes(g))) this.resp.t = 0; this.resp.el.style.setProperty('--p', this.resp.t / this.resp.dur); if (this.resp.t <= 0) { const f = this.resp.fim; this._semResp(); f?.(); } } this._galope(dt); if (this.papo) this._papo(dt);
    this.espera -= dt; if (this.espera <= 0) { this.espera = this._cena() ? R.entre(6, 13) : 1.5; }
  }
  /** em cima da cabeça, preso dentro da tela */
  _poe(b) {
    const J = this.J, q = b.quem, c = J.cam.c, v = this.v ||= J.jog.P.raiz.position.clone(), p = q.P.raiz.position; v.set(p.x, p.y + (q.P.altura || 1.75) * (q.pose === 'sentado' ? .82 : 1) + .28, p.z).project(c); if (v.z > 1 || Math.abs(v.x) > 1.25) { b.el.style.opacity = 0; return; }
    b.w ||= b.el.offsetWidth; b.a ||= b.el.offsetHeight; const W = innerWidth, x = (v.x * .5 + .5) * W, X = clamp(x, b.w / 2 + 10, W - b.w / 2 - 10), y = Math.max(b.a + 14, (-v.y * .5 + .5) * innerHeight); b.el.style.transform = `translate(${(X - b.w / 2) | 0}px,${(y - b.a - 11) | 0}px)`; b.el.style.setProperty('--q', `${clamp(x - X + b.w / 2, 18, b.w - 18) | 0}px`); b.el.style.opacity = Math.min(1, b.t * 4);
  }
  /** gente que pode falar agora */
  _perto(d, f) { const J = this.J, j = J.jog; return J.gente.l.filter((g) => !g.falando && !g.N?.divino && !g.fixoCena && !(g.festa && J.gente.desfile) && dist(g.x, g.z, j.x, j.z) < d && (!f || f(g))); }

  /** escolhe o que acontece na rua. Devolve true se algo aconteceu */
  _cena() {
    const J = this.J, S = J.S; if (J.luta.lutando || J.exp || !J.gente.l.length || !this.livre || J.sessao?.on && J.sessao.dentro) return false;
    if (!this.papo && R() < .55 && this._comecaPapo()) return true; if (this._rancor()) return true; const j = J.jog, l = this._perto(5.5, (g) => (g.bf || -99) < J.tempo - 60 && !(g.N.ajudante && J.reg.interno)); if (!l.length || J.monta.voando) return false; const g = l.sort((a, b) => dist(a.x, a.z, j.x, j.z) - dist(b.x, b.z, j.x, j.z))[0]; g.bf = J.tempo; { const x = J.espera?.rua(g); if (x) { this.diz(g, x, /[A-ZÀ-Ú]{5}/.test(x) ? 'grito' : 'fala', { comigo: true, k: 'fama', sit: J.espera.d != null ? 'viagem' : undefined, t: Math.max(7, dura(x)) }); return true; } }
    const c = cidadeDe(J) || 'barrovelho', p = petAtivo(S), dr = p && J.monta.M && /^(dragao|wyvern|terrestre)$/.test(p.tipo), f = fama(S), v = rep(S, c), r = R(); let q, k = 'oi';
    const hora = S.hora < 12 && S.hora >= 5 ? 'm' : S.hora < 18.5 && S.hora >= 5 ? 't' : 'n', EN = g.id && S.conjuge === g.id && F.ENCONTRO[g.id], nome = g.id && F.RUA_DE[g.id];
    if (EN) { q = r < .35 && J.amb.chuva > .3 && !J.reg.interno && PAR[g.id]?.chuva ? de(PAR[g.id].chuva) : r < .75 ? de(naHora(EN.s, S.hora)) : de(EN[hora]); g.bf += 110; k = 'par'; } else if (!g.id && R() < .42 && this._fio(g, c)) return true; else if (dr && r < .5) { q = de(F.PASSA_DRAGAO); k = 'dragao'; } else if (v <= -12 && r < .6) { q = de(F.FRIEZA); k = 'frio'; } else if (r < .22 && falaRua(S)) { q = falaRua(S); k = 'fama'; } else if (f >= 2 && r < .34) { q = de(F.PASSA_FAMA); k = 'fama'; } else if (nome && r < .86) q = de(naHora(nome, S.hora)); else if (J.amb.chuva > .3 && !J.reg.interno) { q = de(F.PASSA_CHUVA); k = 'chuva'; } else if (hora === 'n') { q = de(F.PASSA_NOITE); k = 'noite'; } else if (g.id && r > .95 && memoria(S, g.id).n > 3) q = `${R.de(['Oi', 'Olá', 'Ei'])}, {nome}!`; else q = de(naHora(F.PASSA[tomDe(S, c)], S.hora)); if (q === 'Bom dia.' || q === 'Bom dia!' || q === 'Boa tarde.') q = S.hora < 12 ? 'Bom dia!' : S.hora < 18.5 ? 'Boa tarde!' : 'Boa noite!'; this.diz(g, q, dr && /MÃE/.test(q) ? 'grito' : 'fala', { comigo: true, k, t: Math.max(7, dura(q)) }); this._dica(); return true;
  }
  /** alguém da rua puxa uma conversa que continua */
  _fio(g, c) {
    const J = this.J, S = J.S, eu = S.ap?.raca || 'humano', raca = racaDe2(g), hr = S.hora; if (g.P.ap?.altura === 'baixa' || J.reg.interno || rep(S, c) <= -12 || hostil(S, c, eu)) return false; const cabe = { '*': true, dia: hr >= 7 && hr < 17.5, noite: hr >= 20 || hr < 4.5, chuva: J.amb.chuva > .3, pet: !!petAtivo(S) && !!J.monta.M, par: !!S.conjuge && !S.junto, humano: raca === 'humano' && eu === 'humano', elfo: raca === 'elfo' && eu === 'humano', anao: raca === 'anao' && eu !== 'anao', mina: c === 'cinzal', porto: c === 'porto' };
    const l = FIOS.filter((f) => cabe[f.c]), raros = l.filter((f) => f.c !== '*'), t = de((raros.length && R() < .5 ? raros : l).map((f) => f.t)), f = FIOS.find((q) => q.t === t); if (!f) return false; this.diz(g, t, 'fala', { comigo: true, k: 'oi', fio: f.r, t: Math.max(9, dura(t)) }); this._dica(); return true;
  }
  _dica() { const J = this.J, S = J.S; if (S.flags.dicaBalao) return; S.flags.dicaBalao = 1; J.ui.dica(J.ent.toque ? 'Toque no balão para responder' : 'Aperte G ou clique no balão para responder'); }
  /** dois moradores conversam entre si, e você ouve de passagem */
  _comecaPapo() {
    const J = this.J, l = this._perto(14, (g) => !g.ida && !(g.vel > .2) && (g.fixo || g.para > 1)); for (const a of R.mistura ? R.mistura(l) : l.sort(() => R() - .5)) { const b = l.find((q) => q !== a && dist(q.x, q.z, a.x, a.z) < 3.4); if (!b || (!a.vaga && !b.vaga && !J.reg.interno && a.fixo && b.fixo && a.anda)) continue; const p = J.reg.predio || '', k = /guilda/.test(p) ? 'guilda' : /forja|ferraria/.test(p) ? 'forja' : F.PAPO_LOJA[p] ? p : '_', base = J.reg.interno && R() < .5 ? F.PAPO_LOJA[k] : F.PAPO, q = J.espera?.papo() || de(base); this.papo = { q, i: 0, t: .1, g: [a, b] }; return true; } return false;
  }
  _papo(dt) {
    const P = this.papo, J = this.J; if (P.g.some((g) => !J.gente.l.includes(g) || g.falando || g.ida)) { this.papo = null; return; } P.t -= dt; if (P.t > 0) return; if (P.i >= P.q.length) { this.papo = null; return; } const [k, t] = P.q[P.i++], g = P.g[k], d = dist(g.x, g.z, J.jog.x, J.jog.z); if (d > 17) { this.papo = null; return; } const b = this.diz(g, d > 9 ? '...' : t, d > 9 ? 'longe' : 'fala', P.i >= P.q.length && d <= 9 ? { k: 'papo', dupla: P.g } : {}); P.t = b.t + .35;
  }

  /* ---------- rancor ---------- */
  _rancor() {
    const J = this.J, S = J.S, c = cidadeDe(J); if (!c || J.reg.interno || S.hora < 7 || S.hora > 21 || J.monta.voando) return false; if (RIXA[c]) return this._rancorPovo(c); if (['naelis', 'sirelen', 'lethien', 'toldur', 'karn', 'nevrak', 'ssathra', 'zharuma', 'nasskara', 'tizzal', 'izzara', 'altaneira', 'uniao', 'moinho', 'ruvanel', 'ismirel', 'thalorien'].includes(c)) return false; const par = J.parceiro?.g || null, dura = c === 'marco' && !S.feitas.ponte, raça = par ? racaDe(par.id) : dura && S.conjuge && S.lar === 'front1' ? racaDe(S.conjuge) : null, minha = S.ap?.raca || 'humano', alvo = raça && raça !== 'humano' ? 'casal' : minha !== 'humano' ? 'voce' : raça && raça !== minha ? 'casal' : null; if (!alvo || (c === 'marco' && !dura)) return false; const vez = dura ? S.dia * 4 + Math.floor(S.hora / 6) : S.dia; if (S.flags['ran_' + c] === vez || R() > (dura ? .6 : .3)) return false;
    const g = this._perto(6, (q) => !q.id && racaDe2(q) === 'humano' && !q.fixo && q.P.ap?.altura !== 'baixa')[0]; if (!g) return false; S.flags['ran_' + c] = vez; this.provoca(g, alvo, alvo === 'casal' ? raça : minha, c, par); return true;
  }
  /** Ilvaran, Cinzaflor e Dhurgan: a gente de lá com quem é de fora, até a missão da cidade acabar */
  _rancorPovo(c) {
    const J = this.J, S = J.S, par = J.parceiro?.g || null, minha = S.ap?.raca || 'humano', alvo = hostil(S, c, minha) ? 'voce' : par && hostil(S, c, racaDe(par.id)) ? 'casal' : null; if (!alvo) return false; const vez = S.dia * 4 + Math.floor(S.hora / 6); if (S.flags['ran_' + c] === vez || R() > .6) return false;
    const g = this._perto(6, (q) => !q.id && racaDe2(q) === POVO_DE[c] && !q.fixo && q.P.ap?.altura !== 'baixa')[0]; if (!g) return false; S.flags['ran_' + c] = vez; this.provoca(g, alvo, alvo === 'voce' ? minha : racaDe(par.id), c, par); return true;
  }
  /** quanto mais fama, mais baixo se fala. Medo não é respeito: só a reputação cala de vez */
  provoca(g, alvo, raca, c, par) {
    const J = this.J, S = J.S, f = fama(S), v = rep(S, c), grau = v >= 60 ? 3 : RIXA[c] ? (f >= 2 ? 1 : 0) : f >= 3 ? 3 : f === 2 ? 2 : f === 1 ? 1 : 0; g.falando = 'falar'; g.brigando = true; this.quer = false; J.gente.para?.(g); const solta = () => { g.falando = null; g.brigando = false; }; if (grau === 3) { this.diz(g, de(F.RANCOR.quieto), 'sussurro', { comigo: true, k: 'frio' }); this.depois(2.4, solta); return; } if (grau === 2) { this.diz(g, de(F.RANCOR.engole), 'fala', { comigo: true, k: 'frio' }); this.depois(4, solta); return; }
    const b = this.diz(g, de(RIXA[c] ? RIXA[c][grau] : c === 'marco' && !grau && R() < .5 ? F.RANCOR.marco : F.RANCOR[alvo][raca][grau]), grau ? 'sussurro' : 'grito', { comigo: true, rixa: true, t: ESPERA + 2 }), cala = () => { if (this.l.includes(b)) b.t = Math.min(b.t, .25); }; this.depois(1.1, () => { this._responder(ESPERA, () => { cala(); this._escolhe(g, alvo, c, par, solta); }, () => { cala(); solta(); }, g); if (this.quer) { this.quer = false; this.responder(); return; } const fala = par && F.RESPOSTA[par.id]; if (fala) this.diz(par, de(fala)); });
  }
  /** o botão fica na tela, com a fala no alto da cabeça de quem provocou, até a pessoa responder, ir embora ou o tempo acabar */
  _responder(t, f, fim, g = null) { this._semResp(); const el = h(`<button class="responder">${this.J.ent.toque ? '' : '<span class="tecla">G</span>'}<span>Responder</span></button>`); el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.responder(); }); this.J.ui.hud.append(el); this.resp = { el, t, dur: t, f, fim, g }; }
  _semResp() { this.resp?.el.remove(); this.resp = null; }
  responder() { const r = this.resp; if (!r) { const j = this.J.jog, b = this.l.filter((q) => this._aceita(q) && (q.comigo || q.k)).sort((a, c) => !!c.comigo - !!a.comigo || dist(a.quem.x, a.quem.z, j.x, j.z) - dist(c.quem.x, c.quem.z, j.x, j.z))[0]; if (b) this.responde(b); return; } this._semResp(); r.f(); }
  async _escolhe(g, alvo, c, par, solta) {
    const J = this.J, S = J.S, e = await J.ui.fala(g.N.nome ? g.N : { nome: 'Alguém na rua', papel: '' }, ['...'], [{ v: 'defender', t: alvo === 'casal' ? `Defender ${primeiroNome(NPCS[par?.id || S.conjuge]?.nome || 'quem está comigo')}` : 'Exigir respeito' }, { v: 'brincar', t: 'Responder com uma piada' }, { v: 'intimidar', t: 'Intimidar' }, { v: 'ignorar', t: 'Não vale a pena' }]); J.ui.fecharFala(); const k = e || 'ignorar', T = F.TROCO[k]; this.diz(J.jog, de(T.voce), k === 'intimidar' ? 'grito' : 'fala', { comigo: true });
    this.depois(3.4, () => { this.diz(g, de(T.volta), k === 'intimidar' ? 'grito' : 'fala', { comigo: true }); if (k === 'defender') { this.rep(c, 2); if (par) { gostar(S, par.id, 3); if (alvo === 'casal') fato(S, 'defendeu', c); } } else if (k === 'brincar') { if (R() < .6) this.rep(c, 1); } else if (k === 'intimidar') { this.rep(c, -4); fato(S, 'rude', c); } });
    if (k !== 'ignorar' && R() < .5) this.depois(7.6, () => { const q = this._perto(12, (x) => x !== g)[0]; if (q) this.diz(q, de(F.VIZINHOS), 'grito', { comigo: true }); }); this.depois(7.8, solta);
  }
  /** soma na reputação e avisa quando a cidade muda de ideia sobre você */
  rep(c, n) { const J = this.J, q = mudaRep(J.S, c, n); this.noticia(c, n); if (q) J.ui.dica(`${CIDADES[c]}: agora você é ${q === 'Orgulho da cidade' ? 'o orgulho da cidade' : `alguém ${q.toLowerCase()}`}`); }

  /** Marco Partido: quem é de outro povo, ou anda com alguém que é, começa de baixo */
  _deFora() { const S = this.J.S, p = S.junto || S.conjuge; return (S.ap?.raca || 'humano') !== 'humano' || !!(p && racaDe(p) !== 'humano'); }
  /** o que você fez aqui chega às outras cidades */
  noticia(c, n) { const J = this.J, l = espalha(J.S, c, n); if (l.length) J.depois(6, () => J.ui.dica(correu(l))); }
  chegouMarco() { const S = this.J.S; if (S.flags.marcoFrio || S.feitas.ponte || !this._deFora()) return; S.flags.marcoFrio = S.dia; mudaRep(S, 'marco', -22); this.J.depois(3.5, () => this.J.ui.dica('As conversas param quando você passa. Alguém fecha uma janela.')); }
  chegouElfos(c) { const S = this.J.S; if (!hostil(S, c) || S.flags['frio_' + c]) return; S.flags['frio_' + c] = S.dia; mudaRep(S, c, -18); this.J.depois(3.5, () => this.J.ui.dica(CHEGA_A[c] || CHEGA_L[c] || (c === 'ilvaran' ? 'Os sussurros descem a escada mais rápido do que você sobe. Aqui, quem não é elfo paga mais.' : 'Ninguém fala. Um homem para de cavar e fica olhando.'))); }
  portaElfica(c) { const J = this.J, S = J.S; if (S.flags['porta_' + c] === S.dia) return; S.flags['porta_' + c] = S.dia; const dura = hostil(S, c); if (!dura && R() < .6) return; J.depois(1.2, () => J.ui.dica(R.de((PORTA_L[c] || (c === 'dhurgan' ? PORTA_A : PORTA_E))[dura ? 'dura' : 'paz']))); }
  mudouParaMarco() { const S = this.J.S, d = (t) => this.J.depois(3.5, () => this.J.ui.dica(t)); if (S.feitas.ponte) d('Três vizinhos apareceram para ajudar com a mudança. Um trouxe sopa.'); else if (this._deFora()) { this.rep('marco', -10); d('A notícia corre. Ninguém bate na sua porta para dar boas-vindas.'); } else d('Uma cortina se mexe na casa da frente. Só isso.'); }
  portaDeCasa() { const J = this.J, S = J.S; if (S.flags.portaMarco === S.dia) return; S.flags.portaMarco = S.dia; const n = S.flags.marcoAjuda || 0, k = S.feitas.ponte || rep(S, 'marco') >= 60 ? 'paz' : n || !this._deFora() ? 'meio' : 'dura'; if (k !== 'dura' && R() < .5) return; J.depois(1.2, () => J.ui.dica(R.de(PORTA_MARCO[k]))); }
  /** o rancor só cede com ajuda de verdade: teto, cartas e ponte */
  ajudouMarco() { const S = this.J.S, n = (S.flags.marcoAjuda = (S.flags.marcoAjuda || 0) + 1); this.rep('marco', 12); if (n < 3) this.J.depois(5, () => this.J.ui.dica(n === 1 ? 'Em Marco Partido, uma janela que estava fechada abriu.' : 'Em Marco Partido já dizem o seu nome sem baixar a voz.')); }

  /** passar a galope raspando nas pessoas */
  _galope(dt) {
    const J = this.J, M = J.monta; this.tg = (this.tg || 0) - dt; if (this.tg > 0 || !M.em || M.voando || (M.vm || 0) < 6.5) return; this.tg = .15; const c = cidadeDe(J); if (!c) return; const g = this._perto(1.75, (q) => !q.pisado)[0]; if (!g) return; g.pisado = true; this.tg = 1.5; this.diz(g, R.de(['Ei! Olha por onde anda!', 'Tem gente aqui!', 'Meu pé!', 'Freia esse bicho!']), 'grito', { comigo: true, t: 2.4 }); this.rep(c, -1); const S = J.S; if (S.flags.pisadas?.d !== S.dia) S.flags.pisadas = { d: S.dia, n: 0 }; if (++S.flags.pisadas.n === 3) fato(S, 'pisou', c);
  }
}
const racaDe2 = (g) => g.P.ap?.raca || 'humano';
