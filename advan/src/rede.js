// Ligação direta entre os aparelhos dos amigos (WebRTC). Quem abre o mundo é o centro: recebe de cada um e repassa aos outros.
// O correio (servidor/sala.mjs) só serve para um achar o outro pelo código.
const CORREIO = () => window.ADVAN_SALA || 'https://advan-wiki.netlify.app/api/sala';
const GELO = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }];
export const VAGAS = 3, PROTOCOLO = 4; const MAX = 16e3;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
export const ERROS = { codigo: 'Esse código não existe ou já venceu. Peça outro.', cheio: 'Esse mundo está cheio agora.', sumiu: 'O código está certo, mas ninguém respondeu. Seu amigo precisa estar com o jogo aberto na tela, e com vaga no mundo.', internet: 'Sem resposta. Veja a sua internet e tente de novo.', ligar: 'As duas redes não se acharam. Tente outro Wi-Fi ou os dados do celular.', versao: 'As versões do jogo são diferentes. Atualizem os dois.' };
const falha = (k) => Object.assign(new Error(ERROS[k] || ERROS.internet), { k });

async function correio(corpo, fica = false) {
  let r; try { r = await fetch(CORREIO(), { method: 'POST', body: JSON.stringify(corpo), keepalive: fica, signal: AbortSignal.timeout(9000) }); } catch { throw falha('internet'); }
  const q = await r.json().catch(() => ({})); if (!r.ok) throw falha(q.erro); return q;
}
/** junta todos os caminhos possíveis até este aparelho numa mensagem só */
async function pronto(pc) { if (pc.iceGatheringState !== 'complete') await Promise.race([new Promise((ok) => { pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') ok(); }); }), espera(3000)]); return JSON.stringify(pc.localDescription); }

export class Rede {
  /** ouve: { chegou(de, msg), entrou(id), saiu(id), caiu(motivo) } */
  constructor(ouve) { this.ouve = ouve; this.pares = new Map(); this.papel = null; this.codigo = null; this.vez = 0; }
  get ligada() { return this.pares.size > 0; }

  /** um par: dois canais, um que garante a entrega e outro só para o que muda o tempo todo */
  _par(id) {
    const pc = new RTCPeerConnection({ iceServers: GELO }), p = { id, pc, certo: pc.createDataChannel('certo', { negotiated: true, id: 0 }), solto: pc.createDataChannel('solto', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 }), vivo: false };
    p.abriu = new Promise((ok, nao) => { const t = setTimeout(() => nao(falha('ligar')), 20000), v = () => { if (p.certo.readyState === 'open' && p.solto.readyState === 'open') { clearTimeout(t); p.vivo = true; ok(p); } }; p.certo.onopen = p.solto.onopen = v; p.desiste = () => { clearTimeout(t); nao(falha('ligar')); }; });
    p.abriu.catch(() => {}); for (const c of [p.certo, p.solto]) c.onmessage = (e) => this._recebe(p, e.data, c === p.certo); p.certo.onclose = () => this._perde(p); pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' || pc.connectionState === 'closed') this._perde(p); }; return p;
  }
  _perde(p) { if (p.fim) return; p.fim = true; p.desiste(); try { p.pc.close(); } catch { /* já fechou */ } if (this.pares.get(p.id) !== p) return; this.pares.delete(p.id); if (!p.vivo) return; if (this.papel === 'dono') { this.ouve.saiu(p.id); this._todos({ t: 'tchau', de: p.id }, true); } else { this.papel = this.codigo = null; this.ouve.caiu('fim'); } }
  _recebe(p, txt, certo) {
    if (typeof txt !== 'string' || txt.length > MAX) return; let m; try { m = JSON.parse(txt); } catch { return; } if (!m || typeof m !== 'object') return;
    if (this.papel === 'dono') { if (!p.vivo || m.t === 'tchau') return; m.de = p.id; this.ouve.chegou(p.id, m); this._todos(m, certo, p.id); } // quem manda é sempre a própria conexão, nunca o que a mensagem diz
    else if (m.t === 'tchau') this.ouve.saiu(m.de | 0); else this.ouve.chegou(m.de | 0, m);
  }
  _todos(m, certo, menos) { const t = JSON.stringify(m); for (const p of this.pares.values()) if (p.id !== menos) this._poe(p, t, certo); }
  _poe(p, t, certo) { const c = certo ? p.certo : p.solto; if (c.readyState !== 'open' || (!certo && c.bufferedAmount > 32e3)) return; try { c.send(t); } catch { /* caiu no meio: o aviso de saída cuida */ } }
  /** para todo mundo. certo: não pode se perder */
  manda(m, certo = false) { this._todos(this.papel === 'dono' ? { ...m, de: 0 } : m, certo); }
  /** só o dono do mundo fala com um só */
  mandaPara(id, m, de = 0) { const p = this.pares.get(id); if (p) this._poe(p, JSON.stringify({ ...m, de }), true); }

  /** abre o mundo e devolve o código */
  async abre() {
    if (this.papel === 'visita') this.sai(); const vez = ++this.vez, s = await correio({ a: 'abre' }); if (vez !== this.vez) throw falha('internet'); this.papel = 'dono'; this.codigo = s.codigo; this.chave = s.chave; this.ate = Date.now() + s.dura; this._recepcao(vez); return s.codigo;
  }
  /** enquanto o código vale, vê quem bateu na porta */
  async _recepcao(vez) {
    const vistos = new Set(); const t0 = Date.now(); while (vez === this.vez && Date.now() < this.ate - 8000) { try { const { pedidos } = await correio({ a: 'espera', codigo: this.codigo, chave: this.chave }); for (const q of pedidos) if (!vistos.has(q.visita)) { vistos.add(q.visita); this._atende(q, vez); } } catch (e) { if (e.k === 'codigo') break; } await espera(this.pares.size >= VAGAS ? 9000 : Date.now() - t0 < 180e3 ? 2500 : 4500); }
    if (vez === this.vez) { this._fechaSala(); this.codigo = null; this.ouve.venceu?.(); }
  }
  async _atende(q, vez) {
    let id = 1; while (this.pares.has(id)) id++; if (id > VAGAS) return; const p = this._par(id); this.pares.set(id, p);
    try { await p.pc.setRemoteDescription(JSON.parse(q.oferta)); await p.pc.setLocalDescription(await p.pc.createAnswer()); await correio({ a: 'responde', codigo: this.codigo, chave: this.chave, visita: q.visita, resposta: await pronto(p.pc) }); await p.abriu; if (vez === this.vez) this.ouve.entrou(id); } catch { p.vivo = false; this._perde(p); }
  }
  /** entra no mundo de um amigo */
  async entra(codigo) {
    this.sai(); const vez = this.vez, p = this._par(0); codigo = arrumaCodigo(codigo);
    try {
      await p.pc.setLocalDescription(await p.pc.createOffer()); const { visita } = await correio({ a: 'entra', codigo, oferta: await pronto(p.pc) }); let r = null;
      for (let i = 0; i < 28 && !r && vez === this.vez; i++) { await espera(i < 3 ? 1200 : 2000); r = (await correio({ a: 'resposta', codigo, visita })).resposta; } if (vez !== this.vez) throw falha('internet'); if (!r) throw falha('sumiu');
      this.papel = 'visita'; this.pares.set(0, p); await p.pc.setRemoteDescription(JSON.parse(r)); await p.abriu; this.codigo = codigo; this.ouve.entrou(0);
    } catch (e) { p.vivo = false; this._perde(p); if (vez === this.vez) this.papel = null; throw e.k ? e : falha('ligar'); }
  }
  _fechaSala() { if (this.papel === 'dono' && this.codigo) correio({ a: 'fecha', codigo: this.codigo, chave: this.chave }, true).catch(() => {}); }
  /** fecha tudo, dos dois lados */
  sai() { this.vez++; this._fechaSala(); const l = [...this.pares.values()]; this.pares.clear(); this.papel = this.codigo = null; for (const p of l) this._perde(p); }
}
/** o que a pessoa digitou, sem traço, espaço nem letra que o código não usa */
export const arrumaCodigo = (t) => String(t).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
