// Quem vende mapa em cada cidade, e o sinal de mapa dobrado que marca a porta (ou a banca) deles nos três mapas.
import { CIDADE_MAPA } from './mapa_dados.js';

/** predio: atende dentro dele. x, z: banca na praça. Toda cidade onde se começa o jogo tem de ter um */
export const CARTOGRAFOS = {
  barrovelho: { quem: 'lirien', predio: 'mapas1' }, valdoria: { quem: 'teodoro', predio: 'mapas2' }, altaneira: { quem: 'galdino', predio: 'observatorio' }, uniao: { quem: 'melisande', predio: 'mapas_uniao' },
  naelis: { quem: 'lunor', x: -7.5, z: 10.5 }, toldur: { quem: 'bragi', x: -4.6, z: -21.5 }, karn: { quem: 'edda', predio: 'tuneis' }, ssathra: { quem: 'suri', predio: 'mapasl' },
};
/** onde fica a cartografia da cidade, ou nada */
export function cartografia(id) { const c = CARTOGRAFOS[id]; if (!c) return null; if (!c.predio) return c; const p = CIDADE_MAPA[id]?.p.find((q) => q[0] === c.predio); return p ? { quem: c.quem, predio: c.predio, x: p[1], z: p[2] } : null; }
/** o mapa dobrado, desenhado no meio de (x, y). r: metade da largura */
export function sinalMapa(g, x, y, r) {
  g.save(); g.translate(x, y); g.scale(r / 10, r / 10); g.lineJoin = 'round'; g.beginPath(); for (const [i, [a, b]] of [[-10, -6], [-3.4, -8.6], [3.4, -6], [10, -8.6], [10, 6], [3.4, 8.6], [-3.4, 6], [-10, 8.6]].entries()) i ? g.lineTo(a, b) : g.moveTo(a, b); g.closePath();
  g.fillStyle = '#fff4d2'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#1d1420'; g.stroke(); g.beginPath(); g.moveTo(-3.4, -8.6); g.lineTo(-3.4, 6); g.moveTo(3.4, -6); g.lineTo(3.4, 8.6); g.lineWidth = 1.6; g.stroke(); g.beginPath(); g.moveTo(-7.4, 3.4); g.quadraticCurveTo(-2, -5, 1, 1); g.quadraticCurveTo(4, 5, 7, -2.6); g.strokeStyle = '#c8452f'; g.lineWidth = 2.4; g.stroke(); g.restore();
}
/** o mesmo desenho para as telas em página */
export const CARTA_SVG = '<svg viewBox="-12 -11 24 22" aria-hidden="true"><path d="M-10-6-3.400-8.600 3.400-6 10-8.600V6L3.400 8.600-3.400 6-10 8.600Z" fill="#fff4d2" stroke="#1d1420" stroke-width="2.400" stroke-linejoin="round"/><path d="M-3.400-8.600V6M3.400-6V8.600" stroke="#1d1420" stroke-width="1.300"/><path d="M-7.400 3.400Q-2-5 1 1T7-2.600" fill="none" stroke="#c8452f" stroke-width="2.200"/></svg>';
