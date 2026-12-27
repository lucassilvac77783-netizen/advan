// Músculo: cresce com treino, trabalho pesado e comida. Só diminui se a pessoa quiser.
import { clamp, R } from './util.js';

/** quanto cada raça ganha com o mesmo esforço: todo mundo chega lá, uns demoram mais */
export const RITMO = { humano: 1, anao: 1.15, elfo: .6, lagarto: .6 };
/** o corpo rende menos a cada série do mesmo dia */
export const CANSACO = [1, .8, .5, .2, .05];
export const NIVEIS = [[0, 'Corpo de sempre'], [20, 'Firme'], [45, 'Definido'], [70, 'Forte'], [95, 'Muralha']];
export const nivelCorpo = (S) => NIVEIS.findLastIndex(([v]) => (S.musc || 0) >= v);
export const forcaCorpo = (S) => (S.musc || 0) / 100;
const hoje = (S) => { if (!S.treino || S.treino.dia !== S.dia) S.treino = { dia: S.dia, series: 0, obra: 0 }; return S.treino; };
export const series = (S) => (S.treino?.dia === S.dia ? S.treino.series : 0);
const dobro = (S) => (S.flags.nutrido === S.dia ? 2 : 1);
function soma(S, n) { const a = S.musc || 0, na = nivelCorpo(S); S.musc = clamp(a + n, 0, 100); S.muscDia = S.dia; const nb = nivelCorpo(S); return { ganho: S.musc - a, subiu: nb > na ? NIVEIS[nb][1] : null }; }
/** uma série inteira. feitas de 0 a 1; junto: tem gente boa contando com você */
export function treinou(S, feitas, junto = false) { const t = hoje(S), c = CANSACO[Math.min(t.series, CANSACO.length - 1)]; t.series++; return soma(S, 2.6 * clamp(feitas, 0, 1) * c * (RITMO[S.ap.raca] || 1) * dobro(S) * (junto ? 1.25 : 1)); }
/** picareta, machado e martelo também contam, com limite por dia */
export function trabalhou(S, n = .1) { const t = hoje(S), q = Math.min(n, Math.max(0, 1.2 - t.obra)); if (!q) return null; t.obra += q; return soma(S, q * (RITMO[S.ap.raca] || 1) * dobro(S)); }
/** parado há mais de três dias: só perde se a pessoa deixou */
export function descansou(S) { if (!S.muscPerde || !S.musc || S.dia - (S.muscDia ?? S.dia) <= 3) return false; S.musc = Math.max(0, S.musc - 1.5); return true; }
/** leva o músculo para a aparência, em degraus pequenos. Devolve true se o corpo mudou */
export function aplica(S) { if (S.muscFixo) return false; const v = Math.round((S.musc || 0) / 5) / 20; if ((S.ap.musculo || 0) === v) return false; S.ap.musculo = v; return true; }

/* ---------- uma série: o peso sobe e desce, aperte lá em cima ---------- */
export const novaSerie = (r = R, total = 8) => ({ t: 0, k: 0, dir: 1, vel: .95, rep: 0, boas: 0, total, faixa: [.74, .97], usou: false, fim: false, r });
export function passoSerie(e, dt, aperta = false) {
  if (e.fim) return null; let o = null; if (aperta && !e.usou) { e.usou = true; if (e.k >= e.faixa[0] && e.k <= e.faixa[1]) { o = 'boa'; e.boas++; e.dir = -1; } else o = 'erro'; }
  e.k += e.dir * e.vel * (e.dir < 0 ? 1.5 : 1) * dt; if (e.k >= 1) { e.k = 1; e.dir = -1; } if (e.k <= 0) { e.k = 0; if (e.dir < 0) { if (!e.usou && !o) o = 'passou'; e.rep++; e.usou = false; e.dir = 1; e.vel = Math.min(1.5, e.vel + .06); const a = .56 + e.r() * .26; e.faixa = [a, a + Math.max(.14, .23 - e.rep * .012)]; if (e.rep >= e.total) e.fim = true; } }
  return o;
}
