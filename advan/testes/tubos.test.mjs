// Um tubo que dá meia-volta entre dois anéis se estrangula no meio: era o "pescoço cortado" dos dragões.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const cx = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : cx, apply: () => cx, set: () => true }); globalThis.document ??= { createElement: () => ({ getContext: () => cx, style: {}, width: 1, height: 1 }) };
const { mecha } = await import('../src/geo.js');
const torce = (g, seg, nl) => { const p = g.p, v = (i, j) => [0, 1, 2].map((k) => p[(i * nl + j) * 3 + k]), meio = (i) => [0, 1, 2].map((k) => { let s = 0; for (let j = 0; j < nl; j++) s += v(i, j)[k]; return s / nl; }); let pior = 1; for (let i = 0; i < seg; i++) { const a = meio(i), b = meio(i + 1); for (let j = 0; j < nl; j++) { const x = v(i, j).map((n, k) => n - a[k]), y = v(i + 1, j).map((n, k) => n - b[k]); pior = Math.min(pior, x.reduce((s, n, k) => s + n * y[k], 0) / (Math.hypot(...x) * Math.hypot(...y) || 1)); } } return pior; };
test('o pescoço de nenhum dragão se torce', () => {
  const s = readFileSync(new URL('../src/dragoes.js', import.meta.url), 'utf8'), l = [...s.matchAll(/(?:quatro|dois)\('(\w+)'.*?pesc: (\[\[.*?\]\]), pr: (\[.*?\])/g)]; assert.equal(l.length, 12);
  const ruins = l.map(([, n, p, r]) => { const P = JSON.parse(p.replace(/(?<![\d])\./g, '0.')), [r1] = JSON.parse(r.replace(/(?<![\d])\./g, '0.')); return [n, torce(mecha(P.map(([y, z]) => [0, y, z]), r1, r1, { ponta: .6, barriga: 0, lados: 12, seg: 12 }), 12, 12)]; }).filter(([, d]) => d < .5).map(([n]) => n);
  assert.deepEqual(ruins, []);
});
