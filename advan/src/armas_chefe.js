// Desenho das armas que os chefes largam. Fora as manoplas, a arma aponta para +y e a mão segura na origem.
// A(forma, cor, medidas, contorno). me: metal, cb: cabo, or: enfeite, br: brilho (pode ser nulo), k: tamanho pela forja.
import { cx, cxb, cil, esf, ico, tor, trap, mecha } from './geo.js';

const F = [0, 0, 9], LS = [-1, 1], fio = { fora: F, barriga: .15, seg: 14 }, cabo = (A, c, y, h, r = .022) => A(cil(.9, 1.1, 8), c, { y, sx: r, sz: r, sy: h });
const punho = (A, cb, or) => { A(cil(1, 1, 8), cb, { y: -.12, sx: .019, sz: .019, sy: .23 }); for (const y of [-.08, -.02, .04]) A(cil(1, 1, 8), or, { y, sx: .021, sz: .021, sy: .008 }, false); };
const roda = (n, f) => { for (let i = 0; i < n; i++) f(i / n * Math.PI * 2, i); };

export const ARMA_CHEFE = {
  /* ---------- martelos: a cabeça fica em volta de y .84 ---------- */
  clava_goblin(A, me, cb, or, br, k) {
    cabo(A, cb, -.34, .72, .03); A(esf(8, 6), or, { y: -.35, s: .045 }); for (let i = 0; i < 6; i++) A(cil(1, 1, 8), '#c9b48a', { y: -.2 + i * .06, sx: .036, sz: .036, sy: .03 }, false);
    A(cil(1, .38, 11), me, { y: .3, sx: .2 * k, sz: .2 * k, sy: .66 }); A(esf(12, 8), me, { y: .96, sx: .2 * k, sy: .085, sz: .2 * k }); for (const [y, r] of [[.5, .128], [.86, .193]]) { A(cil(1.04, 1, 12), '#6f7380', { y, sx: r * k, sz: r * k, sy: .07 }); roda(6, (a) => A(esf(6, 4), or, { x: Math.sin(a) * r * 1.03 * k, y: y + .035, z: Math.cos(a) * r * 1.03 * k, s: .016 }, false)); }
    for (const [y, r, d] of [[.68, .155, 0], [1.0, .16, .5]]) roda(6, (a) => { const q = a + d; A(mecha([[Math.sin(q) * r * k, y, Math.cos(q) * r * k], [Math.sin(q) * (r + .13) * k, y + .035, Math.cos(q) * (r + .13) * k]], .045, .045, { ponta: 0, barriga: 0, seg: 3 }), '#efe4c8', {}); });
    if (br) A(tor(.12, 5, 14), br, { y: .77, rx: Math.PI / 2, s: .178 * k }, false);
  },
  quebra_cerca(A, me, cb, or, br, k) {
    cabo(A, cb, -.34, 1.14, .027); for (const s of LS) A(mecha([[s * .02, -.1, .02], [-s * .035, .15, .02], [s * .035, .4, 0], [-s * .02, .66, .02]], .02, .016, { ponta: .6, barriga: 0, seg: 12 }), '#3f5a34', {});
    A(ico(1), me, { y: .84, sx: .2 * k, sy: .17 * k, sz: .17 * k }); A(tor(.2, 6, 16), '#3f5a34', { y: .84, ry: Math.PI / 2, sx: .175 * k, sy: .175 * k, sz: .16 });
    for (const s of LS) { A(cil(1, 1, 10), '#3f5a34', { x: s * .17, y: .84, rz: -s * Math.PI / 2, sx: .07, sz: .07, sy: .05 }); A(mecha([[s * .18, .84, 0], [s * .36, .84, 0], [s * .45, .97, 0], [s * .41, 1.12, 0]], .062, .062, { ponta: .03, barriga: 0, seg: 10, lados: 8 }), or, {}); A(esf(8, 6), br || or, { y: .86, z: s * .17 * k, s: .045 }, false); }
    roda(5, (a) => A(cil(0, 1, 5), or, { x: Math.sin(a) * .09, z: Math.cos(a) * .09, y: .98, rx: Math.cos(a) * .5, rz: -Math.sin(a) * .5, sx: .02, sz: .02, sy: .08 }));
  },
  nota_grave(A, me, cb, or, br, k) {
    cabo(A, cb, -.34, 1.1, .023); A(ico(0), br || me, { y: -.38, s: .045 }); for (const y of [-.2, 0, .2]) A(cil(1, 1, 8), or, { y, sx: .03, sz: .03, sy: .022 }, false); A(tor(.18, 6, 14), or, { y: .66, rx: Math.PI / 2, s: .06 });
    A(ico(1), me, { y: .84, sx: .17 * k, sy: .16 * k, sz: .15 * k }); for (const s of LS) for (const [dy, dz, h, w] of [[0, 0, .24, .1], [.09, .07, .17, .062], [-.08, -.06, .16, .06], [.03, -.1, .13, .05]]) A(ico(0), dz ? or : me, { x: s * (.13 + h * .55) * k, y: .84 + dy, z: dz, rz: s * dy * 3, sx: h * .72 * k, sy: w * k, sz: w * k });
    for (const s of LS) A(ico(0), br || me, { y: .84, z: s * .13 * k, sx: .06, sy: .09, sz: .05 }, false); A(ico(0), or, { y: 1.02, sx: .045, sy: .11, sz: .045 });
  },
  malho_cinza(A, me, cb, or, br, k) {
    cabo(A, cb, -.34, 1.1, .027); A(cil(1.2, 1, 8), or, { y: -.38, sx: .036, sz: .036, sy: .07 }); for (const y of [-.22, -.08, .06]) A(cil(1, 1, 8), '#5a4030', { y, sx: .032, sz: .032, sy: .08 }, false);
    A(cx(), me, { y: .84, sx: .44 * k, sy: .3 * k, sz: .28 * k }); for (const s of LS) { A(trap(.78, .78), me, { x: s * .21 * k, y: .84, rz: -s * Math.PI / 2, sx: .38 * k, sy: .13, sz: .36 * k }); A(cx(), or, { x: s * .2 * k, y: .84, sx: .035, sy: .39 * k, sz: .37 * k }); for (const [x, y, r] of [[-.08, .05, .6], [.02, -.03, -.5], [.1, .05, .7]]) A(cx(), br || or, { x: x * k, y: .84 + y, z: s * .142 * k, rz: r, sx: .018, sy: .13, sz: .012 }, false); }
    A(cil(.8, 1, 8), me, { y: .97, sx: .06, sz: .06, sy: .1 }); A(esf(8, 6), br || or, { y: 1.07, s: .036 }, false);
  },
  dente_gorm(A, me, cb, or, br, k) { // o dente que ele perdeu: ainda morde
    const OSSO = '#efe0c8', G = '#4a1a24'; cabo(A, cb, -.34, 1.1, .028); A(esf(8, 6), or, { y: -.36, s: .048 }); for (const y of [-.2, -.06, .08]) A(tor(.3, 5, 10), '#8a5a4a', { y, rx: Math.PI / 2, s: .034 }, false);
    A(ico(1), me, { x: -.06, y: .84, sx: .2 * k, sy: .2 * k, sz: .18 * k }); A(tor(.24, 7, 18), G, { x: .1 * k, y: .84, ry: Math.PI / 2, sx: .17 * k, sy: .17 * k, sz: .2 }); // a gengiva
    A(mecha([[.1 * k, .84, 0], [.32 * k, .86, 0], [.52 * k, .78, 0], [.6 * k, .62, 0]], .145 * k, .14 * k, { ponta: .04, barriga: .12, seg: 12, lados: 8, fora: F }), OSSO, {}); for (const s of LS) A(mecha([[.16 * k, .88, s * .13 * k], [.34 * k, .9, s * .115 * k], [.48 * k, .82, s * .07 * k]], .02, .02, { ponta: .1, barriga: 0, seg: 8 }), or, {}, false);
    roda(5, (a, i) => A(mecha([[-.14 * k, .84 + Math.sin(a) * .1 * k, Math.cos(a) * .1 * k], [-.26 * k, .84 + Math.sin(a) * .17 * k, Math.cos(a) * .16 * k], [-.36 * k, .88 + Math.sin(a) * .2 * k, Math.cos(a) * .19 * k]], .05 * k, .05 * k, { ponta: 0, barriga: 0, seg: 6 }), i % 2 ? OSSO : or, {})); for (const s of LS) A(ico(0), br || or, { x: -.05, y: .86, z: s * .17 * k, sx: .055, sy: .04, sz: .03 }, false);
  },
  malho_hrodmar(A, me, cb, or, br, k) {
    cabo(A, cb, -.36, 1.12, .028); for (let i = 0; i < 7; i++) A(cil(1, 1, 8), i % 2 ? or : '#5a4a44', { y: -.26 + i * .055, sx: .034, sz: .034, sy: .036 }, false); A(cil(1.25, .8, 6), me, { y: -.39, sx: .046, sz: .046, sy: .07 }); A(ico(0), br || or, { y: -.45, s: .034 }, false); A(cil(1.3, 1, 6), or, { y: .6, sx: .05, sz: .05, sy: .08 });
    A(cx(), me, { y: .84, sx: .36 * k, sy: .27 * k, sz: .25 * k }); A(trap(.72, .8), me, { y: .84 + .13 * k, sx: .3 * k, sy: .08, sz: .24 * k }); A(cil(1, 1, 8), or, { x: -.2 * k, y: .84, rz: Math.PI / 2, sx: .175 * k, sz: .175 * k, sy: .05 }); A(cil(1, 1, 8), me, { x: -.25 * k, y: .84, rz: Math.PI / 2, sx: .2 * k, sz: .2 * k, sy: .1 }); A(cil(1, 1, 8), br || or, { x: -.306 * k, y: .84, rz: Math.PI / 2, sx: .09 * k, sz: .09 * k, sy: .012 }, false);
    A(cx(), or, { x: .185 * k, y: .84, sx: .035, sy: .31 * k, sz: .29 * k }); A(mecha([[.17 * k, .87, 0], [.33 * k, .89, 0], [.47 * k, .95, 0], [.55 * k, 1.05, 0]], .24 * k, .21 * k, { ponta: .02, barriga: 0, seg: 10, lados: 8 }), me, {});
    for (const s of LS) { for (const [x, y, r, h] of [[-.09, 0, 0, .15], [-.065, .035, .8, .075], [.015, 0, 0, .15], [.05, .0, 0, .15], [.034, 0, -.5, .08], [.11, -.02, .6, .11]]) A(cx(), br || or, { x: x * k, y: .84 + y * k, z: s * .128 * k, rz: r, sx: .014, sy: h * k, sz: .012 }, false); for (const x of LS) for (const y of LS) A(esf(6, 5), or, { x: x * .145 * k, y: .84 + y * .1 * k, z: s * .127 * k, s: .017 }, false); }
  },
  /* ---------- espadas ---------- */
  sem_nome(A, me, cb, or, br, k) {
    punho(A, cb, '#8a8494'); A(esf(10, 8), or, { y: -.16, sx: .042, sy: .046, sz: .04 }); A(cx(), or, { y: .13, sx: .06, sy: .07, sz: .06 }); for (const s of LS) { A(mecha([[s * .02, .13, 0], [s * .13, .12, 0], [s * .2, .19, 0]], .034, .034, { ponta: .5, barriga: 0, lados: 8 }), or, {}); A(esf(6, 5), '#2a2433', { x: s * .014, y: .14, z: .028, s: .011 }, false); }
    A(trap(.9, .8), me, { y: .16, sx: .1, sy: .66 * k, sz: .024 }); A(trap(.05, .3), me, { y: .16 + .66 * k, sx: .09, sy: .15, sz: .019 }); for (const [y, s] of [[.38, 1], [.62, -1], [.74, 1]]) A(ico(0), '#7f8494', { x: s * .046, y, sx: .02, sy: .032, sz: .016 }, false); A(cx(), br || or, { y: .46, sx: .02, sy: .52 * k, sz: .03 }, false);
  },
  sabre_vesper(A, me, cb, or, br, k) {
    punho(A, cb, or); A(cx(), or, { y: .11, sx: .15, sy: .025, sz: .05 }); A(mecha([[.06, .11, 0], [.1, .0, 0], [.055, -.11, 0]], .016, .03, { ponta: .8, barriga: 0, fora: F }), or, {}); A(esf(8, 6), or, { y: -.13, s: .026 }); A(mecha([[0, -.14, 0], [-.03, -.22, .01], [-.01, -.31, .02]], .022, .018, { ponta: .5, barriga: .6 }), '#a8322d', {});
    A(mecha([[0, .11, 0], [.05, .38, 0], [.035, .66 * k, 0], [-.07, .96 * k, 0]], .06, .018, { ...fio, ponta: .04 }), me, {}); A(mecha([[.012, .16, 0], [.052, .4, 0], [.036, .64 * k, 0], [-.01, .8 * k, 0]], .01, .023, { ...fio, ponta: .4 }), br || or, {}, false);
  },
  lua_minguante(A, me, cb, or, br, k) {
    punho(A, cb, or); A(ico(1), br || or, { y: .12, s: .042 }); for (const s of LS) A(mecha([[0, .1, 0], [s * .08, .12, 0], [s * .1, .19, 0]], .026, .022, { ponta: .1, barriga: 0, fora: F }), or, {}); A(ico(0), br || or, { y: -.15, sx: .024, sy: .036, sz: .024 });
    A(mecha([[.0, .13, 0], [.14, .32, 0], [.17, .56, 0], [.07, .82 * k, 0], [-.13, .97 * k, 0]], .095, .022, { fora: F, barriga: .85, seg: 18, ponta: 0 }), me, {}); A(mecha([[.03, .2, 0], [.15, .36, 0], [.175, .57, 0], [.085, .79 * k, 0], [-.05, .91 * k, 0]], .018, .029, { fora: F, barriga: .5, seg: 16, ponta: .1 }), br || or, {}, false);
  },
  lingua_salamandra(A, me, cb, or, br, k) {
    punho(A, cb, or); A(esf(8, 6), or, { y: -.14, s: .03 }); for (const s of LS) A(mecha([[0, .11, 0], [s * .09, .1, 0], [s * .14, .16, 0]], .034, .03, { ponta: .05, barriga: 0 }), or, {});
    const v = (d) => [[0, .11 + d, 0], [.045, .27, 0], [-.04, .43, 0], [.04, .59 * k, 0], [-.03, .75 * k, 0], [.0, .88 * k - d, 0]]; A(mecha(v(0), .068, .022, { fora: F, barriga: 0, seg: 22, ponta: .45 }), me, {}); for (const s of LS) A(mecha([[0, .84 * k, 0], [s * .03, .93 * k, 0], [s * .06, 1.0 * k, 0]], .034, .02, { fora: F, barriga: 0, ponta: 0 }), me, {}); A(mecha(v(.05), .024, .029, { fora: F, barriga: 0, seg: 20, ponta: .3 }), br || or, {}, false);
  },
  /* ---------- manoplas: vestem o punho; os nós dos dedos ficam embaixo e a fileira deles corre em z ---------- */
  punhos_carvao(A, me, cb, or, br, k) {
    for (const [x, y, z, s] of [[0, -.12, -.055, .056], [0, -.125, .055, .058], [.05, -.08, 0, .055], [-.05, -.08, 0, .055], [0, -.15, 0, .05]]) A(ico(0), me, { x: x * k, y: y * k, z: z * k, rx: z * 9, ry: x * 20 + 1, s: s * k }); for (const [x, y, z] of [[.03, -.15, .03], [-.03, -.15, -.03], [.085, -.05, .03], [-.085, -.05, -.03]]) A(ico(0), br || or, { x: x * k, y: y * k, z: z * k, s: .026 }, false); for (const s of LS) A(ico(0), or, { x: s * .075, y: .12, sx: .03, sy: .06, sz: .05 });
  },
  presas_rainha(A, me, cb, or, br, k) {
    for (const s of LS) { A(mecha([[0, -.08 * k, s * .055], [s * .012, -.2, s * .085], [0, -.32, s * .035]], .04, .036, { ponta: 0, barriga: .2, seg: 9, lados: 8 }), or, {}); A(esf(8, 6), br || or, { x: s * .06, y: -.115 * k, z: .055, s: .022 }, false); A(esf(8, 6), br || or, { x: s * .06, y: -.115 * k, z: -.05, s: .017 }, false); for (const z of [-.05, 0, .05]) A(mecha([[s * .07, .1, z], [s * .14, .15, z * 1.6], [s * .13, .25, z * 2]], .014, .014, { ponta: .1, barriga: 0 }), cb, {}); } for (const y of [.075, .13]) A(tor(.2, 5, 14), or, { y, rx: Math.PI / 2, s: .08 }, false);
  },
  garras_brasa(A, me, cb, or, br, k) {
    for (const z of [-.06, 0, .06]) { A(mecha([[0, -.09 * k, z], [.0, -.2, z * 1.25], [.03, -.31, z * 1.3]], .042, .034, { ponta: 0, barriga: .1, lados: 6 }), or, {}); A(esf(7, 5), br || me, { y: -.105 * k, z, x: .02, s: .025 }, false); } for (const s of LS) { A(ico(0), or, { x: s * .085, y: .02, z: .02, rz: s * .5, sx: .03, sy: .09, sz: .03 }); A(ico(0), or, { x: s * .08, y: .12, z: -.03, rz: s * .4, sx: .024, sy: .07, sz: .024 }); }
  },
  garras_corvo(A, me, cb, or, br, k) {
    for (const z of [-.058, 0, .058]) A(mecha([[0, -.07 * k, z], [0, -.24, z * 1.1], [.045, -.38, z * 1.15]], .03, .016, { ponta: 0, barriga: .1, seg: 9 }), or, {}); A(cx(), '#d9b25a', { y: -.07 * k, sx: .155 * k, sy: .02, sz: .18 * k }); for (const s of LS) for (let i = 0; i < 3; i++) A(mecha([[s * .07, .06 + i * .04, 0], [s * (.12 + i * .008), .15 + i * .045, -.02], [s * .115, .27 + i * .045, -.05]], .042, .012, { ponta: .1, barriga: .6 }), i % 2 ? '#5a4f7a' : me, {}); if (br) A(esf(7, 5), br, { x: .08 * k, y: -.02, s: .024 }, false);
  },
  /* ---------- cajados: o tiro sai da ponta, em volta de y .93 ---------- */
  galhada(A, me, cb, or, br, k) {
    cabo(A, cb, -.55, 1.3, .024); A(mecha([[.02, .1, .02], [-.03, .3, .02], [.03, .5, .01], [0, .7, .02]], .018, .014, { ponta: .6, barriga: 0, seg: 12 }), or, {}); for (const s of LS) { A(mecha([[0, .7, 0], [s * .15, .82, 0], [s * .2, 1.02, 0], [s * .11, 1.22, .02]], .036, .034, { ponta: .2, seg: 12, barriga: 0, lados: 8 }), me, {}); A(mecha([[s * .13, .8, 0], [s * .27, .86, .03], [s * .33, .99, .05]], .026, .024, { ponta: .1, barriga: 0 }), me, {}); A(mecha([[s * .195, 1.0, 0], [s * .29, 1.08, -.02], [s * .3, 1.2, -.03]], .024, .022, { ponta: .1, barriga: 0 }), me, {}); for (const [x, y, r] of [[.08, .77, .6], [.17, .92, 1.2], [.05, .71, -.4]]) A(esf(8, 6), or, { x: s * x, y, z: .035, rz: s * r, sx: .045, sy: .02, sz: .012 }); }
    A(ico(1), br || or, { y: .95, s: .075 * k });
  },
  tridente(A, me, cb, or, br, k) {
    cabo(A, cb, -.55, 1.28, .022); for (const y of [-.35, .05, .45]) A(cil(1, 1, 8), or, { y, sx: .03, sz: .03, sy: .025 }); A(cil(1.3, .8, 10), or, { y: .68, sx: .04, sz: .04, sy: .08 }); A(ico(1), br || me, { y: .81, s: .062 * k });
    A(mecha([[0, .84, 0], [0, 1.05, 0], [0, 1.3, 0]], .05, .024, { ponta: 0, barriga: .5, fora: F }), me, {}); for (const s of LS) { A(mecha([[0, .74, 0], [s * .14, .76, 0], [s * .18, .92, 0], [s * .13, 1.18, 0]], .04, .024, { ponta: 0, barriga: .1, seg: 12, fora: F }), me, {}); A(mecha([[s * .165, .98, 0], [s * .22, .95, 0], [s * .25, .88, 0]], .026, .018, { ponta: 0, barriga: 0, fora: F }), me, {}); A(mecha([[s * .02, .7, .02], [s * .06, .58, .03], [s * .03, .46, .02]], .026, .008, { ponta: .1, barriga: .5 }), '#4f9a8a', {}); }
  },
  raiz_mae(A, me, cb, or, br, k) {
    A(mecha([[0, -.55, 0], [.03, -.2, .01], [-.02, .15, -.01], [.02, .5, .01], [0, .76, 0]], .03, .03, { ponta: 1.1, barriga: 0, seg: 16, lados: 8 }), cb, {}); A(mecha([[.03, -.3, 0], [-.04, 0, .03], [.04, .3, .02], [-.03, .6, .02]], .016, .016, { ponta: .8, barriga: 0, seg: 14 }), me, {});
    roda(5, (a, i) => { const x = Math.sin(a), z = Math.cos(a); A(mecha([[x * .02, .7, z * .02], [x * .13, .8, z * .13], [x * .14, .97, z * .14], [x * .04, 1.1 + i % 2 * .06, z * .04]], .032, .032, { ponta: .12, barriga: 0, seg: 10 }), i % 2 ? me : cb, {}); }); A(ico(1), br || or, { y: .92, s: .085 * k }); for (const [x, y, z, r] of [[.12, .76, .04, .7], [-.13, .82, .02, -.8], [.05, 1.14, 0, .3], [-.06, .5, .02, -.6]]) A(esf(8, 6), or, { x, y, z, rz: r, sx: .055, sy: .024, sz: .014 });
  },
  ferrao(A, me, cb, or, br, k) {
    cabo(A, cb, -.55, 1.2, .023); for (const y of [-.3, 0, .3]) A(cil(1, 1, 8), or, { y, sx: .03, sz: .03, sy: .03 }); const p = [[0, .68, .074], [.07, .79, .07], [.12, .91, .066], [.1, 1.04, .062], [0, 1.12, .066]]; p.forEach(([x, y, r], i) => { A(esf(10, 8), i % 2 ? cb : me, { x, y, rz: -i * .35, sx: r * k, sy: r * .82 * k, sz: r * .9 * k }); A(esf(6, 5), or, { x, y, z: r * .86 * k, s: .017 }, false); });
    A(esf(10, 8), me, { x: -.1, y: 1.1, sx: .075 * k, sy: .062 * k, sz: .062 * k }); A(mecha([[-.13, 1.09, 0], [-.21, 1.03, 0], [-.22, .91, 0]], .042, .042, { ponta: 0, barriga: 0, lados: 8 }), br || or, {}); 
  },  /* ---------- as cinco do fim ---------- */
  patas_inverno(A, me, cb, or, br, k) {
    A(esf(12, 9), me, { y: -.03, z: .01, sx: .088 * k, sy: .1 * k, sz: .088 * k }); A(cil(1.12, 1, 12), or, { y: .06, sx: .074 * k, sz: .074 * k, sy: .06 }); roda(11, (a, i) => A(mecha([[Math.sin(a) * .07 * k, .115, Math.cos(a) * .07 * k], [Math.sin(a) * .098 * k, .085, Math.cos(a) * .098 * k], [Math.sin(a) * .1 * k, .035 - i % 2 * .014, Math.cos(a) * .1 * k]], .036, .022, { ponta: .1, barriga: .3, seg: 6 }), i % 2 ? or : me, {}));
    for (let i = 0; i < 4; i++) { const z = (-.055 + i * .037) * k; A(mecha([[.012, -.1, z], [.03, -.17, z * 1.12], [.01, -.23, z * 1.1]], .032, .032, { ponta: 0, barriga: 0, seg: 7, lados: 7 }), br || or, {}); } A(ico(0), br || or, { x: .086 * k, y: -.02, sx: .022, sy: .04, sz: .034 }, false);
  },
  chama_raio(A, me, cb, or, br, k) {
    cabo(A, cb, -.55, 1.26, .023); for (const y of [-.42, -.1, .22, .54]) A(cil(1, 1, 8), or, { y, sx: .031, sz: .031, sy: .026 }); A(cil(1.4, .8, 10), or, { y: .68, sx: .045, sz: .045, sy: .07 });
    for (const s of LS) for (let i = 0; i < 4; i++) A(mecha([[s * .03, .74 + i * .02, 0], [s * (.12 + i * .016), .8 + i * .075, -.01 * i], [s * (.24 - i * .03), .9 + i * .1, -.02 * i]], .06 - i * .006, .014, { ponta: .05, barriga: .5, seg: 9, fora: F }), i % 2 ? cb : me, {});
    const Z = [[0, .76], [.055, .88], [-.045, .95], [.05, 1.08], [-.03, 1.14], [.01, 1.3]]; for (let i = 0; i < 5; i++) { const [x, y] = Z[i], dx = Z[i + 1][0] - x, dy = Z[i + 1][1] - y; A(cil(i === 4 ? .1 : 1, 1, 6), br || or, { x, y, rz: -Math.atan2(dx, dy), sx: (.03 - i * .003) * k, sz: (.03 - i * .003) * k, sy: Math.hypot(dx, dy) + .012 }, false); } A(ico(0), or, { y: .77, s: .045 });
  },
  pendulo(A, me, cb, or, br, k) {
    cabo(A, cb, -.34, 1.06, .026); A(esf(8, 6), me, { y: -.36, s: .042 }); for (const y of [-.2, 0, .2, .4]) A(cil(1, 1, 8), me, { y, sx: .034, sz: .034, sy: .024 }, false); A(cil(.7, 1, 10), me, { y: .6, sx: .055, sz: .055, sy: .08 });
    A(cil(1, 1, 24), me, { y: .84, z: -.075 * k, rx: Math.PI / 2, sx: .235 * k, sz: .235 * k, sy: .15 * k }); for (const s of LS) { A(cil(1, 1, 24), or, { y: .84, z: s > 0 ? .07 * k : -.095 * k, rx: Math.PI / 2, sx: .19 * k, sz: .19 * k, sy: .025 }); roda(12, (a, i) => A(cx(), cb, { x: Math.sin(a) * .158 * k, y: .84 + Math.cos(a) * .158 * k, z: s * .1 * k, rz: -a, sx: .012, sy: i % 3 ? .026 : .044, sz: .008 }, false)); A(cx(), br || cb, { x: .03 * k, y: .84 + .045 * k, z: s * .106 * k, rz: -.6, sx: .016, sy: .13 * k, sz: .01 }, false); A(cx(), br || cb, { x: -.03 * k, y: .84 + .012 * k, z: s * .106 * k, rz: 1.2, sx: .02, sy: .085 * k, sz: .01 }, false); A(esf(8, 6), me, { y: .84, z: s * .105 * k, s: .024 }, false); }
    roda(10, (a) => A(cxb(), me, { x: Math.sin(a) * .225 * k, y: .84 + Math.cos(a) * .225 * k, rz: -a, sx: .06 * k, sz: .11 * k, sy: .055 * k })); A(cil(0, 1, 8), or, { y: .84 + .27 * k, sx: .045, sz: .045, sy: .11 });
  },
  asa_breu(A, me, cb, or, br, k) {
    punho(A, cb, or); A(esf(8, 6), br || or, { y: -.135, s: .032 }); for (const s of LS) A(mecha([[0, .1, 0], [s * .1, .13, 0], [s * .17, .08, 0], [s * .16, .0, 0]], .044, .024, { ponta: .05, barriga: .3, seg: 10, fora: F }), or, {}); A(esf(9, 7), br || or, { y: .115, s: .034 });
    A(mecha([[0, .12, 0], [.045, .38, 0], [.03, .66, 0], [-.07, .92, 0], [-.2, 1.1, 0]], .1 * k, .022, { ponta: 0, ...fio, seg: 20 }), me, {}); for (const [x, y, l, r] of [[-.03, .3, .13, .9], [-.028, .48, .14, .8], [-.05, .65, .13, .7]]) A(mecha([[x + .03, y, 0], [x - l * .6, y + l * .5, 0], [x - l, y + l * 1.15 * r, 0]], .06 * k, .016, { ponta: 0, barriga: .2, seg: 8, fora: F }), cb, {});
    A(esf(12, 9), or, { x: .022, y: .5, sx: .034 * k, sy: .05 * k, sz: .02 }); A(esf(10, 7), br || cb, { x: .022, y: .5, sx: .02 * k, sy: .032 * k, sz: .026 }, false);
  },
  presa_vharok(A, me, cb, or, br, k) {
    punho(A, cb, or); A(mecha([[0, -.1, 0], [0, -.17, 0], [.02, -.23, 0]], .035, .03, { ponta: .05, barriga: 0, seg: 6, lados: 7 }), me, {}); A(esf(12, 8), cb, { y: .115, sx: .1, sy: .055, sz: .055 }); for (const s of LS) { A(mecha([[s * .06, .11, 0], [s * .17, .12, 0], [s * .24, .2, 0], [s * .24, .31, 0]], .055, .05, { ponta: .03, barriga: 0, seg: 11, lados: 8 }), cb, {}); A(esf(8, 6), br || or, { x: s * .045, y: .125, z: .048, sx: .02, sy: .012, sz: .012 }, false); A(esf(8, 6), br || or, { x: s * .045, y: .125, z: -.048, sx: .02, sy: .012, sz: .012 }, false); }
    A(mecha([[0, .13, 0], [.02, .45, 0], [.01, .78, 0], [-.05, 1.08, 0], [-.11, 1.24, 0]], .15 * k, .04, { ponta: 0, barriga: .12, seg: 20, fora: F }), me, {}); for (let i = 0; i < 6; i++) { const y = .26 + i * .13; A(mecha([[.062 * k - i * .004, y, 0], [.115 * k - i * .006, y + .025, 0], [.1 * k - i * .012, y + .1, 0]], .05, .02, { ponta: 0, barriga: 0, seg: 6, fora: F }), me, {}); } for (let i = 0; i < 5; i++) for (const s of LS) A(cx(), br || or, { x: .006 - Math.max(0, i - 2) * .014, y: .28 + i * .14, z: s * (.036 - i * .003), rz: i % 2 ? .5 : -.5, sx: .014, sy: .1, sz: .008 }, false);
  },
};
