// O atlas: a marca leva de qualquer terra a qualquer lugar, some ao chegar, e a bússola aponta para o lado certo. Também compra bússola, mapa e montaria.
// Uso: node testes/atlas.cjs [parte 0-2]
const { abre } = require('./apoio/abre.cjs'), path = require('path'), fs = require('fs'), src = fs.readFileSync(__dirname + '/fisica.cjs', 'utf8'), base = new Function('arma', 'so', 'return (' + src.match(/const save = (\{.*?\});\n/)[1] + ')')('espada', 'x'); delete base.pos; const parte = process.argv[2];
(async () => {
  const { p, erros, fim } = await abre({ w: 420, h: 260, save: base }); await p.addScriptTag({ path: path.join(__dirname, 'apoio/bot.js') }); await p.waitForSelector('[data-v=continuar]'); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 90000 });
  const r = await p.evaluate(async (parte) => {
    const J = ADVAN, S = J.S, j = J.jog, ruim = []; let n = 0; J.laco = () => {}; J.pausaIA = true; BOT.semDesenho(true); S.flags.ilha = 1; const ids = Object.keys(J.atlasIds()), exps = Object.keys(J.atlasExp()), meus = ids.filter((_, i) => parte == null || i % 3 === +parte);
    for (const id of meus) {
      await J._regiao(id, 'renasce'); const R = J.reg;
      for (const q of [...ids, ...exps]) { if (q === id) continue; S.marca = { reg: q, x: 0, z: 0, nome: q }; if (exps.includes(q)) { S.marca = null; const c = J.missoes.destino(null, { t: 'marca', onde: q, x: null, z: null }); n++; if (!c || !(c.longe || Math.abs(c.x) <= R.tam[0] / 2 + 6 && Math.abs(c.z) <= R.tam[1] / 2 + 6)) ruim.push(`${id} -> ${q}: ${JSON.stringify(c)}`); continue; } const d = J.missoes.marcado(), A = J.terras[id], B = J.terras[q]; n++; /* na mesma terra firme o ponto é fixo no mundo; do túnel e do mar se aponta a saída */ const fixo = d?.longe && (B.sub || Math.hypot(A.x + d.x - B.x, A.z + d.z - B.z) < .1); if (!d || !(fixo || (A.sub || id === 'ilha' || q === 'ilha') && Math.abs(d.x) <= R.tam[0] / 2 + 6 && Math.abs(d.z) <= R.tam[1] / 2 + 6)) ruim.push(`${id} -> ${q}: ${JSON.stringify(d)}`); }
      // chegar tira a marca; antes de chegar a agulha aponta para ela
      const P = R.pontos.renasce; S.marca = { reg: id, x: P.x + 30, z: P.z, nome: 'x' }; j.por(P.x, P.z, 0); BOT.passo(2); if (!S.marca) ruim.push(`${id}: a marca sumiu longe dela`); const d = J.destinoAtual; if (!d || Math.hypot(d.x - S.marca.x, d.z - S.marca.z) > .1) ruim.push(`${id}: o guia não vai à marca`); S.marca = { reg: id, x: P.x + 2, z: P.z, nome: 'x' }; BOT.passo(40); if (S.marca) ruim.push(`${id}: chegou e a marca ficou`);
    }
    if (parte == null || parte === '0') {
      // as lojas de mapa: bússola e mapa; e as montarias do reino lagarto
      const fala = J.ui.fala; const roteiro = async (id, vs) => { const l = [...vs], visto = []; J.ui.fala = async (N, t, op) => { if (!op) return null; visto.push(op.map((o) => o.t).join('|')); const v = l.shift(), o = op.find((q) => JSON.stringify(q.v) === JSON.stringify(v) && !q.off); return o ? o.v : null; }; await J.conversa({ id, N: J.npcs[id], x: J.jog.x + 1, z: J.jog.z, ry: 0, P: { olhar() {}, falar() {} } }); return visto; };
      S.ouro = 5000; for (const [id, vs, f] of [['suri', [['mapas'], 'bussola'], () => S.mochila.bussola === 1], ['galdino', [['mapas'], 'lagarto'], () => S.mapas.lagarto], ['zefir', [['sela']], () => S.pets.some((q) => q.tipo === 'camelo')], ['kofi', [['sela']], () => S.pets.some((q) => q.tipo === 'antilope')]]) { let v; try { for (const h of [9, 12, 15, 17]) { S.hora = h; v = await roteiro(id, vs); if (f()) break; } } catch (e) { v = e.stack.slice(0, 300); } if (!f()) ruim.push(`${id}: não vendeu (${JSON.stringify(v).slice(0, 500)})`); } J.ui.fala = fala;
      J.telas.menu('mapa'); [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Continente').click(); if (document.querySelectorAll('.lug').length < 42) ruim.push('faltam lugares no continente'); document.querySelector('.lug[data-id=izzara]').click(); [...document.querySelectorAll('.atlas-pe button')].find((b) => b.textContent === 'Marcar').click(); if (S.marca?.reg !== 'izzara') ruim.push('o botão Marcar não marcou');
      [...document.querySelectorAll('.atlas-pe button')].find((b) => b.textContent === 'Ver a cidade').click(); await new Promise((f) => setTimeout(f, 400)); const im = document.querySelector('.folha img'); await im.decode().catch(() => ruim.push('o mapa de Izzara não abriu'));
    }
    return { n, terras: meus.length, ruim };
  }, parte);
  console.log(`atlas: ${r.n} caminhos em ${r.terras} terras, ${r.ruim.length} problemas`); r.ruim.slice(0, 30).forEach((q) => console.log('  ' + q)); if (erros.length) console.log('erros:', erros.slice(0, 4)); await fim(); process.exit(r.ruim.length || erros.length ? 1 : 0);
})();
