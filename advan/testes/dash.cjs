// A esquiva joga para a frente: parado, avança para onde olha; correndo, ganha da corrida; e nunca vira teleporte. Uso: node testes/dash.cjs
const { abre } = require('./apoio/abre.cjs'), fs = require('fs'), texto = fs.readFileSync(__dirname + '/fisica.cjs', 'utf8').match(/const save = (\{.*?\});\n/)[1];
const save = new Function('arma', 'so', `return (${texto});`)('espada', 'x'); delete save.pos;
(async () => {
  const { p, fim } = await abre({ w: 300, h: 200, save }); await p.addScriptTag({ path: __dirname + '/apoio/bot.js' }); await p.waitForSelector('[data-v=continuar]'); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 60000 });
  const o = await p.evaluate(async () => {
    const J = ADVAN, j = J.jog, o = []; J.laco = () => {}; BOT.semDesenho(true); await J._regiao('campos'); J.ent.atualizar = () => {}; J.pausaIA = true; const q = J.reg.pontos.renasce, ok = (c, t) => o.push(`${c ? 'ok  ' : 'RUIM'} ${t}`);
    const anda = (y, n) => { J.ent.mov.x = 0; J.ent.mov.y = y; const a = [j.x, j.z]; for (let i = 0; i < n; i++) { J.ent.mov.y = y; J.passo(1 / 60); } return [Math.hypot(j.x - a[0], j.z - a[1]), a]; }, volta = () => { j.por(q.x, q.z, .4); J.cam.yaw = .4 + Math.PI; anda(0, 60); };
    volta(); const ry = j.ry; j.esquivar(); const [d, a] = anda(0, 26), frente = (j.x - a[0]) * Math.sin(ry) + (j.z - a[1]) * Math.cos(ry); ok(d > 4 && d < 5, `parado: ${d.toFixed(2)} m`); ok(frente > d * .97, 'para onde olha'); const [v] = anda(0, 60); ok(v < .3, `e fica lá (${v.toFixed(2)})`);
    volta(); anda(1, 30); const [c] = anda(1, 24); volta(); anda(1, 30); j.esquivar(); const [r] = anda(1, 24); ok(c > 1.5, `corrida em 0,4 s: ${c.toFixed(2)} m`); ok(r > c * 1.35 && r < 6, `esquiva correndo: ${r.toFixed(2)} m`); return o;
  }); console.log(o.join('\n')); await fim(); process.exit(o.some((l) => /RUIM/.test(l)) ? 1 : 0);
})().catch((e) => { console.log('FALHA', e.message); process.exit(1); });
