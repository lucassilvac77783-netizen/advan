// A terra entre as cidades: um relevo só para o mundo inteiro, os rios, o mar e a mata até o horizonte.
// Cada região desenha o miolo do seu retângulo. Daqui sai o resto, a "casca": a terra de fora, que é de quem estiver mais perto,
// e a mata que ocupa o lugar de uma cidade enquanto ela está longe demais para ser desenhada.
import * as T from 'three';
import { TERRAS, SOLO, TODO_SOLO, ABERTAS, PASSAGENS, VIAS, foraDe } from './lugares.js';
import { matChao, matAgua } from './toon.js';
import { matriz } from './geo.js';
import { distLinha } from './mundo.js';
import { lote } from './mata.js';
import { fbm, clamp, lerp, suave, sorte } from './util.js';

export const ALEM = 168, LARGA = 340, ARVORES = 265; // até onde a pessoa consegue ir além da beira; até onde a casca é desenhada
const LISTA = SOLO, PASSO = 9, MEIO_MAR = -1127; // onde a água do porto encontra a da ilha

/* ---------- rios e mar ---------- */
/** cada rio no mundo: pontos, largura da água, distância do meio até a margem, altura da água, leito (fundo, onde é plano, onde acaba) e vale (onde os morros param) */
export const RIOS = {
  vila: { larg: 5.4, margem: 4.2, y: -.75, leito: [2.5, 1.6, 5.2], vale: [4, 16], pts: [[-2, -780], [-8, -620], [-22, -470], [-34, -330], [-48, -190], [-56, -99], [-50, -50], [-56, -12], [-50, 20], [-60, 55], [-54, 99], [-50, 170], [-60, 261]] },
  real: { larg: 6, margem: 4.6, y: -.8, leito: [2.6, 1.8, 5.6], vale: [5, 48], pts: [[-575, -780], [-560, -620], [-540, -450], [-531, -298], [-519, -158], [-507, -68], [-495, -32], [-503, -4], [-493, 28], [-505, 72], [-515, 162], [-524, 262], [-530, 350]] },
  fronteira: { larg: 12, margem: 7.2, y: -.85, leito: [4.2, 4.6, 8.4], vale: [7, 26], cor: '#5f8a94', pts: [[561, 160], [548, 184], [528, 216], [500, 245], [460, 256], [420, 262], [385, 263], [355, 261], [265, 254], [209, 257], [181, 257], [129, 255], [45, 263], [-60, 262], [-300, 300], [-530, 350], [-700, 408], [-872, 428]] },
};
/** a margem dos rios vista de dentro de uma região: quanto falta até a água (negativo: dentro dela) */
export const margem = (id, ...nomes) => { const { x: X, z: Z } = TERRAS[id], l = nomes.map((n) => [linhaRio(n), RIOS[n].margem]); if (l.length === 1) { const [[f, m]] = l; return (x, z) => f(x + X, z + Z) - m; } return (x, z) => { let d = 1e9; for (const [f, m] of l) d = Math.min(d, f(x + X, z + Z) - m); return d; }; };
/** distância até o meio do rio, em pontos do mundo */
export const linhaRio = (id) => (RIOS[id].linha ||= distLinha(RIOS[id].pts));
/** quanto o leito desce a uma distância q do meio */
export const leito = (id, q) => { const [f, a, b] = RIOS[id].leito; return f * (1 - suave(a, b, q)); };
/** a costa do oeste: para cada z, onde a terra acaba */
export const costa = (z) => { const solta = suave(182, 130, z) + suave(306, 350, z); return -867 - 40 * suave(193, 161, z) + 24 * suave(299, 339, z) - 52 * suave(120, -60, z) - 90 * suave(-60, -320, z) - 40 * suave(430, 560, z) + solta * (11 * Math.sin(z * .034 + 1) + 5 * Math.sin(z * .083 + .4) - 4); };
export const MAR = -.8;
/** a costa do sul: para cada x, onde a terra acaba. A leste ela sobe e fecha o reino lagarto */
const COSTA_S = [[-1400, 1330], [-900, 1290], [-400, 1240], [100, 1180], [330, 1210], [440, 1390], [560, 1500], [800, 1498], [930, 1482], [1000, 1470], [1060, 1462], [1110, 1452], [1146, 1432], [1168, 1400], [1190, 1340], [1216, 1260], [1254, 1160], [1300, 1040], [1370, 880], [1480, 660], [1640, 360], [1800, -40]], linhaS = (() => { let l; return () => (l ||= distLinha(COSTA_S)); })();
const zCosta = (x) => { const P = COSTA_S; if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x < P[i][0]) return lerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return -1e9; };
/** quanto falta para a água do mar do sul: positivo em terra */
export const praiaSul = (x, z) => { const q = zCosta(x) - z; if (q > 420 && x < 900) return 400; const d = linhaS()(x, z) + 3 * Math.sin(x * .07 + z * .05) + 2 * Math.sin(x * .17 - z * .13); return q > 0 ? d : -d; };
/** a costa da ilha: quanto falta para o mar, positivo em terra */
export const naIlha = (x, z) => { const dx = x - TERRAS.ilha.x, dz = z - TERRAS.ilha.z, a = Math.atan2(dz, dx); return 92 + 7 * Math.sin(a * 3 + 1) + 5 * Math.sin(a * 5 + .4) + 2 * Math.sin(a * 11) - Math.hypot(dx * .88, dz); };
export const praia = (x, z) => { const m = Math.min(x - costa(z), praiaSul(x, z)); return m < 0 && x < -1200 ? Math.max(m, naIlha(x, z)) : m; };
/** o chão que desce para o mar: a mesma conta para a terra de fora e para a cidade da costa */
export const naPraia = (m, h) => { h += .4 * (1 - suave(20, 60, m)); return m < 1 ? lerp(MAR - 3.4 - 1.6 * suave(-6, -60, m), h, suave(-20, 1, m)) : h; };

/* ---------- relevo ---------- */
/** morros grandes da Estrada Real */
export const morros = (x, z) => fbm((x + 335) * .0135 + 9, (z - 2) * .0135 + 4) * 34 - 9 + fbm((x + 335) * .05, (z - 2) * .05 + 3) * 3.4 + suave(96, 130, Math.abs(z - 2)) * 4;
/** a serra dos anões, que começa atrás da mina de Cinzal */
export const serra = (x, z) => (z > -40 ? 0 : 20 * suave(-45, -78, z) * (.7 + .6 * fbm((x - 195) * .045, (z - 2) * .045 + 9)) * suave(95, 130, x)) * (1 - suave(305, 350, x));
/* ---------- a terra dos anões ---------- */
/** 0 fora do reino anão, 1 dentro: muda a cor do chão e a mata */
export const anao = (x, z) => suave(296, 352, x) * (1 - suave(396, 450, z)) * (1 - barroAlto(x, z));
/* ---------- a terra dos lagartos ---------- */
/** as encostas de Ishkar: a divisa com os anões, de terra vermelha */
const barroAlto = (x, z) => suave(735, 790, x) * suave(185, 240, z) * (1 - suave(400, 460, z));
/** o reino lagarto fica 400 m abaixo do começo do reino anão, com a Cidade da União no meio */
const SUL = 400;
/** 0 fora do reino lagarto seco, 1 dentro: capim dourado e areia. A mesma conta do desenho do chão, em toon.js */
export const seco = (x, z) => Math.max(suave(625, 700, x) * suave(392 + SUL, 450 + SUL, z), barroAlto(x, z));
/** 1 onde o capim ainda cresce (a savana e a colina), 0 onde só tem areia */
export const relvado = (x, z) => (1 - suave(655 + SUL, 725 + SUL, z)) * (1 - suave(1090, 1170, x));
/** mata de folha larga: do pântano para o sul, até a areia */
export const umido = (x, z) => suave(425, 470, x) * suave(385 + SUL, 415 + SUL, z) * (1 - suave(625, 700, x));
/** a árvore de cada canto. Fora dos reinos novos, nada muda */
export const mataDe = (x, z, q) => { const s = seco(x, z); if (s > .5) return relvado(x, z) > .5 ? (q < .16 ? 'acacia' : null) : q < .035 ? 'cacto' : q < .05 ? 'palmeira' : null; if (umido(x, z) > .5) return q < .5 ? 'tropical' : q < .72 ? 'palmeira' : null; if (Math.hypot(x - 225, (z - 800) * 1.1) < 210 && z > 690) return q < .8 ? 'bordo' : 'pinheiro'; if (Math.hypot(x + 480, z - 530) < 190) return q < .5 ? 'cerejeira' : q < .7 ? 'prateada' : 'bolota'; if (z > 700 && x < -60 && x > -470) return q < .7 ? 'prateada' : 'pinheiro'; return undefined; };
/** dunas: cristas compridas, com um lado mais em pé */
export const dunas = (x, z) => { z -= SUL; const a = suave(860, 930, x) * suave(690, 740, z) * (1 - suave(890, 960, z)), f = (x * .62 + z * .78 + 14 * Math.sin(x * .021 + 2) + 9 * Math.sin(z * .034)) * .0205, t = f - Math.floor(f); return a ? a * 6.4 * (t < .68 ? suave(0, .68, t) : 1 - suave(.68, 1, t)) * (.35 + fbm(x * .012 + 5, z * .012)) : 0; };
/** onde a neve cobre o chão e as copas: a mesma conta do desenho do chão, em toon.js. h: altura no mundo */
export const nevado = (x, z, h) => anao(x, z) > .5 && suave(12, 34, h) + 1 - suave(62, 132, Math.hypot((x - 676) * .9, z + 164)) > .5;
/** o reino anão sobe para o norte: Brasmund fica num degrau e Nevrak no alto */
export const degrauAnao = (x, z) => (x < 330 ? 0 : 7 * suave(330, 400, x) * suave(-20, -120, z) + 15 * suave(540, 640, x) * suave(-52, -128, z));
/** os picos do maciço de Karn Dhur: [x, z, altura, raio, ponta] */
const PICOS = [[633, 56, 128, 50, 1.42], [574, 8, 92, 46, 1.25], [694, 2, 100, 52, 1.2], [662, 46, 66, 32, 1.2], [598, 50, 60, 30, 1.2], [640, -4, 104, 54, 1.15], [604, 74, 34, 26, 1.1], [664, 74, 38, 27, 1.1]];
/** a altura da montanha, ou -99 onde ela não chega */
export const macico = (x, z) => { if (x < 515 || x > 770 || z < -70 || z > 122) return -99; let h = -99; for (const [a, b, H, L, e] of PICOS) { const dx = x - a, dz = z - b, w = Math.atan2(dx, dz), q = Math.hypot(dx, dz) * (1 + .1 * Math.sin(w * 5 + a) + .05 * Math.sin(w * 11 + b)); if (q < L) h = Math.max(h, H * (1 - q / L) ** e * (.86 + .3 * fbm(x * .09 + a, z * .09))); } return h; };
/** a serra que abraça a Cidade da União, medida do meio da cidade: [x, z, altura, raio]. As duas estradas passam no vale entre a parte de dentro e a de fora */
const PICOS_U = [[152, -140, 78, 68], [160, -104, 70, 58], [153, -72, 56, 52], [162, -40, 40, 46], [170, -8, 22, 40], [112, -176, 58, 54], [-154, -138, 80, 68], [-160, -102, 74, 58], [-153, -72, 58, 44], [-112, -176, 52, 54], [258, -132, 56, 80], [310, -92, 64, 96], [254, -62, 44, 64], [290, -14, 40, 74], [252, 32, 22, 48], [372, -60, 44, 80], [-256, -150, 62, 78], [-300, -166, 58, 76], [-346, -146, 38, 66], [-228, -134, 34, 46]];
let viaU = null;
/** a montanha gigante encostada nas costas do palácio: [x, z, altura, meia largura]. Sobe quase em pé dos dois lados e emenda na serra */
const COLOSSO = [[30, -193, 226, 66], [-40, -191, 158, 50], [76, -190, 150, 48], [-84, -188, 122, 44], [108, -186, 104, 42], [-126, -180, 92, 40], [136, -178, 86, 38]];
let trilhoU = null;
export function serraUniao(x, z) {
  const u = TERRAS.uniao, a = x - u.x, b = z - u.z, m = Math.abs(a); if (m > 420 || b < -222 || b > 80 || (m < 88 && b > -160)) return 0;
  // a cidade corta a serra num paredão; as terras vizinhas e as estradas ficam livres
  const l0 = lerp(142, 126.5, suave(-14, -34, b)), corte = Math.max(suave(l0, l0 + lerp(15, 5, suave(-30, -62, b)), m), suave(92.6, 98, m) * suave(-109, -115, b), suave(-161.5, -167, b)); if (!corte) return 0;
  viaU ||= VIAS.filter((v) => v.serra).map((v) => distLinha(v.pts)); trilhoU ||= distLinha(VIAS.find((v) => v.trilho).pts); let s = 0, c = 0;
  for (const [p, q, H, L] of PICOS_U) { const dx = a - p, dz = b - q, w = Math.atan2(dx, dz), d = Math.hypot(dx, dz) * (1 + .13 * Math.sin(w * 4 + p) + .07 * Math.sin(w * 9 + q)); if (d < L) { const k = 1 - d / L; s += (H * k ** 1.02 * (.72 + .5 * fbm(x * .06 + p, z * .06))) ** 3; } }
  for (const [p, q, H, L] of COLOSSO) { const dx = (a - p) / L, dz = (b - q) / (b < q ? 27 : 37), w = Math.atan2(dx, dz), d = Math.hypot(dx, dz) * (1 + .1 * Math.sin(w * 5 + p) + .05 * Math.sin(w * 11 + q)); if (d < 1) c += (H * (1 - d) ** .94 * (.76 + .42 * fbm(x * .07 + p, z * .07))) ** 3; }
  if (!s && !c) return 0; const o = outra(u, x, z), via = Math.min(...viaU.map((f) => f(x, z))), h = Math.cbrt(s * suave(2, 42, o) ** 3 + c * suave(1, 8, o) ** 3) * corte * suave(13, 40, via) * suave(4, 9.5, trilhoU(x, z)), n = h / 11 + fbm(x * .02, z * .02) * 1.4, f = n - Math.floor(n); return h + (suave(.45, 1, f) - f) * 11 * .55 * suave(4, 16, h); // degraus de pedra, onde o mato pega
}
/** o chão do mundo antes de rio, estrada e morro de horizonte: ondas baixas, e os morros grandes em volta da Estrada Real */
export const planalto = (x, z) => { const s = x > 330 && z > 700 ? suave(330, 450, x) * suave(700, 800, z) : 0, o = (Z) => (fbm(x * .03, Z * .03) - .32) * (8 + 6 * suave(310, 380, Z)); if (s) return lerp(o(z), o(z - SUL), s); const real = suave(-585, -520, x) * (1 - suave(-165, -95, x)) * suave(28, 84, Math.abs(z - 2)) * (1 - suave(220, 330, Math.abs(z - 2))); return lerp((fbm(x * .03, z * .03) - .32) * (8 + 6 * suave(310, 380, z)), real ? morros(x, z) : 0, real); };
/** a altura do mundo fora das cidades, na conta exata */
function bruta(x, z) {
  let D = 1e9; for (const [, t] of TODO_SOLO) D = Math.min(D, foraDe(t, x, z)); D = Math.max(0, D); let r = 1e9, vale = 1, fundo = 0;
  for (const id in RIOS) { const q = linhaRio(id)(x, z), R = RIOS[id]; r = Math.min(r, q - R.margem); vale = Math.min(vale, suave(...R.vale, q)); fundo = Math.max(fundo, leito(id, q)); }
  const m = praia(x, z); let k = clamp(D / 170, 0, 1); k *= k * (3 - 2 * k) * clamp((r - 3) / 26, 0, 1) * suave(6, 90, m);
  let h = planalto(x, z) * vale * suave(4, 60, m); for (const p of PASSAGENS) h *= suave(5, 28, Math.hypot(x - p.x, z - p.z));
  const an = anao(x, z); h += serra(x, z) * vale + k * (10 + 34 * fbm(x * .011 + 3, z * .011)) * (1 + an * (.5 + .9 * Math.abs(Math.sin(x * .021 + 2 * Math.sin(z * .017))))) - fundo; if (an) { h += degrauAnao(x, z); h = Math.max(h, macico(x, z)); } h = Math.max(h, serraUniao(x, z)); return naPraia(m, h + dunas(x, z) * suave(20, 60, m));
}
/** a grade do mundo: linhas em toda beira de região, mais finas onde passa rio. A malha que aparece e a altura onde o pé pisa saem dela */
let G = null;
function grade() {
  if (G) return G; const linhas = (l, fino) => { const s = new Set(l); for (const [a, b] of fino) for (let v = a; v <= b; v += 2.4) s.add(v); const o = [...s].sort((a, b) => a - b).filter((v, i, q) => !i || v - q[i - 1] > .3 || l.includes(v)), r = []; o.forEach((v, i) => { if (i) { const u = o[i - 1], n = Math.ceil((v - u) / PASSO - .01); for (let k = 1; k < n; k++) r.push(u + (v - u) * k / n); } r.push(v); }); return Float64Array.from(r); };
  const bx = TODO_SOLO.flatMap(([, t]) => [t.x - t.l / 2, t.x + t.l / 2]), bz = TODO_SOLO.flatMap(([, t]) => [t.z - t.p / 2, t.z + t.p / 2]), ponta = (l) => [Math.min(...l) - LARGA - 20, Math.max(...l) + LARGA + 20];
  const X = linhas([...bx, ...ponta(bx)], [[-64, -30], [-538, -490], [528, 746], [1040, 1190]]), Z = linhas([...bz, ...ponta(bz)], [[-48, 112], [243, 271], [1410, 1480]]), onde = (A) => { const a = A[0], n = Math.ceil((A[A.length - 1] - a) / 4) + 2, o = new Uint16Array(n); let k = 0; for (let i = 0; i < n; i++) { while (k < A.length - 2 && A[k + 1] <= a + i * 4) k++; o[i] = k; } return o; };
  return (G = { X, Z, ix: onde(X), iz: onde(Z), H: new Float32Array(X.length * Z.length).fill(NaN) });
}
const ponto = (g, i, j) => { const k = j * g.X.length + i, h = g.H[k]; return h === h ? h : (g.H[k] = bruta(g.X[i], g.Z[j])); };
/** a altura do mundo num ponto qualquer, pelos mesmos triângulos da malha */
export function hMundo(x, z) {
  const g = grade(), { X, Z } = g, nx = X.length, nz = Z.length; x = clamp(x, X[0], X[nx - 1]); z = clamp(z, Z[0], Z[nz - 1]); let i = g.ix[Math.floor((x - X[0]) / 4)], j = g.iz[Math.floor((z - Z[0]) / 4)]; while (i < nx - 2 && X[i + 1] <= x) i++; while (j < nz - 2 && Z[j + 1] <= z) j++;
  const u = (x - X[i]) / (X[i + 1] - X[i]), v = (z - Z[j]) / (Z[j + 1] - Z[j]), b = ponto(g, i, j + 1), e = ponto(g, i + 1, j); if (u + v <= 1) { const a = ponto(g, i, j); return a + u * (e - a) + v * (b - a); } const c = ponto(g, i + 1, j + 1); return c + (1 - u) * (b - c) + (1 - v) * (e - c);
}

/* ---------- a casca de cada região ---------- */
export const ehAnao = (t) => t.x > 300 && t.z < 400 && !(t.x > 760 && t.z > 250), ehLagarto = (t) => t.x > 420 && t.z > 200 && t !== TERRAS.uniao;
/** a distância até a região mais perto de um ponto, sem contar a t */
export const outra = (t, x, z) => { let d = 1e9; for (const [, o] of LISTA) if (o !== t) d = Math.min(d, foraDe(o, x, z)); return d; };
/** esse ponto é da região t? d: a distância dele até ela. No empate vale a ordem da lista, senão as duas desenhariam o mesmo pedaço */
const minha = (t, x, z, d) => { let antes = true; for (const [, o] of LISTA) { if (o === t) { antes = false; continue; } const q = foraDe(o, x, z); if (q < d || (antes && q === d)) return false; } return true; };
const mistura = (i, j) => (Math.imul(i + 4099, 73856093) ^ Math.imul(j + 4099, 19349663)) >>> 0, M4 = new T.Matrix4();
let vazio = null; const branco = () => (vazio ||= [0, 1].map(() => { const t = new T.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; }));
const CASCAS = new Map();
export const cascaPronta = (id) => CASCAS.get(id);

/** monta a casca de uma região aos poucos. Não depende de a cidade estar pronta */
export function* cascaDe(id) {
  if (CASCAS.has(id)) return CASCAS.get(id); const t = TERRAS[id], g = grade(), { X, Z } = g, grupo = new T.Group(), nx = X.length, C = { id, terra: t, grupo, tam: [t.l, t.p], desl: [t.x, t.z], lotesF: [], lotesM: [], miolo: [], solidas: [], cheia: null }; yield;
  const [ctl, cont] = branco(), mat = C.matChao = matChao({ controle: ctl, contato: cont, tam: [t.l, t.p], desl: C.desl, fuligem: t.sujo, anao: ehAnao(t), lagarto: ehLagarto(t), ilha: id === 'ilha' });
  // o chão, em pedaços de uns 160 m para a câmera poder pular os que não vê
  const faixa = (A, a, b) => { let i = 0, f = A.length - 1; while (i < f && A[i + 1] <= a) i++; while (f > i && A[f - 1] >= b) f--; return [i, f]; }, [i0, i1] = faixa(X, t.x - t.l / 2 - LARGA, t.x + t.l / 2 + LARGA), [j0, j1] = faixa(Z, t.z - t.p / 2 - LARGA, t.z + t.p / 2 + LARGA), pecas = new Map(); let conta = 0;
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
    const cx = (X[i] + X[i + 1]) / 2, cz = (Z[j] + Z[j + 1]) / 2, d = foraDe(t, cx, cz); if (d > LARGA || !minha(t, cx, cz, d)) continue; const k = `${d < 0 ? 'm' : 'f'}${Math.floor((cx - t.x) / 165)},${Math.floor((cz - t.z) / 165)}`; let p = pecas.get(k); if (!p) pecas.set(k, (p = { v: new Map(), ps: [], ns: [], ix: [], m: d < 0 }));
    const V = (a, b) => { const q = b * nx + a; let n = p.v.get(q); if (n === undefined) { p.v.set(q, (n = p.v.size)); const l = Math.max(a - 1, 0), r = Math.min(a + 1, nx - 1), u = Math.max(b - 1, 0), w = Math.min(b + 1, Z.length - 1), gx = (ponto(g, r, b) - ponto(g, l, b)) / (X[r] - X[l]), gz = (ponto(g, a, w) - ponto(g, a, u)) / (Z[w] - Z[u]), s = 1 / Math.hypot(gx, 1, gz); p.ps.push(X[a] - t.x, ponto(g, a, b), Z[b] - t.z); p.ns.push(-gx * s, s, -gz * s); conta++; } return n; };
    const a = V(i, j), b = V(i, j + 1), c = V(i + 1, j + 1), e = V(i + 1, j); p.ix.push(a, b, e, b, c, e); if (conta > 50) { conta = 0; yield; }
  }
  for (const p of pecas.values()) { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p.ps, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(p.ns, 3)); q.setIndex(p.ix); const m = new T.Mesh(q, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; if (p.m) C.miolo.push(m); else grupo.add(m); yield; }
  // a água dos rios: cada trecho é de quem está mais perto dele. O do lado de dentro também sai daqui
  for (const nome in RIOS) {
    const R = RIOS[nome], P = linhaRio(nome).pontos, w = R.larg / 2 + 1.4, ps = [], ix = []; let ant = -9; for (let k = 0; k < P.length - 1; k++) {
      const mx = (P[k][0] + P[k + 1][0]) / 2, mz = (P[k][1] + P[k + 1][1]) / 2, d = foraDe(t, mx, mz); if (d > LARGA || !minha(t, mx, mz, d)) continue; const poe = (q) => { const a = P[Math.max(q - 1, 0)], b = P[Math.min(q + 1, P.length - 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; ps.push(P[q][0] - t.x - dz / l * w, R.y, P[q][1] - t.z + dx / l * w, P[q][0] - t.x + dz / l * w, R.y, P[q][1] - t.z - dx / l * w); };
      if (ant !== k) poe(k); poe(k + 1); ant = k + 1; const n = ps.length / 3 - 4; ix.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
    } if (ix.length) grupo.add(agua(ps, ix, R.cor)); yield;
  }
  if (id === 'porto') { const ps = [], ix = []; for (let k = 0; k <= 60; k++) { const z = -560 + k * 24, a = costa(z); for (const x of [Math.min(a + 14, -857), a - 60, ...(ABERTAS.includes('ilha') ? [-1000, MEIO_MAR, MEIO_MAR] : [-1150, -1300, -1560])]) ps.push(x - t.x, MAR, z - t.z); if (k) for (let q = 0; q < 4; q++) { const n = (k - 1) * 5 + q; ix.push(n, n + 1, n + 5, n + 1, n + 6, n + 5); } } grupo.add(agua(ps, ix, '#5f93a0')); yield; }
  if (id === 'ilha') { const ps = [], ix = [], X = [MEIO_MAR, -1240, -1360, -1480, -1620, -1800, -2100]; for (let k = 0; k <= 24; k++) { const z = -560 + k * 60; for (const x of X) ps.push(x - t.x, MAR, z - t.z); if (k) for (let q = 0; q < X.length - 1; q++) { const w = X.length, n = (k - 1) * w + q; ix.push(n, n + 1, n + w, n + 1, n + w + 1, n + w); } } grupo.add(agua(ps, ix, '#5f93a0')); yield; }
  if (id === 'izzara') { const L = linhaS().pontos, ps = [], ix = []; L.forEach(([x, z], k) => { const a = L[Math.max(k - 1, 0)], b = L[Math.min(k + 1, L.length - 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; for (const f of [-14, 40, 160, 420, 800]) ps.push(x - dz / l * f - t.x, MAR, z + dx / l * f - t.z); if (k) for (let q = 0; q < 4; q++) { const n = (k - 1) * 5 + q; ix.push(n, n + 1, n + 5, n + 1, n + 6, n + 5); } }); grupo.add(agua(ps, ix, '#3f9aa6')); yield; }
  // a mata: sorteada pelo lugar no mundo, então quem olha de qualquer região vê as mesmas árvores
  const lon = {}, lof = {}, lom = {}, poe = (L, tipo, x, z, e, ry) => { (L[tipo] ||= []).push([x - t.x, z - t.z, e, ry]); }, enxuto = (x, z, f) => { if (praia(x, z) < 7) return false; for (const n in RIOS) if (linhaRio(n)(x, z) < RIOS[n].margem + f) return false; return true; }, TA = 32; let n = 0;
  for (let j = Math.floor((t.z - t.p / 2 - ARVORES) / TA); j * TA < t.z + t.p / 2 + ARVORES; j++) for (let i = Math.floor((t.x - t.l / 2 - ARVORES) / TA); i * TA < t.x + t.l / 2 + ARVORES; i++) {
    if (++n % 5 === 0) yield; const mx = (i + .5) * TA, mz = (j + .5) * TA, dm = foraDe(t, mx, mz); if (dm > ARVORES + 23 || outra(t, mx, mz) < dm - 46) continue; const r = sorte(mistura(i, j)); for (let k = 0; k < 19; k++) {
      const x = (i + r()) * TA, z = (j + r()) * TA, s = r(), q = r(), e = 1.1 + r() * .9, ry = r() * 6.28, u = r(), d = foraDe(t, x, z); if (d > ARVORES || (d > 0 && d < 3) || !minha(t, x, z, d)) continue; if (s > (d < 0 ? .72 : 2356 * d ** -.41 / (760 + 8 * d)) || (u < .7 && fbm(x * .02, z * .02) < .4) || !enxuto(x, z, 3)) continue;
      const an = anao(x, z), novo = mataDe(x, z, q); if (novo === null || (an > .5 && (q > .52 || hMundo(x, z) > 30)) || (serraUniao(x, z) > 3 && Math.hypot(hMundo(x + 2, z) - hMundo(x - 2, z), hMundo(x, z + 2) - hMundo(x, z - 2)) > 3)) continue; const tipo = novo || (nevado(x, z, hMundo(x, z)) ? 'nevado' : an > .5 || q < .72 ? 'pinheiro' : q < .89 ? 'carvalho' : 'bolota'); if (d < 0) poe(lom, tipo, x, z, e, ry); else if (d > ALEM + 5) poe(lof, tipo, x, z, e, ry); else if (d < ALEM - 21) { poe(lon, tipo, x, z, e * .85, ry); C.solidas.push([tipo, x - t.x, z - t.z, e * .85, ry]); }
    }
  }
  for (const [L, fora, dest] of [[lon, false, C.lotesF], [lof, true, C.lotesF], [lom, true, C.lotesM]]) for (const [tipo, l] of Object.entries(L)) { const por = new Map(), lado = fora ? 48 : 32; for (const p of l) { const k = `${Math.floor(p[0] / lado)},${Math.floor(p[1] / lado)}`; if (!por.has(k)) por.set(k, []); por.get(k).push(p); } for (const [, lp] of por) { const m = new Float32Array(lp.length * 16); lp.forEach((p, k) => matriz({ x: p[0], y: hMundo(p[0] + t.x, p[1] + t.z) - (tipo === 'rocha' ? .3 : .2), z: p[1], ry: p[3], s: p[2] }, M4).toArray(m, k * 16)); dest.push(lote(tipo, m, Math.max(...lp.map((p) => p[2])), fora)); if (dest.length % 6 === 0) yield; } }
  C.lotes = C.lotesF;
  /** com a cidade em cena o miolo some; sem ela, é mata */
  C.miolando = (v) => { if (C.cheia === v) return; C.cheia = v; for (const m of C.miolo) if (v) grupo.add(m); else m.removeFromParent(); C.lotes = v ? [...C.lotesF, ...C.lotesM] : C.lotesF; }; C.soltar = () => { CASCAS.delete(id); for (const m of [...grupo.children, ...C.miolo]) m.geometry.dispose(); mat.dispose(); grupo.removeFromParent(); }; CASCAS.set(id, C); return C;
}
function agua(ps, ix, cor) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = matAgua(cor); m.side = T.DoubleSide; m.name = 'agua'; const o = new T.Mesh(g, m); o.matrixAutoUpdate = false; return o; }
