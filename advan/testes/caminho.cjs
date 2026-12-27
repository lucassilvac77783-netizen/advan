// Nada sólido no meio de estrada ou trilha: barraca, poço, tronco, vaso, pedra, árvore. É uma lista para olhar: fonte e poço no centro da praça também aparecem. Uso: node testes/caminho.cjs cidade ...
const { abre } = require('./apoio/abre.cjs'), fs = require('fs'), src = fs.readFileSync(__dirname + '/fisica.cjs', 'utf8'), arma = 'espada', so = 'caminho', save = eval('(' + src.match(/const save = (\{.*?\});\n/)[1] + ')');
const lista = process.argv.slice(2);
(async () => {
  const { p, fim } = await abre({ w: 300, h: 200, save }); await p.addScriptTag({ path: __dirname + '/apoio/bot.js' }); await p.waitForSelector('[data-v=continuar]'); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 90000 }); let ruim = 0;
  await p.evaluate(() => { const J = ADVAN; J.laco = () => {}; BOT.semDesenho(true); const C = J.reg.constructor.prototype, v = C.trilha; C.trilha = function (pts, l, ...k) { (this.riscos ||= []).push([pts, l]); return v.call(this, pts, l, ...k); }; const w = C.trilhas; C.trilhas = function (ll, l, ...k) { for (const q of ll) (this.riscos ||= []).push([q, l]); return w.call(this, ll, l, ...k); }; });
  for (const reg of lista) {
    const r = await p.evaluate(async (reg) => {
      const J = ADVAN; if (J.reg.id === reg) await J._regiao('naelis', 'renasce'); if (!J.mundos.get(reg)?.riscos) J.mundos.delete(reg); await J._regiao(reg, 'renasce'); const R = J.reg, o = [], seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return [Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z), t]; };
      for (const s of R.solidos) {
        const casa = s.hx > 1.6 && s.hz > 1.6 && s.piso == null && s.y0 == null; if (s.piso != null || s.y0 != null || s.b0 != null || s.semContato || !casa && (s.h || 3) > 5.9 && s.hx > 2) continue; const rs = s.r ?? Math.min(s.hx, s.hz); if (rs < .18 && !s.hx) continue; let q = '';
        if (R.dvia && R.dvia(s.x, s.z) < .9 + rs * .5) q = 'estrada ' + R.dvia(s.x, s.z).toFixed(1);
        for (const [pts, l] of R.riscos || []) for (let i = 1; i < pts.length; i++) { const [d, t] = seg(s.x, s.z, pts[i - 1], pts[i]), ponta = i === 1 && t < .12 || i === pts.length - 1 && t > .88; if (!ponta && d < l * .3 + rs * .4) q = `trilha ${d.toFixed(1)} de ${pts[0]}`; }
        // casa e muro: a parede inteira, não só o meio
        if (!q && s.hx > 1.6 && s.hz > 1.6 && (s.h || 3) > 2) { let m = 9, tm = 9; for (let i = -4; i <= 4; i++) for (let k = -4; k <= 4; k++) { const u = s.hx * i / 4, w = s.hz * k / 4, X = s.x + u * s.c + w * s.s, Z = s.z - u * s.s + w * s.c; if (R.dvia) m = Math.min(m, R.dvia(X, Z)); for (const [pts, l] of R.riscos || []) for (let i = 1; i < pts.length; i++) { const [d, t] = seg(X, Z, pts[i - 1], pts[i]); if (!(i === pts.length - 1 && t > .9 || i === 1 && t < .1)) tm = Math.min(tm, d - l / 2); } } if (m < 1.9) q = 'casa na estrada, a ' + m.toFixed(1) + ' do meio'; else if (tm < 0) q = 'casa em cima da trilha ' + tm.toFixed(1); }
        if (q) o.push(`(${s.x.toFixed(1)}, ${s.z.toFixed(1)}) ${s.r != null ? 'r' + s.r.toFixed(2) : (s.hx * 2).toFixed(1) + 'x' + (s.hz * 2).toFixed(1)} alt ${(s.h || 3).toFixed(1)}: ${q}`);
      }
      return [R.riscos?.length || 0, o];
    }, reg);
    console.log(`${reg}: ${r[0]} trilhas, ${r[1].length ? r[1].length + ' para olhar\n   ' + r[1].slice(0, 14).join('\n   ') : 'ok'}`); ruim += r[1].length;
  }
  console.log('para olhar: ' + ruim); await fim(); process.exit(0);
})().catch((e) => { console.log('FALHA', e.message.slice(0, 300)); process.exit(1); });
