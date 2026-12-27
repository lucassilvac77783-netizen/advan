// Troca de itens entre dois jogadores, com a mesa aberta nas duas telas.
// Quem tem o número menor decide a hora: o outro, depois de confirmar, só sai se ele soltar. Assim a troca acontece nos dois lados ou em nenhum.
import { ITENS, ARMADURAS, QUALI } from './dados.js';
import { lendaDe, nomeArma } from './estado.js';
import { vazia, limpaOferta, linhas, valor, falta, pendente, possui, posses, fecha, MAX_LINHAS, MAX_OURO } from './troca_regras.js';
import { h, esc } from './ui.js';
import { ic } from './icones.js';

const $ = (s, e) => e.querySelector(s), ESPERA = 30, chave = (a, b) => JSON.stringify(a) + '|' + JSON.stringify(b);

export class Trocas {
  constructor(J, C) { this.J = J; this.C = C; this.m = null; this.ped = null; this.vou = null; }
  preso() { const J = this.J; if (this.m) return 'Já há uma troca aberta'; if (J.luta.lutando) return 'Não dá para trocar no meio da briga'; if (J.jog.caido || J.trocando || J.cinema || J.provando) return 'Agora não dá'; return null; }
  _diz(p, k, x = {}) { this.C.rede.manda({ t: 'tr', p, k, ...x }, true); }

  /* ---------- pedir e aceitar ---------- */
  pede(a) { this.vou = { a, t: ESPERA }; this._diz(a.id, 'pede'); this.J.ui.dica(`Pedido de troca enviado para ${a.nome}`); }
  aceita() { const q = this.ped; if (!q || q.el.hidden) return false; const n = this.preso(); if (n) { this.J.ui.dica(n); return false; } q.el.remove(); this.ped = null; this._diz(q.a.id, 'aceita'); this._abre(q.a); return true; }
  atualizar(dt) {
    const J = this.J, q = this.ped, tem = (a) => this.C.rede.ligada && this.C.l.includes(a); if (q) { q.t -= dt; if (q.t < 0 || !tem(q.a) || this.m) { q.el.remove(); this.ped = null; if (tem(q.a)) this._diz(q.a.id, 'nao'); } else q.el.hidden = J.ui.pilha.length > 0 || !!J.ui.falaEl || J.cinema || J.trocando || J.luta.lutando || !!this.C.visitas.cv; }
    if (this.vou && ((this.vou.t -= dt) < 0 || !tem(this.vou.a))) { if (tem(this.vou.a)) J.ui.dica(`${this.vou.a.nome} não respondeu`); this.vou = null; }
    if (this.m && !tem(this.m.a)) this._fim(`${this.m.a.nome} saiu. A troca foi cancelada.`); else if (this.m && J.jog.caido && !this.m.preso) this.cancela();
  }
  chegou(id, m) {
    const a = this.C._acha(id), J = this.J, M = this.m; if (!a || m.p !== this.C.meuId) return;
    if (m.k === 'pede') { if (M || this.ped) { this._diz(id, 'nao'); return; } if (this.vou?.a === a) { this.vou = null; this._diz(id, 'aceita'); this._abre(a); return; } const el = h(`<button class="chamado" hidden><span><b>${esc(a.nome)}</b> quer trocar itens com você</span><b class="sim">Abrir troca<kbd>N</kbd></b></button>`); el.onclick = () => this.aceita(); J.ui.av.append(el); this.ped = { a, t: ESPERA - 2, el }; J.som.toca('sino', .5); return; }
    if (m.k === 'aceita') { if (this.vou?.a !== a) { if (M?.a !== a) this._diz(id, 'fecha'); return; } this.vou = null; if (this.preso()) { this._diz(id, 'fecha'); return; } this._abre(a); return; }
    if (m.k === 'nao') { if (this.vou?.a === a) { this.vou = null; J.ui.dica(`${a.nome} não pode trocar agora`); } return; }
    if (!M || M.a !== a) return;
    if (m.k === 'fecha') { this._fim(`${a.nome} cancelou a troca`); return; }
    if (m.k === 'of') { M.dele = limpaOferta(m.f); M.elOk = null; M.ok = M.preso = false; if (M.sair) { this._diz(id, 'fecha'); this._fim('Troca cancelada'); return; } if (M.nova) { const f = M.nova; M.nova = null; f(); } this._mostra(); return; }
    if (m.k === 'ok') { M.elOk = typeof m.c === 'string' ? m.c : null; this._tenta(); this._mostra(); return; }
    // só entre quem decide e quem espera
    if (m.k === 'solta' && this.decide) { M.elOk = null; this._diz(id, 'solto'); this._mostra(); return; }
    if (m.k === 'solto' && !this.decide && M.preso) { M.preso = M.ok = false; if (M.sair) { this._diz(id, 'fecha'); this._fim('Troca cancelada'); } else { if (M.nova) { const f = M.nova; M.nova = null; f(); } this._mostra(); } return; }
    if (m.k === 'feito' && !this.decide && M.preso && m.c === chave(M.dele, M.meu)) this._feito();
  }

  /* ---------- a mesa ---------- */
  get decide() { return this.C.meuId < this.m.a.id; }
  _abre(a) {
    const J = this.J; this.C.visitas._fecha(); const M = this.m = { a, meu: vazia(), dele: vazia(), ok: false, elOk: null, preso: false }; J.som.toca('clique');
    M.P = J.ui.painel(`Troca com ${a.nome}`, { tam: 'g', ao: () => { if (this.m === M && !M.fim) { if (M.preso) { M.sair = true; this._diz(a.id, 'solta'); } else { this._diz(a.id, 'fecha'); this.m = null; } } } }); this._mostra();
  }
  _fim(txt) { const M = this.m; if (!M) return; M.fim = true; this.m = null; if (M.P.corpo.isConnected) M.P.fechar(); if (txt) this.J.ui.dica(txt); }
  cancela() { if (this.m) { this._diz(this.m.a.id, 'fecha'); this._fim('Troca cancelada'); } }
  /** mudou a minha oferta: as duas confirmações caem */
  _muda(f) { const M = this.m; if (!M) return; if (M.preso) { M.nova = () => this._muda(f); this._diz(M.a.id, 'solta'); return; } f(M.meu); M.meu.n++; M.ok = false; M.elOk = null; this._diz(M.a.id, 'of', { f: M.meu }); this._mostra(); }
  confirma() {
    const M = this.m, S = this.J.S; if (!M || M.ok || pendente(M.meu, M.dele)) return; if (!possui(S, M.meu)) { this.J.ui.dica('Você não tem mais tudo que ofereceu'); this._muda((f) => { f.i = []; f.a = []; f.p = []; f.o = 0; }); return; }
    M.ok = true; if (!this.decide) M.preso = true; this._diz(M.a.id, 'ok', { c: chave(M.meu, M.dele) }); this._tenta(); this._mostra();
  }
  /** quem decide fecha quando os dois confirmaram a mesma coisa */
  _tenta() { const M = this.m; if (!M || !this.decide || !M.ok || M.elOk !== chave(M.dele, M.meu) || pendente(M.meu, M.dele)) return; if (!possui(this.J.S, M.meu)) { this.cancela(); return; } this._diz(M.a.id, 'feito', { c: chave(M.meu, M.dele) }); this._feito(); }
  _feito() { const M = this.m, J = this.J, veio = fecha(J.S, M.meu, M.dele); this._fim(null); J.som.toca('moeda'); J.jog.equipar(); J.jog.refaz(); J.missoes.conferir(); J.mudou(); J.grava(); J.ui.titulao('Troca feita', veio.length ? `Você recebeu: ${veio.join(', ')}` : ''); }

  _cel(tipo, v) {
    if (tipo === 'i') return h(`<button class="cel" aria-label="${ITENS[v[0]].nome}, ${v[1]}" title="${ITENS[v[0]].nome}">${ic(v[0], 38)}<i>${v[1]}</i></button>`);
    const [nome, q, desenho] = tipo === 'a' ? [nomeArma(v), v.q, lendaDe(v) ? v.lenda : v.tipo] : [ARMADURAS[v[0]].nome, v[1], v[0]]; return h(`<button class="cel q${q}" aria-label="${nome}, ${QUALI[q].nome}" title="${nome}, ${QUALI[q].nome}">${ic(desenho, 38)}</button>`);
  }
  _nome(tipo, v) { return tipo === 'i' ? `${v[1] > 1 ? v[1] + ' ' : ''}${ITENS[v[0]].nome}` : tipo === 'a' ? `${nomeArma(v)}, ${QUALI[v.q].nome}` : `${ARMADURAS[v[0]].nome}, ${QUALI[v[1]].nome}`; }
  _lado(titulo, f, meu) {
    const d = h(`<div class="mesa"><h3>${titulo}</h3><div class="lista"></div></div>`), l = d.lastChild; for (const t of ['a', 'p', 'i']) for (const v of f[t]) { const r = h(`<div class="linha">${ic(t === 'i' ? v[0] : t === 'a' ? (lendaDe(v) ? v.lenda : v.tipo) : v[0], 30)}<div><b class="nome">${esc(this._nome(t, v))}</b>${t === 'a' && lendaDe(v) ? `<p>${lendaDe(v).desc}</p>` : ''}</div>${meu ? '<button class="esc">Tirar</button>' : ''}</div>`); if (meu) $('button', r).onclick = () => this._muda((o) => { o[t] = o[t].filter((q) => q !== v); }); l.append(r); }
    if (!linhas(f)) l.append(h(`<p class="fraco">${meu ? 'Toque nas suas coisas, aqui embaixo, para pôr na mesa.' : 'Ainda não pôs nada.'}</p>`)); d.append(h(`<p class="soma">${ic('ouro', 20)} ${f.o} moedas<span class="fraco">Itens valem ${valor(f)}</span></p>`)); return d;
  }
  async _quanto(id, max) { const P = this.J.ui.painel(ITENS[id].nome, { tam: 'p' }), n = h(`<input type="number" inputmode="numeric" min="1" max="${max}" value="1" aria-label="Quantidade">`), p = h('<div class="pes"><button class="t">Tudo</button><button class="vai s">Pôr na mesa</button></div>'); P.corpo.append(h(`<p>Quantos? Você tem ${max}.</p>`), n, p); n.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') P.fechar(+n.value); }; $('.t', p).onclick = () => P.fechar(max); $('.s', p).onclick = () => P.fechar(+n.value); const v = await P.fim; return Number.isFinite(v) && v >= 1 ? Math.min(max, Math.floor(v)) : 0; }
  _mostra() {
    const M = this.m; if (!M || !M.P.corpo.isConnected) return; const c = M.P.corpo, S = this.J.S, em = document.activeElement?.className === 'moeda' ? document.activeElement.value : null, topo = c.scrollTop; c.innerHTML = '';
    const d = h('<div class="duas trocas"></div>'); d.append(this._lado('Você dá', M.meu, true), this._lado(`${esc(M.a.nome)} dá`, M.dele, false)); c.append(d);
    const fe = falta(M.meu, M.dele), fd = falta(M.dele, M.meu), pe = pendente(M.meu, M.dele), n = h(`<input class="moeda" type="number" inputmode="numeric" min="0" max="${S.ouro}" value="${em ?? M.meu.o}" aria-label="Moedas que você dá">`), poe = (v) => { v = Math.max(0, Math.min(S.ouro, MAX_OURO, Math.floor(+v || 0))); if (v !== M.meu.o) this._muda((f) => { f.o = v; }); }; n.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') n.blur(); }; n.onchange = () => poe(n.value);
    const li = h('<div class="pes moedas-troca"><label>Suas moedas na mesa</label></div>'); li.append(n); if (fe > M.meu.o) { const b = h(`<button class="vai" ${S.ouro < fe ? 'disabled' : ''}>Pôr ${fe} moedas</button>`); b.onclick = () => { n.blur(); poe(fe); }; li.append(b); } c.append(li);
    const aviso = pe === 'eu' ? S.ouro < fe ? `O lado de ${M.a.nome} vale muito mais. Faltam ${fe} moedas suas, e você tem ${S.ouro}.` : `O lado de ${M.a.nome} vale muito mais. Ponha pelo menos ${fe} moedas para fechar.` : pe === 'ele' ? `O seu lado vale muito mais. ${M.a.nome} precisa pôr pelo menos ${fd} moedas.` : pe ? '' : M.ok ? `Esperando ${M.a.nome} confirmar.` : M.elOk ? `${M.a.nome} já confirmou.` : 'Confiram os dois lados e confirmem.'; c.append(h(`<p class="aviso-troca" role="status">${esc(aviso)}</p>`));
    const p = h(`<div class="pes"><button class="esc n">Cancelar</button><button class="vai s" ${pe || M.ok ? 'disabled' : ''}>${M.ok ? 'Confirmado' : 'Confirmar troca'}</button></div>`); $('.n', p).onclick = () => M.P.fechar(); $('.s', p).onclick = () => this.confirma(); c.append(p);
    const T = posses(S), g = h('<div class="grade"></div>'), cheio = linhas(M.meu) >= MAX_LINHAS, bota = (el, f) => { el.onclick = () => { if (cheio) { this.J.ui.dica(`Cabem ${MAX_LINHAS} coisas por vez`); return; } f(); }; g.append(el); };
    for (const a of T.a) if (!M.meu.a.some((q) => q.id === a.id)) bota(this._cel('a', a), () => this._muda((f) => { f.a.push({ id: a.id, tipo: a.tipo, tier: a.tier, q: a.q, runa: a.runa || null, lenda: a.lenda || null }); }));
    for (const v of T.p) if (!M.meu.p.some((q) => q[0] === v[0])) bota(this._cel('p', v), () => this._muda((f) => { f.p.push([v[0], v[1]]); }));
    for (const v of T.i) { const ja = M.meu.i.find((q) => q[0] === v[0])?.[1] || 0, max = Math.min(999, v[1]) - ja; if (max > 0) bota(this._cel('i', [v[0], v[1] - ja]), async () => { const k = max > 1 ? await this._quanto(v[0], max) : 1; if (k && this.m === M) this._muda((f) => { const q = f.i.find((o) => o[0] === v[0]); if (q) q[1] = Math.min(q[1] + k, S.mochila[v[0]] || 0); else f.i.push([v[0], k]); }); }); }
    c.append(h('<h3 style="margin:14px 0 7px">Suas coisas</h3>')); c.append(g.children.length ? g : h('<p class="fraco">Nada livre para trocar. O que está em uso não aparece.</p>')); c.scrollTop = topo; if (em != null) n.focus();
  }
}
