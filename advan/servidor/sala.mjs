// O "correio" do código de amigo. Só apresenta um aparelho ao outro; depois disso o jogo corre direto entre eles.
// A sala guarda pedidos e respostas de ligação por poucos minutos, sem nome nem jogo salvo.
// `banco`: { le(chave), poe(chave, valor), tira(chave), lista(prefixo) }, todos assíncronos.
const LETRAS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', DURA = 20 * 60e3, MAX = 12e3, PEDIDOS = 6;
const sorteia = (n, de = LETRAS) => { let s = ''; while (s.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n * 2))) if (b < 256 - (256 % de.length) && s.length < n) s += de[b % de.length]; return s; };
const erro = (status, erro) => ({ status, corpo: { erro } });
const texto = (v) => typeof v === 'string' && v.length > 0 && v.length <= MAX;

export async function atender(q, banco, agora = Date.now()) {
  if (!q || typeof q !== 'object') return erro(400, 'pedido');
  if (q.a === 'abre') {
    for (let i = 0; i < 5; i++) {
      const codigo = sorteia(6), velha = await banco.le(`${codigo}/sala`); if (velha && velha.ate > agora) continue;
      for (const k of await banco.lista(`${codigo}/`)) await banco.tira(k);
      const chave = sorteia(24); await banco.poe(`${codigo}/sala`, { chave, ate: agora + DURA }); return { status: 200, corpo: { codigo, chave, dura: DURA } };
    }
    return erro(503, 'cheio');
  }
  const codigo = String(q.codigo || ''); if (!/^[2-9A-HJKMNP-Z]{6}$/.test(codigo)) return erro(404, 'codigo');
  const sala = await banco.le(`${codigo}/sala`); if (!sala || sala.ate <= agora) return erro(404, 'codigo');
  const visita = String(q.visita || ''), visitaOk = /^[2-9A-HJKMNP-Z]{16}$/.test(visita);
  if (q.a === 'entra') {
    if (!texto(q.oferta)) return erro(400, 'pedido'); if ((await banco.lista(`${codigo}/p/`)).length >= PEDIDOS) return erro(429, 'cheio');
    const v = sorteia(16); await banco.poe(`${codigo}/p/${v}`, { oferta: q.oferta }); return { status: 200, corpo: { visita: v } };
  }
  if (q.a === 'resposta') { if (!visitaOk) return erro(400, 'pedido'); const r = await banco.le(`${codigo}/r/${visita}`); return { status: 200, corpo: { resposta: r?.resposta || null } }; }
  // daqui em diante, só quem abriu a sala
  if (typeof q.chave !== 'string' || q.chave !== sala.chave) return erro(403, 'chave');
  if (q.a === 'espera') { const l = []; for (const k of await banco.lista(`${codigo}/p/`)) { const p = await banco.le(k); if (p) l.push({ visita: k.split('/').pop(), oferta: p.oferta }); } return { status: 200, corpo: { pedidos: l } }; }
  if (q.a === 'responde') { if (!visitaOk || !texto(q.resposta)) return erro(400, 'pedido'); if (!(await banco.le(`${codigo}/p/${visita}`))) return erro(404, 'visita'); await banco.poe(`${codigo}/r/${visita}`, { resposta: q.resposta }); await banco.tira(`${codigo}/p/${visita}`); return { status: 200, corpo: {} }; }
  if (q.a === 'fecha') { for (const k of await banco.lista(`${codigo}/`)) await banco.tira(k); return { status: 200, corpo: {} }; }
  return erro(400, 'pedido');
}
/** apaga as salas vencidas e o que sobrou delas: o pedido de ligação tem o endereço de rede de quem jogou */
export async function limpa(banco, agora = Date.now()) {
  const l = await banco.lista(''), vivas = new Map(); let n = 0; for (const k of l) { const c = k.split('/')[0]; if (!vivas.has(c)) { const s = await banco.le(`${c}/sala`); vivas.set(c, !!s && s.ate > agora); } if (!vivas.get(c)) { await banco.tira(k); n++; } } return n;
}
/** banco de mentira, na memória, para os testes */
export const naMemoria = () => { const m = new Map(); return { m, le: async (k) => (m.has(k) ? structuredClone(m.get(k)) : null), poe: async (k, v) => { m.set(k, structuredClone(v)); }, tira: async (k) => { m.delete(k); }, lista: async (p) => [...m.keys()].filter((k) => k.startsWith(p)) }; };
