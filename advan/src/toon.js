// Materiais: tudo é chapado em três tons com contorno escuro, para o 3D parecer desenho.
import * as T from 'three';
import { sorte } from './util.js';

/* sombra de recorte: borda limpa e parada (o filtro da biblioteca chuvisca), que some aos poucos no limite da área */
{
  const s = T.ShaderChunk.shadowmap_pars_fragment, a = s.indexOf('vec2 texelSize', s.indexOf('SHADOWMAP_TYPE_PCF')), b = s.indexOf(') * 0.2;', a); if (a < 0 || b < 0) throw new Error('filtro de sombra mudou');
  // leituras com peso, para a borda sair contínua, sem dentes: quatro no celular (valem por nove), nove no computador (valem por vinte e cinco)
  const le = (x, y) => `texture( shadowMap, vec3( ${x}.x, ${y}.y, shadowCoord.z ) )`, celular = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, soma = (n) => [...Array(n * n).keys()].map((k) => `w${k % n}.x * w${k / n | 0}.y * ${le('o' + k % n, 'o' + (k / n | 0))}`).join(' + ');
  T.ShaderChunk.shadowmap_pars_fragment = s.slice(0, a) + `vec2 uvS = shadowCoord.xy * shadowMapSize, bS = floor( uvS + .5 ), fS = uvS + .5 - bS; bS -= .5;
				${celular ? 'vec2 w0 = 3. - 2. * fS, w1 = 1. + 2. * fS, o0 = ( ( 2. - fS ) / w0 - 1. + bS ) / shadowMapSize, o1 = ( fS / w1 + 1. + bS ) / shadowMapSize;' : 'vec2 w0 = 4. - 3. * fS, w1 = vec2( 7. ), w2 = 1. + 3. * fS, o0 = ( ( 3. - 2. * fS ) / w0 - 2. + bS ) / shadowMapSize, o1 = ( ( 3. + fS ) / 7. + bS ) / shadowMapSize, o2 = ( fS / w2 + 2. + bS ) / shadowMapSize;'}
				shadow = ( ${celular ? soma(2) : soma(3)} ) / ${celular ? '16.' : '144.'};
				shadow = smoothstep( .22, .78, shadow ); vec2 bd = abs( shadowCoord.xy - .5 ); shadow = mix( shadow, 1., smoothstep( .39, .49, max( bd.x, bd.y ) ) );` + s.slice(b + 8);
}

/* duas sombras do mesmo sol: a nítida acompanha de perto e a larga cobre o resto. Onde a nítida se apaga entra a larga,
   então nenhuma sombra nasce na frente de quem anda. A segunda luz existe só pelo mapa: não ilumina nada */
{
  const s = T.ShaderChunk.lights_fragment_begin, i0 = s.indexOf('directionalLight = directionalLights[ i ];'), a = s.indexOf('directLight.color *=', i0), b = s.indexOf('#endif', a), c = s.indexOf('RE_Direct(', b), d = s.indexOf(';', c) + 1; if (i0 < 0 || a < 0 || b < 0 || c < 0) throw new Error('luz do sol mudou');
  T.ShaderChunk.lights_fragment_begin = s.slice(0, b) + `#if UNROLLED_LOOP_INDEX == 0 && NUM_DIR_LIGHT_SHADOWS > 1
		{ vec2 sd = abs( vDirectionalShadowCoord[ 0 ].xy - .5 ); float sk = smoothstep( .39, .49, max( sd.x, sd.y ) ); if ( receiveShadow && sk > 0. ) { DirectionalLightShadow sl = directionalLightShadows[ 1 ]; float sn = getShadow( directionalShadowMap[ 0 ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 0 ] ), sf = getShadow( directionalShadowMap[ 1 ], sl.shadowMapSize, sl.shadowIntensity, sl.shadowBias, sl.shadowRadius, vDirectionalShadowCoord[ 1 ] ); directLight.color *= ( sn + sk * ( sf - 1. ) ) / max( sn, .001 ); } }
		#endif
		` + s.slice(b, c) + `#if UNROLLED_LOOP_INDEX == 0
		` + s.slice(c, d) + `
		#endif` + s.slice(d);
}

/* a névoa conta a distância de verdade, não a profundidade: nada some mais cedo no canto da tela */
{ const a = T.ShaderChunk.fog_vertex, b = a.replace('- mvPosition.z', 'length( mvPosition.xyz )'); if (a === b) throw new Error('névoa mudou'); T.ShaderChunk.fog_vertex = b; }

const grad = (v) => { const t = new T.DataTexture(new Uint8Array(v), v.length, 1, T.RedFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; };
export const G3 = grad([118, 118, 196, 255, 255]);
export const G2 = grad([150, 150, 255, 255]);

/** relógio dos efeitos (vento, água, brilho) */
export const tempo = { value: 0 };
export const vento = { value: 1 };
/** até onde o capim aparece; ele encolhe antes de sumir */
export const longeCapim = { value: 62 };
/** até onde vai o contorno e até onde vão flores e cogumelos: os dois diminuem antes de sumir */
export const longeTraco = { value: 60 }, longeMiudo = { value: 90 };
/** força da sombra das nuvens que passa no chão */
export const nublado = { value: 1 };

export const matCena = new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3 });
export const matPessoa = new T.MeshToonMaterial({ vertexColors: true, gradientMap: G2 });
export const matCenaDupla = new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3, side: T.DoubleSide });

/** folhas e capim: balançam com o vento conforme a altura */
export const matFolha = new T.MeshToonMaterial({ vertexColors: true, gradientMap: G3, side: T.DoubleSide });
const balanco = (sh, forca, some) => {
  sh.uniforms.uT = tempo; sh.uniforms.uV = vento; if (some) sh.uniforms.uL = longeCapim;
  sh.vertexShader = 'uniform float uT;uniform float uV;uniform float uL;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  #ifdef USE_INSTANCING
    vec3 ip = instanceMatrix[3].xyz; float bl = sin(uT*1.7 + ip.x*.6 + ip.z*.8 + position.y*.6) * uV * ${forca} * max(position.y,0.);
    transformed.x += bl; transformed.z += bl*.6;${some ? '\n    transformed *= 1. - smoothstep(uL*.72, uL, distance((modelMatrix*vec4(ip,1.)).xyz, cameraPosition));' : ''}
  #endif`);
};
matFolha.onBeforeCompile = (sh) => balanco(sh, '.035');
export const balancaCapim = (sh) => balanco(sh, '.11', true);
export const encolheMiudo = (sh) => { sh.uniforms.uM = longeMiudo; sh.vertexShader = 'uniform float uM;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n transformed *= 1. - smoothstep(uM*.7, uM, distance((modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz, cameraPosition));\n#endif'); };

const LINHA = new T.Color('#1d1420');
const contornos = new Map();
/** contorno: a mesma forma, um pouco maior, vista por dentro */
export function criarContorno({ cor = null, esp = 1, folha = false, perto = false, copa = null } = {}) {
  const tipo = `${cor}|${esp}|${folha}|${perto}|${!!copa}`, k = tipo + (copa || ''); let m = contornos.get(k); if (m) return m;
  m = new T.MeshBasicMaterial({ color: cor ? new T.Color(cor) : LINHA, side: T.BackSide });
  m.onBeforeCompile = (sh) => {
    if (folha) balanco(sh, '.035'); sh.uniforms.uTr = perto ? { value: 14 } : longeTraco; if (copa) sh.uniforms.uCopa = { value: new T.Vector3(...copa) };
    sh.vertexShader = `attribute vec3 nc;uniform float uTr;${copa ? 'uniform vec3 uCopa;' : ''}\n` + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    vec4 _p = vec4(position,1.); float _e = 1.;
    #ifdef USE_INSTANCING
      _p = instanceMatrix * _p; _e = length(instanceMatrix[1].xyz);
    #endif
    #ifdef USE_SKINNING
      _p = skinMatrix * bindMatrix * _p;
    #endif
    float _d = length((modelViewMatrix * _p).xyz);
    transformed += nc * 2. * clamp(_d * .0019, .0075, .06) * (1. - smoothstep(uTr*.6, uTr, _d)) * ${esp.toFixed(2)} / _e;`).replace('#include <project_vertex>', `#include <project_vertex>
    { vec4 _b = projectionMatrix * vec4(mvPosition.xyz * (1. + ${folha ? '.0' : '.018'} / max(_d, .1) + .0012), 1.); gl_Position.z = _b.z / _b.w * gl_Position.w; }${copa ? `
    #ifdef USE_INSTANCING
    { vec3 _o = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.)).xyz; vec3 _c = (cameraPosition - _o) / _e; if (length(_c.xz) < uCopa.x && _c.y > uCopa.y && _c.y < uCopa.z) gl_Position = vec4(2., 2., 2., 1.); }
    #endif` : ''}`);
  };
  m.customProgramCacheKey = () => 'linha' + tipo;
  contornos.set(k, m); return m;
}

/* ---------- chão ---------- */
const tela = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d')]; };
/** desenha repetindo nas bordas, para a textura emendar sem costura */
const emenda = (n, f) => { for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) f(dx, dy); };
function texCor(c) { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

function texGrama() {
  const n = 512, [c, g] = tela(n), r = sorte(5); g.fillStyle = '#b9bdb0'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 26; i++) { const x = r() * n, y = r() * n, s = r.entre(30, 80); g.fillStyle = r.de(['rgba(255,255,240,.10)', 'rgba(120,130,130,.16)']); emenda(n, (a, b) => { g.beginPath(); g.ellipse(x + a, y + b, s, s * .6, r.entre(0, 0), 0, 7); g.fill(); }); }
  g.lineCap = 'round';
  for (let i = 0; i < 520; i++) { const x = r() * n, y = r() * n, h = r.entre(7, 17), k = r.entre(-6, 6); g.strokeStyle = r.de(['rgba(255,255,235,.45)', 'rgba(110,122,120,.42)', 'rgba(110,122,120,.30)']); g.lineWidth = r.entre(1.6, 3.4); emenda(n, (a, b) => { g.beginPath(); g.moveTo(x + a, y + b); g.quadraticCurveTo(x + a, y + b - h * .6, x + a + k, y + b - h); g.stroke(); }); }
  return texCor(c);
}
function texBarro() {
  const n = 512, [c, g] = tela(n), r = sorte(9); g.fillStyle = '#9a7350'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 50; i++) { const x = r() * n, y = r() * n, s = r.entre(20, 70); g.fillStyle = r.de(['rgba(176,136,96,.35)', 'rgba(112,78,54,.32)']); emenda(n, (a, b) => { g.beginPath(); g.ellipse(x + a, y + b, s, s * .42, .25, 0, 7); g.fill(); }); }
  for (let i = 0; i < 90; i++) { const x = r() * n, y = r() * n, l = r.entre(14, 46); g.strokeStyle = 'rgba(84,56,42,.45)'; g.lineWidth = r.entre(1.5, 3.2); g.lineCap = 'round'; emenda(n, (a, b) => { g.beginPath(); g.moveTo(x + a, y + b); g.quadraticCurveTo(x + a + l / 2, y + b + r.entre(0, 0) + 5, x + a + l, y + b); g.stroke(); }); }
  for (let i = 0; i < 46; i++) { const x = r() * n, y = r() * n, s = r.entre(4, 10); emenda(n, (a, b) => { g.beginPath(); g.ellipse(x + a, y + b, s, s * .75, 0, 0, 7); g.fillStyle = '#b79c80'; g.fill(); g.strokeStyle = 'rgba(66,44,38,.8)'; g.lineWidth = 2; g.stroke(); }); }
  return texCor(c);
}
/** lajes de calçada, de tamanhos variados: 9 m antes de repetir, cada uma com o seu tom, desgaste e lasca */
function texPedra() {
  const n = 1024, N = 24, q = n / N, [c, g] = tela(n), r = sorte(21), cheio = new Uint8Array(N * N), l = []; g.fillStyle = '#6f6871'; g.fillRect(0, 0, n, n);
  const cabe = (i, j, a, b) => { for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) if (cheio[((j + y) % N) * N + (i + x) % N]) return false; return true; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (cheio[j * N + i]) continue; const f = r(), op = (f < .3 ? [[4, 3], [3, 2]] : f < .55 ? [[3, 2]] : f < .78 ? [[2, 3], [2, 2]] : [[2, 2]]).concat([[3, 2], [2, 3], [2, 2], [3, 1], [2, 1], [1, 2], [1, 1]]), [a, b] = op.find((o) => cabe(i, j, ...o)); for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) cheio[((j + y) % N) * N + (i + x) % N] = 1; l.push([i * q, j * q, a * q, b * q]); }
  const tons = ['#a59d9c', '#b2a9a4', '#9a9396', '#aba4a6', '#bab1a6', '#928b92', '#a89f98', '#aca5a4'];
  for (const [x, y, w, h] of l) {
    const m = 2.2, x0 = x + m + r.entre(0, 1.4), y0 = y + m + r.entre(0, 1.4), w0 = w - m * 2 - r.entre(0, 1.4), h0 = h - m * 2 - r.entre(0, 1.4), raio = Array.from({ length: 4 }, () => r.entre(3, r() < .16 ? 17 : 8)), tom = r.de(tons);
    const veios = Array.from({ length: 2 + Math.floor(w * h / 2600) }, () => [r(), r(), r.entre(10, 34), r.entre(3, 8), r.entre(-.5, .5), r() < .5]), pintas = Array.from({ length: Math.floor(w * h / 420) }, () => [r(), r(), r.entre(.8, 2.1), r() < .55]), gasta = r() < .4 ? [r.entre(.3, .7), r.entre(.3, .7), r.entre(.3, .46)] : null;
    const racha = r() < .13 ? (() => { const v = r() < .5, s = r.entre(.25, .75), o = []; for (let k = 0; k <= 5; k++) { const u = k / 5, d = s + (k ? r.entre(-.09, .09) : 0); o.push(v ? [d, u] : [u, d]); } return o; })() : null;
    emenda(n, (a, b) => {
      const X = x0 + a, Y = y0 + b; if (X > n || Y > n || X + w0 < 0 || Y + h0 < 0) return; g.save(); g.beginPath(); g.roundRect(X, Y, w0, h0, raio); g.fillStyle = tom; g.fill(); g.clip();
      if (gasta) { g.fillStyle = 'rgba(255,248,236,.10)'; g.beginPath(); g.ellipse(X + w0 * gasta[0], Y + h0 * gasta[1], w0 * gasta[2], h0 * gasta[2], .2, 0, 7); g.fill(); }
      for (const [u, v, s, e, z, cl] of veios) { g.fillStyle = cl ? 'rgba(255,250,240,.11)' : 'rgba(84,74,90,.11)'; g.beginPath(); g.ellipse(X + u * w0, Y + v * h0, s, e, z, 0, 7); g.fill(); }
      for (const [u, v, s, cl] of pintas) { g.fillStyle = cl ? 'rgba(72,62,78,.26)' : 'rgba(255,252,244,.26)'; g.beginPath(); g.arc(X + u * w0, Y + v * h0, s, 0, 7); g.fill(); }
      g.lineWidth = 5; g.strokeStyle = 'rgba(255,250,238,.26)'; g.beginPath(); g.moveTo(X + 1, Y + h0); g.lineTo(X + 1, Y + 1); g.lineTo(X + w0, Y + 1); g.stroke(); g.strokeStyle = 'rgba(70,60,78,.24)'; g.beginPath(); g.moveTo(X, Y + h0 - 1); g.lineTo(X + w0 - 1, Y + h0 - 1); g.lineTo(X + w0 - 1, Y); g.stroke();
      if (racha) { g.lineJoin = 'round'; for (const [cor, e, d] of [['rgba(255,250,238,.3)', 2, 2], ['rgba(62,52,68,.7)', 2.2, 0]]) { g.strokeStyle = cor; g.lineWidth = e; g.beginPath(); racha.forEach(([u, v], k) => g[k ? 'lineTo' : 'moveTo'](X + u * w0 + d, Y + v * h0 + d)); g.stroke(); } } g.restore();
    });
  }
  // musgo e matinho em algumas juntas
  for (let i = 0; i < 46; i++) { const [x, y, w] = r.de(l), k = r.entre(2, 7); for (let j = 0; j < k; j++) { const u = x + r() * w, v = y + r.entre(-3, 3), s = r.entre(2.5, 6.5), cor = r.de(['#7d8460', '#6d7556', '#8a9068']); emenda(n, (a, b) => { g.beginPath(); g.ellipse(u + a, v + b, s * 1.5, s * .7, 0, 0, 7); g.fillStyle = cor; g.fill(); }); } }
  const t = texCor(c); t.anisotropy = 8; return t;
}
function texLaje() {
  const n = 512, [c, g] = tela(n), r = sorte(33); g.fillStyle = '#8d8794'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 46; i++) { const x = r() * n, y = r() * n, s = r.entre(24, 80); g.fillStyle = r.de(['rgba(170,162,172,.28)', 'rgba(82,74,92,.30)']); const p = Array.from({ length: 6 }, (_, k) => [Math.cos(k * 1.05) * s * r.entre(.6, 1.1), Math.sin(k * 1.05) * s * r.entre(.5, .9)]); emenda(n, (a, b) => { g.beginPath(); p.forEach((q, k) => k ? g.lineTo(x + a + q[0], y + b + q[1]) : g.moveTo(x + a + q[0], y + b + q[1])); g.closePath(); g.fill(); }); }
  g.lineWidth = 2.6; g.strokeStyle = 'rgba(48,40,58,.6)';
  for (let i = 0; i < 30; i++) { const x = r() * n, y = r() * n, a1 = r() * 6.28, l = r.entre(20, 60), d = r.entre(-.7, .7); emenda(n, (a, b) => { g.beginPath(); g.moveTo(x + a, y + b); g.lineTo(x + a + Math.cos(a1) * l, y + b + Math.sin(a1) * l); g.lineTo(x + a + Math.cos(a1) * l + Math.cos(a1 + d) * l * .7, y + b + Math.sin(a1) * l + Math.sin(a1 + d) * l * .7); g.stroke(); }); }
  return texCor(c);
}
function texRuido() {
  const n = 256, d = new Uint8Array(n * n * 4), r = sorte(77), G = 32, v = Array.from({ length: 4 }, () => Array.from({ length: G * G }, () => r()));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let k = 0; k < 4; k++) {
    const e = [8, 16, 32, 32][k], q = v[k], fx = x / n * e, fy = y / n * e, a = Math.floor(fx), b = Math.floor(fy), u = fx - a, w = fy - b, s = u * u * (3 - 2 * u), t = w * w * (3 - 2 * w);
    const p = (i, j) => q[((j + e) % e) * G + ((i + e) % e)];
    d[(y * n + x) * 4 + k] = 255 * ((p(a, b) * (1 - s) + p(a + 1, b) * s) * (1 - t) + (p(a, b + 1) * (1 - s) + p(a + 1, b + 1) * s) * t);
  }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
let TX = null;
export const texturas = () => (TX ||= { grama: texGrama(), barro: texBarro(), pedra: texPedra(), laje: texLaje(), ruido: texRuido() });

/**
 * chão pintado: a tela de controle diz onde é barro (vermelho), calçamento (verde) e poça (azul);
 * o resto é grama. As bordas são cortadas secas e tortas, como num desenho.
 */
export function matChao({ controle, contato, tam, desl = [0, 0], grama = '#8fa05a', caverna = false, corPoca = '#9fb4bd', corLaje = '#ffffff', corBarro = '#ffffff', fuligem, anao = false, lagarto = false, praca, ilha = false }) {
  const tx = texturas(), m = new T.MeshToonMaterial({ gradientMap: G3 });
  const u = { uCtl: { value: controle }, uTam: { value: new T.Vector2(tam[0], tam[1]) }, uGr: { value: caverna ? tx.laje : tx.grama }, uBa: { value: tx.barro }, uPe: { value: tx.pedra }, uRu: { value: tx.ruido }, uCG: { value: new T.Color(caverna ? corLaje : grama) }, uCB: { value: new T.Color(corBarro) }, uCP: { value: new T.Color(corPoca) }, uT: tempo, uSo: { value: contato }, uDe: { value: new T.Vector2(desl[0], desl[1]) }, uIl: { value: ilha ? 1 : 0 }, uNu: caverna ? { value: 0 } : nublado, uFu: { value: new T.Vector3(fuligem?.x || 0, fuligem?.z || 0, fuligem?.r || 0) }, uCF: { value: new T.Color(fuligem?.cor || '#ffffff') }, uAn: { value: anao ? 1 : 0 }, uLg: { value: lagarto ? 1 : 0 }, uPr: { value: new T.Vector3(...(praca || [0, 0, 0])) } };
  m.userData.u = u;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vW = transformed;');
    sh.fragmentShader = 'varying vec3 vW;uniform sampler2D uCtl,uGr,uBa,uPe,uRu,uSo;uniform vec2 uTam,uDe;uniform float uNu,uAn,uLg,uIl;uniform vec3 uCG,uCP,uCB,uFu,uCF,uPr;uniform float uT;\n' + sh.fragmentShader.replace('void main() {', '/* lado da face medido a partir do olho: pela posição no mapa faltava precisão e a encosta ficava pontilhada */\nvec3 nFace(){ return (vec4(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),0.)*viewMatrix).xyz; }\nvoid main() {').replace('#include <map_fragment>', `
      vec2 w = vW.xz, uvc = w/uTam+.5; vec3 k = texture2D(uCtl, uvc).rgb; float so = texture2D(uSo, uvc).r; w += uDe;
      float r = (texture2D(uRu,w*.045).r-.5)*.5+(texture2D(uRu,w*.12).g-.5)*.34+(texture2D(uRu,w*.31).b-.5)*.2;
      float mancha = texture2D(uRu,w*.013).r;
      float larga = texture2D(uRu,w*.0043).g;
      vec3 g = texture2D(uGr,w*.2).rgb*uCG*(mancha>.55?1.09:mancha<.4?.9:1.)*(larga>.58?vec3(1.07,1.05,.9):larga<.42?vec3(.9,.97,1.02):vec3(1.));
      float nev = 0.;
      if (uAn>0.) { float an = smoothstep(300.,350.,w.x+r*40.)*(1.-smoothstep(394.,446.,w.y+r*40.))*(1.-smoothstep(735.,790.,w.x+r*30.)*smoothstep(185.,240.,w.y+r*30.)*(1.-smoothstep(400.,460.,w.y+r*30.))); vec3 nn = nFace(); float ing = 1.-abs(nn.y), lu = dot(g,vec3(.3,.6,.1));
        vec3 urze = lu*(mancha>.52?vec3(1.02,.98,.74):vec3(.96,.9,.84))*1.08; urze = mix(urze, lu*vec3(1.12,1.,.92), step(.56,larga)*.7);
        float alto = smoothstep(16.,44.,vW.y); vec3 pd = mix(vec3(.36,.345,.36), vec3(.27,.29,.35), alto)*(.84+.32*step(.5,texture2D(uRu,vec2(w.x-w.y,vW.y*1.3)*.021).g))*(.92+.18*step(.52,texture2D(uRu,vec2(w.x+w.y,vW.y*.6)*.06).r)); urze = mix(urze, pd, step(.2,ing+r*.05));
        nev = step(.5, smoothstep(12.,34.,vW.y+r*16.) + (1.-smoothstep(62.,132.,length((w-vec2(676.,-164.))*vec2(.9,1.))+r*30.))); float gruda = texture2D(uRu,vec2(w.x+w.y*.7,vW.y*.45)*.016).r*.7+texture2D(uRu,vec2(w.x-w.y,vW.y*.5)*.05).r*.3-ing*.12+nn.z*.05; nev = max(nev*(1.-step(.38,ing+r*.08)), step(.3,ing)*step(.60-.42*smoothstep(28.,100.,vW.y),gruda)*alto); urze = mix(urze, vec3(.86,.90,1.)*(mancha>.5?1.:.95), nev); g = mix(g, urze, an); }
      if (uLg>0.) { float sx = w.x+r*44., sz = w.y+r*44., sc = max(smoothstep(625.,700.,sx)*smoothstep(792.,850.,sz), smoothstep(735.,790.,sx)*smoothstep(185.,240.,sz)*(1.-smoothstep(400.,460.,sz))), re = (1.-smoothstep(1055.,1125.,sz))*(1.-smoothstep(1090.,1170.,sx));
        vec3 nl = nFace(); float il = 1.-abs(nl.y), lv = dot(texture2D(uGr,w*.2).rgb,vec3(.3,.6,.1)); re *= step(.33+.3*(1.-re),mancha+r*.12);
        float on = sin((w.x*.6+w.y*.8+3.*sin(w.x*.12+w.y*.05))*2.1+r*5.); vec3 ar = vec3(.80,.60,.36)*(mancha>.55?1.05:mancha<.4?.94:1.)*(larga>.57?1.04:1.)*(1.-.07*step(.62,on));
        vec3 ca = lv*vec3(1.55,1.18,.60)*(mancha>.52?1.06:.95); vec3 c1 = mix(ar, ca, re);
        float f = vW.y*.42+texture2D(uRu,w*.01).g*3.+r*.8, i = floor(f), hh = fract(sin(i*12.99)*437.5); vec3 pv = mix(vec3(.50,.155,.075), vec3(.66,.27,.125), hh); pv = mix(pv, vec3(.76,.40,.21), step(.8,hh)); pv *= 1.-.16*step(.86,f-i); c1 = mix(c1, pv, step(.24,il+r*.05)); g = mix(g, c1, step(.5,sc+r*.1)); }
      if (uIl>0.) { vec3 ni = nFace(); float ii = 1.-abs(ni.y); vec3 ro = mix(vec3(.40,.43,.50), vec3(.30,.33,.41), smoothstep(8.,36.,vW.y))*(.86+.28*step(.5,texture2D(uRu,vec2(w.x-w.y,vW.y*1.3)*.021).g))*(.92+.16*step(.52,texture2D(uRu,vec2(w.x+w.y,vW.y*.6)*.06).r));
        ro = mix(ro, vec3(.74,.85,.95), step(.86,fract(vW.y*.11+(w.x-w.y)*.035+r*1.4+mancha*2.))*step(.5,texture2D(uRu,w*.03).b)); g = mix(g, ro, step(.17,ii+r*.05)); float on = sin((w.x*.5+w.y*.7+3.*sin(w.x*.12+w.y*.05))*2.1+r*5.); g = mix(g, vec3(.90,.78,.56)*(mancha>.55?1.04:mancha<.4?.95:1.)*(1.-.05*step(.62,on))*(vW.y<-.35?.8:1.), step(vW.y+r*1.1, .95)); }
      { vec2 sb = abs(w-vec2(660.,520.)); if ((sb.x>88. || w.y<438.) && sb.x<420. && sb.y<150. && vW.y>1.5) { vec3 ns = nFace(); float is = 1.-abs(ns.y), cm = floor(vW.y*.34+(w.x+w.y)*.02+r*1.6);
        vec3 pd = mix(vec3(.40,.365,.335), vec3(.335,.305,.295), smoothstep(14.,60.,vW.y))*(.88+.2*fract(sin(cm*12.99)*437.5))*(.88+.24*step(.5,texture2D(uRu,vec2(w.x-w.y,vW.y*.5)*.045).g)); pd = mix(pd, g*.8, step(.62,texture2D(uRu,vec2(w.x+w.y,vW.y)*.03).b)*step(is,.5)*.8);
        float gr = texture2D(uRu,vec2(w.x+w.y*.7,vW.y*.4)*.016).r*.7+texture2D(uRu,vec2(w.x-w.y,vW.y*.5)*.05).r*.3, al = smoothstep(72.,150.,vW.y);
        pd = mix(pd, vec3(.86,.90,1.)*(mancha>.5?1.:.95), step(.70-.46*al+is*.1,gr)*step(.02,al)); g = mix(g, pd, step(.215,is+r*.09)*step(sb.y,146.+r*10.)); } }
      if (uFu.z>0.) { float fu = 1.-smoothstep(uFu.z*.45,uFu.z,length(vW.xz-uFu.xy)+r*34.); fu = (fu>.66?.92:fu>.33?.62:fu>.08?.3:0.); float cz = dot(g,vec3(.3,.6,.1)); g = mix(g, cz*uCF*1.5, fu*.94); }
      vec3 b = texture2D(uBa,w*.17).rgb*uCB, p = texture2D(uPe,w*.1111).rgb*(mancha>.55?vec3(1.05,1.04,1.):mancha<.41?vec3(.93,.92,.95):vec3(1.))*(larga>.57?vec3(1.03,1.,.96):larga<.43?vec3(.95,.97,1.01):vec3(1.));
      // a praça: anéis de pedra talhada em volta do centro, com três faixas escuras
      if (uPr.z>0.) { vec2 o = vW.xz-uPr.xy; float d = length(o); if (d<uPr.z) { float an = floor(d/.58), px = max(length(fwidth(vW.xz)),.004), qt = max(floor(an*4.6+3.),6.), v = atan(o.y,o.x)/6.28318*qt+an*.37, f = fract(v), fr = d/.58-an, jt = min(min(f,1.-f)*6.28318*d/qt, min(fr,1.-fr)*.58);
        float hs = fract(sin(dot(vec2(floor(v),an),vec2(12.99,78.23)))*4375.5), fx = step(.5,1.-min(abs(an-floor(uPr.z/.58)+1.),min(abs(an-floor(uPr.z/.58*.62)),abs(an-floor(uPr.z/.58*.36))))); vec3 t = mix(vec3(.43,.40,.385),vec3(.205,.18,.225),fx)*(.9+.2*floor(hs*4.)/3.)*(texture2D(uRu,w*.31).b>.56?1.06:1.);
        t *= 1.+.12*smoothstep(.10+px,.05,jt)*step(fr,.5); p = mix(t, vec3(.16,.14,.17), (1.-smoothstep(.02,.02+px*1.5,jt))*min(1.,.05/px)); } }
      float qb = k.r+r*.55, qp = k.g+r*.10, qa = k.b+r*.5;
      vec3 c = g; c = mix(c, g*.62, step(.44,qb)); c = mix(c, b, step(.5,qb));
      c = mix(c, vec3(.13,.11,.15), step(.455,qp)*.85); c = mix(c, p*(qp<.6?1.13:qp<.625?.72:1.), step(.5,qp));
      float onda = step(.62,texture2D(uRu,w*.16+vec2(uT*.018,uT*.011)).g);
      vec3 ag = mix(uCP,uCP*1.22+.03,onda); c = mix(c, c*.62, step(.56,qa)); c = mix(c, ag, step(.62,qa));
      float nv = texture2D(uRu,w*.0052+vec2(uT*.0021,uT*.0012)).r*.68+texture2D(uRu,w*.017+vec2(uT*.0021,uT*.0012)*3.2).g*.32;
      c *= 1.-so*.5; c *= 1.-step(.545,nv)*.15*uNu;
      diffuseColor.rgb *= c;`);
  };
  m.customProgramCacheKey = () => 'chao'; return m;
}

/** água de rio: faixas claras andando, sem reflexo. corre: metros por segundo rio abaixo (+z), com veios compridos e espuma */
export function matAgua(cor = '#6f98a3', corre = 0) {
  const m = new T.MeshBasicMaterial({ color: cor, fog: true });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uT = tempo; sh.uniforms.uRu = { value: texturas().ruido }; sh.uniforms.uCo = { value: corre };
    sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = 'varying vec3 vW;uniform sampler2D uRu;uniform float uT,uCo;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      float a = texture2D(uRu,vW.xz*vec2(.05,.11)+vec2(0.,uT*.05)).g+texture2D(uRu,vW.xz*vec2(.09,.05)-vec2(uT*.02,uT*.03)).b;
      diffuseColor.rgb *= a>1.18?1.5:a>1.06?1.14:a<.75?.86:1.;
      if(uCo>0.){ float z=vW.z-uT*uCo, o=sin(vW.z*.13)*.6, v=texture2D(uRu,vec2((vW.x+o)*.12,z*.012)).g+texture2D(uRu,vec2((vW.x-o)*.23+.3,(z-uT*uCo*.4)*.021)).b;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.96,.95),v>1.27?.8:v>1.14?.38:v>1.?.13:0.); }`);
  };
  return m;
}

/* ---------- céu ---------- */
export function criarCeu() {
  const u = { cima: { value: new T.Color('#6fa3c7') }, baixo: { value: new T.Color('#f0dcb8') }, nuvem: { value: new T.Color('#fff6e6') }, noite: { value: 0 }, cob: { value: .5 }, uT: tempo, uRu: { value: texturas().ruido }, sol: { value: new T.Vector3(0, 1, 0) }, corSol: { value: new T.Color('#fff3d0') } };
  const m = new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform vec3 cima,baixo,nuvem,sol,corSol;uniform float noite,uT,cob;uniform sampler2D uRu;
    void main(){vec3 n=normalize(d);float h=max(n.y-.055,0.);float b=floor(pow(h,.62)*9.)/9.;vec3 c=mix(baixo,cima,mix(pow(h,.62),b,.55));
      vec2 q=n.xz/(n.y+.22);float a=texture2D(uRu,q*.10+uT*.0012).r*.6+texture2D(uRu,q*.23-uT*.0016).g*.4;float l=1.-cob*.55;
      float s=dot(n,normalize(sol));c+=corSol*smoothstep(.8,1.,s)*.12*(1.-cob*.5);c+=corSol*smoothstep(.955,1.,s)*.18*(1.-cob*.5);c=mix(c,corSol*1.06,step(.9958,s)*(1.-cob*.6));
      float e=step(.88,texture2D(uRu,n.xz*7.3/(n.y+.4)).a)*step(.90,texture2D(uRu,n.zx*9.1/(n.y+.4)).b);c+=e*noite*smoothstep(.08,.4,n.y)*.8;
      float f=smoothstep(.1,.3,n.y)*smoothstep(.36,.8,cob);c=mix(c,mix(c,nuvem,.5),step(l,a)*f);c=mix(c,mix(c,nuvem,.8),step(l+.05,a)*f);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` });
  const s = new T.Mesh(new T.SphereGeometry(1, 24, 16), m); s.frustumCulled = false; s.renderOrder = -10; s.u = u; return s;
}
/** nuvens gordas que passam devagar em volta de quem joga; cob: quanto do céu elas tomam */
export function criarNuvens() {
  const r = sorte(77), g = new T.Group(), u = { luz: { value: new T.Color() }, sombra: { value: new T.Color() }, nevoa: { value: new T.Color() }, sol: { value: new T.Vector3(0, 1, 0) }, cob: { value: .4 }, uT: tempo };
  const m = new T.ShaderMaterial({ uniforms: u, fog: false, vertexShader: `attribute float q;uniform float cob,uT;varying vec3 vN,vP;varying float vY;
    void main(){vec4 c=instanceMatrix*vec4(0.,0.,0.,1.);float x=mod(c.x+uT*(1.3+q)+460.,920.)-460.;float k=smoothstep(0.,.16,cob*1.12-q)*(1.-smoothstep(330.,450.,abs(x)));
    vec3 p=mat3(instanceMatrix)*position*k;vY=position.y;vN=normalize(mat3(instanceMatrix)*normal);vec4 w=modelMatrix*vec4(p+vec3(x,c.y,c.z),1.);vP=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `varying vec3 vN,vP;varying float vY;uniform vec3 luz,sombra,nevoa,sol;
    void main(){float d=dot(normalize(vN),normalize(sol+vec3(0.,.8,0.)));float t=smoothstep(-.1,-.02,d)*.45+smoothstep(.34,.42,d)*.55;t*=smoothstep(-.1,.5,vY+.25);vec3 c=mix(sombra,luz,t);float e=normalize(vP).y;c=mix(nevoa,c,smoothstep(.05,.24,e)*.9+.05);gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` });
  for (let v = 0; v < 4; v++) {
    const P = [], N = [], I = [], bola = (x, y, z, s) => { const b = new T.SphereGeometry(1, 12, 8), o = P.length / 3, p = b.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), y1 = y + Y * s; P.push(x + X * s, y1 < -.12 ? -.12 + (y1 + .12) * .12 : y1, z + Z * s); N.push(X, y1 < -.12 ? -1 : Y, Z); } for (const i of b.index.array) I.push(i + o); b.dispose(); };
    const n = 5 + v; for (let i = 0; i < n; i++) { const k = (i / (n - 1) - .5) * 2, a = 1 - Math.abs(k) * .62; bola(k * 1.55, a * .22 + r.entre(-.04, .06), r.entre(-.22, .22), a * r.entre(.52, .66)); if (i && i < n - 1 && r() < .75) bola(k * 1.2 + r.entre(-.1, .1), .5 * a + r.entre(.1, .24), r.entre(-.2, .2), a * r.entre(.4, .56)); }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); b.setIndex(I); const qt = 9, im = new T.InstancedMesh(b, m, qt), q = new Float32Array(qt), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler();
    for (let i = 0; i < qt; i++) { const lado = i % 2 ? 1 : -1, longe = r.entre(150, 400), s = r.entre(20, 40) * (.65 + longe / 500); M.compose(new T.Vector3(((i + v / 4) / qt - .5) * 920 + r.entre(-30, 30), 52 + longe * r.entre(.1, .22), lado * longe), Q.setFromEuler(E.set(0, r.entre(-.5, .5), 0)), new T.Vector3(s, s * r.entre(.62, .85), s * .8)); im.setMatrixAt(i, M); q[i] = ((i * 4 + v) * 7 % 36) / 36; }
    b.setAttribute('q', new T.InstancedBufferAttribute(q, 1)); im.frustumCulled = false; im.renderOrder = -9.5; g.add(im);
  }
  g.u = u; return g;
}
/** serras ao longe: duas fileiras recortadas que acompanham a câmera */
export function criarMontes() {
  const p = [], h = [], c = [], ix = [], r = sorte(14), n = 180, on = (k, a) => { let v = 0; for (const [f, e, q] of k) v += Math.abs(Math.sin(a * f + e)) * q; return v; };
  for (const [raio, base, k, tom] of [[430, 12, [[2.5, .4, 34], [5.5, 1.1, 18], [11, 2, 9], [23, .7, 4]], 1], [405, 6, [[3.5, 2.2, 15], [8, .3, 9], [17, 1.4, 5]], .55]]) { const o = p.length / 3; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, y = base + on(k, a) + r.entre(-1.4, 1.4) * (i % n ? 1 : 0), x = Math.sin(a) * raio, z = Math.cos(a) * raio; p.push(x, -60, z, x, y, z); h.push(0, 1); c.push(tom, tom); if (i < n) { const b = o + i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('h', new T.Float32BufferAttribute(h, 1)); g.setAttribute('c', new T.Float32BufferAttribute(c, 1)); g.setIndex(ix); const u = { nevoa: { value: new T.Color() }, cor: { value: new T.Color() } };
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, depthWrite: false, vertexShader: 'attribute float h,c;varying float vH,vC,vY;void main(){vH=h;vC=c;vY=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float vH,vC,vY;uniform vec3 nevoa,cor;void main(){float k=smoothstep(-6.,30.,vY);k=floor(k*5.+.5)/5.;gl_FragColor=vec4(mix(nevoa,cor,k*(.34+vC*-.12+.12)),1.);\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = -9; m.u = u; return m;
}
export { T };
