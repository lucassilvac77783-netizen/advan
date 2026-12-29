// quanto dura cada pedaço da montagem de uma região: um pedaço comprido é um tranco na viagem
import { OBRA } from '../src/regioes.js';
import { cascaDe } from '../src/terra.js';
window.passos = (id, k = 6) => { const g = id[0] === '~' ? cascaDe(id.slice(1)) : OBRA[id](), l = []; let q, n = 0; do { const t = performance.now(); q = g.next(); l.push([performance.now() - t, n++]); } while (!q.done); const s = l.reduce((a, b) => a + b[0], 0); l.sort((a, b) => b[0] - a[0]); return { total: Math.round(s), n, piores: l.slice(0, k).map(([d, i]) => `${d.toFixed(1)}ms no ${i}`) }; };
window.ate = (id, n) => { const g = OBRA[id](); for (let i = 0; i < n; i++) g.next(); window.G = g; }; window.um = () => { window.G.next(); };
window.IDS = Object.keys(OBRA);
