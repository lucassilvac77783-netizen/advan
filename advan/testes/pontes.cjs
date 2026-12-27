// Toda estrada que passa por água tem ponte, e a ponte acompanha a estrada (sem ficar torta nem de lado). Uso: node testes/pontes.cjs [região ...]
const { abre } = require('./apoio/abre.cjs'), fs = require('fs'), src = fs.readFileSync(__dirname + '/fisica.cjs', 'utf8'), arma = 'espada', so = 'pontes', save = eval('(' + src.match(/const save = (\{.*?\});\n/)[1] + ')');
(async () => {
  const { p, fim } = await abre({ w: 300, h: 200, save }); await p.addScriptTag({ path: __dirname + '/apoio/bot.js' }); await p.waitForSelector('[data-v=continuar]'); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 90000 }); let ruim = 0;
  await p.evaluate(() => { const J = ADVAN; J.laco = () => {}; BOT.semDesenho(true); const C = J.reg.constructor.prototype, v = C.trilha, w = C.trilhas; C.trilha = function (q, ...k) { (this.riscos ||= []).push(q); return v.call(this, q, ...k); }; C.trilhas = function (l, ...k) { (this.riscos ||= []).push(...l); return w.call(this, l, ...k); }; });
  for (const reg of process.argv.slice(2)) {
    const r = await p.evaluate(async (reg) => {
      const J = ADVAN; if (J.reg.id === reg) await J._regiao(reg === 'naelis' ? 'sirelen' : 'naelis', 'renasce'); await J._regiao(reg, 'renasce'); const R = J.reg, o = [], X = R.tam ? R.tam[0] / 2 : 1e9, Z = R.tam ? R.tam[1] / 2 : 1e9;
      for (const l of R.riscos || []) { let ini = null, sem = 0, lado = 0, n = 0, em = null; const fecha = () => { if (n > 6 && (sem > 2 || lado > 1.1)) o.push(`(${em[0].toFixed(0)}, ${em[1].toFixed(0)}) ${(n * .25).toFixed(1)} m na água, ${(sem * .25).toFixed(1)} m fora da ponte, desvio ${lado.toFixed(1)}`); ini = null; sem = lado = n = 0; };
        for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, e] = l[i], k = Math.max(1, Math.ceil(Math.hypot(c - a, e - b) / .25)); for (let j = 0; j < k; j++) { const x = a + (c - a) * j / k, z = b + (e - b) * j / k; if (Math.abs(x) > X || Math.abs(z) > Z || R.alt(x, z) > -.8) { if (ini) fecha(); continue; } ini ||= [x, z]; em = [x, z]; n++; let q = 99; for (const t of R.pontes || []) { const dx = x - t.x, dz = z - t.z, u = dx * t.c - dz * t.s, v = Math.abs(dx * t.s + dz * t.c); if (Math.abs(u) < t.l / 2) q = Math.min(q, v - Math.max(0, t.larg / 2 - 2.2)); } if (q > 3) sem++; else lado = Math.max(lado, q); } } if (ini) fecha(); }
      return [(R.pontes || []).length, [...new Set(o)]];
    }, reg);
    console.log(`${reg}: ${r[0]} pontes, ${r[1].length ? 'RUIM\n   ' + r[1].join('\n   ') : 'ok'}`); ruim += r[1].length;
  }
  console.log(ruim ? 'RUIM ' + ruim : 'tudo certo'); await fim(); process.exit(ruim ? 1 : 0);
})().catch((e) => { console.log('FALHA', e.message.slice(0, 300)); process.exit(1); });
