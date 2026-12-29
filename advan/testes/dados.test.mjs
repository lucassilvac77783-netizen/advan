// Confere que os dados combinam entre si: roupas, itens, missões, lojas e receitas.
import test from 'node:test';
import assert from 'node:assert/strict';
const cx = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : cx, apply: () => cx, set: () => true });
globalThis.document ??= { createElement: () => ({ getContext: () => cx, style: {}, width: 1, height: 1 }), documentElement: { classList: { toggle() {}, add() {} } } }; globalThis.window ??= globalThis; globalThis.localStorage ??= { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = String(v); }, removeItem(k) { delete this.d[k]; } };
const { ROUPAS, CABELOS, BARBAS, PADRAO } = await import('../src/pessoa.js'), { NPCS } = await import('../src/gente_dados.js'), D = await import('../src/dados.js'), E = await import('../src/estado.js'), { MISSOES } = await import('../src/missoes.js'), { LUGAR, sorteiaPessoa } = await import('../src/gente.js'), { sorte } = await import('../src/util.js');
const pecas = ['camisa', 'casaco', 'calca', 'sapato', 'luva', 'chapeu', 'capa', 'oculos'], confereAp = (ap, quem) => { for (const p of pecas) { assert.ok(Array.isArray(ap[p]) && ap[p].length >= (['luva', 'oculos'].includes(p) ? 2 : 3), `${quem}: ${p} sem [tipo, cor, cor]: ${ap[p]}`); assert.ok(ROUPAS[p].tipos ? ROUPAS[p].tipos[ap[p][0]] : ROUPAS[p][ap[p][0]] ?? Object.keys(ROUPAS[p]).includes(ap[p][0]), `${quem}: ${p} ${ap[p][0]} não existe`); for (const c of ap[p].slice(1)) assert.match(c, /^#([0-9a-f]{3}){1,2}$/i, `${quem}: cor ${c}`); } if (ap.raca !== 'lagarto') assert.ok(ap.cabelo in CABELOS, `${quem}: cabelo ${ap.cabelo}`); assert.ok(!ap.barba || ap.barba in BARBAS || ap.barba === 'anao' && ap.raca === 'anao', `${quem}: barba ${ap.barba}`); };
test('aparência de todo NPC existe', () => { for (const [id, N] of Object.entries(NPCS)) if (N.ap) confereAp({ ...PADRAO(), ...N.ap }, id); });
test('quem passa na rua também', () => { for (let i = 0; i < 400; i++) { const r = sorteiaPessoa(sorte(i + 1), i % 3 === 0); confereAp({ ...PADRAO(), ...(r.ap || r) }, 'rua ' + i); } });
test('lojas vendem itens que existem', () => { for (const [id, L] of Object.entries(D.LOJAS)) for (const i of [...(L.vende || []), ...(L.so || [])]) assert.ok(D.ITENS[i], `${id}: ${i}`); });
test('missões têm dono, lugar e recompensa válida', () => { for (const [k, M] of Object.entries(MISSOES)) { assert.ok(NPCS[M.quem], `${k}: ${M.quem}`); assert.ok(LUGAR[M.quem], `${k}: sem lugar para ${M.quem}`); for (const i of Object.keys(M.rec?.itens || {})) assert.ok(D.ITENS[i], `${k}: ${i}`); } });
test('casamento só com adultos', () => { for (const [id, N] of Object.entries(NPCS)) if (N.romance) assert.ok(!/crian/.test(id) && !(N.ap.altura < .75 && N.ap.raca === 'humano'), id); });
test('salvar, exportar e trazer de volta', () => { const S = E.novoEstado('Teste', PADRAO()); S.ouro = 321; E.dar(S, 'erva', 4); E.salvar(S); assert.equal(E.carregar().ouro, 321); const volta = E.importar(E.exportar(S)); assert.equal(volta.mochila.erva, 4); assert.equal(volta.nome, 'Teste'); assert.throws(() => { const r = E.importar('{"nada":1}'); if (!r) throw new Error('vazio'); }); });
test('cair perde só parte do que foi juntado na saída', () => { const S = E.novoEstado('T', PADRAO()); S.ouro = 100; E.dar(S, 'ferro', 10); E.guardarViagem(S); E.dar(S, 'erva', 10, { viagem: true }); const p = E.cair(S); assert.equal(S.ouro, 100); assert.equal(S.mochila.ferro, 10); assert.ok(p.erva >= 2 && p.erva <= 4, JSON.stringify(p)); assert.equal(S.mochila.erva, 10 - p.erva); });
test('dungeon fraca rende pouco e dungeon forte demais não dá salto de nível', () => {
  const m = D.INIMIGOS.roi_ferro, g = D.INIMIGOS.gorm; assert.ok(Math.abs(D.xpInimigo(m, 37, 85) - m.xp * D.escala(37).xp * .1) < 1e-6); assert.equal(D.xpInimigo(m, 40, 45), m.xp * D.escala(40).xp);
  assert.ok(D.xpInimigo(g, 103, 25) <= D.xpNivel(25) * .5); assert.ok(D.xpInimigo(m, 103, 25) <= D.xpNivel(25) * .05); assert.ok(D.xpInimigo(m, 45, 40) === m.xp * D.escala(45).xp);
});
test('tinta de escamas: cobra, só dá cor comum e a de nascença volta de graça', async () => { const P = await import('../src/pets.js');
  const S = { ouro: 700, mochila: { gema: 3 } }, p = { tipo: 'dragao', var: 'fogo', cor: 2, nivel: 1 }; assert.equal(P.pintar(S, p, 4), false); assert.equal(P.pintar(S, p, 0), true); assert.deepEqual([S.ouro, S.mochila.gema, p.cor, p.corN], [100, undefined, 0, 2]);
  assert.equal(P.pintar(S, p, 1), false); assert.equal(P.pintar(S, p, 2), true); assert.deepEqual([S.ouro, p.cor, p.corN], [100, 2, undefined]); assert.equal(P.coresTinta({ tipo: 'gato', cor: 0 }).length, 0);
});
test('metal de fim de jogo só rende tudo no nível dele', () => {
  const S = E.novoEstado('M', PADRAO()); S.at.forca = 75; S.armas = [{ id: 'a', tipo: 'martelo', tier: D.MITHRIL, q: 3 }, { id: 'b', tipo: 'martelo', tier: 4, q: 3 }]; const atq = (n, a) => { S.nivel = n; S.arma = a; return E.numeros(S).atq; };
  assert.ok(atq(25, 'a') < atq(25, 'b') * 1.15); assert.ok(Math.abs(atq(95, 'a') / atq(95, 'b') - 11.3 / 4) < .01); for (let n = 2; n <= 100; n++) assert.ok(D.rende(n) >= D.rende(n - 1));
  assert.equal(D.dominaArma(4, 1), 1); assert.equal(D.dominaPeca('mithril', 95), 1); assert.equal(D.dominaPeca('real', 1), 1); assert.equal(D.entra(50, 25), 1); assert.equal(D.entra(85, 25), .15);
});
test('cada nível custa mais bichos que o anterior', () => { let a = 0; for (let n = 5; n < 100; n++) { const q = D.xpNivel(n) / D.escala(n).xp; assert.ok(q > a, `nível ${n}`); a = q; } });
test('nível sobe e abre habilidade', () => { const S = E.novoEstado('T', PADRAO()); E.darXp(S, 1e5); assert.ok(S.nivel > 5 && Number.isFinite(S.xp)); });
test('armaduras: peças, receitas, lojas e contas', () => { for (const [k, A] of Object.entries(D.ARMADURAS)) { assert.ok(D.LUGARES[A.lugar] && D.CHAPA[A.conj] && (A.so || (A.def > 0 && A.preco > 0)), k); } for (const f of D.FORJA) { if (f.peca) assert.ok(D.ARMADURAS[f.peca], f.id); for (const i of Object.keys(f.custo)) assert.ok(D.ITENS[i], `${f.id}: ${i}`); } for (const e of ['cervo', 'golem_rei', 'rei_goblin', 'corvo']) assert.ok(Object.values(D.ARMADURAS).some((A) => A.chefe === e), e);
  const S = E.novoEstado('T', PADRAO()), a = E.numeros(S); for (const s of Object.keys(D.LUGARES)) assert.equal(E.ganharPeca(S, `${s}_ferro`, 0), 'nova'); const b = E.numeros(S); assert.ok(b.def > a.def + .15 && b.vidaMax > a.vidaMax, 'conjunto de ferro protege'); assert.equal(b.ve.conj, 'ferro'); assert.equal(E.ganharPeca(S, 'elmo_ferro', 0), null); assert.equal(E.ganharPeca(S, 'elmo_ferro', 2), 'melhor'); S.esconde.elmo = true; assert.ok(!E.visArmadura(S).elmo && E.visArmadura(S).peitoral === 'ferro');
  const v = E.novoEstado('V', PADRAO()); v.colete = 2; delete v.armaduras; delete v.veste; const n = E.arrumar(v); assert.equal(n.veste.peitoral, 'peitoral_ferro'); assert.equal(n.colete, 0); });
test('pets: espécies, ovos, níveis e o cavalo do jogo antigo', async () => {
  const P = await import('../src/pets.js'), { IC } = await import('../src/icones.js'), S = E.novoEstado('Teste', PADRAO());
  for (const k of Object.keys(P.PETS)) { assert.ok(P.PETS[k]?.nomes.length >= 4, k); assert.ok(IC['pet_' + k], 'ícone ' + k); }
  const viu = new Set(); for (const [k, o] of Object.entries(P.OVOS)) { assert.ok(D.ITENS[k] && IC[k], k); for (const t of Object.keys(o.chance)) { assert.ok(P.PETS[t], t); viu.add(t); } for (let i = 0; i < 60; i++) assert.ok(o.chance[P.sortearOvo(S, k)], k); } assert.deepEqual(Object.keys(P.PETS).filter((k) => !viu.has(k)).sort(), ['cavalo', 'javali', 'lobo'], 'todas as espécies saem de ovo, menos estas'); for (const [k, q] of Object.entries(P.PETS)) { assert.ok(q.luta, k + ' briga'); for (const f of Object.keys(q.f)) assert.ok(f in E.bonus(S), `${k}: bônus ${f}`); }
  for (const k of Object.keys(P.COMIDA)) assert.ok(D.ITENS[k], k);
  const d = P.ganharPet(S, P.novoPet('dragao'), true) || P.petAtivo(S); d.nivel = 19; assert.ok(!P.podeMontar(d) && !P.podeVoar(d)); P.ensinar(d, 1e5); assert.equal(d.nivel, P.NIVEL_PET); assert.ok(P.podeMontar(d) && P.podeVoar(d));
  const t = P.novoPet('terrestre'); t.nivel = 20; assert.ok(P.podeMontar(t) && !P.podeVoar(t)); const c = P.novoPet('cavalo'); c.nivel = 4; assert.ok(!P.podeMontar(c)); c.nivel = 5; assert.ok(P.podeMontar(c)); const g = P.novoPet('ponei'); g.nivel = 30; assert.ok(!P.podeMontar(g) || P.PETS.ponei.monta);
  const V = JSON.parse(JSON.stringify(E.novoEstado('Velho', PADRAO()))); delete V.pets; delete V.pet; V.cavalo = { nome: 'Trovão', pelo: 'preto', sela: '#7a2f3a' }; const W = E.importar(E.exportar(V)); assert.equal(W.pets[0].nome, 'Trovão'); assert.equal(W.pets[0].nivel, 5); assert.ok(!W.cavalo);
});
test('linhagens: elemento pelo tempo, vocações, raridade e jogo antigo', async () => {
  const P = await import('../src/pets.js'), { IC } = await import('../src/icones.js'), S = E.novoEstado('L', PADRAO());
  for (const [t, L] of Object.entries(P.LINHAGENS)) for (const [v, q] of Object.entries(L)) { assert.ok(IC[`pet_${t}_${v}`], `ícone ${t} ${v}`); assert.ok(q.ult?.passos.length && q.ult.cd >= 40 && q.cores.length >= 4, `${t} ${v}`); for (const k of Object.keys(q.f)) assert.ok(k in E.bonus(S), `bônus ${k}`); }
  assert.equal(P.elementoDoAr(9, 0), 'fogo'); assert.equal(P.elementoDoAr(15, 0), 'terra'); assert.equal(P.elementoDoAr(3, 0), 'vento'); assert.equal(P.elementoDoAr(9, .8), 'agua'); assert.equal(P.elementoDoAr(21, 0), null);
  assert.equal(P.sortearLinhagem(S, 'dragao', 15, 0), 'terra'); assert.equal(P.sortearLinhagem(S, 'wyvern', 3, 0), 'vento'); for (let i = 0; i < 30; i++) assert.ok(P.LINHAGENS.terrestre[P.sortearLinhagem(S, 'terrestre', 15, 0)]); assert.equal(P.sortearLinhagem(S, 'gato', 15, 0), undefined);
  S.pets = [{ tipo: 'dragao', cor: 2, nivel: 22, xp: 3 }, { tipo: 'terrestre', cor: 1, nivel: 9, xp: 0 }, { tipo: 'wyvern', cor: 3, nivel: 25, xp: 0 }, { tipo: 'gato', cor: 1, nivel: 2, xp: 0 }]; P.arrumarPets(S); assert.deepEqual(S.pets.map((p) => p.var), ['fogo', 'defesa', 'vento', undefined]); assert.equal(P.especie(S.pets[0]).cores[S.pets[0].cor][0], 'Dourado'); assert.equal(S.pets[0].nivel, 22);
  assert.ok(!P.ultPet(S.pets[0]) && P.ultPet(S.pets[2])?.nome === 'Mil Penas'); const n = [0, 0, 0]; for (let i = 0; i < 6000; i++) n[P.raridadePet(P.novoPet('dragao', { var: 'vento' }))]++; assert.ok(n[0] > n[1] && n[1] > n[2] && n[2] > 20, n.join());
  let d = 0; for (let i = 0; i < 4000; i++) if (P.LINHAGENS[P.sortearOvo(S, 'ovo_raro')]) d++; assert.ok(d < 1200, 'primordial é difícil: ' + d);
});

test('planta das casas: portas alinhadas, móveis cabem e a obra não perde nada', async () => {
  const P = await import('../src/planta.js'), { MOVEIS } = await import('../src/moveis.js');
  for (const id of Object.keys(P.PLANTAS)) {
    const guardadas = [], C = { moveis: [{ tipo: 'cama', x: 0, z: -2.2, ry: 0 }, { tipo: 'quadro', x: 2, z: -3.6, ry: 0 }], com: {} }, antes = C.moveis.length;
    for (const k of Object.keys(P.COMODOS)) { P.abrirComodo(MOVEIS, id, C, k, guardadas); assert.ok(C.com[k] != null, `${id}/${k} sem porta`); }
    const R = P.comodosDe(id, C.com); assert.equal(R.length, 5); assert.ok(C.moveis.length + guardadas.length > antes);
    for (const m of C.moveis) assert.ok(MOVEIS[m.tipo], m.tipo); for (const t of ['cama', 'quadro']) assert.ok([...C.moveis, ...guardadas].some((m) => m.tipo === t), `${id}: sumiu ${t}`);
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) { const a = R[i], b = R[j]; assert.ok(Math.abs(a.x - b.x) >= (a.l + b.l) / 2 - 1e-6 || Math.abs(a.z - b.z) >= (a.p + b.p) / 2 - 1e-6, `${id}: ${a.id} em cima de ${b.id}`); }
  }
});

test('loja própria: vende com ajudante longe, para de noite e cobra o salário', async () => {
  const L = await import('../src/loja_regras.js'), S = E.novoEstado('Teste', {}); S.ouro = 1000; S.hora = 9; S.regiao = 'barrovelho';
  assert.ok(!L.abrirLoja(S, 'minha2'), 'sem ouro não compra'); assert.ok(L.abrirLoja(S, 'minha1')); assert.equal(S.ouro, 620); const J = S.loja.minha1;
  S.mochila = { pocao_vida: 10 }; assert.ok(L.poe(S, 'minha1', 0, { k: 'item', id: 'pocao_vida', n: 10 })); assert.equal(S.mochila.pocao_vida, undefined);
  S.regiao = 'valdoria'; E.passarTempo(S, 5); assert.equal(J.vendidos, 0, 'fechada sem ninguém'); J.ajud = 'bal_rupert'; E.passarTempo(S, 5); const n = J.vendidos; assert.ok(n > 0 && J.caixa > 0, 'o ajudante vendeu');
  S.hora = 21; E.passarTempo(S, 2); assert.equal(J.vendidos, n, 'de noite está fechada'); J.ajud = 'bal_wick'; S.hora = 20; E.passarTempo(S, 3.5); assert.ok(J.vendidos > n, 'o Wick fica até meia-noite');
  const c = J.caixa + S.ouro; J.vit.fill(null); S.hora = 12; E.passarTempo(S, 48); E.passarTempo(S, .1); assert.equal(J.caixa + S.ouro, c - 24, 'dois dias de salário');
  const a = E.novaArma('espada', 2, 3); S.armas.push(a); S.arma = a.id; assert.ok(!L.poe(S, 'minha1', 1, { k: 'arma', a }), 'a arma em uso não vai para a mesa'); S.arma = null; assert.ok(L.poe(S, 'minha1', 1, { k: 'arma', a })); assert.ok(L.tira(S, 'minha1', 1) && S.armas.includes(a));
  S.armaduras.elmo_ferro = 1; S.veste.elmo = 'elmo_ferro'; assert.ok(!L.oferta(S).some((v) => v.id === 'elmo_ferro')); S.veste.elmo = null; assert.ok(L.poe(S, 'minha1', 2, { k: 'peca', id: 'elmo_ferro' })); S.armaduras.elmo_ferro = 3; assert.equal(L.tira(S, 'minha1', 2), 'troca'); assert.equal(S.armaduras.elmo_ferro + J.vit[2].q, 4, 'nenhuma peça some');
  const cheio = L.valor({ k: 'arma', a: E.novaArma('espada', 2, 3) }), poucas = L.valor({ k: 'arma', a: E.novaArma('espada', 2, 0) }); assert.ok(cheio > poucas); const v = { k: 'arma', a, p: 1 }; assert.ok(L.demora(S, 'minha1', J, { ...v, p: 3 }) > L.demora(S, 'minha1', J, v) * 3, 'preço absurdo demora');
  assert.ok(E.arrumar({ ...E.novoEstado('Velho', {}), loja: undefined }).loja, 'save antigo ganha o campo');
});

test('fama: sobe, não desce, cartas chegam e podem ser atendidas', async () => {
  const F = await import('../src/fama.js'), S = E.novoEstado('Teste', {}); assert.deepEqual(F.confere(S), []); assert.equal(F.nomeInteiro(S), 'Teste');
  for (let d = 1; d < 40; d++) assert.equal(F.correio(S, d), null, 'desconhecido sem ofício não recebe carta');
  S.oficio = 'ferreiro'; const a = F.honrar(S, 'ferreiro', 10); assert.equal(a, 15); assert.equal(F.honrar(S, 'mercador', 10), 10); assert.deepEqual(F.confere(S), [['ferreiro', 1]]); assert.equal(F.nomeInteiro(S), 'Teste, Mão de Ferro');
  S.honra.ferreiro = 0; assert.deepEqual(F.confere(S), []); assert.equal(F.degrau(S, 'ferreiro'), 1, 'não volta atrás');
  for (const k of Object.keys(F.CAMINHOS)) { const C = F.CAMINHOS[k]; assert.equal(C.titulos.length, 4); assert.equal(C.sobe.length, 4); assert.ok(F.FINAL[k].linhas.length === 3 && NPCS[F.FINAL[k].quem], k); }
  for (const of of F.OFICIOS) for (const nivel of [1, 6, 12]) { const Q = E.novoEstado('Carta', {}); Q.oficio = of; Q.nivel = nivel; Q.fama = { [of]: 2, familia: 1, lenda: 1 }; const vistos = new Set(); let n = 0; for (let d = 1; d < 300; d++) { const c = F.correio(Q, d); assert.ok(Q.cartas.length <= 3); if (!c) continue; n++; vistos.add(c.k); assert.ok(!/undefined|NaN|\{q\}/.test(JSON.stringify(c)), c.txt); assert.ok(c.fa || c.ouro > 0); assert.ok(typeof F.andamento(Q, c) === 'string');
    const q = c.quer; if (c.fa) assert.ok(D.ITENS[c.da]); else if (q.arma) Q.armas.push(E.novaArma(q.arma, q.tier, q.q)); else if (q.item) E.dar(Q, q.item, q.n); else if (q.mata) { for (let i = 0; i < q.n - 1; i++) assert.equal(F.andouCarta(Q, q.mata), null); assert.ok(F.andouCarta(Q, q.mata)); } else { E.dar(Q, 'petisco', q.petisco); Q.pets = [{ tipo: 'gato', nivel: q.nivel, nome: 'x' }]; }
    assert.ok(F.podeAtender(Q, c), JSON.stringify(c)); const o = Q.ouro; assert.ok(F.atender(Q, c)); assert.equal(Q.ouro, o + (c.ouro || 0)); assert.ok(!Q.cartas.includes(c)); } assert.ok(n > 60 && n < 260, `${of}: ${n} cartas em 300 dias`); assert.ok(vistos.has(of) && vistos.size >= 3); }
  const V = E.novoEstado('A', {}); V.armas = [E.novaArma('espada', 2, 3)]; V.arma = V.armas[0].id; assert.equal(F.serve(V, { arma: 'espada', tier: 1, q: 0 }), null, 'nunca manda a arma em uso');
});
test('músculo: cresce aos poucos, cansa no dia, respeita a raça e a escolha da pessoa', async () => {
  const M = await import('../src/musculo.js'), novo = (raca) => ({ dia: 1, flags: {}, ap: { raca }, musc: 0 }), dias = (raca, come, n = 4) => { const S = novo(raca); while (S.musc < 100 && S.dia < 400) { if (come) S.flags.nutrido = S.dia; for (let i = 0; i < n; i++) M.treinou(S, 1); S.dia++; } return S.dia; };
  const h = dias('humano'), a = dias('anao'), e = dias('elfo'), c = dias('humano', true); assert.ok(a < h && h < e, `${a} ${h} ${e}`); assert.ok(h > 12 && e < 45, 'dá trabalho, mas todo mundo chega'); assert.ok(Math.abs(c * 2 - h) <= 3, 'a marmita dobra');
  const S = novo('humano'), g1 = M.treinou(S, 1).ganho; let u; for (let i = 0; i < 6; i++) u = M.treinou(S, 1).ganho; assert.ok(u < g1 * .1, 'cansa'); for (let i = 0; i < 90; i++) M.trabalhou(S, .1); assert.ok(S.treino.obra <= 1.2001);
  S.musc = 60; S.dia += 30; assert.equal(M.descansou(S), false); assert.equal(S.musc, 60); S.muscPerde = true; assert.ok(M.descansou(S) && S.musc < 60); S.muscFixo = true; assert.equal(M.aplica(S), false); assert.equal(S.ap.musculo, undefined); S.muscFixo = false; assert.ok(M.aplica(S)); assert.ok(S.ap.musculo > .5);
  const q = M.novaSerie(() => .5); let n = 0; while (!q.fim && n++ < 5000) M.passoSerie(q, 1 / 60, q.k > q.faixa[0] + .05 && q.dir > 0); assert.ok(q.fim && q.boas === 8, `boas ${q.boas}`); const p = M.novaSerie(() => .5); n = 0; while (!p.fim && n++ < 5000) M.passoSerie(p, 1 / 60, true); assert.equal(p.boas, 0, 'apertar sem parar não vale');
});
test('todo ícone tem as cores no lugar', async () => { const { IC } = await import('../src/icones.js'); for (const [k, v] of Object.entries(IC)) assert.ok(!/undefined|NaN/.test(v), k); });
test('progressão: o que o guia diz bate com as contas do jogo', async () => {
  const G = await import('../src/progressao.js'), { IC } = await import('../src/icones.js'), perto = (a, b, t) => assert.ok(Math.abs(a - b) < 1e-6, `${t}: ${a} e ${b}`);
  const faz = (at = {}, x = {}) => { const S = E.novoEstado('G', PADRAO()); S.armas = [{ id: 'a', tipo: x.tipo || 'espada', tier: x.tier || 0, q: x.q || 0, runa: null }]; S.arma = 'a'; S.estilo = x.estilo || 'interna'; S.elem = 'fogo'; S.nivel = x.nivel || 1; S.musc = x.musc || 0; Object.assign(S.at, at); return E.numeros(S); }, b = faz(), P = G.PONTO;
  let n = faz({ forca: 1 }); perto(n.atq / b.atq - 1, P.forca.atq, 'força no golpe'); perto(n.hab / b.hab - 1, P.forca.hab, 'força na habilidade');
  n = faz({ mana: 1 }); perto(n.manaMax - b.manaMax, P.mana.mana, 'mana'); perto(faz({ mana: 1 }, { estilo: 'externa' }).hab / faz({}, { estilo: 'externa' }).hab - 1, P.mana.hab, 'mana na habilidade'); perto(faz({ mana: 1 }, { tipo: 'cajado' }).atq / faz({}, { tipo: 'cajado' }).atq - 1, P.mana.atq, 'mana no cajado');
  n = faz({ vigor: 1 }); perto(n.vidaMax - b.vidaMax, P.vigor.vida, 'vigor'); perto((1 - n.def) / (1 - b.def), 1 - P.vigor.def, 'vigor na defesa');
  n = faz({ agil: 1 }); perto(n.vel / b.vel - 1, P.agil.vel, 'passo'); perto(b.tempo / n.tempo - 1, P.agil.vatq, 'ritmo'); perto(n.crit - b.crit, P.agil.crit, 'crítico');
  n = faz({}, { nivel: 2 }); perto(n.vidaMax - b.vidaMax, G.NIVEL_DA.vida, 'vida por nível'); perto(n.manaMax - b.manaMax, G.NIVEL_DA.mana, 'mana por nível'); perto(n.atq / b.atq - 1, G.NIVEL_DA.dano, 'dano por nível');
  n = faz({}, { musc: 100 }); perto(n.atq / b.atq - 1, .06, 'treino no dano'); assert.ok(Math.abs(n.vidaMax / b.vidaMax - 1.08) < .01); { const S = E.novoEstado('N', PADRAO()); E.darXp(S, D.xpNivel(1)); assert.equal(S.nivel, 2); assert.equal(S.pontos, 2 * G.NIVEL_DA.pontos); E.darXp(S, 1e9); assert.equal(S.nivel, D.NIVEL_MAX); assert.equal(S.pontos, 3 * D.AT_MAX, 'no topo dá para encher três dos quatro'); E.darXp(S, 1e9); assert.equal(S.nivel, D.NIVEL_MAX);
    const V = E.novoEstado('V', PADRAO()); V.nivel = 70; V.pontos = 3; V.at.forca = 130; V.at.agil = 5; E.acertaPontos(V); assert.deepEqual([V.at.forca, V.pontos], [100, 105]); E.acertaPontos(V); assert.equal(V.pontos, 105); let com = 0; for (let i = 0; i < 4000; i++) com += E.temOvo('estrada', i % 40, i); assert.ok(Math.abs(com / 4000 - D.RARO) < .06, `ninhos com ovo: ${com / 4000}`); }
  for (const t of G.TEMAS) { assert.ok(IC[t.ic], t.ic); assert.ok(!/undefined|NaN|null/.test(t.nome + t.txt + t.l.join(' ')), t.k); }
  for (let nivel = 1; nivel <= 60; nivel++) { const S = E.novoEstado('A', PADRAO()); S.nivel = nivel; if (nivel > 2) { S.estilo = 'interna'; S.elem = 'fogo'; S.armas = [{ id: 'a', tipo: 'espada', tier: 0, q: 0 }]; S.arma = 'a'; } S.pontos = nivel % 3; const l = G.agora(S); assert.ok(l.length && l.length <= 4); for (const q of l) { assert.ok(IC[q.ic], q.ic); assert.ok(!/undefined|NaN/.test(q.nome + q.txt), q.txt); } assert.ok(G.masmorraAgora(S).nivel <= Math.max(2, nivel + 1)); }
});
test('toda fala da rua tem a sua resposta, e ninguém trata você por ele ou por ela', async () => {
  const F = await import('../src/falas.js'), Q = await import('../src/falas_par_resposta.js'), C = await import('../src/falas_conversa.js'), { CAMINHOS } = await import('../src/fama.js'), { PAR } = await import('../src/falas_par.js'), falta = [], ve = (l) => { for (const t of [].concat(l || [])) if (typeof t === 'string' && !Q.RESPOSTAS[t] && !/^(Bom dia|Boa tarde|Boa noite)[.!]$/.test(t)) falta.push(t); };
  for (const l of Object.values(F.RUA_DE)) ve(l); for (const l of Object.values(F.PASSA)) ve(l); for (const l of [F.PASSA_NOITE, F.PASSA_CHUVA, F.PASSA_DRAGAO, F.PASSA_FAMA, F.FRIEZA, F.RANCOR.quieto, F.RANCOR.engole]) ve(l); for (const E of Object.values(F.ENCONTRO)) for (const l of Object.values(E)) ve(l); for (const K of Object.values(CAMINHOS)) ve(K.fala); assert.deepEqual(falta, []);
  for (const q of [...F.PAPO, ...Object.values(F.PAPO_LOJA).flat()]) { const r = Q.DEPOIS_DO_PAPO[q.at(-1)[1]]; assert.ok(r && /^[01]/.test(r), q.at(-1)[1]); assert.ok(q.some(([k]) => k === +r[0]), r); }
  for (const id of Object.keys(PAR)) for (const k of ['chuva', 'escuro', 'ferido', 'ganhou', 'monta', 'luta', 'tchau', 'volta', 'mimo', 'abraco', 'senta', 'lugar', 'q']) assert.ok(Q.DO_PAR[id]?.[k]?.length, `${id} ${k}`);
  for (const [id, N] of Object.entries(NPCS)) if (!N.ajudante && N.falas) assert.ok(C.PESSOAL[id] || /^(primo|guarda|quirino2)/.test(id), `sem pergunta: ${id}`);
  const suas = [...Object.values(Q.RESPOSTAS), ...Object.values(Q.DEPOIS_DO_PAPO).map((t) => t.slice(1)), ...Object.values(Q.DO_PAR).flatMap((D) => Object.values(D).flat()), ...Q.SAUDACAO, ...Q.PARA_FRASE, ...Q.PARA_PERGUNTA, ...C.FIOS.flatMap((f) => f.r.flatMap((r) => [r.t, ...r.r]))]; for (const t of suas) assert.equal(t.split('|').length, 2, t);
  const voce = [...suas.map((t) => t.split('|')[0]), ...Object.values(C.PESSOAL).flat().flatMap((t) => { const p = t.split('|'); assert.equal(p.length, 4, t); return [p[0], ...p.slice(2).map((s) => s.split('>')[0])]; }), ...Object.values(C.PERGUNTAS).flatMap((q) => q.r.map((t) => { assert.equal(t.split('|').length, 3); return t.split('|')[0]; }))];
  for (const t of voce) assert.ok(!/\b(obrigad[oa]|(estou|fiquei|sou) (muito |tão |um pouco )?(cansad|pront|perdid|preocupad|curios|acordad|casad|apaixonad|nov|velh|sozinh)[oa])\b/i.test(t), t); assert.ok(voce.length > 1700, `${voce.length} respostas`);
});

test('cada morador, loja, casa e missão tem um nome interno só dele', async () => {
  const mods = await Promise.all(['gente_cidades', 'gente_elfos', 'gente_anoes', 'gente_lagartos', 'missoes_lagartos', 'falas_reino_lagarto', 'falas_conversa', 'salas_lagartos', 'salas_elfos', 'salas_anoes', 'gente_uniao', 'missoes_uniao', 'falas_uniao'].map((m) => import(`../src/${m}.js`).catch((e) => { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; return {}; })));
  const donos = {}, ruim = [];
  for (const m of mods) for (const [n, t] of Object.entries(m)) { if (!t || typeof t !== 'object' || Array.isArray(t)) continue; const g = ['NOVOS', 'ELFOS', 'ANOES', 'LAGARTOS', 'VIZINHOS_N', 'UNIAO', 'COROAS'].includes(n) ? 'GENTE' : /_[CEALU]$/.test(n) ? n.slice(0, -2) : null; if (!g || ['RANCOR', 'PORTA', 'CHEGA'].includes(g)) continue; for (const k of Object.keys(t)) { const q = `${g}.${k}`; if (donos[q] && donos[q] !== n) ruim.push(`${q}: ${donos[q]} e ${n}`); donos[q] = n; } }
  assert.deepEqual(ruim, []); assert.ok(Object.keys(donos).length > 300);
});
test('cada chefe larga uma arma e uma peça só dele, e a arma aparece em tudo', async () => { const { IC } = await import('../src/icones.js');
  const chefes = Object.keys(D.INIMIGOS).filter((k) => D.INIMIGOS[k].chefe && D.NOMES_REI[k]); assert.equal(Object.keys(D.LENDARIAS).length, 23); const S = E.novoEstado('A', PADRAO()); S.nivel = 30;
  for (const k of new Set([...chefes, ...Object.values(D.LENDARIAS).map((l) => l.chefe)])) { const a = D.ARMA_DO_CHEFE[k]; if (!D.INIMIGOS[k]?.chefe) assert.fail(k); assert.ok(a, `${k} sem arma`); assert.equal(Object.values(D.ARMADURAS).filter((p) => p.chefe === k).length, 1, `${k} sem peça`); }
  for (const [k, L] of Object.entries(D.LENDARIAS)) { assert.ok(IC[k], k); const w = E.novaArma(L.tipo, 3, 1, null, k), c = E.novaArma(L.tipo, 3, 1); S.armas = [w, c]; S.arma = c.id; const b = E.numeros(S); S.arma = w.id; const n = E.numeros(S); assert.ok(n.atq > b.atq * 1.1, k); assert.ok(E.nomeArma(w).startsWith(L.nome)); assert.ok(E.precoArma(w) > E.precoArma(c)); for (const f in L.f) assert.ok(L.f[f] > 0); }
});
test('troca: só exige moedas quando um lado vale muito mais, e nada some nem se duplica', async () => {
  const R = await import('../src/troca_regras.js'), novo = () => { const S = E.novoEstado('A', PADRAO()); S.mochila = {}; S.ouro = 500; return S; }, of = (o) => R.limpaOferta(o), barato = of({ i: [['pao', 1]] }), w = E.novaArma('martelo', 3, 2, null, 'clava_goblin');
  assert.equal(R.falta(barato, barato), 0); const caro = of({ a: [w] }), f = R.falta(barato, caro); assert.ok(f >= 5 && f <= R.valor(caro) * .11, `${f}`); assert.equal(R.falta(caro, barato), 0); assert.equal(R.pendente(barato, caro), 'eu'); assert.equal(R.pendente(caro, barato), 'ele'); assert.equal(R.pendente(of({ i: [['pao', 1]], o: f }), caro), null); assert.equal(R.pendente(of({}), of({ o: 50 })), 'vazia');
  const A = novo(), B = novo(); A.armas = [w]; B.mochila.pao = 3; const mb = of({ i: [['pao', 2]], o: f }); assert.ok(R.possui(A, caro) && R.possui(B, mb)); R.fecha(A, caro, mb); R.fecha(B, mb, caro); assert.equal(A.armas.length, 0); assert.equal(B.armas[0].lenda, 'clava_goblin'); assert.equal(A.mochila.pao, 2); assert.equal(B.mochila.pao, 1); assert.equal(A.ouro + B.ouro, 1000); assert.equal(B.ouro, 500 - f); assert.ok(!R.possui(A, caro));
  const ruim = of({ i: [['nada', 1], ['pao', -5], ['pao', 3], ['__proto__', 1]], a: [{ tipo: 'canhao' }, { id: 1, tipo: 'espada', tier: 99, q: 'x', runa: 'x', lenda: 'clava_goblin' }], p: [['toString', 1]], o: 1e99 }); assert.deepEqual(ruim.i, [['pao', 1]]); assert.equal(ruim.a[0].lenda, null); assert.ok(ruim.a[0].tier < D.TIERS.length); assert.equal(ruim.p.length, 0); assert.ok(ruim.o <= 1e6); assert.ok(R.linhas(of({ i: Object.keys(D.ITENS).map((k) => [k, 1]) })) <= 8);
  for (const k in D.ITENS) if (['missao', 'especial'].includes(D.ITENS[k].tipo)) assert.ok(!R.trocavel(k), k); A.armas = [w]; A.arma = w.id; assert.ok(!R.possui(A, caro)); assert.equal(R.posses(A).a.length, 0);
});

test('toda arma de chefe tem desenho', async () => { const { ARMA_CHEFE } = await import('../src/armas_chefe.js'); for (const k of Object.keys(D.LENDARIAS)) assert.equal(typeof ARMA_CHEFE[k], 'function', k + ' travaria ao ser equipada'); });

test('a fama corre: o bem feito numa cidade cresce um pouco nas outras, com teto e sem passar por cima do rancor', async () => {
  const M = await import('../src/memoria.js'), S = E.novoEstado('A', PADRAO()); M.mudaRep(S, 'valdoria', 8); assert.deepEqual(M.espalha(S, 'valdoria', 8), []);
  assert.equal(M.rep(S, 'valdoria'), 8); assert.equal(M.rep(S, 'cinzal'), 2); assert.equal(M.rep(S, 'naelis'), 1); assert.equal(M.rep(S, 'ilvaran'), 0); M.espalha(S, 'valdoria', -50); assert.equal(M.rep(S, 'cinzal'), 2);
  let novas = []; for (let i = 0; i < 60; i++) novas.push(...M.espalha(S, 'valdoria', 8)); assert.equal(new Set(novas).size, novas.length); assert.ok(novas.includes('cinzal') && novas.includes('naelis')); assert.equal(M.rep(S, 'cinzal'), M.TETO_NOTICIA); assert.equal(M.rep(S, 'ilvaran'), 0); assert.ok(M.TETO_NOTICIA < 35);
  S.rep.cinzal = 60; M.espalha(S, 'valdoria', 8); assert.equal(M.rep(S, 'cinzal'), 60); for (const c of Object.keys(M.CIDADES)) assert.ok(M.reinoDe(c)); assert.match(M.correu(['cinzal', 'porto']), /Cinzal e Porto Bruma/);
});

test('cada Guilda pede bichos, material e masmorras das terras dela', async () => {
  const { TERRENO, MORA, contratosDoDia } = await import('../src/guilda.js'), { RONDA, NASCE, BOCAS } = await import('../src/lugares.js'), { INIMIGOS } = await import('../src/dados.js');
  for (const k in MORA) for (const t of MORA[k]) assert.ok(INIMIGOS[t], `${k}: ${t}`);
  for (const cid in TERRENO) for (const nivel of [1, 5, 12, 30, 70, 100]) for (let dia = 1; dia < 15; dia++) {
    const l = contratosDoDia({ dia, nivel, contratos: {} }, cid); assert.equal(l.length, 3, `${cid} ${nivel}`); assert.equal(new Set(l.map((q) => q.id)).size, 3);
    for (const q of l) { assert.ok(!/undefined|NaN/.test(JSON.stringify(q)));
      if (q.t === 'matar') { const terra = MORA[q.reg] ? BOCAS[q.reg]?.[0] || { mata: 'estrada', caverna: 'estrada', mina: 'cinzal' }[q.reg] : q.reg; assert.ok(TERRENO[cid].includes(terra), `${cid} manda caçar em ${q.reg}`); assert.ok((MORA[q.reg] || []).includes(q.alvo) || RONDA[q.alvo]?.includes(q.reg)); if (cid === 'ilvaran') assert.ok(!/goblin|bandido|ladrao/.test(q.alvo)); }
      if (q.t === 'entregar') assert.ok(q.alvo === 'couro' || [cid, ...TERRENO[cid]].some((r) => NASCE[q.alvo].includes(r))); } }
});
