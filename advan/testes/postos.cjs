// Quem está num posto continua no que está fazendo quando você chega perto: não vira o corpo, não sai do lugar. Uso: node testes/postos.cjs [cidade ...]
const { abre } = require('./apoio/abre.cjs'), fs = require('fs'), src = fs.readFileSync(__dirname + '/fisica.cjs', 'utf8'), arma = 'espada', so = 'postos', save = eval('(' + src.match(/const save = (\{.*?\});\n/)[1] + ')');
(async () => {
  const { p, fim } = await abre({ w: 300, h: 200, save }); await p.addScriptTag({ path: __dirname + '/apoio/bot.js' }); await p.waitForSelector('[data-v=continuar]'); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 90000 }); let ruim = 0; await p.evaluate(() => { ADVAN.laco = () => {}; BOT.semDesenho(true); });
  for (const reg of process.argv.slice(2)) {
    const r = await p.evaluate(async (reg) => {
      const J = ADVAN, S = J.S, o = []; let n = 0, cab = 0; S.hora = 11; if (J.reg.id !== reg) await J._regiao(reg, 'renasce'); BOT.passo(10);
      const olha = (onde) => { for (const g of J.gente.l.slice()) { if (!g.fixo || g.ida || g.casa || g.festa || g.fixoCena || g.ry0 == null) continue; const R = J.reg, a0 = g.ry0 + 1.5; let q = null; for (let k = 0; k < 12 && !q; k++) { const a = a0 + (k % 2 ? 1 : -1) * k * .3, x = g.x + Math.sin(a) * 1.5, z = g.z + Math.cos(a) * 1.5, [u, v] = R.empurrar(x, z, .36); if (Math.hypot(u - x, v - z) < .1) q = [u, v]; } if (!q) continue; const x = g.x, z = g.z; J.jog.por(...q, 0); BOT.passo(20); if (g.ida || !J.gente.l.includes(g)) continue; n++; const d = Math.abs(Math.atan2(Math.sin(g.ry - g.ry0), Math.cos(g.ry - g.ry0))), m = Math.hypot(g.x - x, g.z - z); if (g.mira) cab++; if (d > .12 || m > .2) o.push(`${onde}: ${g.id || g.N.nome} (${g.pose}) virou ${d.toFixed(2)}, andou ${m.toFixed(2)}`); } };
      olha(reg); for (const q of J.reg.portas.slice()) { if (q.id.startsWith('minha')) continue; J.jog.por(q.x, q.z, q.ry); await J.entrarLoja(q.id); BOT.passo(4); olha(q.id); await J.sairLoja(); BOT.passo(1); } return [n, cab, o];
    }, reg); console.log(`${reg}: ${r[0]} pessoas, ${r[1]} olham com a cabeça, ${r[2].length ? 'RUIM\n   ' + r[2].slice(0, 12).join('\n   ') : 'ok'}`); ruim += r[2].length;
  }
  console.log(ruim ? 'RUIM ' + ruim : 'tudo certo'); await fim(); process.exit(ruim ? 1 : 0);
})().catch((e) => { console.log('FALHA', e.message.slice(0, 300)); process.exit(1); });
