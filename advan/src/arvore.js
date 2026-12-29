// Árvore de habilidades: um ponto por nível, três ramos, duas variações e um golpe supremo.
// O elemento que ainda não tem árvore continua com as três habilidades de dados.js, e os pontos ficam guardados.
import { ELEM, HABS, NIVEIS_HAB } from './dados.js';
import { NIVEL_VAR, GASTO_VAR, gastos, prontoVar } from './arvore_base.js';
export { NIVEL_VAR, GASTO_VAR, gastos, prontoVar };

/** variações do elemento: cor própria, mas contam como o elemento de onde vieram */
export const VARIANTES = {
  magma: { nome: 'Magma', mae: 'fogo', cor: '#ff4a1c', luz: '#ffb347', mestre: 'haldor', onde: 'em Karn Dhur', missao: 'mestre_magma', lema: 'Pesado e lento. Gruda no chão e não larga.' },
  explosao: { nome: 'Explosão', mae: 'fogo', cor: '#ffb52e', luz: '#fff3c4', mestre: 'runa', onde: 'em Brasmund', missao: 'mestre_explosao', lema: 'Curta e bruta. Acerta tudo de uma vez.' },
  sol: { nome: 'Sol', mae: 'fogo', cor: '#ffd24a', luz: '#fffbe0' },
};
export const COR_EL = { ...ELEM, ...VARIANTES };
export const maeDe = (el) => VARIANTES[el]?.mae || el;
/** a forma da partícula de cada elemento */
export const FORMA_EL = { terra: 2, fogo: 0, agua: 4, vento: 3, magma: 2, explosao: 1, sol: 1 };

export const RAMOS = { ataque: { nome: 'Ataque', ic: 'espada' }, controle: { nome: 'Controle', ic: 'hb_corrente' }, corpo: { nome: 'Corpo', ic: 'escudo' } };
export const NIVEL_SUP = 40, GASTO_SUP = 5, MAX = 3, NIVEIS_VAGA = [1, 1, 1, 10, 20];
/** quem ajuda a recomeçar a árvore: os mestres e quem despertou a sua mana */
export const RECOMECA = ['zulmira', 'nimuel', 'skapti', 'haldor', 'runa'];

const h = (id, ramo, nome, desc, custo, cd, anim, passos, x = {}) => ({ id, ramo, nome, desc, custo, cd, anim, passos, ...x });
const sempre = (id, ramo, nome, desc, f, x = {}) => ({ id, ramo, nome, desc, f, passiva: true, ...x });
const antiga = (est, i, id, ramo, x = {}) => ({ ...HABS[est].fogo[i], id, ramo, antiga: i, ...x });
const rastro = (z, n, dur) => Array.from({ length: n }, (_, i) => ({ t: .03 + i / (n - 1) * dur, tipo: 'zona', aqui: true, ...z }));

export const ARVORES = {
  externa: { fogo: [
    antiga('externa', 0, 'bola', 'raiz'),
    h('dupla', 'ataque', 'Bola Dupla', 'Duas bolas menores que viram atrás do inimigo.', 18, 6, 'lanca', [.12, .3].map((t) => ({ t, tipo: 'proj', vel: 16, dano: 1.3, tam: .34, explode: 2.2, queima: 3, persegue: 4 }))),
    h('lanca', 'ataque', 'Lança Ardente', 'Um risco de fogo que atravessa quem estiver na frente.', 22, 9, 'lanca', [{ t: .2, tipo: 'proj', vel: 27, dano: 2.8, tam: .5, perfura: 9, queima: 4, empurra: 3 }]),
    antiga('externa', 2, 'chuva', 'ataque', { nivel: 6 }),
    antiga('externa', 1, 'tapete', 'controle'),
    h('muro', 'controle', 'Muro de Fogo', 'Ergue uma parede de chamas à sua frente. Quem tenta passar queima e recua.', 24, 13, 'conjurar', [{ t: .3, tipo: 'muro', n: 5, d: 4, passo: 1.9, raio: 1.5, dur: 6, tick: .45, dano: .5, queima: 2, empurra: 3 }]),
    h('roda', 'controle', 'Roda de Fogo', 'Um redemoinho de brasas que puxa os inimigos para o meio.', 30, 16, 'conjurar', [{ t: .3, tipo: 'zona', noAlvo: true, raio: 4, dur: 3.2, tick: .3, dano: .44, puxa: 7, queima: 2, visual: 'tornado' }], { nivel: 6 }),
    h('escudo', 'corpo', 'Escudo de Brasa', 'Segura dano igual a 22% da sua vida e empurra quem está colado.', 22, 16, 'poder', [{ t: .2, tipo: 'escudo', qt: .22, dur: 9 }, { t: .2, tipo: 'nova', raio: 3.2, dano: 1, empurra: 7, queima: 2 }]),
    h('passo', 'corpo', 'Passo em Chamas', 'Avança depressa e deixa um rastro que queima.', 18, 9, 'corte1', [{ t: 0, tipo: 'dash', dist: 7.5, dur: .24, dano: .8, raio: 1.5 }, ...rastro({ raio: 1.5, dur: 3, tick: .5, dano: .3, queima: 1.5 }, 4, .24)]),
    sempre('teimosa', 'corpo', 'Brasa Teimosa', 'O que você queima continua queimando mais forte, e a mana volta mais rápido.', { brasa: .3, regen: .06 }, { nivel: 6 }),
    h('poca', 'magma', 'Poça de Magma', 'O chão vira magma debaixo do alvo. Queima muito e prende o passo.', 30, 14, 'conjurar', [{ t: .3, tipo: 'zona', noAlvo: true, raio: 4.2, dur: 7, tick: .5, dano: .66, queima: 3, lento: 1.4 }]),
    h('rocha', 'magma', 'Rocha Derretida', 'Uma pedra em brasa, lenta e pesada, que estoura e deixa uma poça.', 32, 12, 'lanca', [{ t: .22, tipo: 'proj', vel: 12, dano: 3.4, tam: .78, explode: 3.6, queima: 4, empurra: 5, visual: 'magma', deixa: { raio: 2.6, dur: 4, tick: .5, dano: .36, lento: 1, queima: 2 } }]),
    h('erupcao', 'magma', 'Erupção', 'Seis colunas de magma sobem debaixo dos inimigos e os atordoam.', 42, 20, 'bater', [{ t: .3, tipo: 'colunas', n: 6, cada: .22, raio: 2.6, dano: 1.9, queima: 3, atordoa: .8 }]),
    h('estalo', 'explosao', 'Estalo', 'O ar explode em cima do alvo, sem dar tempo de desviar.', 20, 6, 'lanca', [{ t: .14, tipo: 'estouro', noAlvo: true, d: 4, raio: 3.2, dano: 2.5, atordoa: .5, empurra: 6 }]),
    h('fila', 'explosao', 'Fila de Estouros', 'Cinco explosões em linha, uma atrás da outra.', 32, 13, 'conjurar', [0, 1, 2, 3, 4].map((i) => ({ t: .2 + i * .11, tipo: 'estouro', d: 2.4 + i * 2.1, raio: 2.4, dano: 1.9, queima: 1, empurra: 5, preso: true }))),
    sempre('polvora', 'explosao', 'Pólvora no Ar', 'Inimigo que cai explode e machuca os outros em volta.', { estouro: .4 }),
    h('supremo', 'supremo', 'Sol de Bolso', 'Um sol pequeno cai do céu. O chão continua queimando depois.', 60, 60, 'conjurar', [{ t: .35, tipo: 'sol', raio: 8, dano: 9, queima: 6, empurra: 8, atordoa: 1, deixa: { raio: 6, dur: 5, tick: .5, dano: .55, queima: 3 } }], { el: 'sol' }),
  ] },
  interna: { fogo: [
    antiga('interna', 0, 'punho', 'raiz'),
    h('arco', 'ataque', 'Arco em Chamas', 'Um golpe largo que varre tudo à sua frente.', 20, 7, 'corte2', [{ t: .14, tipo: 'cone', raio: 4.6, ang: 2.1, dano: 2.3, queima: 4, empurra: 4 }]),
    h('socos', 'ataque', 'Socos em Brasa', 'Sete golpes seguidos em quem estiver perto.', 26, 12, 'soco1', [{ t: 0, tipo: 'golpes', n: 7, cada: .12, raio: 3.4, dano: .82, queima: 2 }], { trava: .9 }),
    antiga('interna', 2, 'coracao', 'ataque', { nivel: 6 }),
    h('pisao', 'controle', 'Pisão em Brasa', 'Atordoa em volta e deixa o chão queimando.', 22, 11, 'bater', [{ t: .3, tipo: 'nova', raio: 4.4, dano: 1.4, atordoa: 1, queima: 2 }, { t: .32, tipo: 'zona', aqui: true, raio: 3.6, dur: 4, tick: .5, dano: .28, queima: 1.5 }]),
    h('corrente', 'controle', 'Corrente Quente', 'Gira e puxa os inimigos para perto do seu punho.', 24, 13, 'girar', [{ t: 0, tipo: 'giro', dur: 1.3, raio: 5.4, tick: .24, dano: .42, puxa: 6, queima: 2 }], { trava: 1.3 }),
    h('grito', 'controle', 'Grito de Cinza', 'Joga todos para longe e deixa os passos deles pesados.', 28, 17, 'poder', [{ t: .35, tipo: 'nova', raio: 7, dano: 1.8, lento: 4, empurra: 11 }], { nivel: 6 }),
    antiga('interna', 1, 'sangue', 'corpo'),
    h('pele', 'corpo', 'Pele de Brasa', 'Por 8 segundos recebe 40% menos dano, e quem bate em você se queima.', 24, 18, 'poder', [{ t: .25, tipo: 'buff', nome: 'pele', dur: 8, def: .4, espinho: .5 }]),
    sempre('folego', 'corpo', 'Fôlego de Forja', 'O seu fogo aquece o corpo todo: mais vida e mais dano, sempre.', { vida: .05, dano: .03 }, { nivel: 6 }),
    h('derretido', 'magma', 'Soco Derretido', 'Avança e larga magma no lugar do golpe.', 28, 10, 'soco1', [{ t: 0, tipo: 'dash', dist: 3.4, dur: .16, dano: 0 }, { t: .17, tipo: 'cone', raio: 3.8, ang: 1.6, dano: 2.8, queima: 4, empurra: 3 }, { t: .2, tipo: 'zona', d: 1.8, raio: 2.8, dur: 4, tick: .5, dano: .34, lento: 1, queima: 2 }]),
    h('lava', 'magma', 'Passo de Lava', 'Atravessa os inimigos e deixa um rio de lava para trás.', 26, 12, 'corte1', [{ t: 0, tipo: 'dash', dist: 9, dur: .3, dano: 1.4, raio: 1.7 }, ...rastro({ raio: 1.8, dur: 4.5, tick: .5, dano: .26, lento: 1.2, queima: 2 }, 5, .3)]),
    h('montanha', 'magma', 'Montanha Acesa', 'Salta, cai com tudo e abre um vulcão no chão.', 44, 20, 'bater', [{ t: 0, tipo: 'dash', dist: 5.5, dur: .5, pulo: 3.4, dano: 0 }, { t: .5, tipo: 'nova', raio: 6.4, dano: 4.2, atordoa: 1.2, empurra: 4 }, { t: .52, tipo: 'zona', aqui: true, raio: 5, dur: 5, tick: .5, dano: .46, lento: 1.2, queima: 3 }]),
    h('soco_estouro', 'explosao', 'Soco Estouro', 'O punho explode ao encostar.', 22, 7, 'soco1', [{ t: 0, tipo: 'dash', dist: 3.4, dur: .15, dano: 0 }, { t: .16, tipo: 'estouro', d: 1.6, raio: 3.1, dano: 2.7, atordoa: .6, empurra: 8 }]),
    h('salto', 'explosao', 'Salto Estourado', 'Uma explosão joga você para a frente e outra recebe quem está lá.', 32, 13, 'bater', [{ t: 0, tipo: 'nova', raio: 3.2, dano: 1.3, empurra: 6 }, { t: .02, tipo: 'dash', dist: 7, dur: .42, pulo: 2.6, dano: 0 }, { t: .45, tipo: 'nova', raio: 4.4, dano: 2.7, atordoa: .7, empurra: 7 }]),
    sempre('polvora', 'explosao', 'Pólvora nos Ossos', 'Inimigo que cai explode e machuca os outros em volta.', { estouro: .4 }),
    h('supremo', 'supremo', 'Coração de Estrela', 'Você vira um sol: explode, bate mais forte e queima quem chega perto por 8 segundos.', 60, 60, 'poder', [{ t: .3, tipo: 'buff', nome: 'estrela', dur: 8, dano: .3, def: .3, queima: true }, { t: .8, tipo: 'nova', raio: 8.5, dano: 7.5, queima: 6, empurra: 9, atordoa: 1 }, { t: .85, tipo: 'zona', segue: true, raio: 4.4, dur: 7.2, tick: .5, dano: .4, queima: 2 }], { el: 'sol' }),
  ] },
};
for (const e of Object.values(ARVORES)) for (const l of Object.values(e)) for (const q of l) { const i = l.filter((o) => o.ramo === q.ramo).indexOf(q); q.fila = i; q.max = q.ramo === 'supremo' ? 1 : MAX; q.el ||= VARIANTES[q.ramo] ? q.ramo : undefined; q.pede = q.ramo === 'raiz' || q.ramo === 'supremo' ? null : i ? l.filter((o) => o.ramo === q.ramo)[i - 1].id : VARIANTES[q.ramo] ? null : l[0].id; }

export const arvoreDe = (S) => ARVORES[S.estilo]?.[S.elem] || null;
export const pontosEm = (S, id) => S.hab?.n?.[id] || 0;
/** um ponto por nível: o que sobra é o nível menos o que já foi gasto */
export const livres = (S) => (S.estilo ? Math.max(0, S.nivel - gastos(S)) : 0);
export const vagas = (S) => NIVEIS_VAGA.filter((n) => S.nivel >= n).length;
export const temMestre = (S, v) => !!S.flags?.[VARIANTES[v].missao];

/** por que este ponto ainda não pode ser gasto. null: pode */
export function trava(S, q) {
  const l = arvoreDe(S), n = pontosEm(S, q.id); if (n >= q.max) return 'Já está no máximo'; const V = VARIANTES[q.ramo];
  if (V && !temMestre(S, q.ramo)) return S.nivel < NIVEL_VAR ? `Pede nível ${NIVEL_VAR}` : gastos(S) < GASTO_VAR ? `Pede ${GASTO_VAR} pontos gastos na árvore. Você gastou ${gastos(S)}` : `Aprenda com ${V.mestre === 'haldor' ? 'Haldor' : 'Runa'}, ${V.onde}`;
  if (q.ramo === 'supremo') { if (S.nivel < NIVEL_SUP) return `Pede nível ${NIVEL_SUP}`; if (!Object.keys(VARIANTES).some((v) => l.filter((o) => o.ramo === v).reduce((a, o) => a + pontosEm(S, o.id), 0) >= GASTO_SUP)) return `Pede ${GASTO_SUP} pontos em uma variação`; }
  if (q.nivel && S.nivel < q.nivel) return `Pede nível ${q.nivel}`; if (q.pede && !pontosEm(S, q.pede)) return `Aprenda antes: ${l.find((o) => o.id === q.pede).nome}`; return livres(S) ? null : 'Sem pontos. Você ganha um por nível';
}
/** gasta um ponto. habilidade nova entra sozinha no espaço vazio */
export function aprender(S, id) { const q = arvoreDe(S)?.find((o) => o.id === id); if (!q || trava(S, q)) return false; S.hab.n[id] = pontosEm(S, id) + 1; if (S.hab.n[id] === 1 && !q.passiva) { const u = S.hab.usa, i = Array.from({ length: vagas(S) }, (_, k) => k).find((k) => !u[k]); if (i != null) u[i] = id; } return true; }
/** põe a habilidade no espaço i; se ela já estava em outro, os dois trocam. sem id, esvazia */
export function levar(S, id, i) { if (i < 0 || i >= vagas(S)) return false; const u = S.hab.usa; if (!id) { u[i] = null; return true; } const q = arvoreDe(S).find((o) => o.id === id); if (!q || q.passiva || !pontosEm(S, id)) return false; const a = u.indexOf(id); if (a >= 0) u[a] = u[i] || null; u[i] = id; return true; }
export const precoRecomeco = (S) => 50 + 10 * S.nivel;
export function recomecar(S) { const r = arvoreDe(S)?.[0]; if (!r) return false; S.hab = { n: { [r.id]: 1 }, usa: [r.id, null, null, null, null] }; return true; }
/** primeira vez: a raiz vem junto com a mana. save antigo mantém as três que já usava */
export function arrumaHab(S, velho) {
  const l = arvoreDe(S); if (!l) { S.hab = null; return; } if (!S.hab?.n || !S.hab.n[l[0].id]) { recomecar(S); if (velho) for (const q of l) if (q.antiga > 0 && S.nivel >= NIVEIS_HAB[q.antiga]) { S.hab.n[q.id] = 1; S.hab.usa[q.antiga] = q.id; } }
  for (const k of Object.keys(S.hab.n)) { const q = l.find((o) => o.id === k); if (!q || !(S.hab.n[k] > 0)) delete S.hab.n[k]; else S.hab.n[k] = Math.min(q.max, Math.floor(S.hab.n[k])); } if (gastos(S) > S.nivel) recomecar(S); const u = Array.isArray(S.hab.usa) ? S.hab.usa : []; S.hab.usa = NIVEIS_VAGA.map((n, i) => (S.hab.n[u[i]] && S.nivel >= n && u.indexOf(u[i]) === i ? u[i] : null));
}

export const FORCA = .15, RAPIDO = .06;
/** a habilidade com r pontos: mais efeito e menos espera */
export function comPontos(q, r = 1) {
  if (q.passiva) { const f = {}; for (const [k, v] of Object.entries(q.f)) f[k] = v * r; return { ...q, f }; } if (r <= 1) return q; const k = 1 + FORCA * (r - 1), m = (s) => { const o = { ...s }; if (o.dano) o.dano *= k; if (o.qt) o.qt *= k; if (s.tipo === 'buff') { for (const c of ['vel', 'vatq', 'espinho']) if (o[c]) o[c] *= k; if (o.def) o.def = Math.min(.8, o.def * k); } if (o.deixa) o.deixa = m(o.deixa); return o; };
  return { ...q, cd: Math.round(q.cd * (1 - RAPIDO * (r - 1)) * 10) / 10, passos: q.passos.map(m) };
}
/** bônus das que ficam sempre ligadas */
export function passivas(S) { const f = {}; for (const q of arvoreDe(S) || []) if (q.passiva && pontosEm(S, q.id)) for (const [k, v] of Object.entries(q.f)) f[k] = (f[k] || 0) + v * pontosEm(S, q.id); return f; }
/** o que está nos botões */
export function habsAbertas(S) {
  if (!S.estilo) return []; const l = arvoreDe(S); if (!l || !S.hab) return HABS[S.estilo][S.elem].map((q, i) => ({ ...q, i, aberta: S.nivel >= NIVEIS_HAB[i], nivel: NIVEIS_HAB[i] }));
  return Array.from({ length: vagas(S) }, (_, i) => { const q = l.find((o) => o.id === S.hab.usa[i]); return q ? { ...comPontos(q, pontosEm(S, q.id)), i, aberta: true } : { nome: 'Espaço vazio', vazia: true, i, aberta: false, custo: 0, cd: 1, passos: [] }; });
}
