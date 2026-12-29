// Onde o chão que aparece fica acima do chão em que se pisa: o boneco some no piso ou no degrau. Só conta aonde dá para andar.
// Uso: npm run build && node testes/afunda.cjs [cidade ...]
const { abre } = require('./apoio/abre.cjs'), fs = require('fs'), src = fs.readFileSync(__dirname + '/fisica.cjs', 'utf8'), arma = 'espada', so = 'escadas', save = eval('(' + src.match(/const save = (\{.*?\});\n/)[1] + ')');
const lista = process.argv.slice(2).length ? process.argv.slice(2) : ['uniao', 'karn', 'thalorien', 'ssathra', 'zharuma', 'ishkar'];
(async () => {
  const { p, fim } = await abre({ w: 300, h: 200, save }); await p.addScriptTag({ path: __dirname + '/apoio/bot.js' }); await p.waitForSelector('[data-v=continuar]'); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 90000 }); let ruim = 0;
  for (const reg of lista) {
    const r = await p.evaluate(async (reg) => {
      const J = ADVAN; J.laco = () => {}; BOT.semDesenho(true); await J._regiao(reg, 'renasce'); const R = J.reg, E = .4, W = Math.ceil(R.tam[0] / E), D = Math.ceil(R.tam[1] / E), X0 = -R.tam[0] / 2, Z0 = -R.tam[1] / 2, N = W * D;
      // 1. aonde se chega andando
      const pe = new Float32Array(N).fill(NaN), cx = (i) => X0 + (i % W + .5) * E, cz = (i) => Z0 + ((i / W | 0) + .5) * E, P = R.pontos.renasce || R.pontos.inicio, i0 = (Math.floor((P.z - Z0) / E)) * W + Math.floor((P.x - X0) / E); pe[i0] = R.pisar(cx(i0), cz(i0)); const fila = [i0];
      for (let k = 0; k < fila.length; k++) { const i = fila[k], a = i % W; for (const j of [a ? i - 1 : -1, a < W - 1 ? i + 1 : -1, i - W, i + W]) { if (j < 0 || j >= N || !Number.isNaN(pe[j])) continue; const x = cx(j), z = cz(j), y = R.pisar(x, z, pe[i]); if (Math.abs(y - pe[i]) > 1.2 || R.enterrado(x, z, .34, y) > .04) continue; pe[j] = y; fila.push(j); } }
      // 2. o que aparece logo acima do pé: cada triângulo virado para cima
      const mal = new Float32Array(N), V = J.jog.P.raiz.position.constructor, M4 = R.grupo.matrixWorld.constructor, v = [new V(), new V(), new V()], quem = new Map(); R.grupo.updateMatrixWorld(true); const inv = new M4().copy(R.grupo.matrixWorld).invert(); let tri = 0;
      const raster = (g, m, nome) => { const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count; for (let t = 0; t < n; t += 3) { for (let q = 0; q < 3; q++) v[q].fromBufferAttribute(p, ix ? ix.getX(t + q) : t + q).applyMatrix4(m); const [A, B, Q] = v, ny = (B.z - A.z) * (Q.x - A.x) - (B.x - A.x) * (Q.z - A.z), nx = (B.y - A.y) * (Q.z - A.z) - (B.z - A.z) * (Q.y - A.y), nz = (B.x - A.x) * (Q.y - A.y) - (B.y - A.y) * (Q.x - A.x); if (ny < .9 * Math.hypot(nx, ny, nz) || ny < 1e-7) continue; tri++;
        const a0 = Math.max(0, Math.floor((Math.min(A.x, B.x, Q.x) - X0) / E - .5)), a1 = Math.min(W - 1, Math.ceil((Math.max(A.x, B.x, Q.x) - X0) / E)), b0 = Math.max(0, Math.floor((Math.min(A.z, B.z, Q.z) - Z0) / E - .5)), b1 = Math.min(D - 1, Math.ceil((Math.max(A.z, B.z, Q.z) - Z0) / E)); if (a1 - a0 > 900 || b1 - b0 > 900) continue;
        for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) { const i = b * W + a, y = pe[i]; if (Number.isNaN(y) || (R.aguaY != null && y < R.aguaY - .1)) continue; const x = X0 + (a + .5) * E, z = Z0 + (b + .5) * E, w1 = ((z - A.z) * (Q.x - A.x) - (x - A.x) * (Q.z - A.z)) / ny, w2 = ((x - A.x) * (B.z - A.z) - (z - A.z) * (B.x - A.x)) / ny * 1; const u = w1, w = w2; if (u < 0 || w < 0 || u + w > 1) continue; const h = A.y + u * (B.y - A.y) + w * (Q.y - A.y) - y; if (h > .13 && h < 1.75 && h > mal[i]) { mal[i] = h; quem.set(i, nome); } } } };
      const visto = []; R.grupo.traverse((o) => { if (!o.isMesh || !o.geometry?.attributes.position || o.material?.transparent || /agua/i.test(o.name)) return; if (o.isInstancedMesh) return; const m = new M4().multiplyMatrices(inv, o.matrixWorld); visto.push(o.name); raster(o.geometry, m, o.name || o.parent?.name || o.geometry.type); });
      // folhagem e pedra são redondas: só fica o que é chato, com vizinhos na mesma altura
      const chato = new Uint8Array(N); for (let i = W; i < N - W; i++) if (mal[i]) { let c = 0; for (const j of [i - 1, i + 1, i - W, i + W]) if (mal[j] && Math.abs(pe[i] + mal[i] - pe[j] - mal[j]) <= .09) c++; chato[i] = c > 1; } for (let i = 0; i < N; i++) if (!chato[i]) mal[i] = 0;
      // 3. manchas
      const f = new Uint8Array(N), l = []; for (let i = 0; i < N; i++) { if (!mal[i] || f[i]) continue; const q = [i]; f[i] = 1; let mx = 0, sx = 0, sz = 0, som = 0, at = i; for (let k = 0; k < q.length; k++) { const j = q[k]; if (mal[j] > mx) { mx = mal[j]; at = j; } som += mal[j]; sx += cx(j); sz += cz(j); for (const n of [j - 1, j + 1, j - W, j + W, j - W - 1, j - W + 1, j + W - 1, j + W + 1]) if (n >= 0 && n < N && mal[n] && !f[n]) { f[n] = 1; q.push(n); } } if (q.length >= 6) l.push({ m2: +(q.length * E * E).toFixed(1), funda: +mx.toFixed(2), media: +(som / q.length).toFixed(2), em: [+(sx / q.length).toFixed(1), +(sz / q.length).toFixed(1)], pior: [+cx(at).toFixed(1), +cz(at).toFixed(1)], quem: quem.get(at) }); }
      l.sort((a, b) => b.m2 - a.m2); return { anda: +(fila.length * E * E).toFixed(0), tri, l };
    }, reg);
    console.log(`${reg}: anda ${r.anda} m², ${r.l.length} lugares, ${r.l.reduce((s, q) => s + q.m2, 0).toFixed(0)} m²`); for (const q of r.l.slice(0, 22)) console.log('   ' + JSON.stringify(q)); ruim += r.l.length;
  }
  await fim(); process.exitCode = ruim ? 1 : 0;
})().catch((e) => { console.log('FALHA', e.message); process.exit(1); });
