// Junta as tabelas do jogo num arquivo só para a wiki. Uso: node ferramentas/wiki/dados.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import * as D from '../../src/dados.js';
import { NPCS } from '../../src/gente_dados.js';
import { TEMAS, TXT_PONTO, NIVEL_ARMA, profArma } from '../../src/progressao.js';
import { MISSOES } from '../../src/missoes.js';
import { PREDIOS, DENTRO } from '../../src/lojas.js';
import { MOVEIS } from '../../src/moveis.js';
import { PLANTAS } from '../../src/regioes.js';
import { ROUPAS } from '../../src/pessoa.js';
import { IC, fotoDe } from '../../src/icones.js';
import { PETS, OVOS, COMIDA, COME_DIA } from '../../src/pets.js';
import { LINHAGENS, NIVEL_ULT } from '../../src/linhagens.js';
import { COMODOS } from '../../src/planta.js';
import { DONS } from '../../src/dons.js';
import { CAMINHOS, DEGRAUS, META } from '../../src/fama.js';
import { PONTOS, AJUDANTES, PRECOS } from '../../src/loja_regras.js';
import { LUGAR } from '../../src/rotina.js';
import { NIVEIS } from '../../src/musculo.js';
import * as A from '../../src/arvore.js';
import * as ICO from '../../src/icones.js';
const REGS = ['barrovelho', 'estrada', 'valdoria', 'cinzal', 'marco', 'porto', 'norte', 'brejo', 'velha', 'campos', 'naelis', 'bosque', 'ilvaran', 'sirelen', 'lethien', 'cinzaflor', 'toldur', 'trovao', 'pico', 'karn', 'brasmund', 'nevrak', 'dhurgan', 'ermo', 'altaneira', 'moinho', 'ruvanel', 'ismirel', 'thalorien', 'ssathra', 'zharuma', 'nasskara', 'ishkar', 'tizzal', 'muzzga', 'izzara', 'savana', 'dunas', 'uniao', 'ilha'];
const mundo = JSON.parse(readFileSync(new URL('./mundo.json', import.meta.url))), versao = JSON.parse(readFileSync(new URL('../../android/versao.json', import.meta.url))).versionName;
const fonte = (f) => readFileSync(new URL('../../src/' + f, import.meta.url), 'utf8');
// o que nasce, brota e aparece nos baús de cada expedição sai do código delas
const tab = (f, re) => Function('return ' + fonte(f).match(re)[1])();
const nasce = tab('regioes.js', /const T1 = (\{.*?\})\[tipo\]/), brota = tab('regioes.js', /const rec = (\{.*?\})\[tipo\]/), bau = tab('main.js', /l = (\{ mata: .*?\})\[this\.exp\.tipo\]/), marmita = tab('conversa.js', /const it = (\{ lirien.*?\})\[id\]/);
for (const [k, e] of Object.entries(mundo.expedicoes)) { nasce[k] = e.bichos; brota[k] = e.nos; }
const uniq = (l) => [...new Set(l)];
const itens = {}; for (const [id, i] of Object.entries(D.ITENS)) itens[id] = { nome: i.nome, tipo: i.tipo, preco: i.preco, desc: i.desc, cai: [], brota: [], vende: [], usa: [], missao: [], gosta: [], bau: [] };
const lista = (c) => Object.entries(c);
for (const [k, e] of Object.entries(D.INIMIGOS)) for (const [i, p, a, b] of e.drops) itens[i].cai.push([k, p, a, b]);
for (const r of REGS) for (const t of uniq(mundo[r].nos.map((n) => n.tipo))) itens[D.NOS[t].item].brota.push([r, mundo[r].nos.filter((n) => n.tipo === t).length]);
for (const [r, l] of Object.entries(brota)) for (const t of uniq(l)) itens[D.NOS[t].item].brota.push([r, Math.round(l.filter((q) => q === t).length / l.length * 100) / 100]);
for (const [r, l] of Object.entries(bau)) for (const i of l) itens[i].bau.push(r);
for (const [k, l] of Object.entries(D.LOJAS)) for (const i of l.vende) itens[i].vende.push([k, Math.max(1, Math.round(D.ITENS[i].preco * 1.35 * (l.desconto || 1)))]);
const nomeForja = (f) => f.nome || (f.peca ? D.ARMADURAS[f.peca].nome : `${D.ARMAS[f.arma].nome} ${D.TIERS[f.tier].nome}`);
for (const f of D.FORJA) for (const [i, n] of lista(f.custo)) itens[i].usa.push([nomeForja(f), n]);
for (const f of D.POCOES) for (const [i, n] of lista(f.custo)) itens[i].usa.push([D.ITENS[f.id].nome, n]);
for (const f of Object.values(D.RUNAS)) for (const [i, n] of lista(f.custo)) itens[i].usa.push([f.nome, n]); for (const [i, n] of lista(D.PO_RUNA.custo)) itens[i].usa.push(['Pó de runa', n]);
for (const [k, N] of Object.entries(NPCS)) if (N.romance) { for (const i of N.gosta) itens[i].gosta.push([k, 14]); for (const i of N.agrada) itens[i].gosta.push([k, 8]); }
const missoes = Object.entries(MISSOES).map(([id, m]) => { for (const [i, n] of lista(m.rec.itens || {})) itens[i]?.missao.push([id, n]); return { id, nome: m.nome, tipo: m.tipo, quem: m.quem, auto: !!m.auto, passos: m.passos.map((p) => p.txt), xp: m.rec.xp || 0, ouro: m.rec.ouro || 0, itens: m.rec.itens || {}, amigo: m.rec.amigo || null, dom: m.rec.dom || null, ajuda: !!m.rec.ajuda }; });
const inimigos = {}; for (const [k, e] of Object.entries(D.INIMIGOS)) inimigos[k] = { nome: e.nome, vida: e.vida, dano: e.dano, xp: e.xp, ouro: e.ouro, drops: e.drops, chefe: !!e.chefe, titulo: e.titulo, chama: e.chama, ia: e.ia, onde: uniq([...REGS.filter((r) => mundo[r].grupos.some((g) => g.tipos.includes(k))), ...Object.keys(nasce).filter((r) => nasce[r].includes(k) || D.NOMES_REI[k] === r)]) };
/* quem só vive em masmorra larga menos: a wiki mostra a chance de verdade */
for (const [k, e] of Object.entries(inimigos)) if (e.onde.length && e.onde.every((r) => D.EXPED[r])) { e.drops = e.drops.map(([i, p, a, b]) => [i, Math.round(p * D.RARO * 100) / 100, a, b]); for (const [i, p] of e.drops) { const c = itens[i].cai.find((q) => q[0] === k); if (c) c[1] = p; } }
const gente = {}; for (const [k, N] of Object.entries(NPCS)) if (N.ap && k !== 'guarda2') gente[k] = { nome: N.nome, papel: N.papel, falas: N.falas.slice(0, 2), romance: !!N.romance, gosta: N.gosta, agrada: N.agrada, pedido: N.pedido, predio: DENTRO[k] || null, noite: !!N.noite, loja: N.loja || null, reg: LUGAR[k] || null };
const roupas = Object.fromEntries(Object.entries(D.ROUPA_LOJA).map(([k, l]) => [k, { nome: l.nome, itens: Object.entries(l.precos).flatMap(([p, o]) => Object.entries(o).map(([q, v]) => [ROUPAS[p][q], v])) }]));
const casas = Object.fromEntries(Object.entries(D.CASAS).map(([k, c]) => { const p = mundo[c.lugar].casas.find((q) => q.id === k); return [k, { ...c, l: PLANTAS[k].l, p: PLANTAS[k].p, obra: PLANTAS[k].obra || {}, x: p.x, z: p.z }]; }));
const moveis = Object.values(MOVEIS).map((m) => ({ nome: m.nome, preco: m.preco, de: m.de || null, uso: m.uso ? m.uso[1] : null }));
const armas = Object.fromEntries(Object.entries(D.ARMAS).map(([k, a]) => [k, { nome: a.nome, dano: a.dano, tempo: a.tempo, desc: a.desc }]));
const divina = D.FORJA_DIVINA.map((f) => ({ arma: f.arma, tier: f.tier, peca: f.peca, custo: f.custo })), forja = D.FORJA.map((f) => ({ nome: nomeForja(f), arma: f.arma, tier: f.tier, peca: f.peca, picareta: f.picareta, desc: f.desc, prof: f.prof, custo: f.custo }));
const habs = Object.fromEntries(Object.entries(D.HABS).map(([e, o]) => [e, Object.fromEntries(Object.entries(o).map(([l, q]) => [l, q.map((h) => ({ nome: h.nome, desc: h.desc, custo: h.custo, cd: h.cd }))]))]));
const arvore = { estilos: Object.fromEntries(Object.entries(A.ARVORES).map(([e, o]) => [e, Object.fromEntries(Object.entries(o).map(([l, q]) => [l, q.map((h) => ({ id: h.id, ramo: h.ramo, fila: h.fila, nome: h.nome, desc: h.desc, custo: h.custo, cd: h.cd, passiva: !!h.passiva, nivel: h.nivel || 0, max: h.max, pede: h.pede }))]))])), ramos: Object.fromEntries(Object.entries(A.RAMOS).map(([k, r]) => [k, r.nome])), variantes: A.VARIANTES, vagas: A.NIVEIS_VAGA, nivelVar: A.NIVEL_VAR, gastoVar: A.GASTO_VAR, nivelSup: A.NIVEL_SUP, gastoSup: A.GASTO_SUP, max: A.MAX, forca: A.FORCA, rapido: A.RAPIDO, recomeca: A.RECOMECA, preco: [A.precoRecomeco({ nivel: 10 }), A.precoRecomeco({ nivel: 30 })] }, melhores = JSON.parse(readFileSync(new URL('./melhores.json', import.meta.url)));
const pets = Object.fromEntries(Object.entries(PETS).map(([k, p]) => [k, { nome: p.nome, desc: p.desc, f: p.f, monta: p.monta || 0, voa: !!p.voa, luta: p.luta || null, cores: p.cores.map((c) => c[0]), ovos: Object.entries(OVOS).filter(([, o]) => o.chance[k]).map(([o, q]) => [o, q.chance[k] / Object.values(q.chance).reduce((a, b) => a + b, 0)]) }]));
const usados = {}; for (const k of [...TEMAS.map((t) => t.ic), ...Object.keys(itens), ...Object.keys(armas), ...Object.keys(D.ARMADURAS), ...Object.keys(D.LENDARIAS), ...Object.keys(armas).flatMap((a) => D.TIERS.map((_, i) => `${a}_${i}`)), 'picareta', 'ouro', 'coracao', 'casa', 'bau', 'fogo', 'agua', 'terra', 'vento']) if (fotoDe(k)) usados[k] = `<image href="img/ic-${fotoDe(k)}.webp" width="24" height="24"/>`; else if (IC[k]) usados[k] = IC[k];
const profs = Object.values(D.PROFS).map((p) => ({ nome: p.nome, como: p.como, b1: p.bonus(1), b5: p.bonus(5) }));
const linhagens = Object.fromEntries(Object.entries(LINHAGENS).map(([t, l]) => [t, Object.entries(l).map(([k, q]) => ({ k, nome: q.nome, desc: q.desc, ult: { nome: q.ult.nome, desc: q.ult.desc, cd: q.ult.cd } }))]));
const fama = Object.values(CAMINHOS).map((c) => ({ nome: c.nome, como: c.como, titulos: c.titulos.slice(1) }));
const progresso = { temas: TEMAS.map(({ k, ic, nome, txt, l }) => ({ k, ic, nome, txt, l })), pontos: Object.entries(TXT_PONTO).map(([k, t]) => [D.ATRIB[k].nome, t]), armas: D.TIERS.map((t, i) => ({ nome: t.nome, mult: t.mult, nivel: NIVEL_ARMA[i], preco: i < 3 ? t.preco : 0, prof: profArma(i) })), xp: [1, 2, 5, 10, 15, 20, 30, 40].map((n) => [n, D.xpNivel(n)]) };
const dados = { versao, progresso, arvore, melhores, linhagens, nivelUlt: NIVEL_ULT, comodos: Object.fromEntries(Object.entries(COMODOS).map(([k, c]) => [k, { nome: c.nome, desc: c.desc }])), receitas: D.RECEITAS, dons: DONS, fama, famaGrau: DEGRAUS, famaMeta: META, lojaPropria: Object.values(PONTOS), ajudantes: Object.values(AJUDANTES), lojaPreco: PRECOS, corpo: NIVEIS, itens, inimigos, armas, tiers: D.TIERS, quali: D.QUALI, runas: D.RUNAS, armaduras: D.ARMADURAS, lendarias: D.LENDARIAS, escala: Array.from({ length: D.NIVEL_MAX }, (_, i) => { const e = D.escala(i + 1); return [e.vida, e.dano, e.xp].map((v) => Math.round(v * 100) / 100); }), multLenda: D.MULT_LENDA, conjuntos: D.CONJUNTOS, lugares: D.LUGARES, forja, divina, pocoes: D.POCOES, habs, estilo: D.ESTILO, elem: D.ELEM, niveisHab: D.NIVEIS_HAB, nos: D.NOS, exped: D.EXPED, nivelReg: D.NIVEL_REGIAO, fundura: D.FUNDURA, escada: D.ESCADA, bau, brota, profs, lojas: D.LOJAS, roupas, casas, moveis, pets, ovos: OVOS, comida: COMIDA, comeDia: COME_DIA, bauArma: D.BAU_ARMA, gente, marmita, predios: Object.fromEntries(Object.entries(PREDIOS).filter(([, p]) => p.dono).map(([k, p]) => [k, { nome: p.nome, reg: p.reg, dono: p.dono }])), missoes, festas: D.FESTAS, rangos: D.RANGOS, precos: { mapa: D.PRECO_MAPA, bussola: D.PRECO_BUSSOLA, sela: D.PRECO_SELA, carroca: D.PRECO_CARROCA, cavalo: D.PRECO_CAVALO }, mundo, ic: usados };
writeFileSync(new URL('../../wiki/dados.js', import.meta.url), '// Gerado por ferramentas/wiki/dados.mjs a partir do código do jogo. Não edite à mão.\nwindow.D = {\n' + Object.entries(dados).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n};\n');
const orfaos = Object.entries(itens).filter(([, i]) => i.tipo === 'material' && !i.cai.length && !i.brota.length && !i.vende.length).map(([k]) => k); console.log('itens', Object.keys(itens).length, 'missoes', missoes.length, 'sem origem', orfaos, bau, brota, nasce, marmita, 'sem ícone', Object.keys(itens).filter((k) => !IC[k]), Object.keys(D.ARMADURAS).filter((k) => !IC[k]));
