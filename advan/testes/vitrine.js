import * as T from 'three';
import { criarPessoa, criarArma, PADRAO } from '../src/pessoa.js';
import { posar } from '../src/anim.js';
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(1500, 820); document.body.appendChild(r.domElement);
const s = new T.Scene(); s.background = new T.Color('#b9c7bd');
const sol = new T.DirectionalLight('#fff2dc', 2.5); sol.position.set(-3, 5, 5); s.add(sol, new T.HemisphereLight('#dfe6ff', '#8a7a88', 1.7));
const c = new T.PerspectiveCamera(24, 1500 / 820, .1, 100);
window.mostrar = (lista, { d = 9, y = .95, giro = .25 } = {}) => {
  for (const o of [...s.children]) if (o.isGroup) s.remove(o);
  lista.forEach((l, i) => { const p = criarPessoa({ ...PADRAO(), ...l.ap }, { detalhe: 384 }); p.raiz.position.x = (i - (lista.length - 1) / 2) * (l.passo || 1.05); p.raiz.rotation.y = l.ry ?? giro; if (l.arma) { const q = criarArma(...l.arma); q.rotation.x = l.pulso || 0; p.maoD.add(q); } for (let k = 0; k < 60; k++) posar(p, { nome: l.pose || 'parado', t: l.t ?? 1 }, .05, l.vel || 0, 1); p.expressao(l.ex || 'normal'); s.add(p.raiz); });
  c.position.set(0, y + .25, d); c.lookAt(0, y, 0); r.render(s, c); return r.info.render;
};
document.title = 'ok';
import { criarBicho } from '../src/criaturas.js';
/** bichos lado a lado: [{ tipo, x, nome, t, vel, ry, passo, quem }] */
window.mostrarBicho = (lista, { d = 9, y = 1.1 } = {}) => { for (const o of [...s.children]) if (o.isGroup) s.remove(o); lista.forEach((l, i) => { const M = criarBicho(l.tipo, l.x || {}); M.raiz.position.x = (i - (lista.length - 1) / 2) * (l.passo || 3); M.raiz.rotation.y = l.ry ?? 1.2; for (let k = 0; k < (l.n || 60); k++) M.animar({ nome: l.nome || 'parado', t: 1 + k * .03 }, .03, l.vel || 0); s.add(M.raiz); }); c.position.set(0, y + .4, d); c.lookAt(0, y, 0); r.render(s, c); return r.info.render; };
