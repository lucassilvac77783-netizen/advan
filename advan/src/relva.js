// Relva fina e flores do campo: um tapete que acompanha a câmera. O lugar de cada tufo é fixo no mundo; só a janela anda.
import * as T from 'three';
import { corLin } from './geo.js';
import { G3, tempo, vento, nublado, texturas } from './toon.js';
import { clamp, fbm, ruido, sorte } from './util.js';

const FLORES = ['#fff6e4', '#ffd23f', '#f0584a', '#b48af0', '#ff9ac2', '#6fa8ff'];
const geoTufo = () => { const p = [], c = [], r = sorte(5); for (let i = 0; i < 4; i++) { const a = i * 1.62 + .3, q = .03 + (i % 2) * .07, x = Math.sin(a) * q, z = Math.cos(a) * q, w = .026, h = .16 + r() * .13, dx = Math.cos(a) * w, dz = -Math.sin(a) * w, t = .05 + r() * .07; p.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + Math.sin(a) * t, h, z + Math.cos(a) * t); c.push(0, 0, 0, 0, 0, 0, 1, 0, 0); } return [p, c]; };
const geoFlor = () => { const p = [], c = []; for (const [ox, oz, h, s] of [[0, 0, .3, 1], [.13, .07, .22, .8], [-.09, .12, .19, .72]]) { p.push(ox - .012, 0, oz, ox + .012, 0, oz, ox, h, oz); c.push(0, 0, 0, 0, 0, 0, .5, 0, 0); for (let i = 0; i < 5; i++) { const a = i * 1.2566 + ox * 9, b = a + .52, d = a - .52, R = .085 * s; p.push(ox, h - .008, oz, ox + Math.sin(d) * R, h + .022, oz + Math.cos(d) * R, ox + Math.sin(b) * R, h + .022, oz + Math.cos(b) * R); c.push(0, 1, 0, 0, 1, 0, 0, 1, 0); } for (let i = 0; i < 4; i++) { const a = i * 1.571, b = a + 1.571, R = .03 * s; p.push(ox, h + .032, oz, ox + Math.sin(a) * R, h + .02, oz + Math.cos(a) * R, ox + Math.sin(b) * R, h + .02, oz + Math.cos(b) * R); c.push(0, 0, 1, 0, 0, 1, 0, 0, 1); } } return [p, c]; };
let BASE = null;
const bases = () => (BASE ||= [geoTufo(), geoFlor()].map(([p, c]) => ({ p: new T.Float32BufferAttribute(p, 3), c: new T.Float32BufferAttribute(c, 3), n: new T.Float32BufferAttribute(new Float32Array(p.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3) })));
const MAX = [9000, 1500];
let SEM = null;
const sementes = () => (SEM ||= MAX.map((n, k) => { const r = sorte(31 + k), a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = r(); return new T.InstancedBufferAttribute(a, 4); }));

function material(u, flor) {
  const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3, side: T.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u); if (flor) sh.uniforms.uFl = { value: FLORES.map((c) => new T.Vector3(...corLin(c))) };
    sh.vertexShader = `attribute vec4 ia;uniform sampler2D uTe,uCtl,uSo,uRu;uniform vec2 uTam,uDe,uCen;uniform float uS,uT,uV,uNu;uniform vec3 uJo,uCG;${flor ? 'uniform vec3 uFl[6];' : ''}\n` + sh.vertexShader.replace('#include <begin_vertex>', `
    vec2 b = ia.xy*uS, p2 = uCen - uS*.5 + mod(b - uCen + uS*.5, uS), uvc = p2/uTam + .5; vec4 te = texture2D(uTe, uvc); vec3 k = texture2D(uCtl, uvc).rgb; float so = texture2D(uSo, uvc).r;
    float viva = step(ia.w, ${flor ? 'te.b' : 'te.g'}) * step(k.r,.36)*step(k.g,.12)*step(k.b,.2)*step(so,.42)*step(abs(uvc.x-.5),.498)*step(abs(uvc.y-.5),.498);
    float esc = viva*(1.-smoothstep(.74,1.,distance(p2,uCen)/(uS*.5)))*(.7+.65*fract(ia.w*37.3)), cr = cos(ia.z*6.283), sr = sin(ia.z*6.283), h = position.y;
    vec3 transformed = vec3(position.x*cr+position.z*sr, position.y, position.z*cr-position.x*sr)*esc;
    float bl = (sin(uT*1.7+p2.x*.6+p2.y*.8)*.13+sin(uT*3.3+p2.x*1.9+ia.w*6.)*.05)*uV*h*esc; transformed.x += bl; transformed.z += bl*.6;
    vec2 fo = p2-uJo.xz; float df = length(fo), em = (1.-smoothstep(.2,.8,df))*step(abs(uJo.y-te.r),1.); transformed.xz += fo/max(df,.05)*em*h*1.1; transformed.y *= 1.-em*.55;
    transformed += vec3(p2.x, te.r-.015, p2.y);
    { vec2 w = p2+uDe; float ma = texture2D(uRu,w*.013).r, la = texture2D(uRu,w*.0043).g, nv = texture2D(uRu,w*.0052+vec2(uT*.0021,uT*.0012)).r*.68+texture2D(uRu,w*.017+vec2(uT*.0021,uT*.0012)*3.2).g*.32;
      vec3 g = uCG*(ma>.55?1.09:ma<.4?.9:1.)*(la>.58?vec3(1.07,1.05,.9):la<.42?vec3(.9,.97,1.02):vec3(1.)); vec3 o = mix(g*.74, g*vec3(1.3,1.34,1.02), color.r*(.55+.45*fract(ia.w*91.)));
      ${flor ? 'int q = int(floor(fract(te.a*5.7+step(.72,fract(ia.w*53.))*.37)*5.99)); vec3 fc = q==0?uFl[0]:q==1?uFl[1]:q==2?uFl[2]:q==3?uFl[3]:q==4?uFl[4]:uFl[5]; o = mix(o, fc, color.g); o = mix(o, q==1?vec3(.55,.2,.03):vec3(1.,.62,.08), color.b);' : ''}
      vColor.rgb = o*(1.-so*.5)*(1.-step(.545,nv)*.15*uNu); }`);
  };
  m.customProgramCacheKey = () => (flor ? 'campo' : 'relva'); return m;
}

/** altura do chão, quanto cresce relva e onde há canteiros de flor, guardados numa imagem pequena */
function* terreno(reg) {
  const [w, d] = reg.tam, W = Math.round(w), H = Math.round(d), o = new Uint16Array(W * H * 4), f = T.DataUtils.toHalfFloat, [gx, gz] = reg.desl; yield; for (let j = 0; j < H; j++) { if (j % 3 === 2) yield; for (let i = 0; i < W; i++) {
    const x = (i + .5) / W * w - w / 2, z = (j + .5) / H * d - d / 2, k = (j * W + i) * 4, X = x + gx, Z = z + gz; let q = clamp(.35 + (ruido(X * .11, Z * .11) - .3) * 1.5, .12, 1); if (reg.rio) q *= clamp((reg.rio(x, z) - .3) * .7, 0, 1); if (reg.formas) q *= reg.sdf(x, z) > 2.5 ? 0 : 1;
    const c = clamp((fbm(X * .055 + 7, Z * .055 + 3) - .53) * 9, 0, 1) * q; o[k] = f(reg.alt(x, z)); o[k + 1] = f(q); o[k + 2] = f(Math.max(c * .95, q * .035)); o[k + 3] = f(fbm(X * .03 + 40, Z * .03)); } }
  const t = new T.DataTexture(o, W, H, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
}
/** as duas malhas (tufo e flor) servem a todas as regiões */
let GEO = null; const malhas = () => (GEO ||= [0, 1].map((k) => { const b = bases()[k], g = new T.InstancedBufferGeometry(); g.setAttribute('position', b.p); g.setAttribute('normal', b.n); g.setAttribute('color', b.c); g.setAttribute('ia', sementes()[k]); g.instanceCount = 0; g.userData.eterna = true; return g; }));
/** cria a relva de uma região (uma vez só) */
export function criarRelva(reg) { const g = relvaAosPoucos(reg); let n; do n = g.next(); while (!n.done); return n.value; }
export function* relvaAosPoucos(reg) {
  if (reg.relva !== undefined) return reg.relva; if (reg.interno || reg.caverna || !reg.matChao) return (reg.relva = null); const c = reg.matChao.userData.u;
  const te = yield* terreno(reg); if (reg.relva !== undefined) { te.dispose(); return reg.relva; } const u = { uTe: { value: te }, uCtl: c.uCtl, uSo: c.uSo, uRu: { value: texturas().ruido }, uTam: c.uTam, uDe: c.uDe, uCG: c.uCG, uCen: { value: new T.Vector2() }, uS: { value: 52 }, uT: tempo, uV: vento, uNu: nublado, uJo: { value: new T.Vector3(0, -99, 0) } };
  const l = [0, 1].map((k) => { const m = new T.Mesh(malhas()[k], material(u, !!k)); m.frustumCulled = false; m.receiveShadow = true; m.userData.solta = m.userData.relva = true; reg.grupo.add(m); return m; });
  return (reg.relva = { u, l, soltar() { u.uTe.value.dispose(); for (const m of l) m.material.dispose(); } });
}
const LIGA = { alta: [56, 9000, 1500], media: [42, 4300, 700], leve: [28, 1700, 280] };
/** a janela fica na frente da câmera */
export function moverRelva(J) {
  const c = J.cam.c, e = c.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1, [S, a, b] = LIGA[J.quali.nome] || LIGA.media, k = J.alivio ? .6 : 1, x = c.position.x - e[8] / l * S * .36, z = c.position.z - e[10] / l * S * .36, j = J.jog;
  for (const r of [J.reg, ...J.reg.vizs.map((v) => v.reg)]) if (r.relva) { const g = r.grupo.position, u = r.relva.u, X = x - g.x, Z = z - g.z, perto = Math.abs(X) < r.tam[0] / 2 + S / 2 && Math.abs(Z) < r.tam[1] / 2 + S / 2; u.uCen.value.set(X, Z); u.uS.value = S; u.uJo.value.set(j.x - g.x, j.y, j.z - g.z); r.relva.l.forEach((m, i) => { m.visible = perto; m.geometry.instanceCount = Math.round((i ? b : a) * k); }); }
}
