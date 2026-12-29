// As peças do reino anão: alvenaria, arcos acesos, cúpulas, fornalhas e rocha. Tudo é iluminado de antemão pelo fogo mais perto.
// Os lugares que usam estas peças estão em reino_anao.js.
import * as T from 'three';
import { Montador, cx, cxb, cil, esf, ico, pedraG, tor, prisma, mecha } from './mundo.js';
import { guardada, corLin, livre } from './geo.js';
import { G3, tempo } from './toon.js';
import { fbm, suave, lerp, clamp } from './util.js';
import { matAcesa, cachoeira } from './elfico.js';

/** cada pedaço de 64 m tem as suas malhas: a câmera pula os que não vê e nenhuma fica grande demais */
export const setor = (R, x, z) => { const k = `${Math.floor(x / 64)},${Math.floor(z / 64)}`; let q = R.setores.get(k); if (!q) { q = {}; for (const n of ['alv', 'miudo', 'rocha', 'acesas', 'chamas']) { q[n] = new Montador(); if (R.oy) q[n].pilha = [new T.Matrix4().makeTranslation(0, R.oy, 0)]; } R.setores.set(k, q); } Object.assign(R, q); return q; };
/** prepara a região para receber as peças. oy: quanto tudo desce ou sobe de uma vez */
export const comecaAnao = (R, oy = 0) => { Object.assign(R, { setores: new Map(), brasas: [], oy, lares: [], cantos: {}, pasto: [] }); setor(R, 0, 0); return R; };
const S = Math.sin, C = Math.cos, TAU = Math.PI * 2;
export const PEDRA = { fora: '#64544f', fora2: '#7d6a60', friso: '#a58468', dentro: '#5d5552', dentro2: '#6d6560', friso2: '#857a70', telha: '#46525e', cupula: '#566f6c', ferro: '#3a3438', rocha: '#4a4d58', bronze: '#a9793a' };
const BRASA = '#ff7a1c', LUZ = '#ffb43c', OURO = '#ffe08a';

/** alvenaria: as fiadas de pedra são desenhadas na conta, sem textura */
export const matPedra = new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3 });
matPedra.onBeforeCompile = (sh) => {
  sh.vertexShader = 'varying vec3 vPd;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPd = position;');
  sh.fragmentShader = 'varying vec3 vPd;\nfloat az(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { vec3 nf = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); nf = (vec4(nf, 0.) * viewMatrix).xyz; /* medido a partir do olho e arredondado de grau em grau: pela posição no mapa a conta tremia e a junta virava pontinhos */
    float la = floor(atan(-nf.x, nf.z) * 57.29578 + .5) / 57.29578; vec2 q = abs(nf.y) > .7 ? vPd.xz : vec2(dot(vPd.xz, vec2(cos(la), sin(la))), vPd.y);
    vec2 t = abs(nf.y) > .7 ? vec2(1.5, 1.5) : vec2(1.3, .56); vec2 g = q / t; g.x += .5 * mod(floor(g.y), 2.); vec2 c = floor(g), f = fract(g); vec2 d = min(f, 1. - f) * t; float w = max(fwidth(q.x), fwidth(q.y));
    float perto = 1. - smoothstep(.05, .22, w); float junta = 1. - smoothstep(.025, .05 + w, min(d.x, d.y));
    diffuseColor.rgb *= mix(1., (.88 + .24 * az(c)) * (1. - .42 * junta), perto); }`);
};

/** caixa apoiada, dividida em pedaços de uns 2,6 m para a luz do fogo assentar nela */
export const bloco = (M, cor, x, y, z, l, h, p, o = {}) => { const a = clamp(Math.ceil(l / 2.6), 1, 24), b = clamp(Math.ceil(h / 2.6), 1, 20), c = clamp(Math.ceil(p / 2.6), 1, 24); M.add(guardada(`blA${a},${b},${c}`, () => new T.BoxGeometry(1, 1, 1, a, b, c).translate(0, .5, 0)), cor, { x, y, z, sx: l, sy: h, sz: p, ...o }); };
const forma = (w, h, buraco) => { const s = new T.Shape(), c = (q, r, hh) => { q.moveTo(-r, 0); q.lineTo(-r, hh - r); q.absarc(0, hh - r, r, Math.PI, 0, true); q.lineTo(r, 0); q.lineTo(-r, 0); }; c(s, w / 2, h); if (buraco) { const b = new T.Path(); c(b, w / 2 - buraco, h - buraco); s.holes.push(b); } return s; };
export const n2 = (v) => Math.round(v * 20) / 20;
/** vão em arco aceso, virado para +z: moldura de pedra e o fogo lá dentro */
export function arco(M, V, x, y, z, w, h, { cor = PEDRA.friso2, m = .2, fundo = .4, vivo = 1, barras = true, so = false } = {}) {
  w = n2(w); h = n2(h); M.add(guardada(`arcoM${w},${h},${m},${fundo}`, () => new T.ExtrudeGeometry(forma(w + m * 2, h + m, m), { depth: fundo, bevelEnabled: false, curveSegments: 7 })), cor, { x, y, z });
  if (so) return; V.add(guardada(`arcoV${w},${h}`, () => { const g = new T.ShapeGeometry(forma(w, h), 7); return g; }), (X, Y) => { const t = Y / h, a = corLin(OURO), b = corLin(LUZ), c = corLin(BRASA), k = t < .4 ? t / .4 : (t - .4) / .6, p = t < .4 ? a : b, q = t < .4 ? b : c; return p.map((u, i) => lerp(u, q[i], k) * vivo * (1 - .35 * t)); }, { x, y, z: z + .04 }, 0, false);
  if (w > .8 && barras) { M.add(cxb(), PEDRA.ferro, { x, y, z: z + .1, sx: .07, sy: h - .1, sz: .07 }, 0, false); M.add(cx(), PEDRA.ferro, { x, y: y + h * .52, z: z + .1, sx: w, sy: .07, sz: .07 }, 0, false); }
}
/** labareda */
export function fogo(V, x, y, z, s) { for (let i = 0; i < 7; i++) { const a = i * 2.4, k = i ? .42 : 0, h = s * (i ? .8 + .5 * S(i * 3.7) ** 2 : 1.7); V.add(cil(0, 1, 6), (X, Y) => corLin(Y < .5 ? OURO : LUZ), { x: x + S(a) * k * s, y, z: z + C(a) * k * s, sx: s * .3, sz: s * .3, sy: h, rz: S(a) * .16, rx: C(a) * .16 }, 0, false); } }
/** braseiro de ferro; devolve a luz dele */
/** corrente: até que altura vão as correntes, no fogo pendurado (sem pé e sem colisão no chão) */
export function braseiro(R, x, y, z, s = 1, forca = 1, chama = 1, corrente = 0) { setor(R, x, z); (R.fogos ||= []).push([x, y + s * 1.25, z, s]); const M = R.miudo; if (corrente) { M.add(cil(1, .1, 10), PEDRA.ferro, { x, y: y + s * .36, z, sx: s * .56, sz: s * .56, sy: s * .36 }); M.add(ico(0), PEDRA.bronze, { x, y: y + s * .3, z, s: s * .14 }); for (let i = 0; i < 4; i++) { const a = (i + .5) * Math.PI / 2, d = s * 1.02; M.add(ico(0), PEDRA.bronze, { x: x + S(a) * d, y: y + s * 1.24, z: z + C(a) * d, s: s * .1 }); M.add(cil(1, 1, 5), PEDRA.ferro, { x: x + S(a) * d, y: y + s * 1.2, z: z + C(a) * d, sx: .1, sz: .1, sy: corrente - y }, 0, false); for (let k = 0; k < 16; k++) M.add(tor(.3, 4, 8), PEDRA.ferro, { x: x + S(a) * d, y: y + s * 1.4 + k * .8, z: z + C(a) * d, ry: k * Math.PI / 2, sx: .24, sy: .46, sz: .24 }, 0, false); } } else { R.circulo(x, z, s * .95, s * 1.4); M.add(cil(.35, .6, 8), PEDRA.ferro, { x, y, z, sx: s * .6, sz: s * .6, sy: s * .7 }); } M.add(cil(1, .55, 12), PEDRA.ferro, { x, y: y + s * .7, z, sx: s, sz: s, sy: s * .5 }); M.add(tor(.09, 5, 16), PEDRA.bronze, { x, y: y + s * 1.2, z, rx: Math.PI / 2, s }); R.acesas.add(cil(1, 1, 12), LUZ, { x, y: y + s * 1.05, z, sx: s * .9, sz: s * .9, sy: s * .12 }, 0, false); fogo(R.chamas, x, y + s * 1.1, z, s * chama); R.brasas.push([x, y + s * 2, z, 7 * s ** .7, 1.5 * forca]); R.luz(x, y + s * 1.8, z, '#ff9a3c', s * 4.4, 0); }
/** cúpula de cobre com costelas e pináculo */
export function cupula(M, x, y, z, r, cor = PEDRA.cupula) { M.add(cil(1.06, 1.06, 16), PEDRA.friso2, { x, y, z, sx: r, sz: r, sy: .5 }); M.add(guardada('cupA', () => new T.SphereGeometry(1, 18, 8, 0, TAU, 0, Math.PI / 2)), cor, { x, y: y + .45, z, sx: r, sz: r, sy: r * .82 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, p = []; for (let k = 0; k <= 4; k++) { const t = k / 4 * Math.PI / 2; p.push([x + S(a) * C(t) * r * 1.01, y + .45 + S(t) * r * .83, z + C(a) * C(t) * r * 1.01]); } M.add(mecha(p, r * .035, r * .035, { ponta: 1, barriga: 0, lados: 4, seg: 7, fora: [x, y, z] }), '#46595a'); } M.add(cil(.1, .5, 6), PEDRA.bronze, { x, y: y + r * .84 + .3, z, sx: r * .12 + .1, sz: r * .12 + .1, sy: r * .5 }); }
/** telhado de duas águas, cumeeira em x */
export function telha(M, x, y, z, l, h, p, neve, cores = [PEDRA.telha, '#3e4954', '#4e5b67']) { M.add(prisma(), cores[0], { x, y, z, sx: l, sy: h, sz: p }); if (neve) M.add(prisma(), '#e6edf8', { x, y: y + h * .16 + .12, z, sx: l * .97, sy: h * .86, sz: p * .84 }); const n = Math.round(p / 1.1); if (!neve) for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const t = i / n; M.add(cx(), i % 2 ? cores[1] : cores[2], { x, y: y + h * t + .07, z: z + s * p / 2 * (1 - t), sx: l + .1, sy: .1, sz: .5, rx: s * Math.atan2(h, p / 2) }, 0, false); } }

/**
 * prédio anão: corpo de pedra com pilares, frisos e fileiras de arcos acesos. linhas: [altura do peitoril, altura do vão, quantos]
 * raso: quanto a parede desce abaixo do chão, para nascer da rocha
 */
export function predio(R, { x, y, z, ry = 0, l, h, p, linhas = [], topo = 'plano', lados = true, raso = 0, cor = PEDRA.dentro, friso = PEDRA.friso2, neve = false, luz = 1, porta = 0, larg = .5, livre: semBloco = false, telhas }) {
  setor(R, x, z); if (!semBloco) { const q = R.caixa(x, z, l + .7, p + .8, ry, h); q.y1 = y + h + (R.oy || 0); q.y0 = y - raso - .5 + (R.oy || 0); q.topo = 0; q.b0 = q.y1 + 1; q.cor = topo === 'cupula' ? '#566f6c' : '#57525a'; }
  const M = R.alv, V = R.acesas, o = { x, y, z, ry }, c = C(ry), s = S(ry), chama = (a, b, d, r, f) => R.brasas.push([x + a * c + d * s, y + b, z - a * s + d * c, r, f * luz * 1.5]);
  M.dentro(o, () => V.dentro(o, () => R.miudo.dentro(o, () => {
    bloco(M, cor, 0, -raso, 0, l, h + raso, p); bloco(M, friso, 0, -.02, 0, l + .7, .9, p + .7); bloco(M, friso, 0, h - .5, 0, l + .8, .7, p + .8);
    // a coluna fica entre as janelas, nunca na frente de uma
    const nb = Math.max(2, linhas[0]?.[2] || Math.round(l / 3.4)), tapa = (a) => linhas.some(([, av, n, w0]) => { const lw = l / n, w = Math.min(w0 || lw * larg, av * .8) / 2 + .5; for (let i = 0; i < n; i++) if (Math.abs(a - (i - (n - 1) / 2) * lw) < w) return true; return false; });
    for (let i = 0; i <= nb; i++) for (const q of [-1, 1]) if (porta && q > 0 && Math.abs(i / nb - .5) * l < porta * .62) continue; else if (i % nb === 0 || !tapa(lerp(-l / 2, l / 2, i / nb))) bloco(M, friso, lerp(-l / 2, l / 2, i / nb) * .985, -raso, q * p / 2, .62, h + raso, .5);
    for (const [ph, av, n, w0, pula = 0] of linhas) { // pula: o vão da porta, sem janela
      const face = (L, D, ang, n) => { const lw = L / n, w = Math.min(w0 || lw * larg, av * .8), f = { ry: ang }; M.dentro(f, () => V.dentro(f, () => R.miudo.dentro(f, () => { for (let i = 0; i < n; i++) if (ang || Math.abs((i - (n - 1) / 2) * lw) >= pula) arco(M, V, (i - (n - 1) / 2) * lw, ph, D / 2 + .02, w, av, { cor: friso, m: clamp(w * .16, .12, .4), vivo: .82 + .18 * S(i * 5 + ph) }); bloco(M, friso, 0, ph - .45, D / 2, L + .3, .3, .5); }))); };
      face(l, p, 0, n); if (lados) { const k = Math.max(1, Math.round(n * p / l)); face(p, l, Math.PI / 2, k); face(p, l, -Math.PI / 2, k); }
      const nf = Math.max(1, Math.round(l / 6)); for (let i = 0; i < nf; i++) chama((i - (nf - 1) / 2) * l / nf, ph + av * .4, p / 2 + 1.7, 3 + av * .5, .55);
    }
    if (porta) { const w = porta, a = porta * 1.75; for (let i = 0; i < 4; i++) arco(M, V, 0, 0, p / 2 + .05 + i * .62, w * (1 + i * .16), a * (1 + i * .07), { cor: i % 2 ? friso : cor, m: w * .085, fundo: .62, barras: false, so: i > 0 }); for (const q of [-1, 1]) { bloco(M, friso, q * w * .98, 0, p / 2 + 1.1, w * .3, a * 1.35, 2.6); }
      { const rm = w / 2 + .04, reta = a - rm, arcoY = (x) => reta + Math.sqrt(Math.max(0, rm * rm - x * x)), n = 5, z = p / 2 + .46, D = R.miudo; // porta dupla: tábuas cortadas na curva do arco, dobradiças e argolas
        for (const q of [-1, 1]) { const lt = (rm - .03) / n; for (let i = 0; i < n; i++) { const x0 = .03 + i * lt, g = new T.Shape([[x0, 0], [x0 + lt, 0], [x0 + lt, arcoY(x0 + lt)], [x0 + lt / 2, arcoY(x0 + lt / 2)], [x0, arcoY(x0)]].map(([u, v]) => new T.Vector2(u * q, v))); D.add(guardada(`tabuaP${w},${i},${q}`, () => new T.ExtrudeGeometry(g, { depth: .16 + (i % 2) * .03, bevelEnabled: false })), i % 2 ? '#6a4630' : '#5c3b28', { z: z - .08 }, 0, i === n - 1); }
          for (const k of [.14, .42, .7]) { D.add(cx(), PEDRA.bronze, { x: q * rm * .56, y: a * k, z: z + .14, sx: rm * .82, sy: .17, sz: .07 }, 0, false); for (const u of [.24, .56, .88]) D.add(ico(0), PEDRA.friso2, { x: q * rm * u, y: a * k, z: z + .19, s: .07 }, 0, false); }
          D.add(tor(.16, 5, 14), PEDRA.bronze, { x: q * .42, y: a * .3, z: z + .24, s: .24 }, 0, false); D.add(ico(0), PEDRA.bronze, { x: q * .42, y: a * .3 + .24, z: z + .2, s: .09 }, 0, false); } } bloco(M, friso, 0, a * 1.35, p / 2 + 1.1, w * 2.6, .8, 3); bloco(M, cor, 0, a * 1.35 + .8, p / 2 + 1, w * 2.2, 1, 2.2); for (let i = 0; i < 9; i++) { const t = (i - 4) / 4; R.miudo.add(cil(1, 1, 8), PEDRA.bronze, { x: t * w * 1.05, y: a * 1.35 + .4, z: p / 2 + 2.5, rx: Math.PI / 2, sx: .26, sz: .26, sy: .2 }, 0, false); } chama(0, a * .35, p / 2 + 3.4, w * 1.6, 1.5); }
    if (topo === 'cupula') cupula(R.miudo, 0, h + .1, 0, Math.min(l, p) * .44); else if (topo === 'nada') { /* outro prédio em cima */ } else if (topo === 'telha') telha(R.miudo, 0, h + .15, 0, l + 1.6, Math.min(p * .42, 4), p + 1.8, neve, telhas); else { bloco(M, friso, 0, h + .2, p / 2 + .1, l + .9, .7, .5); for (const q of [-1, 1]) { bloco(M, cor, q * (l / 2 - .3), h + .2, p / 2 - .2, 1.2, 1.7, 1.2); bloco(M, friso, q * (l / 2 - .3), h + 1.9, p / 2 - .2, 1.6, .3, 1.6); } if (neve) R.miudo.add(guardada('neveA', () => new T.SphereGeometry(1, 14, 5, 0, TAU, 0, Math.PI / 2)), '#dfe7f4', { y: h + .15, sx: l * .56, sy: .8, sz: p * .56 }); }
  })));
  const fz = p / 2 + (porta ? 3.4 : 1.3); return { x, z, y, ry, l, p, frente: [x + fz * s, z + fz * c] };
}
/** ponte de pedra em arcos, de a até b */
export function ponteArco(R, a, b, larg, n, alto, anda = true) {
  setor(R, (a[0] + b[0]) / 2, (a[2] + b[2]) / 2); if (anda) { const q = R.oy || 0; R.passarela([a[0], a[1] + .27 + q, a[2]], [b[0], b[1] + .27 + q, b[2]], larg, 0, .4, .4); }
  const d = Math.hypot(b[0] - a[0], b[2] - a[2]), ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), vao = d / n, r = vao / 2 - .8, k = `ptA${n2(vao)},${n2(alto)},${n}`, o = { x: a[0], y: a[1], z: a[2], ry };
  const g = guardada(k + larg, () => { const s = new T.Shape(); s.moveTo(0, .1); s.lineTo(d, .1); for (let i = n - 1; i >= 0; i--) { const c = (i + .5) * vao; s.lineTo(c + vao / 2, -alto); s.lineTo(c + r, -alto); s.lineTo(c + r, -r - 1.2); s.absarc(c, -r - 1.2, r, 0, Math.PI, false); s.lineTo(c - r, -alto); s.lineTo(c - vao / 2, -alto); } return new T.ExtrudeGeometry(s, { depth: larg, bevelEnabled: false, curveSegments: 9 }).translate(0, 0, -larg / 2); });
  const v0 = R.alv.pos.length; R.alv.dentro(o, () => { R.alv.add(g, PEDRA.dentro2); bloco(R.alv, PEDRA.friso2, d / 2, 0, 0, d, .25, larg + .5); for (const q of [-1, 1]) { bloco(R.alv, PEDRA.friso2, d / 2, .95, q * larg / 2, d, .22, .5); for (let i = 0; i <= d / 1.1; i++) bloco(R.alv, PEDRA.dentro2, i * 1.1, .2, q * larg / 2, .28, .8, .28); } });
  if (b[1] !== a[1]) { const P = R.alv.pos, k = (b[1] - a[1]) / (d * d); for (let i = v0; i < P.length; i += 3) P[i + 1] += clamp((P[i] - a[0]) * (b[0] - a[0]) + (P[i + 2] - a[2]) * (b[2] - a[2]), 0, d * d) * k; } // a ponte que desce vai inteira na ladeira
  for (let i = 0; i <= n; i++) for (const q of [-1, 1]) { const t = i / n, x = lerp(a[0], b[0], t) + S(ry) * q * larg / 2, z = lerp(a[2], b[2], t) + C(ry) * q * larg / 2, y = lerp(a[1], b[1], t); R.miudo.add(cxb(), PEDRA.ferro, { x, y: y + 1, z, sx: .3, sy: 1, sz: .3 }); R.acesas.add(cxb(), OURO, { x, y: y + 1.9, z, sx: .34, sy: .5, sz: .34 }, 0, false); R.miudo.add(cil(0, 1, 4), PEDRA.ferro, { x, y: y + 2.35, z, s: .34 }); R.brasas.push([x, y + 2.1, z, 3.4, .7]); R.luz(x, y + 2.1, z, '#ffab4a', 2.6, 0); }
}
/** escadaria reta; desce de y1 até y0 na direção ry */
export function escada(R, x, y1, z, y0, larg, ry, passo = .5) { setor(R, x, z); const n = Math.round((y1 - y0) / .3), M = R.alv; M.dentro({ x, y: 0, z, ry }, () => { for (let i = 0; i < n; i++) bloco(M, i % 2 ? PEDRA.dentro2 : PEDRA.friso2, 0, y0 - 1, i * passo + passo / 2, larg, y1 - y0 + 1 - (i + 1) * .3 + .3, passo); const L = n * passo, a = Math.atan2(y1 - y0, L), hip = Math.hypot(L, y1 - y0); for (const q of [-1, 1]) M.add(guardada('corA', () => new T.BoxGeometry(1, 1, 1, 1, 1, 6)), PEDRA.dentro2, { x: q * (larg / 2 + .3), y: (y1 + y0) / 2 + .5, z: L / 2, rx: a, sx: .7, sy: 1.5, sz: hip }); }); }

/** assenta a luz de cada fogo nas cores, sem custo na hora de jogar. frio: cor do que está longe de todo fogo */
function* assar(M, fogos, frio, forca = 1) {
  const { pos, nor, cor } = M, cel = new Map(), G = 14; for (const f of fogos) { const r = f[3] * 2.6; for (let i = Math.floor((f[0] - r) / G); i <= Math.floor((f[0] + r) / G); i++) for (let j = Math.floor((f[2] - r) / G); j <= Math.floor((f[2] + r) / G); j++) { const k = i * 999 + j; if (!cel.has(k)) cel.set(k, []); cel.get(k).push(f); } }
  for (let i = 0; i < pos.length; i += 3) { if (i % 6000 === 5997) yield; const x = pos[i], y = pos[i + 1], z = pos[i + 2]; let w = 0; for (const f of cel.get(Math.floor(x / G) * 999 + Math.floor(z / G)) || []) { const a = f[0] - x, b = f[1] - y, c = f[2] - z, d = Math.sqrt(a * a + b * b + c * c) || 1, q = d / f[3]; if (q > 2.6) continue; w += f[4] * (.4 + .6 * Math.max(0, (a * nor[i] + b * nor[i + 1] + c * nor[i + 2]) / d)) * (1 - q / 2.6) ** 2; } w = w / (1 + w * .3) * 1.5 * forca; cor[i] = Math.min(1, cor[i] * (frio[0] + w * 3.4)); cor[i + 1] = Math.min(1, cor[i + 1] * (frio[1] + w * 1.7)); cor[i + 2] = Math.min(1, cor[i + 2] * (frio[2] + w * .62)); }
}
/** malha de rocha facetada a partir de pontos em grade: cor(face) */
export function facetas(M, pts, na, nb, cor, pula) {
  const p = [], k = [], lin = (a) => k.push(...a, ...a, ...a), P = (i, j) => pts[j * (na + 1) + i]; for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { if (pula?.(i, j)) continue; const a = P(i, j), b = P(i, j + 1), c = P(i + 1, j + 1), d = P(i + 1, j); for (const t of (i + j) % 2 ? [[a, b, d], [b, c, d]] : [[a, b, c], [a, c, d]]) { const u = t[1].map((v, q) => v - t[0][q]), w = t[2].map((v, q) => v - t[0][q]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; for (const q of t) p.push(...q); lin(cor(t[0], n.map((v) => v / l))); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); const f = livre(g); let i = 0; M.add(f, () => { const q = i++ * 3; return [k[q], k[q + 1], k[q + 2]]; }, {}, 0, false);
}
/** pedra de cantos vivos, com neve só nas faces viradas para cima */
const LASCAS = new Map(), faz = (n) => { let q = LASCAS.get(n); if (q) return q; const g = new T.IcosahedronGeometry(1, 1), a = g.attributes.position, f = [], v = new T.Vector3(); for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = .76 + .4 * Math.abs(S(x * 3.1 + n * 7) * C(z * 2.7 + n * 3) + S(y * 4 + n)); a.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); for (let i = 0; i < a.count; i++) f.push(v.fromBufferAttribute(g.attributes.normal, i).y); LASCAS.set(n, (q = { g, f })); return q; };
export const lasca = (n) => guardada('lasca' + n, () => faz(n).g), lascaCor = (n) => faz(n).f;
export const mistura = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
/** labareda que mexe: a ponta, mais vermelha, balança; o pé fica parado */
export const matChama = new T.MeshBasicMaterial({ vertexColors: true, name: 'chama' });
matChama.onBeforeCompile = (sh) => { sh.uniforms.uT = tempo; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  { float pt = 1. - smoothstep(.06, .2, color.b), f = position.x * 1.7 + position.z * 2.3; transformed.x += pt * .16 * sin(uT * 7.3 + f * 3.); transformed.z += pt * .16 * cos(uT * 6.1 + f * 4.); transformed.y += pt * (.16 * sin(uT * 11. + f * 7.) + .1 * sin(uT * 17. + f * 5.)); }`); };
export const matRocha = new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3 });
/** assa a luz e entrega as malhas. frio: a cor do que está longe de todo fogo; forca: quanto o fogo tinge (de dia, pouco) */
export function* prontaAnao(R, frio, forca = 1, rocha = [.86, .88, .92]) {
  const oy = R.oy || 0; if (oy) { for (const l of [R.brasas, R.lampadas, R.fogos || [], R.fumaca]) for (const f of l) if (Array.isArray(f)) f[1] += oy; else f.y += oy; } yield;
  const l = [...R.setores.values()]; for (const q of l) { yield* assar(q.alv, R.brasas, frio, forca); yield* assar(q.miudo, R.brasas, frio.map((v) => Math.min(1, v * 1.35)), forca); yield* assar(q.rocha, R.brasas, rocha, forca); yield; }
  R.itensQuest ||= []; R.grupos ||= []; R.nos ||= []; R.feira ||= []; R.gente ||= []; R.saidas ||= []; yield* R.fim();
  for (const q of l) for (const [n, m, o] of [['alv', matPedra], ['miudo', matRocha], ['rocha', matRocha], ['acesas', matAcesa, { contorno: false, sombra: false, recebe: false }], ['chamas', matChama, { contorno: false, sombra: false, recebe: false }]]) if (!q[n].vazio) { const g = q[n].malha(m, o); if (oy) g.updateMatrix?.(); R.grupo.add(g); yield; }
  R.setores = R.brasas = R.alv = R.miudo = R.rocha = R.acesas = R.chamas = null; return R;
}
/** arco aceso numa parede que olha para x (lado 1) ou -x (lado -1) */
export function arcoLado(R, x, y, z, lado, w, h) { setor(R, x, z); const o = { x, y, z, ry: lado * Math.PI / 2 }; R.alv.dentro(o, () => R.acesas.dentro(o, () => arco(R.alv, R.acesas, 0, 0, .05, w, h, { m: .4, vivo: .85 }))); R.brasas.push([x + lado * 2, y + h * .4, z, 5, .7]); }
