// Andar de um cômodo para outro: parede e teto só podem aparecer ou sumir uma vez por travessia, nunca piscar. Uso: node testes/comodos.cjs [casa...]
const { abre } = require('./apoio/abre.cjs'), fs = require('fs'), texto = fs.readFileSync(__dirname + '/fisica.cjs', 'utf8').match(/const save = (\{.*?\});\n/)[1];
const save = new Function('arma', 'so', `return (${texto});`)('espada', 'x'); delete save.pos; const L = process.argv.slice(2).length ? process.argv.slice(2) : ['barro1', 'nobre1'];
(async () => {
  const { p, fim } = await abre({ w: 300, h: 200, save }); await p.addScriptTag({ path: __dirname + '/apoio/bot.js' }); await p.waitForSelector('[data-v=continuar]'); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 60000 }); let ruim = 0;
  for (const id of L) {
    const o = await p.evaluate(async (id) => {
      const J = ADVAN, S = J.S; J.laco = () => {}; BOT.semDesenho(true); S.casas[id] = { moveis: [], com: {} }; S.lar = id; await J._regiao(id === 'barro1' ? 'barrovelho' : 'valdoria'); S.ouro = 1e5; J.ui.pergunta = async () => true; await J.entrarCasa(id); for (const k of ['cozinha', 'sala', 'banho', 'pets']) try { await J.obra(k); } catch { /* já aberta */ }
      const R = J.reg, j = J.jog, piora = []; let trav = 0, pisc = 0;
      for (const r of R.comodos.slice(1)) for (const [a, b] of [[R.comodos[0], r], [r, R.comodos[0]]]) for (const yaw of [0, .8, 1.57, 2.4, 3.9, 5.5]) for (const para of [false, true]) {
        const c = R.caminho(R.livre(a.x, a.z, .36), R.livre(b.x, b.z, .36), .36, 30000); if (!c) continue; j.por(...c[0], 0); J.cam.por(); J.cam.yaw = yaw; for (let i = 0; i < 20; i++) { J.cam.yaw = yaw; J.passo(1 / 60); }
        const est = () => R.comodos.map((q) => (!q.g.visible ? 0 : q.teto.visible ? 1 : 2)); let v = est(); const muda = v.map(() => []); let k = 0, n = 0, t = 0; const olha = () => { t++; const e = est(); e.forEach((x, i) => { if (x !== v[i]) muda[i].push([t, x]); }); v = e; };
        while (k < c.length && n++ < 700) { const d = Math.hypot(c[k][0] - j.x, c[k][1] - j.z); if (d < .1) { k++; continue; } const q = Math.min(d, .075); if (para && n % 9 === 0) { [j.x, j.z] = R.mover(j.x, j.z, -(c[k][0] - j.x) / d * .3, -(c[k][1] - j.z) / d * .3, .36); } [j.x, j.z] = R.mover(j.x, j.z, (c[k][0] - j.x) / d * q, (c[k][1] - j.z) / d * q, .36); J.cam.yaw = yaw + .12 * Math.sin(n * .11); J.passo(1 / 60); olha(); } for (let i = 0; i < 40; i++) { J.passo(1 / 60); olha(); }
        trav++; const p = muda.map((m) => m.filter((x, i) => i > 0 && x[0] - m[i - 1][0] < (m.length > 2 ? 30 : 15)).length).reduce((s, x) => s + x, 0); if (p) { pisc += p; piora.push([p, `${a.id}>${b.id} câmera ${yaw}${para ? ' hesitando' : ''}: ` + muda.map((m, i) => (m.length ? R.comodos[i].id + ' ' + m.map((x) => x.join(':')).join(' ') : '')).filter(Boolean).join(' | ')]); }
      } piora.sort((a, b) => b[0] - a[0]); return { trav, pisc, l: piora.slice(0, 6).map((x) => x[1]), n: piora.length };
    }, id); if (o.pisc) ruim++; console.log(o.pisc ? 'RUIM' : 'ok  ', id, `${o.trav} travessias, ${o.n} com pisca, ${o.pisc} trocas rápidas`); for (const x of o.l) console.log('    ', x.slice(0, 260));
  } await fim(); process.exit(ruim ? 1 : 0);
})();
