// Nada pode ficar enfiado numa escada ou ponte: barraca, quadro, banco, poste, pedra, árvore. Uso: node testes/escadas.cjs [cidade ...]
const { abre } = require('./apoio/abre.cjs'), fs = require('fs'), src = fs.readFileSync(__dirname + '/fisica.cjs', 'utf8'), arma = 'espada', so = 'escadas', save = eval('(' + src.match(/const save = (\{.*?\});\n/)[1] + ')');
const lista = process.argv.slice(2).length ? process.argv.slice(2) : ['naelis', 'ilvaran', 'sirelen', 'lethien', 'cinzaflor', 'ruvanel', 'ismirel', 'thalorien', 'karn', 'toldur', 'brasmund', 'nevrak', 'dhurgan', 'ssathra', 'zharuma', 'nasskara', 'ishkar', 'tizzal', 'muzzga', 'izzara', 'altaneira', 'moinho', 'cinzal', 'marco', 'porto', 'barrovelho', 'valdoria', 'uniao'];
(async () => {
  const { p, fim } = await abre({ w: 300, h: 200, save }); await p.addScriptTag({ path: __dirname + '/apoio/bot.js' }); await p.waitForSelector('[data-v=continuar]'); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 90000 }); let ruim = 0;
  for (const reg of lista) {
    const r = await p.evaluate(async (reg) => {
      const J = ADVAN; J.laco = () => {}; BOT.semDesenho(true); await J._regiao(reg, 'renasce'); const R = J.reg, o = new Map(), ds = (R.decks || []).filter((d) => d.em && d.hz);
      for (const d of ds) for (const s of R.solidos) {
        if (s === d || s.piso != null || s.y0 != null || s.b0 != null) continue; const rs = s.r ?? Math.hypot(s.hx, s.hz); if (Math.hypot(s.x - d.x, s.z - d.z) > d.hz + d.hx + rs) continue;
        const g = R.alt(s.x, s.z), topo = g + (s.h || 3); let n = 0, mx = 0;
        for (let b = -d.hz + 1; b <= d.hz - 1.2; b += .2) for (let a = -d.hx; a <= d.hx + .01; a += d.hx / 3) {
          const x = d.x + a * d.c + b * d.s, z = d.z - a * d.s + b * d.c, X = x - s.x, Z = z - s.z; if (s.r != null ? Math.hypot(X, Z) > s.r : Math.abs(X * s.c - Z * s.s) > s.hx || Math.abs(X * s.s + Z * s.c) > s.hz) continue;
          const H = d.em(x, z); if (H < topo - .1 && H > g - .3) { n++; mx = Math.max(mx, topo - H); }
        }
        if (n > 1) o.set(`${s.x.toFixed(1)},${s.z.toFixed(1)}`, `(${s.x.toFixed(1)}, ${s.z.toFixed(1)}) ${s.r != null ? 'r' + s.r.toFixed(2) : (s.hx * 2).toFixed(1) + 'x' + (s.hz * 2).toFixed(1)} alt ${(s.h || 3).toFixed(1)} na escada/ponte de (${d.x.toFixed(0)}, ${d.z.toFixed(0)}): ${n} pontos`);
      }
      return [ds.length, [...o.values()]];
    }, reg);
    console.log(`${reg}: ${r[0]} escadas e pontes, ${r[1].length ? 'RUIM\n   ' + r[1].join('\n   ') : 'ok'}`); ruim += r[1].length;
  }
  console.log(ruim ? 'RUIM ' + ruim : 'tudo certo'); await fim(); process.exit(ruim ? 1 : 0);
})().catch((e) => { console.log('FALHA', e.message.slice(0, 300)); process.exit(1); });
