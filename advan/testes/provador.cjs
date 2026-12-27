// Provador: nas lojas de roupa e em casa, a câmera mostra o personagem inteiro, sem parede nem móvel na frente. Uso: node testes/provador.cjs [atelie1|maison|casa:barro1|casa:nobre1] [pasta das fotos]
const { abre } = require('./apoio/abre.cjs'), fs = require('fs'), path = require('path'), src = fs.readFileSync(__dirname + '/fisica.cjs', 'utf8'), arma = 'espada', so = 'prov', base = eval('(' + src.match(/const save = (\{.*?\});\n/)[1] + ')'), so1 = process.argv[2], pasta = process.argv[3];
const M = (tipo, x, z, ry = 0) => ({ tipo, x, z, ry, cor: '#8a5f42' });
base.casas = { barro1: { moveis: [M('cama', -3.5, -2.4), M('bau', 3.5, -3.1), M('mesa', 0, 0), M('estante', 2, -3.2), M('sofa', -1, 2)] }, nobre1: { moveis: [M('cama', -6.5, -4.7), M('mesa', 0, 1), M('sofa', 3.5, 2, 1), M('estante', 7.2, -.2, 3), M('tapete', 0, 0)] } }; base.lar = 'nobre1';
(async () => {
  const { p, fim, erros } = await abre({ w: 1000, h: 461, save: base }); await p.addScriptTag({ path: __dirname + '/apoio/bot.js' }); await p.waitForSelector('[data-v=continuar]'); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 60000 });
  let ruins = 0; await p.evaluate(() => { const J = ADVAN; J.laco = () => {}; J.S.hora = 11; BOT.semDesenho(true); });
  for (const [reg, id] of [['barrovelho', 'atelie1'], ['valdoria', 'maison'], ['barrovelho', 'casa:barro1'], ['valdoria', 'casa:nobre1']].filter((q) => !so1 || q[1] === so1)) {
    const r = await p.evaluate(async ([reg, id]) => {
      const J = ADVAN, o = []; await J._regiao(reg); if (id.startsWith('casa:')) await J.entrarCasa(id.slice(5)); else await J.entrarLoja(id); BOT.passo(5); const R = J.reg, { l, p } = R.planta_, V = J.cam.c.position.constructor; let ruim = 0, n = 0;
      for (let k = 0; k < 6; k++) {
        const [x, z] = R.livre((k % 3 - 1) * l * .3, (k > 2 ? 1 : -.3) * p * .3); J.jog.por(x, z, k * 1.1); BOT.passo(3); const antes = [J.jog.x, J.jog.z, J.jog.ry]; J.telas.aparencia(structuredClone(J.S.ap), id.startsWith('casa') ? 'guarda' : 'provar', { titulo: 'Teste', loja: {}, refaz: () => {} });
        for (const perto of [0, 1]) { J.camCriar(perto ? 'rosto' : 'corpo'); BOT.passo(60); const c = J.cam.c, j = J.jog, h = j.P.altura; c.updateMatrixWorld(); const pr = (y) => new V(j.x, j.y + y, j.z).project(c), a = pr(h + .05), b = pr(0), erro = []; n++;
          if (Math.abs(c.position.x) > l / 2 - .1 || Math.abs(c.position.z) > p / 2 - .1) erro.push('câmera na parede'); const d = Math.hypot(c.position.x - j.x, c.position.z - j.z); for (let t = .5; t < d; t += .1) { const u = t / d, px = j.x + (c.position.x - j.x) * u, pz = j.z + (c.position.z - j.z) * u; if (R.enterrado(px, pz, .15) > 0) { erro.push('algo na frente'); break; } } if (J.gente.l.some((g) => { const u = ((g.x - j.x) * (c.position.x - j.x) + (g.z - j.z) * (c.position.z - j.z)) / d / d; return u > 0 && u < 1 && Math.hypot(g.x - j.x - (c.position.x - j.x) * u, g.z - j.z - (c.position.z - j.z) * u) < .35; })) erro.push('gente na frente');
          if (!perto && (a.y > .98 || b.y < -.98)) erro.push(`corte ${a.y.toFixed(2)} ${b.y.toFixed(2)}`); if (a.x > -.2 || a.x < -.9) erro.push('fora do lado livre ' + a.x.toFixed(2)); if (erro.length) { ruim++; o.push(`RUIM lugar ${k} ${perto ? 'rosto' : 'corpo'}: ${erro.join(', ')} (d ${d.toFixed(1)})`); } }
        J.ui.pilha.at(-1).fechar(null); BOT.passo(2); if (Math.hypot(J.jog.x - antes[0], J.jog.z - antes[1]) > .05) { ruim++; o.push('RUIM não voltou ao lugar'); }
      }
      J.jog.por(0, p * .2, 0); J.telas.aparencia(structuredClone(J.S.ap), 'provar', { titulo: 'Ateliê', loja: {}, refaz: () => {} }); BOT.passo(50); BOT.semDesenho(false); J.passo(1 / 30); /* desenha só este quadro, o da foto */ return { ruim, n, o }; }, [reg, id]);
    ruins += r.ruim; console.log(`${id}: ${r.n} vistas, ${r.ruim} problemas`); for (const l of r.o) console.log('  ' + l);
    if (pasta) { await p.screenshot({ path: path.join(pasta, `prov-${id.replace(':', '-')}.jpg`), type: 'jpeg', quality: 88 }); } await p.evaluate(() => { const J = ADVAN; J.ui.pilha.at(-1).fechar(null); BOT.semDesenho(true); });
  }
  if (erros.length) console.log('ERROS', erros.slice(0, 4)); await fim(); process.exit(ruins + erros.length ? 1 : 0);
})().catch((e) => { console.log('FALHA', e.message.slice(0, 900)); process.exit(1); });
