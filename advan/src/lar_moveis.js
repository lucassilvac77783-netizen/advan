// Onde dá para sentar e deitar em casa.
/** assentos. h: altura. z: quanto para a frente. l: um lugar por pessoa. f: até onde o assento vai para a frente */
export const ASSENTO = {
  cadeira: { h: .505, z: .03, f: .26 }, poltrona: { h: .56, z: .1, f: .425 }, sofa: { h: .56, z: .1, f: .425, l: [-.41, .41] }, cadeirao: { h: .53, z: .06, f: .39 }, poltrona_vagao: { h: .56, z: .1, f: .425 }, poltrona_doutor: { h: .62, z: .1, f: .425 }, cadeira_balanco: { h: .57, z: .06, f: .32 }, banco_janela: { h: .46, z: .08, f: .315, l: [-.27, .27] },
};
/** bancos do cenário, que não são móveis de casa */
export const BANCOS = { assento: { h: .48, z: 0, f: .19 }, banco: { h: .525, z: .03, f: .25 }, tronco: { h: .53, z: 0, f: .25 }, laje: { h: .345, z: .3, f: .9 } };
/** quanto para a frente a pessoa senta: o joelho passa da beirada e a canela desce por fora do móvel, seja qual for o tamanho da perna */
export function encaixe(tipo, h, P) { const A = ASSENTO[tipo] || BANCOS[tipo], e = P.corpo.scale, q = Math.max(-.35, Math.min(.42, (h / e.y + .085 - .44) / .36)); return Math.max(A.z, A.f + .085 * e.z - .36 * e.y * Math.sqrt(1 - q * q)); }
/** acha o assento em que a pessoa está e acerta altura e lugar */
export function acomoda(R, g) {
  let b = null, m = .9; for (const s of R.assentos || []) { const dx = g.x - s.x, dz = g.z - s.z, c = Math.cos(s.ry), n = Math.sin(s.ry), lado = dx * c - dz * n, fr = dx * n + dz * c; if (Math.abs(lado) > s.l / 2 || Math.abs(fr) > m || Math.cos(g.ry - s.ry) < .5) continue; m = Math.abs(fr); b = { s, lado, c, n }; }
  if (!b) return null; const { s, lado, c, n } = b, A = ASSENTO[s.tipo] || BANCOS[s.tipo], v = A.l ? A.l.reduce((p, q) => (Math.abs(q - lado) < Math.abs(p - lado) ? q : p)) : s.tipo in ASSENTO ? 0 : lado, z = encaixe(s.tipo, A.h, g.P); g.x = s.x + v * c + z * n; g.z = s.z - v * n + z * c; g.ry = g.ry0 = s.ry; return A.h;
}
/** camas. y: altura do colchão. l: um lugar por pessoa. gira: deitado de comprido no x */
export const CAMAS = { cama: { y: .62, l: [-.27, .27] }, cama_ana: { y: .54, l: [-.3, .3] }, maca: { y: .76, l: [0] }, diva: { y: .47, l: [0], gira: 1 } };
