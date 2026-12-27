import test from 'node:test'; import assert from 'node:assert/strict'; import { atender, limpa, naMemoria } from '../servidor/sala.mjs';
const faz = (b, t = 0) => async (q) => { const r = await atender(q, b, t); return [r.status, r.corpo]; };
test('sala: um aparelho acha o outro pelo código', async () => {
  const b = naMemoria(), f = faz(b), [, s] = await f({ a: 'abre' }); assert.match(s.codigo, /^[2-9A-HJKMNP-Z]{6}$/);
  const [, e] = await f({ a: 'entra', codigo: s.codigo, oferta: 'oi' }); assert.equal((await f({ a: 'resposta', codigo: s.codigo, visita: e.visita }))[1].resposta, null);
  const [, w] = await f({ a: 'espera', codigo: s.codigo, chave: s.chave }); assert.deepEqual(w.pedidos, [{ visita: e.visita, oferta: 'oi' }]);
  assert.equal((await f({ a: 'responde', codigo: s.codigo, chave: s.chave, visita: e.visita, resposta: 'olá' }))[0], 200); assert.equal((await f({ a: 'resposta', codigo: s.codigo, visita: e.visita }))[1].resposta, 'olá');
  assert.equal((await f({ a: 'espera', codigo: s.codigo, chave: s.chave }))[1].pedidos.length, 0); await f({ a: 'fecha', codigo: s.codigo, chave: s.chave }); assert.equal(b.m.size, 0);
});
test('sala: recusa curioso, código vencido, exagero e lixo', async () => {
  const b = naMemoria(), f = faz(b), [, s] = await f({ a: 'abre' }); for (const a of ['espera', 'responde', 'fecha']) assert.equal((await f({ a, codigo: s.codigo, chave: 'x' }))[0], 403);
  assert.equal((await faz(b, 21 * 60e3)({ a: 'entra', codigo: s.codigo, oferta: 'oi' }))[0], 404); assert.equal((await f({ a: 'entra', codigo: s.codigo, oferta: 'x'.repeat(20000) }))[0], 400);
  for (let i = 0; i < 6; i++) await f({ a: 'entra', codigo: s.codigo, oferta: 'oi' }); assert.equal((await f({ a: 'entra', codigo: s.codigo, oferta: 'oi' }))[0], 429);
  for (const q of [null, 7, {}, { a: 'entra', codigo: '../x' }, { a: 'nada', codigo: s.codigo, chave: s.chave }]) assert.ok((await f(q))[0] >= 400);
});
test('sala: a faxina apaga só o que venceu', async () => {
  const b = naMemoria(), [, v] = await faz(b, 0)({ a: 'abre' }); await faz(b, 0)({ a: 'entra', codigo: v.codigo, oferta: 'oi' }); const [, n] = await faz(b, 15 * 60e3)({ a: 'abre' }); await b.poe('SOBRA2/r/X', {}); assert.equal(await limpa(b, 21 * 60e3), 3); assert.deepEqual([...b.m.keys()], [`${n.codigo}/sala`]);
});
