// Atualização leve do PC, no aplicativo de verdade (Linux), com um site falso que oferece a versão seguinte.
// Antes: python3 windows/build_exe.py --linux.  Uso: xvfb-run -a node testes/atualiza.cjs CHAVE.md
const { _electron } = require('playwright'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const APP = path.join(__dirname, '../windows/dist/linux'), www = path.join(APP, 'resources/app/www');
const V = JSON.parse(fs.readFileSync(path.join(APP, 'resources/app/versao.json'))), N = { versionCode: V.versionCode + 1, versionName: '98.76.5' };
const chave = /-----BEGIN (?:RSA )?PRIVATE KEY-----[^]+?-----END (?:RSA )?PRIVATE KEY-----/.exec(fs.readFileSync(process.argv[2], 'utf8'))[0];
const soma = (b) => crypto.createHash('sha256').update(b).digest('hex');
const lista = (d, r = '') => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? lista(path.join(d, e.name), r + e.name + '/') : [r + e.name]));
const empacota = (troca) => zlib.brotliCompressSync(Buffer.from(JSON.stringify({ arquivos: Object.fromEntries(lista(www).map((n) => { let b = fs.readFileSync(path.join(www, n)); if (n === 'jogo.js') b = troca(b); return [n, b.toString('base64')]; })) })), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 3 } });
const bom = empacota((b) => Buffer.from(b.toString('utf8').replaceAll(V.versionName, N.versionName))), quebrado = empacota(() => Buffer.from('throw new Error("quebrado")'));
const exe = Buffer.concat([Buffer.from('MZ'), Buffer.alloc(300000)]);
let site = {}, pedidos = [];
const MOTOR = +/const MOTOR = (\d+);/.exec(fs.readFileSync(path.join(APP, 'resources/app/main.js'), 'utf8'))[1];
const oferece = (pac, { motor = MOTOR, estraga } = {}) => {
  const p = { arquivo: 'p.bin', tamanho: pac.length, sha256: soma(pac) }, i = { arquivo: 'i.exe', tamanho: exe.length, sha256: soma(exe) };
  const m = { ...N, motor, pacote: p, instalador: i }; m.assinatura = crypto.sign('sha256', Buffer.from([m.versionCode, m.versionName, motor, p.arquivo, p.tamanho, p.sha256, i.arquivo, i.tamanho, i.sha256].join('|')), chave).toString('base64');
  if (estraga === 'manifesto') m.versionCode++;
  site = { 'versao.json': Buffer.from(JSON.stringify(m)), 'p.bin': estraga === 'pacote' ? Buffer.concat([pac.subarray(0, -1), Buffer.from([pac.at(-1) ^ 1])]) : pac, 'i.exe': exe };
};
const srv = http.createServer((q, r) => { const n = q.url.slice(1).split('?')[0]; pedidos.push(n); if (!site[n]) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-length': site[n].length }); r.end(site[n]); });
const abre = async (dados, extra = {}) => {
  const a = await _electron.launch({ executablePath: path.join(APP, 'Advan'), args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], env: { ...process.env, ADVAN_PASTA_DADOS: dados, ADVAN_SITE: `http://127.0.0.1:${srv.address().port}/`, ...extra } });
  const p = await a.firstWindow(); return { a, p };
};
const pronto = (p) => p.waitForFunction(() => window.ADVAN && window.__advanAtualiza, null, { timeout: 60000 });
const pagina = (p) => p.waitForSelector('.tit .rod', { state: 'attached', timeout: 60000 }).then((e) => e.textContent()).then((t) => t.includes(N.versionName)); // a versão que está rodando, no rodapé do título (o aviso de versão nova também tem o número)
let ruins = 0; const ok = (c, t) => { console.log(c ? 'ok  ' : 'RUIM', t); if (!c) ruins++; };
const novaPasta = () => fs.mkdtempSync(path.join(os.tmpdir(), 'advan-'));
const ouve = (p) => p.evaluate(() => { window.__t = []; AdvanPC.aoAvisar((t, v) => window.__t.push(t + ':' + v)); AdvanPC.procurarAtualizacao(); });
const espera = (p, t) => p.waitForFunction((t) => window.__t.some((x) => x.startsWith(t)), t, { timeout: 30000 }).then(() => true, () => false);
const recarregou = (p) => p.waitForFunction(() => !window.__t && document.readyState === 'complete', null, { timeout: 60000 });
const casos = {
  async normal() {
    const d = novaPasta(); oferece(bom); let { a, p } = await abre(d); await pronto(p); ok(!(await pagina(p)), 'abre o jogo do instalador');
    await p.evaluate(() => localStorage.setItem('teste-salvo', 'fica')); await ouve(p); ok(await espera(p, 'disponivel:' + N.versionName), 'avisa que saiu versão');
    await p.evaluate(() => AdvanPC.atualizar()); await recarregou(p); await pronto(p);
    ok(await pagina(p), 'recarrega já na versão nova'); ok(await p.evaluate(() => localStorage.getItem('teste-salvo')) === 'fica', 'o jogo salvo continua'); ok(!pedidos.includes('i.exe'), 'não baixou o instalador');
    await ouve(p); ok(!(await Promise.race([espera(p, 'disponivel'), new Promise((r) => setTimeout(() => r(false), 3000))])), 'não oferece a mesma versão de novo'); await a.close();
    ({ a, p } = await abre(d)); await pronto(p); ok(await pagina(p), 'continua na nova depois de fechar e abrir'); await p.waitForTimeout(2500); ok(JSON.parse(fs.readFileSync(path.join(d, 'jogo/ativo.json'))).tentativas === 0, 'marca que abriu bem'); await a.close();
  },
  async falsos() {
    const d = novaPasta(); oferece(bom, { estraga: 'manifesto' }); const { a, p } = await abre(d); await pronto(p); await ouve(p); ok(!(await Promise.race([espera(p, 'disponivel'), new Promise((r) => setTimeout(() => r(false), 4000))])), 'recusa versão sem a assinatura certa');
    oferece(bom, { estraga: 'pacote' }); await ouve(p); await espera(p, 'disponivel'); await p.evaluate(() => AdvanPC.atualizar()); ok(await espera(p, 'erro'), 'recusa pacote estragado'); ok(!fs.existsSync(path.join(d, 'jogo/ativo.json')), 'e nada muda no programa'); await a.close();
  },
  async quebrado() {
    const d = novaPasta(); oferece(quebrado); let { a, p } = await abre(d); await pronto(p); await ouve(p); await espera(p, 'disponivel'); await p.evaluate(() => AdvanPC.atualizar()); await recarregou(p); await a.close();
    ({ a, p } = await abre(d, { ADVAN_SITE: 'http://127.0.0.1:1/' })); await p.waitForTimeout(3000); console.log('     ', fs.readFileSync(path.join(d, 'jogo/ativo.json'), 'utf8'), await p.evaluate(() => [!!window.ADVAN, !!window.AdvanPC])); await a.close(); ({ a, p } = await abre(d, { ADVAN_SITE: 'http://127.0.0.1:1/' })); p.on('console', (m) => console.log('     ', m.text().slice(0, 200))); ok(await pronto(p).then(() => true, (e) => (console.log(e.message.slice(0, 200), fs.readFileSync(path.join(d, 'jogo/ativo.json'), 'utf8')), false)), 'versão que não abre: volta sozinho para a do instalador'); await a.close();
  },
  async motor() {
    const d = novaPasta(); oferece(bom, { motor: MOTOR + 1 }); const { a, p } = await abre(d, { ADVAN_TESTE_ATUALIZAR: '1', TMPDIR: d }); await pronto(p); await ouve(p); await espera(p, 'disponivel'); await p.evaluate(() => AdvanPC.atualizar()); await espera(p, 'confirme'); await p.waitForTimeout(1500);
    ok(fs.existsSync(path.join(d, `Advan_Instalador_${N.versionName}.exe.rodou`)), 'motor novo: baixa e roda o instalador'); await a.close();
  },
};
srv.listen(0, '127.0.0.1', async () => { for (const n of process.argv[3] ? process.argv[3].split(',') : Object.keys(casos)) { pedidos = []; try { await casos[n](); } catch (e) { ok(false, n + ': ' + e.message.split('\n')[0]); } } console.log(ruins ? ruins + ' problemas' : 'tudo certo'); process.exit(ruins ? 1 : 0); });
