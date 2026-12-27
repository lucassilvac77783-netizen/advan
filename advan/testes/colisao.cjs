// Uso: node testes/colisao.cjs [região...]   varre as cidades, a estrada, as casas e as três expedições
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process'), P = path.join(__dirname, '..');
(async () => {
  const js = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'advan-col-')), 'c.js'); execFileSync('node', [path.join(P, 'ferramentas/montar.mjs'), 'testes/colisao.js', path.relative(P, js)]);
  const b = await chromium.launch(); const L = process.argv.slice(2).length ? process.argv.slice(2) : ['barrovelho', 'estrada', 'valdoria', 'cinzal', 'marco', 'porto', 'casa:nobre1', 'casa:nobre1:1', 'mata', 'mina', 'caverna']; let ruim = 0;
  await Promise.all(L.map(async (n) => { const p = await b.newPage(); p.on('pageerror', (e) => { console.log('ERRO', n, e.message); ruim++; }); await p.setContent('<body></body>'); await p.addScriptTag({ path: js }); const o = await p.evaluate((n) => varre(n), n); ruim += o.atravessa + o.invisiveis + o.preso.length + o.corta.length + o.folhaNoRosto; console.log(JSON.stringify(o, (k, v) => (Array.isArray(v) && typeof v[0] === 'object' ? v.map((q) => JSON.stringify(q)) : v), 1)); await p.close(); }));
  await b.close(); console.log(ruim ? `RUIM: ${ruim}` : 'colisão certa em todos os mapas'); process.exitCode = ruim ? 1 : 0;
})();
