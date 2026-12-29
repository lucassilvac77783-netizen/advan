// quanto minério uma ida a cada masmorra rende em média: node testes/minerio.cjs [tipo...]
const { abre } = require('./apoio/abre.cjs'), fs = require('fs'), texto = fs.readFileSync(__dirname + '/fisica.cjs', 'utf8').match(/const save = (\{.*?\});\n/)[1];
const save = new Function('arma', 'so', `return (${texto});`)('espada', 'x'); delete save.pos;
const l = process.argv[2] ? process.argv.slice(2) : ['mina', 'cripta', 'forja', 'relogio', 'trono', 'adamante', 'jazida'];
(async () => {
  const { p, fim } = await abre({ w: 300, h: 200, save }); await p.waitForSelector('[data-v=continuar]'); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 60000 });
  let ruim = 0; for (const tipo of l) {
    const r = await p.evaluate(async (tipo) => { const J = ADVAN, REP = 6, soma = {}; let min = 99, vazia = 0; J.laco = () => {}; for (let i = 0; i < REP; i++) { const F = J.fazExp, R = ['mata', 'mina', 'caverna'].includes(tipo) ? F.expedicao(tipo, 1000 + i * 77, 4) : F.masmorra(tipo, 1000 + i * 77, 4), c = {}; for (const n of R.nos || []) c[n.tipo] = (c[n.tipo] || 0) + 1; for (const k in c) soma[k] = (soma[k] || 0) + c[k] / REP; const n = c[{ adamante: 'adamantina', jazida: 'mithril' }[tipo]] || 0; min = Math.min(min, n); if (!(R.nos || []).length) vazia++; await new Promise((q) => setTimeout(q)); } return { soma, min, vazia }; }, tipo);
    const t = Object.entries(r.soma).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', '), alvo = ['adamante', 'jazida'].includes(tipo), bom = !r.vazia && (!alvo || r.min >= 2); if (!bom) ruim++; console.log(bom ? 'ok  ' : 'RUIM', tipo, 'veios por ida:', t, alvo ? `(pelo menos ${r.min} do metal)` : '');
  }
  await fim(); process.exit(ruim ? 1 : 0);
})();
