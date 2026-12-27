// Os pedidos absurdos: a coroa do gato, o ganso de armadura, o dragão do provador e a galinha de dois donos.
import { R, dist } from './util.js';
import { NPCS } from './gente_dados.js';
import { criarBicho } from './criaturas.js';
import { poeAdorno, modeloCoroa } from './adorno.js';
import { dar } from './estado.js';
import { honrar } from './fama.js';
import { fato } from './memoria.js';

const espera = (s) => new Promise((r) => setTimeout(r, s * 1000));

export class Encomendas {
  constructor(J) { this.J = J; this.l = []; this.reg = null; }
  limpa() { for (const b of this.l) b.M.soltar(); this.l = []; }
  _poe(id, tipo, x, [px, py, pz, ry], esc = 1) { const M = criarBicho(tipo, x, esc), y = this.J.reg.pisar(px, pz); M.raiz.position.set(px, y + py, pz); M.raiz.rotation.y = ry; this.J.cena.add(M.raiz); const b = { id, M, x: px, y: y + py, z: pz, ry, t: R() * 9 }; this.l.push(b); return b; }
  bicho(id) { return this.l.find((b) => b.id === id); }
  _barao() { const S = this.J.S, [x, z, h, ry] = this.J.reg.mimos.barao, b = this._poe('barao', 'gato', { cor: '#8a8794', cor2: '#5f5c6c', barriga: '#f3efe6', olho: '#ffc53a' }, [x, h, z, ry], 1.12); if (S.flags.coroa) poeAdorno(b.M, 'coroa', 'gato'); }
  _general() { const S = this.J.S, [x, z, h, ry] = this.J.reg.mimos.general; this._poe('general', 'ganso', { armadura: S.flags.ganso ? 1 : 0 }, [x, h, z, ry], 1.05); }
  /** os bichos aparecem e vão embora junto com os donos */
  atualizar(dt) {
    const J = this.J, reg = J.reg, S = J.S; if (this.reg !== reg) { this.limpa(); this.reg = reg; } if (!J.jogando && !J.noTitulo) return;
    if (reg.mimos) for (const [id, dono, f] of [['barao', 'peregrine', '_barao'], ['general', 'mortimer', '_general']]) { const g = J.gente.l.find((q) => q.id === dono), on = g && !g.ida, b = this.bicho(id); if (on && !b) this[f](); else if (!on && b && !this.cena) { b.M.soltar(); this.l.splice(this.l.indexOf(b), 1); } }
    if (reg.predio === 'maison') { const quer = J.missoes.ativas().includes('provador') && J.missoes.passo('provador')?.ev === 'lagartixa', b = this.bicho('fera'); if (quer && !b) this._fera(); else if (!quer && b && !this.cena) { b.M.soltar(); this.l.splice(this.l.indexOf(b), 1); } }
    for (const b of this.l) { const d = dist(b.x, b.z, J.jog.x, J.jog.z); b.M.raiz.visible = d < 60; if (d > 30) continue; b.t += dt; b.M.linha.visible = d < 24; b.passo?.(dt); b.M.animar({ nome: b.nome || 'parado', t: b.t, come: b.come || 0 }, dt, b.v || 0); }
  }

  /* ---------- a coroa ---------- */
  _foco(b, d, dy = .3, lado = .5) { const J = this.J; J.cam.foco = { x: b.x, y: b.y + dy, z: b.z, d, yaw: b.ry + Math.PI + lado, arf: .16 }; }
  async julgaCoroa() {
    const J = this.J, S = J.S, N = NPCS.peregrine, q = S.flags.coroaQ || 0, b = this.bicho('barao') || (this._barao(), this.bicho('barao')); this.cena = true; J.ui.fecharFala(); J.cinema = true; const c = modeloCoroa(.085), s = Math.sin(b.ry), k = Math.cos(b.ry), y0 = b.y - .0; c.position.set(b.x + s * .42, y0, b.z + k * .42); J.cena.add(c); this._foco(b, 2.1); J.som.toca('presente', .5); let t = 0, est = 'olha', vy = 1.1;
    b.passo = (dt) => { t += dt; const cb = b.M.ossos.cabeca; if (est === 'olha') cb.rotation.x += .35 + Math.sin(t * 2) * .1; if (est === 'derruba') { const p = b.M.ossos.a1 || b.M.ossos.p1; if (p && t < .5) p.rotation.x -= 1.2 * Math.sin(t / .5 * Math.PI); if (t > .2) { c.position.x += s * dt * .9; c.position.z += k * dt * .9; vy -= dt * 7; c.position.y = Math.max(J.reg.pisar(c.position.x, c.position.z), c.position.y + vy * dt); c.rotation.x += dt * 9; } } };
    try {
      await espera(2.4); if (q < 1) { est = 'derruba'; t = 0; J.som.toca('miado', .7); await espera(.75); J.som.toca('forja', .5); await espera(1.1); await J.ui.fala(N, ['...', 'Ele disse não.', 'Não leve para o lado pessoal. Ele já derrubou um vaso de trezentos anos, e gostava do vaso.', 'Leve a prata e o cristal de volta. Derreta e tente de novo, com mais capricho no martelo.']); dar(S, 'prata', 2); dar(S, 'gema', 1); S.missoes.coroa.p = 1; J.ui.dica('Acerte pelo menos duas batidas na faixa dourada'); return; }
      c.visible = false; S.flags.coroa = S.dia; poeAdorno(b.M, 'coroa', 'gato'); est = 'usa'; J.som.toca('miado', .8); J.som.toca('vitoria', .7); J.fx.solta(b.x, b.y + .7, b.z, ['#ffd24a', '#fff6e8', '#e8607a'], 30, { forma: 5, vel: 1.4, sobe: 2, grav: 1, tam: .16, vida: 1.6 }); await espera(1.6);
      await J.ui.fala(N, q >= 2 ? ['Ele piscou. ELE PISCOU!', 'Em onze anos ele nunca piscou para um ferreiro. Só para um queijo.', 'O senhor da corte vai se morder. Todo gato desta cidade vai querer uma. Anote o que eu digo.'] : ['Ele não derrubou. Ele... aceitou.', 'Para um gato, isso é aplauso de pé.', 'Até o fim da semana todo gato de Valdória vai querer uma. Anote o que eu digo.']); honrar(S, 'ferreiro', q >= 2 ? 9 : 6); fato(S, 'coroa', 'valdoria');
    } finally { b.passo = null; c.removeFromParent(); c.traverse((o) => o.geometry?.dispose()); this.cena = false; J.cinema = false; J.cam.foco = null; J.ui.fecharFala(); }
  }
  async vesteGanso() {
    const J = this.J, S = J.S, N = NPCS.mortimer; this.cena = true; S.flags.ganso = S.dia; const a = this.bicho('general'); if (a) { a.M.soltar(); this.l.splice(this.l.indexOf(a), 1); } this._general(); const b = this.bicho('general'); J.ui.fecharFala(); J.cinema = true; this._foco(b, 2.5, .5, -.5); J.som.toca('forja', .8); J.fx.solta(b.x, b.y + .6, b.z, ['#ffffff', '#c9d2d8', '#ffd24a'], 26, { forma: 1, vel: 1.6, sobe: 2, grav: 2, tam: .15, vida: 1.2 });
    b.passo = () => { b.M.ossos.a1.rotation.z += .5 + Math.sin(b.t * 9) * .4; b.M.ossos.a2.rotation.z -= .5 + Math.sin(b.t * 9) * .4; }; try { await espera(1.1); J.som.toca('galinha', .9); await espera(1.3); b.passo = null; await J.ui.fala(N, ['(O ganso olha para o gato, do outro lado da praça. O gato olha para o ganso.)', 'Isto não acabou. Mas hoje, hoje eu ganhei.', 'General! Sentido! ...Ele não sabe esse comando. Mas ficou lindo.']); honrar(S, 'ferreiro', 8); fato(S, 'ganso', 'valdoria'); } finally { b.passo = null; this.cena = false; J.cinema = false; J.cam.foco = null; J.ui.fecharFala(); }
  }

  /* ---------- o dragão do provador ---------- */
  _fera() { const reg = this.J.reg, [l, p] = [reg.tam[0] / 2 - 6, reg.tam[1] / 2 - 6]; let lugar = null; for (const [x, z] of [[-l + 1.2, p - 1.6], [l - 1.2, p - 1.6], [-1.8, p - 2.2], [1.8, p - 2.2], [0, 0]]) if (reg.enterrado(x, z, .45) <= 0 && !this.J.gente.l.some((g) => dist(g.x, g.z, x, z) < 1.2)) { lugar = [x, 0, z, Math.atan2(-x, -z)]; break; } const b = this._poe('fera', 'lagarto', {}, lugar || [0, 0, 0, 0], .42); if (!reg.inter.some((i) => i.id === 'fera')) { const i = reg.interage({ id: 'fera', x: b.x, z: b.z, texto: 'Enfrentar o dragão', acao: 'lagartixa', raio: 1.8 }); i.se = () => !!this.bicho('fera') && !this.cena; } }
  async lagartixa() {
    const J = this.J, S = J.S, b = this.bicho('fera'); if (!b || this.cena) return; this.cena = true; J.cinema = true; this._foco(b, 1.5, .12, .5); J.som.toca('chefe', .5); try {
      await espera(1.2); const e = await J.ui.fala({ nome: 'O dragão', papel: 'Doze centímetros' }, ['(Ele abre a boca. Lambe o próprio olho.)', '(Um dos chapéus da vitrine tem uma mordida. Pequena. Muito pequena.)'], [{ v: 'petisco', t: 'Oferecer um petisco' }, { v: 'voz', t: 'Falar grosso, voz de dragão' }, { v: 'teatro', t: 'Fingir uma luta terrível, para a plateia' }]);
      const T = { petisco: ['(Ele come, pensa, e sobe na sua mão. Está frio. Ele parece achar você quente e aceitável.)', '(Lá fora, no jardim, você solta. Ele escolhe um vaso, como quem escolhe um palácio.)'], voz: ['(Você ruge. O lagarto pisca um olho, depois o outro.)', '(Ele ruge de volta. Sai um "pip". Os dois decidem que foi empate.)'], teatro: ['(Você rola no tapete, derruba um cabideiro e grita "PARA TRÁS!" duas vezes.)', '(Lá fora alguém aplaude. O lagarto também parecia gostar.)'] }[e || 'petisco']; if (e === 'teatro') { J.fx.treme(.3); J.som.toca('madeira'); S.ouro += 40; } else J.som.toca(e === 'voz' ? 'rugido' : 'presente', .5); await J.ui.fala({ nome: 'O dragão', papel: 'Doze centímetros' }, T); if (e === 'teatro') J.ui.dica('A plateia jogou 40 moedas'); honrar(S, 'domador', 7); fato(S, 'provador', 'valdoria'); J.missoes.evento('lagartixa');
    } finally { this.cena = false; J.cinema = false; J.cam.foco = null; J.ui.fecharFala(); }
  }

  /* ---------- a galinha ---------- */
  async julgaGalinha() {
    const J = this.J, S = J.S, N = NPCS.otavio, e = await J.ui.fala(N, ['De quem é a galinha?'], [{ v: 'silas', t: 'É do Sr. Silas' }, { v: 'barnaby', t: 'É do Barnaby' }, { v: 'dois', t: 'É dos dois: ovos divididos' }, { v: 'ela', t: 'Perguntar para a galinha' }]); S.flags.galinha = e || 'dois';
    await J.ui.fala(N, { silas: ['HÁ! Eu sabia! Dona Cota, vamos para casa.', '(A galinha vai para o estábulo do Barnaby.)', '...Ela só foi se despedir.'], barnaby: ['O quê? Bom. Palavra é palavra.', '(A galinha entra no poleiro do Silas e dorme.)', 'Eu não falei nada. Você viu que eu não falei nada.'], dois: ['Metade dos ovos cada um. E nos meses ímpares?', 'Nos meses ímpares a gente joga dama. Está bem. É justo. Que coisa chata, ser justo.'], ela: ['(Todos olham para a galinha. Ela olha para um. Olha para o outro.)', '(Ela vai embora andando atrás do Oliver, que tem pão no bolso.)', 'Perdi para um menino de sete anos. De novo.'] }[S.flags.galinha]); honrar(S, 'lenda', 4); honrar(S, 'aventureiro', 3); fato(S, 'galinha', 'barrovelho');
  }
}
/** dias depois da coroa, a cidade inteira copia */
export const naModa = (S) => !!S.flags.coroa && S.dia - S.flags.coroa >= 3;
