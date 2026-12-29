// A música do menu inicial: toca no título, obedece ao volume, dá a volta e some quando o jogo começa. Uso: node testes/menu_musica.cjs
const { abre } = require('./apoio/abre.cjs'), fs = require('fs'), path = require('path');
const tx = fs.readFileSync(path.join(__dirname, 'fisica.cjs'), 'utf8').match(/const save = (\{.*?\});\n/)[1], save = new Function('arma', 'so', 'return (' + tx + ')')('espada', 'x'); delete save.pos;
(async () => {
  let mal = 0; const { p, erros, fim } = await abre({ save }), ok = (q, v) => { console.log(v ? 'ok   ' : 'RUIM ', q); if (!v) mal++; }, le = (f) => p.evaluate(f);
  await p.waitForSelector('[data-v=continuar]'); await p.waitForFunction(() => ADVAN.som.menu?.a.currentTime > .3, null, { timeout: 20000 }).catch(() => {});
  ok('toca no título', await le(() => { const a = ADVAN.som.menu?.a; return !!a && !a.paused && a.currentTime > .3 && a.loop && Math.abs(a.duration - 120.9) < 1; }));
  ok('obedece ao volume', await le(() => { const s = ADVAN.som, v = s.v.musica; s.volume({ musica: .1 }); const b = s.menu.a.volume; s.volume({ musica: v }); return b < .07 && s.menu.a.volume > b; }));
  ok('para com a janela escondida e volta', await le(async () => { const s = ADVAN.som; s.pausa(true); const p1 = s.menu.a.paused; s.pausa(false); await new Promise((r) => setTimeout(r, 400)); return p1 && !s.menu.a.paused; }));
  await le(() => { ADVAN.som.menu.a.currentTime = 119.8; }); ok('dá a volta', await p.waitForFunction(() => { const a = ADVAN.som.menu.a; return !a.paused && a.currentTime < 20; }, null, { timeout: 15000 }).then(() => true, () => false));
  await le(() => { window.somMenu = ADVAN.som.menu.a; }); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 60000 }); await p.waitForFunction(() => !ADVAN.som.menu && ADVAN.som.tema, null, { timeout: 15000 }).catch(() => {});
  ok('some na jogatina', await le(() => !ADVAN.som.menu && window.somMenu.paused)); ok('a música do lugar entra', await le(() => /^@/.test(ADVAN.som.tema || ''))); ok('sem erros', !erros.length); if (erros.length) console.log(erros);
  await fim(); console.log(mal ? `${mal} problemas` : 'tudo certo'); process.exit(mal ? 1 : 0);
})();
