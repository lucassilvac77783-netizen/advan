// A sessão da Cúpula ao vivo: a porta que abre às treze, os debates em voz alta, a plateia que reage, o púlpito do povo e o que muda no mundo.
import { conversa, emSessao, emDia, decide, efeito, opina, opinou, jaDecidiu, pautaDoDia, valendo, ABRE, FECHA } from './cupula.js';
import { PLATEIA } from './falas_cupula.js';
import { SAI_24 } from './falas_24.js';
import { rep, mudaRep, CIDADES } from './memoria.js';
import { abreIlha } from './lugares.js';
import { refazMar } from './passagem.js';
import { PEDIDO } from './falas_cupula.js';
import { NPCS } from './gente_dados.js';
import { CUP } from './palacio_uniao.js';
import { R, damp, dist } from './util.js';

const de = (l) => l[Math.floor(R() * l.length)], hora = (h) => { const a = Math.floor(h), m = Math.floor((h - a) * 60); return `${a}h${String(m).padStart(2, '0')}`; };
export const nomes = (l) => l.map((c) => CIDADES[c]).join(l.length === 2 ? ' e ' : ', ');
/** as cidades de cada nação: a Cúpula só confia em quem é querido em pelo menos uma de cada */
export const NACOES = { humanos: ['barrovelho', 'valdoria', 'cinzal', 'marco', 'porto', 'altaneira', 'moinho'], elfos: ['naelis', 'ilvaran', 'sirelen', 'lethien', 'cinzaflor', 'ruvanel', 'ismirel', 'thalorien'], anoes: ['toldur', 'brasmund', 'nevrak', 'karn', 'dhurgan'], lagartos: ['ssathra', 'zharuma', 'nasskara', 'ishkar', 'tizzal', 'muzzga', 'izzara'] };
export const NIVEL_LANCA = 85, QUERIDO = 35;
/** o que ainda falta para a Cúpula falar com esta pessoa. Lista vazia: vão chamar */
export function faltaParaLanca(S) { const f = []; if (S.nivel < NIVEL_LANCA) f.push('nivel'); if (rep(S, 'uniao') < QUERIDO) f.push('uniao'); for (const [k, l] of Object.entries(NACOES)) if (!l.some((c) => rep(S, c) >= QUERIDO)) f.push(k); return f; }
export class Sessao {
  constructor(J) { this.J = J; this.zera(); }
  zera() { this.fila = []; this.t = 2.5; this.n = 0; this.seria = 0; this.vota = false; this.reg = null; }
  get aqui() { const r = this.J.reg; return r?.predio === 'palacio_uniao' ? r : null; }
  get dentro() { const j = this.J.jog; return !!this.aqui && dist(j.x, j.z, CUP.x, CUP.z) < CUP.r + 1; }
  /** a cada quadro. Fora do palácio só confere a hora */
  atualizar(dt) {
    const J = this.J, S = J.S; if (!S || J.trocando) return; const h = Math.floor(S.hora) + S.dia * 24; if (h !== this.h) { this.h = h; this._hora(); }
    const reg = this.aqui; if (!reg) { if (this.reg) this.zera(); return; } const on = emSessao(S.hora); if (reg !== this.reg) { this.zera(); this.reg = reg; this.on = on; reg.portaCupula.k = on ? 1 : 0; }
    const P = reg.portaCupula, dentro = this.dentro, quer = on || dentro || J.gente.l.some((g) => g.ida && g.z < P.z + 1.5) ? 1 : 0; if (on !== this.on) this._vira(on); P.k = damp(P.k, quer, 2.4, dt); P.s.off = P.k > .45; for (const [g, s] of P.folhas) g.rotation.y = s * P.k * 1.62;
    if (!on || !dentro || J.parado || J.cinema) return; if (!S.flags.ilha && !this.pedindo && !this.vota && (this.espera = (this.espera || 0) + dt) > 14 && !J.jog.caido && !faltaParaLanca(S).length) { this.pedido(); return; } this.t -= dt; if (this.t > 0) return;
    if (!this.fila.length) this._proxima(); const l = this.fila.shift(); if (!l) { this.t = 1; return; } const g = J.gente.l.find((q) => q.id === l.q && !q.ida); if (!g) { this.t = .1; return; }
    const b = J.baloes.diz(g, l.t, 'fala', { alc: 34 }); this.t = b.t * .92 + .3; g.gesto = this.t; if (J.baloes.l.length < 3 && R() < .32) this._cochicha(l.segredo ? 'indireta' : 'meio', .8); if (!this.fila.length) this._fim();
  }
  /** escolhe o próximo assunto: a pauta séria entra cedo e volta de vez em quando até ser votada */
  _proxima() {
    const S = this.J.S, s = (S.dia * 7919 + Math.floor(R() * 1e9)) >>> 0; if (this.vota) { this.fila = conversa(s, { seria: S.dia, voz: S.cupula?.voz?.d === S.dia ? S.cupula.voz.v : null }); this.seriaAgora = true; return; }
    const seria = !jaDecidiu(S) && this.n % 5 === 1; this.n++; this.fila = conversa(s, { segredo: !S.flags.ilha, ...(seria ? { seria: S.dia, aberta: true } : {}) });
  }
  _fim() { this.t += 2.2; if (this.vota) { this.vota = false; this.J.depois(this.t - 1, () => this._decidiu(decide(this.J.S))); this._cochicha('fim', this.t - 1.4); this._cochicha('fim', this.t - .6); } else if (R() < .4) this._cochicha('fim', this.t - 1.6); }
  _cochicha(k, em) { const J = this.J; J.baloes.depois(em, () => { const l = J.gente.l.filter((g) => g.plateia && !g.ida && dist(g.x, g.z, J.jog.x, J.jog.z) < 12 && !J.baloes.l.some((b) => b.quem === g)); if (l.length) { const u = this.disse ||= [], f = de(PLATEIA[k].filter((t) => !u.includes(t))) || de(PLATEIA[k]); u.push(f); if (u.length > 6) u.shift(); J.baloes.diz(de(l), f, 'fala', { t: 2.8 }); } }); }
  _decidiu(q) { if (!q) return; const J = this.J, o = efeito(q); J.som.toca('sino', .7); J.ui.titulao(o.nome, o.txt); J.mudou(); J.grava(); }
  /** passou uma hora: fecha as pautas que venceram e avisa quem está na cidade */
  _hora() { const J = this.J, S = J.S, l = emDia(S); if (l.length && J.jogando && S.regiao === 'uniao' && !J.exp && l.at(-1).d === S.dia && S.hora < FECHA + 1) this._decidiu(l.at(-1)); }
  /** a sessão abriu ou fechou com o jogador no palácio */
  _vira(on) {
    const J = this.J, G = J.gente; this.on = on; J.som.toca('sino', .9); if (on) { this.fila = []; this.t = 9; J.ui.titulao('Cúpula Real Internacional', 'As coroas vão subir. A porta do fundo está aberta'); if (!G.gen) G.gen = G._plateia(this.reg); return; }
    this.fila = []; J.ui.dica('Sessão encerrada. As coroas voltam amanhã, às treze'); const p = this.reg.planta_.p / 2 - .95; G.l.filter((g) => g.plateia).forEach((g, i) => J.depois(1 + i * .5, () => { if (!G.l.includes(g) || g.falando) return; G._vai(g, { x: 0, z: p, ry: 0 }, true); if (i % 5 === 2) J.baloes.diz(g, SAI_24[Math.floor(i / 5) % SAI_24.length], 'fala', { t: 2.8 }); }));
  }
  /** as coroas param o debate e falam com você. É aqui que o mundo ganha um pedaço a mais */
  async pedido() {
    const J = this.J, S = J.S, j = J.jog; if (this.pedindo) return; this.pedindo = true; this.fila = []; J.cinema = true; if (J.monta.em) J.monta.descer(true); J.som.toca('sino', .9); const acha = (id) => J.gente.l.find((q) => q.id === id && !q.ida), olha = (g, d = 3.6, arf = .06) => { J.cam.foco = { x: g.x, y: g.y + 1.5, z: g.z, d, yaw: Math.atan2(g.x - j.x, g.z - j.z), arf }; };
    try {
      j.ry = Math.atan2(CUP.x - j.x, CUP.z - 8 - j.z); for (const q of PEDIDO.abre) await this._fala(q, acha, olha); let r = await J.ui.fala(NPCS.u_edmar, [PEDIDO.pergunta(S.nome)], [{ v: 1, t: 'Eu vou' }, { v: 2, t: 'Por que eu?' }, { v: 0, t: 'Preciso pensar' }]); if (r === 2) { for (const q of PEDIDO.porque) await this._fala(q, acha, olha); r = await J.ui.fala(NPCS.u_celestine, ['E então?'], [{ v: 1, t: 'Eu vou' }, { v: 0, t: 'Preciso pensar' }]); }
      if (r !== 1) { await this._fala(PEDIDO.pensa, acha, olha); this.espera = -60; return; } for (const q of PEDIDO.aceita) await this._fala(q, acha, olha); S.flags.ilha = S.dia; S.flags.espera27 = 1; if (abreIlha(true)) refazMar(J); J.gente.l.filter((g) => g.plateia && !g.ida).slice(0, 5).forEach((g, i) => J.baloes.depois(1 + i * .8, () => J.baloes.diz(g, PEDIDO.plateia[i], 'fala', { t: 3, alc: 34 })));
      J.missoes.comecar('u_lanca'); J.missoes.seguir('u_lanca'); J.depois(5, () => J.ui.titulao('Ilha sem Nome', 'Um lugar novo apareceu no seu mapa, depois do mar')); mudaRep(S, 'uniao', 5); J.grava();
    } finally { J.ui.fecharFala(); J.cam.foco = null; J.cinema = false; this.pedindo = false; this.t = 5; }
  }
  async _fala([id, ...l], acha, olha) { const g = acha(id); if (g) { olha(g); g.gesto = 3; } await this.J.ui.fala(NPCS[id], l.map((t) => t.replaceAll('{nome}', this.J.S.nome))); }
  /** bateu na porta fechada */
  async porta() { const J = this.J, h = J.S.hora; J.som.toca('madeira', .8); await J.ui.fala(NPCS.guardau5, [h < ABRE ? `Os reis e as rainhas sobem às treze. São ${hora(h)}. Até lá, o resto do palácio é todo seu.` : `A Cúpula acabou às vinte. São ${hora(h)}. As coroas foram dormir. Volte amanhã, às treze.`, 'Pode passear, ver os quadros, sentar à mesa. Só esta porta é que tem hora.']); J.ui.fecharFala(); }
  /** o púlpito do povo: quem é bem visto na cidade opina, e a opinião pesa no voto */
  async pulpito() {
    const J = this.J, S = J.S, N = NPCS.orlando, P = pautaDoDia(S.dia), diz = async (...l) => { await J.ui.fala(N, l); J.ui.fecharFala(); };
    if (this.vota) return diz('Estamos votando. Sente, que isso balança.'); if (jaDecidiu(S)) { const q = S.cupula.vale.find((w) => w.d === S.dia); return diz(q ? `A pauta de hoje já foi votada: ${efeito(q).nome.toLowerCase()}. Amanhã tem outra.` : 'A pauta de hoje já foi votada. Amanhã tem outra.'); } if (opinou(S)) return diz('Uma opinião por dia. Já anotei a sua.');
    if (rep(S, 'uniao') < 15) return diz(`A pauta de hoje é ${P.tema.toLowerCase()}.`, 'O púlpito é de quem a cidade já conhece. Ajude por aqui, faça uns serviços, e volte. A sua reputação na União ainda é pouca.');
    const v = await J.ui.fala(N, [`Pauta de hoje: ${P.tema.toLowerCase()}. ${P.abre}`, `De um lado: "${P.a.nome}". ${P.a.txt}`, `Do outro: "${P.b.nome}". ${P.b.txt}`, 'O público quer falar? A sua palavra pesa na votação.'], [{ v: 0, t: P.a.nome }, { v: 1, t: P.b.nome }, { v: null, t: 'Só ouvir' }]); J.ui.fecharFala(); if (v == null || !opina(S, v)) return;
    mudaRep(S, 'uniao', 2); J.gente.l.find((g) => g.id === 'orlando') && J.baloes.diz(J.gente.l.find((g) => g.id === 'orlando'), 'O público falou. À votação!', 'fala', { alc: 34 }); this.fila = []; this.vota = true; this.t = 3; J.grava();
  }
  /** o mural da praça: a pauta do dia e tudo que está valendo */
  async mural() { const J = this.J, S = J.S, l = valendo(S), P = pautaDoDia(S.dia); await J.ui.fala({ nome: 'Mural da União', papel: 'O que a Cúpula decidiu' }, [...(l.length ? l.map((q) => `${q.txt} (${q.ate - S.dia < 1 ? 'acaba hoje' : `vale por mais ${q.ate - S.dia} ${q.ate - S.dia === 1 ? 'dia' : 'dias'}`})`) : ['Nenhuma decisão valendo por enquanto.']), jaDecidiu(S) ? 'A pauta de hoje já foi votada.' : `Pauta de hoje, das 13h às 20h: ${P.tema.toLowerCase()}. ${P.abre}`]); J.ui.fecharFala(); }
}
