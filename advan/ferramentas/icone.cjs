// Desenha o ícone do Advan e salva android/icone-512.png (também usado no Windows) e android/res/mipmap-*.
// Uso: node ferramentas/icone.cjs   (precisa do Playwright com Chromium)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), os = require('os');
const P = path.join(__dirname, '..'), TAM = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
(async () => {
  const js = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'advan-icone-')), 'cena.js'); execFileSync('node', [path.join(__dirname, 'montar.mjs'), 'ferramentas/icone_cena.js', path.relative(P, js)]);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
  await p.setContent('<body></body>'); await p.addScriptTag({ path: js });
  const feitos = await p.evaluate((TAM) => {
    const S = 1024, heroi = window.fazHeroi(S), tela = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
    // brasão: um quarto para cada reino (elfos, humanos, anões, lagartos), como placa esmaltada
    const fundo = tela(S), g = fundo.getContext('2d'), m = S / 2; [['#3f8a4d', 0, 0], ['#b23a2c', m, 0], ['#d79a35', 0, m], ['#2f8a92', m, m]].forEach(([c, x, y]) => { g.fillStyle = c; g.fillRect(x, y, m, m); });
    g.save(); g.translate(m, m); for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.fillStyle = 'rgba(255,240,200,.13)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-70, -900); g.lineTo(70, -900); g.fill(); } g.restore();
    g.fillStyle = '#1d1420'; g.fillRect(m - 15, 0, 30, S); g.fillRect(0, m - 15, S, 30); g.fillStyle = '#f6ecd2'; g.fillRect(m - 7, 0, 14, S); g.fillRect(0, m - 7, S, 14);
    const junta = (n, zoom, moldura) => { const c = tela(n), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; if (moldura) { const r = n * .17; x.beginPath(); x.roundRect(n * .02, n * .02, n * .96, n * .96, r); x.clip(); } x.drawImage(fundo, 0, 0, n, n); const h = n * zoom; x.drawImage(heroi, (n - h) / 2, n - h, h, h); if (moldura) { const v = (d, l, cor) => { x.beginPath(); x.roundRect(d * n, d * n, n * (1 - 2 * d), n * (1 - 2 * d), n * .17 - (d - .02) * n); x.lineWidth = l * n; x.strokeStyle = cor; x.stroke(); }; v(.02, .05, '#1d1420'); v(.052, .02, '#f6ecd2'); } return c.toDataURL('image/png').split(',')[1]; };
    const camada = (n, qual) => { const c = tela(n), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; if (qual === 'fundo') x.drawImage(fundo, 0, 0, n, n); else { const h = n * .82; x.drawImage(heroi, (n - h) / 2, n - h, h, h); } return c.toDataURL('image/png').split(',')[1]; };
    const s = { grande: junta(512, 1, true) }; for (const [d, k] of Object.entries(TAM)) { s[`mipmap-${d}/ic_launcher`] = junta(48 * k, 1, true); s[`mipmap-${d}/ic_fundo`] = camada(108 * k, 'fundo'); s[`mipmap-${d}/ic_frente`] = camada(108 * k, 'frente'); } return s;
  }, TAM);
  for (const [n, d] of Object.entries(feitos)) { const f = n === 'grande' ? path.join(P, 'android/icone-512.png') : path.join(P, 'android/res', n + '.png'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(d, 'base64')); }
  await b.close(); fs.rmSync(path.dirname(js), { recursive: true }); console.log('ícones prontos');
})();
