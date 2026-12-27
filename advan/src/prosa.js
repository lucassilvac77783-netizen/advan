// "Conversar": você pergunta, a pessoa conta e dá para continuar no assunto. Ela também pergunta e lembra do que você disse.
import { PESSOAL, PERGUNTAS } from './falas_conversa.js';
import { gostar } from './estado.js';
import { memoria, troca } from './memoria.js';
import { saudar } from './balao.js';
import { semRepetir as de } from './memfala.js';
import { R } from './util.js';

/** o que dá para perguntar a esta pessoa */
export const doPessoal = (id) => PESSOAL[id] || (/^(primo|quirino2)/.test(id) ? PESSOAL._primo : /^guarda/.test(id) ? PESSOAL._guarda : []);
/** o que ela lembra da sua resposta de outro dia. Uma vez só */
export function lembra(S, id) { const m = S.mem?.[id], q = m?.r; if (!q || q.d >= S.dia || !PERGUNTAS[q.k]) return null; delete m.r; return PERGUNTAS[q.k].r[q.i].split('|')[2]; }

async function pergunta(J, g, N, id) {
  const S = J.S, m = memoria(S, id), feitas = (S.flags.feitas_a_voce ||= []), l = Object.keys(PERGUNTAS).filter((k) => !m.p?.includes(k)), novas = l.filter((k) => !feitas.includes(k)), k = R.de(novas.length ? novas : l.length ? l : Object.keys(PERGUNTAS)), Q = PERGUNTAS[k], par = Q.r.map((t) => t.split('|'));
  const i = await J.ui.fala(N, [Q.t], par.map((p, n) => ({ v: n, t: p[0] }))); if (i == null) return; (m.p ||= []).push(k); if (!novas.length) feitas.length = 0; feitas.push(k); m.r = { k, i, d: S.dia }; S.flags['perg_' + id] = S.dia; gostar(S, id, 2); g.P.expressao('feliz'); await J.ui.fala(N, [par[i][1]]);
}

export async function prosa(J, g, N, id, noticia) {
  const S = J.S, ui = J.ui, ditas = new Set(), l = doPessoal(id).map((t) => t.split('|')), fala = (t) => ui.fala(N, [saudar(troca(J, t), S.hora)]); let vez = 0, contou = false;
  if (S.flags['prosa_' + id] !== S.dia) { S.flags['prosa_' + id] = S.dia; gostar(S, id, 1); }
  while (true) {
    const m = memoria(S, id), op = [...l].sort((a, b) => !!m.q?.includes(a[0]) - !!m.q?.includes(b[0])).filter((p) => !ditas.has(p)).slice(0, 3).map((p) => ({ v: p, t: p[0] })); if (!contou && noticia(J).length) op.push({ v: 'nova', t: 'O que se fala por aí?' }); if (S.flags['perg_' + id] !== S.dia) op.push({ v: 'eu', t: 'Pergunte algo para mim' }); if (!op.length) { await fala(de(['Por hoje você já sabe tudo de mim. Amanhã eu invento mais.', 'Acabaram as minhas histórias. Volte outro dia, que eu vou viver mais algumas.'])); return; }
    op.push({ v: null, t: 'Falar de outra coisa' }); const e = await ui.fala(N, [vez++ ? de(['O que mais?', 'Pode perguntar.', 'E então?', 'Ainda tenho tempo.']) : de(['Conversar? Puxe uma cadeira. Ou finja que tem uma.', 'Diga. Estou escutando.', 'Claro. O que você quer saber?', 'Um dedo de prosa sempre cabe.'])], op); if (!e) return;
    if (e === 'nova') { contou = true; await fala(de(noticia(J))); continue; } if (e === 'eu') { await pergunta(J, g, N, id); continue; }
    ditas.add(e); if (!m.q?.includes(e[0])) (m.q ||= []).push(e[0]); const seg = e.slice(2).map((t) => t.split('>')), c = await ui.fala(N, [saudar(e[1], S.hora)], [...seg.map((q, n) => ({ v: n + 1, t: q[0] })), { v: null, t: 'Entendi' }]); if (c) await fala(seg[c - 1][1]);
  }
}
