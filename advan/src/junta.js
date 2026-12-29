// A briga dividida entre amigos. Cada inimigo tem um só aparelho que pensa por ele (quem o encontrou primeiro); nos outros ele é um boneco que segue os avisos.
// Quem bate manda o dano para o dono do inimigo. Quem apanha decide no próprio aparelho, para a esquiva valer pelo que se vê na tela.
import { INIMIGOS } from './dados.js';
import { clamp, dist, angDif } from './util.js';

const PERTO = 85, PREMIO = 70, ATRASO = .16, SUMIU = 3; const n2 = (v) => Math.round(v * 100) / 100, num = (v, a, b, p = 0) => (Number.isFinite(v) ? clamp(v, a, b) : p), agora = () => performance.now() / 1000;
const ESTADOS = ['parado', 'volta', 'persegue', 'prepara', 'golpe', 'recupera', 'monte', 'rendido'], ANIMAS = ['parado', 'anda', 'corre', 'prepara', 'golpe', 'dano', 'rola', 'monte'], VISUAIS = ['flecha', 'magia', 'terra', 'lamina', 'agua', 'onda', 'sol', 'magma', 'fogo', 'vento'], DESENHOS = ['marca', 'corte', 'anel', 'feixe', 'zona'];
const COR = /^#[0-9a-f]{6}$/i, raso = (v) => { if (typeof v === 'number') return n2(v); if (v && typeof v === 'object') { const o = {}; for (const k in v) if (['number', 'boolean'].includes(typeof v[k])) o[k] = raso(v[k]); return o; } return v; };
/** desenho que veio de fora: só número, cor e sim ou não */
const seguro = (v) => { if (typeof v === 'number') return num(v, -40, 40); if (typeof v === 'boolean') return v; if (typeof v === 'string') return COR.test(v) ? v : '#ffffff'; if (v && typeof v === 'object' && !Array.isArray(v)) { const o = {}; for (const k of ['raio', 'ang', 'comp', 'larg', 'ry', 'dur', 'amigo', 'incl', 'vira']) if (k in v && typeof v[k] !== 'object') o[k] = k === 'dur' ? num(v[k], .05, 12, .5) : k === 'ry' ? num(v[k], -1e4, 1e4) : seguro(v[k]); return o; } return undefined; };

export class Junta {
  constructor(J, C) {
    this.J = J; this.C = C; this.ev = []; this.n = 0; this.nm = 0; this.mortos = new Map(); this.marcas = new Map(); this.calado = 0; this.t = 0; const fx = J.fx;
    // o que se desenha na briga daqui também aparece para os amigos
    for (const k of DESENHOS) { const f = fx[k].bind(fx); fx[k] = (x, y, z, ...a) => { const r = f(x, y, z, ...a); if (this.fala) { const [ox, oz] = C.origem(), q = [k, n2(x + ox), n2(y), n2(z + oz), ...a.map(raso)]; if (k === 'marca' && r) { r.junta = ++this.nm; q.push(this.nm); } this._ev(q); } return r; }; }
    const acaba = fx.acaba.bind(fx); fx.acaba = (v) => { if (v?.junta && this.ativa) this._ev(['x', v.junta]); acaba(v); };
  }
  get ativa() { return this.C.rede.ligada; }
  get eu() { return this.C.meuId; }
  get L() { return this.J.luta; }
  /** amigos que estão neste lugar agora */
  get aqui() { return this.ativa ? this.C.l.filter((a) => a.junto) : []; }
  get fala() { return !this.calado && this.ativa && this.C.l.some((a) => a.junto); }
  _ev(q, sempre) { if (sempre || this.ev.length < 60) this.ev.push(q); }
  quieto(f) { this.calado++; try { return f(); } finally { this.calado--; } }
  /** mais gente, mais vida: 60% por amigo que está perto */
  fator(x, z) { return 1 + .6 * this.aqui.filter((a) => dist(a.x, a.z, x, z) < 130).length; }

  /* ---------- quem pensa pelo inimigo ---------- */
  nasceu(e) { const r = this.J.reg, i = e.grupo ? [r, ...(r.vizs || []).map((v) => v.reg)].map((q) => [q.id, q.grupos?.indexOf(e.grupo) ?? -1]).find((q) => q[1] >= 0) : null; e.gk = i ? i.join(':') : e.d.chefe && r.chefe?.tipo === e.tipo ? r.id + ':c' : ''; if (!e.uid) e.uid = `${this.eu}.${(this.C.selo ||= Math.random().toString(36).slice(2, 7))}.${++this.n}`; }
  /** em quem ele mira: o mais perto, sem ficar trocando toda hora */
  alvo(e) { const j = this.J.jog, l = this.aqui; if (!l.length) return j; let b = null, m = 1e9; for (const a of [j, ...l]) { if (a.caido || (a.amigo ? a.voa : this.J.monta.voando || this.J.carona.voa)) continue; const d = dist(a.x, a.z, e.x, e.z) - (a === e.mira ? 3 : 0); if (d < m) { m = d; b = a; } } return (e.mira = b || j); }
  _grupo(gk) { const [id, i] = gk.split(':'), r = this.J.reg, q = [r, ...(r.vizs || []).map((v) => v.reg)].find((v) => v.id === id); return i === 'c' ? null : q?.grupos?.[+i] || null; }
  /** saiu daqui sem morrer: passa para o amigo mais perto dele, em vez de sumir na frente de quem ainda luta */
  soltou(e) { if (!this.ativa || e.fora != null || e.vida <= 0 || !e.uid) return; const l = this.aqui.filter((a) => dist(a.x, a.z, e.x, e.z) < PREMIO).sort((a, b) => dist(a.x, a.z, e.x, e.z) - dist(b.x, b.z, e.x, e.z)); if (l.length) this._ev(['toma', l[0].id, e.uid, e.vida]); }
  entrega() { for (const e of this.L.ini) this.soltou(e); if (this.ev.length && this.onde) this._despacha(this.onde); }
  _despacha(lugar) { const l = this.ev; this.ev = []; for (let i = 0; i < l.length; i += 25) this.C.rede.manda({ t: 'e', l: lugar, f: l.slice(i, i + 25) }, true); }
  _adota(e) { e.fora = null; e.fila = null; e.kx = e.kz = 0; e.marca = null; e.mira = null; if (!['monte', 'caido'].includes(e.estado)) e.estado = 'persegue'; e.t = 0; e.cd = 1; e.casa = { x: e.x, z: e.z }; }
  _cede(e, id) { this.quieto(() => this.L.fim(e)); e.fora = id; e.fila = []; e.visto = agora(); }
  saiu(id) { for (const e of this.L.ini) if (e.fora === id) { const d = dist(e.x, e.z, this.J.jog.x, this.J.jog.z); if (!this.aqui.some((a) => a.id !== id && dist(a.x, a.z, e.x, e.z) < d)) this._adota(e); } }
  /** a ligação acabou: os inimigos em volta voltam a ser daqui */
  sozinho() { for (const e of this.L.ini) if (e.fora != null) this._adota(e); this.ev = []; this.mortos.clear(); this.marcas.clear(); }

  /* ---------- machucar ---------- */
  /** o golpe daqui num inimigo de outro: a conta (crítico, runa, passiva) é a mesma, só que o resultado viaja */
  fere(e, dano, o) {
    const era = { queima: e.queima, queimaD: e.queimaD, lento: e.lento, atordoa: e.atordoa }, est = e.estado, v = e.vida; e.queima = e.queimaD = e.lento = e.kx = e.kz = 0; e.atordoa = era.atordoa > 0 ? 1e-6 : 0; e.vida = 1e9; this.L._fere(e, dano, o); const q = 1e9 - e.vida; e.vida = Math.max(1, v - q); e.estado = est;
    this._ev(['f', e.uid, q, n2(e.kx), n2(e.kz), n2(e.queima), n2(e.queimaD), n2(e.lento), n2(e.atordoa), o.tick ? 1 : 0]); for (const k in era) e[k] = Math.max(e[k], era[k]); e.kx = e.kz = 0; e.meu = true;
  }
  _levou(e, [, , q, kx, kz, queima, queimaD, lento, atordoa, tick], de) {
    const L = this.L; if (e.vida <= 0 || e.rendido) return; q = Math.round(num(q, 0, 1e6)); e.vida -= q; L.alertar(e, true); if (!tick) { e.flash = .07; if (e.d.vel) e.mira = this.C._acha(de) || e.mira; } this.quieto(() => this.J.fx.numero(e.x, e.y + e.alto + e.M.altura * .95, e.z, q, 'tick'));
    e.kx += num(kx, -30, 30); e.kz += num(kz, -30, 30); e.queima = Math.max(e.queima, num(queima, 0, 12)); e.queimaD = Math.max(e.queimaD, num(queimaD, 0, 1e5)); e.lento = Math.max(e.lento, num(lento, 0, 12)); const a = num(atordoa, 0, 8); if (a > .1) { e.atordoa = Math.max(e.atordoa, a); if (!e.d.chefe) L.interrompe(e); } if (e.vida <= 0 && !L._desmonta(e)) L.morrer(e, { matou: de });
  }
  morreu(e, quem) { if (!this.ativa || !e.uid) return; this.mortos.set(e.uid, agora()); const [ox, oz] = this.C.origem(); this._ev(['m', e.uid, quem, e.tipo, e.nivel, n2(e.x + ox), n2(e.z + oz)], true); }
  /** masmorra: o que um ganha fora da luta (sala limpa, coleta) os outros ganham igual */
  dividiu(n, i = -1) { if (this.ativa && this.J.exp) this._ev(['xp', Math.round(n), i], true); }
  /** caiu longe demais para estar na tela: na masmorra a experiência vem do mesmo jeito */
  _xpLonge(q, ox, oz) { const J = this.J, d = Object.hasOwn(INIMIGOS, q[3]) ? INIMIGOS[q[3]] : null; if (J.exp && d) this.L.pagaXp(d, num(q[4], 1, 200, 1), num(q[5], -5e3, 5e3) - ox, J.jog.y + 2, num(q[6], -5e3, 5e3) - oz); }
  /** golpe de inimigo numa área: vale aqui e em cada amigo, cada um no seu aparelho */
  area(f, D, o) { if (!this.fala) return; const [ox, oz] = this.C.origem(); this._ev(['g', n2(f.x + ox), n2(f.z + oz), n2(f.r), f.ang ? n2(f.ry) : 0, f.ang ? n2(f.ang) : 0, n2(D), o.empurra || 0, o.lento || 0, o.quem?.uid || '']); }
  toca(a, D, o) { const [ox, oz] = this.C.origem(); this._ev(['d', a.id, n2(D), n2((o.de?.x ?? a.x) + ox), n2((o.de?.z ?? a.z) + oz), o.empurra || 0, o.lento || 0, o.quem?.uid || '']); }
  atirou(p) { if (!this.fala || p.dono === 'eco') return; const [ox, oz] = this.C.origem(); this._ev(['a', p.dono === 'ini' ? 1 : 0, n2(p.x + ox), n2(p.y), n2(p.z + oz), n2(p.ry || 0), p.vel || 0, p.dono === 'ini' ? n2(p.dano) : 0, n2(p.tam), p.visual, p.C[0], p.C[1], n2(p.alcance), p.persegue || 0, p.prende || 0, n2(p.explode || 0), p.cai ? [n2(p.cai[0] + ox), n2(p.cai[1]), n2(p.cai[2] + oz)] : 0, p.dur || 0, p.alvo ? (p.alvo.amigo ? p.alvo.id : this.eu) : -1]); }

  /* ---------- mecanismos da masmorra: quem mexe, mexe para todos ---------- */
  /** conta quantas vezes cada um foi usado; quem está atrás repete até empatar */
  mecanismos(R) { this.mecs = [...R.inter.filter((i) => i.acao === 'mecanismo'), ...(R.selos || [])].map((it, i) => { const faz = it.faz.bind(it), m = { n: 0, faz }; it.faz = (J) => { m.n++; faz(J); if (this.ativa && this.C.l.some((a) => a.junto)) this._ev(['u', i, m.n], true); /* mastro e selo disparam sozinhos, dentro do quieto(): o aviso sai assim mesmo */ }; return m; }); }
  _usou(i, n) { const m = this.mecs?.[i]; n = num(n, 0, 200) | 0; if (!m || !this.J.exp) return; while (m.n < n) { m.n++; m.faz(this.J); } }

  /* ---------- avisos ---------- */
  manda(real, lugar) {
    this.t -= real; if (lugar !== this.onde) { this.onde = lugar; this.ev = []; } if (this.ev.length) this._despacha(lugar); this._placar(lugar); if (this.t > 0) return; this.t = .1; const L = this.L, l = this.aqui; if (!l.length) return; const [ox, oz] = this.C.origem();
    const E = L.ini.filter((e) => e.fora == null && e.uid && e.estado !== 'caido' && l.some((a) => dist(a.x, a.z, e.x, e.z) < PERTO)).slice(0, 60).map((e) => [e.uid, e.tipo, e.nivel, e.gk, n2(e.x + ox), n2(e.y), n2(e.z + oz), n2(e.ry), Math.round(e.vida), e.vidaMax, ANIMAS.indexOf(e.an), n2(e.at || 0), ESTADOS.indexOf(e.estado), n2(e.vel || 0), n2(e.M.raiz.position.y - e.y), (e.flash > 0 ? 1 : 0) | (e.rendido ? 2 : 0) | (e.atordoa > 0 ? 4 : 0) | (e.fase > 1 ? 8 : 0) | (e.fase > 2 ? 16 : 0) | (e.casca ? 32 : 0)]);
    for (let i = 0; i < E.length; i += 30) this.C.rede.manda({ t: 'i', l: lugar, e: E.slice(i, i + 30) }); const T = agora(); for (const [k, t] of this.mortos) if (T - t > 30) this.mortos.delete(k);
  }
  /** masmorra: quem chega depois precisa saber o que já caiu */
  conta(lugar, venceu = false) { const r = this.J.reg; if (!lugar.startsWith('exp:')) return; this.C.rede.manda({ t: 'l', l: lugar, g: r.grupos.map((g, i) => (g.volta > 1e8 ? i : -1)).filter((i) => i >= 0), c: !!r.chefe?.feito, v: venceu ? 1 : 0, u: (this.mecs || []).map((q) => q.n) }, true); }
  /** o chefe caiu pela mão dos amigos, longe daqui: vale para todos os que estavam na masmorra */
  _venceram() { const c = this.J.reg.chefe; if (!c) return; c.feito = true; this.J.concluiExp(`${INIMIGOS[c.tipo].nome} caiu`); }
  /** sempre que um bando ou o chefe cai, conta aos outros, estejam perto ou não. Sem isso, o que caiu longe de alguém nasceria de novo para essa pessoa */
  _placar(lugar) { const J = this.J, r = J.reg; if (!J.exp || J.trocando || !this.C.l.some((a) => a.l === lugar)) return; const c = !!r.chefe?.feito, q = `${lugar}|${r.grupos.filter((g) => g.volta > 1e8).length}|${c}`; if (q === this.placar) return; this.placar = q; this.conta(lugar, c && !!J.exp.chefe); }
  limpos(m) { const J = this.J, r = J.reg; if (!J.exp || m.l !== this.C.lugar() || !Array.isArray(m.g)) return; J.exp.espera = 0; if (Array.isArray(m.u)) this.quieto(() => m.u.slice(0, 40).forEach((n, i) => this._usou(i, n))); for (const i of m.g.slice(0, 80)) { const g = r.grupos[i]; if (g && !g.vivos?.some((o) => o.vida > 0) && !(g.volta > 1e8)) { g.vivos = []; g.volta = 1e9; } } if (m.c && r.chefe && !(r.chefe.vivo?.vida > 0)) { r.chefe.feito = true; if (m.v) this._venceram(); } }

  eventos(de, m) { if (m.l !== this.C.lugar() || !Array.isArray(m.f) || !this.J.jogando || this.J.trocando) return; for (const q of m.f.slice(0, 30)) if (Array.isArray(q)) try { this.quieto(() => this._um(de, q)); } catch { /* aviso torto: ignora */ } }
  _um(de, q) {
    const J = this.J, L = this.L, j = J.jog, [ox, oz] = this.C.origem(), k = q[0], acha = (u) => L.ini.find((e) => e.uid === u), bate = (D, x, z, emp, lento, u) => L.acertaJog(num(D, 0, 1e5), { de: { x, z }, empurra: num(emp, 0, 12), lento: num(lento, 0, 5), quem: acha(u) });
    if (DESENHOS.includes(k)) { const x = num(q[1], -5e3, 5e3) - ox, z = num(q[3], -5e3, 5e3) - oz; if (dist(x, z, j.x, j.z) > PERTO) return; const a = q.slice(4, 11); const id = k === 'marca' ? a.pop() : 0, r = J.fx[k](x, num(q[2], -500, 500), z, ...(k === 'corte' ? [num(a.shift(), -1e4, 1e4)] : []), ...a.map(seguro)); if (k === 'marca') { this.marcas.set(de + ':' + id, r); if (this.marcas.size > 80) this.marcas.delete(this.marcas.keys().next().value); } return; }
    if (k === 'x') { const c = de + ':' + q[1]; J.fx.acaba(this.marcas.get(c)); this.marcas.delete(c); return; }
    if (k === 'u') { this._usou(q[1], q[2]); return; }
    if (k === 'f') { const e = acha(q[1]); if (e && e.fora == null) this.calado--, this._solto(() => this._levou(e, q, de)); return; }
    if (k === 'xp') { const g = J.exp && J.reg.grupos[q[2]]; if (!J.exp || g?.pago) return; if (g) g.pago = true; L.xp.solta(num(q[1], 0, 1e5), j.x + Math.sin(j.ry) * 5, j.y + 2, j.z + Math.cos(j.ry) * 5, { d: 1 }); return; }
    if (k === 'm') { if (this.mortos.has(q[1])) return; this.mortos.set(q[1], agora()); const e = acha(q[1]); if (!e) { this._xpLonge(q, ox, oz); return; } if (e.fora == null || e.estado === 'caido') return; e.vida = 0; if (dist(e.x, e.z, j.x, j.z) < PREMIO || e.meu) L.morrer(e, { matou: q[2] | 0 }); else { const g = e.grupo, r = J.reg; this._xpLonge(['m', '', 0, e.tipo, e.nivel, e.x + ox, e.z + oz], ox, oz); L.tirar(e, true); if (J.exp && g?.vivos && g.vivos.every((o) => o.vida <= 0)) g.volta = 1e9; if (J.exp && e.d.chefe && r.chefe?.tipo === e.tipo) this._venceram(); } return; }
    if (k === 'toma') { const e = acha(q[2]); if (e?.fora === de && q[1] === this.eu) { this._adota(e); e.vida = num(q[3], 1, e.vidaMax, e.vida); } return; }
    if (k === 'g') { const x = num(q[1], -5e3, 5e3) - ox, z = num(q[2], -5e3, 5e3) - oz, r = num(q[3], 0, 20); if (dist(x, z, j.x, j.z) < r + .3 && (!q[5] || Math.abs(angDif(q[4], Math.atan2(j.x - x, j.z - z))) < num(q[5], 0, 4) + .15)) bate(q[6], x, z, q[7], q[8], q[9]); return; }
    if (k === 'd') { if (q[1] === this.eu) bate(q[2], num(q[3], -5e3, 5e3) - ox, num(q[4], -5e3, 5e3) - oz, q[5], q[6], q[7]); return; }
    if (k === 'a') { if (!VISUAIS.includes(q[9]) || L.proj.length > 90) return; const c = Array.isArray(q[16]) ? q[16] : null; L.atira({ dono: q[1] ? 'ini' : 'eco', x: num(q[2], -5e3, 5e3) - ox, y: num(q[3], -500, 500), z: num(q[4], -5e3, 5e3) - oz, ry: num(q[5], -1e4, 1e4), vel: num(q[6], 0, 40), dano: num(q[7], 0, 1e5), tam: num(q[8], .05, 4, .3), visual: q[9], cores: [seguro(String(q[10])), seguro(String(q[11]))], alcance: num(q[12], 0, 40), persegue: num(q[13], 0, 9), prende: num(q[14], 0, 5), explode: num(q[15], 0, 12), cai: c ? [num(c[0], -5e3, 5e3) - ox, num(c[1], -500, 500), num(c[2], -5e3, 5e3) - oz] : undefined, dur: num(q[17], 0, 5, .5), alvo: q[18] === this.eu ? j : this.C._acha(q[18]) || null }); }
  }
  /** o que nasce do golpe recebido (a queda, o estouro) precisa voltar a ser contado aos outros */
  _solto(f) { try { f(); } finally { this.calado++; } }

  bichos(de, m) {
    const J = this.J, L = this.L, j = J.jog; if (m.l !== this.C.lugar() || !Array.isArray(m.e) || !J.jogando || J.trocando) return; const [ox, oz] = this.C.origem(), T = agora();
    for (const q of m.e.slice(0, 30)) {
      if (!Array.isArray(q) || typeof q[0] !== 'string' || q[0].length > 30 || !Object.hasOwn(INIMIGOS, q[1]) || this.mortos.has(q[0])) continue; const X = num(q[4], -5e3, 5e3), Z = num(q[6], -5e3, 5e3), x = X - ox, z = Z - oz, D = dist(x, z, j.x, j.z); let e = L.ini.find((o) => o.uid === q[0]); if (e?.estado === 'caido') continue;
      if (e && e.fora == null) { if (de >= this.eu) continue; this._cede(e, de); } if (!e) {
        if (D > PERTO || L.ini.length > 70) continue; const gk = String(q[3]).slice(0, 40), g = gk ? this._grupo(gk) : null, c = gk.endsWith(':c') && J.reg.chefe?.tipo === q[1] ? J.reg.chefe : null, meus = g?.vivos?.filter((o) => o.fora == null && o.vida > 0) || (c?.vivo && c.vivo.fora == null ? [c.vivo] : []); if (c?.feito) continue;
        if (meus.length) { if (de > this.eu) continue; for (const o of meus) L.tirar(o, true); if (g) g.vivos = null; if (c) c.vivo = null; } // os dois acharam o mesmo bando na mesma hora: vale o de quem tem o número menor
        e = L.criar(q[1], x, z, { nivel: num(q[2], 1, 200, 1), grupo: g, uid: q[0] }); e.gk = gk; e.fila = []; if (g) (g.vivos ||= []).push(e); if (c) { c.vivo = e; if (D < 34) J.chegaChefe(e); }
      }
      e.fora = de; e.visto = T; e.vidaMax = num(q[9], 1, 1e8, 1); e.vida = num(q[8], 0, e.vidaMax); e.estado = ESTADOS[q[12]] || 'persegue'; e.rendido = !!(q[15] & 2); if (q[15] & 1) e.flash = Math.max(e.flash, .05); e.atordoa = q[15] & 4 ? .3 : 0; e.fase = q[15] & 16 ? 3 : q[15] & 8 ? 2 : 1; e.casca = !!(q[15] & 32);
      e.fila.push({ em: T, X, Z, y: num(q[5], -500, 500), ry: num(q[7], -1e4, 1e4), an: ANIMAS[q[10]] || 'parado', at: num(q[11], 0, 1e5), v: num(q[13], 0, 40), p: num(q[14], -3, 12) }); if (e.fila.length > 12) e.fila.shift();
    }
  }
  /** o inimigo que outro aparelho pensa: só segue os avisos */
  boneco(e, dt, branco) {
    const L = this.L, j = this.J.jog, F = e.fila, T = agora(), t = T - ATRASO; if (!F || T - e.visto > SUMIU || dist(e.x, e.z, j.x, j.z) > PERTO + 20) { const g = e.grupo; L.tirar(e, true); if (g?.vivos) { g.vivos = g.vivos.filter((o) => o !== e); if (!g.vivos.length) g.vivos = null; } const c = this.J.reg.chefe; if (c?.vivo === e) c.vivo = null; return; }
    while (F.length > 2 && F[1].em <= t) F.shift(); const a = F[0], b = F[1] || a; if (a) { const [ox, oz] = this.C.origem(), k = a === b ? 1 : clamp((t - a.em) / Math.max(.001, b.em - a.em), 0, 1), m = (p) => a[p] + (b[p] - a[p]) * k, x = e.x, z = e.z; e.x = m('X') - ox; e.z = m('Z') - oz; e.y = m('y'); e.ry = a.ry + Math.atan2(Math.sin(b.ry - a.ry), Math.cos(b.ry - a.ry)) * k; e.pp = m('p'); e.vel = m('v'); const u = k < .5 ? a : b; e.an = u.an; e.at = a.an === b.an && b.at >= a.at && b.at - a.at < 1 ? m('at') : u.at; if (dt > 0) { e.vx = (e.x - x) / dt; e.vz = (e.z - z) / dt; } }
    if (e.estado !== 'parado' && e.estado !== 'volta' && dist(e.x, e.z, j.x, j.z) < 16) L.calma = Math.min(L.calma, .5); const M = e.M, d = dist(e.x, e.z, j.x, j.z); M.raiz.position.set(e.x, e.y + (e.pp ?? e.alto), e.z); M.raiz.rotation.y = e.ry; if (e.flash > 0) { e.flash -= dt; M.malha.material = branco; } else if (M.malha.material === branco) M.malha.material = e.mat; else e.mat = M.malha.material; M.raiz.visible = d < 75; if (d < 46) M.animar({ nome: e.an, t: e.at, alerta: e.estado === 'persegue' || e.estado === 'recupera' }, dt, e.vel || 0);
  }
}
