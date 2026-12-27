// A Cúpula Real Internacional: a pauta de cada dia, os debates montados na hora e o que cada decisão muda no mundo. Só contas, sem tela.
import { JEITO, APARTE, DUELO, FECHO, BOBOS, PAUTAS, LEITURA, BOATO, INDIRETA, DISFARCE } from './falas_cupula.js';
import { sorte } from './util.js';

export const ABRE = 13, FECHA = 20, REIS = ['u_edmar', 'u_celestine', 'u_vaelorn', 'u_ithil', 'u_hjalmar', 'u_thyra', 'u_asmira', 'u_rashid'];
export const POVO_REI = { u_edmar: 'humano', u_celestine: 'humano', u_vaelorn: 'elfo', u_ithil: 'elfo', u_hjalmar: 'anao', u_thyra: 'anao', u_asmira: 'lagarto', u_rashid: 'lagarto' };
const POVOS = ['humano', 'elfo', 'anao', 'lagarto'], casal = (p) => REIS.filter((k) => POVO_REI[k] === p);
export const emSessao = (h) => h >= ABRE && h < FECHA;
const estado = (S) => (S.cupula ||= { dia: S.dia - 1, vale: [], voz: null });
const embaralha = (r, l) => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };

/** a pauta séria de um dia. Todas passam antes de alguma se repetir */
export const pautaDoDia = (d) => { const n = PAUTAS.length, volta = Math.floor(d / n), l = embaralha(sorte(volta * 7717 + 41), PAUTAS); return l[((d % n) + n) % n]; };
/** quem está de que lado: 0 defende a, 1 defende b. A opinião do jogador puxa quem estava em cima do muro */
export function lados(d, voz = null) { const r = sorte(d * 4409 + 7), L = Object.fromEntries(POVOS.map((p) => [p, r() < .5 ? 0 : 1])), muro = r.de(POVOS); if (voz != null) { L[muro] = voz; if (POVOS.filter((p) => L[p] === voz).length < 2) L[POVOS.find((p) => L[p] !== voz)] = voz; } return L; }
export function resultado(d, voz = null) { const L = lados(d, voz), b = POVOS.filter((p) => L[p]).length; return b === 2 ? voz ?? (d % 2) : b > 2 ? 1 : 0; }

/** fecha a pauta de um dia e põe a decisão para valer */
export function decide(S, d = S.dia) { const C = estado(S); if (C.dia >= d) return null; const P = pautaDoDia(d), v = resultado(d, C.voz?.d === d ? C.voz.v : null), o = v ? P.b : P.a, q = { id: P.id, v, d, ate: d + o.ef.dias }; C.dia = d; C.vale = C.vale.filter((w) => w.ate >= S.dia && w.id !== P.id); if (q.ate >= S.dia) C.vale.push(q); return q; }
/** o que ficou decidido sem o jogador ver. Só começa quando ele conhece a cidade */
export function emDia(S) { if (!S.visitou?.uniao) return []; const C = estado(S), ate = S.hora >= FECHA ? S.dia : S.dia - 1, l = []; C.dia = Math.max(C.dia, S.dia - 6); while (C.dia < ate) { const q = decide(S, C.dia + 1); if (q) l.push(q); } C.vale = C.vale.filter((w) => w.ate >= S.dia); return l; }
const POR_ID = Object.fromEntries(PAUTAS.map((p) => [p.id, p]));
export const efeito = (q) => POR_ID[q.id][q.v ? 'b' : 'a'];
export const valendo = (S) => (S.cupula?.vale || []).filter((q) => POR_ID[q.id] && q.ate >= S.dia).map((q) => ({ ...q, ...efeito(q), tema: POR_ID[q.id].tema }));
/** quanto a Cúpula mexeu no preço de uma cidade */
export const precoDaCupula = (S, cidade) => valendo(S).reduce((k, { ef }) => k * (ef.preco?.includes(cidade) ? ef.k : ef.rota?.includes(cidade) ? .9 : 1), 1);
export const rotaAberta = (S, a, b) => valendo(S).some(({ ef }) => ef.rota?.includes(a) && ef.rota.includes(b) && a !== b);
/** serviços pagos pelos reis: aparecem no quadro de toda Guilda */
export const ordens = (S) => valendo(S).filter((q) => q.ef.missao).map((q) => ({ id: `cup${q.d}`, d: q.d, ...q.ef.missao, pego: !!q.pego }));
export const pegouOrdem = (S, d) => { const q = S.cupula?.vale.find((w) => w.d === d); if (q) q.pego = true; };
export const opinou = (S) => S.cupula?.voz?.d === S.dia, jaDecidiu = (S) => (S.cupula?.dia ?? -1) >= S.dia;
export function opina(S, v) { if (jaDecidiu(S) || opinou(S)) return false; estado(S).voz = { d: S.dia, v }; return true; }
/** uma linha de boato sobre algo que está valendo */
export function boato(S, r, nomes) { const l = valendo(S); if (!l.length) return null; const q = r.de(l), k = q.ef.rota ? 'rota' : q.ef.missao ? 'missao' : q.ef.k > 1 ? 'caro' : 'preco', c = (q.ef.rota || q.ef.preco || []).map((id) => nomes[id]); return r.de(BOATO[k]).replace('{l}', c.length > 1 ? `${c.slice(0, -1).join(', ')} e ${c.at(-1)}` : c[0] || ''); }

/* ---------- a conversa ---------- */
/** uma conversa inteira: lista de { q: quem, t: fala }. Assunto bobo, alfinetada ou a pauta do dia. segredo: os reis ainda escondem do jogador que há terra depois do mar */
export function conversa(semente, { seria = null, voz = null, segredo = false, aberta = false } = {}) {
  const r = sorte(semente >>> 0), l = [], poe = (q, t) => l.push({ q, t }), aparte = (menos) => { if (r() < .42) { const q = r.de(REIS.filter((k) => !menos.includes(k))); poe(q, r.de(APARTE[q])); } };
  const fala = (q, t) => poe(q, r() < .45 ? `${r.de(JEITO[q])} ${t}` : t);
  if (seria != null) {
    const P = pautaDoDia(seria), L = lados(seria, voz); poe('orlando', `Pauta de hoje: ${P.tema.toLowerCase()}.`); const ab = r.de(REIS); poe(ab, P.abre);
    for (const p of embaralha(r, POVOS)) { const q = r.de(casal(p).filter((k) => k !== l.at(-1).q)); fala(q, P[p][L[p]]); aparte([q]); }
    if (aberta) { poe('orlando', 'O púlpito está aberto ao público. A votação sai até as vinte.'); return l; }
    const v = resultado(seria, voz), o = v ? P.b : P.a; poe('orlando', r.de(LEITURA).replace('{n}', o.nome)); return l;
  }
  if (segredo && r() < .16) { const f = r.de(INDIRETA); for (let i = 0; i < f.length; i += 2) l.push({ q: f[i], t: f[i + 1], segredo: true }); if (r() < .6) poe('orlando', r.de(DISFARCE)); return l; }
  if (r() < .22) { const [a, s, b, t] = r.de(DUELO); poe(a, s); poe(b, t); aparte([a, b]); return l; }
  const T = r.de(BOBOS), ab = r.de(REIS); poe(ab, T.abre); for (const p of embaralha(r, POVOS).slice(0, r() < .3 ? 3 : 4)) { const q = r.de(casal(p).filter((k) => k !== l.at(-1).q)); fala(q, r.de(T[p])); aparte([q]); }
  poe(r() < .6 ? 'orlando' : r.de(REIS.filter((k) => k !== l.at(-1).q)), r.de(FECHO)); return l;
}
/** quantas conversas bobas diferentes existem, contando assunto, quem fala e o que diz */
export const quantas = () => BOBOS.length * 8 * 24 * 2 ** 4 * 2 ** 4 * FECHO.length;
