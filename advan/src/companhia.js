// Os amigos no mesmo mundo: cada aparelho conta onde está e o que faz, e aqui o boneco de cada um aparece e anda.
import { pessoaAosPoucos, criarPessoa, criarArma, PADRAO } from './pessoa.js';
import { posar, POSES } from './anim.js';
import { empunhar, largar } from './porte.js';
import { costas } from './jogador.js';
import { armaVista, visArmadura } from './estado.js';
import { ELEM, ARMAS, TIERS, CASAS, EXPED, LENDARIAS } from './dados.js';
import { PETS, corpoPet, visPet, tamanhoPet, especie } from './pets.js';
import { criarBicho } from './criaturas.js';
import { Rede, PROTOCOLO } from './rede.js';
import { Junta } from './junta.js';
import { Visitas } from './visita.js';
import { Trocas } from './troca.js';
import { Alianca } from './alianca.js';
import { Carona } from './carona.js';
import { modelo as barco } from './barco.js';
import { MAR } from './terra.js';
import { convite, telaAmigos } from './telas_amigos.js';
import { clamp, dist } from './util.js';

const RITMO = 1 / 12, ATRASO = .16, VE = 150; export const CORES = ['#ffd04a', '#7fd0ff', '#ff9ac0', '#a8e06a'];
const n2 = (v) => Math.round(v * 100) / 100, num = (v, a, b, p = 0) => (Number.isFinite(v) ? clamp(v, a, b) : p);
const nomeLimpo = (t) => String(t ?? '').replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, 14) || 'Amigo';
/** aparência que veio de fora: só texto curto, número e lista, nada que possa travar o jogo */
export function limpa(v, fundo = 0) {
  if (typeof v === 'string') return /^[#\p{L}\p{N}_ -]{1,24}$/u.test(v) ? v : undefined; if (typeof v === 'number') return num(v, -5, 5); if (typeof v === 'boolean' || v === null) return v;
  if (fundo > 2 || typeof v !== 'object') return undefined; if (Array.isArray(v)) return v.slice(0, 6).map((q) => limpa(q, fundo + 1) ?? null); const o = {}; for (const [k, q] of Object.entries(v).slice(0, 60)) { if (!/^[a-zA-Z0-9_]{1,20}$/.test(k) || k === 'escala' || k === 'constructor' || k === '__proto__') continue; const w = limpa(q, fundo + 1); if (w !== undefined) o[k] = w; } return o;
}
const aparencia = (v) => { const o = limpa(v) || {}, P = PADRAO(); for (const k in P) if (k in o && P[k] !== null && (Array.isArray(P[k]) !== Array.isArray(o[k]) || typeof P[k] !== typeof o[k])) delete o[k]; if (!['humano', 'elfo', 'anao', 'lagarto'].includes(o.raca)) o.raca = 'humano'; return { ...P, ...o }; };
const pose = (a) => { if (!a || typeof a !== 'object' || !Object.hasOwn(POSES, a.n)) return { nome: 'parado', t: 0 }; const o = { nome: a.n, t: num(a.t, -1e6, 1e6) }; if (Number.isFinite(a.k)) o.k = num(a.k, 0, 2); if (Number.isFinite(a.h)) o.h = num(a.h, 0, 3); if (Number.isFinite(a.d)) o.lado = num(a.d, -1, 1); if (a.p) o.pernas = pose({ n: a.p.n, t: a.p.t, k: a.p.k }); return o; };
const conta = (a) => { const o = { n: a.nome, t: n2(a.t || 0) }; if (a.k != null) o.k = n2(a.k); if (a.h != null) o.h = n2(a.h); if (a.lado != null) o.d = n2(a.lado); if (a.pernas) o.p = conta(a.pernas); return o; };
export const contaPose = (a) => conta(a);
const vira = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k, meio = (a, b, k) => a + (b - a) * k;
/** entre dois avisos da mesma pose, o tempo dela corre liso; pose nova começa na hora */
const mistura = (a, b, k) => { if (a.nome !== b.nome || b.t < a.t || b.t - a.t > 4) return k > .5 ? b : a; const o = { ...b, t: meio(a.t, b.t, k) }; if (b.pernas && a.pernas) o.pernas = mistura(a.pernas, b.pernas, k); return o; };

export class Amigo {
  constructor(J, id, m) { this.J = J; this.id = id; this.cor = CORES[id] || CORES[0]; this.fila = []; this.x = this.z = this.y = this.vx = this.vz = 0; this.amigo = true; this.caido = this.voa = this.nada = this.junto = false; this.vida = 1; this.gp = this.mt = null; this.el = document.createElement('div'); this.el.className = 'amigo'; this.el.style.setProperty('--c', this.cor); this.el.innerHTML = '<b></b><i><u></u></i>'; this.el.style.opacity = 0; this.veste(m); }
  /** chegou, ou trocou de roupa, de arma ou de bicho */
  veste(m) { this.troca = m.tr === 1; this.alia = m.al === 1; this.nome = nomeLimpo(m.nome); this.casas = (Array.isArray(m.casas) ? m.casas : []).slice(0, 40).filter((k) => typeof k === 'string' && Object.hasOwn(CASAS, k)); this.el.firstChild.textContent = this.nome; this.ap = aparencia(m.ap); const a = m.arma; this.arma = a && Object.hasOwn(ARMAS, a.tipo) ? { tipo: a.tipo, tier: Math.round(num(a.tier, 0, TIERS.length - 1)), cor: Object.hasOwn(ELEM, a.runa ?? '') ? ELEM[a.runa].cor : null, lenda: typeof a.lenda === 'string' && Object.hasOwn(LENDARIAS, a.lenda) && LENDARIAS[a.lenda].tipo === a.tipo ? a.lenda : null } : null; this.obra = pessoaAosPoucos(this.ap, { detalhe: 256 }); }
  aviso(m) { const q = { em: performance.now() / 1000, l: String(m.l || '').slice(0, 40), x: num(m.x, -5000, 5000), y: num(m.y, -500, 500), z: num(m.z, -5000, 5000), r: num(m.r, -1e4, 1e4), a: pose(m.a), g: !!m.g, bc: !!m.bc, f: typeof m.f === 'string' ? m.f.slice(0, 12) : null, m: null }; this.vida = num(m.v, 0, 1, 1); this.caido = !!m.c; this.nada = !!m.n; this.voa = !!m.m?.w || !!m.gv; this.gp = Number.isInteger(m.gp) && m.gp >= 0 && m.gp < 10 && m.gp !== this.id ? m.gp : null; if (typeof m.o === 'string') this.o = m.o.slice(0, 20); const b = m.m || m.b; if (b && typeof b === 'object' && Object.hasOwn(PETS, b.p?.tipo ?? '')) { q.m = { pe: !m.m, p: b.p, x: num(b.x, -5000, 5000), y: num(b.y, -500, 500), z: num(b.z, -5000, 5000), r: num(b.r, -1e4, 1e4), i: num(b.i, -1, 1), v: num(b.v, 0, 60), voa: b.w ? 1 : 0 }; } if (typeof m.s === 'number' && m.s <= this.s) return; this.s = m.s; this.fila.push(q); if (this.fila.length > 20) this.fila.shift(); }
  /** o boneco fica pronto aos pedaços, para a entrada do amigo não dar tranco */
  _constroi() {
    let P; try { const q = this.obra.next(); if (!q.done) return; P = q.value; } catch { P = criarPessoa(PADRAO(), { detalhe: 256 }); } this.obra = null; this.P?.soltar(); this.P = P; P.raiz.visible = false; this.J.cena.add(P.raiz); this.armas = []; this.ferr = this.fTipo = null; this.guardada = null; if (this.arma) { const { tipo, tier, cor } = this.arma; this.armas = [criarArma(tipo, tier, cor)]; if (tipo === 'manopla') this.armas.push(criarArma(tipo, tier, cor)); }
  }
  _maos(g, f) {
    const P = this.P, [a, b] = this.armas, t = this.arma?.tipo; if (f !== this.fTipo) { this.fTipo = f; if (this.ferr) { this.ferr.removeFromParent(); this.ferr.traverse((o) => o.geometry?.dispose()); this.ferr = null; largar(P); } if (f) { try { this.ferr = empunhar(P, f, criarArma(f)); } catch { this.ferr = null; } } for (const o of this.armas) o.visible = !this.ferr; this.guardada = null; }
    if (!a || this.ferr || this.guardada === g) return; this.guardada = g; if (t === 'manopla') { P.maoD.add(a); P.maoE.add(b); } else if (g) { largar(P); costas(P, t, a); } else empunhar(P, t, a);
  }
  _bicho(m, dt) {
    const k = m ? JSON.stringify(m.p) : null; if (k !== this.bk) { this.bk = k; this.M?.soltar(); this.M = null; if (m) { try { const p = { ...limpa(m.p), nivel: Math.round(num(m.p.nivel, 1, 70, 5)), tipo: m.p.tipo }; especie(p); this.M = criarBicho(corpoPet(p), visPet(p), tamanhoPet(p)); this.M.raiz.rotation.order = 'YXZ'; this.J.cena.add(this.M.raiz); } catch { this.M = null; } } }
    this.mt = this.M && m && !m.pe ? m : null; if (!this.M || !m) return; const M = this.M, [ox, oz] = this.J.companhia.origem(), q = m.v / Math.max(.5, M.altura); M.raiz.position.set(m.x - ox, m.y, m.z - oz); M.raiz.rotation.set(m.i, m.r, 0); M.raiz.visible = true; M.animar({ nome: m.voa ? 'voa' : m.v < .22 ? 'parado' : q < 2.4 && m.v < 3.6 ? 'anda' : 'corre', t: this.J.tempo, voa: m.voa, pit: 0, plana: 0, monta: m.pe ? 0 : 1, come: 0 }, dt, m.v);
  }
  atualizar(dt, lugar) {
    if (this.obra) this._constroi(); const F = this.fila, t = performance.now() / 1000 - ATRASO; while (F.length > 2 && F[1].em <= t) F.shift(); const a = F[0], b = F[1] || a; if (!a || !this.P) return;
    const pulou = a.l !== b.l || dist(a.x, a.z, b.x, b.z) > 12, k = a === b ? 1 : pulou ? +(t >= b.em) : clamp((t - a.em) / Math.max(.001, b.em - a.em), 0, 1), u = k < .5 ? a : b, [ox, oz] = this.J.companhia.origem(), P = this.P, ax = this.X ?? b.x, az = this.Z ?? b.z;
    this.X = meio(a.x, b.x, k); this.Z = meio(a.z, b.z, k); this.l = u.l; this.x = this.X - ox; this.z = this.Z - oz; this.y = meio(a.y, b.y, k); const j = this.J.jog, era = this.junto, junto = this.junto = u.l === lugar && dist(this.x, this.z, j.x, j.z) < VE; if (junto && !era) this.J.companhia.junta.conta(lugar); if (dt > 0) { this.vx = clamp((this.X - ax) / dt, -14, 14); this.vz = clamp((this.Z - az) / dt, -14, 14); } P.raiz.visible = junto; if (!junto) { this._bicho(null); if (this.nau) this.nau.visible = false; this.el.style.opacity = 0; return; }
    P.raiz.position.set(this.x, this.y, this.z); P.raiz.rotation.y = vira(a.r, b.r, k); if (u.bc) { if (!this.nau) this.J.cena.add((this.nau = barco())); const r = P.raiz.rotation.y; this.nau.visible = true; this.nau.position.set(this.x + Math.sin(r) * 3.05, MAR + Math.sin(this.J.tempo) * .08, this.z + Math.cos(r) * 3.05); this.nau.rotation.y = r; } else if (this.nau) this.nau.visible = false; this._maos(u.g, u.f); const an = mistura(a.a, b.a, k), vel = dt > 0 ? Math.min(12, dist(ax, az, this.X, this.Z) / dt) : 0;
    if (a.m && b.m && !pulou) this._bicho({ ...b.m, x: meio(a.m.x, b.m.x, k), y: meio(a.m.y, b.m.y, k), z: meio(a.m.z, b.m.z, k), r: vira(a.m.r, b.m.r, k), i: meio(a.m.i, b.m.i, k) }, dt); else this._bicho(u.m, dt); posar(P, an, dt, vel, this.J.tempo); this._placa();
  }
  _placa() { const J = this.J, c = J.cam.c, v = this.v ||= J.jog.P.raiz.position.clone(), D = dist(this.x, this.z, J.jog.x, J.jog.z); v.set(this.x, this.y + this.P.altura + .3, this.z).project(c); const on = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.2 && !J.cinema && !J.ui.pilha.length; this.el.style.opacity = on ? clamp(1.3 - D / 90, .35, 1) : 0; if (on) this.el.style.transform = `translate(${((v.x * .5 + .5) * innerWidth) | 0}px,${((-v.y * .5 + .5) * innerHeight) | 0}px) translate(-50%,-100%)`; const w = Math.round(this.vida * 50) * 2; if (w !== this.w) { this.w = w; this.el.querySelector('u').style.width = w + '%'; } }
  some() { if (this.nau) { this.nau.removeFromParent(); this.nau.traverse((o) => o.geometry?.dispose()); this.nau = null; } this.obra = null; this.P?.soltar(); this.P = null; this.M?.soltar(); this.M = null; this.el.remove(); }
}

export class Companhia {
  constructor(J) { this.J = J; this.l = []; this.t = 0; this.s = 0; this.ouvintes = new Set(); this.el = document.createElement('div'); this.el.className = 'amigos'; document.getElementById('hud').before(this.el); this.rede = new Rede({ chegou: (id, m) => this._chegou(id, m), entrou: (id) => { this.eu = null; if (this.papel === 'dono') { this.rede.mandaPara(id, { t: 'voce', id }); this.th = 0; } this._muda(); }, saiu: (id) => this._saiu(id), caiu: () => { this.junta.sozinho(); this._todosFora(); this.J.ui.dica('O mundo do seu amigo fechou'); this._muda(); }, venceu: () => this._muda() }); this.meuId = 0; this.junta = new Junta(J, this); this.visitas = new Visitas(J, this); this.trocas = new Trocas(J, this); this.alianca = new Alianca(J, this); J.carona = new Carona(J); addEventListener('pagehide', () => this.rede.sai()); }
  get papel() { return this.rede.papel; }
  _muda() { for (const f of this.ouvintes) f(); }
  _acha(id) { return this.l.find((a) => a.id === id); }
  _chegou(id, m) {
    if (m.t === 'oi') { if (m.v !== PROTOCOLO) { if (!this.velho) { this.velho = true; this.J.ui.dica('Seu amigo está em outra versão do jogo. Atualizem os dois.'); } return; } let a = this._acha(id); if (a) a.veste(m); else { a = new Amigo(this.J, id, m); this.l.push(a); this.el.append(a.el); this.J.ui.dica(`${a.nome} entrou no mundo`); this.J.som.toca('clique'); this._apresenta(); } this._muda(); } // quem já estava se apresenta para quem chegou
    else if (m.t === 'p') this._acha(id)?.aviso(m);
    else if (m.t === 'voce' && id === 0 && this.papel === 'visita') this.meuId = num(m.id | 0, 1, 9, 1);
    else if (m.t === 'h' && id === 0 && this.papel === 'visita') { this.nivel = Math.round(num(m.n, 1, 200, 1)); this.dia = Math.round(num(m.d, 1, 1e6, 1)); this._hora(num(m.h, 0, 24, 12)); }
    else if (!this._acha(id)) return;
    else if (m.t === 'i') this.junta.bichos(id, m); else if (m.t === 'e') this.junta.eventos(id, m); else if (m.t === 'l') this.junta.limpos(m); else if (m.t === 'vc' || m.t === 'c' || m.t === 'q' || m.t === 'cv' || m.t === 'sm') this.visitas.chegou(id, m); else if (m.t === 'tr') this.trocas.chegou(id, m); else if (m.t === 'al') this.alianca.chegou(id, m);
  }
  /** a hora é a do dono do mundo. Perto da meia-noite não mexe, para o dia não virar duas vezes */
  _hora(h) { const S = this.J.S, d = Math.abs(h - S.hora), b = (q) => q > 23.6 || q < .4; if (this.J.jogando && Math.min(d, 24 - d) > .12 && !b(h) && !b(S.hora)) { S.hora = h; this.J.horaVista = Math.floor(h); } }
  /** há amigo por perto, no mesmo lugar */
  get junto() { return this.rede.ligada && this.l.some((a) => a.junto); }
  /** amigo dentro desta masmorra: { nome, n, sem } */
  dentroDe(tipo) { for (const a of this.l) { const m = this.masmorraDe(a); if (m?.tipo === tipo) return m; } return null; }
  /** a masmorra em que este amigo está: { nome, tipo, n, sem } */
  masmorraDe(a) { const [t, k, n, sem] = String(a.l || '').split(':'); return t === 'exp' && Object.hasOwn(EXPED, k) && +n >= 1 && +n <= 5 && /^\d{1,10}$/.test(sem) ? { nome: a.nome, tipo: k, n: +n, sem: +sem } : null; }
  /** aparelho foi para segundo plano: entrega os inimigos para quem ficou */
  escondeu() { if (this.junto) { this.junta.entrega(); this.junta.manda(0, this.lugar()); } }
  _saiu(id) { this.junta.saiu(id); const a = this._acha(id); if (!a) return; this.l.splice(this.l.indexOf(a), 1); a.some(); this.J.ui.dica(`${a.nome} saiu do mundo`); this._muda(); }
  _todosFora() { for (const a of this.l) a.some(); this.l = []; this.eu = null; this.velho = false; this.nivel = this.dia = null; this.meuId = 0; }
  abrir() { return this.rede.abre().then((c) => { this._muda(); return c; }); }
  async entrar(codigo) { this._todosFora(); await this.rede.entra(codigo); this._muda(); }
  sair() { this.junta.sozinho(); this.rede.sai(); this._todosFora(); this._muda(); }

  /** onde se está: o mundo aberto é um lugar só; cada loja é outro; a casa é a de quem mora nela */
  lugar() { const J = this.J, r = J.reg, t = r.terra; if (J.exp?.chave && !J.trocando) return J.exp.chave; if (r.visita) return `casa:${r.visita.id}:${r.visita.casa}`; if (r.id === 'casa' && this.papel) return `casa:${this.meuId}:${r.casaId}`; if (J.exp || r.expedicao || r.id === 'casa') return 'so:' + (this.papel === 'dono' ? 0 : 1) + (this.so ||= Math.random().toString(36).slice(2, 8)); return t ? (t.sub ? r.id : 'mundo') : r.id === 'dentro' ? 'loja:' + r.predio : r.id; }
  origem() { const t = this.J.reg.terra; return t && !t.sub ? [t.x, t.z] : [0, 0]; }
  _quemSou() { const S = this.J.S, a = armaVista(S); return { t: 'oi', v: PROTOCOLO, nome: S.nome, ap: { ...S.ap, armadura: visArmadura(S) }, arma: a ? { tipo: a.tipo, tier: a.tier, runa: a.runa, lenda: a.lenda } : null, casas: this.visitas.minhas(), tr: 1, al: 1 }; }
  _apresenta() { const m = this._quemSou(); this.eu = JSON.stringify(m); this.rede.manda(m, true); }
  _conta() {
    const J = this.J, j = J.jog, M = J.monta, [ox, oz] = this.origem(), p = j.P.raiz.position, em = M.em && M.M, m = { t: 'p', s: ++this.s, l: this.lugar(), x: n2(p.x + ox), y: n2(p.y), z: n2(p.z + oz), r: n2(j.P.raiz.rotation.y), a: conta(j.P.ult || { nome: 'parado', t: 0 }), g: !!j.guardada, v: n2(J.S.vida / j.N.vidaMax), c: j.caido ? 1 : 0, n: j.nada ? 1 : 0 }; if (j.ferr && j.coleta?.ferr) m.f = j.coleta.ferr; m.o = J.S.regiao; if (J.barco.em) m.bc = 1; if (J.carona.em) { m.gp = J.carona.a.id; m.gv = J.carona.voa ? 1 : 0; }
    const segue = !em && M.M && M.pet && M.estado === 'segue'; if (em || segue) { const q = M.vis || M.pet, r = M.M.raiz; m[em ? 'm' : 'b'] = { p: { tipo: q.tipo, var: q.var, cor: q.cor, nivel: q.nivel, pelo: q.pelo, sela: q.sela, meia: q.meia, estrela: q.estrela }, x: n2(r.position.x + ox), y: n2(r.position.y), z: n2(r.position.z + oz), r: n2(r.rotation.y), i: n2(r.rotation.x), v: n2(M.vm), w: M.voando ? 1 : 0 }; } this.rede.manda(m);
  }
  atualizar(dt) {
    if (convite.codigo && this.J.jogando && !this.J.parado && !this.papel) { const c = convite.codigo; convite.codigo = ''; telaAmigos(this.J.telas, c); }
    if (this.J.jogando && this.J.reg) this.visitas.atualizar(dt); this.trocas.atualizar(dt); this.alianca.atualizar(dt); if (!this.rede.ligada || !this.J.jogando || !this.J.reg) { if (this.J.carona.em) this.J.carona.sai(true); return; } const lugar = this.lugar(); for (const a of this.l) a.atualizar(dt, lugar); this.J.carona.atualizar(dt); this.junta.manda(dt, lugar); if (this.papel === 'dono' && (this.th = (this.th || 0) - dt) <= 0) { this.th = 2; const S = this.J.S; this.rede.manda({ t: 'h', h: n2(S.hora), d: S.dia, n: S.nivel }, true); } if ((this.t -= dt) > 0) return; this.t = RITMO; this.tq = (this.tq || 0) - RITMO; if (this.tq <= 0) { this.tq = 1; if (JSON.stringify(this._quemSou()) !== this.eu) this._apresenta(); } this._conta();
  }
}
