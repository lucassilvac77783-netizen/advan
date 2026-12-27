// Advan para Windows: aplicativo instalado (Electron), com atualização pelo próprio jogo.
//  - o jogo (www/) vem junto e abre sem internet; o progresso fica em %APPDATA%\Advan;
//  - ao abrir, e a cada 30 minutos, o jogo procura versão nova no site e oferece atualizar;
//  - quase sempre baixa só o pacote do jogo (poucos MB), que fica em %APPDATA%\Advan\jogo. O instalador
//    inteiro só é baixado quando o programa em volta muda: nesse caso, aumente MOTOR.
'use strict';
const { app, BrowserWindow, dialog, net, ipcMain, Menu, protocol, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { pathToFileURL } = require('url');
const { spawn } = require('child_process');
const crypto = require('crypto');
const zlib = require('zlib');

const VERSAO = require('./versao.json'); // { versionCode, versionName }, posto pelo build
const MOTOR = 1; // aumente ao mudar main.js, preload.js ou o Electron: aí a atualização traz o instalador inteiro
const SITE = process.env.ADVAN_SITE || 'https://advan-wiki.netlify.app/jogo/';
const CHAVE = fs.readFileSync(path.join(__dirname, 'chave-publica.pem'));
const JUNTO = path.join(__dirname, 'www'); // o jogo que veio no instalador

app.setPath('userData', process.env.ADVAN_PASTA_DADOS || path.join(app.getPath('appData'), 'Advan'));
app.setAppUserModelId('com.lucas.advan');
// usa a placa de vídeo mesmo que o Chromium a tenha na lista de bloqueio, e a mais forte quando há duas
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('disable-component-update'); // o motor não baixa nada por conta própria
app.commandLine.appendSwitch('disable-features', 'WebContentsForceDark');
// endereço fixo para o jogo salvo continuar no mesmo lugar em toda versão
protocol.registerSchemesAsPrivileged([{ scheme: 'advan', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

/* ---------------- qual jogo abrir: o do instalador ou o pacote baixado depois ---------------- */
const PACOTES = path.join(app.getPath('userData'), 'jogo'), ATIVO = path.join(PACOTES, 'ativo.json');
let WWW = JUNTO, codigo = Number(VERSAO.versionCode);
const guardaAtivo = (a) => { fs.writeFileSync(ATIVO + '.novo', JSON.stringify(a)); fs.renameSync(ATIVO + '.novo', ATIVO); };
const leAtivo = () => { try { return JSON.parse(fs.readFileSync(ATIVO, 'utf8')); } catch { return null; } };
/** o pacote só vale se for mais novo que o instalador e do mesmo motor; se ele não abrir em duas tentativas, volta ao do instalador */
function escolheJogo() {
  const a = leAtivo(), pasta = a && path.join(PACOTES, String(Number(a.versionCode)));
  if (a && Number(a.versionCode) > Number(VERSAO.versionCode) && a.motor === MOTOR && (a.tentativas || 0) < 2 && fs.existsSync(path.join(pasta, 'index.html'))) {
    guardaAtivo({ ...a, tentativas: (a.tentativas || 0) + 1 });
    WWW = pasta; codigo = Number(a.versionCode);
  } else { WWW = JUNTO; codigo = Number(VERSAO.versionCode); }
  // sobras de versões antigas
  try { for (const n of fs.readdirSync(PACOTES)) if (/^\d+(\.parte)?$/.test(n) && path.join(PACOTES, n) !== WWW) fs.rmSync(path.join(PACOTES, n), { recursive: true, force: true }); } catch { /* ainda não há pacotes */ }
}
const endereco = () => `advan://jogo/${codigo}/index.html`; // cada versão no seu endereço: senão, ao trocar, a página reaproveita o jogo antigo da memória
/** o jogo abriu de verdade */
function abriuBem() { const a = leAtivo(); if (WWW !== JUNTO && a?.tentativas) guardaAtivo({ ...a, tentativas: 0 }); }

let janela = null;
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (!janela) return; if (janela.isMinimized()) janela.restore(); janela.focus(); });
  app.whenReady().then(iniciar);
  app.on('window-all-closed', () => app.quit());
}

function iniciar() {
  escolheJogo();
  protocol.handle('advan', (req) => {
    const arq = path.normalize(path.join(WWW, decodeURIComponent(new URL(req.url).pathname).replace(/^\/\d+\//, '/')));
    if (!arq.startsWith(WWW + path.sep)) return new Response('', { status: 404 });
    return net.fetch(pathToFileURL(arq).toString()).catch(() => new Response('', { status: 404 }));
  });
  Menu.setApplicationMenu(null);
  janela = new BrowserWindow({
    width: 1280, height: 720, minWidth: 800, minHeight: 450, show: false, backgroundColor: '#0d1e20', title: 'Advan',
    icon: path.join(__dirname, 'icone.ico'), autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, autoplayPolicy: 'no-user-gesture-required', spellcheck: false },
  });
  janela.maximize();
  janela.once('ready-to-show', () => janela.show());
  janela.webContents.on('before-input-event', (ev, e) => { if (e.type === 'keyDown' && (e.key === 'F11' || (e.key === 'Enter' && e.alt))) { janela.setFullScreen(!janela.isFullScreen()); ev.preventDefault(); } });
  janela.webContents.on('will-navigate', (ev, url) => { if (!url.startsWith('advan://')) ev.preventDefault(); });
  janela.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  janela.webContents.on('render-process-gone', () => { if (janela) janela.reload(); });
  janela.on('closed', () => { janela = null; });
  janela.loadURL(endereco());
}

/* ---------------- arquivos ---------------- */
ipcMain.handle('arquivo:salvar', async (ev, nome, texto) => {
  if (typeof texto !== 'string' || texto.length > 8 * 1024 * 1024) return false;
  const limpo = path.basename(String(nome)).replace(/[<>:"/\\|?*]/g, '') || 'advan.json';
  const destino = process.env.ADVAN_TESTE_SALVAR || (await dialog.showSaveDialog(janela, { title: 'Exportar jogo salvo', defaultPath: path.join(app.getPath('documents'), limpo), filters: [{ name: 'Jogo salvo do Advan', extensions: ['json'] }] })).filePath;
  if (!destino) return false;
  fs.writeFileSync(destino, texto);
  return true;
});
ipcMain.on('app:sair', () => app.quit());

/* ---------------- atualização ---------------- */
let nova = null, atualizando = false;
const avisa = (tipo, valor = '') => { if (janela) janela.webContents.send('atualizacao', tipo, String(valor)); };
const soma = (b) => crypto.createHash('sha256').update(b).digest('hex');

/** lê o versao.json do site; só aceita o que foi assinado com a chave do jogo */
async function leVersao() {
  const r = await net.fetch(SITE + 'versao.json?t=' + Date.now(), { signal: AbortSignal.timeout(8000), cache: 'no-store' });
  if (!r.ok) return null;
  const v = await r.json(), p = v.pacote, i = v.instalador;
  const texto = [v.versionCode, v.versionName, v.motor, p.arquivo, p.tamanho, p.sha256, i.arquivo, i.tamanho, i.sha256].join('|');
  if (!crypto.verify('sha256', Buffer.from(texto), CHAVE, Buffer.from(String(v.assinatura), 'base64'))) return null;
  return Number(v.versionCode) > codigo && /^[0-9.]{1,16}$/.test(v.versionName) ? v : null;
}
async function baixa({ arquivo, tamanho, sha256 }) {
  const r = await net.fetch(SITE + encodeURIComponent(arquivo), { cache: 'no-store' });
  if (!r.ok) throw new Error('resposta ' + r.status);
  const partes = [], leitor = r.body.getReader();
  let baixado = 0, ult = -1;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    partes.push(Buffer.from(value)); baixado += value.length;
    if (baixado > tamanho) throw new Error('arquivo inválido');
    const pc = Math.min(99, Math.floor(baixado * 100 / tamanho));
    if (pc !== ult) avisa('progresso', ult = pc);
  }
  const b = Buffer.concat(partes);
  if (b.length !== tamanho || soma(b) !== sha256) throw new Error('arquivo incompleto');
  return b;
}
/** abre o pacote (JSON comprimido: nome do arquivo → base64) numa pasta própria e passa a usar essa pasta */
function poePacote(b, v) {
  const { arquivos } = JSON.parse(zlib.brotliDecompressSync(b).toString('utf8'));
  const cod = Number(v.versionCode), destino = path.join(PACOTES, String(cod)), parte = destino + '.parte';
  fs.rmSync(parte, { recursive: true, force: true });
  for (const [nome, dado] of Object.entries(arquivos)) {
    const arq = path.normalize(path.join(parte, nome));
    if (!arq.startsWith(parte + path.sep)) throw new Error('arquivo inválido');
    fs.mkdirSync(path.dirname(arq), { recursive: true });
    fs.writeFileSync(arq, Buffer.from(dado, 'base64'));
  }
  fs.rmSync(destino, { recursive: true, force: true });
  fs.renameSync(parte, destino);
  guardaAtivo({ versionCode: cod, versionName: v.versionName, motor: MOTOR, tentativas: 0 });
}

ipcMain.on('atualizacao:procurar', async (ev, pagina) => {
  if (pagina === endereco()) abriuBem(); // um aviso atrasado da página antiga, no meio da troca, não vale
  if (atualizando || process.env.ADVAN_SEM_ATUALIZACAO) return;
  try { const v = await leVersao(); if (v && !atualizando) avisa('disponivel', (nova = v).versionName); } catch { /* sem internet */ }
});
ipcMain.on('atualizacao:instalar', async () => {
  if (!nova || atualizando) return;
  atualizando = true;
  try {
    const v = nova;
    if (v.motor === MOTOR) {
      poePacote(await baixa(v.pacote), v);
      avisa('confirme');
      await janela?.webContents.executeJavaScript('window.ADVAN?.jogando && void ADVAN.grava()').catch(() => {});
      nova = null; atualizando = false;
      setTimeout(() => { escolheJogo(); janela?.loadURL(endereco()); }, 800);
      return;
    }
    const destino = path.join(os.tmpdir(), `Advan_Instalador_${v.versionName}.exe`);
    fs.writeFileSync(destino, await baixa(v.instalador));
    avisa('confirme');
    setTimeout(() => {
      if (process.env.ADVAN_TESTE_ATUALIZAR) { fs.writeFileSync(destino + '.rodou', 'ok'); return; }
      // o instalador roda sozinho (/S), troca o programa e abre o jogo de novo (/ABRIR)
      spawn(destino, ['/S', '/ABRIR'], { detached: true, stdio: 'ignore' }).unref();
      app.quit();
    }, 800);
  } catch (e) {
    atualizando = false;
    avisa('erro', `Não deu para baixar a atualização (${e.message}). Tente mais tarde.`);
  }
});
