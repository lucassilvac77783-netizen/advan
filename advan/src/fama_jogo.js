// A fama dentro do jogo: avisa quando o nome cresce, traz as cartas, mostra a aba e faz a homenagem na praça.
import * as T from 'three';
import { R } from './util.js';
import { h, esc } from './ui.js';
import { ic } from './icones.js';
import { Montador, cil, cxb } from './geo.js';
import { matCena } from './toon.js';
import { criarPessoa, criarArma } from './pessoa.js';
import { posar } from './anim.js';
import { empunhar } from './porte.js';
import { NPCS } from './gente_dados.js';
import { ITENS } from './dados.js';
import * as F from './fama.js';

const $ = (s, p) => p.querySelector(s), espera = (s) => new Promise((r) => setTimeout(r, s * 1000)), moeda = (v) => `<span class="preco">${ic('ouro', 18)}${v}</span>`;
export const LUGAR_ESTATUA = [12.6, 12.6, -Math.PI * .75];

export class Fama {
  constructor(J) { this.J = J; this.t = 3; this.fila = []; }
  get S() { return this.J.S; }
  atualizar(dt) {
    const J = this.J; this.t -= dt; if (this.t > 0) return; this.t = 1.5; if (!J.jogando || J.noTitulo || J.trocando || J.cinema || J.parado || J.exp || J.luta.lutando) return; if (J.reg.id === 'valdoria') this.estatua(J.reg);
    this.fila.push(...F.confere(this.S)); const q = this.fila.shift(); if (!q) return; const [k, g] = q, C = F.CAMINHOS[k]; if (F.degrau(this.S, k) !== g) return; this.t = 6; J.som.toca('vitoria', .8); J.ui.titulao(C.titulos[g], g === 3 ? 'Valdória quer homenagear você. Veja em Fama' : `${F.DEGRAUS[g]}. ${C.sobe[g]}`); J.mudou(); J.grava();
  }
  dia() { const c = F.correio(this.S); if (!c) return; this.J.depois(3, () => { this.J.som.toca('papel', .8); this.J.ui.dica(`Chegou uma carta: ${c.de}. Leia em Fama`); }); }
  matou(alvo) { const c = F.andouCarta(this.S, alvo); if (c) { this.J.som.toca('passoMissao'); this.J.ui.dica(`Pedido resolvido: ${c.de}. Responda em Fama`); } }

  /* ---------- aba do menu ---------- */
  aba(c, P) {
    const S = this.S, J = this.J, d = h('<div class="duas"><div></div><div></div></div>'), [a, b] = d.children, t3 = (t) => h(`<h3 style="font-size:20px;margin-bottom:7px">${t}</h3>`), muda = () => { J.mudou(); P.titulo.textContent = F.nomeInteiro(S); P.redesenha(); }; F.confere(S); c.append(d);
    const l = h('<div class="lista"></div>'); for (const [k, C] of Object.entries(F.CAMINHOS)) { const g = F.degrau(S, k), p = F.pontos(S, k), de = g ? F.META[g - 1] : 0, ate = F.META[g], r = h(`<div class="linha" ${S.titulo === k ? 'style="border-left:7px solid var(--latao)"' : ''}>${ic(C.ic, 36)}<div><b class="nome">${C.nome}: ${g ? C.titulos[g] : 'ninguém sabe ainda'}</b><p>${F.DEGRAUS[g]}. ${g < 3 ? C.como : C.sobe[3]}</p>${ate ? `<div class="barra" style="height:9px;margin-top:4px;border-width:2px"><i style="background:var(--latao);transform:scaleX(${Math.max(0, Math.min(1, (p - de) / (ate - de)))})"></i></div>` : ''}</div></div>`);
      if (g === 3 && !S.finais[k]) { const q = h('<button class="vai">Ir à homenagem</button>'); q.onclick = () => this.homenagem(k, P); r.append(q); } else if (g && S.titulo !== k) { const q = h('<button>Usar título</button>'); q.onclick = () => { S.titulo = k; J.som.toca('clique', .5); muda(); }; r.append(q); } l.append(r); }
    a.append(t3('Seu nome por aí'), l);
    const nc = S.cartas.length; b.append(t3('Cartas')); const lc = h('<div class="lista" style="margin-bottom:16px"></div>'); if (!nc) lc.append(h(`<p class="fraco">Nenhuma carta hoje. ${S.oficio || Object.values(S.fama).some(Boolean) ? 'O correio passa de manhã.' : 'Elas começam a chegar quando o seu nome correr, ou quando você escolher um ofício.'}</p>`));
    for (const q of S.cartas) { const ok = F.podeAtender(S, q), r = h(`<div class="linha" style="align-items:flex-start">${ic('carta', 34)}<div><b class="nome">${esc(q.de)}</b><p>"${esc(q.txt)}"</p><p class="fraco">${q.fa ? 'Veio com um presente' : `${F.andamento(S, q)}. Até o dia ${q.ate}`}</p></div><div style="display:grid;gap:6px;justify-items:end">${q.fa ? ic(q.da, 28) : moeda(q.ouro)}<button class="${ok ? 'vai' : ''}" ${ok ? '' : 'disabled'}>${q.fa ? 'Guardar' : q.quer.mata ? 'Responder' : 'Enviar'}</button></div></div>`); $('button', r).onclick = () => { const x = F.atender(S, q); if (!x) return; J.som.toca(x.ouro ? 'moeda' : 'presente', .8); J.ui.dica(x.ouro ? `${q.de} mandou ${x.ouro} moedas. Seu nome cresceu` : `Você ganhou ${ITENS[x.item].nome.toLowerCase()}`); J.missoes.conferir(); muda(); }; if (!q.fa && !ok) $('button', r).before(J.telas.seguir(`c:${q.id}`, P)); lc.append(r); } b.append(lc);
    b.append(t3('Ofício principal'), h('<p class="fraco" style="margin-bottom:8px">O mundo passa a tratar você por ele: mais cartas desse tipo, e cada uma vale metade a mais de nome. Dá para mudar quando quiser. A fama antiga fica.</p>')); const lo = h('<div class="chips"></div>'); for (const k of F.OFICIOS) { const q = h(`<button class="chip ${S.oficio === k ? 'on' : ''}">${ic(F.CAMINHOS[k].ic, 20)} ${F.CAMINHOS[k].oficio}</button>`); q.onclick = () => { S.oficio = S.oficio === k ? null : k; J.som.toca('passoMissao', .7); J.missoes.checar(); muda(); }; lo.append(q); } b.append(lo); { const x = h('<div style="margin-top:18px"></div>'); J.telas._feitos(x); b.append(x); }
  }

  /* ---------- homenagem na praça ---------- */
  /** a estátua do jogador, feita com a própria aparência */
  estatua(reg) {
    const S = this.S; if (!S.estatua || reg.estatua === S.estatua) return; reg.grupoEstatua?.removeFromParent(); reg.estatua = S.estatua; const G = reg.grupoEstatua = new T.Group(), [x, z, ry] = LUGAR_ESTATUA, m = new Montador(), y = reg.pisar(x, z); for (const [l, a, c, b] of [[2.5, .28, '#b9ae9c', 0], [1.9, 1.05, '#cfc5b2', .28], [2.15, .16, '#b9ae9c', 1.33]]) m.add(cxb(), c, { y: b, sx: l, sz: l, sy: a }); m.add(cxb(), '#c9973a', { y: .62, z: .96, sx: 1.2, sz: .04, sy: .42 }); G.add(m.malha(matCena));
    const P = criarPessoa(structuredClone(S.estatuaAp || S.ap), { detalhe: 128 }); P.rosto.material.color.set('#a5793a');
    const bronze = (g) => { const c = g?.attributes.color; if (!c) return; for (let i = 0; i < c.count; i++) { const v = .42 + .58 * Math.sqrt(c.getX(i) * .3 + c.getY(i) * .55 + c.getZ(i) * .15); c.setXYZ(i, .46 * v, .33 * v, .16 * v); } c.needsUpdate = true; }; bronze(P.malha.geometry); const k = S.estatua, arma = { ferreiro: 'martelo', aventureiro: 'espada', lenda: 'espada' }[k]; if (arma) { const q = criarArma(arma, 3); q.traverse((o) => bronze(o.geometry)); empunhar(P, arma, q); } for (let i = 0; i < 40; i++) posar(P, { nome: arma ? 'parado' : k === 'mercador' ? 'bracos' : 'acenar', t: .6 }, .05, 0, .6); P.raiz.position.y = 1.49; P.raiz.scale.multiplyScalar(1.25); G.add(P.raiz); G.position.set(x, y, z); G.rotation.y = ry; G.traverse((o) => { if (o.isMesh) o.castShadow = true; }); reg.grupo.add(G); if (!reg.solEstatua) reg.solEstatua = reg.caixa(x, z, 2.5, 2.5, ry, 4) || true;
  }
  async homenagem(k, P) {
    const J = this.J, S = this.S, X = F.FINAL[k], C = F.CAMINHOS[k]; if (J.exp || J.luta.lutando || J.monta.voando) { J.ui.dica('Agora não dá. Vá para um lugar calmo e com os pés no chão.'); return; } if (S.finais[k]) return; P?.fechar(); if (J.monta.em) J.monta.descer(true); S.finais[k] = S.dia; S.estatua = k; S.estatuaAp = structuredClone(S.ap); J.trocando = true; J.ui.veu(X.veu, 'Valdória parou para ver.'); J.som.toca('sino'); J.som.musica('festa'); J.musCena = true; await espera(1.6);
    if (J.reg.id !== 'valdoria') await J._regiao('valdoria', null); if (S.hora > 15.5) J.passarHoras(24 - S.hora + 15); else if (S.hora < 15) J.passarHoras(15 - S.hora); this.estatua(J.reg);
    const reg = J.reg, j = J.jog, [ex, ez] = LUGAR_ESTATUA, u = Math.SQRT1_2, L = { x: ex - u * 3.1, z: ez - u * 3.1 }, ry = Math.PI * 1.25, dir = [Math.sin(ry), Math.cos(ry)], lado = [dir[1], -dir[0]]; j.por(L.x, L.z, ry); j.pose = 'parado'; for (const a of j.armas || []) a.visible = false;
    const quem = ['zulmira', 'anselmo', 'nicia', 'baltazar', 'helena', 'sskar', 'thrain', 'bia', 'cosma', 'lirien', 'dorin', 'cosme', 'zarra', 'odete'].filter((q) => q !== X.quem && q !== S.conjuge && NPCS[q]).slice(0, 12); if (S.conjuge) quem.unshift(S.conjuge); const l = [], poe = (id, a, b) => { const x = L.x + dir[0] * a + lado[0] * b, z = L.z + dir[1] * a + lado[1] * b, Q = criarPessoa(NPCS[id].ap, { detalhe: 128 }); Q.raiz.position.set(x, reg.pisar(x, z), z); Q.raiz.rotation.y = Math.atan2(L.x - x, L.z - z); J.cena.add(Q.raiz); l.push(Q); return Q; };
    const orador = poe(X.quem, .5, 1.5); quem.forEach((id, i) => { const f = Math.floor(i / 7), n = i % 7, a = (n - 3) * .27; poe(id, Math.cos(a) * (4.3 + f), Math.sin(a) * (4.3 + f) + (f ? .3 : 0)); }); for (const g of J.gente.l) if (Math.hypot(g.x - L.x, g.z - L.z) < 9) { g.P.raiz.visible = false; g.cenaFora = true; }
    let t = 0; J.cenaPasso = (dt) => { t += dt; l.forEach((Q, i) => posar(Q, { nome: Q === orador ? 'falar' : i % 3 === 1 ? 'acenar' : 'festa', t: t + i * .7 }, dt, 0, t)); for (const g of J.gente.l) if (g.cenaFora) g.P.raiz.visible = false; if (R() < dt * 26) J.fx.solta(L.x + R.entre(-4, 4), j.y + R.entre(3, 5), L.z + R.entre(-4, 4), [R.de(['#ffd24a', '#fff6e8', '#c8452f', '#3f8f8a'])], 1, { forma: 3, vel: .5, sobe: 0, grav: .8, atrito: .5, vida: 3, tam: .16 }); };
    const plano = (x) => { J.cam.foco = { x: L.x, y: j.y + 1.7, z: L.z, d: 6, yaw: 0, arf: .1, ...x }; }; plano({ x: L.x + dir[0] * 1.2, z: L.z + dir[1] * 1.2, yaw: ry - .85, d: 5.8, arf: .2 }); J.cam.yf = J.cam.foco.yaw; J.cam.af = .1; J.cinema = true; J.trocando = false; J.ui.semVeu(); await espera(2); orador.expressao('feliz'); await J.ui.fala(NPCS[X.quem], X.linhas.slice(0, 2)); /* a última frase é com você e a estátua no quadro */ plano({ x: L.x + u * 1.3, z: L.z + u * 1.3, y: j.y + 2.1, yaw: ry + Math.PI - .5, d: 4.4, arf: -.06 }); await J.ui.fala(NPCS[X.quem], X.linhas.slice(2).map((q) => q.replace('{nome}', S.nome))); J.ui.fecharFala(); j.pose = 'acenar'; j.P.expressao('feliz'); J.som.toca('vitoria'); J.fx.solta(L.x, j.y + 2.4, L.z, ['#ffd24a', '#fff6e8', '#c8452f'], 60, { forma: 3, vel: 3.4, sobe: 4, grav: 3, vida: 2.6, tam: .2 }); J.ui.titulao(C.titulos[3], 'A história continua. Amanhã tem carta para responder.'); await espera(4.4);
    J.trocando = true; J.ui.veu('Valdória', ''); await espera(.8); J.cenaPasso = null; for (const Q of l) Q.soltar(); for (const g of J.gente.l) if (g.cenaFora) { g.cenaFora = false; g.P.raiz.visible = true; } for (const a of j.armas || []) a.visible = true; j.pose = null; j.P.expressao('normal'); J.cinema = false; J.musCena = false; J.cam.foco = null; J.cam.por(); J.baloes.rep('valdoria', 10); J.trocando = false; J.ui.semVeu(); J.mudou(); J.grava();
  }
}
