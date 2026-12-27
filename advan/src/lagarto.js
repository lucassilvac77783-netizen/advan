// As peças do reino lagarto: rocha em camadas, casas de barro com troncos, palmeiras, toldos e camelos.
// ssathraAmostra é o pedaço da capital feito para aprovar o visual: só os testes a chamam.
import * as T from 'three';
import { Regiao, P, rio, Montador, cx, cxb, cil, esf, trap, pedraG, torno, mecha, tor, prisma } from './mundo.js';
import { livre, corLin, guardada } from './geo.js';
import { G3, texturas, matAgua } from './toon.js';
import { fbm, suave, lerp, deUmaVez } from './util.js';

const S = Math.sin, C = Math.cos, TAU = Math.PI * 2;
export const COR = { barro: '#dca271', barro2: '#cf8f5e', barro3: '#e8b98a', tronco: '#7a4e33', escuro: '#4a2a24', turquesa: '#2fa39a', turquesa2: '#56c4b4', ouro: '#e6b34a', carmim: '#b8433a', folha: '#6f9a3c', folha2: '#93b84a' };
const PEDRAS = ['#b4593a', '#c96c45', '#a64f36', '#d58658'];
/** rocha de cânion: as faixas deitadas são pintadas ponto a ponto, com a linha clara de até onde a água já foi */
const matRocha = (() => { let M; return () => { if (M) return M; M = new T.MeshToonMaterial({ gradientMap: G3 }); M.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, { uRu: { value: texturas().ruido }, uMar: { value: new T.Vector2(2.35, 2.95) } }); sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vW = transformed;');
  sh.fragmentShader = 'varying vec3 vW;uniform sampler2D uRu;uniform vec2 uMar;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
    float n1 = texture2D(uRu,vW.xz*.006).r-.5, n2 = texture2D(uRu,vec2(vW.x+vW.z,vW.y*2.2)*.03).g-.5, n3 = texture2D(uRu,vec2(vW.x-vW.z,vW.y*3.)*.09).b-.5, y = vW.y+n1*15.+n2*1.5, f = y*.21, i = floor(f), fr = f-i, h = fract(sin(i*12.99)*437.5);
    vec3 c = mix(vec3(.50,.155,.075), vec3(.66,.27,.125), h); c = mix(c, vec3(.76,.40,.21), step(.8,h)); c *= 1.-.16*step(.86,fr+n3*.25); c *= 1.+.1*(1.-step(.16,fr+n3*.2)); c *= .95+.12*step(.5,texture2D(uRu,vec2(vW.x+vW.z,vW.y*.35)*.045).r);
    float mr = step(uMar.x+n2*.5,vW.y)*step(vW.y,uMar.y+n3*.5); c = mix(c, vec3(.83,.66,.42), mr*.9); c *= 1.-.12*(1.-step(uMar.x+n2*.5,vW.y)); diffuseColor.rgb *= c;`); }; M.customProgramCacheKey = () => 'rochaL'; return M; }; })();
/** malha de rocha a partir de uma função (u, v) -> [x, y, z] */
export function folhaRocha(R, nu, nv, f, { fecha = false, vira = false, sombra = true } = {}) {
  const p = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(...f(fecha && i === nu ? 0 : i / nu, j / nv));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; if (vira) ix.push(a, b, c, b, d, c); else ix.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); const s = g.toNonIndexed(); s.computeVertexNormals(); g.computeVertexNormals();
  // metade lisa, metade facetada: a pedra fica com quina sem virar um cristal
  const N = s.attributes.normal, q = g.attributes.normal; for (let i = 0; i < ix.length; i++) { const k = ix[i], v = [N.getX(i) + q.getX(k) * 1.6, N.getY(i) + q.getY(k) * 1.6, N.getZ(i) + q.getZ(k) * 1.6], l = Math.hypot(...v) || 1; N.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); }
  const M = new T.Mesh(s, matRocha()); M.castShadow = sombra; M.receiveShadow = true; R.grupo.add(M); return M;
}
/** degraus de erosão: a parede avança e recua em camadas */
const degrau = (y, k) => { const f = y / 3.1 + k, i = Math.floor(f), t = f - i; return (Math.abs(S(i * 12.9)) * 1.7 - .8) * (1 - suave(.82, 1, t)) + (Math.abs(S((i + 1) * 12.9)) * 1.7 - .8) * suave(.82, 1, t); };
/** o cânion em volta; raio(a) dá a distância da parede, alto(a) a altura e cai(a) quanto o alto avança por cima de quem anda */
export function canion(R, { raio, alto, cai, n = 190, nv = 26 }) {
  folhaRocha(R, n, nv, (u, v) => { const a = u * TAU, H = alto(a), y = -3 + v * (H + 3), x0 = S(a), z0 = C(a), r = raio(a) + fbm(x0 * 5 + 9, z0 * 5 + y * .02) * 13 - 6 + degrau(y, fbm(x0 * 2 + 4, z0 * 2) * 1.5) + (fbm(x0 * 16 + y * .06, z0 * 16) - .5) * 5 - cai(a) * suave(.42, .95, v) + v * 3; return [x0 * r, y, z0 * r]; }, { fecha: true, sombra: false });
}
/** ponte natural: um tubo de pedra que segue os pontos [x, y, z, raio] */
export function arco(R, pts, { nu = 18, nv = 54, chato = .72 } = {}) {
  const cv = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p[0], p[1], p[2]))), cr = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p[3], 0, 0))), up = new T.Vector3(0, 1, 0), d = new T.Vector3(), l = new T.Vector3(), c = new T.Vector3();
  folhaRocha(R, nu, nv, (u, v) => { const p = cv.getPoint(v), t = cv.getTangent(v), r = cr.getPoint(v).x, a = u * TAU; l.crossVectors(up, t); if (l.lengthSq() < .05) l.set(0, 0, 1); l.normalize(); d.crossVectors(t, l).normalize(); const deita = 1 - Math.abs(t.y), k = r * (.82 + fbm(p.x * .1 + C(a) * 1.4 + 5, p.z * .1 + p.y * .1 + S(a) * 1.4) * .5); c.copy(p).addScaledVector(l, C(a) * k).addScaledVector(d, S(a) * k * lerp(1, chato, deita)); const e = degrau(c.y, 0) * .35 * (1 - deita * .6); return [c.x + C(a) * l.x * e, c.y, c.z + C(a) * l.z * e]; }, { fecha: true, vira: true });
}
/** mesa de pedra com o topo mais largo que o pé */
export function mesa(R, x, z, rx, rz, h, { beira = 1.18, pe = 1.1 } = {}) {
  const y0 = R.alt(x, z) - 1.4; folhaRocha(R, 34, 12, (u, v) => { const a = u * TAU, t = Math.min(1, v / .84), tampa = v > .84 ? 1 - (v - .84) / .16 : 1, k = (lerp(pe, .86, suave(0, .5, t)) + (beira - .86) * suave(.5, .92, t)) * tampa * (1 + (fbm(S(a) * 1.7 + x, C(a) * 1.7 + z + t * .5) - .5) * .5), y = y0 + t * (h + 1.4) + (tampa < 1 ? .1 : 0), e = degrau(y, .3) * .3 * tampa; return [x + S(a) * (rx * k + e), y, z + C(a) * (rz * k + e)]; }, { fecha: true, vira: true }); R.circulo(x, z, Math.max(rx, rz), h);
}

/* ---------- barro ---------- */
export const barro = (cor, h) => { const a = corLin(cor), b = corLin(COR.barro2); return (x, y) => { const t = suave(.4, 0, y) * .55; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }; };
const PILAR = [[1, 0], [.9, .25], [.78, .55], [.62, .8], [.42, .93], [.18, .985], [0, 1]], pilarG = () => torno('pilarL', PILAR, 12);
export const pilar = (m, x, z, r, h, cor = COR.barro, y = 0) => m.add(pilarG(), barro(cor), { x, y, z, sx: r, sz: r, sy: h });
/** fileira de troncos saindo da parede virada para +z */
export const troncos = (m, x0, x1, y, z, n, c = .85) => { for (let i = 0; i < n; i++) m.add(cil(1, 1, 6), COR.tronco, { x: lerp(x0, x1, n < 2 ? .5 : i / (n - 1)), y, z: z - .3, rx: Math.PI / 2, sx: .095, sz: .095, sy: c + .3 }); };
/** beirada com pontas arredondadas */
export const pontas = (m, l, p, y, cor, passo = 1.05, s = 1) => { const q = (n, f) => { for (let i = 0; i < n; i++) f(n < 2 ? 0 : i / (n - 1) - .5); }, um = (x, z) => m.add(pilarG(), cor, { x, y, z, sx: .24 * s, sz: .24 * s, sy: .8 * s }); q(Math.max(2, Math.round(l / passo)), (t) => { um(t * l, p / 2); um(t * l, -p / 2); }); q(Math.max(2, Math.round(p / passo)), (t) => { if (Math.abs(t) < .49) { um(l / 2, t * p); um(-l / 2, t * p); } }); };
/** vão escuro com o alto em arco; com moldura, vira porta pintada */
export function vao(m, x, y, z, w, h, { moldura = null, folha = null } = {}) {
  if (moldura) { m.add(cxb(), moldura, { x, y, z: z - .02, sx: w + .34, sy: h, sz: .16 }); m.add(cil(1, 1, 16), moldura, { x, y: y + h, z: z - .1, rx: Math.PI / 2, sx: w / 2 + .17, sz: w / 2 + .17, sy: .16 }); }
  m.add(cxb(), folha || COR.escuro, { x, y, z: z + .03, sx: w, sy: h, sz: .14 }, 0, false); m.add(cil(1, 1, 16), folha || COR.escuro, { x, y: y + h, z: z - .04, rx: Math.PI / 2, sx: w / 2, sz: w / 2, sy: .14 }, 0, false);
}
/** pano esticado, com a beira ondulada: a, b, c, d nos cantos */
export function pano(m, a, b, c, d, cor, cor2 = null, cai = .35) {
  if (cor2) { const k = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / .75)); for (const q of [0, 1]) tira(m, a, b, c, d, q ? cor2 : cor, cai, k, q); } else tira(m, a, b, c, d, cor, cai, 1, 0);
}
function tira(m, a, b, c, d, cor, cai, k, resto) {
  const p = [], n = 8, nu = k > 1 ? k * Math.ceil(8 / k) : 8, f = (u, v) => [0, 1, 2].map((k) => lerp(lerp(a[k], b[k], u), lerp(d[k], c[k], u), v) - (k === 1 ? cai * 4 * v * (1 - v) * .6 + cai * 4 * u * (1 - u) * .4 : 0)); for (let i = 0; i < nu; i++) for (let j = 0; j < n; j++) { if (k > 1 && Math.floor(i * k / nu) % 2 !== resto) continue; const q = [f(i / nu, j / n), f((i + 1) / nu, j / n), f((i + 1) / nu, (j + 1) / n), f(i / nu, (j + 1) / n)]; for (const s of [1, -1]) { const e = q.map((o) => [o[0], o[1] + s * .02, o[2]]); if (s > 0) p.push(...e[0], ...e[2], ...e[1], ...e[0], ...e[3], ...e[2]); else p.push(...e[0], ...e[1], ...e[2], ...e[0], ...e[2], ...e[3]); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); g.setIndex(Array.from({ length: p.length / 3 }, (_, i) => i)); m.add(livre(g), cor, {}, 0, false);
}
/** casa de barro: andares que encolhem, troncos, pontas no telhado. Frente para +z */
export function casaBarro(R, { x, z, y = null, ry = 0, l = 6, p = 5, h = 3.6, andar2 = 0, cor = COR.barro, porta = COR.turquesa, toldo = null, janelas = 2 }) {
  const Y = y ?? Math.min(R.alt(x, z), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => R.alt(x + (a * l * C(ry) + b * p * S(ry)) * .42, z + (b * p * C(ry) - a * l * S(ry)) * .42))), solta = y != null; y = Y;
  if (R.janelas) R.janelas.dentro({ x, y, z, ry }, (q) => { for (let i = 0; i < janelas; i++) q.add(cx(), '#ffffff', { x: l * (.16 + i * .18), y: 1.66, z: p * .485 + .1, sx: .34, sy: .56, sz: .03 }, 0, false); if (andar2) for (const s of [-1, 1]) q.add(cx(), '#ffffff', { x: -l * .14 + s * l * .13, y: h + andar2 * .35 + .34, z: -p * .12 + p * .335 + .1, sx: .34, sy: .6, sz: .03 }, 0, false); });
  R.em(x, z, ry, (m) => {
    const bloco = (X, Z, L, Pf, H, y0) => { m.add(trap(.93, .92), barro(cor), { x: X, y: y0 - (y0 ? 0 : .5), z: Z, sx: L, sz: Pf, sy: H + (y0 ? 0 : .5) }); m.dentro({ x: X, z: Z }, () => pontas(m, L * .92, Pf * .91, y0 + H - .12, cor)); troncos(m, X - L * .38, X + L * .38, y0 + H - .75, Z + Pf * .465, Math.round(L / 1.15)); };
    bloco(0, 0, l, p, h, 0); for (const s of [-1, 1]) pilar(m, s * l * .48, p * .46, .5, h + .9, cor); const zf = p * .485; vao(m, -l * .12, -.05, zf, 1.15, 1.75, { moldura: porta, folha: '#6b4030' });
    for (let i = 0; i < janelas; i++) vao(m, l * (.16 + i * .18), 1.35, zf - .02, .42, .55, { moldura: COR.barro3 });
    if (andar2) { bloco(-l * .14, -p * .12, l * .6, p * .66, andar2, h); for (const s of [-1, 1]) vao(m, -l * .14 + s * l * .13, h + andar2 * .35, -p * .12 + p * .315, .42, .6, { moldura: COR.turquesa }); }
    if (toldo) { const X = l * .27, w = l * .46; for (const s of [-1, 1]) m.add(cil(1, 1, 6), COR.tronco, { x: X + s * w / 2, z: zf + 2.1, y: -.2, sx: .055, sz: .055, sy: 2.25 }); pano(m, [X - w / 2, 2.75, zf + .05], [X + w / 2, 2.75, zf + .05], [X + w / 2, 2.05, zf + 2.15], [X - w / 2, 2.05, zf + 2.15], toldo, '#f2e2c0', .22); }
  }, y); const cx1 = R.caixa(x, z, l, p, ry, h + (andar2 || 0)); if (solta) Object.assign(cx1, { y0: y - 1, b0: y, topo: h }); cx1.cor = cor; const c = C(ry), s = S(ry), a = -l * .12, b = p / 2 + 1.1;
  return { x, y, z, ry, l, p: p + 1.9, frente: [x + a * c + b * s, z - a * s + b * c], base: new T.Matrix4().makeRotationY(ry).setPosition(x, y, z), andares: 2, est: '', yL: h - .5 };
}
/** o palácio: paredão com pilares que passam do telhado, vãos altos, troncos e torres */
export function palacio(R, x, z, ry = 0) {
  R.em(x, z, ry, (m) => {
    const B = COR.barro, W = 25, H = 17, zf = 5.2; for (let i = -2; i < 4; i++) m.add(cxb(), COR.barro3, { y: -2 + i * .32, z: zf + 3.4 - i * .85, sx: 14 - Math.max(-.4, i) * 1.3, sy: 2.32, sz: 3 }); const y0 = .9;
    m.add(trap(.95, .86), barro(B), { y: y0 - 1.6, sx: W, sz: 11, sy: H + 1.6 }); pontas(m, W * .94, 9.2, y0 + H - .1, B, 1.25, 1.35); m.add(trap(.93, .9), barro(COR.barro3), { y: y0 + H, z: -1.2, sx: 13, sz: 6, sy: 4.4 }); m.dentro({ z: -1.2 }, () => pontas(m, 12, 5.3, y0 + H + 4.3, COR.barro3, 1.2, 1.2)); troncos(m, -5.2, 5.2, y0 + H + 3.2, 1.6, 9);
    for (const [px, r, h] of [[-12.4, 1.9, 21], [-7.7, 1.35, 19.4], [-3.3, 1.45, 22.5], [3.3, 1.45, 22.5], [7.7, 1.35, 19.4], [12.4, 1.9, 21]]) pilar(m, px, zf - .25, r, h, B, y0 - 1.2);
    for (const px of [-10.1, -5.5, 5.5, 10.1]) { vao(m, px, y0 + 1.6, zf - .28, 1.25, 8.2); vao(m, px, y0 + 12.1, zf - .58, .7, 1, { moldura: COR.turquesa }); } for (const y of [11.2, 14.9]) for (const [a, b] of [[-11.2, -8.9], [-6.6, -4.6], [-2, 2], [4.6, 6.6], [8.9, 11.2]]) troncos(m, a, b, y0 + y, zf - .35, b - a > 3 ? 5 : 3, 1.1);
    vao(m, 0, y0, zf + .05, 2.9, 4.3, { moldura: COR.turquesa, folha: '#3a211d' }); m.add(cil(1, 1, 18), COR.ouro, { y: y0 + 4.3, z: zf + .02, rx: Math.PI / 2, sx: 1.85, sz: 1.85, sy: .1 }); vao(m, 0, y0, zf + .12, 2.6, 4.3, { folha: '#3a211d' }); for (const s of [-1, 1]) { m.add(cxb(), '#8a5638', { x: s * 1.5, y: y0, z: zf + .8, sx: .12, sy: 4.4, sz: 1.35, ry: s * -.5 }); }
    m.add(esf(14, 10), COR.ouro, { y: y0 + 8.4, z: zf - .1, sx: .95, sy: .95, sz: .22 }); m.add(cil(1, 1, 20), COR.turquesa, { y: y0 + 8.4, z: zf - .3, rx: Math.PI / 2, sx: 1.5, sz: 1.5, sy: .3 });
    for (const s of [-1, 1]) { pano(m, [s * 2.02 - .5, y0 + 10.6, zf + .55], [s * 2.02 + .5, y0 + 10.6, zf + .55], [s * 2.02 + .5, y0 + 4.9, zf + 1.05], [s * 2.02 - .5, y0 + 4.9, zf + 1.05], s < 0 ? COR.turquesa : COR.turquesa, null, 0); }
    for (const s of [-1, 1]) { const X = s * 17.2; m.add(trap(.72, .72), barro(B), { x: X, y: -1, z: .5, sx: 7, sz: 7, sy: 15 }); m.dentro({ x: X, z: .5 }, () => { pontas(m, 5, 5, 13.9, B, 1.2, 1.4); for (const y of [4.6, 8.2, 11.8]) { const k = lerp(3.5, 2.52, (y + 1) / 15); troncos(m, -k * .7, k * .7, y, k, 4, 1); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) m.add(cil(1, 1, 6), COR.tronco, { x: q * (k - .3), y, z: lerp(-k * .7, k * .7, i / 3), rz: -q * Math.PI / 2, sx: .095, sz: .095, sy: 1.3 }); } for (const [y, k] of [[2, 3.36], [6.1, 3.06], [9.6, 2.8]]) vao(m, 0, y, k, .7, 1.1, { moldura: COR.barro3 }); }); }
  }); R.caixa(x, z, 26, 12, ry, 17); const y = R.alt(x, z); for (let i = -2; i < 4; i++) { const d = 8.6 - i * .85; R.degrau(x + S(ry) * d, z + C(ry) * d, 14 - Math.max(-.4, i) * 1.3, 3, ry, y + .32 + i * .32); }
}
export function palmeira(R, x, z, h = 7, inc = 1, y = null) {
  const r = R.r, m = R.m(x, z), y0 = y ?? R.alt(x, z), a = r() * TAU, tx = x + S(a) * inc, tz = z + C(a) * inc; m.add(mecha([[x, y0 - .3, z], [lerp(x, tx, .25), y0 + h * .4, lerp(z, tz, .25)], [lerp(x, tx, .7), y0 + h * .78, lerp(z, tz, .7)], [tx, y0 + h, tz]], .24, .24, { ponta: .62, barriga: 0, lados: 7, seg: 8 }), (X, Y) => corLin(Math.floor(Y * 2.6) % 2 ? '#a8754a' : '#8f6040'));
  const n = 13; for (let i = 0; i < n; i++) { const b = i / n * TAU + r() * .3, L = h * r.entre(.4, .52), up = i % 2 ? .55 : .15, p = [], N = 7; const pt = (t, s) => { const d = L * t, w = .52 * S(Math.PI * Math.min(1, t * .92 + .08)) ** .7 * (h / 7), yy = y0 + h + up * d * 1.2 - d * d * (.2 + (i % 2 ? .02 : .07)) * 7 / h - Math.abs(s) * w * .45; return [tx + S(b) * d + C(b) * s * w, yy, tz + C(b) * d - S(b) * s * w]; };
    for (let k = 0; k < N; k++) for (const s of [-1, 1]) { const A = pt(k / N, 0), B = pt((k + 1) / N, 0), D = pt(k / N + .1, s), E = pt(Math.min(1, (k + .62) / N + .1), s * .96); for (const f of [[A, D, E], [A, E, B]]) { p.push(...f[0], ...f[1], ...f[2], ...f[0], ...f[2], ...f[1]); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Array.from({ length: p.length / 3 }).flatMap(() => [S(b) * .35, .93, C(b) * .35]), 3)); g.setIndex(Array.from({ length: p.length / 3 }, (_, q) => q)); m.add(livre(g), i % 3 ? COR.folha : COR.folha2, {}, 0, false); }
  for (let i = 0; i < 4; i++) m.add(esf(7, 5), '#c8702f', { x: tx + S(i * 1.6) * .3, y: y0 + h - .28, z: tz + C(i * 1.6) * .3, s: .15 * h / 7 }); if (y == null) R.circulo(x, z, .28, 3);
}
/** camelo com sela de pano: parado, para a amostra */
export function camelo(R, x, z, ry, { cor = '#c08a56', sela = COR.carmim, y = null } = {}) {
  const c2 = '#a87343'; R.em(x, z, ry, (m) => { const A = (g, c, o, l) => m.add(g, c, o, 0, l);
    A(esf(16, 12), cor, { y: 1.55, sx: .48, sy: .5, sz: .86 }); A(esf(14, 10), cor, { y: 1.98, z: -.08, sx: .33, sy: .5, sz: .42 }); for (const s of [-1, 1]) for (const [q, d] of [[.58, .06], [-.6, -.08]]) { A(mecha([[s * .26, 1.5, q], [s * .27, .82, q + d], [s * .26, .1, q]], .17, .17, { ponta: .55, barriga: 0, lados: 8 }), cor); A(esf(8, 6), c2, { x: s * .27, y: .82, z: q + d, s: .115 }); A(esf(8, 6), '#6b4630', { x: s * .26, y: .07, z: q + .05, sx: .12, sy: .08, sz: .16 }); }
    A(mecha([[0, 1.55, .7], [0, 1.4, 1.12], [0, 1.85, 1.42], [0, 2.42, 1.5]], .24, .24, { ponta: .62, barriga: 0, lados: 9, seg: 10 }), cor); A(esf(12, 9), cor, { y: 2.5, z: 1.62, sx: .17, sy: .18, sz: .28, rx: .15 }); A(esf(10, 8), c2, { y: 2.42, z: 1.87, sx: .13, sy: .12, sz: .16 }); for (const s of [-1, 1]) { A(esf(8, 6), '#241816', { x: s * .145, y: 2.56, z: 1.7, s: .045 }, false); A(esf(6, 5), cor, { x: s * .14, y: 2.68, z: 1.46, sx: .04, sy: .1, sz: .06 }); } A(mecha([[0, 1.75, -.82], [0, 1.4, -1.02], [0, 1.02, -1.0]], .06, .06, { ponta: .8, barriga: 0 }), c2);
    A(cil(1, 1, 16), sela, { y: 1.5, z: -.08, sx: .55, sz: .56, sy: .56 }); A(cil(1, 1, 16), COR.ouro, { y: 1.47, z: -.08, sx: .565, sz: .575, sy: .09 }); A(cil(1, 1, 16), COR.turquesa, { y: 1.72, z: -.08, sx: .56, sz: .57, sy: .1 }); A(esf(12, 8), COR.turquesa2, { y: 2.3, z: -.08, sx: .3, sy: .2, sz: .36 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; A(cil(.3, 1, 5), i % 2 ? COR.ouro : '#f2e2c0', { x: S(a) * .57, z: -.08 + C(a) * .58, y: 1.3, sx: .04, sz: .04, sy: .19 }, false); } A(cil(1, 1, 10), sela, { y: 2.05, z: 1.36, sx: .21, sz: .21, sy: .07 }); }, y); if (y == null) R.circulo(x, z, .8, 2.2);
}
export const jarro = (R, x, z, s = 1, cor = '#b5623f') => R.em(x, z, 0, (m) => { m.add(torno('jarroL', [[0, 0], [.2, 0], [.34, .2], [.36, .42], [.2, .66], [.15, .76], [.21, .84], [.1, .84]], 12), cor, { s }); m.add(torno('jarroF', [[.355, .3], [.37, .38], [.35, .46]], 12), COR.turquesa2, { s }, 0, false); });
/** raio de sol: um facho claro, inclinado como o sol da tarde */
export function facho(R, x, z, r, h, dx, dz, op) { const g = new T.CylinderGeometry(r * .75, r * 1.1, h, 20, 1, true), M = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { o: { value: op } }, vertexShader: 'varying vec2 v;varying vec3 n,e;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 v;varying vec3 n,e;uniform float o;void main(){float b=pow(abs(dot(normalize(n),normalize(e))),1.6);gl_FragColor=vec4(vec3(1.,.82,.5)*b*o*smoothstep(0.,.25,v.y)*smoothstep(1.,.6,v.y),1.);}' })); M.position.set(x + dx * h / 2, h / 2 - 1, z + dz * h / 2); M.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx, 1, dz).normalize()); M.renderOrder = 4; R.grupo.add(M); }

/* ---------- a amostra: um pedaço de Ssathra ---------- */
export function ssathraAmostra() {
  const O = [25, 11, 21, 15], oas = (x, z) => { const dx = (x - O[0]) / O[2], dz = (z - O[1]) / O[3]; return Math.hypot(dx, dz) + S(Math.atan2(dx, dz) * 3 + 1) * .09 + S(Math.atan2(dx, dz) * 5) * .05; };
  const altura = (x, z) => { let h = (fbm(x * .045 + 3, z * .045 + 8) - .42) * 2.6 + .35 + 1.7 * suave(-12, -26, z) * suave(24, 6, Math.abs(x + 12) - 6); const k = oas(x, z); h = lerp(h, .5, (1 - suave(1, 1.5, k)) * .8); return lerp(-3.1, h, suave(.62, 1.13, k)); };
  const R = new Regiao({ id: 'ssathra0', nome: 'Ssathra', tam: [190, 200], altura, seguro: true, musica: 'vila', grama: '#efcf92', capim: 0, borda: 6, aguaY: -.55, nevoa: [58, 240] }); R.saidas = []; const r = R.r;
  { const n = 40, ps = [O[0], -.55, O[1]], ix = [], pts = []; for (let i = 0; i < n; i++) pts.push(i); rio(R, [[O[0] - O[2] - 5, O[1]], [O[0] - 8, O[1]], [O[0] + 8, O[1]], [O[0] + O[2] + 5, O[1]]], O[3] * 2 + 8, -.55, '#1f9c78'); }
  const vaoA = (a, m, l) => Math.exp(-(((Math.atan2(S(a - m), C(a - m))) / l) ** 2)); // a: 0 = sul (perto da câmera), π = norte
  canion(R, { raio: (a) => 56 + 8 * Math.abs(C(a)) + 40 * vaoA(a, 2.55, .42), alto: (a) => 42 + 12 * vaoA(a, 3.8, .6) - 25 * vaoA(a, 2.6, .5) + 4 * S(a * 3), cai: (a) => 21 * vaoA(a, 3.75, .55) + 7 * vaoA(a, 1.5, .4) });
  arco(R, [[-52, 40, -40, 11], [-30, 37, -36, 8.5], [-6, 34.5, -29, 7.2], [16, 30, -24, 6.6], [33, 20, -22, 7], [40, 8, -21, 8.4], [42, -4, -20, 11]]);
  arco(R, [[74, 36, -46, 10], [60, 31, -49, 7], [44, 26, -56, 6], [34, 12, -62, 7], [31, -4, -64, 9]], { nv: 36 });
  palacio(R, -14, -33, .16); mesa(R, 17, -34, 10, 8, 8.6, { beira: 1.22 }); mesa(R, 41, -21, 9.5, 8.5, 4.4); mesa(R, -42, 6, 7, 10, 6); mesa(R, 50, 36, 9, 8, 7);
  // casas no chão e em cima da mesa de pedra
  for (const o of [{ x: -31, z: -17, ry: .55, l: 7.5, p: 6, h: 4.2, andar2: 3.2, toldo: COR.turquesa }, { x: -35.5, z: -5, ry: 1.15, l: 6, p: 5, h: 3.5, cor: COR.barro3, porta: COR.carmim, toldo: COR.carmim }, { x: -27, z: 6.5, ry: 1.35, l: 6.6, p: 5.2, h: 3.7, andar2: 2.8, porta: COR.ouro, toldo: COR.ouro }, { x: -31.5, z: 18, ry: 1.75, l: 6, p: 5, h: 3.4, cor: COR.barro2, toldo: COR.turquesa }, { x: 4.8, z: -23.5, ry: -.12, l: 5.6, p: 4.6, h: 3.3, cor: COR.barro3, toldo: COR.carmim }]) casaBarro(R, o);
  { const y = R.alt(17, -34) + 8.55; casaBarro(R, { x: 13, z: -35, y, ry: .1, l: 5.6, p: 4.6, h: 3.4, andar2: 3 }); casaBarro(R, { x: 20, z: -34.4, y, ry: -.2, l: 5, p: 4.4, h: 3.1, cor: COR.barro3, porta: COR.carmim }); for (const [x, z, h] of [[16.8, -30.5, 4.2], [9.4, -31.5, 4.6], [23.8, -31.6, 3.8]]) palmeira(R, x, z, h, .7, y - .1); }
  { const y = R.alt(41, -21) + 4.3; casaBarro(R, { x: 41.5, z: -20.5, y, ry: -.5, l: 5.4, p: 4.6, h: 3.4, porta: COR.ouro }); }
  // palmeiras em volta da água e entre as casas
  for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + r() * .12, k = r.entre(1.1, 1.32), x = O[0] + S(a) * O[2] * k, z = O[1] + C(a) * O[3] * k; if ((x < 9 && z > -3 && z < 20) || z > 24 || Math.hypot(x - 41, z + 21) < 10 || R.funda(x, z) > .02 || r() < .22) continue; palmeira(R, x, z, r.entre(4.8, 8.2), r.entre(.6, 1.9)); }
  for (const [x, z, h] of [[-23, -20.5, 8], [-25.6, -22.4, 6.4], [-21.5, -23.6, 7.2], [1.2, -26.2, 8], [-1.4, -24.8, 6.2], [-30, -11, 6.6], [-24.5, 1, 6], [-36, 12, 7.4], [-38, -13, 8], [9, -27.2, 5.6]]) palmeira(R, x, z, h, r.entre(.4, 1.6));
  // mato baixo e pedras na beira
  for (let i = 0; i < 90; i++) { const a = r() * TAU, k = r.entre(.98, 1.2), x = O[0] + S(a) * O[2] * k, z = O[1] + C(a) * O[3] * k, y = R.alt(x, z); if (y < -.75 || (x < 8 && z > 1 && z < 14)) continue; const m = R.m(x, z), q = r.entre(.35, .85); for (let j = 0; j < 5; j++) { const b = r() * TAU, L = r.entre(.12, .34); m.add(mecha([[x, y - .05, z], [x + S(b) * L * .5, y + q * .7, z + C(b) * L * .5], [x + S(b) * L * 1.7, y + q, z + C(b) * L * 1.7]], .06, .02, { ponta: .05, barriga: .3, seg: 4, lados: 4 }), j % 2 ? '#7da045' : '#9db852', {}, 0, false); } }
  for (let i = 0; i < 46; i++) { const a = r() * TAU, k = i < 26 ? r.entre(1, 1.18) : r.entre(1.7, 2.3), x = O[0] - (i < 26 ? 0 : 20) + S(a) * O[2] * k, z = O[1] + C(a) * O[3] * k, s = r.entre(.35, 1.1); if (Math.abs(x + 6) < 12 && Math.abs(z) < 26 || R.ocupado(x, z, 1)) continue; R.m(x, z).add(pedraG(1 + i % 6), PEDRAS[i % 4], { x, y: R.alt(x, z) + s * .1, z, sx: s * 1.3, sy: s * .7, sz: s, ry: r() * 6 }); }
  // feira na sombra dos panos, entre o palácio e a água
  for (const [x, z, a, cor, b] of [[-19.5, -9, .95, COR.turquesa, 'frutas'], [-21, -3.6, 1.35, COR.carmim, 'pao'], [-14.6, -13.4, .45, COR.ouro, 'pocoes'], [-20.4, 12.8, 1.7, COR.turquesa, 'flores']]) deUmaVez(P.banca(R, x, z, a, cor, b));
  { const m = R.m(-24, -6), y = R.alt(-24, -6); pano(m, [-33, y + 7.2, -13], [-19, y + 7.6, -18.5], [-13.6, y + 5.6, -11], [-27, y + 5.2, -1], COR.turquesa, '#f2e2c0', 1.1); for (const [x, z, h] of [[-13.6, -11, 5.7], [-27, -1, 5.3], [-19, -18.5, 7.7]]) { m.add(cil(.8, 1, 7), COR.tronco, { x, y: R.alt(x, z) - .3, z, sx: .11, sz: .11, sy: y + h - R.alt(x, z) + .3 }); R.circulo(x, z, .16, 3); } P.bandeirolas(m, -13.6, y + 5.5, -11, -5, y + 9.4, -26, [COR.turquesa, COR.ouro, COR.carmim, '#f2e2c0']); P.bandeirolas(m, -13.6, y + 5.5, -11, 3, y + 3.8, -21.2, [COR.ouro, COR.turquesa, '#f2e2c0', COR.carmim]); }
  for (const [x, z, s] of [[-17.6, -6.6, 1.1], [-17.1, -5.8, .8], [-29, 10.6, 1.2], [-28.2, 11.4, .9], [2, -20.2, 1], [-7.6, -23.6, 1.7], [-18.6, -25.4, 1.7], [-26.4, -12.6, 1]]) jarro(R, x, z, s, r() < .5 ? '#b5623f' : '#d98a52');
  // pedra de tomar sol, com tapete
  for (const [x, z, a, c1, c2] of [[2.2, 2.2, .3, COR.carmim, COR.ouro], [-.6, 13.2, -.5, COR.turquesa, '#f2e2c0']]) R.em(x, z, a, (m) => { (R.assentos ||= []).push({ tipo: 'laje', x, z, ry: a, l: 1.6 }); m.add(torno('lajeL', [[0, 0], [1, 0], [1.04, .12], [.98, .24], [0, .24]], 11), '#d08a58', { y: -.08, sx: 2.7, sz: 1.9, sy: 1.5 }); m.add(cx(), c1, { y: .3, sx: 1.9, sy: .035, sz: 1.15 }, 0, false); for (const s of [-.75, 0, .75]) m.add(cx(), c2, { x: s, y: .305, sx: .16, sy: .04, sz: 1.15 }, 0, false); });
  camelo(R, -6.5, 18.6, 2.75); camelo(R, 6.6, 7.4, 1.35, { cor: '#d3a16c', sela: COR.turquesa }); camelo(R, 9.4, 21.4, -.6, { cor: '#b57a48' });
  for (const [x, z, q, o] of [[-13, -20, 4, .12], [-4, -13, 2.4, .1]]) facho(R, x, z, q, 40, -.42, .5, o);
  R.tinge = (A, hora) => { R.matChao.userData.u.uCG.value.set('#e9c391'); const k = suave(6, 8, hora) * (1 - suave(18.2, 19.4, hora)); if (!k) return; const c = new T.Color(), q = (a, h, f) => a.lerp(c.set(h), k * f); q(A.sol.color, '#ffdca0', .6); q(A.amb.color, '#ffdcb4', .6); q(A.amb.groundColor, '#c98a62', .7); q(A.ceu.u.baixo.value, '#ffe2a8', .7); q(A.cena.fog.color, '#f3bd80', .85); A.sol.intensity *= 1.15; };
  R.pontos = { inicio: { x: 0, z: 24, ry: 3 }, renasce: { x: 0, z: 24, ry: 3 } }; R.gente = []; R.grupos = []; R.nos = []; R.baus = []; R.portas = []; R.relva = null; R.finalizar(); { const b = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); b.needsUpdate = true; R.matChao.userData.u.uGr.value = b; } return R;
}

/* ---------- as outras construções do reino ---------- */
/** a muralha natural de Ssathra: um anel de pedra que se vê por dentro e por fora, aberto só nos portões [ângulo, meia largura em radianos]. a: 0 = sul, π = norte */
export function cratera(R, { raio, alto, cai, portoes = [], grosso = 20, n = 210 }) {
  const fecha = (a) => portoes.reduce((k, [g, w]) => Math.max(k, 1 - suave(w, w * 1.75, Math.abs(Math.atan2(S(a - g), C(a - g))))), 0), H = (a) => lerp(alto(a), -7, fecha(a));
  const dentro = (a, y, v) => { const x0 = S(a), z0 = C(a); return raio(a) + fbm(x0 * 5 + 9, z0 * 5 + y * .02) * 13 - 6 + degrau(y, fbm(x0 * 2 + 4, z0 * 2) * 1.5) + (fbm(x0 * 16 + y * .06, z0 * 16) - .5) * 5 - cai(a) * suave(.42, .95, v) + v * 3; }, fora = (a, t) => dentro(a, 2, 0) + grosso * (.55 + .45 * t) * (.8 + .5 * fbm(S(a) * 7 + 2, C(a) * 7)) + degrau(H(a) * (1 - t), .4);
  folhaRocha(R, n, 38, (u, w) => { const a = u * TAU, h = H(a), x0 = S(a), z0 = C(a); if (w <= .62) { const v = w / .62, y = -4 + v * (h + 4), r = dentro(a, y, v); return [x0 * r, y, z0 * r]; } const t = (w - .62) / .38, y = t < .2 ? h + S(t / .2 * Math.PI) * 1.2 : lerp(h, -6, (t - .2) / .8), r = t < .2 ? lerp(dentro(a, h, 1), fora(a, 0), t / .2) : fora(a, (t - .2) / .8); return [x0 * r, y, z0 * r]; }, { fecha: true, sombra: false });
  for (let a = 0; a < TAU; a += .062) { if (H(a) < 3) continue; const r0 = Math.min(dentro(a, 1.4, .03), dentro(a, 2.4, .05)) + .1, r1 = fora(a, .92), m = (r0 + r1) / 2; Object.assign(R.caixa(S(a) * m, C(a) * m, m * .068, r1 - r0, a, H(a)), { rocha: 1 }).semContato = true; }
  return { dentro: (a) => dentro(a, 1.4, .03), H };
}
/** torre de pedra cor de areia: sobe afinando e termina num prato largo, às vezes com cúpula */
export function torreL(R, { x, z, ry = 0, l = 6, h = 9, cor = '#e0bb84', cupula = null, porta = COR.turquesa, aba = 1.32, andares = 3 }) {
  const y = Math.min(R.alt(x, z), R.alt(x + S(ry) * l * .5, z + C(ry) * l * .5), R.alt(x - S(ry) * l * .5, z - C(ry) * l * .5)), c2 = '#c9a06a', meia = (t) => l * lerp(.5, .41, t);
  R.em(x, z, ry, (m) => {
    m.add(trap(.82, .82), barro(cor), { y: -2.5, sx: l * 1.09, sz: l * 1.09, sy: h + 2.5 }); for (let i = 0; i < 4; i++) m.add(cxb(), i % 2 ? cor : c2, { y: h - .9 + i * .34, sx: l * lerp(.86, aba, i / 3), sz: l * lerp(.86, aba, i / 3), sy: .36 }); pontas(m, l * aba * .95, l * aba * .95, h + .4, cor, 1.3, .8);
    if (cupula) { m.add(cxb(), cor, { y: h + .4, sx: l * .7, sz: l * .7, sy: 1.1 }); m.add(guardada('meiaL', () => new T.SphereGeometry(1, 20, 9, 0, TAU, 0, Math.PI / 2)), cupula, { y: h + 1.4, sx: l * .36, sy: l * .4, sz: l * .36 }); m.add(cil(.1, 1, 8), COR.ouro, { y: h + 1.4 + l * .38, sx: .16, sz: .16, sy: 1.1 }); }
    vao(m, 0, -.05, meia(.1) * 1.02, 1.2, 1.8, { moldura: porta, folha: '#6b4030' });
    for (let k = 1; k < andares; k++) { const t = k / andares, Y = h * t, d = meia(t + .08); for (const [sx, sz, q] of [[0, 1, 0], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2], [0, -1, Math.PI]]) for (const s of [-1, 0, 1]) m.dentro({ x: sx * (d + .02), z: sz * (d + .02), ry: q }, () => vao(m, s * l * .22, Y, 0, .4, .8, { moldura: c2 })); m.add(cxb(), c2, { y: Y - .5, sx: l * lerp(1.08, .9, t), sz: l * lerp(1.08, .9, t), sy: .16 }); }
  }, y);
  if (R.janelas) R.janelas.dentro({ x, y, z, ry }, (q) => { for (let k = 1; k < andares; k++) { const t = k / andares, d = meia(t + .08) + .13; for (const s of [-1, 0, 1]) { q.add(cx(), '#ffffff', { x: s * l * .22, y: h * t + .46, z: d, sx: .32, sy: .8, sz: .03 }, 0, false); q.add(cx(), '#ffffff', { x: d, y: h * t + .46, z: s * l * .22, sx: .03, sy: .8, sz: .32 }, 0, false); } } });
  R.caixa(x, z, l * 1.02, l * 1.02, ry, h).topo = h + 1; const q = l / 2 + 1.1; return { x, y, z, ry, l, p: l + .7, frente: [x + S(ry) * q, z + C(ry) * q], base: new T.Matrix4().makeRotationY(ry).setPosition(x, y, z), andares: 2, est: '', yL: 3.15 };
}
/** salão de mercado: arcos em volta, telhado de telha azul em duas águas. Passa-se por baixo */
export function salao(R, { x, z, ry = 0, l = 16, p = 9, h = 4.6, cor = '#e8c793', telha = '#2f9a94' }) {
  const y = R.alt(x, z), nx = Math.round(l / 3.2), c = C(ry), s = S(ry), em = (a, b) => [x + a * c + b * s, z - a * s + b * c]; const pe = [];
  R.em(x, z, ry, (m) => { m.add(cxb(), '#c9a06a', { y: -1.4, sx: l + 1, sz: p + 1, sy: 1.45 }); for (const q of [-1, 1]) for (let i = 0; i <= nx; i++) { const X = (i / nx - .5) * l; m.add(cil(.86, 1, 10), cor, { x: X, z: q * p / 2, sx: .32, sz: .32, sy: h - 1 }); m.add(cxb(), '#c9a06a', { x: X, z: q * p / 2, sx: .9, sz: .9, sy: .4 }); m.add(cxb(), cor, { x: X, y: h - 1.1, z: q * p / 2, sx: .95, sz: .8, sy: .3 }); pe.push([X, q * p / 2]); if (i < nx) { const w = l / nx; for (let k = 0; k < 7; k++) { const a = (k + .5) / 7 * Math.PI, X2 = X + w / 2 - C(a) * w * .42, Y = h - .9 + S(a) * .9; m.add(cx(), k % 2 ? cor : '#d8b27c', { x: X2, y: Y + .16, z: q * p / 2, rz: a - Math.PI / 2, sx: w * .22, sy: .34, sz: .6 }, 0, false); } } }
    m.add(cxb(), cor, { y: h + .3, sx: l + .7, sz: p + .9, sy: .7 }); for (let i = 0; i < Math.round(l * 1.1); i++) m.add(cx(), i % 2 ? COR.turquesa2 : COR.carmim, { x: (i + .5) / Math.round(l * 1.1) * l - l / 2, y: h + .62, z: p / 2 + .47, sx: .42, sy: .3, sz: .05 }, 0, false); m.add(prisma(), telha, { y: h + 1, sx: l + 1.8, sz: p + 2, sy: p * .32 }); for (let i = 0; i < 9; i++) m.add(cx(), i % 2 ? '#3fb0a6' : '#268780', { x: ((i + .5) / 9 - .5) * (l + 1.6), y: h + 1 + p * .32, sx: (l + 1.6) / 9, sy: .22, sz: .5 }, 0, false); }, y);
  for (const [a, b] of pe) R.circulo(...em(a, b), .4, h).semContato = true; R.degrau(x, z, l + 1, p + 1, ry, y + .05); R.altos = true; R.teto(x, z, ry, h + 1, l / 2, p / 2, .8); return { x, y, z, ry, l, p };
}
/** oca redonda de bambu com telhado de palha, para o estrado das árvores ou o chão. y: o piso */
export function oca(R, { x, z, y = null, ry = 0, r = 3, h = 2.5, palha = '#b98f4e', cor = '#c9a86a', porta = COR.carmim, faixa = COR.turquesa }) {
  const chao = y == null; y ??= R.alt(x, z); R.em(x, z, ry, (m) => { const n = Math.round(r * 9); if (chao) m.add(cil(1, 1.05, 18), '#a08058', { y: -1, sx: r * 1.12, sz: r * 1.12, sy: 1.1 }); for (let i = 0; i < n; i++) { const a = i / n * TAU; if (Math.abs(Math.atan2(S(a), C(a))) < .62 / r) continue; m.add(cil(1, 1, 5), i % 3 ? cor : '#b3905a', { x: S(a) * r, z: C(a) * r, sx: r * 3.3 / n, sz: r * 3.3 / n, sy: h }, 0, i % 3 === 0); } for (const [Y, k] of [[.7, 1.02], [h - .4, 1.02]]) m.add(tor(.03, 4, 28), Y < 1 ? '#7a5a38' : faixa, { y: Y, rx: Math.PI / 2, sx: r * k, sy: r * k, sz: 3 }, 0, false);
    for (let i = 0; i < 4; i++) m.add(cil(.02 + (i < 3 ? .5 : 0), 1, 18), i % 2 ? palha : '#a57d40', { y: h - .35 + i * r * .26, sx: r * (1.42 - i * .3), sz: r * (1.42 - i * .3), sy: r * .36 }); m.add(cil(.4, 1, 7), '#7a5a38', { y: h + r * 1.02, sx: .16, sz: .16, sy: .7 });
    m.add(cxb(), '#4a3226', { z: r * .97, sx: 1.05, sy: 1.95, sz: .2 }, 0, false); for (const s of [-1, 1]) m.add(cil(.9, 1, 7), porta, { x: s * .62, z: r * 1.01, sx: .1, sz: .1, sy: 2.05 }); m.add(cx(), porta, { y: 2.02, z: r * 1.01, sx: 1.5, sy: .16, sz: .2 }); }, y);
  R.luz(x + S(ry) * (r + .3), y + 1.7, z + C(ry) * (r + .3), '#ffb45a', 2.6, 0); const q = R.circulo(x, z, r + .05, h + r); if (!chao) Object.assign(q, { y0: y - .6, b0: y }); else R.degrau(x, z, r * 1.5, r * 1.5, 0, y); const d = r + .95; return { x, y, z, ry, l: 3.4, p: r * 2 + .5, frente: [x + S(ry) * d, z + C(ry) * d], base: new T.Matrix4().makeRotationY(ry).setPosition(x, y, z), andares: 2, est: '', yL: 2.42 };
}
/** casa de pedra negra da costa: paredes de lava, teto redondo caiado e boia na parede */
export function casaNegra(R, { x, z, ry = 0, l = 6.4, p = 5.4, h = 3, cor = '#4a474e', teto = '#e9e2d2', porta = '#2f7f9a', torre = false }) {
  const y = Math.min(R.alt(x, z), R.alt(x + S(ry) * p * .5, z + C(ry) * p * .5), R.alt(x - S(ry) * p * .5, z - C(ry) * p * .5)), r = R.r; R.em(x, z, ry, (m) => { m.add(trap(.94, .93), cor, { y: -1.6, sx: l, sz: p, sy: h + 1.6 }); for (let i = 0; i < 34; i++) { const lado = i % 4, a = (r() - .5) * .9, Y = r() * h * .92, s = r.entre(.28, .5); m.add(pedraG(1 + i % 6), ['#5c5860', '#3a383f', '#6a656c'][i % 3], { x: lado < 2 ? a * l : (lado === 2 ? 1 : -1) * l * .485, y: Y, z: lado < 2 ? (lado ? 1 : -1) * p * .485 : a * p, sx: s, sy: s * .7, sz: s }, 0, i % 3 === 0); }
    m.add(cxb(), teto, { y: h - .1, sx: l * 1.02, sz: p * 1.02, sy: .34 }); m.add(guardada('meiaL', () => new T.SphereGeometry(1, 20, 9, 0, TAU, 0, Math.PI / 2)), teto, { y: h + .2, sx: l * .43, sy: h * .46, sz: p * .43 }); if (torre) { m.add(cil(.86, 1, 14), teto, { x: l * .3, y: h, z: -p * .16, sx: 1, sz: 1, sy: 3.4 }); m.add(cil(.05, 1, 14), '#2f7f9a', { x: l * .3, y: h + 3.4, z: -p * .16, sx: 1.2, sz: 1.2, sy: 1.1 }); }
    vao(m, -l * .12, -.05, p * .49, 1.15, 1.7, { moldura: teto, folha: porta }); for (const s of [.2, .37]) vao(m, l * s, 1.2, p * .485, .42, .5, { moldura: teto }); m.add(tor(.24, 6, 14), COR.carmim, { x: -l * .38, y: 1.7, z: p * .5, s: .34 }); m.add(tor(.26, 6, 8), '#f4ecd8', { x: -l * .38, y: 1.7, z: p * .5 + .01, s: .3 }, 0, false); }, y);
  if (R.janelas) R.janelas.dentro({ x, y, z, ry }, (q) => { for (const s of [.2, .37]) q.add(cx(), '#ffffff', { x: l * s, y: 1.5, z: p * .485 + .11, sx: .34, sy: .54, sz: .03 }, 0, false); }); R.caixa(x, z, l * 1.02, p * 1.02, ry, h).topo = h + 1; const c = C(ry), s = S(ry), a = -l * .12, b = p / 2 + 1.1; return { x, y, z, ry, l, p: p + .5, frente: [x + a * c + b * s, z - a * s + b * c], base: new T.Matrix4().makeRotationY(ry).setPosition(x, y, z), andares: 2, est: '', yL: 2.62 };
}
/** poste com lanterna de barro furado */
export const lampL = (R, x, z, h = 2.4) => { const y = R.alt(x, z); R.em(x, z, 0, (m) => { m.add(cil(.8, 1, 7), COR.tronco, { y: -.3, sx: .08, sz: .08, sy: h + .3 }); m.add(cx(), COR.tronco, { x: .22, y: h - .06, sx: .6, sy: .08, sz: .08 }); m.add(esf(9, 7), COR.barro2, { x: .44, y: h - .42, sx: .21, sy: .26, sz: .21 }); for (let i = 0; i < 6; i++) m.add(cx(), '#ffd98a', { x: .44 + S(i) * .19, y: h - .42, z: C(i) * .19, ry: i, sx: .07, sy: .16, sz: .06 }, 0, false); }); R.luz(x + .44, y + h - .4, z, '#ffb45a', 3, 0); R.circulo(x, z, .12, h).fino = true; };
/** piscina de pedra: beirada, água parada e, se quente, vapor */
export function piscina(R, x, z, r, { cor = '#4fb0a6', quente = false, borda = '#d58658', alta = .5 } = {}) {
  const y = R.alt(x, z), n = Math.round(r * 3.4); R.em(x, z, 0, (m) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, s = R.r.entre(.55, .8); m.add(pedraG(1 + i % 6), i % 3 ? borda : '#c96c45', { x: S(a) * r, y: alta * .3, z: C(a) * r, sx: s, sy: alta * 1.3, sz: s * .9, ry: a }, 0, i % 2 === 0); } }); const g = new T.CircleGeometry(r * .97, 26).rotateX(-Math.PI / 2), M = new T.Mesh(g, matAgua(cor)); M.position.set(x, y + alta * .72, z); R.grupo.add(M); if (quente) for (let i = 0; i < 2; i++) R.fumaca.push([x + (i - .5) * r * .7, y + 1.2, z + (i - .5) * r * .4]); const q = R.circulo(x, z, r + .35, alta + .5); q.semContato = true; return y;
}
/** cogumelo grande que brilha */
export function cogumeloL(R, x, z, h, cor = '#7fe0c8') { const y = R.alt(x, z), r = h * .42; R.em(x, z, R.r() * 6, (m) => { m.add(mecha([[0, -.2, 0], [h * .06, h * .5, 0], [0, h, 0]], h * .1, h * .1, { ponta: .7, barriga: 0, lados: 8 }), '#e4d8c0'); m.add(guardada('meiaL', () => new T.SphereGeometry(1, 20, 9, 0, TAU, 0, Math.PI / 2)), cor, { y: h * .92, sx: r, sy: r * .66, sz: r }); m.add(cil(1, .96, 18), '#d8f4e4', { y: h * .87, sx: r, sz: r, sy: h * .06 }, 0, false); }); R.luz(x, y + h * .8, z, cor, h * 1.5, 0); R.circulo(x, z, Math.max(.16, h * .1), h).fino = true; }
/** a luz do reino: manhã e tarde douradas, noite azul e seca */
const c0 = new T.Color();
export const sertao = (A, hora) => { const k = suave(6, 8, hora) * (1 - suave(18.2, 19.4, hora)) * .85; if (!k) return; const q = (a, h, f) => a.lerp(c0.set(h), k * f); q(A.sol.color, '#ffdca0', .6); q(A.amb.color, '#ffdcb4', .5); q(A.amb.groundColor, '#c98a62', .6); q(A.ceu.u.baixo.value, '#ffe2a8', .6); q(A.cena.fog.color, '#f3bd80', .7); };
