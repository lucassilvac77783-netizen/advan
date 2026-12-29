// A loja do jogador por dentro: a vitrine montada com as peças de verdade, quem entra para comprar, quem atende e a tela de cuidar dela.
import { R, dist, sorte } from './util.js';
import { h, esc } from './ui.js';
import { ic, icArma } from './icones.js';
import { ITENS, ARMAS, ARMADURAS, QUALI, RUNAS } from './dados.js';
import { NPCS } from './gente_dados.js';
import { PREDIOS, expor } from './lojas.js';
import { pessoaAosPoucos } from './pessoa.js';
import { sorteiaPessoa } from './gente.js';
import { PONTOS, AJUDANTES, PRECOS, ABRE, FECHA, presente, aberta, abrirLoja, valor, nomePeca, cobra, demora, pronta, vende, poe, tira, oferta } from './loja_regras.js';

const $ = (s, p) => p.querySelector(s), moeda = (v, falta) => `<span class="preco ${falta ? 'falta' : ''}">${ic('ouro', 18)}${v}</span>`;
/* ---------- quem atende ---------- */
const base = { papel: 'Ajudante da loja', ajudante: 'minha', minhaLoja: true, pose: 'parado' };
Object.assign(NPCS, {
  bal_tilda: { ...base, nome: 'Tilda', ap: { pele: '#f0c4a4', cabelo: 'cacheado', corCabelo: '#b5562f', olhos: 'redondo', corOlhos: '#4f8a5b', cilios: true, marca: 'sardas', boca: 'sorriso', silhueta: 'curva', camisa: ['babados', '#f3e9d6', '#7a2f3a'], casaco: ['avental', '#7a2f3a', '#e9d08a'], calca: ['saialonga', '#4a4a6a', '#2f2c3a'], chapeu: ['nenhum', '#4a3a34', '#a8433a'] }, falas: ['Entrou, olhou, eu já sei o nome do cachorro. Aí compra.', 'Vendi uma poção para um homem que só queria saber as horas.', 'Se eu parar de falar, me sacode. É grave.'] },
  bal_rupert: { ...base, nome: 'Rupert', ap: { pele: '#c98d6b', cabelo: 'social', corCabelo: '#8b8794', barba: 'bigode', olhos: 'cansado', corOlhos: '#5a4a3a', boca: 'seria', camisa: ['colete', '#efe6d2', '#2f3a48'], casaco: ['nenhum', '#2f3a48', '#caa26a'], calca: ['calca', '#3a3440', '#2a2430'], oculos: ['redondo', '#3a2a20'], chapeu: ['nenhum', '#2a2430', '#d9b25a'] }, falas: ['O preço não é alto. O freguês é que está olhando de baixo.', 'Fui contador por trinta anos. Aqui pelo menos os números reagem.', 'Arredondei para cima. Sempre para cima.'] },
  bal_wick: { ...base, nome: 'Wick', ap: { pele: '#e8b48c', cabelo: 'bagunçado', corCabelo: '#2a1c1c', olhos: 'cansado', corOlhos: '#6b7a8a', boca: 'torta', camisa: ['listrada', '#d8ccb0', '#4a5a5c'], casaco: ['avental', '#4a5a5c', '#d9b25a'], calca: ['calca', '#4b4a5c', '#2f2c3a'], chapeu: ['bandana', '#4a5a5c', '#e9d08a'] }, falas: ['Durmo três horas. As outras cinco são da loja.', 'De madrugada só entra gente interessante. Ou perdida.', 'Fechar? Fechar para quê?'] },
});

/* ---------- o que o freguês diz ---------- */
const LEVA = [(n) => `Vou levar. ${n}, finalmente!`, () => 'Embrulha para mim, por favor.', (n) => `É ${/a$/.test(n.split(' ')[0]) ? 'esta' : 'este'} mesmo que eu queria.`, () => 'Fica com o troco. Não, espera. Me dá o troco.', () => 'Minha irmã vai morrer de inveja.'];
const NAO = { 0: ['Barato assim? Deve ter algum defeito.', 'Hoje só estou olhando.'], 1: ['Bonito. Volto no dia do pagamento.', 'Hoje só estou olhando.', 'Vou pensar com o travesseiro.'], 2: ['Hum. Salgado.', 'Na feira tem mais em conta.', 'Por esse preço eu quero duas.'], 3: ['Quanto?! Me segura.', 'Isso é o preço ou o número da rua?', 'Eu só tenho dois rins.'] };
const VAZIA = ['Loja nova? Ainda não tem nada.', 'Bonita a mesa. É para vender a mesa?'];

export class MinhaLoja {
  constructor(J) { this.J = J; this.t = 0; }
  /** o letreiro da rua com o nome que o jogador deu */
  batiza() { const S = this.J.S; for (const id of Object.keys(PONTOS)) { const n = S.loja?.[id]?.nome || 'À venda'; if (PREDIOS[id].nome === n) continue; PREDIOS[id].nome = n; for (const R of this.J.mundos.values()) R.repinta?.(); } }
  get id() { const p = this.J.reg?.predio; return PONTOS[p] ? p : null; }
  get L() { return this.J.S.loja[this.id]; }
  async comprar(id) {
    const J = this.J, S = J.S, P = PONTOS[id]; if (S.ouro < P.preco) { J.ui.dica(`${P.nome} custa ${P.preco} moedas. Você tem ${S.ouro}.`); J.som.toca('nao', .6); return false; }
    if (!await J.ui.pergunta(P.nome, `${P.desc} São ${P.vagas} mesas para expor o que você quiser vender. Custa ${P.preco} moedas.`, `Comprar por ${P.preco}`, 'Agora não') || !abrirLoja(S, id)) return false;
    J.som.toca('vitoria', .8); J.ui.titulao('A loja é sua', 'Entre e ponha a primeira peça na vitrine'); this.batiza(); J.interDe(J.reg); J.mudou(); J.grava(); return true;
  }
  /** chamada quando o interior acaba de ser montado, antes de a gente chegar */
  monta(reg) {
    const S = this.J.S, L = S.loja[reg.predio], [x, z, ry] = reg.balcao; if (L.ajud && aberta(S, L)) reg.gente = [[L.ajud, x, z, ry]]; const c = reg.interage({ id: 'cuidar', x, z: z + 1.9, texto: 'Cuidar da loja', acao: 'cuidar', raio: 1.7 }); this.balcao = c;
    reg.vagas.forEach(([vx, vz, a], i) => { const q = reg.interage({ id: 'vaga' + i, x: vx + Math.sin(a) * .95, z: vz + Math.cos(a) * .95, texto: '', acao: 'vaga', alvo: i, raio: 1.05 }); q.se = () => { const v = this.L?.vit[i]; q.texto = v ? `${nomePeca(v)}${v.k === 'item' && v.n > 1 ? ` (${v.n})` : ''}: ${cobra(S, this.L, v)} moedas` : 'Pôr à venda'; return true; }; });
    expor(reg, L.vit); presente.id = reg.predio; this.t = 2.5; if (L.novas[0]) { const [n, o] = L.novas; this.J.depois(1, () => this.J.ui.titulao(n > 1 ? `${n} vendas` : '1 venda', `${o} moedas entraram no caixa enquanto você esteve fora`)); L.novas = [0, 0]; }
  }
  sai() { presente.id = null; }
  mostra() { if (this.id) expor(this.J.reg, this.L.vit); }

  /* ---------- fregueses ---------- */
  atualizar(dt) {
    const J = this.J, S = J.S, reg = J.reg; if (!this.id) { if (presente.id) presente.id = null; this.vem = null; return; } if (!J.jogando || J.trocando || J.cinema) return; const L = this.L, l = J.gente.l.filter((g) => g.freg);
    const aj = L.ajud && J.gente.l.find((g) => g.id === L.ajud), c = this.balcao; /* com alguém atendendo, o ponto de cuidar vai para o lado e sobra lugar para conversar */ c.x = reg.balcao[0] - (aj ? 1.35 : 0); c.raio = aj ? 1 : 1.7; if (aj && !aberta(S, L) && !aj.falando && !aj.ida?.some) { J.gente._vai(aj, this._porta(), true); }
    if (this.vem) { if (this.vem.next().done) this.vem = null; } else this.t -= dt; if (this.t <= 0) { const cheia = L.vit.some(Boolean); this.t = cheia ? R.entre(7, 13) / PONTOS[this.id].ritmo ** .4 : 40; if (aberta(S, L) && l.length < 3 && !J.parado) this.vem = this._entra(cheia); }
    for (const g of l) { if (g.falando || g.ida) continue; if ((g.olho -= dt) > 0) continue; if (g.fim) { J.gente._vai(g, this._porta(), true); g.fim = false; g.olho = 9; } else this._decide(g); }
  }
  _porta() { const p = this.J.reg.planta_ || { p: this.J.reg.tam[1] - 12 }; return { x: 0, z: p.p / 2 - .9, ry: Math.PI }; }
  /** um freguês novo: o corpo é montado aos poucos e só então a pessoa passa pela porta */
  *_entra(cheia) {
    const J = this.J, S = J.S, reg = J.reg, id = this.id, L = this.L, oc = new Set(J.gente.l.map((g) => g.mesa)), l = L.vit.map((v, i) => i).filter((i) => !oc.has(i) && (!cheia || L.vit[i])); if (!l.length) return; const bom = l.filter((i) => pronta(S, id, L, L.vit[i])), i = bom.length ? R.de(bom) : R.de(l);
    const r = sorte((Math.random() * 1e9) >>> 0), P = yield* pessoaAosPoucos(sorteiaPessoa(r, id === 'minha2' && r() < .6), { detalhe: 128, leve: true }), p = this._porta(), g = { id: null, freg: true, mesa: i, N: { nome: 'Freguês', papel: '', falas: ['Não repara. Eu olho três vezes antes de comprar.', 'Você que é dono disto aqui? Está caprichado.', 'Vim só olhar. Eu sempre venho só olhar.'] }, P, ...p, ry0: p.ry, t: r() * 9, pose: 'parado', fixo: true, olho: R.entre(1.6, 3) };
    J.cena.add(P.raiz); P.raiz.position.set(p.x, 0, p.z); J.gente.l.push(g); J.som.toca('porta', .4); const [x, z, a] = reg.vagas[i]; J.gente._vai(g, { x: x + Math.sin(a) * .98, z: z + Math.cos(a) * .98, ry: a + Math.PI, pose: 'parado' }); g.semArma = true;
  }
  _decide(g) {
    const J = this.J, S = J.S, id = this.id, L = this.L, v = L.vit[g.mesa]; g.fim = true; g.olho = R.entre(1.4, 2.4); const diz = (t) => J.baloes.diz(g, t); if (!v) { if (R() < .6) diz(R.de(VAZIA)); return; }
    if (!pronta(S, id, L, v)) { if (R() < .55) diz(R.de(NAO[v.p])); return; } const n = nomePeca(v), o = vende(S, id, g.mesa); L.novas = [0, 0]; diz(R.de(LEVA)(n)); J.som.toca('moeda', .7); J.fx.solta(g.x, 1.6, g.z, ['#ffd070', '#fff2c0'], 8, { vel: 1.4, sobe: 2, tam: .13, vida: .7, forma: 1, grav: 3 }); J.ui.ganho?.('ouro', o); this.mostra(); J.missoes.evento('loja', id); J.mudou();
  }

  /* ---------- telas ---------- */
  figura(v, t = 48) { return ic(v.k === 'arma' ? icArma(v.a) : v.id, t); }
  sobre(v) { if (v.k === 'item') return `Você tem ${v.n}`; const q = v.k === 'arma' ? v.a.q : v.q; return QUALI[q].nome + (v.k === 'arma' && v.a.runa ? `, ${RUNAS[v.a.runa].nome.toLowerCase()}` : ''); }
  raro(v) { const q = v.k === 'arma' ? v.a.q : v.q; return q ? 'raro' + q : ''; }
  async escolhe(i) {
    const J = this.J, S = J.S, P = J.ui.painel('O que vai para esta mesa?', { tam: 'm' }), l = oferta(S); if (!l.length) { P.corpo.append(h('<p class="fraco">Nada para vender agora. Vale arma e armadura que você não está usando, material, poção, comida e presente.</p>')); await P.fim; return false; }
    const g = h('<div class="lista"></div>'); for (const v of l) { const r = h(`<div class="linha">${this.figura(v)}<div><b class="nome ${this.raro(v)}">${nomePeca(v)}</b><p>${this.sobre(v)}</p></div>${moeda(valor(v))}<button>Pôr à venda</button></div>`); $('button', r).onclick = () => P.fechar(v); g.append(r); } P.corpo.append(g);
    const v = await P.fim; if (!v || !poe(S, this.id, i, v)) return false; J.som.toca('madeira', .8); J.missoes.conferir(); this.mostra(); J.mudou(); return true;
  }
  /** apertou o botão na frente de uma mesa */
  async vaga(i) { if (!this.L.vit[i]) { await this.escolhe(i); return; } await this.peca(i); }
  async peca(i) {
    const J = this.J, S = J.S, id = this.id, L = this.L, P = J.ui.painel(nomePeca(L.vit[i]), { tam: 'm' }), pinta = () => { P.corpo.innerHTML = ''; P.corpo.append(this._linha(i, pinta, () => P.fechar())); const v = L.vit[i]; if (v) P.corpo.append(h(`<p class="fraco" style="margin-top:10px">${this._prazo(S, id, L, v)}</p>`)); }; pinta(); await P.fim; this.mostra(); J.mudou();
  }
  _prazo(S, id, L, v) { const d = demora(S, id, L, v); return d > 72 ? 'Nesse preço, só se aparecer alguém muito especial.' : d > 24 ? `Costuma levar uns ${Math.round(d / 12)} dias de porta aberta.` : `Costuma sair em ${Math.max(1, Math.round(d))} ${Math.round(d) > 1 ? 'horas' : 'hora'} de porta aberta.`; }
  _linha(i, muda, vazio) {
    const J = this.J, S = J.S, L = this.L, v = L.vit[i]; if (!v) { const r = h('<div class="linha"><div><p>Mesa vazia</p></div><button>Pôr à venda</button></div>'); $('button', r).onclick = async () => { await this.escolhe(i); muda(); }; return r; }
    const preco = (p) => cobra(S, L, { ...v, p }), r = h(`<div class="linha">${this.figura(v)}<div><b class="nome ${this.raro(v)}">${nomePeca(v)}${v.k === 'item' ? ` (${v.n})` : ''}</b><div class="chips" style="margin-top:4px">${PRECOS.map((q, p) => `<button class="chip ${v.p === p ? 'on' : ''}" data-p="${p}">${q.nome} ${preco(p)}</button>`).join('')}</div></div><button class="esc t">Tirar</button></div>`);
    for (const b of r.querySelectorAll('[data-p]')) b.onclick = () => { v.p = +b.dataset.p; J.som.toca('clique', .5); muda(); }; $('.t', r).onclick = () => { const q = tira(S, this.id, i); if (q === 'troca') J.ui.dica('Você ficou com a que estava na mesa e pôs a sua no lugar'); J.som.toca('madeira', .7); J.missoes.checar(); this.mostra(); if (!L.vit[i] && vazio) vazio(); else muda(); }; return r;
  }
  async cuidar() {
    const J = this.J, S = J.S, id = this.id, L = this.L, P = J.ui.painel(L.nome); const pinta = () => {
      const C = P.corpo, y = C.scrollTop; C.innerHTML = ''; const A = AJUDANTES[L.ajud], ho = `das ${ABRE}h ${A?.noite ? 'à meia-noite' : `às ${FECHA}h`}`;
      const cx = h(`<div class="linha" style="margin-bottom:8px">${ic('ouro', 36)}<div><b class="nome">Caixa: ${L.caixa} moedas</b><p>${L.vendidos} ${L.vendidos === 1 ? 'venda' : 'vendas'} até hoje, ${L.ganho} moedas no total</p></div><button class="vai" ${L.caixa ? '' : 'disabled'}>Recolher</button></div>`); $('button', cx).onclick = () => { S.ouro += L.caixa; L.caixa = 0; J.som.toca('moeda', .8); J.mudou(); pinta(); };
      const aj = h(`<div class="linha" style="margin-bottom:8px">${ic('gente', 36)}<div><b class="nome">${A ? `${A.nome}, ${A.dia} moedas por dia` : 'Sem ajudante'}</b><p>${A ? `${A.txt} Vende ${ho}, com ou sem você por perto.` : `A loja só vende enquanto você está em ${PONTOS[id].onde}, ${ho}.`}</p></div><button>${A ? 'Trocar' : 'Contratar'}</button></div>`); $('button', aj).onclick = async () => { await this.contrata(); pinta(); };
      const no = h(`<div class="linha" style="margin-bottom:14px"><input type="text" maxlength="20" value="${esc(L.nome)}" aria-label="Nome da loja" autocomplete="off" style="flex:1;min-width:120px"><button>Pintar no letreiro</button></div>`); $('button', no).onclick = () => { const n = $('input', no).value.trim(); if (!n) return; L.nome = n; P.titulo.textContent = n; this.batiza(); J.som.toca('madeira', .7); J.ui.dica('O letreiro da rua já mudou'); J.mudou(); };
      const l = h('<div class="lista"></div>'); L.vit.forEach((_, i) => l.append(this._linha(i, pinta))); C.append(cx, aj, no, l); if (L.livro.length) { C.append(h('<h3 style="font-size:20px;margin:16px 0 6px">Livro de vendas</h3>')); for (const q of L.livro) C.append(h(`<p class="fraco">Dia ${q.d}. ${q.q} levou ${q.n.toLowerCase()} por ${q.g} moedas.</p>`)); } C.scrollTop = y;
    }; pinta(); await P.fim; this.mostra(); J.mudou(); J.grava();
  }
  async contrata() {
    const J = this.J, S = J.S, L = this.L, P = J.ui.painel('Quem fica no balcão?', { tam: 'm' }), l = h('<div class="lista"></div>'); for (const [k, A] of Object.entries(AJUDANTES)) { const la = Object.entries(S.loja).find(([, q]) => q.ajud === k)?.[0], r = h(`<div class="linha"><div><b class="nome">${A.nome}</b><p>${A.txt}</p></div>${moeda(A.dia)}<button ${la ? 'disabled' : ''}>${la === this.id ? 'Já está aqui' : la ? 'Na outra loja' : 'Contratar'}</button></div>`); $('button', r).onclick = () => P.fechar(k); l.append(r); }
    P.corpo.append(h('<p class="fraco" style="margin-bottom:9px">O salário sai do caixa todo dia. Se faltar, sai do seu bolso.</p>'), l); if (L.ajud) { const b = h('<div class="pes"><button class="esc">Ficar sem ajudante</button></div>'); $('button', b).onclick = () => P.fechar('nada'); P.corpo.append(b); }
    const k = await P.fim; if (!k) return; const v = J.gente.l.find((g) => g.id === L.ajud); if (v) J.gente._some(v); L.ajud = k === 'nada' ? null : k; L.pago = S.dia; J.som.toca('papel', .8); J.reg.gente = []; if (L.ajud && aberta(S, L)) { const [x, z, ry] = J.reg.balcao, p = this._porta(), g = J.gente.poe(L.ajud, p.x, p.z, p.ry, { pose: 'parado', semArma: true }); J.gente._vai(g, { x, z, ry, posto: true }); J.reg.gente = [[L.ajud, x, z, ry]]; } J.mudou();
  }
}
