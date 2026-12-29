// Animação por poses: cada estado diz o ângulo de cada osso, e o corpo escorrega de uma pose para a outra.
import { damp, clamp, lerp } from './util.js';
import { bracosDaCarga, ajeitarArma } from './porte.js';
const S = Math.sin, C = Math.cos, PI = Math.PI;
const Z = [0, 0, 0];
const NOMES = ['quadril', 'tronco', 'cabeca', 'bracoE', 'antE', 'bracoD', 'antD', 'coxaE', 'pernaE', 'coxaD', 'pernaD'];
// suaviza dentro do golpe
const sai = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

/** cada pose recebe (t em segundos ou 0..1, info) e devolve ângulos; y = altura do quadril */
export const POSES = {
  parado: (t) => ({ y: S(t * 1.9) * .006, tronco: [.02 + S(t * 1.9) * .015, S(t * .55) * .03, 0], cabeca: [-.02, S(t * .43) * .1, S(t * .31) * .02], bracoE: [.04, 0, .13 + S(t * 1.9) * .015], bracoD: [.04, 0, -.13 - S(t * 1.9) * .015], antE: [-.2, 0, 0], antD: [-.2, 0, 0], coxaE: [-.02, 0, .04], coxaD: [.02, 0, -.04] }),
  andar: (f, i) => { const a = S(f), b = C(f), k = i.k ?? 1; return { y: -.02 + Math.abs(b) * .025, quadril: [0, a * .1, b * .03], tronco: [.06, -a * .17, 0], cabeca: [-.04, a * .08, 0], coxaE: [-a * .58 * k, 0, .02], coxaD: [a * .58 * k, 0, -.02], pernaE: [.18 + Math.max(0, b) * .8 * k, 0, 0], pernaD: [.18 + Math.max(0, -b) * .8 * k, 0, 0], bracoE: [a * .5, 0, .12], bracoD: [-a * .5, 0, -.12], antE: [-.35, 0, 0], antD: [-.35, 0, 0] }; },
  correr: (f) => { const a = S(f), b = C(f); return { y: -.045 + Math.abs(b) * .075, quadril: [.1, a * .16, b * .04], tronco: [.22, -a * .32, 0], cabeca: [-.24, a * .14, 0], coxaE: [-a * 1.02 - .14, 0, .02], coxaD: [a * 1.02 - .14, 0, -.02], pernaE: [.35 + Math.max(0, b) * 1.45, 0, 0], pernaD: [.35 + Math.max(0, -b) * 1.45, 0, 0], bracoE: [a * .95 + .1, 0, .22], bracoD: [-a * .95 + .1, 0, -.22], antE: [-1.35, 0, 0], antD: [-1.35, 0, 0] }; },
  guarda: (t) => ({ y: -.05 + S(t * 3) * .008, quadril: [0, .35, 0], tronco: [.1, -.1, 0], cabeca: [-.05, -.25, 0], bracoD: [-.75, 0, -.35], antD: [-1.0, 0, 0], bracoE: [-.55, 0, .4], antE: [-1.2, 0, 0], coxaE: [-.42, 0, .12], pernaE: [.5, 0, 0], coxaD: [.2, 0, -.16], pernaD: [.4, 0, 0] }),
  // golpes: t vai de 0 a 1
  corte1: (t) => { const k = sai((t - .22) / .3), p = 1 - k; return { y: -.07, quadril: [0, lerp(-.55, .5, k), 0], tronco: [.12 + k * .12, lerp(-.7, .75, k), 0], cabeca: [-.05, lerp(.7, -.7, k), 0], bracoD: [-1.45, lerp(-1.1, .9, k), -.5 * p - .1], antD: [-.55 * p - .12, 0, 0], bracoE: [.5 * k, 0, .5], antE: [-.8, 0, 0], coxaE: [-.62, 0, .1], pernaE: [.62, 0, 0], coxaD: [.5, 0, -.12], pernaD: [.35, 0, 0] }; },
  corte2: (t) => { const k = sai((t - .2) / .3); return { y: -.06, quadril: [0, lerp(.6, -.4, k), 0], tronco: [.1, lerp(.85, -.6, k), 0], cabeca: [-.05, lerp(-.9, .6, k), 0], bracoD: [-1.35, lerp(1.1, -.9, k), -.15 - .4 * k], antD: [-.7 * (1 - k) - .1, 0, 0], bracoE: [.35, 0, .6], antE: [-1, 0, 0], coxaE: [.35, 0, .1], pernaE: [.35, 0, 0], coxaD: [-.6, 0, -.1], pernaD: [.6, 0, 0] }; },
  corte3: (t) => { const k = sai((t - .32) / .24); return { y: lerp(.06, -.16, k), quadril: [lerp(-.1, .25, k), 0, 0], tronco: [lerp(-.35, .55, k), 0, 0], cabeca: [lerp(.2, -.45, k), 0, 0], bracoD: [lerp(-3.0, -.75, k), 0, -.08], antD: [lerp(-.9, -.1, k), 0, 0], bracoE: [lerp(-2.8, -.7, k), 0, .12], antE: [lerp(-1, -.25, k), 0, 0], coxaE: [lerp(-.3, -.95, k), 0, .1], pernaE: [lerp(.4, 1.0, k), 0, 0], coxaD: [lerp(.2, .65, k), 0, -.1], pernaD: [.5, 0, 0] }; },
  soco1: (t) => { const k = sai((t - .16) / .22); return { y: -.09, quadril: [0, lerp(-.3, .5, k), 0], tronco: [.18, lerp(-.5, .7, k), 0], cabeca: [-.1, lerp(.4, -.7, k), 0], bracoD: [lerp(-.2, -1.5, k), 0, -.15], antD: [lerp(-2.1, -.05, k), 0, 0], bracoE: [-.6, 0, .35], antE: [-1.9, 0, 0], coxaE: [-.7, 0, .12], pernaE: [.8, 0, 0], coxaD: [.45, 0, -.12], pernaD: [.5, 0, 0] }; },
  soco2: (t) => { const k = sai((t - .16) / .22); return { y: -.09, quadril: [0, lerp(.3, -.5, k), 0], tronco: [.18, lerp(.5, -.7, k), 0], cabeca: [-.1, lerp(-.4, .7, k), 0], bracoE: [lerp(-.2, -1.5, k), 0, .15], antE: [lerp(-2.1, -.05, k), 0, 0], bracoD: [-.6, 0, -.35], antD: [-1.9, 0, 0], coxaD: [-.7, 0, -.12], pernaD: [.8, 0, 0], coxaE: [.45, 0, .12], pernaE: [.5, 0, 0] }; },
  lanca: (t) => { const k = sai((t - .2) / .22); return { y: -.04, quadril: [0, lerp(-.35, .2, k), 0], tronco: [.05 + .1 * k, lerp(-.4, .25, k), 0], cabeca: [-.05, lerp(.4, -.25, k), 0], bracoD: [lerp(-.9, -1.55, k), 0, -.1], antD: [lerp(-1.4, -.1, k), 0, 0], bracoE: [lerp(-.4, -1.0, k), 0, .5], antE: [-.7, 0, 0], coxaE: [-.4, 0, .1], pernaE: [.45, 0, 0], coxaD: [.3, 0, -.12], pernaD: [.3, 0, 0] }; },
  conjurar: (t) => { const k = sai(t / .35); return { y: .02 * k, tronco: [-.12 * k, 0, 0], cabeca: [-.12, 0, 0], bracoD: [-2.5 * k, 0, -.35], antD: [-.3, 0, 0], bracoE: [-1.9 * k, 0, .6], antE: [-.6, 0, 0], coxaE: [-.25, 0, .12], pernaE: [.3, 0, 0], coxaD: [.2, 0, -.14], pernaD: [.2, 0, 0] }; },
  poder: (t) => { const k = sai(t / .3); return { y: -.12 * k, tronco: [.12, 0, 0], cabeca: [-.28 * k, 0, 0], bracoD: [-.2, 0, -.75 * k], antD: [-1.7 * k, 0, 0], bracoE: [-.2, 0, .75 * k], antE: [-1.7 * k, 0, 0], coxaE: [-.55, 0, .3], pernaE: [.85, 0, 0], coxaD: [-.55, 0, -.3], pernaD: [.85, 0, 0] }; },
  bater: (t) => { const k = sai((t - .3) / .25); return { y: lerp(.12, -.3, k), quadril: [lerp(-.15, .3, k), 0, 0], tronco: [lerp(-.35, .75, k), 0, 0], cabeca: [lerp(.1, -.4, k), 0, 0], bracoD: [lerp(-3, -.9, k), 0, -.12], antD: [-.2, 0, 0], bracoE: [lerp(-3, -.9, k), 0, .12], antE: [-.2, 0, 0], coxaE: [lerp(-.7, -1.35, k), 0, .15], pernaE: [lerp(1.1, 1.75, k), 0, 0], coxaD: [lerp(.3, -.1, k), 0, -.15], pernaD: [lerp(.6, 1.5, k), 0, 0] }; },
  girar: (t) => ({ y: -.08, gira: t * PI * 6, tronco: [.15, 0, 0], cabeca: [-.1, 0, 0], bracoD: [-1.4, 0, -1.2], antD: [-.1, 0, 0], bracoE: [-1.4, 0, 1.2], antE: [-.1, 0, 0], coxaE: [-.4, 0, .1], pernaE: [.7, 0, 0], coxaD: [.2, 0, -.1], pernaD: [.4, 0, 0] }),
  rolar: (t) => ({ y: -.42 + Math.abs(t - .5) * .4, cambota: sai(t * .9) * PI * 2, tronco: [.9, 0, 0], cabeca: [.6, 0, 0], bracoE: [-1.6, 0, .3], bracoD: [-1.6, 0, -.3], antE: [-1.5, 0, 0], antD: [-1.5, 0, 0], coxaE: [-1.9, 0, .1], coxaD: [-1.9, 0, -.1], pernaE: [2.1, 0, 0], pernaD: [2.1, 0, 0] }),
  dano: (t) => ({ y: -.05, tronco: [-.35 * (1 - t), .2, 0], cabeca: [.3 * (1 - t), 0, .1], bracoE: [.4, 0, .7], bracoD: [.4, 0, -.7], antE: [-.7, 0, 0], antD: [-.7, 0, 0], coxaE: [-.3, 0, .1], pernaE: [.5, 0, 0], coxaD: [.3, 0, -.1], pernaD: [.3, 0, 0] }),
  caido: (t) => { const k = sai(t * 1.6); return { y: -.74 * k, deita: -1.45 * k, tronco: [.05, 0, 0], cabeca: [0, .4 * k, 0], bracoE: [0, 0, 1.2 * k], bracoD: [0, 0, -1.3 * k], antE: [-.4, 0, 0], antD: [-.4, 0, 0], coxaE: [-.1, 0, .2], coxaD: [-.3, 0, -.15], pernaE: [.2, 0, 0], pernaD: [.6, 0, 0] }; },
  colher: (t) => ({ y: -.36, quadril: [.2, 0, 0], tronco: [.62, 0, 0], cabeca: [.05, 0, 0], bracoD: [-1.0 + S(t * 9) * .22, 0, -.1], antD: [-.25, 0, 0], bracoE: [-.9, 0, .35], antE: [-1.2, 0, 0], coxaE: [-1.55, 0, .12], pernaE: [1.75, 0, 0], coxaD: [-.25, 0, -.12], pernaD: [1.75, 0, 0] }),
  minerar: (t) => { const c = (t * 1.35) % 1, k = c < .55 ? sai(c / .55) : 1 - sai((c - .55) / .16); return { y: -.05, quadril: [0, -.25, 0], tronco: [lerp(.7, -.25, k), -.2, 0], cabeca: [lerp(-.45, .05, k), .3, 0], bracoD: [lerp(-.85, -2.9, k), 0, -.12], antD: [lerp(-.15, -.7, k), 0, 0], bracoE: [lerp(-.85, -2.7, k), 0, .2], antE: [lerp(-.35, -.8, k), 0, 0], coxaE: [-.45, 0, .14], pernaE: [.5, 0, 0], coxaD: [.28, 0, -.16], pernaD: [.35, 0, 0] }; },
  martelar: (t) => { const c = (t * 1.6) % 1, k = c < .5 ? sai(c / .5) : 1 - sai((c - .5) / .15); return { y: lerp(-.05, -.02, k), tronco: [lerp(.4, .06, k), .12, 0], cabeca: [lerp(.02, .16, k), 0, 0], bracoD: [lerp(-.92, -2.4, k), 0, -.12], antD: [lerp(-.3, -1.1, k), 0, 0], bracoE: [lerp(-.95, -.72, k), 0, .06], antE: [-.45, 0, 0], coxaE: [-.24, 0, .1], pernaE: [.34, 0, 0], coxaD: [.02, 0, -.1], pernaD: [.22, 0, 0] }; },
  falar: (t) => ({ y: S(t * 1.9) * .006, tronco: [.03, S(t * 1.1) * .05, 0], cabeca: [S(t * 3.1) * .05, S(t * 1.3) * .08, S(t * .9) * .05], bracoD: [-.55 + S(t * 2.3) * .18, 0, -.2], antD: [-1.35 + S(t * 3.1) * .25, 0, 0], bracoE: [.05, 0, .14], antE: [-.3, 0, 0], coxaE: [-.02, 0, .04], coxaD: [.02, 0, -.04] }),
  acenar: (t) => ({ y: 0, tronco: [0, 0, .04], cabeca: [-.05, 0, .1], bracoD: [-.2, 0, -2.6 + S(t * 9) * .22], antD: [-.3, 0, S(t * 9) * .3], bracoE: [.04, 0, .13], antE: [-.2, 0, 0], coxaE: [0, 0, .04], coxaD: [0, 0, -.04] }),
  bracos: (t) => ({ y: S(t * 1.7) * .005, tronco: [-.03, S(t * .4) * .04, 0], cabeca: [.03, S(t * .5) * .15, 0], bracoE: [-.7, .35, .12], antE: [-1.75, 0, -.75], bracoD: [-.6, -.35, -.12], antD: [-1.85, 0, .75], coxaE: [-.04, 0, .06], coxaD: [.04, 0, -.06] }),
  /** na sela: k = 0 parado, 1 galope; f = fase do galope */
  /** de costas na cama */
  deitado: (t) => ({ y: -.62 + S(t * 1.2) * .012, deita: -1.5, tronco: [S(t * 1.2) * .02, 0, 0], cabeca: [.12, .35, 0], bracoE: [-.25, 0, .3], antE: [-1.2, 0, -.7], bracoD: [.05, 0, -.35], antD: [-.2, 0, 0], coxaE: [-.12, 0, .06], pernaE: [.22, 0, 0], coxaD: [0, 0, -.06], pernaD: [.05, 0, 0] }),
  /** trabalho miúdo com as mãos: desenhar, lustrar, crochê */
  /** rosca com halteres. t de 0 (braço solto) a 1 (peso no ombro) */
  rosca: (t) => ({ y: -.02, tronco: [-.02 - t * .06, 0, 0], cabeca: [.05 - t * .12, 0, 0], bracoE: [-.05 - t * .22, 0, .2], antE: [-.2 - t * 2.05, 0, 0], bracoD: [-.05 - t * .22, 0, -.2], antD: [-.2 - t * 2.05, 0, 0], coxaE: [-.1, 0, .12], pernaE: [.14, 0, 0], coxaD: [-.1, 0, -.12], pernaD: [.14, 0, 0] }),
  /** guarda de boxe */
  saco: (t) => ({ y: -.07 + Math.abs(S(t * 5)) * .025, quadril: [0, .25, 0], tronco: [.16, .1, 0], cabeca: [-.1, -.3, 0], bracoE: [-.75, 0, .22], antE: [-2.0, 0, 0], bracoD: [-.6, 0, -.24], antD: [-2.05, 0, 0], coxaE: [-.5, 0, .1], pernaE: [.65, 0, 0], coxaD: [.12, 0, -.14], pernaD: [.5, 0, 0] }),
  /** barra fixa. t de 0 (pendurado) a 1 (queixo na barra) */
  barra: (t) => ({ y: 0, tronco: [-.04 - t * .1, 0, 0], cabeca: [-.1 - t * .16, 0, 0], bracoE: [-3.0 + t * .95, 0, .3 + t * .22], antE: [-.12 - t * 1.95, 0, 0], bracoD: [-3.0 + t * .95, 0, -.3 - t * .22], antD: [-.12 - t * 1.95, 0, 0], coxaE: [-.3, 0, .05], pernaE: [1.15, 0, 0], coxaD: [-.2, 0, -.05], pernaD: [1.25, 0, 0] }),
  desenhar: (t) => ({ y: S(t * 1.6) * .004, tronco: [.2, S(t * .5) * .03, 0], cabeca: [.34 + S(t * .7) * .05, S(t * 1.1) * .07, 0], bracoE: [-.75, .3, .1], antE: [-1.05, 0, -.45], bracoD: [-.8 + S(t * 4.2) * .05, -.25 + S(t * 2.1) * .09, -.08], antD: [-1.05 + C(t * 4.2) * .09, 0, .4 + S(t * 5.3) * .08], coxaE: [-.04, 0, .05], coxaD: [.04, 0, -.05] }),
  violino: (t) => { const a = S(t * 3.1) * .5 + S(t * 1.3) * .25; return { y: S(t * 1.55) * .012, quadril: [0, .1, 0], tronco: [-.02, .12 + S(t * .8) * .09, S(t * .8) * .04], cabeca: [.1, .42, .16], bracoE: [-1.25, .3, .5], antE: [-1.5, -.2, -.3 + S(t * 6) * .03], bracoD: [-1.15 + a * .1, -.45 - a * .3, -.35 + a * .22], antD: [-1.35 + a * .42, 0, .55], coxaE: [-.05, 0, .07], coxaD: [.06, 0, -.07] }; },
  montado: (f, i) => { const k = i.k ?? 0, b = S(f + .9) * k; return { y: b * .035, tronco: [.05 + k * .26 + b * .07, 0, 0], cabeca: [-k * .24 - b * .05, S(f * .1) * .12 * (1 - k), 0], bracoE: [-.62 - k * .22 - b * .1, 0, .16], antE: [-.72 + b * .12, -.25, 0], bracoD: [-.62 - k * .22 - b * .1, 0, -.16], antD: [-.72 + b * .12, .25, 0], coxaE: [-1.12 - k * .1, -.2, .56], pernaE: [1.0 + k * .22, 0, -.3], coxaD: [-1.12 - k * .1, .2, -.56], pernaD: [1.0 + k * .22, 0, .3] }; },
  /** sentado no chão, joelhos dobrados e braços em volta */
  chao: (t) => ({ y: -.62, tronco: [.16 + S(t * 1.6) * .015, 0, 0], cabeca: [-.18, S(t * .4) * .25, 0], bracoE: [-1.0, 0, -.12], antE: [-.55, .5, 0], bracoD: [-1.0, 0, .12], antD: [-.55, -.5, 0], coxaE: [-1.95, 0, .14], pernaE: [1.75, 0, 0], coxaD: [-1.95, 0, -.14], pernaD: [1.75, 0, 0] }),
  /** sentado num banco. i.h: altura do assento dividida pela escala da pessoa. A coxa apoia no assento e o pé alcança o chão */
  sentado: (t, i) => { const q = (i.h ?? .52) + .085, a = Math.asin(clamp((q - .44) / .36, -.35, .42)); return { y: q - .79, tronco: [.06 + S(t * 1.6) * .01, 0, 0], cabeca: [.02, S(t * .4) * .2, 0], bracoE: [-.55, 0, .12], antE: [-.7, 0, 0], bracoD: [-.55, 0, -.12], antD: [-.7, 0, 0], coxaE: [a - PI / 2, 0, .1], pernaE: [PI / 2 - a, 0, 0], coxaD: [a - PI / 2, 0, -.1], pernaD: [PI / 2 - a, 0, 0] }; },
  festa: (t) => ({ y: Math.abs(S(t * 5)) * .09, tronco: [-.05, S(t * 2.5) * .15, 0], cabeca: [-.12, 0, S(t * 5) * .08], bracoE: [-.3, 0, 2.5 + S(t * 5) * .3], antE: [-.3, 0, 0], bracoD: [-.3, 0, -2.5 - S(t * 5) * .3], antD: [-.3, 0, 0], coxaE: [-.1, 0, .08], coxaD: [-.1, 0, -.08], pernaE: [.2, 0, 0], pernaD: [.2, 0, 0] }),
  marchar: (f) => { const a = S(f), b = C(f); return { y: Math.abs(b) * .015, tronco: [-.04, 0, 0], cabeca: [-.04, 0, 0], coxaE: [-Math.max(0, a) * 1.0 + Math.max(0, -a) * .2, 0, 0], coxaD: [-Math.max(0, -a) * 1.0 + Math.max(0, a) * .2, 0, 0], pernaE: [Math.max(0, a) * .9, 0, 0], pernaD: [Math.max(0, -a) * .9, 0, 0], bracoE: [a * .6, 0, .08], bracoD: [-1.2, 0, -.12], antE: [-.2, 0, 0], antD: [-1.1, 0, 0] }; },
  // arqueiro: braço do arco esticado, a outra mão puxa a corda
  atirar: (t) => { const k = sai(t / .22); return { y: -.04, quadril: [0, -.5, 0], tronco: [.02, -.55 * k, 0], cabeca: [-.03, .95 * k, 0], bracoD: [-1.45 * k - .1, .9 * k, -.15], antD: [-.12, 0, 0], bracoE: [-1.2, 0, .5], antE: [-1.5, 0, 0], coxaE: [-.15, 0, .16], pernaE: [.2, 0, 0], coxaD: [-.3, 0, -.16], pernaD: [.25, 0, 0] }; },
  // nado de peito: puxa a água, encolhe, estica e desliza
  nadar: (f) => { const p = (f / (PI * 2)) % 1, u = (a, b) => { const x = clamp((p - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, puxa = u(0, .34), volta = u(.34, .68), enc = u(.3, .58) * (1 - u(.6, .78)); const bx = -2.85 + puxa * 1.35 - volta * 1.35, bz = .12 + puxa * 1.15 - volta * 1.15, ant = -.1 - u(.12, .42) * 1.8 * (1 - u(.46, .7)); return { y: 0, prono: 1.32 - puxa * (1 - volta) * .22, tronco: [-.06 - puxa * (1 - volta) * .16, 0, 0], cabeca: [-.85 - puxa * (1 - volta) * .12, 0, 0], bracoE: [bx, 0, bz], bracoD: [bx, 0, -bz], antE: [ant, 0, 0], antD: [ant, 0, 0], coxaE: [.05 - enc * 1.05, 0, .06 + enc * .55], coxaD: [.05 - enc * 1.05, 0, -.06 - enc * .55], pernaE: [.1 + enc * 1.7, 0, 0], pernaD: [.1 + enc * 1.7, 0, 0] }; },
  boiar: (t) => ({ y: S(t * 2.2) * .025, prono: .16, tronco: [.04, S(t * 1.1) * .06, 0], cabeca: [-.2, S(t * .6) * .16, 0], bracoE: [-.75 + S(t * 3) * .22, 0, 1.0 + C(t * 3) * .22], bracoD: [-.75 - S(t * 3) * .22, 0, -1.0 + C(t * 3) * .22], antE: [-.55, 0, 0], antD: [-.55, 0, 0], coxaE: [-.55 - S(t * 4) * .42, 0, .16], coxaD: [-.55 + S(t * 4) * .42, 0, -.16], pernaE: [.75 + C(t * 4) * .4, 0, 0], pernaD: [.75 - C(t * 4) * .4, 0, 0] }),
  /** carinho em bicho: agacha e a mão vai e volta. i.h: altura do bicho */
  afago: (t, i) => { const h = clamp(i.h ?? .6, .3, 1.2), b = clamp((1.1 - h) / .8, 0, 1); return { y: -.12 - b * .3, quadril: [.1, 0, 0], tronco: [.22 + b * .34, 0, 0], cabeca: [.1, S(t * 1.4) * .08, .08], bracoD: [-.95 + S(t * 3.4) * .13, .1, -.06], antD: [-.25 + C(t * 3.4) * .1, 0, 0], bracoE: [-.45, 0, .28], antE: [-.9, 0, 0], coxaE: [-.5 - b * .95, 0, .12], pernaE: [.55 + b * 1.15, 0, 0], coxaD: [-.05 - b * .15, 0, -.12], pernaD: [.4 + b * 1.25, 0, 0] }; },
  /** pulo de quem sai da água: os joelhos sobem e os braços vão à frente */
  pular: (t) => { const k = S(clamp(t, 0, 1) * PI); return { y: 0, tronco: [.12 + k * .2, 0, 0], cabeca: [-.2, 0, 0], bracoE: [-1.2 - k * 1.1, 0, .25], antE: [-.4, 0, 0], bracoD: [-1.2 - k * 1.1, 0, -.25], antD: [-.4, 0, 0], coxaE: [-.4 - k * .9, 0, .06], pernaE: [.5 + k * .9, 0, 0], coxaD: [-.1 - k * .5, 0, -.06], pernaD: [.4 + k * .8, 0, 0] }; },
  /** a coroa abaixa a cabeça: mão no peito e o corpo dobrado */
  reverencia: (t) => ({ y: -.02 + S(t * 1.2) * .004, quadril: [.08, 0, 0], tronco: [.42, 0, 0], cabeca: [.3, 0, 0], bracoD: [-.5, 0, .5], antD: [-1.5, 0, .5], bracoE: [.1, 0, .16], antE: [-.15, 0, 0], coxaE: [-.08, 0, .03], coxaD: [-.08, 0, -.03] }),
  /** a estátua: a espada para o céu, a outra mão na cintura */
  estatua: () => ({ y: 0, quadril: [0, .12, 0], tronco: [-.08, -.1, 0], cabeca: [-.16, .06, 0], bracoD: [-2.7, 0, -.5], antD: [-.15, 0, .3], bracoE: [.25, 0, .72], antE: [-1.5, 0, -.5], coxaE: [-.16, 0, .1], pernaE: [.06, 0, 0], coxaD: [.1, 0, -.12], pernaD: [.1, 0, 0] }),
  /** abraço de pé. i.lado: para que lado deita a cabeça */
  abraco: (t, i) => ({ y: S(t * 1.5) * .008, tronco: [.1, 0, S(t * .9) * .03], cabeca: [.06, 0, .28 * (i.lado || 1)], bracoE: [-1.2, 0, .12], antE: [-.5, 0, -1.05], bracoD: [-1.05, 0, -.12], antD: [-.5, 0, 1.05], coxaE: [0, 0, .04], coxaD: [0, 0, -.04] }),
  /** sentado lado a lado, encostado. i.lado: 1 = a outra pessoa está à esquerda (+x), -1 = à direita */
  aninha: (t, i) => { const f = POSES.sentado(t, i), l = i.lado || 1, u = l > 0 ? 'E' : 'D', v = l > 0 ? 'D' : 'E'; f.tronco = [.02 + S(t * 1.4) * .012, 0, -l * .13]; f.cabeca = [.1, l * .25, -l * .26]; f['braco' + u] = [.12, 0, l * 1.2]; f['ant' + u] = [-.5, 0, 0]; f['braco' + v] = [-.95, l * .55, 0]; f['ant' + v] = [-.8, 0, 0]; return f; },
  /** deitado de lado, com o braço por cima de quem está ao lado */
  conchinha: (t, i) => { const f = POSES.deitado(t), l = i.lado || 1, v = l > 0 ? 'D' : 'E'; f.quadril = [0, l * .55, 0]; f.tronco = [S(t * 1.2) * .02, l * .3, 0]; f.cabeca = [.1, l * .25, 0]; f['braco' + v] = [-1.35, l * .75, 0]; f['ant' + v] = [-.45, 0, 0]; return f; },
  /** de pé, debruçado sobre quem está sentado ou deitado */
  debruca: (t) => ({ y: -.08 + S(t * 1.4) * .006, quadril: [.2, 0, 0], tronco: [.55, 0, 0], cabeca: [-.1, 0, .2], bracoE: [-1.15, 0, .1], antE: [-.4, 0, -.8], bracoD: [-1.0, 0, -.1], antD: [-.4, 0, .8], coxaE: [-.4, 0, .06], pernaE: [.35, 0, 0], coxaD: [-.2, 0, -.06], pernaD: [.2, 0, 0] }),
  beijo: (t) => ({ y: 0, tronco: [.1, 0, 0], cabeca: [.05, 0, .12], bracoE: [-1.1, 0, .25], antE: [-.7, 0, -.4], bracoD: [-1.1, 0, -.25], antD: [-.7, 0, .4], coxaE: [0, 0, .04], coxaD: [0, 0, -.04] }),
};
/** poses de coxa deitada: a saia muda de forma */
const NO_COLO = new Set(['sentado', 'aninha', 'montado', 'chao']);
const DURO = new Set(['corte1', 'corte2', 'corte3', 'soco1', 'soco2', 'bater', 'girar', 'rolar', 'lanca', 'minerar', 'martelar', 'correr', 'atirar']);
/** volta que passa de uma inteira não pode ser desfeita girando ao contrário */
const dobra = (a) => { a = (a + PI) % (PI * 2); return (a < 0 ? a + PI * 2 : a) - PI; };

/**
 * aplica a pose na pessoa. an: { nome, t, k } — t em segundos (laço) ou 0..1 (golpe)
 * vel: velocidade no chão, para a capa e o cabelo voarem
 */
export function posar(P, an, dt, vel = 0, tg = 0) {
  P.ult = an; // a companhia conta esta pose aos amigos
  const o = P.ossos, f = (POSES[an.nome] || POSES.parado)(an.t, an), k = DURO.has(an.nome) ? 26 : 11;
  if (an.mira) { const c = f.cabeca || Z; f.cabeca = [c[0], c[1] + an.mira, c[2]]; } // olha para alguém sem virar o corpo
  P.senta?.(NO_COLO.has(an.pernas ? an.pernas.nome : an.nome));
  if (an.pernas && f.gira == null && f.cambota == null) { const b = POSES[an.pernas.nome](an.pernas.t, an.pernas); for (const n of ['coxaE', 'pernaE', 'coxaD', 'pernaD']) f[n] = b[n]; f.y = b.y; f.quadril = b.quadril; }
  if (P.saiao && (an.nome === 'correr' || an.nome === 'andar')) for (const n of ['coxaE', 'pernaE', 'coxaD', 'pernaD']) if (f[n]) f[n] = [f[n][0] * (an.nome === 'correr' ? .6 : .85), f[n][1], f[n][2]]; // de saia longa, passo curto
  const carga = bracosDaCarga(P, an, f), E = (P.est ||= Object.fromEntries(NOMES.map((n) => { const r = o[n].rotation; return [n, [r.x, r.y, r.z]]; })));
  if (P._girou && f.gira == null) { E.quadril[1] = dobra(E.quadril[1]); P._girou = false; }
  for (const n of NOMES) { const r = E[n], a = f[n] || Z; for (let i = 0; i < 3; i++) r[i] = damp(r[i], a[i], k, dt); if (n === 'quadril' && f.gira != null) { r[1] = f.gira; P._girou = true; } o[n].rotation.set(r[0], r[1], r[2]); }
  if (P.rodado) { let fr = 0, tr = 0; for (const l of ['E', 'D']) { const a = E['coxa' + l][0], b = a + E['perna' + l][0], pe = Math.atan2(S(a) + S(b), C(a) + C(b)), q = a + (pe - a) * P.barra; fr = Math.min(fr, a, q); tr = Math.max(tr, a, q); } o.saiaF.rotation.x = Math.max(-1.7, fr * 1.04); o.saiaT.rotation.x = Math.min(1.5, tr * 1.04); }
  P._y = damp(P._y || 0, f.y || 0, k, dt); o.quadril.position.y = P.base.quadril[1] + P._y;
  // cambalhota e nado: gira o corpo inteiro em volta do centro
  P._prono = damp(P._prono || 0, f.prono || 0, 7, dt); const pr = P._prono > .004 ? P._prono : 0, cb = f.cambota ?? 0, dt2 = f.deita ?? 0, ang = cb + dt2 + pr, c = P.corpo, h = cb ? .5 : pr ? 1.05 * clamp(pr * 3, 0, 1) : 0;
  c.rotation.x = ang; c.position.y = h - h * C(ang); c.position.z = -h * S(ang); if (dt2) c.position.y = .1; ajeitarArma(P, an, carga, dt);
  // capa, cabelo e rabo atrasam o movimento
  const v = clamp(vel / 7, 0, 1.3), t = tg, b = S(t * 9) * .09 * v + S(t * 2.1) * .03, anda = an.nome === 'correr' || an.nome === 'andar';
  o.capa1.rotation.x = damp(o.capa1.rotation.x, .06 + v * .62 + b, 8, dt); o.capa2.rotation.x = damp(o.capa2.rotation.x, .04 + v * .4 + S(t * 9 - 1.2) * .15 * v + S(t * 2.1 - 1) * .03, 6, dt);
  o.cabelo1.rotation.x = damp(o.cabelo1.rotation.x, v * .5 + b * .8, 8, dt); o.cabelo2.rotation.x = damp(o.cabelo2.rotation.x, v * .35 + S(t * 9 - 1) * .12 * v, 6, dt); o.cabelo1.rotation.z = S(t * 1.3) * .03 + (anda ? S(an.t) * .1 : 0);
  o.rabo1.rotation.y = S(t * 1.6) * .22; o.rabo2.rotation.y = S(t * 1.6 - .9) * .35;
  // piscar
  P.pisca -= dt; if (P.pisca < 0 && P.expr === 'normal') { P.expressao('pisca'); P.volta = .12; P.pisca = 2 + Math.random() * 3.5; }
  if (P.volta > 0) { P.volta -= dt; if (P.volta <= 0 && P.expr === 'pisca') P.expressao('normal'); }
}
