// Efeitos de desenho animado: faíscas, cortes, anéis, marcas de aviso, projéteis e números.
import * as T from 'three';
import { tempo } from './toon.js';
import { Montador, pedraG, ico, mecha, cil, trap } from './geo.js';
import { matCena } from './toon.js';
import { R, TAU, clamp } from './util.js';

const N = 620, VERT = 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const chapado = (frag, u = {}, x = {}) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { cor: { value: new T.Color() }, luz: { value: new T.Color() }, t: { value: 0 }, uT: tempo, ...u }, vertexShader: VERT, fragmentShader: 'varying vec2 vU;uniform vec3 cor,luz;uniform float t,uT;' + frag, ...x });
const FIM = '\n#include <colorspace_fragment>\n';

export class Efeitos {
  constructor(cena) {
    this.cena = cena; this.tremor = 0; this.vivo = []; this.p = Array.from({ length: N }, () => ({ v: 0 })); this.i = 0;
    const g = new T.BufferGeometry(); this.pos = new Float32Array(N * 3); this.cor = new Float32Array(N * 3); this.inf = new Float32Array(N * 3); g.setAttribute('position', new T.BufferAttribute(this.pos, 3)); g.setAttribute('cor', new T.BufferAttribute(this.cor, 3)); g.setAttribute('inf', new T.BufferAttribute(this.inf, 3));
    this.mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { esc: { value: 600 } }, vertexShader: 'attribute vec3 cor;attribute vec3 inf;varying vec3 vC;varying vec3 vI;uniform float esc;void main(){vC=cor;vI=inf;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=inf.x*esc/max(.3,-m.z);gl_Position=projectionMatrix*m;}',
      fragmentShader: `varying vec3 vC;varying vec3 vI;void main(){vec2 p=gl_PointCoord-.5,lu=p;float op=1.,c=cos(vI.z),s=sin(vI.z);p=mat2(c,-s,s,c)*p;float r=length(p),a=0.;float f=vI.y;vec3 k=vC;
        if(f<.5){a=step(r,.44);k=mix(vC,vec3(1.),step(r,.2)*.7);}
        else if(f<1.5){float q=abs(p.x)*4.2+abs(p.y);a=step(min(q,abs(p.y)*4.2+abs(p.x)),.46);k=mix(vC,vec3(1.),step(r,.13)*.8);}
        else if(f<2.5){a=step(r,.44);k=mix(vC*.86,vC,step(length(p-vec2(-.07,-.08)),.3));}
        else if(f<3.5){a=step(abs(p.x)*1.9+abs(p.y)*1.02,.46);k=mix(vC*.8,vC,step(p.x,0.));}
        else if(f<4.5){a=step(r,.44)*step(.3,r);}
        else if(f>5.5){float d=min(r-.27,min(length(p-vec2(.17,.1))-.2,min(length(p-vec2(-.18,.08))-.19,length(p-vec2(.02,-.2))-.2)));a=step(d,0.);k=mix(vC*.86,vC,step(d+lu.y*.22,-.06));op=.16+.4*(f-6.);}
        else {vec2 q=p*2.3;q.y=-q.y+.12;float h=q.x*q.x+pow(q.y-sqrt(abs(q.x))*.62,2.);a=step(h,.62);k=mix(vC,vec3(1.),step(length(p-vec2(-.12,-.1)),.08)*.8);}
        if(a<.5)discard;gl_FragColor=vec4(k,op);${FIM}}` });
    this.pts = new T.Points(g, this.mat); this.pts.frustumCulled = false; this.pts.renderOrder = 4; cena.add(this.pts); this.c1 = new T.Color();
    // reservas
    const arco = new T.RingGeometry(.52, 1, 34, 1, 0, 1); // ângulo refeito no uv
    const mkArco = () => { const G = new T.BufferGeometry(), P = [], U = [], X = [], n = 26; for (let i = 0; i <= n; i++) { const a = i / n; P.push(0, 0, 0, 0, 0, 0); U.push(a, 0, a, 1); if (i < n) { const b = i * 2; X.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(X); return G; }; arco.dispose();
    this.rArco = this._reserva(12, () => new T.Mesh(mkArco(), chapado('void main(){float s=smoothstep(0.,.55,t),f=smoothstep(.35,1.,t);float a=step(vU.x,s)*step(f,vU.x);float esp=sin(vU.x*3.1416);float b=step(1.-esp*(1.-f*.6),vU.y);if(a*b<.5)discard;vec3 c=mix(cor,luz,step(.62,vU.y));c=mix(c,vec3(1.),step(.86,vU.y));gl_FragColor=vec4(c,1.);' + FIM + '}')));
    this.rAnel = this._reserva(12, () => new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), chapado('void main(){vec2 p=vU*2.-1.;float r=length(p),an=atan(p.y,p.x);float o=1.-pow(1.-t,2.5);float w=(1.-t)*.24+.015;float z=.045*sin(an*9.+t*6.);float a=step(r,o+z*(1.-t))*step(o-w,r+z);if(a<.5||r>1.)discard;gl_FragColor=vec4(mix(cor,luz,step(o-w*.45,r)),1.);' + FIM + '}', {}, { polygonOffset: true, polygonOffsetFactor: -4 })));
    this.rMarca = this._reserva(14, () => new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), chapado('uniform float ang,modo;void main(){vec2 p=vU*2.-1.;float r=length(p);float a=0.,b=0.;if(modo<.5){float an=abs(atan(p.x,p.y));if(r>1.||an>ang)discard;b=max(step(.955,r),ang<3.1?step(ang-.05/max(r,.1),an):0.);a=step(r,t);}else{b=max(step(.86,abs(p.x)),step(.96,abs(p.y)));a=step(p.y*.5+.5,t);}gl_FragColor=vec4(mix(cor,luz,b),mix(.2,.46,a)+b*.45);' + FIM + '}', { ang: { value: 3.2 }, modo: { value: 0 } }, { polygonOffset: true, polygonOffsetFactor: -3 })));
    this.rZona = this._reserva(8, () => new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), chapado('float h(vec2 p){return fract(sin(dot(p,vec2(12.7,78.2)))*4375.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=vU*2.-1.;float r=length(p);float an=atan(p.y,p.x);float b=.93+.05*sin(an*8.+uT*2.);float vis=min(1.,min(t*6.,(1.-t)*5.));if(r>b*vis)discard;float q=n(vec2(an*2.+uT*.7,r*4.-uT*1.6)*1.4)+r*.25;gl_FragColor=vec4(mix(cor,luz,step(.72,q)),r>b*vis-.06?.95:.6);' + FIM + '}', {}, { polygonOffset: true, polygonOffsetFactor: -2 })));
    this.rFeixe = this._reserva(6, () => new T.Mesh(new T.CylinderGeometry(1, 1, 1, 14, 1, true).translate(0, .5, 0), chapado('void main(){float a=(1.-t)*step(vU.y,1.-t*t);if(a<.05)discard;gl_FragColor=vec4(mix(luz,cor,vU.y),a*.75);' + FIM + '}')));
    this.modelos = {}; this.nums = []; this.pool = [];
  }
  _reserva(n, f) { return Array.from({ length: n }, () => { const m = f(); m.visible = false; m.frustumCulled = false; m.renderOrder = 3; this.cena.add(m); return m; }); }
  _pega(r) { let m = r.find((o) => !o.visible); if (!m) { m = r[0]; r.push(r.shift()); this.vivo = this.vivo.filter((v) => v.m !== m); } m.visible = true; return m; }

  /** forma: 0 bola, 1 estrela, 2 fumaça, 3 folha, 4 bolha, 5 coração, 6 vapor (nuvem que se desfaz) */
  solta(x, y, z, cor, n = 6, { vel = 3, sobe = 1.5, tam = .16, vida = .5, grav = 7, forma = 0, espalha = .1, dir = null, atrito = 1.5 } = {}) {
    const l = Array.isArray(cor) ? cor : [cor]; if (this.pouco) n = Math.ceil(n * .55);
    for (let k = 0; k < n; k++) { const q = this.p[this.i], j = this.i; this.i = (this.i + 1) % N; const a = R() * TAU, v = vel * (.35 + R() * .75); q.x = x + (R() - .5) * espalha * 2; q.y = y + (R() - .5) * espalha * 2; q.z = z + (R() - .5) * espalha * 2; q.vx = Math.sin(a) * v + (dir ? dir[0] : 0); q.vy = (R() * .9 + .1) * sobe + (dir ? dir[1] : 0); q.vz = Math.cos(a) * v + (dir ? dir[2] : 0); q.v = q.d = vida * (.65 + R() * .6); q.t = tam * (.6 + R() * .7); q.g = grav; q.f = forma; q.r = R() * TAU; q.vr = (R() - .5) * 8; q.at = atrito; this.c1.set(l[k % l.length]).toArray(this.cor, j * 3); }
  }
  corte(x, y, z, ry, cor, luz, { raio = 2.2, ang = 1.3, incl = 0, vira = 1, dur = .24 } = {}) {
    const m = this._pega(this.rArco), p = m.geometry.attributes.position, n = 26; for (let i = 0; i <= n; i++) { const a = (i / n * 2 - 1) * ang * vira, s = Math.sin(a), c = Math.cos(a); p.setXYZ(i * 2, s * raio * .45, 0, c * raio * .45); p.setXYZ(i * 2 + 1, s * raio, 0, c * raio); } p.needsUpdate = true;
    m.position.set(x, y, z); m.rotation.set(0, ry, incl, 'YXZ'); this._anima(m, cor, luz, dur); }
  anel(x, y, z, raio, cor, luz, dur = .45) { const m = this._pega(this.rAnel); m.position.set(x, y + .08, z); m.scale.set(raio, 1, raio); this._anima(m, cor, luz, dur); }
  feixe(x, y, z, raio, alt, cor, luz, dur = .5) { const m = this._pega(this.rFeixe); m.position.set(x, y, z); m.scale.set(raio, alt, raio); this._anima(m, cor, luz, dur); }
  /** aviso no chão: círculo, leque (ang) ou faixa (comp/larg) */
  marca(x, y, z, { raio = 2, ang = 3.2, comp = 0, larg = 1, ry = 0, dur = .8, amigo = false }) { const m = this._pega(this.rMarca), u = m.material.uniforms; u.ang.value = ang; u.modo.value = comp ? 1 : 0; m.rotation.set(0, ry + Math.PI, 0); if (comp) { m.position.set(x + Math.sin(ry) * comp / 2, y + .07, z + Math.cos(ry) * comp / 2); m.scale.set(larg / 2, 1, comp / 2); } else { m.position.set(x, y + .07, z); m.scale.set(raio, 1, raio); } return this._anima(m, amigo ? '#5ab0ff' : '#e0402f', amigo ? '#d0ecff' : '#ffd0a0', dur); }
  zona(x, y, z, raio, cor, luz, dur) { const m = this._pega(this.rZona); m.position.set(x, y + .06, z); m.scale.set(raio, 1, raio); return this._anima(m, cor, luz, dur); }
  _anima(m, cor, luz, dur) { const u = m.material.uniforms; u.cor.value.set(cor); u.luz.value.set(luz); u.t.value = 0; const v = { m, t: 0, d: dur }; this.vivo.push(v); return v; }
  acaba(v) { if (v) v.t = v.d; }
  /** malha de projétil por tipo */
  modelo(tipo, cor, luz) {
    const k = tipo + cor; let g = this.modelos[k]; if (!g) { const m = new Montador(); if (tipo === 'terra') { m.add(pedraG(2), '#b08a5a', { s: 1, sz: 1.3, sx: .8, sy: .8 }); } else if (tipo === 'sol') { m.add(ico(2), '#ffb02e', { s: .86 }, 0, false); m.add(ico(2), luz, { s: .62, z: .34, y: .05 }, 0, false); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 1 - (i + .5) / 13, r = Math.sqrt(1 - y * y), k = i % 2 ? .5 : .34; m.add(cil(0, 1, 5), i % 3 ? '#ff8a2a' : cor, { x: Math.sin(a) * r * .98, y: y * .98, z: Math.cos(a) * r * .98, rx: Math.acos(y), ry: a, sx: .2, sz: .2, sy: k }, 0, false); } } else if (tipo === 'magma') { m.add(pedraG(2), cor, { s: 1, sz: 1.15 }, 0, false); for (const [x, y, z] of [[.5, .4, .3], [-.5, .3, .5], [.1, -.5, .6], [-.3, .6, -.4], [.6, -.2, -.4], [-.6, -.3, -.2]]) m.add(pedraG(1), '#4a2620', { x, y, z, s: .48 }, 0, false); m.add(ico(1), luz, { z: .55, s: .5 }, 0, false); } else if (tipo === 'flecha') { m.add(cil(1, 1, 6), '#8a6a4a', { rx: Math.PI / 2, z: -.4, sx: .025, sz: .025, sy: .8 }); m.add(cil(0, 1, 6), '#d0d4de', { rx: Math.PI / 2, z: .38, sx: .06, sz: .06, sy: .18 }); m.add(trap(1, .4), '#f0e6d0', { z: -.44, sx: .16, sy: .16, sz: .02, rx: Math.PI / 2 }); } else if (tipo === 'lamina') { m.add(mecha([[-1, 0, -.45], [-.55, 0, .12], [0, 0, .32], [.55, 0, .12], [1, 0, -.45]], .3, .06, { ponta: 0, barriga: 1.4 }), luz, {}, 0, false); m.add(mecha([[-.9, 0, -.6], [-.5, 0, -.06], [0, 0, .12], [.5, 0, -.06], [.9, 0, -.6]], .26, .05, { ponta: 0, barriga: 1.4 }), cor, { y: -.01 }, 0, false); } else if (tipo === 'onda') { for (let i = -3; i <= 3; i++) m.add(mecha([[i * .36, -.6, -.5], [i * .38, .3, -.25], [i * .38, .95 - Math.abs(i) * .1, .1], [i * .36, .75 - Math.abs(i) * .1, .5]], .34, .2, { ponta: .3 }), i % 2 ? cor : luz, {}, 0, false); for (let i = -3; i <= 3; i++) m.add(ico(1), '#ffffff', { x: i * .36, y: .8 - Math.abs(i) * .1, z: .45, s: .15 }, 0, false); } else if (tipo === 'agua') { m.add(mecha([[0, 0, -1.8], [0, 0, -.6], [0, 0, .3], [0, 0, .8]], .5, .5, { ponta: .1, barriga: .6 }), cor, {}, 0, false); m.add(mecha([[0, .1, -1], [0, .12, 0], [0, .1, .7]], .28, .28, { ponta: .1 }), luz, {}, 0, false); } else { m.add(ico(1), luz, { s: .62 }, 0, false); m.add(ico(1), cor, { s: 1, z: -.18 }, 0, false); } g = this.modelos[k] = { ...m.geometrias(), linha: tipo === 'terra' || tipo === 'flecha' }; }
    const o = new T.Mesh(g.corpo, ['terra', 'flecha'].includes(tipo) ? matCena : (this.matLuz ||= new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))); this.cena.add(o); return o;
  }
  numero(x, y, z, txt, tipo = '') { if (this.nums.length > 26) return; let e = this.pool.pop(); if (!e) { e = document.createElement('div'); this.caixa.appendChild(e); } e.className = 'num ' + tipo; e.textContent = txt; e.style.display = ''; this.nums.push({ e, x: x + (R() - .5) * .5, y, z, t: 0, d: tipo === 'fala' ? 1.5 : .8 }); }
  treme(f) { this.tremor = Math.min(.5, Math.max(this.tremor, f)); }
  atualizar(dt, cam, w, h) {
    this.tremor = Math.max(0, this.tremor - dt * 1.4); this.mat.uniforms.esc.value = h * (window.devicePixelRatio > 0 ? this.dpr || 1 : 1) * .9;
    for (let i = 0; i < N; i++) { const q = this.p[i], j = i * 3; if (!(q.v > 0)) { this.inf[j] = 0; continue; } q.v -= dt; q.vy -= q.g * dt; const a = Math.exp(-q.at * dt); q.vx *= a; q.vz *= a; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.r += q.vr * dt; this.pos[j] = q.x; this.pos[j + 1] = q.y; this.pos[j + 2] = q.z; const k = clamp(q.v / q.d, 0, 1); this.inf[j] = q.v > 0 ? q.t * (q.f === 2 || q.f === 6 ? 1.6 - k * .8 : Math.min(1, k * 2.2)) : 0; this.inf[j + 1] = q.f === 6 ? 6 + k * .98 : q.f; this.inf[j + 2] = q.f === 5 ? 0 : q.r; }
    const at = this.pts.geometry.attributes; at.position.needsUpdate = at.cor.needsUpdate = at.inf.needsUpdate = true;
    this.vivo = this.vivo.filter((v) => { v.t += dt; v.m.material.uniforms.t.value = Math.min(1, v.t / v.d); if (v.t >= v.d) { v.m.visible = false; return false; } return true; });
    const V = (this._v ||= new T.Vector3()); this.nums = this.nums.filter((n) => { n.t += dt; if (n.t > n.d) { n.e.style.display = 'none'; this.pool.push(n.e); return false; } V.set(n.x, n.y + n.t * .9, n.z).project(cam); if (V.z > 1) { n.e.style.opacity = 0; return true; } const s = n.t < .1 ? .6 + n.t * 7 : 1.3 - Math.min(.3, (n.t - .1) * 2); n.e.style.transform = `translate(${((V.x + 1) / 2 * w).toFixed(1)}px,${((1 - V.y) / 2 * h).toFixed(1)}px) translate(-50%,-50%) scale(${s.toFixed(2)})`; n.e.style.opacity = n.t > n.d - .25 ? (n.d - n.t) * 4 : 1; return true; });
  }
  /** muda a origem de tudo que está no ar (passagem entre regiões encostadas) */
  desloca(x, z) { for (const q of this.p) { q.x += x; q.z += z; } for (const v of this.vivo) { v.m.position.x += x; v.m.position.z += z; } for (const n of this.nums) { n.x += x; n.z += z; } }
  limpar() { for (const v of this.vivo) v.m.visible = false; this.vivo = []; for (const q of this.p) q.v = 0; for (const n of this.nums) { n.e.style.display = 'none'; this.pool.push(n.e); } this.nums = []; }
}
