// Aliança entre amigos: o contrato da Guilda que um pega vale para os dois, e o que qualquer um faz conta para ambos, perto ou longe.
import { deFora, texto } from './guilda.js';
import { h, esc } from './ui.js';

const ESPERA = 30, sorteia = () => Math.random().toString(36).slice(2, 10), MAX_DELES = 9;

export class Alianca {
  constructor(J, C) { this.J = J; this.C = C; this.ped = null; this.vou = null; this.contou = new Set(); }
  get aliados() { return this.C.rede.ligada ? this.C.l.filter((a) => a.aliado) : []; }
  _diz(p, k, x = {}) { this.C.rede.manda({ t: 'al', p, k, ...x }, true); }
  _todos(k, x) { for (const a of this.aliados) this._diz(a.id, k, x); }

  /* ---------- pedir, aceitar e desfazer ---------- */
  pede(a) { this.vou = { a, t: ESPERA }; this._diz(a.id, 'pede'); this.J.ui.dica(`Pedido de aliança enviado para ${a.nome}`); }
  aceita() { const q = this.ped; if (!q || q.el.hidden) return false; q.el.remove(); this.ped = null; this._diz(q.a.id, 'aceita'); this._une(q.a); return true; }
  desfaz(a) { a.aliado = false; a.el.classList.remove('aliado'); this._diz(a.id, 'sai'); this.J.ui.dica(`Você e ${a.nome} não são mais aliados. Os contratos que já pegaram continuam.`); this.C._muda(); }
  _une(a) { if (!a.aliado) { a.aliado = true; a.el.classList.add('aliado'); this.J.som.toca('vitoria', .6); this.J.ui.titulao(`Aliança com ${a.nome}`, 'Contratos da Guilda valem para os dois'); this.C._muda(); } for (const c of this.J.S.contratos.ativos) this._conta(a, c); }
  /** o meu contrato vai inteiro; o que veio de alguém só acerta a conta */
  _conta(a, c) { if (c.de) { this._diz(a.id, 'f', { c: c.al, f: c.feito }); return; } c.al ||= sorteia(); this._diz(a.id, 'c', { c: { al: c.al, t: c.t, alvo: c.alvo, n: c.n, feito: c.feito, ouro: c.ouro, xp: c.xp } }); }
  atualizar(dt) {
    const J = this.J, C = this.C, q = this.ped, tem = (a) => C.rede.ligada && C.l.includes(a); if (q) { q.t -= dt; if (q.t < 0 || !tem(q.a)) { q.el.remove(); this.ped = null; if (tem(q.a)) this._diz(q.a.id, 'nao'); } else q.el.hidden = J.ui.pilha.length > 0 || !!J.ui.falaEl || J.cinema || J.trocando || !!C.visitas.cv || !!C.trocas.ped; }
    if (this.vou && ((this.vou.t -= dt) < 0 || !tem(this.vou.a))) { if (tem(this.vou.a)) J.ui.dica(`${this.vou.a.nome} não respondeu`); this.vou = null; }
  }

  /* ---------- contratos ---------- */
  /** acabei de aceitar no quadro: os aliados recebem também */
  nova(c) { for (const a of this.aliados) this._conta(a, c); }
  /** um feito daqui: vale uma vez só, mesmo que o aliado tenha visto o mesmo inimigo cair */
  fez(c, uid) { const u = String(uid || sorteia()).slice(0, 40); if (!this._novo(c.al, u)) return false; this._todos('fez', { c: c.al, u }); return true; }
  _novo(al, u) { const k = `${al}:${u}`; if (this.contou.has(k)) return false; if (this.contou.size > 3000) this.contou.clear(); this.contou.add(k); return true; }
  entregou(c) { if (c.al) this._todos('entregou', { c: c.al }); }
  _andou(c, feito, a) { const J = this.J, antes = c.feito; c.feito = Math.min(c.n, Math.max(antes, feito)); if (c.feito === antes) return; if (c.feito >= c.n) { J.som.toca('passoMissao'); J.ui.dica(`${a.nome} ajudou e o contrato está pronto. Receba num quadro da Guilda.`); } J.mudou(); }
  chegou(id, m) {
    const a = this.C._acha(id), J = this.J, l = J.S?.contratos; if (!a || !l || m.p !== this.C.meuId) return;
    if (m.k === 'pede') {
      if (a.aliado || this.vou?.a === a) { this.vou = null; this._diz(id, 'aceita'); this._une(a); return; } if (this.ped) { if (this.ped.a !== a) this._diz(id, 'nao'); return; }
      const el = h(`<button class="chamado" hidden><span><b>${esc(a.nome)}</b> quer se aliar a você. Os contratos da Guilda passam a valer para os dois.</span><b class="sim">Aceitar<kbd>N</kbd></b></button>`); el.onclick = () => this.aceita(); J.ui.av.append(el); this.ped = { a, t: ESPERA - 2, el }; J.som.toca('sino', .5); return;
    }
    if (m.k === 'aceita') { if (this.vou?.a === a) { this.vou = null; this._une(a); } else if (!a.aliado) this._diz(id, 'sai'); return; }
    if (m.k === 'nao') { if (this.vou?.a === a) { this.vou = null; J.ui.dica(`${a.nome} não aceitou agora`); } return; }
    if (!a.aliado) return;
    if (m.k === 'sai') { a.aliado = false; a.el.classList.remove('aliado'); J.ui.dica(`${a.nome} desfez a aliança`); this.C._muda(); return; }
    if (m.k === 'c') { const c = deFora(m.c); if (!c || l.vistos?.includes(c.al)) return; const meu = l.ativos.find((q) => q.al === c.al); if (meu) { this._andou(meu, c.feito, a); return; } if (l.ativos.filter((q) => q.de).length >= MAX_DELES) return; l.ativos.push({ ...c, id: 'x' + c.al, de: a.nome }); J.som.toca('papel', .7); J.ui.dica(`Contrato de ${a.nome}: ${texto(c)}`); J.mudou(); return; }
    const c = l.ativos.find((q) => q.al && q.al === m.c); if (!c) return;
    if (m.k === 'f') this._andou(c, Number.isFinite(m.f) ? Math.floor(m.f) : 0, a);
    else if (m.k === 'fez' && typeof m.u === 'string' && c.t !== 'entregar' && this._novo(c.al, m.u.slice(0, 40))) this._andou(c, c.feito + 1, a);
    else if (m.k === 'entregou' && c.t === 'entregar') this._andou(c, c.n, a);
  }
}
