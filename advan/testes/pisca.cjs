// O que depende da história (cachoeira de Ssathra, Grande Forja, bocas de Dhurgan) não pode acender e apagar sozinho. Uso: node testes/pisca.cjs
const { abre } = require('./apoio/abre.cjs'), fs = require('fs'), src = fs.readFileSync(__dirname + '/fisica.cjs', 'utf8'), arma = 'espada', so = 'pisca', save = eval('(' + src.match(/const save = (\{.*?\});\n/)[1] + ')');
(async () => {
  const { p, fim, erros } = await abre({ w: 480, h: 320, save }); await p.addScriptTag({ path: __dirname + '/apoio/bot.js' }); await p.waitForSelector('[data-v=continuar]'); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 60000 });
  const r = await p.evaluate(async () => {
    const J = ADVAN, S = J.S, ruim = [], visto = []; J.laco = () => {}; J.pausaIA = true; BOT.semDesenho(true);
    for (const [reg, flag, pega] of [['ssathra', 'aguaVoltou', (R) => R.cachoeira], ['karn', 'forjaAcesa', (R) => R.fogao], ['dhurgan', 'boca0', (R) => R.bocas[0].boca]]) {
      await J._regiao(reg, 'renasce'); for (const on of [false, true]) { if (on) S.flags[flag] = 1; else delete S.flags[flag]; J._mudas(); const o = pega(J.reg); let troca = 0; for (let i = 0; i < 90; i++) { BOT.passo(1); if (o.visible !== on) troca++; if (i % 20 === 0) J._mudas(); } visto.push(`${reg} ${on ? 'com' : 'sem'}: ${90 - troca}/90`); if (troca) ruim.push(`${reg}: ${troca} quadros errados com ${flag}=${on}`); }
    } return { ruim, visto };
  });
  console.log(r.visto.join('\n')); console.log(r.ruim.length || erros.length ? 'RUIM ' + r.ruim.concat(erros).join('; ') : 'tudo certo'); await fim(); process.exit(r.ruim.length || erros.length ? 1 : 0);
})();
