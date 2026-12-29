// O que o mundo lembra de você: visitas, façanhas que correm de boca em boca e a reputação em cada cidade.
import { desconto } from './espera_regras.js';
import { precoDaCupula } from './cupula.js';
import { NPCS } from './gente_dados.js';
import { LUGAR } from './rotina.js';
import { hostil } from './gente_elfos.js';
import { NOTICIA } from './falas_23.js';
import { PETS, petAtivo } from './pets.js';
import * as F from './falas.js';
import { titulo } from './fama.js';
import { semRepetir as de } from './memfala.js';
import { R, clamp } from './util.js';

export const CIDADES = { barrovelho: 'Barrovelho', valdoria: 'Valdória', cinzal: 'Cinzal', marco: 'Marco Partido', porto: 'Porto Bruma', naelis: 'Naelis', ilvaran: 'Ilvaran', sirelen: 'Sirelen', lethien: 'Lethien', cinzaflor: 'Cinzaflor', toldur: 'Toldur', karn: 'Karn Dhur', brasmund: 'Brasmund', nevrak: 'Nevrak', dhurgan: 'Dhurgan', ssathra: 'Ssathra', zharuma: 'Zharuma', nasskara: 'Nasskara', ishkar: 'Ishkar', tizzal: 'Tizzal', muzzga: 'Muzzga', izzara: 'Izzara', altaneira: 'Altaneira', uniao: 'Cidade da União', moinho: 'Moinho Claro', ruvanel: 'Ruvanel', ismirel: 'Ismirel', thalorien: 'Thalorien' };
const VELHOS = new Set(['velho1', 'thrain', 'otavio', 'zulmira', 'winifred', 'aurelio', 'baltazar', 'teodoro']);
export const racaDe = (id) => NPCS[id]?.ap?.raca || 'humano';
export const primeiroNome = (n = '') => n.replace(/^(Sr\.|Sra\.|Srta\.|Mestre|Mestra|Madame|Princesa|Dr\.|Dra\.) /, '').split(' ')[0];

/* ---------- reputação: -100 a 100, uma por cidade ---------- */
export const rep = (S, c) => S.rep?.[c] || 0;
const DEGRAU = [[-45, 'Malvisto'], [-12, 'Suspeito'], [12, 'Desconhecido'], [35, 'Conhecido'], [70, 'Querido'], [1e9, 'Orgulho da cidade']];
export const degrau = (v) => DEGRAU.findIndex(([a]) => v < a); export const nomeRep = (v) => DEGRAU[degrau(v)][1];
/** devolve o nome novo se mudou de degrau */
export function mudaRep(S, c, n) { if (!CIDADES[c]) return null; S.rep ||= {}; const a = rep(S, c), b = (S.rep[c] = clamp(a + n, -100, 100)); return degrau(a) !== degrau(b) ? nomeRep(b) : null; }
/** de que povo é cada cidade: a notícia corre mais dentro do mesmo reino */
const REINO = { elfo: 'naelis ilvaran sirelen lethien cinzaflor ruvanel ismirel thalorien', anao: 'toldur karn brasmund nevrak dhurgan', lagarto: 'ssathra zharuma nasskara ishkar tizzal muzzga izzara' };
export const reinoDe = (c) => Object.keys(REINO).find((k) => REINO[k].split(' ').includes(c)) || (c === 'uniao' ? 'uniao' : 'humano');
/** só de ouvir falar ninguém passa disto: para ser querido (e para os reis chamarem) é preciso aparecer e ajudar */
export const TETO_NOTICIA = 30;
/** o bem que você faz num lugar vira notícia nos outros: um quarto no mesmo reino, um oitavo no resto. Quem guarda rancor não muda de ideia por boato.
 *  Devolve as cidades em que você acabou de ficar conhecido */
export function espalha(S, de, n) {
  const l = []; if (!(n > 0)) return l; S.rep ||= {}; const casa = CIDADES[de] ? reinoDe(de) : null;
  for (const c of Object.keys(CIDADES)) { const a = rep(S, c); if (c === de || a >= TETO_NOTICIA || hostil(S, c) || (c === 'marco' && !S.feitas.ponte && a < 0)) continue; const b = (S.rep[c] = Math.min(TETO_NOTICIA, a + n * (reinoDe(c) === casa ? .25 : .125))); if (degrau(a) < 3 && degrau(b) === 3) l.push(c); }
  return l;
}
/** o aviso de que a notícia chegou */
export const correu = (l) => { const n = l.map((c) => CIDADES[c]), onde = n.length > 3 ? `${n.length} cidades` : n.length > 1 ? `${n.slice(0, -1).join(', ')} e ${n.at(-1)}` : n[0]; return de(NOTICIA).replace('{onde}', onde); };
/** a cidade onde você está, mesmo dentro de casa ou de loja */
export const cidadeDe = (J) => (CIDADES[J.reg.id] ? J.reg.id : CIDADES[J.S.regiao] ? J.S.regiao : null);
/** até 10% a menos para quem é querido, até 10% a mais para quem é malvisto, e 3% para freguês antigo */
export const fatorPreco = (S, id) => (hostil(S, LUGAR[id]) && id !== 'lisbe' ? 1.35 : 1) * (1 - clamp(rep(S, LUGAR[id]) / 100, -1, 1) * .1) * ((S.mem?.[id]?.n || 0) >= 10 ? .97 : 1) * precoDaCupula(S, LUGAR[id]) * desconto(S);

/* ---------- fama: o quanto o seu nome assusta ou anima quem nunca viu você ---------- */
export function fama(S) { const dr = S.pets.filter((p) => /^(dragao|wyvern|terrestre)$/.test(p.tipo)).length, ch = ['rei_goblin', 'corvo', 'cervo', 'golem_rei'].filter((k) => S.venceu[k]).length; const p = S.nivel / 9 + dr * .5 + ch * .55 + (S.flags.selo ? .5 : 0); return p < 1.3 ? 0 : p < 2.4 ? 1 : p < 4 ? 2 : 3; }

/* ---------- façanhas ---------- */
export function fato(S, k, reg) { if (!FATO_OK(k)) return; S.fatos = (S.fatos || []).filter((f) => f.k !== k && S.dia - f.d < 14); S.fatos.push({ k, d: S.dia, reg: reg || S.regiao }); if (S.fatos.length > 16) S.fatos.shift(); for (const m of Object.values(S.mem || {})) if (m.c) m.c = m.c.filter((q) => q !== k); }
const FATO_OK = (k) => !!F.FATOS[k];
const sabe = (S, f, c) => S.dia - f.d >= (f.reg === c || !CIDADES[f.reg] ? 1 : 2);

/* ---------- visitas ---------- */
export const memoria = (S, id) => ((S.mem ||= {})[id] ||= { n: 0, u: 0, c: [] });
/** conta um dia de visita. Devolve quantos dias fazia que não aparecia */
export function visita(S, id) { const m = memoria(S, id); if (m.u === S.dia) return 0; const some = m.u ? S.dia - m.u : 0; m.n++; m.u = S.dia; return some; }

export function troca(J, t, mais = {}) { const S = J.S, p = petAtivo(S), D = { nome: S.nome, par: S.conjuge ? primeiroNome(NPCS[S.conjuge].nome) : '', pet: p?.nome || '', especie: p ? PETS[p.tipo].nome.toLowerCase() : '', titulo: titulo(S) || S.nome, ...mais }; return t.replace(/\{(\w+)\}/g, (_, k) => D[k] ?? ''); }
const novo = (m, l) => (m.f = de(l));

/** a frase de abertura: do mais importante para o mais comum */
export function abertura(J, id, N, base, sumiu) {
  const S = J.S, m = memoria(S, id), c = LUGAR[id] || cidadeDe(J), v = rep(S, c), T = (t, x) => troca(J, t, x);
  if (sumiu >= 8 && S.conjuge !== id) return T(de(F.SUMIU), { d: sumiu }); const q = [4, 10, 25].indexOf(m.n); if (q >= 0 && !(m.m || []).includes(q)) { (m.m ||= []).push(q); return T((F.FREGUES[id] || F.FREGUES._)[q]); }
  const f = (S.fatos || []).find((g) => sabe(S, g, c) && !m.c?.includes(g.k) && !(g.k === 'casou' && S.conjuge === id)); if (f && R() < .75) { (m.c ||= []).push(f.k); return T(de(F.FATOS[f.k])); }
  if (v <= -12 && !N.romance && R() < .7) return novo(m, F.FRIO); const r = R(), p = petAtivo(S), perto = p && J.monta?.M;
  if (S.conjuge && S.conjuge !== id && r < .14) { const a = racaDe(S.conjuge), eu = racaDe(id), minha = S.ap?.raca || 'humano'; return T(novo(m, a === minha ? F.CASAL.igual : eu !== 'humano' && eu === a ? F.CASAL.povo[a] : VELHOS.has(id) ? F.CASAL.velho : F.CASAL.novo)); }
  if (perto && r < .24) return T(novo(m, F.BICHO[/^(dragao|wyvern|terrestre)$/.test(p.tipo) ? 'grande' : 'pequeno'])); if (v >= 35 && r < .34) return T(novo(m, F.QUERIDO)); if (titulo(S) && r < .44) return T(novo(m, F.PELO_TITULO)); const cl = J.amb?.chuva > .3 ? 'chuva' : S.hora >= 21 || S.hora < 4 ? 'noite' : S.hora < 6.5 ? 'cedo' : null; if (cl && r < .42) return novo(m, F.CLIMA[cl]);
  return T(novo(m, [...base, ...(F.MAIS[id] || [])]));
}
