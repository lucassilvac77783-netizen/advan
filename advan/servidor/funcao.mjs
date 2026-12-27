// Função da Netlify que atende /api/sala. Vai para o site por ferramentas/wiki/site.py. O CORS é para os aplicativos, que não moram no endereço do site.
import { atender } from './sala.mjs';
import { abreBanco } from './banco.mjs';
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'cache-control': 'no-store' };
export default async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS }); if (req.method !== 'POST') return Response.json({ erro: 'pedido' }, { status: 405, headers: CORS });
  const txt = await req.text(); let q = null; if (txt.length < 16e3) try { q = JSON.parse(txt); } catch { /* pedido torto: atender recusa */ }
  const r = await atender(q, abreBanco()); return Response.json(r.corpo, { status: r.status, headers: CORS });
};
export const config = { path: '/api/sala' };
