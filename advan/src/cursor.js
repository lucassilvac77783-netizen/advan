// Cursor do mouse desenhado no traço do jogo. Quatro formas, na cor que a pessoa quiser.
const K = '#1d1420', L = '#e0b75c', B = '#f6f0df', V = '#d8463a';
const claro = (c, k) => { const n = parseInt(c.slice(1), 16), f = (s) => Math.round(((n >> s) & 255) + (255 - ((n >> s) & 255)) * k); return `rgb(${f(16)},${f(8)},${f(0)})`; };
const p = (d, f, w = 1.7) => `<path d="${d}" fill="${f}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`, tr = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** cada forma: [desenho(cor, aceso), ponto que clica] */
const FORMAS = {
  pena: ['Pena', (c, a) => p('M2 2C9 3.500 20 9 25 17c2.500 4 3 8 3.500 12-4-1-8-2-11.500-5C10 18.500 4 9 2 2z', c) + p('M2 2C9 3.500 20 9 25 17c1 1.500 1.700 3.200 2.200 5L2 2z', claro(c, .42), 1.2) + tr('M2 2l24.500 26', K, 1.5) + p('M2 2l5.500 2.200-3.300 3.400z', a ? '#fff2b0' : L, 1.3), [2, 2]],
  luva: ['Luva', (c, a) => p('M8.500 3.500c1.800-1 3.300.2 3.800 2l1.500 6 1-.4c1.300-.5 2.600-.2 3.200.9 1.200-.8 2.700-.4 3.400.9 1.400-.6 2.900 0 3.400 1.400l1.700 5.200c.8 3-1 5.500-4 6.600-3.500 1.200-6.500.6-8.700-1.800L6.500 17c-1.200-1.600-.8-3 .4-3.600 1-.5 2-.2 2.900.7l.8.9L7.200 6c-.4-1.200.2-2.100 1.300-2.500z', B) + p('M12.500 25.500l11.500-3.900 1.900 5-11.700 4z', c) + (a ? tr('M3 3.500L1.500 2M6.500 1.500L6.300.700M2.500 7.500l-1.700.3', L, 1.7) : ''), [8, 4]],
  espada: ['Espada', (c, a) => p('M2 2l6.500 1.500L21 16l-5 5L3.500 8.500z', a ? '#fffbe2' : '#dfe6ee') + tr('M4.500 4.500l13 13', '#9fabbb', 1.4) + p('M23.500 12.500l2.300 2.300-11 11-2.300-2.300z', L) + p('M20.500 18.500l6 6-2.500 2.500-6-6z', '#7a4a32') + `<circle cx="27.300" cy="27.300" r="2.900" fill="${c}" stroke="${K}" stroke-width="1.700"/>`, [2, 2]],
  joia: ['Seta de joia', (c, a) => p('M2 2l22 8.500-9 3.700L11.300 24z', a ? '#ffe9a8' : L) + p('M6.500 6.500l10.500 4.200-4.300 1.900-1.900 4.300z', c, 1.2) + p('M15 15l9.500 9.500-2.700 2.700L12.500 18z', L), [2, 2]],
};
export const CURSORES = Object.fromEntries(Object.entries(FORMAS).map(([k, f]) => [k, f[0]]));
const url = (s, [x, y], reserva) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${s}</svg>`)}") ${x} ${y}, ${reserva}`;
const mira = () => tr('M16 4v7M16 21v7M4 16h7M21 16h7', K, 5.2) + `<circle cx="16" cy="16" r="8.500" fill="none" stroke="${K}" stroke-width="5"/><circle cx="16" cy="16" r="8.500" fill="none" stroke="${V}" stroke-width="2.200"/>` + tr('M16 4v7M16 21v7M4 16h7M21 16h7', V, 2.4) + `<circle cx="16" cy="16" r="1.900" fill="${B}" stroke="${K}" stroke-width="1"/>`;
const gira = (c) => tr('M7 12a10 7 0 0 1 18 0M25 20a10 7 0 0 1-18 0', K, 6) + tr('M7 12a10 7 0 0 1 18 0M25 20a10 7 0 0 1-18 0', c, 2.8) + p('M21 11l5.500 3.500L28 8z', c) + p('M11 21l-5.500-3.500L4 24z', c);
/** escreve as formas no documento; quem escolhe qual aparece é o CSS */
export function aplicaCursor(conf, mana) {
  const e = document.documentElement.style, c = conf.corCursor && conf.corCursor !== 'mana' ? conf.corCursor : mana || '#3fb7d6', f = FORMAS[conf.cursor || 'joia']; if (!f) { for (const k of ['--cur', '--curP', '--curX', '--curG']) e.removeProperty(k); return; }
  e.setProperty('--cur', url(f[1](c, false), f[2], 'auto')); e.setProperty('--curP', url(f[1](claro(c, .25), true), f[2], 'pointer')); e.setProperty('--curX', url(mira(), [16, 16], 'crosshair')); e.setProperty('--curG', url(gira(c), [16, 16], 'grabbing'));
}
/** o mesmo desenho para mostrar nos Ajustes */
export const desenhoCursor = (k, c) => `<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">${FORMAS[k][1](c, false)}</svg>`;
