import { getStore } from '@netlify/blobs';
export const abreBanco = () => { const s = getStore({ name: 'salas', consistency: 'strong' }); return { le: (k) => s.get(k, { type: 'json' }), poe: (k, v) => s.setJSON(k, v), tira: (k) => s.delete(k), lista: async (prefix) => (await s.list(prefix ? { prefix } : {})).blobs.map((b) => b.key) }; };
