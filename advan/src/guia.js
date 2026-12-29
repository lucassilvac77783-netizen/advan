// Luz guia: um farol dourado em cima do destino. No minimapa e no mapa grande ele é o ponto amarelo.
import * as T from 'three';
import { tempo } from './toon.js';
import { clamp, damp, dist, lerp } from './util.js';
const ORO = '#ffc93c';
export class Guia {
  constructor(J) {
    this.J = J; this.g = new T.Group(); J.cena.add(this.g); this.a = 0;
    const cil = new T.CylinderGeometry(1, 1, 1, 24, 1, true); cil.translate(0, .5, 0); const u = (this.u = { uT: tempo, a: { value: 0 } });
    const fx = (k) => new T.ShaderMaterial({ uniforms: { ...u, k: { value: k } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.NormalBlending, vertexShader: 'varying vec2 v;varying vec3 n,o;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);o=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 v;varying vec3 n,o;uniform float uT,a,k;void main(){float b=abs(dot(normalize(n),normalize(o)));float s=mix(smoothstep(.0,.9,b),smoothstep(.35,.8,b),k);float q=pow(1.-v.y,mix(1.1,1.7,k));float r=.82+.18*sin(v.y*46.-uT*5.);vec3 c=mix(vec3(1.,.42,.03),vec3(1.,.86,.34),mix(b*b*.7,1.,k));gl_FragColor=vec4(c,min(1.,s*q*r*a*mix(.72,1.05,k)));\n#include <colorspace_fragment>\n}' });
    this.farol = [0, 1].map((k) => { const m = new T.Mesh(cil, fx(k)); m.frustumCulled = false; m.renderOrder = 6 + k; this.g.add(m); return m; });
    const an = new T.RingGeometry(.78, 1, 40); an.rotateX(-Math.PI / 2); this.anel = [0, 1].map(() => { const m = new T.Mesh(an, new T.MeshBasicMaterial({ color: ORO, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.renderOrder = 5; this.g.add(m); return m; });
  }
  atualizar(dt) {
    const J = this.J, j = J.jog, reg = J.reg, modo = J.conf.guia || 'forte', d = J.destinoAtual, on = !!d && J.jogando && modo !== 'nao' && !J.cinema && !J.trocando && !J.modoCriar && !J.editando, D = d ? dist(d.x, d.z, j.x, j.z) : 0;
    this.a = damp(this.a, on ? 1 : 0, 5, dt); this.g.visible = this.a > .02; if (!this.g.visible) return; if (d) this.d = d; let e = this.d; if (!e) return; /* longe demais para a luz aparecer: ela fica no horizonte, na mesma direção */ if (e.longe) { const k = Math.min(1, 260 / (dist(e.x, e.z, j.x, j.z) || 1)); e = { x: j.x + (e.x - j.x) * k, z: j.z + (e.z - j.z) * k, y: j.y - 6 }; }
    const forte = modo === 'forte' ? 1 : .5, y = e.y ?? reg.pisar(e.x, e.z, reg.altos ? 1e9 : undefined), alto = reg.interno ? 2.6 : reg.caverna ? 9 : 46, larg = clamp(dist(e.x, e.z, J.cam.c.position.x, J.cam.c.position.z) * .011, .5, 3.4) * (reg.interno ? .55 : 1), perto = clamp((D - 1.2) / 5, .25, 1); this.u.a.value = this.a * perto * forte;
    this.farol.forEach((m, k) => { m.position.set(e.x, y, e.z); m.scale.set(larg * (k ? .3 : 1), alto * (k ? .86 : 1), larg * (k ? .3 : 1)); }); this.anel.forEach((m, k) => { const t = (tempo.value * .55 + k * .5) % 1; m.position.set(e.x, y + .06, e.z); m.scale.setScalar(lerp(.35, 1.5, t)); m.material.opacity = (1 - t) * this.a * forte * .95; });
  }
}
