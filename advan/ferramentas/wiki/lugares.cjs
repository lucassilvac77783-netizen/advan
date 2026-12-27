// Foto do chefe na arena de cada masmorra, para a wiki. Uso: npm run build && node ferramentas/wiki/lugares.cjs geleira trono ...
const T = require('path').join(__dirname, '../../testes/'), { abre } = require(T + 'apoio/abre.cjs'), fs = require('fs'), { execFileSync } = require('child_process'), arma = 'espada', so = 'x', save = eval('(' + fs.readFileSync(T + 'fisica.cjs', 'utf8').match(/const save = (\{.*?\});\n/)[1] + ')'); delete save.pos; void arma; void so;
(async () => {
  const { p, fim, erros } = await abre({ w: 1000, h: 600, save }); await p.addScriptTag({ path: T + 'apoio/bot.js' }); await p.waitForSelector('[data-v=continuar]'); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 60000 });
  for (const t of process.argv.slice(2)) {
    const f = await p.evaluate(async (t) => {
      const J = ADVAN; J.S.nivel = Math.max(J.S.nivel, 90); J.laco = () => {}; J.telas.expedicao = async () => 1; if (J.exp) J.exp = null; await J.entrarExp(t); J.pausaIA = true; const R = J.reg, c = R.chefe.sala, j = J.jog, vivo = () => { j.invul = 99; J.S.vida = j.N.vidaMax; }; j.por(c.x + 2.6, c.z + 8, Math.PI); J.cam.yaw = Math.PI; J.cam.por(); for (let i = 0; i < 30; i++) { vivo(); J.passo(1 / 30); }
      const b = J.luta.ini.find((e) => e.d.chefe), k = { urso_inverno: 3.2, dragao_antigo: 4.4 }[b.tipo] || 1.6; j.por(c.x + 1.2 + k * .8, c.z + 2.6 + k, Math.PI + .5); J.cam.por(); J.cam.yaw = Math.PI + .12; for (let i = 0; i < 45; i++) { vivo(); b.x = c.x; b.z = c.z; b.ry = 1; b.flash = 0; j.x = c.x + 1.2 + k * .8; j.z = c.z + 2.6 + k; J.cam.yaw = Math.PI + .12; J.passo(1 / 30); }
      const cv = document.createElement('canvas'); cv.width = 774; cv.height = 464; J.r.render(J.cena, J.cam.cam || J.cam.c || J.cam.camera); cv.getContext('2d').drawImage(J.r.domElement, 0, 0, 774, 464); return cv.toDataURL('image/png');
    }, t); const g = `/tmp/lugar_${t}.png`; fs.writeFileSync(g, Buffer.from(f.split(',')[1], 'base64')); execFileSync('python3', ['-c', `from PIL import Image; Image.open('${g}').convert('RGB').save('${__dirname}/../../wiki/img/lugar-${t}.webp', quality=82, method=6)`]); fs.unlinkSync(g); console.log(t);
  }
  console.log(erros.slice(0, 2)); await fim();
})().catch((e) => { console.log('FALHA', e.message.slice(0, 500)); process.exit(1); });
