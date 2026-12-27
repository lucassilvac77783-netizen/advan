// Entra em cada loja, anda até quem atende, confere se dá para falar e volta para a rua. Uso: node testes/lojas.cjs [barrovelho|valdoria|cinzal|marco|porto]
const { abre } = require('./apoio/abre.cjs'), fs = require('fs'), src = fs.readFileSync(__dirname + '/fisica.cjs', 'utf8'), arma = 'espada', so = 'lojas', save = eval('(' + src.match(/const save = (\{.*?\});\n/)[1] + ')'), regs = process.argv[2] ? [process.argv[2]] : ['barrovelho', 'valdoria', 'cinzal', 'marco', 'porto'];
Promise.all(regs.map(async (reg) => {
  const { p, fim, erros } = await abre({ w: 480, h: 320, save }); await p.addScriptTag({ path: __dirname + '/apoio/bot.js' }); await p.waitForSelector('[data-v=continuar]'); await p.locator('[data-v=continuar]').click(); await p.waitForFunction(() => ADVAN.jogando && !ADVAN.trocando, null, { timeout: 60000 });
  const r = await p.evaluate(async (reg) => {
    const J = ADVAN, S = J.S, o = []; for (const id of reg === 'barrovelho' || reg === 'valdoria' ? ['minha1', 'minha2'] : []) { S.ouro += 5000; J.lojaR.abrirLoja(S, id); S.loja[id].ajud = id === 'minha1' ? 'bal_tilda' : 'bal_wick'; } J.laco = () => {}; BOT.semDesenho(true); let ruins = 0; const nota = (ok, t) => { if (!ok) { ruins++; o.push('RUIM ' + t); } };
    for (const hora of [10, 22]) {
      S.hora = hora; if (J.reg.id !== reg) await J._regiao(reg); else J.gente.chegar(J.reg); BOT.passo(20); const portas = J.reg.portas.slice(); if (hora > 20 && reg === 'valdoria') portas.length = 2;
      for (const q of portas) {
        J.jog.por(q.x, q.z, q.ry); BOT.passo(9); nota(J.inter?.acao === 'entrarLoja' || J.inter?.texto?.startsWith('Falar'), `${q.id}: na porta aparece "${J.inter?.texto}"`); nota(J.reg.enterrado(J.jog.x, J.jog.z, .36) < .05, `${q.id}: porta enterrada`);
        const g0 = J.gente.l.find((g) => g.id && g.fixo && g.id !== 'guarda1'); await J.entrarLoja(q.id); BOT.passo(4); const R = J.reg; nota(R.predio === q.id, `${q.id}: não entrou`); const d = J.gente.l.find((g) => g.id && g.pose !== 'sentado') || J.gente.l.find((g) => g.id), noite = hora > 20;
        if (d) { const c = R.caminho([J.jog.x, J.jog.z], [d.x, d.z], .36); let perto = 9, alvo = null; for (const g of J.gente.l) { nota(R.enterrado(g.x, g.z, .2) < .12 || g.pose === 'sentado' || g.quieto, `${q.id}: ${g.id || g.N.nome} dentro de algo ${R.enterrado(g.x, g.z, .2).toFixed(2)}`); } for (let a = 0; a < 24; a++) for (const m of [1.0, 1.3, 1.6, 1.9, 2.2]) { const x = d.x + Math.sin(a * .262) * m, z = d.z + Math.cos(a * .262) * m, [u, v] = R.empurrar(x, z, .36); if (Math.hypot(u - x, v - z) < .05 && !alvo && (R.caminho([J.jog.x, J.jog.z], [u, v], .36))) alvo = [u, v]; } nota(alvo, `${q.id}: não dá para chegar em ${d.id}`); if (alvo) { J.jog.por(...alvo, 0); BOT.passo(6); perto = Math.hypot(J.jog.x - d.x, J.jog.z - d.z); nota(/^Falar/.test(J.inter?.texto || ''), `${q.id}: perto de ${d.id} (${perto.toFixed(2)}) aparece "${J.inter?.texto}"`); } o.push(`${hora}h ${q.id}: ${d.id}, ${J.gente.l.length} pessoas, usa: ${R.inter.map((i) => i.texto).join(', ')}`); } else o.push(`${hora}h ${q.id}: ninguém, usa: ${R.inter.map((i) => i.texto).join(', ')}`);
        for (const i of R.inter) { const [u, v] = R.livre(i.x, i.z); nota(Math.hypot(u - i.x, v - i.z) < i.raio - .2, `${q.id}: "${i.texto}" fora do alcance`); }
        await J.sairLoja(); BOT.passo(2); nota(J.reg.id === reg && Math.hypot(J.jog.x - q.x, J.jog.z - q.z) < 1.2, `${q.id}: saiu em ${J.jog.x.toFixed(1)}, ${J.jog.z.toFixed(1)}`);
      }
      o.push(`${hora}h na rua: ${J.gente.l.filter((g) => g.id).map((g) => g.id).join(' ')}, mais ${J.gente.l.filter((g) => !g.id).length}`);
    }
    return { ruins, o }; }, reg);
  console.log(`== ${reg}: ${r.ruins} problemas\n${r.o.map((l) => '  ' + l).join('\n')}`); if (erros.length) console.log('ERROS', erros.slice(0, 4)); await fim(); return r.ruins + erros.length;
})).then((l) => process.exit(l.some((n) => n) ? 1 : 0)).catch((e) => { console.log('FALHA', e.message.slice(0, 800)); process.exit(1); });
