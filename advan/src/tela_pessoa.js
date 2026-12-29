// A tela Personagem: itens à esquerda, o boneco com o que ele usa à direita e os números embaixo, tudo numa janela só.
import * as T from 'three';
import { h, esc } from './ui.js';
import { ic, icArma } from './icones.js';
import * as D from './dados.js';
import * as E from './estado.js';
import { criarPessoa, pessoaAosPoucos, criarArma, PADRAO } from './pessoa.js';
import { empunhar } from './porte.js';
import { posar } from './anim.js';
import { OVOS } from './pets.js';
import { quadroCorpo } from './treino.js';
const { ITENS, ARMAS, QUALI, RUNAS, ATRIB, ELEM, ESTILO } = D, $ = (s, p) => p.querySelector(s), num = (v) => Math.round(v).toLocaleString('pt-BR'), pc1 = (v) => `${String(Math.round(v * 1000) / 10).replace('.', ',')}%`, FUNDO = '#17403b';

const CANTO = '<svg class="canto" viewBox="0 0 60 60" aria-hidden="true"><path d="M3 57V12Q3 3 12 3H57L48 14H22Q14 14 14 22V48Z" fill="#a87d38" stroke="#1d1420" stroke-width="2.5" stroke-linejoin="round"/><path d="M8 47V15Q8 8 15 8H47" fill="none" stroke="#d9b56a" stroke-width="1.5" opacity=".55"/><circle cx="17" cy="17" r="5.5" fill="#2c6b60" stroke="#1d1420" stroke-width="2"/></svg>';
/** cantoneiras de metal da janela principal */
export const moldura = (P) => { const p = $('.placa', P.el); for (let i = 0; i < 4; i++) { const c = h(CANTO); c.classList.add('c' + i); p.append(c); } };

/** o próprio personagem, vivo, dentro da janela: desenhado pelo mesmo motor do jogo e copiado para o quadro */
export class Boneco {
  constructor(J) {
    this.J = J; this.tela = h('<canvas class="boneco" aria-label="Seu personagem. Arraste para girar"></canvas>'); this.g = this.tela.getContext('2d'); this.ry = .38; this.t = 0; this.V = new T.Vector2();
    const s = this.cena = new T.Scene(), sol = new T.DirectionalLight('#fff2dc', 1.9), chao = new T.Mesh(new T.CircleGeometry(.62, 40), new T.MeshBasicMaterial({ color: '#0d2a27' })); s.background = new T.Color(FUNDO); sol.position.set(-3, 5, 5); chao.rotation.x = -Math.PI / 2; this.chao = chao; s.add(sol, new T.HemisphereLight('#dfe6ff', '#8a7a88', 1.35), chao); this.cam = new T.PerspectiveCamera(20, 1, .1, 60);
    let x = null; this.tela.addEventListener('pointerdown', (e) => { x = e.clientX; this.tela.setPointerCapture?.(e.pointerId); }); this.tela.addEventListener('pointermove', (e) => { if (x == null) return; this.ry += (e.clientX - x) * .012; x = e.clientX; }); for (const k of ['pointerup', 'pointercancel']) this.tela.addEventListener(k, () => { x = null; });
  }
  /** refaz o corpo aos pedaços só quando muda o que se vê */
  veste() {
    const S = this.J.S, a = E.armaVista(S), ap = { ...S.ap, armadura: E.visArmadura(S) }, k = JSON.stringify([ap, a && [a.tipo, a.tier, a.runa, a.lenda], Math.floor(S.musc || 0)]); if (k === this.k) return; this.k = k; this.obra = pessoaAosPoucos(ap, { detalhe: 512 }); this.arma = a;
  }
  _pronto(P) {
    this._tira(); this.P = P; this.cena.add(P.raiz); P.raiz.visible = true; const a = this.arma; this.armas = []; if (!a) return; const cor = a.runa ? ELEM[a.runa].cor : null, mk = () => { const m = criarArma(a.tipo, a.tier, cor, a.lenda); this.armas.push(m); return m; };
    if (a.tipo === 'manopla') { P.maoD.add(mk()); P.maoE.add(mk()); } else empunhar(P, a.tipo, mk());
  }
  _tira() { for (const m of this.armas || []) { m.removeFromParent(); m.traverse((o) => o.geometry?.dispose()); } this.armas = []; this.P?.soltar(); this.P = null; }
  soltar() { this._tira(); this.obra = null; this.k = null; this.chao.geometry.dispose(); this.chao.material.dispose(); }
  desenha(dt) {
    if (!this.tela.isConnected) return; if (this.obra) { let P; try { const q = this.obra.next(); if (q.done) P = q.value; } catch { P = criarPessoa(PADRAO(), { detalhe: 256 }); } if (P) { this.obra = null; this._pronto(P); } } if (!this.P) return;
    const c = this.tela, w = c.clientWidth, a = c.clientHeight; if (!w || !a) return; const r = this.J.r, pr = r.getPixelRatio(), B = r.domElement, k = Math.min(Math.min(2, devicePixelRatio || 1), B.width / w, B.height / a), W = Math.floor(w * k), A = Math.floor(a * k); if (c.width !== W || c.height !== A) { c.width = W; c.height = A; }
    const P = this.P, alto = Math.max(1.25, P.altura * 1.32); this.t += dt; posar(P, { nome: 'parado', t: this.t }, dt, 0, this.t); P.raiz.rotation.y = this.ry; this.chao.scale.setScalar(P.altura / 1.76); { const d = alto * 1.18 / 2 / Math.tan(this.cam.fov * Math.PI / 360), cx = (w / a > 1.15 ? .045 : .1) * alto * w / a; this.cam.aspect = w / a; this.cam.position.set(cx, alto * .62, d); this.cam.lookAt(cx, alto * .43, 0); this.cam.updateProjectionMatrix(); }
    const sm = r.shadowMap, pede = sm.needsUpdate; sm.needsUpdate = false; r.setViewport(0, 0, W / pr, A / pr); r.setScissor(0, 0, W / pr, A / pr); r.setScissorTest(true); try { r.render(this.cena, this.cam); this.g.drawImage(B, 0, B.height - A, W, A, 0, 0, W, A); } finally { r.setScissorTest(false); r.getSize(this.V); r.setViewport(0, 0, this.V.x, this.V.y); sm.needsUpdate = pede; }
  }
}

const FILTROS = [['tudo', 'Tudo', () => true], ['uso', 'Usáveis', (t) => t === 'uso'], ['material', 'Materiais', (t) => t === 'material'], ['resto', 'Especiais', (t) => t !== 'uso' && t !== 'material']];
const OLHO = (v) => ic(v ? 'olho' : 'olho_fechado', 24);

/** desenha a tela inteira em c. L: as janelas do jogo (Telas) */
export function telaPessoa(L, c, P) {
  const J = L.J, S = J.S, ui = J.ui, pers = P.pers ||= { filtro: 'tudo', lugar: null }, d = h('<div class="pers"><section class="quadro itens"></section><section class="quadro corpo3d"></section><section class="quadro fichaP"></section></div>'), [esqE, corpoE, fichaE] = d.children; c.append(d); S.visual ||= {}; S.visualArma ||= {}; S.esconde ||= {};
  const LUG = D.LUGARES, todos = Object.keys(LUG), nomeLugar = (s) => (s === 'arma' ? 'Arma' : LUG[s]); let cartaoE = null;
  P.boneco ||= J.boneco = new Boneco(J);

  /* ---------- cartão de um item ---------- */
  const fechaCartao = () => { if (!cartaoE) return false; const eu = cartaoE.contains(document.activeElement), de = cartaoE.de; cartaoE.remove(); cartaoE = null; for (const b of d.querySelectorAll('.sel')) b.classList.remove('sel'); if (eu && de?.isConnected) de.focus({ focusVisible: true }); return true; };
  P.recua = fechaCartao;
  const cartao = (de, html, bots = [], teclado = false) => {
    fechaCartao(); const k = cartaoE = h(`<div class="cartao">${html}<div class="acoesC"></div></div>`); k.de = de; for (const [t, f, forte] of bots) { const b = h(`<button class="${forte ? 'vai' : 'esc'}">${t}</button>`); b.onclick = f; k.lastElementChild.append(b); } if (!bots.length) k.lastElementChild.remove(); d.append(k); de.classList.add('sel');
    const R = d.getBoundingClientRect(), r = de.getBoundingClientRect(), w = k.offsetWidth, a = k.offsetHeight, x0 = r.left - R.left, y0 = r.top - R.top, lim = (v, m) => Math.max(0, Math.min(v, m)); let x = lim(x0 + r.width / 2 - w * .35, R.width - w), y = y0 + r.height + 8; if (y + a > R.height) { if (y0 - a - 8 >= 0) y = y0 - a - 8; else { y = lim(y0 + r.height / 2 - a / 2, R.height - a); x = x0 + r.width + 8 + w <= R.width ? x0 + r.width + 8 : Math.max(0, x0 - w - 8); } } k.style.left = `${x}px`; k.style.top = `${y}px`; if (teclado) $('button', k)?.focus({ focusVisible: true });
  };
  d.addEventListener('pointerdown', (e) => { if (cartaoE && !e.target.closest('.cartao,.cel')) fechaCartao(); });

  /* ---------- o que muda no corpo ---------- */
  const refaz = () => { fechaCartao(); P.boneco.veste(); esq(); corpo(); ficha(); J.mudou(); };
  const visto = () => { J.vestir(S.ap); L.som('clique'); refaz(); }, vestiu = () => { J.vestir(S.ap); J.jog.refaz(); L.som('forja'); refaz(); };
  const vestir = (s, k) => { S.veste[s] = k; vestiu(); }, usarArma = (a) => { S.arma = a.id; J.jog.equipar(); J.jog.refaz(); L.som('forja'); refaz(); };
  const cjDe = (k) => (D.LENDAS.has(D.ARMADURAS[k].conj) ? 'lenda' : D.ARMADURAS[k].conj), meu = () => Object.keys(S.armaduras).filter((k) => D.ARMADURAS[k]);
  const temArmadura = () => todos.some((s) => S.veste[s] || E.visualDe(S, s));

  /* ---------- itens ---------- */
  const usa = (id) => { if (!J.jog.beber(id)) return; J.jog.cdP = 0; const f = document.activeElement?.closest?.('.cartao,.cel'); fechaCartao(); esq(); ficha(); if (f) $(`[data-id="${id}"]`, esqE)?.focus({ focusVisible: true }); };
  const verItem = (b, id, tec) => { const it = ITENS[id], bs = []; if (it.tipo === 'uso') bs.push(['Usar', () => usa(id), 1]); if (OVOS[id] || id === 'petisco') bs.push([OVOS[id] ? 'Chocar' : 'Dar ao companheiro', () => P.vai('pets'), 1]); cartao(b, `<h3>${it.nome}</h3><p>${esc(it.desc)}</p>${S.juntado[id] ? `<p class="peq">${S.juntado[id]} desta saída. Se você cair, parte se perde.</p>` : ''}`, bs, tec); };
  const compara = (v, u, un, sua) => { const q = v - u; return Math.abs(q) < (un === '%' ? .0005 : .5) ? `, igual ${sua}` : `, <b class="${q > 0 ? 'mais' : 'menos'}">${un === '%' ? pc1(Math.abs(q)) : num(Math.abs(q))} a ${q > 0 ? 'mais' : 'menos'}</b> que ${sua}`; };
  const doma = (f, n) => (f < 1 ? `<p class="peq">Você usa ${Math.round(f * 100)}% da força dela. Tudo, só no nível ${n}.</p>` : ''), defDe = (k) => { const A = D.ARMADURAS[k]; return A.def * D.Q_DEF[S.armaduras[k]] * D.dominaPeca(A.conj, S.nivel); };
  const verPeca = (b, s, k, tec) => {
    const A = D.ARMADURAS[k], q = S.armaduras[k], on = S.veste[s] === k, u = S.veste[s], vis = E.visualDe(S, s), bs = [], cj = cjDe(k), l = meu().filter((x) => cjDe(x) === cj), n = todos.filter((x) => S.veste[x] && cjDe(S.veste[x]) === cj).length; if (!A.so) bs.push([on ? 'Tirar' : 'Vestir', () => vestir(s, on ? null : k), !on]);
    if (on || vis === k) bs.push([S.esconde[s] ? 'Mostrar no corpo' : 'Deixar sem aparecer', () => { S.esconde[s] = !S.esconde[s]; visto(); }]); if (on && vis && vis !== k) bs.push(['Voltar a mostrar esta', () => { S.visual[s] = null; S.esconde[s] = false; visto(); }]); if (vis === k && !on) bs.push(['Tirar esta aparência', () => { S.visual[s] = null; visto(); }]); if (!on && vis !== k) bs.push(['Só a aparência', () => { S.visual[s] = k; S.esconde[s] = false; visto(); }]);
    if (l.length > 1 && !l.every((x) => { const z = D.ARMADURAS[x].lugar; return !S.esconde[z] && (E.visualDe(S, z) || S.veste[z]) === x; })) bs.push(['Aparência do conjunto todo', () => { for (const x of l) { const z = D.ARMADURAS[x].lugar; S.visual[z] = S.veste[z] === x ? null : x; S.esconde[z] = false; } visto(); }]); if (on && todos.some((z) => z !== s && E.visualDe(S, z))) bs.push(['Mostrar tudo o que uso', () => { for (const z of todos) { S.visual[z] = null; S.esconde[z] = false; } visto(); }]);
    cartao(b, `<h3>${A.nome}</h3><em class="r${q}">${QUALI[q].nome}</em>${A.so ? '<p>Só muda a aparência.</p>' : `<p>Tira ${pc1(defDe(k))} do dano${on ? '. Em uso' : u ? compara(defDe(k), defDe(u), '%', 'a peça em uso') : ''}.${A.f ? ` ${L._bonus(A.f)}.` : ''}</p>${D.CONJUNTOS[cj] ? `<p class="peq">Conjunto ${D.CONJUNTOS[cj].nome}, ${n} de 4 no corpo. Completo: ${D.CONJUNTOS[cj].desc}.</p>` : ''}${doma(D.dominaPeca(A.conj, S.nivel), D.nivelPeca(A.conj))}`}`, bs, tec);
  };
  const danoDe = (a) => ARMAS[a.tipo].dano * E.multUsada(S, a), verArma = (b, a, tec) => {
    const u = E.armaAtual(S), on = u?.id === a.id, lenda = E.lendaDe(a), bs = [], vis = u && S.visualArma[u.tipo]; if (!on) bs.push(['Usar', () => usarArma(a), 1]); if (on && vis && vis !== a.id && E.armaVista(S) !== a) bs.push(['Voltar a mostrar esta', () => { S.visualArma[u.tipo] = null; visto(); }]);
    if (u && !on && u.tipo === a.tipo) bs.push(vis === a.id ? ['Tirar esta aparência', () => { S.visualArma[u.tipo] = null; visto(); }] : ['Só a aparência', () => { S.visualArma[u.tipo] = a.id; visto(); }]); cartao(b, `<h3>${E.nomeArma(a)}</h3><em class="r${a.q}">${QUALI[a.q].nome}${a.runa ? `, ${RUNAS[a.runa].nome.toLowerCase()}` : ''}</em><p>Dano ${num(danoDe(a))}${on ? '. Em uso' : u ? compara(danoDe(a), danoDe(u), '', 'a sua arma') : ''}.${lenda ? ` ${esc(lenda.desc[0].toUpperCase() + lenda.desc.slice(1))}.` : ''}</p>${doma(D.dominaArma(a.tier, S.nivel), D.NIVEL_METAL[a.tier])}`, bs, tec);
  };
  const cel = (icone, rot, q, on, ver, dbl, id) => { const b = h(`<button class="cel r${q}" data-id="${id}" aria-label="${esc(rot)}${on ? ', em uso' : ''}">${ic(icone, 50)}${on ? '<span class="uso">Em uso</span>' : ''}</button>`); b.onclick = (e) => { L.som('clique'); ver(b, e.detail === 0); }; b.ondblclick = dbl; return b; };
  function esq() {
    const rola = $('.grade', esqE)?.scrollTop || 0, s = pers.lugar; esqE.innerHTML = ''; const topo = h('<div class="topoI"></div>'), g = h('<div class="grade"></div>'); let conta = '';
    if (s) {
      const v = h('<button class="esc volta">‹ Itens</button>'); v.onclick = () => abre(null); topo.append(v, h(`<h3>${nomeLugar(s)}</h3>`));
      if (s === 'arma') { const l = [...S.armas].sort((a, b) => (b.id === S.arma) - (a.id === S.arma) || danoDe(b) - danoDe(a)); for (const a of l) g.append(cel(icArma(a), E.nomeArma(a), a.q, a.id === S.arma, (b, t) => verArma(b, a, t), () => a.id !== S.arma && usarArma(a), a.id)); conta = `${l.length} ${l.length === 1 ? 'arma' : 'armas'}`; if (!l.length) g.append(h('<p class="vazio">Você ainda não tem arma. O Mestre Ambrose pode ajudar.</p>')); }
      else { const l = meu().filter((k) => D.ARMADURAS[k].lugar === s).sort((x, y) => (S.veste[s] === y) - (S.veste[s] === x) || defDe(y) - defDe(x)); for (const k of l) g.append(cel(k, D.ARMADURAS[k].nome, S.armaduras[k], S.veste[s] === k, (b, t) => verPeca(b, s, k, t), () => !D.ARMADURAS[k].so && S.veste[s] !== k && vestir(s, k), k)); conta = `${l.length} ${l.length === 1 ? 'peça' : 'peças'}`; if (!l.length) g.append(h('<p class="vazio">Nada para este lugar ainda. Dá para forjar, comprar nas forjas, achar em baús de masmorra ou tomar dos chefes.</p>')); }
    } else {
      const [, , passa] = FILTROS.find((f) => f[0] === pers.filtro), l = Object.entries(S.mochila).filter(([id]) => ITENS[id] && passa(ITENS[id].tipo)); for (const [id, n] of FILTROS) { const b = h(`<button class="filtro ${pers.filtro === id ? 'on' : ''}" aria-pressed="${pers.filtro === id}">${n}</button>`); b.onclick = () => { pers.filtro = id; L.som('clique'); fechaCartao(); esq(); [...$('.topoI', esqE).children].find((q) => q.classList.contains('on'))?.focus({ focusVisible: false }); }; topo.append(b); }
      for (const [id, n] of l) { const b = L.celula(id, n); b.dataset.id = id; if (n === 1) $('i', b).remove(); b.onclick = (e) => { L.som('clique'); verItem(b, id, e.detail === 0); }; if (ITENS[id].tipo === 'uso') b.ondblclick = () => usa(id); g.append(b); } conta = `${l.length} ${l.length === 1 ? 'tipo' : 'tipos'} de item`; if (!Object.keys(S.mochila).length) g.append(h('<p class="vazio">Mochila vazia. Colha ervas, quebre veios ou compre com o Percival.</p>'));
    }
    const n = g.querySelectorAll('.cel').length, min = $('.vazio', g) ? 0 : innerHeight < 480 ? 20 : 35; for (let i = n; i < Math.max(min, Math.ceil(n / 5) * 5); i++) g.append(h('<div class="cel oco"></div>')); esqE.append(topo, g, h(`<div class="peI"><span>${ic('ouro', 26)}${num(S.ouro)} de ouro</span><span>${conta}</span></div>`)); g.scrollTop = rola;
  }
  const abre = (s) => { pers.lugar = pers.lugar === s ? null : s; L.som('clique'); fechaCartao(); $('.grade', esqE).scrollTop = 0; esq(); corpo(); };

  /* ---------- o corpo e o que ele usa ---------- */
  function corpo() {
    const V = J.jog.N.ve, lug = h('<div class="vagas"></div>'), foco = document.activeElement?.dataset?.vaga; corpoE.innerHTML = ''; corpoE.append(P.boneco.tela);
    const bs = h('<div class="botoesE"></div>'), bt = (i, t, f) => { const b = h(`<button class="esc" aria-label="${t}" title="${t}">${i}<span>${t}</span></button>`); b.onclick = f; bs.append(b); };
    const nome = h(`<div class="quemE"><h3>${esc(S.nome)}</h3>${S.estilo ? `<p>${ESTILO[S.estilo].nome} de ${ELEM[S.elem].nome}</p>` : ''}</div>`); corpoE.append(nome);
    if (temArmadura()) { const f = V.conj ? D.dominaPeca(V.conj, S.nivel) : 1, b = h(`<button class="conjB">${V.conj ? `Conjunto ${D.CONJUNTOS[V.conj].nome} completo` : 'Bônus de conjunto'}</button>`), ver = (e) => cartao(e.currentTarget, V.conj ? `<h3>${D.CONJUNTOS[V.conj].nome}</h3><p>Conjunto completo: ${D.CONJUNTOS[V.conj].desc}${f < 1 ? `. No seu nível, só ${Math.round(f * 100)}% disso` : ''}.</p>` : '<h3>Conjuntos</h3><p>Quatro peças do mesmo conjunto dão um bônus a mais.</p>', [], e.detail === 0); b.onclick = ver; nome.append(b); bt(ic('escudo', 24), 'Conjunto', ver); bs.lastChild.classList.add('soCel'); }
    for (const s of [...todos, 'arma']) {
      const a = s === 'arma' ? E.armaAtual(S) : null, k = s === 'arma' ? null : S.veste[s], vis = s === 'arma' ? a && E.armaVista(S) !== a : E.visualDe(S, s) && E.visualDe(S, s) !== k, tem = a || k, q = a ? a.q : k ? S.armaduras[k] : 0, some = s !== 'arma' && S.esconde[s], v = h(`<div class="vaga ${some ? 'some' : ''}"><button class="cel ${tem ? 'r' + q : ''} ${pers.lugar === s ? 'on' : ''}" data-vaga="${s}" aria-label="${nomeLugar(s)}: ${esc(a ? E.nomeArma(a) : k ? D.ARMADURAS[k].nome : 'vazio')}">${tem ? ic(a ? icArma(a) : k, 50) : ''}${vis ? `<span class="outra" title="Com outra aparência">${ic('camisa', 18)}</span>` : ''}</button><span class="rot">${nomeLugar(s)}</span></div>`); v.firstChild.onclick = () => { abre(s); $(`[data-vaga="${s}"]`, corpoE)?.focus({ focusVisible: false }); };
      if (s !== 'arma' && (k || vis)) { const o = h(`<button class="olho" aria-pressed="${!!some}" aria-label="${some ? 'Mostrar' : 'Deixar sem aparecer'}: ${nomeLugar(s)}" title="${some ? 'Mostrar no corpo' : 'Deixar sem aparecer (a defesa continua)'}">${OLHO(!some)}</button>`); o.onclick = () => { S.esconde[s] = !some; visto(); $(`[data-vaga="${s}"]`, corpoE)?.parentElement.querySelector('.olho')?.focus({ focusVisible: false }); }; v.append(o); } lug.append(v);
    }
    corpoE.append(lug);     if (temArmadura()) { const nada = todos.every((s) => S.esconde[s] || !(S.veste[s] || E.visualDe(S, s))); bt(ic(nada ? 'armadura' : 'camisa', 24), nada ? 'Mostrar armadura' : 'Só a roupa', () => { for (const s of todos) S.esconde[s] = !nada; visto(); }); }
    bt(ic('cabelo', 24), 'Cabelo', () => L.penteado()); bt(ic('pessoa', 24), 'Corpo', () => { const q = ui.painel('Corpo', { tam: 'p' }); q.redesenha = () => { q.corpo.innerHTML = ''; q.corpo.append(quadroCorpo(J, q)); }; q.redesenha(); q.fim.then(() => { if (d.isConnected) refaz(); }); }); corpoE.append(bs); if (foco) $(`[data-vaga="${foco}"]`, corpoE)?.focus({ focusVisible: false });
  }

  /* ---------- os números ---------- */
  function ficha() {
    const N = J.jog.N, topo = S.nivel >= D.NIVEL_MAX, f = topo ? 1 : S.xp / D.xpNivel(S.nivel), foco = document.activeElement?.dataset?.mais; fichaE.innerHTML = ''; fichaE.append(h(`<div class="xpE"><b>Nível ${S.nivel}</b><span class="medX" title="${topo ? 'Nível máximo' : `${num(S.xp)} de ${num(D.xpNivel(S.nivel))}`}"><i style="transform:scaleX(${Math.min(1, f)})"></i></span><b>${S.pontos ? `${S.pontos} ${S.pontos > 1 ? 'pontos' : 'ponto'} para gastar` : topo ? 'Nível máximo' : `${num(S.xp)} de ${num(D.xpNivel(S.nivel))}`}</b></div>`));
    const dois = h('<div class="doisE"><div></div><div></div></div>'), [a, b] = dois.children; for (const [n, v] of [['Vida', num(N.vidaMax)], ['Mana', num(N.manaMax)], ['Dano', num(N.atq)], ['Defesa', `${Math.round(N.def * 100)}%`], ['Crítico', `${Math.round(N.crit * 100)}%`], ['Habilidades', num(N.hab)]]) a.append(h(`<div class="lin"><span>${n}</span><b>${v}</b></div>`));
    for (const [k, q] of Object.entries(ATRIB)) { const l = h(`<div class="lin"><button class="nomeA" title="${q.desc}">${q.nome}</button><b>${S.at[k]}</b></div>`); l.firstChild.onclick = (e) => cartao(l, `<h3>${q.nome}</h3><p>${q.desc}. Vai até ${D.AT_MAX}.</p>`, [], e.detail === 0); const soma = (n) => { const m = h(`<button class="maisA" data-mais="${k}${n}" aria-label="Aumentar ${q.nome}${n > 1 ? ` em ${n}` : ''}">+${n > 1 ? n : ''}</button>`); m.onclick = () => { S.pontos -= n; S.at[k] += n; J.jog.refaz(); L.som('passoMissao'); fechaCartao(); ficha(); }; l.append(m); }; if (S.pontos && S.at[k] < D.AT_MAX) { soma(1); const n = Math.min(10, S.pontos, D.AT_MAX - S.at[k]); if (S.pontos > 9 && n > 1) soma(n); } b.append(l); }
    fichaE.append(dois); if (foco) $(`[data-mais="${foco}"]`, fichaE)?.focus({ focusVisible: false });
  }
  P.boneco.veste(); esq(); corpo(); ficha();
}
