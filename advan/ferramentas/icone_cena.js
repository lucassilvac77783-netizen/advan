// Cena do ícone: o herói diante do brasão dos quatro reinos. Usada por icone.cjs.
import { T } from '../src/toon.js';
import { criarPessoa, criarArma, PADRAO } from '../src/pessoa.js';
import { posar } from '../src/anim.js';
window.fazHeroi = (tam) => {
  const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(tam, tam); r.setClearColor(0, 0);
  const c = new T.Scene(), P = criarPessoa({ ...PADRAO(), cabelo: 'bagunçado', corCabelo: '#7a3c22', boca: 'sorriso', corOlhos: '#3f8f6b', casaco: ['jaqueta', '#7c2f2a', '#e0b45c'], camisa: ['camisa', '#f3e7cf', '#8a5a3a'], capa: ['capa', '#2f6d6a', '#e0b766'] }, { detalhe: 512 });
  c.add(P.raiz, new T.HemisphereLight('#fff6e4', '#8a7f9c', 2.1)); const l = new T.DirectionalLight('#fff1d6', 2.6); l.position.set(-2, 3, 4); c.add(l);
  posar(P, { nome: 'parado', t: 0 }, .5); const e = criarArma('espada', 2); P.maoD.add(e); const o = P.ossos;
  P.raiz.rotation.y = .3; o.bracoD.rotation.set(-.75, 0, -.62); o.antD.rotation.set(-1.25, 0, -.12); P.raiz.updateMatrixWorld(true); { const m = new T.Matrix4().extractRotation(P.maoD.matrixWorld).invert(), z = new T.Vector3(-.3, 1, .22).normalize(), x = new T.Vector3(1, .3, 0).addScaledVector(z, -new T.Vector3(1, .3, 0).dot(z)).normalize(), y = z.clone().cross(x); e.quaternion.setFromRotationMatrix(m.multiply(new T.Matrix4().makeBasis(x, y, z))); } e.scale.setScalar(1.12); o.cabeca.rotation.set(0, .1, .05); P.expressao('normal');
  const cam = new T.PerspectiveCamera(24, 1, .1, 30); cam.position.set(-.06, 1.5, 3.75); cam.lookAt(-.06, 1.47, 0); r.render(c, cam); return r.domElement;
};
