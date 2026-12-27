// O que alguém segura enquanto faz o que gosta: caderno, violino, crochê, pilão, pedra, chapéu.
import * as T from 'three';
import { Montador, cx, cil, esf, trap, tor } from './geo.js';
import { matCena } from './toon.js';

const FAZ = {
  caderno(A) { A(cx(), '#6b4030', { y: -.012, sx: .34, sy: .018, sz: .25 }); for (const s of [-1, 1]) { A(cx(), '#f4ead2', { x: s * .08, y: .006, sx: .15, sy: .02, sz: .22, rz: s * .06 }); for (let i = 0; i < 4; i++) A(cx(), i % 2 ? '#7a6a58' : '#5a86a0', { x: s * .08, y: .02 + i * .0004, z: -.07 + i * .045, sx: .1 - i * .012, sy: .004, sz: .008, rz: s * .06 }, false); } },
  croche(A) { A(esf(12, 8), '#c8505a', { x: 0, sx: .13, sy: .08, sz: .12 }); A(tor(.2, 6, 14), '#f0e0c0', { y: -.03, sx: .12, sy: .11, sz: .12, rx: Math.PI / 2 }); for (const s of [-1, 1]) A(cil(1, .4, 5), '#d9b25a', { x: s * .09, y: .05, sx: .009, sz: .009, sy: .26, rz: s * .9 }); A(esf(10, 7), '#c8505a', { x: .2, y: -.12, s: .06 }); },
  pilao(A) { A(cil(1.25, .8, 10), '#8a8478', { y: -.03, sx: .085, sz: .085, sy: .13 }); A(cil(1.05, 1.05, 10), '#b0402c', { y: .035, sx: .085, sz: .085, sy: .01 }, false); A(cil(.8, 1.2, 7), '#c2b8a4', { x: -.03, y: .1, sx: .022, sz: .022, sy: .2, rz: .35 }); },
  pedra(A) { A(esf(5, 4), '#6ac0b0', { sx: .085, sy: .075, sz: .07 }); A(esf(5, 4), '#b8f0e0', { x: .02, y: .03, z: .03, s: .045 }, false); A(cx(), '#e8d8b8', { x: -.08, y: .03, z: .01, sx: .09, sy: .03, sz: .08, rz: .4 }); },
  chapeu(A) { A(cil(1, 1, 14), '#7a4a30', { y: -.03, sx: .2, sz: .2, sy: .02 }); A(cil(.8, 1, 12), '#8a5638', { y: .04, sx: .11, sz: .11, sy: .13 }); A(cil(1.02, 1.02, 12), '#d9b25a', { y: 0, sx: .11, sz: .11, sy: .03 }, false); A(trap(.2, .6), '#e05a3a', { x: .1, y: .02, z: .02, sx: .05, sy: .2, sz: .014, rz: -.35 }); },
  // nasce com o queixo na origem e o braço para +z
  violino(A) { A(cil(1, 1, 14), '#a8562c', { z: .07, sx: .085, sz: .075, sy: .045 }); A(cil(1, 1, 14), '#a8562c', { z: .2, sx: .07, sz: .065, sy: .045 }); A(cx(), '#a8562c', { z: .135, sx: .09, sy: .044, sz: .09 }); A(cx(), '#2e2320', { z: .29, y: .03, sx: .028, sy: .014, sz: .3 }); A(cx(), '#8a4424', { z: .36, y: .012, sx: .026, sy: .03, sz: .17 }); A(esf(7, 5), '#5a2c1c', { z: .46, y: .01, s: .026 }); A(cx(), '#f0e0b8', { z: .15, y: .034, sx: .05, sy: .024, sz: .012 }); for (const s of [-1, 1]) A(cx(), '#2e2320', { x: s * .032, z: .15, y: .0235, sx: .007, sy: .004, sz: .06 }, false); for (const s of [-.3, 1, -1]) A(cx(), '#f8f0dc', { x: s * .008, z: .25, y: .044, sx: .002, sy: .002, sz: .38 }, false); },
  arco(A) { A(cx(), '#5a3020', { z: .24, y: .02, sx: .012, sy: .012, sz: .58 }); A(cx(), '#f4ecd8', { z: .24, y: -.005, sx: .012, sy: .004, sz: .54 }, false); A(cx(), '#2e2320', { z: -.02, y: .005, sx: .016, sy: .03, sz: .05 }); },
};
const LUGAR = { violino: [.07, .37, .1], caderno: [0, .2, .44], chapeu: [0, .2, .46] }, CORDA = new T.Vector3(0, .05, .24), p = new T.Vector3(), q = new T.Vector3();
const malha = (t) => { const m = new Montador(); FAZ[t]((g, c, o, l) => m.add(g, c, o, 0, l)); return m.malha(matCena, { recebe: false }); };

/** prende o objeto na frente do peito de P. Devolve quem o anima e desfaz */
export function criarObjeto(P, tipo) {
  const o = malha(tipo), t = P.ossos.tronco; o.position.set(...(LUGAR[tipo] || [0, .21, .4])); if (tipo === 'caderno') o.rotation.x = -.4; let arco = null; if (tipo === 'violino') { o.rotation.set(-.2, .74, .28, 'YXZ'); arco = malha('arco'); t.add(arco); } t.add(o);
  return { tipo, anima() { if (!arco) return; P.maoD.updateWorldMatrix(true, false); P.maoD.getWorldPosition(p); t.worldToLocal(p); arco.position.copy(p); o.updateMatrix(); q.copy(CORDA).applyMatrix4(o.matrix); const d = q.sub(p); arco.rotation.set(-Math.atan2(d.y, Math.hypot(d.x, d.z)), Math.atan2(d.x, d.z), 0, 'YXZ'); }, soltar() { for (const m of [o, arco]) if (m) { m.traverse((k) => k.geometry?.dispose()); m.removeFromParent(); } } };
}
