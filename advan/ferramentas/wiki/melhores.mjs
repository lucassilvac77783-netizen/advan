// Procura o melhor equipamento testando todas as misturas de peças com as contas do próprio jogo (numeros, habilidades, mana, crítico).
// Demora mais de um minuto: grava melhores.json, que o dados.mjs lê. Uso: node ferramentas/wiki/melhores.mjs
// Conta: uma luta de 60 s contra dois inimigos do mesmo nível. Nota = dano por segundo x quanto a pessoa aguenta, com pesos.
import { writeFileSync } from 'node:fs';
import * as D from '../../src/dados.js';
import { novoEstado, numeros } from '../../src/estado.js';
import { ARVORES, comPontos } from '../../src/arvore.js';
import { LUGAR } from '../../src/rotina.js';
const SL = Object.keys(D.LUGARES), LUTA = 60, ALVOS = 2, BATE = 26;
export const FASES = [{ k: 'cedo', nome: 'Começo', nivel: 8, tier: 1, q: 0, conj: ['couro', 'lobo', 'ferro', 'noturna', 'escama'], txt: 'peças baratas, até umas 750 moedas o conjunto' }, { k: 'meio', nome: 'Meio', nivel: 18, tier: 2, q: 1, conj: ['couro', 'lobo', 'ferro', 'noturna', 'escama', 'elfica', 'aco', 'runica'], txt: 'peças de loja de cidade grande e de baú de masmorra' }, { k: 'fim', nome: 'Fim', nivel: 35, tier: 4, q: 3, conj: Object.keys(D.CONJUNTOS).filter((c) => c !== 'lenda'), txt: 'tudo o que se compra, se forja ou sai de baú' }, { k: 'chefes', nome: 'Com as peças de chefe', nivel: 35, tier: 4, q: 3, conj: Object.keys(D.CONJUNTOS).filter((c) => c !== 'lenda'), lendas: true, txt: 'com as quatro peças que só os chefes guardam' }];
/** pontos de atributo: metade no que dá dano, o resto em vida e um pouco de agilidade */
function base(est, elem, arma, F) {
  const S = novoEstado('x', {}), p = 4 * Math.min(100, F.nivel), tiro = arma === 'cajado'; S.nivel = F.nivel; S.estilo = est; S.elem = elem; S.armas = [{ id: 'a', tipo: arma, tier: F.tier, q: F.q }]; S.arma = 'a'; S.pets = []; S.pet = null; S.musc = 0;
  const forca = est === 'interna' ? (tiro ? .35 : .5) : tiro ? 0 : .25, mana = est === 'externa' ? (tiro ? .55 : .35) : tiro ? .25 : .1, agil = arma === 'manopla' ? .12 : .05; S.at = { forca: Math.round(S.at.forca + p * forca), mana: Math.round(S.at.mana + p * mana), agil: Math.round(S.at.agil + p * agil), vigor: Math.round(S.at.vigor + p * (1 - forca - mana - agil)) }; S.hab = null; return S;
}
const dq = (d, s) => d + (s ? d * .16 * s / .5 : 0); // golpe mais a queimadura dele
/** dano somado de um uso, em vezes o ataque das habilidades */
function dano(h) {
  let t = 0; for (const s of h.passos) { const d = s.dano || 0, q = s.queima > 0 ? Math.min(s.queima, 4) : 0; switch (s.tipo) {
    case 'cone': case 'nova': case 'estouro': case 'sol': t += dq(d, q) * ALVOS * (h.id === 'fila' ? .35 : 1); break; case 'dash': t += d * 1.3; break; case 'golpes': t += d * s.n; break; case 'giro': t += d * s.dur / s.tick * ALVOS * .8; break;
    case 'proj': t += (s.explode || s.perfura ? dq(d, q) * ALVOS * .8 : d) * (s.n > 1 ? s.n * .6 : 1); break; case 'zona': t += d * s.dur / s.tick * ALVOS * (s.segue ? .5 : .55) * (s.aqui ? .35 : 1); break; case 'muro': t += d * s.dur / s.tick * ALVOS * .35; break; case 'chuva': case 'colunas': t += dq(d, q) * s.n * ALVOS * .55; break; }
    if (s.deixa) t += s.deixa.dano * s.deixa.dur / s.deixa.tick * ALVOS * .5; } return t;
}
function habilidades(est, elem, F) {
  const l = ARVORES[est][elem]; if (!l) return D.HABS[est][elem].filter((_, i) => F.nivel >= D.NIVEIS_HAB[i]); const n = F.nivel >= 20 ? 5 : F.nivel >= 10 ? 4 : 3, r = F.nivel >= 30 ? 3 : F.nivel >= 15 ? 2 : 1, pode = l.filter((q) => !q.passiva && (['magma', 'explosao'].includes(q.ramo) ? F.nivel >= 30 && q.ramo === 'magma' : q.ramo !== 'supremo') && (F.nivel >= 6 || !q.nivel)).map((q) => comPontos(q, r)); return pode.sort((a, b) => valor(b) - valor(a)).slice(0, n);
}
const valor = (h) => dano(h) / h.cd + (h.passos.some((s) => s.tipo === 'buff') ? 1.2 : 0);
export function avalia(S, H, runa) {
  const pega = () => numeros(S); S.armas[0].runa = runa; const N = pega(); let mana = N.manaMax + N.regenM * LUTA, D1 = 0, cura = 0, bd = 0, bv = 0, bdef = 0, tempo = 0;
  for (const h of [...H].sort((a, b) => valor(b) * b.cd / b.custo - valor(a) * a.cd / a.custo)) { const usos = Math.min(Math.floor(LUTA / (h.cd * N.cd)) + 1, mana / h.custo); mana -= usos * h.custo; tempo += usos * (h.trava || .45); D1 += dano(h) * usos * N.hab; for (const s of h.passos) { const k = Math.min(1, usos * (s.dur || 0) / LUTA); if (s.tipo === 'buff') { bd += (s.dano || 0) * k; bv += (s.vatq || 0) * k; bdef += (s.def || 0) * k; if (s.regen) cura += N.vidaMax * s.regen * s.dur * usos; } if (s.tipo === 'cura' || s.tipo === 'escudo') cura += N.vidaMax * s.qt * usos; if (s.cura) cura += N.vidaMax * s.cura * s.dur / s.tick * usos * .7; } }
  const sofre = 1 - N.def, cr = 1 + Math.min(1, N.crit) * .8, m = N.A.mult.reduce((a, b) => a + b, 0) / N.A.mult.length, juntos = N.A.tiro ? 1 : N.A.ang > 1.2 ? 1.5 : 1.2, sec = Math.max(0, LUTA - tempo) / LUTA * (N.A.tiro ? .9 : .75), rf = runa === 'fogo' ? 1.18 : 1;
  const bas = N.atq * m / N.tempo * (1 + bv) * juntos * sec * cr * rf * (1 + bd), hab = D1 / LUTA * cr * (1 + bd * .8), leva = BATE * (1 + .09 * S.nivel) * (N.A.tiro ? .6 : 1), dps = bas + hab + leva * sofre * N.b.espinho; const chega = sofre * (1 - Math.min(.7, bdef)), vida = (N.vidaMax + Math.min(cura + (runa === 'agua' ? Math.min(bas * .02, N.vidaMax * D.ROUBO_MAX) * LUTA : 0), leva * LUTA * chega)) / chega; // não dá para curar mais do que se apanhou
  return { dps, vida, bas, hab, vel: N.vel };
}
/** a: peso do dano. Correr mais conta um pouco para os dois lados */
const nota = (r, a) => Math.pow(r.dps, a) * Math.pow(r.vida, 1 - a) * Math.pow(r.vel / 5.3, .35);
const ops = (F) => SL.map((s) => Object.keys(D.ARMADURAS).filter((k) => { const A = D.ARMADURAS[k]; return A.lugar === s && (F.conj.includes(A.conj) || F.lendas && D.LENDAS.has(A.conj)); }));
/** a melhor mistura de quatro peças para este jeito de jogar */
export function melhor(est, elem, arma, F, a, so) {
  const S = base(est, elem, arma, F), H = habilidades(est, elem, F), O = so ? ops({ ...F, conj: so, lendas: false }) : ops(F); let b = null; S.armaduras = {}; for (const l of O) for (const k of l) S.armaduras[k] = F.q; const runas = F.nivel >= 12 ? Object.keys(D.RUNAS) : [null];
  const prova = (v) => { for (let i = 0; i < 4; i++) S.veste[SL[i]] = v[i]; for (const runa of runas) { const r = avalia(S, H, runa), n = nota(r, a); if (!b || n > b.n * 1.0005) b = { n, v: [...v], runa, dps: r.dps, vida: r.vida, bas: r.bas, hab: r.hab }; } };
  for (const e of O[0]) for (const p of O[1]) for (const c of O[2]) for (const g of O[3]) prova([e, p, c, g]); return { ...b, arma, est, elem, habs: H.map((h) => h.nome) };
}
const REINO = { humano: ['barrovelho', 'valdoria', 'cinzal', 'marco', 'porto', 'altaneira', 'moinho'], elfo: ['naelis', 'ilvaran', 'sirelen', 'lethien', 'cinzaflor', 'ruvanel', 'ismirel', 'thalorien'], anao: ['toldur', 'karn', 'brasmund', 'nevrak', 'dhurgan'], lagarto: ['ssathra', 'zharuma', 'nasskara', 'ishkar', 'tizzal', 'muzzga', 'izzara'] };
const limpa = (r) => ({ arma: r.arma, runa: r.runa, pecas: r.v, dps: Math.round(r.dps), vida: Math.round(r.vida), habs: r.habs });
export function melhores() {
  const armas = Object.keys(D.ARMAS), out = { fases: FASES.map(({ k, nome, nivel, txt, tier }) => ({ k, nome, nivel, txt, arma: D.TIERS[tier].nome })), elemento: {}, estilo: {}, raca: {} }, G = (F, e, l, w, a) => melhor(e, l, w, F, a);
  for (const est of ['interna', 'externa']) { out.elemento[est] = {}; for (const l of Object.keys(D.ELEM)) out.elemento[est][l] = Object.fromEntries(FASES.map((F) => { const t = armas.map((w) => G(F, est, l, w, .55)).sort((a, b) => b.n - a.n); return [F.k, { ...limpa(t[0]), perto: t.slice(1).filter((q) => q.n > t[0].n * .93).map((q) => q.arma) }]; })); }
  const JEITO = { ataque: ['Bater forte', .8], meio: ['Equilíbrio', .55], aguenta: ['Aguentar', .25] }; for (const w of armas) out.estilo[w] = Object.fromEntries(Object.entries(JEITO).map(([k, [nome, a]]) => { const F = FASES[2], t = ['interna', 'externa'].flatMap((e) => Object.keys(D.ELEM).map((l) => G(F, e, l, w, a))).sort((x, y) => y.n - x.n)[0]; return [k, { nome, est: t.est, elem: t.elem, ...limpa(t) }]; }));
  for (const [r, regs] of Object.entries(REINO)) { const lojas = Object.entries(D.LOJAS).filter(([k, l]) => l.armaduras && regs.includes(LUGAR[k])), tem = [...new Set(lojas.flatMap(([, l]) => l.armaduras))]; out.raca[r] = { conj: tem, lojas: lojas.map(([k, l]) => [k, l.armaduras]), fases: Object.fromEntries(FASES.slice(0, 3).map((F) => { const so = F.k === 'fim' ? tem : tem.filter((c) => F.conj.includes(c)), m = (e) => limpa(['interna', 'externa'].includes(e) ? armas.map((w) => ['fogo', 'agua', 'terra', 'vento'].map((l) => melhor(e, l, w, F, .55, so)).sort((x, y) => y.n - x.n)[0]).sort((x, y) => y.n - x.n)[0] : null); return [F.k, { interna: m('interna'), externa: m('externa') }]; })) }; }
  return out;
}
if (process.argv[1]?.endsWith('melhores.mjs')) { console.time('t'); const m = melhores(); writeFileSync(new URL('./melhores.json', import.meta.url), JSON.stringify(m)); const nm = (r) => `${r.arma}+${r.runa} [${r.pecas.map((k) => k.split('_')[1])}] ${r.dps}/${r.vida}`; for (const e in m.elemento) for (const l in m.elemento[e]) for (const f in m.elemento[e][l]) console.log(e, l, f, nm(m.elemento[e][l][f])); for (const w in m.estilo) for (const k in m.estilo[w]) console.log(w, k, m.estilo[w][k].est, m.estilo[w][k].elem, nm(m.estilo[w][k])); for (const r in m.raca) { console.log(r, m.raca[r].conj.join()); for (const f in m.raca[r].fases) console.log(' ', f, nm(m.raca[r].fases[f].interna), '|', nm(m.raca[r].fases[f].externa)); } console.timeEnd('t'); }
