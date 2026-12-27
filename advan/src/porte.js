// Porte das armas: como cada arma é carregada parado, andando, correndo e em guarda.
// Fora dos golpes a lâmina não segue o antebraço: ela aponta para onde uma pessoa de verdade a levaria.
import * as T from 'three';
import { clamp, damp } from './util.js';
const S = Math.sin, C = Math.cos;

/** d: para onde a arma aponta, no corpo (x- = lado direito, z+ = frente); w: para onde vira a largura; s: quanto escorrega na mão; chao: ponta de baixo apoiada; cabo: em pé sobre a própria cabeça;
 *  arrasta: [distância da cabeça, meia altura dela], raspando o chão; duas: onde a outra mão segura; mais: quanto o corpo se inclina com o peso */
const ombro = (f, i, bal = 0) => ({ bracoD: [-.5 + bal * .05, 0, -.16], antD: [-2.02, 0, 0], d: [-.24, .5 + bal * .03, -.84], w: [.25, .85, .45] });
const baixo = (f) => ({ bracoD: [.06, 0, -.2], antD: [-.3, 0, 0] });
export const CARGA = {
  espada: {
    parado: (f) => ({ ...baixo(f), d: [-.36, -.6, .72], w: [0, -.7, -.6] }),
    andar: (f) => ({ bracoD: [.16 - S(f) * .14, 0, -.24], antD: [-.3, 0, 0], d: [-.24, -.46 + C(f * 2) * .03, -.85], w: [0, -1, .3] }),
    correr: (f) => ({ bracoD: [.62 - S(f) * .16, 0, -.36], antD: [-.42, 0, 0], d: [-.26, -.2 + C(f * 2) * .05, -.94], w: [0, -1, .2] }),
    guarda: () => ({ bracoD: [-.62, 0, -.22], antD: [-1.05, 0, 0], d: [.16, .62, .77], w: [0, -.7, .7] }),
  },
  // martelo gigante: o peso manda. Parado, a cabeça descansa no chão; andando e correndo, vai arrastada atrás
  martelo: {
    parado: (f) => ({ bracoD: [-.62, .2, -.02], antD: [-.5, 0, 0], d: [.02, -.96, .16], w: [1, 0, 0], cabo: 1.02, duas: -.13 }),
    andar: (f) => ({ bracoD: [.4 - S(f) * .05, 0, -.26], antD: [-.12, 0, 0], d: [-.16, -.5, -.86], w: [1, 0, .1], s: .24, arrasta: [.84, .16], mais: { tronco: [.12, -.2, .04], cabeca: [-.1, .2, 0] } }),
    correr: (f) => ({ bracoD: [.5 - S(f) * .07, 0, -.3], antD: [-.1, 0, 0], d: [-.14 + S(f) * .05, -.5, -.86], w: [1, 0, .1 + S(f * 2) * .06], s: .28, arrasta: [.84, .16], mais: { tronco: [.16, -.3, .05], cabeca: [-.14, .3, 0] } }),
    guarda: () => ({ bracoD: [.12, 0, -.34], antD: [-.62, 0, 0], d: [-.42, -.3, -.86], w: [1, 0, 0], s: .12, duas: -.27, mais: { tronco: [.1, -.42, 0], cabeca: [-.08, .42, 0] } }),
  },
  cajado: {
    parado: () => ({ bracoD: [-.42, 0, -.3], antD: [-.78, 0, 0], d: [-.03, 1, .02], w: [1, 0, 0], chao: .55 }),
    andar: (f) => ({ bracoD: [-.42 - S(f) * .24, 0, -.3], antD: [-.72, 0, 0], d: [-.03, 1, -S(f) * .24], w: [1, 0, 0], chao: .55, ergue: Math.max(0, C(f)) * .13 }),
    correr: (f) => ({ bracoD: [.12 - S(f) * .14, 0, -.3], antD: [-1.12, 0, 0], d: [-.2, .5 + C(f * 2) * .03, -.84], w: [1, 0, 0], s: -.1 }),
    guarda: () => ({ bracoD: [-.62, 0, -.26], antD: [-.8, 0, 0], d: [.1, .84, .54], w: [1, 0, 0], s: -.12, duas: -.3 }),
  },
  lanca: {
    parado: () => ({ bracoD: [-.36, 0, -.32], antD: [-.8, 0, 0], d: [-.02, 1, 0], w: [1, 0, 0], chao: .6 }),
    andar: (f) => ({ bracoD: [-.3 - S(f) * .06, 0, -.16], antD: [-1.62, 0, 0], d: [-.1, .93, -.35], w: [1, 0, 0], s: -.28 }),
    correr: (f) => ({ bracoD: [.36 - S(f) * .1, 0, -.3], antD: [-.95, 0, 0], d: [-.04, .1 + C(f * 2) * .03, 1], w: [1, 0, 0], s: -.28 }),
    guarda: () => ({ bracoD: [.1, 0, -.34], antD: [-1.1, 0, 0], d: [.16, .22, .96], w: [1, 0, 0], s: -.2, duas: .42 }),
  },
  adaga: {
    parado: (f) => ({ ...baixo(f), d: [-.2, -.6, .78], w: [0, -.7, -.7] }), andar: (f) => ({ bracoD: [.1 - S(f) * .26, 0, -.2], antD: [-.4, 0, 0], d: [-.2, -.55, .8], w: [0, -1, 0] }),
    correr: (f) => ({ bracoD: [.5 - S(f) * .3, 0, -.32], antD: [-.7, 0, 0], d: [-.3, -.3, -.9], w: [0, -1, 0] }), guarda: () => ({ bracoD: [-.6, 0, -.25], antD: [-1.25, 0, 0], d: [.25, .3, .92], w: [0, -1, 0] }),
  },
  arco: {
    parado: () => ({ bracoD: [.05, 0, -.24], antD: [-.3, 0, 0], d: [-.1, -.3, .95], w: [1, 0, 0] }), andar: (f) => ({ bracoD: [.06 - S(f) * .2, 0, -.24], antD: [-.4, 0, 0], d: [-.1, -.25, .97], w: [1, 0, 0] }),
    correr: (f) => ({ bracoD: [.2 - S(f) * .3, 0, -.3], antD: [-.7, 0, 0], d: [-.1, -.1, 1], w: [1, 0, 0] }), guarda: () => ({ bracoD: [-.7, 0, -.3], antD: [-.7, 0, 0], d: [.1, .9, .4], w: [1, 0, 0] }),
    atirar: (t) => ({ d: [.12, 1, .05], w: [1, 0, 0], corda: t < .3 ? clamp(t / .24, 0, 1) : clamp(1 - (t - .3) / .05, 0, 1) }),
  },
};
const pesada = (e) => (e > 1.3 ? { arrasta: [.4, .07], s: .06 } : null);
CARGA.clava = {
  parado: (f, e) => ({ ...baixo(f), d: [-.3, -.75, .5], w: [1, 0, 0], ...pesada(e) }), andar: (f, e) => ({ bracoD: [.2 - S(f) * .12, 0, -.26], antD: [-.25, 0, 0], d: [-.24, -.5, -.83], w: [1, 0, 0], ...pesada(e) }),
  correr: (f, e) => ({ bracoD: [.6 - S(f) * .14, 0, -.36], antD: [-.3, 0, 0], d: [-.26, -.24 + C(f * 2) * .05, -.93], w: [1, 0, 0], ...pesada(e) }), guarda: () => ({ bracoD: [-.6, 0, -.4], antD: [-1.3, 0, 0], d: [-.1, .9, .4], w: [1, 0, 0] }),
};
CARGA.marreta = { parado: (f) => ({ ...baixo(f), d: [-.1, -.5, .86], w: [1, 0, 0] }) }; CARGA.picareta = CARGA.machado = { parado: (f) => ombro(f) };
/** golpes em que a mão esquerda também segura o cabo */
const DUAS = { martelo: { bater: .26, corte1: .26, corte2: .26, corte3: .26 }, picareta: { minerar: .3 }, machado: { minerar: .3 } };
const MODO = { parado: 'parado', falar: 'parado', acenar: 'parado', bracos: 'parado', andar: 'andar', marchar: 'andar', correr: 'correr', guarda: 'guarda', atirar: 'atirar' }, GESTO = new Set(['falar', 'acenar']);

/** põe a arma na mão direita e avisa a animação */
export function empunhar(P, tipo, malha) { P.maoD.add(malha); malha.position.set(0, 0, 0); malha.quaternion.identity(); P.arma = { tipo, malha, c: 0, d: null, w: null, s: 0, ik: 0 }; return malha; }
export function largar(P) { P.arma = null; }

/** troca os braços da pose pelos de quem está carregando a arma */
export function bracosDaCarga(P, an, f) {
  const A = P.arma; if (!A) return null; const L = CARGA[A.tipo], modo = MODO[an.nome], g = L && modo && !an.livre && (L[modo] || (modo !== 'atirar' && L.parado)); if (!g) return null; const q = g(an.t, A.malha.scale.x);
  if (GESTO.has(an.nome)) for (const [e, d] of [['bracoE', 'bracoD'], ['antE', 'antD']]) f[e] = [f[d][0], -f[d][1], -f[d][2]]; if (an.nome === 'marchar') q.bracoD = [-.3, 0, -.16];
  if (q.bracoD) f.bracoD = q.bracoD; if (q.antD) f.antD = q.antD; if (q.mais && an.nome !== 'marchar') for (const n in q.mais) { const b = f[n] || [0, 0, 0]; f[n] = b.map((v, i) => v * (i === 1 ? .5 : 1) + q.mais[n][i]); } return q;
}

const Q = () => new T.Quaternion(), V = () => new T.Vector3(), qq = Q(), qt = Q(), qb = Q(), qa = Q(), qi = Q(), qw = Q(), pq = V(), pt = V(), pb = V(), pa = V(), pm = V(), vx = V(), vy = V(), vz = V(), ve = V(), u = V(), alvo = V(), M = new T.Matrix4(), BAIXO = new T.Vector3(0, -1, 0), D = V(), W = V(), polo = V();
/** depois da pose: gira a arma na mão e leva a mão esquerda ao cabo */
export function ajeitarArma(P, an, q, dt) {
  const A = P.arma; if (!A || A.malha.parent !== P.maoD) return; const o = P.ossos, m = A.malha, e = m.scale.x, k = q ? 9 : 30; A.c = damp(A.c, q ? 1 : 0, k, dt); if (!q && A.c < .002) A.c = 0; if (q && A.c > .998) A.c = 1;
  // onde está a mão direita, medido no corpo
  qq.copy(o.quadril.quaternion); pq.copy(o.quadril.position); qt.multiplyQuaternions(qq, o.tronco.quaternion); pt.copy(o.tronco.position).applyQuaternion(qq).add(pq); qb.multiplyQuaternions(qt, o.bracoD.quaternion); pb.copy(o.bracoD.position).applyQuaternion(qt).add(pt); qa.multiplyQuaternions(qb, o.antD.quaternion); pa.copy(o.antD.position).applyQuaternion(qb).add(pb); pm.copy(P.maoD.position).applyQuaternion(qa).add(pa);
  if (q) { D.set(...q.d).normalize(); W.set(...q.w); const novo = !A.d || A.c < .02, r = 12; A.d ||= V(); A.w ||= V(); if (novo) { A.d.copy(D); A.w.copy(W); } else for (const c of ['x', 'y', 'z']) { A.d[c] = damp(A.d[c], D[c], r, dt); A.w[c] = damp(A.w[c], W[c], r, dt); } const s = q.chao != null ? -(pm.y / Math.max(.4, A.d.y / A.d.length()) - q.chao * e) + (q.ergue || 0) : q.cabo ? pm.y / Math.max(.4, -A.d.y / A.d.length()) - q.cabo * e : (q.s || 0) * e; A.s = novo ? s : damp(A.s, s, q.chao != null || q.cabo ? 22 : 10, dt); A.arr = damp(A.arr || 0, q.arrasta ? 1 : 0, novo ? 99 : 12, dt); if (q.arrasta) A.cab = q.arrasta; }
  if (A.c > 0 && A.d) {
    vz.copy(A.d).normalize(); if (A.arr > .01 && A.cab) { const h = Math.hypot(vz.x, vz.z) || 1, y = clamp(-(pm.y - A.cab[1] * e - (A.solo || 0)) / (A.cab[0] * e + A.s), -.93, .5), r = Math.sqrt(1 - y * y); u.set(vz.x / h * r, y, vz.z / h * r); vz.lerp(u, A.arr).normalize(); } vx.copy(A.w).addScaledVector(vz, -A.w.dot(vz)); if (vx.lengthSq() < 1e-4) vx.set(1, 0, 0).addScaledVector(vz, -vz.x); vx.normalize(); vy.crossVectors(vz, vx); M.makeBasis(vx, vy, vz); qw.setFromRotationMatrix(M).premultiply(qi.copy(qa).invert());
    m.quaternion.identity().slerp(qw, A.c); m.position.set(0, 0, A.s * A.c).applyQuaternion(m.quaternion);
  } else { m.quaternion.identity(); m.position.set(0, 0, 0); }
  // mão esquerda
  let duas = q ? q.duas : DUAS[A.tipo]?.[an.nome], corda = null; if (q?.corda != null) { duas = 0; corda = q.corda; } A.ik = damp(A.ik, duas != null ? 1 : 0, 14, dt); if (duas != null) A.du = damp(A.du ?? duas, duas, 12, dt); if (A.ik < .01) return;
  alvo.set(0, 0, (A.du || 0) * e).applyQuaternion(m.quaternion).add(m.position).applyQuaternion(qa).add(pm); if (corda != null) { alvo.copy(pm); alvo.z -= .1 + corda * .26; alvo.y += .02; alvo.x += .03; }
  pb.copy(o.bracoE.position).applyQuaternion(qt).add(pt); const l1 = o.antE.position.length(), l2 = P.maoE.position.length(); u.subVectors(alvo, pb); const d = clamp(u.length(), .08, (l1 + l2) * .995); u.normalize(); const co = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), si = Math.sqrt(1 - co * co); polo.set(.75, corda != null ? .5 : -.85, -.25); polo.addScaledVector(u, -polo.dot(u)).normalize();
  ve.copy(u).multiplyScalar(co).addScaledVector(polo, si).normalize(); qw.setFromUnitVectors(BAIXO, vx.copy(ve).applyQuaternion(qi.copy(qt).invert())); o.bracoE.quaternion.slerp(qw, A.ik); qb.multiplyQuaternions(qt, qw);
  vy.copy(u).multiplyScalar(d).addScaledVector(ve, -l1).normalize(); qw.setFromUnitVectors(BAIXO, vx.copy(vy).applyQuaternion(qi.copy(qb).invert())); o.antE.quaternion.slerp(qw, A.ik);
}
