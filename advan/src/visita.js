// Visitar um amigo: entrar na casa dele, com os móveis, os bichos e quem mora lá, ou ir até onde ele está.
// Só quem visita desenha a casa. Nada dela entra no jogo salvo de quem visita, e nada dela pode ser mexido.
import { Amigo, limpa, contaPose } from './companhia.js';
import { CASAS, EXPED } from './dados.js';
import { PLANTAS, COMODOS } from './planta.js';
import { PREDIOS } from './lojas.js';
import { interior, CRIAR } from './regioes.js';
import { MOVEIS, montarMovel } from './moveis.js';
import { CAMAS } from './lar_moveis.js';
import { NPCS } from './gente_dados.js';
import { PETS, especie } from './pets.js';
import { VISITA } from './falas_visita.js';
import { semRepetir as de } from './memfala.js';
import { primeiroNome } from './memoria.js';
import { ondeEsta } from './rotina.js';
import { h, esc } from './ui.js';
import { clamp, dist, damp, dampAng } from './util.js';

const espera = (s) => new Promise((ok) => setTimeout(ok, s * 1000)), n2 = (v) => Math.round(v * 100) / 100, tem = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), num = (v, a, b, p = 0) => (Number.isFinite(v) ? clamp(v, a, b) : p);
const portaDaCasa = (id) => (id === 'barro1' ? 'casa' : 'casa_' + id), ehCasa = (k) => tem(CASAS, k) && tem(PLANTAS, k);
const CAMPOS = ['id', 'tipo', 'var', 'cor', 'nivel', 'pelo', 'sela', 'meia', 'estrela', 'adorno'];

/** a casa que veio de fora: só o que existe no jogo, cada coisa no tamanho certo */
export function casaLimpa(m) {
  if (!ehCasa(m.k)) return null; const pl = PLANTAS[m.k], com = {}; if (m.com && typeof m.com === 'object') for (const k of Object.keys(COMODOS)) if (Number.isFinite(m.com[k])) { const l = COMODOS[k].lado === 'n' ? pl.l : pl.p; com[k] = clamp(m.com[k], -l / 2 + .95, l / 2 - .95); }
  const moveis = (Array.isArray(m.m) ? m.m : []).slice(0, 260).filter((q) => Array.isArray(q) && tem(MOVEIS, q[0])).map(([tipo, x, z, ry, cor]) => ({ tipo, x: num(x, -30, 30), z: num(z, -30, 30), ry: num(ry, 0, 3) | 0, ...(/^#[0-9a-f]{6}$/i.test(cor) ? { cor } : {}) }));
  const pets = (Array.isArray(m.pets) ? m.pets : []).slice(0, 9).filter((p) => p && tem(PETS, p.tipo)).map((p) => { const q = limpa(p); return { ...Object.fromEntries(CAMPOS.filter((k) => q[k] !== undefined).map((k) => [k, q[k]])), id: String(p.id).slice(0, 24), tipo: p.tipo, nivel: Math.round(num(p.nivel, 1, 70, 5)), nome: String(p.nome ?? '').replace(/[^\p{L}\p{N} .'-]/gu, '').slice(0, 16) || PETS[p.tipo].nome }; });
  for (const p of pets) if (!especie(p)?.cores?.[p.cor]) p.cor = 0; return { k: m.k, com, moveis, pets, par: tem(VISITA, m.par) ? m.par : null };
}

export class Visitas {
  constructor(J, C) { this.J = J; this.C = C; this.pedidos = new Map(); this.mostra = new Map(); this.t = this.tc = 0; }
  /** as minhas casas, a de morar primeiro */
  minhas() { const S = this.J.S; return Object.keys(S.casas).sort((a, b) => (b === S.lar) - (a === S.lar)).slice(0, 40); }
  casasDe(a) { return a.casas || []; }
  /** amigos que têm esta casa */
  donos(k) { return this.C.rede.ligada ? this.C.l.filter((a) => this.casasDe(a).includes(k)) : []; }
  get aqui() { return this.J.reg?.visita || null; }

  /* ---------- quem mora na casa: conta como ela está ---------- */
  _conta(k) {
    const S = this.J.S, C = S.casas[k]; if (!C) return null; const o = S.conjuge && ondeEsta(S, S.conjuge), par = o?.l === 'casa' && o.casa === k ? S.conjuge : null, mora = !S.lar || S.lar === k;
    return { k, m: C.moveis.slice(0, 260).map((q) => [q.tipo, n2(q.x), n2(q.z), q.ry, q.cor || 0]), com: C.com || {}, pets: mora ? S.pets.filter((p) => p.id !== S.pet && this.J.monta.cabeEmCasa(p)).slice(0, C.com?.pets != null ? 9 : 5).map((p) => Object.fromEntries([...CAMPOS, 'nome'].filter((c) => p[c] != null).map((c) => [c, p[c]]))) : [], par };
  }
  _manda(k, p) { const c = this._conta(k); if (!c) return; this.mostra.set(k, { j: JSON.stringify(c), v: 12 }); this.C.rede.manda({ t: 'c', p, ...c }, true); }
  chegou(id, m) {
    const C = this.C, a = C._acha(id); if (!a) return;
    if (m.t === 'vc') { if (m.p !== C.meuId || !tem(this.J.S.casas, m.k)) return; this._manda(m.k, id); this.J.ui.dica(`${a.nome} veio visitar a sua casa`); this.J.som.toca('porta', .4); }
    else if (m.t === 'c') { const c = casaLimpa(m); if (!c) return; const ped = this.pedidos.get(id + ':' + c.k); if (ped && m.p === C.meuId) ped(c); else if (this.aqui?.id === id && this.aqui.casa === c.k) this._mudou(c); }
    else if (m.t === 'cv') this._convite(a);
    else if (m.t === 'sm') { const J = this.J; if (J.exp && m.l === J.exp.chave && !this.sj) { this.sj = { l: m.l, t: 4 }; J.ui.dica(`${a.nome} terminou a masmorra. Saindo junto`); } }
    else if (m.t === 'q' && this.aqui?.id === id && m.l === C.lugar()) this._guia(m);
  }
  _pede(a, k) { return new Promise((ok) => { const ch = a.id + ':' + k, t = setTimeout(() => { this.pedidos.delete(ch); ok(null); }, 7000); this.pedidos.set(ch, (c) => { clearTimeout(t); this.pedidos.delete(ch); ok(c); }); this.C.rede.manda({ t: 'vc', p: a.id, k }, true); }); }

  /* ---------- ir e voltar ---------- */
  /** por que não dá para sair daqui agora, ou null */
  preso() { const J = this.J; if (J.exp) return 'Saia da masmorra primeiro'; if (J.luta.lutando) return 'Não dá para sair no meio da briga'; if (J.jog.caido || J.trocando || J.cinema) return 'Agora não dá'; return null; }
  /** de onde se saiu, para voltar ao mesmo lugar */
  _volta() { const J = this.J, S = J.S; if (this.aqui) return this.aqui.volta; return J.reg.id === S.regiao ? { regiao: S.regiao, x: J.jog.x, z: J.jog.z, ry: J.jog.ry } : { regiao: S.regiao, ...(S.pos || {}) }; }
  async entrar(a, k, porta = false) {
    const J = this.J, S = J.S, nao = this.preso(); if (nao) { J.ui.dica(nao); return false; } if (!ehCasa(k)) return false; J.trocando = true; J.ent.soltar(); J.som.toca('porta'); J.ui.veu(`Casa de ${a.nome}`, CASAS[k].nome); const [c] = await Promise.all([this._pede(a, k), espera(.35)]);
    if (!c || !this.C.l.includes(a)) { J.trocando = false; J.ui.semVeu(); J.ui.dica(`${a.nome} não respondeu. Tente de novo.`); return false; }
    const volta = porta ? { regiao: J.reg.id, ...J.reg.pontos[portaDaCasa(k)] } : this._volta(); if (J.reg.id === S.regiao) S.pos = { x: volta.x, z: volta.z, ry: volta.ry }; this.par?.some(); this.par = null;
    try { await J._regiao('casa', null, () => this._monta(a, c, volta)); } finally { J.trocando = false; J.ui.semVeu(); } this._par(c.par); J.ui.titulao(`Casa de ${a.nome}`, CASAS[k].nome); J.grava(); return true;
  }
  async sair() {
    const J = this.J, v = this.aqui; if (!v || J.trocando) return; J.trocando = true; J.ent.soltar(); J.som.toca('porta'); J.ui.veu(J.nomeLugar(v.volta.regiao)); await espera(.3); this.par?.some(); this.par = null; const p = v.volta; await J._regiao(p.regiao, Number.isFinite(p.x) ? p : null); J.trocando = false; J.ui.semVeu(); J.grava();
  }
  _monta(a, c, volta) { const R = interior(c.k, c.moveis, c.com); R.nome = `Casa de ${a.nome}`; R.casaId = null; R.visita = { id: a.id, nome: a.nome, casa: c.k, volta, pets: c.pets, com: JSON.stringify(c.com) }; this._soOlhar(R); return R; }
  /** na casa dos outros dá para sentar, deitar e ir embora. Baú, obra e oficina ficam com quem mora */
  _soOlhar(R) { R.inter = R.inter.filter((i) => { if (i.acao === 'dormir' && CAMAS[i.movel?.tipo]) { i.acao = 'sentar'; i.texto = 'Deitar'; i.pronta = null; } return i.acao === 'sentar' || i.acao === 'sairCasa' || i.acao === 'conversarVisita'; }); }

  /** quem mora mudou alguma coisa enquanto a visita está lá */
  _mudou(c) {
    const J = this.J, R = J.reg, v = R.visita; if (J.trocando) { this.depois = c; return; } const a = this.C._acha(v.id);
    if (JSON.stringify(c.com) !== v.com) { const j = J.jog, p = [j.x, j.z, j.ry]; J.lar.levanta(true); const nova = this._monta(a || v, c, v.volta); R.grupo.removeFromParent(); R.soltar(); J.reg = nova; J.cena.add(nova.grupo); J.amb.regiao(nova); const [x, z] = nova.livre(p[0], p[1], .36); j.por(x, z, p[2]); J.inter = null; J._pecas(); J.monta.chegar(nova); this.par?.some(); this.par = null; this._par(c.par); return; }
    const novos = [...c.moveis], fica = [], ch = (q) => [q.tipo, q.x, q.z, q.ry, q.cor].join(); for (const o of R.moveis) { const i = novos.findIndex((q) => ch(q) === ch(o.mv)); if (i >= 0) { novos.splice(i, 1); fica.push(o); continue; } o.g.removeFromParent(); o.g.traverse((q) => q.geometry?.dispose()); if (o.solido) o.solido.off = true; R.inter = R.inter.filter((q) => q.movel !== o.mv); if (R.assentos) R.assentos = R.assentos.filter((q) => q.x !== o.mv.x || q.z !== o.mv.z); }
    if (novos.length || fica.length !== R.moveis.length) { R.moveis = [...fica, ...novos.map((m) => montarMovel(R, m))]; this._soOlhar(R); J.inter = null; J._pecas(); const j = J.jog; if (!J.lar.as && R.enterrado(j.x, j.z, .3) > .1) { const [x, z] = R.livre(j.x, j.z, .36); j.por(x, z, j.ry); } }
    if (JSON.stringify(c.pets) !== JSON.stringify(v.pets)) { v.pets = c.pets; J.monta.chegar(R); } if (c.par !== v.par) this._par(c.par);
  }
  /** quem mora com o amigo, de pé na sala até a pessoa dona da casa aparecer e mostrar o que ela faz */
  _par(id) {
    const J = this.J, R = J.reg, v = R.visita; if (!v) return; v.par = id; this.par?.some(); this.par = null; R.inter = R.inter.filter((i) => i.acao !== 'conversarVisita'); if (!id) return; const N = NPCS[id], pl = PLANTAS[v.casa], g = this.par = new Amigo(J, 'par', { nome: primeiroNome(N.nome), ap: N.ap, arma: null }); g.casaDe = true; g.el.classList.add('mora'); this.C.el.append(g.el);
    const [x, z] = R.livre(-pl.l * .15, pl.p * .05, .32); v.canto = [x, z, .4]; const i = R.interage({ id: 'par', x, z, texto: `Falar com ${g.nome}`, acao: 'conversarVisita', alvo: id, raio: 1.7 }); i.se = () => { i.x = g.x; i.z = g.z; return !!g.P; };
  }
  async conversa(id) { const J = this.J, v = this.aqui; if (!v) return; await J.ui.fala(NPCS[id], [de(VISITA[id]).replaceAll('{dono}', v.nome)]); J.ui.fecharFala(); }

  /* ---------- os bichos e quem mora, no lugar em que o amigo os vê ---------- */
  _guia(m) {
    const J = this.J, v = this.aqui; this.visto = J.tempo; if (Array.isArray(m.b)) for (const q of m.b.slice(0, 9)) { if (!Array.isArray(q)) continue; const c = J.monta.casa.find((o) => o.p.id === q[0]); if (c) c.guia = { x: num(q[1], -30, 30), z: num(q[2], -30, 30), ry: num(q[3], -1e4, 1e4), deita: !!q[4], t: J.tempo }; }
    if (m.g && typeof m.g === 'object' && this.par && v.par) this.par.aviso({ ...m.g, l: m.l, s: m.s });
  }
  /** true: o bicho está sendo levado pelo que o amigo vê */
  leva(c, dt) { const g = c.guia; if (!g || this.J.tempo - g.t > 1.5 || c.seg > 0) return false; const x = c.x, z = c.z; if (dist(x, z, g.x, g.z) > 4) { c.x = g.x; c.z = g.z; } else { c.x = damp(c.x, g.x, 9, dt); c.z = damp(c.z, g.z, 9, dt); } c.ry = dampAng(c.ry, g.ry, 9, dt); c.trilha = c.busca = null; c.t = 1; c.nome = g.deita ? 'deita' : null; c.vDe = dt > 0 ? Math.min(4, dist(x, z, c.x, c.z) / dt) : 0; return true; }

  atualizar(dt) {
    const J = this.J, C = this.C, v = this.aqui; this._mostraConvite(dt); this._saiJunto(dt);
    if (v) { if (!J.trocando && !J.cinema) { if (!C.rede.ligada || !C._acha(v.id)) { if (!J.ui.falaEl) { J.ui.dica(`${v.nome} saiu. A casa fechou.`); this.sair(); } return; } if (this.depois) { const c = this.depois; this.depois = null; if (c.k === v.casa) this._mudou(c); } }
      if (this.par && v.canto) { if (!(J.tempo - this.visto < 1.5) && (this.tp = (this.tp || 0) - dt) < 0) { this.tp = .3; const [x, z, r] = v.canto; this.par.s = -1; this.par.aviso({ l: C.lugar(), x, y: J.reg.pisar(x, z), z, r, a: { n: 'bracos', t: J.tempo }, v: 1 }); } this.par.atualizar(dt, C.lugar()); } }
    else if (this.par) { this.par.some(); this.par = null; }
    if (!C.rede.ligada) { this.mostra.clear(); return; }
    if ((this.tc -= dt) < 0) { this.tc = 1; for (const [k, q] of this.mostra) { if (C.l.some((a) => a.l === `casa:${C.meuId}:${k}`)) q.v = 12; else { if (--q.v <= 0) this.mostra.delete(k); continue; } const c = this._conta(k); if (c && JSON.stringify(c) !== q.j) this._manda(k, -1); } }
    if (!v && J.reg.casaId && !J.trocando && (this.t -= dt) < 0) { this.t = 1 / 10; if (!C.junto) return; const g = J.S.conjuge && J.gente.l.find((q) => q.id === J.S.conjuge && !q.parceiro), r = g?.P.raiz; C.rede.manda({ t: 'q', l: C.lugar(), s: ++C.s, b: J.monta.casa.map((c) => [c.p.id, n2(c.x), n2(c.z), n2(c.ry), c.nome === 'deita' ? 1 : 0]), g: r ? { x: n2(r.position.x), y: n2(r.position.y), z: n2(r.position.z), r: n2(r.rotation.y), a: contaPose(g.P.ult || { nome: 'parado', t: 0 }), v: 1 } : null }); }
  }

  /* ---------- as escolhas ---------- */
  /** na porta de uma casa que também é de um amigo: de quem é a visita? Devolve true se já resolveu */
  async porta(k, minha) {
    const l = this.donos(k); if (!l.length) return false; const J = this.J, v = await this._escolhe(CASAS[k].nome, [...(minha ? [['eu', 'Entrar na minha casa']] : []), ...l.map((a) => [a, `Visitar ${a.nome}`]), ...(minha ? [] : [['compra', 'Ver a venda']])]);
    if (v === 'eu' || v === 'compra') return false; if (v && this.C.l.includes(v) && !J.trocando) await this.entrar(v, k, true); return true;
  }
  /** masmorra vencida: quando um sai, os outros que estão nela saem também */
  saindo() { const J = this.J; if (!this.sj && J.reg.chefe?.feito && this.C.l.length) this.C.rede.manda({ t: 'sm', l: J.exp.chave }, true); this.sj = null; }
  _saiJunto(dt) { const q = this.sj, J = this.J; if (!q) return; if (J.exp?.chave !== q.l) { this.sj = null; return; } if ((q.t -= dt) > 0 || J.trocando || J.cinema || J.jog.caido || J.jog.coleta) return; this._fecha(); J.sairExp(); }
  /** aviso de que um amigo entrou numa masmorra e chama. Não para o jogo: some sozinho */
  _convite(a) { this.cv?.el.remove(); this.cv = { a, t: 45 }; const el = this.cv.el = h('<button class="chamado" hidden></button>'); el.onclick = () => this.aceita(); this.J.ui.av.append(el); }
  _mostraConvite(dt) {
    const q = this.cv, J = this.J; if (!q) return; const m = this.C.masmorraDe(q.a); if (!q.el.hidden || !q.viu) q.t -= dt; if (m) q.viu = true; if (q.t < 0 || !this.C.l.includes(q.a) || (q.viu && !m) || J.exp) { q.el.remove(); this.cv = null; return; }
    q.el.hidden = !m || J.ui.pilha.length > 0 || !!J.ui.falaEl || J.cinema || J.trocando || J.luta.lutando; if (m && !q.pronto) { q.pronto = true; q.el.innerHTML = `<span><b>${esc(m.nome)}</b> chama você: ${esc(EXPED[m.tipo].nome)}, nível ${J.nivelExp(m.tipo, m.n)}</span><b class="sim">Entrar junto<kbd>N</kbd></b>`; J.som.toca('sino', .5); }
  }
  aceita() { const q = this.cv; if (!q || q.el.hidden) return false; this.naMasmorra(q.a); return true; }
  /** entra na masmorra em que o amigo está, de onde quer que se esteja. Na saída, volta para cá */
  async naMasmorra(a) { const J = this.J, m = this.C.masmorraDe(a), nao = this.preso(); if (nao || !m) { J.ui.dica(nao || `${a.nome} já saiu de lá`); return; } this.cv?.el.remove(); this.cv = null; this._fecha(); const volta = this._volta(); this.par?.some(); this.par = null; await J.entrarExp(m.tipo, { ...m, volta }); }
  _escolhe(titulo, ops) { const P = this.J.ui.painel(titulo, { tam: 'p' }), l = h('<div class="lista"></div>'); for (const [v, t, d] of ops) { const b = h(`<button class="linha pet"><div><b class="nome">${esc(t)}</b>${d ? `<p>${esc(d)}</p>` : ''}</div></button>`); b.onclick = () => P.fechar(v); l.append(b); } P.corpo.append(l); return P.fim; }
  /** pela janela dos amigos */
  async visitar(a) {
    const J = this.J, l = this.casasDe(a), nao = this.preso(); if (nao) { J.ui.dica(nao); return; } const la = /^casa:(\d+):(\w+)$/.exec(a.l || ''); let k = la && +la[1] === a.id && l.includes(la[2]) ? la[2] : l[0];
    if (l.length > 1) k = await this._escolhe(`Casas de ${a.nome}`, l.map((q) => [q, CASAS[q].nome, [J.nomeLugar(CASAS[q].lugar), la?.[2] === q && +la[1] === a.id && `${a.nome} está aqui`].filter(Boolean).join('. ')])); if (!k || !this.C.l.includes(a)) return; this._fecha(); await this.entrar(a, k);
  }
  _fecha() { for (const P of [...this.J.ui.pilha].reverse()) P.fechar(); }
  /** onde o amigo está, em palavras, e a cidade em que isso fica: { t, reg, casa, loja, exp } */
  onde(a) {
    const [t, x, y] = String(a.l || '').split(':'), reg = tem(CRIAR, a.o) ? a.o : null; if (t === 'casa' && ehCasa(y)) { const d = +x === this.C.meuId ? null : +x === a.id ? a : this.C._acha(+x); return { t: +x === this.C.meuId ? 'Na sua casa' : d === a ? 'Em casa' : d ? `Na casa de ${d.nome}` : 'Em uma casa', reg: CASAS[y].lugar, casa: y, dono: d }; }
    if (x === 'palacio_nuvem') return { t: PREDIOS[x].nome, reg: null }; if (t === 'loja' && tem(PREDIOS, x)) return { t: PREDIOS[x].nome, reg: PREDIOS[x].reg, loja: x }; if (t === 'exp' && tem(EXPED, x)) return { t: `Dentro de ${EXPED[x].nome}`, reg, exp: x }; return { t: reg ? this.J.nomeLugar(reg) : 'Chegando', reg };
  }
  /** vai até perto do amigo. Só para onde a pessoa já esteve, para ninguém pular a própria viagem */
  async ate(a) {
    const J = this.J, S = J.S, nao = this.preso(), o = this.onde(a); if (nao) { J.ui.dica(nao); return; } if (!o.reg || !tem(CRIAR, o.reg) || !Number.isFinite(a.X)) { J.ui.dica('Espere um instante e tente de novo'); return; } if (o.exp) { await this.naMasmorra(a); return; } if (o.dono && o.dono.casas?.includes(o.casa)) { this._fecha(); await this.entrar(o.dono, o.casa); return; }
    if (!S.visitou[o.reg] && o.reg !== 'barrovelho') { J.ui.dica(`Você ainda não conhece ${J.nomeLugar(o.reg)}. Vá até lá uma vez, ou visite a casa.`); J.som.toca('nao', .5); return; } this._fecha(); J.trocando = true; J.ent.soltar(); J.ui.veu(J.nomeLugar(o.reg), `Até ${a.nome}`); await espera(.35); this.par?.some(); this.par = null;
    const X = a.X, Z = a.Z, aberto = !o.casa && !o.loja; try { await J._regiao(o.reg, (r) => { const q = o.casa ? r.pontos[portaDaCasa(o.casa)] : o.loja ? r.portas?.find((p) => p.id === o.loja) : null; if (q) { const [x, z] = r.livre(q.x, q.z, .4); return { x, z, ry: q.ry ?? 0 }; } if (!aberto) return r.pontos.renasce; const t = r.terra && !r.terra.sub ? r.terra : { x: 0, z: 0 }, x = X - t.x, z = Z - t.z; if (r.terra && !r.terra.sub && (Math.abs(x) > t.l / 2 || Math.abs(z) > t.p / 2)) return r.pontos.renasce; const [u, w] = r.livre(x + 1.3, z + .6, .4); return { x: u, z: w, ry: Math.atan2(x - u, z - w) }; }); } finally { J.trocando = false; J.ui.semVeu(); }
    J._portao(); J._anuncia(); J.grava(); if (o.loja && a.l === 'loja:' + o.loja) await J.entrarLoja(o.loja); else if (o.casa) J.ui.dica(`${a.nome} está lá dentro`);
  }
}
