// Quantos bichos cada terra precisa ter: o bastante para fechar num dia só o maior contrato que a Guilda pede ali.
import { INIMIGOS } from './dados.js';
import { RONDA, TERRAS } from './lugares.js';
import { sorte } from './util.js';

/** o maior número que um contrato pede deste bicho (guilda.js, matar) */
export const PEDE = (t) => (INIMIGOS[t].xp >= 34 ? 4 : 7);
export const noite = (h) => h >= 20.5 || h < 4.5;
/** há bando vivo desses por aqui, agora? */
export const temBicho = (reg, alvos, S) => (reg.grupos || []).some((g) => g.tipos.some((t) => alvos.includes(t)) && !(g.volta > S.dia) && (!g.noite || noite(S.hora)));
export const conta = (gs, t, escuro) => gs.reduce((n, g) => n + (!!g.noite === escuro ? g.tipos.filter((q) => q === t).length : 0), 0);

/** acrescenta bandos até bastar. Só no fim da obra, com sorteio próprio: nada do que já estava no lugar muda, e dois amigos veem os mesmos bandos */
export function* reforca(R) {
  const G = R.grupos, terra = TERRAS[R.id]; if (!G?.length || !terra) return R;
  const r = sorte([...R.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 77)), W = terra.l / 2 - 18, D = terra.p / 2 - 16, meio = Math.min(...G.map((g) => Math.hypot(g.x, g.z)));
  const serve = (x, z, sep) => {
    if (Math.abs(x) > W || Math.abs(z) > D || R.salvo(x, z) || R.salvo(x + 14, z) || R.salvo(x - 14, z) || R.salvo(x, z + 14) || R.salvo(x, z - 14) || Math.hypot(x, z) < meio * .8) return false;
    if (R.dvia && R.dvia(x, z) < 11 || R.ocupado(x, z, 2) || R.inter.some((i) => Math.hypot(i.x - x, i.z - z) < 18)) return false;
    const y = R.alt(x, z); for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (Math.abs(R.alt(x + a, z + b) - y) > 2.4 || R.rio && R.rio(x + a, z + b) < 1) return false;
    return !G.some((g) => Math.hypot(g.x - x, g.z - z) < sep);
  };
  for (const t of Object.keys(RONDA)) {
    if (!RONDA[t].includes(R.id)) continue; const escuro = !conta(G, t, false) && !!conta(G, t, true);
    for (let falta = PEDE(t) - conta(G, t, escuro); falta > 0;) {
      const n = Math.min(falta, INIMIGOS[t].xp >= 34 || /arco|besta/.test(t) ? 2 : 3); let ok = false;
      for (const sep of [30, 24, 19, 14]) { for (let k = 0; k < 160 && !ok; k++) { const x = r.entre(-W, W), z = r.entre(-D, D); if (serve(x, z, sep)) { G.push({ x, z, tipos: Array(n).fill(t), ...(escuro ? { noite: true } : {}) }); ok = true; } } if (ok) break; }
      if (!ok) break; falta -= n; yield;
    }
    // terra apertada: os que faltam entram nos bandos que já existem, até cinco em cada
    for (let falta = PEDE(t) - conta(G, t, escuro); falta > 0; falta--) {
      const g = G.filter((q) => q.tipos.length < 5 && !!q.noite === escuro).sort((a, b) => b.tipos.includes(t) - a.tipos.includes(t) || a.tipos.length - b.tipos.length)[0]; if (!g) break; g.tipos = [...g.tipos, t];
    }
  }
  return R;
}
