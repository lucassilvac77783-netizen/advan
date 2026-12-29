// Conversar com o par em pleno voo: ele continua na garupa, e a tecla de resposta não derruba ninguém. Uso: node testes/voo_papo.cjs
const { abre } = require('./apoio/abre.cjs'), fs = require('fs'), texto = fs.readFileSync(__dirname + '/fisica.cjs', 'utf8').match(/const save = (\{.*?\});\n/)[1];
const save = new Function('arma', 'so', `return (${texto});`)('espada', 'x'); delete save.pos;
(async () => {
  const { p, fim } = await abre({ w: 300, h: 200, save }); await p.addScriptTag({ path: __dirname + '/apoio/bot.js' }); await p.waitForSelector('[data-v=continuar]'); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 60000 });
  const o = await p.evaluate(async () => {
    const J = ADVAN, j = J.jog, S = J.S, o = [], ok = (c, t) => o.push(`${c ? 'ok  ' : 'RUIM'} ${t}`); J.laco = () => {}; BOT.semDesenho(true); S.nivel = 60; S.conjuge = S.junto = 'lirien'; J.monta.adota('dragao', { nivel: 60, nome: 'Brasa' }); S.pet = S.pets.at(-1).id; S.hora = 12; await J._regiao('campos'); BOT.passo(10);
    if (!J.monta.em) J.monta.subir(); BOT.passo(60); J.monta.voando = true; j.y += 25; const g = J.parceiro.g; ok(!!g, 'o par está junto'); J.ent.atualizar = () => { J.ent.mov.x = 0; J.ent.mov.y = -1; }; J.cam.yaw = j.ry + Math.PI;
    const voa = (n) => { let pior = 0; for (let i = 0; i < n; i++) { J.monta.voando = true; BOT.passo(1); pior = Math.max(pior, Math.hypot(g.x - j.x, g.z - j.z), Math.abs(g.P.raiz.position.y - j.P.raiz.position.y)); } return pior; };
    ok(voa(60) < 2.5, 'voam juntos'); const a = [j.x, j.z]; J.baloes.l = []; J.parceiro.dito = {}; J.parceiro.diz('monta'); voa(5); ok(J.baloes.l.some((b) => b.quem === g), 'o par falou'); J.botao('responder'); ok(!!g.falando, 'você respondeu'); const d = voa(240); ok(d < 2.5, `ele segue na garupa durante a conversa (${d.toFixed(2)} m)`); ok(Math.hypot(j.x - a[0], j.z - a[1]) > 15, 'e o dragão andou');
    J.parceiro.dito = {}; for (const b of [...J.baloes.l]) J.baloes._tira(b); voa(240); g.falando = null; J.parceiro.dito = {}; J.parceiro.diz('monta'); voa(5); J.botao('h0'); voa(5); ok(J.monta.em && J.monta.voando, 'apertar 1 no ar com o par falando não derruba'); return o;
  }); console.log(o.join('\n')); await fim(); process.exit(o.some((l) => /RUIM/.test(l)) ? 1 : 0);
})().catch((e) => { console.log('FALHA', e.message); process.exit(1); });
