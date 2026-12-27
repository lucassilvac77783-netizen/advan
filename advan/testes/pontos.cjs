// Ponto amarelo: todo passo de toda missão aponta um lugar no mapa, de qualquer região onde a pessoa esteja, e o lugar dá para alcançar.
// Uso: node testes/pontos.cjs [parte 0..3 | parte/de, como 5/12]
const { abre } = require('./apoio/abre.cjs'), fs = require('fs'), src = fs.readFileSync(__dirname + '/fisica.cjs', 'utf8'), arma = 'espada', so = 'npc', base = eval('(' + src.match(/const save = (\{.*?\});\n/)[1] + ')'), [parte, de] = process.argv[2] == null ? [null, 4] : [...process.argv[2].split('/').map(Number), 4];
(async () => {
  const { p, fim, erros } = await abre({ w: 320, h: 200, save: base }); await p.addScriptTag({ path: __dirname + '/apoio/bot.js' }); await p.waitForSelector('[data-v=continuar]'); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 60000 });
  const r = await p.evaluate(async ([parte, de]) => {
    const J = ADVAN, S = J.S, Q = J.missoes, M = Q.tudo, falta = {}, longe = {}; J.laco = () => {}; BOT.semDesenho(true); J.pausaIA = true; S.flags.ilha = 1; let n = 0; const regs = Object.keys(J.atlasIds()).filter((_, i) => parte == null || i % de === parte);
    for (const reg of regs) { await J._regiao(reg, 'renasce'); BOT.passo(2); const R = J.reg, [w, d] = R.tam; for (const [id, m] of Object.entries(M)) for (let k = 0; k < m.passos.length; k++) { S.missoes = { [id]: { p: k, n: 0 } }; J.gente.chegar(R); const q = Q.destino(id); n++; if (!q) (falta[`${id}.${k} (${m.passos[k].t} ${m.passos[k].ev || m.passos[k].id || m.passos[k].com || m.passos[k].alvo}, ${m.passos[k].onde || ''})`] ||= []).push(reg); else if (!(Math.abs(q.x) <= w / 2 + 6 && Math.abs(q.z) <= d / 2 + 6)) (longe[`${id}.${k}`] ||= []).push([reg, q.x | 0, q.z | 0]); } }
    // sem missão, os contratos da Guilda também apontam
    for (const reg of regs) { await J._regiao(reg, 'renasce'); S.missoes = {}; S.segue = null; J.gente.chegar(J.reg); for (const [t, a] of [['matar', 'lobo'], ['matar', 'morcego'], ['matar', 'afogado'], ['matar', 'esqueleto'], ['explorar', 'mina'], ['explorar', 'poco'], ['entregar', 'ferro'], ['entregar', 'couro']]) for (const feito of [0, 9]) { S.contratos.ativos = [{ id: 'k', t, alvo: a, n: 9, feito, txt: '' }]; n++; if (!Q.destino()) (falta[`contrato ${t} ${a} ${feito}`] ||= []).push(reg); } }
    S.contratos.ativos = [];
    // dentro de uma loja o ponto é a porta; dentro de uma masmorra que não é a da missão, a saída
    if (!parte) { const prova = (onde) => { for (const [id, m] of Object.entries(M)) for (let k = 0; k < m.passos.length; k++) { S.missoes = { [id]: { p: k, n: 0 } }; n++; if (!Q.destino(id)) (falta[`${id}.${k} ${onde}`] ||= []).push(J.reg.id); } }; await J._regiao('valdoria'); await J.entrarLoja('padaria'); BOT.passo(3); prova('na padaria'); await J.sairLoja?.(); await J._regiao('estrada'); J.telas.expedicao = async () => 1; await J.entrarExp('caverna'); BOT.passo(3); prova('na caverna'); }
    S.missoes = {}; return { n, falta, longe };
  }, [parte, de]);
  for (const [k, l] of Object.entries(r.falta)) console.log('SEM PONTO', k, 'em', l.length, l.slice(0, 5).join()); for (const [k, l] of Object.entries(r.longe)) console.log('FORA DO MAPA', k, JSON.stringify(l.slice(0, 3)));
  const ruim = Object.keys(r.falta).length + Object.keys(r.longe).length; console.log(`== pontos${parte ?? ''}: ${ruim} problemas em ${r.n} casos, ${erros.length} erros`, erros.slice(0, 2)); await fim(); process.exit(ruim || erros.length ? 1 : 0);
})().catch((e) => { console.log('FALHA', e.message.slice(0, 600)); process.exit(1); });
